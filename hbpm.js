/* MI Portal Clínico · Comparador de HBPM (enoxaparina, bemiparina, tinzaparina, dalteparina).
   Motor sin interfaz: recibe indicación, peso, tramo de ClCr y riesgo (profilaxis) y devuelve
   una tarjeta por heparina. Fuente: fichas técnicas AEMPS-CIMA (apartado 4.2), revisadas 20/12/2026.
   Criterios prácticos (no literales de ficha, acordar con Javier):
   - ClCr exactamente 30 = sin ajuste (la ficha de enoxaparina solapa 15–30 y 30–50).
   - Bemiparina: tramos 50–70 → 7.500 UI y >70–100 → 10.000 UI (la ficha solapa 70 y 100).
   - Enoxaparina: dosis redondeada a 10 mg (graduación de la jeringa).
   - Tinzaparina: dosis redondeada a 1.000 UI (como la tabla de la ficha).
   - Dalteparina: jeringa precargada más próxima. */
(function (root) {
  'use strict';

  const fmt = (x, d = 0) => Number(x).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: true });
  const miles = (x) => fmt(x).replace(/(\d)(?=(\d{3})+$)/, '$1.'); // 4 cifras también con punto (7.500)
  const ui = (x) => miles(Math.round(x)) + ' UI';
  const ml = (x) => fmt(Math.round(x * 100) / 100, 2).replace(/^(\d+),(\d)$/, '$1,$20') + ' ml';
  const cercana = (x, lista) => lista.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

  const ENOX_JERINGAS = [20, 40, 60, 80, 100, 120, 150]; // mg; 120 y 150 a 150 mg/ml
  const DALTE_JERINGAS = [2500, 5000, 7500, 10000, 12500, 15000, 18000];

  function tarjeta(estado, dosis, pauta, notas, extra) {
    return Object.assign({ estado, dosis, pauta, notas: notas.filter(Boolean) }, extra || {});
  }
  const noRecomendada = (motivo, notas) => tarjeta('no', 'No recomendada', '', [motivo].concat(notas || []));

  function enoxMg(mgkg, peso) {
    const exacta = mgkg * peso;
    const mg = Math.max(10, Math.round(exacta / 10) * 10);
    const jeringa = ENOX_JERINGAS.find((j) => j >= mg);
    const vol = jeringa ? mg / (jeringa > 100 ? 150 : 100) : null;
    return { mg, exacta, jeringa, texto: mg + ' mg' + (vol ? ' (' + ml(vol) + ')' : ''), jer: jeringa ? 'Jeringa de ' + jeringa + ' mg' : 'Más de una jeringa (supera 150 mg)' };
  }

  function enoxaparina(p) {
    const { ind, peso, renal } = p;
    if (renal === 'terminal') return noRecomendada('ClCr <15 ml/min: sin datos fuera de la hemodiálisis.');
    if (ind === 'px') {
      if (renal === 'grave') return tarjeta('ajuste', '20 mg', 'Enoxaparina 20 mg SC cada 24 h', ['ClCr 15–29: dosis reducida de ficha.', 'Paciente médico: 6–14 días.'], { frec: 'cada 24 h' });
      return tarjeta('ok', '40 mg', 'Enoxaparina 40 mg SC cada 24 h', ['Paciente médico: 6–14 días.', peso < 50 ? 'Bajo peso: mayor exposición; vigilar sangrado.' : ''], { frec: 'cada 24 h' });
    }
    if (renal === 'grave') {
      const d = enoxMg(1, peso);
      return tarjeta('ajuste', d.texto, 'Enoxaparina ' + d.mg + ' mg SC cada 24 h', ['1 mg/kg cada 24 h por ClCr 15–29 (calculado ' + fmt(d.exacta, 1) + ' mg).', d.jer + '.'], { frec: 'cada 24 h' });
    }
    const d12 = enoxMg(1, peso), d24 = enoxMg(1.5, peso);
    if (ind === 'cancer') {
      return tarjeta('ok', d12.texto, 'Enoxaparina ' + d12.mg + ' mg SC cada 12 h 5–10 días; después ' + d24.mg + ' mg SC cada 24 h hasta 6 meses',
        ['1 mg/kg cada 12 h durante 5–10 días (' + d12.jer.toLowerCase() + ').', 'Después 1,5 mg/kg cada 24 h hasta 6 meses: ' + d24.texto + ' (' + d24.jer.toLowerCase() + ').'], { frec: 'cada 12 h, 5–10 días', corta: d12.mg + ' mg c/12 h → ' + d24.mg + ' mg c/24 h' });
    }
    return tarjeta('ok', d12.texto, 'Enoxaparina ' + d12.mg + ' mg SC cada 12 h',
      ['1 mg/kg cada 12 h (calculado ' + fmt(d12.exacta, 1) + ' mg). ' + d12.jer + '.'],
      { frec: 'cada 12 h', alternativa: 'Alternativa cada 24 h: ' + d24.texto + ' (1,5 mg/kg), solo si no complicado y bajo riesgo de recurrencia. No en TEP sintomático, obesidad, cáncer, recurrencia ni trombosis iliaca.' });
  }

  function bemiparinaTramo(peso) {
    if (peso < 50) return 5000;
    if (peso <= 70) return 7500;
    if (peso <= 100) return 10000;
    if (peso <= 120) return 12500;
    return null;
  }

  function bemiparina(p) {
    const { ind, peso, renal, riesgo } = p;
    if (renal === 'terminal') return noRecomendada('ClCr <15 ml/min: sin pauta en ficha técnica.');
    if (ind === 'px') {
      const alto = riesgo === 'elevado';
      if (renal === 'grave' && alto) return tarjeta('ajuste', '2.500 UI', 'Bemiparina 2.500 UI SC cada 24 h', ['ClCr 15–29: la ficha recomienda reducir 3.500 UI hasta 2.500 UI.', 'Valorar anti-Xa a las 4 h.'], { frec: 'cada 24 h' });
      const dosis = alto ? 3500 : 2500;
      return tarjeta(renal === 'grave' ? 'aviso' : 'ok', ui(dosis), 'Bemiparina ' + ui(dosis) + ' SC cada 24 h',
        [renal === 'grave' ? 'ClCr 15–29: sin ajuste para 2.500 UI (datos limitados); valorar anti-Xa a las 4 h.' : 'Riesgo ' + (alto ? 'elevado' : 'moderado') + '.'], { frec: 'cada 24 h' });
    }
    const notaCancer = ind === 'cancer' ? 'La ficha no recoge el tratamiento prolongado en cáncer: solo fase aguda (7 ± 2 días).' : '';
    if (renal === 'grave') {
      const d = (bemiparinaTramo(peso) || Math.round(peso * 115 / 500) * 500) * 0.75;
      return tarjeta('ajuste', ui(d), 'Bemiparina ' + ui(d) + ' SC cada 24 h', ['ClCr 15–29: 75 % de la dosis del tramo (≈85 UI/kg). Valorar anti-Xa a las 4 h.', ml(d / 25000) + ' de 25.000 UI/ml.', notaCancer], { frec: 'cada 24 h' });
    }
    const tramo = bemiparinaTramo(peso);
    const dosis = tramo || Math.round(peso * 115 / 500) * 500;
    const nota = tramo ? 'Tramo de peso ' + (peso < 50 ? '<50' : peso <= 70 ? '50–70' : peso <= 100 ? '71–100' : '101–120') + ' kg (≈115 UI/kg).' : '>120 kg: 115 UI/kg (' + ml(dosis / 25000) + ' de 25.000 UI/ml).';
    return tarjeta(ind === 'cancer' ? 'aviso' : 'ok', ui(dosis), 'Bemiparina ' + ui(dosis) + ' SC cada 24 h',
      [nota, notaCancer || 'Indicada en TVP con o sin TEP; 7 ± 2 días.'], { frec: 'cada 24 h' });
  }

  function tinzaparina(p) {
    const { ind, peso, renal, riesgo } = p;
    if (renal !== 'normal') return noRecomendada('ClCr <30 ml/min: no recomendada (sin pauta establecida).', ['Si es imprescindible: con control anti-Xa (sin acumulación demostrada hasta 20 ml/min).']);
    if (ind === 'px') {
      const dosis = riesgo === 'elevado' ? 4500 : 3500;
      const extremo = peso < 50 || peso > 120;
      return tarjeta('ok', ui(dosis), 'Tinzaparina ' + ui(dosis) + ' SC cada 24 h', ['Riesgo ' + (riesgo === 'elevado' ? 'elevado' : 'moderado') + '.'],
        { frec: 'cada 24 h', alternativa: extremo ? 'Peso muy bajo o muy alto: puede usarse 50 UI/kg cada 24 h = ' + ui(Math.round(peso * 50 / 500) * 500) + '.' : '' });
    }
    const dosis = Math.round(peso * 175 / 1000) * 1000;
    const vol = dosis / 20000;
    const jer = [8000, 10000, 12000, 14000, 16000, 18000].find((j) => j >= dosis);
    return tarjeta('ok', ui(dosis) + ' (' + ml(vol) + ')', 'Tinzaparina ' + ui(dosis) + ' SC cada 24 h' + (ind === 'cancer' ? ' durante 6 meses' : ''),
      ['175 UI/kg cada 24 h (calculado ' + ui(peso * 175) + ').', jer ? 'Jeringa de ' + ui(jer) + ' (20.000 UI/ml, graduada cada 1.000 UI).' : 'Supera 18.000 UI: más de una jeringa.', ind === 'cancer' ? 'Cáncer activo: 6 meses y reevaluar.' : ''], { frec: 'cada 24 h' });
  }

  function dalteCancerMantenimiento(peso) {
    if (peso <= 56) return 7500;
    if (peso <= 68) return 10000;
    if (peso <= 82) return 12500;
    if (peso <= 98) return 15000;
    return 18000;
  }

  function dalteparina(p) {
    const { ind, peso, renal, riesgo } = p;
    if (renal === 'terminal') return noRecomendada('ClCr <15 ml/min: sin pauta en ficha técnica.');
    if (ind === 'px') {
      const dosis = riesgo === 'elevado' ? 5000 : 2500;
      return tarjeta(renal === 'grave' ? 'aviso' : 'ok', ui(dosis), 'Dalteparina ' + ui(dosis) + ' SC cada 24 h',
        [renal === 'grave' ? 'ClCr 15–29: la ficha no da ajuste; precaución y valorar anti-Xa.' : 'Riesgo ' + (riesgo === 'elevado' ? 'elevado' : 'moderado') + '.'], { frec: 'cada 24 h' });
    }
    const dia = Math.min(peso * 200, 18000);
    const jerDia = cercana(dia, DALTE_JERINGAS);
    if (ind === 'cancer') {
      const mant = dalteCancerMantenimiento(peso);
      return tarjeta(renal === 'grave' ? 'aviso' : 'ok', ui(jerDia), 'Dalteparina ' + ui(jerDia) + ' SC cada 24 h el primer mes; después ' + ui(mant) + ' SC cada 24 h hasta 6 meses',
        ['Mes 1: 200 UI/kg cada 24 h, máximo 18.000 UI (jeringa más próxima).', 'Meses 2–6: ' + ui(mant) + ' cada 24 h (≈150 UI/kg, tabla de ficha).',
          renal === 'grave' ? 'Insuficiencia renal: si creatinina >3 veces el límite alto, ajustar con anti-Xa (1 UI/ml, 0,5–1,5 a las 4–6 h).' : ''], { frec: 'cada 24 h', corta: ui(jerDia) + ' → ' + ui(mant) + ' c/24 h' });
    }
    if (renal === 'grave') return tarjeta('aviso', 'Individualizar', '', ['ClCr 15–29: la ficha no da pauta. Si se usa, ajustar con anti-Xa (0,5–1 UI/ml a las 3–4 h).']);
    const c12 = cercana(peso * 100, DALTE_JERINGAS);
    if (peso * 200 > 18000) {
      return tarjeta('ok', ui(c12), 'Dalteparina ' + ui(c12) + ' SC cada 12 h',
        ['Necesita >18.000 UI/día: la ficha recomienda 100 UI/kg cada 12 h (calculado ' + ui(peso * 100) + ', jeringa más próxima).'],
        { frec: 'cada 12 h', alternativa: 'Cada 24 h: máximo 18.000 UI.' });
    }
    return tarjeta('ok', ui(jerDia), 'Dalteparina ' + ui(jerDia) + ' SC cada 24 h',
      ['200 UI/kg cada 24 h (calculado ' + ui(peso * 200) + ', jeringa más próxima).'],
      { frec: 'cada 24 h', alternativa: 'Cada 12 h si riesgo de sangrado o se va a monitorizar anti-Xa: ' + ui(c12) + ' (100 UI/kg).' });
  }

  function tramoRenal(clcr) {
    if (!Number.isFinite(clcr)) return '';
    return clcr < 15 ? 'terminal' : clcr < 30 ? 'grave' : 'normal';
  }

  function cockcroftGault(edad, sexo, peso, creat) {
    if (!(edad >= 18 && edad <= 120) || !['m', 'f'].includes(sexo) || !(peso >= 20 && peso <= 300) || !(creat >= 0.1 && creat <= 20)) return NaN;
    return ((140 - edad) * peso) / (72 * creat) * (sexo === 'f' ? 0.85 : 1);
  }

  function calcular(p) {
    if (!['tx', 'cancer', 'px'].includes(p.ind)) return null;
    if (!(p.peso >= 30 && p.peso <= 250)) return null;
    if (!['normal', 'grave', 'terminal'].includes(p.renal)) return null;
    if (p.ind === 'px' && !['moderado', 'elevado'].includes(p.riesgo)) return null;
    return { eno: enoxaparina(p), bem: bemiparina(p), tin: tinzaparina(p), dal: dalteparina(p) };
  }

  // Texto corto para las tablas.
  function corta(t) {
    if (t.corta) return t.corta;
    if (t.estado === 'no') return 'No recomendada';
    if (!t.pauta) return 'Individualizar';
    return t.dosis.replace(/ \(.*\)$/, '') + (t.frec ? ' ' + t.frec.replace('cada ', 'c/') : '');
  }

  // Tablas propias de cada heparina, con tramos de peso que salen de la misma lógica de cálculo
  // (pesos enteros de 30 a 150 kg agrupados cuando la dosis no cambia).
  const COLS = {
    eno: { tx: ['1 mg/kg cada 12 h'], cancer: ['1 mg/kg cada 12 h (5–10 días)'], grave: ['1 mg/kg cada 24 h'] },
    bem: { normal: ['Dosis cada 24 h', 'Volumen'], grave: ['Dosis cada 24 h (75 %)', 'Volumen'] },
    tin: { normal: ['Dosis cada 24 h', 'Volumen'] },
    dal: { tx: ['Dosis', 'Frecuencia'], cancer: ['Mes 1, cada 24 h', 'Meses 2–6, cada 24 h'] }
  };
  function fila(k, ind, renal, w) {
    if (k === 'eno') {
      return [enoxMg(1, w).mg + ' mg'];
    }
    if (k === 'bem') {
      const base = bemiparinaTramo(w) || Math.round(w * 115 / 500) * 500;
      const d = renal === 'grave' ? base * 0.75 : base;
      return [ui(d), ml(d / 25000)];
    }
    if (k === 'tin') { const d = Math.round(w * 175 / 1000) * 1000; return [ui(d), ml(d / 20000)]; }
    if (ind === 'cancer') return [ui(cercana(Math.min(w * 200, 18000), DALTE_JERINGAS)), ui(dalteCancerMantenimiento(w))];
    if (w * 200 > 18000) return [ui(cercana(w * 100, DALTE_JERINGAS)), 'cada 12 h'];
    return [ui(cercana(w * 200, DALTE_JERINGAS)), 'cada 24 h'];
  }
  function bloqueo(k, ind, renal) {
    if (renal === 'terminal') return k === 'eno' ? 'ClCr <15: no recomendada.' : k === 'tin' ? 'ClCr <30: no recomendada.' : 'ClCr <15: sin pauta en ficha técnica.';
    if (k === 'tin' && renal === 'grave') return 'ClCr <30: no recomendada (sin pauta establecida). Si es imprescindible, con control anti-Xa.';
    if (k === 'dal' && renal === 'grave' && ind === 'tx') return 'ClCr 15–29: la ficha no da pauta. Si se usa, ajustar con anti-Xa (0,5–1 UI/ml a las 3–4 h).';
    return '';
  }
  function columnas(k, ind, renal) {
    const c = COLS[k];
    if (k === 'eno') return renal === 'grave' ? c.grave : c[ind];
    if (k === 'bem') return c[renal];
    if (k === 'tin') return c.normal;
    return c[ind];
  }
  // Último tramo «por kg» (fuera de los tramos fijos de ficha) en una sola fila.
  const CORTE = { bem: [120, '115 UI/kg'], tin: [105, '175 UI/kg (fuera de la tabla de ficha)'] };

  function tablaHeparina(k, ind, renal) {
    if (ind === 'px') {
      const filas = ['normal', 'grave', 'terminal'].map((r) => {
        const m = calcular({ ind, peso: 70, renal: r, riesgo: 'moderado' })[k], e = calcular({ ind, peso: 70, renal: r, riesgo: 'elevado' })[k];
        const t = (c) => (c.estado === 'no' ? 'No recomendada' : c.dosis);
        return { etiqueta: { normal: '≥30', grave: '15–29', terminal: '<15' }[r], clave: r, celdas: [t(m), t(e)], estado: e.estado };
      });
      return { cabecera: ['ClCr (ml/min)', 'Riesgo moderado', 'Riesgo elevado'], filas };
    }
    const msg = bloqueo(k, ind, renal);
    if (msg) return { mensaje: msg };
    const grupos = [];
    for (let w = 30; w <= 150; w++) {
      const celdas = fila(k, ind, renal, w), clave = JSON.stringify(celdas), ult = grupos[grupos.length - 1];
      if (ult && ult.clave === clave) ult.hasta = w; else grupos.push({ desde: w, hasta: w, clave, celdas });
    }
    let filas = grupos;
    const corte = CORTE[k] ? (k === 'bem' && renal === 'grave' ? [120, '≈85 UI/kg'] : CORTE[k]) : null;
    if (corte) {
      const dentro = grupos.filter((g) => g.desde <= corte[0]);
      dentro[dentro.length - 1].hasta = Math.min(dentro[dentro.length - 1].hasta, corte[0]);
      filas = dentro.concat([{ desde: corte[0] + 1, hasta: 999, celdas: [corte[1], '—'] }]);
    }
    if (k === 'tin' && filas[0].desde < 32) filas[0] = { desde: 30, hasta: 31, celdas: ['175 UI/kg (fuera de la tabla de ficha)', '—'] };
    filas = filas.map((g, n) => ({
      desde: g.desde, hasta: g.hasta, celdas: g.celdas,
      etiqueta: n === 0 ? '<' + (g.hasta + 1) : g.hasta >= 150 ? (g.hasta === 999 ? '>' + (g.desde - 1) : '≥' + g.desde) : g.desde === g.hasta ? String(g.desde) : g.desde + '–' + g.hasta
    }));
    return { cabecera: ['Peso (kg)'].concat(columnas(k, ind, renal)), filas };
  }

  const api = { calcular, cockcroftGault, tramoRenal, bemiparinaTramo, tablaHeparina };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HBPM = api;
})(this);
