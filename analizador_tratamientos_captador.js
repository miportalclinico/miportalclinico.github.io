/* Captador de tratamientos · GENERADO desde src/tratamientos/ con node tests/construir.js: no editar a mano. */
'use strict';
(() => {
  // ../src/tratamientos/captador.ts
  var sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  var NUM = "(?:\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+)?|½|¼|¾)";
  function numero(t) {
    const s = String(t).trim().toLowerCase();
    if (s === "½" || s === "medio" || s === "media") return 0.5;
    if (s === "¼") return 0.25;
    if (s === "¾") return 0.75;
    if (s === "un" || s === "una" || s === "uno") return 1;
    if (s === "dos") return 2;
    if (s === "tres") return 3;
    if (s === "cuatro") return 4;
    const f = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (f) return Number(f[1]) / Number(f[2]);
    return Number(s.replace(",", "."));
  }
  function textoNumero(n) {
    return String(Number(n.toFixed(3))).replace(".", ",");
  }
  var PERSONAL = /(?:\b(?:dni|nie|nif|cip|nss|nhc|n\.?\s*h\.?\s*c|f\.?\s*nac(?:imiento)?|fecha\s+de\s+nacimiento|domicilio|direcci[oó]n|tlf|tel[eé]fono|m[oó]vil|nombre|apellidos?|paciente|identificador|n[ºo°]?\s*(?:de\s+)?historia|historia\s+cl[ií]nica|cama|habitaci[oó]n|edad|sexo)\s*[:.]|\b(?:nhc|dni|nie|cip|nss)\b\s*[:.\-]?\s*[A-Z]{0,4}\d|\bdatos\s+del\s+paciente\b|\bnombre\s+y\s+apellidos\b|\b\d{8}\s?[A-HJ-NP-TV-Z]\b|\b[XYZ]\d{7}\s?[A-Z]\b)/i;
  var VIAS = "(?:VO|OV|IN|IV|IM|SC|SL|TD|TOP|OF|RE|INH|NEB|OT|NAS|VR|VAG)";
  var UNIDAD_EST = "(?:C\\s*\\/\\s*U|COMPRIMIDOS?|COMP\\.?|C[AÁ]PSULAS?|CAPS?\\.?|INHALACI(?:O|Ó)N(?:ES)?|INH\\.?|PULSACI(?:O|Ó)N(?:ES)?|PUFFS?|UNIDAD(?:ES)?|MCG|µG|MG|ML|UI|GOTAS?|SOBRES?|AMPOLLAS?|PARCHES?|APLICACI(?:O|Ó)N(?:ES)?|G|U)";
  var DOSIS_EST = "([<>]?\\s*" + NUM + "(?:\\s*-\\s*" + NUM + ")?\\s*" + UNIDAD_EST + ")";
  var INICIO_EST = new RegExp("(^|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])(" + VIAS + ")\\s*,\\s*" + DOSIS_EST + "\\s*,\\s*", "gi");
  var DIA_LARGO = "(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADOS?|DOMINGOS?)";
  var COMIDA_EST = "(?:DE|DES|CO|ME|CE|NO|AC|DO)";
  var PRN_EST = "(?:A\\s*DEMANDA|S\\s*\\/\\s*P|SI\\s+PRECISA|PRN)";
  var FREC_EST = new RegExp("^(?:C\\s*\\d+\\s*(?:H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)\\b|CADA\\s+\\d+\\s*(?:H(?:ORAS?)?|D[IÍ]AS?)\\b|C\\s*\\d+(?=\\s*$)|" + COMIDA_EST + "(?:\\s*[-\\/]\\s*" + COMIDA_EST + ")*\\b|" + DIA_LARGO + "(?:\\s*(?:,|Y|-)?\\s*" + DIA_LARGO + ")*\\b|" + PRN_EST + "|BISEMANAL\\b|SEMANAL\\b|MENSUAL\\b|TRIMESTRAL\\b|SEMESTRAL\\b|ANUAL\\b|DIARI[OA]\\b|D[IÍ]AS\\s+ALTERNOS\\b|(?:[UÚ]NICA\\s+DOSIS|DOSIS\\s+[UÚ]NICA)\\b)(?:\\s*" + PRN_EST + ")?", "i");
  var DIAS = [[/^lunes$/, 0], [/^martes$/, 1], [/^miercoles$/, 2], [/^jueves$/, 3], [/^viernes$/, 4], [/^sabados?$/, 5], [/^domingos?$/, 6]];
  function diasDe(t) {
    const out = [];
    for (const w of sinAcentos(t.toLowerCase()).split(/[^a-z]+/)) {
      for (const [r, i] of DIAS) if (r.test(w) && !out.includes(i)) out.push(i);
    }
    return out.sort((a, b) => a - b);
  }
  function unidades(dosis) {
    const m = dosis.match(new RegExp("^\\s*(" + NUM + ")\\s*(?:C\\s*\\/\\s*U|COMP|C[AÁ]PS|CAPS?|UNIDAD|PASTILL|SOBRE|unidad)", "i"));
    return m ? numero(m[1]) : null;
  }
  var SLOT_EST = { de: 0, des: 0, co: 1, me: 2, ce: 3, no: 4, ac: 4, do: 4 };
  function frecuenciaEstructurada(f, dosis, e) {
    const t = f.trim().toUpperCase();
    const prn = new RegExp(PRN_EST, "i").test(t);
    let m = t.match(/^(?:C|CADA)\s*(\d+)\s*(H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)?\b/);
    if (m && m[2]) {
      const n = Number(m[1]);
      const u = m[2][0];
      let h = u === "H" ? n : u === "D" ? n * 24 : n * 168;
      if (h === 168) e.freq = { interval: "other", other: "semanal" };
      else if (u === "D" && n !== 1 && n !== 2) e.freq = { interval: "other", other: "cada " + n + " días" };
      else e.freq = { interval: String(h), other: "" };
    } else if (m) {
      e.freq = { interval: "other", other: "frecuencia incompleta (" + t + ")" };
      e.doubts.push("Frecuencia incompleta: confirmar en la prescripción.");
    } else if (new RegExp("^" + COMIDA_EST + "(?:\\s*[-\\/]\\s*" + COMIDA_EST + ")*\\b", "i").test(t) && !/^D[IÍ]AS/.test(t)) {
      const franjas = t.split(/\s*[-\/]\s*/).map((x) => SLOT_EST[x.toLowerCase().replace(/[^a-z]/g, "")]).filter((x) => x !== void 0);
      const n = unidades(dosis);
      const tomas = new Set(franjas).size;
      e.freq = { interval: { 1: "24", 2: "12", 3: "8", 4: "6" }[tomas] || "other", other: "" };
      if (n !== null) {
        e.slots = [0, 0, 0, 0, 0];
        for (const s of franjas) e.slots[s] = n;
      } else {
        const nombres = ["desayuno", "comida", "merienda", "cena", "antes de dormir"];
        e.freq = { interval: "other", other: "en " + Array.from(new Set(franjas)).map((s) => nombres[s]).join(", ").replace(/, ([^,]*)$/, " y $1") };
      }
    } else if (new RegExp("^" + DIA_LARGO, "i").test(t)) {
      const d = diasDe(t);
      e.days = d;
      e.freq = { interval: "24", other: "" };
      if (!d.length) e.doubts.push("Días de la semana no reconocidos.");
    } else if (/^BISEMANAL/.test(t)) e.freq = { interval: "other", other: "bisemanal" };
    else if (/^SEMANAL/.test(t)) e.freq = { interval: "other", other: "semanal" };
    else if (/^MENSUAL/.test(t)) e.freq = { interval: "other", other: "mensual" };
    else if (/^TRIMESTRAL/.test(t)) e.freq = { interval: "other", other: "cada 3 meses" };
    else if (/^SEMESTRAL/.test(t)) e.freq = { interval: "other", other: "cada 6 meses" };
    else if (/^ANUAL/.test(t)) e.freq = { interval: "other", other: "anual" };
    else if (/^DIARI/.test(t)) e.freq = { interval: "24", other: "" };
    else if (/^D[IÍ]AS\s+ALTERNOS/.test(t)) e.freq = { interval: "48", other: "" };
    else if (/^(?:[UÚ]NICA|DOSIS)/.test(t)) e.freq = { interval: "other", other: "dosis única" };
    if (prn) {
      const base = e.freq && e.freq.interval && e.freq.interval !== "other" ? "cada " + e.freq.interval + " h " : "";
      e.freq = { interval: "other", other: base + "a demanda" };
      e.slots = void 0;
    }
  }
  var FRACCION = "(?:\\d+(?:[.,]\\d+)?(?:\\/\\d)?|½|¼|¾)";
  var FRANJAS_LIBRE = new RegExp("(?:^|[\\s:(])(" + FRACCION + "(?:\\s*-\\s*" + FRACCION + "){2,3})(?=$|[\\s,.;)])");
  var CANTIDAD = new RegExp("(?:^|[\\s:(])(" + NUM + "|medio|media|una?|dos|tres|cuatro)\\s*(comprimidos?|comp\\.?|cps?\\.?|c[aá]psulas?|caps?\\.?|pastillas?|sobres?|inhalaciones?|inh\\.?|pulsaciones?|puffs?|gotas?|ui|unidades?|ampollas?|parches?|aplicaciones?|viales?|plumas?|mg|mcg|µg|g|ml)(?=$|[\\s,.;)])", "i");
  var PISTA_PAUTA = new RegExp("(?::|(?:^|\\s)" + FRACCION + "\\s*-\\s*" + FRACCION + "\\s*-|\\bcada\\b|\\bc\\/\\s*\\d|(?:^|\\s)\\/\\s*\\d+\\s*h|(?:^|\\s)(?:" + NUM + "|medio|media|una?|dos|tres)\\s*(?:comprimidos?|comp\\b|cps?\\b|c[aá]psulas?|caps?\\b|pastillas?|sobres?|inhalaciones?|inh\\b|pulsaciones?|puffs?|gotas?|unidades?|ampollas?|parches?|aplicaciones?)|\\ben\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|ayunas)|\\b(?:con|tras|despu[eé]s\\s+de|antes\\s+de)\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|acostarse|dormir)|\\b(?:por|de)\\s+la\\s+(?:mañana|manana|noche|tarde)|\\bal\\s+(?:acostarse|d[ií]a|levantarse)|\\bnoche\\b|\\bsi\\s+(?:precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)|\\bs\\/p\\b|\\ba\\s+demanda\\b|\\bprn\\b|\\bseg[uú]n\\b|\\bd[ií]as\\s+alternos\\b|\\b(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)\\b|\\bdiari[oa]\\b|\\bsemanal\\b|\\b(?:al|cada|por)\\s+mes\\b|\\bmensual\\b|\\b(?:una|1|dos|2|tres|3|cuatro|4)\\s+veces?\\b|\\bdurante\\b|\\bvo\\b|\\bv[ií]a\\s+oral\\b|\\bsc\\b)", "i");
  var CONCENTRACION = new RegExp("\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+(?:[.,]\\d+)?)*\\s*(?:microgramos?|mcg|µg|mg|g|ui|u|ml|%)(?:\\s*\\/\\s*(?:ml|h|pulsaci[oó]n|dosis|inhalaci[oó]n|g))?(?=$|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])", "i");
  var COMIDAS_LIBRE = [
    [/\b(?:desayuno|ayunas|por la ma[nñ]ana|de la ma[nñ]ana|al levantarse)\b/i, 0],
    [/\b(?:comida|almuerzo|mediod[ií]a)\b/i, 1],
    [/\bmerienda\b/i, 2],
    [/\bcena\b/i, 3],
    [/\b(?:noche|acostarse|dormir)\b/i, 4]
  ];
  var MOTIVO_PRN = /\bsi\s+(precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)\b/i;
  function dosisLibre(cant, unidad) {
    const n = numero(cant);
    const u = unidad.toLowerCase().replace(/\.$/, "");
    let texto;
    if (/^(?:comp|cps?|c[aá]ps|caps?|pastill)/.test(u)) texto = "unidad";
    else if (/^inh|^puls|^puff/.test(u)) texto = n === 1 ? "inhalación" : "inhalaciones";
    else if (/^gota/.test(u)) texto = n === 1 ? "gota" : "gotas";
    else if (/^sobre/.test(u)) texto = n === 1 ? "sobre" : "sobres";
    else if (/^ui$|^unidad/.test(u)) texto = "UI";
    else if (/^ampolla/.test(u)) texto = n === 1 ? "ampolla" : "ampollas";
    else if (/^parche/.test(u)) texto = n === 1 ? "parche" : "parches";
    else if (/^aplicaci/.test(u)) texto = n === 1 ? "aplicación" : "aplicaciones";
    else if (u === "mcg" || u === "µg") texto = "µg";
    else if (u === "ml") texto = "mL";
    else texto = u;
    return textoNumero(n) + " " + texto;
  }
  function via(t, nombre) {
    if (/\b(?:sc|subcut[aá]ne[ao])\b/i.test(t)) return "SC";
    if (/\b(?:iv|intravenos[ao])\b/i.test(t)) return "IV";
    if (/\b(?:im|intramuscular)\b/i.test(t)) return "IM";
    if (/\b(?:inh|inhalaci|puff|pulsaci)/i.test(t)) return "IN";
    if (/\b(?:vo|v[ií]a\s+oral|oral)\b/i.test(t)) return "VO";
    const todo = nombre + " " + t;
    if (/\binsulina\b|\b(?:ui|u)\b|\b(?:enoxaparina|bemiparina|tinzaparina|heparina)\b|\bpluma\b|\bjeringa\b/i.test(todo)) return "SC";
    if (/\binhalador|\bbreezhaler|\bellipta|\bturbuhaler|\baccuhaler|\bgenuair|\brespimat|\bspiromax|\bnexthaler/i.test(todo)) return "IN";
    if (/\bparche\b|\b(?:mcg|µg)\s*\/\s*h\b/i.test(todo)) return "TD";
    if (/\bcolirio\b|\bgel\b|\bcrema\b|\bpomada\b|\bsupositorio|\benema\b|\bnebuliz/i.test(todo)) return "";
    return "VO";
  }
  function leerPautaLibre(p, concentracion, e, nombre = "") {
    const t = " " + p + " ";
    const prn = MOTIVO_PRN.exec(t) || /\b(?:s\/p|a\s+demanda|prn)\b/i.exec(t);
    const fr = FRANJAS_LIBRE.exec(t);
    let slots;
    if (fr) {
      const v = fr[1].split(/\s*-\s*/).map(numero);
      if (v.some((x) => !Number.isFinite(x) || x > 20)) {
        e.doubts.push("Pauta con números no reconocidos: revisar.");
      } else {
        slots = v.length === 3 ? [v[0], v[1], 0, v[2], 0] : [v[0], v[1], 0, v[2], v[3]];
        if (v.length === 4 && v[3] > 0) e.doubts.push("Pauta de 4 tomas: confirmar si la última es merienda o al acostarse.");
      }
    }
    let dosis = "";
    const c = CANTIDAD.exec(fr ? t.replace(fr[1], " ") : t);
    if (c) dosis = dosisLibre(c[1], c[2]);
    let intervalo = "";
    let otra = "";
    let m = t.match(/\b(?:cada|c\/)\s*(\d+)\s*(h(?:oras?)?|d[ií]as?|semanas?)\b/i) || t.match(/\/\s*(\d+)\s*(h(?:oras?)?)\b/i);
    if (m) {
      const n = Number(m[1]);
      const u = m[2][0].toLowerCase();
      const h = u === "h" ? n : u === "d" ? n * 24 : n * 168;
      if (h === 168) otra = "semanal";
      else if (u === "d" && n > 2) otra = "cada " + n + " días";
      else intervalo = String(h);
    } else if (/\bd[ií]as\s+alternos\b/i.test(t)) intervalo = "48";
    else if (/\b(?:una\s+vez|1\s+vez)\s+(?:a\s+la|por)\s+semana\b|\bsemanal(?:mente)?\b/i.test(t)) otra = "semanal";
    else if (/\bcada\s+(?:6|seis)\s+meses\b|\bsemestral(?:mente)?\b/i.test(t)) otra = "cada 6 meses";
    else if (/\bcada\s+(?:3|tres)\s+meses\b|\btrimestral(?:mente)?\b/i.test(t)) otra = "cada 3 meses";
    else if (/\b(?:al|cada|por)\s+mes\b|\bmensual(?:mente)?\b/i.test(t)) otra = "mensual";
    else if (/\b(?:dos|2)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = "12";
    else if (/\b(?:tres|3)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = "8";
    else if (/\b(?:cuatro|4)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = "6";
    else if (/\b(?:una\s+vez|1\s+vez)\s+(?:al|por)\s+d[ií]a\b|\bal\s+d[ií]a\b|\bdiari[oa]\b|\bcada\s+d[ií]a\b/i.test(t)) intervalo = "24";
    const dias = diasDe(t.replace(/\bmerienda\b/gi, ""));
    if (dias.length && dias.length < 7) e.days = dias;
    if (!slots) {
      const momentos = COMIDAS_LIBRE.filter(([r]) => r.test(t)).map(([, i]) => i);
      if (momentos.length) {
        const n = dosis ? unidades(dosis) : null;
        const cant = n !== null ? n : dosis ? null : 1;
        if (cant !== null && !prn) {
          slots = [0, 0, 0, 0, 0];
          for (const i of momentos) slots[i] = cant;
        } else if (!intervalo && !otra) {
          const nombres = ["en el desayuno", "en la comida", "en la merienda", "en la cena", "antes de dormir"];
          otra = momentos.map((i) => nombres[i]).join(" y ");
        }
        if (!intervalo && !otra && momentos.length <= 4) intervalo = { 1: "24", 2: "12", 3: "8", 4: "6" }[momentos.length];
      }
    }
    if (slots) {
      const activos = slots.filter((x) => x > 0);
      const iguales = activos.length > 0 && activos.every((x) => x === activos[0]);
      if (!activos.length) e.doubts.push("Todas las tomas a 0: revisar.");
      if (!intervalo && !otra) {
        if (iguales && activos.length <= 4) intervalo = { 1: "24", 2: "12", 3: "8", 4: "6" }[activos.length];
        else otra = "pauta " + fr[1].replace(/\s+/g, "");
      }
      if (!dosis && iguales) dosis = textoNumero(activos[0]) + " unidad";
      if (!iguales) e.slotPauta = true;
      e.slots = slots;
    }
    const segun = t.match(/\bseg[uú]n\s+([^,.;]{0,40})/i);
    if (segun && !intervalo && !otra) {
      otra = "según " + segun[1].trim();
      e.doubts.push("Pauta variable («según…»): confirmar en la prescripción.");
    }
    if (!dosis && concentracion && (intervalo || otra || prn)) {
      dosis = concentracion;
    }
    if (prn) {
      const motivo = prn[1] && !/^precisa$/i.test(prn[1]) ? " por " + prn[1].toLowerCase() : "";
      otra = (intervalo ? "cada " + intervalo + " h " : otra ? otra + " " : "") + "si precisa" + motivo;
      intervalo = "other";
      e.slots = void 0;
      e.slotPauta = false;
    }
    if (intervalo || otra) e.freq = { interval: intervalo || "other", other: intervalo && intervalo !== "other" ? "" : otra };
    if (!e.freq && !e.slots) {
      if (p.trim()) e.doubts.push("Pauta no reconocida: «" + p.trim().slice(0, 60) + "».");
    }
    e.pauta = e.freq || e.slots ? { route: via(t, nombre), dose: dosis, frequency: e.freq ? e.freq.other || "cada " + e.freq.interval + " h" : "" } : null;
    if (e.pauta && !dosis && !e.slotPauta) e.doubts.push("Cantidad por toma no indicada: confirmar.");
  }
  function limpiarNombre(x) {
    let s = String(x || "").replace(/[\t\r\n]+/g, " ").replace(/\s+/g, " ").trim();
    s = s.replace(/^(?:[-–•*·>]+|\d{1,2}\s*[.)º°-](?!\d)|[a-z]\))\s*/i, "");
    s = s.replace(/^(?:CR[ÓO]NICO|AGUDO|HABITUAL|NUEVO|SUSPENDER?)\b\s*[:-]?\s*/i, "");
    for (let k = 0; k < 2; k++) {
      if (s.startsWith("(") && s.endsWith(")")) {
        let depth = 0, valid = true;
        for (let i = 0; i < s.length; i++) {
          if (s[i] === "(") depth++;
          if (s[i] === ")") {
            depth--;
            if (depth === 0 && i !== s.length - 1) {
              valid = false;
              break;
            }
          }
        }
        if (valid && depth === 0) s = s.slice(1, -1).trim();
      }
    }
    return s.replace(/[\s:;,\-–]+$/, "").trim();
  }
  var CABECERA = /^(?:tratamiento|medicaci[oó]n|f[aá]rmacos|prescripci[oó]n|recomendaciones|pauta|plan)\b[^0-9]{0,60}:?\s*$|^[^0-9]{2,60}:\s*$|^(?:medicamento|f[aá]rmaco|nombre)\s+(?:dosis|pauta|v[ií]a|frecuencia)/i;
  var VARIOS = new RegExp("\\d\\s*(?:mg|mcg|µg|g|ui)\\b[^+]*?(?:\\+|\\by\\b|;)\\s*[A-Za-zÁÉÍÓÚÑáéíóúñ]{4,}[^0-9]*\\d+(?:[.,]\\d+)?\\s*(?:mg|mcg|µg|g|ui)\\b", "i");
  function entradaLibre(linea, acute) {
    const limpia = limpiarNombre(linea);
    if (!limpia) return null;
    const e = { name: "", acute, pauta: null, rawPauta: "", doubts: [] };
    if (/^\s*(?:[-•*·]\s*)?(?:suspender|suspendido|retirar|retirado|stop)\b/i.test(linea)) e.doubts.push("Indicación de suspender: no es una pauta activa; revisar si debe copiarse.");
    const conc = CONCENTRACION.exec(limpia);
    let corte = -1;
    let concentracion = "";
    if (conc) {
      const esDosisInsulina = /^\d+(?:[.,]\d+)?\s*(?:ui|u)$/i.test(conc[0].trim());
      if (esDosisInsulina) {
        corte = conc.index;
      } else {
        concentracion = conc[0].trim();
        const desde = conc.index + conc[0].length;
        const p = PISTA_PAUTA.exec(limpia.slice(desde));
        if (p) {
          const dosPuntos = limpia.indexOf(":", desde);
          corte = dosPuntos >= 0 && dosPuntos <= desde + p.index + 1 ? dosPuntos : desde + p.index;
        }
      }
    } else {
      const p = PISTA_PAUTA.exec(limpia);
      if (p && p.index > 0) corte = p.index;
    }
    const nombre = corte >= 0 ? limpia.slice(0, corte) : limpia;
    const pauta = corte >= 0 ? limpia.slice(corte).replace(/^[\s:;,\-–]+/, "") : "";
    e.name = limpiarNombre(nombre) || limpia;
    e.rawPauta = pauta;
    if (VARIOS.test(nombre + " " + pauta) && !/\//.test(nombre)) e.doubts.push("Parece haber varios medicamentos en una línea: sepáralos antes de copiar.");
    if (pauta) leerPautaLibre(pauta, /^\d+(?:[.,]\d+)?\s*(?:ui|u)$/i.test(conc && conc[0].trim() || "") ? "" : normalizarConcentracion(concentracion), e, nombre);
    return e;
  }
  function normalizarConcentracion(c) {
    return c.replace(/\s+/g, " ").replace(/\bmicrogramos?\b|\bmcg\b/i, "µg").replace(/\bMG\b/, "mg").replace(/\bG\b/, "g").replace(/\bml\b/i, "mL").replace(/\bui\b/i, "UI");
  }
  function cortarNombreSiguiente(resto, conocido) {
    const palabras = [...resto.matchAll(/\S+/g)];
    for (const w of palabras) {
      const desde = resto.slice(w.index);
      if (/^(?:CR[ÓO]NICO|AGUDO)\b|^\(/i.test(desde)) return w.index;
      if (conocido && w.index > 0 && conocido(desde)) return w.index;
    }
    return -1;
  }
  function leerEstructurado(linea, conocido, out) {
    const ms = [...linea.matchAll(INICIO_EST)];
    let cursor = 0;
    let pendiente = "";
    for (let k = 0; k < ms.length; k++) {
      const m = ms[k];
      const ini = m.index + m[1].length;
      const nombreBruto = pendiente + linea.slice(cursor, ini);
      pendiente = "";
      const e = { name: limpiarNombre(nombreBruto), acute: /^\s*AGUDO\b/i.test(nombreBruto.replace(/^[^A-Za-z(]+/, "")), pauta: null, rawPauta: "", doubts: [] };
      if (!e.name) {
        e.name = "Pauta sin medicamento identificado";
        e.doubts.push("Pauta sin nombre de medicamento delante.");
      }
      const finInicio = m.index + m[0].length;
      const limite = k + 1 < ms.length ? ms[k + 1].index + ms[k + 1][1].length : linea.length;
      const resto = linea.slice(finInicio, limite);
      const f = FREC_EST.exec(resto);
      let frecuencia = "";
      let fin;
      if (f) {
        frecuencia = f[0];
        fin = finInicio + f[0].length;
        const extra = linea.slice(fin, limite).match(/^\s*(?:,\s*)?((?:DURANTE|HASTA|X)\s+[^,]*?(?:D[IÍ]AS?|SEMANAS?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?))(?=\s|$)/i);
        if (extra) fin += extra[0].length;
      } else {
        const corte = k + 1 < ms.length ? cortarNombreSiguiente(resto, conocido) : -1;
        if (k + 1 < ms.length && corte < 0) {
          frecuencia = "";
          fin = finInicio;
          e.doubts.push("Frecuencia no reconocida y pegada al siguiente medicamento: revisar ambos.");
        } else {
          frecuencia = (corte >= 0 ? resto.slice(0, corte) : resto).trim();
          fin = finInicio + (corte >= 0 ? corte : resto.length);
          e.doubts.push("Frecuencia no reconocida: «" + frecuencia.slice(0, 40) + "».");
        }
      }
      const dosis = m[3].trim().replace(/(\d+)\s*\/\s*(\d+)/, (_, a, b) => textoNumero(Number(a) / Number(b)));
      e.pauta = { route: m[2].toUpperCase().replace(/^INH$/, "IN"), dose: dosis, frequency: frecuencia.trim() };
      e.rawPauta = linea.slice(m.index + m[1].length, fin).trim();
      if (frecuencia) frecuenciaEstructurada(frecuencia, dosis, e);
      if (/^\d+\s*-\s*\d+/.test(m[3].trim())) e.doubts.push("Dosis en intervalo («" + m[3].trim() + "»): confirmar.");
      out.push(e);
      cursor = fin;
    }
    const sobra = linea.slice(cursor).trim();
    if (sobra) {
      const e = entradaLibre(sobra, /^\s*AGUDO\b/i.test(sobra));
      if (e) out.push(e);
    }
  }
  function leer(texto, conocido) {
    const base = String(texto || "").replace(/ /g, " ").replace(new RegExp("[ \\t]*@0L@[ \\t]*(?=" + VIAS + "\\s*,)", "gi"), " ").replace(/@0L@/gi, "\n").replace(/\r/g, "").replace(/\t+/g, " ");
    const lineas = base.split("\n").map((l) => l.trim()).filter(Boolean);
    let ignoradas = 0;
    const utiles = [];
    for (const l of lineas) {
      if (PERSONAL.test(l)) {
        ignoradas++;
        continue;
      }
      utiles.push(l);
    }
    const out = [];
    let estructurado = false;
    let libres = 0;
    for (const l of utiles) {
      INICIO_EST.lastIndex = 0;
      if (INICIO_EST.test(l)) {
        INICIO_EST.lastIndex = 0;
        estructurado = true;
        leerEstructurado(l, conocido, out);
        continue;
      }
      const sinNum = !/\d/.test(l);
      if (CABECERA.test(l) && !(conocido && conocido(limpiarNombre(l)))) continue;
      if (sinNum && /:\s*$/.test(l)) continue;
      const e = entradaLibre(l, /^\s*(?:[-•*·]\s*)?AGUDO\b/i.test(l));
      if (e) {
        out.push(e);
        libres++;
      }
    }
    const formato = !estructurado ? "texto libre" : libres ? "mixto" : "estructurado (vía, dosis, frecuencia)";
    INICIO_EST.lastIndex = 0;
    return { entradas: out, ignoradas, formato };
  }

  // ../src/tratamientos/anticolinergicos.ts
  var GRUPOS = {
    espasmo_gi: { titulo: "Antiespasmódico gastrointestinal", comentario: ["Eficacia dudosa.", "Evitar el uso regular salvo cólicos frecuentes."] },
    urinario: { titulo: "Antiespasmódico urinario", comentario: ["Eficacia limitada: evitar o desprescribir.", "Comprobar que es eficaz y retirarlo si no; no requiere retirada gradual.", "Medidas no farmacológicas (suelo pélvico, horario miccional)."], alternativa: "Vejiga hiperactiva: mirabegrón (puede subir la PA). HBP: doxazosina." },
    antidepresivo: { titulo: "Antidepresivo", comentario: ["Revisar si la indicación sigue vigente.", "Retirada gradual: 25 % cada 4-6 semanas.", "Tricíclicos: evitar (nortriptilina, menos anticolinérgica). ISRS: evitar paroxetina y fluoxetina."], alternativa: "Sertralina o citalopram; trazodona aceptable; venlafaxina o duloxetina (actividad escasa). Dolor neuropático: gabapentina." },
    antipsicotico: { titulo: "Antipsicótico", comentario: ["Retirada gradual: 25 % cada 2 semanas.", "Primera y segunda generación con riesgo similar de caídas.", "Olanzapina, posiblemente la más anticolinérgica de segunda generación; haloperidol aceptable en tratamiento agudo (<72 h)."], alternativa: "Aripiprazol (menos anticolinérgico)." },
    antiparkinsoniano: { titulo: "Antiparkinsoniano", comentario: ["Retirada gradual: 25 % cada 4 semanas."], alternativa: "Ropinirol, rasagilina o cabergolina (sin actividad anticolinérgica significativa)." },
    antihistaminico: { titulo: "Antihistamínico H1", comentario: ["No requiere retirada gradual.", "Rinitis: valorar tratamiento local; dermatológico: medidas no farmacológicas."], alternativa: "Loratadina (aceptable) o ebastina (sin actividad significativa). Insomnio: trazodona." },
    relajante: { titulo: "Relajante muscular", comentario: [], alternativa: "Paracetamol." },
    opioide: { titulo: "Analgésico opioide", comentario: ["Evitar si es posible, sobre todo tramadol; revisar dosis altas.", "Retirada gradual: 10 % cada 1-2 semanas o 5-25 % cada 1-4 semanas."], alternativa: "Morfina como opioide preferente; paracetamol o AINE. Dolor neuropático: gabapentina." },
    benzodiazepina: { titulo: "Benzodiacepina", comentario: ["Evitar sobre todo las de acción larga y ultracorta.", "Si se usa: acción corta o intermedia, dosis bajas y duración limitada.", "Retirada gradual: 10-25 % cada 2-3 semanas."] },
    inhalado: { titulo: "Broncodilatador inhalado", comentario: ["Efecto principalmente local; evitar el uso excesivo y usar cámara de inhalación."] },
    oftalmico: { titulo: "Antimuscarínico oftálmico", comentario: ["Efecto local."] },
    gastro: { titulo: "Digestivo", comentario: ["Antieméticos: el menor tiempo posible; metoclopramida da efectos parkinsonianos y cognitivos.", "Anti-H2: famotidina preferente; laxante preferente: bisacodilo."], alternativa: "Antiemético: domperidona (vigilar QT) u ondansetrón. Los IBP no tienen actividad anticolinérgica." },
    otros: { titulo: "Otros", comentario: [] }
  };
  var FICHAS = [
    { n: ["atropina", "butilescopolamina", "buscapina", "mebeverina", "duspatalin"], nivel: "alta", grupo: "espasmo_gi" },
    { n: ["fesoterodina", "toviaz", "flavoxato", "oxibutinina", "ditropan", "propiverina", "solifenacina", "vesicare", "tolterodina", "trospio"], nivel: "alta", grupo: "urinario" },
    { n: ["amitriptilina", "tryptizol", "clomipramina", "anafranil", "doxepina", "imipramina", "tofranil", "nortriptilina", "trimipramina"], nivel: "alta", grupo: "antidepresivo" },
    { n: ["paroxetina", "seroxat"], nivel: "alta", grupo: "antidepresivo", discrepancia: true },
    { n: ["citalopram", "fluoxetina", "prozac", "fluvoxamina", "escitalopram", "cipralex", "maprotilina", "sertralina", "besitran", "bupropion", "desvenlafaxina", "moclobemida", "reboxetina"], nivel: "baja", grupo: "antidepresivo" },
    { n: ["mirtazapina", "trazodona", "deprax"], nivel: "baja", grupo: "antidepresivo", discrepancia: true },
    { n: ["clorpromazina", "largactil", "flufenazina", "clozapina", "leponex"], nivel: "alta", grupo: "antipsicotico" },
    { n: ["levomepromazina", "sinogan", "loxapina"], nivel: "alta", puntos: 2, grupo: "antipsicotico" },
    { n: ["olanzapina", "zyprexa"], nivel: "alta", grupo: "antipsicotico", discrepancia: true },
    { n: ["pimozida"], nivel: "baja", puntos: 2, grupo: "antipsicotico" },
    { n: ["perfenazina", "zuclopentixol", "risperidona", "risperdal", "asenapina", "lurasidona", "paliperidona", "ziprasidona", "litio", "plenur"], nivel: "baja", grupo: "antipsicotico" },
    { n: ["haloperidol", "quetiapina", "seroquel"], nivel: "baja", grupo: "antipsicotico", discrepancia: true },
    { n: ["biperideno", "akineton", "trihexifenidilo", "artane", "prociclidina"], nivel: "alta", grupo: "antiparkinsoniano" },
    { n: ["bromocriptina"], nivel: "baja", grupo: "antiparkinsoniano" },
    { n: ["amantadina"], nivel: "baja", puntos: 2, grupo: "antiparkinsoniano", discrepancia: true },
    { n: ["carbidopa/levodopa", "levodopa", "sinemet", "entacapona", "selegilina", "pramipexol", "mirapexin"], nivel: "baja", grupo: "antiparkinsoniano", discrepancia: true },
    { n: ["difenhidramina", "dimenhidrinato", "biodramina", "dexclorfeniramina", "polaramine", "doxilamina", "dormidina", "hidroxizina", "atarax", "meclozina", "bromfeniramina", "mepiramina", "prometazina"], nivel: "alta", grupo: "antihistaminico" },
    { n: ["ciproheptadina"], nivel: "alta", puntos: 2, grupo: "antihistaminico" },
    { n: ["cetirizina", "fexofenadina"], nivel: "alta", grupo: "antihistaminico", discrepancia: true },
    { n: ["alimemazina", "desloratadina", "aerius", "levocetirizina", "xazal"], nivel: "baja", grupo: "antihistaminico" },
    { n: ["loratadina"], nivel: "baja", grupo: "antihistaminico", discrepancia: true },
    { n: ["tizanidina", "sirdalud"], nivel: "alta", grupo: "relajante" },
    { n: ["baclofeno", "lioresal"], nivel: "alta", grupo: "relajante", discrepancia: true },
    { n: ["metocarbamol", "robaxisal"], nivel: "baja", grupo: "relajante" },
    { n: ["meperidina", "petidina", "dolantina"], nivel: "alta", puntos: 2, grupo: "opioide", discrepancia: true },
    { n: ["tramadol", "adolonta", "zaldiar"], nivel: "alta", grupo: "opioide", discrepancia: true },
    { n: ["codeina", "fentanilo", "durogesic", "hidromorfona", "morfina", "oxicodona", "tapentadol", "palexia", "metadona"], nivel: "baja", grupo: "opioide" },
    { n: ["clonazepam", "rivotril", "clordiazepoxido", "diazepam", "valium", "triazolam", "alprazolam", "trankimazin", "clorazepato", "tranxilium", "flurazepam", "lorazepam", "orfidal", "midazolam"], nivel: "baja", grupo: "benzodiazepina" },
    { n: ["aclidinio", "tiotropio", "spiriva"], nivel: "alta", grupo: "inhalado" },
    { n: ["ipratropio", "umeclidinio"], nivel: "alta", grupo: "inhalado", discrepancia: true },
    { n: ["ciclopentolato"], nivel: "alta", grupo: "oftalmico" },
    { n: ["domperidona", "motilium", "loperamida", "fortasec", "ranitidina", "famotidina", "bisacodilo"], nivel: "baja", grupo: "gastro" },
    { n: ["metoclopramida", "primperan"], nivel: "baja", grupo: "gastro", discrepancia: true },
    { n: ["colchimax", "dicicloverina"], nivel: "alta", grupo: "otros" },
    { n: ["disopiramida"], nivel: "alta", grupo: "otros" },
    { n: ["carbamazepina", "tegretol", "oxcarbazepina", "trileptal"], nivel: "alta", puntos: 2, grupo: "otros", discrepancia: true },
    { n: ["colchicina", "clortalidona", "hygroton", "digoxina", "dipiridamol", "hidralazina", "isosorbida", "mononitrato de isosorbida", "dinitrato de isosorbida", "uniket", "hidroquinidina", "triamtereno", "warfarina", "aldocumar", "ketorolaco", "celecoxib", "teofilina", "metformina", "metotrexato", "ampicilina", "cefoxitina", "clindamicina", "gentamicina", "piperacilina", "vancomicina"], nivel: "baja", grupo: "otros" }
  ];
  var normal = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9/ ]/g, " ").replace(/\s+/g, " ").trim();
  var INDICE = FICHAS.flatMap((f) => f.n.map((clave) => ({ clave, ficha: f }))).sort((a, b) => b.clave.length - a.clave.length);
  function empiezaPor(texto, clave) {
    return texto === clave || texto.startsWith(clave) && /^[ /0-9(]/.test(texto.slice(clave.length));
  }
  function fichaDe(nombre) {
    const t = normal(nombre);
    if (!t) return null;
    for (const { clave, ficha } of INDICE) if (empiezaPor(t, clave)) return ficha;
    return null;
  }
  function evaluar(items) {
    const hallazgos = [];
    const vistos = /* @__PURE__ */ new Set();
    for (const m of items) {
      if (m.kind && m.kind !== "drug") continue;
      if (m.excluded) continue;
      const candidatos = [m.rawName || "", m.drugKey || "", ...m.components || []].filter(Boolean);
      let elegida = null;
      for (const c of candidatos) {
        const f = fichaDe(c);
        if (f && (!elegida || f.nivel === "alta" && elegida.nivel === "baja")) elegida = f;
      }
      if (!elegida) continue;
      const nombre = m.drugKey || m.name || m.rawName || "";
      const clave = normal(nombre);
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      const g = GRUPOS[elegida.grupo];
      hallazgos.push({ nombre, nivel: elegida.nivel, puntos: elegida.puntos || (elegida.nivel === "alta" ? 3 : 1), grupo: elegida.grupo, titulo: g.titulo, comentario: g.comentario, alternativa: g.alternativa || "", discrepancia: !!elegida.discrepancia, local: elegida.grupo === "inhalado" });
    }
    hallazgos.sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre));
    const sistemicos = hallazgos.filter((h) => !h.local);
    const total = sistemicos.reduce((s, h) => s + h.puntos, 0);
    const altos = sistemicos.filter((h) => h.nivel === "alta").length;
    const carga = total >= 3 ? "alta" : total >= 2 ? "moderada" : total >= 1 ? "baja" : "nula";
    return { hallazgos, total, altos, carga, locales: hallazgos.length - sistemicos.length };
  }

  // ../src/tratamientos/index.ts
  globalThis.TreatmentCapture = { leer, limpiarNombre, version: "1.0.0" };
  globalThis.TreatmentAnticholinergic = { evaluar, fichaDe, GRUPOS };
})();
