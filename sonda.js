/* Nutrición enteral por sonda · cálculos (MI Portal Clínico)
   Sin acceso al DOM: lo usa nutricion_sonda.html y se puede probar desde Node.
   Fuentes: Guía práctica de nutrición en el paciente de Medicina Interna (SEXMI), caps. 5-9;
   guías de uso racional del soporte nutricional (Extremadura 2019); NICE CG32 (criterios de riesgo
   de síndrome de realimentación y aporte inicial); da Silva JSV, et al. ASPEN consensus
   recommendations for refeeding syndrome. Nutr Clin Pract 2020;35:178-95 (tiamina). */
(function (raiz) {
  'use strict';
  const fin = (x) => typeof x === 'number' && Number.isFinite(x);
  const R5 = (x) => Math.round(x / 5) * 5;
  const R10 = (x) => Math.round(x / 10) * 10;

  /* Agua libre y proteínas orientativas de las fórmulas según densidad. */
  const DENSIDAD = {
    '1': { kcalMl: 1, agua: 0.84, txt: 'normocalórica (1 kcal/ml)' },
    '1.5': { kcalMl: 1.5, agua: 0.77, txt: 'hipercalórica (1,5 kcal/ml)' },
    '2': { kcalMl: 2, agua: 0.70, txt: 'hipercalórica concentrada (2 kcal/ml)' },
  };
  /* g de proteína por 100 kcal: normoproteica ≈16 % del valor calórico, hiperproteica ≈22 %. */
  const PROT100 = { normo: 4, hiper: 5.5 };

  /** Vía de acceso: duración prevista y riesgo de aspiración o vaciamiento gástrico lento. */
  function via(largo, aspiracion) {
    if (largo == null || aspiracion == null) return null;
    if (!largo && !aspiracion) return { id: 'sng', nombre: 'Sonda nasogástrica (SNG)', gastrica: true, detalle: 'Poliuretano o silicona, 8–12 Fr. Comprobar la posición con radiografía antes de usarla y marcar la sonda a la salida de la nariz.' };
    if (!largo && aspiracion) return { id: 'sny', nombre: 'Sonda nasoyeyunal (o nasoduodenal)', gastrica: false, detalle: 'Colocación endoscópica o radiológica; solo admite infusión continua con bomba.' };
    if (largo && !aspiracion) return { id: 'peg', nombre: 'Gastrostomía (endoscópica o radiológica)', gastrica: true, detalle: 'Indicada si se prevé más de 4–6 semanas y la expectativa de vida supera los 2 meses. Mientras se coloca, SNG.' };
    return { id: 'yey', nombre: 'Yeyunostomía (o gastroyeyunostomía)', gastrica: false, detalle: 'Larga duración con riesgo alto de aspiración o estómago no utilizable; solo infusión continua con bomba.' };
  }

  /**
   * Riesgo de síndrome de realimentación (NICE CG32).
   * Alto si 1 criterio mayor o 2 menores. Extremo: IMC <14 o ayuno >15 días.
   * @param {{mayores:string[], menores:string[], extremo:boolean}} d
   */
  function realimentacion(d) {
    const may = (d.mayores || []).length, men = (d.menores || []).length;
    const alto = may >= 1 || men >= 2 || !!d.extremo;
    return { alto, extremo: !!d.extremo, kcalKgInicio: alto ? (d.extremo ? 5 : 10) : null };
  }

  /**
   * @param {object} d
   *  peso, kcalKg o kcal (objetivo), densidad ('1'|'1.5'|'2'), hiperproteica (bool),
   *  modo ('continua'|'bolos'), horas (24|20|16|12), previa ('comia'|'ayuno'),
   *  via (objeto de via()), realim (objeto de realimentacion()), aguaMlKg (30 por defecto)
   */
  function plan(d) {
    if (!fin(d.peso) || d.peso <= 0 || !d.densidad || !d.modo || !d.previa) return null;
    const kcal = fin(d.kcal) && d.kcal > 0 ? d.kcal : fin(d.kcalKg) ? d.kcalKg * d.peso : NaN;
    if (!fin(kcal)) return null;
    const den = DENSIDAD[d.densidad];
    const modo = d.via && !d.via.gastrica ? 'continua' : d.modo;
    const horas = modo === 'continua' ? (d.horas || 24) : null;
    const vol = R10(kcal / den.kcalMl);
    const prot = Math.round(kcal / 100 * (d.hiperproteica ? PROT100.hiper : PROT100.normo));
    const aguaFormula = R10(vol * den.agua);
    const aguaNec = R10((d.aguaMlKg || 30) * d.peso);
    const res = { kcal: R10(kcal), vol, prot, protKg: prot / d.peso, aguaFormula, aguaNec, modo, horas, den, avisos: [], pasos: [] };

    // Agua: lavados mínimos y agua libre que falta.
    const lavMin = modo === 'continua' ? Math.round(horas / 4) * 30 : 0;
    res.lavados = modo === 'continua' ? { cada: 4, ml: 30, total: lavMin, txt: '30 ml de agua cada 4 h y antes y después de cada medicación' } : null;
    const faltan = Math.max(0, aguaNec - aguaFormula);
    res.aguaExtra = Math.max(0, R10(faltan - lavMin));

    if (modo === 'continua') {
      const objetivo = R5(vol / horas);
      res.ritmo = objetivo;
      if (objetivo > 150) res.avisos.push('El ritmo final supera 150 ml/h: usar una fórmula más concentrada o alargar las horas de infusión.');
      if (d.realim && d.realim.alto) {
        res.pasos = progresionRealim(d, den, horas, kcal);
      } else if (d.previa === 'comia') {
        res.pasos = [0.5, 0.75, 1].map((f, i) => ({ dia: i + 1, ritmo: R5(vol * f / horas), pct: Math.round(f * 100) }))
          .map((p) => ({ ...p, txt: 'Día ' + p.dia + ': ' + p.ritmo + ' ml/h (' + p.pct + ' %)' }));
      } else {
        const ini = Math.min(25, objetivo);
        const escalones = Math.max(0, Math.ceil((objetivo - ini) / 10));
        res.pasos = [{ txt: 'Empezar a ' + ini + ' ml/h y subir 10 ml/h cada 6–8 h si hay buena tolerancia hasta ' + objetivo + ' ml/h' + (escalones ? ' (unas ' + escalones * 8 + ' h subiendo cada 8 h)' : '') + '.' }];
        res.inicio = ini;
      }
    } else {
      const n = vol <= 1500 ? 5 : 6;
      let toma = R10(vol / n);
      res.tomas = { n, ml: toma, horario: n === 5 ? '8, 12, 16, 20 y 24 h' : '8, 11, 14, 17, 20 y 23 h', lavado: 50 };
      if (toma > 400) res.avisos.push('Más de 400 ml por toma: aumentar el número de tomas o usar una fórmula más concentrada (máximo 300–500 ml por toma según tolerancia).');
      if (d.realim && d.realim.alto) {
        res.pasos = progresionRealim(d, den, null, kcal).map((p) => ({ ...p, txt: 'Día ' + p.dia + ': ' + p.kcal + ' kcal → ' + n + ' tomas de ' + R10(p.valor / n) + ' ml' }));
      } else if (d.previa === 'comia') {
        res.pasos = [{ txt: 'Día 1: ' + n + ' tomas de ' + R10(toma * 0.5) + ' ml (50 %); día 2: tomas completas de ' + toma + ' ml si buena tolerancia.' }];
      } else {
        const ini = Math.min(100, toma);
        res.pasos = [{ txt: 'Empezar con ' + ini + ' ml por toma y subir 50 ml por toma según tolerancia hasta ' + toma + ' ml (objetivo en no menos de 72 h).' }];
      }
      res.avisos.push('Cada toma con jeringa a no más de 20–30 ml/min (3–4 min por jeringa de 60 ml), o por gravedad en 30–60 min. Lavar con 50 ml de agua tras cada toma.');
      res.aguaExtra = Math.max(0, R10(faltan - n * 50));
    }
    return res;
  }

  /** Progresión con riesgo de realimentación: 10 (o 5) kcal/kg/día y subir hasta el objetivo en 4–7 días. */
  function progresionRealim(d, den, horas, kcal) {
    const kini = d.realim.kcalKgInicio * d.peso;
    const dias = 5;
    const pasos = [];
    for (let i = 0; i < dias; i++) {
      const k = Math.min(kcal, kini + (kcal - kini) * i / (dias - 1));
      const ml = k / den.kcalMl;
      const val = horas ? R5(ml / horas) : R10(ml);
      pasos.push({ dia: i + 1, kcal: R10(k), valor: val, txt: 'Día ' + (i + 1) + ': ' + R10(k) + ' kcal → ' + val + ' ml/h' });
    }
    return pasos;
  }

  function fmt(n, dec = 0) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }

  const API = { DENSIDAD, PROT100, via, realimentacion, plan, fmt };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else raiz.Sonda = API;
})(typeof window !== 'undefined' ? window : globalThis);
