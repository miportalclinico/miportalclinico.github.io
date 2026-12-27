// Formación · Gasometría: valores de referencia, reglas de compensación, lectura automática y banco de casos.
// Sin DOM: lo usan la página (formacion_gasometria.js), la chuleta y las pruebas. El pH y las respuestas de los
// pasos de cada caso se calculan aquí a partir de Na, Cl, HCO₃ y pCO₂, para que siempre cuadren.
'use strict';
(function () {
  /** Valores de referencia (orientativos: cada laboratorio da los suyos). */
  const REF = {
    na: { nombre: 'Sodio', u: 'mEq/L', r: [135, 145], d: 0 },
    k: { nombre: 'Potasio', u: 'mEq/L', r: [3.5, 5.1], d: 1 },
    cl: { nombre: 'Cloro', u: 'mEq/L', r: [98, 107], d: 0 },
    hco3: { nombre: 'Bicarbonato (HCO₃)', u: 'mEq/L', r: [21, 28], d: 0 },
    pco2: { nombre: 'pCO₂', u: 'mmHg', r: [35, 48], d: 0 },
    ph: { nombre: 'pH', u: '', r: [7.35, 7.45], d: 2 },
  };
  const AG_MAX = 12, AG_BASE = 10, HCO3_BASE = 24;
  /** Diferencia entre ΔAG y ΔHCO₃ a partir de la cual se considera que hay otro trastorno metabólico. */
  const MARGEN_DELTA = 5;

  /** pCO₂ esperable para un HCO₃ dado: {min, max, valor}. Con HCO₃ normal, el intervalo de referencia. */
  function pco2Esperable(hco3) {
    if (hco3 < REF.hco3.r[0]) { const v = 1.5 * hco3 + 8; return { valor: v, min: v - 3, max: v + 3 }; }
    if (hco3 > REF.hco3.r[1]) { const v = Math.min(55, 40 + 0.7 * (hco3 - HCO3_BASE)); return { valor: v, min: v - 5, max: v + 5 }; }
    return { valor: 40, min: REF.pco2.r[0], max: REF.pco2.r[1] };
  }

  /** HCO₃ esperable en un trastorno respiratorio, si es agudo o si es crónico. */
  function hco3Esperable(pco2) {
    const d = (pco2 - 40) / 10;
    return d > 0 ? { aguda: 24 + d, cronica: Math.min(45, 24 + 3.5 * d) } : { aguda: 24 + 2 * d, cronica: 24 + 4.5 * d };
  }

  /** pH por la ecuación de Henderson-Hasselbalch, con dos decimales. */
  const ph = (hco3, pco2) => Math.round((6.1 + Math.log10(hco3 / (0.0307 * pco2))) * 100) / 100;

  /** Qué explica el pH: el HCO₃, la pCO₂, los dos a la vez o ninguno. */
  function primario(g) {
    const pc = g.pco2 > REF.pco2.r[1] ? 1 : (g.pco2 < REF.pco2.r[0] ? -1 : 0), hc = g.hco3 > REF.hco3.r[1] ? 1 : (g.hco3 < REF.hco3.r[0] ? -1 : 0);
    if (g.ph < REF.ph.r[0]) return hc < 0 && pc > 0 ? 'mixto' : (hc < 0 ? 'ac_met' : (pc > 0 ? 'ac_resp' : 'ninguno'));
    if (g.ph > REF.ph.r[1]) return hc > 0 && pc < 0 ? 'mixto' : (hc > 0 ? 'alc_met' : (pc < 0 ? 'alc_resp' : 'ninguno'));
    return pc || hc ? 'mixto' : 'ninguno';
  }

  /** Lectura en el orden del método: pH, qué lo explica, compensación y, cuando hay cloro, anión gap. */
  function leer(caso) {
    const g = Object.assign({}, caso.g);
    g.ph = ph(g.hco3, g.pco2);
    const ag = g.na - g.cl - g.hco3, dAG = ag - AG_BASE, dH = HCO3_BASE - g.hco3;
    const agAlto = ag > AG_MAX, bajo = g.hco3 < REF.hco3.r[0], alto = g.hco3 > REF.hco3.r[1];
    let met;
    if (agAlto) met = dAG - dH >= MARGEN_DELTA ? 'ag_alc' : (dH - dAG >= MARGEN_DELTA ? 'ag_cl' : 'ag');
    else met = bajo ? 'cl' : (alto ? 'alc' : 'normal');
    const esp = pco2Esperable(g.hco3);
    const pco2 = g.pco2 > esp.max ? 'alta' : (g.pco2 < esp.min ? 'baja' : 'esperable');
    const phq = g.ph < REF.ph.r[0] ? 'acidemia' : (g.ph > REF.ph.r[1] ? 'alcalemia' : 'normal');
    const prim = primario(g), respiratorio = prim.endsWith('_resp');
    const h = hco3Esperable(g.pco2);
    let tiempo = null;
    if (respiratorio) tiempo = Math.abs(g.hco3 - h.aguda) <= 2 ? 'aguda' : (Math.abs(g.hco3 - h.cronica) <= 3 ? 'cronica' : 'sobre');
    return { g, ag, dAG, dH, ag_: agAlto ? 'alto' : 'normal', met, esp, pco2, ph: phq, prim, respiratorio, h, tiempo };
  }

  const CASOS = [
    {
      id: 'cad', sexo: 'M', edad: 24,
      g: { na: 132, k: 5.3, cl: 96, hco3: 10, pco2: 24 },
      clinica: 'Mujer de 24 años con diabetes tipo 1. Vómitos y dolor abdominal desde ayer; ha dejado de ponerse la insulina porque no comía. Respira hondo y rápido.',
      otros: 'Glucemia 480 mg/dl, cetonemia capilar 5,8 mmol/L, lactato 1,6 mmol/L, creatinina 1,1 mg/dl.',
      dx: ['Cetoacidosis diabética', 'Acidosis láctica por sepsis', 'Acidosis por diarrea', 'Crisis de ansiedad'],
      notaDx: 'Anión gap alto con cetonemia por encima de 3: cetoacidosis. Respirar hondo y rápido (respiración de Kussmaul) es la compensación, no ansiedad. El potasio sale alto, pero en total falta, porque se ha perdido por la orina: bajará al poner insulina.',
    },
    {
      id: 'diarrea', sexo: 'H', edad: 81,
      g: { na: 138, k: 3.1, cl: 114, hco3: 14, pco2: 29 },
      clinica: 'Varón de 81 años, de una residencia, con diarrea acuosa de cuatro días. Boca seca, tensión 98/55.',
      otros: 'Lactato 1,4 mmol/L, cetonemia 0,3 mmol/L, creatinina 1,2 mg/dl.',
      dx: ['Acidosis metabólica por pérdida digestiva de bicarbonato', 'Acidosis láctica por hipovolemia', 'Cetoacidosis de ayuno', 'Alcalosis respiratoria'],
      notaDx: 'En la diarrea se pierden bicarbonato y potasio, y el cloro sube para ocupar el hueco: por eso el anión gap no cambia. Para reponer volumen, mejor un cristaloide balanceado: el suero fisiológico aporta más cloro.',
    },
    {
      id: 'vomitos', sexo: 'M', edad: 58,
      g: { na: 136, k: 2.9, cl: 88, hco3: 38, pco2: 48 },
      clinica: 'Mujer de 58 años con una úlcera pilórica. Vómitos de contenido alimentario desde hace una semana. Mucosas secas.',
      otros: 'Creatinina 1,4 mg/dl, magnesio 1,6 mg/dl, cloro en orina 8 mEq/L.',
      dx: ['Alcalosis metabólica por vómitos', 'Hipercapnia crónica compensada', 'Hiperaldosteronismo primario', 'Acidosis por insuficiencia renal'],
      notaDx: 'Con el vómito se pierden ácido y cloro. El riñón no puede eliminar el bicarbonato sobrante mientras falten cloro, volumen y potasio (cloro en orina menor de 20). Se corrige devolviendo las tres cosas: suero fisiológico y cloruro potásico.',
    },
    {
      id: 'opioide', sexo: 'H', edad: 77,
      g: { na: 139, k: 4.8, cl: 103, hco3: 26, pco2: 64 },
      clinica: 'Varón de 77 años con cáncer de próstata y morfina oral. Desde ayer orina poco y esta mañana está dormido. Pupilas pequeñas, 8 respiraciones por minuto.',
      otros: 'Creatinina 3,2 mg/dl (la previa, 1,1), glucemia 118 mg/dl, saturación 87 % al aire.',
      dx: ['Hipoventilación por acumulación de morfina', 'EPOC agudizada', 'Tromboembolia de pulmón', 'Encefalopatía urémica con acidosis metabólica'],
      notaDx: 'Bicarbonato normal con pCO₂ muy alta: no ha dado tiempo a compensar, así que es de hoy. Los metabolitos de la morfina se acumulan en la insuficiencia renal. El tratamiento es naloxona en dosis pequeñas repetidas, vigilando que no vuelva a dormirse.',
    },
    {
      id: 'epoc', sexo: 'H', edad: 72,
      g: { na: 139, k: 4.4, cl: 97, hco3: 32, pco2: 74 },
      clinica: 'Varón de 72 años con EPOC grave. Más disnea y esputo purulento desde hace dos días. En la ambulancia le han puesto una mascarilla reservorio y ha llegado somnoliento.',
      otros: 'Saturación 98 % con el reservorio. Bicarbonato de hace tres meses, estando estable: 31 mEq/L. Lactato 1,1 mmol/L.',
      dx: ['Acidosis respiratoria crónica agudizada (EPOC)', 'Alcalosis metabólica por diuréticos', 'Intoxicación por opioides', 'Acidosis metabólica por sepsis'],
      notaDx: 'Ya retenía CO₂ (el bicarbonato previo lo dice) y ahora retiene más. Bajar el oxígeno a una saturación de 88–92 %, broncodilatadores y corticoide; si sigue con pH menor de 7,35 pese a ello, ventilación no invasiva. El bicarbonato alto le protege: no se trata.',
    },
    {
      id: 'tep', sexo: 'M', edad: 49,
      g: { na: 138, k: 3.7, cl: 105, hco3: 22, pco2: 28 },
      clinica: 'Mujer de 49 años operada de la rodilla hace dos semanas. Disnea brusca y dolor en el costado. Muy nerviosa. Frecuencia cardiaca 118.',
      otros: 'Saturación 90 % al aire, lactato 1,8 mmol/L. Radiografía de tórax normal.',
      dx: ['Alcalosis respiratoria por sospecha de tromboembolia de pulmón', 'Crisis de ansiedad', 'Acidosis metabólica compensada', 'EPOC agudizada'],
      notaDx: 'Respira de más porque le falta oxígeno. La ansiedad es un diagnóstico de exclusión: con hipoxemia, taquicardia y cirugía reciente hay que buscar una tromboembolia (angio-TC).',
    },
    {
      id: 'sepsis', sexo: 'H', edad: 69,
      g: { na: 138, k: 4.6, cl: 102, hco3: 14, pco2: 22 },
      clinica: 'Varón de 69 años sondado. Fiebre de 39 °C, tiritona y confusión desde esta mañana. Tensión 86/48.',
      otros: 'Lactato 6,8 mmol/L, cetonemia 0,4 mmol/L, creatinina 1,9 mg/dl, PCR 240 mg/l.',
      notaPrim: 'Un pH normal no tranquiliza: aquí hay dos trastornos que tiran en sentidos opuestos.',
      dx: ['Sepsis con acidosis láctica y alcalosis respiratoria', 'Acidosis metabólica bien compensada', 'Gasometría normal', 'Cetoacidosis diabética'],
      notaDx: 'La sepsis hace las dos cosas: acidosis láctica por mala perfusión y estímulo directo de la respiración. Quien solo mira el pH la da por buena. Hemocultivos, antibiótico, volumen y foco (la sonda).',
    },
    {
      id: 'tipo4', sexo: 'M', edad: 74,
      g: { na: 138, k: 6.1, cl: 112, hco3: 17, pco2: 33 },
      clinica: 'Mujer de 74 años, diabética e hipertensa, en tratamiento con enalapril y espironolactona. Analítica de control: se encuentra bien.',
      otros: 'Creatinina 1,5 mg/dl (filtrado 34 ml/min), lactato 1,0 mmol/L. No tiene diarrea.',
      dx: ['Acidosis tubular renal tipo 4', 'Acidosis tubular distal (tipo 1)', 'Acidosis por diarrea', 'Acidosis láctica por metformina'],
      notaDx: 'Acidosis con anión gap normal, sin diarrea y con el potasio alto: falta aldosterona o no actúa (diabetes, IECA, espironolactona). La diarrea y las tubulares tipo 1 y 2 cursan con potasio bajo. Lo primero, revisar los fármacos y tratar la hiperpotasemia.',
    },
    {
      id: 'alcoholica', sexo: 'H', edad: 46,
      g: { na: 138, k: 3.2, cl: 88, hco3: 25, pco2: 40 },
      clinica: 'Varón de 46 años, bebedor de riesgo. Lleva tres días sin comer y vomitando. Tembloroso, 104 latidos por minuto.',
      otros: 'Glucemia 78 mg/dl, cetonemia 5,6 mmol/L, lactato 2,4 mmol/L, creatinina 1,0 mg/dl.',
      notaMet: 'Si solo hubiera acidosis con un gap de 25, el bicarbonato debería rondar 9. Está en 25 porque algo lo ha subido a la vez.',
      notaPrim: 'De momento, la gasometría es normal. Pero el paciente no está bien y falta el cloro.',
      dx: ['Cetoacidosis alcohólica con alcalosis por vómitos', 'Gasometría normal, sin trastorno', 'Alcalosis metabólica aislada', 'Cetoacidosis diabética aislada'],
      notaDx: 'La cetoacidosis baja el bicarbonato y los vómitos lo suben: se anulan. Solo el anión gap lo descubre. Por eso, si la gasometría es normal y el paciente no lo está, hay que pedir el cloro. Tratamiento: tiamina antes de la glucosa, suero glucosado con fisiológico, potasio y magnesio.',
    },
    {
      id: 'mixta', sexo: 'M', edad: 79,
      g: { na: 136, k: 4.9, cl: 110, hco3: 8, pco2: 20 },
      clinica: 'Mujer de 79 años con diarrea de una semana. Lleva dos días casi sin orinar. Tensión 84/50.',
      otros: 'Creatinina 5,1 mg/dl (la previa, 0,9), urea 210 mg/dl, lactato 3,4 mmol/L, cetonemia 0,8 mmol/L.',
      notaMet: 'El gap ha subido solo 8, pero el bicarbonato ha bajado 16: la otra mitad se ha perdido por otro camino.',
      dx: ['Diarrea con fracaso renal agudo: dos acidosis metabólicas', 'Acidosis láctica aislada', 'Acidosis por diarrea aislada', 'Acidosis tubular renal tipo 4'],
      notaDx: 'La diarrea explica la parte con gap normal; la uremia y algo de lactato, la parte con gap alto. Lo urgente es el volumen. En la acidosis con fracaso renal grave sí se plantea dar bicarbonato.',
    },
    {
      id: 'agotamiento', sexo: 'H', edad: 83,
      g: { na: 137, k: 5.0, cl: 103, hco3: 13, pco2: 40 },
      clinica: 'Varón de 83 años con edema agudo de pulmón e infarto. Lleva horas con mucho trabajo respiratorio y ahora habla con monosílabos y está adormilado. Piel fría.',
      otros: 'Lactato 8,2 mmol/L, saturación 86 % con reservorio, troponina muy elevada.',
      notaPco2: 'Una pCO₂ de 40 parece normal, pero no lo es para este bicarbonato: debería estar respirando mucho más.',
      dx: ['Shock cardiogénico con acidosis láctica y agotamiento respiratorio', 'Acidosis láctica bien compensada', 'EPOC con hipercapnia crónica', 'Cetoacidosis diabética'],
      notaDx: 'Una pCO₂ «normal» en alguien con acidosis metabólica y mucho trabajo respiratorio significa que se está agotando. Es una emergencia: soporte ventilatorio y avisar a UCI ya, sin esperar a que la pCO₂ suba.',
    },
    {
      id: 'obesidad', sexo: 'M', edad: 63,
      g: { na: 141, k: 4.2, cl: 100, hco3: 31, pco2: 60 },
      clinica: 'Mujer de 63 años con un índice de masa corporal de 46. Se duerme durante el día y se despierta con dolor de cabeza. Viene a consulta por edemas en las piernas.',
      otros: 'Saturación 89 % al aire, hemoglobina 17,1 g/dl. Bicarbonato de hace un año: 30 mEq/L. No toma diuréticos ni vomita.',
      dx: ['Hipoventilación por obesidad (acidosis respiratoria crónica)', 'Alcalosis metabólica por diuréticos', 'Intoxicación por benzodiacepinas', 'Acidosis tubular renal'],
      notaDx: 'El bicarbonato alto de una analítica rutinaria es a veces la primera pista de una hipercapnia crónica. Aquí es la compensación: no se corrige. Pide un estudio del sueño y evita sedantes y exceso de oxígeno.',
    },
  ];

  window.GASOMETRIA = { REF, AG_MAX, MARGEN_DELTA, pco2Esperable, hco3Esperable, ph, leer, CASOS };
})();
