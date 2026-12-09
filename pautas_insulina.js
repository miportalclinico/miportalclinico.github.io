/* Pautas de insulina en planta · cálculos (MI Portal Clínico)
   Sin acceso al DOM: lo usa pautas_insulina.html y se puede probar desde Node.
   Fuentes principales:
   - SEMI, Grupo de Diabetes, Obesidad y Nutrición. Abordaje inicial de la hiperglucemia en pacientes
     hospitalizados no críticos. Documento de consenso 2023.
   - SEMI. Abordaje de la diabetes esteroidea o hiperglucemia secundaria a esteroides (infografía).
   - ADA. Standards of Care in Diabetes 2026, secciones 9 y 16.
   - Umpierrez GE, et al. Diabetes Care 2014;37:2934-9 (algoritmo de alta según HbA1c).
   Decisiones acordadas con Javier (08/12/2026): reducción renal −25 % con FG <30 y −50 % con FG <15;
   paso de IV a SC con basal al 50 % (opción 80 %) administrada 2 h antes de parar la perfusión. */
(function (raiz) {
  'use strict';
  const R = (x) => Math.round(x);
  const fin = (x) => typeof x === 'number' && Number.isFinite(x);

  /* ---------- Comunes ---------- */

  /** Reducción por función renal (acordada con Javier; SEMI solo cita creatinina >2 mg/dl). */
  function factorRenal(fg) {
    if (!fin(fg) || fg <= 0) return { f: 1, txt: '' };
    if (fg < 15) return { f: 0.5, txt: 'FG <15 ml/min: dosis calculada por peso reducida un 50 %.' };
    if (fg < 30) return { f: 0.75, txt: 'FG <30 ml/min: dosis calculada por peso reducida un 25 %.' };
    return { f: 1, txt: '' };
  }

  /** Sitagliptina ajustada a FG (SEMI 2023). Linagliptina 5 mg no necesita ajuste. */
  function sitagliptina(fg) {
    if (!fin(fg) || fg <= 0) return 100;
    return fg > 45 ? 100 : fg >= 30 ? 50 : 25;
  }

  /* ---------- Corrección y ajuste (SEMI 2023, tablas de la p. 8) ---------- */

  const COLUMNAS = ['<40 UI/día', '40–80 UI/día', '>80 UI/día'];
  /** Filas de la escala de corrección: [desde, hasta, [UI con <40, 40–80, >80 UI/día]]. */
  const ESCALA = [
    [80, 90, [-1, -1, -2]],
    [91, 140, [0, 0, 0]],
    [141, 200, [1, 1, 2]],
    [201, 250, [2, 3, 4]],
    [251, 300, [3, 5, 7]],
    [301, 350, [4, 7, 10]],
    [351, 400, [5, 8, 12]],
    [401, Infinity, [6, 10, 14]],
  ];

  function columnaCorreccion(dtd) {
    if (!fin(dtd) || dtd < 40) return 0;
    return dtd <= 80 ? 1 : 2;
  }

  /** Corrección para una glucemia preingesta. Devuelve {ui, txt}; ui = null si no es un número de unidades. */
  function correccion(glucemia, dtd) {
    const col = columnaCorreccion(dtd);
    if (!fin(glucemia)) return null;
    if (glucemia < 70) return { ui: null, col, txt: 'Hipoglucemia (<70 mg/dl): no administrar la rápida y seguir el protocolo de hipoglucemia.' };
    if (glucemia < 80) return { ui: null, col, txt: 'Glucemia <80 mg/dl: restar el 50 % de la insulina rápida pautada.' };
    const fila = ESCALA.find(([a, b]) => glucemia >= a && glucemia <= b) || ESCALA.find(([a, b]) => glucemia > a - 1 && glucemia < b + 1);
    const ui = fila[2][col];
    const txt = ui === 0 ? 'Sin corrección: administrar la dosis pautada.'
      : ui < 0 ? `Restar ${-ui} UI a la dosis prandial pautada.`
        : `Añadir ${ui} UI de análogo rápido a la dosis prandial pautada.`;
    return { ui, col, txt };
  }

  /** Ajuste de la basal cada 48 h según la glucemia en ayunas (SEMI 2023). */
  function ajusteBasal(ayunas) {
    if (!fin(ayunas)) return null;
    if (ayunas > 200) return { ui: 6, txt: 'Ayunas >200 mg/dl: subir 6 UI.' };
    if (ayunas >= 180) return { ui: 4, txt: 'Ayunas 180–200 mg/dl: subir 4 UI.' };
    if (ayunas > 140) return { ui: 2, txt: 'Ayunas 140–180 mg/dl: subir 2 UI.' };
    if (ayunas >= 100) return { ui: 0, txt: 'Glucemia 100–140 mg/dl: no modificar.' };
    if (ayunas >= 80) return { ui: -4, txt: 'Ayunas o nocturna 80–100 mg/dl: bajar 4 UI.' };
    return { ui: -6, txt: 'Ayunas o nocturna <80 mg/dl: bajar 6 UI.' };
  }

  /* ---------- Inicio de pauta en planta (SEMI 2023, pp. 6-7) ---------- */

  const NOMBRE_ESQUEMA = {
    dpp4: 'iDPP4 + corrección',
    dpp4basal: 'iDPP4 + insulina basal + corrección',
    basal: 'Insulina basal + corrección (sin iDPP4)',
    basalbolo: 'Basal + prandial (basal-bolo) + corrección',
  };

  /**
   * d: {peso, edad, fg, creat, imc, glucemia, hba1c, previo ('dieta'|'ado1'|'ado2'|'insulina'), dosisPrevia,
   *     fragil, ingesta ('oral'|'absoluta'), corticoides, dm1, contraDpp4 (texto o true), esquema ('auto'|clave), rango ('bajo'|'alto')}
   */
  function inicio(d) {
    const notas = [];
    const peso = d.peso;
    const ukgPrevia = d.previo === 'insulina' && fin(d.dosisPrevia) && peso > 0 ? d.dosisPrevia / peso : 0;

    // Escalón de la pirámide SEMI (1 = menor intensidad, 3 = mayor) para cada variable.
    const niveles = [];
    niveles.push(['Tratamiento previo', d.previo === 'insulina' ? (ukgPrevia >= 0.2 ? 3 : 2) : d.previo === 'ado2' ? 2 : 1]);
    niveles.push(['Fragilidad y edad', d.fragil ? 1 : (fin(d.edad) && d.edad >= 75 ? 2 : 3)]);
    if (fin(d.hba1c)) niveles.push(['HbA1c', d.hba1c < 7 ? 1 : d.hba1c <= 8.5 ? 2 : 3]);
    if (fin(d.glucemia)) niveles.push(['Glucemia al ingreso', d.glucemia < 180 ? 1 : d.glucemia <= 250 ? 2 : 3]);
    const media = niveles.reduce((s, n) => s + n[1], 0) / niveles.length;
    let nivel = Math.min(3, Math.max(1, Math.round(media)));

    // Criterios de exclusión del iDPP4 (SEMI 2023).
    const hiper = [];
    if (fin(d.glucemia) && d.glucemia > 250) hiper.push('glucemia al ingreso >250 mg/dl');
    if (fin(d.hba1c) && d.hba1c > 8.5) hiper.push('HbA1c >8,5 %');
    if (ukgPrevia > 0.6) hiper.push('insulina previa >0,6 UI/kg/día');
    if (d.dm1) hiper.push('diabetes tipo 1');
    const otras = [];
    if (d.corticoides) otras.push('tratamiento con glucocorticoides');
    if (d.contraDpp4) otras.push(d.contraDpp4 === true ? 'inestabilidad clínica, pancreatitis o cólicos biliares, cirrosis o cetoacidosis previa' : d.contraDpp4);
    if (d.ingesta === 'absoluta') otras.push('dieta absoluta (el iDPP4 es oral)');

    let esquema;
    if (d.esquema && d.esquema !== 'auto') esquema = d.esquema;
    else if (hiper.length) { esquema = 'basalbolo'; nivel = 3; }
    else esquema = nivel === 1 ? 'dpp4' : nivel === 2 ? 'dpp4basal' : 'basalbolo';
    if (otras.length && (esquema === 'dpp4' || esquema === 'dpp4basal')) {
      esquema = 'basal';
      notas.push('iDPP4 no indicado: ' + otras.join('; ') + '.');
    }
    if (hiper.length && (!d.esquema || d.esquema === 'auto')) notas.push('Basal-bolo por: ' + hiper.join(', ') + '.');
    if (d.corticoides) notas.push('Con corticoides, calcular la insulina en el apartado «Corticoides».');

    const renal = factorRenal(d.fg);
    let dtd = 0, basal = 0, prandial = 0, calculo = '', porPeso = true;

    // Factores de la nota ** de SEMI: 0,15 UI/kg en lugar de 0,20 en la pauta iDPP4 + basal.
    const bajos = [];
    if (fin(d.glucemia) && d.glucemia < 150) bajos.push('glucemia <150');
    if (fin(d.edad) && d.edad > 70) bajos.push('edad >70');
    if (fin(d.creat) && d.creat > 2) bajos.push('creatinina >2');
    if (fin(d.imc) && d.imc < 20) bajos.push('IMC <20');

    if (esquema === 'dpp4') {
      calculo = 'Sin insulina programada: solo corrección con análogo rápido.';
    } else if (esquema === 'basalbolo') {
      if (ukgPrevia > 0.6) {
        dtd = d.dosisPrevia; porPeso = false;
        calculo = `Insulina previa ${fmt(ukgPrevia, 2)} UI/kg/día (>0,6): se usa su dosis habitual, ${R(dtd)} UI/día.`;
      } else {
        const k = d.rango === 'alto' ? 0.5 : 0.4;
        dtd = k * peso;
        calculo = `${fmt(k, 1)} UI/kg/día × ${fmt(peso, 1)} kg = ${R(dtd)} UI/día.`;
      }
    } else { // basal sola (con o sin iDPP4)
      const k = bajos.length ? 0.15 : 0.2;
      dtd = k * peso;
      calculo = `${fmt(k, 2)} UI/kg/día × ${fmt(peso, 1)} kg = ${R(dtd)} UI/día` + (bajos.length ? ` (0,15 por ${bajos.join(', ')}).` : '.');
    }

    if (dtd && porPeso && renal.f < 1) { dtd *= renal.f; notas.push(renal.txt); }

    if (esquema === 'basalbolo') {
      if (d.ingesta === 'absoluta') {
        basal = dtd * 0.5; prandial = 0;
        notas.push('Dieta absoluta: solo la basal (50 % de la dosis calculada) y corrección.');
      } else { basal = dtd * 0.5; prandial = dtd * 0.5 / 3; }
    } else if (esquema !== 'dpp4') {
      basal = dtd;
      if (d.ingesta === 'absoluta') {
        // SEMI: sin ingesta oral, cálculo de 0,2–0,3 UI/kg/día y basal al 50 %.
        const k = d.rango === 'alto' ? 0.3 : 0.2;
        dtd = k * peso * (renal.f < 1 ? renal.f : 1); basal = dtd * 0.5;
        calculo = `Dieta absoluta: ${fmt(k, 1)} UI/kg/día × ${fmt(peso, 1)} kg = ${R(k * peso)} UI/día; basal al 50 %.`;
      }
    }
    basal = R(basal); prandial = R(prandial);
    const dtdReal = basal + prandial * 3;
    const dpp4 = (esquema === 'dpp4' || esquema === 'dpp4basal')
      ? `Linagliptina 5 mg/día o sitagliptina ${sitagliptina(d.fg)} mg/día (con el almuerzo).` : '';
    if (d.edad >= 75 || d.fragil) notas.push('Paciente mayor o frágil: priorizar evitar hipoglucemias.');

    return {
      esquema, nombre: NOMBRE_ESQUEMA[esquema], nivel, niveles, calculo, dtd: dtdReal, basal, prandial, dpp4,
      columna: columnaCorreccion(dtdReal), notas,
    };
  }

  /* ---------- Corticoides (SEMI, infografía de diabetes esteroidea) ---------- */

  const CORTICOIDES = {
    prednisona: { nombre: 'prednisona', eq: 1 },
    metilprednisolona: { nombre: 'metilprednisolona', eq: 1 }, // SEMI usa la misma tabla que prednisona
    hidrocortisona: { nombre: 'hidrocortisona', eq: 0.25 }, // 20 mg = 5 mg de prednisona
    deflazacort: { nombre: 'deflazacort', eq: 5 / 6 }, // 6 mg = 5 mg de prednisona
    dexametasona: { nombre: 'dexametasona', dexa: true },
  };

  /** UI/kg de la tabla SEMI: prednisona 10/20/30/≥40 mg → 0,1/0,2/0,3/0,4; dexametasona 2/4/6/≥8 mg → 0,1–0,4. */
  function ukgCorticoide(tipo, dosis) {
    const c = CORTICOIDES[tipo];
    if (!c || !fin(dosis) || dosis <= 0) return null;
    const v = c.dexa ? dosis * 0.05 : (dosis * c.eq) / 100;
    return Math.min(0.4, Math.round(v * 100) / 100);
  }

  /** d: {peso, fg, tipo, dosis, pauta ('unica'|'varias'), gb, gpp, insulinaPrevia, dtdPrevia} */
  function corticoides(d) {
    const c = CORTICOIDES[d.tipo];
    const ukg = ukgCorticoide(d.tipo, d.dosis);
    if (!c || ukg === null || !(d.peso > 0)) return null;
    const perfil = c.dexa || d.pauta !== 'unica' ? 'B' : 'A';
    const insulina = perfil === 'A' ? 'NPH/NPL antes del desayuno' : 'glargina o detemir (una dosis diaria)';
    const renal = factorRenal(d.fg);
    const basal = R(ukg * d.peso * renal.f);
    const pmin = R(0.05 * d.peso), pmax = R(0.1 * d.peso);
    const comidas = perfil === 'A' ? 'desayuno y comida' : 'desayuno, comida y cena';
    const notas = [];
    if (renal.f < 1) notas.push(renal.txt);
    let patron = 'sin glucemias';
    if (fin(d.gb) && fin(d.gpp)) {
      patron = d.gb > 140 ? 'basal' : d.gpp > 200 ? 'prandial' : 'control';
    } else if (fin(d.gb)) patron = d.gb > 140 ? 'basal' : 'sin glucemias';
    const equivalente = c.dexa ? '' : (c.eq !== 1 ? ` (equivale a ${fmt(d.dosis * c.eq, 1)} mg de prednisona)` : '');
    const previa = d.insulinaPrevia && fin(d.dtdPrevia) && d.dtdPrevia > 0
      ? { min: R(d.dtdPrevia * 1.2), max: R(d.dtdPrevia * 1.3) } : null;
    return { perfil, insulina, ukg, basal, pmin, pmax, comidas, patron, equivalente, previa, notas, nombre: c.nombre };
  }

  /* ---------- Insulina intravenosa (SEMI 2023, p. 10) ---------- */

  /** [desde, hasta, pauta 1 (UI/h), pauta 2 (UI/h), glucosado 5 % (ml/h)] */
  const PERFUSION = [
    [70, 139, 0, 0, 250],
    [140, 180, 1, 2, 200],
    [181, 220, 2, 4, 175],
    [221, 260, 3, 6, 150],
    [261, 300, 5, 10, 100],
    [301, 350, 7, 14, 50],
    [351, Infinity, 8, 16, 0],
  ];
  const DILUCIONES = {
    '100/100': { ui: 100, ml: 100, txt: '100 UI de insulina regular en 100 ml de SF 0,9 % (1 UI/ml)' },
    '50/500': { ui: 50, ml: 500, txt: '50 UI de insulina regular en 500 ml de SF 0,9 % (0,1 UI/ml)' },
    '50/50': { ui: 50, ml: 50, txt: '50 UI de insulina regular en 50 ml de SF 0,9 % (1 UI/ml, bomba de jeringa)' },
  };

  /** d: {glucemia, pauta (1|2), dilucion, previa (glucemia hace 1 h)} */
  function perfusion(d) {
    if (!fin(d.glucemia)) return null;
    const dil = DILUCIONES[d.dilucion] || DILUCIONES['100/100'];
    const conc = dil.ui / dil.ml;
    if (d.glucemia < 70) return { hipo: true, dil, fila: -1 };
    const i = PERFUSION.findIndex(([a, b]) => d.glucemia >= a && d.glucemia < b + 1);
    const fila = PERFUSION[i];
    const pauta = d.pauta === 2 ? 2 : 1;
    const uih = pauta === 2 ? fila[3] : fila[2];
    const mlh = uih / conc;
    const sg = fila[4];
    let cambio = '';
    if (pauta === 1 && fin(d.previa) && d.glucemia > 180 && d.previa - d.glucemia < 60) cambio = `La glucemia ha bajado ${R(d.previa - d.glucemia)} mg/dl en 1 h (<60): pasar a pauta 2.`;
    return { hipo: false, dil, conc, fila: i, pauta, uih, mlh, sg, cambio };
  }

  /**
   * Paso a subcutánea. d: {iv24, ritmo (UI/h últimas 6-8 h), metodo ('semi'|'80'), come}
   * - SEMI 2023: basal = 50 % de la insulina IV estimada en 24 h (+ corrección; prandial según controles).
   * - 80 % (EMCrit IBCC, Endocrine Society): dosis total SC = 80 % de la IV de 24 h (rango 60–80 %);
   *   en ayunas todo como basal; si come, 50 % basal y 50 % prandial.
   * En ambos, la basal se pone al menos 2 h antes de parar la perfusión (ADA 2026).
   */
  function transicion(d) {
    let iv24 = d.iv24, origen = 'dosis IV de las últimas 24 h';
    if (!fin(iv24) && fin(d.ritmo)) { iv24 = d.ritmo * 24; origen = `ritmo medio de las últimas 6–8 h (${fmt(d.ritmo, 1)} UI/h × 24)`; }
    if (!fin(iv24) || iv24 <= 0) return null;
    let basal, prandial = 0, dtd, txt;
    if (d.metodo === '80') {
      dtd = iv24 * 0.8;
      if (d.come) { basal = R(dtd / 2); prandial = R(dtd / 2 / 3); } else basal = R(dtd);
      txt = `Dosis total SC = 80 % de ${R(iv24)} UI = ${R(dtd)} UI/día` + (d.come ? ', mitad basal y mitad prandial.' : ', toda como basal (no come).');
    } else {
      basal = R(iv24 * 0.5);
      txt = `Basal = 50 % de ${R(iv24)} UI = ${basal} UI/día.` + (d.come ? ' Prandial y corrección según controles.' : '');
    }
    return { iv24: R(iv24), origen, metodo: d.metodo === '80' ? '80' : 'semi', basal, prandial, txt };
  }

  /* ---------- Conversión entre insulinas ---------- */

  const INSULINAS = {
    g100: 'glargina U100', g300: 'glargina U300', detemir: 'detemir', degludec: 'degludec', nph: 'NPH/NPL',
  };

  /** d: {origen ('mixta'|'nph'|'g100'|'g300'|'detemir'|'degludec'), destino, dosis, desayuno, comida, cena} */
  function convertir(d) {
    if (d.origen === 'mixta') {
      const total = [d.desayuno, d.comida, d.cena].filter(fin).reduce((s, x) => s + x, 0);
      if (!(total > 0)) return null;
      const dtd = total * 0.8;
      const basal = R(dtd / 2), prandial = R(dtd / 2 / 3);
      return { tipo: 'mixta', total: R(total), dtd: R(dtd), basal, prandial,
        txt: `Dosis total de premezcla ${R(total)} UI/día − 20 % = ${R(dtd)} UI/día: 50 % basal (${basal} UI una vez al día) y 50 % prandial (${prandial} UI de análogo rápido en desayuno, comida y cena).` };
    }
    const dosis = d.dosis;
    if (!fin(dosis) || dosis <= 0) return null;
    if (d.destino === 'basalplus') {
      const diez = R(dosis * 0.1);
      return { tipo: 'basalplus', basal: R(dosis), prandial: 4, diez,
        txt: `Mantener la basal (${R(dosis)} UI) y añadir 4 UI de análogo rápido (o el 10 % de la basal, ${diez} UI) en la comida principal. Ajustar según la glucemia antes de la siguiente comida.` };
    }
    const de = INSULINAS[d.origen], a = INSULINAS[d.destino];
    if (!de || !a || d.origen === d.destino || d.destino === 'nph') return null;
    let f = 1, motivo = 'unidad por unidad';
    if (d.origen === 'nph') { f = 0.8; motivo = 'reducir un 20 % la dosis total de NPH'; }
    else if (d.origen === 'g300') { f = 0.8; motivo = 'reducir un 20 % al pasar desde glargina U300'; }
    const nueva = R(dosis * f);
    let aviso = '';
    if (d.destino === 'g300' && d.origen !== 'nph') aviso = 'Con glargina U300 suele hacer falta un 10–18 % más de dosis: titular.';
    if (d.destino === 'detemir') aviso = 'Detemir puede necesitar dos dosis al día.';
    return { tipo: 'basal', nueva, f, de, a,
      txt: `${cap(de)} ${R(dosis)} UI/día → ${a} ${nueva} UI una vez al día (${motivo}).` + (aviso ? ' ' + aviso : '') };
  }

  /* ---------- Pauta al alta (Umpierrez 2014; SEMI transición al alta) ---------- */

  /** d: {hba1c, previo ('dieta'|'ado'|'insulina'), basalHosp, prandialHosp, pauta ('basal'|'basalplus'|'basalbolo', con HbA1c >9 %), ic, erc, ecv, obesidad, fragil} */
  function alta(d) {
    if (!fin(d.hba1c)) return null;
    const bH = fin(d.basalHosp) ? d.basalHosp : 0, pH = fin(d.prandialHosp) ? d.prandialHosp : 0;
    let titulo, txt, basal = null, prandial = null, plus = false;
    if (d.previo === 'insulina') {
      titulo = 'Basal-bolo al 80 % de la dosis hospitalaria';
      basal = R(bH * 0.8); prandial = R(pH * 0.8 / 3);
      txt = `Ya usaba insulina: basal ${basal} UI/día y ${prandial} UI de rápida en cada comida (80 % de la dosis total hospitalaria).`;
    } else if (d.hba1c < 7) {
      titulo = 'Tratamiento previo al ingreso';
      txt = 'HbA1c <7 %: alta con su tratamiento previo (dieta o antidiabéticos orales), sin insulina.';
    } else if (d.hba1c <= 9) {
      titulo = 'Tratamiento previo + basal al 50 %';
      basal = R(bH * 0.5);
      txt = `HbA1c 7–9 %: su tratamiento oral previo + insulina basal ${basal} UI/día (50 % de la basal hospitalaria).`;
    } else {
      basal = R(bH * 0.8);
      if (d.pauta === 'basalplus') {
        titulo = 'Orales + basal plus';
        prandial = Math.max(4, R(basal * 0.1));
        plus = true;
        txt = `HbA1c >9 %: antidiabéticos orales + basal ${basal} UI/día (80 % de la basal hospitalaria) + ${prandial} UI de rápida antes de la comida principal (basal plus).`;
      } else if (d.pauta === 'basalbolo') {
        titulo = 'Basal-bolo al 80 %';
        prandial = R(pH * 0.8 / 3);
        txt = `HbA1c >9 %: basal-bolo al 80 % de la dosis hospitalaria: basal ${basal} UI/día y ${prandial} UI de rápida en cada comida.`;
      } else {
        titulo = 'Orales + basal al 80 %';
        txt = `HbA1c >9 %: antidiabéticos orales + basal ${basal} UI/día (80 % de la basal hospitalaria). Alternativa: basal-bolo al 80 %.`;
      }
    }
    const farmacos = [];
    if (d.ic) farmacos.push('iSGLT2 por insuficiencia cardiaca');
    if (d.erc) farmacos.push('iSGLT2 por enfermedad renal');
    if (d.ecv) farmacos.push('arGLP1 o iSGLT2 por enfermedad cardiovascular');
    if (d.obesidad) farmacos.push('arGLP1 por obesidad');
    if (d.fragil) farmacos.push('iDPP4 por fragilidad; objetivos menos estrictos y evitar hipoglucemias');
    return { titulo, txt, basal, prandial, plus, farmacos, necesitaDosis: d.previo === 'insulina' || d.hba1c >= 7 };
  }

  /* ---------- Texto para la hoja de tratamiento ---------- */

  const CONTROLES = {
    dcc: 'antes de desayuno, comida y cena', '8h': 'cada 8 horas', '6h': 'cada 6 horas', '4h': 'cada 4 horas',
  };

  /**
   * Pauta de corrección lista para copiar. col = columna SEMI; conPrandial = hay rápida pautada en las comidas.
   * Sin rápida pautada, las filas que restan pasan a «no administrar».
   */
  function ordenCorreccion(col, rapida, controles, conPrandial) {
    const l = [];
    l.push(`Glucemia capilar ${CONTROLES[controles] || CONTROLES.dcc}.`);
    l.push(`Pauta de corrección con insulina ${rapida} s.c.` + (conPrandial ? ' (sumar o restar a la dosis pautada):' : ':'));
    l.push('- <70 mg/dl: no administrar; protocolo de hipoglucemia.');
    if (conPrandial) l.push('- 70–79 mg/dl: restar el 50 % de la dosis pautada.');
    else l.push('- 70–140 mg/dl: no administrar.');
    for (const [a, b, u] of ESCALA) {
      const ui = u[col];
      if (!conPrandial && ui <= 0) continue;
      const rango = b === Infinity ? '>400' : `${a}–${b}`;
      const txt = ui === 0 ? 'dosis pautada, sin cambios' : (ui > 0 ? '+' : '−') + Math.abs(ui) + ' UI';
      l.push(`- ${rango} mg/dl: ${txt}` + (b === Infinity ? ' y avisar al médico.' : '.'));
    }
    return l;
  }

  /** Líneas de insulina programada. prandial = número (igual en las 3 comidas) o array [D, C, Ce]. */
  function ordenPauta({ basal, basalNombre, basalHora, prandial, rapida }) {
    const l = [];
    if (basal) l.push(`Insulina ${basalNombre} ${basal} UI s.c. ${basalHora || 'una vez al día, siempre a la misma hora'}.`);
    const p = Array.isArray(prandial) ? prandial : prandial ? [prandial, prandial, prandial] : null;
    if (p && p.some((x) => x > 0)) l.push(`Insulina ${rapida} ${p.join('-')} UI s.c. antes de desayuno, comida y cena (no administrar si no come).`);
    return l;
  }

  /* ---------- Instrucciones para el paciente al alta ---------- */

  const HORAS = { noche: 'por la noche (por ejemplo, a las 22 h)', cena: 'con la cena', desayuno: 'con el desayuno' };

  /** Factor de sensibilidad (regla de 1800 para análogos, 1500 para regular), redondeado a 10 y entre 20 y 100 mg/dl. */
  function factorSensibilidad(dtd, rapida) {
    const regla = rapida === 'regular' ? 1500 : 1800;
    return Math.min(100, Math.max(20, Math.round(regla / dtd / 10) * 10));
  }

  /**
   * Texto práctico para el informe de alta: dosis y hora de cada insulina, controles, ajuste de la lenta
   * (ADA 2026, secc. 9: +2 UI cada 3 días hasta objetivo; −10–20 % si hipoglucemia) y de la rápida
   * (mitad de dosis con <80, como en planta; corrección con la regla de 1800/1500 por encima de 150 mg/dl).
   * Objetivo en ayunas 80–130 mg/dl, o 90–150 si es mayor frágil (ADA 2026, secc. 13).
   */
  function instruccionesAlta({ basal, prandial, plus, basalNombre, rapida, hora, fragil }) {
    const [lo, hi] = fragil ? [90, 150] : [80, 130];
    const l = [];
    l.push('TRATAMIENTO CON INSULINA');
    if (basal) l.push(`- Insulina ${basalNombre} (lenta): ${basal} unidades ${HORAS[hora] || HORAS.noche}, todos los días a la misma hora.`);
    const cuando = rapida === 'regular' ? ', 20–30 minutos antes de comer.' : ', justo antes de comer (0–15 minutos).';
    if (prandial && plus) l.push(`- Insulina ${rapida} (rápida): ${prandial} unidades antes de la comida principal (la que más hidratos tenga, normalmente la comida)` + cuando + ' Si no va a comer, no se la ponga.');
    else if (prandial) l.push(`- Insulina ${rapida} (rápida): ${prandial} unidades antes del desayuno, ${prandial} antes de la comida y ${prandial} antes de la cena` + cuando + ' Si no va a comer, no se la ponga.');
    l.push('');
    l.push('CONTROLES DE GLUCEMIA');
    l.push(prandial && plus ? '- En ayunas todos los días y antes de la comida principal, y siempre que note síntomas de hipoglucemia.' : prandial ? '- Antes del desayuno, de la comida y de la cena, y siempre que note síntomas de hipoglucemia.'
      : '- En ayunas todos los días mientras se ajusta la dosis (después, 2–3 días por semana), y siempre que note síntomas de hipoglucemia.');
    l.push(`- Objetivo en ayunas y antes de las comidas: ${lo}–${hi} mg/dl.`);
    if (basal) {
      const b1 = Math.max(1, R(basal * 0.1)), b2 = Math.max(2, R(basal * 0.2));
      l.push('');
      l.push('AJUSTE DE LA INSULINA LENTA (cada 3 días, según la glucemia en ayunas)');
      l.push(`- Si las glucemias en ayunas de los últimos 3 días están por encima de ${hi} mg/dl: subir 2 unidades.`);
      l.push(`- Si alguna está por debajo de ${lo} mg/dl o ha tenido una hipoglucemia: bajar ${b1}–${b2} unidades.`);
      l.push('- En los demás casos, mantener la misma dosis.');
    }
    if (prandial) {
      const dtd = (basal || 0) + prandial * (plus ? 1 : 3);
      const fs = factorSensibilidad(dtd, rapida);
      l.push('');
      l.push(plus ? 'AJUSTE DE LA INSULINA RÁPIDA (antes de la comida principal, según la glucemia en ese momento)' : 'AJUSTE DE LA INSULINA RÁPIDA (antes de cada comida, según la glucemia en ese momento)');
      l.push('- Menos de 70 mg/dl: no ponerse la rápida; tratar la hipoglucemia (ver abajo) y comer.');
      l.push('- 70–79 mg/dl: ponerse la mitad de la dosis.');
      l.push('- 80–150 mg/dl: la dosis habitual.');
      for (let k = 1; k <= 4; k++) l.push(`- ${150 + (k - 1) * fs + 1}–${150 + k * fs} mg/dl: ${k} ${k === 1 ? 'unidad' : 'unidades'} más.`);
      l.push(`- Más de ${150 + 4 * fs} mg/dl: 5 unidades más, y consultar si se repite.`);
      l.push(plus ? '- Si la glucemia antes de la cena está por encima de 180 mg/dl varios días seguidos, subir 1–2 unidades la dosis de la comida principal.' : '- Si la glucemia antes de la comida siguiente está por encima de 180 mg/dl varios días seguidos, subir 1–2 unidades la dosis de la comida anterior.');
    }
    l.push('');
    l.push('HIPOGLUCEMIA (glucemia menor de 70 mg/dl, o sudor, temblor, hambre, mareo o confusión)');
    l.push('- Tomar 15 g de azúcar (un vaso de zumo o 3 sobres de azúcar en agua), repetir la glucemia a los 15 minutos y repetir si sigue por debajo de 70. Después, comer algo.');
    l.push('- Si las hipoglucemias se repiten, consultar con su médico.');
    return l;
  }

  function fmt(n, dec = 0) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  const API = {
    factorRenal, sitagliptina, ESCALA, COLUMNAS, columnaCorreccion, correccion, ajusteBasal,
    inicio, NOMBRE_ESQUEMA, CORTICOIDES, ukgCorticoide, corticoides, PERFUSION, DILUCIONES, perfusion, transicion,
    INSULINAS, convertir, alta, fmt, CONTROLES, ordenCorreccion, ordenPauta, HORAS, factorSensibilidad, instruccionesAlta,
  };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else raiz.PautasInsulina = API;
})(typeof window !== 'undefined' ? window : globalThis);
