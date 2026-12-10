/* Desnutrición · cribado y diagnóstico · cálculos (MI Portal Clínico)
   Sin acceso al DOM: lo usa cribado_desnutricion.html y se puede probar desde Node.
   Fuentes (artículos originales de cada escala; ver Referencias de la página):
   - MUST: Elia M (BAPEN), The 'MUST' report, 2003; Stratton RJ, et al. Br J Nutr 2004;92:799-808.
   - NRS-2002: Kondrup J, et al. Clin Nutr 2003;22:321-36 y 415-21.
   - MNA-SF: Rubenstein LZ, et al. J Gerontol 2001;56A:M366-72; Kaiser MJ, et al. J Nutr Health Aging 2009;13:782-8.
   - GLIM: Cederholm T, et al. Clin Nutr 2019;38:1-9 (y JPEN 2019;43:32-40).
   - CONUT: Ignacio de Ulíbarri J, et al. Nutr Hosp 2005;20:38-45.
   Nota: los documentos de partida tenían erratas (signos «<» invertidos en los puntos de corte);
   aquí se usan los valores de las publicaciones originales. */
(function (raiz) {
  'use strict';
  const fin = (x) => typeof x === 'number' && Number.isFinite(x);

  /* ---------- Datos comunes ---------- */

  function imc(peso, tallaCm) {
    if (!fin(peso) || !fin(tallaCm) || peso <= 0 || tallaCm <= 0) return NaN;
    return peso / ((tallaCm / 100) ** 2);
  }

  /** Porcentaje de pérdida de peso respecto al peso previo (negativo si ha ganado). */
  function perdida(pesoPrevio, pesoActual) {
    if (!fin(pesoPrevio) || !fin(pesoActual) || pesoPrevio <= 0 || pesoActual <= 0) return NaN;
    return 100 * (pesoPrevio - pesoActual) / pesoPrevio;
  }

  /* Tiempo en que se ha perdido el peso (botones de la página). */
  const PERIODOS = {
    '1': { meses: 1, txt: 'en el último mes' },
    '2': { meses: 2, txt: 'en los últimos 2 meses' },
    '3': { meses: 3, txt: 'en los últimos 3 meses' },
    '6': { meses: 6, txt: 'en los últimos 3–6 meses' },
    '12': { meses: 12, txt: 'en más de 6 meses' },
  };

  /* ---------- MUST ---------- */

  /** Paso 1: IMC >20 → 0; 18,5–20 → 1; <18,5 → 2. */
  function mustImc(i) {
    if (!fin(i)) return null;
    return i < 18.5 ? 2 : i <= 20 ? 1 : 0;
  }
  /** Paso 2: pérdida involuntaria en 3–6 meses <5 % → 0; 5–10 % → 1; >10 % → 2. */
  function mustPerdida(pct) {
    if (!fin(pct)) return null;
    return pct > 10 ? 2 : pct >= 5 ? 1 : 0;
  }

  const MUST_PLAN = {
    hospital: ['Repetir el cribado cada semana.', 'Registrar la ingesta 3 días; si es suficiente, repetir el cribado cada semana; si es insuficiente, fijar objetivos y aumentar el aporte.', 'Tratar: derivar a la unidad de nutrición o aplicar el protocolo del centro, fijar objetivos, aumentar el aporte total y revisar el plan cada semana.'],
    residencia: ['Repetir el cribado cada mes.', 'Registrar la ingesta 3 días; si es suficiente, repetir el cribado al menos cada mes; si es insuficiente, fijar objetivos y aumentar el aporte.', 'Tratar: derivar a dietista o unidad de nutrición, fijar objetivos, aumentar el aporte total y revisar el plan cada mes.'],
    comunidad: ['Repetir el cribado cada año en grupos de riesgo (p. ej., mayores de 75 años).', 'Registrar la ingesta 3 días; si es suficiente, repetir el cribado cada 2–3 meses; si es insuficiente, fijar objetivos y aumentar el aporte.', 'Tratar: medidas dietéticas y, si no bastan, suplementos; derivar si procede; fijar objetivos y revisar el plan cada mes.'],
  };

  /**
   * @param {{imcPts:number, perdidaPts:number, agudo:boolean, ambito?:string}} d
   */
  function must(d) {
    if (d.imcPts == null || d.perdidaPts == null || d.agudo == null) return null;
    const total = d.imcPts + d.perdidaPts + (d.agudo ? 2 : 0);
    const nivel = total >= 2 ? 2 : total;
    const riesgo = ['bajo', 'intermedio', 'alto'][nivel];
    const plan = (MUST_PLAN[d.ambito] || MUST_PLAN.hospital)[nivel];
    return { escala: 'MUST', total, max: 6, riesgo, positivo: total >= 1, alto: total >= 2, titulo: 'Riesgo ' + riesgo + ' de desnutrición', plan,
      resumen: 'MUST ' + total + ' (riesgo ' + riesgo + ')' };
  }

  /* ---------- NRS-2002 ---------- */

  /**
   * @param {{previo:boolean[], estado:number, gravedad:number, edad70:boolean}} d
   *  previo: 4 preguntas iniciales (IMC <20,5; pérdida en 3 meses; menor ingesta la última semana; gravemente enfermo).
   */
  function nrs(d) {
    if (!Array.isArray(d.previo) || d.previo.length !== 4 || d.previo.some((x) => x == null)) return null;
    if (!d.previo.some(Boolean)) {
      return { escala: 'NRS-2002', total: null, inicialNegativo: true, positivo: false, alto: false, riesgo: 'sin riesgo',
        titulo: 'Cribado inicial negativo', plan: 'Repetir el cribado cada semana. Si se programa cirugía mayor, valorar soporte nutricional perioperatorio.',
        resumen: 'NRS-2002: cribado inicial negativo' };
    }
    if (d.estado == null || d.gravedad == null || d.edad70 == null) return null;
    const total = d.estado + d.gravedad + (d.edad70 ? 1 : 0);
    const riesgo = total >= 3 ? 'en riesgo nutricional' : 'sin riesgo por ahora';
    return { escala: 'NRS-2002', total, max: 7, positivo: total >= 3, alto: total >= 3, riesgo,
      titulo: total >= 3 ? 'En riesgo nutricional' : 'Sin riesgo nutricional por ahora',
      plan: total >= 3 ? 'Iniciar un plan de soporte nutricional.' : 'Repetir el cribado cada semana. Si se programa cirugía mayor, valorar soporte perioperatorio.',
      resumen: 'NRS-2002 ' + total + ' (' + riesgo + ')' };
  }

  /* ---------- MNA-SF ---------- */

  /** F1: IMC <19 → 0; 19–<21 → 1; 21–<23 → 2; ≥23 → 3. */
  function mnaImc(i) {
    if (!fin(i)) return null;
    return i < 19 ? 0 : i < 21 ? 1 : i < 23 ? 2 : 3;
  }
  /** B: pérdida en 3 meses >3 kg → 0; no sabe → 1; 1–3 kg → 2; sin pérdida (<1 kg) → 3. */
  function mnaPerdidaKg(kg) {
    if (!fin(kg)) return null;
    return kg > 3 ? 0 : kg >= 1 ? 2 : 3;
  }

  /** @param {{a:number,b:number,c:number,d:number,e:number,f:number}} d */
  function mnaSf(d) {
    const k = ['a', 'b', 'c', 'd', 'e', 'f'];
    if (k.some((x) => d[x] == null)) return null;
    const total = k.reduce((s, x) => s + d[x], 0);
    const estado = total >= 12 ? 'estado nutricional normal' : total >= 8 ? 'riesgo de desnutrición' : 'desnutrición';
    return { escala: 'MNA-SF', total, max: 14, positivo: total <= 11, alto: total <= 7, riesgo: estado,
      titulo: total >= 12 ? 'Estado nutricional normal' : total >= 8 ? 'Riesgo de desnutrición' : 'Desnutrición',
      plan: total >= 12 ? 'Repetir el cribado si cambia la situación clínica (y periódicamente en mayores).' : total >= 8 ? 'Valoración nutricional completa (criterios GLIM), registrar la ingesta y vigilar el peso.' : 'Confirmar con criterios GLIM e iniciar tratamiento nutricional.',
      resumen: 'MNA-SF ' + total + '/14 (' + estado + ')' };
  }

  /* ---------- GLIM ---------- */

  /**
   * Gravedad del criterio de pérdida de peso: 0 no cumple, 1 moderada, 2 grave.
   * ≤6 meses: >5 % moderada, >10 % grave. >6 meses: >10 % moderada, >20 % grave.
   */
  function glimPerdida(pct, meses) {
    if (!fin(pct) || !fin(meses)) return null;
    if (meses <= 6) return pct > 10 ? 2 : pct > 5 ? 1 : 0;
    return pct > 20 ? 2 : pct > 10 ? 1 : 0;
  }
  /** IMC bajo: <70 años <20 (grave <18,5); ≥70 años <22 (grave <20). */
  function glimImc(i, edad70) {
    if (!fin(i) || edad70 == null) return null;
    const [corte, grave] = edad70 ? [22, 20] : [20, 18.5];
    return i < grave ? 2 : i < corte ? 1 : 0;
  }

  const GLIM_TIPO = {
    aguda: { cumple: true, tipo: 'relacionada con enfermedad aguda o lesión con inflamación grave' },
    cronica: { cumple: true, tipo: 'relacionada con enfermedad crónica con inflamación' },
    cronicaSin: { cumple: false, tipo: 'relacionada con enfermedad crónica con inflamación mínima o ausente' },
    ayuno: { cumple: false, tipo: 'relacionada con ayuno o falta de alimentos (sin enfermedad)' },
  };

  /**
   * @param {{perdida:number|null, imc:number|null, musculo:number|null, ingesta:boolean|null, inflamacion:string|null}} d
   *  perdida/imc/musculo: 0 no, 1 moderado, 2 grave (null = no valorado).
   *  ingesta: criterio etiológico de ingesta o absorción reducida.
   *  inflamacion: aguda | cronica | cronicaSin | ayuno.
   */
  function glim(d) {
    const fen = [d.perdida, d.imc, d.musculo].filter((x) => x != null);
    const valorado = fen.length > 0 || d.ingesta != null || d.inflamacion != null;
    if (!valorado) return null;
    const fenotipo = Math.max(0, ...fen);
    const inf = GLIM_TIPO[d.inflamacion] || null;
    const etiologia = d.ingesta === true || (inf && inf.cumple);
    const faltan = [];
    if (fenotipo === 0) faltan.push(fen.length < 3 ? 'algún criterio fenotípico (pérdida de peso, IMC bajo o masa muscular reducida)' : 'un criterio fenotípico');
    if (!etiologia) faltan.push((d.ingesta == null || d.inflamacion == null) ? 'algún criterio etiológico (ingesta o absorción reducida, o inflamación por enfermedad)' : 'un criterio etiológico');
    if (faltan.length) {
      const completo = fen.length === 3 && d.ingesta != null && d.inflamacion != null;
      return { diagnostico: false, completo, titulo: completo ? 'No cumple criterios de desnutrición' : 'Diagnóstico pendiente', texto: 'Falta ' + faltan.join(' y ') + '.',
        resumen: completo ? 'GLIM: no cumple criterios de desnutrición' : '' };
    }
    const grave = fenotipo === 2;
    const tipo = inf ? inf.tipo : 'de etiología no especificada';
    const grado = grave ? 'grave (estadio 2)' : 'moderada (estadio 1)';
    return { diagnostico: true, completo: true, grave, grado, tipo,
      titulo: 'Desnutrición ' + (grave ? 'grave' : 'moderada'),
      texto: 'Desnutrición ' + grado + ' ' + tipo + '.',
      resumen: 'GLIM: desnutrición ' + grado + ' ' + tipo };
  }

  /* ---------- CONUT ---------- */

  /** @param {{alb:number,linf:number,col:number}} d puntos de cada parámetro (null = sin dato). */
  function conut(d) {
    if (d.alb == null || d.linf == null || d.col == null) return null;
    const total = d.alb + d.linf + d.col;
    const grado = total <= 1 ? 'normal' : total <= 4 ? 'leve' : total <= 8 ? 'moderado' : 'grave';
    return { total, grado, titulo: total <= 1 ? 'Sin alerta analítica' : 'Alerta de desnutrición ' + grado,
      resumen: 'CONUT ' + total + '/12 (' + (total <= 1 ? 'normal' : 'riesgo ' + grado) + ')' };
  }

  function fmt(n, dec = 0) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }

  const API = { imc, perdida, PERIODOS, mustImc, mustPerdida, must, MUST_PLAN, nrs, mnaImc, mnaPerdidaKg, mnaSf, glimPerdida, glimImc, GLIM_TIPO, glim, conut, fmt };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else raiz.Desnutricion = API;
})(typeof window !== 'undefined' ? window : globalThis);
