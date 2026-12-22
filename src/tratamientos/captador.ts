/* Captador de tratamientos: separa un texto pegado en medicamentos y lee la
 * pauta de cada uno (vía, cantidad, frecuencia, franjas del día).
 * Reglas:
 *  - Nunca se pega un medicamento con el siguiente: si la pauta no se entiende,
 *    se corta igualmente y se marca «revisar».
 *  - Lo dudoso no se adivina: se deja tal cual y se añade una duda.
 *  - Las líneas con datos del paciente se quitan sin mostrar su contenido.
 * Sin lookbehind en las expresiones regulares (Safari antiguo). */

export interface Frecuencia { interval: string; other: string }
export interface Entrada {
  name: string;
  acute: boolean;
  pauta: { route: string; dose: string; frequency: string } | null;
  rawPauta: string;
  freq?: Frecuencia;
  slots?: number[];
  days?: number[];
  slotPauta?: boolean;
  doubts: string[];
  suspended?: boolean;   // «SUSPENDER X»: no es tratamiento activo
}
export interface Lectura { entradas: Entrada[]; ignoradas: number; formato: string }
export type Conocido = (texto: string) => boolean;

// ---------- utilidades ----------
const sinAcentos = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const NUM = '(?:\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+)?|½|¼|¾)';

export function numero(t: string): number {
  const s = String(t).trim().toLowerCase();
  if (s === '½' || s === 'medio' || s === 'media') return 0.5;
  if (s === '¼') return 0.25;
  if (s === '¾') return 0.75;
  if (s === 'un' || s === 'una' || s === 'uno') return 1;
  if (s === 'dos') return 2;
  if (s === 'tres') return 3;
  if (s === 'cuatro') return 4;
  const f = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (f) return Number(f[1]) / Number(f[2]);
  return Number(s.replace(',', '.'));
}
export function textoNumero(n: number): string {
  return String(Number(n.toFixed(3))).replace('.', ',');
}

// ---------- datos del paciente ----------
const PERSONAL = /(?:\b(?:dni|nie|nif|cip|nss|nhc|n\.?\s*h\.?\s*c|f\.?\s*nac(?:imiento)?|fecha\s+de\s+nacimiento|domicilio|direcci[oó]n|tlf|tel[eé]fono|m[oó]vil|nombre|apellidos?|paciente|identificador|n[ºo°]?\s*(?:de\s+)?historia|historia\s+cl[ií]nica|cama|habitaci[oó]n|edad|sexo)\s*[:.]|\b(?:nhc|dni|nie|cip|nss)\b\s*[:.\-]?\s*[A-Z]{0,4}\d|\bdatos\s+del\s+paciente\b|\bnombre\s+y\s+apellidos\b|\b\d{8}\s?[A-HJ-NP-TV-Z]\b|\b[XYZ]\d{7}\s?[A-Z]\b)/i;

// ---------- formato estructurado: «VO, 1 C/U, C 24 H» ----------
const VIAS = '(?:VO|OV|IN|IV|IM|SC|SL|TD|TOP|OF|RE|INH|NEB|OT|NAS|VR|VAG)';
const UNIDAD_EST = '(?:C\\s*\\/\\s*U|COMPRIMIDOS?|COMP\\.?|C[AÁ]PSULAS?|CAPS?\\.?|INHALACI(?:O|Ó)N(?:ES)?|INH\\.?|PULSACI(?:O|Ó)N(?:ES)?|PUFFS?|UNIDAD(?:ES)?|MCG|µG|MG|ML|UI|GOTAS?|SOBRES?|AMPOLLAS?|PARCHES?|APLICACI(?:O|Ó)N(?:ES)?|G|U)';
const DOSIS_EST = '([<>]?\\s*' + NUM + '(?:\\s*-\\s*' + NUM + ')?\\s*' + UNIDAD_EST + ')';
const INICIO_EST = new RegExp('(^|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])(' + VIAS + ')\\s*,\\s*' + DOSIS_EST + '\\s*,\\s*', 'gi');
const DIA = '(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADOS?|DOMINGOS?|L|M|X|J|V|S|D)';
const DIA_LARGO = '(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADOS?|DOMINGOS?)';
const COMIDA_EST = '(?:DE|DES|CO|ME|CE|NO|AC|DO)';
const PRN_EST = '(?:A\\s*DEMANDA|S\\s*\\/\\s*P|SI\\s+PRECISA|PRN)';
const FREC_EST = new RegExp('^(?:'
  + 'C\\s*\\d+\\s*(?:H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)\\b'
  + '|CADA\\s+\\d+\\s*(?:H(?:ORAS?)?|D[IÍ]AS?)\\b'
  + '|C\\s*\\d+(?=\\s*$)'
  + '|' + COMIDA_EST + '(?:\\s*[-\\/]\\s*' + COMIDA_EST + ')*\\b'
  + '|' + DIA_LARGO + '(?:\\s*(?:,|Y|-)?\\s*' + DIA_LARGO + ')*\\b'
  + '|' + PRN_EST
  + '|BISEMANAL\\b|SEMANAL\\b|MENSUAL\\b|TRIMESTRAL\\b|SEMESTRAL\\b|ANUAL\\b|DIARI[OA]\\b|D[IÍ]AS\\s+ALTERNOS\\b|(?:[UÚ]NICA\\s+DOSIS|DOSIS\\s+[UÚ]NICA)\\b'
  + ')(?:\\s*' + PRN_EST + ')?', 'i');

const DIAS: [RegExp, number][] = [[/^lunes$/, 0], [/^martes$/, 1], [/^miercoles$/, 2], [/^jueves$/, 3], [/^viernes$/, 4], [/^sabados?$/, 5], [/^domingos?$/, 6]];
function diasDe(t: string): number[] {
  const out: number[] = [];
  for (const w of sinAcentos(t.toLowerCase()).split(/[^a-z]+/)) {
    for (const [r, i] of DIAS) if (r.test(w) && !out.includes(i)) out.push(i);
  }
  return out.sort((a, b) => a - b);
}

const NOMBRE_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
function textoDias(d: number[]): string {
  const n = d.map((i) => NOMBRE_DIA[i]);
  return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0];
}

// Cantidad en unidades (comprimidos, cápsulas…) si la dosis es por unidad.
function unidades(dosis: string): number | null {
  const m = dosis.match(new RegExp('^\\s*(' + NUM + ')\\s*(?:C\\s*\\/\\s*U|COMP|C[AÁ]PS|CAPS?|UNIDAD|PASTILL|SOBRE|unidad)', 'i'));
  return m ? numero(m[1]) : null;
}

const SLOT_EST: Record<string, number> = {de: 0, des: 0, co: 1, me: 2, ce: 3, no: 4, ac: 4, do: 4};

// Frecuencia en el formato estructurado → intervalo, franjas, días.
function frecuenciaEstructurada(f: string, dosis: string, e: Entrada) {
  const t = f.trim().toUpperCase();
  const prn = new RegExp(PRN_EST, 'i').test(t);
  let m = t.match(/^(?:C|CADA)\s*(\d+)\s*(H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)?\b/);
  if (m && m[2]) {
    const n = Number(m[1]);
    const u = m[2][0];
    let h = u === 'H' ? n : u === 'D' ? n * 24 : n * 168;
    if (h === 168) e.freq = {interval: 'other', other: 'semanal'};
    else if (u === 'D' && n !== 1 && n !== 2) e.freq = {interval: 'other', other: 'cada ' + n + ' días'};
    else e.freq = {interval: String(h), other: ''};
  } else if (m) {
    e.freq = {interval: 'other', other: 'frecuencia incompleta (' + t + ')'};
    e.doubts.push('Frecuencia incompleta: confirmar en la prescripción.');
  } else if (new RegExp('^' + COMIDA_EST + '(?:\\s*[-\\/]\\s*' + COMIDA_EST + ')*\\b', 'i').test(t) && !/^D[IÍ]AS/.test(t)) {
    const franjas = t.split(/\s*[-\/]\s*/).map((x) => SLOT_EST[x.toLowerCase().replace(/[^a-z]/g, '')]).filter((x) => x !== undefined);
    const n = unidades(dosis);
    const tomas = new Set(franjas).size;
    e.freq = {interval: ({1: '24', 2: '12', 3: '8', 4: '6'} as Record<number, string>)[tomas] || 'other', other: ''};
    if (n !== null) {
      e.slots = [0, 0, 0, 0, 0];
      for (const s of franjas) e.slots[s] = n;
    } else {
      // Insulina u otras dosis no unitarias: se conserva el momento como texto.
      const nombres = ['desayuno', 'comida', 'merienda', 'cena', 'antes de dormir'];
      e.freq = {interval: 'other', other: 'en ' + Array.from(new Set(franjas)).map((s) => nombres[s]).join(', ').replace(/, ([^,]*)$/, ' y $1')};
    }
  } else if (new RegExp('^' + DIA_LARGO, 'i').test(t)) {
    const d = diasDe(t);
    e.days = d;
    e.freq = {interval: '24', other: ''};
    if (!d.length) e.doubts.push('Días de la semana no reconocidos.');
  } else if (/^BISEMANAL/.test(t)) e.freq = {interval: 'other', other: 'bisemanal'};
  else if (/^SEMANAL/.test(t)) e.freq = {interval: 'other', other: 'semanal'};
  else if (/^MENSUAL/.test(t)) e.freq = {interval: 'other', other: 'mensual'};
  else if (/^TRIMESTRAL/.test(t)) e.freq = {interval: 'other', other: 'cada 3 meses'};
  else if (/^SEMESTRAL/.test(t)) e.freq = {interval: 'other', other: 'cada 6 meses'};
  else if (/^ANUAL/.test(t)) e.freq = {interval: 'other', other: 'anual'};
  else if (/^DIARI/.test(t)) e.freq = {interval: '24', other: ''};
  else if (/^D[IÍ]AS\s+ALTERNOS/.test(t)) e.freq = {interval: '48', other: ''};
  else if (/^(?:[UÚ]NICA|DOSIS)/.test(t)) e.freq = {interval: 'other', other: 'dosis única'};
  if (prn) {
    const base = e.freq && e.freq.interval && e.freq.interval !== 'other' ? 'cada ' + e.freq.interval + ' h ' : '';
    e.freq = {interval: 'other', other: base + 'a demanda'};
    e.slots = undefined;
  }
}

// ---------- texto libre: «Enalapril 10 mg 1-0-1», «cada 8 horas si dolor» ----------
const FRACCION = '(?:\\d+(?:[.,]\\d+)?(?:\\/\\d)?|½|¼|¾)';
const FRANJAS_LIBRE = new RegExp('(?:^|[\\s:(])(' + FRACCION + '(?:\\s*-\\s*' + FRACCION + '){2,3})(?=$|[\\s,.;)])');
const CANTIDAD = new RegExp('(?:^|[\\s:(])(' + NUM + '|medio|media|una?|dos|tres|cuatro)\\s*(comprimidos?|comp\\.?|cps?\\.?|c[aá]psulas?|caps?\\.?|pastillas?|sobres?|inhalaciones?|inh\\.?|pulsaciones?|puffs?|gotas?|ui|unidades?|ampollas?|vial(?:es)?|parches?|aplicaciones?|plumas?|mg|mcg|µg|g|ml)(?=$|[\\s,.;)])', 'i');
const PISTA_PAUTA = new RegExp('(?:'
  + ':'
  + '|(?:^|\\s)' + FRACCION + '\\s*-\\s*' + FRACCION + '\\s*-'
  + '|\\bcada\\b|\\bc\\/\\s*\\d|(?:^|\\s)\\/\\s*\\d+\\s*h'
  + '|(?:^|\\s)(?:' + NUM + '|medio|media|una?|dos|tres)\\s*(?:comprimidos?|comp\\b|cps?\\b|c[aá]psulas?|caps?\\b|pastillas?|sobres?|inhalaciones?|inh\\b|pulsaciones?|puffs?|gotas?|unidades?|ampollas?|vial(?:es)?|parches?|aplicaciones?)'
  + '|\\ben\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|ayunas)'
  + '|\\b(?:con|tras|despu[eé]s\\s+de|antes\\s+de)\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|acostarse|dormir)'
  + '|\\b(?:por|de)\\s+la\\s+(?:mañana|manana|noche|tarde)|\\bal\\s+(?:acostarse|d[ií]a|levantarse)|\\bnoche\\b'
  + '|\\bsi\\s+(?:precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)|\\bs\\/p\\b|\\ba\\s+demanda\\b|\\bprn\\b'
  + '|\\bseg[uú]n\\b|\\bd[ií]as\\s+alternos\\b|\\b(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)\\b'
  + '|\\bdiari[oa]\\b|\\bsemanal\\b|\\b(?:al|cada|por)\\s+mes\\b|\\bmensual\\b|\\b(?:una|1|dos|2|tres|3|cuatro|4)\\s+veces?\\b|\\bdurante\\b|\\bvo\\b|\\bv[ií]a\\s+oral\\b|\\bsc\\b'
  + ')', 'i');
// Concentración en el nombre (20 mg, 875/125 mg, 100 UI/ml, 25 mcg/h).
const CONCENTRACION = new RegExp('\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+(?:[.,]\\d+)?)*\\s*(?:microgramos?|mcg|µg|mg|g|ui|u|ml|%)(?:\\s*\\/\\s*(?:ml|h|pulsaci[oó]n|dosis|inhalaci[oó]n|g))?(?=$|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])', 'i');

const COMIDAS_LIBRE: [RegExp, number][] = [
  [/\b(?:desayuno|ayunas|por la ma[nñ]ana|de la ma[nñ]ana|al levantarse)\b/i, 0],
  [/\b(?:comida|almuerzo|mediod[ií]a)\b/i, 1],
  [/\bmerienda\b/i, 2],
  [/\bcena\b/i, 3],
  [/\b(?:noche|acostarse|dormir)\b/i, 4],
];
const MOTIVO_PRN = /\bsi\s+(precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)\b/i;

function dosisLibre(cant: string, unidad: string): string {
  const n = numero(cant);
  const u = unidad.toLowerCase().replace(/\.$/, '');
  let texto: string;
  if (/^(?:comp|cps?|c[aá]ps|caps?|pastill)/.test(u)) texto = 'unidad';
  else if (/^inh|^puls|^puff/.test(u)) texto = n === 1 ? 'inhalación' : 'inhalaciones';
  else if (/^gota/.test(u)) texto = n === 1 ? 'gota' : 'gotas';
  else if (/^sobre/.test(u)) texto = n === 1 ? 'sobre' : 'sobres';
  else if (/^ui$|^unidad/.test(u)) texto = 'UI';
  else if (/^ampolla/.test(u)) texto = n === 1 ? 'ampolla' : 'ampollas';
  else if (/^vial/.test(u)) texto = n === 1 ? 'vial' : 'viales';
  else if (/^parche/.test(u)) texto = n === 1 ? 'parche' : 'parches';
  else if (/^aplicaci/.test(u)) texto = n === 1 ? 'aplicación' : 'aplicaciones';
  else if (u === 'mcg' || u === 'µg') texto = 'µg';
  else if (u === 'ml') texto = 'mL';
  else texto = u;
  return textoNumero(n) + ' ' + texto;
}

// Vía: la escrita; si no, se deduce solo en casos claros. Si no está clara, se deja vacía.
function via(t: string, nombre: string): string {
  // La vía escrita puede quedar antes de la frecuencia («ARANESP 30 mcg 1 vial subcutáneo cada 15 días»).
  const escrita = t + ' ' + nombre.replace(/^\S+/, '');
  if (/\b(?:sc|subcut[aá]ne[ao])\b/i.test(escrita)) return 'SC';
  if (/\b(?:iv|intravenos[ao])\b/i.test(escrita)) return 'IV';
  if (/\b(?:im|intramuscular)\b/i.test(escrita)) return 'IM';
  if (/\b(?:inh|inhalaci|puff|pulsaci)/i.test(t)) return 'IN';
  if (/\b(?:vo|v[ií]a\s+oral|oral)\b/i.test(t)) return 'VO';
  const todo = nombre + ' ' + t;
  // «UI» sola sugiere insulina o heparina, pero no en «500 mg/400 UI» (calcio + vitamina D) ni en comprimidos.
  const uiOral = /\b(?:mg|comprimidos?|c[aá]psulas?|sobres?|ampollas? bebibles?|gotas)\b|colecalciferol|vitamina\s*d/i.test(todo);
  if (/\binsulina\b|\b(?:novorapid|humalog|lantus|toujeo|abasaglar|tresiba|fiasp|levemir|apidra|humulina|mixtard|actrapid|lyumjev|xultophy|suliqua)\b|\b(?:enoxaparina|bemiparina|tinzaparina|heparina)\b|\bpluma\b|\bjeringa\b/i.test(todo) || (!uiOral && /\b(?:ui|u)\b/i.test(todo))) return 'SC';
  if (/\binhalador|\bbreezhaler|\bellipta|\bturbuhaler|\baccuhaler|\bgenuair|\brespimat|\bspiromax|\bnexthaler/i.test(todo)) return 'IN';
  if (/\bparche\b|\b(?:mcg|µg)\s*\/\s*h\b/i.test(todo)) return 'TD';
  if (/\bcolirio\b|\bgel\b|\bcrema\b|\bpomada\b|\bsupositorio|\benema\b|\bnebuliz/i.test(todo)) return '';
  return 'VO';
}

function leerPautaLibre(p: string, concentracion: string, e: Entrada, nombre = '') {
  const t = ' ' + p + ' ';
  const prn = MOTIVO_PRN.exec(t) || /\b(?:s\/p|a\s+demanda|prn)\b/i.exec(t);
  // Franjas «1-0-1»
  const fr = FRANJAS_LIBRE.exec(t);
  let slots: number[] | undefined;
  if (fr) {
    const v = fr[1].split(/\s*-\s*/).map(numero);
    if (v.some((x) => !Number.isFinite(x) || x > 20)) {
      e.doubts.push('Pauta con números no reconocidos: revisar.');
    } else {
      slots = v.length === 3 ? [v[0], v[1], 0, v[2], 0] : [v[0], v[1], 0, v[2], v[3]];
      if (v.length === 4 && v[3] > 0) e.doubts.push('Pauta de 4 tomas: confirmar si la última es merienda o al acostarse.');
    }
  }
  // Cantidad por toma
  let dosis = '';
  const c = CANTIDAD.exec(fr ? t.replace(fr[1], ' ') : t);
  if (c) dosis = dosisLibre(c[1], c[2]);
  // Frecuencia explícita
  let intervalo = '';
  let otra = '';
  let m = t.match(/\b(?:cada|c\/)\s*(\d+)\s*(h(?:oras?)?|d[ií]as?|semanas?)\b/i) || t.match(/\/\s*(\d+)\s*(h(?:oras?)?)\b/i);
  if (m) {
    const n = Number(m[1]);
    const u = m[2][0].toLowerCase();
    const h = u === 'h' ? n : u === 'd' ? n * 24 : n * 168;
    if (h === 168) otra = 'semanal';
    else if (u === 'd' && n > 2) otra = 'cada ' + n + ' días';
    else intervalo = String(h);
  } else if (/\bd[ií]as\s+alternos\b/i.test(t)) intervalo = '48';
  else if (/\b(?:una\s+vez|1\s+vez)\s+(?:a\s+la|por)\s+semana\b|\bsemanal(?:mente)?\b/i.test(t)) otra = 'semanal';
  else if (/\bcada\s+(?:6|seis)\s+meses\b|\bsemestral(?:mente)?\b/i.test(t)) otra = 'cada 6 meses';
  else if (/\bcada\s+(?:3|tres)\s+meses\b|\btrimestral(?:mente)?\b/i.test(t)) otra = 'cada 3 meses';
  else if (/\b(?:al|cada|por)\s+mes\b|\bmensual(?:mente)?\b/i.test(t)) otra = 'mensual';
  else if (/\b(?:dos|2)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '12';
  else if (/\b(?:tres|3)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '8';
  else if (/\b(?:cuatro|4)\s+veces\s+(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '6';
  else if (/\b(?:una\s+vez|1\s+vez)\s+(?:al|por)\s+d[ií]a\b|\bal\s+d[ií]a\b|\bdiari[oa]\b|\bcada\s+d[ií]a\b/i.test(t)) intervalo = '24';
  // Días de la semana
  const dias = diasDe(t.replace(/\bmerienda\b/gi, ''));
  if (dias.length && dias.length < 7) e.days = dias;
  // Comidas («en el desayuno», «en la cena», «por la noche»)
  if (!slots) {
    const momentos = COMIDAS_LIBRE.filter(([r]) => r.test(t)).map(([, i]) => i);
    if (momentos.length) {
      const n = dosis ? unidades(dosis) : null;
      const cant = n !== null ? n : (dosis ? null : 1);
      if (cant !== null && !prn) {
        slots = [0, 0, 0, 0, 0];
        for (const i of momentos) slots[i] = cant;
      } else if (!intervalo && !otra) {
        const nombres = ['en el desayuno', 'en la comida', 'en la merienda', 'en la cena', 'antes de dormir'];
        otra = momentos.map((i) => nombres[i]).join(' y ');
      }
      if (!intervalo && !otra && momentos.length <= 4) intervalo = ({1: '24', 2: '12', 3: '8', 4: '6'} as Record<number, string>)[momentos.length];
    }
  }
  if (slots) {
    const activos = slots.filter((x) => x > 0);
    const iguales = activos.length > 0 && activos.every((x) => x === activos[0]);
    if (!activos.length) e.doubts.push('Todas las tomas a 0: revisar.');
    if (!intervalo && !otra) {
      if (iguales && activos.length <= 4) intervalo = ({1: '24', 2: '12', 3: '8', 4: '6'} as Record<number, string>)[activos.length];
      else otra = 'pauta ' + fr[1].replace(/\s+/g, '');
    }
    if (!dosis && iguales) dosis = textoNumero(activos[0]) + ' unidad';
    if (!iguales) e.slotPauta = true;
    e.slots = slots;
  }
  // «según pauta», «según glucemias»
  const segun = t.match(/\bseg[uú]n\s+([^,.;]{0,40})/i);
  if (segun && !intervalo && !otra) {
    otra = 'según ' + segun[1].trim();
    e.doubts.push('Pauta variable («según…»): confirmar en la prescripción.');
  }
  if (!dosis && concentracion && (intervalo || otra || prn)) {
    // «Prednisona 30 mg en el desayuno»: la concentración escrita es la dosis de cada toma.
    dosis = concentracion;
  }
  if (prn) {
    const motivo = prn[1] && !/^precisa$/i.test(prn[1]) ? ' por ' + prn[1].toLowerCase() : '';
    otra = (intervalo ? 'cada ' + intervalo + ' h ' : otra ? otra + ' ' : '') + 'si precisa' + motivo;
    intervalo = 'other';
    e.slots = undefined;
    e.slotPauta = false;
  }
  if (intervalo || otra) e.freq = {interval: intervalo || 'other', other: intervalo && intervalo !== 'other' ? '' : otra};
  if (!e.freq && !e.slots) {
    const envase = /^(?:[A-ZÁÉÍÓÚÑ.\s]*\d+\s*(?:comprimidos?|c[aá]psulas?|sobres?|viales?|ampollas?|plumas?|frascos?|parches?|unidades)\b[^:]*)$/i.test(p.trim()) && !/\b(?:cada|al\s+d[ií]a|desayuno|comida|cena|noche|semanal|\d+\s*-\s*\d+\s*-\s*\d+)\b/i.test(p);
    if (p.trim() && !envase) e.doubts.push('Pauta no reconocida: «' + p.trim().slice(0, 60) + '».');
  }
  e.pauta = e.freq || e.slots ? {route: via(t, nombre), dose: dosis, frequency: e.freq ? (e.freq.other || 'cada ' + e.freq.interval + ' h') : ''} : null;
  if (e.pauta && !dosis && !e.slotPauta) e.doubts.push('Cantidad por toma no indicada: confirmar.');
}

// ---------- limpieza del nombre ----------
export function limpiarNombre(x: string): string {
  let s = String(x || '').replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(?:[-–•*·>]+|\d{1,2}\s*[.)º°-](?!\d)|[a-z]\))\s*/i, '');
  s = s.replace(/^(?:CR[ÓO]NICO|AGUDO|HABITUAL|NUEVO|SUSPENDER|SUSPENDID[OA]|RETIRAR|RETIRAD[OA]|STOP)\b\s*[:-]?\s*/i, '');
  for (let k = 0; k < 2; k++) {
    if (s.startsWith('(') && s.endsWith(')')) {
      let depth = 0, valid = true;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') depth++;
        if (s[i] === ')') { depth--; if (depth === 0 && i !== s.length - 1) { valid = false; break; } }
      }
      if (valid && depth === 0) s = s.slice(1, -1).trim();
    }
  }
  return s.replace(/[\s:;,\-–]+$/, '').trim();
}

const CABECERA = /^(?:tratamiento|medicaci[oó]n|f[aá]rmacos|prescripci[oó]n|recomendaciones|pauta|plan)\b[^0-9]{0,60}:?\s*$|^[^0-9]{2,60}:\s*$|^(?:medicamento|f[aá]rmaco|nombre)\s+(?:dosis|pauta|v[ií]a|frecuencia)/i;
const VARIOS = new RegExp('\\d\\s*(?:mg|mcg|µg|g|ui)\\b[^+]*?(?:\\+|\\by\\b|;)\\s*[A-Za-zÁÉÍÓÚÑáéíóúñ]{4,}[^0-9]*\\d+(?:[.,]\\d+)?\\s*(?:mg|mcg|µg|g|ui)\\b', 'i');

// «*** SUSPENDER TRINOMIA…»: se reconoce, pero no es tratamiento activo (queda fuera de la copia).
const SUSPENDIDO = /^\s*(?:[-–•*·>]+\s*)*(?:suspender|suspendid[oa]|retirar|retirad[oa]|stop)\b/i;
const CABECERA_SUSPENDIDO = /^[\s*·•-]*(?:tratamiento|medicaci[oó]n|f[aá]rmacos)?\s*(?:a\s+)?(?:suspender|suspendid[oa]s?|retirar|retirad[oa]s?|stop)\s*:?[\s*]*$/i;
function marcarSuspendido(e: Entrada, linea: string) {
  if (SUSPENDIDO.test(linea)) { e.suspended = true; e.doubts.push('Suspendido: no se copia.'); }
}
/** Viñetas debajo de una línea «SUSPENDER:», hasta una línea en blanco o sin viñeta: cada una se marca. */
function repartirSuspendidos(lineas: string[]): string[] {
  let dentro = false, alguna = false;
  return lineas.map((l) => {
    if (CABECERA_SUSPENDIDO.test(l)) { dentro = true; alguna = false; return ''; }
    if (!dentro || (!l && !alguna)) return l;
    if (!/^[-–•*·]\s*\S/.test(l)) { dentro = false; return l; }
    alguna = true;
    return SUSPENDIDO.test(l) ? l : l.replace(/^[-–•*·]+\s*/, '- SUSPENDER ');
  });
}

function entradaLibre(linea: string, acute: boolean): Entrada | null {
  const limpia = limpiarNombre(linea);
  if (!limpia) return null;
  const e: Entrada = {name: '', acute, pauta: null, rawPauta: '', doubts: []};
  marcarSuspendido(e, linea);
  // El nombre acaba donde empieza la pauta (después de la concentración, si la hay).
  const conc = CONCENTRACION.exec(limpia);
  let corte = -1;
  let concentracion = '';
  if (conc) {
    const esDosisInsulina = /^\d+(?:[.,]\d+)?\s*(?:ui|u)$/i.test(conc[0].trim());
    if (esDosisInsulina) {
      corte = conc.index;
    } else {
      concentracion = conc[0].trim();
      const desde = conc.index + conc[0].length;
      const p = PISTA_PAUTA.exec(limpia.slice(desde));
      if (p) {
        // «ATORVASTATINA 40 MG COMPRIMIDOS RECUBIERTOS EFG: 1 cada 24 horas»: el nombre llega hasta «:».
        const dosPuntos = limpia.indexOf(':', desde);
        corte = dosPuntos >= 0 && dosPuntos <= desde + p.index + 1 ? dosPuntos : desde + p.index;
      }
    }
  } else {
    const p = PISTA_PAUTA.exec(limpia);
    if (p && p.index > 0) corte = p.index;
  }
  const nombre = corte >= 0 ? limpia.slice(0, corte) : limpia;
  const pauta = corte >= 0 ? limpia.slice(corte).replace(/^[\s:;,\-–]+/, '') : '';
  e.name = limpiarNombre(nombre) || limpia;
  e.rawPauta = pauta;
  if (VARIOS.test(nombre + ' ' + pauta) && !/\//.test(nombre)) e.doubts.push('Parece haber varios medicamentos en una línea: sepáralos antes de copiar.');
  if (pauta) leerPautaLibre(pauta, /^\d+(?:[.,]\d+)?\s*(?:ui|u)$/i.test((conc && conc[0].trim()) || '') ? '' : normalizarConcentracion(concentracion), e, nombre);
  return e;
}

function normalizarConcentracion(c: string): string {
  return c.replace(/\s+/g, ' ').replace(/\bmicrogramos?\b|\bmcg\b/i, 'µg').replace(/\bMG\b/, 'mg').replace(/\bG\b/, 'g').replace(/\bml\b/i, 'mL').replace(/\bui\b/i, 'UI');
}

// ---------- separación en medicamentos ----------
function cortarNombreSiguiente(resto: string, conocido?: Conocido): number {
  // Devuelve dónde empieza el siguiente medicamento dentro de «frecuencia rara + nombre».
  const palabras = [...resto.matchAll(/\S+/g)];
  for (const w of palabras) {
    const desde = resto.slice(w.index);
    if (/^(?:CR[ÓO]NICO|AGUDO)\b|^\(/i.test(desde)) return w.index;
    if (conocido && w.index > 0 && conocido(desde)) return w.index;
  }
  return -1;
}

function leerEstructurado(linea: string, conocido: Conocido | undefined, out: Entrada[]) {
  const ms = [...linea.matchAll(INICIO_EST)];
  let cursor = 0;
  let pendiente = '';
  for (let k = 0; k < ms.length; k++) {
    const m = ms[k];
    const ini = m.index + m[1].length;
    const nombreBruto = pendiente + linea.slice(cursor, ini);
    pendiente = '';
    const e: Entrada = {name: limpiarNombre(nombreBruto), acute: /^\s*AGUDO\b/i.test(nombreBruto.replace(/^[^A-Za-z(]+/, '')), pauta: null, rawPauta: '', doubts: []};
    marcarSuspendido(e, nombreBruto);
    if (!e.name) { e.name = 'Pauta sin medicamento identificado'; e.doubts.push('Pauta sin nombre de medicamento delante.'); }
    const finInicio = m.index + m[0].length;
    const limite = k + 1 < ms.length ? ms[k + 1].index + ms[k + 1][1].length : linea.length;
    const resto = linea.slice(finInicio, limite);
    const f = FREC_EST.exec(resto);
    let frecuencia = '';
    let fin: number;
    if (f) {
      frecuencia = f[0];
      fin = finInicio + f[0].length;
      // Duración o comentario pegado («DURANTE 7 DIAS», «HASTA 15/12»).
      const extra = linea.slice(fin, limite).match(/^\s*(?:,\s*)?((?:DURANTE|HASTA|X)\s+[^,]*?(?:D[IÍ]AS?|SEMANAS?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?))(?=\s|$)/i);
      if (extra) fin += extra[0].length;
    } else {
      // Frecuencia desconocida: se corta antes del siguiente medicamento si se reconoce.
      const corte = k + 1 < ms.length ? cortarNombreSiguiente(resto, conocido) : -1;
      if (k + 1 < ms.length && corte < 0) {
        frecuencia = '';
        fin = finInicio;
        e.doubts.push('Frecuencia no reconocida y pegada al siguiente medicamento: revisar ambos.');
      } else {
        frecuencia = (corte >= 0 ? resto.slice(0, corte) : resto).trim();
        fin = finInicio + (corte >= 0 ? corte : resto.length);
        e.doubts.push('Frecuencia no reconocida: «' + frecuencia.slice(0, 40) + '».');
      }
    }
    let dosis = m[3].trim().replace(/(\d+)\s*\/\s*(\d+)/, (_, a, b) => textoNumero(Number(a) / Number(b)));
    // Insulina en mL («SC,0,22 ML» con «100 U/ML»): se pasa a unidades (22 UI).
    const ml = dosis.match(/^(\d+(?:[.,]\d+)?)\s*ML$/i), uml = nombreBruto.match(/(\d+)\s*(?:U|UI|UNIDADES)\s*\/\s*ML\b/i);
    if (ml && uml) { const ui = Math.round(numero(ml[1]) * Number(uml[1])); if (ui > 0 && ui < 300) dosis = ui + ' UI'; }
    e.pauta = {route: m[2].toUpperCase().replace(/^INH$/, 'IN'), dose: dosis, frequency: frecuencia.trim()};
    e.rawPauta = linea.slice(m.index + m[1].length, fin).trim();
    if (frecuencia) frecuenciaEstructurada(frecuencia, dosis, e);
    if (/^\d+\s*-\s*\d+/.test(m[3].trim())) e.doubts.push('Dosis en intervalo («' + m[3].trim() + '»): confirmar.');
    out.push(e);
    cursor = fin;
  }
  const sobra = linea.slice(cursor).trim();
  if (sobra) {
    const e = entradaLibre(sobra, /^\s*AGUDO\b/i.test(sobra));
    if (e) out.push(e);
  }
}

export function leer(texto: string, conocido?: Conocido): Lectura {
  // «@0L@» separa columnas si lo sigue la pauta («NOMBRE<tab>@0L@<tab>VO,1 C/U,C24H», copia real de Javier);
  // en el resto de casos separa líneas.
  const base = String(texto || '').replace(/ /g, ' ').replace(new RegExp('[ \\t]*@0L@[ \\t]*(?=' + VIAS + '\\s*,)', 'gi'), ' ').replace(/@0L@/gi, '\n').replace(/\r/g, '').replace(/\t+/g, ' ');
  const lineas = repartirSuspendidos(base.split('\n').map((l) => l.trim())).filter(Boolean);
  let ignoradas = 0;
  const utiles: string[] = [];
  for (const l of lineas) {
    if (PERSONAL.test(l)) { ignoradas++; continue; }
    utiles.push(l);
  }
  const out: Entrada[] = [];
  let estructurado = false;
  let libres = 0;
  // Lista en una sola línea separada por guiones («- MASTICAL … -ARANESP … -seguril 40: 1-0-0»):
  // se corta en « -» cuando detrás viene un medicamento conocido o una marca en mayúsculas.
  const trozos: string[] = [];
  for (const l of utiles) {
    INICIO_EST.lastIndex = 0;
    const cortes = [...l.matchAll(/(?:^|\s)-\s*(?=[A-Za-zÁÉÍÓÚÑáéíóúñ])/g)].map((m) => m.index)
      .filter((i) => { const d = l.slice(i).replace(/^\s*-\s*/, ''); return /^[A-ZÁÉÍÓÚÑ]{4,}\b/.test(d) || !!(conocido && conocido(d)); });
    if (cortes.length < 2 || INICIO_EST.test(l)) { trozos.push(l); continue; }
    let desde = 0;
    for (const c of cortes) { if (c > desde) trozos.push(l.slice(desde, c)); desde = c; }
    trozos.push(l.slice(desde));
  }
  // «NOVORAPID y TOUJEO : según pauta» y «adiro 100: 0-0-1 NOVORAPID…»: dos medicamentos.
  for (let i = 0; i < trozos.length; i++) {
    const t = trozos[i];
    const tras = [...t.matchAll(/\b\d+(?:[.,]\d+)?\s*-\s*\d+(?:[.,]\d+)?\s*-\s*\d+(?:[.,]\d+)?\.?\s+(?=\S)/g)]
      .map((m) => m.index + m[0].length).find((k) => conocido && conocido(t.slice(k)));
    if (tras) { trozos.splice(i, 1, t.slice(0, tras), t.slice(tras)); continue; }
    const yy = t.match(/^\s*-?\s*([^:\d]+?)\s+y\s+([^:\d]+?)\s*:\s*(.+)$/i);
    if (yy && conocido && conocido(yy[1].trim()) && conocido(yy[2].trim())) trozos.splice(i, 1, yy[1] + ': ' + yy[3], yy[2] + ': ' + yy[3]);
  }
  for (const l0 of trozos) {
    // Coletillas de la lista («RESTO IGUAL:», «, IGUAL.»).
    const l = l0.replace(/[.,;]?\s*(?:RESTO\s+)?IGUAL\s*[:.]?\s*$/i, '').trim();
    if (!l) continue;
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
    if (e) { out.push(e); libres++; }
  }
  const formato = !estructurado ? 'texto libre' : libres ? 'mixto' : 'estructurado (vía, dosis, frecuencia)';
  INICIO_EST.lastIndex = 0;
  return {entradas: out, ignoradas, formato};
}
