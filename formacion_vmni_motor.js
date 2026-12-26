/* Motor del simulador de VMNI (modo S/T). Modelo docente de un compartimento.
   Unidades: presión cmH2O, volumen L, flujo L/s, tiempo s. No usa el DOM: se prueba con node. */
(function (raiz) {
  'use strict';
  const DT = 0.005;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  // Subida: tiempo aproximado hasta la IPAP (la equivalencia exacta de cada nivel no es pública)
  const SUBIDA = { 1: 0.08, 2: 0.17, 3: 0.28, 4: 0.42, 5: 0.6 };

  const RANGOS = {
    ipap: { min: 4, max: 40, paso: 1 }, epap: { min: 4, max: 25, paso: 1 },
    fr: { min: 4, max: 60, paso: 1 }, ti: { min: 0.3, max: 3, paso: 0.1 },
    subida: { min: 1, max: 5, paso: 1 }, fio2: { min: 21, max: 100, paso: 1 }
  };

  const CASOS = {
    epoc: {
      peso: 66, C: 0.062, Rin: 12, Rex: 18, colapso: 7.5, tiN: 0.95, ciclo: 0.25,
      pco2: 78, hco3: 33, spo2: 84, aA: 0.5, reclut: 0.02, sat: [88, 92],
      vdFijo: 0.12, vdFrac: 0.35, vco2: 215, frBase: 17, frExtra: 13, pBase: 5.5, pExtra: 5.5, pco2Basal: 50
    },
    eap: {
      peso: 66, C: 0.036, Rin: 9, Rex: 10, colapso: 0, tiN: 0.8, ciclo: 0.3,
      pco2: 56, hco3: 22, spo2: 83, aA: 0.19, reclut: 1, sat: [93, 97],
      vdFijo: 0.11, vdFrac: 0.2, vco2: 215, frBase: 17, frExtra: 19, pBase: 4, pExtra: 11, pco2Basal: 40
    },
    soh: { // obesidad-hipoventilación: pared torácica pesada y vía aérea alta que se cierra con EPAP baja
      peso: 52, C: 0.024, Rin: 11, Rex: 12, colapso: 4, tiN: 0.9, ciclo: 0.25, cierre: 8,
      pco2: 74, hco3: 33, spo2: 83, aA: 0.36, reclut: 0.08, sat: [88, 92],
      vdFijo: 0.08, vdFrac: 0.25, vco2: 205, frBase: 16, frExtra: 12, pBase: 4, pExtra: 5.5, pco2Basal: 50
    }
  };

  function calcPh(pco2, hco3) { return 6.1 + Math.log10(hco3 / (0.0307 * pco2)); }
  function satDe(po2, ph) { // Severinghaus con desplazamiento por pH
    const p = Math.max(1, po2 * Math.pow(10, 0.4 * (ph - 7.4)));
    return 100 / (23400 / (p * p * p + 150 * p) + 1);
  }

  function crear(idCaso, ajustes, opciones) {
    const op = Object.assign({ fuga: 0.1, somnolencia: 0, semilla: 7, esfuerzo: 1 }, opciones), c = Object.assign({}, CASOS[idCaso], op.paciente);
    let sem = op.semilla;
    const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const s = {
      caso: idCaso, c, aj: Object.assign({}, ajustes), op,
      t: 0, V: ajustes.epap * c.C, fase: 'E', tFase: 0, tInicio: 0, tipo: 'P', pico: 0, vol: 0, vtAct: 0, vIns: 0,
      pFin: ajustes.epap, fMed: 0, fugaEst: 0,
      pco2: c.pco2, hco3: c.hco3, spo2: c.spo2, reclutado: 0, minutos: 0,
      exceso: 0, fatiga: 0, malestar: 1, vtFilt: 0.35, trapeo: 0,
      esfuerzo: null, proxEsf: 0.3, resp: [], esf: [], eventos: [], asinc: 0
    };

    function nuevoEsfuerzo() {
      const d = s.malestar, dorm = op.somnolencia * lim((s.pco2 - 55) / 25, 0, 1);
      const fr = (c.frBase + c.frExtra * d) * (1 - 0.7 * dorm);
      const soporte = s.aj.ipap - s.aj.epap;
      const amp = op.esfuerzo * (1 - s.fatiga) * (c.pBase + c.pExtra * d) * (1 - 0.45 * dorm) * (1 - 0.035 * Math.max(0, soporte - 14));
      const e = {
        t0: s.t, ti: c.tiN * (1 - 0.12 * d + 0.06) * (0.92 + 0.16 * azar()), amp: Math.max(2, amp) * (0.75 + 0.5 * azar()),
        respiraciones: 0, visto: false, activo: true
      };
      e.fin = e.t0 + e.ti;
      s.esfuerzo = e; s.esf.push(e);
      s.periodo = 60 / fr;
      s.proxEsf = s.t + (60 / fr) * (0.9 + 0.2 * azar());
    }
    function pmus() {
      const e = s.esfuerzo; if (!e) return 0;
      const x = s.t - e.t0;
      if (x < e.ti) return e.amp * Math.sin(Math.PI / 2 * Math.min(1, x / (0.75 * e.ti)));
      const cola = e.amp * Math.exp(-(x - e.ti) / 0.07);
      // si la máquina sigue insuflando, el paciente empuja para espirar
      const r = s.resp[s.resp.length - 1];
      const empuje = s.fase === 'I' && r && r.esf === e && x > e.ti + 0.3 ? Math.min(5, 12 * (x - e.ti - 0.3)) : 0;
      return cola - empuje;
    }
    function evento(tipo, t) { s.eventos.push({ tipo, t }); }

    function iniciar(tipo) {
      if (s.resp.length) s.resp[s.resp.length - 1].finCiclo = s.t;
      s.fase = 'I'; s.tFase = 0; s.tInicio = s.t; s.tipo = tipo; s.pico = 0; s.vol = 0; s.vIns = 0;
      const e = s.esfuerzo, enEsf = e && s.t < e.fin + 0.05;
      const r = { t0: s.t, tipo, esf: enEsf ? e : null, vt: 0, ti: 0, pip: 0, auto: s.V / c.C - s.aj.epap };
      s.resp.push(r);
      // una respiración de rescate retrasa el siguiente esfuerzo (acoplamiento parcial)
      if (tipo === 'T' && !enEsf) s.proxEsf = Math.max(s.proxEsf, s.t + 0.6 * (s.periodo || 2.5));
      if (c.cierre && azar() < 0.13 * (c.cierre - s.aj.epap)) { r.obstruida = true; evento('obstruccion', s.t + 0.25); }
      if (enEsf) {
        e.respiraciones++;
        r.retraso = s.t - e.t0;
        if (e.respiraciones === 2) { r.doble = true; evento('doble', s.t); }
      } else if (tipo === 'P') { r.autodisparo = true; evento('autodisparo', s.t); }
    }
    function terminar() {
      const r = s.resp[s.resp.length - 1];
      r.vt = s.vIns; r.ti = s.t - s.tInicio; r.fin = s.t;
      if (r.esf && !r.doble) {
        const dif = s.t - r.esf.fin;
        if (dif > Math.max(0.35, 0.35 * r.esf.ti)) { r.tardio = true; evento('tardio', s.t); }
        else if (dif < -0.25 * r.esf.ti) r.precoz = true;
        if (r.lento) evento('lento', r.t0 + 0.2);
      }
      s.vtFilt += 0.25 * (r.vt - s.vtFilt);
      s.fase = 'E'; s.tFase = 0;
    }

    function paso() {
      s.t += DT; s.tFase += DT;
      if (s.t >= s.proxEsf) nuevoEsfuerzo();
      const a = s.aj, pm = pmus(), ipap = Math.max(a.ipap - 6 * s.exceso, a.epap); // con mucha fuga no se alcanza la IPAP
      const ts = SUBIDA[a.subida];
      let obj;
      if (s.fase === 'I') obj = a.epap + (ipap - a.epap) * lim(s.tFase / ts, 0, 1);
      else obj = a.epap + (s.pFin - a.epap) * Math.exp(-s.tFase / 0.06);
      const palv = s.V / c.C - pm;
      // la turbina cede un poco cuando el paciente pide más flujo del que recibe
      const cede = s.fase === 'I' ? (s.tFase < ts ? 2.2 : 0.5) : 1.0;
      // colapso espiratorio de la vía aérea: la EPAP por debajo del punto de colapso no aumenta el atrapamiento
      let flujo, paw;
      const rin = s.fase === 'I' && s.resp.length && s.resp[s.resp.length - 1].obstruida ? c.Rin * 5 : c.Rin;
      const q0 = (obj - palv) / (rin + cede);
      if (q0 >= 0) { flujo = q0; paw = obj - cede * flujo; }
      else {
        const aguas = Math.max(obj, c.colapso);
        flujo = Math.min(0, (aguas - palv) / c.Rex); paw = obj - 0.7 * flujo * Math.exp(-s.tFase / 0.15);
      }
      // fuga del paciente (L/s): crece con la presión, sobre todo por encima de 20
      const fuga = op.fuga * Math.sqrt(Math.max(0, paw)) * 0.33 * (1 + 0.035 * Math.max(0, paw - 18));
      s.fugaEst += (fuga - s.fugaEst) * DT / 4;
      const exceso = s.exceso = Math.max(0, s.fugaEst * 60 - 25) / 60; // lo que el equipo ya no compensa bien
      const residuo = (fuga - s.fugaEst) * lim(exceso * 2.2, 0, 0.9) + exceso * 0.32;
      const ruido = (azar() - 0.5) * exceso * 0.22;
      s.V += flujo * DT;
      const fMaq = flujo + (s.fase === 'I' ? residuo : residuo * 0.35) + ruido;
      s.fMed += (fMaq - s.fMed) * DT / 0.025;
      s.paw = paw; s.flujo = s.fMed + exceso * 0.1 + ruido * 1.2; // lo que se ve en pantalla incluye la fuga no compensada
      s.vol += (flujo + exceso * 0.13) * DT; s.pm = pm; s.fuga = fuga;

      const r = s.resp[s.resp.length - 1];
      if (s.fase === 'I') {
        r.pip = Math.max(r.pip, paw);
        s.vIns += Math.max(0, flujo) * DT; s.pico = Math.max(s.pico, s.fMed);
        if (r.esf && pm > 0.6 * r.esf.amp && s.tFase > 0.15 && s.tFase < 0.35 && paw - a.epap < 0.6 * (ipap - a.epap) && a.subida >= 4 && r.esf.amp > 7.5) r.lento = true;
        const min = Math.max(0.25, ts * 0.8);
        let fin = false;
        if (s.tipo === 'T') fin = s.tFase >= a.ti;                              // rescate: manda I-Time
        else fin = (s.tFase > min && (s.fMed < c.ciclo * s.pico || flujo < -0.02)) || s.tFase >= 3; // paciente: flujo o 3 s
        if (fin) { s.pFin = s.paw; terminar(); }
      } else {
        const umbral = 0.045 + exceso * 0.05;
        if (s.tFase > 0.2 && s.fMed > umbral) iniciar('P');
        else if (s.t - s.tInicio >= 60 / a.fr) iniciar('T');
      }
      const e = s.esfuerzo;
      if (e && !e.visto && s.t > e.fin + 0.1) { e.visto = true; e.ok = e.respiraciones > 0; if (!e.ok) evento('ineficaz', e.t0 + e.ti * 0.6); }
      if (s.resp.length > 80) s.resp.shift();
      if (s.esf.length > 80) s.esf.shift();
      if (s.eventos.length > 80) s.eventos.shift();
      clinica(DT);
    }

    // Lo que cambia en segundos: SatO2, malestar, FR y esfuerzo
    function clinica(dt) {
      const ph = calcPh(s.pco2, s.hco3), m = s.medidas || {};
      const dv = lim(1 - s.vtFilt / (c.peso * 0.0068), 0, 0.6);
      const objetivo = lim(0.09 + 2 * (7.37 - ph) + 0.3 * lim((c.sat[0] - s.spo2) / 8, -0.3, 1) + 0.95 * dv + 0.35 * (m.asinc || 0) + (s.aj.subida >= 4 ? 0.12 : 0) + 0.2 * (1 - s.reclutado) * (idCaso === 'eap' ? 1 : 0), 0, 1);
      s.malestar += (objetivo - s.malestar) * dt / 12;
      const bueno = idCaso === 'eap' ? lim((s.aj.epap - 4) / 5, 0, 1) : 0;
      s.reclutado += (bueno - s.reclutado) * dt / 25;
      const aA = c.aA + (idCaso === 'eap' ? 0.3 * s.reclutado : c.reclut * lim((s.aj.epap - 4) / 4, 0, 1));
      const fio2ef = s.aj.fio2 / 100 * (1 - 0.12 * lim((s.fugaEst * 60 - 30) / 40, 0, 1));
      const po2 = Math.max(38, (fio2ef * 713 - s.pco2 / 0.8) * aA);
      s.po2 = po2; s.spo2 += (satDe(po2, ph) - s.spo2) * dt / 9;
    }

    function medir(ventana) {
      const v = ventana || 20, d = s.t - v, rs = s.resp.filter(r => r.fin && r.t0 >= d), es = s.esf.filter(e => e.visto && e.t0 >= d);
      const n = rs.length || 1, dur = Math.min(v, s.t) || 1, cuenta = f => rs.filter(f).length;
      const vt = rs.reduce((x, r) => x + r.vt, 0) / n;
      const inef = es.filter(e => !e.ok).length;
      const rr = rs.length > 1 ? 60 * (rs.length - 1) / (rs[rs.length - 1].t0 - rs[0].t0) : 0;
      const m = {
        n: rs.length, vt, vtkg: vt * 1000 / c.peso, fr: rr, frPac: 60 * es.length / dur, vm: vt * rr, fuga: s.fugaEst * 60,
        ti: rs.reduce((x, r) => x + r.ti, 0) / n, pip: rs.reduce((x, r) => x + r.pip, 0) / n,
        rescate: cuenta(r => r.tipo === 'T') / n, espont: cuenta(r => r.tipo === 'P') / n,
        pIneficaz: es.length ? inef / es.length : 0, pTardio: cuenta(r => r.tardio) / n, pDoble: cuenta(r => r.doble) / n,
        pAuto: cuenta(r => r.autodisparo) / n, pLento: cuenta(r => r.lento) / n, pObst: cuenta(r => r.obstruida) / n,
        autopeep: Math.max(0, rs.reduce((x, r) => x + r.auto, 0) / n)
      };
      m.asinc = lim(m.pIneficaz + m.pTardio * 0.5 + m.pDoble + m.pAuto, 0, 1);
      s.medidas = m; return m;
    }

    function correr(seg) { const n = Math.round(seg / DT); for (let i = 0; i < n; i++) { paso(); if (i % 400 === 0 && s.t > 8) medir(); } return medir(); }

    // pCO2 a la que se llegaría con la ventilación actual
    function metaPco2(m) {
      m = m || s.medidas || medir();
      const vd = c.vdFijo + c.vdFrac * m.vt + (idCaso === 'epoc' ? 0.03 * lim((s.spo2 - 93) / 5, 0, 1) : idCaso === 'eap' ? 0.075 * (1 - s.reclutado) : 0);
      const dur = Math.max(5, Math.min(20, s.t)), rs = s.resp.filter(r => r.fin && r.t0 >= s.t - dur);
      const va = Math.max(1.2, rs.reduce((x, r) => x + Math.max(0, r.vt - vd), 0) * 60 / dur);
      return lim(0.863 * c.vco2 * (0.88 + 0.22 * s.malestar) / va, c.pco2Basal - 8, c.pco2 * 1.3);
    }

    // Adelanta el reloj clínico: la ventilación actual mueve pCO2 y pH
    function adelantar(minutos) {
      const bloques = Math.round(minutos / 10);
      for (let b = 0; b < bloques; b++) {
        const m = correr(24);
        const meta = metaPco2(m);
        s.pco2 += (meta - s.pco2) * (1 - Math.exp(-10 / 38)); 
        // el que sigue trabajando mucho se agota; el que descansa se recupera
        s.fatiga = lim(s.fatiga + (s.malestar > 0.4 ? 0.18 * (s.malestar - 0.3) : -0.05), 0, 0.4);
        s.minutos += 10;
      }
      correr(20);
      return gasometria();
    }
    // Lo que se nota al explorar: trabajo inspiratorio (ECM) y espiración forzada (abdomen)
    function exploracion() {
      const m = s.medidas || medir();
      return { ecm: op.somnolencia && s.pco2 > 60 ? 0 : s.malestar > 0.6 ? 2 : s.malestar > 0.3 ? 1 : 0, abdomen: idCaso === 'epoc' && m.autopeep > 4.2 || m.pTardio > 0.25 };
    }
    function gasometria() {
      const ph = calcPh(s.pco2, s.hco3);
      return { min: s.minutos, ph, pco2: s.pco2, hco3: s.hco3, po2: s.po2, spo2: s.spo2, fr: s.medidas ? s.medidas.fr : 0, vt: s.medidas ? s.medidas.vt : 0, aj: Object.assign({}, s.aj) };
    }

    // Lista de problemas activos con lo que hay que ajustar
    function problemas() {
      const m = s.medidas || medir(), a = s.aj, l = [], ph = calcPh(s.pco2, s.hco3);
      if (m.n < 2) return l;
      const pon = (id, peso) => l.push({ id, peso });
      if (m.fuga > 40) pon('fuga', 10);
      if (m.pIneficaz > 0.12) pon('ineficaz', 9);
      if (m.pAuto > 0.12) pon('autodisparo', 8);
      if (m.pTardio > 0.25) pon('tardio', 7);
      if (m.pObst > 0.15) pon('obstruccion', 9);
      if (m.pDoble > 0.1) pon('doble', 7);
      if (a.subida >= 4 && (m.pLento > 0.25)) pon('lento', 6);
      if (m.vtkg < 5.7) pon('vtbajo', 6);
      if (m.vtkg > 9.5) pon('vtalto', 6);
      if (m.rescate > 0.5 && m.frPac > 12 && a.fr >= 20) pon('fralta', 9);
      if (m.frPac < 12 && a.fr < 12 && ph < 7.35) pon('frbaja', 9);
      if (m.rescate > 0.2 && a.ti >= 1.5) pon('tilargo', 5);
      if (m.rescate > 0.2 && a.ti < 0.7) pon('ticorto', 5);
      if (s.spo2 < c.sat[0] - 0.5) pon('satbaja', 8);
      if (s.spo2 > c.sat[1] + (idCaso === 'epoc' ? 1.6 : 2)) pon('satalta', idCaso === 'epoc' ? 7 : 2);
      if (ph > 7.46) pon('sobreventila', 6);
      if (a.ipap > 25) pon('ipapalta', 4);
      return l.sort((x, y) => y.peso - x.peso);
    }
    medir();
    return { s, paso, correr, medir, adelantar, gasometria, problemas, metaPco2, exploracion, DT, ph: () => calcPh(s.pco2, s.hco3) };
  }

  const API = { crear, CASOS, RANGOS, calcPh, satDe, DT };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.MotorVMNI = API;
})(typeof window !== 'undefined' ? window : globalThis);
