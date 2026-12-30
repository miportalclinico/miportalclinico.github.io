import type {Alias} from './tipos';
import {ALIASES, NOT_AUTO, aliasOk, matchAuto} from './catalogo';
import {monoAliasOk} from './monoclonal';
import {clean} from './texto';
import {explicitPending, numericOrQualitative} from './valor';
import {FLUID_TEXT_KEYS, fluidAnalytePrefix, fluidHeader, splitFluidLine} from './liquidos';

export function matchEntry(line: string): Alias|null{
 const norm=clean(line).replace(/^[\-•\s]+/,''),src=line.replace(/^[\-•\s]+/,'');let found: Alias|null=null;
 for(const a of ALIASES){if(norm.startsWith(a.alias)){const next=norm[a.alias.length]||'';if(next&&!/[^\p{L}\p{N}]/u.test(next)||!monoAliasOk(a.key,a.alias,norm)||!aliasOk(a,norm,src))continue;found=a;break;}}
 // Anticuerpos: gana la coincidencia más larga («Anti-SSA/Ro60» no es «Anti-SSA»).
 if(!found||found.section==='autoinmunidad'){const auto=matchAuto(norm);if(auto&&(!found||auto.alias.length>found.alias.length))found=auto;}
 if(found&&found.section==='autoinmunidad'&&NOT_AUTO.test(norm.slice(found.alias.length)))return null;
 return found;
}
export function stripReferencePrefix(line){
 const m=line.match(/^\s*(\(\s*[<>]?\s*[-\d.,]+\s*[-–]\s*[-\d.,]+\s*\)|\(?\s*<\s*[\d.,]+\s*\)?)\s+(.*)$/);
 return m?{reference:m[1].replace(/^\(|\)$/g,'').trim(),rest:m[2]}:{reference:'',rest:line};
}
export function normalizeSESLine(line){
 let src=line.trim();const leading=stripReferencePrefix(src),ref=leading.reference;
 let body=leading.rest;
 // Reports from the laboratory often prefix the value before the analyte name.
 const m=body.match(/^(?<value>(?:[<>]=?\s*)?[-+]?\d+(?:[.,]\d+)*|Negativo|Positivo|Normal|Trazas)\s+(?<name>[A-ZÁÉÍÓÚa-záéíóú][^:]*)$/i);
 if(m){const named=m.groups.name.trim();const match=findEntryAnywhere(named);
  if(match&&match.pos===0){const raw=m.groups.value;return{line:named.slice(0,match.length)+': '+raw+' '+named.slice(match.length)+(ref?' ('+ref+')':''),prefixed:true};}
 }
 // Keep ranges attached to a conventional line if they were printed before the analyte.
 if(ref){const match=findEntryAnywhere(body);if(match&&match.pos===0)return{line:body+' ('+ref+')',prefixed:false};}
 return{line:src,prefixed:false};
}
export function findEntryAnywhere(line){const n=clean(line);for(const a of ALIASES){const idx=n.indexOf(a.alias);if(idx!==0)continue;const next=n[a.alias.length]||'';if(next&&/[\p{L}\p{N}]/u.test(next)||!monoAliasOk(a.key,a.alias,n)||!aliasOk(a,n,line.trim()))continue;return {...a,pos:idx,length:a.alias.length};}return null;}
export function isHeader(gn: string): string{
 if(/^(?:hemograma)(?:\s+hemograma)?$/.test(gn))return 'hemograma';
 if(/^orina\s+(?:de\s+|en\s+)?24\s*h(?:oras)?$|^bioquimica\s+(?:de|en)\s+orina\s+(?:de\s+)?24\s*h(?:oras)?$/.test(gn))return 'orina';
 if(/^(?:sistematico orina|sistematico de orina|sedimento urinario)$/.test(gn))return 'orina';
 if(/^(?:analisis de orina|urianalisis|sedimento microscopico)(?:\s|$)/.test(gn))return 'orina';
 if(/^coacgoualgaucliaocnion$/.test(gn))return 'coagulacion';
 if(/^bioqbuioimquicimai cean esna snagrere$/.test(gn))return 'bioquimica';
 if(/^(?:bioquimica en sangre|oquimica en sangre|bioquimica)(?:\s+bioquimica en sangre)?$/.test(gn))return 'bioquimica';
 if(/^(?:metabolismo lipidico|perfil lipidico)(?:\s+metabolismo lipidico)?$/.test(gn))return 'lipidico';
 if(/^(?:bioquimica en orina aislada|orina|sedimento urinario)(?:\s+bioquimica en orina aislada)?$/.test(gn))return 'orina';
 if(/^(?:hormonas|hormona)(?:\s+hormonas)?$/.test(gn))return 'hormonas';
 if(/^(?:farmacos|niveles de farmacos|farmacos en sangre|monitorizacion (?:de farmacos|farmacologica|terapeutica)|farmacologia|farmacocinetica|toxicologia)$/.test(gn))return 'farmacos';
 if(/^(?:marcadores\s+tumorales|marcadores\s+oncologicos)(?:\s+marcadores\s+tumorales)?$/.test(gn))return 'tumorales';
 if(/^(?:proteinas especiales)(?:\s+proteinas especiales)?$/.test(gn))return 'pcr';
 if(/^(?:hemoglobina hplc)(?:\s+hemoglobina hplc)?$/.test(gn))return 'diabetico';
 if(/^(?:serologias?|serologia viral)(?:\s+.*)?$/.test(gn))return 'serologias';
 if(/(?:^|\s)(?:orina aislada|bioquimica en orina)(?:$|\s)/.test(gn))return 'orina';
 if(/^(?:microbiologia|icrobiologia|bacteriologia|estudios microbiologicos)(?:\s+.*)?$/.test(gn))return 'microbiologia';
 if(/^(?:coagulacion|vitaminas|perfil ferrico|autoinmunidad|gasometria)(?:\s+.*)?$/.test(gn))return gn.split(' ')[0];
 return '';
}
// Formas de escribir la fila que no cambian el resultado: viñetas, CSV, miles con espacio, título y resultados juntos.
function tidyRows(t: string): string{
 return t.replace(/^[ \t]*(?:[-•*·▪●–]+[ \t]+|\d{1,2}[.)][ \t]+)(?=[A-Za-zÁÉÍÓÚáéíóú])(?!(?:prevenci|rcv|riesgo|muy alto|moderado))/gmi,'')
 .replace(/^[^;\n]{2,80};\s*[<>*]?\s*-?\d[\d.,]*\s*;[^\n]*$/gm,x=>x.replace(/\s*;\s*/g,' '))
 .replace(/(^|[\s:])(\d{1,3})[ \u202f\u2009](\d{3})(?=[ \t]*(?:c[eé]l\S*)?\/[ \t]*(?:mm3|mm³|[uµμ]l))/gim,'$1$2.$3')
 .replace(/\bac\.?[ \t]+(?=(?:f[oó]lico|[uú]rico|l[aá]ctico|valproico|micofen[oó]lico)\b)/gi,'ácido ')
 .replace(/^([ \t]*gasometr[ií]a\b[^:\n]{0,40}):?[ \t]+(?=pH\b[\s:]*\d)/gim,'$1\n')
 // «Bioquímica: glucosa 110 mg/dL, urea 45»: el título en su línea.
 .replace(/^[ \t]*((?:anal[ií]tica|laboratorio|as|hemograma|bioqu[ií]mica|coagulaci[oó]n|orina|gasometr[ií]a)[^:\n\d]{0,30}):[ \t]*(?=\S)([^\n]*)$/gim,(x,h,b)=>matchEntry(b)&&/\d/.test(b)&&numericOrQualitative(b.slice(matchEntry(b)!.alias.length))?(/^(?:anal|labor|as\b)/i.test(h)?'':h+'\n')+b:x)
 // «Líquido ascítico: albúmina 1,1 g/dL, PMN 350/mm3»: una fila por determinación.
 .replace(/^[ \t]*(l[ií]quido\s+[a-záéíóú]+|LCR)[ \t]*:[ \t]*([^\n]+)$/gim,(x,h,b)=>{
  const p=b.split(/[,;]\s+(?=[A-Za-zÁÉÍÓÚáéíóú])/);return p.length>1&&fluidHeader(h)&&p.every((y: string)=>fluidAnalytePrefix(y)&&/\d/.test(y))?p.map((y: string)=>h+': '+y.replace(/\.\s*$/,'')).join('\n'):x;});
}
export function normalizeSource(source: unknown): string{
 let t=String(source||'').replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)))
 .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n))
 .replace(/&nbsp;/gi,' ').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&amp;/gi,'&')
 .replace(/\\\*/g,'*').replace(/\*\*/g,'').replace(/\\\|/g,'|')
 .replace(/\r/g,'').replace(/[\u00a0\u200b\u200c\u200d]/g,' ')
 // Puntos de relleno entre el nombre y el valor («Hemoglobina......10,2»).
 .replace(/([\p{L})\]])\s*\.{3,}\s*(?=[<>≤≥]?\s*-?\d)/gu,'$1 ')
 // Asterisco de alterado pegado al valor («Creatinina  *5,43 mg/dL»): se separa para no perder el resultado.
 .replace(/(^|[ \t|])(\*{1,3})(?=[<>≤≥]?\s*-?\d)/gm,'$1$2 ')
 // Nota del laboratorio detrás del filtrado, en la misma fila: se quita la nota, no el resultado.
 .replace(/^(.*\bfiltrado glomerular\b.*\d.*?)\s+indicador\s+erc\b.*$/gim,'$1');
 t=tidyRows(t);
 // Copias del visor: determinación | vacío | valor | intervalo | técnico | muestra.
 // Nunca importar columnas de profesionales ni otras columnas no clínicas.
 const copiedViewer=/(?:\|[^\n]*\bTEL\s*:|\|\s*[-:]+\s*\|)/i.test(t);
 t=t.split('\n').map(l=>{
  if(/^\s*\|.*\|\s*$/.test(l)){
   const cells=l.replace(/^\s*\||\|\s*$/g,'').split('|').map(x=>x.trim());
   if(cells.every(x=>!x||/^:?-{1,}:?$/.test(x)))return '';
   const name=cells[0]||'';
   if(!name||/^\s*\(?[-+]?\d+(?:[.,]\d+)?\s*[-–]\s*\d+\)?\s*$/.test(name))return '';
   if(/^TEL\s*:/i.test(name))return '';
   if(cells.length>=3 && cells.some(x=>/^TEL\s*:/i.test(x))){
    const value=(cells[2]||cells[1]||'').trim();const range=(cells[3]||'').trim();
    return [name,value,/^\([^()]*\)$/.test(range)?range:''].filter(Boolean).join(' ');
   }
   return cells.filter(Boolean).join(' ');
  }
  if(copiedViewer&&/^(?:SUERO|ORINA|SANGRE (?:EDTA|ARTERIAL|VENOSA)|PLASMA CITRATO)\s*$/i.test(l.trim()))return '';
  if(copiedViewer&&/^(?:Un valor de NT-proBNP|Por otra parte los valores ajustados|Un de NT-proBNP)/i.test(l.trim()))return '';
  return l;
 }).join('\n');
 if(copiedViewer)t=t.replace(/\bNT-proBNP\s*\n\s*([<>]?\s*\d[\d.,]*\s*pg\/mL)\b/gi,'NT-proBNP $1');
 t=t.replace(/(concentraci[oó]n de hemoglobina corpuscular)\s*\n\s*(media eritrocitaria)/gi,'$1 $2')
 .replace(/(tiempo parcial de tromboplastina activado)\s*\n\s*(\(aPTT\))/gi,'$1 $2')
 .replace(/(tiempo de tromboplastina parcial activada)\s*\n\s*(\(aPTT\))/gi,'$1 $2');
 t=joinFluidRows(t);
 t=joinViewerBlocks(t);
 t=joinSediment(t);
 // Join split reference ranges, and vertical table rows only when the label is exact.
 t=t.replace(/(\(\s*[<>]?\s*[-\d.,]+\s*[-–])\s*\n\s*([-\d.,]+\s*\))/g,'$1 $2');
 // Tablas copiadas con una celda por línea: nombre / valor / unidad / intervalo.
 // Solo se unen si el nombre es exactamente una determinación conocida.
 const vertical=t.split('\n').map(x=>x.trim()).filter(Boolean),merged=[];
 const VALUE_CELL=/^[* ]*[<>≤≥]?\s*-?\d[\d.,]*(?:\s+(?:[a-zµμ%°][^;]{0,40}))?\s*\*?$/i,QUAL_CELL=/^(positivo|negativo|reactivo|no reactivo|detectado|no detectado)\b/i;
 const UNIT_CELL=/^(?:[a-zµμ%°][a-zµμ%°0-9^\/.·*\- ]{0,24}|(?:x\s*)?10\s*\^?\s*\d+\s*\/\s*[a-zµμ]+)$/i,RANGE_CELL=/^[(\[]?\s*[<>≤≥]?\s*-?[\d.,]+\s*(?:[-–—]\s*-?[\d.,]+)?\s*[)\]]?$/;
 for(let i=0;i<vertical.length;i++){
  let l=vertical[i];const a=matchEntry(l);
  if(a&&clean(l).replace(/[:* ]+$/,'')===a.alias&&i+1<vertical.length&&(VALUE_CELL.test(vertical[i+1])||QUAL_CELL.test(vertical[i+1]))){
   l+=' '+vertical[++i];
   if(i+1<vertical.length&&/^[<>≤≥]?\s*-?\d[\d.,]*$/.test(vertical[i].replace(/^[* ]+|\*$/g,''))&&UNIT_CELL.test(vertical[i+1])&&!matchEntry(vertical[i+1]))l+=' '+vertical[++i];
   if(i+1<vertical.length&&RANGE_CELL.test(vertical[i+1])&&/[-–—<>≤≥]/.test(vertical[i+1])){const r=vertical[++i];l+=' '+(/^[(\[]/.test(r)?r:'('+r+')');}
  }
  merged.push(l);
 }
 t=merged.join('\n');
 return t;
}

// Líquidos biológicos copiados del visor con el nombre en una línea y el valor en
// la siguiente («Glucosa líquido pleural» / «49 mg/dL»). El aspecto es texto libre
// y puede ocupar varias líneas: se juntan hasta la siguiente línea en blanco o la
// siguiente determinación. Solo se une si la etiqueta es de un líquido y no lleva valor.
function fluidLabel(line: string): {text: boolean}|null{
 const x=line.trim();
 if(!x||x.length>90||fluidHeader(x))return null;
 const s=splitFluidLine(x);
 if(!s||!s.label||s.tail.trim())return null;
 if(!s.analyte&&!matchEntry(s.label))return null;
 return {text:!!s.analyte&&FLUID_TEXT_KEYS.has(s.analyte.key)};
}
export function joinFluidRows(t: string): string{
 if(!/pleural|asc[ií]tico|peritoneal|cefalorraqu|\bLCR\b|sinovial|peric[aá]rdico/i.test(t))return t;
 const L=t.split('\n'),out=[];
 const VALUE=/^[* ]*[<>≤≥]?\s*-?\d[\d.,]*(?:\s+[^\s].{0,40})?$/,QUAL=/^(?:positivo|negativo|reactivo|no reactivo|detectado|no detectado|normal|trazas)\b/i;
 const stop=(s: string)=>!s.trim()||!!fluidLabel(s)||!!fluidHeader(s)||!!isHeader(clean(s));
 for(let i=0;i<L.length;i++){
  const label=fluidLabel(L[i]);
  if(!label){out.push(L[i]);continue;}
  let j=i+1;while(j<L.length&&!L[j].trim())j++;
  if(j>=L.length||stop(L[j])){out.push(L[i]);continue;}
  if(label.text){
   const parts=[];let k=j;
   while(k<L.length&&L[k].trim()&&!fluidLabel(L[k])&&!isHeader(clean(L[k]))){parts.push(L[k].trim());k++;}
   out.push(L[i].trim()+': '+parts.join(' '));i=k-1;continue;
  }
  const v=L[j].trim();
  if(VALUE.test(v)||QUAL.test(v)||explicitPending(v)){out.push(L[i].trim()+' '+v);i=j;continue;}
  out.push(L[i]);
 }
 return out.join('\n');
}

// Copia del visor del laboratorio con una celda por línea y líneas en blanco entre
// ellas: nombre / bandera («*») / valor y unidad / intervalo. Se reconstruye la fila
// «nombre valor (intervalo)». Solo si el texto tiene esa forma al menos 3 veces, para
// no tocar otros formatos. La bandera se descarta: lo alterado sale del intervalo.
const VB_FLAG=/^(?:\*{1,2}|[HL]{1,2})$/;
const VB_VALUE=/^[<>≤≥]?\s*-?\d[\d.,]*(?:\s+[^\s(].{0,30})?$/;
const VB_QUAL=/^(?:negativo|positivo|reactivo|no reactivo|detectado|no detectado|normal|trazas|indetectable)\b.{0,30}$/i;
const VB_RANGE=/^\(?\s*(?:[<>≤≥]\s*-?[\d.,]+|-?[\d.,]+\s*[-–]\s*-?[\d.,]+)\s*\)?$/;
function vbName(x: string): boolean{return x.length<=80&&/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(x)&&!VB_VALUE.test(x)&&!VB_QUAL.test(x)&&!/[:.]$/.test(x);}
export function joinViewerBlocks(t: string): string{
 const L=t.split('\n');
 const nb: number[]=[];for(let i=0;i<L.length;i++)if(L[i].trim())nb.push(i);
 const cell=(k: number)=>k<nb.length?L[nb[k]].trim():'';
 const plan: {k: number; flag: number; value: number; range: number}[]=[];
 for(let k=0;k<nb.length-1;k++){
  const name=cell(k);if(!vbName(name))continue;
  let j=k+1,flag=-1;if(VB_FLAG.test(cell(j))){flag=j;j++;}
  const v=cell(j);if(!(VB_VALUE.test(v)||VB_QUAL.test(v)))continue;
  // Debe haber una línea en blanco entre el nombre y el valor (si no, es otra forma).
  if(nb[j]-nb[k]<2)continue;
  const range=VB_RANGE.test(cell(j+1))&&!vbName(cell(j+1))?j+1:-1;
  plan.push({k,flag,value:j,range});k=range>0?range:j;
 }
 if(plan.length<3)return t;
 // Resultados de texto («Tinción de GRAM» / «GRAM: MÁS DE 25 LEUCOCITOS/CAMPO»):
 // se une el párrafo siguiente, hasta la próxima línea en blanco.
 const textPlan: {k: number; parts: number[]}[]=[];
 for(let k=0;k<nb.length-1;k++){
  if(!/^(?:tinci[oó]n de .{2,40}|interpretaci[oó]n del proteinograma|inmunofijaci[oó]n(?: en (?:suero|orina))?)$/i.test(cell(k)))continue;
  const parts=[k+1];let j=k+1;
  while(j+1<nb.length&&nb[j+1]===nb[j]+1){j++;parts.push(j);}
  textPlan.push({k,parts});k=j;
 }
 const drop=new Set<number>(),repl=new Map<number,string>();
 for(const p of plan){
  const r=p.range>0?cell(p.range):'';
  repl.set(nb[p.k],cell(p.k)+' '+cell(p.value)+(r?' ('+r.replace(/^\(|\)$/g,'').trim()+')':''));
  for(const x of [p.flag,p.value,p.range])if(x>=0)drop.add(nb[x]);
 }
 for(const p of textPlan){repl.set(nb[p.k],cell(p.k)+': '+p.parts.map(cell).join(' '));for(const x of p.parts)drop.add(nb[x]);}
 sedimentBlock(L,nb,cell,repl,drop);
 return L.map((l,i)=>repl.has(i)?repl.get(i):drop.has(i)?'':l).join('\n');
}

// Sedimento urinario en texto (copia del visor): «Sedimento urinario» y, debajo, frases separadas
// por líneas en blanco y partidas en varias líneas. Se une en «Sedimento urinario: frase, frase, …»
// (sin «;», que el lector usa para partir líneas).
const SED_TEXT=/leucocit|hemat[ií]|bacter|c[eé]lul|cilindr|cristal|levadur|hongo|moco|mucos|filament|tricomon|esperm|oxalat|urato|[aá]cido [uú]rico|fosfat|campo|escas|moderad|abundant|aislad|v[ií]as|epitel|no se observ|sin alteraci|negativo|normal/i;
function sedimentBlock(L: string[],nb: number[],cell: (k: number)=>string,repl: Map<number,string>,drop: Set<number>){
 for(let k=0;k<nb.length-1;k++){
  if(!/^sedimento(?:\s+urinario)?$/i.test(cell(k)))continue;
  let j=k+1;if(VB_FLAG.test(cell(j)))j++;
  const phrases: string[]=[];let cur='';const used: number[]=[];
  for(;j<nb.length;j++){
   const c=cell(j);
   const cont=cur&&nb[j]===nb[j-1]+1&&!/\.$/.test(cur);
   if(!cont&&!SED_TEXT.test(c))break;
   if(cont)cur+=' '+c;else{if(cur)phrases.push(cur);cur=c;}
   used.push(j);
  }
  if(cur)phrases.push(cur);
  if(!phrases.length)continue;
  repl.set(nb[k],cell(k)+': '+phrases.map(x=>x.replace(/\s+/g,' ').replace(/\.$/,'').trim()).join(', '));
  if(nb[k+1]!==undefined&&VB_FLAG.test(cell(k+1)))drop.add(nb[k+1]);
  for(const x of used)drop.add(nb[x]);
  k=used[used.length-1];
 }
}

// Sedimento con el texto en la misma fila («Sedimento urinario   De 11 a 20 hematies/campo.») y el
// resto de frases debajo, con o sin líneas en blanco. Se deja igual que la copia del visor:
// «Sedimento urinario: frase, frase». «No procede» no se toca: el lector lo descarta.
const SED_START=/^(?:de\s+\d|m[aá]s\s+de|menos\s+de|[<>]?\s*\d+(?:\s*[-–]\s*\d+)?\s+\S+\s*\/\s*campo|escas|moderad|abundant|frecuent|numeros|algun|aislad|ocasional|presencia|ausencia|no\s+se\s+observ|se\s+observ|sin\s+(?:alterac|elementos)|bacteri|c[eé]lul|cilindr|cristal|levadur|hongo|moco|filament|tricomon|(?:leucocit|hemat[ií]e)\S*\s+(?:aislad|escas|abundant|moderad))/i;
function joinSediment(t: string): string{
 const L=t.split('\n'),out: string[]=[];
 for(let i=0;i<L.length;i++){
  const m=L[i].match(/^\s*(sedimento(?:\s+urinario)?)(?:\s*:\s*|\s+|$)[*]?\s*(.*)$/i);
  if(!m||m[2]&&!SED_START.test(m[2])&&!SED_TEXT.test(m[2])||/^no\s+procede/i.test(m[2])){out.push(L[i]);continue;}
  const phrases: string[]=m[2]?[m[2].trim()]:[];
  let last=i;
  for(let j=i+1;j<L.length;j++){
   const c=L[j].trim();if(!c)continue;
   const prev=phrases[phrases.length-1];
   // Frase partida en dos líneas: sigue justo debajo, en minúscula y sin punto antes.
   if(prev&&j===last+1&&!/\.$/.test(prev)&&/^[a-záéíóúñ(\/]/.test(c)&&!SED_START.test(c))phrases[phrases.length-1]+=' '+c;
   else if(SED_START.test(c)&&SED_TEXT.test(c))phrases.push(c);
   else break;
   last=j;
  }
  if(!phrases.length){out.push(L[i]);continue;}
  out.push(m[1]+': '+phrases.map(x=>x.replace(/\s+/g,' ').replace(/\s*\.$/,'').replace(/\.\s+/g,', ')).join(', '));
  i=last;
 }
 return out.join('\n');
}

// Solo estados expresos del laboratorio; «PENDIENTE» nunca se infiere de un valor ausente.
export const LAB_CANCELLED = /\b(?:prueba\s+anulad[ao]|anulad[ao]\s+por\s+regla|no\s+procede|muestra\s+(?:no\s+recibida|no\s+disponible|no\s+procesada|insuficiente|coagulada|hemolizada|hemol[ií]tica|contaminada|rechazada)|(?:tubo|muestra)\s+con\s+(?:hem[oó]lisis|co[aá]gulo)|error\s+(?:de\s+)?laboratorio|determinaci[oó]n\s+no\s+realizada|prueba\s+rechazada|no\s+se\s+realiza|no\s+se\s+ha\s+realizado|incidencias?|hem[oó]lisis|muestra\s+lip[eé]mica|interferencia\s+anal[ií]tica|sin\s+muestra)\b/i;
export const LAB_NOTES = /^(?:servicio\s+extreme[nñ]o\s+de\s+salud|informe\s+(?:parcial|de\s+laboratorio)|(?:determinaci[oó]n|descripci[oó]n)\s+(?:resultado|valor)|(?:v\.?\s*referencia|rango|unidades)\s*$|hem[aá]timetri[aá]|hematolog[ií]a|bioqu[ií]mica|marcadores(?:\s+bioqu[ií]micos)?\s+de\s+anemia|marcadores\s+tumorales|metabolismo\s+lip[ií]dico|serolog[ií]a|microbiolog[ií]a|hormonas|sistem[aá]tico\s+orina|validado\s+por|validadores?\s+cl[ií]nicos?|validadores?\s+t[eé]cnicos?|f\.?\s*firma|n[º°]\s*(?:de\s*)?petici[oó]n|p[aá]gina\s+\d+|resultado\s+rescatado\s+de\s+hist[oó]rico|el\s+resultado\s+mostrado|valores\s+recomendados|riesgo\s+aterog[eé]nico|normal\s+o\s+indicador|cociente\s+no\s+calculable|prueba\s+trepon[eé]mica|determinaci[oó]n\s+cualitativa|un\s+valor\s+de\s+nt-?\s*probnp|no\s+procede\s+la\s+repetici[oó]n|seg[uú]n\s+las\s+recomendaciones)/i;
export const ADMIN_LINE = /^(?:fecha(?:\s+de)?|f\.?(?:\s*ingr|\s*firma)|paciente|solicitante|solicitado\s+por|procedencia|petici[oó]n|n[º°uú]mero|laboratorio|hospital|servicio\s+(?:extreme[nñ]o|de)|muestra|sexo|edad|unidad|identificador|secci[oó]n|observaciones|comentarios\s+generales|nombre|apellidos|cip|dni|nss|domicilio|poblaci[oó]n|provincia|cama|centro\s+solicitante|diagn[oó]stico|categ\.?)\b/i;
// No dejar pasar cabeceras personales ni a los resultados ni a los listados de revisión.
// Línea con datos del paciente (pegada por descuido): se descarta entera, sin
// detener la lectura. Rótulos habituales de cabecera y números de DNI/NIE sueltos.
export const PERSONAL_LINE = /(?:\b(?:dni|nie|cip|nss|nhc|n\.?\s*h\.?\s*c|fn|f\.?\s*nac(?:imiento)?|fecha\s+de\s+nacimiento|domicilio|direcci[oó]n|tlf|tel[eé]fono|m[oó]vil|nombre|apellidos?|paciente|identificador|n[ºo°]?\s*(?:de\s+)?historia|historia\s+cl[ií]nica|cama|habitaci[oó]n|solicitante|validado\s+por|m[eé]dico|facultativo)\s*[:.]|\b(?:nhc|dni|nie|cip|nss)\b\s*[:.\-]?\s*[A-Z]{0,4}\d|\bdatos\s+del\s+paciente\b|\bnombre\s+y\s+apellidos\b|\b\d{8}\s?[A-HJ-NP-TV-Z]\b|\b[XYZ]\d{7}\s?[A-Z]\b)/i;
export const PERSONAL_MARKERS = /(?:\b(?:dni|cip|nss|domicilio|nombre|apellidos|paciente|identificador|nhc)\s*:|\bdatos\s+del\s+paciente\b|\bnombre\s+y\s+apellidos\b|\bhistoria\s+cl[ií]nica\b|\bn\.?\s*historia\s*:)/i;
// Varias determinaciones en una sola línea: «Urea 68, creatinina 1,45, Na 131»
// o «Na 131 K 5,6 Cl 98 mmol/L». Solo se separa si CADA trozo empieza por una
// prueba conocida y tiene su propio valor; si no, la línea queda como estaba.
export function splitAnalytes(line: string): string[]{
 // «Neutrófilos 85 % 10,5 x10^3/µL»: porcentaje y absoluto en la misma fila.
 const RNG='(?:\\s*[(\\[][^()\\[\\]]*[)\\]])?';
 const both=line.match(new RegExp('^([A-Za-zÁÉÍÓÚáéíóúñ ]{4,24}?)[\\s:]+([\\d.,]+\\s*%'+RNG+')[\\s,;]+\\(?([\\d.,]+\\s*(?:x\\s*)?(?:10|\\/|miles|k\\/)[^()]*'+RNG+')\\)?\\s*$','i'))
  ||line.match(new RegExp('^([A-Za-zÁÉÍÓÚáéíóúñ ]{4,24}?)[\\s:]+([\\d.,]+\\s*(?:x\\s*)?(?:10|\\/|miles|k\\/)[^()%]*?'+RNG+')[\\s,;]+\\(?([\\d.,]+\\s*%'+RNG+')\\)?\\s*$','i'));
 if(both&&['neutro','linfo','mono','eos','baso','retic'].includes(matchEntry(both[1])?.key||''))return [both[1]+' '+both[2],both[1]+' '+both[3]];
 // «GOT/GPT 45/60 U/L»: dos resultados.
 const pair=line.match(/^\s*(GOT|AST|GPT|ALT)\s*\/\s*(GOT|AST|GPT|ALT)\s*:?\s*(\d[\d.,]*)\s*\/\s*(\d[\d.,]*)\s*(\S*)\s*$/i);
 if(pair&&/ast|got/i.test(pair[1])!==/ast|got/i.test(pair[2]))return [pair[1]+' '+pair[3]+' '+pair[5],pair[2]+' '+pair[4]+' '+pair[5]].map(x=>x.trim());
 if(line.length>220||!/\d/.test(line))return [line];
 const cuts=[0];
 // Posibles cortes: tras una coma o punto y coma, o tras «cifra [unidad]» y un espacio.
 // (Sin lookbehind: Safari antiguo no lo admite.)
 const re=/([,;]\s*|\.\s+|\s[\/|–-]\s+|\d(?:\s*[a-zµμ%°\/^0-9]{1,12})?\s+)(?=[A-Za-zÁÉÍÓÚáéíóúÑñ])/g;
 let m;
 while((m=re.exec(line))){const at=m.index+m[0].length;const a=matchEntry(line.slice(at));if(a)cuts.push(at);re.lastIndex=at;}
 if(cuts.length<2)return [line];
 const parts=cuts.map((c,i)=>line.slice(c,cuts[i+1]).replace(/(?:[,;.\s]|\s[\/|–-])+$/,'').trim());
 const ok=parts.every(p=>{const a=matchEntry(p);if(!a)return false;const v=numericOrQualitative(p.slice(a.alias.length).replace(/^[\s:=–—]+/,''));return v&&!v.columns;});
 return ok?parts:[line];
}
