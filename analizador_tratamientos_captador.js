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
      const franjas2 = t.split(/\s*[-\/]\s*/).map((x) => SLOT_EST[x.toLowerCase().replace(/[^a-z]/g, "")]).filter((x) => x !== void 0);
      const n = unidades(dosis);
      const tomas = new Set(franjas2).size;
      e.freq = { interval: { 1: "24", 2: "12", 3: "8", 4: "6" }[tomas] || "other", other: "" };
      if (n !== null) {
        e.slots = [0, 0, 0, 0, 0];
        for (const s of franjas2) e.slots[s] = n;
      } else {
        const nombres = ["desayuno", "comida", "merienda", "cena", "antes de dormir"];
        e.freq = { interval: "other", other: "en " + Array.from(new Set(franjas2)).map((s) => nombres[s]).join(", ").replace(/, ([^,]*)$/, " y $1") };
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
    const uiOral = /\b(?:mg|comprimidos?|c[aá]psulas?|sobres?|ampollas? bebibles?|gotas)\b|colecalciferol|vitamina\s*d/i.test(todo);
    if (/\binsulina\b|\b(?:enoxaparina|bemiparina|tinzaparina|heparina)\b|\bpluma\b|\bjeringa\b/i.test(todo) || !uiOral && /\b(?:ui|u)\b/i.test(todo)) return "SC";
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

  // ../src/tratamientos/polipildoras_datos.ts
  var FECHA_NOMENCLATOR = "2026-12-15";
  var NOMBRES = { "aas": "ácido acetilsalicílico", "alendronico": "ácido alendrónico", "alogliptina": "alogliptina", "amilorida": "amilorida", "amlodipino": "amlodipino", "atenolol": "atenolol", "atorvastatina": "atorvastatina", "bempedoico": "ácido bempedoico", "bisoprolol": "bisoprolol", "calcio": "calcio (carbonato)", "canagliflozina": "canagliflozina", "candesartan": "candesartán", "captopril": "captopril", "carbidopa": "carbidopa", "cilazapril": "cilazapril", "clopidogrel": "clopidogrel", "colecalciferol": "colecalciferol", "clortalidona": "clortalidona", "dapagliflozina": "dapagliflozina", "delapril": "delapril", "donepezilo": "donepezilo", "dutasterida": "dutasterida", "empagliflozina": "empagliflozina", "enalapril": "enalapril", "entacapona": "entacapona", "eprosartan": "eprosartán", "ertugliflozina": "ertugliflozina", "esomeprazol": "esomeprazol", "ezetimiba": "ezetimiba", "felodipino": "felodipino", "fenofibrato": "fenofibrato", "fosinopril": "fosinopril", "glimepirida": "glimepirida", "hctz": "hidroclorotiazida", "indapamida": "indapamida", "irbesartan": "irbesartán", "lercanidipino": "lercanidipino", "levodopa": "levodopa", "linagliptina": "linagliptina", "lisinopril": "lisinopril", "losartan": "losartán", "manidipino": "manidipino", "memantina": "memantina", "metformina": "metformina", "metoprolol": "metoprolol", "naproxeno": "naproxeno", "nebivolol": "nebivolol", "nitrendipino": "nitrendipino", "olmesartan": "olmesartán", "perindopril": "perindopril", "pioglitazona": "pioglitazona", "pitavastatina": "pitavastatina", "pravastatina": "pravastatina", "quinapril": "quinapril", "ramipril": "ramipril", "rosuvastatina": "rosuvastatina", "simvastatina": "simvastatina", "sitagliptina": "sitagliptina", "solifenacina": "solifenacina", "tamsulosina": "tamsulosina", "telmisartan": "telmisartán", "trandolapril": "trandolapril", "valsartan": "valsartán", "verapamilo": "verapamilo", "vildagliptina": "vildagliptina", "aclidinio": "aclidinio", "beclometasona": "beclometasona", "budesonida": "budesonida", "fluticasona": "fluticasona", "formoterol": "formoterol", "glicopirronio": "glicopirronio", "indacaterol": "indacaterol", "mometasona": "mometasona", "olodaterol": "olodaterol", "salmeterol": "salmeterol", "tiotropio": "tiotropio", "umeclidinio": "umeclidinio", "vilanterol": "vilanterol" };
  var CLASE_INH = { "beclometasona": "CI", "budesonida": "CI", "fluticasona": "CI", "mometasona": "CI", "formoterol": "LABA", "indacaterol": "LABA", "olodaterol": "LABA", "salmeterol": "LABA", "vilanterol": "LABA", "aclidinio": "LAMA", "glicopirronio": "LAMA", "tiotropio": "LAMA", "umeclidinio": "LAMA" };
  var ASOCIACIONES = [
    { "pa": ["aas", "atorvastatina", "ramipril"], "grupo": "cv", "pres": [{ "d": [100, 20, 2.5], "m": ["Trinomia"] }, { "d": [100, 20, 5], "m": ["Trinomia"] }, { "d": [100, 20, 10], "m": ["Trinomia"] }, { "d": [100, 40, 2.5], "m": ["Trinomia"] }, { "d": [100, 40, 5], "m": ["Trinomia"] }, { "d": [100, 40, 10], "m": ["Trinomia"] }] },
    { "pa": ["atorvastatina", "amlodipino"], "grupo": "cv", "pres": [{ "d": [10, 5], "m": ["Astucor", "Caduet"], "efg": true }, { "d": [10, 10], "m": ["Astucor", "Caduet"], "efg": true }] },
    { "pa": ["atorvastatina", "ezetimiba"], "grupo": "cv", "pres": [{ "d": [10, 10], "m": ["Atorduo"], "efg": true }, { "d": [20, 10], "m": ["Atorduo", "Atozet", "Orvatez", "Plaxos"], "efg": true }, { "d": [40, 10], "m": ["Atorduo", "Atozet", "Orvatez", "Plaxos"], "efg": true }, { "d": [80, 10], "m": ["Atozet", "Orvatez", "Plaxos"], "efg": true }] },
    { "pa": ["bempedoico", "ezetimiba"], "grupo": "cv", "pres": [{ "d": [180, 10], "m": ["Nustendi"] }] },
    { "pa": ["clopidogrel", "aas"], "grupo": "cv", "pres": [{ "d": [75, 100], "m": ["Duoplavin"], "efg": true }] },
    { "pa": ["pitavastatina", "ezetimiba"], "grupo": "cv", "pres": [{ "d": [2, 10], "m": ["Ezelpix"] }, { "d": [4, 10], "m": ["Ezelpix"] }] },
    { "pa": ["pravastatina", "fenofibrato"], "grupo": "cv", "pres": [{ "d": [40, 160], "m": ["Pravafenix"] }] },
    { "pa": ["rosuvastatina", "aas"], "grupo": "cv", "pres": [{ "d": [5, 100], "m": ["Aspifox", "Roasax", "Rocilik"] }, { "d": [10, 100], "m": ["Aspifox", "Roasax", "Rocilik"] }, { "d": [20, 100], "m": ["Aspifox", "Roasax", "Rocilik"] }] },
    { "pa": ["rosuvastatina", "ezetimiba"], "grupo": "cv", "pres": [{ "d": [5, 10], "m": ["Alzil Plus", "Rovalenze"], "efg": true }, { "d": [10, 10], "m": ["Alzil Plus", "Arrox Plus", "Ateroger", "Lipocomb"], "efg": true }, { "d": [20, 10], "m": ["Alzil Plus", "Arrox Plus", "Ateroger", "Lipocomb"], "efg": true }, { "d": [30, 10], "m": ["Vaxar Plus"] }, { "d": [40, 10], "m": ["Alzil Plus", "Arrox Plus", "Twicor", "Vaxar Plus"] }] },
    { "pa": ["rosuvastatina", "fenofibrato"], "grupo": "cv", "pres": [{ "d": [5, 160], "m": ["Fenzil", "Rofemax"] }, { "d": [10, 160], "m": ["Fenzil", "Rofemax"] }, { "d": [20, 160], "m": ["Fenzil", "Rofemax", "Statifenix"] }] },
    { "pa": ["simvastatina", "ezetimiba"], "grupo": "cv", "pres": [{ "d": [20, 10], "m": ["Inegy", "Vytorin"], "efg": true }, { "d": [40, 10], "m": ["Inegy", "Vytorin"], "efg": true }] },
    { "pa": ["alogliptina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [12.5, 850], "m": ["Vipdomet"] }, { "d": [12.5, 1e3], "m": ["Vipdomet"] }] },
    { "pa": ["alogliptina", "pioglitazona"], "grupo": "dm", "pres": [{ "d": [12.5, 30], "m": ["Incresync"] }, { "d": [25, 30], "m": ["Incresync"] }] },
    { "pa": ["canagliflozina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [50, 850], "m": ["Vokanamet"] }, { "d": [50, 1e3], "m": ["Vokanamet"] }, { "d": [150, 850], "m": ["Vokanamet"] }, { "d": [150, 1e3], "m": ["Vokanamet"] }] },
    { "pa": ["dapagliflozina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [5, 850], "m": ["Ebymect", "Xigduo"] }, { "d": [5, 1e3], "m": ["Ebymect", "Xigduo"] }] },
    { "pa": ["empagliflozina", "linagliptina"], "grupo": "dm", "pres": [{ "d": [10, 5], "m": ["Glyxambi"] }, { "d": [25, 5], "m": ["Glyxambi"] }] },
    { "pa": ["empagliflozina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [5, 1e3], "m": ["Synjardy"] }, { "d": [12.5, 1e3], "m": ["Synjardy"] }] },
    { "pa": ["ertugliflozina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [2.5, 1e3], "m": ["Segluromet"] }] },
    { "pa": ["linagliptina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [2.5, 850], "m": ["Jentadueto"] }, { "d": [2.5, 1e3], "m": ["Jentadueto"] }] },
    { "pa": ["pioglitazona", "glimepirida"], "grupo": "dm", "pres": [{ "d": [30, 2], "m": ["Tandemact"] }, { "d": [30, 4], "m": ["Tandemact"] }] },
    { "pa": ["pioglitazona", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [15, 850], "m": ["Competact"], "efg": true }] },
    { "pa": ["sitagliptina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [50, 500], "m": ["Metsunix"] }, { "d": [50, 850], "m": [], "efg": true }, { "d": [50, 1e3], "m": ["Efficib", "Estequen", "Janumet", "Metsunix"], "efg": true }, { "d": [100, 1e3], "m": ["Estequen", "Metsunix"] }] },
    { "pa": ["vildagliptina", "metformina"], "grupo": "dm", "tomas": [2], "pres": [{ "d": [50, 850], "m": ["Eucreas", "Icandra", "Zomarist"], "efg": true }, { "d": [50, 1e3], "m": ["Eucreas", "Icandra", "Zomarist"], "efg": true }] },
    { "pa": ["amilorida", "hctz"], "grupo": "hta", "pres": [{ "d": [5, 50], "m": ["Ameride", "Diuzine"], "efg": true }] },
    { "pa": ["atenolol", "clortalidona"], "grupo": "hta", "pres": [{ "d": [100, 25], "m": ["Blokium-Diu", "Tenoretic"] }] },
    { "pa": ["bisoprolol", "hctz"], "grupo": "hta", "pres": [{ "d": [10, 25], "m": ["Emcoretic"], "efg": true }] },
    { "pa": ["bisoprolol", "ramipril"], "grupo": "hta", "pres": [{ "m": ["Rabidux"] }] },
    { "pa": ["candesartan", "amlodipino", "hctz"], "grupo": "hta", "pres": [{ "d": [16, 5, 12.5], "m": ["Camlad"] }, { "d": [16, 10, 12.5], "m": ["Camlad"] }] },
    { "pa": ["candesartan", "hctz"], "grupo": "hta", "pres": [{ "d": [8, 12.5], "m": [], "efg": true }, { "d": [16, 12.5], "m": ["Atacand Plus", "Blopress Plus", "Karbicombi", "Parapres Plus"], "efg": true }, { "d": [32, 12.5], "m": ["Atacand Plus", "Blopress Plus", "Karbicombi", "Parapres Plus"], "efg": true }, { "d": [32, 25], "m": ["Atacand Plus Forte", "Blopress Forte", "Karbicombi", "Parapres Plus Forte"], "efg": true }] },
    { "pa": ["captopril", "hctz"], "grupo": "hta", "pres": [{ "d": [50, 25], "m": [], "efg": true }] },
    { "pa": ["cilazapril", "hctz"], "grupo": "hta", "pres": [{ "d": [5, 12.5], "m": ["Inhibace Plus"] }] },
    { "pa": ["delapril", "manidipino"], "grupo": "hta", "pres": [{ "d": [30, 10], "m": ["Bimade", "Vivace"] }] },
    { "pa": ["enalapril", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 6], "m": ["Renitecmax"] }, { "d": [20, 12.5], "m": ["Acediur", "Baripril Diu", "Co-Renitec", "Dabonal Plus"], "efg": true }] },
    { "pa": ["enalapril", "lercanidipino"], "grupo": "hta", "pres": [{ "d": [10, 10], "m": ["Coripren", "Lercapress", "Zanipress"], "efg": true }, { "d": [20, 10], "m": ["Coripren", "Lercapress", "Zanipress"], "efg": true }, { "d": [20, 20], "m": ["Lercapress", "Zanipress"], "efg": true }] },
    { "pa": ["enalapril", "nitrendipino"], "grupo": "hta", "pres": [{ "d": [10, 20], "m": ["Eneas", "Enit"] }] },
    { "pa": ["eprosartan", "hctz"], "grupo": "hta", "pres": [{ "d": [600, 12.5], "m": ["Futuran Plus", "Navixen Plus", "Regulaten Plus", "Tevetens Plus"] }] },
    { "pa": ["fosinopril", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 12.5], "m": ["Fositens Plus"] }] },
    { "pa": ["irbesartan", "amlodipino"], "grupo": "hta", "pres": [{ "d": [150, 5], "m": ["Aproxxamlo"] }, { "d": [150, 10], "m": ["Aproxxamlo"] }, { "d": [300, 5], "m": ["Aproxxamlo"] }, { "d": [300, 10], "m": ["Aproxxamlo"] }] },
    { "pa": ["irbesartan", "hctz"], "grupo": "hta", "pres": [{ "d": [150, 12.5], "m": ["Coaprovel"], "efg": true }, { "d": [300, 12.5], "m": ["Coaprovel", "Karvezide"], "efg": true }, { "d": [300, 25], "m": ["Coaprovel", "Karvezide"], "efg": true }] },
    { "pa": ["lisinopril", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 12.5], "m": ["Doneka Plus", "Prinivil Plus", "Tensikey Complex", "Zestoretic"], "efg": true }] },
    { "pa": ["losartan", "hctz"], "grupo": "hta", "pres": [{ "d": [50, 12.5], "m": ["Lavestra HCT"], "efg": true }, { "d": [100, 12.5], "m": ["Lavestra HCT"], "efg": true }, { "d": [100, 25], "m": ["Lavestra HCT"], "efg": true }] },
    { "pa": ["metoprolol", "felodipino"], "grupo": "hta", "pres": [{ "d": [50, 5], "m": ["Logimax"] }] },
    { "pa": ["nebivolol", "hctz"], "grupo": "hta", "pres": [{ "d": [5, 12.5], "m": ["Lobivon Plus", "Silostar Plus"] }, { "d": [5, 25], "m": ["Lobivon Plus", "Silostar Plus"] }] },
    { "pa": ["olmesartan", "amlodipino"], "grupo": "hta", "pres": [{ "d": [20, 5], "m": ["Balzak", "Capenon", "Sevikar"], "efg": true }, { "d": [40, 5], "m": ["Balzak", "Capenon", "Sevikar"], "efg": true }, { "d": [40, 10], "m": ["Balzak", "Capenon", "Sevikar"], "efg": true }] },
    { "pa": ["olmesartan", "amlodipino", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 5, 12.5], "m": ["Balzak Plus", "Capenon HCT", "Sevikar HCT"], "efg": true }, { "d": [40, 5, 12.5], "m": ["Balzak Plus", "Capenon HCT", "Sevikar HCT"], "efg": true }, { "d": [40, 5, 25], "m": ["Balzak Plus", "Capenon HCT", "Sevikar HCT"], "efg": true }, { "d": [40, 10, 12.5], "m": ["Balzak Plus", "Capenon HCT", "Sevikar HCT"], "efg": true }, { "d": [40, 10, 25], "m": ["Balzak Plus", "Capenon HCT", "Sevikar HCT"], "efg": true }] },
    { "pa": ["olmesartan", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 12.5], "m": ["Ixia Plus", "Olmetec Plus", "Openvas Plus"], "efg": true }, { "d": [20, 25], "m": ["Ixia Plus", "Olmetec Plus", "Openvas Plus"], "efg": true }, { "d": [40, 12.5], "m": ["Ixia Plus", "Olmetec Plus", "Openvas Plus"], "efg": true }, { "d": [40, 25], "m": ["Ixia Plus", "Olmetec Plus", "Openvas Plus"], "efg": true }] },
    { "pa": ["perindopril", "amlodipino"], "grupo": "hta", "pres": [{ "d": [3.5, 2.5], "m": ["Viacoram"] }, { "d": [7, 5], "m": ["Viacoram"] }] },
    { "pa": ["perindopril", "amlodipino", "indapamida"], "grupo": "hta", "pres": [{ "d": [7, 5, 2.5], "m": ["Viacorlix"], "efg": true }] },
    { "pa": ["perindopril", "indapamida"], "grupo": "hta", "pres": [{ "d": [2, 0.625], "m": ["Preterax"], "efg": true }, { "d": [4, 1.25], "m": ["Bipreterax"], "efg": true }, { "d": [8, 2.5], "m": ["Bipreterax"], "efg": true }] },
    { "pa": ["quinapril", "hctz"], "grupo": "hta", "pres": [{ "d": [20, 12.5], "m": ["Lidaltrin Diu"] }] },
    { "pa": ["ramipril", "amlodipino"], "grupo": "hta", "pres": [{ "d": [5, 5], "m": ["Tarlodix"], "efg": true }, { "d": [5, 10], "m": ["Tarlodix"], "efg": true }, { "d": [10, 5], "m": ["Tarlodix"], "efg": true }, { "d": [10, 10], "m": ["Tarlodix"], "efg": true }] },
    { "pa": ["ramipril", "amlodipino", "hctz"], "grupo": "hta", "pres": [{ "m": ["Tarlodix Plus"] }] },
    { "pa": ["ramipril", "felodipino"], "grupo": "hta", "pres": [{ "d": [5, 5], "m": ["Triapin"] }] },
    { "pa": ["ramipril", "hctz"], "grupo": "hta", "pres": [{ "d": [2.5, 12.5], "m": [], "efg": true }, { "d": [5, 25], "m": [], "efg": true }] },
    { "pa": ["ramipril", "indapamida"], "grupo": "hta", "pres": [{ "d": [5, 1.5], "m": ["Imbarix"] }, { "d": [10, 1.5], "m": ["Imbarix"] }] },
    { "pa": ["telmisartan", "amlodipino"], "grupo": "hta", "pres": [{ "d": [80, 5], "m": ["Twynsta"], "efg": true }, { "d": [80, 10], "m": ["Twynsta"], "efg": true }] },
    { "pa": ["telmisartan", "hctz"], "grupo": "hta", "pres": [{ "d": [40, 12.5], "m": ["Micardis Plus", "Tolucombi"], "efg": true }, { "d": [80, 12.5], "m": ["Micardis Plus", "Micardisplus", "Pritorplus"], "efg": true }, { "d": [80, 25], "m": ["Micardis Plus", "Micardisplus", "Pritorplus"], "efg": true }] },
    { "pa": ["trandolapril", "verapamilo"], "grupo": "hta", "pres": [{ "d": [2, 180], "m": ["Tarka"] }] },
    { "pa": ["valsartan", "amlodipino"], "grupo": "hta", "pres": [{ "d": [160, 5], "m": ["Copalia", "Dafiro", "Exforge"], "efg": true }, { "d": [160, 10], "m": ["Copalia", "Dafiro", "Exforge"], "efg": true }] },
    { "pa": ["valsartan", "amlodipino", "hctz"], "grupo": "hta", "pres": [{ "d": [160, 5, 12.5], "m": ["Dafiro HCT", "Exforge HCT"], "efg": true }, { "d": [160, 5, 25], "m": ["Dafiro HCT", "Exforge HCT"], "efg": true }, { "d": [160, 10, 12.5], "m": ["Dafiro HCT", "Exforge HCT"], "efg": true }, { "d": [160, 10, 25], "m": ["Dafiro HCT", "Exforge HCT"], "efg": true }, { "d": [320, 10, 25], "m": ["Dafiro HCT", "Exforge HCT"], "efg": true }] },
    { "pa": ["valsartan", "hctz"], "grupo": "hta", "pres": [{ "d": [80, 12.5], "m": ["Co-Diovan"], "efg": true }, { "d": [160, 12.5], "m": ["Co-Diovan", "Co-Vals", "Kalpress Plus"], "efg": true }, { "d": [160, 25], "m": ["Co-Diovan Forte", "Co-Vals Forte"], "efg": true }, { "d": [320, 12.5], "m": ["Co-Diovan", "Co-Vals", "Kalpress Plus"], "efg": true }, { "d": [320, 25], "m": ["Co-Diovan Forte", "Co-Vals Forte", "Kalpress Plus Forte"], "efg": true }] },
    { "pa": ["aclidinio", "formoterol"], "grupo": "inh", "pres": [{ "disp": "Genuair", "m": ["Brimica Genuair", "Duaklir Genuair"] }] },
    { "pa": ["beclometasona", "formoterol", "glicopirronio"], "grupo": "inh", "pres": [{ "disp": "Cartucho presurizado", "m": ["Trimbow", "Trydonis"] }, { "disp": "Polvo seco", "m": ["Trimbow", "Trydonis"] }] },
    { "pa": ["budesonida", "formoterol", "glicopirronio"], "grupo": "inh", "pres": [{ "disp": "Aerosphere", "m": ["Trixeo Aerosphere"] }] },
    { "pa": ["fluticasona", "umeclidinio", "vilanterol"], "grupo": "inh", "pres": [{ "disp": "Ellipta", "m": ["Elebrato Ellipta", "Trelegy Ellipta"] }] },
    { "pa": ["formoterol", "beclometasona"], "grupo": "inh", "pres": [{ "disp": "Cartucho presurizado", "m": ["Bibecfo", "Blocetta", "Formodual", "Foster"] }, { "disp": "NEXThaler", "m": ["Formodual Nexthaler", "Foster Nexthaler"] }] },
    { "pa": ["formoterol", "budesonida"], "grupo": "inh", "pres": [{ "disp": "Spiromax", "m": ["Biresp Spiromax", "Duoresp Spiromax"] }, { "disp": "Easyhaler", "m": ["Bufomix Easyhaler", "Gibiter Easyhaler"] }, { "disp": "Turbuhaler", "m": ["Rilast Forte Turbuhaler", "Rilast Turbuhaler", "Symbicort Forte Turbuhaler", "Symbicort Turbuhaler"] }, { "disp": "Cartucho presurizado", "m": ["Rilast", "Symbicort"] }, { "disp": "Polvo seco", "m": [], "efg": true }] },
    { "pa": ["formoterol", "fluticasona"], "grupo": "inh", "pres": [{ "disp": "Cartucho presurizado", "m": ["Flutiform"] }] },
    { "pa": ["glicopirronio", "indacaterol"], "grupo": "inh", "pres": [{ "disp": "Breezhaler", "m": ["Ultibro Breezhaler", "Ulunar Breezhaler", "Xoterna Breezhaler"] }] },
    { "pa": ["indacaterol", "mometasona"], "grupo": "inh", "pres": [{ "disp": "Breezhaler", "m": ["Atectura Breezhaler", "Bemrist Breezhaler"] }] },
    { "pa": ["mometasona", "indacaterol", "glicopirronio"], "grupo": "inh", "pres": [{ "disp": "Breezhaler", "m": ["Enerzair Breezhaler", "Zimbus Breezhaler"] }] },
    { "pa": ["salmeterol", "fluticasona"], "grupo": "inh", "pres": [{ "disp": "Accuhaler", "m": ["Anasma", "Anasma Accuhaler", "Inaladuo", "Inaladuo Accuhaler"] }, { "disp": "Forspiro", "m": ["Airflusal Forspiro"] }, { "disp": "Cartucho presurizado", "m": ["Inaladuo", "Seretide"], "efg": true }, { "disp": "Polvo seco", "m": ["Amaira", "Inhalok Airmaster"], "efg": true }, { "disp": "Easyhaler", "m": ["Flusamix Easyhaler"] }, { "disp": "Spiromax", "m": ["Seffalair Spiromax"] }, { "m": ["Anasma", "Inaladuo", "Plusvent", "Seretide"] }] },
    { "pa": ["tiotropio", "olodaterol"], "grupo": "inh", "pres": [{ "disp": "Respimat", "m": ["Spiolto Respimat", "Yanimo Respimat"] }] },
    { "pa": ["umeclidinio", "vilanterol"], "grupo": "inh", "pres": [{ "disp": "Ellipta", "m": ["Anoro Ellipta", "Laventair Ellipta"] }] },
    { "pa": ["vilanterol", "fluticasona"], "grupo": "inh", "pres": [{ "disp": "Ellipta", "m": ["Relvar Ellipta", "Revinty Ellipta"] }] },
    { "pa": ["alendronico", "colecalciferol"], "grupo": "otros", "tomas": [0.14285714285714285], "pres": [{ "d": [70, 2800], "m": ["Adrovance", "Fosavance"], "efg": true }, { "d": [70, 5600], "m": ["Adrovance", "Fosavance"], "efg": true }] },
    { "pa": ["calcio", "colecalciferol"], "grupo": "otros", "tomas": [1, 2], "pres": [{ "d": [500, 400], "m": ["Ideos", "Mastical D", "Ostine"] }, { "d": [500, 800], "m": ["Mastical D"] }, { "d": [500, 1e3], "m": ["Calcio/Vitamina D3 Rovi", "Ideos Forte", "Mastical D", "Micaldeos"] }, { "d": [500, 2e3], "m": ["Ideos"] }, { "d": [600, 400], "m": ["Bonesil D Flas", "Calcial D", "Calcio D Isdin", "Carbocal D"], "efg": true }, { "d": [600, 1e3], "m": ["Cadelius D", "Demilos", "Osmille D"] }, { "d": [600, 2e3], "m": ["Cadelius D", "Demilos"] }, { "d": [1e3, 800], "m": ["Mastical D Unidia"] }, { "d": [1e3, 880], "m": ["Calcio/Vitamina D3 Rovi", "Calcio/Vitamina D3 Sandoz"], "efg": true }] },
    { "pa": ["donepezilo", "memantina"], "grupo": "otros", "pres": [{ "d": [10, 10], "m": ["Dezipar", "Domex"] }, { "d": [10, 20], "m": ["Dezipar", "Domex"] }] },
    { "pa": ["dutasterida", "tamsulosina"], "grupo": "otros", "pres": [{ "d": [0.5, 0.4], "m": ["Duodart", "Dutamsin", "Ilmago", "Neomyx"], "efg": true }] },
    { "pa": ["levodopa", "carbidopa", "entacapona"], "grupo": "otros", "porToma": true, "pres": [{ "d": [50, 12.5, 200], "m": [], "efg": true }, { "d": [75, 18.75, 200], "m": ["Stalevo"], "efg": true }, { "d": [100, 25, 200], "m": ["Stalevo"], "efg": true }, { "d": [125, 31.25, 200], "m": ["Stalevo"], "efg": true }, { "d": [150, 37.5, 200], "m": ["Stalevo"], "efg": true }, { "d": [175, 43.75, 200], "m": ["Stalevo"] }, { "d": [200, 50, 200], "m": ["Stalevo"], "efg": true }] },
    { "pa": ["naproxeno", "esomeprazol"], "grupo": "otros", "tomas": [2], "pres": [{ "d": [500, 20], "m": ["Vimovo"], "efg": true }] },
    { "pa": ["solifenacina", "tamsulosina"], "grupo": "otros", "pres": [{ "d": [6, 0.4], "m": ["Vesomni", "Volutsa"], "efg": true }] }
  ];
  var ETIQUETAS = { "Adrovance": ["alendronico", "colecalciferol"], "Airflusal Forspiro": ["salmeterol", "fluticasona"], "Alzil Plus": ["rosuvastatina", "ezetimiba"], "Amaira": ["salmeterol", "fluticasona"], "Ameride": ["amilorida", "hctz"], "Anasma": ["salmeterol", "fluticasona"], "Anasma Accuhaler": ["salmeterol", "fluticasona"], "Anoro Ellipta": ["umeclidinio", "vilanterol"], "Aproxxamlo": ["irbesartan", "amlodipino"], "Arrox Plus": ["rosuvastatina", "ezetimiba"], "Aspifox": ["rosuvastatina", "aas"], "Astucor": ["amlodipino", "atorvastatina"], "Atacand Plus": ["candesartan", "hctz"], "Atacand Plus Forte": ["candesartan", "hctz"], "Ateroger": ["rosuvastatina", "ezetimiba"], "Atorduo": ["atorvastatina", "ezetimiba"], "Atozet": ["ezetimiba", "atorvastatina"], "Balzak": ["olmesartan", "amlodipino"], "Balzak Plus": ["olmesartan", "amlodipino", "hctz"], "Baripril Diu": ["enalapril", "hctz"], "Bibecfo": ["beclometasona", "formoterol"], "Bimade": ["delapril", "manidipino"], "Bipreterax": ["perindopril", "indapamida"], "Biresp Spiromax": ["budesonida", "formoterol"], "Blocetta": ["beclometasona", "formoterol"], "Blopress Forte": ["candesartan", "hctz"], "Blopress Plus": ["candesartan", "hctz"], "Bufomix Easyhaler": ["budesonida", "formoterol"], "Cadelius D": ["calcio", "colecalciferol"], "Caduet": ["amlodipino", "atorvastatina"], "Calcio D Isdin": ["calcio", "colecalciferol"], "Calcio/Vitamina D3 Rovi": ["calcio", "colecalciferol"], "Calcio/Vitamina D3 Sandoz": ["calcio", "colecalciferol"], "Camlad": ["candesartan", "amlodipino", "hctz"], "Capenon": ["olmesartan", "amlodipino"], "Capenon HCT": ["olmesartan", "amlodipino", "hctz"], "Carbocal D": ["calcio", "colecalciferol"], "Co-Diovan": ["valsartan", "hctz"], "Co-Diovan Forte": ["valsartan", "hctz"], "Co-Renitec": ["enalapril", "hctz"], "Co-Vals": ["valsartan", "hctz"], "Co-Vals Forte": ["valsartan", "hctz"], "Coaprovel": ["irbesartan", "hctz"], "Competact": ["pioglitazona", "metformina"], "Copalia": ["amlodipino", "valsartan"], "Coripren": ["enalapril", "lercanidipino"], "Dabonal Plus": ["enalapril", "hctz"], "Dafiro": ["amlodipino", "valsartan"], "Dafiro HCT": ["amlodipino", "valsartan", "hctz"], "Demilos": ["calcio", "colecalciferol"], "Dezipar": ["donepezilo", "memantina"], "Diuzine": ["amilorida", "hctz"], "Domex": ["donepezilo", "memantina"], "Doneka Plus": ["lisinopril", "hctz"], "Duodart": ["dutasterida", "tamsulosina"], "Duoplavin": ["clopidogrel", "aas"], "Duoresp Spiromax": ["budesonida", "formoterol"], "Dutamsin": ["dutasterida", "tamsulosina"], "Ebymect": ["dapagliflozina", "metformina"], "Efficib": ["sitagliptina", "metformina"], "Emcoretic": ["bisoprolol", "hctz"], "Eneas": ["enalapril", "nitrendipino"], "Enit": ["enalapril", "nitrendipino"], "Estequen": ["sitagliptina", "metformina"], "Eucreas": ["vildagliptina", "metformina"], "Exforge": ["amlodipino", "valsartan"], "Exforge HCT": ["amlodipino", "valsartan", "hctz"], "Ezelpix": ["pitavastatina", "ezetimiba"], "Fenzil": ["rosuvastatina", "fenofibrato"], "Flusamix Easyhaler": ["salmeterol", "fluticasona"], "Flutiform": ["fluticasona", "formoterol"], "Formodual": ["beclometasona", "formoterol"], "Formodual Nexthaler": ["beclometasona", "formoterol"], "Fosavance": ["alendronico", "colecalciferol"], "Fositens Plus": ["fosinopril", "hctz"], "Foster": ["beclometasona", "formoterol"], "Foster Nexthaler": ["beclometasona", "formoterol"], "Futuran Plus": ["eprosartan", "hctz"], "Gibiter Easyhaler": ["budesonida", "formoterol"], "Glyxambi": ["empagliflozina", "linagliptina"], "Icandra": ["vildagliptina", "metformina"], "Ideos": ["calcio", "colecalciferol"], "Ideos Forte": ["calcio", "colecalciferol"], "Ilmago": ["dutasterida", "tamsulosina"], "Imbarix": ["ramipril", "indapamida"], "Inaladuo": ["salmeterol", "fluticasona"], "Inaladuo Accuhaler": ["salmeterol", "fluticasona"], "Incresync": ["alogliptina", "pioglitazona"], "Inegy": ["ezetimiba", "simvastatina"], "Inhalok Airmaster": ["salmeterol", "fluticasona"], "Inhibace Plus": ["cilazapril", "hctz"], "Ixia Plus": ["olmesartan", "hctz"], "Janumet": ["sitagliptina", "metformina"], "Jentadueto": ["linagliptina", "metformina"], "Kalpress Plus": ["valsartan", "hctz"], "Kalpress Plus Forte": ["valsartan", "hctz"], "Karbicombi": ["candesartan", "hctz"], "Karvezide": ["irbesartan", "hctz"], "Laventair Ellipta": ["umeclidinio", "vilanterol"], "Lavestra HCT": ["losartan", "hctz"], "Lercapress": ["enalapril", "lercanidipino"], "Lidaltrin Diu": ["quinapril", "hctz"], "Lipocomb": ["rosuvastatina", "ezetimiba"], "Lobivon Plus": ["nebivolol", "hctz"], "Logimax": ["felodipino", "metoprolol"], "Luforbec": ["beclometasona", "formoterol"], "Mastical D": ["calcio", "colecalciferol"], "Mastical D Unidia": ["calcio", "colecalciferol"], "Metsunix": ["sitagliptina", "metformina"], "Micaldeos": ["calcio", "colecalciferol"], "Micardis Plus": ["telmisartan", "hctz"], "Micardisplus": ["telmisartan", "hctz"], "Navixen Plus": ["eprosartan", "hctz"], "Neomyx": ["dutasterida", "tamsulosina"], "Nustendi": ["bempedoico", "ezetimiba"], "Olmetec Plus": ["olmesartan", "hctz"], "Openvas Plus": ["olmesartan", "hctz"], "Orvatez": ["ezetimiba", "atorvastatina"], "Osmille D": ["calcio", "colecalciferol"], "Parapres Plus": ["candesartan", "hctz"], "Parapres Plus Forte": ["candesartan", "hctz"], "Plaxos": ["ezetimiba", "atorvastatina"], "Plusvent": ["salmeterol", "fluticasona"], "Pravafenix": ["pravastatina", "fenofibrato"], "Preterax": ["perindopril", "indapamida"], "Prinivil Plus": ["lisinopril", "hctz"], "Pritorplus": ["telmisartan", "hctz"], "Rabidux": ["ramipril", "bisoprolol"], "Regulaten Plus": ["eprosartan", "hctz"], "Renitecmax": ["enalapril", "hctz"], "Rilast": ["budesonida", "formoterol"], "Rilast Forte Turbuhaler": ["budesonida", "formoterol"], "Rilast Turbuhaler": ["budesonida", "formoterol"], "Ristfor": ["sitagliptina", "metformina"], "Roasax": ["rosuvastatina", "aas"], "Rocilik": ["rosuvastatina", "aas"], "Rofemax": ["rosuvastatina", "fenofibrato"], "Rovalenze": ["rosuvastatina", "ezetimiba"], "Seffalair Spiromax": ["salmeterol", "fluticasona"], "Segluromet": ["ertugliflozina", "metformina"], "Seretide": ["salmeterol", "fluticasona"], "Seretide Accuhaler": ["salmeterol", "fluticasona"], "Sevikar": ["olmesartan", "amlodipino"], "Sevikar HCT": ["olmesartan", "amlodipino", "hctz"], "Silostar Plus": ["nebivolol", "hctz"], "Stalevo": ["levodopa", "carbidopa", "entacapona"], "Statifenix": ["rosuvastatina", "fenofibrato"], "Symbicort": ["budesonida", "formoterol"], "Symbicort Forte Turbuhaler": ["budesonida", "formoterol"], "Symbicort Turbuhaler": ["budesonida", "formoterol"], "Synjardy": ["empagliflozina", "metformina"], "Tandemact": ["pioglitazona", "glimepirida"], "Tarka": ["verapamilo", "trandolapril"], "Tarlodix": ["amlodipino", "ramipril"], "Tenoretic": ["atenolol", "clortalidona"], "Tensikey Complex": ["lisinopril", "hctz"], "Tevetens Plus": ["eprosartan", "hctz"], "Tolucombi": ["telmisartan", "hctz"], "Trinomia": ["aas", "atorvastatina", "ramipril"], "Twicor": ["rosuvastatina", "ezetimiba"], "Twynsta": ["telmisartan", "amlodipino"], "Ultibro Breezhaler": ["indacaterol", "glicopirronio"], "Ulunar Breezhaler": ["indacaterol", "glicopirronio"], "Vaxar Plus": ["rosuvastatina", "ezetimiba"], "Velmetia": ["sitagliptina", "metformina"], "Vesomni": ["solifenacina", "tamsulosina"], "Viacoram": ["perindopril", "amlodipino"], "Viacorlix": ["perindopril", "amlodipino", "indapamida"], "Vimovo": ["naproxeno", "esomeprazol"], "Vipdomet": ["alogliptina", "metformina"], "Vivace": ["delapril", "manidipino"], "Vokanamet": ["canagliflozina", "metformina"], "Volutsa": ["solifenacina", "tamsulosina"], "Vytorin": ["ezetimiba", "simvastatina"], "Xigduo": ["dapagliflozina", "metformina"], "Xoterna Breezhaler": ["indacaterol", "glicopirronio"], "Zanipress": ["enalapril", "lercanidipino"], "Zenon": ["rosuvastatina", "ezetimiba"], "Zestoretic": ["lisinopril", "hctz"], "Zomarist": ["vildagliptina", "metformina"] };

  // ../src/tratamientos/polipildoras.ts
  var normal2 = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  var EXTRA = {
    aas: ["acetilsalicilico", "aas", "adiro"],
    hctz: ["hidroclorotiazida", "hctz"],
    calcio: ["calcio", "calcico"],
    colecalciferol: ["colecalciferol", "vitamina d3"],
    alendronico: ["alendronico", "alendronato"],
    bempedoico: ["bempedoico"]
  };
  var ALIAS = Object.keys(NOMBRES).map((k) => {
    const palabras = EXTRA[k] || [normal2(NOMBRES[k]).replace(/^acido\s+/, "").replace(/\s*\(.*\)$/, "")];
    return [k, new RegExp("(?:^|[^a-z])(?:" + palabras.join("|") + ")(?![a-z])")];
  });
  var MARCAS = [];
  for (const a of ASOCIACIONES) for (const p of a.pres) for (const m of p.m) {
    const n = normal2(m).replace(/[^a-z0-9 ]/g, " ").trim();
    if (n.length >= 4) MARCAS.push([new RegExp("(?:^|[^a-z])" + n.replace(/\s+/g, "\\s+") + "(?![a-z])"), a.pa]);
  }
  MARCAS.sort((a, b) => b[0].source.length - a[0].source.length);
  function clavesDe(m) {
    const texto = normal2([m.rawName, m.drugKey, m.name, ...m.components || []].filter(Boolean).join(" / "));
    const ks = /* @__PURE__ */ new Set();
    for (const [k, re] of ALIAS) if (re.test(texto)) ks.add(k);
    for (const [re, pa] of MARCAS) if (re.test(texto)) {
      pa.forEach((k) => ks.add(k));
      break;
    }
    return [...ks];
  }
  var numero2 = (s) => Number(String(s).replace(",", "."));
  function numerosDosis(m) {
    const t = String(m.strength || "") || String(m.rawName || "");
    const g = t.match(/\d+(?:[.,]\d+)?(?:\s*(?:mg|µg|mcg|ui|g)?\s*\/\s*\d+(?:[.,]\d+)?)*/i);
    return g ? g[0].split("/").map((x) => numero2(x.replace(/[^\d.,]/g, ""))).filter((x) => x > 0) : [];
  }
  function tomasAlDia(m) {
    const h = Number(m.interval);
    return Number.isFinite(h) && h > 0 ? 24 / h : null;
  }
  function franjas(m) {
    return (m.slotAmounts || []).map((x) => x ? 1 : 0).join("");
  }
  function dosisPorToma(m, ks, ayudas) {
    const r = new Map(ks.map((k) => [k, null]));
    const nums = numerosDosis(m);
    const u = ayudas.unitsPerDose ? ayudas.unitsPerDose(m) : 1;
    if (!u || !nums.length) return r;
    if (ks.length === 1) {
      if (nums.length === 1) r.set(ks[0], nums[0] * u);
      return r;
    }
    if (nums.length !== ks.length) return r;
    const clave = [...nums].sort((a, b) => a - b).join();
    for (const a of [...ASOCIACIONES].sort((x, y) => x.pa.length - y.pa.length)) {
      if (!ks.every((k) => a.pa.includes(k))) continue;
      const idx = ks.map((k) => a.pa.indexOf(k));
      const p = a.pres.find((x) => x.d && idx.map((i) => x.d[i]).sort((a2, b2) => a2 - b2).join() === clave);
      if (p && p.d) {
        ks.forEach((k, j) => r.set(k, p.d[idx[j]] * u));
        return r;
      }
    }
    return r;
  }
  function elegibles(items) {
    return items.filter((m) => (!m.kind || m.kind === "drug") && !m.excluded && !m.acute && m.interval !== "other");
  }
  function evaluar2(items, ayudas = {}) {
    const meds = elegibles(items).map((m) => ({ m, ks: clavesDe(m) })).filter((x) => x.ks.length);
    const inh = (x) => ayudas.isInhaler ? ayudas.isInhaler(x.m) : x.ks.every((k) => CLASE_INH[k]);
    const nombre = (m) => (ayudas.displayName ? ayudas.displayName(m) : "") || m.name || m.drugKey || m.rawName || "";
    const out = [];
    const orales = meds.filter((x) => !inh(x));
    for (const a of ASOCIACIONES) {
      if (a.grupo === "inh") continue;
      const cubren = orales.filter((x) => x.ks.every((k) => a.pa.includes(k)));
      if (cubren.length < 2) continue;
      const vistos = /* @__PURE__ */ new Set();
      let repetido = false;
      for (const x of cubren) for (const k of x.ks) {
        if (vistos.has(k)) repetido = true;
        vistos.add(k);
      }
      if (repetido || vistos.size !== a.pa.length) continue;
      const tomas = cubren.map((x) => tomasAlDia(x.m));
      const mismasTomas = tomas.every((t) => t !== null && t === tomas[0]);
      const actual = a.pa.map((k) => {
        const x = cubren.find((y) => y.ks.includes(k));
        const d = dosisPorToma(x.m, x.ks, ayudas).get(k);
        const t = tomasAlDia(x.m);
        if (d == null || t == null) return null;
        return a.porToma ? mismasTomas ? d : null : d * t;
      });
      let coincide = null;
      if (actual.every((v) => v != null)) {
        for (const p of a.pres) {
          if (!p.d) continue;
          const opciones = a.porToma ? [tomas[0]] : a.tomas || [1];
          const t = opciones.find((t2) => p.d.every((v, i) => Math.abs(v * (a.porToma ? 1 : t2) - actual[i]) < 1e-6));
          if (t !== void 0) {
            coincide = { ...p, tomas: t };
            break;
          }
        }
      }
      out.push({
        tipo: "oral",
        pa: a.pa,
        nombres: a.pa.map((k) => NOMBRES[k]),
        medicamentos: cubren.map((x) => nombre(x.m)),
        ids: cubren.map((x) => x.m.id || ""),
        grupo: a.grupo,
        coincide,
        dosisActual: actual,
        porToma: !!a.porToma,
        presentaciones: a.pres,
        franjasDistintas: new Set(cubren.map((x) => franjas(x.m))).size > 1,
        sinDosis: a.pres.every((p) => !p.d)
      });
    }
    const inhalados = meds.filter((x) => inh(x) && x.ks.every((k) => CLASE_INH[k]));
    if (inhalados.length >= 2) {
      const clases = /* @__PURE__ */ new Set();
      let repetida = false;
      for (const x of inhalados) for (const c of new Set(x.ks.map((k) => CLASE_INH[k]))) {
        if (clases.has(c)) repetida = true;
        clases.add(c);
      }
      const objetivo = [...clases].sort().join("+");
      if (!repetida && clases.size >= 2) {
        const actuales = new Set(inhalados.flatMap((x) => x.ks));
        const candidatas = ASOCIACIONES.filter((a) => a.grupo === "inh" && [...new Set(a.pa.map((k) => CLASE_INH[k]))].sort().join("+") === objetivo).map((a) => ({ a, comunes: a.pa.filter((k) => actuales.has(k)).length })).sort((x, y) => y.comunes - x.comunes || x.a.pa.join().localeCompare(y.a.pa.join()));
        for (const { a } of candidatas) {
          out.push({
            tipo: "inhalado",
            pa: a.pa,
            nombres: a.pa.map((k) => NOMBRES[k]),
            medicamentos: inhalados.map((x) => nombre(x.m)),
            ids: inhalados.map((x) => x.m.id || ""),
            grupo: "inh",
            coincide: null,
            dosisActual: null,
            porToma: false,
            presentaciones: a.pres,
            clases: [...clases].sort(),
            franjasDistintas: false,
            sinDosis: true
          });
        }
      }
    }
    const conDosis = out.filter((p) => p.coincide);
    return out.filter((p) => !conDosis.some((q) => q !== p && q.pa.length > p.pa.length && p.pa.every((k) => q.pa.includes(k)))).sort((x, y) => Number(!!y.coincide) - Number(!!x.coincide) || y.pa.length - x.pa.length);
  }
  function marcas() {
    const visible = (k) => k === "calcio" ? "carbonato cálcico" : NOMBRES[k];
    return Object.entries(ETIQUETAS).map(([marca, pa]) => ({ marca, componentes: pa.map(visible) }));
  }

  // ../src/tratamientos/index.ts
  globalThis.TreatmentCapture = { leer, limpiarNombre, version: "1.0.0" };
  globalThis.TreatmentAnticholinergic = { evaluar, fichaDe, GRUPOS };
  globalThis.TreatmentPolypills = { evaluar: evaluar2, clavesDe, marcas, fecha: FECHA_NOMENCLATOR };
})();
