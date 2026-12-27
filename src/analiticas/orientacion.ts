/* Orientación de los líquidos biológicos (LCR, sinovial, ascítico y pleural): a qué patrón se parecen.
 * Lo usa la pestaña «Revisión» (editor_ui.js) mediante LabEditor.fluidReview().
 * Solo orienta en pantalla: nunca entra en el texto del informe. Umbrales de adultos. */
import type {Item} from './tipos';
import {asCells, clean, displayNum} from './texto';
import {gdl, lightCriteria, lightModified, mgdl, serumItem, uL} from './informe';
import {FLUID_TITLES} from './liquidos';
import {fluidTable, type FluidTable} from './tablas_liquidos';

export interface Conclusion {title: string; detail: string}
export interface FluidOrientation {id: string; title: string; conclusions: Conclusion[]; findings: {text: string; altered: boolean}[]; missing: string[]; limits: string[]; table?: FluidTable|null; tables?: FluidTable[]}

export const FLUID_SOURCES: [string,string][]=[
 ['Cerebrospinal Fluid Analysis. Am Fam Physician 2021 (LCR)','https://www.aafp.org/pubs/afp/issues/2021/0401/p422.html'],
 ['LCR en las meningitis. Manual MSD','https://www.msdmanuals.com/professional/multimedia/table/cerebrospinal-fluid-findings-in-meningitis'],
 ['Alteraciones del LCR en distintas enfermedades. Manual MSD','https://www.msdmanuals.com/professional/multimedia/table/cerebrospinal-fluid-abnormalities-in-various-disorders'],
 ['LCR en la carcinomatosis meníngea: presión, células, proteínas, glucosa y citología','https://pmc.ncbi.nlm.nih.gov/articles/PMC6422430'],
 ['Infección del sistema nervioso central: patrones de LCR. Internet Book of Critical Care','https://emcrit.org/ibcc/id/'],
 ['Margaretten ME, et al. Does this adult patient have septic arthritis? JAMA 2007','https://pubmed.ncbi.nlm.nih.gov/17405973/'],
 ['Clasificación de los derrames sinoviales. Manual MSD','https://www.msdmanuals.com/professional/multimedia/table/classification-of-synovial-effusions'],
 ['Monoartritis aguda y líquido sinovial. UCSF Hospital Handbook','https://hospitalhandbook.ucsf.edu/node/861'],
 ['Peritonitis bacteriana espontánea y secundaria. Universidad de Washington','https://www.hepatitisc.uw.edu/go/management-cirrhosis-related-complications/spontaneous-bacterial-peritonitis-recognition-management/core-concept/2'],
 ['Análisis del líquido ascítico. Clin Chem Lab Med 2023','https://www.degruyterbrill.com/document/doi/10.1515/cclm-2023-1112/html'],
 ['Diagnostic Approach to Pleural Effusion in Adults. Am Fam Physician 2006','https://www.aafp.org/pubs/afp/issues/2006/0401/p1211.html'],
];

const unitOf=(e: Item)=>clean(e.unit||'').replace(/\s/g,'').replace(/µ/g,'u');
/** «<5» cuenta como algo menos de 5 y «>50.000» como algo más. */
function bounded(e: Item|undefined|null): Item|null{
 if(!e||e.historical||!Number.isFinite(e.num))return null;
 return /[<≤]/.test(e.raw)?{...e,num:e.num*0.9999}:/[>≥]/.test(e.raw)?{...e,num:e.num*1.0001}:e;
}
const perUl=(e: Item|null)=>!e?null:/^x?10(?:\^|\*|e)?6\/l$/.test(unitOf(e))?e.num:asCells(e);
const percent=(e: Item|null)=>e&&(/%/.test(e.unit||'')||/%/.test(e.line||''))&&e.num>=0&&e.num<=100?e.num:null;
const glucose=(e: Item|null)=>{if(!e)return null;const u=unitOf(e);return u==='mg/dl'?e.num:u==='mmol/l'?e.num*18.018:u==='g/l'?e.num*100:null;};
const lactate=(e: Item|null)=>{if(!e)return null;const u=unitOf(e);return u==='mmol/l'?e.num:u==='mg/dl'?e.num/9.01:null;};
const protein=(e: Item|null)=>{if(!e)return null;const f=({'mg/dl':0.001,'mg/l':0.0001} as Record<string,number>)[unitOf(e)];return f?e.num*f:gdl(e);};// g/dL
const trig=(e: Item|null)=>{if(!e)return null;const u=unitOf(e);return u==='mg/dl'?e.num:u==='mmol/l'?e.num*88.57:null;};
/** Presión de apertura en cmH₂O. */
const pressure=(e: Item|null)=>{if(!e)return null;const u=unitOf(e).replace('deagua','h2o').replace('agua','h2o').replace('deh2o','h2o');return /^cmh2?o$/.test(u)?e.num:/^mmh2?o$/.test(u)?e.num/10:u==='mmhg'?e.num*1.36:null;};
const quot=(a: number|null,b: number|null)=>a!==null&&b!==null&&b>0?a/b:null;
const minus=(a: number|null,b: number|null)=>a!==null&&b!==null?a-b:null;
const n=(x: number,d=0)=>displayNum(x,d);
const cellsText=(x: number)=>Math.round(x).toLocaleString('es-ES',{useGrouping:true}).replace(/^(\d)(\d{3})$/,'$1.$2')+'/µL';

/** LCR con sangre (≥500 hematíes/µL): leucocitos y proteínas (mg/dL) descontando los que aporta la sangre.
 *  Leucocitos: hematíes del LCR × (leucocitos/hematíes en sangre); sin hemograma, 1 por cada 1.000 hematíes.
 *  Proteínas: 1 mg/dL por cada 1.000 hematíes/µL. */
export const CSF_RBC_MIN=500;
export function csfCorrection(items: Item[]){
 const get=(k: string)=>{const e=items.find(x=>x.key==='liq_lcr_'+k&&!x.historical&&Number.isFinite(x.num));return e&&!/[<>≤≥]/.test(e.raw)?e:null;};
 const rbc=perUl(get('hematies'));
 if(rbc===null||rbc<CSF_RBC_MIN)return null;
 const leu=perUl(get('leucocitos')),protItem=get('proteinas'),p=protein(protItem),prot=p===null?null:p*1000;
 const w=items.find(e=>e.section==='hemograma'&&e.key==='leucocitos'&&!e.historical&&asCells(e)>0);
 const r=items.find(e=>e.section==='hemograma'&&e.key==='hematíes'&&!e.historical&&e.num>0);
 const bloodRbc=r?(r.num>100?r.num:r.num*1e6):0,useBlood=!!w&&bloodRbc>=5e5&&bloodRbc<=1.2e7;
 const expected=useBlood?rbc*asCells(w)/bloodRbc:rbc/1000;
 const high=protItem?.range&&protItem.range.high>0?protein({...protItem,num:protItem.range.high}):null;
 return {rbc,useBlood,expected,leu,leuCorrected:leu===null?null:Math.max(0,leu-expected),prot,protCorrected:prot===null?null:Math.max(0,prot-rbc/1000),protHigh:high===null?50:high*1000,protHighFromLab:high!==null};
}

function reader(items: Item[],id: string){
 const all=items.filter(e=>e.section==='liquidos'&&e.fluid===id&&!e.historical);
 const get=(k: string)=>bounded(all.find(e=>e.key==='liq_'+id+'_'+k));
 const text=(k: string)=>all.filter(e=>e.key==='liq_'+id+'_'+k&&e.qualitative&&!/^pendiente/i.test(e.raw)).map(e=>e.raw);
 const leu=perUl(get('leucocitos')),mn=percent(get('mn'));let pmn=percent(get('pmn'));
 if(pmn===null&&mn!==null)pmn=100-mn;
 return {get,text,leu,pmn,rbc:perUl(get('hematies')),blood:/hem[aá]tic|hemorr[aá]g|sangu?in|\brojo/i.test(text('aspecto').join(' '))};
}
function draft(id: string){
 const o: FluidOrientation={id,title:FLUID_TITLES[id],conclusions:[],findings:[],missing:[],limits:[]};
 return {o,say:(title: string,detail='')=>{o.conclusions.push({title,detail});},find:(text: string,altered: boolean)=>{o.findings.push({text,altered});}};
}

function csf(items: Item[]): FluidOrientation{
 const {o,say,find}=draft('lcr'),r=reader(items,'lcr'),fix=csfCorrection(items);
 const leu=fix&&fix.leuCorrected!==null?fix.leuCorrected:r.leu,pmn=r.pmn;
 const p=protein(r.get('proteinas')),prot=fix&&fix.protCorrected!==null?fix.protCorrected:p===null?null:p*1000;
 const glu=glucose(r.get('glucosa')),gluS=glucose(serumItem(items,'glucosa')),ratio=glu!==null&&gluS>0?glu/gluS:null;
 const lac=lactate(r.get('lactato')),eos=percent(r.get('eos')),pres=pressure(r.get('presion'));
 const low=ratio!==null?ratio<0.4||glu<34:glu!==null&&glu<40,neut=leu!==null&&pmn!==null?leu*pmn/100:null;
 const corr=fix?' (corregido por hematíes)':'';
 if(pres!==null)find('Presión '+n(pres)+' cmH₂O',pres>25||pres<6);
 if(leu!==null)find('Leucocitos '+cellsText(leu)+corr,leu>5);
 if(pmn!==null)find('PMN '+n(pmn)+' %',pmn>50&&leu>5);
 if(prot!==null)find('Proteínas '+n(prot)+' mg/dL'+(fix?' (corregidas)':''),prot>50);
 if(glu!==null)find(ratio!==null?'Glucosa LCR/sangre '+n(ratio,2):'Glucosa '+n(glu)+' mg/dL',low);
 if(lac!==null)find('Lactato '+n(lac,1)+' mmol/L',lac>3.9);
 if(leu===null)o.missing.push('leucocitos');
 else if(leu>5&&pmn===null)o.missing.push('porcentaje de PMN o mononucleares');
 if(glu===null)o.missing.push('glucosa');else if(gluS===null)o.missing.push('glucosa en sangre');
 if(prot===null)o.missing.push('proteínas');
 if(leu===null)say('Sin recuento de leucocitos no se puede orientar');
 else if(leu<=5){
  if(fix&&r.leu>5)say('Leucocitos explicables por la sangre','Al descontar los hematíes no queda pleocitosis.');
  if(low)say('Glucosa baja sin pleocitosis','Meningitis muy inicial o en inmunodeprimidos, carcinomatosis meníngea, hipoglucemia.');
  else if(prot>60)say('Proteínas altas sin pleocitosis','Disociación albuminocitológica: Guillain-Barré y otras polirradiculoneuropatías, bloqueo del canal, neuropatía diabética.');
  else if(!o.conclusions.length)say('Sin pleocitosis: poco sugestivo de meningitis');
  if(prot>50&&prot<=60)o.limits.push('Proteínas en el límite: algunas referencias admiten hasta 60 mg/dL.');
  o.limits.push('En inmunodeprimidos o muy al inicio, el LCR puede ser casi normal.');
 }else{
  const neutrophilic=pmn!==null&&pmn>50;
  const veryHigh=leu>2000||neut!==null&&neut>1180;
  if(veryHigh||neutrophilic&&(low||lac>3.9||leu>1000||prot>220)){
   say('Sugiere meningitis bacteriana',neutrophilic||pmn===null?'':'Aunque predominan los mononucleares, el recuento es muy alto para una vírica.');
   o.limits.push('La tuberculosa y la vírica en las primeras 24–48 h también pueden tener predominio de neutrófilos.');
  }else if(neutrophilic){
   say('Predominio de neutrófilos sin otros datos de bacteriana','Vírica en las primeras 24–48 h, bacteriana inicial o ya tratada con antibiótico, foco parameníngeo.');
  }else if(pmn===null){
   say(low||lac>3.9?'Pleocitosis con glucosa baja o lactato alto':'Pleocitosis sin diferencial',low||lac>3.9?'Bacteriana, tuberculosa o fúngica.':'Sin saber si predominan PMN o mononucleares no se distingue bacteriana de vírica.');
  }else if(low||lac>3.9){
   say('Linfocitario con '+(low?'glucosa baja':'lactato alto')+': sugiere tuberculosa o fúngica','También Listeria, bacteriana parcialmente tratada y carcinomatosis meníngea.');
  }else if(glu===null){
   say('Predominio linfocitario','Vírica si la glucosa es normal; tuberculosa o fúngica si es baja.');
  }else if(prot>150||leu>1000){
   say('Linfocitario con glucosa normal, pero atípico para vírica',(prot>150?'Proteínas':'Leucocitos')+' por encima de lo habitual. Tuberculosa, fúngica, neurosífilis, encefalitis.');
  }else say('Sugiere meningitis vírica','Linfocitario con glucosa normal. También encefalitis vírica, neurosífilis, neuroborreliosis, foco parameníngeo o causa autoinmune.');
  o.limits.push('Un antibiótico previo puede cambiar el patrón.');
 }
 if(pres!==null&&pres>25){
  const normal=leu!==null&&leu<=5&&!low&&(prot===null||prot<=60);
  say('Presión de apertura alta',normal?'Con LCR normal: hipertensión intracraneal idiopática, trombosis venosa cerebral.':leu!==null&&leu>5?'Apoya bacteriana, tuberculosa, fúngica (sobre todo criptococo) o carcinomatosis meníngea; en la vírica suele ser normal.':'Hipertensión intracraneal de cualquier causa.');
 }else if(pres!==null&&pres<6)say('Presión de apertura baja','Fístula de LCR, punción lumbar previa.');
 const bad=/malign|neopl[aá]sic|carcinomatos|adenocarcinoma|blastos|linfoma/i,no=/\b(?:no|sin|ausencia|negativ\w*|descarta\w*)\b/i;
 if(r.text('citologia').join('. ').split(/[.;]/).some(x=>bad.test(x)&&!no.test(x)))say('Citología con células malignas','Sugiere carcinomatosis meníngea o infiltración por linfoma o leucemia.');
 else if(leu>5&&pmn!==null&&pmn<=50&&(low||prot>150))o.limits.push('Una citología negativa no descarta carcinomatosis meníngea: la primera la detecta en el 45–75 %.');
 if(eos!==null&&eos>=10)say('Eosinófilos '+n(eos)+' %','Parásitos, algunos hongos, fármacos o material intratecal.');
 if(r.rbc!==null&&r.rbc>=CSF_RBC_MIN||/xantocr/i.test(r.text('aspecto').join(' ')))say(/xantocr/i.test(r.text('aspecto').join(' '))?'Xantocromía':'LCR con hematíes',/xantocr/i.test(r.text('aspecto').join(' '))?'Hemorragia subaracnoidea; también proteínas muy altas o ictericia.':'Punción traumática o hemorragia subaracnoidea.');
 o.table=fluidTable(o.id,{pres,leu,pmn,prot,ratio,glu,lac});
 return o;
}

const CRYSTAL_NO=/\bno\b|\bni\b|negativ|ausen|\bsin\b|ning[uú]n/i;
/** Cristales presentes. La negación se mantiene en la lista («no se observan de urato, pirofosfato»). */
export function crystalsPresent(texts: string[]): string[]|null{
 if(!texts.length)return null;
 const out=new Set<string>();
 for(const t of texts){
  let no=false;
  for(const c of t.split(/[.,;]|\s(?=(?:no|sin|ni|pero)\b)|\sy\s+(?=no\b)/i)){
   if(!c.trim())continue;
   if(CRYSTAL_NO.test(c))no=true;else if(/observan|presencia|presentes?|positiv|abundant|escas|intracel|pero\b/i.test(c))no=false;
   if(no)continue;
   if(/urat|[uú]rico/i.test(c))out.add('urato');
   else if(/pirofosf/i.test(c))out.add('pirofosfato');
   else if(/hidroxiapat|colester|oxalat|corticoid/i.test(c))out.add('otros');
   else if(/observan|presencia|presentes?|positiv|abundant|escas/i.test(c)&&!out.size)out.add('sin identificar');
  }
 }
 if(out.size>1)out.delete('sin identificar');
 return [...out];
}
function synovial(items: Item[]): FluidOrientation{
 const {o,say,find}=draft('sinovial'),r=reader(items,'sinovial'),{leu,pmn}=r,cr=crystalsPresent(r.text('cristales'));
 if(leu!==null)find('Leucocitos '+cellsText(leu),leu>2000);
 if(pmn!==null)find('PMN '+n(pmn)+' %',pmn>50);
 if(cr)find(cr.length?'Cristales: '+cr.join(' y '):'Sin cristales',cr.length>0);
 if(leu===null)o.missing.push('leucocitos');
 if(pmn===null)o.missing.push('porcentaje de PMN');
 if(!cr)o.missing.push('cristales');
 const names=!cr||!cr.length?'':cr.includes('urato')&&cr.includes('pirofosfato')?'gota y pirofosfato':cr.includes('urato')?'gota':cr.includes('pirofosfato')?'pirofosfato cálcico (condrocalcinosis)':'cristales '+(cr[0]==='otros'?'de otro tipo':'sin identificar');
 const septic=leu!==null&&(leu>50000||leu>=25000&&pmn!==null&&pmn>=90);
 if(septic&&names){
  say('Sugiere artritis por cristales, con recuento en rango séptico','Hay cristales ('+names+'), que por sí solos pueden dar recuentos así, pero la infección puede coexistir.');
 }else if(septic){
  say('Sugiere artritis séptica',leu>100000?'Con más de 100.000 leucocitos/µL es más probable, pero no seguro.':'También gota o pirofosfato y artritis reumatoide muy activa pueden dar recuentos así.');
 }else if(names){
  say('Sugiere artritis por cristales: '+names,leu!==null&&leu<=2000?'Con poca inflamación: puede ser un periodo entre brotes o un hallazgo acompañante.':'');
  if(leu===null||leu>2000)o.limits.push('Los cristales no descartan una infección asociada.');
 }else if(leu===null){
  say('Sin recuento de leucocitos no se puede orientar');
 }else if(leu>2000){
  say('Sugiere líquido inflamatorio','Artritis reumatoide, espondiloartritis, cristales no vistos, infección por gonococo, micobacterias, hongos o Lyme'+(leu>=25000?'. Con 25.000/µL o más, la séptica gana peso.':'.'));
  o.limits.push('Una séptica inicial, ya tratada o en inmunodeprimidos puede tener recuentos más bajos.');
 }else if(leu>200){
  say(pmn!==null&&pmn>50?'Recuento bajo, pero con predominio de PMN: dudoso':'Sugiere líquido no inflamatorio (mecánico)',pmn!==null&&pmn>50?'Inflamación leve o inicial; también lupus y otras conectivopatías.':'Artrosis, traumatismo, lesión meniscal, osteonecrosis.');
 }else say('Recuento normal');
 if(r.blood)say('Aspecto hemático','Traumatismo, fractura, anticoagulación, coagulopatía o punción traumática.');
 o.limits.push('No vale para prótesis articulares: sus umbrales son mucho más bajos.');
 o.table=fluidTable(o.id,{leu,pmn,crystals:cr?(cr.length?1:0):null});
 return o;
}

function ascitic(items: Item[]): FluidOrientation{
 const {o,say,find}=draft('ascitico'),r=reader(items,'ascitico'),{leu,pmn}=r;
 const prot=protein(r.get('proteinas')),glu=glucose(r.get('glucosa')),ldh=uL(r.get('ldh')),ada=uL(r.get('ada'));
 const albA=gdl(r.get('albumina')),albS=gdl(serumItem(items,'albumina')),grad=albA!==null&&albS!==null?albS-albA:null;
 // Punción traumática (>10.000 hematíes/µL): 1 PMN menos por cada 250 hematíes.
 const bloody=r.rbc!==null&&r.rbc>10000;
 const abs=leu!==null&&pmn!==null?Math.max(0,leu*pmn/100-(bloody?r.rbc/250:0)):null;
 if(abs!==null)find('PMN '+cellsText(abs)+(bloody?' (corregidos por hematíes)':''),abs>=250);else if(leu!==null)find('Leucocitos '+cellsText(leu),false);
 if(grad!==null)find('GASA '+n(grad,1)+' g/dL',false);
 if(prot!==null)find('Proteínas '+n(prot,1)+' g/dL',false);
 if(ada!==null)find('ADA '+n(ada)+' U/L',ada>=40);
 if(leu===null)o.missing.push('leucocitos');else if(pmn===null&&leu>=250)o.missing.push('porcentaje de PMN');
 if(grad===null)o.missing.push(albA===null?'albúmina en el líquido':'albúmina en sangre');
 if(prot===null)o.missing.push('proteínas');
 if(abs!==null&&abs>=250){
  const sl=serumItem(items,'ldh'),uln=sl&&uL(sl)!==null&&sl.range&&sl.range.high>0?sl.range.high:null;
  const sec=[prot!==null&&prot>1&&'proteínas >1 g/dL',glu!==null&&glu<50&&'glucosa <50 mg/dL',ldh!==null&&uln!==null&&ldh>uln&&'LDH por encima del límite sérico'].filter(Boolean);
  if(sec.length>=2)say('Sugiere peritonitis bacteriana secundaria',sec.join(', ')+': posible perforación o foco intraabdominal.');
  else say('Sugiere peritonitis bacteriana','≥250 PMN/µL: espontánea si hay cirrosis y no hay foco intraabdominal.');
  if(pmn<50)o.limits.push('Predominan los mononucleares: también tuberculosis o carcinomatosis peritoneal.');
 }else if(abs!==null)say('Sin datos de peritonitis bacteriana','Menos de 250 PMN/µL.');
 else if(leu!==null&&leu<250)say('Sin datos de peritonitis bacteriana','Menos de 250 leucocitos/µL en total.');
 if(grad!==null){
  if(grad>=1.1)say('Sugiere hipertensión portal (GASA ≥1,1)',prot===null?'Cirrosis, insuficiencia cardiaca, Budd-Chiari.':prot>=2.5?'Con proteínas ≥2,5 g/dL: insuficiencia cardiaca, Budd-Chiari precoz, pericarditis constrictiva.':'Con proteínas <2,5 g/dL: cirrosis, metástasis hepáticas masivas.');
  else say('Sugiere causa no portal (GASA <1,1)',prot!==null&&prot<2.5?'Con proteínas <2,5 g/dL: síndrome nefrótico.':'Carcinomatosis peritoneal, tuberculosis, pancreatitis.');
 }
 if(ada!==null&&ada>=40)say('ADA alta: sugiere tuberculosis peritoneal','Menos fiable si hay cirrosis.');
 const tg=trig(r.get('tg'));if(tg!==null&&tg>200)say('Sugiere ascitis quilosa','Triglicéridos >200 mg/dL: linfoma y otras neoplasias, cirugía, cirrosis.');
 const above=(k: string,s: string)=>{const a=r.get(k),b=serumItem(items,s);return !!a&&!!b&&unitOf(a)===unitOf(b)&&a.num>b.num;};
 if(above('amilasa','amilasa'))say('Amilasa mayor que en sangre','Puede ser ascitis pancreática o perforación intestinal.');
 if(above('bilirrubina','bili_total'))say('Bilirrubina mayor que en sangre','Puede ser fuga biliar o perforación intestinal alta.');
 if(above('creatinina','creatinina'))say('Creatinina mayor que en sangre','Puede haber orina en el peritoneo.');
 if(!o.conclusions.length)say('Faltan datos para orientar');
 o.table=fluidTable(o.id,{abs,grad,prot,ada,tg});
 return o;
}

function pleural(items: Item[]): FluidOrientation{
 const {o,say,find}=draft('pleural'),r=reader(items,'pleural'),{pmn}=r;
 const list=items.filter(e=>e.section==='liquidos'&&e.fluid==='pleural');
 const light=lightCriteria(list,items),mod=light?'':lightModified(list,items),crit=light||mod;
 const kind=/sugiere trasudado/.test(crit)?'falso':/: exudado/.test(crit)?'exudado':/: trasudado/.test(crit)?'trasudado':null;
 const phItem=r.get('ph'),ph=phItem?phItem.num:null,glu=glucose(r.get('glucosa')),ada=uL(r.get('ada')),eos=percent(r.get('eos')),tg=trig(r.get('tg'));
 if(kind)find(kind==='trasudado'?'Trasudado':'Exudado',kind!=='trasudado');
 if(ph!==null)find('pH '+n(ph,2),ph<7.2);
 if(glu!==null)find('Glucosa '+n(glu)+' mg/dL',glu<60);
 if(pmn!==null)find(pmn>50?'PMN '+n(pmn)+' %':'Mononucleares '+n(100-pmn)+' %',true);
 if(ada!==null)find('ADA '+n(ada)+' U/L',ada>40);
 if(kind===null)o.missing.push('proteínas y LDH en líquido y en sangre');
 if(ph===null)o.missing.push('pH');if(glu===null)o.missing.push('glucosa');if(pmn===null)o.missing.push('porcentaje de PMN o mononucleares');
 const pus=/purulent|\bpus\b/i.test(r.text('aspecto').join(' '));
 const complicated=pus||ph!==null&&ph<7.2||glu!==null&&glu<60;
 if(kind==='trasudado')say('Sugiere trasudado','Insuficiencia cardiaca; también cirrosis, síndrome nefrótico, diálisis.');
 else if(kind==='falso')say('Exudado por criterios, pero probable trasudado','El gradiente de albúmina >1,2 g/dL orienta a insuficiencia cardiaca tratada con diuréticos.');
 if(complicated)say(pus?'Sugiere empiema':'Sugiere derrame paraneumónico complicado o empiema',pus?'Aspecto purulento.':[ph!==null&&ph<7.2&&'pH <7,20',glu!==null&&glu<60&&'glucosa <60 mg/dL'].filter(Boolean).join(' y ')+'. También neoplasia, tuberculosis, artritis reumatoide y rotura esofágica.');
 if(kind!=='trasudado'&&kind!=='falso'){
  if(ada!==null&&ada>40&&pmn!==null&&pmn<50)say('Sugiere tuberculosis pleural','ADA >40 U/L con predominio de mononucleares. También linfoma y artritis reumatoide.');
  else if(ada!==null&&ada>40)say('ADA alta',pmn!==null?'Con predominio de PMN es más propia de empiema o paraneumónico complicado que de tuberculosis.':'Tuberculosis; también empiema y linfoma.');
  else if(pmn!==null&&pmn>50&&!complicated)say((kind==='exudado'?'Exudado con p':'P')+'redominio de PMN','Paraneumónico, embolia pulmonar o proceso abdominal (p. ej. pancreatitis).');
  else if(pmn!==null&&pmn<50&&!complicated)say((kind==='exudado'?'Exudado con p':'P')+'redominio de mononucleares','Neoplasia, tuberculosis, linfoma, embolia pulmonar.');
  else if(kind==='exudado'&&!complicated)say('Exudado','Paraneumónico, neoplasia, tuberculosis, embolia pulmonar.');
 }
 if(eos!==null&&eos>10)say('Eosinófilos '+n(eos)+' %','Aire o sangre en la pleura, fármacos, neoplasia, parásitos.');
 if(tg!==null&&tg>110)say('Sugiere quilotórax','Triglicéridos >110 mg/dL: linfoma, traumatismo o cirugía.');
 const hp=r.get('hematocrito'),hs=bounded(items.find(e=>e.section==='hemograma'&&e.key==='hematocrito'&&!e.historical));
 if(hp&&hs&&hs.num>0&&hp.num/hs.num>=0.5)say('Sugiere hemotórax','Hematocrito del líquido ≥50 % del de la sangre.');
 else if(r.rbc!==null&&r.rbc>100000||r.blood)say('Líquido hemático','Neoplasia, traumatismo, embolia pulmonar, paraneumónico o punción traumática.');
 const am=r.get('amilasa'),as=serumItem(items,'amilasa'),amTop=as&&as.range&&as.range.high>0?as.range.high:as?as.num:null;
 if(am&&amTop!==null&&unitOf(am)===unitOf(as)&&am.num>amTop)say('Amilasa alta','Pancreatitis, rotura esofágica o neoplasia.');
 const bnp=r.get('ntprobnp');if(bnp&&/^(?:pg\/ml|ng\/l)$/.test(unitOf(bnp))&&bnp.num>1500)say('NT-proBNP alto en el líquido','Apoya insuficiencia cardiaca.');
 if(!o.conclusions.length)say('Faltan datos para orientar');
 o.table=fluidTable(o.id,{protRatio:quot(gdl(r.get('proteinas')),gdl(serumItem(items,'proteinas'))),ldhRatio:quot(uL(r.get('ldh')),uL(serumItem(items,'ldh'))),grad:minus(gdl(serumItem(items,'albumina')),gdl(r.get('albumina'))),ph,glu,pmn,mn:pmn===null?null:100-pmn,eos,ada,tg,hct:quot(hp?hp.num:null,hs?hs.num:null),bnp:bnp&&/^(?:pg\/ml|ng\/l)$/.test(unitOf(bnp))?bnp.num:null});
 return o;
}

const REVIEWERS: Record<string,(items: Item[])=>FluidOrientation>={lcr:csf,sinovial:synovial,ascitico:ascitic,pleural};
/** Orientación de cada líquido presente en la analítica actual. */
export function fluidReview(items: Item[]): {fluids: FluidOrientation[]; sources: [string,string][]}{
 const ids=Object.keys(REVIEWERS).filter(id=>items.some(e=>e.section==='liquidos'&&e.fluid===id&&!e.historical));
 return {fluids:ids.map(id=>REVIEWERS[id](items)),sources:FLUID_SOURCES};
}
