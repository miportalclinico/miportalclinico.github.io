// Valoración geriátrica integral (VGI): cuatro esferas, escalas por esfera y resumen único.
// Cada escala se define con sus ítems y su interpretación; la página se construye a partir de ESCALAS.
// No guarda nada: las respuestas viven solo en la página abierta.
'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => String(n).replace('.', ',');

  // Opciones Sí/No reutilizables. `p` = puntos.
  const SI_NO = (si, no) => [{ t: 'Sí', p: si }, { t: 'No', p: no }];
  const ERROR = [{ t: 'Correcta', p: 0 }, { t: 'Error', p: 1 }];

  const ESFERAS = [
    { id: 'clinica', titulo: 'Clínica' },
    { id: 'funcional', titulo: 'Funcional' },
    { id: 'mental', titulo: 'Mental' },
    { id: 'social', titulo: 'Social' },
    { id: 'riesgos', titulo: 'Riesgos y pronóstico' },
  ];

  // nivel: 'ok' (sin alteración), 'warn' (alteración leve o riesgo), 'bad' (alteración relevante).
  const ESCALAS = [
    // ───────── CLÍNICA ─────────
    {
      id: 'sind', esfera: 'clinica', nombre: 'Síndromes geriátricos', tipo: 'checks',
      ayuda: 'Marque los presentes. Si no hay ninguno, marque «Ninguno».',
      opciones: ['Caídas en el último año', 'Miedo a caer o inestabilidad', 'Incontinencia urinaria', 'Incontinencia fecal',
        'Estreñimiento', 'Déficit visual', 'Déficit auditivo', 'Disfagia', 'Úlceras por presión', 'Insomnio',
        'Dolor crónico', 'Inmovilidad', 'Problemas de los pies'],
      interpretar(sel) {
        if (!sel.length) return { pill: 'Ninguno', nivel: 'ok', texto: 'sin síndromes geriátricos' };
        const l = sel.map((s) => s.charAt(0).toLowerCase() + s.slice(1));
        return { pill: sel.length + (sel.length === 1 ? ' síndrome' : ' síndromes'), nivel: 'warn', texto: l.join(', '),
          problema: 'Síndromes geriátricos: ' + l.join(', ') + (sel.includes('Caídas en el último año') ? ' (caídas: revisar fármacos, entorno y rendimiento físico)' : '') };
      },
    },
    {
      id: 'farm', esfera: 'clinica', nombre: 'Fármacos crónicos', tipo: 'unica',
      ayuda: 'Número de principios activos de uso crónico.',
      opciones: [{ t: '0–4', p: 0 }, { t: '5–9', p: 1 }, { t: '10 o más', p: 2 }],
      interpretar(v) {
        if (v === 0) return { pill: '0–4 fármacos', nivel: 'ok', texto: '0–4 fármacos crónicos' };
        const t = v === 1 ? '5–9 fármacos crónicos (polifarmacia)' : '10 o más fármacos crónicos (polifarmacia extrema)';
        return { pill: v === 1 ? 'Polifarmacia' : 'Polifarmacia extrema', nivel: v === 1 ? 'warn' : 'bad', texto: t,
          problema: 'Polifarmacia (' + (v === 1 ? '5–9' : '≥10') + ' fármacos): revisar indicación, interacciones y carga anticolinérgica' };
      },
      enlace: ['analizador_tratamientos.html', 'Revisión de tratamientos'],
    },
    {
      id: 'mna', esfera: 'clinica', nombre: 'Nutrición · MNA-SF', tipo: 'items', max: 14,
      items: [
        { t: 'A. ¿Ha comido menos en los últimos 3 meses?', h: 'Por falta de apetito, problemas digestivos o dificultad para masticar o tragar.',
          o: [{ t: 'Mucho menos', p: 0 }, { t: 'Algo menos', p: 1 }, { t: 'Igual', p: 2 }] },
        { t: 'B. Pérdida de peso en los últimos 3 meses',
          o: [{ t: '> 3 kg', p: 0 }, { t: 'No lo sabe', p: 1 }, { t: '1–3 kg', p: 2 }, { t: 'Sin pérdida', p: 3 }] },
        { t: 'C. Movilidad', o: [{ t: 'Cama o sillón', p: 0 }, { t: 'Se mueve en casa', p: 1 }, { t: 'Sale de casa', p: 2 }] },
        { t: 'D. Enfermedad aguda o estrés psicológico en los últimos 3 meses', o: SI_NO(0, 2) },
        { t: 'E. Problemas neuropsicológicos', o: [{ t: 'Demencia o depresión grave', p: 0 }, { t: 'Demencia leve', p: 1 }, { t: 'Ninguno', p: 2 }] },
        { t: 'F. IMC (kg/m²) o, si no se puede pesar, perímetro de pantorrilla',
          o: [{ t: 'IMC < 19', p: 0 }, { t: 'IMC 19–20,9', p: 1 }, { t: 'IMC 21–22,9', p: 2 }, { t: 'IMC ≥ 23', p: 3 },
            { t: 'Sin IMC: pantorrilla < 31 cm', p: 0 }, { t: 'Sin IMC: pantorrilla ≥ 31 cm', p: 3 }] },
      ],
      interpretar(s) {
        if (s >= 12) return { pill: s + '/14 · normal', nivel: 'ok', texto: 'MNA-SF ' + s + '/14 (estado nutricional normal)' };
        if (s >= 8) return { pill: s + '/14 · riesgo', nivel: 'warn', texto: 'MNA-SF ' + s + '/14 (riesgo de desnutrición)',
          problema: 'Riesgo de desnutrición (MNA-SF ' + s + '): completar valoración nutricional' };
        return { pill: s + '/14 · desnutrición', nivel: 'bad', texto: 'MNA-SF ' + s + '/14 (desnutrición)',
          problema: 'Desnutrición (MNA-SF ' + s + '): valoración nutricional e intervención' };
      },
      enlace: ['nutricion_clinica.html', 'Nutrición clínica'],
    },
    {
      id: 'charlson', esfera: 'clinica', nombre: 'Comorbilidad · Charlson', tipo: 'unica', completa: true,
      ayuda: 'Anote el resultado si ya lo ha calculado.',
      opciones: [{ t: '0–1 puntos', p: 0 }, { t: '2 puntos', p: 1 }, { t: '3 o más', p: 2 }],
      interpretar(v) {
        return [{ pill: '0–1 · sin comorbilidad', nivel: 'ok', texto: 'Charlson 0–1 (sin comorbilidad relevante)' },
          { pill: '2 · baja', nivel: 'warn', texto: 'Charlson 2 (comorbilidad baja)' },
          { pill: '≥3 · alta', nivel: 'bad', texto: 'Charlson ≥3 (comorbilidad alta)', problema: 'Comorbilidad alta (Charlson ≥3)' }][v];
      },
      enlace: ['charlson.html', 'Calcular Charlson'],
    },

    // ───────── FUNCIONAL ─────────
    {
      id: 'barthel', esfera: 'funcional', nombre: 'Barthel · ABVD', tipo: 'items', max: 100,
      items: [
        { t: 'Comer', o: [{ t: 'Dependiente', p: 0 }, { t: 'Necesita ayuda (cortar, untar)', p: 5 }, { t: 'Independiente', p: 10 }] },
        { t: 'Baño / ducha', o: [{ t: 'Dependiente', p: 0 }, { t: 'Independiente', p: 5 }] },
        { t: 'Aseo personal', o: [{ t: 'Necesita ayuda', p: 0 }, { t: 'Independiente', p: 5 }] },
        { t: 'Vestirse', o: [{ t: 'Dependiente', p: 0 }, { t: 'Necesita ayuda', p: 5 }, { t: 'Independiente', p: 10 }] },
        { t: 'Control de heces', o: [{ t: 'Incontinencia', p: 0 }, { t: 'Accidente ocasional', p: 5 }, { t: 'Continente', p: 10 }] },
        { t: 'Control de orina', o: [{ t: 'Incontinencia o sonda sin manejo propio', p: 0 }, { t: 'Accidente ocasional', p: 5 }, { t: 'Continente o maneja su sonda', p: 10 }] },
        { t: 'Uso del retrete', o: [{ t: 'Dependiente', p: 0 }, { t: 'Necesita ayuda', p: 5 }, { t: 'Independiente', p: 10 }] },
        { t: 'Traslado cama-sillón', o: [{ t: 'Incapaz', p: 0 }, { t: 'Gran ayuda', p: 5 }, { t: 'Pequeña ayuda', p: 10 }, { t: 'Independiente', p: 15 }] },
        { t: 'Deambulación', o: [{ t: 'Inmóvil', p: 0 }, { t: 'Silla de ruedas independiente', p: 5 }, { t: 'Camina con ayuda', p: 10 }, { t: 'Independiente (50 m)', p: 15 }] },
        { t: 'Escaleras', o: [{ t: 'Incapaz', p: 0 }, { t: 'Necesita ayuda', p: 5 }, { t: 'Independiente', p: 10 }] },
      ],
      interpretar(s) {
        const g = s === 100 ? 'independencia' : s >= 60 ? 'dependencia leve' : s >= 40 ? 'dependencia moderada' : s >= 20 ? 'dependencia grave' : 'dependencia total';
        const r = { pill: s + ' · ' + g, nivel: s === 100 ? 'ok' : s >= 60 ? 'warn' : 'bad', texto: 'Barthel ' + s + '/100 (' + g + ')' };
        if (s < 100) r.problema = g.charAt(0).toUpperCase() + g.slice(1) + ' para ABVD (Barthel ' + s + ')';
        return r;
      },
      enlace: ['barthel.html', 'Página del Barthel'],
    },
    {
      id: 'lawton', esfera: 'funcional', nombre: 'Lawton-Brody · AIVD', tipo: 'items', max: 8,
      ayuda: 'Las tareas domésticas que la persona no ha hecho nunca pueden marcarse como «No aplica»; se puntúa sobre las aplicables.',
      items: [
        { t: 'Usar el teléfono', o: [{ t: 'Por iniciativa propia', p: 1 }, { t: 'Marca números conocidos', p: 1 }, { t: 'Contesta pero no marca', p: 1 }, { t: 'No lo usa', p: 0 }] },
        { t: 'Hacer compras', o: [{ t: 'Todas, solo', p: 1 }, { t: 'Solo pequeñas compras', p: 0 }, { t: 'Necesita compañía', p: 0 }, { t: 'Incapaz', p: 0 }] },
        { t: 'Preparar la comida', o: [{ t: 'Planea, prepara y sirve', p: 1 }, { t: 'Prepara si le dan los ingredientes', p: 0 }, { t: 'Calienta y sirve, sin dieta adecuada', p: 0 }, { t: 'Se la tienen que preparar', p: 0 }, { t: 'No aplica', p: null }] },
        { t: 'Cuidar la casa', o: [{ t: 'Sola o con ayuda ocasional', p: 1 }, { t: 'Tareas ligeras', p: 1 }, { t: 'Tareas ligeras, limpieza insuficiente', p: 1 }, { t: 'Necesita ayuda en todas', p: 1 }, { t: 'No participa', p: 0 }, { t: 'No aplica', p: null }] },
        { t: 'Lavar la ropa', o: [{ t: 'Toda, solo', p: 1 }, { t: 'Solo prendas pequeñas', p: 1 }, { t: 'La lavan otros', p: 0 }, { t: 'No aplica', p: null }] },
        { t: 'Medio de transporte', o: [{ t: 'Transporte público o conduce', p: 1 }, { t: 'Solo taxi', p: 1 }, { t: 'Transporte público acompañado', p: 1 }, { t: 'Taxi o coche con ayuda', p: 0 }, { t: 'No viaja', p: 0 }] },
        { t: 'Responsabilidad de la medicación', o: [{ t: 'Dosis y hora correctas', p: 1 }, { t: 'Si se la preparan', p: 0 }, { t: 'Incapaz', p: 0 }] },
        { t: 'Manejo del dinero', o: [{ t: 'Independiente', p: 1 }, { t: 'Gastos diarios; ayuda en banco', p: 1 }, { t: 'Incapaz', p: 0 }] },
      ],
      interpretar(s, d) {
        const de = d.aplicables;
        if (de === 8) {
          const g = s === 8 ? 'independiente' : s >= 6 ? 'dependencia leve' : s >= 4 ? 'dependencia moderada' : s >= 2 ? 'dependencia grave' : 'dependencia total';
          const r = { pill: s + '/8 · ' + g, nivel: s === 8 ? 'ok' : s >= 6 ? 'warn' : 'bad', texto: 'Lawton-Brody ' + s + '/8 (' + g + ')' };
          if (s < 8) r.problema = g.charAt(0).toUpperCase() + g.slice(1) + ' para AIVD (Lawton-Brody ' + s + '/8)';
          return r;
        }
        const r = { pill: s + '/' + de, nivel: s === de ? 'ok' : 'warn', texto: 'Lawton-Brody ' + s + '/' + de + ' (' + (8 - de) + ' ítems no aplicables)' };
        if (s < de) r.problema = 'Dependencia para AIVD (Lawton-Brody ' + s + '/' + de + ')';
        return r;
      },
    },
    {
      id: 'cfs', esfera: 'funcional', nombre: 'Fragilidad · Clinical Frailty Scale', tipo: 'unica', vertical: true,
      ayuda: 'En el paciente ingresado, valore su situación 2 semanas antes de la enfermedad aguda. En demencia, el grado suele corresponder a su gravedad.',
      opciones: [
        { t: '1 · Muy en forma', h: 'Robusto, activo y enérgico; hace ejercicio con regularidad.', p: 1 },
        { t: '2 · En forma', h: 'Sin síntomas de enfermedad activa, menos en forma que el anterior.', p: 2 },
        { t: '3 · Bien controlado', h: 'Problemas médicos bien controlados; no es activo más allá de caminar.', p: 3 },
        { t: '4 · Fragilidad muy leve', h: 'No depende de otros, pero los síntomas limitan sus actividades; «va más lento».', p: 4 },
        { t: '5 · Fragilidad leve', h: 'Necesita ayuda en AIVD complejas: finanzas, transporte, tareas pesadas.', p: 5 },
        { t: '6 · Fragilidad moderada', h: 'Ayuda en todas las actividades fuera de casa y en la casa; ayuda para el baño.', p: 6 },
        { t: '7 · Fragilidad grave', h: 'Dependiente para el cuidado personal, pero estable y sin alto riesgo de morir en 6 meses.', p: 7 },
        { t: '8 · Fragilidad muy grave', h: 'Totalmente dependiente y cerca del final de la vida; no se recuperaría de una enfermedad leve.', p: 8 },
        { t: '9 · Enfermedad terminal', h: 'Esperanza de vida < 6 meses, sin otros signos de fragilidad.', p: 9 },
      ],
      interpretar(v) {
        const n = ['', 'muy en forma', 'en forma', 'bien controlado', 'fragilidad muy leve', 'fragilidad leve', 'fragilidad moderada', 'fragilidad grave', 'fragilidad muy grave', 'enfermedad terminal'][v];
        const r = { pill: v + ' · ' + n, nivel: v <= 3 ? 'ok' : v <= 5 ? 'warn' : 'bad', texto: 'CFS ' + v + ' (' + n + ')' };
        if (v >= 4) r.problema = n.charAt(0).toUpperCase() + n.slice(1) + ' (CFS ' + v + ')';
        return r;
      },
    },
    {
      id: 'sppb', esfera: 'funcional', nombre: 'SPPB · Rendimiento físico', tipo: 'items', max: 12,
      ayuda: 'Equilibrio en tres posiciones, marcha de 4 metros (mejor de dos intentos) y 5 levantamientos de una silla sin usar los brazos.',
      items: [
        { t: 'Equilibrio', h: 'Pies juntos 10 s → semitándem 10 s → tándem 10 s.',
          o: [{ t: 'Pies juntos < 10 s', p: 0 }, { t: 'Pies juntos 10 s; semitándem < 10 s', p: 1 }, { t: 'Semitándem 10 s; tándem < 3 s', p: 2 }, { t: 'Tándem 3–9,9 s', p: 3 }, { t: 'Tándem 10 s', p: 4 }] },
        { t: 'Marcha de 4 metros', o: [{ t: 'No puede', p: 0 }, { t: '> 8,7 s', p: 1 }, { t: '6,21–8,7 s', p: 2 }, { t: '4,82–6,2 s', p: 3 }, { t: '< 4,82 s', p: 4 }] },
        { t: 'Levantarse 5 veces de la silla', o: [{ t: 'No puede o > 60 s', p: 0 }, { t: '≥ 16,7 s', p: 1 }, { t: '13,7–16,69 s', p: 2 }, { t: '11,2–13,69 s', p: 3 }, { t: '≤ 11,19 s', p: 4 }] },
      ],
      interpretar(s, d) {
        const det = ' (equilibrio ' + d.puntos[0] + ', marcha ' + d.puntos[1] + ', silla ' + d.puntos[2] + ')';
        if (s >= 10) return { pill: s + '/12 · normal', nivel: 'ok', texto: 'SPPB ' + s + '/12' + det };
        const g = s >= 7 ? 'limitación leve' : s >= 4 ? 'limitación moderada' : 'limitación grave';
        return { pill: s + '/12 · ' + g, nivel: s >= 7 ? 'warn' : 'bad', texto: 'SPPB ' + s + '/12, ' + g + det,
          problema: 'Rendimiento físico bajo (SPPB ' + s + '): fragilidad, riesgo de discapacidad y caídas; valorar ejercicio multicomponente' };
      },
    },
    {
      id: 'tug', esfera: 'funcional', nombre: 'TUG · Levántate y anda', tipo: 'unica', completa: true,
      ayuda: 'Levantarse de una silla, caminar 3 metros, girar, volver y sentarse, a paso habitual y con su ayuda técnica.',
      opciones: [{ t: '< 10 s', p: 0 }, { t: '10–11,9 s', p: 1 }, { t: '12–19,9 s', p: 2 }, { t: '20–29,9 s', p: 3 }, { t: '≥ 30 s', p: 4 }, { t: 'No puede', p: 5 }],
      interpretar(v) {
        const t = ['< 10 s', '10–11,9 s', '12–19,9 s', '20–29,9 s', '≥ 30 s', 'no puede realizarlo'][v];
        if (v <= 1) return { pill: t + ' · normal', nivel: 'ok', texto: 'TUG ' + t + ' (normal)' };
        const g = v === 2 ? 'riesgo de caídas aumentado' : v === 3 ? 'movilidad limitada, riesgo de caídas' : 'movilidad dependiente';
        return { pill: t + ' · ' + (v === 2 ? 'riesgo de caídas' : v === 3 ? 'movilidad limitada' : 'dependiente'), nivel: v === 2 ? 'warn' : 'bad',
          texto: 'TUG ' + t + ' (' + g + ')', problema: 'TUG ' + t + ': ' + g };
      },
    },
    {
      id: 'frail', esfera: 'funcional', nombre: 'Fragilidad · FRAIL', tipo: 'items', max: 5,
      items: [
        { t: 'Cansancio la mayor parte del tiempo en las últimas 4 semanas', o: SI_NO(1, 0) },
        { t: 'Dificultad para subir 10 escalones sin descansar ni ayuda', o: SI_NO(1, 0) },
        { t: 'Dificultad para caminar varios cientos de metros sin ayuda', o: SI_NO(1, 0) },
        { t: 'Cinco o más enfermedades', h: 'HTA, diabetes, cáncer, EPOC, infarto, insuficiencia cardiaca, angina, asma, artritis, ictus, enfermedad renal.', o: SI_NO(1, 0) },
        { t: 'Pérdida de más del 5 % del peso en el último año', o: SI_NO(1, 0) },
      ],
      interpretar(s) {
        if (s === 0) return { pill: '0/5 · robusto', nivel: 'ok', texto: 'FRAIL 0/5 (robusto)' };
        if (s <= 2) return { pill: s + '/5 · prefrágil', nivel: 'warn', texto: 'FRAIL ' + s + '/5 (prefrágil)', problema: 'Prefragilidad (FRAIL ' + s + ')' };
        return { pill: s + '/5 · frágil', nivel: 'bad', texto: 'FRAIL ' + s + '/5 (frágil)', problema: 'Fragilidad (FRAIL ' + s + ')' };
      },
      enlace: ['sarcopenia_fragilidad.html', 'Sarcopenia y fragilidad'],
    },
    {
      id: 'sarcf', esfera: 'funcional', nombre: 'SARC-F · Sarcopenia', tipo: 'items', max: 10, completa: true,
      items: [
        { t: 'Dificultad para levantar y llevar 4,5 kg', o: [{ t: 'Ninguna', p: 0 }, { t: 'Alguna', p: 1 }, { t: 'Mucha o incapaz', p: 2 }] },
        { t: 'Dificultad para cruzar una habitación caminando', o: [{ t: 'Ninguna', p: 0 }, { t: 'Alguna', p: 1 }, { t: 'Mucha, con ayuda o incapaz', p: 2 }] },
        { t: 'Dificultad para levantarse de una silla o de la cama', o: [{ t: 'Ninguna', p: 0 }, { t: 'Alguna', p: 1 }, { t: 'Mucha o incapaz sin ayuda', p: 2 }] },
        { t: 'Dificultad para subir 10 escalones', o: [{ t: 'Ninguna', p: 0 }, { t: 'Alguna', p: 1 }, { t: 'Mucha o incapaz', p: 2 }] },
        { t: 'Caídas en el último año', o: [{ t: 'Ninguna', p: 0 }, { t: '1–3', p: 1 }, { t: '4 o más', p: 2 }] },
      ],
      interpretar(s) {
        if (s < 4) return { pill: s + '/10 · negativo', nivel: 'ok', texto: 'SARC-F ' + s + '/10 (cribado negativo)' };
        return { pill: s + '/10 · positivo', nivel: 'warn', texto: 'SARC-F ' + s + '/10 (sospecha de sarcopenia)',
          problema: 'Sospecha de sarcopenia (SARC-F ' + s + '): medir fuerza de prensión o levantamientos de silla' };
      },
      enlace: ['sarcopenia_fragilidad.html', 'Sarcopenia y fragilidad'],
    },

    // ───────── MENTAL ─────────
    {
      id: 'pfeiffer', esfera: 'mental', nombre: 'Cognición · Pfeiffer', tipo: 'items', max: 10,
      items: [
        { t: 'Fecha completa (día, mes y año)', o: ERROR }, { t: 'Día de la semana', o: ERROR },
        { t: 'Lugar donde está', o: ERROR }, { t: 'Número de teléfono (o dirección)', o: ERROR },
        { t: 'Edad', o: ERROR }, { t: 'Fecha de nacimiento', o: ERROR },
        { t: 'Jefe del Estado actual', o: ERROR }, { t: 'Jefe del Estado anterior', o: ERROR },
        { t: 'Apellido de su madre', o: ERROR }, { t: 'Restar de 3 en 3 desde 20', o: ERROR },
        { t: 'Nivel educativo', ajuste: true, o: [{ t: 'Bajo (se permite un error más)', p: -1 }, { t: 'Medio', p: 0 }, { t: 'Alto (un error menos)', p: 1 }] },
      ],
      total: (s) => Math.max(0, Math.min(10, s)),
      interpretar(s) {
        const e = s + (s === 1 ? ' error' : ' errores');
        if (s <= 2) return { pill: e + ' · normal', nivel: 'ok', texto: 'Pfeiffer ' + e + ' (normal)' };
        const g = s <= 4 ? 'deterioro cognitivo leve' : s <= 7 ? 'deterioro cognitivo moderado' : 'deterioro cognitivo grave';
        return { pill: e + ' · ' + g.replace('deterioro cognitivo ', 'deterioro '), nivel: s <= 4 ? 'warn' : 'bad',
          texto: 'Pfeiffer ' + e + ' (' + g + ')', problema: g.charAt(0).toUpperCase() + g.slice(1) + ' en el cribado (Pfeiffer ' + e + ')' };
      },
      enlace: ['pfeiffer.html', 'Página del Pfeiffer'],
    },
    {
      id: 'mmse', esfera: 'mental', nombre: 'MMSE (puntuación obtenida)', tipo: 'unica', completa: true,
      ayuda: 'Anote el rango si ya lo ha pasado (0–30). Interpretar según edad y escolaridad.',
      opciones: [{ t: '27–30', p: 0 }, { t: '24–26', p: 1 }, { t: '18–23', p: 2 }, { t: '< 18', p: 3 }],
      interpretar(v) {
        const t = ['27–30', '24–26', '18–23', '< 18'][v];
        const g = ['normal', 'posible deterioro cognitivo leve', 'deterioro cognitivo leve-moderado', 'deterioro cognitivo moderado-grave'][v];
        const r = { pill: t + ' · ' + (v ? g.replace('deterioro cognitivo ', 'deterioro ') : g), nivel: v === 0 ? 'ok' : v === 1 ? 'warn' : 'bad', texto: 'MMSE ' + t + ' (' + g + ')' };
        if (v) r.problema = g.charAt(0).toUpperCase() + g.slice(1) + ' (MMSE ' + t + ')';
        return r;
      },
    },
    {
      id: 'moca', esfera: 'mental', nombre: 'MoCA (puntuación obtenida)', tipo: 'unica', completa: true,
      ayuda: 'Anote el rango (0–30), ya con el punto añadido si tiene 12 años de estudios o menos.',
      opciones: [{ t: '26–30', p: 0 }, { t: '18–25', p: 1 }, { t: '< 18', p: 2 }],
      interpretar(v) {
        const t = ['26–30', '18–25', '< 18'][v];
        const g = ['normal', 'deterioro cognitivo (compatible con leve)', 'deterioro cognitivo moderado-grave'][v];
        const r = { pill: t + ' · ' + (v === 0 ? 'normal' : v === 1 ? 'deterioro' : 'deterioro moderado-grave'), nivel: v === 0 ? 'ok' : v === 1 ? 'warn' : 'bad', texto: 'MoCA ' + t + ' (' + g + ')' };
        if (v) r.problema = 'Deterioro cognitivo (MoCA ' + t + ')';
        return r;
      },
    },
    {
      id: 'gds', esfera: 'mental', nombre: 'Ánimo · GDS-15 de Yesavage', tipo: 'items', max: 15,
      ayuda: 'Pregunte por cómo se ha sentido durante la última semana.',
      items: [
        ['¿En general, está satisfecho con su vida?', 0], ['¿Ha abandonado muchas de sus tareas habituales y aficiones?', 1],
        ['¿Siente que su vida está vacía?', 1], ['¿Se siente con frecuencia aburrido?', 1],
        ['¿Se encuentra de buen humor la mayor parte del tiempo?', 0], ['¿Teme que algo malo pueda ocurrirle?', 1],
        ['¿Se siente feliz la mayor parte del tiempo?', 0], ['¿Con frecuencia se siente desamparado, desprotegido?', 1],
        ['¿Prefiere quedarse en casa, más que salir y hacer cosas nuevas?', 1], ['¿Cree que tiene más problemas de memoria que la mayoría de la gente?', 1],
        ['¿En estos momentos, piensa que es estupendo estar vivo?', 0], ['¿Actualmente se siente un inútil?', 1],
        ['¿Se siente lleno de energía?', 0], ['¿Se siente sin esperanza en este momento?', 1],
        ['¿Piensa que la mayoría de la gente está en mejor situación que usted?', 1],
      ].map(([t, siPuntua]) => ({ t, o: siPuntua ? SI_NO(1, 0) : SI_NO(0, 1) })),
      interpretar(s) {
        if (s <= 4) return { pill: s + '/15 · normal', nivel: 'ok', texto: 'GDS-15 ' + s + '/15 (sin síntomas depresivos relevantes)' };
        if (s <= 9) return { pill: s + '/15 · probable depresión', nivel: 'warn', texto: 'GDS-15 ' + s + '/15 (probable depresión)',
          problema: 'Síntomas depresivos (GDS-15 ' + s + '): confirmar diagnóstico clínico' };
        return { pill: s + '/15 · depresión', nivel: 'bad', texto: 'GDS-15 ' + s + '/15 (depresión muy probable)',
          problema: 'Depresión muy probable (GDS-15 ' + s + '): confirmar y tratar' };
      },
    },
    {
      id: 'cuatroat', esfera: 'mental', nombre: 'Delirium · 4AT', tipo: 'items', max: 12, completa: true, etiqueta: 'si ingresado',
      items: [
        { t: 'Nivel de alerta', o: [{ t: 'Normal o somnolencia < 10 s al despertar', p: 0 }, { t: 'Claramente anormal', p: 4 }] },
        { t: 'AMT4: edad, fecha de nacimiento, lugar, año', o: [{ t: 'Sin errores', p: 0 }, { t: '1 error', p: 1 }, { t: '≥ 2 errores o no evaluable', p: 2 }] },
        { t: 'Atención: meses del año al revés', o: [{ t: '≥ 7 meses correctos', p: 0 }, { t: '< 7 meses o se niega', p: 1 }, { t: 'No evaluable', p: 2 }] },
        { t: 'Cambio agudo o curso fluctuante (últimas 2 semanas, presente en las últimas 24 h)', o: SI_NO(4, 0) },
      ],
      interpretar(s) {
        if (s === 0) return { pill: '0 · delirium improbable', nivel: 'ok', texto: '4AT 0 (delirium improbable)' };
        if (s <= 3) return { pill: s + ' · posible deterioro cognitivo', nivel: 'warn', texto: '4AT ' + s + ' (posible deterioro cognitivo)',
          problema: 'Posible deterioro cognitivo (4AT ' + s + ')' };
        return { pill: s + ' · posible delirium', nivel: 'bad', texto: '4AT ' + s + ' (posible delirium)',
          problema: 'Posible delirium (4AT ' + s + '): buscar causa y medidas no farmacológicas' };
      },
      enlace: ['4AT_delirium_app.html', 'Página del 4AT'],
    },

    // ───────── SOCIAL ─────────
    {
      id: 'gijon', esfera: 'social', nombre: 'Situación sociofamiliar · Gijón', tipo: 'items', max: 25, vertical: true,
      items: [
        { t: 'Situación familiar', o: [{ t: 'Vive con familia, sin dependencia física ni psíquica', p: 1 }, { t: 'Vive con cónyuge de edad similar', p: 2 },
          { t: 'Vive con familia o cónyuge y presenta algún grado de dependencia', p: 3 }, { t: 'Vive solo y tiene hijos cerca', p: 4 }, { t: 'Vive solo, sin hijos o lejos', p: 5 }] },
        { t: 'Situación económica', o: [{ t: 'Más de 1,5 veces el salario mínimo', p: 1 }, { t: 'Entre 1 y 1,5 veces el salario mínimo', p: 2 },
          { t: 'Entre la pensión mínima contributiva y el salario mínimo', p: 3 }, { t: 'Pensión no contributiva o asistencial', p: 4 }, { t: 'Sin ingresos o inferiores a lo anterior', p: 5 }] },
        { t: 'Vivienda', o: [{ t: 'Adecuada a sus necesidades', p: 1 }, { t: 'Barreras arquitectónicas en la vivienda o el portal', p: 2 },
          { t: 'Humedades, mala higiene o equipamiento inadecuado (baño, agua caliente, calefacción)', p: 3 }, { t: 'Sin ascensor o sin teléfono', p: 4 }, { t: 'Inadecuada (chabola, ruina, sin equipamiento mínimo)', p: 5 }] },
        { t: 'Relaciones sociales', o: [{ t: 'Mantiene relaciones sociales', p: 1 }, { t: 'Solo con familia y vecinos', p: 2 },
          { t: 'Solo con familia o solo con vecinos', p: 3 }, { t: 'No sale de casa, recibe visitas', p: 4 }, { t: 'No sale de casa ni recibe visitas', p: 5 }] },
        { t: 'Apoyo de la red social', o: [{ t: 'Con apoyo familiar o vecinal', p: 1 }, { t: 'Voluntariado social o ayuda a domicilio', p: 2 },
          { t: 'Sin apoyo', p: 3 }, { t: 'Pendiente de ingreso en residencia', p: 4 }, { t: 'Necesita cuidados permanentes', p: 5 }] },
      ],
      interpretar(s) {
        if (s <= 9) return { pill: s + ' · aceptable', nivel: 'ok', texto: 'Gijón ' + s + ' (situación social buena o aceptable)' };
        if (s <= 14) return { pill: s + ' · riesgo social', nivel: 'warn', texto: 'Gijón ' + s + ' (riesgo social)', problema: 'Riesgo social (Gijón ' + s + '): valorar con trabajo social' };
        return { pill: s + ' · problema social', nivel: 'bad', texto: 'Gijón ' + s + ' (problema social)', problema: 'Problema social (Gijón ' + s + '): derivar a trabajo social' };
      },
    },
    {
      id: 'zarit', esfera: 'social', nombre: 'Sobrecarga del cuidador · Zarit', tipo: 'unica', completa: true,
      ayuda: 'Anote el resultado de la versión de 22 ítems puntuados de 1 a 5 (22–110), contestada por el cuidador principal.',
      opciones: [{ t: '22–46', p: 0 }, { t: '47–55', p: 1 }, { t: '56–110', p: 2 }],
      interpretar(v) {
        const t = ['22–46', '47–55', '56–110'][v];
        const g = ['sin sobrecarga', 'sobrecarga leve', 'sobrecarga intensa'][v];
        const r = { pill: t + ' · ' + g, nivel: ['ok', 'warn', 'bad'][v], texto: 'Zarit ' + t + ' (' + g + ' del cuidador)' };
        if (v) r.problema = g.charAt(0).toUpperCase() + g.slice(1) + ' del cuidador (Zarit ' + t + '): apoyo y respiro familiar';
        return r;
      },
    },

    // ───────── RIESGOS Y PRONÓSTICO ─────────
    {
      id: 'pp', esfera: 'riesgos', nombre: 'Paciente pluripatológico y complejidad', tipo: 'items', max: 0,
      ayuda: 'Enfermedades crónicas por categorías. Es pluripatológico con 2 o más categorías, o con 1 categoría y al menos un criterio de complejidad.',
      items: [
        { t: 'Categorías clínicas', multi: true, vertical: true, o: [
          { t: 'A1 · Insuficiencia cardiaca que, estable, ha estado en NYHA II o más', p: 1, cat: 'A' },
          { t: 'A2 · Cardiopatía isquémica', p: 1, cat: 'A' },
          { t: 'B1 · Vasculitis o enfermedad autoinmune sistémica', p: 1, cat: 'B' },
          { t: 'B2 · Enfermedad renal crónica (FG < 60 o cociente albúmina/creatinina > 30 mg/g)', p: 1, cat: 'B' },
          { t: 'C1 · Enfermedad respiratoria crónica: disnea MRC 2, FEV1 < 70 % o SatO₂ ≤ 90 % estable', p: 1, cat: 'C' },
          { t: 'D1 · Enfermedad inflamatoria intestinal', p: 1, cat: 'D' },
          { t: 'D2 · Hepatopatía crónica con insuficiencia hepatocelular (INR > 1,7, albúmina < 3,5 g/dl o bilirrubina > 2 mg/dl) o hipertensión portal', p: 1, cat: 'D' },
          { t: 'E1 · Ictus', p: 1, cat: 'E' },
          { t: 'E2 · Enfermedad neurológica con déficit motor permanente y Barthel < 60', p: 1, cat: 'E' },
          { t: 'E3 · Enfermedad neurológica con deterioro cognitivo al menos moderado (Pfeiffer ≥ 5 errores)', p: 1, cat: 'E' },
          { t: 'F1 · Arteriopatía periférica sintomática', p: 1, cat: 'F' },
          { t: 'F2 · Diabetes con retinopatía proliferativa o neuropatía sintomática', p: 1, cat: 'F' },
          { t: 'G1 · Anemia crónica (pérdidas digestivas o hemopatía no curable) con Hb < 10 g/dl en 2 controles separados > 3 meses', p: 1, cat: 'G' },
          { t: 'G2 · Neoplasia activa sin tratamiento con intención curativa', p: 1, cat: 'G' },
          { t: 'H1 · Enfermedad osteoarticular que por sí sola impide el traslado cama-sillón con seguridad', p: 1, cat: 'H' },
          { t: 'H2 · Fractura osteoporótica de cadera previa', p: 1, cat: 'H' },
          { t: 'Ninguna', p: 0, ninguno: true },
        ] },
        { t: 'Criterios de complejidad', multi: true, vertical: true, o: [
          { t: 'Trastorno mental grave (esquizofrenia, trastorno bipolar o depresión mayor)', p: 1 },
          { t: '10 o más principios activos crónicos', p: 1 },
          { t: 'Riesgo sociofamiliar (Gijón > 10)', p: 1 },
          { t: 'Úlceras por presión de grado II o mayor', p: 1 },
          { t: 'Delirium actual o en ingresos previos', p: 1 },
          { t: 'Desnutrición (IMC < 18,5)', p: 1 },
          { t: 'Nutrición por sonda 3 meses o más', p: 1 },
          { t: '2 o más ingresos en los últimos 12 meses', p: 1 },
          { t: 'Alcoholismo', p: 1 },
          { t: 'Ninguno', p: 0, ninguno: true },
        ] },
      ],
      interpretar(_, d) {
        const it = this.items;
        const cats = [...new Set(d.sel[0].map((j) => it[0].o[j].cat).filter(Boolean))];
        const comp = d.sel[1].filter((j) => !it[1].o[j].ninguno).length;
        const es = cats.length >= 2 || (cats.length === 1 && comp >= 1);
        const c = cats.length ? 'categorías ' + cats.join(', ') : 'sin categorías';
        const cc = comp ? comp + (comp === 1 ? ' criterio' : ' criterios') + ' de complejidad' : 'sin criterios de complejidad';
        if (!es) return { pill: 'No pluripatológico', nivel: 'ok', texto: 'no cumple criterios de paciente pluripatológico (' + c + '; ' + cc + ')' };
        return { pill: 'Pluripatológico · ' + cats.join(', ') + (comp ? ' · complejo' : ''), nivel: comp ? 'bad' : 'warn',
          texto: 'paciente pluripatológico (' + c + '; ' + cc + ')',
          problema: 'Paciente pluripatológico (' + c + (comp ? '; ' + cc : '') + '): valorar PROFUND y plan de atención compartido' };
      },
    },
    {
      id: 'profund', esfera: 'riesgos', nombre: 'Pronóstico · PROFUND', tipo: 'items', max: 30, etiqueta: 'si pluripatológico',
      ayuda: 'Marque las variables presentes. Validado en pacientes pluripatológicos.',
      items: [
        { t: 'Variables pronósticas', multi: true, vertical: true, o: [
          { t: 'Edad ≥ 85 años', p: 3 }, { t: 'Neoplasia activa', p: 6 }, { t: 'Demencia', p: 3 },
          { t: 'NYHA III–IV y/o disnea MRC 3–4', p: 3 }, { t: 'Delirium en el último ingreso', p: 3 },
          { t: 'Hemoglobina < 10 g/dl', p: 3 }, { t: 'Barthel < 60', p: 4 },
          { t: 'Sin cuidador o cuidador distinto del cónyuge', p: 2 }, { t: '4 o más ingresos en los últimos 12 meses', p: 3 },
          { t: 'Ninguna', p: 0, ninguno: true },
        ] },
      ],
      interpretar(s) {
        const [g, m, n] = s <= 2 ? ['riesgo bajo', '12–15 %', 'ok'] : s <= 6 ? ['riesgo bajo-intermedio', '22–32 %', 'warn'] : s <= 10 ? ['riesgo intermedio-alto', '45–50 %', 'bad'] : ['riesgo alto', '61–68 %', 'bad'];
        const r = { pill: s + ' · ' + g, nivel: n, texto: 'PROFUND ' + s + '/30 (' + g + ', mortalidad a 12 meses ' + m + ')' };
        if (s >= 7) r.problema = 'Pronóstico desfavorable (PROFUND ' + s + ', mortalidad a 12 meses ' + m + '): adecuar objetivos y valorar necesidades paliativas';
        return r;
      },
      enlace: ['profund.html', 'Página del PROFUND'],
    },
    {
      id: 'downton', esfera: 'riesgos', nombre: 'Riesgo de caídas · Downton', tipo: 'items', max: 11,
      items: [
        { t: 'Caídas previas', o: SI_NO(1, 0) },
        { t: 'Medicamentos', h: 'Un punto por cada grupo que toma.', multi: true, o: [
          { t: 'Tranquilizantes o sedantes', p: 1 }, { t: 'Diuréticos', p: 1 }, { t: 'Hipotensores no diuréticos', p: 1 },
          { t: 'Antiparkinsonianos', p: 1 }, { t: 'Antidepresivos', p: 1 }, { t: 'Ninguno de estos', p: 0, ninguno: true }] },
        { t: 'Déficits sensoriales', multi: true, o: [
          { t: 'Alteraciones visuales', p: 1 }, { t: 'Alteraciones auditivas', p: 1 }, { t: 'Extremidades (ictus, neuropatía…)', p: 1 }, { t: 'Ninguno', p: 0, ninguno: true }] },
        { t: 'Estado mental', o: [{ t: 'Orientado', p: 0 }, { t: 'Confuso', p: 1 }] },
        { t: 'Deambulación', o: [{ t: 'Normal', p: 0 }, { t: 'Segura con ayuda', p: 1 }, { t: 'Insegura, con o sin ayuda', p: 1 }, { t: 'Imposible', p: 1 }] },
      ],
      interpretar(s) {
        if (s <= 2) return { pill: s + ' · riesgo bajo', nivel: 'ok', texto: 'Downton ' + s + ' (riesgo de caídas bajo)' };
        return { pill: s + ' · riesgo alto', nivel: 'bad', texto: 'Downton ' + s + ' (riesgo de caídas alto)',
          problema: 'Riesgo alto de caídas (Downton ' + s + '): medidas de prevención y revisión de fármacos' };
      },
    },
    {
      id: 'norton', esfera: 'riesgos', nombre: 'Riesgo de úlceras por presión · Norton', tipo: 'items', max: 20, completa: true, etiqueta: 'si encamado o ingresado',
      items: [
        { t: 'Estado físico general', o: [{ t: 'Bueno', p: 4 }, { t: 'Mediano', p: 3 }, { t: 'Regular', p: 2 }, { t: 'Muy malo', p: 1 }] },
        { t: 'Estado mental', o: [{ t: 'Alerta', p: 4 }, { t: 'Apático', p: 3 }, { t: 'Confuso', p: 2 }, { t: 'Estuporoso o comatoso', p: 1 }] },
        { t: 'Actividad', o: [{ t: 'Ambulante', p: 4 }, { t: 'Camina con ayuda', p: 3 }, { t: 'Sentado (silla)', p: 2 }, { t: 'Encamado', p: 1 }] },
        { t: 'Movilidad', o: [{ t: 'Total', p: 4 }, { t: 'Ligeramente limitada', p: 3 }, { t: 'Muy limitada', p: 2 }, { t: 'Inmóvil', p: 1 }] },
        { t: 'Incontinencia', o: [{ t: 'Ninguna', p: 4 }, { t: 'Ocasional', p: 3 }, { t: 'Urinaria o fecal habitual', p: 2 }, { t: 'Urinaria y fecal', p: 1 }] },
      ],
      interpretar(s) {
        if (s > 14) return { pill: s + ' · riesgo mínimo', nivel: 'ok', texto: 'Norton ' + s + ' (riesgo de UPP mínimo)' };
        const g = s >= 13 ? 'riesgo medio' : s >= 10 ? 'riesgo alto' : 'riesgo muy alto';
        return { pill: s + ' · ' + g, nivel: s >= 13 ? 'warn' : 'bad', texto: 'Norton ' + s + ' (' + g + ' de UPP)',
          problema: 'Riesgo de úlceras por presión (Norton ' + s + ', ' + g + '): cambios posturales, superficie especial y cuidado de la piel' };
      },
    },
  ];

  const FUENTES = [
    ['Ellis G, et al. Comprehensive geriatric assessment for older adults admitted to hospital. Cochrane Database Syst Rev 2017;9:CD006211', 'https://pubmed.ncbi.nlm.nih.gov/28898390/'],
    ['Mahoney FI, Barthel DW. Functional evaluation: the Barthel Index. Md State Med J 1965;14:61-5; puntos de corte de Cid-Ruzafa J, Damián-Moreno J. Rev Esp Salud Pública 1997;71:127-37', 'https://pubmed.ncbi.nlm.nih.gov/?term=Cid-Ruzafa+Valoraci%C3%B3n+de+la+discapacidad+f%C3%ADsica+%C3%ADndice+de+Barthel'],
    ['Lawton MP, Brody EM. Assessment of older people: self-maintaining and instrumental activities of daily living. Gerontologist 1969;9:179-86', 'https://pubmed.ncbi.nlm.nih.gov/5349366/'],
    ['Rockwood K, Theou O. Using the Clinical Frailty Scale in allocating scarce health care resources. Can Geriatr J 2020;23:210-5 (CFS versión 2.0; © Geriatric Medicine Research, Dalhousie University)', 'https://pubmed.ncbi.nlm.nih.gov/?term=Rockwood+Theou+Using+the+Clinical+Frailty+Scale+in+allocating+scarce+health+care+resources'],
    ['Guralnik JM, et al. A short physical performance battery assessing lower extremity function. J Gerontol 1994;49:M85-94', 'https://pubmed.ncbi.nlm.nih.gov/8126356/'],
    ['Podsiadlo D, Richardson S. The timed "Up & Go". J Am Geriatr Soc 1991;39:142-8; riesgo de caídas a partir de 12 s según el programa STEADI', 'https://pubmed.ncbi.nlm.nih.gov/1991946/'],
    ['Morley JE, Malmstrom TK, Miller DK. A simple frailty questionnaire (FRAIL). J Nutr Health Aging 2012;16:601-8', 'https://pubmed.ncbi.nlm.nih.gov/22836700/'],
    ['Malmstrom TK, Morley JE. SARC-F: a simple questionnaire to rapidly diagnose sarcopenia. J Am Med Dir Assoc 2013;14:531-2', 'https://pubmed.ncbi.nlm.nih.gov/23810110/'],
    ['Kaiser MJ, et al. Validation of the Mini Nutritional Assessment short-form (MNA-SF). J Nutr Health Aging 2009;13:782-8 (MNA® Société des Produits Nestlé)', 'https://pubmed.ncbi.nlm.nih.gov/19812868/'],
    ['Pfeiffer E. A short portable mental status questionnaire. J Am Geriatr Soc 1975;23:433-41; versión española de Martínez de la Iglesia J, et al. Med Clin (Barc) 2001;117:129-34', 'https://pubmed.ncbi.nlm.nih.gov/1159263/'],
    ['Martínez de la Iglesia J, et al. Versión española del cuestionario de Yesavage abreviado (GDS). Medifam 2002;12:620-30', 'https://scielo.isciii.es/pdf/medif/v12n10/original2.pdf'],
    ['Bellelli G, et al. Validation of the 4AT, a new instrument for rapid delirium screening. Age Ageing 2014;43:496-502', 'https://pubmed.ncbi.nlm.nih.gov/24590568/'],
    ['García González JV, et al. Evaluación de la fiabilidad y validez de una escala de valoración social en el anciano (escala de Gijón). Aten Primaria 1999;23:434-40', 'https://pubmed.ncbi.nlm.nih.gov/?term=Evaluaci%C3%B3n+de+la+fiabilidad+y+validez+de+una+escala+de+valoraci%C3%B3n+social+en+el+anciano'],
    ['Martín M, et al. Adaptación para nuestro medio de la Escala de Sobrecarga del Cuidador de Zarit. Rev Gerontol 1996;6:338-46', ''],
    ['Folstein MF, et al. Mini-Mental State. J Psychiatr Res 1975;12:189-98; Nasreddine ZS, et al. The Montreal Cognitive Assessment (MoCA). J Am Geriatr Soc 2005;53:695-9. Sus ítems tienen derechos de autor y no se reproducen aquí.', 'https://pubmed.ncbi.nlm.nih.gov/15817019/'],
    ['Proceso Asistencial Integrado Atención a pacientes pluripatológicos, 3.ª ed. Consejería de Salud de Andalucía, 2018 (definición, categorías y criterios de complejidad)', 'https://cdn.juntadeandalucia.es/sites/default/files/2022-11/PAI_pluripatologicos_2018.pdf'],
    ['Bernabeu-Wittel M, et al. Development of a new predictive model for polypathological patients. The PROFUND index. Eur J Intern Med 2011;22:311-7', 'https://pubmed.ncbi.nlm.nih.gov/?term=Development+of+a+new+predictive+model+for+polypathological+patients+PROFUND+index'],
    ['Downton JH. Falls in the elderly. London: Edward Arnold; 1993. Versión de la Guía de cuidados de riesgo de caídas, Comunidad de Madrid (alto riesgo > 2)', 'https://www.comunidad.madrid/sites/default/files/doc/sanidad/chas/guia_de_cuidados_riesgo_caidas.pdf'],
    ['Norton D, McLaren R, Exton-Smith AN. An investigation of geriatric nursing problems in hospital. London: National Corporation for the Care of Old People; 1962. Puntos de corte de la escala de Norton modificada', ''],
    ['Charlson ME, et al. A new method of classifying prognostic comorbidity in longitudinal studies. J Chronic Dis 1987;40:373-83', 'https://pubmed.ncbi.nlm.nih.gov/3558716/'],
  ];

  // Respuestas: resp[escala.id] = { i: índiceOpción } (items), número (unica) o Set (checks).
  const resp = {};
  let modo = 'basica';

  const visible = (e) => modo === 'completa' || !e.completa;

  function estado(e) {
    const r = resp[e.id];
    if (e.tipo === 'checks') {
      if (!r || !r.size) return { hechos: 0, total: 1 };
      const sel = e.opciones.filter((o) => r.has(o));
      return { hechos: 1, total: 1, res: e.interpretar(sel) };
    }
    if (e.tipo === 'unica') {
      if (r === undefined) return { hechos: 0, total: 1 };
      return { hechos: 1, total: 1, res: e.interpretar(e.opciones[r].p) };
    }
    const n = e.items.length;
    const respondido = (it, i) => r && r[i] !== undefined && (!it.multi || r[i].size > 0);
    const hechos = e.items.filter(respondido).length;
    if (hechos < n) return { hechos, total: n };
    let s = 0, aplicables = 0; const puntos = [], sel = [];
    e.items.forEach((it, i) => {
      // Ítem de selección múltiple: suma los puntos de lo marcado.
      const elegidas = it.multi ? [...r[i]].sort((a, b) => a - b) : [r[i]];
      sel.push(elegidas);
      const vals = elegidas.map((j) => it.o[j].p);
      if (vals.every((v) => v === null)) { puntos.push(null); return; }
      const p = vals.reduce((a, b) => a + (b || 0), 0); puntos.push(p);
      if (!it.ajuste) aplicables++;
      s += p;
    });
    if (e.total) s = e.total(s);
    return { hechos, total: n, res: e.interpretar(s, { aplicables, puntos, sel }) };
  }

  // ───────── Construcción de la página ─────────
  function crearOpcion(nombre, valor, texto, ayuda, tipo, alCambiar) {
    const l = document.createElement('label'); l.className = 'choice' + (ayuda ? ' conAyuda' : '');
    const inp = document.createElement('input'); inp.type = tipo; inp.name = nombre; inp.value = String(valor); inp.autocomplete = 'off';
    inp.addEventListener('change', alCambiar);
    const sp = document.createElement('span'); sp.textContent = texto;
    l.append(inp, sp);
    if (ayuda) { const h = document.createElement('small'); h.textContent = ayuda; sp.append(h); }
    return l;
  }

  function grupo(nombreAria, vertical) {
    const g = document.createElement('div'); g.className = 'choices' + (vertical ? ' vertical' : '');
    g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', nombreAria); return g;
  }

  function panelEscala(e) {
    const p = document.createElement('div'); p.className = 'vgiPanel'; p.id = 'panel-' + e.id; p.hidden = true;
    if (e.ayuda) { const a = document.createElement('p'); a.className = 'vgiAyuda'; a.textContent = e.ayuda; p.append(a); }
    if (e.tipo === 'items') {
      e.items.forEach((it, i) => {
        const q = document.createElement('div'); q.className = 'question';
        const t = document.createElement('div'); t.className = 'question-title'; t.textContent = it.t; q.append(t);
        if (it.h) { const h = document.createElement('small'); h.className = 'help'; h.textContent = it.h; q.append(h); }
        const g = grupo(it.t, e.vertical || it.vertical);
        if (it.multi) {
          // Casillas: la opción marcada con `ninguno` excluye a las demás.
          g.setAttribute('role', 'group');
          const cambiar = (ev) => {
            const r = resp[e.id] = resp[e.id] || {};
            const set = r[i] = r[i] || new Set();
            const j = Number(ev.target.value), nin = it.o.findIndex((o) => o.ninguno);
            if (j === nin) {
              set.clear(); if (ev.target.checked) set.add(j);
              g.querySelectorAll('input').forEach((x) => { if (Number(x.value) !== nin) x.checked = false; });
            } else {
              if (nin >= 0) { set.delete(nin); g.querySelector('input[value="' + nin + '"]').checked = false; }
              if (ev.target.checked) set.add(j); else set.delete(j);
            }
            actualizar();
          };
          it.o.forEach((o, j) => {
            const l = crearOpcion(e.id + '_' + i, j, o.t, o.h, 'checkbox', cambiar);
            l.querySelector('input').id = e.id + '_' + i + '_' + j; g.append(l);
          });
        } else {
          it.o.forEach((o, j) => g.append(crearOpcion(e.id + '_' + i, j, o.t, o.h, 'radio', () => {
            (resp[e.id] = resp[e.id] || {})[i] = j; actualizar();
          })));
        }
        q.append(g); p.append(q);
      });
    } else if (e.tipo === 'unica') {
      const g = grupo(e.nombre, e.vertical);
      e.opciones.forEach((o, j) => g.append(crearOpcion(e.id, j, o.t, o.h, 'radio', () => { resp[e.id] = j; actualizar(); })));
      p.append(g);
    } else {
      const g = document.createElement('div'); g.className = 'choices'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', e.nombre);
      const cambiar = (ev) => {
        const set = resp[e.id] = resp[e.id] || new Set();
        const v = ev.target.value;
        if (v === 'Ninguno') {
          set.clear(); if (ev.target.checked) set.add('Ninguno');
          g.querySelectorAll('input').forEach((x) => { if (x.value !== 'Ninguno') x.checked = false; });
        } else {
          set.delete('Ninguno'); g.querySelector('input[value="Ninguno"]').checked = false;
          if (ev.target.checked) set.add(v); else set.delete(v);
        }
        actualizar();
      };
      [...e.opciones, 'Ninguno'].forEach((o, j) => {
        const l = crearOpcion(e.id, o, o, '', 'checkbox', cambiar); l.querySelector('input').id = e.id + '_' + j; g.append(l);
      });
      p.append(g);
    }
    if (e.enlace) { const a = document.createElement('a'); a.className = 'vgiEnlace'; a.href = e.enlace[0]; a.textContent = e.enlace[1] + ' →'; p.append(a); }
    return p;
  }

  function construir() {
    const cont = $('esferas');
    ESFERAS.forEach((esf, k) => {
      const sec = document.createElement('section'); sec.className = 'vgiEsfera'; sec.id = 'esfera-' + esf.id;
      const h = document.createElement('h2'); h.innerHTML = '<span></span><small class="vgiCuenta"></small>';
      h.firstChild.textContent = (k + 1) + ' · ' + esf.titulo; sec.append(h);
      ESCALAS.filter((e) => e.esfera === esf.id).forEach((e) => {
        const fila = document.createElement('div'); fila.className = 'vgiEscala'; fila.dataset.escala = e.id;
        if (e.completa) fila.dataset.completa = '1';
        const b = document.createElement('button'); b.type = 'button'; b.className = 'vgiFila'; b.id = 'fila-' + e.id;
        b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'panel-' + e.id);
        const nom = document.createElement('b'); nom.textContent = e.nombre;
        b.append(nom);
        if (e.completa || e.etiqueta) { const o = document.createElement('span'); o.className = 'vgiOpc'; o.textContent = e.etiqueta || 'opcional'; b.append(o); }
        const pill = document.createElement('span'); pill.className = 'vgiPill pend'; pill.id = 'pill-' + e.id; pill.textContent = 'Pendiente'; b.append(pill);
        const fl = document.createElement('span'); fl.className = 'vgiFlecha'; fl.setAttribute('aria-hidden', 'true'); fl.textContent = '▾'; b.append(fl);
        const panel = panelEscala(e);
        b.addEventListener('click', () => { const abrir = panel.hidden; panel.hidden = !abrir; b.setAttribute('aria-expanded', String(abrir)); });
        fila.append(b, panel); sec.append(fila);
      });
      cont.append(sec);
    });
    const ul = $('sourcesList');
    FUENTES.forEach(([t, u]) => { const li = document.createElement('li'); if (u) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = t; li.append(a); } else li.textContent = t; ul.append(li); });
    document.querySelectorAll('.vgiModo button').forEach((b) => b.addEventListener('click', () => { modo = b.dataset.modo; actualizar(); }));
  }

  // ───────── Resumen ─────────
  function actualizar() {
    document.querySelectorAll('.vgiModo button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
    const lineas = [], problemas = [];
    ESFERAS.forEach((esf) => {
      const escalas = ESCALAS.filter((e) => e.esfera === esf.id);
      let hechas = 0, cuenta = 0; const textos = [];
      escalas.forEach((e) => {
        const st = estado(e), fila = document.querySelector('[data-escala="' + e.id + '"]');
        const vis = visible(e) || !!st.res; // una escala opcional ya respondida sigue a la vista
        fila.hidden = !vis;
        if (vis) cuenta++;
        const pill = $('pill-' + e.id);
        if (st.res) {
          hechas++; textos.push(st.res.texto); if (st.res.problema) problemas.push(st.res.problema);
          pill.textContent = st.res.pill; pill.className = 'vgiPill ' + st.res.nivel;
        } else {
          pill.textContent = st.hechos ? st.hechos + ' de ' + st.total : 'Pendiente'; pill.className = 'vgiPill pend';
        }
      });
      document.querySelector('#esfera-' + esf.id + ' .vgiCuenta').textContent = hechas + ' de ' + cuenta;
      const v = $('res-' + esf.id);
      v.textContent = textos.length ? textos.join('; ') : 'Pendiente';
      v.className = textos.length ? '' : 'vgiPendiente';
      if (textos.length) lineas.push(esf.titulo + ': ' + textos.join('; ') + '.');
    });
    const ul = $('problemas'); ul.textContent = '';
    if (problemas.length) problemas.forEach((p) => { const li = document.createElement('li'); li.textContent = p; ul.append(li); });
    else { const li = document.createElement('li'); li.className = 'vgiPendiente'; li.textContent = lineas.length ? 'Ninguno detectado por ahora' : 'Pendiente'; ul.append(li); }
    let rep = '';
    if (lineas.length) {
      rep = 'Valoración geriátrica integral\n' + lineas.map((l) => '- ' + l).join('\n');
      if (problemas.length) rep += '\nProblemas detectados:\n' + problemas.map((p) => '- ' + p).join('\n');
    }
    $('report').value = rep; $('copy').disabled = !rep;
  }

  async function copiar() {
    const s = $('report').value; if (!s) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(s);
      else { $('report').select(); if (!document.execCommand('copy')) throw Error('copy'); }
      $('status').textContent = 'Copiado.';
    } catch (e) { $('report').focus(); $('report').select(); $('status').textContent = 'Seleccione y copie el texto manualmente.'; }
  }

  function reiniciar() {
    if (Object.keys(resp).length && !confirm('¿Borrar todas las respuestas de esta valoración?')) return;
    for (const k of Object.keys(resp)) delete resp[k];
    document.querySelectorAll('#esferas input').forEach((x) => { x.checked = false; });
    $('status').textContent = 'Nueva valoración iniciada.'; actualizar();
  }

  construir();
  $('copy').addEventListener('click', copiar);
  $('reset').addEventListener('click', reiniciar);
  actualizar();
}());
