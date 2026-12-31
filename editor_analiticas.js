/* Editor de analíticas · v59 · GENERADO desde src/analiticas/ con node tests/construir.js: no editar a mano. */
'use strict';
(() => {
  // ../src/analiticas/texto.ts
  var CULTURE_RE = /\b(hemocultivos?|urocultivos?|exudados?|esputos?|cultivos? de (?:sangre|orina|herida|(?:liquido|líquido)(?:\s+(?:pleural|asc[ií]tico|cefalorraqu[ií]deo|sinovial|peric[aá]rdico))?|cateter|catéter)|liquido cefalorraquideo|líquido cefalorraquídeo|liquido pleural|líquido pleural|liquido ascitico|líquido ascítico|lcr)\b/i;
  var DATE_RE = /\b(?:\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}|\d{4}-\d{2}-\d{2})\b/g;
  function clean(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c))).replace(/\u00b5|\u03bc/g, "u").replace(/\s+/g, " ").trim();
  }
  function numberOf(input, unit = "") {
    if (input === void 0 || input === null || input === "") return NaN;
    let s = String(input).replace(/[<>\s]/g, "").replace(/\u2212/g, "-");
    const commas = (s.match(/,/g) || []).length, dots = (s.match(/\./g) || []).length;
    if (commas && dots) {
      const sep = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".";
      s = s.replace(sep === "," ? /\./g : /,/g, "").replace(sep, ".");
    } else if (commas > 1 || dots > 1) {
      const sep = commas ? "," : ".";
      const parts = s.split(sep);
      const last = parts.pop();
      s = parts.join("") + (last.length === 3 ? "" : ".") + last;
    } else if (commas) s = s.replace(",", ".");
    else if (dots && /^-?\d{1,3}\.\d{3}$/.test(s) && /(?:\/mm3|\/mm3|\/ul|\/uL|celulas)/i.test(unit)) s = s.replace(".", "");
    return Number(s);
  }
  function displayNum(n4, dec = 2) {
    if (!Number.isFinite(n4)) return "";
    const value = Number(n4.toFixed(dec));
    const pair = String(value).split(".");
    const integer = pair[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return integer + (pair.length > 1 ? "," + pair[1] : "");
  }
  function cellUnit(u) {
    if (/(?:10\^?3|10³|10e3|10\^?9|10⁹)/.test(clean(u).replace(/\s/g, ""))) return u;
    return /^(?:x\s*)?(?:10\s*(?:\*{1,2}|\^|e|exp)?\s*[39]|1\.?000|miles?|mil|k|g(?=\s*\/\s*l$))\s*(?:c[eé]l\S*)?\s*\/\s*(?:mm3|mm³|[uµμ]l|l)$/i.test(u.trim()) ? /\/\s*l$/i.test(u) ? "x10^9/L" : "x10^3/µL" : u;
  }
  function asCells(v) {
    if (!v || !Number.isFinite(v.num)) return null;
    const unit = clean(v.unit).replace(/\s/g, "");
    if (/(?:10\^?3|10³|x10\^?3|10e3|10\^?9|10⁹)/.test(unit)) return v.num * 1e3;
    if (/\/(?:ul|mm3|mm³)|celulas\/ul/.test(unit)) return v.num;
    return null;
  }
  var SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "-" };
  var SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "-" };
  function plain(s) {
    return String(s).replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, d) => "10^" + d.split("").map((c) => SUP[c]).join("")).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, (c) => SUP[c]).replace(/[₀₁₂₃₄₅₆₇₈₉₊₋]/g, (c) => SUB[c]);
  }

  // ../src/analiticas/autoinmunidad.ts
  var DISEASES = {
    les: {
      name: "Lupus eritematoso sistémico",
      core: [["ana"], ["dsdna"], ["sm"], ["ro60", "ssa"], ["ssb"], ["u1rnp"]],
      clinic: "Artritis, eritema malar o discoide, fotosensibilidad, úlceras orales, serositis, nefritis, citopenias, convulsiones o psicosis.",
      also: "En los brotes suelen subir los anti-dsDNA y bajar C3 y C4. Asociado a endocarditis de Libman-Sacks y a síndrome antifosfolípido.",
      labs: [["c3", "low"], ["c4", "low"], ["leucocitos", "low"], ["linfo", "low"], ["plaquetas", "low"], ["hb", "low"], ["upcr", "high"], ["prot_orina", "high"]]
    },
    dil: {
      name: "Lupus inducido por fármacos",
      core: [["ana"], ["histona"], ["dsdna"]],
      clinic: "Artralgias, mialgias, fiebre y serositis; rara vez riñón o sistema nervioso.",
      also: "Suele ceder al retirar el fármaco."
    },
    sjo: {
      name: "Síndrome de Sjögren",
      core: [["ana"], ["ro60", "ssa"], ["ssb"], ["rf"]],
      clinic: "Sequedad ocular y oral, parotidomegalia, artralgias, caries.",
      also: "Riesgo de linfoma, sobre todo MALT; C4 bajo y crioglobulinas lo aumentan. La biopsia de glándula salival menor muestra sialoadenitis linfocítica focal.",
      labs: [["c4", "low"], ["igg", "high"], ["leucocitos", "low"]]
    },
    ssc: {
      name: "Esclerosis sistémica",
      core: [["ana"], ["centromero"], ["scl70"], ["rnapiii"]],
      clinic: "Raynaud, engrosamiento cutáneo, esclerodactilia, telangiectasias, calcinosis, disfagia y reflujo.",
      also: "Limitada: hipertensión pulmonar tardía. Difusa: afectación visceral precoz, enfermedad pulmonar intersticial y crisis renal.",
      labs: [["creatinina", "high"], ["ntprobnp", "high"]]
    },
    emtc: {
      name: "Enfermedad mixta del tejido conectivo",
      core: [["ana"], ["u1rnp"]],
      clinic: "Rasgos de lupus, esclerosis sistémica y polimiositis: Raynaud, manos hinchadas, artritis, miositis.",
      also: "Suele cursar con ANA de patrón moteado y anti-U1-RNP a título alto. La hipertensión pulmonar marca el pronóstico.",
      labs: [["cpk", "high"], ["ntprobnp", "high"]]
    },
    sol: { name: "Síndromes de solapamiento con miositis", core: [["ana"], ["pmscl"], ["ku"], ["u1rnp"]] },
    mii: {
      name: "Miopatías inflamatorias",
      core: [],
      clinic: "Debilidad proximal y simétrica.",
      labs: [["cpk", "high"], ["ast", "high"], ["ldh", "high"]]
    },
    dm: {
      name: "Dermatomiositis",
      core: [["mi2"], ["tif1"], ["nxp2"], ["mda5"], ["sae"]],
      clinic: "Debilidad proximal, pápulas de Gottron, eritema en heliotropo, signo del chal.",
      also: "Asociada a neoplasia en adultos y a enfermedad pulmonar intersticial.",
      labs: [["cpk", "high"], ["ast", "high"], ["ldh", "high"], ["ferritina", "high"]]
    },
    asys: {
      name: "Síndrome antisintetasa",
      core: [["jo-1"], ["pl-7"], ["pl-12"], ["ro52"]],
      clinic: "Miositis, artritis, Raynaud, fiebre, manos de mecánico y disnea.",
      also: "La enfermedad pulmonar intersticial puede ser la primera manifestación.",
      labs: [["cpk", "high"], ["ldh", "high"]]
    },
    imnm: {
      name: "Miopatía necrosante inmunomediada",
      core: [["hmgcr"], ["srp"]],
      clinic: "Debilidad proximal intensa con CPK muy alta y pocas manifestaciones fuera del músculo.",
      labs: [["cpk", "high"], ["ast", "high"], ["ldh", "high"]]
    },
    mci: { name: "Miositis por cuerpos de inclusión", core: [["cn1a"]] },
    saf: {
      name: "Síndrome antifosfolípido",
      core: [["la"], ["acl"], ["b2gp"]],
      clinic: "Trombosis venosa o arterial, abortos de repetición o pérdidas fetales, livedo.",
      also: "También trombocitopenia, valvulopatía y nefropatía. Las anticardiolipinas pueden dar un falso positivo en VDRL o RPR. El anticoagulante lúpico alarga el TTPA.",
      labs: [["plaquetas", "low"], ["tpta", "high"]]
    },
    ar: {
      name: "Artritis reumatoide",
      core: [["ccp"], ["rf"]],
      clinic: "Artritis simétrica de manos y pies, rigidez matutina de más de una hora.",
      also: "Fuera de la articulación: enfermedad pulmonar intersticial, pleuritis, nódulos, escleritis, síndrome de Felty, amiloidosis AA.",
      labs: [["pcr", "high"], ["vsg", "high"], ["neutro", "low"]]
    },
    gpa: {
      name: "Granulomatosis con poliangeítis (GPA)",
      core: [["pr3"], ["mpo"]],
      clinic: "Sinusitis, costras o perforación nasal, hemoptisis, nódulos pulmonares, glomerulonefritis.",
      also: "Granulomas en la biopsia. Puede haber neuropatía y púrpura.",
      labs: [["creatinina", "high"], ["pcr", "high"], ["upcr", "high"]]
    },
    mpa: {
      name: "Poliangeítis microscópica (PAM)",
      core: [["mpo"], ["pr3"]],
      clinic: "Glomerulonefritis rápidamente progresiva, hemorragia alveolar, neuropatía, púrpura.",
      also: "Sin granulomas en la biopsia.",
      labs: [["creatinina", "high"], ["pcr", "high"], ["upcr", "high"]]
    },
    egpa: {
      name: "Granulomatosis eosinofílica con poliangeítis (GEPA)",
      core: [["mpo"], ["pr3"]],
      clinic: "Asma de inicio en el adulto, rinosinusitis con pólipos, neuropatía, afectación cardiaca.",
      also: "Suele haber eosinofilia e IgE alta. Los ANCA son negativos en más de la mitad.",
      labs: [["eos", "high"], ["pcr", "high"]]
    },
    gbm: { name: "Enfermedad por anticuerpos anti-membrana basal glomerular", core: [["gbm"], ["mpo"], ["pr3"]] },
    hai1: { name: "Hepatitis autoinmune tipo 1", core: [["ana"], ["asma"], ["sla"]] },
    hai2: { name: "Hepatitis autoinmune tipo 2", core: [["lkm"], ["lc1"]] },
    cbp: { name: "Colangitis biliar primaria", core: [["ama"], ["gp210"], ["sp100"]] },
    mem: { name: "Nefropatía membranosa", core: [["pla2r"], ["thsd7a"]] },
    celi: { name: "Enfermedad celíaca", core: [["ttg"], ["ema"]] },
    hash: { name: "Tiroiditis de Hashimoto", core: [["tpo"], ["tgab"]] },
    graves: { name: "Enfermedad de Graves", core: [["trab"]] },
    gast: { name: "Gastritis autoinmune / anemia perniciosa", core: [["ifab"], ["parietal"]] },
    mg: { name: "Miastenia gravis", core: [["achr"], ["musk"]] },
    nmo: { name: "Espectro de la neuromielitis óptica", core: [["aqp4"]] },
    mogad: { name: "Enfermedad asociada a anticuerpos anti-MOG", core: [["mog"]] },
    dm1: { name: "Diabetes autoinmune (tipo 1, LADA)", core: [["gad"]] }
  };
  var JO = "Pulmón (EPI), artritis, manos de mecánico, Raynaud y miositis, a veces sin miositis.";
  var APL = "Solo cuenta si persiste a las 12 semanas o más.";
  var ANTIBODIES = {
    ana: {
      main: "Inespecíficos aislados: LES, esclerosis sistémica, Sjögren, hepatitis autoinmune…",
      rows: [["les", "94-100 %", 1], ["ssc", "≈ 95 %", 1], ["hai1", "≈ 65 %", 1], ["sjo", "42-64 %", 1], ["emtc", "", 1], ["dil", "", 1], ["ar", "", 1], ["mii", "", 1], ["", "≈ 32 %", 0, "Personas sanas, a 1/40"], ["", "≈ 5 %", 0, "Personas sanas, a 1/160"], ["", "≈ 3 %", 0, "Personas sanas, a 1/320"]],
      note: "Completar con anti-dsDNA y ENA si hay clínica. El título no sirve para seguir la actividad."
    },
    dsdna: { main: "LES, sobre todo con nefritis", rows: [["les", "40-70 %", 2], ["", "< 3 %", 0, "Otras enfermedades sistémicas"]], note: "Se usa también para seguir la actividad: en los brotes suele subir, con C3 y C4 bajos." },
    sm: { main: "LES, muy específico", rows: [["les", "5-20 %", 2], ["", "< 2 %", 0, "Otras enfermedades sistémicas"]], note: "Un negativo no descarta LES." },
    nucleosoma: { main: "LES", rows: [["les", "40-70 %", 2], ["mii", "5-18 %", 1]] },
    histona: { main: "Lupus inducido por fármacos, LES", rows: [["dil", "≈ 95 %", 2], ["les", "50-81 %", 1]], note: "Revisar fármacos: hidralazina, procainamida, isoniazida, minociclina, anti-TNF." },
    c1q: { main: "LES con nefritis, vasculitis urticariforme hipocomplementémica", rows: [["les", "4-60 %", 2]] },
    ribp: { main: "LES", rows: [["les", "10-30 %", 2], ["", "< 2 %", 0, "Otras enfermedades sistémicas"]] },
    ssa: { main: "Sjögren, LES", rows: [["sjo", "60-90 %", 2], ["les", "40-70 %", 2], ["ssc", "3-10 %", 1]], note: "Embarazo: riesgo de bloqueo AV congénito (≈ 2 %) y lupus neonatal." },
    ro60: { main: "Sjögren, LES (también lupus cutáneo subagudo)", rows: [["sjo", "60-90 %", 2], ["les", "40-70 %", 2], ["ssc", "3-10 %", 1]], note: "Embarazo: riesgo de bloqueo AV congénito (≈ 2 %) y lupus neonatal." },
    ro52: { main: "Poco específico: Sjögren, LES, miopatías inflamatorias, esclerosis sistémica", rows: [["sjo", "70-90 %", 1], ["les", "40-70 %", 1], ["mii", "25-50 %", 1], ["ssc", "15-30 %", 1]], note: "Aislado, buscar miositis y enfermedad pulmonar intersticial. Embarazo: riesgo de bloqueo AV congénito." },
    ssb: { main: "Sjögren, LES; aislado tiene poco valor", rows: [["sjo", "60-80 %", 2], ["les", "15-30 %", 1], ["mii", "5-15 %", 1]], note: "Suele acompañar a anti-Ro." },
    u1rnp: { main: "Enfermedad mixta del tejido conectivo, LES", rows: [["emtc", "100 % (criterio)", 2], ["les", "10-40 %", 1], ["ssc", "5-15 %", 1], ["mii", "5-15 %", 1]], note: "Suele dar ANA de patrón moteado. Vigilar hipertensión pulmonar y Raynaud." },
    scl70: { main: "Esclerosis sistémica, sobre todo difusa", rows: [["ssc", "20-40 %", 2], ["les", "0-5 %", 1]], note: "Más riesgo de enfermedad pulmonar intersticial y úlceras digitales." },
    centromero: { main: "Esclerosis sistémica limitada", rows: [["ssc", "20-40 %", 2], ["sjo", "5-10 %", 1], ["les", "2-5 %", 1], ["cbp", "", 1]], note: "Vigilar hipertensión pulmonar." },
    rnapiii: { main: "Esclerosis sistémica difusa", rows: [["ssc", "5-25 %", 2]], note: "Riesgo de crisis renal: vigilar la tensión arterial y evitar corticoides a dosis altas. Asociación con cáncer." },
    u3rnp: { main: "Esclerosis sistémica", rows: [["ssc", "1-8 %", 2]], note: "Asociado a miositis e hipertensión pulmonar." },
    thto: { main: "Esclerosis sistémica limitada", rows: [["ssc", "3-10 %", 2]] },
    pmscl: { main: "Solapamiento de esclerosis sistémica y miositis", rows: [["sol", "", 2], ["ssc", "5-10 %", 1], ["mii", "5-10 %", 1]] },
    ku: { main: "Solapamiento con miositis, LES, esclerosis sistémica", rows: [["sol", "", 2], ["les", "5-20 %", 1], ["mii", "3-10 %", 1], ["ssc", "3-8 %", 1]] },
    mda5: { main: "Dermatomiositis, a menudo sin debilidad", rows: [["dm", "≈ 10 % (≈ 40 % en Asia)", 2]], note: "Riesgo de enfermedad pulmonar intersticial rápidamente progresiva: valoración preferente." },
    tif1: { main: "Dermatomiositis; en adultos, asociada a cáncer", rows: [["dm", "13-38 %", 2]], note: "En adultos, buscar neoplasia." },
    nxp2: { main: "Dermatomiositis", rows: [["dm", "≈ 17 %", 2]], note: "Calcinosis. En adultos, valorar neoplasia." },
    mi2: { main: "Dermatomiositis", rows: [["dm", "18-35 %", 2]] },
    sae: { main: "Dermatomiositis", rows: [["dm", "7-8 %", 2]] },
    hmgcr: { main: "Miopatía necrosante, a menudo con estatinas", rows: [["imnm", "12-34 %", 2]], note: "Con toma previa de estatinas, hasta el 63 %. No suele resolverse solo con retirarlas." },
    srp: { main: "Miopatía necrosante", rows: [["imnm", "18-24 %", 2]] },
    cn1a: { main: "Miositis por cuerpos de inclusión", rows: [["mci", "≈ 33 %", 2]] },
    "jo-1": { main: "Síndrome antisintetasa", rows: [["asys", "≈ 70 %", 2]], note: JO },
    "pl-12": { main: "Síndrome antisintetasa", rows: [["asys", "≈ 15 %", 2]], note: JO },
    "pl-7": { main: "Síndrome antisintetasa", rows: [["asys", "≈ 10 %", 2]], note: JO },
    ej: { main: "Síndrome antisintetasa", rows: [["asys", "< 5 %", 2]], note: JO },
    oj: { main: "Síndrome antisintetasa", rows: [["asys", "< 5 %", 2]], note: JO },
    ks: { main: "Síndrome antisintetasa", rows: [["asys", "< 5 %", 2]], note: JO },
    acl: { main: "Síndrome antifosfolípido, LES", rows: [["saf", "≈ 82 %", 2], ["les", "≈ 30 %", 1]], note: APL + " Más valor si es IgG y ≥ 40 U. Puede aparecer de forma transitoria en infecciones y dar un falso positivo en VDRL o RPR." },
    b2gp: { main: "Síndrome antifosfolípido, LES", rows: [["saf", "", 2], ["les", "", 1]], note: APL + " Más valor si es IgG y ≥ 40 U." },
    la: { main: "Síndrome antifosfolípido, LES", rows: [["saf", "", 2], ["les", "≈ 40 %", 1]], note: APL + " Los anticoagulantes pueden dar falsos positivos." },
    ccp: { main: "Artritis reumatoide, muy específico", rows: [["ar", "≈ 67 %", 2]], note: "Especificidad ≈ 95 %. Asociado a enfermedad erosiva." },
    rf: { main: "Artritis reumatoide; poco específico", rows: [["ar", "≈ 69 %", 2], ["sjo", "", 1]], note: "También en crioglobulinemia, hepatitis C, endocarditis y personas mayores sanas." },
    anca: { main: "Vasculitis asociadas a ANCA", rows: [["gpa", "", 1], ["mpa", "", 1], ["egpa", "≈ 40 %", 1]], note: "Confirmar con anti-PR3 y anti-MPO." },
    canca: { main: "GPA; confirmar con anti-PR3", rows: [["gpa", "", 2], ["mpa", "", 1]], note: "Confirmar con anti-PR3 y anti-MPO." },
    panca: { main: "PAM y GEPA; confirmar con anti-MPO", rows: [["mpa", "", 2], ["egpa", "", 1], ["gpa", "", 1]], note: "Con anti-MPO negativo, pensar en colitis ulcerosa, colangitis esclerosante o hepatitis autoinmune." },
    pr3: { main: "GPA", rows: [["gpa", "69-88 %", 2], ["mpa", "", 1], ["egpa", "≈ 10 %", 1]], note: "También en endocarditis, colitis ulcerosa y cocaína con levamisol." },
    mpo: { main: "PAM, GEPA", rows: [["mpa", "47-96 %", 2], ["egpa", "≈ 23 %", 1], ["gpa", "", 1], ["gbm", "", 1]], note: "También por fármacos: propiltiouracilo, hidralazina." },
    gbm: { main: "Síndrome pulmón-riñón", rows: [["gbm", "≈ 90 %", 2]], note: "Urgente: riesgo de fracaso renal y hemorragia alveolar. Pedir ANCA: coexisten en el 13-47 %." },
    ama: { main: "Colangitis biliar primaria", rows: [["cbp", "> 90 %", 2]], note: "Con fosfatasa alcalina normal, seguimiento." },
    gp210: { main: "Colangitis biliar primaria", rows: [["cbp", "≈ 20 %", 2]], note: "Útil si los AMA son negativos (30-50 %)." },
    sp100: { main: "Colangitis biliar primaria", rows: [["cbp", "30-50 % con AMA negativos", 2]] },
    asma: { main: "Hepatitis autoinmune tipo 1", rows: [["hai1", "50-85 %", 2]], note: "A título bajo es poco específico." },
    lkm: { main: "Hepatitis autoinmune tipo 2", rows: [["hai2", "la define", 2]], note: "También en hepatitis C." },
    lc1: { main: "Hepatitis autoinmune tipo 2", rows: [["hai2", "≈ 30 %", 2]], note: "También en hepatitis C." },
    sla: { main: "Hepatitis autoinmune, muy específico", rows: [["hai1", "10-30 %", 2]] },
    pla2r: { main: "Nefropatía membranosa primaria", rows: [["mem", "70-80 %", 2]], note: "El título se usa para seguir la actividad." },
    thsd7a: { main: "Nefropatía membranosa", rows: [["mem", "3-5 %", 2]], note: "Valorar neoplasia asociada." },
    ttg: { main: "Enfermedad celíaca", rows: [["celi", "85-95 %", 2]], note: "Comprobar IgA total: con déficit de IgA, el resultado IgA no es valorable." },
    ema: { main: "Enfermedad celíaca, muy específico", rows: [["celi", "80-90 %", 2]], note: "Comprobar IgA total." },
    dgp: { main: "Enfermedad celíaca", rows: [["celi", "", 2]], note: "La IgG es útil con déficit de IgA." },
    tpo: { main: "Tiroiditis de Hashimoto; también Graves", rows: [["hash", "> 80 %", 2], ["graves", "≈ 80 %", 1], ["", "10-15 %", 0, "Personas sin enfermedad tiroidea"]] },
    tgab: { main: "Tiroiditis de Hashimoto; también Graves", rows: [["hash", "> 50 %", 2], ["graves", "30-60 %", 1], ["", "≈ 10 %", 0, "Adultos jóvenes sanos"]], note: "Interfiere en la medición de tiroglobulina." },
    trab: { main: "Enfermedad de Graves", rows: [["graves", "≥ 90 %", 2], ["hash", "≈ 10 %", 1]], note: "Embarazo: riesgo de hipertiroidismo fetal y neonatal." },
    ifab: { main: "Anemia perniciosa, muy específico", rows: [["gast", "40-60 %", 2]], note: "Un negativo no la descarta." },
    parietal: { main: "Gastritis autoinmune; menos específico", rows: [["gast", "", 2]] },
    achr: { main: "Miastenia gravis", rows: [["mg", "80-85 %", 2, "Miastenia gravis generalizada"], ["mg", "50-75 %", 2, "Miastenia gravis ocular"]], note: "Descartar timoma (TC de tórax)." },
    musk: { main: "Miastenia gravis", rows: [["mg", "1-10 %", 2]], note: "Predominio bulbar. Suele responder mal a piridostigmina." },
    aqp4: { main: "Neuromielitis óptica", rows: [["nmo", "60-94 % según la técnica", 2]] },
    mog: { main: "Enfermedad asociada a anti-MOG", rows: [["mogad", "la define", 2]], note: "A título bajo puede ser un falso positivo." },
    gad: { main: "Diabetes autoinmune; a título muy alto, síndrome de la persona rígida", rows: [["dm1", "", 2]] },
    dfs70: { main: "Aislado, va en contra de una enfermedad autoinmune sistémica", rows: [], note: "Solo si anti-dsDNA y ENA son negativos." }
  };
  var PATTERNS = [
    [/centromer/, "Centromérico", "Anticentrómero: esclerosis sistémica limitada; también colangitis biliar primaria."],
    [/moteado (?:fino )?denso|denso (?:fino )?moteado|\bdfs/, "Moteado fino denso", "Anti-DFS70: frecuente en personas sanas. Si es aislado, va en contra de enfermedad autoinmune sistémica."],
    [/homogene|difuso/, "Homogéneo", "Anti-dsDNA, antinucleosoma, antihistonas: LES, lupus inducido por fármacos, hepatitis autoinmune."],
    [/moteado (?:grueso|grosero)|grueso moteado/, "Moteado grueso", "Anti-Sm, anti-U1-RNP, anti-ARN polimerasa III: LES, enfermedad mixta del tejido conectivo, esclerosis sistémica."],
    [/moteado|granular/, "Moteado", "Anti-Ro, anti-La, anti-Sm, anti-U1-RNP, anti-Mi-2, anti-TIF1-γ: Sjögren, LES, enfermedad mixta del tejido conectivo, miopatías inflamatorias."],
    [/nucleolar/, "Nucleolar", "Anti-PM/Scl, anti-Th/To, anti-U3-RNP: esclerosis sistémica y solapamiento con miositis."],
    [/citoplas/, "Citoplasmático", "Antisintetasa (Jo-1 y otros), anti-P ribosomal, anti-SRP, antimitocondriales: miopatías inflamatorias, LES, colangitis biliar primaria. El ANA puede ser negativo."]
  ];
  function anaPattern(raw) {
    let t = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const out = [];
    for (const [re, name, text] of PATTERNS) if (re.test(t)) {
      out.push({ name, text });
      t = t.replace(new RegExp(re.source, "g"), " ");
    }
    return out;
  }
  var AUTO_SOURCES = [
    ["Autoanticuerpos en enfermedades sistémicas (tabla de frecuencias)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4020446/"],
    ["Autoantibodies in systemic autoimmune diseases. Front Immunol 2018", "https://www.frontiersin.org/articles/10.3389/fimmu.2018.00541/full"],
    ["Autoanticuerpos en esclerosis sistémica", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4299717/"],
    ["Patrones de los ANA y su relevancia clínica (ICAP). Ann Rheum Dis 2019", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6585284/"],
    ["Criterios de clasificación del LES EULAR/ACR 2019. Manual MSD", "https://www.msdmanuals.com/professional/multimedia/table/eularacr-criteria-for-the-classification-of-systemic-lupus-erythematosusa"],
    ["Anti-CCP y factor reumatoide: metaanálisis. Ann Intern Med 2007", "https://pubmed.ncbi.nlm.nih.gov/17548411/"],
    ["Criterios de clasificación del síndrome antifosfolípido ACR/EULAR 2023", "https://pubmed.ncbi.nlm.nih.gov/37635643/"],
    ["Cohorte europea de 1.000 pacientes con síndrome antifosfolípido", "https://pubmed.ncbi.nlm.nih.gov/24464962/"],
    ["Consenso internacional sobre ANCA fuera de las vasculitis, 2020", "https://discovery-pp.ucl.ac.uk/10112198/3/Salama_ANCA-testing-consensus22.12.pdf"],
    ["ANCA en GPA y PAM", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9727534/"],
    ["ANCA en GEPA (registro POLVAS)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11065486/"],
    ["Enfermedad anti-membrana basal glomerular y doble positividad con ANCA", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5567410/"],
    ["Autoanticuerpos en hepatopatías autoinmunes. Front Immunol 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5880919/"],
    ["Autoanticuerpos en hepatitis autoinmune. Clin Rev Allergy Immunol 2021", "https://link.springer.com/article/10.1007/s12016-021-08888-9"],
    ["Anti-PLA2R y anti-THSD7A en la nefropatía membranosa", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8019786/"],
    ["Serología en la enfermedad celíaca", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5738024/"],
    ["Autoanticuerpos tiroideos. Front Immunol 2017", "https://www.frontiersin.org/articles/10.3389/fimmu.2017.00521/full"],
    ["TRAb en la enfermedad de Graves", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5881005/"],
    ["Anticuerpos antifactor intrínseco", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8716657/"],
    ["Anticuerpos en la miastenia gravis. Front Neurol 2020", "https://frontiersin.org/articles/10.3389/fneur.2020.596621/full"],
    ["Anti-AQP4: comparación de técnicas", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6787171/"],
    ["Anti-Ro y bloqueo AV congénito", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5551504/"]
  ];
  var TITER_CUT = { ana: 80, centromero: 80, ama: 40, asma: 40, lkm: 40, parietal: 40, anca: 20, canca: 20, panca: 20, ema: 10, dsdna: 10 };
  function autoState(e) {
    const raw = String(e.raw || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (/^pendiente/.test(raw)) return "pendiente";
    if (/^(?:negativ|no (?:reactiv|detectad)|normal\b|ausen)/.test(raw)) return "negativo";
    if (/^(?:indeterminad|dudos|debil|indicios|trazas)/.test(raw)) return "dudoso";
    if (/^(?:positiv|reactiv|detectad|presen|\+)/.test(raw)) return "positivo";
    if (e.titer) {
      if (/^</.test(raw)) return "negativo";
      const cut = e.titerLimit || TITER_CUT[e.key];
      return cut ? e.titer >= cut ? "positivo" : "negativo" : "sinref";
    }
    if (e.abnormal === "high") return "positivo";
    if (e.abnormal === "normal" || e.abnormal === "low") return "negativo";
    return "sinref";
  }
  var known = (items) => items.filter((e) => e.section === "autoinmunidad" && ANTIBODIES[e.key] && !e.historical);
  var shown = (e) => e.raw + (e.unit ? " " + e.unit : "");
  function autoAssociations(items) {
    return known(items).filter((e) => autoState(e) === "positivo").map((e) => ({ label: e.name + ": " + shown(e), association: ANTIBODIES[e.key].main.replace(/[.…]?$/, ".") }));
  }
  function autoReview(items) {
    const uniq = (l) => [...new Set(l)];
    const all = known(items).map((e) => ({ e, state: autoState(e) })), pos = all.filter((x) => x.state === "positivo");
    const labs = (list = []) => uniq(list.map(([k, dir]) => items.find((e) => e.key === k && !e.historical && e.abnormal === dir && e.section !== "orina_sistema" && !/%/.test(e.section === "hemograma" ? e.unit || "" : ""))).filter(Boolean).map((e) => e.name + " " + shown(e) + (e.abnormal === "low" ? " ↓" : " ↑")));
    const antibodies = pos.map(({ e }) => {
      const a = ANTIBODIES[e.key];
      return {
        item: e,
        name: e.name,
        value: shown(e),
        high: e.abnormal === "high",
        main: a.main,
        note: a.note || "",
        patterns: e.key === "ana" ? anaPattern(e.raw) : [],
        rows: a.rows.map(([d, pct, , label]) => ({ label: label || DISEASES[d].name, pct }))
      };
    });
    const found = /* @__PURE__ */ new Map();
    for (const { e } of pos) {
      const seen = /* @__PURE__ */ new Set();
      for (const [d, , w] of ANTIBODIES[e.key].rows) {
        if (!d || seen.has(d)) continue;
        seen.add(d);
        const f = found.get(d) || { weight: 0, chars: 0, keys: /* @__PURE__ */ new Set() };
        if (!f.keys.has(e.key)) {
          f.keys.add(e.key);
          f.weight += w;
          if (w === 2) f.chars++;
        }
        found.set(d, f);
      }
    }
    const names = (x) => x.e.name + (x.e.titer ? " 1/" + x.e.titer : "");
    const diseases = [...found].filter(([, f]) => f.chars).sort((a, b) => b[1].chars - a[1].chars || b[1].weight - a[1].weight).map(([id, f]) => {
      const d = DISEASES[id], core = new Set(d.core.flat());
      const rest = (s) => uniq(all.filter((x) => x.state === s && core.has(x.e.key) && !f.keys.has(x.e.key)).map(names));
      const missing = d.core.filter((g) => !g.some((k) => all.some((x) => x.e.key === k))).map((g) => AUTO_NAMES[g[0]] || g[0]);
      return {
        name: d.name,
        count: f.keys.size,
        positive: uniq(pos.filter((x) => f.keys.has(x.e.key)).map(names)),
        clinic: d.clinic || "",
        also: d.also || "",
        labs: labs(d.labs),
        negative: rest("negativo"),
        doubtful: rest("dudoso"),
        pending: rest("pendiente"),
        unrated: rest("sinref"),
        missing
      };
    });
    const weak = [...found].filter(([, f]) => !f.chars).map(([id, f]) => ({ name: DISEASES[id].name, by: uniq(pos.filter((x) => f.keys.has(x.e.key)).map((x) => x.e.name)) }));
    return {
      antibodies,
      diseases,
      weak,
      doubtful: uniq(all.filter((x) => x.state === "dudoso").map((x) => x.e.name)),
      unrated: uniq(all.filter((x) => x.state === "sinref").map((x) => x.e.name + " " + shown(x.e))),
      sources: AUTO_SOURCES
    };
  }
  var AUTO_NAMES = {};

  // ../src/analiticas/monoclonal.ts
  var MONO_SOURCES = [
    ["Criterios diagnósticos de mieloma, mieloma quiescente y GMSI. Lancet Oncol 2014", "https://pubmed.ncbi.nlm.nih.gov/25439696/"],
    ["Criterios de mieloma y GMSI, tabla de acceso libre. Am J Hematol 2016", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4715763/table/T1"],
    ["Cociente de cadenas ligeras libres y riesgo de progresión de la GMSI. Blood 2005", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1895159"],
    ["Seguimiento a largo plazo de la GMSI (IgM y no IgM). N Engl J Med 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5852672"],
    ["GMSI de cadenas ligeras: prevalencia y progresión. Lancet 2010", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2904571"],
    ["Intervalos de cadenas ligeras libres en la enfermedad renal crónica (iStopMM). Blood Cancer J 2022", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9470548"]
  ];
  var kl = (s) => s.split("|").flatMap((a) => a.includes("lambda") && !a.includes("kappa") ? [a, a.replace("lambda", "λ")] : a.includes("kappa") ? [a, a.replace("kappa", "κ").replace("lambda", "λ")] : [a]).join("|");
  var chain = (c, where) => [`cadenas ligeras libres ${c}`, `cadenas ligeras libres de ${c}`, `cadenas ligeras ${c} libres`, `cadena ligera libre ${c}`, `cadena ligera ${c} libre`, `cadenas ${c} libres`, `cadenas libres ${c}`, `${c} libres`, `${c} libre`].map((a) => a + where).join("|");
  var MONO_DEF = [
    ["cm", "Componente monoclonal", "componente monoclonal", "proteinograma", "componente monoclonal|pico monoclonal|banda monoclonal|proteina monoclonal|paraproteina|componente m|pico m"],
    ["cm_orina", "Componente monoclonal en orina", "componente monoclonal en orina", "orina_bioq", "componente monoclonal en orina|componente monoclonal orina|proteina de bence-jones|proteina de bence jones|proteinuria de bence-jones|proteinuria de bence jones|bence-jones|bence jones"],
    ["inmunofijacion", "Inmunofijación", "inmunofijación", "proteinograma", "inmunofijacion en suero|inmunofijacion serica|inmunofijacion de proteinas en suero|inmunofijacion de proteinas|inmunofijacion"],
    ["inmunofijacion_orina", "Inmunofijación en orina", "inmunofijación en orina", "orina_bioq", "inmunofijacion en orina|inmunofijacion de orina|inmunofijacion orina|inmunofijacion de proteinas en orina"],
    ["igg", "IgG", "IgG", "proteinograma", "inmunoglobulina g|inmunoglobulinas g|igg total|igg"],
    ["iga", "IgA", "IgA", "proteinograma", "inmunoglobulina a|inmunoglobulinas a|iga total|iga"],
    ["igm", "IgM", "IgM", "proteinograma", "inmunoglobulina m|inmunoglobulinas m|igm total|igm"],
    ["kappa_libre", "Cadenas kappa libres", "kappa libre", "proteinograma", kl(chain("kappa", " en suero") + "|" + chain("kappa", ""))],
    ["lambda_libre", "Cadenas lambda libres", "lambda libre", "proteinograma", kl(chain("lambda", " en suero") + "|" + chain("lambda", ""))],
    ["kappa_libre_orina", "Cadenas kappa libres en orina", "kappa libre en orina", "orina_bioq", kl(chain("kappa", " en orina"))],
    ["lambda_libre_orina", "Cadenas lambda libres en orina", "lambda libre en orina", "orina_bioq", kl(chain("lambda", " en orina"))],
    ["cociente_kl", "Cociente kappa/lambda", "cociente kappa/lambda", "proteinograma", kl(["relacion", "cociente", "ratio", "indice"].flatMap((w) => ["kappa libre / lambda libre", "kappa libre/lambda libre", "kappa/lambda libres", "kappa/lambda libre", "kappa / lambda", "kappa/lambda"].map((x) => w + " " + x)).join("|") + "|kappa/lambda")],
    ["b2micro", "Beta-2 microglobulina", "beta-2 microglobulina", "bioquimica", "beta-2-microglobulina|beta-2 microglobulina|beta 2 microglobulina|beta2 microglobulina|beta2-microglobulina|b2-microglobulina|b2 microglobulina|β2-microglobulina|β2 microglobulina"]
  ];
  var MONO_KEYS = new Set(MONO_DEF.map((d) => d[0]));
  function monoAliasOk(key, alias, norm) {
    if (key !== "igg" && key !== "iga" && key !== "igm") return true;
    const rest = norm.slice(alias.length).replace(/^\s*(?:\((?:suero|ig[gam])\)|en suero|seric[ao])/, "").trim();
    return !rest || /^[:=*\s(]*(?:pendiente|(?:mg\/dl|g\/l)|[<>]?\s*\d[\d.,]*\s*\*?\s*(?:mg\/dl|g\/l)\b)/.test(rest);
  }
  var monoText = (s) => s.replace(/^[\s:=*–—-]+/, "").replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim();
  var monoNumeric = (tail) => /^[\s:=*–—-]*(?:\([^()\d]{1,12}\)\s*)?(?:(?:ig\s?[gamde]|kappa|lambda|κ|λ|s[eé]ric[oa]|en suero|en orina|total|\d(?=\s*:))[\s:/*-]*)*[<>≤≥]?\s*\d+(?:[.,]\d+)?\s*\*?\s*(?:%|m?g\s*\/)/i.test(tail);
  var n = (x, d = 1) => displayNum(x, d);
  var unitOf = (e) => clean(e.unit || "").replace(/\s/g, "");
  var convert = (e, f) => {
    const k = e && Number.isFinite(e.num) ? f[unitOf(e)] : void 0;
    return k === void 0 ? null : e.num * k;
  };
  var GDL = { "g/dl": 1, "g/l": 0.1, "mg/dl": 1e-3 };
  var MGL = { "mg/l": 1, "mg/dl": 10, "g/l": 1e3 };
  var DAY = { "g/24h": 1, "g/24horas": 1, "g/dia": 1, "g/d": 1, "mg/24h": 1e-3, "mg/24horas": 1e-3, "mg/dia": 1e-3, "mg/d": 1e-3 };
  var MONO = /monoclonal|biclonal|paraprote/i;
  function monoStatement(text, fixation = false) {
    let seen = null, gdl2 = null;
    const heavy = /* @__PURE__ */ new Set(), light = /* @__PURE__ */ new Set();
    for (const raw of String(text || "").split(/\n|;|\.(?!\d)|,\s+(?=(?:sin|no)\b)/)) {
      const c = clean(raw).replace(/\bno (?:se puede )?cuantifica\w*/g, "trazas");
      if (!c) continue;
      const types = /\big\s?[gamde]\b.{0,12}(?:kappa|lambda|κ|λ)|cadenas? ligeras?/.test(c);
      if (!MONO.test(c) && !(fixation && (types || /negativ|\bno se\b|ausen|normal|sin /.test(c))) && !/\b(?:banda|pico)\b.{0,30}\big\s?[gamde]\b/.test(c)) continue;
      const no = /\b(?:no se \w+|no (?:hay|existen?|presenta|contiene)|sin|ausencia de|ausentes?|negativ[oa]s?|descartad[oa])\b/.test(c) || fixation && !types && /\bnormal\b/.test(c) || /\bpoliclonal/.test(c) && !MONO.test(c);
      const maybe = /\b(?:posibles?|probables?|sospech\w+|sugestiv\w+|sugier\w+|descartar|valorar|recomienda\w*|dudos\w+|confirmar)\b/.test(c);
      const here = maybe ? "duda" : no ? "no" : "si";
      if (here === "no") {
        seen = seen || "no";
        continue;
      }
      if (here === "si") seen = "si";
      else if (seen !== "si") seen = "duda";
      for (const m of c.matchAll(/\big\s?([gamde])\b/g)) heavy.add(m[1].toUpperCase());
      if (/kappa|κ/.test(c)) light.add("kappa");
      if (/lambda|λ/.test(c)) light.add("lambda");
      const q = c.match(/(\d+(?:[.,]\d+)?)\s*(g\/dl|g\/l)/);
      if (q && here === "si") {
        const v = Number(q[1].replace(",", ".")) * (q[2] === "g/l" ? 0.1 : 1);
        gdl2 = Math.max(gdl2 || 0, v);
      }
    }
    return { seen, heavy: [...heavy], light: [...light], gdl: gdl2 };
  }
  var PLAIN_RATIO = [0.26, 1.65];
  function renalRatio(fg) {
    return fg >= 60 ? PLAIN_RATIO : fg >= 45 ? [0.46, 2.62] : fg >= 30 ? [0.48, 3.38] : [0.54, 3.3];
  }
  var RISK = ["≈5 %", "≈21 %", "≈37 %", "≈58 %"];
  var RISK_NAMES = ["bajo", "intermedio-bajo", "intermedio-alto", "alto"];
  function monoclonalReview(items, texts = {}) {
    const none = { fluids: [], sources: MONO_SOURCES }, now = items.filter((e) => !e.historical);
    const get = (k2, section) => now.find((e) => e.key === k2 && (!section || e.section === section) && Number.isFinite(e.num));
    const prot = convert(get("proteinas", "bioquimica"), GDL);
    const cms = now.filter((e) => e.key === "cm" && Number.isFinite(e.num)), values = cms.map((e) => unitOf(e) === "%" ? prot === null ? null : prot * e.num / 100 : convert(e, GDL)).filter((v) => v !== null);
    const st = monoStatement([texts.proteinograma || "", ...now.filter((e) => e.key === "cm" && (e.qualitative || e.num > 0 && !/[<≤]/.test(e.raw))).map((e) => e.line)].join("\n"));
    const fixItems = now.filter((e) => e.key === "inmunofijacion"), fix = monoStatement(fixItems.map((e) => e.raw).join("\n"), true);
    const positive = cms.some((e) => e.num > 0 && !/[<≤]/.test(e.raw));
    const seen = positive || st.seen === "si" || fix.seen === "si" ? "si" : fix.seen === "no" || cms.length ? "no" : st.seen || fix.seen;
    const cmV = seen !== "si" ? null : values.some((v) => v > 0) ? Math.max(...values) : st.gdl ?? fix.gdl;
    const pick = (k2) => fix[k2].length ? fix[k2] : st[k2];
    const heavy = seen === "si" ? pick("heavy") : [], light = seen === "si" ? pick("light") : [];
    const lightOnly = seen === "si" && !heavy.length && light.length > 0 && fix.seen === "si";
    const kItem = get("kappa_libre"), lItem = get("lambda_libre"), k = convert(kItem, MGL), l = convert(lItem, MGL);
    const rItem = now.find((e) => e.key === "cociente_kl" && Number.isFinite(e.num) && !(e.range && e.range.low >= 1));
    const ratio = rItem ? rItem.num : k !== null && l !== null && l > 0 ? k / l : null;
    const fgItem = get("fg", "bioquimica"), fg = fgItem ? /[<≤]/.test(fgItem.raw) ? fgItem.num * 0.999 : fgItem.num : null;
    const out = (v, r) => v < r[0] || v > r[1];
    const abnormal = ratio !== null && out(ratio, PLAIN_RATIO), renalRange = fg === null ? PLAIN_RATIO : renalRatio(fg), byKidney = abnormal && !out(ratio, renalRange);
    const involved = ratio === null || !abnormal ? null : ratio > 1 ? "kappa" : "lambda", invItem = involved === "kappa" ? kItem : lItem, invConc = involved === "kappa" ? k : l;
    const invRatio = ratio !== null && ratio > 0 ? ratio > 1 ? ratio : 1 / ratio : null, extreme = abnormal && invRatio !== null && invRatio >= 100;
    const biomarker = extreme && invConc !== null && invConc >= 100;
    const uItem = now.find((e) => e.key === "cm_orina"), urine = uItem ? convert(uItem, DAY) : null;
    const uFix = monoStatement(now.filter((e) => e.key === "inmunofijacion_orina").map((e) => e.raw).join("\n"), true);
    const urineSeen = urine !== null && urine > 0 || !!uItem && (/^(?:positiv|detectad|\+)/i.test(uItem.raw) || Number.isFinite(uItem.num) && uItem.num > 0) || uFix.seen === "si";
    const urineHigh = urine !== null && urine >= 0.5;
    if (seen !== "si" && seen !== "duda" && !abnormal && !urineSeen) return none;
    const o = { id: "cm", title: "Componente monoclonal", conclusions: [], findings: [], missing: [], limits: [] };
    const say = (title, detail = "") => {
      o.conclusions.push({ title, detail });
    }, find = (text, altered) => {
      o.findings.push({ text, altered });
    };
    const caItem = get("calcio_corr", "bioquimica") || get("calcio", "bioquimica"), ca = convert(caItem, { "mg/dl": 1, "mmol/l": 4.008 });
    const crItem = get("creatinina", "bioquimica"), cr = convert(crItem, { "mg/dl": 1, "umol/l": 1 / 88.4 });
    const hbItem = get("hb", "hemograma"), hb = convert(hbItem, { "g/dl": 1, "g/l": 0.1, "": 1 }), hbLow = hbItem?.range && hbItem.range.low > 0 ? hbItem.range.low * (unitOf(hbItem) === "g/l" ? 0.1 : 1) : null;
    const anemia = hb !== null && (hb < 10 || hbLow !== null && hb < hbLow - 2);
    const crab = [ca !== null && ca > 11 && "calcio " + n(ca) + " mg/dL", (cr !== null && cr > 2 || fg !== null && fg < 40) && (cr !== null && cr > 2 ? "creatinina " + n(cr) + " mg/dL" : "filtrado " + n(fg, 0) + " mL/min"), anemia && "Hb " + n(hb) + " g/dL"].filter(Boolean);
    const crabKnown = ca !== null && (cr !== null || fg !== null) && hb !== null;
    const isM = heavy.length === 1 && heavy[0] === "M", high = cmV !== null && cmV >= 3, bi = heavy.length > 1;
    const type = (heavy.length ? heavy.map((h) => "Ig" + h).join(" + ") : lightOnly ? "Cadenas ligeras" : "") + (light.length ? " " + light.join(" + ") : "");
    if (seen === "si") find([type || "Componente monoclonal", cmV !== null ? n(cmV, 2) + " g/dL" : ""].filter(Boolean).join(" "), true);
    if (ratio !== null) find("κ/λ " + n(ratio, 2) + (byKidney ? " (normal para su filtrado)" : ""), abnormal && !byKidney);
    if (invItem && invItem.abnormal === "high") find("Cadena " + involved + " " + n(invConc ?? invItem.num, 0) + (invConc !== null ? " mg/L" : ""), true);
    if (urine !== null) find("Componente en orina " + n(urine, 2) + " g/24 h", urine > 0);
    else if (urineSeen) find("Componente en orina", true);
    for (const x of crab) find(x.charAt(0).toUpperCase() + x.slice(1), true);
    const low = ["igg", "iga", "igm"].filter((x) => !heavy.includes(x.slice(2).toUpperCase()) && get(x)?.abnormal === "low").map((x) => "Ig" + x.slice(2).toUpperCase());
    if (seen === "si" && heavy.length && low.length) find("Inmunoparesia: " + low.join(" e ") + (low.length > 1 ? " bajas" : " baja"), true);
    const harm = crab.length ? "Aquí hay " + crab.join(", ") + ": cuenta si no tiene otra causa." : "";
    const intact = seen === "si" && !lightOnly, small = intact && cmV !== null && !high && !urineHigh && !biomarker;
    if (biomarker) say("Sugiere mieloma activo", "Cadena ligera implicada/no implicada ≥100, con la implicada ≥100 mg/L. Basta como criterio si la médula tiene ≥10 % de plasmáticas clonales, aunque no haya daño orgánico.");
    else if (extreme) say("Cociente de cadenas ligeras ≥100", "Orienta a mieloma activo si la cadena implicada llega a 100 mg/L.");
    if (intact) {
      if (isM) {
        if (high) say("Sugiere macroglobulinemia de Waldenström", "IgM ≥3 g/dL: fuera del rango de GMSI. Lo define la infiltración linfoplasmocitaria de la médula; el mieloma IgM es raro.");
        else if (anemia) say("IgM con anemia: puede no ser una GMSI", "La anemia, la hiperviscosidad, las adenopatías o la visceromegalia orientan a macroglobulinemia de Waldenström. " + harm);
        else if (small) say("Compatible con GMSI IgM", "Si no hay anemia, síntomas B, hiperviscosidad, adenopatías ni visceromegalia, y la médula tiene <10 % de infiltración. Progresa ≈2 % al año los primeros 10 años y ≈1 % después, sobre todo a Waldenström." + (harm ? " " + harm : ""));
      } else if (high || urineHigh) {
        if (!biomarker) say(crab.length ? "Sugiere mieloma activo" : "Por encima del rango de GMSI: sugiere mieloma", (high ? "Componente ≥3 g/dL en suero" : "Componente ≥0,5 g/24 h en orina") + ". " + (harm || "Quiescente si no hay daño orgánico, lesiones óseas ni biomarcadores."));
      } else if (small) {
        if (crab.length) say("Componente <3 g/dL con posible daño orgánico", harm + " Si se debe al componente, no es una GMSI: sugiere mieloma, amiloidosis AL u otra gammapatía con repercusión.");
        else say("Compatible con GMSI", "Si no hay lesiones óseas ni daño orgánico y la médula tiene <10 % de plasmáticas clonales. Progresa ≈1 % al año, sobre todo a mieloma.");
      }
      if (cmV === null && !isM && !urineHigh && !biomarker || cmV === null && isM) say("Componente monoclonal sin cuantificar", (harm ? harm + " " : "") + "Sin la cifra en g/dL no se distingue el rango de GMSI (<3) del de mieloma o Waldenström.");
      if (heavy.some((h) => h === "D" || h === "E")) say("Tipo Ig" + heavy.filter((h) => h === "D" || h === "E").join(" e Ig"), "Rara vez es una GMSI: suele corresponder a mieloma o amiloidosis AL.");
    } else if (seen === "duda") say("Posible componente monoclonal, sin confirmar", "La inmunofijación lo confirma y dice de qué tipo es.");
    const factors = [["componente ≥1,5 g/dL", cmV === null ? null : cmV >= 1.5], ["tipo distinto de IgG", heavy.length ? bi || heavy[0] !== "G" : null], ["cociente κ/λ alterado", ratio === null || byKidney ? null : abnormal]];
    const yes = factors.filter((f) => f[1]).length, open = factors.filter((f) => f[1] === null).length;
    const risk = small && !crab.length && !heavy.some((h) => h === "D" || h === "E");
    if (risk) {
      const which = factors.filter((f) => f[1]).map((f) => f[0]).join(", ");
      if (!open) say("Riesgo " + RISK_NAMES[yes] + " de progresión: " + RISK[yes] + " a 20 años", yes ? (yes === 1 ? "Factor: " : "Factores: ") + which + "." : "Ningún factor: componente <1,5 g/dL, IgG y cociente κ/λ normal.");
      else say("Riesgo de progresión: " + yes + " de 3 factores, " + (open === 1 ? "falta 1 dato" : "faltan " + open + " datos"), "Entre " + RISK[yes] + " y " + RISK[yes + open] + " a 20 años." + (which ? " " + (yes === 1 ? "Factor: " : "Factores: ") + which + "." : ""));
    }
    if (!intact && abnormal && !biomarker && seen !== "duda") {
      if (byKidney) say("Cociente κ/λ explicable por la función renal", "Con filtrado " + n(fg, 0) + " mL/min se admite entre " + n(renalRange[0], 2) + " y " + n(renalRange[1], 2) + ".");
      else if (crab.length || urineHigh) say("Exceso de cadenas ligeras " + involved + ": sugiere mieloma de cadenas ligeras", [urineHigh && "Componente ≥0,5 g/24 h en orina.", harm, "También amiloidosis AL."].filter(Boolean).join(" "));
      else if (invItem && invItem.abnormal !== "high" && invItem.range) say("Cociente κ/λ alterado sin cadena " + involved + " alta", "No cumple el patrón de GMSI de cadenas ligeras.");
      else if (seen === "no" || lightOnly) say("Compatible con GMSI de cadenas ligeras", "Exceso de cadenas " + involved + " sin cadena pesada. Exige además <0,5 g/24 h en orina, <10 % de plasmáticas clonales en médula y ausencia de daño orgánico. Progresa ≈0,3 % al año.");
      else say("Exceso de cadenas ligeras " + involved, "Con inmunofijación negativa sugiere GMSI de cadenas ligeras; si es positiva, acompaña al componente monoclonal.");
    } else if (lightOnly && !abnormal && !biomarker) say("Componente de cadenas ligeras", "Mieloma de cadenas ligeras, amiloidosis AL o GMSI de cadenas ligeras: lo orienta el cociente κ/λ libre.");
    if (!o.conclusions.length) say("Cadenas ligeras monoclonales en orina", "Mieloma, amiloidosis AL, Waldenström o GMSI.");
    if (seen === "si" && !lightOnly && cmV === null) o.missing.push("cuantificación del componente en g/dL");
    if (!heavy.length && !lightOnly && fix.seen !== "no") o.missing.push("inmunofijación en suero");
    if (ratio === null) o.missing.push("cadenas ligeras libres en suero");
    if (hb === null) o.missing.push("hemoglobina");
    if (ca === null) o.missing.push("calcio");
    if (cr === null && fg === null) o.missing.push("creatinina");
    if (urine === null) o.missing.push("componente en orina de 24 h");
    if (byKidney && intact) o.limits.push("El cociente κ/λ puede deberse a la función renal: con su filtrado se admite entre " + n(renalRange[0], 2) + " y " + n(renalRange[1], 2) + ".");
    o.limits.push("Aunque el componente sea pequeño, con albuminuria, insuficiencia cardiaca, neuropatía o macroglosia puede tratarse de amiloidosis AL u otra gammapatía con repercusión.");
    const cell = (text, hit = false) => ({ text, hit }), harmed = crab.length ? "Posible" : crabKnown ? "No en sangre" : "—";
    const main = isM ? {
      head: ["Dato", "Paciente", "GMSI IgM", "Waldenström asintomático", "Waldenström sintomático"],
      note: "Progresión de la GMSI IgM: ≈2 % al año los primeros 10 años y ≈1 % después.",
      rows: [
        { name: "IgM monoclonal g/dL", patient: cmV === null ? "—" : n(cmV, 2), cells: [cell("<3", cmV !== null && !high), cell("Cualquiera; ≥3 ya no es GMSI", high), cell("Cualquiera")] },
        { name: "Infiltración de la médula", patient: "—", cells: [cell("<10 %"), cell("≥10 %"), cell("≥10 %")] },
        { name: "Repercusión", patient: anemia ? "Anemia" : hb !== null ? "Sin anemia" : "—", cells: [cell("No"), cell("No"), cell("Anemia, hiperviscosidad, adenopatías, visceromegalia, síntomas B", anemia)] }
      ]
    } : {
      head: ["Dato", "Paciente", intact ? "GMSI" : "GMSI de cadenas ligeras", "Mieloma quiescente", "Mieloma activo"],
      note: "Daño orgánico: calcio >11 mg/dL, creatinina >2 mg/dL o aclaramiento <40 mL/min, Hb <10 g/dL o 2 g/dL por debajo del límite, o lesiones óseas líticas. También es activo con ≥60 % de plasmáticas en médula o más de una lesión focal ≥5 mm en la resonancia. " + (intact ? "Progresión de la GMSI no IgM: ≈1 % al año." : "Progresión de la GMSI de cadenas ligeras: ≈0,3 % al año."),
      rows: [
        ...intact ? [{ name: "Componente en suero g/dL", patient: cmV === null ? "—" : n(cmV, 2), cells: [cell("<3", cmV !== null && !high), cell("≥3 (o los otros criterios)", high), cell("Cualquiera")] }] : [],
        { name: "Componente en orina g/24 h", patient: urine === null ? "—" : n(urine, 2), cells: [cell("<0,5", urine !== null && !urineHigh), cell("≥0,5 (o los otros criterios)", urineHigh), cell("Cualquiera")] },
        { name: "Plasmáticas clonales en médula", patient: "—", cells: [cell("<10 %"), cell("10–59 %"), cell("≥10 % o plasmocitoma")] },
        { name: "Daño orgánico", patient: harmed, cells: [cell("No"), cell("No"), cell("Sí, o un biomarcador", crab.length > 0)] },
        { name: "Cadena implicada/no implicada", patient: invRatio === null ? "—" : n(invRatio, invRatio < 10 ? 1 : 0), cells: [cell("<100", invRatio !== null && !extreme), cell("<100", invRatio !== null && !extreme), cell("≥100, con la implicada ≥100 mg/L", biomarker)] }
      ]
    };
    o.table = main;
    o.tables = [main];
    if (small) o.tables.push({ head: ["Riesgo de la GMSI", "Paciente", "Suma un factor si"], note: "", rows: [
      { name: "Componente g/dL", patient: n(cmV, 2), cells: [cell("≥1,5", cmV >= 1.5)] },
      { name: "Tipo", patient: heavy.map((h) => "Ig" + h).join(" + ") || "—", cells: [cell("No es IgG (IgA, IgM, biclonal)", !!factors[1][1])] },
      { name: "Cociente κ/λ", patient: ratio === null ? "—" : n(ratio, 2), cells: [cell("<0,26 o >1,65", !!factors[2][1])] }
    ] }, { head: ["A 20 años", "Paciente", "0 factores", "1 factor", "2 factores", "3 factores"], note: "Teniendo en cuenta la mortalidad por otras causas, el riesgo a 20 años baja a ≈2, 10, 18 y 27 %.", rows: [
      { name: "Progresión", patient: open ? yes + " de 3, faltan datos" : yes + " de 3", cells: RISK.map((r, i) => cell(r, !open && i === yes)) }
    ] });
    return { fluids: [o], sources: MONO_SOURCES };
  }

  // ../src/analiticas/valor.ts
  function detectRange(rest) {
    const reg = /(?:\(|\[|\bref(?:erencia)?\s*[:=]?\s*|\brango\s*[:=]?\s*)(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|\ba\b)\s*(-?\d+(?:[.,]\d+)?)(?:\)|\])?/i;
    const match = rest.match(reg);
    if (!match) return null;
    const low = numberOf(match[1]), high = numberOf(match[2]);
    return Number.isFinite(low) && Number.isFinite(high) && low <= high ? { low, high, text: match[0] } : null;
  }
  var BARE_RANGE = /(?:^|\s)(-?\d+(?:[.,]\d+)?)\s*[-–—]\s*(-?\d+(?:[.,]\d+)?)(?=\s|$)(?![-\/]\d)/;
  var LIMIT_RANGE = /(?:[(\[]\s*|\bref(?:erencia)?\s*[:=]?\s*)([<>≤≥])\s*=?\s*(\d+(?:[.,]\d+)*)\s*[)\]]?/i;
  var BARE_LIMIT = /^([a-zµμ%°][^\s<>≤≥]*(?:\s+[a-z*][^\s<>≤≥]*)*\s+)([<>≤≥])\s*=?\s*(\d+(?:[.,]\d+)*)\s*$/i;
  var FLAG_RE = /(?:^|\s)(HH|LL|H|L|\*{1,3})(?=\s|$)/;
  function extractValue(line) {
    const m = line.match(/(?:^|\s|[:=\[])([<>]?\s*-?\d+(?:[.,]\d+)*)(?=\s|$|[%µuUI/\(\[*]|[,.;](?=\s|$)|(?:[mnpfkμ]?(?:g|mol|eq|osm|kat)|mm|fl|seg|s|x\s?10)(?![a-z]))/i);
    if (!m) return null;
    let n4 = numberOf(m[1]);
    if (!Number.isFinite(n4)) return null;
    const prefix = line.slice(0, m.index);
    let after = line.slice(m.index + m[0].length).trim();
    let rest0 = "";
    const cut = after.match(/^(?:[^\s\d,.;]{0,12}(?:\/[^\s,;]{1,14})?)?[,.;]\s+(?=[A-Za-zÁÉÍÓÚáéíóúñ])/);
    if (cut) {
      rest0 = after.slice(cut[0].length);
      after = cut[0].replace(/[,.;]\s+$/, "");
    }
    const arrow = after.match(/^[^\d]{0,14}(?:-+>|→|=>)\s*([<>]?\d[\d.,]*)/);
    after = after.replace(/[(\[]\s*(?:previ[oa]|anterior|ant\.)[^)\]]*[)\]]/i, " ").replace(/\(\s*(?:el\s+)?(?:\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}-\d{1,2}-\d{4})\s*\)\s*$|\s+el\s+\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s*$/i, "").replace(/\b(?:v\.?\s?[rn]\b\.?|valor(?:es)?\s+(?:de\s+)?(?:ref\S*|normal(?:es)?)|(?:intervalo|rango)(?:\s+de\s+ref\S*)?|normal|ref\S*)\s*:?\s*(?=[<>≤≥]?\s*\d|hasta|desde)/i, "").replace(/(\d)\s+a\s+(?=\d)/i, "$1 - ").replace(/\bhasta\s+(?=\d)/i, "<").replace(/\bdesde\s+(?=\d)/i, ">").trim();
    const more = after.match(/^((?:[<>]?-?\d+(?:[.,]\d+)?[*HL]?\s+)+)(?=[a-zµμ%])/i);
    const several = more && !/^10\s/.test(more[1]) ? more[1].trim() : "";
    let ref = detectRange(after), limit = null;
    if (!ref) {
      const pr = prefix.match(/[(\[]\s*(-?\d+(?:[.,]\d+)?)\s*[-–—]\s*(-?\d+(?:[.,]\d+)?)\s*[)\]]\s*$/);
      if (pr) {
        const low = numberOf(pr[1]), high = numberOf(pr[2]);
        if (Number.isFinite(low) && Number.isFinite(high) && low <= high) ref = { low, high, text: "" };
      }
    }
    if (!ref) {
      const b = after.match(BARE_RANGE);
      if (b) {
        const low = numberOf(b[1]), high = numberOf(b[2]);
        if (Number.isFinite(low) && Number.isFinite(high) && low <= high) ref = { low, high, text: b[0].trim() };
      }
    }
    if (!ref) {
      const l = after.match(LIMIT_RANGE);
      if (l && Number.isFinite(numberOf(l[2]))) limit = { op: /[<≤]/.test(l[1]) ? "<" : ">", value: numberOf(l[2]), text: l[0] };
    }
    if (!ref && !limit) {
      const b = after.match(BARE_LIMIT);
      if (b && !/\d\s*$/.test(b[1]) && Number.isFinite(numberOf(b[3]))) limit = { op: /[<≤]/.test(b[2]) ? "<" : ">", value: numberOf(b[3]), text: after.slice(b[1].length) };
    }
    let rest = after;
    if (ref && ref.text) rest = rest.replace(ref.text, " ");
    if (limit) rest = rest.replace(limit.text, " ");
    let flag = null;
    const fm = rest.replace(/\([^()]*\)/g, (x) => " ".repeat(x.length)).match(FLAG_RE);
    if (fm) {
      flag = fm[1];
      rest = rest.slice(0, fm.index) + " " + rest.slice(fm.index + fm[0].length);
    }
    let unit = rest.replace(/(?:\b(?:alto|bajo|elevado|disminuido|normal|anormal|critico|crítico)\b|[↑↓!])/gi, "").trim();
    let extra = "";
    const tailNums = unit.match(/^(.*?)((?:\s*\(?[<>]?-?\d+(?:[.,]\d+)?\)?)+)$/);
    if (tailNums && /\d/.test(tailNums[2]) && !/^(?:x\s*)?10\s*\^?$/i.test(tailNums[1].trim()) && !/[\/^]$/.test(tailNums[1].trim()) && (!tailNums[1].trim() || /[a-zµμ%]\s*$/i.test(tailNums[1]) && /\s$/.test(tailNums[1] + " ") && /^\s/.test(tailNums[2]))) {
      extra = tailNums[2].trim();
      unit = tailNums[1].trim();
    }
    if (!unit) {
      const pu = prefix.match(/\(([^()]{1,25})\)/);
      if (pu && !/\d+\s*[-–]/.test(pu[1])) unit = pu[1];
    }
    unit = unit.replace(/^\(?CKD-EPI\)?$/i, "").replace(/\s*\(?[<>]\s*[\d.,]+\)?/g, "").replace(/^\s*\(CKD-EPI\)\s*/i, "").replace(/^\s*en funci[oó]n de la alb[uú]mina\s*/i, "").replace(/^\s*\((?:CK|ALP)\)\s*/i, "").replace(/\s+Densidad\b.*$/i, "").replace(/\s+NEG(?:ATIVO)?\s*$/i, "").replace(/^[\s:=;]+|[;,\.\s]+$/g, "").replace(/^\[|\]$/g, "").replace(/\s+/g, " ").replace(/^(\S+) \1$/, "$1").slice(0, 44);
    const status = /\b(alto|elevado|high)\b|↑/.test(after) || flag === "H" || flag === "HH" ? "high" : /\b(bajo|disminuido|low)\b|↓/.test(after) || flag === "L" || flag === "LL" ? "low" : null;
    let abnormal = status;
    const comparator = (m[1].match(/^[<>]/) || [""])[0];
    if (!abnormal && ref) abnormal = n4 < ref.low ? "low" : n4 > ref.high ? "high" : "normal";
    if (!abnormal && limit) {
      if (limit.op === "<") abnormal = comparator === "<" && n4 <= limit.value ? "normal" : n4 > limit.value || n4 === limit.value && comparator === ">" ? "high" : comparator === ">" ? null : "normal";
      else abnormal = comparator === ">" && n4 >= limit.value ? "normal" : n4 < limit.value || n4 === limit.value && comparator === "<" ? "low" : comparator === "<" ? null : "normal";
    }
    if (!abnormal && (/\*\s*$/.test(prefix) || flag && flag.startsWith("*")) && /(?:^|\s)NEG(?:ATIVO)?\b/i.test(after) && n4 > 0) abnormal = "high";
    const critical = /\b(?:critico|valor de alarma|panic value)\b|!!/.test(clean(line));
    const out = { num: n4, raw: m[1].trim(), unit, range: ref ? { low: ref.low, high: ref.high } : limit && limit.op === "<" ? { low: 0, high: limit.value } : null, abnormal, critical };
    if (limit) out.limit = limit.op + " " + displayNum(limit.value, 4);
    if (flag) out.flag = flag;
    if (arrow) out.columns = arrow[1];
    if (rest0) out.rest = rest0;
    if (several && !extra) out.columns = several;
    if (extra) {
      if (ref || limit) out.previous = extra;
      else out.columns = extra;
    }
    return out;
  }
  function numericOrQualitative(tail) {
    const qual = tail.match(/^\s*\*{0,3}\s*(Negativ[oa]s?|Positiv[oa]s?|Normal(?!\s*:?\s*\d)|Trazas|Indicios|No detectad[oa]|Detectad[oa]|Indetectable)\b/i) || tail.match(/^\s*\*{0,3}\s*(\+{1,4})(?=\s|$)/);
    if (qual) return { num: NaN, raw: qual[1], unit: "", range: null, abnormal: null, qualitative: true };
    return extractValue(tail);
  }
  function explicitPending(line) {
    return /^(?:pendiente|en\s+estudio|en\s+proceso|en\s+curso|pendiente\s+de\s+resultado)\b/i.test(line.trim());
  }
  var THOUSANDS_KEYS = /* @__PURE__ */ new Set(["dimero_d", "ntprobnp", "bnp", "ferritina", "cpk", "ldh", "tg", "col_total", "b12", "troponina", "plaquetas", "leucocitos", "neutro", "linfo", "retic_abs", "fibrinogeno", "ast", "alt", "ggt", "alp", "amilasa", "lipasa", "glucosa", "urea", "psa", "ca125", "ca199", "cea", "igE", "ige", "pth", "haptoglobina", "paracetamol", "etanol"]);
  var DECIMAL3_KEYS = /* @__PURE__ */ new Set(["densidad", "ph", "ph_orina", "inr", "creatinina", "tsh", "ft4", "ft3", "pct", "hb", "lactato", "potasio", "magnesio", "fosforo", "calcio", "bili_total", "bili_directa", "vitd"]);
  function resolveThousands(key, val) {
    if (!/^[<>]?\s*-?\d{1,3}\.\d{3}$/.test(val.raw) || val.qualitative) return;
    const asThousands = Number(val.raw.replace(/[<>\s]/g, "").replace(".", ""));
    if (val.num === asThousands) return;
    if (/10\s*\^?\s*[39]|10[³⁹]|10e[39]/i.test(val.unit || "")) return "ambiguous";
    let thousands = THOUSANDS_KEYS.has(key) && !DECIMAL3_KEYS.has(key);
    const r = val.range;
    if (r && Number.isFinite(r.high) && r.high >= 100 && val.num < r.low / 50) thousands = true;
    if (r && Number.isFinite(r.high) && r.high < 10) thousands = false;
    if (!thousands) return;
    val.num = asThousands;
    if (r) val.abnormal = val.flag === "H" || val.flag === "HH" ? "high" : val.flag === "L" || val.flag === "LL" ? "low" : asThousands < r.low ? "low" : asThousands > r.high ? "high" : "normal";
  }
  var PLAUSIBLE = {
    hb: [[/^g\/dl$|^$/, 2, 25], [/^g\/l$/, 20, 250], [/^mmol\/l$/, 0.6, 16]],
    hematocrito: [[/^%$|^$/, 5, 80]],
    vcm: [[/^fl$|^$/, 40, 150]],
    plaquetas: [[/10\^?3|10³|10\^?9|10⁹/, 0, 3e3], [/mm3|mm³|\/ul/, 0, 3e6]],
    leucocitos: [[/10\^?3|10³|10\^?9|10⁹/, 0, 500], [/mm3|mm³|\/ul/, 0, 5e5]],
    glucosa: [[/^mg\/dl$/, 10, 2e3], [/^mmol\/l$/, 0.5, 110]],
    creatinina: [[/^mg\/dl$/, 0.05, 30], [/^[uµ]mol\/l$/, 5, 2700]],
    urea: [[/^mg\/dl$/, 1, 600]],
    sodio: [[/^m(?:mol|eq)\/l$|^$/, 90, 200]],
    potasio: [[/^m(?:mol|eq)\/l$|^$/, 0.8, 12]],
    cloro: [[/^m(?:mol|eq)\/l$|^$/, 50, 160]],
    calcio: [[/^mg\/dl$/, 2, 25], [/^mmol\/l$/, 0.5, 6]],
    inr: [[/^$/, 0.3, 25]],
    ph: [[/^$/, 6.5, 8]]
  };
  function implausible(key, val) {
    if (!Number.isFinite(val.num) || val.qualitative) return "";
    const rules = PLAUSIBLE[key];
    if (!rules) return "";
    const u = clean(val.unit || "").replace(/\s/g, "");
    const rule = rules.find((r) => r[0].test(u));
    if (!rule) return "";
    return val.num < rule[1] || val.num > rule[2] ? "Valor poco verosímil para esta prueba (" + val.raw + (val.unit ? " " + val.unit : "") + "): comprueba el informe original" : "";
  }

  // ../src/analiticas/mas_pruebas.ts
  var MAS_DEF = [
    ["pth", "Hormona paratiroidea (PTH)", "PTH", "hormonas", "hormona paratiroidea intacta|hormona paratiroidea|paratohormona intacta|paratohormona|parathormona intacta|parathormona|pth intacta|pth-intacta|pth-i|pthi|ipth|pth"],
    ["prolactina", "Prolactina", "prolactina", "hormonas", "prolactina|prl"],
    ["fsh", "FSH", "FSH", "hormonas", "hormona foliculoestimulante|hormona foliculo estimulante|foliculotropina|fsh"],
    ["lh", "LH", "LH", "hormonas", "hormona luteinizante|lutropina|lh"],
    ["estradiol", "Estradiol", "estradiol", "hormonas", "17-beta-estradiol|17 beta estradiol|estradiol"],
    ["progesterona", "Progesterona", "progesterona", "hormonas", "progesterona"],
    ["testo_libre", "Testosterona libre", "testosterona libre", "hormonas", "testosterona libre calculada|testosterona libre"],
    ["testo", "Testosterona", "testosterona", "hormonas", "testosterona total|testosterona"],
    ["shbg", "SHBG", "SHBG", "hormonas", "globulina transportadora de hormonas sexuales|shbg"],
    ["dheas", "DHEA-S", "DHEA-S", "hormonas", "dehidroepiandrosterona sulfato|sulfato de dehidroepiandrosterona|dhea-sulfato|dhea sulfato|dhea-s|dheas"],
    ["oh17p", "17-OH-progesterona", "17-OH-progesterona", "hormonas", "17-hidroxiprogesterona|17 hidroxiprogesterona|17-oh-progesterona|17-oh progesterona|17 oh progesterona"],
    ["acth", "ACTH", "ACTH", "hormonas", "hormona adrenocorticotropa|adrenocorticotropina|corticotropina|acth"],
    ["aldosterona", "Aldosterona", "aldosterona", "hormonas", "aldosterona"],
    ["renina", "Renina", "renina", "hormonas", "actividad de renina plasmatica|concentracion de renina|renina directa|renina plasmatica|renina activa|renina"],
    ["gh", "GH", "GH", "hormonas", "hormona del crecimiento|hormona de crecimiento|somatotropina|gh"],
    ["igf1", "IGF-1", "IGF-1", "hormonas", "somatomedina c|igf-1|igf-i|igf1"],
    ["insulina", "Insulina", "insulina", "hormonas", "insulina basal|insulina"],
    ["tiroglobulina", "Tiroglobulina", "tiroglobulina", "hormonas", "tiroglobulina"],
    // Calcio iónico: nunca como «Ca» a secas. Los gasómetros lo escriben «Ca++», «iCa» o «cCa2+».
    ["calcio_ionico_ph", "Calcio iónico a pH 7,4", "calcio iónico a pH 7,4", "bioquimica", ["calcio ionico", "calcio ionizado", "calcio libre", "ca ionico", "ca++", "ca2+", "cca2+", "ica"].flatMap((a) => [" corregido a ph 7,4", " corregido a ph 7.4", " (ph 7,4)", " (ph 7.4)", " (7,4)", " (7.4)", " a ph 7,4", " a ph 7.4", " ph 7,4", " ph 7.4"].map((x) => a + x)).join("|") + "|ca++(7,4)|ca++(7.4)|cca2+(7.4)|ca2+(7.4)"],
    ["calcio_ionico", "Calcio iónico", "calcio iónico", "bioquimica", "calcio ionico|calcio ionizado|calcio libre|ca ionico|ca ionizado|cca2+|cca++|ca2+|ca++|ca²⁺|ica"],
    ["amonio", "Amonio", "amonio", "bioquimica", "amonio plasmatico|amonio en plasma|amonio|amoniaco|amonemia"],
    ["haptoglobina", "Haptoglobina", "haptoglobina", "bioquimica", "haptoglobina"],
    ["ceruloplasmina", "Ceruloplasmina", "ceruloplasmina", "bioquimica", "ceruloplasmina"],
    ["homocisteina", "Homocisteína", "homocisteína", "bioquimica", "homocisteina total|homocisteina"],
    ["cistatina", "Cistatina C", "cistatina C", "bioquimica", "cistatina c"],
    ["alfa1at", "Alfa-1 antitripsina", "alfa-1 antitripsina", "bioquimica", "alfa-1-antitripsina|alfa-1 antitripsina|alfa 1 antitripsina|alfa1-antitripsina|alfa1 antitripsina|α1-antitripsina"],
    ["prealbumina", "Prealbúmina", "prealbúmina", "bioquimica", "prealbumina|transtirretina"],
    ["eca", "Enzima convertidora de angiotensina (ECA)", "ECA", "bioquimica", "enzima convertidora de la angiotensina|enzima convertidora de angiotensina|enzima conversora de angiotensina|eca"],
    ["il6", "Interleucina 6", "IL-6", "bioquimica", "interleucina-6|interleucina 6|interleuquina-6|interleuquina 6|il-6|il 6|il6"],
    ["ige", "IgE total", "IgE", "proteinograma", "inmunoglobulina e total|inmunoglobulina e|ige total"],
    ["antitrombina", "Antitrombina", "antitrombina", "coagulacion", "actividad de antitrombina|antitrombina iii|antitrombina"],
    ["cohb", "Carboxihemoglobina", "COHb", "gasometria", "carboxihemoglobina|cohb|hbco|fcohb"],
    ["methb", "Metahemoglobina", "MetHb", "gasometria", "metahemoglobina|methb|fmethb"],
    ["digoxina", "Digoxina", "digoxina", "farmacos", "digoxinemia|digoxina"],
    ["litio", "Litio", "litio", "farmacos", "litemia|litio"],
    ["valproato", "Ácido valproico", "ácido valproico", "farmacos", "acido valproico|valproico|valproato"],
    ["fenitoina_libre", "Fenitoína libre", "fenitoína libre", "farmacos", "fenitoina libre"],
    ["fenitoina", "Fenitoína", "fenitoína", "farmacos", "fenitoina total|fenitoina|difenilhidantoina"],
    ["carbamazepina", "Carbamazepina", "carbamazepina", "farmacos", "carbamazepina|carbamacepina"],
    ["fenobarbital", "Fenobarbital", "fenobarbital", "farmacos", "fenobarbital"],
    ["levetiracetam", "Levetiracetam", "levetiracetam", "farmacos", "levetiracetam"],
    ["lamotrigina", "Lamotrigina", "lamotrigina", "farmacos", "lamotrigina"],
    ["lacosamida", "Lacosamida", "lacosamida", "farmacos", "lacosamida"],
    ["clozapina", "Clozapina", "clozapina", "farmacos", "clozapina"],
    ["teofilina", "Teofilina", "teofilina", "farmacos", "teofilina"],
    ["tacrolimus", "Tacrolimus", "tacrolimus", "farmacos", "tacrolimus|tacrolimo|fk506|fk-506"],
    ["ciclosporina", "Ciclosporina", "ciclosporina", "farmacos", "ciclosporina a|ciclosporina"],
    ["sirolimus", "Sirolimus", "sirolimus", "farmacos", "sirolimus"],
    ["everolimus", "Everolimus", "everolimus", "farmacos", "everolimus"],
    ["micofenolato", "Ácido micofenólico", "ácido micofenólico", "farmacos", "acido micofenolico|micofenolato"],
    ["metotrexato", "Metotrexato", "metotrexato", "farmacos", "metotrexato|metotrexate"],
    ["vancomicina", "Vancomicina", "vancomicina", "farmacos", "vancomicina"],
    ["gentamicina", "Gentamicina", "gentamicina", "farmacos", "gentamicina"],
    ["amikacina", "Amikacina", "amikacina", "farmacos", "amikacina"],
    ["tobramicina", "Tobramicina", "tobramicina", "farmacos", "tobramicina"],
    ["voriconazol", "Voriconazol", "voriconazol", "farmacos", "voriconazol"],
    ["antixa", "Actividad anti-Xa", "anti-Xa", "farmacos", "actividad anti-factor xa|actividad anti-xa|actividad antixa|anti-factor xa|anti factor xa|anti-xa|anti xa|antixa"],
    ["paracetamol", "Paracetamol", "paracetamol", "farmacos", "paracetamol|acetaminofeno"],
    ["salicilato", "Salicilatos", "salicilatos", "farmacos", "salicilatos|salicilato|acido salicilico"],
    ["etanol", "Etanol", "etanol", "farmacos", "alcohol etilico|alcoholemia|etanol"]
  ];
  var MAS_KEYS = new Set(MAS_DEF.map((d) => d[0]));
  var DRUG_KEYS = new Set(MAS_DEF.filter((d) => d[3] === "farmacos").map((d) => d[0]));
  function drugMoment(tail) {
    const m = tail.match(/^[\s,(:\-–]*(?:nivel(?:es)?\s+)?(?:en\s+|de\s+)?(valle|pico|predosis|pre-dosis|posdosis|postdosis|post-dosis|basal|aleatori[oa])\b[\s):]*/i);
    if (!m) return { moment: "", rest: tail };
    const w = clean(m[1]);
    return { moment: /^pre/.test(w) ? "predosis" : /^pos/.test(w) ? "posdosis" : w, rest: tail.slice(m[0].length) };
  }
  var isLevelUnit = (unit) => /^(?:[mnpuµμ]?g|[mnpuµμ]?mol|m?eq|[mµuμ]?(?:ui|iu|u))\s*\/\s*(?:d|m|µ|μ|u)?l\b/i.test(clean(unit));
  var FRACTIONS = [
    ["frac_albumina", /^(?:fraccion\s+)?albumina/],
    ["frac_alfa1", /^(?:fraccion\s+|globulinas?\s+)?(?:alfa|alpha|α)[ -]?1/],
    ["frac_alfa2", /^(?:fraccion\s+|globulinas?\s+)?(?:alfa|alpha|α)[ -]?2/],
    ["frac_beta1", /^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)[ -]?1/],
    ["frac_beta2", /^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)[ -]?2/],
    ["frac_beta", /^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)(?![ -]?\d)/],
    ["frac_gamma", /^(?:fraccion\s+|globulinas?\s+)?(?:gamma|γ)/],
    ["frac_ag", /^(?:cociente|relacion|ratio|indice)\s+(?:a\s*\/\s*g|albumina\s*\/\s*globulinas?)/]
  ];
  var FRACTION_NAMES = { frac_albumina: "albúmina", frac_alfa1: "alfa-1", frac_alfa2: "alfa-2", frac_beta1: "beta-1", frac_beta2: "beta-2", frac_beta: "beta", frac_gamma: "gamma", frac_ag: "cociente A/G" };
  var FRACTION_ORDER = Object.keys(FRACTION_NAMES);
  function proteinFraction(line, inside) {
    const src = line.replace(/^[\-•\s]+/, ""), norm = clean(src);
    const hit = FRACTIONS.find(([, re2]) => re2.test(norm));
    if (!hit) return null;
    const [key, re] = hit;
    let rest = norm.slice(norm.match(re)[0].length);
    const glob = /^[ -]*globulinas?/.test(rest);
    rest = rest.replace(/^[ -]*globulinas?/, "").replace(/^[\s:=]*(?:\(\s*%\s*\)|%)/, " % ");
    if (!/^[\s:=*%\-–]*(?:\((?:%|g\/dl)\)\s*)?[<>]?\s*\d/.test(rest) && !/^[\s:=*]*\(\s*[\d.,]+\s*[-–]/.test(rest)) return null;
    const percent2 = /%/.test(rest);
    if (!inside && !(percent2 && (glob || key === "frac_albumina"))) return null;
    const both = rest.match(/^(.*?\d[\d.,]*\s*%)\s*[\d.,]+\s*g\/d?l\b(.*)$/), val = numericOrQualitative((both ? both[1] + " " + both[2] : rest).replace(/^\s*%/, ""));
    if (!val || val.columns || val.qualitative) return null;
    delete val.previous;
    if (key === "frac_ag") val.unit = "";
    else if (!val.unit && percent2) val.unit = "%";
    const short = FRACTION_NAMES[key];
    return { ...val, key, name: key === "frac_ag" ? "Cociente albúmina/globulina" : "Fracción " + short + " del proteinograma", short, section: "proteinograma", line };
  }

  // ../src/analiticas/catalogo.ts
  var ORDER = ["hemograma", "vsg", "frotis", "coagulacion", "bioquimica", "tumorales", "pcr", "pct", "cardiacos", "gasometria", "orina", "liquidos", "diabetico", "lipidico", "ferrico", "vitaminas", "hormonas", "farmacos", "proteinograma", "autoinmunidad", "cultivos", "microbiologia", "serologias", "genetica", "otros"];
  var TITLES = { hemograma: "Hemograma", vsg: "VSG", frotis: "Frotis de sangre periférica", coagulacion: "Coagulación", bioquimica: "Bioquímica", tumorales: "CEA, CA 19-9 y otros", pcr: "PCR", pct: "Procalcitonina", cardiacos: "Marcadores cardíacos", gasometria: "Gasometría", orina: "Orina", liquidos: "Líquidos biológicos", orina_bioq: "Orina", orina_sistema: "Orina", indices_renales: "Orina", diabetico: "Perfil diabético", lipidico: "Perfil lipídico", ferrico: "Perfil férrico", vitaminas: "Vitaminas", hormonas: "Hormonas", farmacos: "Niveles de fármacos", proteinograma: "Proteinograma", autoinmunidad: "Autoinmunidad", cultivos: "Cultivos", microbiologia: "Microbiología", serologias: "Serología", genetica: "Genética", otros: "Otros resultados" };
  var DEF = [
    ["calprotectina", "Calprotectina fecal", "calprotectina fecal", "otros", "calprotectina en heces|calprotectina fecal|calprotectina"],
    ["soh", "Sangre oculta en heces", "SOH", "otros", "sangre oculta en heces|sangre oculta heces|test de sangre oculta en heces|sangre oculta"],
    ["hb", "Hemoglobina", "Hb", "hemograma", "hemoglobina|hgb|hb"],
    ["hematocrito", "Hematocrito", "Hto", "hemograma", "hematocrito|hct|hto"],
    ["vcm", "VCM", "VCM", "hemograma", "volumen corpuscular medio|vcm|mcv"],
    ["hcm", "HCM", "HCM", "hemograma", "hemoglobina corpuscular media|hcm|mch"],
    ["chcm", "CHCM", "CHCM", "hemograma", "concentracion de hemoglobina corpuscular media|concentracion de hemoglobina corpuscular|chcm|mchc"],
    ["ade", "ADE", "ADE", "hemograma", "amplitud de distribucion eritrocitaria|ancho de distribucion eritrocitaria|rdw-cv|rdw|ade"],
    ["hematíes", "Hematíes", "Hematíes", "hemograma", "hematies|eritrocitos|rbc"],
    ["leucocitos", "Leucocitos", "Leucocitos", "hemograma", "recuento de leucocitos|globulos blancos|leucocitos|leucos|wbc"],
    ["neutro", "Neutrófilos", "Neutrófilos", "hemograma", "neutrofilos absolutos|neutrofilos|neutros"],
    ["linfo", "Linfocitos", "Linfocitos", "hemograma", "linfocitos absolutos|linfocitos|linfos"],
    ["mono", "Monocitos", "Monocitos", "hemograma", "monocitos"],
    ["eos", "Eosinófilos", "Eosinófilos", "hemograma", "eosinofilos"],
    ["baso", "Basófilos", "Basófilos", "hemograma", "basofilos"],
    ["plaquetas", "Plaquetas", "Plaquetas", "hemograma", "plaquetas|platelets|plt"],
    ["vpm", "VPM", "VPM", "hemograma", "volumen plaquetario medio|volumen plaquetar medio|vpm|mpv"],
    ["retic_abs", "Reticulocitos absolutos", "Reticulocitos absolutos", "hemograma", "reticulocitos absolutos|recuento absoluto de reticulocitos"],
    ["retic", "Reticulocitos", "Reticulocitos", "hemograma", "reticulocitos|retic"],
    ["vsg", "VSG", "VSG", "vsg", "velocidad de sedimentacion globular|velocidad de sedimentacion|vsg"],
    ["tp", "TP", "TP", "coagulacion", "tiempo de protrombina|tp"],
    ["tp_ratio", "TP ratio", "TP ratio", "coagulacion", "tp ratio|ratio tp|ratio de protrombina"],
    ["cea", "Antígeno carcinoembrionario (CEA)", "CEA", "tumorales", "ag carcinoembrionario (cea)|antigeno carcinoembrionario|cea"],
    ["ca199", "CA 19-9", "CA 19-9", "tumorales", "ca 19-9 ag|ca 19-9|ca19-9|ca 199"],
    ["ca125", "CA 125", "CA 125", "tumorales", "ca 125 ag|ca 125|ca125"],
    ["ca153", "CA 15-3", "CA 15-3", "tumorales", "ca 15-3 ag|ca 15-3|ca15-3"],
    ["afp", "Alfafetoproteína", "AFP", "tumorales", "alfa fetoproteina|alfafetoproteina|afp"],
    ["psa_libre", "PSA libre", "PSA libre", "tumorales", "antigeno prostatico especifico libre|psa libre|free psa"],
    ["psa_total", "PSA total", "PSA total", "tumorales", "antigeno prostatico especifico total|antigeno prostatico especifico|psa total|psa"],
    ["bhcg", "Beta-hCG", "β-hCG", "tumorales", "beta-hcg|beta hcg|bhcg|β-hcg"],
    ["nse", "Enolasa neuronal específica", "NSE", "tumorales", "enolasa neuronal especifica|nse"],
    ["cyfra211", "CYFRA 21-1", "CYFRA 21-1", "tumorales", "cyfra 21-1|cyfra21-1"],
    ["cromogranina_a", "Cromogranina A", "cromogranina A", "tumorales", "cromogranina a|chromogranin a"],
    ["calcitonina", "Calcitonina", "calcitonina", "tumorales", "calcitonina"],
    ["scc", "Antígeno SCC", "SCC", "tumorales", "antigeno scc|scc"],
    ["inr", "INR", "INR", "coagulacion", "indice internacional normalizado|inr"],
    ["tpta", "TTPA", "TTPA", "coagulacion", "tiempo parcial de tromboplastina activado|tiempo de tromboplastina parcial activada|tpta|tt pa|ttpa|aptt"],
    ["tpta_ratio", "Ratio TTPA", "ratio TTPA", "coagulacion", "ratio del aptt|ttpa ratio|ratio ttp a|ratio tpta|ratio ttp a"],
    ["tp_act", "Actividad de protrombina", "actividad de protrombina", "coagulacion", "actividad de protrombina"],
    ["fibrinogeno", "Fibrinógeno", "fibrinógeno", "coagulacion", "fibrinogeno"],
    ["dimero_d", "Dímero D", "dímero D", "coagulacion", "dimero d|d-dimero"],
    ["glucosa", "Glucosa", "glucosa", "bioquimica", "glucosa|glucemia|glu"],
    ["urea", "Urea", "urea", "bioquimica", "urea"],
    ["creatinina", "Creatinina", "creatinina", "bioquimica", "creatinina|creat|cr"],
    ["fg", "Filtrado glomerular", "FGe", "bioquimica", "filtrado glomerular estimado|tasa de filtracion glomerular|tasa de filtrado glomerular|filtrado glomerular|fg estimado|fg-e|egfr|ckd-epi|fge|fg"],
    ["sodio", "Sodio", "Na", "bioquimica", "sodio|na+|na"],
    ["sodio_corr", "Sodio corregido", "sodio corregido", "bioquimica", "sodio corregido por glucosa|sodio corregido por glucemia|sodio corregido por la glucemia|sodio corregido|na corregido"],
    ["potasio", "Potasio", "K", "bioquimica", "potasio|k+|k"],
    ["cloro", "Cloro", "Cl", "bioquimica", "cloruro|cloro|cl-|cl"],
    ["osmol_calc", "Osmolalidad calculada", "osmolalidad calculada", "bioquimica", "osmolalidad calculada|osmolaridad calculada|osmolalidad plasmatica calculada|osmolalidad serica calculada"],
    ["osmol", "Osmolalidad", "osmolalidad", "bioquimica", "osmolalidad serica|osmolalidad plasmatica|osmolalidad en suero|osmolalidad|osmolaridad serica|osmolaridad plasmatica|osmolaridad"],
    ["calcio", "Calcio", "calcio", "bioquimica", "calcio total|calcio|ca"],
    ["calcio_corr", "Calcio corregido", "calcio corregido", "bioquimica", "calcio corregido"],
    ["magnesio", "Magnesio", "magnesio", "bioquimica", "magnesio|mg"],
    ["fosforo", "Fosfato", "fosfato", "bioquimica", "fosforo|fosfato|p"],
    // «Se» no es alias del selenio: se confundiría con frases como «Se reciben 2 tubos».
    ["zinc", "Zinc", "zinc", "bioquimica", "zinc en suero|zinc serico|zinc plasmatico|zinc|cinc|zn"],
    ["cobre", "Cobre", "cobre", "bioquimica", "cobre en suero|cobre serico|cobre plasmatico|cobre|cu"],
    ["selenio", "Selenio", "selenio", "bioquimica", "selenio en suero|selenio serico|selenio plasmatico|selenio"],
    ["plomo", "Plomo", "plomo", "bioquimica", "plomo en sangre total|plomo en sangre|plomo|pb"],
    ["proteinas", "Proteínas totales", "proteínas", "bioquimica", "proteinas totales|proteinas sericas totales|prot. totales|prot totales|proteinas"],
    ["albumina", "Albúmina", "albúmina", "bioquimica", "albumina serica|albumina"],
    ["urato", "Urato", "urato", "bioquimica", "acido urico|urato|uricemia"],
    ["bili_total", "Bilirrubina total", "bilirrubina total", "bioquimica", "bilirrubina total|bilirrubina t|bili total|bili t|bt|bilirrubina"],
    ["bili_directa", "Bilirrubina directa", "bilirrubina directa", "bioquimica", "bilirrubina directa|bilirrubina conjugada|bilirrubina d|bili directa|bili d"],
    ["bili_indirecta", "Bilirrubina indirecta", "bilirrubina indirecta", "bioquimica", "bilirrubina indirecta|bilirrubina no conjugada|bilirrubina i|bili indirecta|bili i"],
    ["cpk", "CPK", "CPK", "bioquimica", "creatinfosfoquinasa|creatinquinasa|creatin quinasa|creatina quinasa|ck total|cpk|ck"],
    ["ldh", "LDH", "LDH", "bioquimica", "lactato deshidrogenasa|ldh|ld"],
    ["ast", "GOT/AST", "GOT", "bioquimica", "aspartato aminotransferasa|transaminasa got|got|ast|asat"],
    ["alt", "GPT/ALT", "GPT", "bioquimica", "alanina aminotransferasa|transaminasa gpt|gpt|alt|alat"],
    ["ggt", "GGT", "GGT", "bioquimica", "gamma glutamil transferasa|gamma gt|gamma-gt|ggt"],
    ["amilasa", "Amilasa", "amilasa", "bioquimica", "amilasa serica|amilasa"],
    ["lipasa", "Lipasa", "lipasa", "bioquimica", "lipasa serica|lipasa"],
    ["alp", "Fosfatasa alcalina", "FA", "bioquimica", "fosfatasa alcalina|f. alcalina|f alcalina|alp|fa"],
    ["ferritina", "Ferritina", "ferritina", "ferrico", "ferritina"],
    ["transferrina", "Transferrina", "transferrina", "ferrico", "transferrina"],
    ["sat_trans", "Índice de saturación de transferrina", "IST", "ferrico", "indice de saturacion de la transferrina|indice de saturacion de transferrina|saturacion de transferrina|saturacion transferrina|ist"],
    ["hierro", "Hierro", "hierro", "ferrico", "hierro serico|sideremia|hierro"],
    ["col_total", "Colesterol total", "colesterol total", "lipidico", "colesterol total|col. total|col total|colesterol"],
    ["col_hdl", "Colesterol HDL", "HDL", "lipidico", "colesterol hdl|colesterol de hdl|colesterol-hdl|hdl-colesterol|hdl colesterol|c-hdl|chdl|hdl"],
    ["col_ldl", "Colesterol LDL", "LDL", "lipidico", "colesterol ldl calculado|colesterol ldl directo|colesterol ldl|colesterol de ldl|colesterol-ldl|ldl-colesterol|ldl colesterol|ldl calculado|ldl directo|c-ldl|cldl|ldl"],
    ["col_vldl", "Colesterol VLDL", "VLDL", "lipidico", "colesterol vldl calculado|colesterol vldl|colesterol de vldl|vldl-colesterol|vldl colesterol|c-vldl|vldl"],
    ["col_non_hdl", "Colesterol no-HDL", "no-HDL", "lipidico", "colesterol no-hdl|colesterol no hdl|non-hdl|no-hdl"],
    ["tg", "Triglicéridos", "triglicéridos", "lipidico", "trigliceridos|triglicéridos|tg"],
    ["lpa", "Lipoproteína (a)", "Lp(a)", "lipidico", "lipoproteina (a)|lipoproteina a|lp(a)"],
    ["apoa", "Apolipoproteína A", "Apo-A", "lipidico", "apolipoproteina a1|apolipoproteina a|apo-a1|apo-a"],
    ["apob", "Apolipoproteína B", "Apo-B", "lipidico", "apolipoproteina b|apo-b"],
    ["hba1c", "HbA1c", "HbA1c", "diabetico", "hemoglobina glicosilada|hemoglobina glicada|hemoglobina a1c|hb glicosilada|hb glicada|hb a1c|hba1c|a1c"],
    ["cpeptido", "Péptido C", "péptido C", "diabetico", "peptido c"],
    ["upcr", "Cociente proteínas/creatinina en orina", "proteínas/creatinina", "orina_bioq", "cociente proteinas/creatinina|relacion proteinas creatinina|proteinas/creatinina|upcr|rpc"],
    ["prot_orina", "Proteínas totales en orina", "proteínas totales", "orina_bioq", "proteinas totales en orina|proteinas totales orina"],
    ["uacr", "Cociente albúmina/creatinina en orina", "cociente albúmina/creatinina", "orina_bioq", "cociente albumina/creatinina|relacion albumina creatinina|albumina/creatinina|uacr|rac"],
    ["tsh", "TSH", "TSH", "hormonas", "tirotropina|tsh"],
    ["ft4", "T4 libre", "T4L", "hormonas", "tiroxina libre|t4 libre|t4l|ft4"],
    ["ft3", "T3 libre", "T3L", "hormonas", "triyodotironina libre|t3 libre|t3l|ft3"],
    ["cortisol", "Cortisol", "cortisol", "hormonas", "cortisol"],
    ["vitd", "25-OH vitamina D", "25-OH vitamina D", "vitaminas", "25-oh vitamina d|25 hidroxi vitamina d|vit. d|vit d|vitamina d"],
    ["b12", "Vitamina B12", "vitamina B12", "vitaminas", "vitamina b12|vit. b12|vit b12|cobalamina|b12"],
    ["folato", "Folato", "folato", "vitaminas", "acido folico|folato|folico"],
    ["troponina", "Troponina", "troponina", "cardiacos", "troponina t ultrasensible|troponina i ultrasensible|hs-ctnt|hs-ctni|hs-tnt|hs-tni|tnt-hs|tni-hs|ctnt|ctni|tnt|tni|troponina t|troponina i|troponina"],
    ["ck_mb", "CK-MB", "CK-MB", "cardiacos", "creatinquinasa mb|creatinquinasa-mb|creatina quinasa mb|cpk-mb|cpk mb|ck-mb masa|ck-mb|ck mb"],
    ["mioglobina", "Mioglobina", "mioglobina", "cardiacos", "mioglobina"],
    ["ntprobnp", "NT-proBNP", "NT-proBNP", "cardiacos", "nt-probnp|nt probnp"],
    ["bnp", "BNP", "BNP", "cardiacos", "bnp"],
    ["ana", "ANA", "ANA", "autoinmunidad", "anticuerpos antinucleares|ana"],
    ["anca", "ANCA", "ANCA", "autoinmunidad", "anticuerpos anca|anca"],
    ["rf", "Factor reumatoide", "Factor reumatoide", "autoinmunidad", "factor reumatoide"],
    ["ribp", "Anti-P ribosomal", "Anti-P ribosomal", "autoinmunidad", "anti-p ribosomal|anti-proteina p ribosomal|anti-ribosomal p|proteina p ribosomal"],
    ["cn1a", "Anti-cN1A", "Anti-cN1A", "autoinmunidad", "anti-cn1a|anti-cn-1a|anti-nt5c1a"],
    ["dgp", "Antigliadina desamidada", "Antigliadina desamidada", "autoinmunidad", "anti-gliadina desaminada|anti-gliadina desamidada|anti-peptidos desamidados de gliadina|anti-dgp"],
    ["gad", "Anti-GAD", "Anti-GAD", "autoinmunidad", "anti-gad65|anti-gad 65|anti-gad|anti-descarboxilasa del glutamico"],
    ["dfs70", "Anti-DFS70", "Anti-DFS70", "autoinmunidad", "anti-dfs70|dfs70"],
    ["c3", "C3", "C3", "autoinmunidad", "complemento c3|c3"],
    ["c4", "C4", "C4", "autoinmunidad", "complemento c4|c4"],
    ["sodio_creat_orina", "Sodio/creatinina urinarios", "Na/creatinina", "orina_bioq", "sodio/creatinina"],
    ["potasio_creat_orina", "Potasio/creatinina urinarios", "K/creatinina", "orina_bioq", "potasio/creatinina"],
    ["bun_creat_orina", "Nitrógeno ureico/creatinina urinarios", "nitrógeno ureico/creatinina", "orina_bioq", "nitrogeno ureico/creatinina"],
    ["leuc_orina", "Leucocitos en orina", "leucocitos orina", "orina", "leucocitos en orina|leucocituria"],
    ["hem_orina", "Hematíes en orina", "hematíes orina", "orina", "hematies en orina|hematuria"],
    ["proteinuria", "Proteinuria", "proteinuria", "orina", "proteinuria|proteinas en orina"],
    ["nitrito_orina", "Nitrito", "nitritos", "orina_sistema", "nitrito|nitritos"],
    ["cetonas_orina", "Cetonas", "cetonas", "orina_sistema", "cetonas|cuerpos cetonicos"],
    ["urobilinogeno_orina", "Urobilinógeno", "urobilinógeno", "orina_sistema", "urobilinogeno"],
    ["densidad", "Densidad urinaria", "densidad", "orina", "densidad urinaria|densidad orina|densidad"],
    ["ph", "pH", "pH", "gasometria", "ph sangre arterial|ph sangre venosa|ph"],
    ["pco2", "pCO₂", "pCO₂", "gasometria", "pco2|p co2"],
    ["po2", "pO₂", "pO₂", "gasometria", "po2|p o2"],
    ["hco3_std", "Bicarbonato estándar", "bicarbonato estándar", "gasometria", "bicarbonato estandar|hco3 estandar|hco3 std"],
    ["hco3", "Bicarbonato", "HCO₃", "gasometria", "bicarbonato actual|bicarbonato|hco3- actual|hco3-|hco3"],
    ["so2", "Saturación de oxígeno", "SatO₂", "gasometria", "saturacion de oxigeno|saturacion o2|sato2|so2"],
    ["fio2", "FiO₂", "FiO₂", "gasometria", "fio2"],
    ["lactato", "Lactato", "lactato", "gasometria", "acido lactico|lactato"],
    ["co2_total", "CO₂ total", "CO₂ total", "gasometria", "dioxido de carbono total|dioxido carbono total|co2 total"],
    ["be_std", "Exceso de bases estándar", "EB estándar", "gasometria", "exceso de bases estandar"],
    ["be", "Exceso de bases", "EB", "gasometria", "exceso de bases|exceso de base|eb|be"],
    ["pcr", "Proteína C reactiva", "PCR", "pcr", "proteina c reactiva|proteina c-reactiva|pcr|crp"],
    ["pct", "Procalcitonina", "Procalcitonina", "pct", "procalcitonina serica (pct)|procalcitonina (pct)|procalcitonina serica|procalcitonina"]
  ];
  DEF.push(...[["dsdna", "Anti-dsDNA", "Anti-dsDNA", "autoinmunidad", "anti-dsdna|anti-adn de doble cadena|anti-adn bicatenario|anti dna doble cadena|anticuerpos anti-dna|anti-dna doble cadena|anti-adn ds|anti-dna ds|anti-dna nativo|anti-adn nativo|anti-dna|anti-adn|anti-ds-dna"], ["sm", "Anti-Sm", "Anti-Sm", "autoinmunidad", "anti-sm|anti smith|anticuerpos anti-sm"], ["ro52", "Anti-Ro52", "Anti-Ro52", "autoinmunidad", "anti-ro52|ro52|anti-ro 52|anti-ssa/ro52|anti-ro52/trim21|anti-trim21|trim21|ssa/ro52|anti-ssa 52"], ["ro60", "Anti-Ro60", "Anti-Ro60", "autoinmunidad", "anti-ro60|ro60|anti-ro 60|anti-ssa/ro60|anti-ro60/ssa|ssa/ro60|ro60/ssa|anti-ssa 60"], ["ssa", "Anti-SSA/Ro", "Anti-SSA/Ro", "autoinmunidad", "anti-ssa|anti-ro|ssa/ro|anti-ssa/ro|anti-ro/ssa|ro/ssa"], ["ssb", "Anti-SSB/La", "Anti-SSB/La", "autoinmunidad", "anti-ssb|anti-la|ssb/la|anti-ssb/la|anti-la/ssb|la/ssb"], ["scl70", "Anti-Scl-70", "Anti-Scl-70", "autoinmunidad", "anti-scl-70|scl-70|anti-topoisomerasa i|scl70"], ["centromero", "Anticentrómero", "Anticentrómero", "autoinmunidad", "anticentromero|anti-centromero|anticuerpos anticentromero|anti-cenp-b|anti-cenp b|cenp-b"], ["rnapiii", "Anti-ARN polimerasa III", "Anti-ARN polimerasa III", "autoinmunidad", "anti-arn polimerasa iii|anti-rna polimerasa iii|anti-rna polymerase iii|anti-rna polimerasa|anti-arn polimerasa|anti-rna pol iii|anti-rp155|anti-rp11"], ["u1rnp", "Anti-U1-RNP", "Anti-U1-RNP", "autoinmunidad", "anti-u1-rnp|anti-u1-snrnp|anti-rnp|u1-rnp|anti-rnp/sm|anti-sm/rnp|anti-u1rnp|anti-rnp70|anti-rnp a"], ["u3rnp", "Anti-U3-RNP", "Anti-U3-RNP", "autoinmunidad", "anti-u3-rnp|anti-u3-snrnp|antifibrilarina"], ["thto", "Anti-Th/To", "Anti-Th/To", "autoinmunidad", "anti-th/to|th/to"], ["pmscl", "Anti-PM/Scl", "Anti-PM/Scl", "autoinmunidad", "anti-pm/scl|pm/scl|anti-pm-scl|pm/scl-75|pm/scl-100"], ["mda5", "Anti-MDA5", "Anti-MDA5", "autoinmunidad", "anti-mda5|mda5"], ["tif1", "Anti-TIF1-γ", "Anti-TIF1-γ", "autoinmunidad", "anti-tif1-gamma|anti-tif1-γ|anti-tif1|tif1-gamma|anti-p155/140|anti-p155"], ["mi2", "Anti-Mi-2", "Anti-Mi-2", "autoinmunidad", "anti-mi-2|mi-2|anti-mi2"], ["hmgcr", "Anti-HMGCR", "Anti-HMGCR", "autoinmunidad", "anti-hmgcr|hmgcr|anti-hmg-coa reductasa"], ["srp", "Anti-SRP", "Anti-SRP", "autoinmunidad", "anti-srp|srp"], ["nxp2", "Anti-NXP2", "Anti-NXP2", "autoinmunidad", "anti-nxp2|nxp2"], ["sae", "Anti-SAE", "Anti-SAE", "autoinmunidad", "anti-sae|anti-sae1"], ["ku", "Anti-Ku", "Anti-Ku", "autoinmunidad", "anti-ku"], ["mpo", "Anti-MPO", "Anti-MPO", "autoinmunidad", "anti-mpo|anticuerpos antimieloperoxidasa|mieloperoxidasa (mpo)|anti-mieloperoxidasa"], ["pr3", "Anti-PR3", "Anti-PR3", "autoinmunidad", "anti-pr3|anticuerpos antiproteinasa 3|proteinasa 3 (pr3)|anti-proteinasa 3"], ["canca", "C-ANCA", "C-ANCA", "autoinmunidad", "c-anca|anca c|anca citoplasmatico|anca-c"], ["panca", "P-ANCA", "P-ANCA", "autoinmunidad", "p-anca|anca p|anca perinuclear|anca-p"], ["gbm", "Anti-MBG", "Anti-MBG", "autoinmunidad", "anti-mbg|anti-gbm|antimembrana basal glomerular|anti-membrana basal glomerular"], ["ccp", "Anti-CCP", "Anti-CCP", "autoinmunidad", "anti-ccp|anticuerpos antipeptido citrulinado|acpa|anti-peptido citrulinado|anti-peptidos citrulinados|anti-peptido ciclico citrulinado|anti-peptidos ciclicos citrulinados|anti-citrulina|anti-ccp2|anti-ccp3"], ["acl", "Anticardiolipina", "Anticardiolipina", "autoinmunidad", "anticardiolipina|anti-cardiolipina|anticuerpos anticardiolipina|anti-cardiolipinas"], ["b2gp", "Anti-β2-glicoproteína I", "Anti-β2-glicoproteína I", "autoinmunidad", "anti-beta2-glicoproteina i|anti beta 2 glicoproteina i|anti-beta-2-glicoproteina i|anti-β2-glicoproteina i|anti beta2 glicoproteina i|anti-beta2 glicoproteina 1|anti-beta 2 glicoproteina|anti-beta2 glicoproteina|anti-b2 glicoproteina i|anti-b2 glicoproteina|anti-b2gpi|anti-b2gp1|anti-beta2gpi|anti-β2 glicoproteina|anti-β2gpi|anti-β2gp1"], ["la", "Anticoagulante lúpico", "Anticoagulante lúpico", "autoinmunidad", "anticoagulante lupico"], ["c1q", "Anti-C1q", "Anti-C1q", "autoinmunidad", "anti-c1q|anticuerpos anti-c1q"], ["histona", "Antihistonas", "Antihistonas", "autoinmunidad", "antihistonas|anti-histona|anti-histonas|anti-histonas"], ["nucleosoma", "Antinucleosoma", "Antinucleosoma", "autoinmunidad", "antinucleosoma|anti-nucleosoma|anticromatina|anti-nucleosomas|anti-cromatina"], ["ama", "AMA", "AMA", "autoinmunidad", "ama-m2|anti-m2|antimitocondriales m2|anticuerpos antimitocondriales|anti-mitocondriales|anti-mitocondriales m2|ama"], ["asma", "ASMA", "ASMA", "autoinmunidad", "asma|anticuerpos antimusculo liso|anti-musculo liso|anti-musculo liso|sma"], ["lkm", "Anti-LKM-1", "Anti-LKM-1", "autoinmunidad", "anti-lkm-1|anti-lkm1|lkm-1|anti-lkm|anti-lkm1|anti-microsomales higado-riñon|anti-microsoma de higado y riñon"], ["lc1", "Anti-LC1", "Anti-LC1", "autoinmunidad", "anti-lc1|anti-lc-1"], ["sla", "Anti-SLA/LP", "Anti-SLA/LP", "autoinmunidad", "anti-sla/lp|anti-sla"], ["gp210", "Anti-gp210", "Anti-gp210", "autoinmunidad", "anti-gp210|gp210"], ["sp100", "Anti-sp100", "Anti-sp100", "autoinmunidad", "anti-sp100|sp100"], ["pla2r", "Anti-PLA2R", "Anti-PLA2R", "autoinmunidad", "anti-pla2r|pla2r"], ["thsd7a", "Anti-THSD7A", "Anti-THSD7A", "autoinmunidad", "anti-thsd7a|thsd7a"], ["ttg", "Antitransglutaminasa", "Antitransglutaminasa", "autoinmunidad", "antitransglutaminasa|anti-transglutaminasa|anticuerpos antitransglutaminasa|anti-transglutaminasa tisular|anti-ttg|transglutaminasa tisular"], ["ema", "Antiendomisio", "Antiendomisio", "autoinmunidad", "antiendomisio|anti-endomisio|anti-endomisio"], ["tpo", "Anti-TPO", "Anti-TPO", "autoinmunidad", "anti-tpo|antiperoxidasa tiroidea|anti-peroxidasa tiroidea|anti-peroxidasa|anti-microsomales tiroideos"], ["tgab", "Antitiroglobulina", "Antitiroglobulina", "autoinmunidad", "antitiroglobulina|anti-tiroglobulina"], ["trab", "TRAb", "TRAb", "autoinmunidad", "trab|anticuerpos receptor tsh|anti-receptor tsh|anti-receptor de tsh|anti-receptor de la tsh|receptor de tsh|anti-trab|tsi"], ["ifab", "Antifactor intrínseco", "Antifactor intrínseco", "autoinmunidad", "antifactor intrinseco|anti-factor intrinseco|anti-factor intrinseco"], ["parietal", "Anticélulas parietales", "Anticélulas parietales", "autoinmunidad", "anticelulas parietales|anti-celulas parietales|anti-celula parietal|anti-celulas parietales gastricas"], ["achr", "Anti-AChR", "Anti-AChR", "autoinmunidad", "anti-achr|anticuerpos receptor acetilcolina|anti-receptor de acetilcolina|anti-receptor acetilcolina|receptor de acetilcolina|anti-receptores de acetilcolina"], ["musk", "Anti-MuSK", "Anti-MuSK", "autoinmunidad", "anti-musk"], ["aqp4", "Anti-AQP4", "Anti-AQP4", "autoinmunidad", "anti-aqp4|acuaporina 4|anti-acuaporina 4|anti-aquaporina 4"], ["mog", "Anti-MOG", "Anti-MOG", "autoinmunidad", "anti-mog"], ["jo-1", "Anti-Jo-1", "Anti-Jo-1", "autoinmunidad", "anti-jo-1|jo-1"], ["pl-7", "Anti-PL-7", "Anti-PL-7", "autoinmunidad", "anti-pl-7|pl-7"], ["pl-12", "Anti-PL-12", "Anti-PL-12", "autoinmunidad", "anti-pl-12|pl-12"], ["ej", "Anti-EJ", "Anti-EJ", "autoinmunidad", "anti-ej|ej"], ["oj", "Anti-OJ", "Anti-OJ", "autoinmunidad", "anti-oj|oj"], ["ks", "Anti-KS", "Anti-KS", "autoinmunidad", "anti-ks|ks"]]);
  DEF.push(...[["osmol_orina", "Osmolalidad urinaria", "Osmolalidad urinaria", "orina_bioq", "osmolalidad urinaria|osmolalidad en orina|osmolalidad orina|osmolaridad urinaria|osmolaridad en orina"], ["sodio_orina", "Sodio urinario", "Sodio urinario", "orina_bioq", "sodio urinario|sodio en orina|sodio orina"], ["potasio_orina", "Potasio urinario", "Potasio urinario", "orina_bioq", "potasio urinario|potasio en orina|potasio orina"], ["urea_orina", "Urea urinaria", "Urea urinaria", "orina_bioq", "urea urinaria|urea en orina|urea orina"], ["uun_orina", "Nitrógeno ureico urinario", "Nitrógeno ureico urinario", "orina_bioq", "nitrogeno ureico urinario|nitrogeno ureico en orina|bun urinario"], ["glucosa_orina", "Glucosa urinaria", "Glucosa urinaria", "orina_bioq", "glucosa urinaria|glucosa en orina|glucosa orina"]]);
  DEF.push(...MONO_DEF);
  DEF.push(...MAS_DEF);
  var ALIASES = [];
  for (const [key, name, short, section, aliasString] of DEF) {
    for (const alias of aliasString.split("|")) ALIASES.push({ key, name, short, section, alias: clean(alias) });
  }
  ALIASES.sort((a, b) => b.alias.length - a.alias.length);
  for (const [key, name, , section] of DEF) if (section === "autoinmunidad") AUTO_NAMES[key] = name;
  var AUTO_PREFIX = /^(?:(?:auto)?anticuerpos?|acs?\.?(?=\s)|ig\s?[gam](?=\s)|\s)+/;
  var AUTO_RE = ALIASES.filter((a) => a.section === "autoinmunidad" && a.alias.length > 3).map((a) => ({ a, re: new RegExp("^" + a.alias.replace(/([a-zβγ])(?=\d)/g, "$1 ").split(/[\s\-./()]+/).filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\-./()]*").replace(/^anti(?=[a-zñβ])/, "anti[\\s\\-]*") + "(?![a-zñ0-9])") }));
  var NOT_AUTO = /^[\s\-(,]*(?:simple|monocaten|cadena simple|desnatural|epiderm|tubular|bacterian)/;
  function matchAuto(norm) {
    if (!/^(?:auto|anti|acs?[. ]|ig|[a-zβ0-9]{2,6}[-\/ ]?\d)/.test(norm)) return null;
    const skip = (norm.match(AUTO_PREFIX) || [""])[0].length, body = norm.slice(skip);
    let best = null, len = 0;
    for (const { a, re } of AUTO_RE) {
      const m = body.match(re);
      if (m && m[0].length > len) {
        len = m[0].length;
        best = { ...a, alias: norm.slice(0, skip + len) };
      }
    }
    return best;
  }
  if (globalThis.LabCatalog?.entries) {
    const known2 = new Set(DEF.flatMap((x) => x[4].split("|").map(clean)));
    const added = /* @__PURE__ */ new Set();
    for (const r of globalThis.LabCatalog.entries) {
      const name = clean(r.name);
      if (name.length < 6 || known2.has(name) || added.has(name) || /(?:\(|\)|\/|\dª|\d+º)/.test(r.name)) continue;
      if (/^(?:coagulacion basica|hemograma \(perfil\)|gasometria \(perfil\)|cultivo bacteriologico|glucosa curva)/.test(name)) continue;
      const section = { Hemograma: "hemograma", Coagulación: "coagulacion", Bioquímica: "bioquimica", Lípidos: "lipidico", Hierro: "ferrico", Hormonas: "hormonas", Vitaminas: "vitaminas", Cardíacos: "cardiacos", Orina: "orina_bioq", Gasometría: "gasometria", Autoinmunidad: "autoinmunidad", Proteinograma: "proteinograma", Microbiología: "microbiologia" }[r.area] || "otros";
      if (section === "otros" || r.specimen === "ORINA 24 HORAS") continue;
      const key = "catalogo_" + r.id;
      ALIASES.push({ key, name: r.name, short: r.name, section, alias: name });
      added.add(name);
    }
    ALIASES.sort((a, b) => b.alias.length - a.alias.length);
  }
  var OTHER_TEST = {
    cpk: /^[\s-]*(?:mb|bb|mm)\b|^\s*isoenzim/,
    hb: /^\s*(?:fetal|libre|plasmatica|a1c?\b|a2\b|[acfs]\b|reticuloc|glic)/,
    albumina: /^\s*(?:glic|modific)/,
    glucosa: /^\s*(?:media|estimada|postpr|curva|(?:a\s+l[ao]s\s+|tras\s+)?\d+\s*(?:h|horas?|min|minutos|')(?![a-z]))/,
    linfo: /^\s*(?:atip|reactiv|t\b|b\b|nk\b|cd\d)/,
    plaquetas: /^\s*(?:inmad|gigant|reticul)/,
    amilasa: /^\s*pancrea/,
    transferrina: /^\s*(?:receptor|soluble|deficiente)/,
    tsh: /^\s*(?:receptor|recept)/,
    vitd: /^\s*1[.,]25\s*(?:-|\(|oh|dihid)/,
    bili_total: /^\s*(?:direct|indirect|conjug|no conj|esterif|delta)/
  };
  var RATIO_SECTIONS = /* @__PURE__ */ new Set(["bioquimica", "hemograma", "gasometria", "lipidico", "coagulacion", "ferrico"]);
  var SHORT_CASE = { ca: /^Ca/, mg: /^Mg/, p: /^P/, cr: /^Cr/, glu: /^(?:Glu|GLU|glu)/, bt: /^BT/, be: /^BE/, eb: /^EB/, fg: /^FG/, a1c: /^[Aa]1[Cc]/, "bilirrubina i": /^./, "bilirrubina d": /^./, "bilirrubina t": /^./, "bili i": /^./, "bili d": /^./, "bili t": /^./, tnt: /^TnT/i, tni: /^TnI/i };
  function aliasOk(a, norm, src) {
    const rest = norm.slice(a.alias.length);
    const same = SHORT_CASE[a.alias];
    if (same && (!same.test(src) || !/^\s*(?:$|(?:\([^()\d]{1,20}\)|\((?:mmol|m?eq)\/l\))?\s*[:=]?\s*\*{0,3}\s*(?:[<>]?\s*-?\d|pendiente))/.test(rest))) return false;
    if (a.alias === "ca" && /^\s*(?:19|15|72|27|50|125|242)(?![\d]*[.,]?\d*\s*mg)/.test(rest)) return false;
    if (OTHER_TEST[a.key]?.test(rest)) return false;
    if (RATIO_SECTIONS.has(a.section) && !a.alias.includes("/") && /^\s*\/\s*[a-z][a-z0-9]/.test(rest) && !/^\s*\/\s*(?:s?got|s?gpt|ast|alt|asat|alat|tg[op])\b/.test(rest) && !/^\s*\/\s*(?:mm3|ul|l|dl|ml)\b/.test(rest)) return false;
    return true;
  }
  var NEVER = /* @__PURE__ */ new Set(["hematíes"]);
  var ENZYMES = /* @__PURE__ */ new Set(["cpk", "ldh", "ast", "alt", "ggt", "alp", "amilasa", "lipasa"]);
  var FIELD_ORDER = { bioquimica: ["glucosa", "urea", "creatinina", "fg", "urato", "proteinas", "albumina", "sodio", "sodio_corr", "potasio", "cloro", "calcio", "calcio_corr", "calcio_ionico", "calcio_ionico_ph", "magnesio", "fosforo", "zinc", "cobre", "selenio", "plomo", "osmol", "osmol_calc", "cpk", "ldh", "ast", "alt", "bili_total", "bili_directa", "bili_indirecta", "ggt", "alp", "amilasa", "lipasa", "amonio", "haptoglobina", "prealbumina", "ceruloplasmina", "homocisteina", "cistatina", "alfa1at", "eca", "il6"], proteinograma: FRACTION_ORDER, ferrico: ["hierro", "ferritina", "transferrina", "sat_trans"], lipidico: ["col_total", "col_hdl", "col_ldl", "col_non_hdl", "col_vldl", "tg", "lpa", "apoa", "apob", "ratio_ct_hdl", "ratio_ldl_hdl"], diabetico: ["hba1c", "cpeptido"], orina: ["densidad", "ph_orina", "leucocitos_orina", "hematíes_orina", "nitrito_orina", "glucosa", "glucosa_orina", "proteinas", "cetonas_orina", "urobilinogeno_orina", "bili_orina", "creatinina_orina", "prot_orina", "upcr", "urea_orina", "albumina_orina", "uacr", "sodio_orina", "sodio_creat_orina", "potasio_orina", "potasio_creat_orina", "cloro_orina", "calcio_orina", "magnesio_orina", "fosforo_orina", "zinc_orina", "cobre_orina", "selenio_orina", "plomo_orina", "bun_creat_orina"], coagulacion: ["tp", "tp_ratio", "tp_act", "inr", "tpta", "tpta_ratio", "fibrinogeno", "dimero_d", "antitrombina"], hormonas: ["tsh", "ft4", "ft3", "tiroglobulina", "pth", "cortisol", "acth", "aldosterona", "renina", "prolactina", "fsh", "lh", "estradiol", "progesterona", "testo", "testo_libre", "shbg", "dheas", "oh17p", "gh", "igf1", "insulina"], vitaminas: ["b12", "folato", "vitd"], cardiacos: ["troponina", "ntprobnp", "bnp"], tumorales: ["cea", "ca199", "ca125", "ca153", "afp", "psa_total", "psa_libre", "bhcg", "nse", "cyfra211", "cromogranina_a", "calcitonina", "scc"] };
  function sorted(items, section) {
    const order = FIELD_ORDER[section];
    if (!order) return items;
    return [...items].sort((a, b) => {
      const ai = order.indexOf(a.key), bi = order.indexOf(b.key);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    });
  }

  // ../src/analiticas/muestra.ts
  var SERUM = ["bioquimica", "cardiacos", "pcr", "pct", "ferrico", "lipidico"];
  var BLOOD = ["hemograma", "coagulacion", "gasometria", ...SERUM];
  var URINE = ["orina", "orina_sistema", "orina_bioq"];
  var SPECIMEN = /\b(?:muestra|suero|plasma|tubo|especimen)\b/;
  var NEGATED = /\b(?:no|sin|ausencia|ausente|negativ[oa]|descart\w*)\b|\bindice\b(?!.*(?:\+|ligera|moderada|intensa|marcada|positiv))|\bhemolisis\s*[:=]?\s*\d/;
  var HEMOLYSED = /[\s(\[,;:.*-]*(?:(?:muestra|suero|plasma|tubo|esp[eé]cimen)\s+)?(?:(?:muy|algo|ligera(?:mente)?|leve(?:mente)?|moderada(?:mente)?|intensa(?:mente)?|con|presenta)\s+)*(?:hemolizad[ao]|muestra\s+hemol[ií]tica|hem[oó]lisis(?:\s+(?:ligera|leve|moderada|intensa|marcada))?)[\s)\].+]*$/i;
  function withoutHemolysis(line) {
    const between2 = line.replace(/\s*\(?(?:muestra\s+)?hemolizad[ao]\)?\s*:?\s*(?=[<>]?\d)/i, " ");
    if (between2 !== line && !/anulad/i.test(line)) return between2;
    const m = HEMOLYSED.exec(line);
    if (!m || !m.index || NEGATED.test(clean(line))) return null;
    const rest = line.slice(0, m.index).trim();
    return /[a-z]\S*.*\d/i.test(rest) && !/anulad|no\s+procede|repetir|no\s+se\b|\bpor$|\b(?:sugiere|sugestiv[oa]|compatible|posible|probable|anemia|de|a)$|\bindice\b/i.test(clean(rest)) ? rest : null;
  }
  function sampleIssue(line, section) {
    const t = clean(line);
    let kind = "", sections = [];
    if (/\bhemoliz|\bhemolisis\b|\bmuestra hemolitica\b/.test(t) && (SPECIMEN.test(t) || /^(?:(?:presencia de|se observa|indice de|ligera|moderada|intensa|marcada)\s+)*hemolisis\b/.test(t))) {
      kind = "hemolizada";
      sections = SERUM;
    } else if (/\b(?:muestra|tubo|sangre)\b.*\b(?:coagulad[ao]|coagulo|microcoagulos)\b/.test(t)) {
      kind = "coagulada";
      sections = ["hemograma", "coagulacion"];
    } else if (/\b(?:muestra|suero|plasma)\b.*\blipemic[ao]\b/.test(t)) {
      kind = "lipémica";
      sections = SERUM;
    } else if (/\bmuestra\b.*\b(?:contaminada|diluida)\b/.test(t)) {
      kind = /contaminada/.test(t) ? "contaminada" : "diluida";
      sections = BLOOD;
    } else if (/\b(?:error|fallo|defecto|problema)s?\s+(?:de|en)\s+(?:la\s+)?(?:extraccion|toma de (?:la )?muestra)\b|\bextraccion\s+(?:incorrecta|defectuosa|dificultosa)\b|\bmuestra\s+(?:mal extraida|incorrecta|inadecuada)\b/.test(t)) {
      kind = "con error de extracción";
      sections = BLOOD;
    }
    if (!kind || NEGATED.test(t)) return null;
    if (section === "orina") sections = URINE;
    else if (section === "cultivos" || section === "liquidos") return null;
    else if (section === "gasometria" || section === "coagulacion" || section === "hemograma") sections = [section];
    return { kind, sections };
  }
  function hemolysisOf(sections, issues) {
    for (const s of sections) if (!issues.some((x) => x.kind === "hemolizada" && x.sections.includes(s))) issues.push({ kind: "hemolizada", sections: SERUM.includes(s) ? SERUM : [s] });
  }

  // ../src/analiticas/sedimento.ts
  var CASTS = [
    {
      re: /hem[aá]tic|eritrocit|(?:de|con) (?:hemat[ií]es|eritrocitos)/i,
      name: "Hemáticos",
      main: "Hematuria de origen glomerular: sugiere glomerulonefritis",
      what: "Hematíes atrapados en el cilindro: el sangrado viene de la nefrona, no de la vía urinaria.",
      causes: ["Glomerulonefritis, nefritis lúpica, vasculitis", "Raro: nefritis intersticial, lesión tubular aguda, necrosis cortical"]
    },
    {
      re: /leucocit/i,
      name: "Leucocitarios",
      main: "Inflamación renal: pielonefritis o nefritis intersticial",
      what: "Leucocitos atrapados en el cilindro: la inflamación está en el riñón, no solo en la vía urinaria baja.",
      causes: ["Pielonefritis aguda", "Nefritis intersticial aguda", "Glomerulonefritis proliferativa, sobre todo si hay también cilindros hemáticos"]
    },
    {
      re: /marr[oó]n|pardo|parduzc|fangos/i,
      name: "Granulosos marrones",
      main: "Muy a favor de necrosis tubular aguda",
      what: "Restos de células tubulares necróticas, densos y pigmentados.",
      causes: ["Necrosis tubular aguda, isquémica o por tóxicos"]
    },
    {
      re: /granul/i,
      name: "Granulosos",
      main: "Daño tubular: sobre todo necrosis tubular aguda",
      what: "Restos de células degeneradas y proteínas. En el fracaso renal agudo, cuantos más hay, más probable es la necrosis tubular frente a la causa prerrenal.",
      causes: ["Necrosis tubular aguda", "Otras enfermedades renales", "Pocos y con función renal normal: ejercicio o deshidratación"]
    },
    {
      re: /epiteli|tubular/i,
      name: "Epiteliales (células tubulares)",
      main: "Lesión tubular aguda",
      what: "Células del túbulo renal desprendidas.",
      causes: ["Necrosis tubular aguda", "Nefritis intersticial aguda", "Glomerulonefritis, síndrome nefrótico"]
    },
    {
      re: /c[eé]re[oa]|\banchos?\b/i,
      name: "Céreos",
      main: "Insuficiencia renal, a menudo avanzada",
      what: "Cilindros degradados por permanecer mucho tiempo en túbulos con poco flujo.",
      causes: ["Enfermedad renal crónica avanzada", "Glomerulonefritis", "También en fracaso renal agudo"]
    },
    {
      re: /gras[oa]|lip[ií]dic/i,
      name: "Grasos",
      main: "Proteinuria intensa: sugiere síndrome nefrótico",
      what: "Gotas de grasa o cuerpos ovales grasos.",
      causes: ["Síndrome nefrótico o proteinuria en rango nefrótico", "Otras enfermedades tubulointersticiales"]
    },
    { re: /mioglob/i, name: "De mioglobina", main: "Rabdomiólisis", what: "Pigmento muscular filtrado.", causes: ["Fracaso renal agudo por rabdomiólisis"] },
    { re: /hemoglob/i, name: "De hemoglobina", main: "Hemólisis intravascular o hematuria glomerular", what: "Hemoglobina libre filtrada o procedente de cilindros hemáticos degradados.", causes: ["Hemólisis intravascular", "Glomerulonefritis, si acompañan a cilindros hemáticos"] },
    { re: /bilirrub|biliar/i, name: "De bilirrubina", main: "Ictericia con bilirrubina directa alta", what: "Cilindros teñidos por la bilirrubina.", causes: ["Hepatopatía grave", "Colestasis"] },
    { re: /pigment/i, name: "Pigmentados", main: "Hemólisis, rabdomiólisis o necrosis tubular", what: "Cilindros teñidos por un pigmento; el informe no aclara cuál.", causes: ["Hemólisis", "Rabdomiólisis", "Necrosis tubular aguda", "Bilirrubina, en hepatopatías"] },
    { re: /bacterian|(?:de|con) bacterias/i, name: "Bacterianos", main: "Pielonefritis", what: "Bacterias dentro del cilindro: la infección está en el riñón.", causes: ["Pielonefritis bacteriana"] },
    { re: /cristalin|(?:de|con) (?:cristales|oxalato|urato|[aá]cido [uú]rico)/i, name: "De cristales", main: "Nefropatía por cristales", what: "Cristales precipitados dentro del túbulo.", causes: ["Fármacos: aciclovir, metotrexato, sulfadiazina, ciprofloxacino, amoxicilina", "Litiasis, precipitación de oxalato o ácido úrico"] },
    { re: /mixt|celular/i, name: "Mixtos o celulares", main: "Enfermedad renal activa: depende de las células que contengan", what: "Contienen hematíes, leucocitos o células tubulares.", causes: ["Glomerulonefritis proliferativa, sobre todo"] },
    {
      re: /hialin/i,
      name: "Hialinos",
      mild: true,
      main: "Inespecíficos: pueden verse en personas sanas",
      what: "Proteína normal del túbulo (uromodulina), sin células. Aislados y sin otras alteraciones tienen poco valor.",
      causes: ["Orina concentrada: deshidratación, diuréticos", "Ejercicio intenso, fiebre", "Fracaso renal agudo prerrenal", "Enfermedad renal crónica"]
    }
  ];
  var UNKNOWN = { name: "Tipo no indicado", main: "El significado depende del tipo de cilindro", what: "Los hialinos pueden ser normales; los hemáticos, leucocitarios o granulosos orientan a enfermedad renal.", causes: [] };
  var CAST_SOURCES = [
    ["Cilindros urinarios. Manual MSD, versión para profesionales", "https://www.msdmanuals.com/es/professional/multimedia/table/cilindros-urinarios"],
    ["Gaggar P, Raju SB. Diagnostic utility of urine microscopy in kidney diseases. Indian J Nephrol 2024", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11303840/"],
    ["Cavanaugh C. Urine sediment exam in AKI. Kidney360 2021 (cocientes de probabilidad)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9136907"],
    ["Xu D, et al. Waxy casts in urine sediment, 2022 (cilindros céreos y biopsia)", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9246008/"]
  ];
  var CAST = /\bcilindr(?:os?\b|uria)/i;
  var NEGATIVE = /\bno (?:se|hay|contiene|presenta)\b|\bausen|\bausentes?\b|\bnegativ|\bsin\b|\bning[uú]n|\bpendiente\b|:\s*no\b|\s0(?:[.,]0+)?\s*(?:$|[\/(]|por\b)/i;
  function isCastLine(line) {
    return line.length <= 160 && CAST.test(line);
  }
  function castContinues(line, next) {
    if (!next || CAST.test(next) || next.length > 60) return false;
    if (/\bcilindros?\s*:?\s*$/i.test(line) && CASTS.some((c) => new RegExp("^(?:" + c.re.source + ")", "i").test(next.trim()))) return true;
    return /^\s*cilindros?(?:\s+[a-záéíóú]+)?\s*:?\s*$/i.test(line) && /^\s*(?:no se|negativ|ausen|escas|aislad|algun|moderad|abundant|\d)/i.test(next);
  }
  function castText(line) {
    const x = line.replace(/\([^()]*\d\s*[-–]\s*\d[^()]*\)|\(\s*[<≤][^()]*\)/g, " ").replace(/\*/g, " ").replace(/\s+/g, " ").replace(/\s*[.;,]\s*$/, "").trim();
    return x.replace(/(^|\s)([A-ZÁÉÍÓÚÑ])(?=[a-záéíóúñ])/g, (_, s, c) => s + c.toLowerCase());
  }
  function withinRange(p) {
    const m = p.match(/(\d+(?:[.,]\d+)?)[^()\d]*\(\s*(?:(\d+(?:[.,]\d+)?)\s*[-–]|[<≤])\s*(\d+(?:[.,]\d+)?)/);
    if (!m) return false;
    const n4 = (s) => Number(s.replace(",", "."));
    return n4(m[1]) <= n4(m[3]);
  }
  function castPhrases(text) {
    const parts = text.split(/;|\n|[,.](?!\d)|\s(?=(?:(?:y|e|pero)\s+)?(?:sin|no se \S+|ausencia de)\s+(?:\S+\s+)?cilindr)|\s[ye]\s+(?=(?:\S+\s+)?(?:c[eé]lulas|cristales|leucocitos|hemat[ií]es|bacterias|bacteriuria|levaduras|moco|filamentos|cilindr))/i);
    const out = [];
    let open = false, negative = false;
    for (const raw of parts) {
      const p = (raw || "").trim();
      if (!p) continue;
      const at = p.search(CAST);
      if (at >= 0) {
        const kept = p.match(/\b(?:salvo|excepto)\b(.*)$/i);
        negative = !kept && (NEGATIVE.test(p) || withinRange(p));
        open = true;
        if (!negative) out.push(kept ? kept[1] : p.slice(at));
      } else if (open && /^(?:(?:y|e)\s+)?(?:escasos|aislados|algunos|moderados|abundantes)?\s*[a-záéíóú-]+(?:\s+(?:y|e)\s+[a-záéíóú-]+)?(?:\s+(?:escasos|aislados))?$/i.test(p) && CASTS.some((c) => c.re.test(p)) && !/leucocitos|hemat[ií]es|celulas|células|uria\b/i.test(p)) {
        if (!negative) out.push(p);
      } else open = false;
    }
    return out;
  }
  function castReview(items) {
    const found = /* @__PURE__ */ new Set();
    let unknown = false;
    for (const e of items) {
      if (!/^sedimento_/.test(e.key) || e.historical) continue;
      for (const p of castPhrases(e.line)) {
        const hits = CASTS.filter((c) => c.re.test(p)).filter((c, _, all) => !(c.name === "Granulosos" && all.some((o) => o.name === "Granulosos marrones")) && !(c.name === "Hialinos" && /hialino\s*-?\s*granul/i.test(p)) && !(c.name === "Mixtos o celulares" && all.length > 1) && !(c.name === "Pigmentados" && all.length > 1));
        if (hits.length) hits.forEach((c) => found.add(c));
        else unknown = true;
      }
    }
    const casts = CASTS.filter((c) => found.has(c)).map(({ name, main, what, causes, mild }) => ({ name, main, what, causes, mild: !!mild }));
    if (unknown && !casts.length) casts.push({ ...UNKNOWN, mild: true });
    return { casts, sources: CAST_SOURCES };
  }

  // ../src/analiticas/liquidos.ts
  var FLUIDS = [
    [/(?:\bliq(?:uido)?\.?\s+)?\bpleural\b/, { id: "pleural", title: "Líquido pleural" }],
    [/\bliq(?:uido)?\.?\s+(?:ascitico|peritoneal)\b|\bascitico\b|\bliquido de (?:ascitis|paracentesis)\b/, { id: "ascitico", title: "Líquido ascítico" }],
    [/\bliq(?:uido)?\.?\s+cefalorraquideo\b|\bcefalorraquideo\b|\blcr\b/, { id: "lcr", title: "LCR" }],
    [/\bliq(?:uido)?\.?\s+(?:sinovial|articular)\b|\bsinovial\b/, { id: "sinovial", title: "Líquido sinovial" }],
    [/\bliq(?:uido)?\.?\s+pericardico\b|\bpericardico\b/, { id: "pericardico", title: "Líquido pericárdico" }]
  ];
  var FLUID_TITLES = Object.fromEntries(FLUIDS.map(([, f]) => [f.id, f.title]));
  function findFluid(line) {
    const norm = clean(line);
    for (const [re, fluid] of FLUIDS) {
      const m = norm.match(re);
      if (m) return { ...fluid, index: m.index ?? 0, length: m[0].length };
    }
    return null;
  }
  function fluidHeader(line) {
    const norm = clean(line).replace(/[:.\-\s]+$/, "");
    if (/\b(?:de|del|en|y|con)$/.test(norm)) return null;
    const f = findFluid(norm);
    if (!f) return null;
    const rest = (norm.slice(0, f.index) + " " + norm.slice(f.index + f.length)).replace(/\b(?:bioquimica|citologia|recuento celular|estudio|analisis|de|del|en|muestra)\b/g, " ").trim();
    return rest ? null : { id: f.id, title: f.title };
  }
  var FLUID_DEF = [
    ["aspecto", "aspecto", "aspecto y color|aspecto|apariencia|color"],
    ["presion", "presión de apertura", "presion de apertura del lcr|presion de apertura|presion de salida del lcr|presion de salida|presion del lcr"],
    ["citologia", "citología", "citologia|anatomia patologica"],
    ["cristales", "cristales", "estudio de cristales|examen de cristales|investigacion de cristales|busqueda de cristales|microscopia de cristales|cristales"],
    ["ph", "pH", "ph"],
    ["hematies", "hematíes", "hematies|eritrocitos|globulos rojos"],
    ["hematocrito", "hematocrito", "hematocrito|hto"],
    ["leucocitos", "leucocitos", "recuento de leucocitos|leucocitos|celulas nucleadas|recuento celular|celulas"],
    ["pmn", "PMN", "polimorfonucleares %|% polimorfonucleares|polimorfonucleares|pmn %|pmn|neutrofilos %|% neutrofilos|neutrofilos"],
    ["mn", "MN", "mononucleares %|% mononucleares|mononucleares|mn %|linfocitos %|% linfocitos|linfocitos"],
    ["eos", "eosinófilos", "eosinofilos %|eosinofilos"],
    ["mesoteliales", "células mesoteliales", "celulas mesoteliales %|celulas mesoteliales"],
    ["proteinas", "proteínas", "proteinas totales|proteinas"],
    ["albumina", "albúmina", "albumina"],
    ["ldh", "LDH", "lactato deshidrogenasa|ldh"],
    ["glucosa", "glucosa", "glucosa"],
    ["ada", "ADA", "adenosina desaminasa|adenosin desaminasa|ada"],
    ["amilasa", "amilasa", "amilasa"],
    ["lipasa", "lipasa", "lipasa"],
    ["colesterol", "colesterol", "colesterol total|colesterol"],
    ["tg", "triglicéridos", "trigliceridos"],
    ["creatinina", "creatinina", "creatinina"],
    ["bilirrubina", "bilirrubina", "bilirrubina total|bilirrubina"],
    ["lactato", "lactato", "acido lactico|lactato"],
    ["sodio", "Na", "sodio|na+|na"],
    ["potasio", "K", "potasio|k+|k"],
    ["cloro", "Cl", "cloruro|cloro|cl-|cl"],
    ["calcio", "calcio", "calcio total|calcio"],
    ["magnesio", "magnesio", "magnesio"],
    ["fosforo", "fosfato", "fosforo|fosfato"],
    ["zinc", "zinc", "zinc|cinc|zn"],
    ["cobre", "cobre", "cobre|cu"],
    ["selenio", "selenio", "selenio"],
    ["plomo", "plomo", "plomo|pb"],
    ["ntprobnp", "NT-proBNP", "nt-probnp|ntprobnp"],
    ["cea", "CEA", "antigeno carcinoembrionario|cea"]
  ];
  var FLUID_ALIASES = FLUID_DEF.flatMap(([key, name, aliases]) => aliases.split("|").map((alias) => ({ key, name, alias }))).sort((a, b) => b.alias.length - a.alias.length);
  var FLUID_ORDER = FLUID_DEF.map((d) => d[0]);
  function fluidAnalyte(label) {
    const norm = clean(label).replace(/[():*]/g, " ").replace(/\s+/g, " ").trim();
    for (const a of FLUID_ALIASES) {
      if (norm === a.alias) return { key: a.key, name: a.name };
    }
    return null;
  }
  function fluidAspect(text) {
    const t = text.replace(/\s+/g, " ").trim();
    const m = t.match(/\baspecto\s+(?:es\s+)?(.+)$/i);
    const out = (m ? m[1] : t).replace(/[.\s]+$/, "").trim();
    return out.length > 160 ? out.slice(0, 157).trim() + "…" : out;
  }
  function crystalText(text) {
    const t = text.replace(/\s+/g, " ").trim().replace(/\s*\bcristales\b/i, "").replace(/^(?:se (?:observan|visualizan|aprecian|identifican)|presencia)\s+(?=de\b)/i, "").replace(/[.\s]+$/, "");
    return t.charAt(0).toLowerCase() + t.slice(1);
  }
  function fluidCellUnit(unit) {
    return unit.replace(/^\s*(?:hem|leu|cel|cél|c[eé]lulas|leucocitos|hemat[ií]es)\s*(?=\/)/i, "");
  }
  var FLUID_TEXT_KEYS = /* @__PURE__ */ new Set(["aspecto", "citologia", "cristales"]);
  var FLUID_RAW = /(?:\b(?:en|de|del)\s+)?(?:\bl[ií]q(?:uido)?\.?\s+(?:pleural|asc[ií]tico|peritoneal|cefalorraqu[ií]deo|sinovial|articular|peric[aá]rdico)|\bpleural|\basc[ií]tico|\bcefalorraqu[ií]deo|\bLCR|\bsinovial|\bperic[aá]rdico)(?![\p{L}\p{N}])/iu;
  function splitFluidLine(line) {
    const m = line.match(FLUID_RAW);
    if (!m) return null;
    const f = findFluid(m[0]);
    if (!f) return null;
    const fluid = { id: f.id, title: f.title };
    const before = line.slice(0, m.index).replace(/[\s:=–—-]+$/, "").trim();
    const after = line.slice((m.index ?? 0) + m[0].length).replace(/^[\s:=–—-]+/, "");
    if (before) return { fluid, label: before, tail: after, analyte: fluidAnalyte(before) };
    const norm = clean(after);
    for (const a of FLUID_ALIASES) {
      if (norm === a.alias || norm.startsWith(a.alias + " ") || norm.startsWith(a.alias + ":")) {
        return { fluid, label: after.slice(0, a.alias.length), tail: after.slice(a.alias.length).replace(/^[\s:=–—-]+/, ""), analyte: { key: a.key, name: a.name } };
      }
    }
    return { fluid, label: "", tail: after, analyte: null };
  }
  function fluidAnalytePrefix(line) {
    const t = line.trim(), norm = clean(t);
    if (/^(?:no )?(?:se )?(?:observan|visualizan|aprecian|identifican|presencia de|ausencia de|abundantes|escasos)\b.*\bcristales\b/.test(norm)) return { label: "Cristales", tail: t, analyte: { key: "cristales", name: "cristales" } };
    for (const a of FLUID_ALIASES) {
      if (norm === a.alias || norm.startsWith(a.alias + " ") || norm.startsWith(a.alias + ":")) {
        return { label: t.slice(0, a.alias.length), tail: t.slice(a.alias.length).replace(/^[\s:=–—-]+/, ""), analyte: { key: a.key, name: a.name } };
      }
    }
    return null;
  }

  // ../src/analiticas/filas.ts
  function matchEntry(line) {
    const norm = clean(line).replace(/^[\-•\s]+/, ""), src = line.replace(/^[\-•\s]+/, "");
    let found = null;
    for (const a of ALIASES) {
      if (norm.startsWith(a.alias)) {
        const next = norm[a.alias.length] || "";
        if (next && !/[^\p{L}\p{N}]/u.test(next) || !monoAliasOk(a.key, a.alias, norm) || !aliasOk(a, norm, src)) continue;
        found = a;
        break;
      }
    }
    if (!found || found.section === "autoinmunidad") {
      const auto = matchAuto(norm);
      if (auto && (!found || auto.alias.length > found.alias.length)) found = auto;
    }
    if (found && found.section === "autoinmunidad" && NOT_AUTO.test(norm.slice(found.alias.length))) return null;
    return found;
  }
  function stripReferencePrefix(line) {
    const m = line.match(/^\s*(\(\s*[<>]?\s*[-\d.,]+\s*[-–]\s*[-\d.,]+\s*\)|\(?\s*<\s*[\d.,]+\s*\)?)\s+(.*)$/);
    return m ? { reference: m[1].replace(/^\(|\)$/g, "").trim(), rest: m[2] } : { reference: "", rest: line };
  }
  function normalizeSESLine(line) {
    let src = line.trim();
    const leading = stripReferencePrefix(src), ref = leading.reference;
    let body = leading.rest;
    const m = body.match(/^(?<value>(?:[<>]=?\s*)?[-+]?\d+(?:[.,]\d+)*|Negativo|Positivo|Normal|Trazas)\s+(?<name>[A-ZÁÉÍÓÚa-záéíóú][^:]*)$/i);
    if (m) {
      const named = m.groups.name.trim();
      const match = findEntryAnywhere(named);
      if (match && match.pos === 0) {
        const raw = m.groups.value;
        return { line: named.slice(0, match.length) + ": " + raw + " " + named.slice(match.length) + (ref ? " (" + ref + ")" : ""), prefixed: true };
      }
    }
    if (ref) {
      const match = findEntryAnywhere(body);
      if (match && match.pos === 0) return { line: body + " (" + ref + ")", prefixed: false };
    }
    return { line: src, prefixed: false };
  }
  function findEntryAnywhere(line) {
    const n4 = clean(line);
    for (const a of ALIASES) {
      const idx = n4.indexOf(a.alias);
      if (idx !== 0) continue;
      const next = n4[a.alias.length] || "";
      if (next && /[\p{L}\p{N}]/u.test(next) || !monoAliasOk(a.key, a.alias, n4) || !aliasOk(a, n4, line.trim())) continue;
      return { ...a, pos: idx, length: a.alias.length };
    }
    return null;
  }
  function isHeader(gn) {
    if (/^(?:hemograma)(?:\s+hemograma)?$/.test(gn)) return "hemograma";
    if (/^orina\s+(?:de\s+|en\s+)?24\s*h(?:oras)?$|^bioquimica\s+(?:de|en)\s+orina\s+(?:de\s+)?24\s*h(?:oras)?$/.test(gn)) return "orina";
    if (/^(?:sistematico orina|sistematico de orina|sedimento urinario)$/.test(gn)) return "orina";
    if (/^(?:analisis de orina|urianalisis|sedimento microscopico)(?:\s|$)/.test(gn)) return "orina";
    if (/^coacgoualgaucliaocnion$/.test(gn)) return "coagulacion";
    if (/^bioqbuioimquicimai cean esna snagrere$/.test(gn)) return "bioquimica";
    if (/^(?:bioquimica en sangre|oquimica en sangre|bioquimica)(?:\s+bioquimica en sangre)?$/.test(gn)) return "bioquimica";
    if (/^(?:metabolismo lipidico|perfil lipidico)(?:\s+metabolismo lipidico)?$/.test(gn)) return "lipidico";
    if (/^(?:bioquimica en orina aislada|orina|sedimento urinario)(?:\s+bioquimica en orina aislada)?$/.test(gn)) return "orina";
    if (/^(?:hormonas|hormona)(?:\s+hormonas)?$/.test(gn)) return "hormonas";
    if (/^(?:farmacos|niveles de farmacos|farmacos en sangre|monitorizacion (?:de farmacos|farmacologica|terapeutica)|farmacologia|farmacocinetica|toxicologia)$/.test(gn)) return "farmacos";
    if (/^(?:marcadores\s+tumorales|marcadores\s+oncologicos)(?:\s+marcadores\s+tumorales)?$/.test(gn)) return "tumorales";
    if (/^(?:proteinas especiales)(?:\s+proteinas especiales)?$/.test(gn)) return "pcr";
    if (/^(?:hemoglobina hplc)(?:\s+hemoglobina hplc)?$/.test(gn)) return "diabetico";
    if (/^(?:serologias?|serologia viral)(?:\s+.*)?$/.test(gn)) return "serologias";
    if (/(?:^|\s)(?:orina aislada|bioquimica en orina)(?:$|\s)/.test(gn)) return "orina";
    if (/^(?:microbiologia|icrobiologia|bacteriologia|estudios microbiologicos)(?:\s+.*)?$/.test(gn)) return "microbiologia";
    if (/^(?:coagulacion|vitaminas|perfil ferrico|autoinmunidad|gasometria)(?:\s+.*)?$/.test(gn)) return gn.split(" ")[0];
    return "";
  }
  function tidyRows(t) {
    return t.replace(/^[ \t]*(?:[-•*·▪●–]+[ \t]+|\d{1,2}[.)][ \t]+)(?=[A-Za-zÁÉÍÓÚáéíóú])(?!(?:prevenci|rcv|riesgo|muy alto|moderado))/gmi, "").replace(/^[^;\n]{2,80};\s*[<>*]?\s*-?\d[\d.,]*\s*;[^\n]*$/gm, (x) => x.replace(/\s*;\s*/g, " ")).replace(/(^|[\s:])(\d{1,3})[ \u202f\u2009](\d{3})(?=[ \t]*(?:c[eé]l\S*)?\/[ \t]*(?:mm3|mm³|[uµμ]l))/gim, "$1$2.$3").replace(/\bac\.?[ \t]+(?=(?:f[oó]lico|[uú]rico|l[aá]ctico|valproico|micofen[oó]lico)\b)/gi, "ácido ").replace(/^([ \t]*gasometr[ií]a\b[^:\n]{0,40}):?[ \t]+(?=pH\b[\s:]*\d)/gim, "$1\n").replace(/^[ \t]*((?:anal[ií]tica|laboratorio|as|hemograma|bioqu[ií]mica|coagulaci[oó]n|orina|gasometr[ií]a)[^:\n\d]{0,30}):[ \t]*(?=\S)([^\n]*)$/gim, (x, h, b) => matchEntry(b) && /\d/.test(b) && numericOrQualitative(b.slice(matchEntry(b).alias.length)) ? (/^(?:anal|labor|as\b)/i.test(h) ? "" : h + "\n") + b : x).replace(/^[ \t]*(l[ií]quido\s+[a-záéíóú]+|LCR)[ \t]*:[ \t]*([^\n]+)$/gim, (x, h, b) => {
      const p = b.split(/[,;]\s+(?=[A-Za-zÁÉÍÓÚáéíóú])/);
      return p.length > 1 && fluidHeader(h) && p.every((y) => fluidAnalytePrefix(y) && /\d/.test(y)) ? p.map((y) => h + ": " + y.replace(/\.\s*$/, "")).join("\n") : x;
    });
  }
  function normalizeSource(source) {
    let t = String(source || "").replace(/&#x([0-9a-f]+);/gi, (_, n4) => String.fromCodePoint(parseInt(n4, 16))).replace(/&#(\d+);/g, (_, n4) => String.fromCodePoint(+n4)).replace(/&nbsp;/gi, " ").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&amp;/gi, "&").replace(/\\\*/g, "*").replace(/\*\*/g, "").replace(/\\\|/g, "|").replace(/\r/g, "").replace(/[\u00a0\u200b\u200c\u200d]/g, " ").replace(/([\p{L})\]])\s*\.{3,}\s*(?=[<>≤≥]?\s*-?\d)/gu, "$1 ").replace(/(^|[ \t|])(\*{1,3})(?=[<>≤≥]?\s*-?\d)/gm, "$1$2 ").replace(/^(.*\bfiltrado glomerular\b.*\d.*?)\s+indicador\s+erc\b.*$/gim, "$1");
    t = tidyRows(t);
    const copiedViewer = /(?:\|[^\n]*\bTEL\s*:|\|\s*[-:]+\s*\|)/i.test(t);
    t = t.split("\n").map((l) => {
      if (/^\s*\|.*\|\s*$/.test(l)) {
        const cells = l.replace(/^\s*\||\|\s*$/g, "").split("|").map((x) => x.trim());
        if (cells.every((x) => !x || /^:?-{1,}:?$/.test(x))) return "";
        const name = cells[0] || "";
        if (!name || /^\s*\(?[-+]?\d+(?:[.,]\d+)?\s*[-–]\s*\d+\)?\s*$/.test(name)) return "";
        if (/^TEL\s*:/i.test(name)) return "";
        if (cells.length >= 3 && cells.some((x) => /^TEL\s*:/i.test(x))) {
          const value = (cells[2] || cells[1] || "").trim();
          const range = (cells[3] || "").trim();
          return [name, value, /^\([^()]*\)$/.test(range) ? range : ""].filter(Boolean).join(" ");
        }
        return cells.filter(Boolean).join(" ");
      }
      if (copiedViewer && /^(?:SUERO|ORINA|SANGRE (?:EDTA|ARTERIAL|VENOSA)|PLASMA CITRATO)\s*$/i.test(l.trim())) return "";
      if (copiedViewer && /^(?:Un valor de NT-proBNP|Por otra parte los valores ajustados|Un de NT-proBNP)/i.test(l.trim())) return "";
      return l;
    }).join("\n");
    if (copiedViewer) t = t.replace(/\bNT-proBNP\s*\n\s*([<>]?\s*\d[\d.,]*\s*pg\/mL)\b/gi, "NT-proBNP $1");
    t = t.replace(/(concentraci[oó]n de hemoglobina corpuscular)\s*\n\s*(media eritrocitaria)/gi, "$1 $2").replace(/(tiempo parcial de tromboplastina activado)\s*\n\s*(\(aPTT\))/gi, "$1 $2").replace(/(tiempo de tromboplastina parcial activada)\s*\n\s*(\(aPTT\))/gi, "$1 $2");
    t = joinFluidRows(t);
    t = joinViewerBlocks(t);
    t = joinSediment(t);
    t = t.replace(/(\(\s*[<>]?\s*[-\d.,]+\s*[-–])\s*\n\s*([-\d.,]+\s*\))/g, "$1 $2");
    const vertical = t.split("\n").map((x) => x.trim()).filter(Boolean), merged = [];
    const VALUE_CELL = /^[* ]*[<>≤≥]?\s*-?\d[\d.,]*(?:\s+(?:[a-zµμ%°][^;]{0,40}))?\s*\*?$/i, QUAL_CELL = /^(positivo|negativo|reactivo|no reactivo|detectado|no detectado)\b/i;
    const UNIT_CELL = /^(?:[a-zµμ%°][a-zµμ%°0-9^\/.·*\- ]{0,24}|(?:x\s*)?10\s*\^?\s*\d+\s*\/\s*[a-zµμ]+)$/i, RANGE_CELL = /^[(\[]?\s*[<>≤≥]?\s*-?[\d.,]+\s*(?:[-–—]\s*-?[\d.,]+)?\s*[)\]]?$/;
    for (let i = 0; i < vertical.length; i++) {
      let l = vertical[i];
      const a = matchEntry(l);
      if (a && clean(l).replace(/[:* ]+$/, "") === a.alias && i + 1 < vertical.length && (VALUE_CELL.test(vertical[i + 1]) || QUAL_CELL.test(vertical[i + 1]))) {
        l += " " + vertical[++i];
        if (i + 1 < vertical.length && /^[<>≤≥]?\s*-?\d[\d.,]*$/.test(vertical[i].replace(/^[* ]+|\*$/g, "")) && UNIT_CELL.test(vertical[i + 1]) && !matchEntry(vertical[i + 1])) l += " " + vertical[++i];
        if (i + 1 < vertical.length && RANGE_CELL.test(vertical[i + 1]) && /[-–—<>≤≥]/.test(vertical[i + 1])) {
          const r = vertical[++i];
          l += " " + (/^[(\[]/.test(r) ? r : "(" + r + ")");
        }
      }
      merged.push(l);
    }
    t = merged.join("\n");
    return t;
  }
  function fluidLabel(line) {
    const x = line.trim();
    if (!x || x.length > 90 || fluidHeader(x)) return null;
    const s = splitFluidLine(x);
    if (!s || !s.label || s.tail.trim()) return null;
    if (!s.analyte && !matchEntry(s.label)) return null;
    return { text: !!s.analyte && FLUID_TEXT_KEYS.has(s.analyte.key) };
  }
  function joinFluidRows(t) {
    if (!/pleural|asc[ií]tico|peritoneal|cefalorraqu|\bLCR\b|sinovial|peric[aá]rdico/i.test(t)) return t;
    const L = t.split("\n"), out = [];
    const VALUE = /^[* ]*[<>≤≥]?\s*-?\d[\d.,]*(?:\s+[^\s].{0,40})?$/, QUAL = /^(?:positivo|negativo|reactivo|no reactivo|detectado|no detectado|normal|trazas)\b/i;
    const stop = (s) => !s.trim() || !!fluidLabel(s) || !!fluidHeader(s) || !!isHeader(clean(s));
    for (let i = 0; i < L.length; i++) {
      const label = fluidLabel(L[i]);
      if (!label) {
        out.push(L[i]);
        continue;
      }
      let j = i + 1;
      while (j < L.length && !L[j].trim()) j++;
      if (j >= L.length || stop(L[j])) {
        out.push(L[i]);
        continue;
      }
      if (label.text) {
        const parts = [];
        let k = j;
        while (k < L.length && L[k].trim() && !fluidLabel(L[k]) && !isHeader(clean(L[k]))) {
          parts.push(L[k].trim());
          k++;
        }
        out.push(L[i].trim() + ": " + parts.join(" "));
        i = k - 1;
        continue;
      }
      const v = L[j].trim();
      if (VALUE.test(v) || QUAL.test(v) || explicitPending(v)) {
        out.push(L[i].trim() + " " + v);
        i = j;
        continue;
      }
      out.push(L[i]);
    }
    return out.join("\n");
  }
  var VB_FLAG = /^(?:\*{1,2}|[HL]{1,2})$/;
  var VB_VALUE = /^[<>≤≥]?\s*-?\d[\d.,]*(?:\s+[^\s(].{0,30})?$/;
  var VB_QUAL = /^(?:negativo|positivo|reactivo|no reactivo|detectado|no detectado|normal|trazas|indetectable)\b.{0,30}$/i;
  var VB_RANGE = /^\(?\s*(?:[<>≤≥]\s*-?[\d.,]+|-?[\d.,]+\s*[-–]\s*-?[\d.,]+)\s*\)?$/;
  function vbName(x) {
    return x.length <= 80 && /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(x) && !VB_VALUE.test(x) && !VB_QUAL.test(x) && !/[:.]$/.test(x);
  }
  function joinViewerBlocks(t) {
    const L = t.split("\n");
    const nb = [];
    for (let i = 0; i < L.length; i++) if (L[i].trim()) nb.push(i);
    const cell = (k) => k < nb.length ? L[nb[k]].trim() : "";
    const plan = [];
    for (let k = 0; k < nb.length - 1; k++) {
      const name = cell(k);
      if (!vbName(name)) continue;
      let j = k + 1, flag = -1;
      if (VB_FLAG.test(cell(j))) {
        flag = j;
        j++;
      }
      const v = cell(j);
      if (!(VB_VALUE.test(v) || VB_QUAL.test(v))) continue;
      if (nb[j] - nb[k] < 2) continue;
      const range = VB_RANGE.test(cell(j + 1)) && !vbName(cell(j + 1)) ? j + 1 : -1;
      plan.push({ k, flag, value: j, range });
      k = range > 0 ? range : j;
    }
    if (plan.length < 3) return t;
    const textPlan = [];
    for (let k = 0; k < nb.length - 1; k++) {
      if (!/^(?:tinci[oó]n de .{2,40}|interpretaci[oó]n del proteinograma|inmunofijaci[oó]n(?: en (?:suero|orina))?)$/i.test(cell(k))) continue;
      const parts = [k + 1];
      let j = k + 1;
      while (j + 1 < nb.length && nb[j + 1] === nb[j] + 1) {
        j++;
        parts.push(j);
      }
      textPlan.push({ k, parts });
      k = j;
    }
    const drop = /* @__PURE__ */ new Set(), repl = /* @__PURE__ */ new Map();
    for (const p of plan) {
      const r = p.range > 0 ? cell(p.range) : "";
      repl.set(nb[p.k], cell(p.k) + " " + cell(p.value) + (r ? " (" + r.replace(/^\(|\)$/g, "").trim() + ")" : ""));
      for (const x of [p.flag, p.value, p.range]) if (x >= 0) drop.add(nb[x]);
    }
    for (const p of textPlan) {
      repl.set(nb[p.k], cell(p.k) + ": " + p.parts.map(cell).join(" "));
      for (const x of p.parts) drop.add(nb[x]);
    }
    sedimentBlock(L, nb, cell, repl, drop);
    return L.map((l, i) => repl.has(i) ? repl.get(i) : drop.has(i) ? "" : l).join("\n");
  }
  var SED_TEXT = /leucocit|hemat[ií]|bacter|c[eé]lul|cilindr|cristal|levadur|hongo|moco|mucos|filament|tricomon|esperm|oxalat|urato|[aá]cido [uú]rico|fosfat|campo|escas|moderad|abundant|aislad|v[ií]as|epitel|no se observ|sin alteraci|negativo|normal/i;
  function sedimentBlock(L, nb, cell, repl, drop) {
    for (let k = 0; k < nb.length - 1; k++) {
      if (!/^sedimento(?:\s+urinario)?$/i.test(cell(k))) continue;
      let j = k + 1;
      if (VB_FLAG.test(cell(j))) j++;
      const phrases = [];
      let cur = "";
      const used = [];
      for (; j < nb.length; j++) {
        const c = cell(j);
        const cont = cur && nb[j] === nb[j - 1] + 1 && !/\.$/.test(cur);
        if (!cont && !SED_TEXT.test(c)) break;
        if (cont) cur += " " + c;
        else {
          if (cur) phrases.push(cur);
          cur = c;
        }
        used.push(j);
      }
      if (cur) phrases.push(cur);
      if (!phrases.length) continue;
      repl.set(nb[k], cell(k) + ": " + phrases.map((x) => x.replace(/\s+/g, " ").replace(/\.$/, "").trim()).join(", "));
      if (nb[k + 1] !== void 0 && VB_FLAG.test(cell(k + 1))) drop.add(nb[k + 1]);
      for (const x of used) drop.add(nb[x]);
      k = used[used.length - 1];
    }
  }
  var SED_START = /^(?:de\s+\d|m[aá]s\s+de|menos\s+de|[<>]?\s*\d+(?:\s*[-–]\s*\d+)?\s+\S+\s*\/\s*campo|escas|moderad|abundant|frecuent|numeros|algun|aislad|ocasional|presencia|ausencia|no\s+se\s+observ|se\s+observ|sin\s+(?:alterac|elementos)|bacteri|c[eé]lul|cilindr|cristal|levadur|hongo|moco|filament|tricomon|(?:leucocit|hemat[ií]e)\S*\s+(?:aislad|escas|abundant|moderad))/i;
  function joinSediment(t) {
    const L = t.split("\n"), out = [];
    for (let i = 0; i < L.length; i++) {
      const m = L[i].match(/^\s*(sedimento(?:\s+urinario)?)(?:\s*:\s*|\s+|$)[*]?\s*(.*)$/i);
      if (!m || m[2] && !SED_START.test(m[2]) && !SED_TEXT.test(m[2]) || /^no\s+procede/i.test(m[2])) {
        out.push(L[i]);
        continue;
      }
      const phrases = m[2] ? [m[2].trim()] : [];
      let last = i;
      for (let j = i + 1; j < L.length; j++) {
        const c = L[j].trim();
        if (!c) continue;
        const prev = phrases[phrases.length - 1];
        if (prev && j === last + 1 && !/\.$/.test(prev) && /^[a-záéíóúñ(\/]/.test(c) && !SED_START.test(c)) phrases[phrases.length - 1] += " " + c;
        else if (SED_START.test(c) && SED_TEXT.test(c)) phrases.push(c);
        else break;
        last = j;
      }
      if (!phrases.length) {
        out.push(L[i]);
        continue;
      }
      out.push(m[1] + ": " + phrases.map((x) => x.replace(/\s+/g, " ").replace(/\s*\.$/, "").replace(/\.\s+/g, ", ")).join(", "));
      i = last;
    }
    return out.join("\n");
  }
  var LAB_CANCELLED = /\b(?:prueba\s+anulad[ao]|anulad[ao]\s+por\s+regla|no\s+procede|muestra\s+(?:no\s+recibida|no\s+disponible|no\s+procesada|insuficiente|coagulada|hemolizada|hemol[ií]tica|contaminada|rechazada)|(?:tubo|muestra)\s+con\s+(?:hem[oó]lisis|co[aá]gulo)|error\s+(?:de\s+)?laboratorio|determinaci[oó]n\s+no\s+realizada|prueba\s+rechazada|no\s+se\s+realiza|no\s+se\s+ha\s+realizado|incidencias?|hem[oó]lisis|muestra\s+lip[eé]mica|interferencia\s+anal[ií]tica|sin\s+muestra)\b/i;
  var LAB_NOTES = /^(?:servicio\s+extreme[nñ]o\s+de\s+salud|informe\s+(?:parcial|de\s+laboratorio)|(?:determinaci[oó]n|descripci[oó]n)\s+(?:resultado|valor)|(?:v\.?\s*referencia|rango|unidades)\s*$|hem[aá]timetri[aá]|hematolog[ií]a|bioqu[ií]mica|marcadores(?:\s+bioqu[ií]micos)?\s+de\s+anemia|marcadores\s+tumorales|metabolismo\s+lip[ií]dico|serolog[ií]a|microbiolog[ií]a|hormonas|sistem[aá]tico\s+orina|validado\s+por|validadores?\s+cl[ií]nicos?|validadores?\s+t[eé]cnicos?|f\.?\s*firma|n[º°]\s*(?:de\s*)?petici[oó]n|p[aá]gina\s+\d+|resultado\s+rescatado\s+de\s+hist[oó]rico|el\s+resultado\s+mostrado|valores\s+recomendados|riesgo\s+aterog[eé]nico|normal\s+o\s+indicador|cociente\s+no\s+calculable|prueba\s+trepon[eé]mica|determinaci[oó]n\s+cualitativa|un\s+valor\s+de\s+nt-?\s*probnp|no\s+procede\s+la\s+repetici[oó]n|seg[uú]n\s+las\s+recomendaciones)/i;
  var ADMIN_LINE = /^(?:fecha(?:\s+de)?|f\.?(?:\s*ingr|\s*firma)|paciente|solicitante|solicitado\s+por|procedencia|petici[oó]n|n[º°uú]mero|laboratorio|hospital|servicio\s+(?:extreme[nñ]o|de)|muestra|sexo|edad|unidad|identificador|secci[oó]n|observaciones|comentarios\s+generales|nombre|apellidos|cip|dni|nss|domicilio|poblaci[oó]n|provincia|cama|centro\s+solicitante|diagn[oó]stico|categ\.?)\b/i;
  var PERSONAL_LINE = /(?:\b(?:dni|nie|cip|nss|nhc|n\.?\s*h\.?\s*c|fn|f\.?\s*nac(?:imiento)?|fecha\s+de\s+nacimiento|domicilio|direcci[oó]n|tlf|tel[eé]fono|m[oó]vil|nombre|apellidos?|paciente|identificador|n[ºo°]?\s*(?:de\s+)?historia|historia\s+cl[ií]nica|cama|habitaci[oó]n|solicitante|validado\s+por|m[eé]dico|facultativo)\s*[:.]|\b(?:nhc|dni|nie|cip|nss)\b\s*[:.\-]?\s*[A-Z]{0,4}\d|\bdatos\s+del\s+paciente\b|\bnombre\s+y\s+apellidos\b|\b\d{8}\s?[A-HJ-NP-TV-Z]\b|\b[XYZ]\d{7}\s?[A-Z]\b)/i;
  function splitAnalytes(line) {
    const RNG = "(?:\\s*[(\\[][^()\\[\\]]*[)\\]])?";
    const both = line.match(new RegExp("^([A-Za-zÁÉÍÓÚáéíóúñ ]{4,24}?)[\\s:]+([\\d.,]+\\s*%" + RNG + ")[\\s,;]+\\(?([\\d.,]+\\s*(?:x\\s*)?(?:10|\\/|miles|k\\/)[^()]*" + RNG + ")\\)?\\s*$", "i")) || line.match(new RegExp("^([A-Za-zÁÉÍÓÚáéíóúñ ]{4,24}?)[\\s:]+([\\d.,]+\\s*(?:x\\s*)?(?:10|\\/|miles|k\\/)[^()%]*?" + RNG + ")[\\s,;]+\\(?([\\d.,]+\\s*%" + RNG + ")\\)?\\s*$", "i"));
    if (both && ["neutro", "linfo", "mono", "eos", "baso", "retic"].includes(matchEntry(both[1])?.key || "")) return [both[1] + " " + both[2], both[1] + " " + both[3]];
    const pair = line.match(/^\s*(GOT|AST|GPT|ALT)\s*\/\s*(GOT|AST|GPT|ALT)\s*:?\s*(\d[\d.,]*)\s*\/\s*(\d[\d.,]*)\s*(\S*)\s*$/i);
    if (pair && /ast|got/i.test(pair[1]) !== /ast|got/i.test(pair[2])) return [pair[1] + " " + pair[3] + " " + pair[5], pair[2] + " " + pair[4] + " " + pair[5]].map((x) => x.trim());
    if (line.length > 220 || !/\d/.test(line)) return [line];
    const cuts = [0];
    const re = /([,;]\s*|\.\s+|\s[\/|–-]\s+|\d(?:\s*[a-zµμ%°\/^0-9]{1,12})?\s+)(?=[A-Za-zÁÉÍÓÚáéíóúÑñ])/g;
    let m;
    while (m = re.exec(line)) {
      const at = m.index + m[0].length;
      const a = matchEntry(line.slice(at));
      if (a) cuts.push(at);
      re.lastIndex = at;
    }
    if (cuts.length < 2) return [line];
    const parts = cuts.map((c, i) => line.slice(c, cuts[i + 1]).replace(/(?:[,;.\s]|\s[\/|–-])+$/, "").trim());
    const ok = parts.every((p) => {
      const a = matchEntry(p);
      if (!a) return false;
      const v = numericOrQualitative(p.slice(a.alias.length).replace(/^[\s:=–—]+/, ""));
      return v && !v.columns;
    });
    return ok ? parts : [line];
  }

  // ../src/analiticas/genetica.ts
  var TITLE = /^(?:(?:area|seccion|unidad|laboratorio|informe|servicio)\s+(?:de\s+)?)?(?:genetica\b|citogenetica|farmacogenetica|farmacogenomica|(?:estudio|analisis|diagnostico|test|prueba|panel)s?\s+(?:de\s+)?(?:genetic|farmacogenetic|citogenetic|mutacion|genotip))/;
  var MAYBE_TITLE = /^(?:biologia molecular|(?:estudio\s+)?molecular\b|(?:estudio|perfil|panel)\s+(?:de\s+)?(?:trombofilia|hemocromatosis|celiaquia|hla)|trombofilia|tipaje\s+hla)/;
  var GENE = /(?:\bhla\b|\bfactor v (?:de )?leiden\b|\bleiden\b|\bg1691a\b|\bg20210a\b|\b(?:c282y|cys282tyr|h63d|s65c|mthfr|c677t|a1298c|jak ?2|v617f|calr|mpl|hfe|brca ?[12]|dpyd|tpmt|nudt15|ugt1a1|cyp\d\w+|vkorc1|slco1b1|cftr|serpina1|apoe|cariotipo)\b|\bbcr ?[-/:]+ ?abl)/;
  var GENERIC = /\b(?:gen|genes|mutacion(?:es)?|variantes?|polimorfismos?|genotipo|haplotipo|alelos?|exon|translocacion|delecion|duplicacion|expansion|fish|[cgp]\.\(?[a-z]*\d+)/;
  var MICROBE = /\b(?:mec ?[ac]|kpc|oxa|ndm|vim|imp|ctx|blee|rpob|katg|inha|van ?[ab]|toxina\w*|resistencia\w*|virus|bacteri\w*|mycobacterium|chlamydia\w*|neisseria|influenza|sars|papiloma|vph|adn viral|arn)\b/;
  var RESULT = "(?:hetero[cz]ig\\w+|homo[cz]ig\\w+|hemi[cz]ig\\w+|no\\s+mutad\\w+|mutad\\w+|no\\s+(?:se\\s+)?detecta\\w*|(?:se\\s+)?detecta\\w*|positiv\\w+|negativ\\w+|normal|ausen\\w+|presen(?:te|cia)|no\\s+portador\\w*|portador\\w*|nativ[oa]|wild\\s*type|patogenica|probablemente\\s+\\w+|benigna|significado\\s+incierto|metabolizador\\w*|pendiente|genotipo|haplotipo)";
  var RESULT_RE = new RegExp("\\b" + RESULT + "\\b");
  var ONLY_RESULT = new RegExp("^" + RESULT + "\\b");
  var PROSE = /\b(?:guias?|segun|recom\w+|recomienda\w*|aconseja\w*|asocia\w*|aumenta\w*|incrementa\w*|riesgo|interpretacion\w*|metodo\w*|metodologia|tecnicas?|sensibilidad|especificidad|limitacion\w*|bibliografia|referencias?|criterios|consejo|asesoramiento|familiares|portadores|pueden?|podria\w*|predictivo|enfermedad(?:es)?|pacientes?|comentarios?|notas?|observacion\w*|clasifican?|frecuencia|prevalencia|poblacion|estudio realizado|et al|se (?:requiere|detecta en|considera|encuentra)|debe\w*)\b/;
  var COMMENT_LABEL = /^(?:interpretacion|comentarios?|nota|metod\w+|tecnica|limitacion\w*|bibliografia|referencias?|observacion\w*|recomendacion\w*|informacion|significado|guias?|descripcion|indicacion|motivo)\b/;
  var OUTCOME = /^(?:resultados?|conclusion(?:es)?|diagnostico genetico|clasificacion(?: de la variante)?|genotipo|haplotipo|cariotipo|formula cromosomica|gen(?:es)?|variante|carga alelica|fraccion alelica|frecuencia alelica|vaf|ratio bcr\S*)\s*[:\s]/;
  var NEXT = /^(?:hematologia|bioquimica|serologia|microbiologia|hormonas|marcadores|metabolismo|sistematico|coagulacion|autoinmunidad|inmunologia|proteinograma|electroforesis|frotis|inmunofijacion|gasometria|orina|liquido|alergia|vih\b|vh[abcde]\b|hepatitis|hbsag|anti-?\s?\w|anticuerpos|ac\.|antigeno|sifilis|rpr\b|pcr\b|tinci)/;
  var VALUE_ROW = /^[^.:]{2,50}[:\s]\s*[*<>]?\s*\d+(?:[.,]\d+)?\s*(?:%|\S{1,8}\/\S{1,6}|segundos|s|u|ui)\s*(?:[(\[][^)\]]*[)\]])?\s*$/i;
  var words = (s) => s.trim().split(/\s+/).length;
  var strong = (c) => GENE.test(c) && !MICROBE.test(c);
  var alleleLoad = (c) => /^(?:carga alelica|fraccion alelica|frecuencia alelica|vaf|ratio bcr)/.test(c);
  function resultRow(line, titled) {
    const c = clean(line);
    if (MICROBE.test(c) || COMMENT_LABEL.test(c) || PROSE.test(c) || words(c) > 14) return false;
    if (strong(c) && (RESULT_RE.test(c) || /\*\s?\d|:\s*\S/.test(c))) return true;
    return titled && (alleleLoad(c) && /\d/.test(c) || OUTCOME.test(c) && !/^(?:resultados?|conclusion(?:es)?)\s*:?\s*$/.test(c) || GENERIC.test(c) && RESULT_RE.test(c) || new RegExp("^[^:]{2,60}:\\s*" + RESULT + "\\b").test(c));
  }
  function ends(line) {
    const c = clean(line);
    if (strong(c) || alleleLoad(c)) return false;
    if (isHeader(c) || NEXT.test(c) || CULTURE_RE.test(c) || VALUE_ROW.test(line.trim()) && !PROSE.test(c)) return true;
    const hit = matchEntry(line);
    if (!hit || PROSE.test(c) || words(c) > 12) return false;
    return !!numericOrQualitative(line.replace(/^[\-•\s]+/, "").slice(hit.alias.length).replace(/^[\s:=]+/, ""));
  }
  function toItem(line, n4) {
    const t = line.trim().replace(/^[\-•*\s]+/, "").replace(/\*\s+(?=\d)/g, "*").replace(/\s+/g, " ").replace(/[.\s]+$/, "");
    const c = clean(t), colon = t.search(/:(?!\d)/), at = c.length === t.length ? c.search(RESULT_RE) : -1;
    const cut = colon > 0 ? colon : at > 0 ? at : t.length;
    const name = t.slice(0, cut).replace(/[\s,:–—-]+$/, ""), raw = t.slice(cut).replace(/^[\s,:–—-]+/, "");
    const qualifier = /^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(raw) ? raw.charAt(0).toLowerCase() + raw.slice(1) : raw;
    return { key: "gen_" + clean(raw ? name : "estudio " + n4).replace(/[^a-z0-9]+/g, "_"), name: raw ? name : "Estudio genético", short: name, section: "genetica", num: NaN, raw: qualifier, unit: "", range: null, abnormal: null, line: t, qualitative: true };
  }
  function takeGenetics(text) {
    const L = text.split("\n"), out = [], items = [], notes = [];
    let dropped = false;
    const nextFull = (i) => {
      let j = i + 1;
      while (j < L.length && (!L[j].trim() || /^[\s*]+$/.test(L[j]))) j++;
      return j;
    };
    const split = (i, titled) => {
      const c = clean(L[i]), j = nextFull(i);
      if (j >= L.length || words(c) > 9 || PROSE.test(c) || COMMENT_LABEL.test(c) || RESULT_RE.test(c) || MICROBE.test(c) || !(strong(c) || titled && GENERIC.test(c))) return 0;
      const v = clean(L[j]);
      return ONLY_RESULT.test(v) && words(v) <= 6 && !v.includes(":") && !PROSE.test(v) && !strong(v) ? j : 0;
    };
    for (let i = 0; i < L.length; i++) {
      const c = clean(L[i]);
      let titled = TITLE.test(c) && words(c) <= 12 && !PROSE.test(c);
      if (!titled && MAYBE_TITLE.test(c) && words(c) <= 8) for (let j2 = nextFull(i), n4 = 0; j2 < L.length && n4 < 3 && !titled; j2 = nextFull(j2), n4++) {
        if (resultRow(L[j2], true) || split(j2, true)) titled = true;
        else if (ends(L[j2])) break;
      }
      if (!c || !titled && !resultRow(L[i], false) && !split(i, false)) {
        out.push(L[i]);
        continue;
      }
      const before = items.length;
      let prose = false;
      let j = titled && !(resultRow(L[i], false) || split(i, false)) ? i + 1 : i;
      for (; j < L.length; j++) {
        const line = L[j].trim(), k = clean(line);
        if (!line || /^\*+$/.test(line)) continue;
        const continued = prose && j > 0 && !!L[j - 1].trim() && /^[a-záéíóúñ(]/.test(line);
        if (!continued) {
          if (resultRow(line, titled)) {
            items.push(toItem(line, items.length));
            prose = false;
            continue;
          }
          const v = split(j, titled);
          if (v) {
            items.push(toItem(line.replace(/:\s*$/, "") + ": " + L[v].trim(), items.length));
            j = v;
            prose = false;
            continue;
          }
          if (ends(line)) break;
          if (ADMIN_LINE.test(k) && !PROSE.test(k)) {
            out.push(L[j]);
            continue;
          }
        }
        const comment = continued || PROSE.test(k) || COMMENT_LABEL.test(k);
        if (!titled && !comment) break;
        const outcome = line.match(/^(?:resultados?|conclusi[oó]n(?:es)?)\s*:\s*(.+)$/i);
        if (titled && outcome) {
          const s = outcome[1].split(/\.\s+/)[0];
          if (RESULT_RE.test(clean(s)) && !/guias?|recom/.test(clean(s))) {
            items.push(toItem("Resultado: " + s, items.length));
            prose = true;
            continue;
          }
        }
        prose = true;
        dropped = true;
      }
      if (items.length === before) notes.push({ line: "Estudio genético", reason: "No se ha identificado el resultado: comprueba el informe original" });
      i = j - 1;
    }
    return { text: out.join("\n"), items, notes, dropped };
  }

  // ../src/analiticas/rechazos.ts
  var ADEQUATE = "(?:indicad|justificad|necesari|oportun|pertinente|adecuad|procedente|conveniente)";
  var REQUEST = "(?:peticion|solicitud|prueba|determinacion|estudio|analisis|proteinograma|electroforesis|inmunofijacion|repeticion)";
  var REJECTION = new RegExp("\\b(?:" + [
    "no (?:se )?(?:ha |han |va a |van a )?(?:realiza|realizar|realizan|realizara|realizado|realizamos|efectua|efectuado|procesa|procesado|repite|repetir|repetira|repetido|tramita|tramitado)(?= |$|[,.;:])",
    "no procede",
    "no (?:se )?(?:ha |han )?(?:considera|consideramos|considerado|cree|estima|ve|encuentra|juzga)(?: que)?(?: \\w+){0,4} " + ADEQUATE + "\\w*",
    "no (?:esta|estaria|es|seria|resulta|parece|queda)(?: \\w+){0,2} " + ADEQUATE + "\\w*",
    "no (?:cumple|cumplen|cumplir|cumplirse|reune|reunir)(?: con)?(?: \\w+){0,2} (?:criterio|requisito|indicacion|condicion)\\w*",
    REQUEST + "(?: \\w+){0,3} (?:no (?:realizad|adecuad|justificad|indicad|procedente|pertinente)\\w*|(?:rechazad|desestimad|denegad|cancelad)\\w*)",
    "se (?:ha |han )?(?:rechaza|rechazan|rechazado|desestima|desestimado|cancela|cancelado|deniega|denegado)(?= |$|[,.;:])",
    "criterios? de (?:adecuacion|rechazo)",
    "adecuacion de la (?:demanda|solicitud|peticion)",
    "intervalo minimo de (?:repeticion|solicitud)",
    "(?:falta|ausencia) de (?:justificacion|indicacion|informacion clinica|datos clinicos)",
    "sin (?:justificacion|indicacion) clinica"
  ].join("|") + ")");
  var REQUESTED = new RegExp("\\b" + REQUEST + "\\b");
  var PREVIOUS = /\b(?:previ[oa]s?|previamente|anterior(?:es|mente)?|ultim[oa]s?|reciente(?:s|mente)?|hace (?:menos|mas|\d|un|dos|tres|pocos)|historico|paciente|dispone|consta|tiene|existe|sospecha|(?:19|20)\d\d)\b/;
  var COMMENT = /\b(?:laboratorio|solicit\w*|peticion\w*|clinic[oa]s?|criterios?|protocolos?|repet\w*|repeticion|contact\w*|sospecha|indicad[oa]s?|indicacion\w*|justific\w*|determinacion\w*|prueba|adecuacion|guias?|recomienda\w*|recomendacion\w*|consult\w*|analista|facultativ[oa]|precis[ae]\w*|intervalo minimo)\b/;
  var FINDING = /\b(?:componente (?:monoclonal|m)|(?:banda|pico|proteina|gammapatia)s? (?:mono|oligo|bi|poli)clonal(?:es)?|policlonal|oligoclonal|patron|hiper\w{4,}|hipo\w{4,}|sin alteraciones|se (?:observa|detecta|aprecia|identifica|aisla|confirma)n?)\b/;
  var PROTEIN_TITLE = /^\s*(?:proteinograma(?:\s+(?:s[eé]rico|en suero|en sangre))?|electroforesis\s+(?:de\s+)?prote[ií]nas(?:\s+s[eé]ricas|\s+en suero)?)(?=\s|:|$)/i;
  var COMPARED = /\b(?:similar|respecto|igual|sin cambios|persiste\w*|estable|compar\w*)\b|^(?:no )?se (?:observa|detecta|aprecia|identifica)/;
  var previous = (c) => PREVIOUS.test(c) && !COMPARED.test(c);
  function hasValue(line) {
    const hit = matchEntry(line);
    if (!hit) return false;
    const val = numericOrQualitative(line.replace(/^[\-•\s]+/, "").slice(hit.alias.length).replace(/^[\s:=]+/, ""));
    return !!val && !val.qualitative && /^\s*[:=*]?\s*[*<>≤≥]?\s*\d/.test(line.replace(/^[\-•\s]+/, "").slice(hit.alias.length));
  }
  var finding = (s) => {
    const c = clean(s);
    return FINDING.test(c) && !previous(c) && !REJECTION.test(c);
  };
  var boundary = (line) => {
    const c = clean(line);
    return !!isHeader(c) || ADMIN_LINE.test(c) || LAB_NOTES.test(c) || PERSONAL_LINE.test(line) || hasValue(line);
  };
  function continues(line) {
    const t = line.trim();
    if (!t || boundary(t) || /^[^:]{2,60}:/.test(t) || finding(t)) return false;
    return /^[a-záéíóúñ(]/.test(t) && t.split(/\s+/).length > 1 || COMMENT.test(clean(t)) && t.split(/\s+/).length > 3 || REJECTION.test(clean(t));
  }
  function dropRejections(text) {
    const L = text.split("\n"), out = [];
    let removed = 0;
    for (let i = 0; i < L.length; i++) {
      const line = L[i];
      if (!line.trim() || PERSONAL_LINE.test(line) || /rescatado de hist[oó]rico/i.test(line) || hasValue(line) && !REJECTION.test(clean(line))) {
        out.push(line);
        continue;
      }
      let end = i;
      while (end + 1 < L.length && continues(L[end + 1])) end++;
      const joined = L.slice(i, end + 1).map((x) => x.trim()).reduce((a, b) => a + (/^[a-záéíóúñ(]/.test(b) ? " " : "\n") + b);
      if (!REJECTION.test(clean(joined))) {
        out.push(line);
        continue;
      }
      if (end === i && LAB_CANCELLED.test(line) && (hasValue(line) || !FINDING.test(clean(line)))) {
        out.push(line);
      } else {
        removed++;
        const kept = [];
        let rejected = false;
        for (const row of joined.split("\n")) {
          const same = [];
          for (const s of row.replace(/([^\s.]\.)\s+/g, "$1\n").split("\n")) {
            const c = clean(s), label = s.match(/^[^:.]{2,60}:\s*/)?.[0] || s.match(PROTEIN_TITLE)?.[0] || "";
            if (REJECTION.test(c)) {
              rejected = true;
              const parts = s.split(/,\s+/), cut = parts.findIndex((p) => REJECTION.test(clean(p)));
              const before = parts.slice(0, cut).join(", ");
              if (cut > 0 && finding(before)) same.push(before + ".");
              else if (PROTEIN_TITLE.test(label)) same.push(label.replace(/[\s:]+$/, ""));
            } else if (rejected ? finding(s) || hasValue(s) : !(previous(c) && (COMMENT.test(c) || FINDING.test(c) || REQUESTED.test(c)))) same.push(s);
            else if (PROTEIN_TITLE.test(label)) same.push(label.replace(/[\s:]+$/, ""));
          }
          if (same.length) kept.push(same.join(" "));
        }
        out.push(...kept);
      }
      i = end;
      for (let j = i + 1; j < L.length; j++) {
        if (!L[j].trim()) continue;
        if (!continues(L[j])) break;
        i = j;
      }
    }
    return { text: out.join("\n"), removed };
  }

  // ../src/analiticas/informe.ts
  function first(items, key) {
    return items.find((x) => x.key === key);
  }
  function historicalLabel(e) {
    return e.historical ? " (" + (e.historicalDate || "resultado de analíticas anteriores") + ")" : "";
  }
  function textValue(e, showUnits) {
    return e.raw + (showUnits && e.unit ? " " + e.unit : "") + historicalLabel(e);
  }
  function fullValue(e, opts) {
    if (e.qualitative) return (e.raw ? e.short + ": " + e.raw : e.short) + historicalLabel(e);
    if (opts.normal && opts.profile !== "alterados" && e.abnormal === "normal" && !e.historical) return e.short + " normal";
    return e.short + " " + textValue(e, opts.units);
  }
  function formattedCell(n4, units = true) {
    return displayNum(Math.round(n4), 0) + (units ? "/mm3" : "");
  }
  var RED_CELL = { vcm: { low: "microcitosis", normal: "normocitosis", high: "macrocitosis", min: 80, max: 100 }, hcm: { low: "hipocromía", normal: "normocromía", high: "hipercromía", min: 27, max: 33 } };
  function redCellText(e, opts) {
    const w = RED_CELL[e.key];
    if (!w || !opts.redCellWords || e.historical || !Number.isFinite(e.num) || !e.abnormal && /[<>≤≥]/.test(e.raw)) return fullValue(e, opts);
    return w[e.abnormal || (e.num < w.min ? "low" : e.num > w.max ? "high" : "normal")] || fullValue(e, opts);
  }
  function makeHemogram(items, opts, profile) {
    if (opts.hemogramShort) {
      const pick = (k) => items.find((e) => e.key === k && (k === "neutro" || k === "linfo" || k === "leucocitos" || k === "plaquetas" ? asCells(e) !== null : true));
      const parts = [];
      for (const k of ["hb", "vcm", "hcm"]) {
        const e = pick(k);
        if (e) parts.push(redCellText(e, opts));
      }
      const w = pick("leucocitos");
      const n5 = pick("neutro"), l2 = pick("linfo");
      if (w) {
        let line = "Leucocitos " + formattedCell(asCells(w), true) + historicalLabel(w);
        const differ = [];
        if (n5) differ.push("neutrófilos " + formattedCell(asCells(n5), true) + historicalLabel(n5));
        if (l2) differ.push("linfocitos " + formattedCell(asCells(l2), true) + historicalLabel(l2));
        if (differ.length) line += " (" + differ.join(", ") + ")";
        parts.push(line);
      } else {
        if (n5) parts.push("Neutrófilos " + formattedCell(asCells(n5), true) + historicalLabel(n5));
        if (l2) parts.push("Linfocitos " + formattedCell(asCells(l2), true) + historicalLabel(l2));
      }
      const pl = pick("plaquetas");
      if (pl) parts.push("Plaquetas " + formattedCell(asCells(pl), true) + historicalLabel(pl));
      return parts;
    }
    const arr = [];
    const skip = /* @__PURE__ */ new Set(["hematíes"]);
    const choose = (k) => {
      if (["leucocitos", "neutro", "linfo", "mono", "eos", "baso", "plaquetas", "retic_abs"].includes(k)) return items.find((x) => x.key === k && asCells(x) !== null) || items.find((x) => x.key === k && x.unit !== "%");
      return items.find((x) => x.key === k);
    };
    const used = /* @__PURE__ */ new Set();
    const add = (e, label) => {
      if (!e) return;
      used.add(e);
      if (skip.has(e.key)) return;
      if (["leucocitos", "neutro", "linfo", "mono", "eos", "baso", "plaquetas", "retic_abs"].includes(e.key)) {
        const n5 = asCells(e);
        if (n5 !== null) arr.push((label || e.short) + (opts.normal && opts.profile !== "alterados" && e.abnormal === "normal" && !e.historical ? " normal" : " " + formattedCell(n5, true) + historicalLabel(e)));
        else if (e.unit !== "%") arr.push((label || e.short) + " " + textValue(e, true));
      } else arr.push(redCellText(e, opts));
    };
    for (const k of ["hb", "hematocrito", "vcm", "hcm", "chcm", "ade"]) add(choose(k));
    const white = choose("leucocitos");
    const whiteDiff = [];
    for (const k of ["neutro", "linfo", "mono", "eos", "baso"]) {
      const e = choose(k);
      if (!e) continue;
      used.add(e);
      const n5 = asCells(e);
      if (n5 === null) {
        if (e.unit !== "%") whiteDiff.push(e.short + " " + textValue(e, true));
        continue;
      }
      let label = e.short.toLowerCase() + " " + formattedCell(n5, true) + historicalLabel(e);
      if (opts.differentialPct) {
        const pct = items.find((x) => x.key === k && x.unit.includes("%"));
        if (pct) label += " (" + pct.raw + " %)";
      }
      whiteDiff.push(label);
    }
    if (white) {
      add(white);
      if (whiteDiff.length && arr.length) arr[arr.length - 1] += " (" + whiteDiff.join(", ") + ")";
    } else if (whiteDiff.length) arr.push(...whiteDiff);
    const ne = choose("neutro"), li = choose("linfo");
    const n4 = ne ? asCells(ne) : null, l = li ? asCells(li) : null;
    if (opts.rnl && n4 !== null && l > 0 && !ne.historical && !li.historical) arr.push("Ratio neutrófilo-linfocito (RNL) " + displayNum(n4 / l, 2));
    add(choose("plaquetas"));
    add(choose("vpm"));
    add(choose("retic_abs"));
    add(choose("retic"));
    for (const e of items) if (!used.has(e) && !skip.has(e.key) && e.unit !== "%" && !["neutro", "linfo", "mono", "eos", "baso"].includes(e.key)) add(e);
    return arr;
  }
  function makeBio(items, opts, profile, needsReview) {
    const arr = [];
    const normal = [];
    const list = [...items];
    for (const e of list) {
      if (ENZYMES.has(e.key)) {
        if (profile === "completo") {
          arr.push(fullValue(e, opts));
          continue;
        }
        if (e.abnormal === "normal") {
          normal.push(e.short);
          continue;
        }
        if (e.abnormal === "high" || e.abnormal === "low") {
          arr.push(fullValue(e, opts));
          continue;
        }
        needsReview.push({ line: e.line, reason: "Enzima sin rango o indicador de alteración; no se puede clasificar" });
        continue;
      } else arr.push(fullValue(e, opts));
    }
    if (normal.length && profile !== "completo") arr.push(normal.join(", ") + " " + (normal.length === 1 ? "normal" : "normales"));
    return arr;
  }
  var ION_LABELS = {
    simbolos: { sodio: "Na", potasio: "K", cloro: "Cl", calcio: "Ca", calcio_corr: "Ca corregido", calcio_ionico: "Ca iónico", calcio_ionico_ph: "Ca iónico a pH 7,4", magnesio: "Mg", fosforo: "P", zinc: "Zn", cobre: "Cu", selenio: "Se", plomo: "Pb" },
    nombres: { sodio: "sodio", potasio: "potasio", cloro: "cloro", calcio: "calcio", calcio_corr: "calcio corregido", calcio_ionico: "calcio iónico", calcio_ionico_ph: "calcio iónico a pH 7,4", magnesio: "magnesio", fosforo: "fosfato", zinc: "zinc", cobre: "cobre", selenio: "selenio", plomo: "plomo" }
  };
  function labelIons(items, symbols) {
    const labels = symbols === false ? ION_LABELS.nombres : ION_LABELS.simbolos;
    return items.map((e) => {
      const m = e.key.match(/^(?:liq_[a-z]+_)?(sodio|potasio|cloro|calcio_corr|calcio_ionico_ph|calcio_ionico|calcio|magnesio|fosforo|zinc|cobre|selenio|plomo)(_creat)?(?:_orina)?$/);
      return m ? { ...e, short: labels[m[1]] + (m[2] ? "/creatinina" : "") } : e;
    });
  }
  function makeLipid(items, opts) {
    const arr = [];
    for (const e of items) arr.push(fullValue(e, opts));
    if (opts.nonhdl && !first(items, "col_non_hdl")) {
      const t = first(items.filter((e) => !e.historical), "col_total"), h = first(items.filter((e) => !e.historical), "col_hdl");
      if (t && h && clean(t.unit) === clean(h.unit) && t.num >= h.num && Number.isFinite(t.num) && Number.isFinite(h.num)) {
        const val = Math.round((t.num - h.num) * 100) / 100;
        const needle = arr.findIndex((s) => s.startsWith("LDL "));
        arr.splice(needle < 0 ? arr.length : needle + 1, 0, "no-HDL " + displayNum(val, 2) + (opts.units && t.unit ? " " + t.unit : ""));
      }
    }
    return arr;
  }
  function makeGas(items, opts, gasType) {
    if (!items.length) return "";
    const find = (k) => first(items, k), fio = find("fio2"), lact = find("lactato");
    const standard = (base, std) => {
      const e = find(base), st = find(std);
      if (!e) return st ? fullValue(st, opts) : "";
      let txt = fullValue(e, opts);
      if (opts.includeStandard && st) {
        const same = clean(e.unit || "") === clean(st.unit || "");
        txt += " (" + st.raw + (opts.units && !same && st.unit ? " " + st.unit : "") + ")";
      }
      return txt;
    };
    const withStdCompact = () => {
      const a = find("hco3"), st = find("hco3_std");
      if (!a || !Number.isFinite(a.num)) return "";
      return displayNum(a.num, 1) + (opts.includeStandard && st && Number.isFinite(st.num) ? " (" + displayNum(st.num, 1) + ")" : "");
    };
    let detail = "", fmt = opts.gasFormat || "barras";
    if (fmt === "completo") {
      const ordered = ["ph", "pco2", "po2", "hco3", "co2_total", "be", "so2"];
      const parts = [];
      for (const k of ordered) {
        if (k === "hco3") {
          const s = standard("hco3", "hco3_std");
          if (s) parts.push(s);
        } else if (k === "be") {
          const s = standard("be", "be_std");
          if (s) parts.push(s);
        } else {
          const e = find(k);
          if (e) parts.push(fullValue(e, opts));
        }
      }
      for (const k of ["hco3_std", "be_std"]) if (!find(k.replace("_std", "")) && find(k)) parts.push(fullValue(find(k), opts));
      for (const e of items) if (!ordered.includes(e.key) && !["hco3_std", "be_std", "fio2", "lactato"].includes(e.key)) parts.push(fullValue(e, opts));
      detail = parts.join(", ");
    } else if (fmt === "etiquetado") {
      const parts = [];
      for (const k of ["ph", "pco2", "po2", "hco3", "so2"]) {
        if (k === "hco3") {
          const s = standard("hco3", "hco3_std");
          if (s) parts.push(s);
        } else {
          const e = find(k);
          if (e) parts.push(fullValue(e, opts));
        }
      }
      if (!find("hco3") && find("hco3_std")) parts.push(fullValue(find("hco3_std"), opts));
      detail = parts.join(", ");
    } else {
      const d = ["ph", "pco2", "po2", "hco3"].map(find);
      if (d.every((e) => e && Number.isFinite(e.num))) {
        detail = displayNum(d[0].num, 2) + "/" + displayNum(d[1].num, 1) + "/" + displayNum(d[2].num, 1) + "/" + withStdCompact();
      } else {
        detail = ["ph", "pco2", "po2", "hco3"].map((k) => k === "hco3" ? standard("hco3", "hco3_std") : find(k) ? fullValue(find(k), opts) : "").filter(Boolean).join(", ");
      }
    }
    if (fmt !== "completo") for (const [k, top] of [["cohb", 5], ["methb", 1.5]]) {
      const e = find(k);
      if (e && (!find("ph") || (e.abnormal ? e.abnormal === "high" : e.num > top))) detail += (detail ? ", " : "") + fullValue(e, opts);
    }
    if (gasType === "arterial" && fio) detail += (detail ? ", " : "") + "FiO₂ " + textValue(fio, opts.units);
    if (lact) detail += (detail ? ", " : "") + "lactato " + textValue(lact, opts.units);
    return detail;
  }
  function normalizeMicroComment(t) {
    if (/productora de betalactamasa de espectro extendido|productora de blee/i.test(String(t))) return "BLEE";
    return String(t).trim().toLocaleLowerCase("es").replace(/\b(?:blee|sarm|kpc|ampc|ndm|vim|imp|oxa|eucast|mrsa|vre|esbl)\b/gi, (m) => m.toUpperCase()).replace(/\s+/g, " ");
  }
  var DRUG_ACCENTS = { "amoxicilina/clavulanico": "amoxicilina/clavulánico", "nitrofurantoina": "nitrofurantoína", "acido fusidico": "ácido fusídico", "acido nalidixico": "ácido nalidíxico", "ampicilina/sulbactam": "ampicilina/sulbactam" };
  function accentDrug(x) {
    const m = x.match(/^([^(]+?)(\s*\(.*)?$/);
    if (!m) return x;
    const base = DRUG_ACCENTS[m[1].trim()];
    return base ? base + (m[2] || "") : x;
  }
  function makeMicro(cultures, others, opts) {
    const arr = [];
    for (const c of cultures) {
      let line = c.name + (c.date ? " (" + c.date + ")" : "") + ": ";
      let status = c.status;
      if (!status && c.organism) status = "positivo";
      if (status === "negativo") line += /s$/i.test(c.name) ? "negativos" : "negativo";
      else if (status === "positivo") line += c.organism ? c.organism : "positivo";
      else if (status === "pendiente") line += "PENDIENTE";
      else if (c.organism) line += c.organism;
      else continue;
      if (c.count) line += " (" + c.count + ")";
      if (c.comments.length) line += " (" + c.comments.map(normalizeMicroComment).join("; ") + ")";
      const antibiogram = [];
      for (const k of opts.microSummary ? [] : ["S", "I", "R"]) {
        const vals = c.sens[k].map((x) => accentDrug(opts.cmi ? x : x.replace(/\s*\((?:CMI|MIC)\s*[^)]*\)/gi, "")));
        if (vals.length) antibiogram.push(opts.microDetail ? vals.map((x) => x + " (" + k + ")").join(", ") : { S: "Sensible", I: "Sensible con exposición incrementada (I)", R: "Resistente" }[k] + ": " + vals.join(", "));
      }
      if (antibiogram.length) line += "\n        " + antibiogram.join("\n        ");
      arr.push(line);
    }
    for (const e of others) arr.push(fullValue(e, opts));
    return arr;
  }
  var UNIT_FALLBACK = {
    sodio: { unit: "mmol/L", min: 70, max: 200 },
    potasio: { unit: "mmol/L", min: 1, max: 12 },
    cloro: { unit: "mmol/L", min: 60, max: 160 },
    hb: { unit: "g/dL", min: 2, max: 28 },
    hematocrito: { unit: "%", min: 5, max: 80 },
    vcm: { unit: "fL", min: 30, max: 160 },
    hcm: { unit: "pg", min: 10, max: 60 },
    creatinina: { unit: "mg/dL", min: 0.05, max: 15 },
    urea: { unit: "mg/dL", min: 2, max: 300 },
    glucosa: { unit: "mg/dL", min: 20, max: 900 },
    pcr: { unit: "mg/L", min: 0, max: 500 },
    inr: { unit: "", min: 0.2, max: 20 }
  };
  function enrichItem(e, opts) {
    const v = { ...e };
    if (!Number.isFinite(v.num)) return v;
    if (opts.inferUnits && !v.unit && UNIT_FALLBACK[v.key]) {
      const def = UNIT_FALLBACK[v.key];
      if (v.num >= def.min && v.num <= def.max && def.unit) {
        v.unit = def.unit;
        v.unitInferred = true;
      }
    }
    return v;
  }
  function inUnit(e, kind) {
    if (!e || !Number.isFinite(e.num) || !e.unit || /[<>≤≥]/.test(e.raw)) return null;
    const u = clean(e.unit).replace(/\s/g, "").replace(/µ/g, "u");
    const n4 = e.num;
    if (kind === "creat") {
      if (u === "mg/dl") return n4;
      if (u === "mg/l") return n4 / 10;
      if (u === "umol/l") return n4 / 88.4;
      if (u === "mmol/l") return n4 * 11.312;
    }
    if (kind === "urea") {
      if (u === "mg/dl") return n4;
      if (u === "mg/l") return n4 / 10;
      if (u === "mmol/l") return n4 * 6.006;
    }
    if (kind === "sodio" || kind === "cloro" || kind === "hco3") {
      if (u === "mmol/l" || u === "meq/l") return n4;
    }
    if (kind === "albumina") {
      if (u === "g/dl") return n4;
      if (u === "g/l") return n4 / 10;
    }
    if (kind === "transferrina") {
      if (u === "mg/dl") return n4;
      if (u === "g/l") return n4 * 100;
    }
    return null;
  }
  function urineGap(items) {
    const pick = (k2, section = "orina_bioq") => {
      const a = items.filter((x) => x.key === k2 && x.section === section && !x.historical);
      return a.length === 1 && Number.isFinite(a[0].num) && !/[<>≤≥]/.test(a[0].raw) && !a[0].unitInferred ? a[0] : null;
    };
    const conv = (k2, type, section) => {
      const e = pick(k2, section);
      if (!e) return null;
      const u = clean(e.unit).replace(/\s/g, "");
      if (type === "osm") return ["mosm/kg", "mosm/kg h2o", "mosm/kgh2o", "mosmol/kg"].includes(u) ? e.num : null;
      if (["mmol/l", "meq/l"].includes(u) && type === "ion") return e.num;
      if (u === "mmol/l" && type !== "ion") return e.num;
      if (u === "mg/dl") return e.num / ({ urea: 6, uun: 2.8, glucose: 18 }[type] || NaN);
      if (u === "mg/l") return e.num / 10 / ({ urea: 6, uun: 2.8, glucose: 18 }[type] || NaN);
      return null;
    };
    const os = conv("osmol_orina", "osm"), na = conv("sodio_orina", "ion"), k = conv("potasio_orina", "ion"), ur = conv("urea_orina", "urea") ?? conv("uun_orina", "uun"), g = conv("glucosa_orina", "glucose") ?? conv("glucosa_orina", "glucose", "orina_sistema");
    if (![os, na, k, ur, g].every((v) => v !== null && Number.isFinite(v) && v >= 0)) return null;
    const calc = 2 * (na + k) + ur + g, gap = os - calc;
    return { gap, calc, ammonium: gap >= 0 ? gap / 2 : null };
  }
  function summaryParts(elems, sec) {
    const e = (k) => elems.find((x) => x.key === k && !x.historical), val = (x) => x.short + " " + x.raw + historicalLabel(x), out = [];
    const normal = (x) => x.abnormal === "normal" && !x.rangeInferred;
    const cells = (k) => elems.find((x) => x.key === k && asCells(x) !== null && !x.historical);
    if (sec === "hemograma") {
      const hb = e("hb");
      if (hb) {
        const morph = [];
        if (e("vcm")?.abnormal === "low") morph.push("microcítica");
        else if (e("vcm")?.abnormal === "high") morph.push("macrocítica");
        if (e("hcm")?.abnormal === "low") morph.push("hipocrómica");
        out.push("Hb " + hb.raw + (morph.length ? " (" + morph.join(" e ") + ")" : ""));
      }
      const w = cells("leucocitos"), n4 = cells("neutro"), pl = cells("plaquetas");
      if (w) out.push("Leucocitos " + formattedCell(asCells(w), false) + (n4 ? " (neutrófilos " + formattedCell(asCells(n4), false) + ")" : ""));
      else if (n4) out.push("Neutrófilos " + formattedCell(asCells(n4), false));
      if (pl) out.push("Plaquetas " + formattedCell(asCells(pl), false));
      return out;
    }
    if (sec === "coagulacion") {
      const relevant = elems.filter((x) => !x.historical), ab = relevant.filter((x) => !normal(x));
      return [...ab.map(val), ...relevant.some(normal) ? [ab.length ? "resto normal" : "normal"] : []];
    }
    if (sec === "bioquimica") {
      for (const k of ["glucosa", "urea", "creatinina", "fg"]) {
        const x = e(k);
        if (x && (k !== "urea" || !normal(x))) out.push(k === "fg" && (x.num > 60 || x.num === 60 && /^>/.test(x.raw)) && !/^</.test(x.raw) ? "FG normal" : val(x));
      }
      const ions = ["sodio", "potasio", "cloro", "calcio", "calcio_corr", "calcio_ionico", "calcio_ionico_ph", "magnesio", "fosforo", "zinc", "cobre", "selenio", "plomo"].map(e).filter(Boolean);
      out.push(...ions.filter((x) => !normal(x)).map(val));
      if (ions.some(normal)) out.push(ions.some((x) => !normal(x)) ? "resto de iones determinados normales" : "iones determinados normales");
      const enz = ["ast", "alt", "ggt", "alp", "ldh", "cpk", "bili_total", "bili_directa", "bili_indirecta"].map(e).filter(Boolean);
      out.push(...enz.filter((x) => !normal(x)).map(val));
      if (enz.some(normal)) out.push(enz.filter(normal).map((x) => x.short).join(", ") + " normal" + (enz.filter(normal).length > 1 ? "es" : ""));
      out.push(...["amonio", "haptoglobina"].map(e).filter((x) => x && !normal(x)).map(val));
      return out;
    }
    if (sec === "ferrico") return ["ferritina", "sat_trans"].map(e).filter(Boolean).map(val);
    if (sec === "gasometria") {
      const a = ["ph", "pco2", "po2", "hco3"].map(e);
      return a.some(Boolean) ? ["pH/pCO₂/pO₂/HCO₃ " + a.map((x) => x ? x.raw : "—").join("/") + (e("lactato") ? ", lactato " + e("lactato").raw : "")] : [];
    }
    if (sec === "cardiacos") return elems.filter((x) => x.key === "ntprobnp").map((x) => x.raw);
    if (["pcr", "pct"].includes(sec)) return elems.map(val);
    return null;
  }
  function derivedUrine(items, opts) {
    const blood = items.filter((x) => x.section === "bioquimica");
    const urine = items.filter((x) => x.section === "orina_bioq");
    const by = (arr, k) => first(arr, k);
    const pNa = inUnit(by(blood, "sodio"), "sodio"), pCr = inUnit(by(blood, "creatinina"), "creat"), pUrea = inUnit(by(blood, "urea"), "urea");
    const uNa = inUnit(by(urine, "sodio_orina"), "sodio"), uCr = inUnit(by(urine, "creatinina_orina"), "creat"), uUrea = inUnit(by(urine, "urea_orina"), "urea");
    const good = (...xs) => xs.every((x) => x !== null && Number.isFinite(x) && x > 0);
    const o = [];
    if (opts.fena && good(uNa, pCr, pNa, uCr)) o.push("FeNa " + displayNum(100 * uNa * pCr / (pNa * uCr), 2) + " %");
    if (opts.feurea && good(uUrea, pCr, pUrea, uCr)) o.push("FeUrea " + displayNum(100 * uUrea * pCr / (pUrea * uCr), 2) + " %");
    if (opts.ureaRatio && good(uUrea, pUrea)) o.push("urea orina/suero " + displayNum(uUrea / pUrea, 2));
    if (opts.crRatio && good(uCr, pCr)) o.push("creatinina orina/suero " + displayNum(uCr / pCr, 2));
    if (opts.rfi && good(uNa, pCr, uCr)) o.push("IFR " + displayNum(uNa * pCr / uCr, 2));
    return o;
  }
  function derivedGas(allItems, opts) {
    if (!opts.anionGap && !opts.deltaRatio) return [];
    const blood = allItems.filter((x) => x.section === "bioquimica");
    const gas = allItems.filter((x) => x.section === "gasometria");
    const unique = (arr, k) => {
      const a = arr.filter((x) => x.key === k && !x.historical);
      return a.length === 1 ? a[0] : null;
    };
    const na = inUnit(unique(blood, "sodio"), "sodio"), cl = inUnit(unique(blood, "cloro"), "cloro"), bicarb = inUnit(unique(gas, "hco3"), "hco3");
    if (na === null || cl === null || bicarb === null) return [];
    const ag = na - cl - bicarb;
    let agCorr = ag;
    const alb = inUnit(unique(blood, "albumina"), "albumina");
    if (alb !== null && alb < 4 && alb >= 0) agCorr = ag + 2.5 * (4 - alb);
    const out = [];
    if (opts.anionGap) {
      out.push("anion gap " + displayNum(ag, 1) + " mmol/L");
      if (agCorr !== ag) out.push("anion gap corregido por albúmina " + displayNum(agCorr, 1) + " mmol/L");
    }
    if (opts.deltaRatio && bicarb < 24 && agCorr > 12) {
      out.push("razón delta-delta " + displayNum((agCorr - 12) / (24 - bicarb), 2));
    }
    return out;
  }
  function derivedTibc(items, opts) {
    if (!opts.tibc) return "";
    const t = first(items.filter((x) => x.section === "ferrico"), "transferrina");
    const tf = inUnit(t, "transferrina");
    if (tf === null || tf <= 0) return "";
    return "TIBC " + displayNum(tf * 1.4, 1) + " µg/dL";
  }
  var STRIP_ALWAYS = /* @__PURE__ */ new Set(["densidad", "ph_orina"]);
  var STRIP_ONLY_ALTERED = /* @__PURE__ */ new Set(["nitrito_orina", "glucosa_orina", "proteinas", "proteinuria", "cetonas_orina", "bili_orina", "urobilinogeno_orina", "hematíes_orina", "hem_orina", "leucocitos_orina", "leuc_orina"]);
  var isSediment = (e) => e.key.startsWith("sedimento_");
  function stripNormal(e) {
    if (e.qualitative) return /^(?:negativo|normal|no detectado)$/i.test(e.raw.trim());
    if (e.flag || e.abnormal === "high" || e.abnormal === "low") return false;
    return e.abnormal === "normal" || e.num === 0 || /^\s*[<≤]/.test(e.raw);
  }
  var isPending = (e) => /^\s*PENDIENTE\b/i.test(String(e.raw || ""));
  function urineForReport(elems, pendingStrip = false) {
    const isStrip = (e) => e.section !== "orina_bioq" && STRIP_ONLY_ALTERED.has(e.key);
    const kept = elems.filter((e) => !(isStrip(e) && stripNormal(e)));
    const current = elems.filter((e) => isStrip(e) && !e.historical);
    if (current.length > 1 && current.every(stripNormal) && !pendingStrip) {
      const at = kept.reduce((n4, e, i) => STRIP_ALWAYS.has(e.key) ? i + 1 : n4, 0);
      kept.splice(at, 0, { key: "sistematico_normal", name: "Sistemático de orina", short: "sistemático normal", section: "orina_sistema", num: NaN, raw: "", unit: "", range: null, abnormal: null, line: "", qualitative: true });
    }
    const strip = kept.find((e) => e.key === "glucosa_orina" && e.section === "orina_sistema" && !e.historical && !/^pendiente/i.test(e.raw));
    const measured = kept.find((e) => e.key === "glucosa_orina" && e.section === "orina_bioq" && !e.historical && Number.isFinite(e.num));
    const drop = !strip || !measured ? null : measured.abnormal === "high" ? strip : measured.abnormal === "normal" ? measured : null;
    return kept.filter((e) => e !== drop && !isSediment(e));
  }
  function sedimentText(elems) {
    const list = elems.filter(isSediment);
    return list.length ? "sedimento: " + list.map((e) => e.raw + historicalLabel(e)).join(", ") : "";
  }
  function fluidValue(e, opts) {
    const v = e.qualitative ? e.raw : textValue(e, opts.units).replace(/ (\/(?:µL|uL|μL|mm3|mm³))/, "$1");
    return e.short + " " + v;
  }
  function makeFluids(items, allItems, opts) {
    var _a;
    const byFluid = {};
    for (const e of items) (byFluid[_a = e.fluid || "otro"] ?? (byFluid[_a] = [])).push(e);
    const out = [];
    for (const id of Object.keys(byFluid)) {
      const key = (e) => e.key.replace("liq_" + id + "_", "");
      const list = [...byFluid[id]].sort((a, b) => {
        const ai = FLUID_ORDER.indexOf(key(a)), bi = FLUID_ORDER.indexOf(key(b));
        return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
      });
      const get = (k) => list.find((e) => key(e) === k);
      const aspect = get("aspecto"), pmn = get("pmn"), mn = get("mn");
      const parts = [];
      for (const e of list) {
        const k = key(e);
        if (k === "aspecto") continue;
        if ((k === "pmn" || k === "mn") && get("leucocitos")) continue;
        if (k === "leucocitos" && (pmn || mn)) {
          parts.push(fluidValue(e, opts) + " (" + [pmn, mn].filter(Boolean).map((x) => fluidValue(x, opts)).join(", ") + ")");
          continue;
        }
        parts.push(fluidValue(e, opts));
      }
      const notes = [];
      if (id === "pleural") {
        const light = opts.light !== false ? lightCriteria(list, allItems) : "";
        if (light) notes.push(light);
        const mod = opts.lightMod !== false ? lightModified(list, allItems) : "";
        if (mod) notes.push(mod);
      }
      if (!parts.length && !aspect) continue;
      out.push("- " + (FLUID_TITLES[id] || "Líquido biológico") + (aspect ? " (aspecto " + aspect.raw + ")" : "") + (parts.length ? ": " + parts.join(", ") : "") + "." + notes.map((x) => " " + x.charAt(0).toUpperCase() + x.slice(1) + ".").join(""));
    }
    return out;
  }
  function exactItem(e) {
    return e && Number.isFinite(e.num) && !/[<>≤≥]/.test(e.raw) && !e.historical ? e : null;
  }
  function gdl(e) {
    if (!e) return null;
    const u = clean(e.unit).replace(/\s/g, "");
    return u === "g/dl" ? e.num : u === "g/l" ? e.num / 10 : null;
  }
  function uL(e) {
    if (!e) return null;
    const u = clean(e.unit).replace(/\s/g, "");
    return /^(?:u|ui|iu)\/l$/.test(u) ? e.num : null;
  }
  function mgdl(e) {
    if (!e) return null;
    const u = clean(e.unit).replace(/\s/g, "");
    return u === "mg/dl" ? e.num : u === "mmol/l" ? e.num * 38.67 : null;
  }
  function pleuralItem(fluid, k) {
    return exactItem(fluid.find((e) => e.key === "liq_pleural_" + k));
  }
  function serumItem(all, k) {
    const a = all.filter((e) => e.section === "bioquimica" && e.key === k && !e.historical);
    return a.length === 1 ? exactItem(a[0]) : null;
  }
  var n2 = (n4) => displayNum(n4, 2);
  function lightCriteria(fluid, allItems) {
    const fp = gdl(pleuralItem(fluid, "proteinas")), fl = uL(pleuralItem(fluid, "ldh"));
    const sl0 = serumItem(allItems, "ldh"), sp = gdl(serumItem(allItems, "proteinas")), sl = uL(sl0);
    if (fp === null || fl === null || sp === null || sl === null || sp <= 0 || sl <= 0) return "";
    const rp = fp / sp, rl = fl / sl, met = ["proteínas L/S " + n2(rp) + (rp > 0.5 ? " (>0,5)" : ""), "LDH L/S " + n2(rl) + (rl > 0.6 ? " (>0,6)" : "")];
    const uln = sl0.range && Number.isFinite(sl0.range.high) && sl0.range.high > 0 ? sl0.range.high : null;
    const third = uln !== null && fl > uln * 2 / 3;
    if (uln !== null) met.push("LDH del líquido " + (third ? ">" : "≤") + " 2/3 del límite alto sérico");
    const exud = rp > 0.5 || rl > 0.6 || third;
    let out = "criterios de Light: " + (exud ? "exudado" : "trasudado") + " (" + met.join("; ") + ")";
    const fa = gdl(pleuralItem(fluid, "albumina")), sa = gdl(serumItem(allItems, "albumina"));
    if (exud && fa !== null && sa !== null) {
      const grad = sa - fa;
      out += ", gradiente de albúmina S−L " + n2(grad) + " g/dL" + (grad > 1.2 ? " (>1,2: sugiere trasudado, p. ej. con diuréticos)" : "");
    }
    return out;
  }
  function lightModified(fluid, allItems) {
    const fp = gdl(pleuralItem(fluid, "proteinas")), fc = mgdl(pleuralItem(fluid, "colesterol")), fl = uL(pleuralItem(fluid, "ldh"));
    const sl0 = serumItem(allItems, "ldh");
    const uln = sl0 && uL(sl0) !== null && sl0.range && Number.isFinite(sl0.range.high) && sl0.range.high > 0 ? sl0.range.high : null;
    const met = [], miss = [];
    let exud = false;
    if (fp !== null) {
      const x = fp > 2.9;
      exud || (exud = x);
      met.push("proteínas " + (x ? ">" : "≤") + " 2,9 g/dL");
    } else miss.push("proteínas");
    if (fc !== null) {
      const x = fc > 45;
      exud || (exud = x);
      met.push("colesterol " + (x ? ">" : "≤") + " 45 mg/dL");
    } else miss.push("colesterol");
    if (fl !== null && uln !== null) {
      const x = fl > 0.45 * uln;
      exud || (exud = x);
      met.push("LDH " + (x ? ">" : "≤") + " 0,45 × límite alto sérico");
    } else miss.push("LDH frente al límite alto sérico");
    if (!met.length) return "";
    if (exud) return "criterios de Light modificados: exudado (" + met.filter((x) => x.includes(">") && !x.includes("≤")).join("; ") + ")";
    return "criterios de Light modificados: " + (miss.length ? "ningún criterio de exudado con los datos disponibles (" + met.join("; ") + "; falta " + miss.join(", ") + ")" : "trasudado (" + met.join("; ") + ")");
  }
  var URINE_SECTIONS = /* @__PURE__ */ new Set(["orina", "orina_bioq", "orina_sistema", "indices_renales"]);
  function reportSection(section) {
    return URINE_SECTIONS.has(section) ? "orina" : section;
  }
  var EGFR_LABEL = "FGe (CKD-EPI 2021)";
  function format(parsed, opts, selected, extras = {}) {
    var _a;
    const sections = {}, ignored = [], pending = parsed.personal ? [] : [...parsed.unrecognized], out = [];
    if (parsed.personal) return { output: "", sections: {}, pending, ignored, blocked: "Se han detectado posibles datos identificativos. Elimina la información personal antes de procesar." };
    if (parsed.multipleDates) return { output: "", sections: {}, pending, ignored, blocked: "Se han encontrado varias fechas fuera de microbiología. Separa las analíticas para impedir que se mezclen resultados." };
    if (parsed.cultures.some((c) => c.ambiguous)) return { output: "", sections: {}, pending, ignored, blocked: "Se han detectado varios microorganismos en un cultivo sin poder asociar cada antibiograma a su aislamiento. Separa los aislamientos antes de generar el informe." };
    for (const c of parsed.cultures) {
      if (!c.status && !c.organism) pending.push({ line: c.raw.join(" | "), reason: "Cultivo sin resultado identificable; requiere revisión" });
    }
    const seenValues = /* @__PURE__ */ new Set();
    const processedItems = parsed.items.filter((e) => {
      const k = [e.section, e.key, e.raw, e.unit, clean(e.name), e.historicalDate || "", e.historical ? "hist" : "act"].join("|");
      if (seenValues.has(k)) return false;
      seenValues.add(k);
      return true;
    }).map((e) => enrichItem(e, opts));
    for (const e of processedItems) if (e.historical && !e.historicalDate) pending.push({ line: "[Resultado histórico sin fecha]", reason: "El laboratorio indica que es histórico, pero no se ha reconocido la fecha original. Comprobar antes de interpretar." });
    const inferred = [];
    for (const e of processedItems) {
      if (e.unitInferred || e.rangeInferred) {
        inferred.push({ line: e.name + " " + e.raw + (e.unit ? " " + e.unit : ""), reason: (e.unitInferred ? "Unidad inferida" : "") + (e.unitInferred && e.rangeInferred ? " · " : "") + (e.rangeInferred ? "Intervalo orientativo (no aportado por laboratorio)" : "") });
      }
    }
    const reportItems = opts.omitPending ? processedItems.filter((e) => !isPending(e)) : processedItems;
    const bySec = {};
    for (const e of reportItems) {
      (bySec[_a = reportSection(e.section)] ?? (bySec[_a] = [])).push(e);
    }
    const currentForCalculations = (extras.calculationItems || processedItems).filter((e) => !e.historical);
    const urinaryDerived = derivedUrine(currentForCalculations, opts), gasDerived = derivedGas(currentForCalculations, opts), tibcDerived = derivedTibc(currentForCalculations, opts);
    const hemolysedIn = new Set((parsed.issues || []).filter((x) => x.kind === "hemolizada").flatMap((x) => x.sections.map(reportSection)));
    let hemolysedDone = false;
    for (const sec of ORDER) {
      const all = labelIons(sorted(bySec[sec] || [], sec), opts.ionSymbols), elems = sec === "orina" ? urineForReport(all, processedItems.some((e) => e.section !== "orina_bioq" && STRIP_ONLY_ALTERED.has(e.key) && isPending(e))) : all;
      let parts = [];
      const summary = opts.profile === "evolutivo" ? summaryParts(elems, sec) : null;
      if (summary !== null) {
        parts = summary;
      } else if (sec === "hemograma") parts = makeHemogram(elems, opts, opts.profile);
      else if (sec === "bioquimica") parts = makeBio(elems, opts, opts.profile, pending);
      else if (sec === "ferrico") parts = elems.map((e) => fullValue(e, opts));
      else if (sec === "lipidico") parts = makeLipid(elems, opts);
      else if (sec === "gasometria") {
        if (elems.length) {
          const detail = makeGas(elems, opts, opts.gasType);
          parts = [detail + (gasDerived.length ? (detail ? ", " : "") + gasDerived.join(", ") : "")];
        }
      } else if (sec === "cultivos") parts = makeMicro(opts.omitPending ? parsed.cultures.filter((c) => c.status !== "pendiente") : parsed.cultures, [], opts);
      else if (sec === "microbiologia") parts = elems.map((e) => fullValue(e, opts));
      else if (sec === "serologias") parts = serologyParts(elems);
      else if (sec === "frotis") parts = parsed.texts.frotis ? [parsed.texts.frotis] : [];
      else if (sec === "proteinograma") {
        const text = parsed.texts.proteinograma, list = elems.filter((e) => e.abnormal !== "normal" || opts.profile !== "alterados" && !(text && e.key.startsWith("frac_")));
        parts = [...text ? [list.length ? text.replace(/[.\s]+$/, "") : text] : [], ...list.map((e) => fullValue(e, opts))];
      } else if (sec === "liquidos") {
        const lines = makeFluids(elems, currentForCalculations, opts);
        if (opts.profile !== "evolutivo" && extras.bySection) for (const id of Object.keys(FLUID_TITLES)) {
          const fx = extras.bySection["liq_" + id];
          if (!Array.isArray(fx) || !fx.length) continue;
          const i = lines.findIndex((l) => l.startsWith("- " + FLUID_TITLES[id]));
          if (i >= 0) lines[i] = lines[i].replace(/\.?$/, ", " + fx.join(", ") + ".");
        }
        if (lines.length) sections[sec] = lines.join("\n");
        continue;
      } else parts = elems.filter((e) => !NEVER.has(e.key)).map((e) => fullValue(e, opts));
      if (opts.profile === "alterados" && !(sec === "hemograma" && opts.hemogramShort) && !["cultivos", "microbiologia", "serologias", "genetica", "gasometria", "frotis", "proteinograma"].includes(sec)) {
        const eligible = elems.filter((e) => !NEVER.has(e.key) && !(sec === "hemograma" && ["neutro", "linfo", "mono", "eos", "baso"].includes(e.key) && e.unit.includes("%")));
        const always = eligible.filter((e) => sec === "orina" && (STRIP_ALWAYS.has(e.key) || e.key === "sistematico_normal"));
        const rest = eligible.filter((e) => !always.includes(e));
        const altered = rest.filter((e) => e.historical || e.abnormal === "high" || e.abnormal === "low");
        const normalCount = rest.filter((e) => !e.historical && e.abnormal === "normal").length;
        const unknown = rest.filter((e) => !e.abnormal);
        if (sec === "hemograma") {
          const keep = [...altered, ...unknown];
          if (opts.differentialPct) {
            for (const e of elems) {
              if (["neutro", "linfo", "mono", "eos", "baso"].includes(e.key) && e.unit.includes("%") && keep.some((a) => a.key === e.key && !a.unit.includes("%"))) keep.push(e);
            }
          }
          parts = makeHemogram(keep, { ...opts, normal: false, rnl: false, retic: false }, "alterados");
        } else parts = [...always, ...altered, ...unknown].map((e) => fullValue(e, { ...opts, normal: false }));
        for (const e of unknown) if (!e.qualitative) pending.push({ line: e.line, reason: "Sin rango de referencia: se conserva el valor numérico; no se presume normalidad" });
        if (normalCount > 0 && !unknown.length) parts.push("resto normal");
      }
      if (opts.profile !== "evolutivo" && sec === "orina" && urinaryDerived.length) parts.push(...urinaryDerived);
      if (sec === "ferrico" && tibcDerived) parts.push(tibcDerived);
      if (sec === "hemograma" && opts.profile === "alterados") {
        const calculations = makeHemogram(elems, { ...opts, normal: false, differentialPct: false }, "completo").filter((x) => x.startsWith("Ratio neutrófilo-linfocito (RNL) ") || x.startsWith("Reticulocitos corregidos "));
        parts.push(...calculations);
      }
      if (sec === "lipidico" && opts.profile === "alterados" && opts.nonhdl) {
        const computed = makeLipid(elems, { ...opts, normal: false }).find((x) => x.startsWith("no-HDL "));
        if (computed) parts.push(computed);
      }
      if (sec === "bioquimica" && extras.sodiumCorrection !== null && extras.sodiumCorrection !== void 0) {
        const original = elems.find((e) => e.key === "sodio" && Number.isFinite(e.num));
        if (original) {
          const unit = opts.units && original.unit ? " " + original.unit : "";
          const sodiumLabel = original.short || "Na";
          const corrected = sodiumLabel + " " + original.raw + " (sodio corregido " + extras.sodiumCorrection + ")" + unit;
          const idx = parts.findIndex((x) => /^(?:Sodio|Na)\s/i.test(x));
          if (idx >= 0) parts[idx] = corrected;
          else parts.push(corrected);
        }
      }
      if (sec === "bioquimica" && extras.egfr) {
        const text = EGFR_LABEL + " " + extras.egfr + (opts.units ? " mL/min/1,73 m²" : ""), after = parts.findIndex((x) => /^creatinina\s/i.test(x)), rest = parts.indexOf("resto normal");
        parts.splice(after >= 0 ? after + 1 : rest >= 0 ? rest : parts.length, 0, text);
      }
      if (opts.profile !== "evolutivo" && extras.bySection && Array.isArray(extras.bySection[sec])) parts.push(...extras.bySection[sec]);
      if (sec === "orina") {
        const sediment = sedimentText(all);
        if (sediment) parts.push(sediment);
      }
      if (!parts.length) continue;
      const title = sec === "gasometria" ? "Gasometría" + (opts.gasType ? " " + opts.gasType : "") : opts.profile === "evolutivo" && sec === "cardiacos" ? "NT-proBNP" : sec === "proteinograma" && !parsed.texts.proteinograma && !elems.some((e) => e.key === "cm" || e.key === "inmunofijacion" || e.key.startsWith("frac_")) ? "Inmunoglobulinas y cadenas ligeras" : TITLES[sec];
      const mark = hemolysedIn.has(sec) && !hemolysedDone && (sec === "bioquimica" || !reportItems.some((e) => e.section === "bioquimica")) ? " (muestra hemolizada)" : "";
      if (mark) hemolysedDone = true;
      sections[sec] = ["serologias", "autoinmunidad", "cultivos", "microbiologia", "genetica"].includes(sec) ? "- " + (sec === "cultivos" ? "Microbiología" : title) + ":\n    " + parts.map((v) => "• " + v).join("\n    ") : sec === "gasometria" && parsed.gas?.comment ? "- " + title + mark + ": " + parts.join(", ") + ". " + parsed.gas.comment : sec === "tumorales" ? "- " + parts.join(", ") + "." : "- " + title + mark + ": " + (sec === "pcr" || sec === "vsg" || sec === "pct" ? parts.join(", ").replace(/^(?:PCR|VSG|Procalcitonina)[: ]+/, "") : parts.join(sec === "cultivos" ? "; " : ", ")) + (["proteinograma", "frotis"].includes(sec) && /[.!?]$/.test(parts[parts.length - 1]) ? "" : ".");
    }
    for (const e of parsed.items) {
      if (NEVER.has(e.key)) ignored.push({ line: e.line, reason: "Omitido por regla fija" });
    }
    for (const sec of Object.keys(sections)) sections[sec] = plain(sections[sec]);
    for (const sec of ORDER) {
      if (!sections[sec] || selected?.[sec] === false) continue;
      if (sec === "microbiologia" && sections.cultivos && selected?.cultivos !== false) {
        out[out.length - 1] += "\n" + sections[sec].split("\n").slice(1).join("\n");
      } else out.push(sections[sec]);
    }
    return { output: out.join("\n"), sections, pending, ignored, inferred, processedItems, blocked: "" };
  }

  // ../src/analiticas/micro.ts
  function emptyCulture(name, line) {
    const date = (line.match(DATE_RE) || [])[0] || "";
    return { name: name.replace(/\s+/g, " ").trim(), date, status: "", organism: "", ambiguous: false, sens: { S: [], I: [], R: [] }, comments: [], raw: [line] };
  }
  function splitDrugList(str) {
    let depth = 0, start = 0, out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === "(") depth++;
      if (c === ")") depth = Math.max(0, depth - 1);
      if ((c === "," || c === ";") && depth === 0) {
        out.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
    out.push(str.slice(start).trim());
    return out.filter(Boolean);
  }
  function addSusceptibility(culture, line) {
    let keyMatch = line.match(/^\s*([SIR])\s*[:：]\s*(.+)$/i);
    if (keyMatch) {
      const key = keyMatch[1].toUpperCase();
      for (const part of splitDrugList(keyMatch[2])) {
        const p = part.trim();
        if (p && !culture.sens[key].includes(p)) culture.sens[key].push(p);
      }
      return true;
    }
    keyMatch = line.match(/^(.{3,50}?)\s*(?:\||\t|\s{2,}|\s+\()\s*([SIR])\)?\s*(?:\||\t|\s+|$)(.*)$/i);
    if (keyMatch) {
      const name = keyMatch[1].trim().replace(/\s+$/, "");
      const key = keyMatch[2].toUpperCase();
      const rest = keyMatch[3].trim();
      if (/^(?:escherichia|klebsiella|staphylo|enterococcus|proteus|pseudomonas)/i.test(name)) return false;
      let data = name;
      const mic = rest.match(/(?:CMI|MIC)\s*[:=]?\s*([<>≤≥]?\s*[\d.,]+\s*(?:mg\/L|mg\/l)?)/i);
      if (mic) data += " (CMI " + mic[1].trim() + ")";
      if (!culture.sens[key].includes(data)) culture.sens[key].push(data);
      return true;
    }
    return false;
  }
  var DRUGS_MICRO = new Set("ceftarolina imipenem oxacilina tobramicina gentamicina cotrimoxazol vancomicina teicoplanina linezolid daptomicina clindamicina eritromicina fosfomicina tetraciclina ciprofloxacina levofloxacina ampicilina penicilina mupirocina rifampicina delafloxacino meropenem ceftriaxona amoxicilina cefuroxima cefepima piperacilina/tazobactam azitromicina tigeciclina cefoxitina ertapenem amikacina cefotaxima ceftazidima cefepima ciprofloxacino levofloxacino nitrofurantoina cefazolina cefalotina cefixima cefiderocol cloxacilina meticilina ampicilina/sulbactam piperacilina ceftazidima/avibactam ceftolozano/tazobactam aztreonam colistina minociclina doxiciclina moxifloxacino norfloxacino metronidazol trimetoprim trimetoprim/sulfametoxazol estreptomicina cloranfenicol dalbavancina tedizolid fluconazol voriconazol posaconazol isavuconazol caspofungina micafungina anidulafungina anfotericina".split(" "));
  function microDrugName(raw) {
    let d = clean(raw).replace(/\s*[-/+]\s*(?:(?:ac\.?|acido)\s*)?(clavulanico|tazobactam|sulbactam|avibactam|sulfametoxazol)\b/, "/$1").replace(/^penicilina [gv]\b/, "penicilina").replace(/^anfotericina b\b/, "anfotericina").replace(/\s*\(eucast\)/g, "").replace(/cefepime/g, "cefepima").replace(/ciprofloxacina/g, "ciprofloxacino").replace(/levofloxacina/g, "levofloxacino").replace(/^a\.?\s*fusidico$/, "acido fusidico").replace(/[^a-z/ ]/g, "").trim();
    return DRUGS_MICRO.has(d) || ["acido fusidico", "amoxicilina/clavulanico", "cefuroxima axetil"].includes(d) ? d : "";
  }
  function microAdd(c, drug, status) {
    if (!drug) return;
    for (const k of ["S", "I", "R"]) if (c.sens[k].some((v) => clean(v) === clean(drug))) {
      if (k !== status) c.ambiguous = true;
      return;
    }
    c.sens[status].push(drug);
  }
  function microOrganism(line) {
    const m = line.match(/^\s*(?:\d+\s+)?((?:Staphylococcus|Escherichia|Klebsiella|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida|Corynebacterium|Acinetobacter|Morganella|Providencia)\s+[a-z][\w.-]+)/i);
    return m ? m[1].trim().replace(/urealiticum/i, "urealyticum") : "";
  }
  var GENUS = "Staphylococcus|Escherichia|Klebsiella|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida|Corynebacterium|Acinetobacter|Morganella|Providencia|Bacteroides|Clostridium|Clostridioides|Haemophilus|Listeria|Salmonella|Campylobacter|Neisseria|Stenotrophomonas|Burkholderia|Bacillus|Cutibacterium|Propionibacterium|Micrococcus|Aeromonas|Achromobacter|Raoultella|Hafnia|Pantoea|Shigella|Nakaseomyces|Pichia|Cryptococcus|Aspergillus|Fusarium|Fusobacterium|Prevotella|Parvimonas|Peptostreptococcus|Finegoldia|Gemella|Abiotrophia|Granulicatella|Aerococcus|Lactobacillus|Kocuria|Rothia|Moraxella|Pasteurella|Brucella|Kingella|Eikenella|Aggregatibacter|Cardiobacterium|Capnocytophaga|Mycobacterium|Nocardia|Actinomyces|Yersinia|Vibrio";
  var ORGANISM = new RegExp("\\b((?:" + GENUS + ")(?:\\s+(?:coagulasa\\s+negativ[oa]|del\\s+grupo\\s+[a-z]+|grupo\\s+[a-z]+|complejo\\s+[a-z]+|spp?\\b\\.?|(?!(?:sensible|resistente|positiv|negativ|en|y|de|del|con|sin|productor)\\b)[a-z][a-z-]{3,})(?:\\s+(?:subsp\\.?|complex|cpx)(?:\\s+[a-z]+)?)?)?)", "ig");
  var SHORT_ORGANISM = /(?:[Aa][ií]slan?|[Cc]recen?|[Cc]recimiento(?:\s+de)?|[Aa]islamiento(?:\s+de)?|[Ii]dentificaci[oó]n|[Mm]icroorganismo|[Gg]ermen|[Pp]ositivos?(?:\s+(?:para|a))?)\s*:?\s*([A-Z]\.\s?[a-z]{4,})/;
  var nameCase = (s) => {
    const t = s.replace(/\s+/g, " ").replace(/[.,;:]+$/, (m) => /\bspp?\.$/i.test(s) ? m : "").trim();
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
  };
  function organismsIn(line) {
    if (/\bno se (?:aislan?|detectan?|observan?)\b|\bausencia de\b|\bsin (?:crecimiento|aislamiento)/.test(clean(line))) return [];
    const found = (line.normalize("NFC").match(ORGANISM) || []).map(nameCase), short = found.length ? null : line.match(SHORT_ORGANISM);
    return [...new Set(short ? [short[1].replace(/\.\s?/, ". ")] : found)];
  }
  function cultureStatus(text) {
    const t = clean(text).replace(/\bgram\s*-?\s*(?:negativ|positiv)[oa]s?/g, "").replace(/(?:coagulasa|oxidasa|catalasa|blee|carbapenemasas?)\s*:?\s*(?:negativ|positiv)[oa]s?/g, "");
    return /pendiente|en estudio|en curso|preliminar/.test(t) && !/positiv|se aisla/.test(t) ? "pendiente" : /negativ|sin crecimiento|no (?:se )?(?:observa |detecta )?crec|no se aisla|esteril/.test(t) ? "negativo" : /positiv|aislamient|se aisla|crecimiento de|\bcrecen?\b/.test(t) ? "positivo" : "";
  }
  function organismComments(line) {
    const all = line.match(/\bBLEE\b|betalactamasas? de espectro extendido|carbapenemasas?(?:\s+(?:tipo\s+)?(?:KPC|OXA-?48|NDM|VIM|IMP)\b)?|\bSARM\b|(?:posible |probable )?contaminaci[oó]n|(?:posible |probable )?contaminante/gi) || [];
    return /\b(?:no|sin)\b[^.,;]*(?:blee|carbapenemasa|betalactamasa|contamina)|(?:blee|carbapenemasas?)\s*:?\s*negativ/i.test(line) ? [] : [...new Set(all.map((x) => /betalactamasa/i.test(x) ? "BLEE" : x))];
  }
  var SIR = { s: "S", i: "I", r: "R", sensible: "S", susceptible: "S", intermedio: "I", "sensible con exposicion incrementada": "I", "sensible exposicion incrementada": "I", resistente: "R" };
  function drugRow(line) {
    const m = clean(line).replace(/^[-•*\s]+/, "").match(/^([a-z][a-z.\/+\- ]{3,40}?)(?:\s*\((?:eucast|clsi)\))?[\s:|]+(?:(?:cmi|mic)\s*[:=]?\s*)?([<>≤≥]?=?\s*\d[\d.,\/]*)?\s*(?:mg\/l|ug\/ml)?[\s|(]*(sensible(?: con)? exposicion incrementada|sensible|susceptible|intermedio|resistente|[sir])\)?[\s|]*(?:\(?(?:(?:cmi|mic)\s*[:=]?\s*)?([<>≤≥]?=?\s*\d[\d.,\/]*)\s*(?:mg\/l|ug\/ml)?\)?)?\s*$/);
    const drug = m && microDrugName(m[1]);
    if (!drug) return null;
    const cmi = (m[2] || m[4] || "").replace(/\s/g, "");
    return { drug: drug + (cmi ? " (CMI " + cmi + ")" : ""), key: SIR[m[3]] };
  }
  function bloodCultureName(base, rest) {
    const m = clean(rest).match(/^[\s:(\-]*((?:de\s+)?(?:n[ºo°.]*\s*)?[1-9](?!\d|\s*(?:\/|h\b|dias|frasco|de\s+\d))|(?:de |por |extraido de |a traves de )?(?:via |vena |sangre )?(?:periferic[oa]s?|central(?:es)?)|(?:de |del |por |extraido de |a traves de(?:l)? )?(?:cateter(?: venoso)?(?: central)?|port-a-cath|reservorio|picc|hickman)|aerobios?|anaerobios?)(?=$|[\s:),;.\-])/);
    const name = base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
    return name + (m ? " " + m[1].replace(/perifericos?/, (x) => x.replace("periferico", "periférico")).replace(/periferica/, "periférica").replace(/cateter/, "catéter") : "");
  }
  function serologyResult(line) {
    const status = /\s+(PENDIENTE|Negativo|Positivo|Reactivo|No\s+reactivo|No\s+detectado|Detectado|Indeterminado)(?=\s|$)/i.exec(line);
    if (!status) return null;
    const name = line.slice(0, status.index).replace(/[\s:=*]+$/, "").trim();
    if (name.length < 3 || name.length > 110 || ADMIN_LINE.test(clean(name))) return null;
    let raw = /pendiente/i.test(status[1]) ? "PENDIENTE" : status[1];
    const after = line.slice(status.index + status[0].length).trim();
    if (/^(?:Positivo|Reactivo)$/i.test(status[1])) {
      const t = after.match(/^\(\s*[<>]?\s*[-\d.,]+\s*\)(?:\s+(?:UI\/mL|mUI\/mL|U\/mL|IU\/mL))?/i);
      if (t) raw += " " + t[0].trim().replace(/\s+/g, " ");
    }
    return { name, raw };
  }
  function serologyParts(items) {
    const groups = /* @__PURE__ */ new Map();
    for (const e of items) {
      const n4 = clean(e.name), ig = /\bigg\b/.test(n4) ? "IgG" : /\bigm\b/.test(n4) ? "IgM" : "";
      let group = "", component = "", order = 25;
      if (/\bvih\b|\bhiv\b/.test(n4)) {
        group = "VIH";
        component = "Ac. VIH-1/2";
        order = 10;
      } else if (/\bvha\b|hepatitis a/.test(n4)) {
        group = "VHA";
        component = ig || "Ac. totales";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 5;
      } else if (/\bhbs\b|\bhbc\b|\bvhb\b|hepatitis b/.test(n4)) {
        group = "VHB";
        if (/\bhbc\b/.test(n4)) {
          component = "Ac. anti-HBc";
          order = 10;
        } else if (/\bhbs\b/.test(n4) && /\bantigeno\b|\bag\b|\bhbsag\b/.test(n4)) {
          component = "Ag HBs";
          order = 0;
        } else if (/\bhbs\b/.test(n4)) {
          component = "Ac. anti-HBs";
          order = 20;
        } else component = e.name.replace(/^anticuerpos\s+/i, "Ac. ");
      } else if (/\bvhc\b|\bhcv\b|hepatitis c/.test(n4)) {
        group = "VHC";
        component = "Ac. anti-VHC";
      } else if (/citomegalovirus|\bcmv\b/.test(n4)) {
        group = "Citomegalovirus";
        component = ig || "Ac.";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/epstein.?barr|\bebv\b/.test(n4)) {
        group = "Virus Epstein-Barr";
        component = (ig || "Ac.") + (/capside|\bvca\b/.test(n4) ? " anti-VCA" : "");
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/rubeola/.test(n4)) {
        group = "Rubéola";
        component = ig || "Ac.";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/sifilis|syphilis|treponem|\brpr\b/.test(n4)) {
        group = "Sífilis";
        component = /\brpr\b/.test(n4) ? "RPR" : ig || "Ac. totales";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/sarampion/.test(n4)) {
        group = "Sarampión";
        component = ig || "Ac.";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/parotiditis/.test(n4)) {
        group = "Parotiditis";
        component = ig || "Ac.";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else if (/varicela|zoster/.test(n4)) {
        group = "Varicela";
        component = ig || "Ac.";
        order = ig === "IgG" ? 0 : ig === "IgM" ? 10 : 20;
      } else {
        const display = e.name.replace(/^anticuerpos\b\s*/i, "Ac. ").replace(/\banticuerpos\b/ig, "Ac.").trim();
        if (ig) {
          group = display.replace(/^Ac\.\s*/i, "").replace(/\bIg[GMA]\b/ig, "").replace(/\s+/g, " ").trim().replace(/[:\-]\s*$/, "");
          component = ig;
          order = ig === "IgG" ? 0 : 10;
        } else {
          group = display;
          component = "";
        }
      }
      const raw = String(e.raw || "").trim();
      const value = /^PENDIENTE$/i.test(raw) ? "PENDIENTE" : raw.replace(/^(Positivo|Negativo|Reactivo|No reactivo|Detectado|No detectado|Indeterminado)\b/i, (m) => m.toLowerCase());
      const fragment = (component ? component + " " : "") + value + historicalLabel(e);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push({ fragment, order, position: groups.get(group).length });
    }
    return [...groups].map(([group, results]) => group + ": " + results.sort((a, b) => a.order - b.order || a.position - b.position).map((v) => v.fragment).join(", ") + ".");
  }

  // ../src/analiticas/frotis.ts
  var FINDINGS = [
    {
      id: "blastos",
      re: /\b(?:mielo|linfo|mono)?blast(?:os?|ic[ao]s?)\b/,
      name: "Blastos",
      main: "Sugieren leucemia aguda",
      what: "Células inmaduras que normalmente no salen de la médula ósea.",
      causes: ["Leucemia aguda", "Síndrome mielodisplásico o neoplasia mieloproliferativa en transformación", "En escasa cantidad: infiltración de la médula, sepsis grave o factores estimulantes de colonias (G-CSF)"],
      labs: [["leucocitos", "high"], ["leucocitos", "low"], ["hb", "low"], ["plaquetas", "low"], ["neutro", "low"], ["ldh", "high"], ["urato", "high"]]
    },
    {
      id: "esquistocitos",
      re: /esquistocit|esquizocit|(?:hematies|eritrocitos) fragmentados|fragmentos (?:de hematies|eritrocitari)|celulas en casco/,
      name: "Esquistocitos",
      main: "Rotura mecánica del hematíe: sugiere anemia hemolítica microangiopática",
      what: "Fragmentos de hematíes, en casco o en triángulo.",
      causes: ["Microangiopatía trombótica: PTT, síndrome hemolítico urémico, HTA maligna, HELLP", "Coagulación intravascular diseminada", "Prótesis valvular mecánica o circulación extracorpórea", "Déficit grave de vitamina B12, que puede simular una PTT"],
      labs: [["hb", "low"], ["plaquetas", "low"], ["ldh", "high"], ["bili_total", "high"], ["bili_indirecta", "high"], ["retic_abs", "high"], ["retic", "high"], ["creatinina", "high"], ["dimero_d", "high"], ["fibrinogeno", "low"], ["b12", "low"]],
      adapt: (c) => c.lab("plaquetas", "low") ? "Con plaquetas bajas sugiere microangiopatía trombótica (PTT, SHU) o CID: puede ser una urgencia" : "",
      note: (c) => c.percent !== null && c.percent < 1 ? "Aquí son menos del 1 %: en esa cantidad pueden verse en personas sanas." : "Un 1 % o más, si son la alteración principal de los hematíes, apoya una microangiopatía trombótica."
    },
    {
      id: "leucoeritroblastosis",
      re: /leuco-?eritroblast/,
      name: "Cuadro leucoeritroblástico",
      main: "Sugiere médula ocupada o fibrosada, o un estrés medular intenso",
      what: "Eritroblastos y granulocitos inmaduros a la vez en sangre.",
      causes: ["Infiltración de la médula: metástasis, linfoma, leucemia", "Mielofibrosis", "Sepsis grave, hipoxia, hemorragia o hemólisis intensas", "Factores estimulantes de colonias (G-CSF)"],
      labs: [["hb", "low"], ["plaquetas", "low"], ["ldh", "high"], ["alp", "high"], ["calcio", "high"], ["pct", "high"]]
    },
    {
      id: "drepanocitos",
      re: /drepanocit|falciform|en hoz\b/,
      name: "Drepanocitos (hematíes falciformes)",
      main: "Enfermedad falciforme",
      what: "Hematíes en hoz por la hemoglobina S.",
      causes: ["Hemoglobinopatía SS, SC o SD", "S-betatalasemia"],
      labs: [["hb", "low"], ["retic_abs", "high"], ["retic", "high"], ["ldh", "high"], ["bili_total", "high"]]
    },
    {
      id: "mordidos",
      re: /mordid[oa]s?|degmacit|excentrocit|cuerpos? de heinz/,
      name: "Hematíes mordidos",
      main: "Daño oxidativo: sugiere déficit de G6PD",
      what: "Al hematíe le falta un trozo: el bazo ha retirado la hemoglobina dañada (cuerpos de Heinz).",
      causes: ["Déficit de glucosa-6-fosfato deshidrogenasa", "Fármacos oxidantes: dapsona, sulfamidas, nitrofurantoína", "Hemoglobinas inestables"],
      labs: [["hb", "low"], ["retic_abs", "high"], ["retic", "high"], ["ldh", "high"], ["bili_total", "high"], ["bili_indirecta", "high"]]
    },
    {
      id: "esferocitos",
      re: /esferocit/,
      name: "Esferocitos",
      main: "Sugieren hemólisis autoinmune o esferocitosis hereditaria",
      what: "Hematíes pequeños, redondos y sin centro claro.",
      causes: ["Anemia hemolítica autoinmune por anticuerpos calientes", "Esferocitosis hereditaria", "Transfusión reciente, incompatibilidad ABO", "Quemaduras graves"],
      labs: [["hb", "low"], ["chcm", "high"], ["retic_abs", "high"], ["retic", "high"], ["ldh", "high"], ["bili_total", "high"], ["bili_indirecta", "high"]]
    },
    {
      id: "aglutinacion",
      re: /aglutina(?:cion|dos?)(?! (?:de )?plaquet)|crioaglutinin/,
      name: "Aglutinación de hematíes",
      main: "Sugiere crioaglutininas",
      what: "Hematíes en grumos por anticuerpos IgM que actúan en frío. Falsea el hemograma: baja el recuento de hematíes y sube el VCM y la CHCM.",
      causes: ["Enfermedad por crioaglutininas", "Infección por Mycoplasma, virus de Epstein-Barr o citomegalovirus", "Linfoma con componente IgM, macroglobulinemia de Waldenström", "Hemoglobinuria paroxística por frío"],
      labs: [["hb", "low"], ["vcm", "high"], ["chcm", "high"], ["ldh", "high"], ["bili_total", "high"], ["igm", "high"], ["cm", "high"]]
    },
    {
      id: "dacriocitos",
      re: /dacriocit|dacrocit|en lagrima/,
      name: "Dacriocitos (hematíes en lágrima)",
      main: "Sugieren mielofibrosis o médula infiltrada",
      what: "Hematíes con una sola punta.",
      causes: ["Mielofibrosis primaria o secundaria", "Infiltración de la médula: metástasis, linfoma, leucemia", "Talasemia, anemia megaloblástica o ferropenia intensa"],
      labs: [["hb", "low"], ["plaquetas", "low"], ["leucocitos", "low"], ["ldh", "high"]],
      adapt: (c) => c.has("eritroblastos") || c.has("leucoeritroblastosis") ? "Con eritroblastos en sangre: más a favor de mielofibrosis o médula infiltrada" : ""
    },
    {
      id: "eritroblastos",
      re: /(?:^|[^o-])eritroblast|normoblast|hematies nucleados/,
      name: "Eritroblastos",
      main: "Médula muy estimulada o infiltrada",
      what: "Hematíes todavía con núcleo; en el adulto no deberían verse. Algunos contadores los suman a los leucocitos.",
      causes: ["Hemólisis o hemorragia intensas, hipoxia, sepsis grave", "Infiltración de la médula o mielofibrosis", "Talasemia mayor, anemia megaloblástica", "Falta de bazo"],
      labs: [["hb", "low"], ["retic_abs", "high"], ["retic", "high"], ["ldh", "high"], ["plaquetas", "low"], ["pct", "high"]]
    },
    {
      id: "cristales_c",
      re: /cristales? de (?:hemoglobina|hb) ?c\b/,
      name: "Cristales de hemoglobina C",
      main: "Hemoglobinopatía C",
      what: "Cristales de hemoglobina dentro del hematíe.",
      causes: ["Hemoglobinopatía CC", "Hemoglobinopatía SC"],
      labs: [["hb", "low"], ["vcm", "low"]]
    },
    {
      id: "howell",
      re: /howell|jolly/,
      name: "Cuerpos de Howell-Jolly",
      main: "Falta de bazo o bazo que no funciona",
      what: "Resto de núcleo que el bazo suele retirar.",
      causes: ["Esplenectomía", "Hipoesplenismo: enfermedad falciforme, celiaquía, enfermedades autoinmunes", "Más raro: anemia megaloblástica"]
    },
    {
      id: "hipersegmentados",
      re: /hipersegment|polisegment|pleocariocit/,
      name: "Neutrófilos hipersegmentados",
      main: "Sugieren anemia megaloblástica: déficit de vitamina B12 o folato",
      what: "Neutrófilos con demasiados lóbulos en el núcleo.",
      causes: ["Déficit de vitamina B12 o de folato", "Fármacos que alteran el ADN: metotrexato, hidroxiurea", "Menos frecuente: síndrome mielodisplásico, insuficiencia renal, ferropenia"],
      labs: [["vcm", "high"], ["b12", "low"], ["folato", "low"], ["hb", "low"], ["ldh", "high"]]
    },
    {
      id: "agregados",
      re: /(?:agregad\w*|agregacion|agrupacion|grumos|cumulos|aglutinacion|satelitismo)\s+(?:de\s+)?(?:plaquet|plaquetari)|plaquet(?:(?!\b(?:sin|no)\b)[^,;.])*?\b(?:agregad|agrupad|grumos|cumulos)/,
      name: "Agregados de plaquetas",
      main: "El recuento de plaquetas puede ser falsamente bajo",
      what: "Suele ocurrir en el tubo, por el anticoagulante EDTA, y no en el paciente (pseudotrombopenia).",
      causes: ["Pseudotrombopenia por EDTA", "Extracción difícil o muestra parcialmente coagulada", "Raro: enfermedad de von Willebrand tipo 2B, con trombopenia verdadera"],
      labs: [["plaquetas", "low"]],
      adapt: (c) => c.lab("plaquetas", "low") ? "Las plaquetas bajas de esta analítica pueden no ser reales" : ""
    },
    {
      id: "rouleaux",
      re: /rouleau|roleaux|pilas? de monedas/,
      name: "Rouleaux (hematíes en pilas de monedas)",
      main: "Exceso de proteínas en plasma: gammapatía o inflamación",
      what: "Hematíes apilados por aumento de inmunoglobulinas o fibrinógeno.",
      causes: ["Mieloma múltiple, macroglobulinemia de Waldenström", "Inflamación o infección, con fibrinógeno alto", "Hepatopatía crónica, por hipergammaglobulinemia policlonal"],
      labs: [["proteinas", "high"], ["cm", "high"], ["igg", "high"], ["iga", "high"], ["igm", "high"], ["vsg", "high"], ["pcr", "high"], ["fibrinogeno", "high"], ["calcio", "high"], ["creatinina", "high"]]
    },
    {
      id: "gumprecht",
      re: /gumprecht|smudge/,
      name: "Sombras de Gumprecht",
      main: "Con linfocitosis mantenida sugieren leucemia linfática crónica",
      what: "Linfocitos frágiles que se rompen al extender la muestra. No son específicas: también pueden ser un artefacto.",
      causes: ["Leucemia linfática crónica", "Otras leucemias con muchos linfocitos", "Artefacto de la extensión"],
      labs: [["linfo", "high"], ["leucocitos", "high"], ["hb", "low"], ["plaquetas", "low"]]
    },
    {
      id: "acantocitos",
      re: /acantocit|en espuela/,
      name: "Acantocitos",
      main: "Sugieren hepatopatía avanzada",
      what: "Hematíes con pocas espículas, largas e irregulares.",
      causes: ["Hepatopatía grave, sobre todo cirrosis alcohólica", "Esplenectomía", "Abetalipoproteinemia, neuroacantocitosis, fenotipo McLeod", "Malnutrición, hipotiroidismo"],
      labs: [["bili_total", "high"], ["albumina", "low"], ["inr", "high"], ["plaquetas", "low"]]
    },
    {
      id: "dianocitos",
      re: /dianocit|codocit|en diana|target/,
      name: "Dianocitos (hematíes en diana)",
      main: "Hepatopatía, talasemia u otra hemoglobinopatía",
      what: "Hematíes con un punto central oscuro, por exceso de membrana o falta de hemoglobina.",
      causes: ["Hepatopatía, sobre todo colestásica", "Talasemia; hemoglobinopatías C y S", "Esplenectomía", "Ferropenia", "Artefacto"],
      labs: [["vcm", "low"], ["bili_total", "high"], ["alp", "high"], ["ggt", "high"], ["ferritina", "low"]]
    },
    {
      id: "punteado",
      re: /punteado bas|punteados bas/,
      name: "Punteado basófilo",
      main: "Alteración en la formación del hematíe: talasemia, plomo o anemia sideroblástica",
      what: "Restos de ARN en forma de puntos azules.",
      causes: ["Talasemia", "Intoxicación por plomo o arsénico", "Anemia sideroblástica o megaloblástica", "Infección grave"],
      labs: [["plomo", "high"], ["vcm", "low"], ["hb", "low"]]
    },
    {
      id: "eliptocitos",
      re: /eliptocit|\bovalocit/,
      name: "Eliptocitos",
      main: "Ferropenia o eliptocitosis hereditaria",
      what: "Hematíes alargados. Si son la mayoría, sugieren eliptocitosis hereditaria; en menor número son poco específicos.",
      causes: ["Ferropenia", "Eliptocitosis hereditaria (más del 25 % de los hematíes)", "Talasemia, mielofibrosis, anemia megaloblástica"],
      labs: [["vcm", "low"], ["ferritina", "low"], ["hierro", "low"], ["hb", "low"]]
    },
    {
      id: "macrocitos",
      re: /macrocit|macroovalocit|megalocit/,
      name: "Macrocitos",
      main: "Déficit de vitamina B12 o folato, alcohol o hepatopatía",
      what: "Hematíes grandes. Si son ovalados, orientan a anemia megaloblástica o mielodisplasia; si son redondos, a hepatopatía o alcohol.",
      causes: ["Déficit de vitamina B12 o de folato", "Alcohol, hepatopatía", "Síndrome mielodisplásico", "Fármacos: metotrexato, hidroxiurea, otros quimioterápicos"],
      labs: [["vcm", "high"], ["b12", "low"], ["folato", "low"], ["hb", "low"], ["ggt", "high"], ["tsh", "high"]],
      adapt: (c) => c.has("hipersegmentados") ? "Con neutrófilos hipersegmentados: sugiere anemia megaloblástica" : ""
    },
    {
      id: "microcitos",
      re: /microcit|hipocrom/,
      name: "Microcitos o hipocromía",
      main: "Ferropenia o talasemia",
      what: "Hematíes pequeños o pálidos, por falta de hemoglobina.",
      causes: ["Ferropenia", "Talasemia", "A veces, anemia de la enfermedad crónica", "Anemia sideroblástica, incluido el déficit de piridoxina"],
      labs: [["vcm", "low"], ["hcm", "low"], ["ferritina", "low"], ["ferritina", "high"], ["hierro", "low"], ["hb", "low"], ["pcr", "high"]]
    },
    {
      id: "estomatocitos",
      re: /estomatocit/,
      name: "Estomatocitos",
      mild: true,
      main: "Alcohol, hepatopatía o artefacto",
      what: "Hematíes con el centro claro en forma de boca. Unos pocos pueden verse en personas sanas.",
      causes: ["Alcohol, hepatopatía", "Artefacto por secado lento", "Raro: estomatocitosis hereditaria"],
      labs: [["ggt", "high"], ["bili_total", "high"]]
    },
    {
      id: "equinocitos",
      re: /equinocit|crenocit|crenad[oa]s?/,
      name: "Equinocitos",
      mild: true,
      main: "A menudo un artefacto; también uremia",
      what: "Hematíes con espículas cortas y regulares. Suelen aparecer cuando la muestra tarda en procesarse.",
      causes: ["Artefacto", "Uremia", "Hepatopatía", "Déficit de piruvato cinasa"],
      labs: [["urea", "high"], ["creatinina", "high"]]
    },
    {
      id: "policromasia",
      re: /policromasia|policromat/,
      name: "Policromasia",
      mild: true,
      main: "Hematíes jóvenes: la médula está respondiendo",
      what: "Equivale a tener reticulocitos altos.",
      causes: ["Hemólisis", "Hemorragia", "Recuperación tras tratar un déficit"],
      labs: [["retic_abs", "high"], ["retic", "high"], ["ldh", "high"], ["bili_total", "high"]]
    },
    {
      id: "aniso",
      re: /anisocit|poiquilocit|anisopoiquilocit/,
      name: "Anisocitosis o poiquilocitosis",
      mild: true,
      main: "Inespecífico por sí solo",
      what: "Hematíes de distinto tamaño (anisocitosis) o forma (poiquilocitosis). Orienta más la forma concreta que se describa.",
      causes: [],
      labs: [["ade", "high"]]
    }
  ];
  var SMEAR_SOURCES = [
    ["Peripheral blood film: a review. Ann Ib Postgrad Med 2014", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4415389/"],
    ["Alteraciones de los hematíes en las anemias hemolíticas. Manual MSD (en inglés)", "https://www.msdmanuals.com/en-nz/professional/multimedia/table/red-blood-cell-morphologic-changes-in-hemolytic-anemias"],
    ["Peripheral Blood Smear. Clinical Methods, NCBI Bookshelf", "https://www.ncbi.nlm.nih.gov/books/NBK263/"],
    ["Esquistocitos: identificación, recuento y umbral del 1 % (ICSH). Int J Lab Hematol 2012", "https://pubmed.ncbi.nlm.nih.gov/22081912/"],
    ["Rouleaux y criterios de revisión del frotis", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3535191/"],
    ["Pseudotrombopenia por agregados de plaquetas. Case Rep Hematol 2016", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5164902"],
    ["Hemogramas automáticos poco fiables: crioaglutininas y agregados", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9057813/"]
  ];
  var NAMED = (s) => FINDINGS.some((f) => f.re.test(s));
  var DOUBLE = /\bno (?:se )?(?:puede[n]? )?(?:descarta\w*|excluye\w*|excluir)/;
  var NEGATOR = /\b(?:no (?:se \w+|hay|existen?|presenta|contiene|aparecen?|muestra)|sin|ausencia de|ausentes?|negativ[oa]s? para|ningun[oa]?|descarta\w*|descartar)\b(?! (?:otras?|mas)\b)/;
  var AFTER = /\bausentes?\b|\bnegativ[oa]s?\b|\bno (?:se \w+|hay|presenta)\b(?! (?:otras?|mas)\b)|\bdescartad[oa]s?\b|:\s*no\b|\bno\s*$|(?:^|[\s:(])0(?:[.,]0+)?\s*(?:%|\/|\)|$)/;
  var AMOUNT = /\b(?:moderad|escas|aislad|lev|liger|discret|frecuent|abundant|marcad|intens|algun|ocasional|numeros|presen|predomin|destaca|se observa|se aprecia|si\b)|\+|\d/;
  function described(text) {
    const ids = /* @__PURE__ */ new Set();
    let percent2 = null;
    const joined = String(text || "").replace(/\n(?=\s*[a-záéíóúñ(])/g, " ").replace(/(no se observan?|sin|ausencia de|,)\s*\n/gi, "$1 ");
    for (const sentence of joined.split(/\n|;|\.(?!\d)/)) {
      const s = clean(sentence).replace(/macro-ovalo/g, "macroovalo");
      if (!s) continue;
      const parts = [];
      for (const chunk of s.split(/,(?!\d)/)) {
        chunk.split(/\b(?=(?:pero|salvo|excepto|aunque)\b)/).forEach((piece, i) => {
          const at = piece.search(NEGATOR);
          if (at > 0 && !DOUBLE.test(piece) && NAMED(piece.slice(0, at)) && NAMED(piece.slice(at))) parts.push({ text: piece.slice(0, at), reset: i > 0 }, { text: piece.slice(at), reset: false });
          else parts.push({ text: piece, reset: i > 0 || /^\s*(?:pero|salvo|excepto|aunque)\b/.test(piece) });
        });
      }
      let carry = "";
      parts.forEach((p, i) => {
        const first2 = Math.min(...FINDINGS.map((f) => p.text.search(f.re)).filter((x) => x >= 0), Infinity), neg = p.text.search(NEGATOR);
        let absent;
        if (DOUBLE.test(p.text) || p.reset) {
          carry = "";
          absent = false;
        } else if (neg >= 0 && neg < first2) {
          absent = true;
          carry = /^sin|^ausen/.test(p.text.slice(neg)) ? "weak" : "strong";
        } else if (AFTER.test(p.text)) absent = true;
        else if (AMOUNT.test(p.text)) {
          absent = false;
          carry = "";
        } else absent = carry === "strong" || carry === "weak" && parts.slice(i).some((q) => /\bni\b/.test(q.text));
        if (absent) return;
        for (const f of FINDINGS) if (f.re.test(p.text)) {
          ids.add(f.id);
          if (f.id === "esquistocitos") {
            const m = p.text.match(/([<≤]?)\s*(\d+(?:[.,]\d+)?)\s*%/);
            if (m) {
              const v = Number(m[2].replace(",", "."));
              percent2 = m[1] ? v * 0.999 : v;
            }
          }
        }
      });
    }
    return { ids, percent: percent2 };
  }
  var LOOSE = /^(?:esquistocitos|dacriocitos|dianocitos|esferocitos|drepanocitos|eliptocitos|estomatocitos|equinocitos|rouleaux|blastos|agregados (?:de plaquetas|plaquetarios)|cuerpos de howell-? ?jolly|punteado basofilo|sombras de gumprecht|(?:aniso|poiquilo|anisopoiquilo|micro|macro|esfero|elipto)citosis|hipocromia|policromasia)[\s:=*]*(?:\(?\+{1,4}\)?|(?:muy )?(?:leve|ligera|discreta|moderada|marcada|intensa|escasos|aislados|algunos|frecuentes|abundantes|presentes?|presencia|positiv[oa]|si|se observan)|[<>]?\s*\d+(?:[.,]\d+)?\s*%)?\s*\*?$/;
  function looseSmear(line) {
    const c = clean(line).replace(/^[-•·*\s]+/, "").replace(/[.\s]+$/, "");
    return LOOSE.test(c) && c !== "blastos" && described(c).ids.size > 0;
  }
  function smearReview(items, texts = {}) {
    const { ids, percent: percent2 } = described(texts.frotis || ""), now = items.filter((e) => !e.historical);
    const get = (k, dir) => now.find((e) => e.key === k && e.abnormal === dir && e.section !== "liquidos" && !/^orina/.test(e.section) && !(k !== "retic" && e.section === "hemograma" && /%/.test(e.unit || "")));
    if (ids.size > 1) ids.delete("aniso");
    if (ids.has("leucoeritroblastosis")) ids.delete("eritroblastos");
    const c = { has: (id) => ids.has(id), lab: (k, d) => !!get(k, d), percent: percent2 };
    const casts = FINDINGS.filter((f) => ids.has(f.id)).map((f) => {
      const labs = (f.labs || []).map(([k, d]) => get(k, d)).filter((e) => !!e).map((e) => e.name + " " + e.raw + (e.unit ? " " + e.unit : "") + (e.abnormal === "low" ? " ↓" : " ↑"));
      return { name: f.name, main: f.adapt?.(c) || f.main, what: f.what, causes: f.causes, mild: !!f.mild, labs: [...new Set(labs)], note: f.note?.(c) || "" };
    });
    return { casts, sources: SMEAR_SOURCES };
  }

  // ../src/analiticas/lector.ts
  function autoValue(a, line) {
    let rest = line.replace(/^[\-•\s]+/, "").slice(a.alias.length), iso = (a.alias.match(/\big\s?([gam])\b/) || [])[1] || "", m;
    while (m = rest.match(/^[\s:=)*,\-]*(?:\((?![^()]*(?:\/\s*m?l|%))[^()\d<>]{1,40}\)|(?:isotipo\s+)?ig\s?([gam])\b|\(\s*ig\s?([gam])\s*\)|totales\b|en suero\b|en sangre\b|s[eé]ric[oa]s?\b)/i)) {
      iso = iso || m[1] || m[2] || (m[0].match(/\(\s*ig\s?([gam])\s*\)/i) || [])[1] || "";
      rest = rest.slice(m[0].length);
    }
    rest = rest.replace(/^[\s:=)*]+/, "").trim();
    const name = a.name + (iso ? " Ig" + iso.toUpperCase() : ""), base = { name, short: a.short + (iso ? " Ig" + iso.toUpperCase() : "") };
    const text = (raw) => ({ ...base, num: NaN, raw, unit: "", range: null, abnormal: null, qualitative: true });
    if (explicitPending(rest)) return text("PENDIENTE");
    const tit = rest.match(/([<>≤≥]?)\s*\b1\s*[\/:]\s*(\d{1,5})\b/), limit = rest.match(/[(\[]?\s*(?:ref\S*\s*)?[<≤]\s*1\s*[\/:]\s*(\d{1,5})\s*[)\]]?\s*$/i);
    const titer = tit && !/^[<≤]/.test(tit[1]) ? { titer: Number(tit[2]) } : {}, cut = limit && limit.index ? { titerLimit: Number(limit[1]) } : {};
    if (/^(?:positiv[oa]s?|negativ[oa]s?|reactiv[oa]s?|no reactiv[oa]s?|indeterminad[oa]s?|dudos[oa]s?|d[eé]bil(?:mente)?)\b/i.test(rest)) return { ...text(rest), ...titer };
    if (tit && tit.index === 0) {
      const extra = (cut.titerLimit ? rest.slice(0, limit.index) : rest).slice(tit[0].length).trim();
      return { ...text((tit[1] || "") + "1/" + tit[2] + (extra ? " " + extra : "")), titer: Number(tit[2]), ...cut };
    }
    const v = numericOrQualitative(rest);
    return v ? { ...base, ...v } : null;
  }
  var COMMENTED_KEYS = /* @__PURE__ */ new Set(["col_total", "col_hdl", "col_ldl", "col_non_hdl", "col_vldl", "calprotectina"]);
  function isThresholdComment(tail, val) {
    const t = clean(tail);
    if (/^(?:en|es|entre|para|si|de|del|menor|mayor|inferior|superior|segun|debe|recomendad[oa]|deseable|optimo|objetivo)\b/.test(t)) return true;
    if (/\b(?:pacientes?|riesgo|rcv|objetivos?|recomendad[oa]s?|anos|prevencion|interpretacion)\b/.test(t)) return true;
    return val.num >= 40 && /^[<>]/.test(val.raw) && !val.range && !val.limit;
  }
  var LAB_UNIT = /^(?:%|(?:[mnpfkµμu]?(?:g|mol|ui|iu|u|kat|eq|osm)|copias|c[eé]lulas)\s*\/\s*(?:\d*\s*)?(?:d|m|µ|μ|u|k)?(?:l|g|kg|h)\b)/i;
  function parse(source) {
    const rejections = dropRejections(normalizeSource(source)), genetics = takeGenetics(rejections.text), text = genetics.text.replace(/(\d)\s+OQU[IÍ]MICA EN SANGRE(?:\s+BIOQU[IÍ]MICA EN SANGRE)?/gi, "$1)\nBIOQUÍMICA EN SANGRE").replace(/\b(BIOQU[IÍ]MICA EN SANGRE)\s+\1/gi, "$1");
    let personalLines = 0;
    const segments = text.split(/(\n|;(?=\s*[A-Za-zÁÉÍÓÚáéíóú]))/), lines = [], lineSeparators = [];
    for (let i = 0; i < segments.length; i += 2) {
      const l = segments[i].trim();
      if (l && PERSONAL_LINE.test(l)) {
        personalLines++;
        continue;
      }
      if (l) {
        for (const part of splitAnalytes(l)) {
          lines.push(part);
          lineSeparators.push(i ? segments[i - 1] : "");
        }
      }
    }
    const issues = [], lipidRatios = [], items = [], unrecognized = [], skipped = [], dates = /* @__PURE__ */ new Set(), cultures = [], texts = {};
    items.push(...genetics.items);
    unrecognized.push(...genetics.notes);
    if (genetics.dropped) skipped.push({ line: "Comentario del estudio genético", reason: "Guías, interpretación o metodología: no se incluye en el informe" });
    if (rejections.removed) skipped.push({ line: "Comentario del laboratorio", reason: "Justifica por qué no se ha hecho una prueba: no se incluye en el informe" });
    const gas = { sourceType: "", suppliedType: false, comment: "" };
    let respiratoryPanel = null, respiratoryBoilerplate = false, currentCulture = null, seenGas = false, sectionHint = "", pendingAdministrative = false, microGroup = "", microTable = false, microPending = "", coagAnnulledCount = 0, narrative = "", captureNarrative = false;
    let fluidCtx = null, fluidItems = 0;
    let urineStrip = false, proteinTotal = null;
    const personal = false;
    if (personalLines) unrecognized.push({ line: "[Datos del paciente]", reason: "Se " + (personalLines === 1 ? "ha ignorado 1 línea" : "han ignorado " + personalLines + " líneas") + " con datos del paciente: no se usan ni aparecen en el informe" });
    const hemolysedLines = /* @__PURE__ */ new Set();
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      let line = lines[lineIndex];
      if (/^[-|:\s]+$/.test(line)) continue;
      if (/(?:resultados obtenidos|parecen corresponder).*(?:muestra|sangre)\s+(?:venosa|arterial)/i.test(line)) {
        gas.comment = "El laboratorio advierte que el tipo de muestra podría no corresponder al solicitado.";
        continue;
      }
      const ds = /\b(?:extracci[oó]n|toma de muestra|fecha (?:de )?realizaci[oó]n)\b/i.test(line) ? line.match(DATE_RE) : null;
      if (ds) for (const d of ds) dates.add(d.replace(/[.-]/g, "/"));
      const historicalDateNote = line.match(/^el resultado mostrado es del d[ií]a\s+(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}|\d{4}-\d{2}-\d{2})\b/i);
      if (historicalDateNote) {
        const previous2 = items[items.length - 1];
        if (previous2 && lines.slice(Math.max(0, lineIndex - 3), lineIndex).includes(previous2.line)) {
          const date = historicalDateNote[1];
          const iso = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
          previous2.historicalDate = iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : date.replace(/[.\-]/g, "/");
          previous2.historical = true;
        }
        continue;
      }
      if (/resultado rescatado de hist[oó]rico/i.test(line)) {
        const previous2 = items[items.length - 1];
        if (previous2 && lines.slice(Math.max(0, lineIndex - 3), lineIndex).includes(previous2.line)) previous2.historical = true;
        continue;
      }
      const hemolysed = currentCulture || fluidCtx || narrative ? null : withoutHemolysis(line);
      if (hemolysed && matchEntry(hemolysed)) {
        line = hemolysed;
        hemolysedLines.add(line);
      } else if (narrative !== "frotis") {
        const issue = sampleIssue(line, currentCulture ? "cultivos" : fluidCtx ? "liquidos" : sectionHint);
        if (issue && !issues.some((x) => x.kind === issue.kind && x.sections.join() === issue.sections.join())) issues.push(issue);
      }
      if (LAB_CANCELLED.test(line)) {
        if (sectionHint === "coagulacion" && /prueba\s+anulada|anulada\s+por\s+regla/i.test(line)) coagAnnulledCount++;
        const hit = matchEntry(line), value = hit && numericOrQualitative(line.slice(hit.alias.length));
        if (hit && value && !value.qualitative && !/anulad|no\s+procede|no\s+se\s+(?:realiza|ha)|insuficiente/i.test(line)) {
          unrecognized.push({ line: hit.name + " " + value.raw, reason: "Muestra con incidencia (hemólisis, coágulo…): no se incluye en el informe" });
          continue;
        }
        skipped.push({ line: "Incidencia o prueba no realizada", reason: "Excluido por estado del laboratorio" });
        continue;
      }
      if (/^imagen\b/i.test(line) || /\.(?:jpe?g|png|bmp|gif|tiff?)\s*$/i.test(line)) {
        skipped.push({ line: "Imagen o archivo adjunto", reason: "Ruta de archivo excluida" });
        continue;
      }
      {
        const st = line.match(/^tinci[oó]n de\s+(gram|auramina|ziehl[- ]?neelsen|giemsa|tinta china)\b[^:]*:\s*(.+)$/i);
        if (st) {
          const kind = st[1].toLowerCase().startsWith("gram") ? "Gram" : st[1].charAt(0).toUpperCase() + st[1].slice(1).toLowerCase();
          let txt = st[2].replace(/^(?:gram|tinci[oó]n de [a-z ]+(?:\([^)]*\))?)\s*:\s*/i, "").replace(/\s+/g, " ").trim();
          if (txt && txt === txt.toUpperCase()) txt = txt.toLowerCase();
          txt = txt.replace(/\bmas de\b/g, "más de").replace(/\bacidoalcohol resistentes\b/g, "ácido-alcohol resistentes");
          items.push({ key: "tincion_" + items.length, name: "Tinción de " + kind, short: "Tinción de " + kind, section: "microbiologia", num: NaN, raw: txt, unit: "", range: null, abnormal: null, line, qualitative: true });
          continue;
        }
      }
      {
        const fh = fluidHeader(line);
        if (fh) {
          fluidCtx = fh;
          fluidItems = 0;
          currentCulture = null;
          sectionHint = "liquidos";
          narrative = "";
          continue;
        }
        const fn = clean(line);
        const microLine = /\b(?:cultivo|gram|tincion|aislamiento|baciloscopia|micobacteri|auramina|crecimiento|antibiograma|ufc)\b/.test(fn);
        const bloodLine = /\b(?:sangre|suero|serico|serica|plasma|plasmatico|plasmatica)\b/.test(fn);
        if (fluidCtx && (bloodLine && !/\d/.test(line) || isHeader(fn) && fluidItems > 0)) {
          fluidCtx = null;
        }
        let fl = microLine || bloodLine ? null : splitFluidLine(line);
        if (fl && !fl.analyte && !(fl.label && matchEntry(fl.label)) && !(fl.label && numericOrQualitative(fl.tail))) fl = null;
        const inCtx = !fl && fluidCtx && !microLine && !bloodLine ? fluidAnalytePrefix(line) : null;
        if (fl || inCtx) {
          const fluid = fl ? fl.fluid : fluidCtx, label = fl ? fl.label : inCtx.label, tail = (fl ? fl.tail : inCtx.tail).trim();
          let analyte = fl ? fl.analyte : inCtx.analyte;
          if (!analyte) {
            const known2 = matchEntry(label);
            if (known2) analyte = { key: known2.key, name: known2.short || known2.name };
          }
          const base = { section: "liquidos", fluid: fluid.id, line };
          const named = (a) => ({ key: "liq_" + fluid.id + "_" + a.key, name: a.name.charAt(0).toUpperCase() + a.name.slice(1) + " (" + fluid.title.charAt(0).toLowerCase() + fluid.title.slice(1) + ")", short: a.name });
          if (!analyte) {
            unrecognized.push({ line: "[Determinación de líquido no catalogada]", reason: fluid.title + ": comprobar en el informe de origen" });
            fluidItems++;
            continue;
          }
          if (FLUID_TEXT_KEYS.has(analyte.key)) {
            const txt = analyte.key === "aspecto" ? fluidAspect(tail) : analyte.key === "cristales" ? crystalText(tail) : tail.replace(/\s+/g, " ").trim();
            if (txt) items.push({ ...named(analyte), ...base, num: NaN, raw: txt, unit: "", range: null, abnormal: null, qualitative: true });
            else unrecognized.push({ line: named(analyte).name, reason: "Determinación reconocida, valor no identificado" });
            fluidItems++;
            continue;
          }
          const val = explicitPending(tail) ? { num: NaN, raw: "PENDIENTE", unit: "", range: null, abnormal: null, qualitative: true } : numericOrQualitative(tail);
          if (!val) {
            unrecognized.push({ line: named(analyte).name, reason: "Determinación reconocida, valor no identificado" });
            fluidItems++;
            continue;
          }
          if (val.columns) {
            unrecognized.push({ line: named(analyte).name, reason: "Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras" });
            fluidItems++;
            continue;
          }
          delete val.previous;
          val.unit = fluidCellUnit(val.unit || "");
          if (["hematies", "leucocitos"].includes(analyte.key)) {
            if (/^\d{1,3}(?:\.\d{3})+$/.test(val.raw)) val.num = Number(val.raw.replace(/\./g, ""));
          } else if (resolveThousands(analyte.key, val) === "ambiguous") {
            unrecognized.push({ line: named(analyte).name, reason: "Cifra ambigua (" + val.raw + "): puede ser decimal o miles; comprueba el informe original" });
            fluidItems++;
            continue;
          }
          if (analyte.key === "ph") {
            const odd = implausible("ph", val);
            if (odd) {
              unrecognized.push({ line: named(analyte).name, reason: odd });
              fluidItems++;
              continue;
            }
          }
          items.push({ ...named(analyte), ...base, ...val });
          fluidItems++;
          continue;
        }
      }
      if (/^\s*[•·.\-]\s*(?:prevenci[oó]n secundaria|rcv|riesgo cardiovascular|muy alto|moderado)/i.test(line) || /^\d+\s*mg\/dL(?:\s+y\s+reducci[oó]n.*)?$/i.test(line) || /^\d+\s*mg\/dL\s+y\s+reducci[oó]n/i.test(line)) {
        continue;
      }
      const narrativeNorm = clean(line);
      const proteinTitle = /^(?:proteinograma(?:\s+(?:serico|en suero|en sangre))?|electroforesis\s+(?:de\s+)?proteinas(?:\s+sericas|\s+en suero)?)(?=$|\s|[:\-])/i;
      const smearTitle = /^(?:frotis(?:\s+de\s+sangre(?:\s+periferica)?)?|extension\s+de\s+sangre(?:\s+periferica)?|morfologia\s+(?:de\s+sangre\s+periferica|eritrocitaria|hematologica)|estudio\s+morfologico\s+hematologico)(?=$|\s|[:\-])/i;
      const proteinInterp = /^(?:interpretacion|conclusion|comentario|informe)(?:\s+(?:del?|de la))?\s+(?:proteinograma|electroforesis(?:\s+de\s+proteinas(?:\s+sericas)?)?)(?=$|\s|[:\-])/i;
      const smearInterp = /^(?:interpretacion|conclusion|comentario|informe)(?:\s+(?:del?|de la))?\s+(?:frotis(?:\s+de\s+sangre(?:\s+periferica)?)?|extension\s+de\s+sangre(?:\s+periferica)?)(?=$|\s|[:\-])/i;
      const fraction = /^(?:(?:fraccion|globulinas?)\s+)?(?:albumina|alfa[ -]?[12]|alpha[ -]?[12]|beta(?:[ -]?[12])?|gamma(?:globulinas?)?|globulinas|cociente\s+a\s*\/\s*g|relacion\s+albumina\s*\/\s*globulina|proteinas\s+totales)(?:\s|$|[:\-])/i;
      const explicit = /^(?:interpretacion|conclusion(?:es)?|comentario(?:s)?|informe|resultado\s+interpretativo|valoracion)(?=$|\s|[:\-])/i;
      const addNarrative = (kind, part) => {
        part = part.trim();
        if (part) texts[kind] = [texts[kind], part].filter(Boolean).join(lineSeparators[lineIndex] === ";" ? "; " : "\n");
      };
      const headerMatch = narrativeNorm.match(proteinInterp) || narrativeNorm.match(smearInterp) || narrativeNorm.match(proteinTitle) || narrativeNorm.match(smearTitle);
      if (headerMatch) {
        narrative = proteinInterp.test(narrativeNorm) || proteinTitle.test(narrativeNorm) ? "proteinograma" : "frotis";
        currentCulture = null;
        microGroup = "";
        microTable = false;
        microPending = "";
        sectionHint = narrative;
        fluidCtx = null;
        const desc = line.slice(headerMatch[0].length).replace(/^[\s:=–—-]+/, "").trim();
        captureNarrative = narrative === "frotis" || proteinInterp.test(narrativeNorm) || !!(desc && /(?:normal|patron|componente|pico|gammapat|hiper|hipo|sin alteraciones|monoclonal|policlonal|no se observa|no se detecta)/i.test(clean(desc)));
        if (desc && captureNarrative && !/^\d/.test(desc)) addNarrative(narrative, desc);
        continue;
      }
      if (!fluidCtx && !currentCulture && sectionHint !== "serologias") {
        const a = matchEntry(line);
        if (a && MONO_KEYS.has(a.key)) {
          const tail = line.replace(/^[\-•\s]+/, "").slice(a.alias.length), bence = /bence/.test(a.alias), base = { key: a.key, name: bence ? "Proteína de Bence Jones" : a.name, short: bence ? "proteína de Bence Jones" : a.short, section: a.section, line };
          const text2 = (raw) => {
            items.push({ ...base, num: NaN, raw, unit: "", range: null, abnormal: null, qualitative: true });
          };
          if (explicitPending(monoText(tail))) {
            text2("PENDIENTE");
            continue;
          }
          if (/^inmunofijacion/.test(a.key)) {
            const next = lines[lineIndex + 1] || "", own = monoText(tail);
            if (own) text2(own);
            else if (/monoclonal|\big\s?[gamde]\b|kappa|lambda|negativ|no se |policlonal/i.test(next) && !matchEntry(next)) {
              text2(monoText(next));
              lineIndex++;
            }
            continue;
          }
          const cm = a.key === "cm" || a.key === "cm_orina", phrase = cm && !monoNumeric(tail);
          if (phrase) {
            if (a.key === "cm_orina") {
              text2(monoText(tail) || "sin valor");
              continue;
            }
            if (monoText(tail)) {
              addNarrative("proteinograma", line);
              continue;
            }
          } else {
            const val = numericOrQualitative(tail.replace(/^[\s:=*–—-]+/, (m) => m.includes("*") ? "* " : ""));
            if (val?.columns) unrecognized.push({ line, reason: "Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras" });
            else if (val) {
              if (resolveThousands(a.key, val) === "ambiguous") unrecognized.push({ line, reason: "Cifra ambigua (" + val.raw + "): puede ser decimal o miles; comprueba el informe original" });
              else {
                delete val.previous;
                if (cm && !val.abnormal && val.num > 0 && !/^[<≤]/.test(val.raw)) val.abnormal = "high";
                const kind = cm ? (tail.match(/\big\s?[gamde]\b/i) || [""])[0] + " " + (tail.match(/kappa|lambda|κ|λ/i) || [""])[0] : "";
                items.push({ ...base, short: (base.short + " " + kind.trim()).trim(), ...val });
              }
            } else unrecognized.push({ line, reason: "Determinación reconocida, valor no identificado" });
            continue;
          }
        }
      }
      if (narrative) {
        const known2 = matchEntry(line), hdr2 = isHeader(narrativeNorm);
        const boundary2 = hdr2 || ADMIN_LINE.test(narrativeNorm) || LAB_NOTES.test(narrativeNorm) || CULTURE_RE.test(line);
        const knownValue = known2 && numericOrQualitative(line.slice(known2.alias.length).replace(/^[\s:=–—-]+/, ""));
        const numericKnown = knownValue && (!knownValue.qualitative || narrative === "proteinograma");
        if (narrative === "proteinograma") {
          const fr = proteinFraction(line, true);
          if (fr) {
            items.push(fr);
            continue;
          }
          if (known2?.key === "proteinas" && /^proteinas totales/.test(narrativeNorm) && knownValue && !knownValue.qualitative && !knownValue.columns) {
            delete knownValue.previous;
            proteinTotal = { ...knownValue, key: "proteinas", name: known2.name, short: known2.short, section: "bioquimica", line };
            continue;
          }
          if (fraction.test(narrativeNorm) && /\d/.test(narrativeNorm) && !numericKnown) continue;
        }
        if (boundary2 || numericKnown || /^(?:procalcitonina|pct)\b/i.test(narrativeNorm)) {
          narrative = "";
          captureNarrative = false;
          if (!hdr2) sectionHint = "";
        } else {
          const ex = narrativeNorm.match(explicit);
          if (ex) {
            captureNarrative = true;
            addNarrative(narrative, line.slice(ex[0].length).replace(/^[\s:=–—-]+/, ""));
            continue;
          }
          if (narrative === "frotis" && /^(?:serie\s+(?:roja|blanca|plaquetar(?:ia)?)|morfologia\s+(?:leucocitaria|plaquetaria))\b/.test(narrativeNorm)) {
            addNarrative(narrative, line);
            captureNarrative = true;
            continue;
          }
          if (captureNarrative) {
            addNarrative(narrative, line);
            continue;
          }
          if (narrative === "proteinograma" && /(?:normal|patron|componente|pico|gammapat|hiper|hipo|sin alteraciones|monoclonal|policlonal|no se observa|no se detecta)/i.test(narrativeNorm) && !/^\d/.test(line)) {
            captureNarrative = true;
            addNarrative(narrative, line);
            continue;
          }
          if (narrative === "proteinograma") {
            unrecognized.push({ line, reason: "Proteinograma: no se ha identificado una interpretación textual" });
            continue;
          }
        }
      }
      if (!fluidCtx && !currentCulture && (sectionHint === "" || sectionHint === "hemograma") && looseSmear(line)) {
        texts.frotis = [texts.frotis, line.replace(/^[\s•·*-]+/, "").replace(/[.\s]+$/, "")].filter(Boolean).join("\n");
        continue;
      }
      const pctLabel = /^(?:procalcitonina(?:\s+s[eé]rica)?(?:\s*\(PCT\))?|PCT)(?=$|\s|[:=(])/i;
      const pctPrefix = line.match(pctLabel);
      const pctReverse = line.match(/^([<>≤≥]?=?\s*\d+(?:[.,]\d+)*)\s+(?:procalcitonina(?:\s+s[eé]rica)?(?:\s*\(PCT\))?|PCT)\b\s*(.*)$/i);
      if (pctPrefix || pctReverse) {
        const explicitPCT = /procalcitonina/i.test(line), body = pctPrefix ? line.slice(pctPrefix[0].length).replace(/^[\s:=]+/, "") : pctReverse[1] + " " + pctReverse[2];
        const concentration = /(?:ng\s*\/\s*m[lL]|[µμu]g\s*\/\s*[lL]|pg\s*\/\s*m[lL]|mg\s*\/\s*[lL])/i.test(body);
        if (!explicitPCT && /%/.test(body)) {
          skipped.push({ line, reason: "PCT en porcentaje: plaquetocrito, no procalcitonina" });
          continue;
        }
        if (!explicitPCT && !concentration && !["bioquimica", "pcr"].includes(sectionHint)) {
          unrecognized.push({ line, reason: "PCT ambiguo: confirma si es plaquetocrito o procalcitonina" });
          continue;
        }
        if (!explicitPCT && sectionHint === "hemograma" && !concentration) {
          skipped.push({ line, reason: "PCT del hemograma: no se interpreta como procalcitonina" });
          continue;
        }
        const original = body.match(/(?:^|\s)([<>≤≥]=?)\s*\d/);
        const value = explicitPending(body) ? { num: NaN, raw: "PENDIENTE", unit: "", range: null, abnormal: null, qualitative: true } : numericOrQualitative(body.replace(/≤\s*/g, "<").replace(/≥\s*/g, ">").replace(/([<>])=\s*/g, "$1"));
        if (value) {
          if (original && /^[<>]/.test(value.raw)) value.raw = original[1] + value.raw.slice(1).trim();
          items.push({ key: "pct", name: "Procalcitonina", short: "Procalcitonina", section: "pct", ...value, line });
        } else unrecognized.push({ line, reason: "Procalcitonina reconocida, valor no identificado" });
        continue;
      }
      if (!isHeader(clean(line)) && (ADMIN_LINE.test(clean(line)) || LAB_NOTES.test(clean(line)))) {
        continue;
      }
      if (/^\s*PCR\s+m[uú]ltiple\s+(?:panel\s+)?respiratori[oa]\b/i.test(line)) {
        respiratoryPanel = emptyCulture("PCR múltiple respiratoria", line);
        cultures.push(respiratoryPanel);
        respiratoryBoilerplate = false;
        currentCulture = null;
        continue;
      }
      if (!respiratoryPanel && /esta prueba puede detectar.*\bpcr\b|detectar por pcr los siguientes/i.test(line)) {
        const panel = emptyCulture("PCR múltiple respiratoria", line), found = [];
        let negative = false;
        for (let k = lineIndex - 1; k >= 0 && k >= lineIndex - 20; k--) {
          const prev = lines[k];
          if (isHeader(clean(prev)) || items.some((e) => e.line === prev)) break;
          const m = prev.match(/^\s*([^:]{2,100}):\s*(positivo|detectado)\s*\.?$/i);
          if (m) found.unshift(m[1].trim());
          else if (/^(?:negativo|no detectado|panel negativo|todos negativos)\.?$/i.test(prev.trim())) negative = true;
        }
        if (found.length) {
          panel.organism = found.join(", ");
          panel.status = "positivo";
        } else if (negative) panel.status = "negativo";
        cultures.push(panel);
        respiratoryPanel = panel;
        respiratoryBoilerplate = true;
        currentCulture = null;
        continue;
      }
      if (respiratoryPanel) {
        if (/esta prueba puede detectar|microorganismos (?:detectables|incluidos)|los siguientes microorganismos/i.test(line)) {
          respiratoryBoilerplate = true;
          continue;
        }
        const nextKnown = (() => {
          const a = matchEntry(normalizeSESLine(line).line);
          if (!a) return false;
          const v = numericOrQualitative(normalizeSESLine(line).line.slice(a.alias.length).replace(/^[\s:=–—]+/, ""));
          return !!v && !v.qualitative;
        })();
        if (/^(?:hemograma|coagulaci[oó]n|bioqu[ií]mica|serolog[ií]a|cultivo|urocultivo|hemocultivo|gasometr[ií]a)\b/i.test(line) || isHeader(clean(line)) || fluidHeader(line) || nextKnown) {
          respiratoryPanel = null;
          respiratoryBoilerplate = false;
        } else {
          if (!respiratoryBoilerplate) {
            const m = line.match(/^\s*([^:]{2,100}):\s*(positivo|detectado)\s*\.?$/i);
            if (m) {
              respiratoryPanel.organism = [respiratoryPanel.organism, m[1].trim()].filter(Boolean).join(", ");
              respiratoryPanel.status = "positivo";
              continue;
            }
            if (/^(?:negativo|no detectado|panel negativo|todos negativos)\.?$/i.test(line) && !respiratoryPanel.organism) {
              respiratoryPanel.status = "negativo";
              continue;
            }
            if (/:\s*(?:negativo|no detectado)\s*\.?$/i.test(line)) continue;
          }
          if (respiratoryBoilerplate) continue;
        }
      }
      if (/^\s*cultivo bacteriol[oó]gico\b/i.test(line)) {
        currentCulture = emptyCulture("Cultivo bacteriológico", line);
        cultures.push(currentCulture);
        microGroup = "";
        microTable = false;
        microPending = "";
        const rest = clean(line.replace(/^\s*cultivo bacteriol[oó]gico\b[\s:]*/i, ""));
        if (/^(?:negativo|sin crecimiento|no se aisla|esteril)/.test(rest)) currentCulture.status = "negativo";
        else if (/^(?:pendiente|en estudio|preliminar)/.test(rest)) currentCulture.status = "pendiente";
        continue;
      }
      if (currentCulture && /cultivo bacteriol[oó]gico|urocultivo/i.test(currentCulture.name) && !/^\s*(?:cultivo bacteriol[oó]gico|urocultivo|hemocultivo)\b/i.test(line)) {
        const norm = clean(line).replace(/^[\s*•-]+/, "").trim();
        if (isHeader(norm) || /^(?:bioquimica|hemograma|coagulacion|gasometria|hematologia|micobacterias|analisis de heces|heces|parasitos|virologia|serologia|tincion\b|sangre oculta|calprotectina|antigeno)\b/.test(norm)) {
          currentCulture = null;
          microGroup = "";
          microTable = false;
          microPending = "";
        } else {
          const known2 = matchEntry(line), kv = known2 && !microDrugName(line) && !drugRow(line) && !/ufc|campo|\bcmi\b/.test(norm) ? extractValue(line.slice(known2.alias.length)) : null;
          if (known2 && kv && !DRUG_KEYS.has(known2.key)) {
            currentCulture = null;
            microGroup = "";
            microTable = false;
            microPending = "";
          } else {
            const org = microOrganism(line);
            if (org) {
              if (currentCulture.organism && clean(currentCulture.organism) !== clean(org)) currentCulture.ambiguous = true;
              currentCulture.organism = org;
              currentCulture.status = "positivo";
              if (currentCulture.raw.some((x) => microOrganism(x))) {
                microTable = true;
                microGroup = "";
              }
              currentCulture.raw.push(line);
              continue;
            }
            if (/^[<>≤≥]?\s*[\d.,]+\s*ufc\s*\/\s*ml/i.test(line)) {
              currentCulture.count = line.trim();
              continue;
            }
            if (/negativ|sin crecimiento|no se aisla/.test(norm)) {
              currentCulture.status = "negativo";
              continue;
            }
            if (/^(?:estado|cmi|comentario|antibiograma|microorganismo)$/.test(norm)) {
              microTable = true;
              continue;
            }
            if (/^\s*S\s*:\s*Sensible/i.test(line)) continue;
            const inline = line.match(/^(.+?)\s+(S|I|R)\s*$/i);
            if (inline) {
              const drug = microDrugName(inline[1]);
              if (drug) {
                microAdd(currentCulture, drug, inline[2].toUpperCase());
                continue;
              }
            }
            const group = { sensible: "S", intermedio: "I", "sensible con exposicion incrementada": "I", resistente: "R", susceptible: "S" }[norm];
            if (group) {
              if (microPending) {
                microAdd(currentCulture, microPending, group);
                microPending = "";
              } else microGroup = group;
              continue;
            }
            const d = microDrugName(line);
            if (d) {
              if (microTable) {
                microPending = d;
              } else if (microGroup) {
                microAdd(currentCulture, d, microGroup);
              } else {
                microPending = d;
              }
              continue;
            }
            if (!norm || /^(?:-+|\|+)$/.test(norm)) continue;
            currentCulture.raw.push(line);
            if (/(?:interpretacion|blee|carbapenemasa|betalactamasa de espectro extendido)/.test(norm)) currentCulture.comments.push(line);
            continue;
          }
        }
      }
      if (/^\s*(?:hemocultivos?|urocultivos?|exudados?|esputos?|cultivo de |liquido (?:pleural|ascitico|cefalorraquideo)|líquido (?:pleural|ascítico|cefalorraquídeo)|lcr)\b/i.test(line)) {
        const m = line.match(CULTURE_RE);
        const name = m ? m[0] : "Cultivo";
        currentCulture = emptyCulture(name, line);
        cultures.push(currentCulture);
        const rem = line.slice(m ? m.index + m[0].length : 0);
        const remClean = clean(rem);
        if (/^hemocultivo/i.test(name)) {
          currentCulture.name = bloodCultureName(name, rem);
          const empty = cultures[cultures.length - 2];
          if (empty && /^hemocultivos?$/i.test(empty.name) && !empty.status && !empty.organism && cultures.length > 1) {
            currentCulture.date = currentCulture.date || empty.date;
            cultures.splice(cultures.length - 2, 1);
          }
          currentCulture.organism = organismsIn(rem).join(" y ") || (rem.match(/:\s*([A-Z]\.\s?[a-z]{4,})/) || [])[1] || "";
          currentCulture.status = currentCulture.organism ? "positivo" : cultureStatus(rem);
          if (currentCulture.organism) currentCulture.comments.push(...organismComments(rem));
          continue;
        }
        if (/pendiente|en estudio|preliminar/.test(remClean)) currentCulture.status = "pendiente";
        else if (/negativ|sin crecimiento|no se aisla|esteril/.test(remClean)) currentCulture.status = "negativo";
        else if (/positiv|aislamient|se aisla/.test(remClean)) currentCulture.status = "positivo";
        const org = rem.match(/(?:positivo(?:s)?\s*(?::|para)?|aislamiento de|se aisla)\s*:?\s*(?:[\d.]+\s*ufc\/ml\s*)?([A-ZÁÉÍÓÚa-záéíóú]+\s+[a-z][\w.-]+(?:\s+subsp\.\s+\w+)?)/i);
        if (org) currentCulture.organism = org[1].trim();
        if (!currentCulture.organism && currentCulture.status !== "negativo") {
          const found = organismsIn(rem).join(" y ") || (rem.match(/^[^:]{0,40}:\s*([A-Z]\.\s?[a-z]{4,}(?:\s+[a-z]{4,})?)|^\s*:?\s*([A-Z]\.\s?[a-z]{4,})/) || []).slice(1).find(Boolean) || "";
          if (found) {
            currentCulture.organism = found;
            currentCulture.status = "positivo";
            currentCulture.comments.push(...organismComments(rem));
          }
        }
        continue;
      }
      if (currentCulture) {
        const cn = clean(line);
        if (/^hemocultivo/i.test(currentCulture.name) && !isHeader(cn)) {
          const c = currentCulture, single = /^(?:[sir]|sensible|resistente|intermedio)$/i, next = lines[lineIndex + 1] || "";
          const row = drugRow(line) || (single.test(next.trim()) && microDrugName(line) ? drugRow(line + " " + next) : null);
          if (row) {
            if (row.key && !drugRow(line)) lineIndex++;
            if (/ y /.test(c.organism)) c.ambiguous = true;
            microAdd(c, row.drug, row.key);
            c.status = "positivo";
            c.raw.push(line);
            continue;
          }
          const orgs = organismsIn(line), fresh = orgs.filter((o) => !clean(c.organism).includes(clean(o)));
          if (orgs.length) {
            const tested = c.sens.S.length + c.sens.I.length + c.sens.R.length > 0;
            if (fresh.length && c.organism && tested) {
              currentCulture = emptyCulture(c.name, line);
              currentCulture.date = c.date;
              currentCulture.organism = fresh.join(" y ");
              currentCulture.status = "positivo";
              cultures.push(currentCulture);
            } else {
              if (fresh.length) c.organism = [c.organism, ...fresh].filter(Boolean).join(" y ");
              c.status = "positivo";
              c.raw.push(line);
            }
            for (const x of organismComments(line)) if (!currentCulture.comments.includes(x)) currentCulture.comments.push(x);
            continue;
          }
          if (/^(?:resultado\s*:?\s*)?(?:positiv|negativ|pendiente|en curso|en estudio|sin crecimiento|no se aisla|no (?:se observa |se detecta )?crec|esteril|preliminar)/.test(cn)) {
            const st = cultureStatus(line);
            if (st && !c.organism) c.status = st;
            c.raw.push(line);
            continue;
          }
          if (/^(?:tiempo (?:de|hasta)|horas? (?:de|hasta)|antibiograma|microorganismos?|cmi|antibiotico|interpretacion|frascos?|aerobio|anaerobio|muestra|informe (?:definitivo|preliminar|final|provisional)|resultado (?:definitivo|preliminar|final|provisional))\b/.test(cn) && !matchEntry(line)) {
            c.raw.push(line);
            continue;
          }
        }
        if (!/^hemocultivo/i.test(currentCulture.name) && !isHeader(cn)) {
          const row = drugRow(line);
          if (row) {
            microAdd(currentCulture, row.drug, row.key);
            currentCulture.status = "positivo";
            currentCulture.raw.push(line);
            continue;
          }
        }
        if (addSusceptibility(currentCulture, line)) {
          currentCulture.raw.push(line);
          continue;
        }
        if (/^(?:microorganismo|germen|aislamiento|identificacion|resultado|antibiograma|comentarios?|blee|carbapenemasa)/.test(cn) || /\b(?:escherichia coli|klebsiella|staphylococcus|enterococcus|pseudomonas|proteus)\b/.test(cn)) {
          currentCulture.raw.push(line);
          if (/negativ|sin crecimiento|esteril/.test(cn)) currentCulture.status = "negativo";
          if (/positiv|aislamient|se aisla|identificacion/.test(cn)) currentCulture.status = "positivo";
          const org = line.match(/(?:microorganismo|germen|aislamiento(?: de)?|identificaci[oó]n|positivo(?:s)?\s*(?::|para)?)(?:\s*:\s*|\s+)([A-ZÁÉÍÓÚa-záéíóú]+\s+[a-z][\w.-]+)/i) || line.match(/^\s*((?:Escherichia|Klebsiella|Staphylococcus|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida)\s+[a-z][\w.-]+)/i);
          if (org && !/^(?:cultivo|positivo|negativo)/i.test(org[1])) {
            const organism = org[1].trim();
            if (currentCulture.organism && clean(currentCulture.organism) !== clean(organism)) currentCulture.ambiguous = true;
            else currentCulture.organism = organism;
            currentCulture.status = "positivo";
          }
          if (/\bblee\b|carbapenemasa|resistencia inducible|contaminad/.test(cn)) currentCulture.comments.push(line.trim());
          continue;
        }
        currentCulture = null;
      }
      const gn = clean(line), hdr = isHeader(gn);
      {
        const ratio = gn.match(/^(?:indice\s+|cociente\s+|relacion\s+)?(?:colesterol\s+(total|ldl)|(ldl))\s*\/\s*(?:colesterol\s+)?hdl\b/);
        if (ratio) {
          const total = ratio[1] === "total", val = extractValue(gn.slice(ratio[0].length));
          if (val && !val.columns) {
            delete val.previous;
            lipidRatios.push({ key: total ? "ratio_ct_hdl" : "ratio_ldl_hdl", name: total ? "Colesterol total/HDL" : "LDL/HDL", short: total ? "colesterol total/HDL" : "LDL/HDL", section: "lipidico", ...val, unit: "", line });
          }
          continue;
        }
        if (/^(?:indice\s+colesterol\s+(?:total|ldl)\s*\/|colesterol\s+ldl\s*\/)/.test(gn)) continue;
      }
      {
        const sm = line.match(/^\s*sedimento(?:\s+urinario)?\s*:\s*(.+)$/i);
        if (sm && !/^\s*$/.test(sm[1])) {
          const txt = sm[1].replace(/\s*\.\s*$/, "").split(/\s*,\s*/).map((x) => isCastLine(x) ? castText(x) : /^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(", ");
          items.push({ key: "sedimento_" + items.length, name: "Sedimento urinario", short: "sedimento", section: "orina_sistema", num: NaN, raw: txt, unit: "", range: null, abnormal: null, line, qualitative: true });
          sectionHint = "orina";
          continue;
        }
      }
      if (isCastLine(line)) {
        let full = line.trim();
        if (castContinues(full, lines[lineIndex + 1] || "")) full += " " + lines[++lineIndex].trim();
        const prev = items.find((e) => /^sedimento_/.test(e.key) && !e.historical), txt = castText(full);
        if (prev) {
          prev.raw = prev.raw.replace(/\.$/, "") + ", " + txt;
          prev.line += "; " + full;
        } else items.push({ key: "sedimento_" + items.length, name: "Sedimento urinario", short: "sedimento", section: "orina_sistema", num: NaN, raw: txt, unit: "", range: null, abnormal: null, line: full, qualitative: true });
        continue;
      }
      if (sectionHint === "orina" && /^(?:leucocitos|hemat[ií]es)\s+aislados?$/i.test(gn)) {
        items.push({ key: "sedimento_" + items.length, name: "Sedimento urinario", short: "Sedimento", section: "orina_sistema", num: NaN, raw: line.toLowerCase(), unit: "", range: null, abnormal: null, line, qualitative: true });
        continue;
      }
      if (/\bgasometria\s+(?:arterial|venosa)\b|\b(?:sangre|muestra)\s+(?:arterial|venosa)\b/.test(gn)) {
        gas.sourceType = /\barterial\b/.test(gn) ? "arterial" : "venosa";
        gas.suppliedType = true;
        seenGas = true;
      }
      if (hdr) {
        sectionHint = hdr;
        if (hdr === "orina") urineStrip = !/bioquimica|orina aislada/.test(gn);
        if (hdr === "gasometria") seenGas = true;
        pendingAdministrative = false;
        continue;
      }
      const dated = /\b(?:extracci[oó]n|toma de muestra|fecha de realizaci[oó]n)\b/i.test(line) ? line.match(DATE_RE) : null;
      if (dated) for (const d of dated) dates.add(d);
      if (/gasometria\s+(arterial|venosa)|(?:sangre|muestra)\s+(arterial|venosa)/.test(gn)) {
        gas.sourceType = /arterial/.test(gn) ? "arterial" : "venosa";
        gas.suppliedType = true;
        seenGas = true;
        sectionHint = "gasometria";
        if (/^gasometria\b/.test(gn) || !/[\d]/.test(line)) continue;
      }
      if (/^gasometria\b/.test(gn)) {
        seenGas = true;
        sectionHint = "gasometria";
        continue;
      }
      if (/^\s*pcr\s+(?:sars|influenza|vrs|cmv|ebv|vih|vhc|vhb|vsr|gripe|covid|coronavirus|metapneumo|rinovirus|adenovirus|parvovirus|herpes|vhs|virus|respiratoria|bacteriana|mycoplasma|mycobacterium|tuberculosis|bordetella|pneumocystis|clostri|legionella|chlamydia)/i.test(gn)) {
        const matches = line.match(/^(.*?)(?:[:=]\s*)(.*?)$/) || line.match(/^(.*?)\s+((?:no\s+)?(?:positiv|negativ|detectad|indetectab)\S*.*)$/i);
        items.push({ key: "other_" + items.length, name: matches ? matches[1] : line, short: matches ? matches[1] : line, section: "microbiologia", num: NaN, raw: matches ? matches[2] : "", unit: "", range: null, abnormal: null, line, qualitative: true });
        continue;
      }
      if (/(?:prueba rechazada|no procede|no se realiza la determinaci[oó]n|no se ha realizado|periodicidad de realizaci[oó]n|objetivo terap[eé]utico|indicador erc|resultado no disponible|muestra insuficiente|recomendaciones de gu[ií]as cl[ií]nicas)/i.test(gn) || /^\s*(?:al existir|la periodicidad|en un periodo|moderado rcv|muy alto rcv)/.test(gn)) {
        skipped.push({ line, reason: /prueba rechazada|no procede|no se ha realizado|no se realiza|muestra insuficiente/.test(gn) ? "Prueba no realizada o sin resultado" : "Texto administrativo / comentario del laboratorio" });
        continue;
      }
      if (/^\s*(?:fecha|paciente|solicitante|peticion|petici[oó]n|numero|n[uú]mero|laboratorio|hospital|muestra|sexo|edad|unidad|identificador|secci[oó]n|observaciones|comentarios generales)\b/i.test(gn) || /^[\-=_\s]+$/.test(line) || /^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}$/.test(line)) {
        skipped.push({ line, reason: "Cabecera o metadato" });
        continue;
      }
      {
        const pt = line.match(/^\s*patr[oó]n(?:\s+(?:de\s+)?(?:los\s+)?(?:ana|fluorescencia|ifi|nuclear|antinuclear))?\s*:?\s+([a-záéíóúñ][^\d]{4,60})$/i), ana = pt && [...items].reverse().find((e) => e.key === "ana" && !e.historical);
        if (ana && anaPattern(pt[1]).length && !/patr[oó]n/i.test(ana.raw)) {
          ana.raw += " patrón " + pt[1].trim().replace(/\.$/, "").toLowerCase();
          continue;
        }
      }
      {
        const a = matchEntry(line);
        if (a && a.section === "autoinmunidad") {
          const v = autoValue(a, line);
          if (v) {
            items.push({ ...v, key: a.key, section: "autoinmunidad", line });
            continue;
          }
        }
      }
      if (!MAS_KEYS.has(matchEntry(line)?.key || "") && matchEntry(line)?.key !== "folato" && matchEntry(line)?.key !== "urato" && /^(?:rpr|vdrl|sifilis|treponema|toxoplasma|rubeola|sarampion|parotiditis|varicela|cmv|citomegalovirus|epstein|veb|ebv|vh[abce]|hepatitis|rosa de bengala|brucella|quantiferon|igra|paul.?bunnell|monotest|mononucleosis|borrelia|coxiella|rickettsia|leishmania|strongyloides|htlv)\b.*\b(?:positiv|negativ|reactiv|detectad|indeterminad|pendiente)|^(?:serologia|serolog[ií]a|antigeno|ant[ií]geno|pcr viral|pcr de|anticuerpos|ac\.|anti-|vih|hbsag|vhc|anti-hbc|anti-hbs|anti-hcv)/i.test(gn) || sectionHint === "serologias") {
        const isSerology = sectionHint === "serologias" || !/^(?:serologia|serolog[ií]a|antigeno|ant[ií]geno|pcr viral|pcr de|anticuerpos|ac\.|anti-|vih|hbsag|vhc)/i.test(gn) || /^(?:ac\.?\s*)?anti-?\s?(?:vh[abcde]|vih|h[abci]v|hb[sce]|cmv|vca|ebna|treponema|toxoplasma)\b/.test(gn) || /^(?:serologia|serolog[ií]a|ant[ií]geno|antigeno|anticuerpos|ac\.|vih|hbsag|vhc|anti-hbc|anti-hbs|anti-hcv)/i.test(gn);
        const section = /^pcr (?:viral|de)/i.test(gn) ? "microbiologia" : isSerology ? "serologias" : "autoinmunidad";
        const sr = serologyResult(line);
        const titer = sr ? null : line.match(/^\s*((?:ac\S*\s+)?anti-?\s?hbs(?:\s*\(?ag\)?)?)[\s:]+([<>]?\s*\d[\d.,]*\s*m?[UI]+\s*\/\s*m?L)/i);
        if (titer) {
          items.push({ key: "other_" + items.length, name: titer[1].trim(), short: titer[1].trim(), section: "serologias", num: NaN, raw: titer[2].trim(), unit: "", range: null, abnormal: null, line, qualitative: true });
          continue;
        }
        if (sr) items.push({ key: "other_" + items.length, name: sr.name, short: sr.name, section, num: NaN, raw: sr.raw, unit: "", range: null, abnormal: null, line, qualitative: true });
        else if (/\b(?:pendiente|positivo|negativo|reactivo|detectado|indeterminado)\b/i.test(line) && /^(?:anticuerpos|ac\.|ant[ií]geno|anti-|vih)/i.test(gn)) unrecognized.push({ line, reason: "Serología con resultado ambiguo; verificar" });
        continue;
      }
      let normalized = normalizeSESLine(line);
      let mapped = matchEntry(normalized.line);
      if (!fluidCtx && sectionHint !== "orina" && !/\b(?:orina|urinari[ao])\b/.test(gn)) {
        const fr = proteinFraction(normalized.line, false);
        if (fr) {
          items.push(fr);
          continue;
        }
      }
      if (mapped && fluidCtx && MONO_KEYS.has(mapped.key)) {
        unrecognized.push({ line: "[Determinación de líquido no catalogada]", reason: fluidCtx.title + ": comprobar en el informe de origen" });
        continue;
      }
      if (mapped) {
        const tail = normalized.line.slice(mapped.alias.length).replace(/^[\s:=–—]+/, "").replace(/^(?:orina|urinari[oa])\s+/i, "");
        let tailValue = tail;
        if (DRUG_KEYS.has(mapped.key)) {
          const { moment, rest } = drugMoment(tail);
          if (moment) {
            mapped = { ...mapped, name: mapped.name + " (" + moment + ")", short: mapped.short + " " + moment };
            tailValue = rest;
          }
        }
        let val = explicitPending(tail) ? { num: NaN, raw: "PENDIENTE", unit: "", range: null, abnormal: null, qualitative: true } : numericOrQualitative(tailValue);
        if (/^\s*(?:previ[oa]s?|anterior|habitual|de hace)\b/i.test(tail) || mapped.key === "creatinina" && /^\s*basal\b/i.test(tail)) {
          skipped.push({ line, reason: "Resultado anterior, no incluido" });
          continue;
        }
        if (!val) {
          unrecognized.push({ line, reason: "Determinación reconocida, valor no identificado" });
          continue;
        }
        if (val.num < 0 && !/^be/.test(mapped.key)) {
          val.num = -val.num;
          val.raw = val.raw.replace(/^-\s*/, "");
          if (val.range) val.abnormal = val.num < val.range.low ? "low" : val.num > val.range.high ? "high" : "normal";
        }
        if (["leucocitos", "neutro", "linfo", "mono", "eos", "baso", "plaquetas", "retic", "retic_abs"].includes(mapped.key)) val.unit = cellUnit(val.unit || "");
        if (val.rest) {
          if (/\d/.test(val.rest) && !/^\s*(?:sin|igual|estable|similar|previ|desde|en\s)/i.test(val.rest)) unrecognized.push({ line: "[Detrás de " + mapped.name + "]", reason: "Hay más cifras en esa línea que no se han leído: comprobar en el original" });
          delete val.rest;
        }
        if (mapped.key === "fg" && /^(?:entre|menor|mayor|inferior|superior|si|de)\b|\b(?:meses|estadio|persist)/i.test(tail) && !/^[<>]?\s*\d[\d.,]*\s*m[lL]/.test(tail)) {
          skipped.push({ line, reason: "Texto del laboratorio sobre el filtrado, no resultado" });
          continue;
        }
        if (mapped.key === "tg") {
          if (/^\s*[<>≤≥]\s*175\b(?:\s*mg\s*\/\s*dL)?(?:\s*en\s*ayunas)?\s*$/i.test(tail)) {
            skipped.push({ line, reason: "Umbral de referencia de triglicéridos, no resultado del paciente" });
            continue;
          }
          val.unit = String(val.unit || "").replace(/\s*(?:\(?\s*(?:ref(?:erencia)?\s*:?\s*)?[<>≤≥]\s*175\s*(?:mg\s*\/\s*dL)?\s*(?:en\s*ayunas)?\s*\)?)\s*$/i, "").trim();
          val.unit = val.unit.replace(/\s+en\s+ayunas\s*$/i, "").trim();
        }
        if (mapped.key === "hba1c" && (/mmol\s*\/\s*mol/i.test(line) || /\bifcc\b/i.test(line) && val.unit !== "%")) {
          skipped.push({ line, reason: "HbA1c en mmol/mol: se informa solo en %" });
          continue;
        }
        if (COMMENTED_KEYS.has(mapped.key) && !val.qualitative && isThresholdComment(tail, val)) {
          skipped.push({ line, reason: "Umbral u objetivo del laboratorio, no resultado del paciente" });
          continue;
        }
        if (DRUG_KEYS.has(mapped.key) && !val.qualitative && !(val.unit ? isLevelUnit(val.unit) : val.range || sectionHint === "farmacos")) {
          unrecognized.push({ line: mapped.name, reason: "Fármaco sin unidad de concentración: no se ha tomado como nivel en sangre" });
          continue;
        }
        let key = mapped.key, section = mapped.section;
        if (key === "neutro" || key === "linfo" || key === "retic") {
          if (key === "retic" && /\b(?:abs|absolutos?)\b/i.test(line)) key = "retic_abs";
          if ((key === "neutro" || key === "linfo") && !val.unit && line.includes("%")) val.unit = "%";
        }
        if (sectionHint === "orina" || /\b(?:en orina|orina|urinari[ao]s?)\b/i.test(line) || /\/\s*24\s*h/i.test(val.unit)) {
          const day = /\/\s*24\s*h/i.test(val.unit);
          if (day && key === "proteinas") {
            key = "prot_orina";
            mapped = { ...mapped, name: "Proteínas totales en orina", short: "proteínas totales" };
          }
          if (key === "proteinas" && /\/\s*creatinina|creatinina/i.test(gn.split(/\s{2,}|\d/)[0])) {
            key = "upcr";
            mapped = { ...mapped, name: "Cociente proteínas/creatinina en orina", short: "proteínas/creatinina" };
          } else if (key === "proteinas" && /totales/i.test(gn.split(/\s{2,}|\d/)[0])) {
            key = "prot_orina";
            mapped = { ...mapped, name: "Proteínas totales en orina", short: "proteínas totales" };
          }
          if (key === "upcr" || key === "prot_orina") {
            section = "orina_bioq";
          } else if (key === "uacr") {
            section = "orina_bioq";
          } else if (MAS_KEYS.has(key) && /orina|urinari/i.test(line)) {
            section = "orina_bioq";
            key += "_orina";
            mapped = { ...mapped, name: mapped.name + " en orina" };
          } else if (["sodio_creat_orina", "potasio_creat_orina", "bun_creat_orina"].includes(key)) {
            section = "orina_bioq";
          } else if (["creatinina", "urea", "albumina", "sodio", "potasio", "cloro", "calcio", "magnesio", "fosforo", "zinc", "cobre", "selenio", "plomo", "glucosa", "osmol"].includes(key)) {
            section = "orina_bioq";
            key = key + "_orina";
          } else if (["ph", "hematíes", "leucocitos", "glucosa", "proteinas", "bili_total", "nitrito_orina", "cetonas_orina", "urobilinogeno_orina"].includes(key) || ["leuc_orina", "hem_orina", "proteinuria", "densidad"].includes(key)) {
            section = "orina_sistema";
            urineStrip = true;
            if (key === "ph") key = "ph_orina";
            if (key === "hematíes") key = "hematíes_orina";
            if (key === "leucocitos") key = "leucocitos_orina";
            if (key === "bili_total") {
              key = "bili_orina";
              mapped = { ...mapped, name: "Bilirrubina en orina", short: "bilirrubina" };
            }
            ;
          }
        }
        if (section === "orina_bioq" && key.startsWith("catalogo_")) {
          const label = clean(mapped.name);
          if (/^sodio (?:en )?orina$/.test(label)) key = "sodio_orina";
          else if (/^creatinina (?:en )?orina$/.test(label)) key = "creatinina_orina";
          else if (/^urea (?:en )?orina$/.test(label)) key = "urea_orina";
          else {
            const ion = label.match(/^(potasio|cloro|calcio|magnesio|fosforo) (?:en )?orina$/);
            if (ion) key = ion[1] + "_orina";
          }
        }
        if (key === "uacr") section = "orina_bioq";
        if (key === "glucosa_orina" && (urineStrip || val.qualitative && !explicitPending(val.raw))) section = "orina_sistema";
        if ((key === "ph" || key === "hco3" || key === "pco2" || key === "po2") && sectionHint === "gasometria") {
          section = "gasometria";
          seenGas = true;
        }
        if (key === "calcio" && /calcio corregido/i.test(line)) {
          key = "calcio_corr";
        }
        if (section === "gasometria") seenGas = true;
        if (key === "apob" && /\bg\/L\b/i.test(val.unit) && val.num > 10) {
          unrecognized.push({ line, reason: "Unidad de Apo-B potencialmente discordante con el valor: comprobar en el informe original, no se ha convertido" });
        }
        if (["leucocitos", "neutro", "linfo", "mono", "eos", "baso", "plaquetas", "retic_abs"].includes(key) && /(?:\/mm3|\/mm³|\/ul|\/µl)/i.test(val.unit) && !/10\s*\^?\s*[39]|10[³⁹]|10e[39]/i.test(val.unit) && /^[+-]?\d{1,3}\.\d{3}$/.test(val.raw)) val.num = Number(val.raw.replace(".", ""));
        if (val.columns) {
          unrecognized.push({ line, reason: "Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras" });
          continue;
        }
        if (val.previous) {
          skipped.push({ line, reason: "Resultado anterior (" + val.previous + ") no incluido" });
          delete val.previous;
        }
        if (resolveThousands(key, val) === "ambiguous") {
          unrecognized.push({ line, reason: "Cifra ambigua (" + val.raw + "): puede ser decimal o miles; comprueba el informe original" });
          continue;
        }
        const odd = implausible(key, val);
        if (odd) {
          unrecognized.push({ line, reason: odd });
          continue;
        }
        items.push({ key, name: mapped.name, short: mapped.short, section, ...val, line });
        continue;
      }
      const pend = line.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][\p{L}\p{N} .()\/+\-]{3,100}?)\s+(?:PENDIENTE|En estudio|En proceso)\s*$/iu);
      if (pend && !ADMIN_LINE.test(clean(pend[1]))) {
        items.push({ key: "other_" + items.length, name: pend[1].trim(), short: pend[1].trim(), section: sectionHint || "otros", num: NaN, raw: "PENDIENTE", unit: "", range: null, abnormal: null, line, qualitative: true });
        continue;
      }
      if (/(?:sin valor|sin resultado|no detectado)/i.test(gn)) {
        skipped.push({ line, reason: "Sin valor numérico informado" });
        continue;
      }
      const generic = line.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9()\/+.\- ]{3,85}?)\s+([<>]?\s*-?\d+(?:[.,]\d+)?)\s+([A-Za-zµμ%°][A-Za-zµμ%°0-9^\/\-]*)(?:\s+\([^()]{3,40}\))?$/);
      if (generic && !/\b(?:fecha|firma|peticion|diagnostico|referencia|pagina|página)\b/i.test(generic[1])) {
        const result = extractValue(line.slice(generic[1].length).trim());
        if (result && result.unit) {
          unrecognized.push(LAB_UNIT.test(result.unit) && !PERSONAL_LINE.test(generic[1]) && !ADMIN_LINE.test(clean(generic[1])) ? { line: generic[1].trim(), reason: "Prueba que no está en el catálogo: su valor no entra en el informe; añádelo a mano si lo necesitas" } : { line: "[Determinación no catalogada]", reason: "Valor no incorporado automáticamente por protección frente a datos identificativos" });
          continue;
        }
      }
      if (/\d+\s*(?:mg\/dL|g\/dL|mmol\/L|UI\/L|µg\/dL|ng\/mL|uUI\/mL|%)\b/i.test(line) && !ADMIN_LINE.test(gn)) unrecognized.push({ line: "[Determinación no catalogada]", reason: "Comprobar en el informe de origen; el texto no se reproduce para proteger datos identificativos" });
      else if (!ADMIN_LINE.test(gn) && /^[a-zñ][a-zñ0-9 .+()\/-]{0,28}?[\s:=]+[<>]?\d{1,5}(?:[.,]\d+)?(?:\s*(?:%|[a-zµ]{0,6}\s*\/\s*[a-z0-9]{1,6}))?$/.test(gn) && !/\d\/\d{1,2}(?:\/|\s|$)|\b(?:hora|parametro|pagina|informe|registro|codigo|habitacion|cama|box|planta|telefono|dia|ano|anos|dias|meses|horas|estadio|fase|grado)\b/.test(gn)) unrecognized.push({ line: "[Determinación no catalogada]", reason: "Comprobar en el informe de origen; el texto no se reproduce para proteger datos identificativos" });
      else skipped.push({ line: "Comentario o encabezado", reason: "Texto no analítico excluido" });
    }
    if (proteinTotal && !items.some((e) => e.key === "proteinas" && e.section === "bioquimica")) items.push(proteinTotal);
    if (coagAnnulledCount >= 3 && /muestra\s+coagulada/i.test(text) && !items.some((e) => e.section === "coagulacion" && Number.isFinite(e.num))) {
      for (let i = items.length - 1; i >= 0; i--) {
        const e = items[i];
        if (e.section === "coagulacion" && e.raw === "PENDIENTE") {
          skipped.push({ line: "Determinación pendiente en serie de coagulación anulada", reason: "Muestra coagulada: estado no confirmable; resultado omitido" });
          items.splice(i, 1);
        }
      }
    }
    for (const e of lipidRatios) {
      const has = (k) => items.some((x) => x.key === k && Number.isFinite(x.num));
      if (!(has("col_hdl") && has(e.key === "ratio_ct_hdl" ? "col_total" : "col_ldl"))) items.push(e);
    }
    if (gas.comment) {
      gas.sourceType = "";
      gas.suppliedType = false;
    }
    hemolysisOf(items.filter((e) => hemolysedLines.has(e.line)).map((e) => e.section), issues);
    return { items, cultures, unrecognized, skipped, dates: [...dates], multipleDates: dates.size > 1, gas, seenGas, texts, personal, issues };
  }

  // ../src/analiticas/filtrado.ts
  function ckdEpi2021(creatinine, age, sex) {
    const male = sex === "male", ratio = creatinine / (male ? 0.9 : 0.7);
    return 142 * Math.min(ratio, 1) ** (male ? -0.302 : -0.241) * Math.max(ratio, 1) ** -1.2 * 0.9938 ** age * (male ? 1 : 1.012);
  }
  function egfr(items, age, sex) {
    const blood = items.filter((e) => e.section === "bioquimica" && !e.historical);
    const item = blood.find((e) => e.key === "creatinina" && Number.isFinite(e.num) && !/[<>≤≥]/.test(e.raw));
    const creatinine = item ? inUnit(enrichItem(item, { inferUnits: true }), "creat") : null;
    if (creatinine === null || !(creatinine > 0)) return null;
    const known2 = typeof age === "number" && Number.isFinite(age) && age >= 1 && age <= 120, child = known2 && age < 18;
    const missing = [];
    if (!known2) missing.push("edad");
    if (sex !== "male" && sex !== "female") missing.push("sexo");
    const value = !child && !missing.length ? ckdEpi2021(creatinine, age, sex) : null;
    return { value, creatinine, missing: child ? [] : missing, child, fromLab: blood.some((e) => e.key === "fg" && !isPending(e)) };
  }

  // ../src/analiticas/hepatico.ts
  var exact = (items, section, key) => items.find((e) => e.section === section && e.key === key && !e.historical && Number.isFinite(e.num));
  function rFactor(items) {
    const alt = exact(items, "bioquimica", "alt"), alp = exact(items, "bioquimica", "alp"), altHigh = alt?.range?.high, alpHigh = alp?.range?.high;
    if (!alt || !alp || !(altHigh > 0) || !(alpHigh > 0) || !(alp.num > 0) || !(alt.num > altHigh || alp.num > alpHigh)) return null;
    return alt.num / altHigh / (alp.num / alpHigh);
  }
  function enzymeUnits(e) {
    return e && Number.isFinite(e.num) && ["u/l", "ui/l", "iu/l", "mu/ml", "mui/ml", ""].includes(clean(e.unit || "").replace(/\s/g, "")) ? e.num : null;
  }
  function fib4Value(age, ast, alt, platelets) {
    const between2 = (n4, max) => typeof n4 === "number" && n4 > 0 && n4 <= max;
    if (!Number.isInteger(age) || age < 18 || age > 120 || !between2(ast, 1e4) || !between2(alt, 1e4) || !between2(platelets, 2e3)) return null;
    return age * ast / (platelets * Math.sqrt(alt));
  }
  function fib4Data(items) {
    const ast = enzymeUnits(exact(items, "bioquimica", "ast")), alt = enzymeUnits(exact(items, "bioquimica", "alt"));
    const count = items.find((e) => e.section === "hemograma" && e.key === "plaquetas" && !e.historical && asCells(e) !== null);
    return ast !== null && alt !== null && count ? { ast, alt, platelets: asCells(count) / 1e3 } : null;
  }

  // ../src/analiticas/calculados.ts
  function meldNaValue(bilirubin, creatinine, inr, sodium) {
    const meld = Math.max(6, Math.min(40, Math.round(3.78 * Math.log(Math.max(1, bilirubin)) + 11.2 * Math.log(Math.max(1, inr)) + 9.57 * Math.log(Math.min(4, Math.max(1, creatinine))) + 6.43)));
    const na = Math.min(137, Math.max(125, sodium));
    return meld > 11 ? Math.max(6, Math.min(40, Math.round(meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na)))) : meld;
  }
  function calculated(items) {
    const item = (section, key) => {
      const e = items.find((x) => x.section === section && x.key === key && !x.historical && Number.isFinite(x.num) && !/[<>≤≥]/.test(x.raw));
      return e ? enrichItem(e, { inferUnits: true }) : null;
    };
    const positive = (n4) => n4 !== null && n4 > 0 ? n4 : null;
    const by = (e, units) => {
      const f = e ? units[clean(e.unit || "").replace(/\s/g, "").replace(/µ/g, "u")] : void 0;
      return e && f ? positive(e.num * f) : null;
    };
    const blood = (key) => item("bioquimica", key), lipid = { "mg/dl": 1, "mmol/l": 38.67 };
    const na = positive(inUnit(blood("sodio"), "sodio")), urea = positive(inUnit(blood("urea"), "urea")), creat = positive(inUnit(blood("creatinina"), "creat"));
    const glucose2 = by(blood("glucosa"), { "mg/dl": 1, "mmol/l": 18.018 }), bilirubin = by(blood("bili_total"), { "mg/dl": 1, "umol/l": 1 / 17.1 });
    const measured = by(blood("osmol"), { "mosm/kg": 1, "mosm/l": 1, "mosm/kg h2o": 1, "mosm/kgh2o": 1, "mosmol/kg": 1, "mosmol/l": 1 });
    const inrItem = item("coagulacion", "inr"), inr = inrItem && inrItem.num > 0 && inrItem.num < 30 ? inrItem.num : null;
    const ast = positive(enzymeUnits(blood("ast"))), alt = positive(enzymeUnits(blood("alt")));
    const total = by(item("lipidico", "col_total"), lipid), hdl = by(item("lipidico", "col_hdl"), lipid), tg = by(item("lipidico", "tg"), { "mg/dl": 1, "mmol/l": 88.57 });
    const reported = (section, key) => items.some((e) => e.section === section && e.key === key && !e.historical);
    const tonicity = na !== null && glucose2 !== null ? 2 * na + glucose2 / 18 : null, osm = tonicity !== null && urea !== null ? tonicity + urea / 6 : null;
    const ldl = total !== null && hdl !== null && tg !== null && tg < 400 ? total - hdl - tg / 5 : null;
    return {
      osm: reported("bioquimica", "osmol_calc") ? null : osm,
      tonicity,
      osmGap: osm !== null && measured !== null ? measured - osm : null,
      astAlt: ast !== null && alt !== null ? ast / alt : null,
      ast,
      alt,
      meldNa: bilirubin !== null && creat !== null && inr !== null && na !== null ? meldNaValue(bilirubin, creat, inr, na) : null,
      bilirubin,
      inr,
      ureaCreat: urea !== null && creat !== null ? urea / creat : null,
      ldl: ldl !== null && ldl > 0 && !reported("lipidico", "col_ldl") ? ldl : null
    };
  }

  // ../src/analiticas/tablas_liquidos.ts
  var over = (x) => (v) => v > x;
  var from = (x) => (v) => v >= x;
  var under = (x) => (v) => v < x;
  var upTo = (x) => (v) => v <= x;
  var between = (a, b) => (v) => v > a && v <= b;
  var DEFS = {
    lcr: { head: ["Normal", "Bacteriana", "Vírica", "Tuberculosa", "Fúngica", "Carcinomatosa"], rows: [
      { name: "Presión de apertura cmH₂O", key: "pres", cells: [["6–25", (v) => v >= 6 && v <= 25], ["15–50, casi siempre >20", from(15)], ["6–30, suele ser normal", (v) => v >= 6 && v <= 30], "Variable", ["15–50", from(15)], ["15–50; normal en la mitad o más", from(15)]] },
      { name: "Leucocitos/µL", key: "leu", cells: [["≤5", upTo(5)], [">1.000 (menos al inicio)", over(1e3)], ["5–1.000", between(5, 1e3)], ["5–500, a veces hasta 1.000", between(5, 500)], ["5–500", between(5, 500)], ["5–1.000; normales en la mitad", between(5, 1e3)]] },
      { name: "PMN %", key: "pmn", cells: ["Sin predominio", [">50", (v, a) => v > 50 && a.leu > 5], ["≤50 (más las primeras 24–48 h)", (v, a) => v <= 50 && a.leu > 5], ["≤50 o mixto", (v, a) => v <= 50 && a.leu > 5], ["≤50", (v, a) => v <= 50 && a.leu > 5], ["≤50", (v, a) => v <= 50 && a.leu > 5]] },
      { name: "Proteínas mg/dL", key: "prot", cells: [["≤50", upTo(50)], ["80–500, a menudo >220", from(80)], ["30–150, a veces hasta 200", (v) => v >= 30 && v <= 200], ["100–200 o más", from(100)], ["50–250, a veces hasta 500", between(50, 500)], ["80–500", (v) => v >= 80 && v <= 500]] },
      { name: "Glucosa LCR/sangre", key: "ratio", dec: 2, cells: [["≥0,4", from(0.4)], ["<0,4", under(0.4)], ["≥0,4", from(0.4)], ["<0,4", under(0.4)], ["<0,4", under(0.4)], ["<0,4 en la mitad o menos", under(0.4)]] },
      { name: "Glucosa mg/dL", key: "glu", cells: [["≥40", from(40)], ["<40", under(40)], ["≥40", from(40)], ["<40", under(40)], ["<40", under(40)], ["<40 en la mitad o menos", under(40)]] },
      { name: "Lactato mmol/L", key: "lac", dec: 1, cells: [["1,3–2,4", upTo(2.4)], [">3,9", over(3.9)], ["Normal", upTo(2.4)], "Alto", "—", "—"] }
    ], note: "Si la glucemia está alta, vale más el cociente que la glucosa en mg/dL. Los rangos se solapan." },
    sinovial: { head: ["Normal", "No inflamatorio", "Inflamatorio", "Séptico"], rows: [
      { name: "Leucocitos/µL", key: "leu", cells: [["≤200", upTo(200)], ["200–2.000", between(200, 2e3)], ["2.000–50.000", between(2e3, 5e4)], [">50.000 (o ≥25.000 con ≥90 % de PMN)", (v, a) => v > 5e4 || v >= 25e3 && a.pmn != null && a.pmn >= 90]] },
      { name: "PMN %", key: "pmn", cells: [["<25", under(25)], ["<25", under(25)], [">50", over(50)], [">75, a menudo ≥90", over(75)]] },
      { name: "Cristales", key: "crystals", cells: [["No", (v) => v === 0], ["No", (v) => v === 0], ["Sí en gota y pirofosfato", (v) => v === 1], "Suele no haber; si los hay, no la descartan"] },
      { name: "Aspecto", cells: ["Transparente", "Transparente, amarillo claro", "Amarillo turbio", "Turbio o purulento"] },
      { name: "Ejemplos", cells: ["—", "Artrosis, traumatismo, osteonecrosis", "Artritis reumatoide, espondiloartritis, gota, pirofosfato, gonococo, tuberculosis", "Artritis bacteriana"] }
    ], note: "La gota y el pirofosfato pueden superar los 50.000 leucocitos/µL. No vale para prótesis articulares." },
    pleural: { head: ["Rango", "Orienta a"], rows: [
      { name: "Proteínas líquido/suero", key: "protRatio", dec: 2, cells: [[">0,5", over(0.5)], "Exudado"] },
      { name: "LDH líquido/suero", key: "ldhRatio", dec: 2, cells: [[">0,6", over(0.6)], "Exudado"] },
      { name: "Albúmina suero − líquido g/dL", key: "grad", dec: 1, cells: [[">1,2", over(1.2)], "Trasudado, aunque los otros criterios den exudado (diuréticos)"] },
      { name: "pH", key: "ph", dec: 2, cells: [["<7,20", under(7.2)], "Paraneumónico complicado o empiema; también neoplasia, tuberculosis, rotura esofágica"] },
      { name: "Glucosa mg/dL", key: "glu", cells: [["<60", under(60)], "Paraneumónico complicado o empiema, artritis reumatoide, tuberculosis, neoplasia"] },
      { name: "PMN %", key: "pmn", cells: [[">50", over(50)], "Paraneumónico, embolia pulmonar, proceso abdominal"] },
      { name: "Mononucleares %", key: "mn", cells: [[">50", over(50)], "Neoplasia, tuberculosis, embolia pulmonar; >90 % más propio de tuberculosis o linfoma"] },
      { name: "Eosinófilos %", key: "eos", cells: [[">10", over(10)], "Aire o sangre en la pleura; muchas veces sin causa"] },
      { name: "ADA U/L", key: "ada", cells: [[">40", over(40)], "Tuberculosis si predominan mononucleares; empiema si predominan PMN"] },
      { name: "Triglicéridos mg/dL", key: "tg", cells: [[">110", over(110)], "Quilotórax"] },
      { name: "Hematocrito líquido/sangre", key: "hct", dec: 2, cells: [["≥0,5", from(0.5)], "Hemotórax"] },
      { name: "NT-proBNP pg/mL", key: "bnp", cells: [[">1.500", over(1500)], "Insuficiencia cardiaca"] }
    ], note: "También es exudado si la LDH del líquido supera 2/3 del límite alto de la sérica." },
    ascitico: { head: ["Rango", "Orienta a"], rows: [
      { name: "PMN/µL", key: "abs", cells: [["<250", under(250)], "Sin datos de peritonitis bacteriana"] },
      { name: "PMN/µL", key: "abs", cells: [["≥250", from(250)], "Peritonitis bacteriana. Secundaria si además hay 2 de 3: proteínas >1 g/dL, glucosa <50 mg/dL, LDH mayor que el límite sérico"] },
      { name: "GASA g/dL", key: "grad", dec: 1, cells: [["≥1,1 con proteínas <2,5 g/dL", (v, a) => v >= 1.1 && a.prot != null && a.prot < 2.5], "Cirrosis"] },
      { name: "GASA g/dL", key: "grad", dec: 1, cells: [["≥1,1 con proteínas ≥2,5 g/dL", (v, a) => v >= 1.1 && a.prot != null && a.prot >= 2.5], "Insuficiencia cardiaca, Budd-Chiari precoz"] },
      { name: "GASA g/dL", key: "grad", dec: 1, cells: [["<1,1 con proteínas ≥2,5 g/dL", (v, a) => v < 1.1 && a.prot != null && a.prot >= 2.5], "Carcinomatosis peritoneal, tuberculosis, pancreatitis"] },
      { name: "GASA g/dL", key: "grad", dec: 1, cells: [["<1,1 con proteínas <2,5 g/dL", (v, a) => v < 1.1 && a.prot != null && a.prot < 2.5], "Síndrome nefrótico"] },
      { name: "ADA U/L", key: "ada", cells: [["≥40", from(40)], "Tuberculosis peritoneal"] },
      { name: "Triglicéridos mg/dL", key: "tg", cells: [[">200", over(200)], "Ascitis quilosa"] },
      { name: "Amilasa", cells: ["Mayor que en sangre", "Ascitis pancreática o perforación"] },
      { name: "Bilirrubina", cells: ["Mayor que en sangre", "Fuga biliar o perforación"] },
      { name: "Creatinina", cells: ["Mayor que en sangre", "Orina en el peritoneo"] }
    ], note: "GASA = albúmina en sangre − albúmina en líquido ascítico." }
  };
  function fluidTable(id, values) {
    const d = DEFS[id];
    if (!d) return null;
    return { head: ["Dato", "Paciente", ...d.head], note: d.note, rows: d.rows.map((r) => {
      const v = r.key ? values[r.key] : null, has = v !== null && v !== void 0;
      const patient = !has ? "—" : r.key === "crystals" ? v ? "Sí" : "No" : r.dec === void 0 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ".") : displayNum(v, r.dec);
      return { name: r.name, patient, cells: r.cells.map((c) => typeof c === "string" ? { text: c, hit: false } : { text: c[0], hit: has && c[1](v, values) }) };
    }) };
  }

  // ../src/analiticas/orientacion.ts
  var FLUID_SOURCES = [
    ["Cerebrospinal Fluid Analysis. Am Fam Physician 2021 (LCR)", "https://www.aafp.org/pubs/afp/issues/2021/0401/p422.html"],
    ["LCR en las meningitis. Manual MSD", "https://www.msdmanuals.com/professional/multimedia/table/cerebrospinal-fluid-findings-in-meningitis"],
    ["Alteraciones del LCR en distintas enfermedades. Manual MSD", "https://www.msdmanuals.com/professional/multimedia/table/cerebrospinal-fluid-abnormalities-in-various-disorders"],
    ["LCR en la carcinomatosis meníngea: presión, células, proteínas, glucosa y citología", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6422430"],
    ["Infección del sistema nervioso central: patrones de LCR. Internet Book of Critical Care", "https://emcrit.org/ibcc/id/"],
    ["Margaretten ME, et al. Does this adult patient have septic arthritis? JAMA 2007", "https://pubmed.ncbi.nlm.nih.gov/17405973/"],
    ["Clasificación de los derrames sinoviales. Manual MSD", "https://www.msdmanuals.com/professional/multimedia/table/classification-of-synovial-effusions"],
    ["Monoartritis aguda y líquido sinovial. UCSF Hospital Handbook", "https://hospitalhandbook.ucsf.edu/node/861"],
    ["Peritonitis bacteriana espontánea y secundaria. Universidad de Washington", "https://www.hepatitisc.uw.edu/go/management-cirrhosis-related-complications/spontaneous-bacterial-peritonitis-recognition-management/core-concept/2"],
    ["Análisis del líquido ascítico. Clin Chem Lab Med 2023", "https://www.degruyterbrill.com/document/doi/10.1515/cclm-2023-1112/html"],
    ["Diagnostic Approach to Pleural Effusion in Adults. Am Fam Physician 2006", "https://www.aafp.org/pubs/afp/issues/2006/0401/p1211.html"]
  ];
  var unitOf2 = (e) => clean(e.unit || "").replace(/\s/g, "").replace(/µ/g, "u");
  function bounded(e) {
    if (!e || e.historical || !Number.isFinite(e.num)) return null;
    return /[<≤]/.test(e.raw) ? { ...e, num: e.num * 0.9999 } : /[>≥]/.test(e.raw) ? { ...e, num: e.num * 1.0001 } : e;
  }
  var perUl = (e) => !e ? null : /^x?10(?:\^|\*|e)?6\/l$/.test(unitOf2(e)) ? e.num : asCells(e);
  var percent = (e) => e && (/%/.test(e.unit || "") || /%/.test(e.line || "")) && e.num >= 0 && e.num <= 100 ? e.num : null;
  var glucose = (e) => {
    if (!e) return null;
    const u = unitOf2(e);
    return u === "mg/dl" ? e.num : u === "mmol/l" ? e.num * 18.018 : u === "g/l" ? e.num * 100 : null;
  };
  var lactate = (e) => {
    if (!e) return null;
    const u = unitOf2(e);
    return u === "mmol/l" ? e.num : u === "mg/dl" ? e.num / 9.01 : null;
  };
  var protein = (e) => {
    if (!e) return null;
    const f = { "mg/dl": 1e-3, "mg/l": 1e-4 }[unitOf2(e)];
    return f ? e.num * f : gdl(e);
  };
  var trig = (e) => {
    if (!e) return null;
    const u = unitOf2(e);
    return u === "mg/dl" ? e.num : u === "mmol/l" ? e.num * 88.57 : null;
  };
  var pressure = (e) => {
    if (!e) return null;
    const u = unitOf2(e).replace("deagua", "h2o").replace("agua", "h2o").replace("deh2o", "h2o");
    return /^cmh2?o$/.test(u) ? e.num : /^mmh2?o$/.test(u) ? e.num / 10 : u === "mmhg" ? e.num * 1.36 : null;
  };
  var quot = (a, b) => a !== null && b !== null && b > 0 ? a / b : null;
  var minus = (a, b) => a !== null && b !== null ? a - b : null;
  var n3 = (x, d = 0) => displayNum(x, d);
  var cellsText = (x) => Math.round(x).toLocaleString("es-ES", { useGrouping: true }).replace(/^(\d)(\d{3})$/, "$1.$2") + "/µL";
  var CSF_RBC_MIN = 500;
  function csfCorrection(items) {
    const get = (k) => {
      const e = items.find((x) => x.key === "liq_lcr_" + k && !x.historical && Number.isFinite(x.num));
      return e && !/[<>≤≥]/.test(e.raw) ? e : null;
    };
    const rbc = perUl(get("hematies"));
    if (rbc === null || rbc < CSF_RBC_MIN) return null;
    const leu = perUl(get("leucocitos")), protItem = get("proteinas"), p = protein(protItem), prot = p === null ? null : p * 1e3;
    const w = items.find((e) => e.section === "hemograma" && e.key === "leucocitos" && !e.historical && asCells(e) > 0);
    const r = items.find((e) => e.section === "hemograma" && e.key === "hematíes" && !e.historical && e.num > 0);
    const bloodRbc = r ? r.num > 100 ? r.num : r.num * 1e6 : 0, useBlood = !!w && bloodRbc >= 5e5 && bloodRbc <= 12e6;
    const expected = useBlood ? rbc * asCells(w) / bloodRbc : rbc / 1e3;
    const high = protItem?.range && protItem.range.high > 0 ? protein({ ...protItem, num: protItem.range.high }) : null;
    return { rbc, useBlood, expected, leu, leuCorrected: leu === null ? null : Math.max(0, leu - expected), prot, protCorrected: prot === null ? null : Math.max(0, prot - rbc / 1e3), protHigh: high === null ? 50 : high * 1e3, protHighFromLab: high !== null };
  }
  function reader(items, id) {
    const all = items.filter((e) => e.section === "liquidos" && e.fluid === id && !e.historical);
    const get = (k) => bounded(all.find((e) => e.key === "liq_" + id + "_" + k));
    const text = (k) => all.filter((e) => e.key === "liq_" + id + "_" + k && e.qualitative && !/^pendiente/i.test(e.raw)).map((e) => e.raw);
    const leu = perUl(get("leucocitos")), mn = percent(get("mn"));
    let pmn = percent(get("pmn"));
    if (pmn === null && mn !== null) pmn = 100 - mn;
    return { get, text, leu, pmn, rbc: perUl(get("hematies")), blood: /hem[aá]tic|hemorr[aá]g|sangu?in|\brojo/i.test(text("aspecto").join(" ")) };
  }
  function draft(id) {
    const o = { id, title: FLUID_TITLES[id], conclusions: [], findings: [], missing: [], limits: [] };
    return { o, say: (title, detail = "") => {
      o.conclusions.push({ title, detail });
    }, find: (text, altered) => {
      o.findings.push({ text, altered });
    } };
  }
  function csf(items) {
    const { o, say, find } = draft("lcr"), r = reader(items, "lcr"), fix = csfCorrection(items);
    const leu = fix && fix.leuCorrected !== null ? fix.leuCorrected : r.leu, pmn = r.pmn;
    const p = protein(r.get("proteinas")), prot = fix && fix.protCorrected !== null ? fix.protCorrected : p === null ? null : p * 1e3;
    const glu = glucose(r.get("glucosa")), gluS = glucose(serumItem(items, "glucosa")), ratio = glu !== null && gluS > 0 ? glu / gluS : null;
    const lac = lactate(r.get("lactato")), eos = percent(r.get("eos")), pres = pressure(r.get("presion"));
    const low = ratio !== null ? ratio < 0.4 || glu < 34 : glu !== null && glu < 40, neut = leu !== null && pmn !== null ? leu * pmn / 100 : null;
    const corr = fix ? " (corregido por hematíes)" : "";
    if (pres !== null) find("Presión " + n3(pres) + " cmH₂O", pres > 25 || pres < 6);
    if (leu !== null) find("Leucocitos " + cellsText(leu) + corr, leu > 5);
    if (pmn !== null) find("PMN " + n3(pmn) + " %", pmn > 50 && leu > 5);
    if (prot !== null) find("Proteínas " + n3(prot) + " mg/dL" + (fix ? " (corregidas)" : ""), prot > 50);
    if (glu !== null) find(ratio !== null ? "Glucosa LCR/sangre " + n3(ratio, 2) : "Glucosa " + n3(glu) + " mg/dL", low);
    if (lac !== null) find("Lactato " + n3(lac, 1) + " mmol/L", lac > 3.9);
    if (leu === null) o.missing.push("leucocitos");
    else if (leu > 5 && pmn === null) o.missing.push("porcentaje de PMN o mononucleares");
    if (glu === null) o.missing.push("glucosa");
    else if (gluS === null) o.missing.push("glucosa en sangre");
    if (prot === null) o.missing.push("proteínas");
    if (leu === null) say("Sin recuento de leucocitos no se puede orientar");
    else if (leu <= 5) {
      if (fix && r.leu > 5) say("Leucocitos explicables por la sangre", "Al descontar los hematíes no queda pleocitosis.");
      if (low) say("Glucosa baja sin pleocitosis", "Meningitis muy inicial o en inmunodeprimidos, carcinomatosis meníngea, hipoglucemia.");
      else if (prot > 60) say("Proteínas altas sin pleocitosis", "Disociación albuminocitológica: Guillain-Barré y otras polirradiculoneuropatías, bloqueo del canal, neuropatía diabética.");
      else if (!o.conclusions.length) say("Sin pleocitosis: poco sugestivo de meningitis");
      if (prot > 50 && prot <= 60) o.limits.push("Proteínas en el límite: algunas referencias admiten hasta 60 mg/dL.");
      o.limits.push("En inmunodeprimidos o muy al inicio, el LCR puede ser casi normal.");
    } else {
      const neutrophilic = pmn !== null && pmn > 50;
      const veryHigh = leu > 2e3 || neut !== null && neut > 1180;
      if (veryHigh || neutrophilic && (low || lac > 3.9 || leu > 1e3 || prot > 220)) {
        say("Sugiere meningitis bacteriana", neutrophilic || pmn === null ? "" : "Aunque predominan los mononucleares, el recuento es muy alto para una vírica.");
        o.limits.push("La tuberculosa y la vírica en las primeras 24–48 h también pueden tener predominio de neutrófilos.");
      } else if (neutrophilic) {
        say("Predominio de neutrófilos sin otros datos de bacteriana", "Vírica en las primeras 24–48 h, bacteriana inicial o ya tratada con antibiótico, foco parameníngeo.");
      } else if (pmn === null) {
        say(low || lac > 3.9 ? "Pleocitosis con glucosa baja o lactato alto" : "Pleocitosis sin diferencial", low || lac > 3.9 ? "Bacteriana, tuberculosa o fúngica." : "Sin saber si predominan PMN o mononucleares no se distingue bacteriana de vírica.");
      } else if (low || lac > 3.9) {
        say("Linfocitario con " + (low ? "glucosa baja" : "lactato alto") + ": sugiere tuberculosa o fúngica", "También Listeria, bacteriana parcialmente tratada y carcinomatosis meníngea.");
      } else if (glu === null) {
        say("Predominio linfocitario", "Vírica si la glucosa es normal; tuberculosa o fúngica si es baja.");
      } else if (prot > 150 || leu > 1e3) {
        say("Linfocitario con glucosa normal, pero atípico para vírica", (prot > 150 ? "Proteínas" : "Leucocitos") + " por encima de lo habitual. Tuberculosa, fúngica, neurosífilis, encefalitis.");
      } else say("Sugiere meningitis vírica", "Linfocitario con glucosa normal. También encefalitis vírica, neurosífilis, neuroborreliosis, foco parameníngeo o causa autoinmune.");
      o.limits.push("Un antibiótico previo puede cambiar el patrón.");
    }
    if (pres !== null && pres > 25) {
      const normal = leu !== null && leu <= 5 && !low && (prot === null || prot <= 60);
      say("Presión de apertura alta", normal ? "Con LCR normal: hipertensión intracraneal idiopática, trombosis venosa cerebral." : leu !== null && leu > 5 ? "Apoya bacteriana, tuberculosa, fúngica (sobre todo criptococo) o carcinomatosis meníngea; en la vírica suele ser normal." : "Hipertensión intracraneal de cualquier causa.");
    } else if (pres !== null && pres < 6) say("Presión de apertura baja", "Fístula de LCR, punción lumbar previa.");
    const bad = /malign|neopl[aá]sic|carcinomatos|adenocarcinoma|blastos|linfoma/i, no = /\b(?:no|sin|ausencia|negativ\w*|descarta\w*)\b/i;
    if (r.text("citologia").join(". ").split(/[.;]/).some((x) => bad.test(x) && !no.test(x))) say("Citología con células malignas", "Sugiere carcinomatosis meníngea o infiltración por linfoma o leucemia.");
    else if (leu > 5 && pmn !== null && pmn <= 50 && (low || prot > 150)) o.limits.push("Una citología negativa no descarta carcinomatosis meníngea: la primera la detecta en el 45–75 %.");
    if (eos !== null && eos >= 10) say("Eosinófilos " + n3(eos) + " %", "Parásitos, algunos hongos, fármacos o material intratecal.");
    if (r.rbc !== null && r.rbc >= CSF_RBC_MIN || /xantocr/i.test(r.text("aspecto").join(" "))) say(/xantocr/i.test(r.text("aspecto").join(" ")) ? "Xantocromía" : "LCR con hematíes", /xantocr/i.test(r.text("aspecto").join(" ")) ? "Hemorragia subaracnoidea; también proteínas muy altas o ictericia." : "Punción traumática o hemorragia subaracnoidea.");
    o.table = fluidTable(o.id, { pres, leu, pmn, prot, ratio, glu, lac });
    return o;
  }
  var CRYSTAL_NO = /\bno\b|\bni\b|negativ|ausen|\bsin\b|ning[uú]n/i;
  function crystalsPresent(texts) {
    if (!texts.length) return null;
    const out = /* @__PURE__ */ new Set();
    for (const t of texts) {
      let no = false;
      for (const c of t.split(/[.,;]|\s(?=(?:no|sin|ni|pero)\b)|\sy\s+(?=no\b)/i)) {
        if (!c.trim()) continue;
        if (CRYSTAL_NO.test(c)) no = true;
        else if (/observan|presencia|presentes?|positiv|abundant|escas|intracel|pero\b/i.test(c)) no = false;
        if (no) continue;
        if (/urat|[uú]rico/i.test(c)) out.add("urato");
        else if (/pirofosf/i.test(c)) out.add("pirofosfato");
        else if (/hidroxiapat|colester|oxalat|corticoid/i.test(c)) out.add("otros");
        else if (/observan|presencia|presentes?|positiv|abundant|escas/i.test(c) && !out.size) out.add("sin identificar");
      }
    }
    if (out.size > 1) out.delete("sin identificar");
    return [...out];
  }
  function synovial(items) {
    const { o, say, find } = draft("sinovial"), r = reader(items, "sinovial"), { leu, pmn } = r, cr = crystalsPresent(r.text("cristales"));
    if (leu !== null) find("Leucocitos " + cellsText(leu), leu > 2e3);
    if (pmn !== null) find("PMN " + n3(pmn) + " %", pmn > 50);
    if (cr) find(cr.length ? "Cristales: " + cr.join(" y ") : "Sin cristales", cr.length > 0);
    if (leu === null) o.missing.push("leucocitos");
    if (pmn === null) o.missing.push("porcentaje de PMN");
    if (!cr) o.missing.push("cristales");
    const names = !cr || !cr.length ? "" : cr.includes("urato") && cr.includes("pirofosfato") ? "gota y pirofosfato" : cr.includes("urato") ? "gota" : cr.includes("pirofosfato") ? "pirofosfato cálcico (condrocalcinosis)" : "cristales " + (cr[0] === "otros" ? "de otro tipo" : "sin identificar");
    const septic = leu !== null && (leu > 5e4 || leu >= 25e3 && pmn !== null && pmn >= 90);
    if (septic && names) {
      say("Sugiere artritis por cristales, con recuento en rango séptico", "Hay cristales (" + names + "), que por sí solos pueden dar recuentos así, pero la infección puede coexistir.");
    } else if (septic) {
      say("Sugiere artritis séptica", leu > 1e5 ? "Con más de 100.000 leucocitos/µL es más probable, pero no seguro." : "También gota o pirofosfato y artritis reumatoide muy activa pueden dar recuentos así.");
    } else if (names) {
      say("Sugiere artritis por cristales: " + names, leu !== null && leu <= 2e3 ? "Con poca inflamación: puede ser un periodo entre brotes o un hallazgo acompañante." : "");
      if (leu === null || leu > 2e3) o.limits.push("Los cristales no descartan una infección asociada.");
    } else if (leu === null) {
      say("Sin recuento de leucocitos no se puede orientar");
    } else if (leu > 2e3) {
      say("Sugiere líquido inflamatorio", "Artritis reumatoide, espondiloartritis, cristales no vistos, infección por gonococo, micobacterias, hongos o Lyme" + (leu >= 25e3 ? ". Con 25.000/µL o más, la séptica gana peso." : "."));
      o.limits.push("Una séptica inicial, ya tratada o en inmunodeprimidos puede tener recuentos más bajos.");
    } else if (leu > 200) {
      say(pmn !== null && pmn > 50 ? "Recuento bajo, pero con predominio de PMN: dudoso" : "Sugiere líquido no inflamatorio (mecánico)", pmn !== null && pmn > 50 ? "Inflamación leve o inicial; también lupus y otras conectivopatías." : "Artrosis, traumatismo, lesión meniscal, osteonecrosis.");
    } else say("Recuento normal");
    if (r.blood) say("Aspecto hemático", "Traumatismo, fractura, anticoagulación, coagulopatía o punción traumática.");
    o.limits.push("No vale para prótesis articulares: sus umbrales son mucho más bajos.");
    o.table = fluidTable(o.id, { leu, pmn, crystals: cr ? cr.length ? 1 : 0 : null });
    return o;
  }
  function ascitic(items) {
    const { o, say, find } = draft("ascitico"), r = reader(items, "ascitico"), { leu, pmn } = r;
    const prot = protein(r.get("proteinas")), glu = glucose(r.get("glucosa")), ldh = uL(r.get("ldh")), ada = uL(r.get("ada"));
    const albA = gdl(r.get("albumina")), albS = gdl(serumItem(items, "albumina")), grad = albA !== null && albS !== null ? albS - albA : null;
    const bloody = r.rbc !== null && r.rbc > 1e4;
    const abs = leu !== null && pmn !== null ? Math.max(0, leu * pmn / 100 - (bloody ? r.rbc / 250 : 0)) : null;
    if (abs !== null) find("PMN " + cellsText(abs) + (bloody ? " (corregidos por hematíes)" : ""), abs >= 250);
    else if (leu !== null) find("Leucocitos " + cellsText(leu), false);
    if (grad !== null) find("GASA " + n3(grad, 1) + " g/dL", false);
    if (prot !== null) find("Proteínas " + n3(prot, 1) + " g/dL", false);
    if (ada !== null) find("ADA " + n3(ada) + " U/L", ada >= 40);
    if (leu === null) o.missing.push("leucocitos");
    else if (pmn === null && leu >= 250) o.missing.push("porcentaje de PMN");
    if (grad === null) o.missing.push(albA === null ? "albúmina en el líquido" : "albúmina en sangre");
    if (prot === null) o.missing.push("proteínas");
    if (abs !== null && abs >= 250) {
      const sl = serumItem(items, "ldh"), uln = sl && uL(sl) !== null && sl.range && sl.range.high > 0 ? sl.range.high : null;
      const sec = [prot !== null && prot > 1 && "proteínas >1 g/dL", glu !== null && glu < 50 && "glucosa <50 mg/dL", ldh !== null && uln !== null && ldh > uln && "LDH por encima del límite sérico"].filter(Boolean);
      if (sec.length >= 2) say("Sugiere peritonitis bacteriana secundaria", sec.join(", ") + ": posible perforación o foco intraabdominal.");
      else say("Sugiere peritonitis bacteriana", "≥250 PMN/µL: espontánea si hay cirrosis y no hay foco intraabdominal.");
      if (pmn < 50) o.limits.push("Predominan los mononucleares: también tuberculosis o carcinomatosis peritoneal.");
    } else if (abs !== null) say("Sin datos de peritonitis bacteriana", "Menos de 250 PMN/µL.");
    else if (leu !== null && leu < 250) say("Sin datos de peritonitis bacteriana", "Menos de 250 leucocitos/µL en total.");
    if (grad !== null) {
      if (grad >= 1.1) say("Sugiere hipertensión portal (GASA ≥1,1)", prot === null ? "Cirrosis, insuficiencia cardiaca, Budd-Chiari." : prot >= 2.5 ? "Con proteínas ≥2,5 g/dL: insuficiencia cardiaca, Budd-Chiari precoz, pericarditis constrictiva." : "Con proteínas <2,5 g/dL: cirrosis, metástasis hepáticas masivas.");
      else say("Sugiere causa no portal (GASA <1,1)", prot !== null && prot < 2.5 ? "Con proteínas <2,5 g/dL: síndrome nefrótico." : "Carcinomatosis peritoneal, tuberculosis, pancreatitis.");
    }
    if (ada !== null && ada >= 40) say("ADA alta: sugiere tuberculosis peritoneal", "Menos fiable si hay cirrosis.");
    const tg = trig(r.get("tg"));
    if (tg !== null && tg > 200) say("Sugiere ascitis quilosa", "Triglicéridos >200 mg/dL: linfoma y otras neoplasias, cirugía, cirrosis.");
    const above = (k, s) => {
      const a = r.get(k), b = serumItem(items, s);
      return !!a && !!b && unitOf2(a) === unitOf2(b) && a.num > b.num;
    };
    if (above("amilasa", "amilasa")) say("Amilasa mayor que en sangre", "Puede ser ascitis pancreática o perforación intestinal.");
    if (above("bilirrubina", "bili_total")) say("Bilirrubina mayor que en sangre", "Puede ser fuga biliar o perforación intestinal alta.");
    if (above("creatinina", "creatinina")) say("Creatinina mayor que en sangre", "Puede haber orina en el peritoneo.");
    if (!o.conclusions.length) say("Faltan datos para orientar");
    o.table = fluidTable(o.id, { abs, grad, prot, ada, tg });
    return o;
  }
  function pleural(items) {
    const { o, say, find } = draft("pleural"), r = reader(items, "pleural"), { pmn } = r;
    const list = items.filter((e) => e.section === "liquidos" && e.fluid === "pleural");
    const light = lightCriteria(list, items), mod = light ? "" : lightModified(list, items), crit = light || mod;
    const kind = /sugiere trasudado/.test(crit) ? "falso" : /: exudado/.test(crit) ? "exudado" : /: trasudado/.test(crit) ? "trasudado" : null;
    const phItem = r.get("ph"), ph = phItem ? phItem.num : null, glu = glucose(r.get("glucosa")), ada = uL(r.get("ada")), eos = percent(r.get("eos")), tg = trig(r.get("tg"));
    if (kind) find(kind === "trasudado" ? "Trasudado" : "Exudado", kind !== "trasudado");
    if (ph !== null) find("pH " + n3(ph, 2), ph < 7.2);
    if (glu !== null) find("Glucosa " + n3(glu) + " mg/dL", glu < 60);
    if (pmn !== null) find(pmn > 50 ? "PMN " + n3(pmn) + " %" : "Mononucleares " + n3(100 - pmn) + " %", true);
    if (ada !== null) find("ADA " + n3(ada) + " U/L", ada > 40);
    if (kind === null) o.missing.push("proteínas y LDH en líquido y en sangre");
    if (ph === null) o.missing.push("pH");
    if (glu === null) o.missing.push("glucosa");
    if (pmn === null) o.missing.push("porcentaje de PMN o mononucleares");
    const pus = /purulent|\bpus\b/i.test(r.text("aspecto").join(" "));
    const complicated = pus || ph !== null && ph < 7.2 || glu !== null && glu < 60;
    if (kind === "trasudado") say("Sugiere trasudado", "Insuficiencia cardiaca; también cirrosis, síndrome nefrótico, diálisis.");
    else if (kind === "falso") say("Exudado por criterios, pero probable trasudado", "El gradiente de albúmina >1,2 g/dL orienta a insuficiencia cardiaca tratada con diuréticos.");
    if (complicated) say(pus ? "Sugiere empiema" : "Sugiere derrame paraneumónico complicado o empiema", pus ? "Aspecto purulento." : [ph !== null && ph < 7.2 && "pH <7,20", glu !== null && glu < 60 && "glucosa <60 mg/dL"].filter(Boolean).join(" y ") + ". También neoplasia, tuberculosis, artritis reumatoide y rotura esofágica.");
    if (kind !== "trasudado" && kind !== "falso") {
      if (ada !== null && ada > 40 && pmn !== null && pmn < 50) say("Sugiere tuberculosis pleural", "ADA >40 U/L con predominio de mononucleares. También linfoma y artritis reumatoide.");
      else if (ada !== null && ada > 40) say("ADA alta", pmn !== null ? "Con predominio de PMN es más propia de empiema o paraneumónico complicado que de tuberculosis." : "Tuberculosis; también empiema y linfoma.");
      else if (pmn !== null && pmn > 50 && !complicated) say((kind === "exudado" ? "Exudado con p" : "P") + "redominio de PMN", "Paraneumónico, embolia pulmonar o proceso abdominal (p. ej. pancreatitis).");
      else if (pmn !== null && pmn < 50 && !complicated) say((kind === "exudado" ? "Exudado con p" : "P") + "redominio de mononucleares", "Neoplasia, tuberculosis, linfoma, embolia pulmonar.");
      else if (kind === "exudado" && !complicated) say("Exudado", "Paraneumónico, neoplasia, tuberculosis, embolia pulmonar.");
    }
    if (eos !== null && eos > 10) say("Eosinófilos " + n3(eos) + " %", "Aire o sangre en la pleura, fármacos, neoplasia, parásitos.");
    if (tg !== null && tg > 110) say("Sugiere quilotórax", "Triglicéridos >110 mg/dL: linfoma, traumatismo o cirugía.");
    const hp = r.get("hematocrito"), hs = bounded(items.find((e) => e.section === "hemograma" && e.key === "hematocrito" && !e.historical));
    if (hp && hs && hs.num > 0 && hp.num / hs.num >= 0.5) say("Sugiere hemotórax", "Hematocrito del líquido ≥50 % del de la sangre.");
    else if (r.rbc !== null && r.rbc > 1e5 || r.blood) say("Líquido hemático", "Neoplasia, traumatismo, embolia pulmonar, paraneumónico o punción traumática.");
    const am = r.get("amilasa"), as = serumItem(items, "amilasa"), amTop = as && as.range && as.range.high > 0 ? as.range.high : as ? as.num : null;
    if (am && amTop !== null && unitOf2(am) === unitOf2(as) && am.num > amTop) say("Amilasa alta", "Pancreatitis, rotura esofágica o neoplasia.");
    const bnp = r.get("ntprobnp");
    if (bnp && /^(?:pg\/ml|ng\/l)$/.test(unitOf2(bnp)) && bnp.num > 1500) say("NT-proBNP alto en el líquido", "Apoya insuficiencia cardiaca.");
    if (!o.conclusions.length) say("Faltan datos para orientar");
    o.table = fluidTable(o.id, { protRatio: quot(gdl(r.get("proteinas")), gdl(serumItem(items, "proteinas"))), ldhRatio: quot(uL(r.get("ldh")), uL(serumItem(items, "ldh"))), grad: minus(gdl(serumItem(items, "albumina")), gdl(r.get("albumina"))), ph, glu, pmn, mn: pmn === null ? null : 100 - pmn, eos, ada, tg, hct: quot(hp ? hp.num : null, hs ? hs.num : null), bnp: bnp && /^(?:pg\/ml|ng\/l)$/.test(unitOf2(bnp)) ? bnp.num : null });
    return o;
  }
  var REVIEWERS = { lcr: csf, sinovial: synovial, ascitico: ascitic, pleural };
  function fluidReview(items) {
    const ids = Object.keys(REVIEWERS).filter((id) => items.some((e) => e.section === "liquidos" && e.fluid === id && !e.historical));
    return { fluids: ids.map((id) => REVIEWERS[id](items)), sources: FLUID_SOURCES };
  }

  // ../src/analiticas/columnas.ts
  var DAY2 = "\\d{1,2}[\\/.\\-]\\d{1,2}(?:[\\/.\\-](?:\\d{4}|\\d{2}))?";
  var HOUR = "(?:\\s+\\d{1,2}:\\d{2}(?::\\d{2})?\\s*h?)?";
  var ONE_DATE = new RegExp("^" + DAY2 + HOUR + "$", "i");
  var DATE_ROW = new RegExp("^\\s*[^\\d]{0,40}?((?:" + DAY2 + HOUR + "[\\s|]+)+" + DAY2 + HOUR + ")(?:\\s+[^\\d]*)?$", "i");
  var RESULT2 = /^(?:\*{1,3}\s*)?[<>≤≥]?\s*-?\d+(?:[.,]\d+)*\s*(?:\*{1,3}|HH?|LL?|↑|↓)?$/;
  var EMPTY = /^(?:[-–—.]+|n\/?[ad])?$/i;
  var RANGE = /[(\[]?\s*(?:[<>≤≥]\s*\d+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?\s*[-–—]\s*-?\d+(?:[.,]\d+)?)\s*[)\]]?\s*$/;
  function validDate(d) {
    const p = d.split(/[\/.\-]/).map(Number);
    return p[0] >= 1 && p[0] <= 31 && p[1] >= 1 && p[1] <= 12;
  }
  function datesOf(line) {
    if (/nacimiento|validaci|\bf\.?\s*nac/i.test(line)) return [];
    const m = line.replace(/[|\t]+/g, " ").match(DATE_ROW);
    if (!m) return [];
    const d = (m[1].match(new RegExp(DAY2 + HOUR, "gi")) || []).map((x) => x.replace(/\s+/g, " ").trim());
    return d.length > 1 && d.every((x) => validDate(x.split(" ")[0]) && (/\//.test(x) || /^\d+[.\-]\d+[.\-]\d+/.test(x))) && new Set(d).size === d.length ? d : [];
  }
  var cellsOf = (l) => l.replace(/^\s*\|/, "	").replace(/\|\s*$/, "").split(/[\t|]/).map((x) => x.trim());
  function spacedRow(line, n4) {
    const a = matchEntry(line);
    if (!a) return null;
    const norm = clean(line);
    let at = 0;
    for (at = 1; at <= line.length && clean(line.slice(0, at)).length < a.alias.length + (norm.length - norm.replace(/^[\-•\s]+/, "").length); at++) ;
    const name = line.slice(0, at).trim(), rest = line.slice(at).replace(/^[\s:=]+/, "");
    const take = (s) => {
      const pre = (s.match(/^(?:\([^()\d]*\)|[a-zµμ%][^\s\d]*)\s+(?=[*<>]?\s*-?\d|[-–—]\s)/i) || [""])[0];
      const tok = s.slice(pre.length).trim().split(/\s+/), v = [];
      while (tok.length && (RESULT2.test(tok[0]) || /^[-–—]+$/.test(tok[0]))) {
        v.push(tok.shift());
        if (/^(?:\*{1,3}|HH?|LL?|↑|↓)$/.test(tok[0] || "")) v[v.length - 1] += " " + tok.shift();
      }
      return { v, tail: [pre.trim().replace(/^\(|\)$/g, ""), tok.join(" ")].filter(Boolean).join(" ") };
    };
    let r = take(rest);
    if (r.v.length !== n4) {
      const ref = rest.match(RANGE);
      if (!ref) return null;
      r = take(rest.slice(0, ref.index));
      if (r.v.length !== n4) return null;
      r.tail += " (" + ref[0].replace(/[()\[\]]/g, "").trim() + ")";
    }
    return { name, values: r.v, tail: r.tail };
  }
  function dateTable(source) {
    const lines = String(source || "").replace(/\r/g, "").replace(/[\u00a0]/g, " ").split("\n");
    const first2 = lines.findIndex((l) => datesOf(l).length > 1);
    if (first2 < 0) return null;
    const order = [], byDate = /* @__PURE__ */ new Map(), notes = [];
    const add = (d, l) => byDate.get(d).push(l);
    let dates = [], at = [], rows = 0;
    const before = lines.slice(0, first2);
    for (const line of lines.slice(first2)) {
      const found = datesOf(line);
      if (found.length > 1) {
        dates = found;
        const c = cellsOf(line);
        at = c.map((x, i) => ONE_DATE.test(x) ? i : -1).filter((i) => i >= 0);
        if (at.length !== dates.length) at = [];
        for (const d of dates) if (!byDate.has(d)) {
          byDate.set(d, [...before]);
          order.push(d);
        }
        continue;
      }
      if (!line.trim() || PERSONAL_LINE.test(line) || /^[\s|:\-]+$/.test(line)) {
        if (PERSONAL_LINE.test(line)) for (const d of dates) add(d, line);
        continue;
      }
      if (isHeader(clean(line)) || !/\d|positivo|negativo|detectado/i.test(line)) {
        for (const d of dates) add(d, line.replace(/[|\t]+/g, " ").trim());
        continue;
      }
      let name = "", values = null, tail = "";
      if (at.length && /[\t|]/.test(line)) {
        const c = cellsOf(line);
        name = c.slice(0, at[0]).filter(Boolean)[0] || "";
        tail = [...c.slice(0, at[0]).filter(Boolean).slice(1), ...c.filter((_, i) => i > at[at.length - 1])].filter(Boolean).map((x) => RANGE.test(x) && !/^[(\[]/.test(x) && /^[\d<>≤≥-]/.test(x) ? "(" + x + ")" : x).join(" ");
        values = at.map((i) => c[i] || "");
        if (!name || values.some((v) => !EMPTY.test(v) && !RESULT2.test(v) && !/^(?:positivo|negativo|normal|trazas|indicios|no detectado|detectado|pendiente)\b/i.test(v) && !/^[<>]?\d[\d.,]*\s*[a-zµ%]/i.test(v))) values = null;
      } else {
        const r = spacedRow(line.trim(), dates.length);
        if (r) {
          name = r.name;
          values = r.values;
          tail = r.tail;
        }
      }
      if (!values) {
        if (ADMIN_LINE.test(clean(line))) continue;
        const known2 = matchEntry(line.replace(/[|\t]+/g, " ").trim());
        notes.push({ line: known2 ? known2.name : "[Fila no reconocida]", reason: "No se sabe a qué fecha corresponde cada resultado: comprobar en el original" });
        continue;
      }
      rows++;
      values.forEach((v, i) => {
        if (EMPTY.test(v)) return;
        add(dates[i], [name, v.replace(/\s*(\*{1,3}|HH?|LL?|↑|↓)$/, " $1"), tail].filter(Boolean).join(" "));
      });
    }
    if (!rows) return null;
    const stamp = (d) => {
      const [day, hour = ""] = d.split(" "), p = day.split(/[\/.\-]/).map(Number), y = p[2] === void 0 ? NaN : p[2] < 100 ? 2e3 + p[2] : p[2], h = hour.split(":").map(Number);
      return { y, k: p[1] * 1e6 + p[0] * 1e4 + (h[0] || 0) * 100 + (h[1] || 0) };
    };
    const s = order.map((d) => ({ d, ...stamp(d) }));
    if (s.every((x) => Number.isFinite(x.y))) s.sort((a, b) => a.y - b.y || a.k - b.k);
    else {
      const wrap = s.some((x) => x.k >= 11e6) && s.some((x) => x.k < 3e6), v = (x) => x.k + (wrap && x.k < 3e6 ? 12e6 : 0);
      s.sort((a, b) => v(a) - v(b));
    }
    return { columns: s.map((x) => ({ label: x.d, text: byDate.get(x.d).join("\n") })), notes };
  }
  function evolution(table, opts, selected = {}) {
    const parsed = table.columns.map((c) => parse(c.text)), seen = /* @__PURE__ */ new Map();
    parsed.forEach((p, i) => {
      for (const e of format(p, opts).processedItems || []) {
        if (e.key === "hematíes" || e.historical || e.qualitative && !e.raw) continue;
        const id = e.section + "|" + e.key + "|" + (/%/.test(e.unit) ? "%" : "");
        if (!seen.has(id)) seen.set(id, { section: e.section, values: [] });
        const v = seen.get(id).values;
        if (!v.some((x) => x.i === i)) v.push({ e, i });
      }
    });
    const out = [], short = (l) => l.replace(/^(\d{1,2}[\/.\-]\d{1,2})[\/.\-]\d{2,4}/, "$1");
    const labels = table.columns.map((c) => short(c.label));
    const CELLS = ["leucocitos", "neutro", "linfo", "mono", "eos", "baso", "plaquetas", "retic_abs"];
    for (const sec of ORDER) {
      if (selected[sec] === false) continue;
      const parts = [], group = [...seen.values()].filter((x) => reportSection(x.section) === sec);
      const heads = labelIons(sorted(group.map((g, n4) => ({ ...g.values[0].e, n: n4 })), sec), opts.ionSymbols);
      for (const e of heads) {
        const values = group[e.n].values.map((v) => {
          const c = CELLS.includes(v.e.key) && !/[<>]/.test(v.e.raw) ? asCells(v.e) : null;
          return c === null ? v : { i: v.i, e: { ...v.e, raw: displayNum(c, 0), unit: "/mm3" } };
        });
        const units = new Set(values.map((v) => clean(v.e.unit)));
        const unit = (x) => opts.units && x.unit ? (x.unit[0] === "/" ? "" : " ") + x.unit : "";
        const all = values.length === labels.length, one = units.size === 1;
        parts.push((["pcr", "vsg", "pct"].includes(sec) ? "" : e.short + " ") + values.map((v) => v.e.raw + (one ? "" : unit(v.e)) + (all ? "" : " (" + labels[v.i] + ")")).join(" -> ") + (one ? unit(values[0].e) : ""));
      }
      if (parts.length) out.push("- " + (sec === "tumorales" ? "" : TITLES[sec] + ": ") + parts.join(", ") + ".");
    }
    return out.length ? plain("Evolución (" + labels.join(" -> ") + "):\n" + out.join("\n")) : "";
  }

  // ../src/analiticas/index.ts
  var defaults = { profile: "completo", normal: false, inferUnits: true, units: true, omitPending: false, rnl: false, nonhdl: false, retic: false, sodiumCorr: false, ckdEpi: false, fib4: false, redCellWords: false, fena: false, feurea: false, ureaRatio: false, crRatio: false, rfi: false, anionGap: false, deltaRatio: false, tibc: false, cmi: false, microDetail: false, vpm: true, differentialPct: false, gasFormat: "barras", includeStandard: false, hemogramShort: false, gasType: "", light: true, lightMod: true };
  var LabEditor = { parse, format, clean, numberOf, defaults, ORDER, TITLES, urineGap, autoAssociations, autoReview, castReview, smearReview, fluidReview, monoclonalReview, csfCorrection, egfr, rFactor, enzymeUnits, fib4Value, fib4Data, calculated, asCells, dateTable, evolution };
  globalThis.LabEditor = LabEditor;
  var index_default = LabEditor;
})();
