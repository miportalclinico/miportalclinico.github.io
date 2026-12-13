// Formación · Hemograma: valores de referencia, lectura automática de un hemograma y banco de casos.
// Sin DOM: lo usan la página (formacion_hemograma.js) y las pruebas. Las respuestas de los pasos 1 a 5
// de cada caso se calculan con leer(); las pruebas comprueban que la alteración principal de la serie
// blanca que marca cada caso está de verdad en su hemograma.
'use strict';
(function () {
  /** Valores de referencia del adulto (orientativos: cada laboratorio da los suyos). */
  const REF = {
    hb: { nombre: 'Hemoglobina', u: 'g/dl', H: [13, 17], M: [12, 15.5] },
    hties: { nombre: 'Hematíes', u: '×10⁶/µl', H: [4.5, 5.9], M: [4, 5.2] },
    hto: { nombre: 'Hematocrito', u: '%', H: [40, 52], M: [36, 46] },
    vcm: { nombre: 'VCM', u: 'fl', r: [80, 100] },
    hcm: { nombre: 'HCM', u: 'pg', r: [27, 33] },
    chcm: { nombre: 'CHCM', u: 'g/dl', r: [32, 36] },
    ade: { nombre: 'ADE', u: '%', r: [11.5, 14.5] },
    ret: { nombre: 'Reticulocitos', u: '×10³/µl', r: [25, 100] },
    leu: { nombre: 'Leucocitos', u: '×10³/µl', r: [4, 11] },
    neu: { nombre: 'Neutrófilos', u: '×10³/µl', r: [1.8, 7.5] },
    lin: { nombre: 'Linfocitos', u: '×10³/µl', r: [1, 4] },
    mon: { nombre: 'Monocitos', u: '×10³/µl', r: [0.2, 1] },
    eos: { nombre: 'Eosinófilos', u: '×10³/µl', r: [0, 0.5] },
    bas: { nombre: 'Basófilos', u: '×10³/µl', r: [0, 0.1] },
    plq: { nombre: 'Plaquetas', u: '×10³/µl', r: [150, 450] },
  };
  const rango = (k, sexo) => REF[k].r || REF[k][sexo];

  /** Completa hematocrito, HCM y CHCM a partir de Hb, hematíes y VCM, para que siempre cuadren. */
  function completar(h) {
    const o = Object.assign({}, h);
    o.hto = Math.round(h.vcm * h.hties) / 10;
    o.hcm = Math.round(h.hb * 100 / h.hties) / 10;
    o.chcm = Math.round(h.hb * 1000 / o.hto) / 10;
    if (h.ret != null) o.retPct = Math.round(h.ret / h.hties) / 10;
    return o;
  }

  /** Lectura sistemática: lo que un residente debería concluir en cada paso. */
  function leer(caso) {
    const h = completar(caso.h), s = caso.sexo;
    const anemia = h.hb < rango('hb', s)[0];
    const tamano = h.vcm < 80 ? 'micro' : (h.vcm > 100 ? 'macro' : 'normo');
    const regeneracion = !anemia || h.ret == null ? null : (h.ret > 100 ? 'alta' : 'baja');
    const blancos = [];
    if (h.neu > 7.5) blancos.push('neutrofilia');
    if (h.neu < 1.5) blancos.push('neutropenia');
    if (h.lin > 4) blancos.push('linfocitosis');
    if (h.lin < 1) blancos.push('linfopenia');
    if (h.mon > 1) blancos.push('monocitosis');
    if (h.eos > 0.5) blancos.push('eosinofilia');
    const plaquetas = h.plq < 150 ? 'trombopenia' : (h.plq > 450 ? 'trombocitosis' : 'normal');
    const series = (anemia ? 1 : 0) + (blancos.length ? 1 : 0) + (plaquetas !== 'normal' ? 1 : 0);
    return {
      h, anemia: anemia ? 'si' : 'no', tamano, regeneracion, blancos,
      blanca: caso.blanca || (blancos[0] || 'normal'), plaquetas, series: String(series),
      mentzer: Math.round(h.vcm / h.hties * 10) / 10,
      cnl: Math.round(h.neu / h.lin * 10) / 10,
    };
  }

  const CASOS = [
    {
      id: 'ferropenia', sexo: 'M', edad: 42,
      h: { hb: 9.1, hties: 4.1, vcm: 71, ade: 18.6, ret: 34, leu: 6.9, neu: 4.1, lin: 2.1, mon: 0.5, eos: 0.2, bas: 0, plq: 520 },
      clinica: 'Mujer de 42 años con reglas abundantes desde hace un año. Cansancio y caída de pelo.',
      otros: 'Ferritina 6 ng/ml, índice de saturación de transferrina 5 %, PCR normal.',
      notaRoja: 'El ADE alto (hematíes de tamaños muy distintos) es típico de la ferropenia y suele ser lo primero que se altera.',
      notaPlq: 'La ferropenia es una causa frecuente de trombocitosis reactiva: se corrige al reponer el hierro.',
      dx: ['Anemia ferropénica por pérdidas ginecológicas', 'Rasgo talasémico', 'Anemia de procesos crónicos', 'Trombocitemia esencial'],
      notaDx: 'Ferritina por debajo de 30 confirma ferropenia. Índice de Mentzer (VCM ÷ hematíes) por encima de 13, a favor de ferropenia. Hay que tratar con hierro y estudiar la causa de las pérdidas.',
    },
    {
      id: 'talasemia', sexo: 'H', edad: 29,
      h: { hb: 11.6, hties: 6.1, vcm: 64, ade: 13.6, ret: 62, leu: 7.4, neu: 4.3, lin: 2.4, mon: 0.5, eos: 0.2, bas: 0, plq: 255 },
      clinica: 'Varón de 29 años, analítica de empresa. Asintomático. Su madre «siempre ha tenido anemia y nunca le ha mejorado con hierro».',
      otros: 'Ferritina 92 ng/ml, PCR normal. Hemoglobina A2 5,1 % (alta).',
      notaRoja: 'Microcitosis muy marcada con poca anemia y muchos hematíes: índice de Mentzer 64 ÷ 6,1 ≈ 10,5 (menos de 13 apunta a talasemia). El ADE es normal porque todos los hematíes son pequeños por igual.',
      dx: ['Rasgo beta-talasémico', 'Anemia ferropénica', 'Anemia sideroblástica', 'Anemia de procesos crónicos'],
      notaDx: 'Hierro normal y HbA2 alta: beta-talasemia menor. No necesita hierro (darlo es un error frecuente). Conviene explicarlo al paciente y ofrecer consejo genético.',
    },
    {
      id: 'b12', sexo: 'H', edad: 76,
      h: { hb: 8.9, hties: 2.3, vcm: 118, ade: 17.9, ret: 26, leu: 4.2, neu: 2.0, lin: 1.6, mon: 0.4, eos: 0.2, bas: 0, plq: 124 },
      clinica: 'Varón de 76 años, diabético en tratamiento con metformina desde hace 12 años y omeprazol. Inestabilidad y hormigueo en los pies.',
      otros: 'Vitamina B12 95 pg/ml (baja), fólico normal, LDH elevada, TSH normal. Frotis: macroovalocitos y neutrófilos hipersegmentados.',
      notaRoja: 'VCM por encima de 115 es muy típico del déficit de B12 o de fólico; el alcohol, el hígado o el hipotiroidismo rara vez lo suben tanto.',
      notaPlq: 'El déficit de B12 afecta a todas las series: es frecuente que bajen también plaquetas y leucocitos.',
      dx: ['Anemia megaloblástica por déficit de B12', 'Síndrome mielodisplásico', 'Macrocitosis por alcohol', 'Hipotiroidismo'],
      notaDx: 'Metformina y omeprazol durante años bajan la B12. La clínica neurológica obliga a reponerla por vía intramuscular. Siempre pedir B12 y fólico juntos y no dar solo fólico si falta B12.',
    },
    {
      id: 'hemolisis', sexo: 'M', edad: 35,
      h: { hb: 7.6, hties: 2.3, vcm: 104, ade: 19.2, ret: 285, leu: 9.8, neu: 7.0, lin: 2.1, mon: 0.5, eos: 0.2, bas: 0, plq: 262 },
      clinica: 'Mujer de 35 años con lupus. Cansancio de una semana, orina oscura y piel amarillenta.',
      otros: 'LDH 890 U/l, bilirrubina 3,4 mg/dl (indirecta), haptoglobina indetectable, Coombs directo positivo (IgG). Frotis: esferocitos, sin esquistocitos.',
      notaRoja: 'Macrocitosis con reticulocitos muy altos: los reticulocitos son más grandes que los hematíes maduros y suben el VCM. No es un déficit de B12.',
      dx: ['Anemia hemolítica autoinmune por anticuerpos calientes', 'Microangiopatía trombótica (PTT)', 'Déficit de B12', 'Hemorragia digestiva'],
      notaDx: 'Reticulocitos altos + LDH y bilirrubina indirecta altas + haptoglobina baja = hemólisis. Coombs positivo = autoinmune. Sin esquistocitos ni trombopenia, no parece una microangiopatía. Hablar con hematología.',
    },
    {
      id: 'neumonia', sexo: 'H', edad: 68,
      h: { hb: 13.8, hties: 4.6, vcm: 90, ade: 13.1, leu: 18.0, neu: 16.4, lin: 0.6, mon: 0.8, eos: 0.1, bas: 0.1, plq: 310 },
      clinica: 'Varón de 68 años con fiebre, tos con expectoración y dolor pleurítico de dos días.',
      otros: 'Granulocitos inmaduros 4 %. PCR 210 mg/l. Frotis: granulación tóxica.',
      blanca: 'neutrofilia',
      notaBlanca: 'Neutrofilia con linfopenia: el cociente neutrófilos/linfocitos es 16,4 ÷ 0,6 ≈ 27 (normal 1–3). Cocientes muy altos acompañan a las infecciones bacterianas graves.',
      dx: ['Neutrofilia reactiva a infección bacteriana', 'Leucemia mieloide crónica', 'Neutrofilia por corticoides', 'Reacción leucemoide por tumor'],
      notaDx: 'Fiebre, foco respiratorio, granulación tóxica y granulocitos inmaduros: respuesta a una infección bacteriana. Si la neutrofilia persistiera sin causa al curar la neumonía, entonces sí habría que estudiarla.',
    },
    {
      id: 'neutropenia', sexo: 'M', edad: 54,
      h: { hb: 12.8, hties: 4.3, vcm: 89, ade: 13.0, leu: 1.6, neu: 0.2, lin: 1.2, mon: 0.15, eos: 0.05, bas: 0, plq: 238 },
      clinica: 'Mujer de 54 años que toma metamizol cada 8 horas desde hace tres semanas por una lumbalgia. Fiebre de 38,6 °C y dolor de garganta.',
      otros: 'PCR 95 mg/l. Frotis: no hay blastos.',
      blanca: 'neutropenia',
      notaBlanca: 'Los leucocitos totales (1,6) no dicen la gravedad: lo que importa son los neutrófilos absolutos, 0,2 ×10³/µl. Menos de 0,5 es neutropenia grave.',
      dx: ['Neutropenia febril por agranulocitosis por metamizol', 'Infección vírica leve', 'Leucemia aguda', 'Neutropenia étnica benigna'],
      notaDx: 'Fiebre con menos de 500 neutrófilos es una urgencia: hemocultivos y antibiótico de amplio espectro en la primera hora. Retirar el metamizol y no volver a darlo (anotarlo como alergia).',
    },
    {
      id: 'llc', sexo: 'H', edad: 72,
      h: { hb: 13.9, hties: 4.6, vcm: 92, ade: 13.4, leu: 24.5, neu: 4.6, lin: 19.1, mon: 0.7, eos: 0.1, bas: 0, plq: 198 },
      clinica: 'Varón de 72 años, analítica de control. Asintomático. Hace un año ya tenía 14.000 leucocitos y nadie lo comentó.',
      otros: 'Frotis: linfocitos pequeños de aspecto maduro y sombras de Gumprecht (linfocitos rotos al hacer la extensión).',
      blanca: 'linfocitosis',
      notaBlanca: 'Los leucocitos están altos por los linfocitos (19,1), no por los neutrófilos. Una linfocitosis por encima de 5 que se mantiene en el tiempo hay que estudiarla.',
      dx: ['Leucemia linfática crónica probable', 'Linfocitosis reactiva a virus', 'Mononucleosis infecciosa', 'Neutrofilia reactiva'],
      notaDx: 'Linfocitosis mantenida en una persona mayor con linfocitos maduros y sombras de Gumprecht: probable leucemia linfática crónica. Se confirma con citometría de flujo en sangre periférica. Sin anemia ni trombopenia suele bastar con vigilar.',
    },
    {
      id: 'pseudotrombopenia', sexo: 'M', edad: 61,
      h: { hb: 13.6, hties: 4.5, vcm: 91, ade: 12.9, leu: 6.8, neu: 4.1, lin: 2.0, mon: 0.5, eos: 0.2, bas: 0, plq: 38 },
      clinica: 'Mujer de 61 años en el preoperatorio de una prótesis de rodilla. No tiene hematomas ni sangrados. Hace dos años tenía 230.000 plaquetas.',
      otros: 'Frotis: agregados de plaquetas. Repetido en tubo de citrato: 214 ×10³/µl.',
      notaPlq: 'Plaquetas muy bajas sin ningún sangrado ni petequias, con el resto normal: antes de alarmarse, mirar el frotis.',
      dx: ['Pseudotrombopenia por EDTA', 'Púrpura trombocitopénica inmune', 'Trombopenia inducida por heparina', 'Microangiopatía trombótica'],
      notaDx: 'El EDTA del tubo morado hace que en algunas personas las plaquetas se agrupen y el contador no las cuente. Se confirma con agregados en el frotis y un recuento normal en tubo de citrato. No es una enfermedad: anotarlo en la historia para no repetir el susto.',
    },
    {
      id: 'tih', sexo: 'H', edad: 70,
      h: { hb: 10.9, hties: 3.6, vcm: 91, ade: 14.0, ret: 44, leu: 9.2, neu: 7.0, lin: 1.4, mon: 0.6, eos: 0.2, bas: 0, plq: 96 },
      clinica: 'Varón de 70 años operado de fractura de cadera hace 8 días, con enoxaparina desde el ingreso. Antes de operarse tenía 280.000 plaquetas. Hoy tiene la pierna derecha hinchada.',
      otros: 'Ecografía: trombosis venosa profunda femoral derecha. Sin otra causa clara de trombopenia.',
      notaRoja: 'Anemia normocítica sin respuesta de reticulocitos tras una cirugía: lo esperable por el sangrado y la inflamación postoperatoria.',
      notaPlq: 'Lo importante no es solo la cifra (96), sino la caída: de 280 a 96 es más de un 50 % en el día 8 de heparina.',
      dx: ['Sospecha de trombopenia inducida por heparina', 'Trombopenia por dilución tras la cirugía', 'Pseudotrombopenia', 'Púrpura trombocitopénica inmune'],
      notaDx: 'Caída de más del 50 %, entre el día 5 y el 10 de heparina, con una trombosis nueva y sin otra causa: probabilidad alta en la escala 4T. Suspender toda heparina (también los lavados de vías), anticoagular con un fármaco no heparínico y pedir anticuerpos. No transfundir plaquetas.',
    },
    {
      id: 'infiltracion', sexo: 'M', edad: 66,
      h: { hb: 8.4, hties: 2.8, vcm: 93, ade: 17.0, ret: 30, leu: 2.6, neu: 1.1, lin: 1.1, mon: 0.3, eos: 0.1, bas: 0, plq: 52 },
      clinica: 'Mujer de 66 años con cáncer de mama operado hace 6 años. Dolor lumbar y pérdida de 7 kg en dos meses.',
      otros: 'Frotis: dacriocitos (hematíes en lágrima), eritroblastos y mielocitos (leucoeritroblastosis). Fosfatasa alcalina alta.',
      blanca: 'neutropenia',
      notaBlanca: 'Neutropenia moderada (1,1; entre 0,5 y 1,5). Junto con la anemia y la trombopenia, faltan las tres series.',
      dx: ['Pancitopenia por infiltración de la médula ósea', 'Déficit de B12', 'Hiperesplenismo', 'Anemia de procesos crónicos'],
      notaDx: 'Pancitopenia con dacriocitos y células inmaduras de las dos series en sangre (leucoeritroblastosis): la médula está ocupada. Con este antecedente, sospechar metástasis óseas. Necesita biopsia de médula y valoración por hematología y oncología.',
    },
  ];

  window.HEMOGRAMA = { REF, rango, completar, leer, CASOS };
})();
