/* Insulinas: nombre, marca, tipo y concentración (CIMA, 29/12/2026), y paso de mL a unidades.
 * Regla de seguridad: si las unidades no constan o la concentración es dudosa, no se inventan;
 * queda el hueco en blanco para escribirlas. */

import {redondear} from './redondeo';

export type Tipo = 'basal' | 'rapida' | 'mezcla' | 'semanal' | '';
export interface Insulina {
  nombre: string; marca: string; t: Tipo;
  conc: number[];      // UI/mL posibles: más de una = hay que elegir la pluma
  ml?: number;         // dosis escrita en mL
  donde: number[];     // tomas que le corresponden (0 desayuno, 1 comida, 2 merienda, 3 cena, 4 al acostarse)
  aviso?: string;      // se muestra mientras no haya unidades puestas
}
const G = 'Insulina glargina', D = 'Insulina degludec', A = 'Insulina aspart', L = 'Insulina lispro', N = 'Insulina NPH', R = 'Insulina regular', H = 'Insulina humana bifásica';
// Marca (o nombre genérico) como expresión sobre el texto sin acentos y en minúsculas; el grupo 1 es el número de la mezcla.
const NUM_MEZCLA = '(?:\\s*(\\d\\d)(?!\\d|\\s*(?:-|[.,]\\d|ui?\\b|u\\.|unid|ml)))?';
const TABLA: [string, string, string, Tipo, number[]][] = [
  ['lantu[sx]', 'Lantus', G, 'basal', [100]], ['tou?jeo', 'Toujeo', G, 'basal', [300]],
  ['abasa(?:gl|lg)ar', 'Abasaglar', G, 'basal', [100]], ['semglee', 'Semglee', G, 'basal', [100]], ['ondibta', 'Ondibta', G, 'basal', [100]],
  ['tresi[bv]a', 'Tresiba', D, 'basal', [100, 200]], ['le[vb]emir', 'Levemir', 'Insulina detemir', 'basal', [100]],
  ['awiqli', 'Awiqli', 'Insulina icodec', 'semanal', [700]],
  ['suliqua', 'Suliqua', G + '/lixisenatida', 'basal', [100]], ['xultophy', 'Xultophy', D + '/liraglutida', 'basal', [100]],
  ['ryzodeg', 'Ryzodeg', D + '/insulina aspart', 'mezcla', [100]],
  ['humalog[\\s-]*mix' + NUM_MEZCLA, 'Humalog Mix', L + ' bifásica', 'mezcla', [100]],
  ['novo[\\s-]?mix' + NUM_MEZCLA, 'Novomix', A + ' bifásica', 'mezcla', [100]],
  ['mixtard' + NUM_MEZCLA, 'Mixtard', H, 'mezcla', [100]], ['insuman\\s+comb' + NUM_MEZCLA, 'Insuman Comb', H, 'mezcla', [100]],
  ['humulina\\s+(30\\s*[:/]\\s*70)', 'Humulina', H, 'mezcla', [100]],
  ['humulina\\s+(?:nph|basal)', 'Humulina NPH', N, 'basal', [100]], ['insulatard?', 'Insulatard', N, 'basal', [100]], ['insuman\\s+basal', 'Insuman Basal', N, 'basal', [100]],
  ['humulina\\s+(?:regular|rapida)', 'Humulina Regular', R, 'rapida', [100]], ['actrapid', 'Actrapid', R, 'rapida', [100]], ['insuman\\s+rapid', 'Insuman Rapid', R, 'rapida', [100]],
  ['novor+apid|novo[\\s-]r+apid', 'Novorapid', A, 'rapida', [100]], ['fiasp', 'Fiasp', A, 'rapida', [100]], ['trurapi', 'Trurapi', A, 'rapida', [100]], ['kirsty', 'Kirsty', A, 'rapida', [100]],
  ['humalog', 'Humalog', L, 'rapida', [100, 200]], ['lyumjev', 'Lyumjev', L, 'rapida', [100, 200]], ['apidra', 'Apidra', 'Insulina glulisina', 'rapida', [100]],
  ['humulina', 'Humulina', 'Insulina humana', '', [100]],
];
const GENERICAS: [string, string, Tipo, number[]][] = [
  ['lispro\\s+(?:protamina|mix|bifasica)', L + ' bifásica', 'mezcla', [100]], ['aspart[ae]?\\s+(?:protamina|mix|bifasica)', A + ' bifásica', 'mezcla', [100]],
  ['glargina\\s*\\/\\s*lixisenatida', G + '/lixisenatida', 'basal', [100]], ['degludec\\s*\\/\\s*liraglutida', D + '/liraglutida', 'basal', [100]],
  ['glargina', G, 'basal', [100, 300]], ['degludec', D, 'basal', [100, 200]], ['detemir', 'Insulina detemir', 'basal', [100]], ['icodec', 'Insulina icodec', 'semanal', [700]],
  ['(?:humana\\s+)?(?:nph|isofan[ao])', N, 'basal', [100]], ['aspart[ae]?', A, 'rapida', [100]], ['lispro', L, 'rapida', [100, 200]], ['glulisina', 'Insulina glulisina', 'rapida', [100]],
  ['(?:humana\\s+)?regular|soluble|cristalina', R, 'rapida', [100]], ['(?:ultra)?r?rapida', 'Insulina rápida', 'rapida', [100, 200]],
  ['(?:ultra)?lenta|basal|de\\s+accion\\s+(?:lenta|prolongada)', 'Insulina basal', 'basal', [100, 200, 300]], ['mixta|mezcla|bifasica|premezclada', 'Insulina bifásica', 'mezcla', [100]],
  ['', 'Insulina', '', [100, 200, 300]],
];
const PREFIJO = '^(?:insulinas?(?:\\s+[a-z]+){0,2}[\\s(:]+)?';
const MARCAS = TABLA.map(([r, ...x]) => ({r: new RegExp(PREFIJO + '(?:' + r + ')(?![a-z])'), x}));
const NOMBRES = GENERICAS.map(([r, ...x]) => ({r: new RegExp('^insulinas?' + (r ? '\\s+(?:' + r + ')' : '') + '(?![a-z])'), x}));
const plano = (s: string) => s.replace(/[À-ÿ]/g, (c) => c.normalize('NFD')[0]).toLowerCase();
const U = '(?:u\\.?\\s?i?\\.?|unidades|unid\\.?)';
const CONC = new RegExp('(\\d+)\\s*' + U + '\\s*\\/\\s*ml\\b');

export function reconocer(texto: string): { ins: Insulina; fin: number } | null {
  const t = plano(texto);
  for (const {r, x: [marca, nombre, tipo, conc]} of MARCAS) {
    const m = r.exec(t);
    if (m) return {ins: {nombre, marca: marca + (m[1] ? ' ' + m[1].replace(/\s*[:/]\s*/, ':') : ''), t: tipo, conc: concentracion(t, conc), donde: []}, fin: m[0].length};
  }
  for (const {r, x: [nombre, tipo, conc]} of NOMBRES) {
    const m = r.exec(t);
    if (!m) continue;
    // «Insulina glargina 300 U/ml (Toujeo)»: la marca entre paréntesis dice cuál es.
    const p = /^[^()]{0,60}\(\s*([^()]+)\)/.exec(t.slice(m[0].length)), marca = p && !/^insulina/.test(p[1]) ? reconocer(p[1]) : null;
    if (marca) return {ins: {...marca.ins, conc: concentracion(t, marca.ins.conc)}, fin: m[0].length + p![0].length};
    return {ins: {nombre, marca: '', t: tipo, conc: concentracion(t, conc), donde: []}, fin: m[0].length};
  }
  return null;
}
function concentracion(t: string, conc: number[]): number[] {
  const m = CONC.exec(t);
  return m ? [Number(m[1])] : conc;
}

// Dispositivo, forma y envase detrás del nombre: no son la pauta.
const COLA = new RegExp('^[\\s,.;()]*(?:(?:solo|double)star|flex(?:pen|touch)|(?:junior\\s+)?kwikpen|tempo\\s+pen|innolet|penfill|pumpcart|opticlik|junior|insulina\\s+[a-z]+(?:\\s+bifasica)?|(?:solucion|suspension)(?:\\s+inyectable)?|inyectable'
  + '|(?:en\\s+)?(?:una?\\s+)?(?:pluma|vial|cartucho)(?:e?s)?(?:\\s+precargad[ao]s?)?|\\d+\\s+(?:pluma|vial|cartucho)(?:e?s)?(?:\\s+precargad[ao]s?)?(?:\\s+de)?\\s+\\d+(?:[.,]\\d+)?\\s*ml'
  + '|\\d+\\s*' + U + '\\s*\\/\\s*ml|\\+\\s*[\\d.,]+\\s*(?:mg|mcg|microgramos)\\s*\\/\\s*ml|(?:sc|subcutane[ao])\\b)(?![a-z])');
const N3 = '\\d{1,3}(?:[.,]\\d)?';
const FRANJAS = new RegExp('(?:^|[\\s:(])(' + N3 + '(?:\\s*ui)?(?:\\s*[-–]\\s*' + N3 + '(?:\\s*ui)?){2,3})(?![\\d/-])', 'i');

/** Texto libre detrás del nombre: unidades escritas de una sola forma, y las franjas «6-8-6» aparte. */
export function pautaLibre(texto: string, fin: number, ins: Insulina): { pauta: string; franjas: number[] | null; completa: string } {
  let s = texto.slice(fin), m: RegExpExecArray | null;
  while ((m = COLA.exec(plano(s)))) s = s.slice(m[0].length);
  s = s.replace(/^[\s:;,.()\-–]+/, '').replace(new RegExp('(\\d)\\s*(?:u\\.?\\s?i\\.?|unidades|unid\\.?|uds?\\.?|u)(?![a-záéíóúñ/])', 'gi'), '$1 UI');
  // «Toujeo 300 34 UI», «Tresiba 200 UI 0-0-20»: el primer número es la concentración si después viene la dosis.
  const c = s.match(/^([123]00)(?:\s*UI)?\s+(?=\D*\d)/), otra = c ? s.slice(c[0].length) : '';
  if (c && ins.conc.includes(Number(c[1])) && (FRANJAS.test(' ' + otra) ? /[2-9]|\d\d/.test(FRANJAS.exec(' ' + otra)![1]) : /\d\s*(?:UI|ml)\b/i.test(otra))) { ins.conc = [Number(c[1])]; s = otra; }
  let franjas: number[] | null = null;
  const completa = s;
  m = FRANJAS.exec(s);
  if (m) { franjas = m[1].split(/[-–]/).map((x) => parseFloat(x.trim().replace(',', '.'))); s = s.replace(m[1], ' ').trim(); }
  // «Lantus 20 en la cena»: con insulina, un número suelto son unidades.
  s = s.replace(/^(\d{1,3})(?=\s*$|\s+(?:en|por|al?|antes|con|noche|cena|cenar|desayuno|comida|cada|c\/|diari))/i, '$1 UI');
  s = s.replace(/(?:antes|despu[eé]s)\s+de\s+(?:cada\s+comida|(?:las\s+)?(?:tres\s+|3\s+)?comidas)(?:\s+principales)?/i, 'en desayuno, comida y cena');
  return {pauta: s, franjas, completa};
}

const coma = (n: number) => String(n).replace('.', ',');
const SITIOS: [RegExp, number][] = [[/desayuno|ma[nñ]ana|ayunas/i, 0], [/comida|almuerzo|mediod/i, 1], [/merienda/i, 2], [/cena|noche/i, 3], [/acostarse|dormir/i, 4]];

/** Ajusta una entrada ya leída: unidades, tomas y avisos. `texto`: pauta escrita, para distinguir «noche» (cena) de «al acostarse». */
export function ajustar(e: any, ins: Insulina, franjas: number[] | null, texto = '') {
  e.insulina = ins;
  if (e.doubts.some((d: string) => /^Pauta variable/.test(d))) ins.aviso = 'Pauta variable: escribe las unidades si las sabes.';
  e.doubts = e.doubts.filter((d: string) => !/^(?:Cantidad por toma|Pauta no reconocida|Pauta variable)/.test(d));
  if (!e.pauta) e.pauta = {route: 'SC', dose: '', frequency: ''};
  if (!e.pauta.route || e.pauta.route === 'VO') e.pauta.route = 'SC';
  if (e.texto) return;
  // «Lantus 20 UI» o «4 UI 1-1-1»: dosis sin más pauta, que la lectura general deja fuera.
  const dosis = String(e.pauta.dose || (texto.match(/^\D{0,20}?(\d+(?:[.,]\d+)?\s*(?:UI|ml))\b/i) || [])[1] || ''), m = dosis.match(/^(\d+(?:[.,]\d+)?)\s*(UI|U|UNIDADES|ML)$/i), n = m ? parseFloat(m[1].replace(',', '.')) : 0;
  let ui = 0;
  if (n && /^ml$/i.test(m![2])) {
    ins.ml = n;
    if (ins.conc.length === 1) ui = redondear(n * ins.conc[0]);
    else ins.aviso = 'Elige la pluma para pasar ' + coma(n) + ' ml a unidades.';
    if (ui && ui % 1) e.doubts.push(coma(n) + ' ml son ' + coma(ui) + ' UI: comprobar.');
  } else if (n >= 100 && ins.conc.includes(n)) ins.aviso = '«' + n + ' UI» puede ser la concentración de la pluma: escribe las unidades.';
  else if (n) ui = n;
  if (dosis && !m && !/^1 unidad$/.test(dosis)) ins.aviso = 'La receta no dice las unidades («' + dosis.trim() + '»).';
  if (ui > 200) { ins.aviso = coma(ui) + ' UI no parece una dosis, sino el envase: escribe las unidades.'; ui = 0; ins.ml = undefined; }

  if (/correc/i.test(texto)) e.doubts.push('No se copia la pauta correctora.');
  const otra = String(e.freq?.other || ''), q = e.freq?.interval || '';
  const libre = /seg[uú]n|precisa|demanda|\ba las? \d|semana|mes|a[nñ]o|anual|bisem|única/i.test(otra);
  let slots: number[] | null = null;
  if (franjas) {
    slots = franjas.length === 3 ? [franjas[0], franjas[1], 0, franjas[2], 0] : [franjas[0], franjas[1], 0, franjas[2], franjas[3]];
    // «20 UI 0-0-1»: cuántas veces, no cuántas unidades. «0-0-1» sin dosis: solo se sabe el momento.
    if (slots.every((x) => x <= 1)) { ins.donde = slots.map((x, i) => x ? i : -1).filter((i) => i >= 0); slots = null; }
  } else if (e.slots?.some((x: number) => x > 0)) {
    slots = e.slots.slice();
    // «En la cena» o «1 C/U» sin decir unidades se lee como 1: no es la dosis.
    if (!ui && slots!.every((x) => x <= 1)) { ins.donde = slots!.map((x, i) => x ? i : -1).filter((i) => i >= 0); slots = null; }
    else if (slots![4] && !slots![3] && /noche/i.test(texto) && !/acostarse|dormir/i.test(texto)) { slots![3] = slots![4]; slots![4] = 0; }
  } else if (!libre) ins.donde = SITIOS.filter(([r]) => r.test(texto || otra)).map(([, i]) => i);
  if (!slots) {
    if (!ins.donde.length && !libre && ins.t !== 'semanal') ins.donde = q === '12' ? [0, 3] : q === '8' ? [0, 1, 3] : q === '6' ? [0, 1, 2, 3]
      // Pedido por Javier (29/12/2026): las basales, en la cena si no dice otra cosa.
      : (q === '24' || !q) && ins.t === 'basal' ? [3] : [];
    if (ui && ins.donde.length) slots = [0, 1, 2, 3, 4].map((i) => ins.donde.includes(i) ? ui : 0);
  }
  const activos = (slots || []).filter((x) => x > 0), iguales = activos.every((x) => x === activos[0]);
  if (slots) ins.donde = slots.map((x, i) => x > 0 ? i : -1).filter((i) => i >= 0);
  e.slots = activos.length ? slots : undefined;
  e.slotPauta = !!activos.length && !iguales;
  e.pauta.dose = e.slotPauta ? '' : ui || activos[0] ? coma(ui || activos[0]) + ' UI' : '';
  const veces = ins.donde.length;
  if (franjas && slots && !iguales) e.freq = {interval: 'other', other: 'pauta ' + franjas.map(coma).join('-')};
  else if (veces && (!e.freq || franjas)) e.freq = {interval: ({1: '24', 2: '12', 3: '8', 4: '6'} as any)[veces] || 'other', other: ''};
  // «Por la noche» es la cena en una insulina: la frecuencia no dice «antes de dormir».
  if (e.freq?.other === 'antes de dormir' && ins.donde.includes(3)) e.freq = {interval: '24', other: ''};
  if (e.freq && !e.pauta.frequency) e.pauta.frequency = e.freq.other || 'cada ' + e.freq.interval + ' h';
  if (!activos.length && !ins.aviso && !libre) ins.aviso = ui && ins.t !== 'semanal' ? (q === '24' ? coma(ui) + ' UI cada 24 h: reparte las unidades entre las comidas.' : 'Escribe las unidades de cada toma.') : ui ? '' : 'Faltan las unidades.';
}
