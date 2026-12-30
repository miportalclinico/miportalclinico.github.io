
export const CULTURE_RE=/\b(hemocultivos?|urocultivos?|exudados?|esputos?|cultivos? de (?:sangre|orina|herida|(?:liquido|líquido)(?:\s+(?:pleural|asc[ií]tico|cefalorraqu[ií]deo|sinovial|peric[aá]rdico))?|cateter|catéter)|liquido cefalorraquideo|líquido cefalorraquídeo|liquido pleural|líquido pleural|liquido ascitico|líquido ascítico|lcr)\b/i;
export const DATE_RE=/\b(?:\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}|\d{4}-\d{2}-\d{2})\b/g;
export function clean(s: unknown): string{return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/\u00b5|\u03bc/g,'u').replace(/\s+/g,' ').trim();}
export function numberOf(input: unknown,unit=''): number{
 if(input===undefined||input===null||input==='')return NaN;
 let s=String(input).replace(/[<>\s]/g,'').replace(/\u2212/g,'-');
 const commas=(s.match(/,/g)||[]).length,dots=(s.match(/\./g)||[]).length;
 if(commas&&dots){const sep=s.lastIndexOf(',')>s.lastIndexOf('.')?',':'.';s=s.replace(sep===','?/\./g:/,/g,'').replace(sep,'.');}
 else if(commas>1||dots>1){const sep=commas?',':'.';const parts=s.split(sep);const last=parts.pop();s=parts.join('')+(last.length===3?'':'.')+last;}
 else if(commas)s=s.replace(',','.');
 else if(dots&&/^-?\d{1,3}\.\d{3}$/.test(s)&&/(?:\/mm3|\/mm3|\/ul|\/uL|celulas)/i.test(unit))s=s.replace('.','');
 return Number(s);
}
export function displayNum(n: number,dec=2): string{if(!Number.isFinite(n))return '';const value=Number(n.toFixed(dec));const pair=String(value).split('.');const integer=pair[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return integer+(pair.length>1?','+pair[1]:'');}
export function isCellUnit(u: string): boolean{const s=clean(u).replace(/\s/g,'');return /(?:10\s*\^?\s*3|10³|x10\^3|x10³|10e3|10\^9|10⁹)/.test(s)||/mm3|mm³|\/ul|\/uL/i.test(u);}
/** Miles de células escritos de otra forma («K/µL», «miles/mm3», «10*3/µL», «G/L»): una sola unidad. */
export function cellUnit(u: string): string{
 if(/(?:10\^?3|10³|10e3|10\^?9|10⁹)/.test(clean(u).replace(/\s/g,'')))return u;
 return /^(?:x\s*)?(?:10\s*(?:\*{1,2}|\^|e|exp)?\s*[39]|1\.?000|miles?|mil|k|g(?=\s*\/\s*l$))\s*(?:c[eé]l\S*)?\s*\/\s*(?:mm3|mm³|[uµμ]l|l)$/i.test(u.trim())?(/\/\s*l$/i.test(u)?'x10^9/L':'x10^3/µL'):u;
}
export function asCells(v: {num: number; unit: string}|null|undefined): number|null{if(!v||!Number.isFinite(v.num))return null;const unit=clean(v.unit).replace(/\s/g,'');
 if(/(?:10\^?3|10³|x10\^?3|10e3|10\^?9|10⁹)/.test(unit))return v.num*1000;
 if(/\/(?:ul|mm3|mm³)|celulas\/ul/.test(unit))return v.num;
 return null;
}

// Texto para copiar en la historia: sin superíndices ni subíndices (pCO₂ → pCO2, mm³ → mm3, 10⁹ → 10^9), que algunos programas no muestran bien.
const SUP: Record<string,string>={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'-'};
const SUB: Record<string,string>={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'-'};
export function plain(s: string): string{
 return String(s).replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,d:string)=>'10^'+d.split('').map(c=>SUP[c]).join('')).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g,c=>SUP[c]).replace(/[₀₁₂₃₄₅₆₇₈₉₊₋]/g,c=>SUB[c]);
}
