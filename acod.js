/* MI Portal Clínico · Anticoagulantes orales directos (apixabán, rivaroxabán, edoxabán, dabigatrán).
   Motor sin interfaz: recibe indicación, tramos de ClCr, edad, peso y creatinina, fármacos asociados y
   situaciones especiales, y devuelve una tarjeta por anticoagulante.
   Fuente: fichas técnicas AEMPS-CIMA (apartados 4.2 a 4.6), revisadas el 22/12/2026;
   comparativa y sangrado (también 4.9, 5.1 y 5.2), el 27/12/2026.
   Criterios prácticos (no literales de ficha, acordar con Javier):
   - Tramo único 30–50. Con ClCr de 50 exacto, rivaroxabán no se reduce (su corte es <50).
   - Child-Pugh B: apixabán y edoxabán con precaución (ficha). Dabigatrán: su ficha no usa Child-Pugh, lo
     contraindica en hepatopatía que pueda afectar a la supervivencia; aquí se aplica a Child-Pugh B y C.
   - «Riesgo alto de sangrado» solo cambia dabigatrán y el mantenimiento de rivaroxabán con ClCr ≤50. */
(function (root) {
  'use strict';

  const FARMACOS = { api: 'Apixabán', riv: 'Rivaroxabán', edo: 'Edoxabán', dab: 'Dabigatrán' };
  const RENAL = { alto: '>50', medio: '30–50', bajo: '15–29', min: '<15' };
  const EDAD = { e0: '<75', e75: '75–79', e80: '≥80' };
  const PESO = { p0: '≤60', p1: '>60' };
  const CREAT = { c0: '<1,5', c1: '≥1,5' };
  const IND = { fa: 'Fibrilación auricular', tx: 'TVP / TEP: tratamiento', ext: 'TVP / TEP: a partir de 6 meses', px: 'Prótesis de cadera o rodilla' };
  const ASOC = {
    vera: 'Verapamilo', amio: 'Amiodarona o quinidina', drone: 'Dronedarona',
    eri: 'Eritromicina', clari: 'Claritromicina', keto: 'Ketoconazol', itra: 'Itraconazol', posa: 'Voriconazol o posaconazol',
    ciclo: 'Ciclosporina', tacro: 'Tacrólimus', ip: 'Ritonavir u otro inhibidor de la proteasa', gle: 'Glecaprevir/pibrentasvir',
    induc: 'Rifampicina, carbamazepina, fenitoína, fenobarbital o hipérico', aap: 'Antiagregante o AINE'
  };
  const SITUA = {
    valv: 'Prótesis mecánica o estenosis mitral moderada-grave', saf: 'Síndrome antifosfolipídico', emb: 'Embarazo o lactancia',
    childb: 'Cirrosis Child-Pugh B', childc: 'Cirrosis Child-Pugh C o con coagulopatía', obes: 'Peso >120 kg o IMC >40', sang: 'Gastritis, esofagitis, reflujo o riesgo alto de sangrado'
  };

  const ORDEN = ['ok', 'ajuste', 'valorar', 'aviso', 'no'];
  const peor = (a, b) => (ORDEN.indexOf(b) > ORDEN.indexOf(a) ? b : a);
  const c12 = 'cada 12 h', c24 = 'cada 24 h';

  // Datos que usa cada fármaco según la indicación
  const DATOS = {
    api: { fa: ['renal', 'edad', 'peso', 'creat'], tx: ['renal'], ext: ['renal'], px: ['renal'] },
    riv: { fa: ['renal'], tx: ['renal'], ext: ['renal'], px: ['renal'] },
    edo: { fa: ['renal', 'peso'], tx: ['renal', 'peso'], ext: ['renal', 'peso'], px: [] },
    dab: { fa: ['renal', 'edad'], tx: ['renal', 'edad'], ext: ['renal', 'edad'], px: ['renal', 'edad'] }
  };
  const necesita = (ind) => (ind ? ['renal', 'edad', 'peso', 'creat'].filter((d) => Object.keys(DATOS).some((k) => DATOS[k][ind].includes(d))) : ['renal']);

  /* Motivos que descartan el fármaco sea cual sea la dosis */
  function descartar(k, p) {
    const a = (x) => p.asoc.includes(x), s = (x) => p.situa.includes(x), m = [];
    if (k === 'edo' && p.ind === 'px') m.push('Sin indicación en prótesis de cadera o rodilla.');
    if (s('valv')) m.push('Prótesis mecánica o estenosis mitral moderada-grave: usar un antivitamina K.');
    if (s('saf')) m.push('Síndrome antifosfolipídico con trombosis: usar un antivitamina K, sobre todo si es triple positivo.');
    if (s('emb')) m.push('Embarazo o lactancia: usar HBPM.');
    if (k === 'dab' && (s('childb') || s('childc'))) m.push('Contraindicado en hepatopatía que pueda afectar a la supervivencia.');
    else if (s('childc')) m.push('Hepatopatía grave o con coagulopatía.');
    if (s('obes') && (p.ind === 'tx' || p.ind === 'ext') && (k === 'edo' || k === 'dab')) m.push('Peso >120 kg o IMC >40: no recomendado en TVP/TEP, faltan datos.');
    if (s('childb') && k === 'riv') m.push('Contraindicado en Child-Pugh B.');
    if (k === 'dab' && (p.renal === 'bajo' || p.renal === 'min')) m.push('Contraindicado con ClCr <30.');
    else if (p.renal === 'min') m.push('No recomendado con ClCr <15 ni en diálisis.');
    if (k === 'api' || k === 'riv') {
      for (const x of ['keto', 'itra', 'posa', 'ip']) if (a(x)) m.push(ASOC[x] + ': no recomendado.');
      if (k === 'riv' && a('drone')) m.push('Dronedarona: evitar.');
      if (a('induc') && (k === 'riv' || p.ind === 'tx')) m.push('Inductor potente: baja el nivel, evitar.');
    }
    if (k === 'dab') {
      for (const x of ['keto', 'itra', 'ciclo', 'drone', 'gle']) if (a(x)) m.push(ASOC[x] + ': contraindicado.');
      for (const x of ['tacro', 'ip']) if (a(x)) m.push(ASOC[x] + ': no recomendado.');
      if (a('induc')) m.push('Inductor potente: baja el nivel, evitar.');
    }
    return m;
  }

  /* Notas de precaución que no cambian la dosis */
  function precauciones(k, p, notas) {
    const a = (x) => p.asoc.includes(x), s = (x) => p.situa.includes(x), n = [];
    if (p.renal === 'bajo') n.push('ClCr 15–29: poca experiencia, vigilar sangrado.');
    if (s('childb')) n.push('Child-Pugh B: con precaución, sin ajuste de dosis.');
    if (k === 'api' && a('induc')) n.push('Inductor potente: puede perder eficacia.');
    if (k === 'edo') {
      if (a('induc')) n.push('Inductor potente: puede perder eficacia.');
      for (const x of ['itra', 'posa', 'ip', 'gle', 'tacro']) if (a(x)) n.push(ASOC[x] + ': sin estudios con edoxabán.');
    }
    if (k === 'riv' && p.renal !== 'alto') for (const x of ['clari', 'eri']) if (a(x)) n.push(ASOC[x] + ' con ClCr reducido: sube más el nivel.');
    if (k === 'dab' && a('posa')) n.push('Posaconazol: con precaución.');
    if (k === 'dab' && a('clari')) notas.push('Claritromicina: vigilar sangrado.');
    if (a('aap')) n.push('Antiagregante o AINE: más sangrado; revisar si es imprescindible.');
    return n;
  }

  const T = (estado, dosis, frec, pauta, notas, x) => Object.assign({ estado, dosis, frec, pauta, notas: notas.filter(Boolean), alternativa: '', despues: '' }, x);

  function apixaban(p) {
    if (p.ind === 'fa') {
      const nombres = [p.edad === 'e80' && '≥80 años', p.peso === 'p0' && '≤60 kg', p.creat === 'c1' && 'creatinina ≥1,5'].filter(Boolean).join(', ');
      const cr = [p.edad && p.edad === 'e80', p.peso && p.peso === 'p0', p.creat && p.creat === 'c1'];
      const si = cr.filter((x) => x === true).length, no = cr.filter((x) => x === false).length;
      if (p.renal === 'bajo') return T('ajuste', '2,5 mg', c12, 'Apixabán 2,5 mg VO cada 12 h', ['Reducida por ClCr 15–29.']);
      if (si >= 2) return T('ajuste', '2,5 mg', c12, 'Apixabán 2,5 mg VO cada 12 h', ['Reducida: cumple ' + si + ' de 3 criterios (' + nombres + ').']);
      if (no < 2) return null;
      return T('ok', '5 mg', c12, 'Apixabán 5 mg VO cada 12 h', [si ? 'Cumple un solo criterio (' + nombres + '): no se reduce.' : 'No cumple criterios de reducción.']);
    }
    if (p.ind === 'tx') return T('ok', '10 mg', c12 + ', 7 días', 'Apixabán 10 mg VO cada 12 h durante 7 días; después 5 mg cada 12 h', ['Sin heparina previa. No se reduce por edad, peso ni creatinina.'], { despues: '5 mg cada 12 h' });
    if (p.ind === 'ext') return T('ok', '2,5 mg', c12, 'Apixabán 2,5 mg VO cada 12 h', ['Tras completar 6 meses de tratamiento.']);
    return T('ok', '2,5 mg', c12, 'Apixabán 2,5 mg VO cada 12 h', ['Primera dosis 12–24 h después de la cirugía.', 'Cadera 32–38 días; rodilla 10–14 días.']);
  }

  function rivaroxaban(p) {
    const ir = p.renal !== 'alto';
    if (p.ind === 'fa') return ir
      ? T('ajuste', '15 mg', c24 + ', con comida', 'Rivaroxabán 15 mg VO cada 24 h con comida', ['Reducida por ClCr <50.'])
      : T('ok', '20 mg', c24 + ', con comida', 'Rivaroxabán 20 mg VO cada 24 h con comida', ['Solo se reduce por función renal.']);
    if (p.ind === 'tx') return T(ir ? 'valorar' : 'ok', '15 mg', c12 + ', 21 días', 'Rivaroxabán 15 mg VO cada 12 h con comida durante 21 días; después 20 mg cada 24 h con comida',
      ['Sin heparina previa. Siempre con comida.'], { despues: '20 mg cada 24 h', alternativa: ir ? 'Desde el día 22 valorar 15 mg cada 24 h si pesa más el sangrado que la recurrencia. Los primeros 21 días no se reducen.' : '' });
    if (p.ind === 'ext') return T('ok', '10 mg', c24, 'Rivaroxabán 10 mg VO cada 24 h', ['Tras completar 6 meses de tratamiento. Sin ajuste renal.'],
      { alternativa: 'Riesgo alto de recurrencia: 20 mg cada 24 h con comida' + (ir ? ' (valorar 15 mg por el ClCr).' : '.') });
    return T('ok', '10 mg', c24, 'Rivaroxabán 10 mg VO cada 24 h', ['Primera dosis 6–10 h después de la cirugía, si no sangra.', 'Cadera 5 semanas; rodilla 2 semanas.']);
  }

  function edoxaban(p) {
    const inh = ['ciclo', 'drone', 'eri', 'keto'].filter((x) => p.asoc.includes(x));
    const m = [p.renal !== 'alto' && 'ClCr 15–50', p.peso === 'p0' && 'peso ≤60 kg', ...inh.map((x) => ASOC[x].toLowerCase())].filter(Boolean);
    if (!m.length && !p.peso) return null;
    const mg = m.length ? '30 mg' : '60 mg';
    const n = [m.length ? 'Reducida por ' + m.join(', ') + '.' : 'No cumple criterios de reducción.'];
    if (p.ind === 'tx') n.unshift('Antes, al menos 5 días de HBPM u otra heparina, sin solaparlos.');
    if (p.ind === 'ext') n.push('No hay dosis menor por llevar más de 6 meses.');
    if (p.ind === 'fa' && p.renal === 'alto') n.push('Con ClCr muy alto puede ser menos eficaz: valorar otro.');
    return T(m.length ? 'ajuste' : 'ok', mg, c24, (p.ind === 'tx' ? 'Tras ≥5 días de heparina: e' : 'E') + 'doxabán ' + mg + ' VO cada 24 h', n);
  }

  function dabigatran(p) {
    const vera = p.asoc.includes('vera'), medio = p.renal === 'medio';
    if (p.ind === 'px') {
      const m = [(p.edad === 'e75' || p.edad === 'e80') && 'edad ≥75 años', medio && 'ClCr 30–50', vera && 'verapamilo', p.asoc.includes('amio') && 'amiodarona o quinidina'].filter(Boolean);
      if (!m.length && !p.edad) return null;
      const dur = 'Cadera 28–35 días; rodilla 10 días.';
      return m.length
        ? T('ajuste', '150 mg', c24, 'Dabigatrán 75 mg VO 1–4 h tras la cirugía; desde el día siguiente 150 mg cada 24 h', ['Primera dosis: 75 mg, 1–4 h después de la cirugía, si no sangra.', 'Reducida por ' + m.join(', ') + '.', dur], { alternativa: medio && vera ? 'ClCr 30–50 con verapamilo: valorar 75 mg cada 24 h.' : '' })
        : T('ok', '220 mg', c24, 'Dabigatrán 110 mg VO 1–4 h tras la cirugía; desde el día siguiente 220 mg cada 24 h', ['Primera dosis: 110 mg, 1–4 h después de la cirugía, si no sangra.', dur]);
    }
    const m = [p.edad === 'e80' && 'edad ≥80 años', vera && 'verapamilo'].filter(Boolean);
    if (!m.length && !p.edad) return null;
    const pre = p.ind === 'tx' ? 'Tras ≥5 días de heparina: d' : 'D', n = [];
    if (p.ind === 'tx') n.push('Antes, al menos 5 días de HBPM u otra heparina, sin solaparlos.');
    if (m.length) {
      n.push('Reducida por ' + m.join(' y ') + '.');
      if (vera) n.push('Tomar el verapamilo a la vez.');
      return T('ajuste', '110 mg', c12, pre + 'abigatrán 110 mg VO cada 12 h', n);
    }
    const v = [p.edad === 'e75' && 'edad 75–79 años', medio && 'ClCr 30–50', p.situa.includes('sang') && 'riesgo de sangrado'].filter(Boolean);
    if (p.ind === 'ext') n.push('No hay dosis menor por llevar más de 6 meses.');
    if (!v.length) n.push('No cumple criterios de reducción.');
    return T(v.length ? 'valorar' : 'ok', '150 mg', c12, pre + 'abigatrán 150 mg VO cada 12 h', n, { alternativa: v.length ? 'Valorar 110 mg cada 12 h por ' + v.join(', ') + '.' : '' });
  }

  const MOTOR = { api: apixaban, riv: rivaroxaban, edo: edoxaban, dab: dabigatran };

  function calcular(d) {
    if (!IND[d.ind]) return null;
    const p = Object.assign({ renal: '', edad: '', peso: '', creat: '' }, d, { asoc: d.asoc || [], situa: d.situa || [] });
    const r = {};
    for (const k of Object.keys(FARMACOS)) {
      const m = descartar(k, p);
      if (m.length) { r[k] = T('no', 'No usar', '', '', m); continue; }
      const t = p.renal ? MOTOR[k](p) : null;
      if (!t) { r[k] = { estado: 'falta', falta: DATOS[k][p.ind].filter((x) => !p[x]) }; continue; }
      const av = precauciones(k, p, t.notas);
      if (av.length) t.estado = peor(t.estado, 'aviso');
      t.notas = t.notas.concat(av);
      r[k] = t;
    }
    return r;
  }

  /* Tabla de una indicación: filas de ClCr, adulto <75 años, >60 kg, creatinina <1,5 y sin interacciones */
  function tabla(ind) {
    return Object.keys(RENAL).map((renal) => {
      const r = calcular({ ind, renal, edad: 'e0', peso: 'p1', creat: 'c0' });
      return { clave: renal, etiqueta: RENAL[renal], celdas: Object.keys(FARMACOS).map((k) => {
        const t = r[k];
        if (t.estado === 'no') return { texto: k === 'edo' && ind === 'px' ? 'Sin indicación' : k === 'dab' ? 'Contraindicado' : 'No recomendado', estado: 'no' };
        const f = (s) => s.replace(', con comida', '').replace('cada ', 'c/');
        return { texto: t.dosis + ' ' + f(t.frec) + (t.despues ? ' → ' + f(t.despues) : ''), estado: t.estado };
      }) };
    });
  }

  /* Tablas de TVP/TEP: fases y situaciones clínicas. Celda: 'texto' o ['texto', 'no' | 'red' (dosis reducida)].
     Las filas con «caso» se comprueban en las pruebas contra calcular(). */
  const NO = (t) => [t, 'no'], RED = (t) => [t, 'red'];
  const ETV_FASES = [['', [
    { f: 'Inicio', c: ['10 mg/12 h (7 días)', '15 mg/12 h (21 días)', 'HBPM al menos 5 días', 'HBPM al menos 5 días'] },
    { f: 'Después, hasta 6 meses', c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h'] },
    { f: 'A partir de 6 meses', c: ['2,5 mg/12 h', '10 mg/24 h (20 mg si alto riesgo de recurrencia)', '60 mg/24 h', '150 mg/12 h'] }
  ]]];
  const ETV_SITUA = [
    ['Aclaramiento de creatinina (ml/min)', [
      { f: '>50', caso: { renal: 'alto' }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h'] },
      { f: '30–50', caso: { renal: 'medio' }, c: ['5 mg/12 h', '20 mg/24 h (valorar 15 mg)', RED('30 mg/24 h'), '150 mg/12 h (valorar 110 mg)'] },
      { f: '15–29', caso: { renal: 'bajo' }, c: ['5 mg/12 h (con precaución)', '20 mg/24 h (con precaución; valorar 15 mg)', RED('30 mg/24 h (con precaución)'), NO('Contraindicado')] },
      { f: '<15 o diálisis', caso: { renal: 'min' }, c: [NO('No recomendado'), NO('No recomendado'), NO('No recomendado'), NO('Contraindicado')] }]],
    ['Peso', [
      { f: '≤60 kg', caso: { peso: 'p0' }, c: ['5 mg/12 h', '20 mg/24 h', RED('30 mg/24 h'), '150 mg/12 h'] },
      { f: '>120 kg o IMC >40', caso: { situa: ['obes'] }, c: ['5 mg/12 h', '20 mg/24 h', NO('No recomendado'), NO('No recomendado')] }]],
    ['Insuficiencia hepática', [
      { f: 'Leve (Child-Pugh A)', c: ['5 mg/12 h (con precaución)', '20 mg/24 h', '60 mg/24 h (con precaución)', '150 mg/12 h'] },
      { f: 'Moderada (Child-Pugh B)', caso: { situa: ['childb'] }, c: ['5 mg/12 h (con precaución)', NO('Contraindicado'), '60 mg/24 h (con precaución)', NO('Contraindicado')] },
      { f: 'Grave o con coagulopatía', caso: { situa: ['childc'] }, c: [NO('No usar'), NO('No usar'), NO('No usar'), NO('No usar')] }]],
    ['Edad', [
      { f: '75–79 años', caso: { edad: 'e75' }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h (valorar 110 mg)'] },
      { f: '≥80 años', caso: { edad: 'e80' }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', RED('110 mg/12 h')] }]],
    ['Otros', [
      { f: 'Gastritis, esofagitis, reflujo o riesgo de sangrado', caso: { situa: ['sang'] }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h (valorar 110 mg)'] }]]
  ];

  /* Fibrilación auricular, con el mismo formato */
  const FA_SITUA = [
    ['Aclaramiento de creatinina (ml/min)', [
      { f: '>50', caso: { renal: 'alto' }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h'] },
      { f: '30–50', caso: { renal: 'medio' }, c: ['5 mg/12 h', RED('15 mg/24 h'), RED('30 mg/24 h'), '150 mg/12 h (valorar 110 mg)'] },
      { f: '15–29', caso: { renal: 'bajo' }, c: [RED('2,5 mg/12 h'), RED('15 mg/24 h (con precaución)'), RED('30 mg/24 h (con precaución)'), NO('Contraindicado')] },
      { f: '<15 o diálisis', caso: { renal: 'min' }, c: [NO('No recomendado'), NO('No recomendado'), NO('No recomendado'), NO('Contraindicado')] }]],
    ['Edad', [
      { f: '75–79 años', caso: { edad: 'e75' }, c: ['5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h (valorar 110 mg)'] },
      { f: '≥80 años', caso: { edad: 'e80' }, c: ['5 mg/12 h (o 2,5 mg, ver abajo)', '20 mg/24 h', '60 mg/24 h', RED('110 mg/12 h')] }]],
    ['Peso', [
      { f: '≤60 kg', caso: { peso: 'p0' }, c: ['5 mg/12 h (o 2,5 mg, ver abajo)', '20 mg/24 h', RED('30 mg/24 h'), '150 mg/12 h'] }]],
    ['Dos o tres de: ≥80 años, ≤60 kg, creatinina ≥1,5 mg/dl', [
      { f: 'Apixabán se reduce', c: [RED('2,5 mg/12 h'), 'Según las demás filas', 'Según las demás filas', 'Según las demás filas'] }]],
    ...ETV_SITUA.filter(([t]) => t === 'Insuficiencia hepática' || t === 'Otros')
  ];

  /* Fibrilación auricular: criterios de reducción por fármaco. Una línea por criterio.
     Coinciden con la ficha técnica; las pruebas los contrastan con calcular(). */
  const FA_CRITERIOS = [
    ['Dosis habitual', '5 mg/12 h', '20 mg/24 h', '60 mg/24 h', '150 mg/12 h'],
    ['Dosis reducida', ['2,5 mg/12 h', 'ajuste'], ['15 mg/24 h', 'ajuste'], ['30 mg/24 h', 'ajuste'], ['110 mg/12 h', 'ajuste']],
    ['Reducir si', 'Dos o más de:\n· ≥80 años\n· ≤60 kg\n· Creatinina ≥1,5 mg/dl\nO solo con ClCr 15–29', 'ClCr 15–49', 'Uno o más de:\n· ClCr 15–50\n· ≤60 kg\n· Ciclosporina, dronedarona, eritromicina o ketoconazol', 'Uno o más de:\n· ≥80 años\n· Verapamilo'],
    ['Valorar reducir si', '—', '—', '—', '· 75–79 años\n· ClCr 30–50\n· Gastritis, esofagitis o reflujo\n· Otro riesgo alto de sangrado'],
    ['No usar si', ['ClCr <15 o diálisis', 'no'], ['ClCr <15 o diálisis', 'no'], ['ClCr <15 o diálisis', 'no'], ['ClCr <30', 'no']]
  ];

  function cockcroftGault(edad, sexo, peso, creat) {
    if (!(edad >= 18 && edad <= 120) || !['m', 'f'].includes(sexo) || !(peso >= 20 && peso <= 300) || !(creat >= 0.1 && creat <= 20)) return NaN;
    return ((140 - edad) * peso) / (72 * creat) * (sexo === 'f' ? 0.85 : 1);
  }
  const tramos = (edad, peso, creat, clcr) => ({
    edad: edad >= 80 ? 'e80' : edad >= 75 ? 'e75' : 'e0', peso: peso <= 60 ? 'p0' : 'p1', creat: creat >= 1.5 ? 'c1' : 'c0',
    renal: clcr < 15 ? 'min' : clcr < 30 ? 'bajo' : clcr <= 50 ? 'medio' : 'alto'
  });

  /* Cambios de anticoagulante */
  const INR = { api: '<2', riv: '≤3 en fibrilación auricular, ≤2,5 en TVP/TEP', edo: '≤2,5', dab: '<2' };
  function cambios(k) {
    const n = FARMACOS[k].toLowerCase();
    return {
      a: [
        ['Acenocumarol o warfarina', 'Suspenderlo y empezar ' + n + ' cuando el INR sea ' + INR[k] + '.'],
        ['HBPM', k === 'riv' || k === 'dab' ? 'Empezar 0–2 h antes de la siguiente inyección, que ya no se pone.' : 'Empezar cuando tocaría la siguiente inyección, que ya no se pone.'],
        ['Heparina sódica IV', k === 'edo' ? 'Parar la perfusión y empezar 4 h después.' : 'Empezar al parar la perfusión.'],
        ['Otro ACOD', 'Empezar cuando tocaría la siguiente toma del anterior.']
      ],
      de: [
        ['Acenocumarol o warfarina', {
          api: 'Dar los dos juntos. Tras 2 días, medir el INR justo antes de la toma y suspender apixabán cuando sea ≥2.',
          riv: 'Dar los dos juntos hasta que el INR sea ≥2. Medirlo justo antes de la toma de rivaroxabán.',
          edo: 'Bajar edoxabán a la mitad (60 → 30 mg, o 30 → 15 mg) y darlo junto al antivitamina K. Suspenderlo con INR ≥2 o, como máximo, a los 14 días. Medir el INR antes de la toma, al menos 3 veces.',
          dab: 'Empezar el antivitamina K 3 días antes de suspender dabigatrán si ClCr ≥50, o 2 días antes si ClCr 30–49. El INR es fiable a partir de 2 días sin dabigatrán.'
        }[k]],
        ['HBPM', k === 'dab' ? 'Primera inyección 12 h después de la última cápsula (24 h si era profilaxis tras prótesis).' : 'Primera inyección cuando tocaría la siguiente toma.'],
        ['Otro ACOD', 'Empezar cuando tocaría la siguiente toma.']
      ]
    };
  }

  /* Comparativa: farmacocinética (apartado 5.2), pruebas de coagulación (4.5 y 5.1) y cambios (4.2) */
  const COMPARATIVA = [
    ['Actúa sobre', 'Factor Xa', 'Factor Xa', 'Factor Xa', 'Trombina (factor IIa)'],
    ['Tomas al día', '2', '1 (2 los primeros 21 días de TVP/TEP)', '1', '2 (1 en prótesis)'],
    ['Con comida', 'Indiferente', 'Sí, 15 y 20 mg', 'Indiferente', 'Indiferente'],
    ['Triturar o sonda', 'Sí', 'Sí, solo con la punta en el estómago. Con 15 y 20 mg, dar comida o nutrición justo después', 'Sí', ['No abrir la cápsula', 'no']],
    ['Efecto máximo', '3–4 h', '2–4 h', '1–2 h', '0,5–2 h (2 h más si se toma con comida)'],
    ['Semivida', '≈12 h', '5–9 h; en mayores, 11–13 h', '10–14 h', '12–14 h; con ClCr 30–49, ≈18 h; con ClCr <30, ≈27 h'],
    ['Eliminación renal', '≈27 %', '≈33 % activo', '≈50 %', '≈85 %'],
    ['Insuficiencia hepática moderada (Child-Pugh B)', 'Precaución', ['Contraindicado', 'no'], 'Precaución', ['Contraindicado', 'no']],
    ['INR y TTPa', 'Cambian poco; no miden el efecto', 'Se alargan según el reactivo; no miden el efecto', 'Cambian poco; no miden el efecto', 'El TTPa orienta; el INR no es fiable'],
    ['Prueba para medir el efecto', 'Anti-Xa calibrado', 'Anti-Xa calibrado', 'Anti-Xa calibrado', 'Tiempo de trombina diluido o de ecarina'],
    ['Pasar desde acenocumarol o warfarina', ...Object.keys(FARMACOS).map((k) => 'Con INR ' + INR[k])],
    ['Pasar a acenocumarol o warfarina', 'Juntos al menos 2 días y hasta INR ≥2', 'Juntos hasta INR ≥2', 'Juntos, con edoxabán a mitad de dosis, hasta INR ≥2 (máximo 14 días)', 'Juntos 3 días si ClCr ≥50, o 2 días si ClCr 30–49']
  ];

  /* Sangrado grave o que no cede (apartados 4.4 y 4.9). La dosis de complejo protrombínico es la del vademécum. */
  const SANGRADO = [
    ['Antídoto específico', 'Andexanet: no comercializado en España', 'Andexanet: no comercializado en España', 'No tiene', 'Idarucizumab 5 g IV: 2 viales de 2,5 g, cada uno en 5–10 min'],
    ['Complejo protrombínico', '25–50 UI/kg', '25–50 UI/kg', '50 UI/kg', 'Si no hay idarucizumab'],
    ['Carbón activado', 'Sí. Reduce la exposición un 50 % a las 2 h de la toma y un 27 % a las 6 h', 'Se puede valorar en sobredosis', 'Se puede valorar en sobredosis, cuanto antes', 'Sin recomendación en la ficha'],
    ['Hemodiálisis', 'No sirve', 'No sirve', 'No sirve', 'Elimina un 50–60 % en 4 h']
  ];

  const api = { FARMACOS, RENAL, EDAD, PESO, CREAT, IND, ASOC, SITUA, necesita, calcular, tabla, ETV_FASES, ETV_SITUA, FA_SITUA, FA_CRITERIOS, COMPARATIVA, SANGRADO, cockcroftGault, tramos, cambios };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ACOD = api;
})(this);
