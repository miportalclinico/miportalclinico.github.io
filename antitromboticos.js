/* MI Portal Clínico · Antitrombóticos periprocedimiento. Motor sin interfaz.
   Entrada: procedimiento, riesgo, fármacos y datos. Salida: una pauta por fármaco.
   «ultima» = día de la última dosis respecto al procedimiento (3 = tres días antes).
   Fuentes (detalle en la página): consenso español 2025, ESC 2022, ESGE/BSG 2021, CIRSE 2021,
   BTS 2023, ESAIC/ESRA 2022 y SEDAR 2024 (fractura de cadera). */
(function (root) {
  'use strict';
  const RIESGOS = { min: 'mínimo', bajo: 'bajo', mod: 'moderado', alto: 'alto', crit: 'crítico' };

  // tipo: 'endo' (endoscopia digestiva), 'ir' (punción o biopsia guiada), 'cont' (no suspender), 'cadera'
  const PROCS = [
    ['paracentesis', 'Paracentesis', 'bajo', 'Técnicas de planta', 'ir', 'ascitis evacuadora diagnostica'],
    ['toracocentesis', 'Toracocentesis', 'bajo', 'Técnicas de planta', 'ir', 'derrame pleural puncion'],
    ['drenaje', 'Tubo o drenaje pleural', 'bajo', 'Técnicas de planta', 'ir', 'torax pleurocath'],
    ['pl', 'Punción lumbar', 'alto', 'Técnicas de planta', 'ir', 'LCR liquido cefalorraquideo'],
    ['artrocentesis', 'Artrocentesis o infiltración articular', 'min', 'Técnicas de planta', '', 'rodilla puncion articular'],
    ['picc', 'PICC', 'min', 'Técnicas de planta', '', 'cateter central insercion periferica'],
    ['cvc', 'Vía venosa central', 'bajo', 'Técnicas de planta', 'ir', 'cateter yugular subclavia femoral'],
    ['dialisis', 'Catéter de diálisis o alto flujo', 'mod', 'Técnicas de planta', 'ir', 'hemodialisis shaldon venoso'],
    ['arteria', 'Catéter arterial', 'bajo', 'Técnicas de planta', 'ir', 'radial via'],
    ['pericardio', 'Pericardiocentesis', 'alto', 'Técnicas de planta', 'ir', 'derrame pericardico taponamiento'],
    ['traqueo', 'Traqueotomía', 'mod', 'Técnicas de planta', '', 'traqueostomia percutanea'],
    ['absceso', 'Drenaje de absceso superficial', 'bajo', 'Técnicas de planta', 'ir', 'subcutaneo'],
    ['aspirado', 'Aspirado de médula ósea', 'bajo', 'Técnicas de planta', '', 'AMO medular'],
    ['bmo', 'Biopsia de médula ósea', 'mod', 'Técnicas de planta', '', 'BMO medular'],
    ['endodx', 'Gastroscopia o colonoscopia diagnóstica (con o sin biopsia)', 'bajo', 'Endoscopia', 'endo', 'EDA EGD digestiva'],
    ['polipo', 'Polipectomía ≥1 cm o mucosectomía', 'alto', 'Endoscopia', 'endo', 'colonoscopia polipo reseccion'],
    ['polipo1', 'Polipectomía <1 cm', 'bajo', 'Endoscopia', '', 'colonoscopia polipo pequeño'],
    ['cpre', 'CPRE con esfinterotomía', 'alto', 'Endoscopia', 'endo', 'ERCP colangio'],
    ['cprest', 'CPRE con prótesis, sin esfinterotomía', 'bajo', 'Endoscopia', 'endo', 'ERCP stent'],
    ['usesin', 'Ecoendoscopia sin punción', 'bajo', 'Endoscopia', 'endo', 'USE EUS'],
    ['usecon', 'Ecoendoscopia con punción', 'alto', 'Endoscopia', 'endo', 'USE EUS PAAF'],
    ['varices', 'Tratamiento de varices esofágicas', 'alto', 'Endoscopia', 'endo', 'ligadura bandas'],
    ['dilat', 'Dilatación digestiva', 'alto', 'Endoscopia', 'endo', 'esofago estenosis balon bujias'],
    ['peg', 'Gastrostomía endoscópica (PEG)', 'alto', 'Endoscopia', 'endo', 'sonda'],
    ['bal', 'Broncoscopia con lavado broncoalveolar', 'bajo', 'Endoscopia', '', 'BAL fibrobroncoscopia'],
    ['tbb', 'Biopsia endobronquial o transbronquial', 'alto', 'Endoscopia', '', 'broncoscopia criobiopsia'],
    ['cisto', 'Cistoscopia', 'bajo', 'Endoscopia', '', 'urologia vejiga'],
    ['ebus', 'EBUS con punción', 'mod', 'Endoscopia', '', 'ecobroncoscopia transbronquial adenopatia'],
    ['bhep', 'Biopsia hepática percutánea', 'alto', 'Biopsias y drenajes guiados', 'ir', 'higado BAG'],
    ['bhepty', 'Biopsia hepática transyugular', 'mod', 'Biopsias y drenajes guiados', 'ir', 'higado'],
    ['brenal', 'Biopsia renal percutánea', 'alto', 'Biopsias y drenajes guiados', 'ir', 'rinon BAG'],
    ['paafsup', 'PAAF superficial (tiroides, mama, ganglio)', 'min', 'Biopsias y drenajes guiados', 'ir', 'aguja fina adenopatia parotida'],
    ['bagsup', 'Biopsia con aguja gruesa superficial', 'bajo', 'Biopsias y drenajes guiados', 'ir', 'BAG tiroides mama ganglio adenopatia'],
    ['bprof', 'Biopsia pulmonar, pleural o abdominal', 'alto', 'Biopsias y drenajes guiados', 'ir', 'BAG PAAF profunda transtoracica retroperitoneal pancreas'],
    ['bprost', 'Biopsia de próstata', 'mod', 'Biopsias y drenajes guiados', '', 'transrectal urologia'],
    ['drabd', 'Drenaje de absceso abdominal', 'alto', 'Biopsias y drenajes guiados', 'ir', 'percutaneo coleccion'],
    ['nefro', 'Nefrostomía, colecistostomía o drenaje biliar', 'alto', 'Biopsias y drenajes guiados', 'ir', 'percutanea CTPH vesicula'],
    ['recambio', 'Recambio de catéter de drenaje', 'min', 'Biopsias y drenajes guiados', 'ir', 'nefrostomia biliar'],
    ['mcp', 'Implante de marcapasos o DAI', 'min', 'Cardiología', '', 'desfibrilador recambio'],
    ['corona', 'Coronariografía o angioplastia radial', 'min', 'Cardiología', '', 'cateterismo ICP coronario'],
    ['cv', 'Cardioversión o ablación de FA', 'min', 'Cardiología', 'cont', 'electrica'],
    ['dental', 'Extracción dental', 'bajo', 'Odontología', '', 'muela diente exodoncia implante endodoncia'],
    ['dentalc', 'Extracción dental quirúrgica o compleja', 'mod', 'Odontología', '', 'muela diente exodoncia cordal'],
    ['catarata', 'Catarata con anestesia tópica', 'min', 'Cirugía', '', 'facoemulsificacion ojo'],
    ['piel', 'Biopsia escisional de piel', 'min', 'Cirugía', '', 'cutanea dermatologia'],
    ['hernia', 'Hernia de pared abdominal', 'mod', 'Cirugía', '', 'inguinal umbilical hernioplastia'],
    ['cole', 'Colecistectomía laparoscópica', 'mod', 'Cirugía', '', 'vesicula'],
    ['procto', 'Hemorroides, fístula o fisura anal', 'mod', 'Cirugía', '', 'proctologia'],
    ['tiroides', 'Tiroides o paratiroides', 'mod', 'Cirugía', '', 'tiroidectomia hemitiroidectomia'],
    ['rtu', 'RTU de vejiga o próstata', 'mod', 'Cirugía', '', 'urologia endoscopica reseccion transuretral'],
    ['abdomen', 'Cirugía mayor abdominal', 'alto', 'Cirugía', '', 'colon laparotomia'],
    ['uro', 'Cirugía mayor urológica', 'alto', 'Cirugía', '', 'nefrectomia prostatectomia cistectomia'],
    ['pulmon', 'Cirugía pulmonar o pleural', 'alto', 'Cirugía', '', 'lobectomia torax'],
    ['artrosc', 'Artroscopia de rodilla, cadera u hombro', 'bajo', 'Cirugía', '', 'menisco ligamento manguito'],
    ['fxmenor', 'Fractura de muñeca, codo o tobillo', 'bajo', 'Cirugía', '', 'radio osteosintesis mano pie'],
    ['fxmayor', 'Fractura de fémur (diáfisis), tibia o húmero', 'mod', 'Cirugía', '', 'osteosintesis'],
    ['protesis', 'Prótesis primaria de cadera o rodilla', 'mod', 'Cirugía', '', 'PTC PTR artroplastia'],
    ['revision', 'Prótesis bilateral o recambio de cadera o rodilla', 'alto', 'Cirugía', '', 'PTC PTR revision artroplastia'],
    ['cadera', 'Fractura de cadera', 'mod', 'Cirugía', 'cadera', 'femur FOC'],
    ['critica', 'Neurocirugía, cirugía del canal espinal o vitrectomía', 'crit', 'Cirugía', '', 'craneo columna laminectomia hernia discal retina vitreorretiniana'],
    ['otro', 'Otro (elegir el riesgo)', '', 'Otros', '', '']
  ].map(([id, nombre, riesgo, grupo, tipo, alias]) => ({ id, nombre, riesgo, grupo, tipo, alias }));
  const proc = (id) => PROCS.find((p) => p.id === id);

  const AC = { sin: 'Acenocumarol', war: 'Warfarina', api: 'Apixabán', riv: 'Rivaroxabán', edo: 'Edoxabán', dab: 'Dabigatrán', hbpm: 'HBPM' };
  const AP = { aas: 'AAS', clo: 'Clopidogrel', tic: 'Ticagrelor', pra: 'Prasugrel', tri: 'Triflusal', dip: 'Dipiridamol', cil: 'Cilostazol' };
  const esAVK = (a) => a === 'sin' || a === 'war';
  const esACOD = (a) => ['api', 'riv', 'edo', 'dab'].includes(a);
  const P2Y12 = ['clo', 'tic', 'pra'];
  // Antiagregantes combinables: uno solo, o AAS (o triflusal en su lugar) más otro
  const GRUPOS_AP = [['AAS o triflusal', ['aas', 'tri']], ['Inhibidor de P2Y12', P2Y12], ['Otros', ['cil', 'dip']]];
  const apCompatible = (lista) => lista.length <= 2 && (lista.length < 2 || lista.includes('aas') || lista.includes('tri')) && GRUPOS_AP.every(([, g]) => lista.filter((x) => g.includes(x)).length <= 1);
  // Al marcar uno se quita el de su mismo grupo; si aun así serían tres, no se puede marcar
  const apMarcar = (lista, x) => lista.filter((y) => !GRUPOS_AP.find(([, g]) => g.includes(x))[1].includes(y)).concat(x);
  // Riesgo trombótico del anticoagulado: motivo → dato → [texto, alto?]
  const IND_AC = {
    fa: ['Fibrilación auricular', { cha: ['CHA2DS2-VA de 0 a 6', false], cha7: ['CHA2DS2-VA ≥7', true], ictus: ['Ictus o AIT hace <3 meses', true], mitral: ['Valvulopatía mitral reumática', true] }],
    etv: ['TVP o TEP', { vieja: ['Hace ≥3 meses', false], nueva: ['Hace <3 meses', true], cancer: ['Previa, con cáncer activo', true] }],
    valv: ['Prótesis mecánica', { ao: ['Aórtica bidisco, sin ictus reciente', false], aoalto: ['Aórtica antigua, con trombosis previa o ictus <3 meses', true], mi: ['Mitral', true] }],
    otra: ['Otro motivo', { leve: ['Trombofilia no grave', false], saf: ['Síndrome antifosfolipídico', true], grave: ['Trombofilia grave', true], trombo: ['Trombo intracardiaco o aórtico', true] }]
  };
  // Con ACOD no se ofrece la prótesis mecánica: están contraindicados
  const motivosAC = (ac) => Object.keys(IND_AC).filter((k) => !(k === 'valv' && esACOD(ac)));
  const trombAC = (ind, det) => (IND_AC[ind] && IND_AC[ind][1][det] ? (IND_AC[ind][1][det][1] ? 'alto' : 'no') : '');
  // Riesgo trombótico del antiagregado: tiempo desde el evento o la revascularización [general, SCA con factores de alto riesgo]
  const TIEMPO_AP = { t1: ['alto', 'alto'], t3: ['moderado', 'alto'], t6: ['moderado', 'moderado'], t12: ['bajo', 'moderado'], t13: ['bajo', 'bajo'] };
  const pideFactores = (t) => !!TIEMPO_AP[t] && TIEMPO_AP[t][0] !== TIEMPO_AP[t][1];
  const trombAP = (motivo, t, fac) => (motivo === 'primaria' ? 'bajo' : !TIEMPO_AP[t] || (pideFactores(t) && !fac) ? '' : TIEMPO_AP[t][fac === 'si' ? 1 : 0]);
  const DIAS_AP = { aas: 3, clo: 5, tic: 5, pra: 7, tri: 5, dip: 2, cil: 2 };

  /* ACOD: días completos sin tomarlo antes del procedimiento [riesgo bajo, riesgo moderado o alto]. null = sin pauta */
  const DIAS_XABAN = { c80: [1, 2], c50: [1, 2], c30: [1, 2], c15: [2, 3], c0: null };
  const DIAS_DABI = { c80: [1, 2], c50: [2, 3], c30: [3, 4], c15: null, c0: null };
  const diasACOD = (a, clcr, riesgo) => { const t = (a === 'dab' ? DIAS_DABI : DIAS_XABAN)[clcr]; return t ? t[riesgo === 'bajo' ? 0 : 1] : null; };
  const DIAS_AVK = { sin: { bajo: 2, rango: 3, alto: 3 }, war: { bajo: 4, rango: 5, alto: 5 } };

  const pauta = (id, accion, titulo, x) => Object.assign({ id, accion, titulo, ultima: null, reinicio: '', puente: '', notas: [] }, x);
  const dd = (n) => n + (n === 1 ? ' día' : ' días');
  const reinicioGeneral = (r) => (r === 'alto' || r === 'crit' ? 'A las 48–72 h, si no sangra.' : r === 'min' ? 'A la mañana siguiente.' : 'A las 24 h, si no sangra.');

  function acodProgramado(d, p) {
    const a = d.ac, bid = a === 'api' || a === 'dab', dosVeces = bid ? 'mañana' : '';
    if (p.tipo === 'cont') return pauta(a, 'mantener', 'No suspender', { reinicio: 'Seguir igual.' });
    if (p.endoBajo) return pauta(a, 'ajustar', 'Omitir solo la toma de la mañana del procedimiento', { ultima: 1, reinicio: 'El mismo día o al siguiente, si no sangra.', notas: ['Si lo toma por la noche, la de la víspera se mantiene.'] });
    if (a === 'dab' && (d.clcr === 'c15' || d.clcr === 'c0')) return pauta(a, 'consultar', 'Sin pauta fija', { notas: ['Dabigatrán está contraindicado con ClCr <30. Medir el nivel (objetivo <30 ng/ml) y revisar el anticoagulante.'] });
    if (d.clcr === 'c0') return pauta(a, 'consultar', 'Sin pauta fija', { notas: ['ClCr <15 o diálisis: los ACOD no se recomiendan. Medir el nivel (objetivo <30 ng/ml) y consultar.'] });
    if (d.riesgo === 'min' && !d.neuro) {
      const lento = ['c30', 'c15'].includes(d.clcr);
      return pauta(a, 'ajustar', bid ? 'Omitir la toma de la noche anterior y la del día' : 'No tomarlo el día del procedimiento', { ultima: 1, ultimaTxt: dosVeces, reinicio: 'A la mañana siguiente.', notas: lento ? ['Con ClCr <50 puede ser preferible dejar 24–48 h sin fármaco.'] : [] });
    }
    let dias = diasACOD(a, d.clcr, d.riesgo);
    const notas = [];
    if (p.tipo === 'endo' && a === 'dab' && d.clcr === 'c50') dias = 2;
    if (d.neuro) {
      dias = Math.max(dias, 2);
      notas.push((a === 'dab' && d.clcr === 'c30') || d.clcr === 'c15' ? 'Punción neuroaxial: con esta función renal, comprobar antes que el nivel es <30 ng/ml.' : 'Punción neuroaxial: al menos 72 h desde la última dosis, o nivel <30 ng/ml. Con dosis profiláctica el intervalo es menor.');
    }
    return pauta(a, 'suspender', dd(dias) + ' sin tomarlo antes, ni el mismo día', { dias, ultima: dias + 1, puente: 'Sin heparina puente.', reinicio: reinicioGeneral(d.riesgo), notas });
  }

  function avkProgramado(d, p) {
    const a = d.ac;
    if (p.tipo === 'cont') return pauta(a, 'mantener', 'No suspender', { reinicio: 'Seguir igual.', notas: ['Comprobar que el INR no está por encima de rango.'] });
    if (p.endoBajo) return pauta(a, 'mantener', 'No suspender', { reinicio: 'Seguir igual.', notas: ['INR en la semana previa: que no supere el rango. Si es >5, aplazar.'] });
    if (d.riesgo === 'min' && !d.neuro) return pauta(a, 'ajustar', 'No tomarlo el día del procedimiento', { ultima: 1, reinicio: 'A la mañana siguiente.', notas: ['INR previo de 2–2,5.'] });
    const dias = DIAS_AVK[a][d.inr], notas = [];
    if (d.inr === 'alto') notas.push('INR por encima de rango: ' + dd(dias) + ' es el mínimo; repetir INR y alargar si hace falta.');
    const objetivo = d.neuro ? 'normal' : p.id === 'paracentesis' ? '≤2' : p.tipo === 'ir' || p.tipo === 'endo' ? '<1,5' : '<1,2 (en algunos procedimientos basta <1,5)';
    notas.push('INR justo antes: ' + objetivo + '.');
    const tarde = d.riesgo === 'alto' || d.riesgo === 'crit';
    const alto = d.tromb === 'alto';
    return pauta(a, 'suspender', dd(dias) + ' sin tomarlo antes, ni el mismo día', {
      dias, ultima: dias + 1, puenteDias: alto ? [dias, 1] : null,
      puente: alto ? 'HBPM a dosis de tratamiento desde 24 h después de la última toma. Última dosis 24 h antes, con la mitad de la dosis diaria. Reiniciarla a las ' + (tarde ? '48–72 h' : '24 h') + ' y mantenerla hasta INR en rango.' : 'Sin heparina puente.',
      reinicio: tarde ? 'A las 48–72 h, si no sangra.' : 'En las primeras 24 h, si no sangra.', notas
    });
  }

  function hbpmProgramada(d, p) {
    const ter = d.hbpm === 'ter', renal = d.clcr === 'c15' || d.clcr === 'c0';
    if (p.tipo === 'cont') return pauta('hbpm', 'mantener', 'No suspender', { reinicio: 'Seguir igual.' });
    const h = d.riesgo === 'min' && !d.neuro ? 12 : ter ? (renal && d.neuro ? 48 : 24) : renal ? 24 : 12;
    const tarde = d.riesgo === 'alto' || d.riesgo === 'crit';
    return pauta('hbpm', 'suspender', 'Última dosis al menos ' + h + ' h antes', {
      ultima: h / 24 > 1 ? 2 : 1, horas: h,
      reinicio: ter ? (tarde ? 'Dosis de tratamiento a las 48–72 h; mientras, valorar dosis profiláctica.' : 'Dosis de tratamiento a las 24 h, si no sangra.') : 'A las 8–12 h, si no sangra.',
      notas: [ter && h >= 24 ? 'Si es una dosis diaria única, la última debe ser la mitad.' : '', h >= 24 && ter && renal && !d.neuro ? 'Con ClCr <30 se acumula: valorar anti-Xa o más margen.' : ''].filter(Boolean)
    });
  }

  function antiagregante(a, d, p) {
    const doble = d.ap.includes('aas') && d.ap.some((x) => P2Y12.includes(x));
    const reciente = d.trombAP !== 'bajo', crit = d.riesgo === 'crit';
    const mant = (notas) => pauta(a, 'mantener', 'No suspender', { reinicio: 'Seguir igual.', notas: notas || [] });
    if (p.tipo === 'cont' || p.endoBajo) return mant();
    if (d.riesgo === 'min' && !d.neuro) return mant();
    if (reciente) {
      if (a === 'aas' && !crit) return mant(['Aplazar el procedimiento si se puede.']);
      if (P2Y12.includes(a) && d.trombAP === 'alto') return pauta(a, 'consultar', 'Aplazar si se puede; si no, no suspender sin Cardiología', { notas: d.riesgo === 'bajo' && d.tap === 't1' ? ['Primer mes y riesgo de sangrado bajo: en general se mantiene.'] : ['Si es imprescindible suspenderlo: valorar puente IV con cangrelor o tirofibán (ver Tablas).'] });
      return pauta(a, 'consultar', 'Aplazar si se puede; si no, valorar suspenderlo con Cardiología', { notas: ['Si se suspende: ' + (a === 'tri' ? '3–5 días' : dd(a === 'aas' ? 7 : p.tipo === 'endo' && P2Y12.includes(a) ? 7 : DIAS_AP[a])) + ' antes' + (!P2Y12.includes(a) ? '' : doble ? ', manteniendo AAS' : '; valorar AAS mientras tanto') + '.'] });
    }
    if (a === 'aas') {
      if (crit) return pauta(a, d.motivo === 'icp' ? 'consultar' : 'suspender', dd(7) + ' sin tomarlo antes', { dias: 7, ultima: 8, reinicio: reinicioGeneral('crit'), notas: d.motivo === 'icp' ? ['Lleva stent: decidirlo con Cardiología.'] : [] });
      if (p.tipo === 'endo' || p.tipo === 'ir' || d.riesgo === 'bajo' || d.riesgo === 'min') return mant(d.motivo === 'primaria' ? ['En prevención primaria, revisar si sigue indicada.'] : []);
      if (d.motivo === 'icp' || doble) return mant(['Solo se retira si el sangrado previsto pesa más que el riesgo isquémico.']);
      return pauta(a, 'suspender', dd(3) + ' sin tomarlo antes', { dias: 3, ultima: 4, reinicio: reinicioGeneral(d.riesgo), notas: [d.motivo === 'primaria' ? 'En prevención primaria, revisar si merece la pena reiniciarlo.' : 'Sin stent previo. Mantenerlo si el riesgo isquémico pesa más que el de sangrado.'] });
    }
    if (a === 'tri' && d.motivo === 'icp') return pauta(a, 'consultar', 'Lleva stent: decidirlo con Cardiología', { notas: ['Si sustituye al AAS, no dejarlo sin ningún antiagregante. Si se suspende, 3–5 días antes.'] });
    let dias = DIAS_AP[a];
    const notas = [];
    if (p.tipo === 'endo' && P2Y12.includes(a)) dias = 7;
    if (p.tipo === 'ir' && d.riesgo === 'bajo' && P2Y12.includes(a)) notas.push('Riesgo bajo: si no puede esperar, se acepta hacerlo sin completar los ' + dias + ' días.');
    if (d.neuro && a === 'clo') notas.push('Punción neuroaxial: 5–7 días.');
    if (a === 'tri') notas.push('Se aceptan 3–5 días.');
    if (P2Y12.includes(a) && doble) notas.push('Seguir con AAS.');
    if (P2Y12.includes(a) && !doble && d.motivo === 'icp') notas.push('Lleva stent: valorar cambiarlo por AAS mientras tanto.');
    return pauta(a, 'suspender', dd(dias) + ' sin tomarlo antes', { dias, ultima: dias + 1, reinicio: reinicioGeneral(d.riesgo), notas });
  }

  function urgente(d, p) {
    const out = [], a = d.ac, ya = d.espera === 'no';
    const facil = p.tipo === 'cont' || p.endoBajo || d.riesgo === 'min';
    const bajo = d.riesgo === 'bajo';
    const notaBajo = bajo ? ['Riesgo de sangrado bajo: no revertir de rutina; valorar hacerlo con ecografía si el beneficio lo justifica.'] : [];
    const tarde = reinicioGeneral(d.riesgo);
    if (a && facil) out.push(pauta(a, 'mantener', 'No esperar ni revertir', { reinicio: 'Siguiente dosis cuando no sangre.', notas: esAVK(a) ? ['Comprobar que el INR no está por encima de rango.'] : [] }));
    else if (esAVK(a)) {
      const D = { u2: 25, u4: 35, u6: 50 };
      if (d.inru === 'u0') out.push(pauta(a, 'listo', 'INR <1,5: se puede hacer sin revertir', { reinicio: tarde }));
      else if (!ya) out.push(pauta(a, 'revertir', 'Vitamina K 10 mg IV y repetir INR a las 6–8 h', { reinicio: tarde, notas: notaBajo.concat('Hacerlo cuando el INR sea <1,5.'), enlaces: ['fitomenadiona'] }));
      else if (d.inru === 'u1') out.push(pauta(a, 'revertir', 'Vitamina K 10 mg IV y valorar complejo protrombínico', { reinicio: tarde, notas: notaBajo.concat('Con INR 1,5–1,9 no hay dosis de complejo establecida: decidir según el sangrado previsto.'), enlaces: ['fitomenadiona', 'prothromplex'] }));
      else out.push(pauta(a, 'revertir', 'Vitamina K 10 mg IV + complejo protrombínico ' + D[d.inru] + ' UI/kg', { reinicio: tarde, notas: notaBajo.concat('Repetir INR al terminar.'), enlaces: ['fitomenadiona', 'prothromplex'] }));
    } else if (esACOD(a)) {
      const dabi = a === 'dab';
      const renalOk = dabi ? ['c80', 'c50'].includes(d.clcr) : ['c80', 'c50', 'c30'].includes(d.clcr);
      const horasOk = dabi ? d.ult === 'h24' : d.ult === 'h16' || d.ult === 'h24';
      const pruebaOk = d.coag === 'ok' || (a === 'api' || a === 'edo');
      const listo = d.coag === 'nivel' || (renalOk && horasOk && pruebaOk && d.coag !== 'mal');
      const crit = dabi ? 'más de 24 h desde la última dosis, ClCr >50 y ratio de TTPa ≤1,2' : 'más de 16 h desde la última dosis' + (a === 'riv' ? ', ClCr >30 y ratio de TP ≤1,2' : ' y ClCr >30');
      const comunes = ['Un INR o un TP normales no descartan efecto de los ACOD.', 'Sin heparina puente. Evitar punción neuroaxial.'];
      if (listo) out.push(pauta(a, 'listo', 'Se puede hacer sin revertir', { reinicio: tarde, notas: [d.coag === 'nivel' ? 'Nivel <30 ng/ml: sin efecto relevante.' : 'Cumple: ' + crit + '.', 'Sin heparina puente. Evitar punción neuroaxial.'] }));
      else if (!ya) out.push(pauta(a, 'esperar', 'Esperar si la situación lo permite', { reinicio: tarde, notas: notaBajo.concat('Hacerlo con nivel <30 ng/ml o, si no se dispone de él, con ' + crit + '.', comunes) }));
      else out.push(pauta(a, 'revertir', dabi ? 'Idarucizumab 5 g IV' : 'Valorar complejo protrombínico 25–50 UI/kg', { reinicio: tarde, notas: notaBajo.concat(dabi ? ['El antídoto permite reiniciar dabigatrán desde las 24 h.'] : ['Uso fuera de ficha técnica. Riesgo de trombosis.'], comunes), enlaces: [dabi ? 'idarucizumab' : 'prothromplex'] }));
    } else if (a === 'hbpm') {
      const h = d.hbpm === 'ter' ? 24 : 12;
      out.push(ya ? pauta(a, 'revertir', 'Valorar protamina', { reinicio: tarde, notas: notaBajo.concat('Solo neutraliza una parte del efecto. Útil si la última dosis fue hace menos de ' + h + ' h.'), enlaces: ['protamina'] }) : pauta(a, 'esperar', 'Esperar ' + h + ' h desde la última dosis', { reinicio: tarde, notas: notaBajo }));
    }
    d.ap.forEach((x) => out.push(x === 'aas' || facil ? pauta(x, 'mantener', 'No retrasar. Seguir con ' + AP[x], { reinicio: 'Seguir igual.' })
      : pauta(x, 'listo', 'No retrasar por el antiagregante', { reinicio: d.trombAP !== 'bajo' ? 'Decidir con Cardiología si se suspende.' : 'Primeras 24–48 h, si no sangra.', notas: ['Plaquetas solo si sangra, no de forma preventiva.' + (x === 'tic' ? ' Son poco eficaces con ticagrelor.' : ''), P2Y12.includes(x) ? 'Evitar punción neuroaxial.' : ''].filter(Boolean) })));
    return out;
  }

  function cadera(d) {
    const out = [], a = d.ac;
    if (esAVK(a)) out.push(pauta(a, 'revertir', 'Suspender, vitamina K IV al ingreso e INR a las 8–12 h', { reinicio: 'HBPM profiláctica a las 8–12 h; ' + AC[a].toLowerCase() + ' a las 24–72 h, solapando hasta INR ≥2.', notas: ['Operar con INR ≤1,7, sin esperar a normalizarlo.', 'INR ≤1,5 permite punción neuroaxial; entre 1,5 y 1,7, mejor anestesia general.', 'HBPM antes de operar solo si se retrasa más de 48 h.'], enlaces: ['fitomenadiona'] }));
    else if (esACOD(a)) out.push(pauta(a, 'esperar', 'Suspender y operar 24–48 h después de la última dosis', { reinicio: 'Profilaxis cuando no sangre; ' + AC[a].toLowerCase() + ' a dosis habitual a las 48 h, sin solapar con HBPM.', notas: ['No revertir de rutina para adelantar la cirugía.', 'Con insuficiencia renal, medir el nivel si se puede.', 'HBPM antes de operar solo si se retrasa más de 48 h.'] }));
    else if (a === 'hbpm') out.push(pauta(a, 'esperar', 'Última dosis ' + (d.hbpm === 'ter' || ['c15', 'c0'].includes(d.clcr) ? 24 : 12) + ' h antes', { reinicio: 'Profiláctica a las 8–12 h, si no sangra.' }));
    d.ap.forEach((x) => out.push(x === 'aas' ? pauta(x, 'mantener', 'Mantener (100 mg) y no retrasar', { reinicio: 'A las 6–12 h.' })
      : pauta(x, d.trombAP !== 'bajo' ? 'consultar' : 'suspender', x === 'tri' ? 'Mantener 300 mg y no retrasar' : 'Suspender al ingreso y cambiar por AAS 100 mg', { reinicio: x === 'tri' ? 'A las 6–12 h.' : x === 'pra' || x === 'tic' ? 'A las 24–72 h.' : 'A las 24–48 h.', notas: [x === 'tri' ? '' : 'Operar en 24–48 h, sin esperar los días habituales.', d.trombAP !== 'bajo' ? 'Evento o stent reciente: decidirlo con Cardiología.' : ''].filter(Boolean) })));
    out.forEach((x) => { if (x.id === 'tri' && x.accion === 'suspender') x.accion = 'mantener'; });
    return out;
  }

  // Qué datos hacen falta con lo ya elegido (la interfaz solo enseña estos)
  function necesita(e) {
    const p0 = proc(e.proc), n = [];
    if (!p0) return n;
    const riesgo = e.riesgo || p0.riesgo, urg = e.modo === 'urg', cad = p0.tipo === 'cadera';
    const endoBajo = p0.tipo === 'endo' && riesgo === 'bajo';
    const facil = p0.tipo === 'cont' || endoBajo || (riesgo === 'min' && !e.neuro);
    if (!riesgo) n.push('riesgo');
    if (urg && !cad && e.ac && !facil) n.push('espera');
    if (esAVK(e.ac) && !cad && !facil) { n.push(urg ? 'inru' : 'inr'); }
    if (esACOD(e.ac) && !cad && p0.tipo !== 'cont' && !endoBajo && !(urg && facil)) n.push('clcr');
    if (esACOD(e.ac) && urg && !cad && !facil) n.push('ult', 'coag');
    if (e.ac === 'hbpm' && p0.tipo !== 'cont' && !(urg && facil)) { n.push('hbpm'); if (!urg || cad) n.push('clcr'); }
    if (e.ac && !facil && !cad && !(e.ac === 'hbpm' && e.hbpm !== 'ter')) { n.push('indac'); if (motivosAC(e.ac).includes(e.indac)) n.push('detac'); }
    if ((e.ap || []).length && !facil) { n.push('motivo'); if (e.motivo && e.motivo !== 'primaria') { n.push('tap'); if (pideFactores(e.tap)) n.push('fac'); } }
    return n;
  }

  function calcular(e) {
    const p0 = proc(e.proc), d = Object.assign({ ap: [], modo: 'prog' }, e);
    const falta = [];
    if (!p0) falta.push('proc');
    if (!d.ac && !d.ap.length) falta.push('farmaco');
    if (!apCompatible(d.ap)) falta.push('combinacion');
    necesita(d).forEach((k) => { const v = k === 'riesgo' ? d.riesgo || (p0 && p0.riesgo) : d[k]; if (!v || (k === 'indac' && !motivosAC(d.ac).includes(v)) || (k === 'detac' && !trombAC(d.indac, v))) falta.push(k); });
    if (falta.length) return { falta, pautas: [], avisos: [] };
    d.riesgo = d.riesgo || p0.riesgo;
    const p = Object.assign({}, p0, { endoBajo: p0.tipo === 'endo' && d.riesgo === 'bajo' });
    const pide = necesita(d), avisos = [];
    d.tromb = pide.includes('indac') ? trombAC(d.indac, d.detac) : '';
    d.trombAP = pide.includes('motivo') ? trombAP(d.motivo, d.tap, d.fac) : 'bajo';
    if (d.tromb === 'alto' && d.modo !== 'urg') avisos.push('Riesgo trombótico alto: valorar aplazar el procedimiento si no corre prisa.');
    if (esACOD(d.ac) && d.tromb) {
      if (d.detac === 'mitral') avisos.push('Los ACOD no están indicados en estenosis mitral reumática moderada o grave: revisar el tratamiento.');
      if (d.detac === 'saf') avisos.push('Los ACOD no se recomiendan en síndrome antifosfolipídico: revisar el tratamiento.');
    }
    if (d.ac && d.ap.length && !(p.tipo === 'cont')) avisos.push('Anticoagulante y antiagregante juntos: revisar si siguen haciendo falta los dos.');
    if (d.trombAP !== 'bajo' && d.modo !== 'urg' && p.tipo !== 'cadera') avisos.push('Evento vascular o stent reciente (riesgo trombótico ' + d.trombAP + '): aplazar lo que no corra prisa.');
    let pautas;
    if (p.tipo === 'cadera') pautas = cadera(d);
    else if (d.modo === 'urg') pautas = urgente(d, p);
    else {
      pautas = [];
      if (esACOD(d.ac)) pautas.push(acodProgramado(d, p));
      if (esAVK(d.ac)) pautas.push(avkProgramado(d, p));
      if (d.ac === 'hbpm') pautas.push(hbpmProgramada(d, p));
      d.ap.forEach((a) => pautas.push(antiagregante(a, d, p)));
    }
    return { falta, pautas, avisos, tromb: d.tromb, trombAP: pide.includes('motivo') ? d.trombAP : '', riesgo: d.riesgo, proc: p, neuro: !!d.neuro };
  }

  function cockcroftGault(edad, sexo, peso, creat) {
    if (!(edad >= 18 && edad <= 120 && peso >= 30 && peso <= 250 && creat >= 0.1 && creat <= 20) || !sexo) return NaN;
    return ((140 - edad) * peso) / (72 * creat) * (sexo === 'f' ? 0.85 : 1);
  }
  const tramoClcr = (v) => (v > 80 ? 'c80' : v >= 50 ? 'c50' : v >= 30 ? 'c30' : v >= 15 ? 'c15' : 'c0');

  const api = { PROCS, RIESGOS, AC, AP, DIAS_XABAN, DIAS_DABI, DIAS_AVK, DIAS_AP, GRUPOS_AP, IND_AC, motivosAC, TIEMPO_AP, trombAC, trombAP, apCompatible, apMarcar, proc, esAVK, esACOD, necesita, calcular, cockcroftGault, tramoClcr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ANTITROMB = api;
})(typeof window !== 'undefined' ? window : globalThis);
