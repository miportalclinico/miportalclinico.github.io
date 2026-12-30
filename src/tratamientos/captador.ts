/* Captador de tratamientos: separa un texto pegado en medicamentos y lee la
 * pauta de cada uno (vía, cantidad, frecuencia, franjas del día).
 * Reglas:
 *  - Nunca se pega un medicamento con el siguiente: si la pauta no se entiende,
 *    se corta igualmente y se marca «revisar».
 *  - Lo dudoso no se adivina: se deja tal cual y se añade una duda.
 *  - Las líneas con datos del paciente se quitan sin mostrar su contenido.
 * Sin lookbehind en las expresiones regulares (Safari antiguo). */

import {ajustar, pautaLibre, reconocer} from './insulinas';
import type {Insulina} from './insulinas';
import {intervaloLargo, unificarEstructurado, unificarPeriodos} from './periodos';
import {filaTabla, juntarPautas, normalizar, sinComentarios} from './normalizar';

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
  texto?: string;        // pauta que cambia (descendente, dosis según el día): se copia tal cual
  insulina?: Insulina;
  diaMes?: number;       // «el día 5 de cada mes»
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
const NUM_EST = '(?:\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+(?:[.,]\\d+)?)?|½|¼|¾)';
const DOSIS_EST = '([<>]?\\s*' + NUM_EST + '(?:\\s*-\\s*' + NUM + ')?\\s*' + UNIDAD_EST + ')';
const INICIO_EST = new RegExp('(^|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])(' + VIAS + ')\\s*,\\s*' + DOSIS_EST + '\\s*,\\s*', 'gi');
const DIA = '(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADOS?|DOMINGOS?|L|M|X|J|V|S|D)';
const DIA_LARGO = '(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADOS?|DOMINGOS?)';
const LISTA_DIAS = DIA_LARGO + '(?:\\s*(?:,|\\by\\b|\\be\\b)?\\s*(?:(?:los|el)\\s+)?' + DIA_LARGO + ')*';
const COMIDA_EST = '(?:DE|DES|CO|ME|CE|NO|AC|DO)';
const MOTIVOS = '(?:precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)';
const MOTIVO_PRN = new RegExp('\\bsi\\s+(' + MOTIVOS + '(?:\\s*(?:,|/|\\bo\\b|\\by\\b)\\s*' + MOTIVOS + ')*)\\b', 'i');
const PRN_EST = '(?:A\\s*DEMANDA|S\\s*\\/\\s*P|SI\\s+' + MOTIVOS + '|PRN)';
const FREC_EST = new RegExp('^(?:'
  + '(?:C|CADA)\\s*\\d+\\s*-\\s*\\d+\\s*H(?:ORAS?)?\\b|C\\s*\\d+\\s*(?:H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)\\b'
  + '|CADA\\s+\\d+\\s*(?:H(?:ORAS?)?|D[IÍ]AS?)\\b'
  + '|CADA\\s+\\d+\\s+MESES\\b'
  + '|C\\s*\\d+(?=\\s*$)'
  + '|' + COMIDA_EST + '(?:\\s*[-\\/]\\s*' + COMIDA_EST + ')*\\b'
  + '|' + DIA_LARGO + '(?:\\s*(?:,|Y|-)?\\s*' + DIA_LARGO + ')*\\b'
  + '|' + PRN_EST
  + '|(?:EN\\s+)?AYUNAS\\b|SEG[UÚ]N\\s+(?:INR|PAUTA|GLUCEMIAS?|CONTROLES?|HEMATOLOG[IÍ]A|NIVELES|TOLERANCIA|DOLOR)\\b'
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

/** Días de una pauta libre: entiende «de lunes a viernes» y «salvo jueves y domingos». */
function diasPauta(t: string): number[] {
  const s = t.replace(new RegExp('(' + DIA_LARGO + ')\\s+a\\s+(' + DIA_LARGO + ')', 'gi'), (_, a, b) => {
    const [i] = diasDe(a), [j] = diasDe(b), out: string[] = [];
    for (let k = i; ; k = (k + 1) % 7) { out.push(NOMBRE_DIA[k]); if (k === j) break; }
    return out.join(' ');
  });
  const no = s.match(new RegExp('\\b(?:salvo|excepto|menos)\\s+(?:(?:los|el)\\s+)?' + LISTA_DIAS, 'i'));
  if (!no) return diasDe(s);
  const fuera = diasDe(no[0]), dentro = diasDe(s.replace(no[0], ' '));
  return (dentro.length ? dentro : [0, 1, 2, 3, 4, 5, 6]).filter((d) => !fuera.includes(d));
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
  const rango = t.match(/^(?:C|CADA)\s*(\d+)\s*-\s*(\d+)\s*H/);
  const meses = t.match(/^CADA\s+(\d+)\s+MESES/);
  let m = meses || rango ? null : t.match(/^(?:C|CADA)\s*(\d+)\s*(H(?:ORAS?)?|D(?:[IÍ]AS?)?|SEM(?:ANAS?)?)?\b/);
  if (rango) e.freq = {interval: 'other', other: 'cada ' + rango[1] + '-' + rango[2] + ' h'};
  else if (/^(?:EN\s+)?AYUNAS/.test(t)) {
    const n = unidades(dosis);
    e.freq = n === null ? {interval: 'other', other: 'en ayunas'} : {interval: '24', other: ''};
    if (n !== null) e.slots = [n, 0, 0, 0, 0];
  } else if (/^SEG[UÚ]N/.test(t)) {
    e.freq = {interval: 'other', other: t.toLowerCase().replace('inr', 'INR')};
    e.doubts.push('Pauta variable («según…»): confirmar en la prescripción.');
  } else if (m && m[2]) {
    const n = Number(m[1]);
    const u = m[2][0];
    let h = u === 'H' ? n : u === 'D' ? n * 24 : n * 168;
    const largo = u === 'D' && n < 3 ? '' : intervaloLargo(h, u === 'D');
    if (largo) e.freq = {interval: 'other', other: largo};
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
      e.freq = {interval: 'other', other: ('en ' + Array.from(new Set(franjas)).map((s) => nombres[s]).join(', ').replace(/, ([^,]*)$/, ' y $1')).replace(/^en antes/, 'antes')};
    }
  } else if (new RegExp('^' + DIA_LARGO, 'i').test(t)) {
    const d = diasDe(t);
    e.days = d;
    // Un solo día de la semana es una pauta semanal.
    e.freq = d.length === 1 ? {interval: 'other', other: 'semanal'} : {interval: '24', other: ''};
    if (!d.length) e.doubts.push('Días de la semana no reconocidos.');
  } else if (meses) e.freq = {interval: 'other', other: 'cada ' + meses[1] + ' meses'};
  else if (/^BISEMANAL/.test(t)) e.freq = {interval: 'other', other: 'bisemanal'};
  else if (/^SEMANAL/.test(t)) e.freq = {interval: 'other', other: 'semanal'};
  else if (/^MENSUAL/.test(t)) e.freq = {interval: 'other', other: 'mensual'};
  else if (/^TRIMESTRAL/.test(t)) e.freq = {interval: 'other', other: 'cada 3 meses'};
  else if (/^SEMESTRAL/.test(t)) e.freq = {interval: 'other', other: 'cada 6 meses'};
  else if (/^ANUAL/.test(t)) e.freq = {interval: 'other', other: 'anual'};
  else if (/^DIARI/.test(t)) e.freq = {interval: '24', other: ''};
  else if (/^D[IÍ]AS\s+ALTERNOS/.test(t)) e.freq = {interval: '48', other: ''};
  else if (/^(?:[UÚ]NICA|DOSIS)/.test(t)) e.freq = {interval: 'other', other: 'dosis única'};
  if (prn) {
    const base = !e.freq ? '' : e.freq.interval !== 'other' ? 'cada ' + e.freq.interval + ' h ' : rango ? e.freq.other + ' ' : '';
    const motivo = (MOTIVO_PRN.exec(t) || [])[1];
    e.freq = {interval: 'other', other: base + (motivo && !/^precisa$/i.test(motivo) ? 'si precisa por ' + motivo.toLowerCase() : 'a demanda')};
    e.slots = undefined;
  }
}

// ---------- texto libre: «Enalapril 10 mg 1-0-1», «cada 8 horas si dolor» ----------
const FRACCION = '(?:\\d+(?:[.,]\\d+)?(?:\\/\\d)?|½|¼|¾)';
const FRANJAS_LIBRE = new RegExp('(?:^|[\\s:(])(' + FRACCION + '(?:\\s*-\\s*' + FRACCION + '){2,3})(?=$|[\\s,.;)])');
const CANTIDAD = new RegExp('(?:^|[\\s:(])(\\d\\s*(?:-|\\ba\\b|\\bo\\b)\\s*\\d(?=\\s*(?:comp|cp|c[aá]p|past|sob|inh|puls|puff|got|amp))|' + NUM + '|medio|media|una?|dos|tres|cuatro)\\s*(comprimidos?|comp\\.?|cps?\\.?|c[aá]psulas?|caps?\\.?|pastillas?|sobres?|inhalaciones?|inh\\.?|pulsaciones?|puffs?|gotas?|ui|unidades?|ampollas?|vial(?:es)?|parches?|aplicaciones?|plumas?|mg|mcg|µg|g|ml)(?=$|[\\s,.;)]|\\/\\s*\\d+\\s*h)', 'i');
const PISTA_PAUTA = new RegExp('(?:'
  + ':|(?:^|\\s)\\d\\s*(?:-|a|o)\\s*\\d\\s*(?:comp|c[aá]ps|past|sobr|inh|puls|puff|gotas|amp)|(?:^|\\s)(?:x\\s*)?\\d+\\s*(?:d[ií]as|semanas)\\b|\\bpor\\s+las\\s+(?:mañana|noche|tarde)s\\b'
  + '|(?:^|[\\s(])' + FRACCION + '\\s*-\\s*' + FRACCION + '\\s*-'
  + '|\\brepetir\\b|\\ba\\s+las?\\s+\\d|(?:^|\\s)\\d{1,2}\\s*h\\s*-\\s*\\d'
  + '|\\bcada\\b|\\bc\\/\\s*\\d|(?:^|\\s)\\/\\s*\\d+\\s*h'
  + '|(?:^|\\s)(?:' + NUM + '|medio|media|una?|dos|tres)\\s*(?:comprimidos?|comp\\b|cps?\\b|c[aá]psulas?|caps?\\b|pastillas?|sobres?|inhalaciones?|inh\\b|pulsaciones?|puffs?|gotas?|unidades?|ampollas?|vial(?:es)?|parches?|aplicaciones?)'
  + '|\\ben\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|ayunas)'
  + '|\\b(?:con|tras|despu[eé]s\\s+de|antes\\s+de)l?\\s+(?:el\\s+|la\\s+)?(?:desayuno|comida|almuerzo|merienda|cena|acostarse|dormir)'
  + '|\\b(?:por|de)\\s+la\\s+(?:mañana|manana|noche|tarde)|\\bal\\s+(?:acostarse|d[ií]a|levantarse)|\\bnoche\\b'
  + '|\\bsi\\s+(?:precisa|dolor|fiebre|insomnio|disnea|ansiedad|n[aá]useas|agitaci[oó]n|v[oó]mitos|estreñimiento|tos|prurito|crisis)|\\bs\\/p\\b|\\ba\\s+demanda\\b|\\bprn\\b'
  + '|\\bseg[uú]n\\b|\\bd[ií]as\\s+alternos\\b|\\b(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)\\b'
  + '|\\btodos\\s+los\\s+d[ií]as\\b|\\b(?:salvo|excepto|menos)\\s'
  + '|\\bdiari[oa]\\b|\\b(?:semanal|mensual|bisemanal|trimestral|semestral|anual)(?:mente)?\\b|\\b(?:al|por)\\s+año\\b|\\b(?:una|1|dos|2|tres|3|cuatro|4)\\s+veces?\\b|\\bdurante\\b|\\bvo\\b|\\bv[ií]a\\s+oral\\b|\\bsc\\b'
  + ')', 'i');
// Concentración en el nombre (20 mg, 875/125 mg, 100 UI/ml, 25 mcg/h).
const CONCENTRACION = new RegExp('\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+(?:[.,]\\d+)?)*\\s*(?:microgramos?|mcg|µg|mg|g|ui|u|ml|%)(?:\\s*\\/\\s*(?:(?:\\d+\\s*)?ml|h|pulsaci[oó]n|dosis|inhalaci[oó]n|g))?(?=$|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9])', 'i');

const COMIDAS_LIBRE: [RegExp, number][] = [
  [/\b(?:desayuno|ayunas|por la ma[nñ]ana|de la ma[nñ]ana|al levantarse)\b/i, 0],
  [/\b(?:comida|almuerzo|mediod[ií]a)\b/i, 1],
  [/\bmerienda\b/i, 2],
  [/\bcena\b/i, 3],
  [/\b(?:noche|acostarse|dormir)\b/i, 4],
];

// ---------- pautas que cambian, tomas desiguales y máximo diario ----------
const CANT = '(?:' + NUM + '|medio|media|un[ao]?|dos|tres|cuatro)';
const UNID_TOMA = '(?:comprimidos?|comp\\.?|cps?\\.?|c[aá]psulas?|caps?\\.?|pastillas?|sobres?|ui|unidades?|gotas?|inhalaciones?|puffs?)';
const MASA = '\\d+(?:[.,]\\d+)?\\s*(?:mg|mcg|µg|microgramos?)\\b';
const CAMBIO = /\b(?:luego|posteriormente|a\s+continuaci[oó]n|seguid[oa]s?\s+de|reducir|reduciendo|bajar|bajando|disminuir|descendente|(?:hasta|y)\s+(?:suspender|retirar|parar))\b|\bdespu[eé]s\b(?!\s+de)/i;
const TRAMOS = new RegExp('(?:' + CANT + '\\s*(?:mg|mcg|µg|' + UNID_TOMA + ')[^,;]*?\\b\\d+\\s*(?:d[ií]as|semanas)[^,;]*(?:[,;]|\\by\\b)?\\s*){2}', 'i');
const DOSIS_DIA = new RegExp('(?:^|[\\s,;(])' + CANT + '\\s*(?:(?:mg|mcg|µg|' + UNID_TOMA + ')\\s*)?(?:(?:de|los|el)\\s+)*' + DIA_LARGO, 'gi');
const MAXIMO = new RegExp('[\\s,;(]*(?:con\\s+un\\s+|dosis\\s+)?m[aá]x(?:im[oa]|\\.)?\\s*(?:de\\s+)?(' + CANT + '\\s*(?:g\\b|mg\\b|' + UNID_TOMA + ')?)\\s*(?:(?:veces\\s+)?(?:al|por)\\s+d[ií]a|\\/\\s*d[ií]a|diari[oa]s|(?:cada|en|\\/)\\s*24\\s*h(?:oras)?)\\)?', 'i');

// Horas del reloj: «a las 22 h», «a las 8, 12, 16 y 20 h», «a las 9 de la noche», «7-11-15-19 h».
const HORA = '(?:[01]?\\d|2[0-4])(?:[:.][0-5]\\d)?(?![\\d.,:]*\\d)(?:\\s*h(?:oras?|rs?)?\\b\\.?)?(?!\\s*(?:\\/|comp|c[aá]ps|cps?\\b|past|sobre|unid|ui\\b|mg|mcg|µg|ml|g\\b|gotas|puff|inh|puls|d[ií]as))';
const FRANJA_DIA = '(?:\\s*de\\s+la\\s+(?:ma[nñ]ana|tarde|noche|madrugada))';
const UNA_HORA = HORA + FRANJA_DIA + '?';
const A_LAS = new RegExp('\\ba\\s+las?\\s+(' + UNA_HORA + '(?:\\s*(?:,\\s*y?|\\by\\b|-|\\/)\\s*(?:a\\s+las?\\s+)?' + UNA_HORA + ')*)(?!\\s*(?:h(?:oras?|rs?)?\\b\\.?)?\\s*(?:del?|desde|tras|despu[eé]s)\\b)', 'i');
const HORAS_GUION = new RegExp('(?:^|[\\s:(])(' + HORA + '(?:\\s*-\\s*' + HORA + ')+)(?=$|[\\s,.;)])', 'i');
/** Horas escritas en la pauta, para copiarlas tal cual. Null si no hay o no están en orden. */
function horasReloj(t: string): { texto: string; n: number; quitar: string } | null {
  let m = A_LAS.exec(t);
  // Sin «a las», solo si lleva la «h»: «1-0-1» son comprimidos.
  if (!m) { m = HORAS_GUION.exec(t); if (!m || !/h(?:oras?|rs?)?\.?\s*$/i.test(m[1])) return null; }
  if (/\b(?:repetir|pasadas|cada)\s*$/i.test(t.slice(0, m.index))) return null;
  const horas = [...m[1].matchAll(new RegExp('(\\d{1,2})(?:[:.](\\d{2}))?[^\\d]*', 'g'))].map((x) => {
    const h = Number(x[1]), tarde = /tarde|noche/i.test(x[0]) && h < 12;
    return [tarde ? h + 12 : h, x[2] && x[2] !== '00' ? ':' + x[2] : ''] as [number, string];
  });
  if (horas.some(([h], i) => i > 0 && h <= horas[i - 1][0]) || horas.length > 1 && horas[horas.length - 1][0] < 5) return null;
  const v = horas.map(([h, min]) => h + min);
  return {texto: (v.length === 1 && v[0] === '1' ? 'a la ' : 'a las ') + (v.length > 1 ? v.slice(0, -1).join(', ') + ' y ' + v[v.length - 1] : v[0]) + ' h', n: v.length, quitar: m[1] === m[0] || /^a\s/i.test(m[0]) ? m[0] : m[1]};
}
// «2 comp a las 8 h y 1 comp a las 20 h»: cada hora con su cantidad.
const TOMA_HORA = new RegExp('(?:^|[\\s,;(])' + CANT + '\\s*(?:mg|mcg|µg|' + UNID_TOMA + ')?\\s+a\\s+las?\\s+\\d', 'gi');

/** «30 mg 5 días, luego 20 mg…», «88 mcg de lunes a viernes, 100 mcg sábado»: no cabe en unas franjas fijas. */
function cambia(p: string, concentracion: string): boolean {
  if (CAMBIO.test(p) || TRAMOS.test((concentracion ? concentracion + ' ' : '') + p)) return /\d/.test(p);
  if ((p.match(DOSIS_DIA) || []).length > 1 || (p.match(TOMA_HORA) || []).length > 1) return true;
  const dias = diasDe(p).length > 0;
  return dias && !!concentracion && [...p.matchAll(new RegExp(MASA, 'gi'))].some((m) => sinEsp(m[0]) !== sinEsp(concentracion));
}
const sinEsp = (s: string) => normalizarConcentracion(s).replace(/\s/g, '').toLowerCase();

const MOMENTO = '(desayun[oa]r?|ayunas|(?:por\\s+la\\s+)?ma[nñ]ana|comida|comer|almuerzo|mediod[ií]a|merienda|cenar?|(?:por\\s+la\\s+)?noche|acostarse|dormir)';
const TOMA = new RegExp('(?:(?:^|[\\s,;(])(' + CANT + ')\\s*(?:' + UNID_TOMA + ')?\\s+(?:(?:en|con|por|al?|antes\\s+de|despu[eé]s\\s+de|tras)\\s+)?(?:(?:el|la)\\s+)?)?' + MOMENTO + '(?=$|[^a-záéíóúñ])', 'gi');
/** «2 comp desayuno y 1 comida» → una cantidad por toma. Null si no hay cantidades distintas o algo no cuadra. */
function tomasDesiguales(t: string): number[] | null {
  const out = [0, 0, 0, 0, 0];
  let n = NaN;
  const vistas = new Set<number>();
  for (const m of t.matchAll(TOMA)) {
    if (m[1]) { n = numero(m[1]); vistas.add(n); }
    const w = sinAcentos(m[2].toLowerCase());
    const i = /desayun|ayunas|ma[nñ]ana/.test(w) ? 0 : /comida|comer|almuerzo|mediodia/.test(w) ? 1 : /merienda/.test(w) ? 2 : /cena/.test(w) ? 3 : 4;
    if (!(n >= 0) || out[i]) return null;
    out[i] = n;
  }
  return vistas.size > 1 ? out : null;
}
function textoTomas(s: number[]): string {
  return (s[2] ? s.slice(0, 4) : s[4] ? [s[0], s[1], s[3], s[4]] : [s[0], s[1], s[3]]).map(textoNumero).join('-');
}

const FRACCION_SUELTA = /(?:^|[\s,(])(1\/[24]|½|¼|medi[oa])\s+(?=(?:al|cada)\b|c\/)/i;
// Lo que el captador sí entiende; lo que quede de la pauta se avisa, para no perderlo en silencio.
const ENTENDIDO = [
  FRANJAS_LIBRE, CANTIDAD, FRACCION_SUELTA, /\b(?:cada|c\/)\s*\d+\s*(?:-|a|o)\s*\d+\s*h(?:oras?)?\b/i, /(?:^|\s)(?:1|una?)\s+(?=cada\b)/i, /(?:\b(?:cada|c\/)|\/)\s*(?:\d+\s*)?(?:h(?:oras?)?|d[ií]as?|semanas?|mes(?:es)?|noches?)\b/i,
  /\bcada\s+(?:tres|seis)\s+meses\b/i, new RegExp('(?:^|\\s)' + CANT + '\\s+(?:vez|veces)\\b', 'i'),
  /(?:^|\s)(?:una?|[1-4]|dos|tres|cuatro)?\s*(?:al?|por)\s+(?:la\s+)?(?:d[ií]a|mes|semana)\b/i,
  /\b(?:diari|semanal|mensual|trimestral|semestral|anual)[a-z]*/i, /\bd[ií]as\s+alternos\b|\btodos\s+los\s+d[ií]as\b/i,
  new RegExp('\\b(?:salvo|excepto|menos)\\s+(?=(?:(?:los|el)\\s+)?' + DIA_LARGO + ')', 'i'), new RegExp('\\b' + DIA_LARGO + '\\b', 'i'),
  new RegExp('(?:(?:^|[\\s,;(])' + CANT + '\\s+(?:(?:en|con|al?)\\s+)?(?:(?:el|la)\\s+)?)?' + MOMENTO + '(?=$|[^a-záéíóúñ])', 'i'), /\b(?:levantarse|tarde)\b/i,
  MOTIVO_PRN, /\b(?:s\/p|a\s+demanda|prn)\b/i, /\bseg[uú]n\b[^,.;]*/i,
  /\b(?:v[ií]a|oral|vo|sc|iv|im|inh|inhalad[oa]|subcut[aá]ne[ao]|intravenos[ao]|intramuscular|t[oó]pic[ao]|sublingual)\b/i,
];
const RELLENO = /\b(?:efg|recubiert[oa]s?|gastrorresistentes?|dur[ao]s?|bland[ao]s?|bucodispersables?|efervescentes?|orales|pel[ií]cula|liberaci[oó]n|prolongada|modificada|retard|soluci[oó]n|inyectables?|precargad[ao]s?|jeringas?|plumas?|colirio|crema|pomada|parches?|transd[eé]rmicos?|polvo|para|inhalaci[oó]n|tomar|tomas?|administrar|aplicar|poner|antes|despu[eé]s|junto|ambos|ojos?|cada|dosis|comprimidos?|comp|c[aá]psulas?|sobres?|igual|desde|hace|tras|horas?)\b/gi;
function sinInterpretar(p: string): string {
  let s = ' ' + p + ' ';
  for (const r of ENTENDIDO) for (let k = 0; k < 12 && r.test(s); k++) s = s.replace(r, ' ¦ ');
  return s.split('¦').map((x) => x.replace(/^[\s,.;:()\-–]+|[\s,.;:()\-–]+$/g, ''))
    .filter((x) => { const y = x.replace(RELLENO, ' '); return /\d/.test(y) || /\b(?:altern|hasta|suspend|retir|aument|sub[ei]|doble|mitad|excepto|salvo|menos)/i.test(y); }).join(' … ');
}

function dosisLibre(cant: string, unidad: string): string {
  const entre = /^(\d)\D+(\d)$/.exec(cant);
  if (entre && !/^\d[.,/]/.test(cant)) return entre[1] + '-' + dosisLibre(entre[2], unidad).replace(/unidad$/, 'unidades');
  // «25.000 UI» son veinticinco mil.
  const n = numero(/^ui$/i.test(unidad) ? cant.replace(/^(\d{1,3})\.(\d{3})$/, '$1$2') : cant);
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
  if (/\bparches?\b|transd[eé]rmic|\b(?:mcg|µg)\s*\/\s*h\b/i.test(todo)) return 'TD';
  if (/\bcolirio\b|\bgel\b|\bcrema\b|\bpomada\b|\bsupositorio|\benema\b|\bnebuliz/i.test(todo)) return '';
  return 'VO';
}

function leerPautaLibre(p: string, concentracion: string, e: Entrada, nombre = '') {
  if (cambia(p, concentracion)) {
    // Con mg distintos en cada tramo, la concentración del nombre es la dosis del primero.
    const deMasa = !!concentracion && new RegExp(MASA, 'i').test(p) && !/\b(?:comp|c[aá]ps)/i.test(p);
    if (deMasa) e.name = e.name.replace(CONCENTRACION, '').trim();
    e.texto = ((deMasa ? concentracion : '') + (deMasa && !/^\//.test(p) ? ' ' : '') + p).replace(/\s+/g, ' ').replace(/\bmcg\b/gi, 'µg').replace(/[\s.]+$/, '');
    e.freq = {interval: 'other', other: 'pauta variable'};
    e.slotPauta = true;
    e.pauta = {route: via(' ' + p + ' ', nombre), dose: '', frequency: 'pauta variable'};
    return;
  }
  // «(antes 5 mg)», «(aumentar a 5 mg si tolera)»: otra dosis, no la de ahora. Se avisa y no se lee.
  let aparte = '';
  p = p.replace(/\((?=[^()]*\d)[^()]*\b(?:antes|previ[ao]|previamente|hasta\s+ahora|aument|sub[ei]|baj|reduc|dismin|pasar\s+a|valorar|si\s+tolera)[^()]*\)/gi, (x) => { aparte = x.slice(1, -1); return ' '; });
  const tope = MAXIMO.exec(' ' + p + ' ');
  let t = tope ? (' ' + p + ' ').replace(tope[0], ' ') : ' ' + p + ' ';
  // Las horas se apartan antes de leer lo demás: «7-11-15-19 h» no son comprimidos ni «9 de la noche» una franja.
  const horas = horasReloj(t), conHoras = t;
  if (horas) t = t.replace(horas.quitar, ' ');
  // Parche de «50 mcg/24 h»: eso es lo que libera, no cada cuánto se cambia (salvo los que se cambian a diario).
  if (/^\s*\/\s*24\s*h/i.test(t) && /\bparches?\b|transd[eé]rmic/i.test(nombre + t) && !/rivastigmina|exelon|prometax|rotigotina|neupro|nitro|nicotin/i.test(nombre)) t = t.replace(/\/\s*24\s*h(?:oras?)?/i, ' ');
  const maximo = tope ? 'máximo ' + tope[1].trim() + ' al día' : '';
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
  const desiguales = !fr && !prn ? tomasDesiguales(t) : null;
  if (desiguales) slots = desiguales;
  // Cantidad por toma
  let dosis = '';
  let c = CANTIDAD.exec(fr ? t.replace(fr[1], ' ') : t);
  // «Bisoprolol 2,5 mg 1-0-0 aumentar a 5 mg»: la dosis ya está dicha con el nombre y las tomas.
  if (c && fr && concentracion && /^(?:mg|mcg|µg|g)$/i.test(c[2]) && sinEsp(c[1] + c[2]) !== sinEsp(concentracion)) { aparte = aparte || c[1] + ' ' + c[2]; c = null; }
  if (c && !desiguales) dosis = dosisLibre(c[1], c[2]);
  // «1/2 al día», «medio cada 12 h»: fracción sin decir la forma.
  const parte = !dosis && !slots ? FRACCION_SUELTA.exec(t) : null;
  if (parte) dosis = textoNumero(numero(parte[1])) + ' unidad';
  // Frecuencia explícita
  let intervalo = '';
  let otra = '';
  const rango = t.match(/\b(?:cada|c\/)\s*(\d+)\s*(?:-|a|o)\s*(\d+)\s*h/i);
  let m = rango ? null : t.match(/\b(?:cada|c\/)\s*(\d+)\s*(h(?:oras?)?|d[ií]as?|semanas?)\b/i) || t.match(/\/\s*(\d+)\s*(h(?:oras?)?)\b/i);
  if (rango) otra = 'cada ' + rango[1] + '-' + rango[2] + ' h';
  else if (m) {
    const n = Number(m[1]);
    const u = m[2][0].toLowerCase();
    const h = u === 'h' ? n : u === 'd' ? n * 24 : n * 168;
    const largo = u === 'd' && n < 3 ? '' : intervaloLargo(h, u === 'd');
    if (largo) otra = largo;
    else intervalo = String(h);
  } else if (/\bd[ií]as\s+alternos\b/i.test(t)) intervalo = '48';
  else if ((m = t.match(/\b(\d) veces por semana\b/i))) otra = m[0].trim();
  else if ((m = t.match(/\bcada\s+(\d+)\s+meses\b/i)) && m[1] !== '1') otra = 'cada ' + m[1] + ' meses';
  else if (/\bsemanal\b/i.test(t)) otra = 'semanal';
  else if (/\bcada\s+(?:6|seis)\s+meses\b|\bsemestral(?:mente)?\b/i.test(t)) otra = 'cada 6 meses';
  else if (/\bcada\s+(?:3|tres)\s+meses\b|\btrimestral(?:mente)?\b/i.test(t)) otra = 'cada 3 meses';
  else if (/\bmensual\b/i.test(t)) otra = 'mensual';
  else if (/\bbisemanal\b/i.test(t)) otra = 'bisemanal';
  else if (/\banual(?:mente)?\b|\b(?:al|por)\s+año\b|\bcada\s+año\b/i.test(t)) otra = 'anual';
  else if (/[\s,(](?:dos|2)\s+(?:veces\s+)?(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '12';
  else if (/[\s,(](?:tres|3)\s+(?:veces\s+)?(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '8';
  else if (/[\s,(](?:cuatro|4)\s+(?:veces\s+)?(?:al|por)\s+d[ií]a\b/i.test(t)) intervalo = '6';
  else if (/\b(?:una\s+vez|1\s+vez)\s+(?:al|por)\s+d[ií]a\b|\bal\s+d[ií]a\b|\bdiari[oa]\b|\bcada\s+d[ií]a\b|\btodos\s+los\s+d[ií]as\b/i.test(t)) intervalo = '24';
  // Días de la semana
  const dias = diasPauta(t);
  if (dias.length && dias.length < 7) {
    e.days = dias;
    if (!intervalo && !otra && !slots && !prn) { if (dias.length === 1) otra = 'semanal'; else intervalo = '24'; }
  }
  if (horas) {
    // La hora manda si cuadra con la frecuencia escrita; si no («cada 8 h a las 9 h»), se avisa.
    const veces = intervalo ? 24 / Number(intervalo) : horas.n;
    if (!slots && (veces === horas.n && !otra || otra === 'semanal' && e.days)) { otra = horas.texto; intervalo = ''; }
    else t = conHoras;
  }
  // Comidas («en el desayuno», «en la cena», «por la noche»)
  if (!slots && !(horas && otra === horas.texto)) {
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
      else otra = 'pauta ' + (fr ? fr[1].replace(/\s+/g, '') : textoTomas(slots));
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
    otra = (intervalo ? 'cada ' + intervalo + ' h ' : otra ? otra + ' ' : '') + 'si precisa' + motivo + (maximo ? ', ' + maximo : '');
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
  const resto = e.pauta ? [prn ? '' : maximo, aparte, sinInterpretar(t)].filter(Boolean).join(' … ') : '';
  if (resto) e.doubts.push('No se copia: «' + resto.slice(0, 80) + '».');
  if (/^\d-\d/.test(dosis)) e.doubts.push('Dosis en intervalo («' + dosis + '»): confirmar.');
  if (e.pauta && !dosis && !e.slotPauta) e.doubts.push('Cantidad por toma no indicada: confirmar.');
}

// ---------- limpieza del nombre ----------
const QUITAR = /^(?:(?:se\s+)?(?:suspend(?:e[rn]?|emos|id[oa]s?)|retir(?:ar?|amos|ad[oa]s?)|stop|evitar|deja[rn]?\s+de\s+tomar|no\s+(?:tomar?|usar|administrar))(?![a-záéíóúñ])\s*(?:(?:el|la|los)\s+)?[:-]?\s*)+/i;
const EMPEZAR = /^(?:se\s+)?(?:inici(?:ar?|amos)|a[ñn]ad(?:ir|e|imos)|paut(?:ar?|amos)|comenzar|empezar|contin[uú](?:ar?|amos)|manten(?:er|emos)|mantiene)\s+(?:con\s+)?(?:el\s+|la\s+)?(?=[a-záéíóúñ]{4})/i;
// «Enalapril 10 mg 1-0-1 (suspendido)». «… y suspender» es el final de una pauta descendente.
const SUSPENDIDO_DETRAS = /[\s,;:.(-]+(?:suspendid[oa]|retirad[oa]|suspender|retirar|stop)\s*\)?\s*\.?$/i;
export function limpiarNombre(x: string): string {
  let s = String(x || '').replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(?:[-–•*·>]+|\d{1,2}\s*[.)º°-](?!\d)|[a-z]\))\s*/i, '');
  s = s.replace(/^(?:CR[ÓO]NICO|AGUDO|HABITUAL|NUEVO)\b\s*[:-]?\s*/i, '').replace(QUITAR, '').replace(EMPEZAR, '').replace(SUSPENDIDO_DETRAS, (x, i, t) => quitadoDetras(t) ? '' : x);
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

const CABECERA = /^(?:tratamiento|medicaci[oó]n|f[aá]rmacos|prescripci[oó]n|recomendaciones|pauta|plan)\b[^0-9]{0,60}:?\s*$|^[^0-9]{2,60}:\s*$|^(?:medicamento|f[aá]rmaco|nombre)\s+(?:dosis|pauta|desayuno|ma[nñ]ana|v[ií]a|frecuencia)/i;
const VARIOS = new RegExp('\\d\\s*(?:mg|mcg|µg|g|ui)\\b[^+]*?(?:\\+|\\by\\b|;)\\s*[A-Za-zÁÉÍÓÚÑáéíóúñ]{4,}[^0-9]*\\d+(?:[.,]\\d+)?\\s*(?:mg|mcg|µg|g|ui)\\b', 'i');

// «*** SUSPENDER TRINOMIA…»: se reconoce, pero no es tratamiento activo (queda fuera de la copia).
const SUSPENDIDO = {test: (l: string) => QUITAR.test(l.replace(/^\s*(?:[-–•*·>]+\s*|\d{1,2}[.)]\s+)*/, ''))};
const quitadoDetras = (l: string) => { const m = SUSPENDIDO_DETRAS.exec(l); return !!m && !/\b(?:y|hasta|luego|despu[eé]s|e)$/i.test(l.slice(0, m.index)) && /[a-záéíóúñ]{4}/i.test(l.slice(0, m.index)); };
const CABECERA_SUSPENDIDO = /^[\s*·•-]*(?:tratamiento|medicaci[oó]n|f[aá]rmacos)?\s*(?:a\s+)?(?:suspender|suspendid[oa]s?|retirar|retirad[oa]s?|stop)\s*:?[\s*]*$/i;
function marcarSuspendido(e: Entrada, linea: string) {
  if (SUSPENDIDO.test(linea) || quitadoDetras(linea)) { e.suspended = true; e.doubts.push('Suspendido: no se copia.'); }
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

const COLA_CON_CANTIDAD = new RegExp('\\s(?:de|los|el|' + CANT + ')\\s*$', 'i');
function entradaLibre(linea: string, acute: boolean): Entrada | null {
  const {linea: limpia, diaMes} = unificarPeriodos(limpiarNombre(linea));
  if (!limpia) return null;
  const e: Entrada = {name: '', acute, pauta: null, rawPauta: '', doubts: []};
  if (diaMes) e.diaMes = diaMes;
  marcarSuspendido(e, linea);
  const ins = reconocer(limpia);
  if (ins) {
    const {pauta, franjas, completa} = pautaLibre(limpia, ins.fin, ins.ins);
    e.name = limpiarNombre(limpia.slice(0, ins.fin));
    e.rawPauta = limpia.slice(ins.fin).trim();
    if (VARIOS.test(limpia)) e.doubts.push('Parece haber varios medicamentos en una línea: sepáralos antes de copiar.');
    if (pauta) leerPautaLibre(pauta, '', e, limpia);
    // «Subir 2 UI cada 3 días»: se copia tal cual; no es una dosis.
    if (e.texto || /\b(?:sub(?:ir|iendo)|aument|baj(?:ar|ando)|disminu|ajust)/i.test(completa)) {
      e.texto = completa;
      e.slots = undefined;
      e.doubts = e.doubts.filter((d) => !/^No se copia/.test(d));
      e.freq = {interval: 'other', other: 'pauta variable'};
      e.pauta = {route: 'SC', dose: '', frequency: 'pauta variable'};
    }
    ajustar(e, ins.ins, franjas, pauta);
    return e;
  }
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
      // «Morfina 10 mg/5 ml 5 ml cada 4 h»: los ml de detrás son la toma.
      const ml = /\/.*ml$/i.test(concentracion) ? /\s\d+(?:[.,]\d+)?\s*ml\b/i.exec(limpia.slice(desde)) : null, q = PISTA_PAUTA.exec(limpia.slice(desde));
      const p = ml && (!q || ml.index < q.index) ? ml : q;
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
  // «88 mcg de lunes a viernes», «850 mg 1 en desayuno y 2 en cena»: el «de» y el «1» son de la pauta.
  const cola = corte > 0 ? (limpia.slice(0, corte).match(conc ? COLA_CON_CANTIDAD : /\s(?:de|los|el)\s*$/i) || [''])[0] : '';
  if (cola) corte -= cola.length;
  // «Enalapril 1 al día»: el 1 es la toma; «Eutirox 88 al día», la dosis del comprimido.
  if (!cola && !conc && corte > 0 && /^(?:al|cada|c\/|\/|en|por|diari|antes|despu|con|tras|semanal|mensual|bisemanal|trimestral|semestral|anual|si|lunes|martes|mi[eé]|jueves|viernes|s[aá]bado|domingo)/i.test(limpia.slice(corte))) corte -= (/\s(?:[1-4]|1\/2|½|medi[oa]|un[ao]?|dos)\s*$/i.exec(limpia.slice(0, corte)) || [''])[0].length;
  const nombre = corte >= 0 ? limpia.slice(0, corte) : limpia;
  let pauta = corte >= 0 ? limpia.slice(corte).replace(/^[\s:;,\-–]+/, '') : '';
  // «Alendronato semanal 70 mg: 1 comprimido»: la frecuencia va en el nombre.
  if (/\bsemanal\b/i.test(nombre) && !/semana|cada|diari|\bd[ií]a|\d\s*-\s*\d/i.test(pauta)) pauta = (pauta + ' semanal').trim();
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
  linea = linea.replace(new RegExp('(,\\s*)(' + DIA_LARGO + '\\s+A\\s+' + DIA_LARGO + ')', 'gi'), (_, a, d) => a + diasPauta(d).map((i) => NOMBRE_DIA[i]).join(', '));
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
      // «ANTES DEL DESAYUNO», «EN PERFUSIÓN EXTENDIDA»: comentario de esta pauta, no otro medicamento.
      const cola = linea.slice(fin, limite), mas = /^\s*,?\s*(?:SI|ANTES|DESPU[EÉ]S|CON|SIN|EN|TRAS|SEG[UÚ]N|JUNTO|DURANTE|HASTA|POR|AL?|DILUID[OA]|MAX|M[AÁ]XIMO|\d+\s+D[IÍ]AS)\s[^()]*/i.exec(cola);
      const sigue = mas && !/[(]$/.test(mas[0]) && !(conocido && conocido(cola.trim())) ? conocido && k + 1 < ms.length && cola.length === mas[0].length ? cortarNombreSiguiente(mas[0], conocido) : mas[0].length : -1;
      let comentario = extra ? extra[1] : '';
      if (mas && sigue > 0) { comentario = (comentario + ' ' + mas[0].slice(0, sigue)).trim(); fin += sigue; }
      comentario = comentario.replace(/^[\s,]+|[\s,.;]+$/g, '');
      const motivo = MOTIVO_PRN.exec(comentario);
      if (motivo) { frecuencia += ' ' + motivo[0]; comentario = comentario.replace(motivo[0], '').trim(); }
      if (comentario) e.doubts.push('No se copia: «' + comentario.slice(0, 80) + '».');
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
    const dosis = m[3].trim().replace(/^([13])\s*\/\s*([234])(?=\s*[^\d\s.,])/, (_, a, b) => textoNumero(Number(a) / Number(b))).replace(/^(\D*(?:0?[.,])?\d.*?)(GOTA|SOBRE|AMPOLLA)S?$/i, (x, a, b) => a + (parseFloat(a) > 1 ? b + 's' : b).toLowerCase());
    e.pauta = {route: m[2].toUpperCase().replace(/^INH$/, 'IN'), dose: dosis, frequency: frecuencia.trim()};
    e.rawPauta = linea.slice(m.index + m[1].length, fin).trim();
    if (frecuencia) frecuenciaEstructurada(frecuencia, dosis, e);
    const ins = reconocer(e.name);
    if (ins) ajustar(e, ins.ins, null);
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

// Lista seguida en una línea («Omeprazol 20 mg 1-0-0, atorvastatina 40 mg 0-0-1 y bisoprolol…»).
// Se corta en coma, punto o «y» si detrás viene un medicamento conocido, o un nombre nuevo con su concentración.
const TITULO = /^\s*(?:tratamiento|medicaci[oó]n)\b[^:\d]{0,40}:\s*(?=\S)/i;
const NOMBRE_NUEVO = new RegExp('^(?!(?:luego|subir|aument|ajust|despu|posterior|seguid|reduc|baj|dismin|durante|hasta|m[aá]x|dosis|cada|comp|c[aá]ps|sobre|soluci|tomar|total|' + DIA_LARGO + '))[a-záéíóúñ][\\wáéíóúñ-]{3,}(?:\\s+[a-záéíóúñ]+){0,3}\\s+\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+(?:[.,]\\d+)?)*\\s*(?:mg|mcg|µg|g|ui)\\b', 'i');
const conPauta = (t: string) => { const c = CONCENTRACION.exec(t); return PISTA_PAUTA.test(c ? t.slice(c.index + c[0].length) : t); };
function partirLista(linea: string, conocido?: Conocido): string[] {
  const titulo = (linea.match(TITULO) || [''])[0];
  const l = (/suspend|retirad/i.test(titulo) ? 'SUSPENDER ' : '') + linea.slice(titulo.length);
  const out: string[] = [];
  let desde = 0;
  for (const m of l.matchAll(/[,;]\s*(?:y\s+)?(?=[a-záéíóúñ])|\.\s+(?=[a-záéíóúñ])|\s+[ye]\s+|\s+[/|+]\s+|\s+alternando\s+con\s+/gi)) {
    let antes = l.slice(desde, m.index);
    const sig = l.slice(m.index + m[0].length).replace(QUITAR, '').replace(EMPEZAR, '');
    // «Levodopa 100 mg + carbidopa 25 mg» es una asociación; tras una pauta completa, otro medicamento.
    if (/[/|+]/.test(m[0]) && !(conocido && conocido(sig) && conPauta(antes))) continue;
    if (/alternando/i.test(m[0])) antes += ' alternando con ' + sig.split(/[\s,]/)[0];
    if (antes.split('(').length !== antes.split(')').length || !/[a-záéíóúñ]{3}/i.test(antes)) continue;
    const y = /^\s/.test(m[0]);
    if (y && !/\d/.test(antes) || /^\W*calcio\s*$/i.test(antes)) continue;
    if (!(conocido && conocido(sig)) && (y || !NOMBRE_NUEVO.test(sig))) continue;
    out.push(antes);
    desde = m.index + m[0].length;
  }
  out.push(l.slice(desde));
  return SUSPENDIDO.test(l) ? out.map((x, i) => i ? 'SUSPENDER ' + x : x) : out;
}

export function leer(texto: string, sabido?: Conocido): Lectura {
  const conocido: Conocido = (x) => !!reconocer(x) || !!(sabido && sabido(x));
  // «@0L@» separa columnas si lo sigue la pauta («NOMBRE<tab>@0L@<tab>VO,1 C/U,C24H», copia real de Javier);
  // en el resto de casos separa líneas.
  const base = String(texto || '').replace(/ /g, ' ').replace(new RegExp('[ \\t]*@0L@[ \\t]*(?=' + VIAS + '\\s*,)', 'gi'), ' ').replace(/@0L@/gi, '\n').replace(/\r/g, '').split('\n').map((l) => normalizar(filaTabla(l).replace(/\t+/g, ' '))).join('\n');
  const lineas = juntarPautas(repartirSuspendidos(base.split('\n').map((l) => l.trim())).filter(Boolean), (l) => conPauta(l.replace(/:\s*$/, '')) || PERSONAL.test(l) || CABECERA.test(l) && !conocido(limpiarNombre(l)));
  let ignoradas = 0;
  const utiles: string[] = [];
  for (const l0 of lineas) {
    if (PERSONAL.test(l0)) { ignoradas++; continue; }
    const l = sinComentarios(l0);
    if (!l) continue;
    // «1. Omeprazol 1-0-0 2. Enalapril 1-0-1»: lista numerada seguida.
    if (/^\s*1\s*[.)]/.test(l) && !/,\s*\S+\s*,/.test(l)) {
      const partes = l.replace(/\s\d{1,2}\s*[.)]\s*(?=([a-záéíóúñ].*))/gi, (x, s) => conocido(s) ? '\n' : x).split('\n');
      if (partes.length > 1) { utiles.push(...partes); continue; }
    }
    // «Insulina rápida 4-4-4 y lenta 20 UI», «Lantus 20 UI + Novorapid 4-4-4»: una insulina por trozo.
    utiles.push(!/insulin|lantus|toujeo|tresiba|levemir|abasaglar|rapid|humalog/i.test(l) || /\bml\b/i.test(l) ? l
      : l.replace(/([,+]|\s[ye])\s+(?:la\s+)?(lenta|basal|r[aá]pida)\s+(?=\d)/gi, '$1 insulina $2 ').replace(/\s*\+\s*(?=[a-z])/gi, (x, i, todo) => reconocer(todo.slice(i + x.length)) ? ' y ' : x));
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
      leerEstructurado(unificarEstructurado(l), conocido, out);
      continue;
    }
    const sinNum = !/\d/.test(l);
    if (CABECERA.test(l) && !(conocido && conocido(limpiarNombre(l)))) continue;
    if (sinNum && /:\s*$/.test(l)) continue;
    for (const parte of partirLista(l, conocido)) {
      const e = entradaLibre(parte, /^\s*(?:[-•*·]\s*)?AGUDO\b/i.test(l));
      if (e) { out.push(e); libres++; }
    }
  }
  const formato = !estructurado ? 'texto libre' : libres ? 'mixto' : 'estructurado (vía, dosis, frecuencia)';
  INICIO_EST.lastIndex = 0;
  return {entradas: out, ignoradas, formato};
}
