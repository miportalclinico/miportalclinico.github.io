import type {Abnormal, Value} from './tipos';
import {clean, displayNum, numberOf} from './texto';

export function detectRange(rest: string): {low: number; high: number; text: string}|null{const reg=/(?:\(|\[|\bref(?:erencia)?\s*[:=]?\s*|\brango\s*[:=]?\s*)(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|\ba\b)\s*(-?\d+(?:[.,]\d+)?)(?:\)|\])?/i;const match=rest.match(reg);if(!match)return null;const low=numberOf(match[1]),high=numberOf(match[2]);return Number.isFinite(low)&&Number.isFinite(high)&&low<=high?{low,high,text:match[0]}:null;}
// Intervalo sin paréntesis (tablas pegadas): «12,0 - 16,0». No confunde fechas (01-12-2026).
export const BARE_RANGE=/(?:^|\s)(-?\d+(?:[.,]\d+)?)\s*[-–—]\s*(-?\d+(?:[.,]\d+)?)(?=\s|$)(?![-\/]\d)/;
// Límite único: «(< 5)», «[<0,5]», «ref: <125», «(>60)».
export const LIMIT_RANGE=/(?:[(\[]\s*|\bref(?:erencia)?\s*[:=]?\s*)([<>≤≥])\s*=?\s*(\d+(?:[.,]\d+)*)\s*[)\]]?/i;
export const BARE_LIMIT=/^([a-zµμ%°][^\s<>≤≥]*(?:\s+[a-z*][^\s<>≤≥]*)*\s+)([<>≤≥])\s*=?\s*(\d+(?:[.,]\d+)*)\s*$/i;
// Banderas del laboratorio: H/L (alto/bajo) o asterisco, sueltas.
export const FLAG_RE=/(?:^|\s)(HH|LL|H|L|\*{1,3})(?=\s|$)/;
export function extractValue(line: string): Value|null{const m=line.match(/(?:^|\s|[:=\[])([<>]?\s*-?\d+(?:[.,]\d+)*)(?=\s|$|[%µuUI/\(\[*]|[,.;](?=\s|$)|(?:[mnpfkμ]?(?:g|mol|eq|osm|kat)|mm|fl|seg|s|x\s?10)(?![a-z]))/i);
 if(!m)return null;let n=numberOf(m[1]);if(!Number.isFinite(n))return null;
 const prefix=line.slice(0,m.index);let after=line.slice(m.index+m[0].length).trim();
 // «1,8, sin cambios desde 2023»: tras coma o punto empieza otra frase, que no es del resultado.
 let rest0='';const cut=after.match(/^(?:[^\s\d,.;]{0,12}(?:\/[^\s,;]{1,14})?)?[,.;]\s+(?=[A-Za-zÁÉÍÓÚáéíóúñ])/);
 if(cut){rest0=after.slice(cut[0].length);after=cut[0].replace(/[,.;]\s+$/,'');}
 // «1,2 -> 1,8 mg/dL»: dos fechas en una fila.
 const arrow=after.match(/^[^\d]{0,14}(?:-+>|→|=>)\s*([<>]?\d[\d.,]*)/);
 after=after.replace(/[(\[]\s*(?:previ[oa]|anterior|ant\.)[^)\]]*[)\]]/i,' ')
 // Fecha detrás del resultado («(12/12/2026)», «el 12/12»).
 .replace(/\(\s*(?:el\s+)?(?:\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}-\d{1,2}-\d{4})\s*\)\s*$|\s+el\s+\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s*$/i,'')
 // Rótulos del intervalo: «(V.R.: 70 - 110)», «VN 0,7-1,2», «70 a 110», «hasta 4,2», «desde 30».
 .replace(/\b(?:v\.?\s?[rn]\b\.?|valor(?:es)?\s+(?:de\s+)?(?:ref\S*|normal(?:es)?)|(?:intervalo|rango)(?:\s+de\s+ref\S*)?|normal|ref\S*)\s*:?\s*(?=[<>≤≥]?\s*\d|hasta|desde)/i,'')
 .replace(/(\d)\s+a\s+(?=\d)/i,'$1 - ').replace(/\bhasta\s+(?=\d)/i,'<').replace(/\bdesde\s+(?=\d)/i,'>').trim();
 // «2,1  1,8  1,4 mg/dL»: más cifras antes de la unidad son columnas de otras fechas, no un resultado
 // («14,3 10 3/µL» sí es uno solo). Con el intervalo detrás también.
 const more=after.match(/^((?:[<>]?-?\d+(?:[.,]\d+)?[*HL]?\s+)+)(?=[a-zµμ%])/i);
 const several=more&&!/^10\s/.test(more[1])?more[1].trim():'';
 let ref=detectRange(after),limit: {op: string; value: number; text: string}|null=null;
 // Intervalo entre el nombre y el valor: «Sodio (136-145) 131 mmol/L».
 if(!ref){const pr=prefix.match(/[(\[]\s*(-?\d+(?:[.,]\d+)?)\s*[-–—]\s*(-?\d+(?:[.,]\d+)?)\s*[)\]]\s*$/);if(pr){const low=numberOf(pr[1]),high=numberOf(pr[2]);if(Number.isFinite(low)&&Number.isFinite(high)&&low<=high)ref={low,high,text:''};}}
 if(!ref){const b=after.match(BARE_RANGE);if(b){const low=numberOf(b[1]),high=numberOf(b[2]);if(Number.isFinite(low)&&Number.isFinite(high)&&low<=high)ref={low,high,text:b[0].trim()};}}
 if(!ref){const l=after.match(LIMIT_RANGE);if(l&&Number.isFinite(numberOf(l[2])))limit={op:/[<≤]/.test(l[1])?'<':'>',value:numberOf(l[2]),text:l[0]};}
 // Límite sin paréntesis al final de la fila, tras la unidad: «132 mg/dL   <170». No es otra columna.
 if(!ref&&!limit){const b=after.match(BARE_LIMIT);if(b&&!/\d\s*$/.test(b[1])&&Number.isFinite(numberOf(b[3])))limit={op:/[<≤]/.test(b[2])?'<':'>',value:numberOf(b[3]),text:after.slice(b[1].length)};}
 let rest=after;if(ref&&ref.text)rest=rest.replace(ref.text,' ');if(limit)rest=rest.replace(limit.text,' ');
 let flag=null;const fm=rest.replace(/\([^()]*\)/g,x=>' '.repeat(x.length)).match(FLAG_RE);if(fm){flag=fm[1];rest=rest.slice(0,fm.index)+' '+rest.slice(fm.index+fm[0].length);}
 let unit=rest.replace(/(?:\b(?:alto|bajo|elevado|disminuido|normal|anormal|critico|crítico)\b|[↑↓!])/gi,'').trim();
 // Cifras sueltas detrás de la unidad: resultado anterior (si hay intervalo) o varias columnas de fechas.
 let extra='';const tailNums=unit.match(/^(.*?)((?:\s*\(?[<>]?-?\d+(?:[.,]\d+)?\)?)+)$/);
 if(tailNums&&/\d/.test(tailNums[2])&&!/^(?:x\s*)?10\s*\^?$/i.test(tailNums[1].trim())&&!/[\/^]$/.test(tailNums[1].trim())&&(!tailNums[1].trim()||/[a-zµμ%]\s*$/i.test(tailNums[1])&&/\s$/.test(tailNums[1]+' ')&&/^\s/.test(tailNums[2]))){
  extra=tailNums[2].trim();unit=tailNums[1].trim();
 }
 // If the laboratory writes the unit before the value, e.g. "Glucosa (mg/dL): 90".
 if(!unit){const pu=prefix.match(/\(([^()]{1,25})\)/);if(pu&&!/\d+\s*[-–]/.test(pu[1]))unit=pu[1];}
 unit=unit.replace(/^\(?CKD-EPI\)?$/i,'').replace(/\s*\(?[<>]\s*[\d.,]+\)?/g,'').replace(/^\s*\(CKD-EPI\)\s*/i,'').replace(/^\s*en funci[oó]n de la alb[uú]mina\s*/i,'').replace(/^\s*\((?:CK|ALP)\)\s*/i,'').replace(/\s+Densidad\b.*$/i,'').replace(/\s+NEG(?:ATIVO)?\s*$/i,'').replace(/^[\s:=;]+|[;,\.\s]+$/g,'').replace(/^\[|\]$/g,'').replace(/\s+/g,' ').replace(/^(\S+) \1$/,'$1').slice(0,44);
 const status=/\b(alto|elevado|high)\b|↑/.test(after)||flag==='H'||flag==='HH'?'high':/\b(bajo|disminuido|low)\b|↓/.test(after)||flag==='L'||flag==='LL'?'low':null;
 let abnormal: Abnormal=status;
 const comparator=(m[1].match(/^[<>]/)||[''])[0];
 if(!abnormal&&ref) abnormal=n<ref.low?'low':n>ref.high?'high':'normal';
 if(!abnormal&&limit){
  if(limit.op==='<')abnormal=comparator==='<'&&n<=limit.value?'normal':n>limit.value||n===limit.value&&comparator==='>'?'high':comparator==='>'?null:'normal';
  else abnormal=comparator==='>'&&n>=limit.value?'normal':n<limit.value||n===limit.value&&comparator==='<'?'low':comparator==='<'?null:'normal';
 }
 // Referencia «NEG» con asterisco del laboratorio y cifra positiva: alterado.
 if(!abnormal&&(/\*\s*$/.test(prefix)||flag&&flag.startsWith('*'))&&/(?:^|\s)NEG(?:ATIVO)?\b/i.test(after)&&n>0)abnormal='high';
 const critical=/\b(?:critico|valor de alarma|panic value)\b|!!/.test(clean(line));
 const out: Value={num:n,raw:m[1].trim(),unit,range:ref?{low:ref.low,high:ref.high}:limit&&limit.op==='<'?{low:0,high:limit.value}:null,abnormal,critical};
 if(limit)out.limit=limit.op+' '+displayNum(limit.value,4);
 if(flag)out.flag=flag;
 if(arrow)out.columns=arrow[1];
 if(rest0)out.rest=rest0;
 if(several&&!extra)out.columns=several;
 if(extra){if(ref||limit)out.previous=extra;else out.columns=extra;}
 return out;
}
export function numericOrQualitative(tail: string): Value|null{
 const qual=tail.match(/^\s*\*{0,3}\s*(Negativ[oa]s?|Positiv[oa]s?|Normal(?!\s*:?\s*\d)|Trazas|Indicios|No detectad[oa]|Detectad[oa]|Indetectable)\b/i)||tail.match(/^\s*\*{0,3}\s*(\+{1,4})(?=\s|$)/);
 if(qual)return {num:NaN,raw:qual[1],unit:'',range:null,abnormal:null,qualitative:true};
 return extractValue(tail);
}
export function explicitPending(line: string): boolean{return /^(?:pendiente|en\s+estudio|en\s+proceso|en\s+curso|pendiente\s+de\s+resultado)\b/i.test(line.trim());}
// «2.350» puede ser 2,35 o 2350. Se decide por la prueba y por el intervalo del
// laboratorio; las células por mm3 ya se resuelven antes.
export const THOUSANDS_KEYS=new Set(['dimero_d','ntprobnp','bnp','ferritina','cpk','ldh','tg','col_total','b12','troponina','plaquetas','leucocitos','neutro','linfo','retic_abs','fibrinogeno','ast','alt','ggt','alp','amilasa','lipasa','glucosa','urea','psa','ca125','ca199','cea','igE','ige','pth','haptoglobina','paracetamol','etanol']);
export const DECIMAL3_KEYS=new Set(['densidad','ph','ph_orina','inr','creatinina','tsh','ft4','ft3','pct','hb','lactato','potasio','magnesio','fosforo','calcio','bili_total','bili_directa','vitd']);
export function resolveThousands(key: string,val: Value): 'ambiguous'|undefined{
 if(!/^[<>]?\s*-?\d{1,3}\.\d{3}$/.test(val.raw)||val.qualitative)return;
 const asThousands=Number(val.raw.replace(/[<>\s]/g,'').replace('.',''));if(val.num===asThousands)return;
 // En x10³/µL o x10⁹/L, «1.234» puede ser 1,234 o 1234: no se adivina.
 if(/10\s*\^?\s*[39]|10[³⁹]|10e[39]/i.test(val.unit||''))return 'ambiguous';
 let thousands=THOUSANDS_KEYS.has(key)&&!DECIMAL3_KEYS.has(key);
 const r=val.range;
 if(r&&Number.isFinite(r.high)&&r.high>=100&&val.num<r.low/50)thousands=true;
 if(r&&Number.isFinite(r.high)&&r.high<10)thousands=false;
 if(!thousands)return;
 val.num=asThousands;
 if(r)val.abnormal=val.flag==='H'||val.flag==='HH'?'high':val.flag==='L'||val.flag==='LL'?'low':asThousands<r.low?'low':asThousands>r.high?'high':'normal';
}
// Límites amplios de lo posible en un paciente vivo, por unidad. Fuera de ellos
// casi siempre es un error de lectura (columna equivocada, coma o unidad), así
// que el valor no entra en el informe y se pide comprobarlo.
export const PLAUSIBLE={
 hb:[[/^g\/dl$|^$/,2,25],[/^g\/l$/,20,250],[/^mmol\/l$/,0.6,16]],
 hematocrito:[[/^%$|^$/,5,80]],vcm:[[/^fl$|^$/,40,150]],
 plaquetas:[[/10\^?3|10³|10\^?9|10⁹/,0,3000],[/mm3|mm³|\/ul/,0,3000000]],
 leucocitos:[[/10\^?3|10³|10\^?9|10⁹/,0,500],[/mm3|mm³|\/ul/,0,500000]],
 glucosa:[[/^mg\/dl$/,10,2000],[/^mmol\/l$/,0.5,110]],
 creatinina:[[/^mg\/dl$/,0.05,30],[/^[uµ]mol\/l$/,5,2700]],
 urea:[[/^mg\/dl$/,1,600]],
 sodio:[[/^m(?:mol|eq)\/l$|^$/,90,200]],potasio:[[/^m(?:mol|eq)\/l$|^$/,0.8,12]],cloro:[[/^m(?:mol|eq)\/l$|^$/,50,160]],
 calcio:[[/^mg\/dl$/,2,25],[/^mmol\/l$/,0.5,6]],
 inr:[[/^$/,0.3,25]],ph:[[/^$/,6.5,8]],
};
export function implausible(key: string,val: Value): string{
 if(!Number.isFinite(val.num)||val.qualitative)return '';
 const rules=PLAUSIBLE[key];if(!rules)return '';
 const u=clean(val.unit||'').replace(/\s/g,'');
 const rule=rules.find(r=>r[0].test(u));if(!rule)return '';
 return val.num<rule[1]||val.num>rule[2]?'Valor poco verosímil para esta prueba ('+val.raw+(val.unit?' '+val.unit:'')+'): comprueba el informe original':'';
}
