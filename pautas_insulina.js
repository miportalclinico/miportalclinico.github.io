/* Pautas de insulina en planta · cálculos (MI Portal Clínico)
   Sin acceso al DOM: lo usa pautas_insulina.html y se puede probar desde Node.
   Fuentes principales:
   - SEMI, Grupo de Diabetes, Obesidad y Nutrición. Abordaje inicial de la hiperglucemia en pacientes
     hospitalizados no críticos. Documento de consenso 2023.
   - SEMI. Abordaje de la diabetes esteroidea o hiperglucemia secundaria a esteroides (infografía).
   - ADA. Standards of Care in Diabetes 2027, secciones 9, 13 y 16.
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
    if (glucemia < 70) return { ui: null, col, txt: 'Hipoglucemia (<70 mg/dl): no administrar el bolo y seguir el protocolo de hipoglucemia.' };
    if (glucemia < 80) return { ui: null, col, txt: 'Glucemia <80 mg/dl: restar el 50 % de el bolo pautado.' };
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

  /** La misma tabla por tramos, de alta a baja: [ayunas en mg/dl, cambio en UI]. */
  const AJUSTE_BASAL = [['>200', 6], ['180–200', 4], ['141–179', 2], ['100–140', 0], ['80–99', -4], ['<80', -6]];

  /* ---------- Pauta en planta (dosis por kg de la SEMI 2023) ---------- */

  /** Valores de la regla (UI/kg/día). */
  const REGLA = { min: 0.1, max: 0.6 };

  /**
   * d: {peso, ingesta ('oral'|'absoluta'), pauta ('basalbolo'|'basal'), glucemia ('baja' <200 | 'alta' >200),
   *     riesgo (≥70 años o frágil), fg (número: <15, 15–30 o ≥30/undefined), dosisCasa (UI/día, opcional)}
   * Basal-bolo: 0,4 UI/kg/día (glucemias <200) o 0,5 (>200); −25 % con FG <30 (sin reducción por edad, como la SEMI).
   * Solo basal: 0,2 UI/kg/día; 0,15 con ≥70 años, fragilidad o FG <30. FG <15: la mitad de la dosis habitual.
   * Dieta absoluta: solo la mitad basal de la dosis de basal-bolo. Insulina en casa: su dosis total.
   */
  function planta(d) {
    const peso = d.peso;
    if (!(peso > 0)) return null;
    const ayunas = d.ingesta === 'absoluta';
    const fg15 = fin(d.fg) && d.fg < 15;
    const fg30 = fin(d.fg) && d.fg < 30 && !fg15;
    const riesgo = !!d.riesgo || fg30;
    const porRiesgo = [d.riesgo ? 'Riesgo de hipoglucemia' : '', fg30 ? 'FG <30' : ''].filter(Boolean).join(' y ');
    const motivos = [];
    let esquema = ayunas || d.pauta === 'basal' ? 'basal' : 'basalbolo';
    let total, basal, prandial = 0, calculo;

    if (fin(d.dosisCasa) && d.dosisCasa > 0) {
      total = d.dosisCasa;
      motivos.push(`Su dosis en casa: ${R(d.dosisCasa)} UI/día`);
      calculo = `Dosis total en casa: ${R(total)} UI/día.`;
      if (esquema === 'basal') { basal = total / 2; calculo += ' Solo la mitad basal.'; } else { basal = total / 2; prandial = total / 2 / 3; }
    } else if (esquema === 'basal' && !ayunas) {
      const k = fg15 ? 0.1 : riesgo ? 0.15 : 0.2;
      motivos.push('Solo basal: 0,2 UI/kg/día');
      if (fg15) motivos.push('Mitad por FG <15 → 0,1');
      else if (riesgo) motivos.push(`${porRiesgo} → 0,15`);
      total = k * peso; basal = total;
      calculo = `${String(k).replace(".", ",")} UI/kg/día × ${fmt(peso, peso % 1 ? 1 : 0)} kg = ${R(total)} UI/día de basal.`;
    } else {
      const base = d.glucemia === 'alta' ? 0.5 : 0.4;
      const k = Math.round(base * (fg15 ? 0.5 : fg30 ? 0.75 : 1) * 100) / 100;
      motivos.push(`Glucemias ${d.glucemia === 'alta' ? '>200' : '<200'}: ${fmt(base, 1)} UI/kg/día`);
      if (fg15) motivos.push(`−50 % por FG <15 → ${String(k).replace('.', ',')}`);
      else if (fg30) motivos.push(`−25 % por FG <30 → ${String(k).replace('.', ',')}`);
      total = k * peso;
      calculo = `${String(k).replace(".", ",")} UI/kg/día × ${fmt(peso, peso % 1 ? 1 : 0)} kg = ${R(total)} UI/día`;
      if (ayunas) {
        basal = total / 2;
        motivos.push('Dieta absoluta: solo la mitad basal');
        calculo += '; en dieta absoluta, solo la mitad basal.';
      } else { basal = total / 2; prandial = total / 2 / 3; calculo += ', mitad basal y mitad en bolos en las tres comidas.'; }
    }
    const ukg = Math.round(((basal + prandial * 3) / peso) * 100) / 100;
    basal = R(basal); prandial = R(prandial);
    if (prandial === 0 && esquema === 'basalbolo') esquema = 'basal';
    const dtd = basal + prandial * 3;
    return { esquema, ukg, dtd, basal, prandial, motivos, calculo, columna: columnaCorreccion(dtd) };
  }

  /** Insulina por corticoides en rangos: perfil A (prednisona o metilprednisolona en una dosis matutina,
   *  10/20/30/≥40 mg) o B (dexametasona o varias dosis, 2/4/6/≥8 mg de dexametasona) → 0,1–0,4 UI/kg. */
  function corticoideRango(d) {
    if (!(d.peso > 0) || !fin(d.dosis)) return null;
    const r = corticoides({ peso: d.peso, fg: d.fg, tipo: d.perfil === 'B' ? 'dexametasona' : 'prednisona', dosis: d.dosis, pauta: d.perfil === 'B' ? 'varias' : 'unica' });
    return r;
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
   * Orden completa de la perfusión para copiar: insulina en ml/h por tramos de glucemia, sueros y controles.
   * d: {dilucion, sf (ml/h con glucemia >260)}
   */
  function ordenPerfusion(d) {
    const dil = DILUCIONES[d.dilucion] || DILUCIONES['100/100'];
    const k = dil.ml / dil.ui;
    const ml = (u) => fmt(u * k, (u * k) % 1 ? 1 : 0);
    const suero = (hi, v) => (hi > 260 ? 'sin glucosado' : `glucosado 5 % ${v} ml/h`);
    const sin = d.suero !== 'ayunas'; // por defecto come o recibe nutrición; el suero de la CAD y el EHH queda fuera (Javier, 25/12/2026)
    const l = ['PERFUSIÓN DE INSULINA IV (objetivo 140–180 mg/dl)'];
    l.push('Potasio antes de empezar: no iniciar con K <3,3 mEq/l. Repetirlo durante la perfusión.');
    const n = d.pauta === 1 || d.pauta === 2 ? d.pauta : 0; // 0: las dos en la misma orden
    l.push(`Perfusión: ${dil.txt}.${n ? '' : ' Empezar con la pauta 1.'}`);
    l.push(sin ? 'Sin suero añadido mientras coma o reciba nutrición enteral, parenteral o suero glucosado. Si se interrumpe, avisar para pautar glucosado.' : 'En Y, mientras siga en ayunas: glucosado según la glucemia.');
    l.push('Glucemia capilar cada hora hasta 140–180 mg/dl; después, cada 2–4 horas.');
    l.push('');
    l.push('Glucemia (mg/dl): insulina' + (n ? '' : ' pauta 1 / pauta 2') + (sin ? '' : '; glucosado'));
    l.push('- <70: parar la insulina, protocolo de hipoglucemia y avisar.');
    for (const [a, b, p1, p2, sg] of PERFUSION) {
      l.push(`- ${b === Infinity ? '>350' : `${a}–${b}`}: ` + (p1 === 0 ? 'insulina parada' : (n ? `${ml(n === 1 ? p1 : p2)} ml/h` : `${ml(p1)} / ${ml(p2)} ml/h`)) + (sin ? '.' : `; ${suero(b, sg)}.`));
    }
    l.push('');
    l.push(n ? 'Avisar si la glucemia no baja más de 60 mg/dl en 1 hora.' : 'Pasar a la pauta 2 si la glucemia no baja más de 60 mg/dl en 1 hora.');
    return l;
  }

  /**
   * Paso a subcutánea. d: {iv24, ritmo (UI/h últimas 6-8 h), metodo ('semi'|'80'|'60'), come}
   * - SEMI 2023: basal = 50 % de la insulina IV estimada en 24 h (+ corrección; prandial según controles).
   * - 80 % (EMCrit IBCC, Endocrine Society): dosis total SC = 80 % de la IV de 24 h (rango 60–80 %);
   *   en ayunas todo como basal; si come, 50 % basal y 50 % prandial.
   * - 60 % (ADA 2027, secc. 16): igual que la anterior, con el 60 % de la dosis calculada por el ritmo de las últimas 6–8 h.
   * En todos, la basal se pone al menos 2 h antes de parar la perfusión (ADA 2027).
   */
  function transicion(d) {
    let iv24 = d.iv24, origen = 'dosis IV de las últimas 24 h';
    if (!fin(iv24) && fin(d.ritmo)) { iv24 = d.ritmo * 24; origen = `ritmo medio de las últimas 6–8 h (${fmt(d.ritmo, 1)} UI/h × 24)`; }
    if (!fin(iv24) || iv24 <= 0) return null;
    let basal, prandial = 0, dtd, txt;
    if (d.metodo === '80' || d.metodo === '60') {
      dtd = iv24 * Number(d.metodo) / 100;
      if (d.come) { basal = R(dtd / 2); prandial = R(dtd / 2 / 3); } else basal = R(dtd);
      txt = `Dosis total SC = ${d.metodo} % de ${R(iv24)} UI = ${R(dtd)} UI/día` + (d.come ? ', mitad basal y mitad prandial.' : ', toda como basal (no come).');
    } else {
      basal = R(iv24 * 0.5);
      txt = `Basal = 50 % de ${R(iv24)} UI = ${basal} UI/día.` + (d.come ? ' Prandial y corrección según controles.' : '');
    }
    return { iv24: R(iv24), origen, metodo: d.metodo === '80' || d.metodo === '60' ? d.metodo : 'semi', basal, prandial, txt };
  }

  /* ---------- Conversión entre insulinas ---------- */

  const INSULINAS = {
    g100: 'glargina U100', g300: 'glargina U300', degludec: 'degludec', nph1: 'NPH en 1 dosis', nph2: 'NPH en 2 dosis',
    detemir1: 'detemir en 1 dosis', detemir2: 'detemir en 2 dosis',
  };
  const MEZCLAS = {
    mezcla30: { nombre: 'mezcla 30/70', basal: 0.7 },
    mezcla25: { nombre: 'mezcla 25/75', basal: 0.75 },
    mezcla50: { nombre: 'mezcla 50/50', basal: 0.5 },
  };
  const COMIDAS = ['desayuno', 'comida', 'cena'];
  const suma = (a) => a.reduce((t, x) => t + (fin(x) ? x : 0), 0);
  const guion = (a) => a.map((x) => R(x || 0)).join('-');

  /** Destinos posibles según lo que lleva ahora. */
  function destinos(origen) {
    if (origen === 'bolo') return ['mezcla', 'solo'];
    if (MEZCLAS[origen]) return ['bolo', 'solo'];
    const basales = { nph1: ['g100', 'g300', 'degludec', 'nph2'], nph2: ['g100', 'g300', 'degludec'] }[origen]
      || ['g100', 'g300', 'degludec', 'nph1', 'nph2'].filter((x) => x !== origen);
    return [...basales, 'plus', 'bolo', 'mezcla'];
  }

  /**
   * Cambio entre insulinas y entre pautas.
   * d: {origen, destino, dosis (basal, UI/día), tomas [D, C, Ce] (bolo o mezcla), reparto ('2/3'|'1/2'), prudente}
   * Fichas técnicas (CIMA): U300 → otra basal −20 %; basal en 2 dosis → 1 dosis −20 %; una dosis → unidad por unidad.
   * prudente: −20 % en los cambios unidad por unidad (ADA: 10–20 % si hay riesgo de hipoglucemia).
   * Devuelve {basal, basalId, nph [mañana, noche], prandial [D, C, Ce], mezcla [D, Ce], pasos, avisos}.
   */
  function cambiar(d) {
    const tomas = (d.tomas || []).map((x) => (fin(x) ? x : 0));
    const pasos = [], avisos = [];
    const deU300 = d.origen === 'g300' && d.destino === 'mezcla';
    const f = d.prudente || deU300 ? 0.8 : 1;
    const menos = deU300 ? ' −20 % al dejar glargina U300' : d.prudente ? ' −20 % por riesgo de hipoglucemia' : '';
    const enMezcla = (total, de) => {
      const t = total * f, m = R(t * (d.reparto === '1/2' ? 0.5 : 2 / 3));
      pasos.push(`Dosis total ${de}: ${R(total)} UI/día${menos}${f < 1 ? ` = ${R(t)} UI/día` : ''}.`);
      pasos.push(`Reparto ${d.reparto === '1/2' ? 'a partes iguales' : '2/3 en el desayuno y 1/3 en la cena'}.`);
      avisos.push('La mezcla exige horarios y comidas regulares. No mezclarla con otra basal.');
      return { mezcla: [m, R(t) - m], pasos, avisos };
    };
    if (MEZCLAS[d.origen]) {
      const total = suma(tomas);
      if (!(total > 0)) return null;
      if (d.destino === 'bolo') {
        // Lógica del conversor de GlucosApp: parte NPH −20 % y parte prandial igual; mitad y mitad; bolos 30-40-30.
        const cb = MEZCLAS[d.origen].basal, nph = total * cb, pr = total - nph, t = nph * 0.8 + pr;
        const basal = R(t / 2), b = [0.3, 0.4, 0.3].map((x) => R(t / 2 * x));
        pasos.push(`Parte NPH: ${R(cb * 100)} % de ${R(total)} UI = ${fmt(nph, nph % 1 ? 1 : 0)} UI; −20 % = ${fmt(nph * 0.8, (nph * 0.8) % 1 ? 1 : 0)} UI.`);
        pasos.push(`Parte de las comidas: ${fmt(pr, pr % 1 ? 1 : 0)} UI, sin cambios. Total: ${R(t)} UI/día.`);
        pasos.push('Mitad basal y mitad en bolos: 30 % desayuno, 40 % comida y 30 % cena.');
        return { basal, prandial: b, pasos, avisos };
      }
      if (d.destino !== 'solo') return null;
      const c = MEZCLAS[d.origen].basal;
      pasos.push(`Parte basal de la mezcla: ${R(c * 100)} % de ${R(total)} UI${menos} = ${R(total * c * f)} UI de basal, por la mañana.`);
      avisos.push('Se pierden los bolos de las comidas: valorar otro antidiabético y vigilar las glucemias antes de comer.');
      return { basal: R(total * c * f), manana: true, pasos, avisos };
    }
    if (!fin(d.dosis) || d.dosis <= 0) return null;
    if (d.origen === 'bolo') {
      if (!(suma(tomas) > 0)) return null;
      if (d.destino === 'mezcla') return enMezcla(d.dosis + suma(tomas), 'de basal y bolos');
      if (d.destino !== 'solo') return null;
      const queda = tomas.map((x) => (x > 10 ? R(x / 2) : 0));
      pasos.push(`Basal ${R(d.dosis)} UI, sin cambios; pasarla a la mañana.`);
      tomas.forEach((x, i) => { if (x > 0) pasos.push(x > 10 ? `${cap(COMIDAS[i])}: ${R(x)} UI (>10) → la mitad, ${queda[i]} UI, y retirar después.` : `${cap(COMIDAS[i])}: ${R(x)} UI (≤10) → retirar.`); });
      avisos.push('Al retirar los bolos, valorar otro antidiabético. No hacerlo en diabetes tipo 1 ni con déficit de insulina.');
      return { basal: R(d.dosis), manana: true, prandial: queda, pasos, avisos };
    }
    const de = INSULINAS[d.origen];
    if (!de) return null;
    if (d.destino === 'mezcla') return enMezcla(d.dosis, 'de basal');
    if (d.destino === 'plus' || d.destino === 'bolo') {
      const p = Math.max(4, R(d.dosis * 0.1));
      pasos.push(`Basal ${R(d.dosis)} UI, sin cambios.`);
      pasos.push(`Bolo: 4 UI o el 10 % de la basal, lo que sea mayor = ${p} UI ${d.destino === 'plus' ? 'en la comida principal' : 'en cada comida'}.`);
      avisos.push('Si la HbA1c es <8 %, bajar la basal 4 UI o un 10 % al añadir el bolo.');
      return { basal: R(d.dosis), mismaBasal: true, plus: d.destino === 'plus', prandial: d.destino === 'plus' ? [0, p, 0] : [p, p, p], pasos, avisos };
    }
    const a = INSULINAS[d.destino];
    if (!a || !destinos(d.origen).includes(d.destino)) return null;
    let k = f, motivo = d.prudente ? '−20 % por riesgo de hipoglucemia' : 'unidad por unidad';
    if (d.origen === 'g300') { k = 0.8; motivo = '−20 % al dejar glargina U300'; }
    else if (d.origen === 'nph1' && d.destino === 'nph2') { k = 0.8; motivo = '−20 % al repartir la NPH en 2 dosis'; }
    else if (/2$/.test(d.origen) && d.destino !== 'nph2') { k = 0.8; motivo = '−20 % al pasar de 2 dosis a 1'; }
    const nueva = R(d.dosis * k);
    pasos.push(`${cap(de)} ${R(d.dosis)} UI/día → ${a}: ${nueva} UI/día (${motivo}).`);
    if (d.destino === 'g300' && k === 1) avisos.push('Con glargina U300 suele acabar haciendo falta un 10–18 % más: titular.');
    if (d.destino === 'degludec') avisos.push('Degludec y glargina U300 tardan varios días en estabilizarse: no subir antes de 3 días.');
    if (d.destino === 'nph2') { const m = R(nueva * 2 / 3); pasos.push('2/3 antes del desayuno y 1/3 al acostarse.'); return { nph: [m, nueva - m], pasos, avisos }; }
    if (d.destino === 'nph1') return { nph: [0, nueva], pasos, avisos };
    return { basal: nueva, basalId: d.destino, pasos, avisos };
  }

  /* ---------- Ajuste de una pauta ya puesta ---------- */

  /** Qué dosis explica cada glucemia. */
  const MIRA = {
    ayunas: { txt: 'Ayunas', dosis: 'basal' }, comida: { txt: 'Antes de la comida', dosis: 'bolo del desayuno' },
    cena: { txt: 'Antes de la cena', dosis: 'bolo de la comida' }, noche: { txt: 'Al acostarse', dosis: 'bolo de la cena' },
  };
  /** Escalón de ajuste del bolo según su dosis: ≤10 UI, 1; 11–19 UI, 2; ≥20 UI, 3 (Bergenstal 2008, algoritmo simple). */
  const pasoBolo = (dosis) => (dosis >= 20 ? 3 : dosis >= 11 ? 2 : 1);
  function ajusteRapida(dosis, nivel) {
    if (!(dosis > 0)) return 0;
    if (nivel === 'hipo' || nivel === 'baja') return -Math.min(dosis, pasoBolo(dosis));
    return nivel === 'alta' ? pasoBolo(dosis) : 0;
  }
  /** Bajada de la basal en casa si hay hipoglucemia: 4 UI o el 10 %, lo que sea mayor. */
  const bajaBasal = (basal) => Math.min(basal, Math.max(4, R(basal * 0.1)));

  /**
   * Ajuste en planta. d: {basal, tomas [D, C, Ce], ayunas (UI de AJUSTE_BASAL),
   *     nocturna (true si hipoglucemia de madrugada), comida, cena, noche ('hipo'|'baja'|'ok'|'alta')}
   * Si hay alguna glucemia baja, primero se baja esa dosis y no se sube ninguna otra.
   */
  function ajustar(d) {
    const tomas = [0, 1, 2].map((i) => (fin((d.tomas || [])[i]) ? d.tomas[i] : 0));
    const basal = fin(d.basal) ? d.basal : 0;
    if (!(basal + suma(tomas) > 0)) return null;
    let db = null;
    if (basal > 0) {
      db = d.nocturna ? -6 : fin(d.ayunas) ? d.ayunas : null;
    }
    const filas = [{ clave: 'basal', txt: 'Basal', antes: basal, cambio: db, mira: d.nocturna ? 'madrugada' : 'ayunas' }];
    ['comida', 'cena', 'noche'].forEach((k, i) => filas.push({ clave: COMIDAS[i], txt: 'Bolo ' + COMIDAS[i], antes: tomas[i], cambio: tomas[i] > 0 && d[k] ? ajusteRapida(tomas[i], d[k]) : null, mira: MIRA[k].txt.toLowerCase() }));
    const datos = filas.filter((x) => x.antes > 0 && x.cambio !== null);
    if (!datos.length) return { filas: filas.filter((x) => x.antes > 0), sinDatos: true, basal, tomas };
    const hayBaja = datos.some((x) => x.cambio < 0);
    const frenadas = [];
    for (const x of filas) {
      if (hayBaja && x.cambio > 0) { frenadas.push(x.txt.toLowerCase()); x.frenada = true; x.cambio = 0; }
      x.despues = Math.max(0, x.antes + (x.cambio || 0));
    }
    // Tramos altos antes de una comida cuya dosis anterior no lleva bolo.
    const sinRapida = ['comida', 'cena', 'noche'].map((k, i) => (!(tomas[i] > 0) && /alta/.test(d[k] || '') ? COMIDAS[i] : '')).filter(Boolean);
    return { filas: filas.filter((x) => x.antes > 0), hayBaja, frenadas, sinRapida, basal: filas[0].despues, tomas: filas.slice(1).map((x) => x.despues) };
  }

  /* ---------- Pauta al alta ---------- */

  /**
   * De la pauta de planta a la de casa. d: {basal, tomas [D, C, Ce], de, a (nombres de la basal), previo ('ado'|'insulina'|'misma'),
   *   hba1c (solo con 'ado'), pauta ('basal'|'plus'|'bolo', solo con HbA1c >9 %), toma (comida principal, 0-2)}
   * Umpierrez 2014: HbA1c <7 %, tratamiento previo; 7–9 %, basal al 50 %; >9 %, basal o basal-bolo al 80 %; si ya usaba insulina, todo al 80 %.
   * Si la basal de casa es otra, además se convierte: al dejar la glargina U300, −20 % (fichas técnicas); las demás, unidad por unidad.
   * Devuelve {tipo, basal, tomas, lineas}, {sinInsulina, txt} o {falta}.
   */
  function pasoACasa(d) {
    if (!(d.basal > 0)) return null;
    const t = [0, 1, 2].map((i) => (fin((d.tomas || [])[i]) ? d.tomas[i] : 0));
    if (!d.previo) return { falta: 'Marca qué usaba antes del ingreso para calcular la dosis de casa.' };
    if (d.previo === 'ado' && !fin(d.hba1c)) return { falta: 'Marca la HbA1c del ingreso para calcular la dosis de casa.' };
    if (d.previo === 'ado' && d.hba1c < 7) return { sinInsulina: true, txt: 'HbA1c <7 %: alta con su tratamiento previo, sin insulina.' };
    let k = 1, tomas = t, motivo = 'misma dosis que en planta';
    if (d.previo === 'insulina') { k = 0.8; motivo = '80 % de la de planta, porque ya usaba insulina'; tomas = t.map((x) => R(x * k)); }
    else if (d.previo === 'ado' && d.hba1c <= 9) { k = 0.5; motivo = '50 % de la de planta, por HbA1c 7–9 %'; tomas = [0, 0, 0]; }
    else if (d.previo === 'ado') {
      k = 0.8; motivo = '80 % de la de planta, por HbA1c >9 %';
      tomas = d.pauta === 'bolo' ? t.map((x) => R(x * k)) : [0, 0, 0];
    }
    const cambia = !!d.de && !!d.a && d.de !== d.a, c = cambia && d.de === 'glargina U300' ? 0.8 : 1;
    const basal = R(d.basal * k * c), lineas = [`Basal: ${motivo}${c < 1 ? '; y −20 % al dejar la glargina U300' : ''}. ${R(d.basal)} → ${basal} UI.`];
    if (cambia && c === 1) lineas.push(`De ${d.de} a ${d.a}: unidad por unidad.${d.a === 'glargina U300' ? ' Después suele hacer falta un 10–18 % más.' : ''}`);
    if (d.previo === 'ado' && d.pauta === 'plus' && d.hba1c > 9) { const x = Math.max(4, R(basal * 0.1)); tomas = [0, 0, 0]; tomas[d.toma ?? 1] = x; lineas.push(`Un bolo en la comida principal: ${x} UI.`); } else if (suma(t) && suma(tomas) && k < 1) lineas.push(`Bolos: ${R(k * 100)} % de los de planta. ${guion(t)} → ${guion(tomas)} UI.`);
    else if (suma(t) && !suma(tomas)) lineas.push('Los bolos de planta no pasan a casa.');
    if (d.previo === 'ado') lineas.push('Mantener o reiniciar sus antidiabéticos orales, si no hay contraindicación.');
    const n = tomas.filter((x) => x > 0).length;
    return { tipo: n === 0 ? 'basal' : n === 1 ? 'plus' : 'bolo', basal, tomas, lineas };
  }

  /**
   * Inicio de insulina en casa, sin pauta previa. d: {peso, riesgo ('' | 'medio' | 'alto'), pauta ('basal'|'plus'), toma}
   * ADA 2027, secc. 9: basal 0,1–0,2 UI/kg/día; se usa 0,2; 0,15 con los criterios de la SEMI 2023
   * (>70 años, creatinina >2, IMC <20 o glucemia <150), y 0,1 con FG <15 o mucha fragilidad. Bolo: 4 UI o el 10 % de la basal.
   */
  function inicioCasa(d) {
    if (!(d.peso > 0)) return null;
    if (!(d.peso >= 25 && d.peso <= 300)) return { falta: 'Escribe el peso (25–300 kg).' };
    const k = { alto: 0.1, medio: 0.15 }[d.riesgo] || 0.2, basal = Math.max(1, R(d.peso * k)), tomas = [0, 0, 0];
    const lineas = [`Inicio: ${String(k).replace('.', ',')} UI/kg/día × ${fmt(d.peso, d.peso % 1 ? 1 : 0)} kg = ${basal} UI de basal.`];
    if (d.pauta === 'plus') { const x = Math.max(4, R(basal * 0.1)); tomas[d.toma ?? 1] = x; lineas.push(`Un bolo en la comida principal: ${x} UI.`); }
    lineas.push('Mantener sus antidiabéticos orales, si no hay contraindicación.');
    return { tipo: d.pauta === 'plus' ? 'plus' : 'basal', basal, tomas, lineas };
  }

  /* ---------- Texto para la hoja de tratamiento ---------- */

  const CONTROLES = {
    dcc: 'antes de desayuno, comida y cena', '8h': 'cada 8 horas', '6h': 'cada 6 horas', '4h': 'cada 4 horas',
  };

  /**
   * Pauta de corrección lista para copiar. col = columna de la escala; prandial = false (sin bolo pautado),
   * true o las dosis [D, C, Ce]: entonces cada tramo lleva también la dosis total ya sumada.
   * op: {noche: control al acostarse con la mitad de la corrección, linea: escala en una sola línea}
   */
  function ordenCorreccion(col, rapida, controles, prandial, op = {}) {
    const p = Array.isArray(prandial) ? prandial : null;
    const conPrandial = p ? p.some((x) => x > 0) : !!prandial;
    const l = [];
    l.push(`Glucemia capilar ${CONTROLES[controles] || CONTROLES.dcc}${op.noche ? ' y al acostarse' : ''}.`);
    l.push(`Corrección con insulina ${rapida} s.c.` + (conPrandial ? (p ? ' (entre paréntesis, dosis total en desayuno-comida-cena):' : ' (sumar o restar a la dosis pautada):') : ':'));
    const filas = [];
    filas.push(['<70 mg/dl', 'no administrar; protocolo de hipoglucemia']);
    if (conPrandial) filas.push(['70–79 mg/dl', 'mitad de la dosis pautada' + (p ? ` (${p.map((x) => Math.floor(x / 2)).join('-')})` : '')]);
    else filas.push(['70–140 mg/dl', 'no administrar']);
    for (const [a, b, u] of ESCALA) {
      const ui = u[col];
      if (!conPrandial && ui <= 0) continue;
      const total = conPrandial && p ? ` (${p.map((x) => (x > 0 ? Math.max(0, x + ui) : Math.max(0, ui))).join('-')})` : '';
      filas.push([(b === Infinity ? '>400' : `${a}–${b}`) + ' mg/dl', (ui === 0 ? 'dosis pautada' : (ui > 0 ? '+' : '−') + Math.abs(ui) + ' UI') + total + (b === Infinity ? ' y avisar al médico' : '')]);
    }
    if (op.linea) l.push(filas.map(([r, t]) => `${r.replace(' mg/dl', '')}: ${t}`).join(' | ') + '.');
    else for (const [r, t] of filas) l.push(`- ${r}: ${t}.`);
    if (op.noche) {
      const n = ESCALA.filter(([a, , u]) => a >= 201 && u[col] > 0).map(([a, b, u]) => `${b === Infinity ? '>400' : `${a}–${b}`}: ${Math.max(1, Math.floor(u[col] / 2))} UI`);
      l.push(`Al acostarse, solo la mitad de la corrección: ${n.join(' | ')}. Por debajo de 200 mg/dl, nada.`);
    }
    return l;
  }

  /** Líneas de insulina programada. prandial = número (igual en las 3 comidas) o array [D, C, Ce]. */
  function ordenPauta({ basal, basalNombre, basalHora, prandial, rapida }) {
    const l = [];
    if (basal) l.push(`Insulina ${basalNombre} ${basal} UI s.c. ${basalHora || 'una vez al día, siempre a la misma hora'}.`);
    const p = Array.isArray(prandial) ? prandial : prandial ? [prandial, prandial, prandial] : null;
    if (p && p.some((x) => x > 0)) {
      const una = p.filter((x) => x > 0).length === 1 ? COMIDAS[p.findIndex((x) => x > 0)] : '';
      l.push(una ? `Insulina ${rapida} ${suma(p)} UI s.c. antes de ${una === 'desayuno' ? 'el desayuno' : 'la ' + una} (no administrar si no come).`.replace('de el', 'del')
        : `Insulina ${rapida} ${p.join('-')} UI s.c. antes de desayuno, comida y cena (no administrar si no come).`);
    }
    return l;
  }

  /* ---------- Instrucciones para el paciente al alta ---------- */

  const HORAS = { noche: 'por la noche (por ejemplo, a las 22 h)', cena: 'con la cena', desayuno: 'por la mañana, con el desayuno' };

  /** Factor de sensibilidad (regla de 1800 para análogos, 1500 para regular), redondeado a 10 y entre 20 y 100 mg/dl. */
  function factorSensibilidad(dtd, rapida) {
    const regla = rapida === 'regular' ? 1500 : 1800;
    return Math.min(100, Math.max(20, Math.round(regla / dtd / 10) * 10));
  }

  /**
   * Hoja para el paciente, en frases cortas: dosis, cuándo medirse, cómo ajustar cada insulina y qué hacer si baja.
   * Los valores van en mg/dl (en la hoja, solo el número).
   * d: {tipo ('basal'|'plus'|'bolo'|'mezcla'), basal, basalNombre, hora, tomas [D, C, Ce], rapida, mezcla [D, Ce], mezclaNombre,
   *     fragil, correccion (unidades de más si está alta antes de comer)}
   * Basal: +2 UI cada 3 días hasta objetivo; −2 UI por debajo; −4 UI o 10 % si hipoglucemia (consenso ADA/EASD). Objetivo 80–130, o 90–150 si frágil
   * (ADA, secc. 13). Bolo: ±1, 2 o 3 UI según la dosis (Bergenstal 2008); corrección con la regla de 1800/1500 por encima de 150 mg/dl.
   */
  function hojaCasa(d) {
    const [lo, hi] = d.fragil ? [90, 150] : [80, 130];
    const mez = d.tipo === 'mezcla', l = [];
    const t = mez || d.tipo === 'basal' ? [0, 0, 0] : [0, 1, 2].map((i) => (fin((d.tomas || [])[i]) ? R(d.tomas[i]) : 0));
    const hay = t.map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0);
    const basal = mez ? 0 : R(d.basal || 0), m = mez ? (d.mezcla || []).map((x) => R(x || 0)) : [];
    if (!(basal + suma(t) + suma(m) > 0)) return null;
    const articulo = (i) => (i === 0 ? 'del desayuno' : i === 1 ? 'de la comida' : 'de la cena');
    const uds = (n) => `${n} ${n === 1 ? 'unidad' : 'unidades'}`;
    const cuando = d.rapida === 'regular' ? '20–30 minutos antes de comer' : 'justo antes de comer (0–15 minutos)';

    const lista = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
    l.push('SU INSULINA');
    if (basal) l.push(`- Insulina basal (${d.basalNombre}): ${uds(basal)} ${HORAS[d.hora] || HORAS.noche}. Todos los días a la misma hora, aunque no coma.`);
    if (hay.length) l.push(`- Insulina de las comidas (${d.rapida}): ${lista(hay.map((i) => `${uds(t[i])} antes ${articulo(i)}`))}. Póngasela ${cuando}. Si no va a comer, no se la ponga.`);
    if (mez) {
      l.push(`- Insulina mezcla (${d.mezclaNombre}): ${lista([[0, m[0]], [2, m[1]]].filter((x) => x[1] > 0).map(([i, x]) => `${uds(x)} antes ${articulo(i)}`))}. Mueva la pluma con suavidad antes de pincharse y no se salte comidas.`);
    }
    const medidas = ['en ayunas', 'antes de la comida', 'antes de la cena', 'al acostarse'];
    const mide = mez ? [0, 2] : [...new Set([0, ...hay, ...hay.map((i) => i + 1)])].sort();
    l.push('', 'CUÁNDO MEDIRSE EL AZÚCAR');
    l.push(`- ${cap(lista(mide.map((i) => medidas[i])))}. También si nota síntomas de bajada.`);
    // Cada dosis se ajusta con la medida siguiente. Al acostarse, el margen es más amplio (100–180).
    const regla = (i, medida, arriba, abajo, sube, baja) => l.push(`- ${cap(COMIDAS[i])}: mire el azúcar ${medidas[medida]}. Si pasa de ${arriba} los 3 días, suba ${uds(sube)}. Si baja de ${abajo} algún día, baje ${uds(baja)}.`);
    if (basal) {
      l.push('', 'CÓMO AJUSTAR LA INSULINA BASAL', 'Cada 3 días, mire el azúcar en ayunas de esos 3 días:');
      l.push(`- Más de ${hi} los 3 días: suba 2 unidades.`, `- Entre ${lo} y ${hi}: no cambie nada.`);
      l.push(`- Menos de ${lo} algún día: baje ${uds(Math.min(basal, 2))}.`, `- Menos de 70: baje ${uds(bajaBasal(basal))} ese mismo día, sin esperar a los 3 días.`);
    }
    if (hay.length) {
      l.push('', 'CÓMO AJUSTAR LA INSULINA DE LAS COMIDAS', 'Cada 3 días. Para subirla, espere a que la basal no necesite cambios:');
      for (const i of hay) regla(i, i + 1, i === 2 ? 180 : hi, i === 2 ? 100 : lo, pasoBolo(t[i]), Math.min(t[i], pasoBolo(t[i])));
    }
    if (mez) {
      l.push('', 'CÓMO AJUSTAR LA MEZCLA', 'Una vez por semana, con el azúcar de los 3 últimos días:');
      if (m[0] > 0) regla(0, 2, hi, lo, 2, Math.min(m[0], Math.max(2, R(m[0] * 0.1))));
      if (m[1] > 0) regla(2, 0, hi, lo, 2, Math.min(m[1], Math.max(2, R(m[1] * 0.1))));
    }
    if (basal && hay.length || mez) l.push('', 'Cambie solo una dosis cada vez. Si ha tenido una bajada, baje primero la dosis que la causó y no suba ninguna.');
    if (hay.length && d.correccion) {
      const fs = factorSensibilidad(basal + suma(t), d.rapida);
      l.push('', 'SI EL AZÚCAR ESTÁ ALTO JUSTO ANTES DE COMER', 'Añada a la dosis de esa comida:');
      for (let k = 1; k <= 4; k++) l.push(`- De ${150 + (k - 1) * fs + 1} a ${150 + k * fs}: ${uds(k)} más.`);
      l.push(`- Más de ${150 + 4 * fs}: 5 unidades más.`);
    }
    l.push('', 'SI TIENE UNA BAJADA (menos de 70, o sudor, temblor, hambre, mareo o confusión)');
    l.push('- Tome un vaso de zumo o 3 sobres de azúcar en agua. Repita la medida a los 15 minutos y, si sigue por debajo de 70, vuelva a tomarlo. Después, coma algo.');
    if (hay.length || mez) l.push('- No se ponga la insulina de la comida hasta que pase de 70.');
    l.push('', 'CONSULTE si se repiten las bajadas, si pasa de 300 varias veces o si vomita y no puede comer.');
    return l;
  }

  function fmt(n, dec = 0) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  const API = {
    factorRenal, ESCALA, COLUMNAS, columnaCorreccion, correccion, ajusteBasal,
    planta, REGLA, corticoideRango, CORTICOIDES, ukgCorticoide, corticoides, PERFUSION, DILUCIONES, perfusion, ordenPerfusion, transicion,
    INSULINAS, MEZCLAS, COMIDAS, destinos, cambiar, MIRA, AJUSTE_BASAL, ajusteRapida, ajustar, pasoACasa, inicioCasa, fmt, CONTROLES, ordenCorreccion, ordenPauta, HORAS, factorSensibilidad, hojaCasa,
  };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else raiz.PautasInsulina = API;
})(typeof window !== 'undefined' ? window : globalThis);
