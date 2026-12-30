/* Formas distintas de escribir lo mismo que se pasan a una sola antes de leer la línea: guiones largos,
 * «1 y 1/2», «1/0/0», «1c/12h», «/día», «L-X-V», vías en palabras y tablas con una columna por toma. */
const MASA = '(?:mg|mcg|µg|microgramos?|g|ui)';
const HORAS: Record<string, string> = {cuatro: '4', seis: '6', ocho: '8', doce: '12', veinticuatro: '24', dieciocho: '18'};
const DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const VIA: Record<string, string> = {oral: 'VO', rectal: 'RE', sublingual: 'SL', intravenosa: 'IV', intramuscular: 'IM', subcutanea: 'SC', topica: 'TOP', inhalada: 'IN', inhalatoria: 'IN', transdermica: 'TD', oftalmica: 'OF', nebulizada: 'NEB'};
const FRANJA: Record<string, string> = {desayuno: 'DE', comida: 'CO', almuerzo: 'CO', merienda: 'ME', cena: 'CE', noche: 'NO', acostarse: 'NO'};
const PALABRA = '(?:DESAYUNO|COMIDA|ALMUERZO|MERIENDA|CENA|NOCHE|ACOSTARSE)';
const sinAcentos = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** «L-V» es de lunes a viernes, «S-D» sábado y domingo, y tres letras o más en orden, esos días. Otras parejas no se adivinan. */
function letrasDias(t: string): string {
  const v = t.split(/\s*[-,/]\s*/).map((x) => 'LMXJVSD'.indexOf(x));
  if (v.length === 2) return v[0] === 0 && v[1] === 4 ? 'lunes a viernes' : v[0] === 5 && v[1] === 6 ? 'sábado y domingo' : t;
  return v.every((x, i) => !i || x > v[i - 1]) ? v.map((x) => DIA[x]).join(', ') : t;
}

/** Fila de tabla: «Omeprazol<tab>1<tab><tab>1» → «Omeprazol 1-0-1» (la casilla vacía es un 0). */
export function filaTabla(l: string): string {
  const m = /^(.*?[^\t|\s])((?:[ ]*[\t|][ ]*(?:[0-4](?:[.,]5)?|1\/2|½|-)?[ ]*){3,5})$/.exec(l);
  if (!m || !/\d|½/.test(m[2]) || !/[a-záéíóúñ]{3}/i.test(m[1])) return l;
  const c = m[2].split(/[\t|]/).slice(1).map((x) => x.trim());
  if (/\|\s*$/.test(l) && !c[c.length - 1]) c.pop();
  return c.length < 3 || c.length > 4 ? l : m[1] + ' ' + c.map((x) => /[\d½]/.test(x) ? x : '0').join('-');
}

export function normalizar(l: string): string {
  return l
    .replace(/([\d½¼¾hH])(\s*)[–—‐‑−](\s*)(?=[\d½¼¾])/g, '$1$2-$3')
    // Uno y medio: «1 y 1/2», «1½», «un comprimido y medio»; «40 mg 1 1/2», solo tras la unidad de la dosis.
    .replace(/(^|[\s,(:-])([1-9])\s*(?:y\s+)?(½|1\/2)(?=$|[\s,.;)-])/gi, (x, a, n, f, i, t) =>
      f === '½' || /\sy\s/i.test(x) || new RegExp('(?:' + MASA + '|comprimidos?|:|,)\\s*$', 'i').test(t.slice(0, i + a.length)) ? a + n + ',5' : x)
    .replace(/(^|[\s,(:])(un[ao]?|1|dos|2|tres|3)\s+(comprimidos?|comp\.?|pastillas?)\s+y\s+medi[oa]\b/gi, (_, a, n, u) => a + (/^u|1/i.test(n) ? '1' : /^d|2/i.test(n) ? '2' : '3') + ',5 ' + u)
    .replace(/(^|[\s,(:])([0-4½]|1\/2)\s*\/\s*([0-4½])\s*\/\s*([0-4½])(?=$|[\s,;)]|\.(?!\d))/g, '$1$2-$3-$4')
    .replace(new RegExp('(\\d\\s*' + MASA + '\\s+)([0-4½]|1\\/2) ([0-4½]|1\\/2) ([0-4½]|1\\/2)(?: ([0-4½]|1\\/2))?\\s*$', 'i'), (_, a, ...v) => a + v.slice(0, 4).filter((x) => x !== undefined).join('-'))
    .replace(/(^|[\s,(:])([1-4]|1\/2|½)\s*c(?=\s*\/\s*\d+\s*h)/gi, '$1$2 comp ').replace(/ comp\s+\/\s*(?=\d+\s*h)/gi, ' comp cada ')
    .replace(/\b(cada|c\/)\s*(cuatro|seis|ocho|doce|dieciocho|veinticuatro)\s+horas\b/gi, (_, c, n) => 'cada ' + HORAS[n.toLowerCase()] + ' horas')
    .replace(/(^|[^g\s])\s*\/\s*d[ií]a\b/gi, '$1 al día').replace(/(\d\s*m?c?g)\s*\/\s*d[ií]a\b/gi, '$1 al día')
    .replace(/\b(antes|despu[eé]s)\s+de\s+(desayunar|comer|cenar)\b/gi, (_, a, v) => a + ' de ' + momento(v))
    .replace(/\b(desayunando|cenando)\b/gi, (v) => 'en ' + momento(v)).replace(/\bal\s+(desayunar|comer|cenar)\b/gi, (_, v) => 'en ' + momento(v))
    .replace(/(^|[\s,(:])([LMXJVSD](?:\s*[-,/]\s*[LMXJVSD])+)(?=$|[\s,.;):])/g, (_, a, d) => a + letrasDias(d))
    // Formato «VÍA,DOSIS,FRECUENCIA»
    .replace(/(^|[\s)])(?:v[ií]a\s+)?(oral|rectal|sublingual|intravenosa|intramuscular|subcut[aá]nea|t[oó]pica|inhalada|inhalatoria|transd[eé]rmica|oft[aá]lmica|nebulizada)\s*,\s*(?=\d[^,]*(?:,\d[^,]*)?,\s*[a-z])/gi, (_, a, v) => a + VIA[sinAcentos(v)] + ',')
    .replace(/,\s*(\d+(?:[.,]\d+)?)\s*(MG|MCG|G)\s*\/\s*(\d+(?:[.,]\d+)?)\s*\2\s*,/gi, ',$1/$3 $2,')
    .replace(new RegExp('(,\\s*)(?:EN\\s+(?:EL\\s+|LA\\s+)?|AL\\s+)?(' + PALABRA + '(?:\\s*(?:[-/,]|\\bY\\b)\\s*' + PALABRA + ')*)(?=\\s*(?:$|[(,]))', 'gi'), (x, a, f, i, t) =>
      ESTRUCTURADO.test(t.slice(0, i + 1)) ? a + f.split(/\s*(?:[-/,]|\bY\b)\s*/i).map((w: string) => FRANJA[w.toLowerCase()]).join('-') : x);
}
const ESTRUCTURADO = /(?:^|[\s)])(?:VO|OV|IN|IV|IM|SC|SL|TD|TOP|OF|RE|INH|NEB|OT|NAS|VR|VAG)\s*,[^,]*(?:,\d[^,]*)?,$/i;
const momento = (v: string) => /^d/i.test(v) ? 'desayuno' : /^ce/i.test(v) ? 'cena' : 'comida';

// Líneas del informe que no son tratamiento. «Dieta polimérica hiperproteica» sí lo es (nutrición).
const NO_FARMACO = /^[\s*·•>-]*(?:\d{1,2}[.)]\s*)?(?:alergias?\b|al[eé]rgic[oa]\b|sin\s+alergias|ram\s*:|intolerancias?\b|dieta\b(?!.*(?:polim|enteral|olig|pept|hiper|normo|f[oó]rmula|complet))|hidrataci[oó]n\b(?!.*(?:iv|ml|suero))|abundantes\s+l[ií]quidos|control(?:es)?\s+(?:por|en|de|con)\b|revisi[oó]n\s+(?:por|en)\b|seguimiento\s+(?:por|en)\b|acudir\b|(?:el\s+)?resto\s+(?:de\s+|del\s+)?(?:su\s+)?(?:tratamiento|medicaci[oó]n|igual)|(?:continuar|seguir|mantener)\s+(?:con\s+)?(?:el\s+|la\s+|su\s+)?(?:resto|mismo|misma|tratamiento|medicaci[oó]n)\b|reposo\b|curas?\s+por\b)/i;
/** Quita la frase que no es tratamiento; si detrás del punto sigue otra, se conserva. */
export function sinComentarios(l: string): string {
  let s = l;
  while (NO_FARMACO.test(s)) { const p = /\.\s+(?=[A-ZÁÉÍÓÚÑ(])/.exec(s); if (!p) return ''; s = s.slice(p.index + p[0].length); }
  return s;
}

const SOLO_PAUTA = /^[\s·•*-]*(?:(?:pauta|posolog[ií]a|dosis|tomar)\s*:?\s*)?(?:(?:\d+(?:[.,]\d+)?|1\/2|½)(?:\s*-\s*(?:\d+(?:[.,]\d+)?|1\/2|½)){2,3}|(?:\d+(?:[.,]\d+)?|1\/2|½|un[ao]?|medio|media|dos|tres)\s*(?:comprimidos?|comp\b|c[aá]psulas?|caps?\b|sobres?|inhalaciones?|puffs?|gotas?|ml\b|ampollas?|parches?|al\s+d[ií]a|cada\b|c\/)|cada\s+\d+\s*h|c\/\s*\d+\s*h)/i;
/** Nombre en una línea y pauta en la siguiente: se juntan. */
export function juntarPautas(ls: string[], tienePauta: (l: string) => boolean): string[] {
  const out: string[] = [];
  for (const l of ls) {
    const a = out[out.length - 1];
    if (a && SOLO_PAUTA.test(l) && /[a-záéíóúñ]{4}/i.test(a) && !/,\s*\S+\s*,/.test(a) && !tienePauta(a)) out[out.length - 1] = a.replace(/[\s:]+$/, '') + ': ' + l.replace(/^[\s·•*-]+|(?:pauta|posolog[ií]a)\s*:?\s*/gi, '');
    else out.push(l);
  }
  return out;
}
