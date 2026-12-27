/* Líquidos biológicos (pleural, ascítico, LCR, sinovial, pericárdico).
 * Sus resultados NUNCA se mezclan con los de sangre: una glucosa de 49 mg/dL
 * en líquido pleural no es una hipoglucemia, ni un pH de 7,18 una acidosis.
 * Cada líquido va en su propio apartado del informe («Líquido pleural: …»). */
import {clean} from './texto';

export interface Fluid {id: string; title: string}

// Nombres del líquido sobre texto limpio (minúsculas y sin tildes).
const FLUIDS: [RegExp, Fluid][] = [
 [/(?:\bliq(?:uido)?\.?\s+)?\bpleural\b/, {id: 'pleural', title: 'Líquido pleural'}],
 [/\bliq(?:uido)?\.?\s+(?:ascitico|peritoneal)\b|\bascitico\b|\bliquido de (?:ascitis|paracentesis)\b/, {id: 'ascitico', title: 'Líquido ascítico'}],
 [/\bliq(?:uido)?\.?\s+cefalorraquideo\b|\bcefalorraquideo\b|\blcr\b/, {id: 'lcr', title: 'LCR'}],
 [/\bliq(?:uido)?\.?\s+(?:sinovial|articular)\b|\bsinovial\b/, {id: 'sinovial', title: 'Líquido sinovial'}],
 [/\bliq(?:uido)?\.?\s+pericardico\b|\bpericardico\b/, {id: 'pericardico', title: 'Líquido pericárdico'}],
];

export const FLUID_TITLES: Record<string, string> = Object.fromEntries(FLUIDS.map(([, f]) => [f.id, f.title]));

/** Líquido que nombra la línea (o null) y dónde está ese nombre. */
export function findFluid(line: string): (Fluid & {index: number; length: number})|null{
 const norm = clean(line);
 for(const [re, fluid] of FLUIDS){
  const m = norm.match(re);
  if(m)return {...fluid, index: m.index ?? 0, length: m[0].length};
 }
 return null;
}

/** Línea que es solo el encabezado de un líquido («LÍQUIDO PLEURAL», «Bioquímica de LCR»). */
export function fluidHeader(line: string): Fluid|null{
 const norm = clean(line).replace(/[:.\-\s]+$/, '');
 if(/\b(?:de|del|en|y|con)$/.test(norm))return null;
 const f = findFluid(norm);
 if(!f)return null;
 const rest = (norm.slice(0, f.index) + ' ' + norm.slice(f.index + f.length)).replace(/\b(?:bioquimica|citologia|recuento celular|estudio|analisis|de|del|en|muestra)\b/g, ' ').trim();
 return rest ? null : {id: f.id, title: f.title};
}

// Determinaciones habituales en líquidos, sobre la etiqueta ya sin el nombre del líquido.
// [clave, nombre en el informe, alias separados por |]. El orden es el del informe.
export const FLUID_DEF: string[][] = [
 ['aspecto', 'aspecto', 'aspecto y color|aspecto|apariencia|color'],
 ['presion', 'presión de apertura', 'presion de apertura del lcr|presion de apertura|presion de salida del lcr|presion de salida|presion del lcr'],
 ['citologia', 'citología', 'citologia|anatomia patologica'],
 ['cristales', 'cristales', 'estudio de cristales|examen de cristales|investigacion de cristales|busqueda de cristales|microscopia de cristales|cristales'],
 ['ph', 'pH', 'ph'],
 ['hematies', 'hematíes', 'hematies|eritrocitos|globulos rojos'],
 ['hematocrito', 'hematocrito', 'hematocrito|hto'],
 ['leucocitos', 'leucocitos', 'recuento de leucocitos|leucocitos|celulas nucleadas|recuento celular|celulas'],
 ['pmn', 'PMN', 'polimorfonucleares %|% polimorfonucleares|polimorfonucleares|pmn %|pmn|neutrofilos %|% neutrofilos|neutrofilos'],
 ['mn', 'MN', 'mononucleares %|% mononucleares|mononucleares|mn %|linfocitos %|% linfocitos|linfocitos'],
 ['eos', 'eosinófilos', 'eosinofilos %|eosinofilos'],
 ['mesoteliales', 'células mesoteliales', 'celulas mesoteliales %|celulas mesoteliales'],
 ['proteinas', 'proteínas', 'proteinas totales|proteinas'],
 ['albumina', 'albúmina', 'albumina'],
 ['ldh', 'LDH', 'lactato deshidrogenasa|ldh'],
 ['glucosa', 'glucosa', 'glucosa'],
 ['ada', 'ADA', 'adenosina desaminasa|adenosin desaminasa|ada'],
 ['amilasa', 'amilasa', 'amilasa'],
 ['lipasa', 'lipasa', 'lipasa'],
 ['colesterol', 'colesterol', 'colesterol total|colesterol'],
 ['tg', 'triglicéridos', 'trigliceridos'],
 ['creatinina', 'creatinina', 'creatinina'],
 ['bilirrubina', 'bilirrubina', 'bilirrubina total|bilirrubina'],
 ['lactato', 'lactato', 'acido lactico|lactato'],
 ['sodio', 'Na', 'sodio|na+|na'],
 ['potasio', 'K', 'potasio|k+|k'],
 ['cloro', 'Cl', 'cloruro|cloro|cl-|cl'],
 ['calcio', 'calcio', 'calcio total|calcio'],
 ['magnesio', 'magnesio', 'magnesio'],
 ['fosforo', 'fosfato', 'fosforo|fosfato'],
 ['zinc', 'zinc', 'zinc|cinc|zn'],
 ['cobre', 'cobre', 'cobre|cu'],
 ['selenio', 'selenio', 'selenio'],
 ['plomo', 'plomo', 'plomo|pb'],
 ['ntprobnp', 'NT-proBNP', 'nt-probnp|ntprobnp'],
 ['cea', 'CEA', 'antigeno carcinoembrionario|cea'],
];
const FLUID_ALIASES = FLUID_DEF.flatMap(([key, name, aliases]) => aliases.split('|').map(alias => ({key, name, alias})))
 .sort((a, b) => b.alias.length - a.alias.length);
export const FLUID_ORDER = FLUID_DEF.map(d => d[0]);

/** Determinación de líquido a la que corresponde una etiqueta («Glucosa», «Mononucleares %»). */
export function fluidAnalyte(label: string): {key: string; name: string}|null{
 const norm = clean(label).replace(/[():*]/g, ' ').replace(/\s+/g, ' ').trim();
 for(const a of FLUID_ALIASES){
  if(norm === a.alias)return {key: a.key, name: a.name};
 }
 return null;
}

/** «Se reciben 2 tubos … de aspecto amarillo turbio» → «amarillo turbio». */
export function fluidAspect(text: string): string{
 const t = text.replace(/\s+/g, ' ').trim();
 const m = t.match(/\baspecto\s+(?:es\s+)?(.+)$/i);
 const out = (m ? m[1] : t).replace(/[.\s]+$/, '').trim();
 return out.length > 160 ? out.slice(0, 157).trim() + '…' : out;
}

/** «Se observan cristales de urato» → «de urato»; «No se observan cristales» → «no se observan». */
export function crystalText(text: string): string{
 const t = text.replace(/\s+/g, ' ').trim().replace(/\s*\bcristales\b/i, '').replace(/^(?:se (?:observan|visualizan|aprecian|identifican)|presencia)\s+(?=de\b)/i, '').replace(/[.\s]+$/, '');
 return t.charAt(0).toLowerCase() + t.slice(1);
}

/** Recuentos: «2.000 hem/µL», «273 leu/µL», «cél/mm3» → «/µL» o «/mm3». */
export function fluidCellUnit(unit: string): string{
 return unit.replace(/^\s*(?:hem|leu|cel|cél|c[eé]lulas|leucocitos|hemat[ií]es)\s*(?=\/)/i, '');
}

/** Determinaciones de texto libre (pueden ocupar varias líneas). */
export const FLUID_TEXT_KEYS = new Set(['aspecto', 'citologia', 'cristales']);

// El nombre del líquido en el texto original (con tildes), para cortar la línea.
const FLUID_RAW = /(?:\b(?:en|de|del)\s+)?(?:\bl[ií]q(?:uido)?\.?\s+(?:pleural|asc[ií]tico|peritoneal|cefalorraqu[ií]deo|sinovial|articular|peric[aá]rdico)|\bpleural|\basc[ií]tico|\bcefalorraqu[ií]deo|\bLCR|\bsinovial|\bperic[aá]rdico)(?![\p{L}\p{N}])/iu;

/** «Glucosa líquido pleural 49 mg/dL» → líquido pleural, «Glucosa», «49 mg/dL».
 *  También «Líquido pleural: glucosa 49 mg/dL» y «LCR - Proteínas 45 mg/dL». */
export function splitFluidLine(line: string): {fluid: Fluid; label: string; tail: string; analyte: {key: string; name: string}|null}|null{
 const m = line.match(FLUID_RAW);
 if(!m)return null;
 const f = findFluid(m[0]);
 if(!f)return null;
 const fluid = {id: f.id, title: f.title};
 const before = line.slice(0, m.index).replace(/[\s:=–—-]+$/, '').trim();
 const after = line.slice((m.index ?? 0) + m[0].length).replace(/^[\s:=–—-]+/, '');
 if(before)return {fluid, label: before, tail: after, analyte: fluidAnalyte(before)};
 // Sin nada delante: la etiqueta va detrás («LCR glucosa 60 mg/dL»).
 const norm = clean(after);
 for(const a of FLUID_ALIASES){
  if(norm === a.alias || norm.startsWith(a.alias + ' ') || norm.startsWith(a.alias + ':')){
   return {fluid, label: after.slice(0, a.alias.length), tail: after.slice(a.alias.length).replace(/^[\s:=–—-]+/, ''), analyte: {key: a.key, name: a.name}};
  }
 }
 return {fluid, label: '', tail: after, analyte: null};
}

/** Determinación de líquido sin el nombre del líquido, dentro de un apartado «LÍQUIDO PLEURAL». */
export function fluidAnalytePrefix(line: string): {label: string; tail: string; analyte: {key: string; name: string}}|null{
 const t = line.trim(), norm = clean(t);
 // «Se observan cristales de urato», «No se visualizan cristales»: frase sin etiqueta.
 if(/^(?:no )?(?:se )?(?:observan|visualizan|aprecian|identifican|presencia de|ausencia de|abundantes|escasos)\b.*\bcristales\b/.test(norm))return {label: 'Cristales', tail: t, analyte: {key: 'cristales', name: 'cristales'}};
 for(const a of FLUID_ALIASES){
  if(norm === a.alias || norm.startsWith(a.alias + ' ') || norm.startsWith(a.alias + ':')){
   return {label: t.slice(0, a.alias.length), tail: t.slice(a.alias.length).replace(/^[\s:=–—-]+/, ''), analyte: {key: a.key, name: a.name}};
  }
 }
 return null;
}
