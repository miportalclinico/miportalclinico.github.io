/* Tablas con una columna por fecha («Creatinina  2,1  1,8  1,4  mg/dL» bajo
 * «12/12  13/12  14/12»). Cada fecha se convierte en una analítica normal, que lee
 * parse() como siempre. Si en una fila no se sabe a qué fecha va cada cifra, esa fila
 * no se reparte: se avisa. */
import type {FormatOptions, Item, Note} from './tipos';
import {ORDER, TITLES, sorted} from './catalogo';
import {format, labelIons, reportSection} from './informe';
import {ADMIN_LINE, PERSONAL_LINE, isHeader, matchEntry} from './filas';
import {asCells, clean, displayNum, plain} from './texto';
import {parse} from './lector';

export interface DateColumn {label: string; text: string}
export interface DateTable {columns: DateColumn[]; notes: Note[]}

const DAY='\\d{1,2}[\\/.\\-]\\d{1,2}(?:[\\/.\\-](?:\\d{4}|\\d{2}))?',HOUR='(?:\\s+\\d{1,2}:\\d{2}(?::\\d{2})?\\s*h?)?';
const ONE_DATE=new RegExp('^'+DAY+HOUR+'$','i');
// Fila de fechas: un rótulo corto sin cifras, dos o más fechas seguidas y, si acaso, «Unidad», «Ref.».
const DATE_ROW=new RegExp('^\\s*[^\\d]{0,40}?((?:'+DAY+HOUR+'[\\s|]+)+'+DAY+HOUR+')(?:\\s+[^\\d]*)?$','i');
const RESULT=/^(?:\*{1,3}\s*)?[<>≤≥]?\s*-?\d+(?:[.,]\d+)*\s*(?:\*{1,3}|HH?|LL?|↑|↓)?$/;
const EMPTY=/^(?:[-–—.]+|n\/?[ad])?$/i;
const RANGE=/[(\[]?\s*(?:[<>≤≥]\s*\d+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?\s*[-–—]\s*-?\d+(?:[.,]\d+)?)\s*[)\]]?\s*$/;

function validDate(d: string): boolean{const p=d.split(/[\/.\-]/).map(Number);return p[0]>=1&&p[0]<=31&&p[1]>=1&&p[1]<=12;}
function datesOf(line: string): string[]{
 if(/nacimiento|validaci|\bf\.?\s*nac/i.test(line))return [];
 const m=line.replace(/[|\t]+/g,' ').match(DATE_ROW);if(!m)return [];
 const d=(m[1].match(new RegExp(DAY+HOUR,'gi'))||[]).map(x=>x.replace(/\s+/g,' ').trim());
 // «1.5 2.3» son cifras, no fechas: con punto o guion hace falta el año.
 return d.length>1&&d.every(x=>validDate(x.split(' ')[0])&&(/\//.test(x)||/^\d+[.\-]\d+[.\-]\d+/.test(x)))&&new Set(d).size===d.length?d:[];
}
const cellsOf=(l: string)=>l.replace(/^\s*\|/,'\t').replace(/\|\s*$/,'').split(/[\t|]/).map(x=>x.trim());

/** Cifras de una fila sin tabuladores: solo si hay exactamente una por fecha. */
function spacedRow(line: string,n: number): {name: string; values: string[]; tail: string}|null{
 const a=matchEntry(line);if(!a)return null;
 const norm=clean(line);let at=0;
 // clean() puede cambiar la longitud: se busca dónde acaba el nombre en el texto original.
 for(at=1;at<=line.length&&clean(line.slice(0,at)).length<a.alias.length+(norm.length-norm.replace(/^[\-•\s]+/,'').length);at++);
 const name=line.slice(0,at).trim(),rest=line.slice(at).replace(/^[\s:=]+/,'');
 const take=(s: string)=>{
  const pre=(s.match(/^(?:\([^()\d]*\)|[a-zµμ%][^\s\d]*)\s+(?=[*<>]?\s*-?\d|[-–—]\s)/i)||[''])[0];
  const tok=s.slice(pre.length).trim().split(/\s+/),v: string[]=[];
  while(tok.length&&(RESULT.test(tok[0])||/^[-–—]+$/.test(tok[0]))){v.push(tok.shift());if(/^(?:\*{1,3}|HH?|LL?|↑|↓)$/.test(tok[0]||''))v[v.length-1]+=' '+tok.shift();}
  return {v,tail:[pre.trim().replace(/^\(|\)$/g,''),tok.join(' ')].filter(Boolean).join(' ')};
 };
 let r=take(rest);
 if(r.v.length!==n){const ref=rest.match(RANGE);if(!ref)return null;r=take(rest.slice(0,ref.index));if(r.v.length!==n)return null;r.tail+=' ('+ref[0].replace(/[()\[\]]/g,'').trim()+')';}
 return {name,values:r.v,tail:r.tail};
}

export function dateTable(source: string): DateTable|null{
 const lines=String(source||'').replace(/\r/g,'').replace(/[\u00a0]/g,' ').split('\n');
 const first=lines.findIndex(l=>datesOf(l).length>1);if(first<0)return null;
 const order: string[]=[],byDate=new Map<string,string[]>(),notes: Note[]=[];
 const add=(d: string,l: string)=>byDate.get(d).push(l);
 let dates: string[]=[],at: number[]=[],rows=0;const before=lines.slice(0,first);
 for(const line of lines.slice(first)){
  const found=datesOf(line);
  if(found.length>1){
   dates=found;const c=cellsOf(line);at=c.map((x,i)=>ONE_DATE.test(x)?i:-1).filter(i=>i>=0);if(at.length!==dates.length)at=[];
   for(const d of dates)if(!byDate.has(d)){byDate.set(d,[...before]);order.push(d);}
   continue;
  }
  if(!line.trim()||PERSONAL_LINE.test(line)||/^[\s|:\-]+$/.test(line)){if(PERSONAL_LINE.test(line))for(const d of dates)add(d,line);continue;}
  if(isHeader(clean(line))||!/\d|positivo|negativo|detectado/i.test(line)){for(const d of dates)add(d,line.replace(/[|\t]+/g,' ').trim());continue;}
  let name='',values: string[]|null=null,tail='';
  if(at.length&&/[\t|]/.test(line)){
   const c=cellsOf(line);name=c.slice(0,at[0]).filter(Boolean)[0]||'';
   // Entre el nombre y la primera fecha puede venir la unidad o el intervalo.
   tail=[...c.slice(0,at[0]).filter(Boolean).slice(1),...c.filter((_,i)=>i>at[at.length-1])].filter(Boolean).map(x=>RANGE.test(x)&&!/^[(\[]/.test(x)&&/^[\d<>≤≥-]/.test(x)?'('+x+')':x).join(' ');
   values=at.map(i=>c[i]||'');
   if(!name||values.some(v=>!EMPTY.test(v)&&!RESULT.test(v)&&!/^(?:positivo|negativo|normal|trazas|indicios|no detectado|detectado|pendiente)\b/i.test(v)&&!/^[<>]?\d[\d.,]*\s*[a-zµ%]/i.test(v)))values=null;
  }else{const r=spacedRow(line.trim(),dates.length);if(r){name=r.name;values=r.values;tail=r.tail;}}
  if(!values){
   if(ADMIN_LINE.test(clean(line)))continue;
   const known=matchEntry(line.replace(/[|\t]+/g,' ').trim());
   notes.push({line:known?known.name:'[Fila no reconocida]',reason:'No se sabe a qué fecha corresponde cada resultado: comprobar en el original'});continue;
  }
  rows++;
  values.forEach((v,i)=>{if(EMPTY.test(v))return;add(dates[i],[name,v.replace(/\s*(\*{1,3}|HH?|LL?|↑|↓)$/,' $1'),tail].filter(Boolean).join(' '));});
 }
 if(!rows)return null;
 // De la más antigua a la más reciente; sin año, con el orden de la tabla si ya es claro.
 const stamp=(d: string)=>{const [day,hour='']=d.split(' '),p=day.split(/[\/.\-]/).map(Number),y=p[2]===undefined?NaN:p[2]<100?2000+p[2]:p[2],h=hour.split(':').map(Number);return {y,k:p[1]*1e6+p[0]*1e4+(h[0]||0)*100+(h[1]||0)};};
 const s=order.map(d=>({d,...stamp(d)}));
 if(s.every(x=>Number.isFinite(x.y)))s.sort((a,b)=>a.y-b.y||a.k-b.k);
 else{
  // «30/12, 02/01» cruza de año: enero va detrás de diciembre.
  const wrap=s.some(x=>x.k>=11e6)&&s.some(x=>x.k<3e6),v=(x: {k: number})=>x.k+(wrap&&x.k<3e6?12e6:0);
  s.sort((a,b)=>v(a)-v(b));
 }
 return {columns:s.map(x=>({label:x.d,text:byDate.get(x.d).join('\n')})),notes};
}

/** Evolución de todas las fechas, con «->» y una línea por apartado. */
export function evolution(table: DateTable,opts: FormatOptions,selected: Record<string,boolean>={}): string{
 const parsed=table.columns.map(c=>parse(c.text)),seen=new Map<string,{section: string; values: {e: Item; i: number}[]}>();
 parsed.forEach((p,i)=>{for(const e of format(p,opts).processedItems||[]){
  if(e.key==='hematíes'||e.historical||e.qualitative&&!e.raw)continue;
  const id=e.section+'|'+e.key+'|'+(/%/.test(e.unit)?'%':'');
  if(!seen.has(id))seen.set(id,{section:e.section,values:[]});
  const v=seen.get(id).values;if(!v.some(x=>x.i===i))v.push({e,i});
 }});
 const out: string[]=[],short=(l: string)=>l.replace(/^(\d{1,2}[\/.\-]\d{1,2})[\/.\-]\d{2,4}/,'$1');
 const labels=table.columns.map(c=>short(c.label));
 const CELLS=['leucocitos','neutro','linfo','mono','eos','baso','plaquetas','retic_abs'];
 for(const sec of ORDER){
  if(selected[sec]===false)continue;
  const parts: string[]=[],group=[...seen.values()].filter(x=>reportSection(x.section)===sec);
  // Mismo orden, nombres de iones y recuentos por mm3 que en el informe de una sola fecha.
  const heads=labelIons(sorted(group.map((g,n)=>({...g.values[0].e,n})),sec),opts.ionSymbols) as (Item&{n: number})[];
  for(const e of heads){
   const values=group[e.n].values.map(v=>{const c=CELLS.includes(v.e.key)&&!/[<>]/.test(v.e.raw)?asCells(v.e):null;return c===null?v:{i:v.i,e:{...v.e,raw:displayNum(c,0),unit:'/mm3'}};});
   const units=new Set(values.map(v=>clean(v.e.unit)));
   const unit=(x: Item)=>opts.units&&x.unit?(x.unit[0]==='/'?'':' ')+x.unit:'';
   // Falta alguna fecha: se dice de cuál es cada valor.
   const all=values.length===labels.length,one=units.size===1;
   parts.push((['pcr','vsg','pct'].includes(sec)?'':e.short+' ')+values.map(v=>v.e.raw+(one?'':unit(v.e))+(all?'':' ('+labels[v.i]+')')).join(' -> ')+(one?unit(values[0].e):''));
  }
  if(parts.length)out.push('- '+(sec==='tumorales'?'':TITLES[sec]+': ')+parts.join(', ')+'.');
 }
 return out.length?plain('Evolución ('+labels.join(' -> ')+'):\n'+out.join('\n')):'';
}
