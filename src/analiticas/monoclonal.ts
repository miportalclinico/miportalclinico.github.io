/* Componente monoclonal: lectura (proteinograma, inmunofijación, inmunoglobulinas, cadenas ligeras libres)
 * y orientación (GMSI, mieloma, Waldenström, cadenas ligeras, riesgo de progresión).
 * Lo usa la pestaña «Revisión» (editor_ui.js) mediante LabEditor.monoclonalReview().
 * Solo orienta en pantalla: nunca entra en el texto del informe. */
import type {Item} from './tipos';
import {clean, displayNum} from './texto';
import type {FluidOrientation} from './orientacion';
import type {FluidTable} from './tablas_liquidos';

export const MONO_SOURCES: [string,string][]=[
 ['Criterios diagnósticos de mieloma, mieloma quiescente y GMSI. Lancet Oncol 2014','https://pubmed.ncbi.nlm.nih.gov/25439696/'],
 ['Criterios de mieloma y GMSI, tabla de acceso libre. Am J Hematol 2016','https://pmc.ncbi.nlm.nih.gov/articles/PMC4715763/table/T1'],
 ['Cociente de cadenas ligeras libres y riesgo de progresión de la GMSI. Blood 2005','https://pmc.ncbi.nlm.nih.gov/articles/PMC1895159'],
 ['Seguimiento a largo plazo de la GMSI (IgM y no IgM). N Engl J Med 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC5852672'],
 ['GMSI de cadenas ligeras: prevalencia y progresión. Lancet 2010','https://pmc.ncbi.nlm.nih.gov/articles/PMC2904571'],
 ['Intervalos de cadenas ligeras libres en la enfermedad renal crónica (iStopMM). Blood Cancer J 2022','https://pmc.ncbi.nlm.nih.gov/articles/PMC9470548'],
];

/* ---------- Lectura ---------- */

// [clave, nombre, nombre en el informe, apartado, alias]. catalogo.ts las añade a las demás.
const kl=(s: string)=>s.split('|').flatMap(a=>a.includes('lambda')&&!a.includes('kappa')?[a,a.replace('lambda','λ')]:a.includes('kappa')?[a,a.replace('kappa','κ').replace('lambda','λ')]:[a]).join('|');
const chain=(c: string,where: string)=>[`cadenas ligeras libres ${c}`,`cadenas ligeras libres de ${c}`,`cadenas ligeras ${c} libres`,`cadena ligera libre ${c}`,`cadena ligera ${c} libre`,`cadenas ${c} libres`,`cadenas libres ${c}`,`${c} libres`,`${c} libre`].map(a=>a+where).join('|');
export const MONO_DEF: string[][]=[
 ['cm','Componente monoclonal','componente monoclonal','proteinograma','componente monoclonal|pico monoclonal|banda monoclonal|proteina monoclonal|paraproteina|componente m|pico m'],
 ['cm_orina','Componente monoclonal en orina','componente monoclonal en orina','orina_bioq','componente monoclonal en orina|componente monoclonal orina|proteina de bence-jones|proteina de bence jones|proteinuria de bence-jones|proteinuria de bence jones|bence-jones|bence jones'],
 ['inmunofijacion','Inmunofijación','inmunofijación','proteinograma','inmunofijacion en suero|inmunofijacion serica|inmunofijacion de proteinas en suero|inmunofijacion de proteinas|inmunofijacion'],
 ['inmunofijacion_orina','Inmunofijación en orina','inmunofijación en orina','orina_bioq','inmunofijacion en orina|inmunofijacion de orina|inmunofijacion orina|inmunofijacion de proteinas en orina'],
 ['igg','IgG','IgG','proteinograma','inmunoglobulina g|inmunoglobulinas g|igg total|igg'],
 ['iga','IgA','IgA','proteinograma','inmunoglobulina a|inmunoglobulinas a|iga total|iga'],
 ['igm','IgM','IgM','proteinograma','inmunoglobulina m|inmunoglobulinas m|igm total|igm'],
 ['kappa_libre','Cadenas kappa libres','kappa libre','proteinograma',kl(chain('kappa',' en suero')+'|'+chain('kappa',''))],
 ['lambda_libre','Cadenas lambda libres','lambda libre','proteinograma',kl(chain('lambda',' en suero')+'|'+chain('lambda',''))],
 ['kappa_libre_orina','Cadenas kappa libres en orina','kappa libre en orina','orina_bioq',kl(chain('kappa',' en orina'))],
 ['lambda_libre_orina','Cadenas lambda libres en orina','lambda libre en orina','orina_bioq',kl(chain('lambda',' en orina'))],
 ['cociente_kl','Cociente kappa/lambda','cociente kappa/lambda','proteinograma',kl(['relacion','cociente','ratio','indice'].flatMap(w=>['kappa libre / lambda libre','kappa libre/lambda libre','kappa/lambda libres','kappa/lambda libre','kappa / lambda','kappa/lambda'].map(x=>w+' '+x)).join('|')+'|kappa/lambda')],
 ['b2micro','Beta-2 microglobulina','beta-2 microglobulina','bioquimica','beta-2-microglobulina|beta-2 microglobulina|beta 2 microglobulina|beta2 microglobulina|beta2-microglobulina|b2-microglobulina|b2 microglobulina|β2-microglobulina|β2 microglobulina'],
];
export const MONO_KEYS=new Set(MONO_DEF.map(d=>d[0]));

/** «IgG» suelto solo es la inmunoglobulina total si lleva una cifra en mg/dL o g/L:
 *  «IgG anti-cardiolipina» y «IgG 0,5» de una serología no lo son. */
export function monoAliasOk(key: string,alias: string,norm: string): boolean{
 if(key!=='igg'&&key!=='iga'&&key!=='igm')return true;
 const rest=norm.slice(alias.length).replace(/^\s*(?:\((?:suero|ig[gam])\)|en suero|seric[ao])/,'').trim();
 return !rest||/^[:=*\s(]*(?:pendiente|(?:mg\/dl|g\/l)|[<>]?\s*\d[\d.,]*\s*\*?\s*(?:mg\/dl|g\/l)\b)/.test(rest);
}

/** Texto de la inmunofijación o del componente, sin espacios ni punto final. */
export const monoText=(s: string)=>s.replace(/^[\s:=*–—-]+/,'').replace(/\s+/g,' ').replace(/[.\s]+$/,'').trim();
/** ¿Lo que sigue a «Componente monoclonal» es una cifra (y no una frase que haya que conservar)? */
export const monoNumeric=(tail: string)=>/^[\s:=*–—-]*(?:\([^()\d]{1,12}\)\s*)?(?:(?:ig\s?[gamde]|kappa|lambda|κ|λ|s[eé]ric[oa]|en suero|en orina|total|\d(?=\s*:))[\s:/*-]*)*[<>≤≥]?\s*\d+(?:[.,]\d+)?\s*\*?\s*(?:%|m?g\s*\/)/i.test(tail);

/* ---------- Orientación ---------- */

const n=(x: number,d=1)=>displayNum(x,d);
const unitOf=(e: Item)=>clean(e.unit||'').replace(/\s/g,'');
const convert=(e: Item|undefined,f: Record<string,number>)=>{const k=e&&Number.isFinite(e.num)?f[unitOf(e)]:undefined;return k===undefined?null:e!.num*k;};
const GDL={'g/dl':1,'g/l':0.1,'mg/dl':0.001},MGL={'mg/l':1,'mg/dl':10,'g/l':1000};
const DAY={'g/24h':1,'g/24horas':1,'g/dia':1,'g/d':1,'mg/24h':0.001,'mg/24horas':0.001,'mg/dia':0.001,'mg/d':0.001};

type Seen='si'|'no'|'duda'|null;
const MONO=/monoclonal|biclonal|paraprote/i;
/** Presencia de componente monoclonal en un texto del laboratorio, frase a frase. */
export function monoStatement(text: string,fixation=false): {seen: Seen; heavy: string[]; light: string[]; gdl: number|null}{
 let seen: Seen=null,gdl: number|null=null;const heavy=new Set<string>(),light=new Set<string>();
 for(const raw of String(text||'').split(/\n|;|\.(?!\d)|,\s+(?=(?:sin|no)\b)/)){
  const c=clean(raw).replace(/\bno (?:se puede )?cuantifica\w*/g,'trazas');if(!c)continue;
  const types=/\big\s?[gamde]\b.{0,12}(?:kappa|lambda|κ|λ)|cadenas? ligeras?/.test(c);
  if(!MONO.test(c)&&!(fixation&&(types||/negativ|\bno se\b|ausen|normal|sin /.test(c)))&&!/\b(?:banda|pico)\b.{0,30}\big\s?[gamde]\b/.test(c))continue;
  const no=/\b(?:no se \w+|no (?:hay|existen?|presenta|contiene)|sin|ausencia de|ausentes?|negativ[oa]s?|descartad[oa])\b/.test(c)||fixation&&!types&&/\bnormal\b/.test(c)||/\bpoliclonal/.test(c)&&!MONO.test(c);
  const maybe=/\b(?:posibles?|probables?|sospech\w+|sugestiv\w+|sugier\w+|descartar|valorar|recomienda\w*|dudos\w+|confirmar)\b/.test(c);
  const here: Seen=maybe?'duda':no?'no':'si';
  if(here==='no'){seen=seen||'no';continue;}
  if(here==='si')seen='si';else if(seen!=='si')seen='duda';
  for(const m of c.matchAll(/\big\s?([gamde])\b/g))heavy.add(m[1].toUpperCase());
  if(/kappa|κ/.test(c))light.add('kappa');if(/lambda|λ/.test(c))light.add('lambda');
  const q=c.match(/(\d+(?:[.,]\d+)?)\s*(g\/dl|g\/l)/);
  if(q&&here==='si'){const v=Number(q[1].replace(',','.'))*(q[2]==='g/l'?0.1:1);gdl=Math.max(gdl||0,v);}
 }
 return {seen,heavy:[...heavy],light:[...light],gdl};
}

const PLAIN_RATIO=[0.26,1.65];
/** Intervalo del cociente κ/λ según el filtrado (iStopMM, técnica Freelite). */
function renalRatio(fg: number): number[]{return fg>=60?PLAIN_RATIO:fg>=45?[0.46,2.62]:fg>=30?[0.48,3.38]:[0.54,3.30];}
const RISK=['≈5 %','≈21 %','≈37 %','≈58 %'],RISK_NAMES=['bajo','intermedio-bajo','intermedio-alto','alto'];

export function monoclonalReview(items: Item[],texts: Record<string,string>={}): {fluids: FluidOrientation[]; sources: [string,string][]}{
 const none={fluids:[] as FluidOrientation[],sources:MONO_SOURCES},now=items.filter(e=>!e.historical);
 const get=(k: string,section?: string)=>now.find(e=>e.key===k&&(!section||e.section===section)&&Number.isFinite(e.num));
 // Componente en suero: la cifra mayor si hay varios; en %, sobre las proteínas totales.
 const prot=convert(get('proteinas','bioquimica'),GDL);
 const cms=now.filter(e=>e.key==='cm'&&Number.isFinite(e.num)),values=cms.map(e=>unitOf(e)==='%'?(prot===null?null:prot*e.num/100):convert(e,GDL)).filter((v): v is number=>v!==null);
 const st=monoStatement([texts.proteinograma||'',...now.filter(e=>e.key==='cm'&&(e.qualitative||e.num>0&&!/[<≤]/.test(e.raw))).map(e=>e.line)].join('\n'));
 const fixItems=now.filter(e=>e.key==='inmunofijacion'),fix=monoStatement(fixItems.map(e=>e.raw).join('\n'),true);
 const positive=cms.some(e=>e.num>0&&!/[<≤]/.test(e.raw));
 const seen: Seen=positive||st.seen==='si'||fix.seen==='si'?'si':fix.seen==='no'||cms.length?'no':st.seen||fix.seen;
 const cmV=seen!=='si'?null:values.some(v=>v>0)?Math.max(...values):st.gdl??fix.gdl;
 const pick=(k: 'heavy'|'light')=>fix[k].length?fix[k]:st[k];
 // «cadenas ligeras kappa» sin cadena pesada: componente solo de cadenas ligeras.
 const heavy=seen==='si'?pick('heavy'):[],light=seen==='si'?pick('light'):[];
 const lightOnly=seen==='si'&&!heavy.length&&light.length>0&&fix.seen==='si';
 // Cadenas ligeras libres. Un cociente con referencia >1 es de cadenas totales, no libres.
 const kItem=get('kappa_libre'),lItem=get('lambda_libre'),k=convert(kItem,MGL),l=convert(lItem,MGL);
 const rItem=now.find(e=>e.key==='cociente_kl'&&Number.isFinite(e.num)&&!(e.range&&e.range.low>=1));
 const ratio=rItem?rItem.num:k!==null&&l!==null&&l>0?k/l:null;
 const fgItem=get('fg','bioquimica'),fg=fgItem?/[<≤]/.test(fgItem.raw)?fgItem.num*0.999:fgItem.num:null;
 const out=(v: number,r: number[])=>v<r[0]||v>r[1];
 const abnormal=ratio!==null&&out(ratio,PLAIN_RATIO),renalRange=fg===null?PLAIN_RATIO:renalRatio(fg),byKidney=abnormal&&!out(ratio!,renalRange);
 const involved=ratio===null||!abnormal?null:ratio>1?'kappa':'lambda',invItem=involved==='kappa'?kItem:lItem,invConc=involved==='kappa'?k:l;
 const invRatio=ratio!==null&&ratio>0?(ratio>1?ratio:1/ratio):null,extreme=abnormal&&invRatio!==null&&invRatio>=100;
 const biomarker=extreme&&invConc!==null&&invConc>=100;
 // Orina.
 const uItem=now.find(e=>e.key==='cm_orina'),urine=uItem?convert(uItem,DAY):null;
 const uFix=monoStatement(now.filter(e=>e.key==='inmunofijacion_orina').map(e=>e.raw).join('\n'),true);
 const urineSeen=(urine!==null&&urine>0)||!!uItem&&(/^(?:positiv|detectad|\+)/i.test(uItem.raw)||Number.isFinite(uItem.num)&&uItem.num>0)||uFix.seen==='si';
 const urineHigh=urine!==null&&urine>=0.5;
 if(seen!=='si'&&seen!=='duda'&&!abnormal&&!urineSeen)return none;

 const o: FluidOrientation={id:'cm',title:'Componente monoclonal',conclusions:[],findings:[],missing:[],limits:[]};
 const say=(title: string,detail='')=>{o.conclusions.push({title,detail});},find=(text: string,altered: boolean)=>{o.findings.push({text,altered});};

 // Posible daño orgánico (CRAB) con los datos de esta analítica. Las lesiones óseas no salen aquí.
 const caItem=get('calcio_corr','bioquimica')||get('calcio','bioquimica'),ca=convert(caItem,{'mg/dl':1,'mmol/l':4.008});
 const crItem=get('creatinina','bioquimica'),cr=convert(crItem,{'mg/dl':1,'umol/l':1/88.4});
 const hbItem=get('hb','hemograma'),hb=convert(hbItem,{'g/dl':1,'g/l':0.1,'':1}),hbLow=hbItem?.range&&hbItem.range.low>0?hbItem.range.low*(unitOf(hbItem)==='g/l'?0.1:1):null;
 const anemia=hb!==null&&(hb<10||hbLow!==null&&hb<hbLow-2);
 const crab=[ca!==null&&ca>11&&'calcio '+n(ca)+' mg/dL',(cr!==null&&cr>2||fg!==null&&fg<40)&&(cr!==null&&cr>2?'creatinina '+n(cr)+' mg/dL':'filtrado '+n(fg!,0)+' mL/min'),anemia&&'Hb '+n(hb!)+' g/dL'].filter(Boolean) as string[];
 const crabKnown=ca!==null&&(cr!==null||fg!==null)&&hb!==null;

 const isM=heavy.length===1&&heavy[0]==='M',high=cmV!==null&&cmV>=3,bi=heavy.length>1;
 const type=(heavy.length?heavy.map(h=>'Ig'+h).join(' + '):lightOnly?'Cadenas ligeras':'')+(light.length?' '+light.join(' + '):'');
 if(seen==='si')find([type||'Componente monoclonal',cmV!==null?n(cmV,2)+' g/dL':''].filter(Boolean).join(' '),true);
 if(ratio!==null)find('κ/λ '+n(ratio,2)+(byKidney?' (normal para su filtrado)':''),abnormal&&!byKidney);
 if(invItem&&invItem.abnormal==='high')find('Cadena '+involved+' '+n(invConc??invItem.num,0)+(invConc!==null?' mg/L':''),true);
 if(urine!==null)find('Componente en orina '+n(urine,2)+' g/24 h',urine>0);else if(urineSeen)find('Componente en orina',true);
 for(const x of crab)find(x.charAt(0).toUpperCase()+x.slice(1),true);
 // Inmunoparesia: las otras inmunoglobulinas, bajas.
 const low=['igg','iga','igm'].filter(x=>!heavy.includes(x.slice(2).toUpperCase())&&get(x)?.abnormal==='low').map(x=>'Ig'+x.slice(2).toUpperCase());
 if(seen==='si'&&heavy.length&&low.length)find('Inmunoparesia: '+low.join(' e ')+(low.length>1?' bajas':' baja'),true);

 const harm=crab.length?'Aquí hay '+crab.join(', ')+': cuenta si no tiene otra causa.':'';
 const intact=seen==='si'&&!lightOnly,small=intact&&cmV!==null&&!high&&!urineHigh&&!biomarker;
 if(biomarker)say('Sugiere mieloma activo','Cadena ligera implicada/no implicada ≥100, con la implicada ≥100 mg/L. Basta como criterio si la médula tiene ≥10 % de plasmáticas clonales, aunque no haya daño orgánico.');
 else if(extreme)say('Cociente de cadenas ligeras ≥100','Orienta a mieloma activo si la cadena implicada llega a 100 mg/L.');
 if(intact){
  if(isM){
   if(high)say('Sugiere macroglobulinemia de Waldenström','IgM ≥3 g/dL: fuera del rango de GMSI. Lo define la infiltración linfoplasmocitaria de la médula; el mieloma IgM es raro.');
   else if(anemia)say('IgM con anemia: puede no ser una GMSI','La anemia, la hiperviscosidad, las adenopatías o la visceromegalia orientan a macroglobulinemia de Waldenström. '+harm);
   else if(small)say('Compatible con GMSI IgM','Si no hay anemia, síntomas B, hiperviscosidad, adenopatías ni visceromegalia, y la médula tiene <10 % de infiltración. Progresa ≈2 % al año los primeros 10 años y ≈1 % después, sobre todo a Waldenström.'+(harm?' '+harm:''));
  }else if(high||urineHigh){
   if(!biomarker)say(crab.length?'Sugiere mieloma activo':'Por encima del rango de GMSI: sugiere mieloma',(high?'Componente ≥3 g/dL en suero':'Componente ≥0,5 g/24 h en orina')+'. '+(harm||'Quiescente si no hay daño orgánico, lesiones óseas ni biomarcadores.'));
  }else if(small){
   if(crab.length)say('Componente <3 g/dL con posible daño orgánico',harm+' Si se debe al componente, no es una GMSI: sugiere mieloma, amiloidosis AL u otra gammapatía con repercusión.');
   else say('Compatible con GMSI','Si no hay lesiones óseas ni daño orgánico y la médula tiene <10 % de plasmáticas clonales. Progresa ≈1 % al año, sobre todo a mieloma.');
  }
  if(cmV===null&&!isM&&!urineHigh&&!biomarker||cmV===null&&isM)say('Componente monoclonal sin cuantificar',(harm?harm+' ':'')+'Sin la cifra en g/dL no se distingue el rango de GMSI (<3) del de mieloma o Waldenström.');
  if(heavy.some(h=>h==='D'||h==='E'))say('Tipo Ig'+heavy.filter(h=>h==='D'||h==='E').join(' e Ig'),'Rara vez es una GMSI: suele corresponder a mieloma o amiloidosis AL.');
 }else if(seen==='duda')say('Posible componente monoclonal, sin confirmar','La inmunofijación lo confirma y dice de qué tipo es.');

 // Riesgo de progresión: 3 factores. Lo que no consta no se da por normal.
 const factors: [string,boolean|null][]=[['componente ≥1,5 g/dL',cmV===null?null:cmV>=1.5],['tipo distinto de IgG',heavy.length?bi||heavy[0]!=='G':null],['cociente κ/λ alterado',ratio===null||byKidney?null:abnormal]];
 const yes=factors.filter(f=>f[1]).length,open=factors.filter(f=>f[1]===null).length;
 const risk=small&&!crab.length&&!heavy.some(h=>h==='D'||h==='E');
 if(risk){
  const which=factors.filter(f=>f[1]).map(f=>f[0]).join(', ');
  if(!open)say('Riesgo '+RISK_NAMES[yes]+' de progresión: '+RISK[yes]+' a 20 años',yes?(yes===1?'Factor: ':'Factores: ')+which+'.':'Ningún factor: componente <1,5 g/dL, IgG y cociente κ/λ normal.');
  else say('Riesgo de progresión: '+yes+' de 3 factores, '+(open===1?'falta 1 dato':'faltan '+open+' datos'),'Entre '+RISK[yes]+' y '+RISK[yes+open]+' a 20 años.'+(which?' '+(yes===1?'Factor: ':'Factores: ')+which+'.':''));
 }
 // Solo cadenas ligeras.
 if(!intact&&abnormal&&!biomarker&&seen!=='duda'){
  if(byKidney)say('Cociente κ/λ explicable por la función renal','Con filtrado '+n(fg!,0)+' mL/min se admite entre '+n(renalRange[0],2)+' y '+n(renalRange[1],2)+'.');
  else if(crab.length||urineHigh)say('Exceso de cadenas ligeras '+involved+': sugiere mieloma de cadenas ligeras',[urineHigh&&'Componente ≥0,5 g/24 h en orina.',harm,'También amiloidosis AL.'].filter(Boolean).join(' '));
  else if(invItem&&invItem.abnormal!=='high'&&invItem.range)say('Cociente κ/λ alterado sin cadena '+involved+' alta','No cumple el patrón de GMSI de cadenas ligeras.');
  else if(seen==='no'||lightOnly)say('Compatible con GMSI de cadenas ligeras','Exceso de cadenas '+involved+' sin cadena pesada. Exige además <0,5 g/24 h en orina, <10 % de plasmáticas clonales en médula y ausencia de daño orgánico. Progresa ≈0,3 % al año.');
  else say('Exceso de cadenas ligeras '+involved,'Con inmunofijación negativa sugiere GMSI de cadenas ligeras; si es positiva, acompaña al componente monoclonal.');
 }else if(lightOnly&&!abnormal&&!biomarker)say('Componente de cadenas ligeras','Mieloma de cadenas ligeras, amiloidosis AL o GMSI de cadenas ligeras: lo orienta el cociente κ/λ libre.');
 if(!o.conclusions.length)say('Cadenas ligeras monoclonales en orina','Mieloma, amiloidosis AL, Waldenström o GMSI.');

 if(seen==='si'&&!lightOnly&&cmV===null)o.missing.push('cuantificación del componente en g/dL');
 if(!heavy.length&&!lightOnly&&fix.seen!=='no')o.missing.push('inmunofijación en suero');
 if(ratio===null)o.missing.push('cadenas ligeras libres en suero');
 if(hb===null)o.missing.push('hemoglobina');if(ca===null)o.missing.push('calcio');if(cr===null&&fg===null)o.missing.push('creatinina');
 if(urine===null)o.missing.push('componente en orina de 24 h');
 if(byKidney&&intact)o.limits.push('El cociente κ/λ puede deberse a la función renal: con su filtrado se admite entre '+n(renalRange[0],2)+' y '+n(renalRange[1],2)+'.');
 o.limits.push('Aunque el componente sea pequeño, con albuminuria, insuficiencia cardiaca, neuropatía o macroglosia puede tratarse de amiloidosis AL u otra gammapatía con repercusión.');

 // Tablas con los valores del paciente.
 const cell=(text: string,hit=false)=>({text,hit}),harmed=crab.length?'Posible':crabKnown?'No en sangre':'—';
 const main=(isM?{head:['Dato','Paciente','GMSI IgM','Waldenström asintomático','Waldenström sintomático'],
  note:'Progresión de la GMSI IgM: ≈2 % al año los primeros 10 años y ≈1 % después.',rows:[
   {name:'IgM monoclonal g/dL',patient:cmV===null?'—':n(cmV,2),cells:[cell('<3',cmV!==null&&!high),cell('Cualquiera; ≥3 ya no es GMSI',high),cell('Cualquiera')]},
   {name:'Infiltración de la médula',patient:'—',cells:[cell('<10 %'),cell('≥10 %'),cell('≥10 %')]},
   {name:'Repercusión',patient:anemia?'Anemia':hb!==null?'Sin anemia':'—',cells:[cell('No'),cell('No'),cell('Anemia, hiperviscosidad, adenopatías, visceromegalia, síntomas B',anemia)]},
  ]}:{head:['Dato','Paciente',intact?'GMSI':'GMSI de cadenas ligeras','Mieloma quiescente','Mieloma activo'],
  note:'Daño orgánico: calcio >11 mg/dL, creatinina >2 mg/dL o aclaramiento <40 mL/min, Hb <10 g/dL o 2 g/dL por debajo del límite, o lesiones óseas líticas. También es activo con ≥60 % de plasmáticas en médula o más de una lesión focal ≥5 mm en la resonancia. '+(intact?'Progresión de la GMSI no IgM: ≈1 % al año.':'Progresión de la GMSI de cadenas ligeras: ≈0,3 % al año.'),rows:[
   ...(intact?[{name:'Componente en suero g/dL',patient:cmV===null?'—':n(cmV,2),cells:[cell('<3',cmV!==null&&!high),cell('≥3 (o los otros criterios)',high),cell('Cualquiera')]}]:[]),
   {name:'Componente en orina g/24 h',patient:urine===null?'—':n(urine,2),cells:[cell('<0,5',urine!==null&&!urineHigh),cell('≥0,5 (o los otros criterios)',urineHigh),cell('Cualquiera')]},
   {name:'Plasmáticas clonales en médula',patient:'—',cells:[cell('<10 %'),cell('10–59 %'),cell('≥10 % o plasmocitoma')]},
   {name:'Daño orgánico',patient:harmed,cells:[cell('No'),cell('No'),cell('Sí, o un biomarcador',crab.length>0)]},
   {name:'Cadena implicada/no implicada',patient:invRatio===null?'—':n(invRatio,invRatio<10?1:0),cells:[cell('<100',invRatio!==null&&!extreme),cell('<100',invRatio!==null&&!extreme),cell('≥100, con la implicada ≥100 mg/L',biomarker)]},
  ]}) as FluidTable;
 o.table=main;o.tables=[main];
 if(small)o.tables.push({head:['Riesgo de la GMSI','Paciente','Suma un factor si'],note:'',rows:[
  {name:'Componente g/dL',patient:n(cmV!,2),cells:[cell('≥1,5',cmV!>=1.5)]},
  {name:'Tipo',patient:heavy.map(h=>'Ig'+h).join(' + ')||'—',cells:[cell('No es IgG (IgA, IgM, biclonal)',!!factors[1][1])]},
  {name:'Cociente κ/λ',patient:ratio===null?'—':n(ratio,2),cells:[cell('<0,26 o >1,65',!!factors[2][1])]},
 ]},{head:['A 20 años','Paciente','0 factores','1 factor','2 factores','3 factores'],note:'Teniendo en cuenta la mortalidad por otras causas, el riesgo a 20 años baja a ≈2, 10, 18 y 27 %.',rows:[
  {name:'Progresión',patient:open?yes+' de 3, faltan datos':yes+' de 3',cells:RISK.map((r,i)=>cell(r,!open&&i===yes))},
 ]});
 return {fluids:[o],sources:MONO_SOURCES};
}
