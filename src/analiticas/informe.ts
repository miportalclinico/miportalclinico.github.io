import type {Item, Parsed, FormatOptions, FormatResult} from './tipos';
import {ENZYMES, NEVER, ORDER, TITLES, sorted} from './catalogo';
import {serologyParts} from './micro';
import {asCells, clean, displayNum, plain} from './texto';
import {FLUID_ORDER, FLUID_TITLES} from './liquidos';

export function first(items,key){return items.find(x=>x.key===key)}
export function historicalLabel(e: Item): string{return e.historical?' ('+(e.historicalDate||'resultado de analíticas anteriores')+')':'';}
export function textValue(e: Item,showUnits: boolean): string{return e.raw+(showUnits&&e.unit?' '+e.unit:'')+historicalLabel(e);}
export function fullValue(e: Item,opts): string{if(e.qualitative)return (e.raw?e.short+': '+e.raw:e.short)+historicalLabel(e);if(opts.normal&&opts.profile!=='alterados'&&e.abnormal==='normal'&&!e.historical)return e.short+' normal';return e.short+' '+textValue(e,opts.units);}
export function formattedCell(n,units=true){return displayNum(Math.round(n),0)+(units?'/mm3':'');}
// VCM y HCM en palabras: manda el intervalo del laboratorio; si no lo trae, 80–100 fL y 27–33 pg.
const RED_CELL={vcm:{low:'microcitosis',normal:'normocitosis',high:'macrocitosis',min:80,max:100},hcm:{low:'hipocromía',normal:'normocromía',high:'hipercromía',min:27,max:33}};
export function redCellText(e: Item,opts): string{
 const w=RED_CELL[e.key];
 if(!w||!opts.redCellWords||e.historical||!Number.isFinite(e.num)||(!e.abnormal&&/[<>≤≥]/.test(e.raw)))return fullValue(e,opts);
 return w[e.abnormal||(e.num<w.min?'low':e.num>w.max?'high':'normal')]||fullValue(e,opts);
}
export function makeHemogram(items,opts,profile){
 // «Resumido» es una plantilla cerrada y no añade parámetros adicionales.
 if(opts.hemogramShort){
  const pick=k=>items.find(e=>e.key===k&&(k==='neutro'||k==='linfo'||k==='leucocitos'||k==='plaquetas'?asCells(e)!==null:true));
  const parts=[];
  for(const k of ['hb','vcm','hcm']){const e=pick(k);if(e)parts.push(redCellText(e,opts));}
  const w=pick('leucocitos');const n=pick('neutro'),l=pick('linfo');
  if(w){let line='Leucocitos '+formattedCell(asCells(w),true)+historicalLabel(w);const differ=[];
   if(n)differ.push('neutrófilos '+formattedCell(asCells(n),true)+historicalLabel(n));
   if(l)differ.push('linfocitos '+formattedCell(asCells(l),true)+historicalLabel(l));
   if(differ.length)line+=' ('+differ.join(', ')+')';parts.push(line);
  }else{
   if(n)parts.push('Neutrófilos '+formattedCell(asCells(n),true)+historicalLabel(n));
   if(l)parts.push('Linfocitos '+formattedCell(asCells(l),true)+historicalLabel(l));
  }
  const pl=pick('plaquetas');if(pl)parts.push('Plaquetas '+formattedCell(asCells(pl),true)+historicalLabel(pl));
  return parts;
 }
 const arr=[];const skip=new Set(['hematíes']);
 // All white cells and platelets are always /mm3, regardless of the units toggle.
 const choose=k=>{if(['leucocitos','neutro','linfo','mono','eos','baso','plaquetas','retic_abs'].includes(k))return items.find(x=>x.key===k&&asCells(x)!==null)||items.find(x=>x.key===k&&x.unit!=='%');return items.find(x=>x.key===k);};
 const used=new Set();const add=(e,label?)=>{if(!e)return;used.add(e);if(skip.has(e.key))return;
  if(['leucocitos','neutro','linfo','mono','eos','baso','plaquetas','retic_abs'].includes(e.key)){
   const n=asCells(e);if(n!==null)arr.push((label||e.short)+(opts.normal&&opts.profile!=='alterados'&&e.abnormal==='normal'&&!e.historical?' normal':' '+formattedCell(n,true)+historicalLabel(e)));
   else if(e.unit!=='%')arr.push((label||e.short)+' '+textValue(e,true));
  }else arr.push(redCellText(e,opts));
 };
 for(const k of ['hb','hematocrito','vcm','hcm','chcm','ade'])add(choose(k));
 // En hemograma completo, el diferencial absoluto forma parte de la línea
 // de leucocitos y NO se repite como determinaciones independientes.
 const white=choose('leucocitos');
 const whiteDiff=[];
 for(const k of ['neutro','linfo','mono','eos','baso']){
  const e=choose(k);if(!e)continue;
  used.add(e);
  const n=asCells(e);
  if(n===null){if(e.unit!=='%')whiteDiff.push(e.short+' '+textValue(e,true));continue;}
  let label=e.short.toLowerCase()+' '+formattedCell(n,true)+historicalLabel(e);
  if(opts.differentialPct){const pct=items.find(x=>x.key===k&&x.unit.includes('%'));if(pct)label+=' ('+pct.raw+' %)';}
  whiteDiff.push(label);
 }
 if(white){
  add(white);
  if(whiteDiff.length&&arr.length)arr[arr.length-1]+=' ('+whiteDiff.join(', ')+')';
 }else if(whiteDiff.length)arr.push(...whiteDiff);
 const ne=choose('neutro'),li=choose('linfo');const n=ne?asCells(ne):null,l=li?asCells(li):null;
 if(opts.rnl&&n!==null&&l>0&&!ne.historical&&!li.historical)arr.push('Ratio neutrófilo-linfocito (RNL) '+displayNum(n/l,2));
 add(choose('plaquetas'));add(choose('vpm'));add(choose('retic_abs'));add(choose('retic'));
 // Additional supported hematology parameters not covered above.
 for(const e of items)if(!used.has(e)&&!skip.has(e.key)&&e.unit!=='%'&&!['neutro','linfo','mono','eos','baso'].includes(e.key))add(e);
 return arr;
}
export function makeBio(items,opts,profile,needsReview){const arr=[];const normal=[];const list=[...items];for(const e of list){if(ENZYMES.has(e.key)){
   if(profile==='completo'){arr.push(fullValue(e,opts));continue;}
   if(e.abnormal==='normal'){normal.push(e.short);continue;}
   if(e.abnormal==='high'||e.abnormal==='low'){arr.push(fullValue(e,opts));continue;}
   // Without an explicit range/flag we do not conclude normality.
   needsReview.push({line:e.line,reason:'Enzima sin rango o indicador de alteración; no se puede clasificar'});continue;
  }else arr.push(fullValue(e,opts));}
 if(normal.length&&profile!=='completo')arr.push(normal.join(', ')+' '+(normal.length===1?'normal':'normales'));
 return arr;
}
// Iones de sangre, orina y líquidos biológicos: con símbolos (por defecto) o con su nombre.
const ION_LABELS: Record<string, Record<string, string>>={
 simbolos:{sodio:'Na',potasio:'K',cloro:'Cl',calcio:'Ca',calcio_corr:'Ca corregido',calcio_ionico:'Ca iónico',calcio_ionico_ph:'Ca iónico a pH 7,4',magnesio:'Mg',fosforo:'P',zinc:'Zn',cobre:'Cu',selenio:'Se',plomo:'Pb'},
 nombres:{sodio:'sodio',potasio:'potasio',cloro:'cloro',calcio:'calcio',calcio_corr:'calcio corregido',calcio_ionico:'calcio iónico',calcio_ionico_ph:'calcio iónico a pH 7,4',magnesio:'magnesio',fosforo:'fosfato',zinc:'zinc',cobre:'cobre',selenio:'selenio',plomo:'plomo'},
};
export function labelIons(items: Item[],symbols: unknown): Item[]{
 const labels=symbols===false?ION_LABELS.nombres:ION_LABELS.simbolos;
 return items.map(e=>{
  // sodio, sodio_orina, sodio_creat_orina (cociente) y liq_pleural_sodio son el mismo ion.
  const m=e.key.match(/^(?:liq_[a-z]+_)?(sodio|potasio|cloro|calcio_corr|calcio_ionico_ph|calcio_ionico|calcio|magnesio|fosforo|zinc|cobre|selenio|plomo)(_creat)?(?:_orina)?$/);
  return m?{...e,short:labels[m[1]]+(m[2]?'/creatinina':'')}:e;
 });
}
export function makeLipid(items,opts){const arr=[];for(const e of items)arr.push(fullValue(e,opts));if(opts.nonhdl&&!first(items,'col_non_hdl')){const t=first(items.filter(e=>!e.historical),'col_total'),h=first(items.filter(e=>!e.historical),'col_hdl');if(t&&h&&clean(t.unit)===clean(h.unit)&&t.num>=h.num&&Number.isFinite(t.num)&&Number.isFinite(h.num)){const val=Math.round((t.num-h.num)*100)/100;const needle=arr.findIndex(s=>s.startsWith('LDL '));arr.splice(needle<0?arr.length:needle+1,0,'no-HDL '+displayNum(val,2)+(opts.units&&t.unit?' '+t.unit:''));}}
 return arr;
}
export function makeGas(items,opts,gasType){
 if(!items.length)return '';
 const find=k=>first(items,k),fio=find('fio2'),lact=find('lactato');
 const standard=(base,std)=>{
  const e=find(base),st=find(std);
  if(!e)return st?fullValue(st,opts):'';
  let txt=fullValue(e,opts);
  if(opts.includeStandard&&st){
   const same=clean(e.unit||'')===clean(st.unit||'');
   txt+=' ('+st.raw+(opts.units&&!same&&st.unit?' '+st.unit:'')+')';
  }
  return txt;
 };
 const withStdCompact=()=>{
  const a=find('hco3'),st=find('hco3_std');
  if(!a||!Number.isFinite(a.num))return '';
  return displayNum(a.num,1)+(opts.includeStandard&&st&&Number.isFinite(st.num)?' ('+displayNum(st.num,1)+')':'');
 };
 let detail='',fmt=opts.gasFormat||'barras';
 if(fmt==='completo'){
  const ordered=['ph','pco2','po2','hco3','co2_total','be','so2'];
  const parts=[];
  for(const k of ordered){
   if(k==='hco3') {const s=standard('hco3','hco3_std');if(s)parts.push(s);}
   else if(k==='be') {const s=standard('be','be_std');if(s)parts.push(s);}
   else {const e=find(k);if(e)parts.push(fullValue(e,opts));}
  }
  for(const k of ['hco3_std','be_std'])if(!find(k.replace('_std',''))&&find(k))parts.push(fullValue(find(k),opts));
  for(const e of items)if(!ordered.includes(e.key)&&!['hco3_std','be_std','fio2','lactato'].includes(e.key))parts.push(fullValue(e,opts));
  detail=parts.join(', ');
 }else if(fmt==='etiquetado'){
  const parts=[];
  for(const k of ['ph','pco2','po2','hco3','so2']){
   if(k==='hco3'){const s=standard('hco3','hco3_std');if(s)parts.push(s);}
   else {const e=find(k);if(e)parts.push(fullValue(e,opts));}
  }
  if(!find('hco3')&&find('hco3_std'))parts.push(fullValue(find('hco3_std'),opts));
  detail=parts.join(', ');
 }else{
  const d=['ph','pco2','po2','hco3'].map(find);
  if(d.every(e=>e&&Number.isFinite(e.num))){
   detail=displayNum(d[0].num,2)+'/'+displayNum(d[1].num,1)+'/'+displayNum(d[2].num,1)+'/'+withStdCompact();
  }else{
   detail=['ph','pco2','po2','hco3'].map(k=>k==='hco3'?standard('hco3','hco3_std'):(find(k)?fullValue(find(k),opts):'')) .filter(Boolean).join(', ');
  }
 }
 // En los formatos breves, COHb y MetHb solo si están altas (o si es lo único que se pidió).
 if(fmt!=='completo')for(const [k,top] of [['cohb',5],['methb',1.5]] as [string,number][]){const e=find(k);if(e&&(!find('ph')||(e.abnormal?e.abnormal==='high':e.num>top)))detail+=(detail?', ':'')+fullValue(e,opts);}
 if(gasType==='arterial'&&fio)detail+=(detail?', ':'')+'FiO₂ '+textValue(fio,opts.units);
 if(lact)detail+=(detail?', ':'')+'lactato '+textValue(lact,opts.units);
 return detail;
}
export function normalizeMicroComment(t){if(/productora de betalactamasa de espectro extendido|productora de blee/i.test(String(t)))return 'BLEE';return String(t).trim().toLocaleLowerCase('es').replace(/\b(?:blee|sarm|kpc|ampc|ndm|vim|imp|oxa|eucast|mrsa|vre|esbl)\b/gi,m=>m.toUpperCase()).replace(/\s+/g,' ');}
// Tildes en los antibióticos del antibiograma (el lector los guarda sin tildes).
const DRUG_ACCENTS: Record<string, string>={'amoxicilina/clavulanico':'amoxicilina/clavulánico','nitrofurantoina':'nitrofurantoína','acido fusidico':'ácido fusídico','acido nalidixico':'ácido nalidíxico','ampicilina/sulbactam':'ampicilina/sulbactam'};
export function accentDrug(x: string): string{const m=x.match(/^([^(]+?)(\s*\(.*)?$/);if(!m)return x;const base=DRUG_ACCENTS[m[1].trim()];return base?base+(m[2]||''):x;}
export function makeMicro(cultures,others,opts){const arr=[];for(const c of cultures){let line=c.name+(c.date?' ('+c.date+')':'')+': ';let status=c.status;
 if(!status&&c.organism)status='positivo';
 if(status==='negativo')line+=/s$/i.test(c.name)?'negativos':'negativo';else if(status==='positivo')line+=c.organism?c.organism:'positivo';else if(status==='pendiente')line+='PENDIENTE';else if(c.organism)line+=c.organism;else continue;
 if(c.count)line+=' ('+c.count+')';if(c.comments.length)line+=' ('+c.comments.map(normalizeMicroComment).join('; ')+')';const antibiogram=[];for(const k of (opts.microSummary?[]:['S','I','R'])){
  const vals=c.sens[k].map(x=>accentDrug(opts.cmi?x:x.replace(/\s*\((?:CMI|MIC)\s*[^)]*\)/gi,'')));if(vals.length)antibiogram.push(opts.microDetail?vals.map(x=>x+' ('+k+')').join(', '):({S:'Sensible',I:'Sensible con exposición incrementada (I)',R:'Resistente'})[k]+': '+vals.join(', '));
 }
 if(antibiogram.length)line+='\n        '+antibiogram.join('\n        ');
 arr.push(line);
 }
 for(const e of others)arr.push(fullValue(e,opts));return arr;
}

// Conservatively infer units and broad orientation ranges only for unambiguous values.
// These are NOT laboratory-specific reference ranges. Preserve any range/unit supplied by the lab.
export const UNIT_FALLBACK={
 sodio:{unit:'mmol/L',min:70,max:200},potasio:{unit:'mmol/L',min:1,max:12},cloro:{unit:'mmol/L',min:60,max:160},
 hb:{unit:'g/dL',min:2,max:28},hematocrito:{unit:'%',min:5,max:80},vcm:{unit:'fL',min:30,max:160},hcm:{unit:'pg',min:10,max:60},
 creatinina:{unit:'mg/dL',min:0.05,max:15},urea:{unit:'mg/dL',min:2,max:300},
 glucosa:{unit:'mg/dL',min:20,max:900},pcr:{unit:'mg/L',min:0,max:500},
 inr:{unit:'',min:0.2,max:20},
};
export function enrichItem(e,opts){
 const v={...e};
 if(!Number.isFinite(v.num))return v;
 if(opts.inferUnits&&!v.unit&&UNIT_FALLBACK[v.key]){
  const def=UNIT_FALLBACK[v.key];
  if(v.num>=def.min&&v.num<=def.max&&def.unit){v.unit=def.unit;v.unitInferred=true;}
 }
 return v;
}

// Cálculos derivados explícitos. Si falta un valor o las unidades son ambiguas, se omite el cálculo.
// Sangre y orina deben corresponder a muestras compatibles: el usuario debe comprobar simultaneidad.
export function inUnit(e,kind){if(!e||!Number.isFinite(e.num)||!e.unit||/[<>≤≥]/.test(e.raw))return null;
 const u=clean(e.unit).replace(/\s/g,'').replace(/µ/g,'u');const n=e.num;
 if(kind==='creat'){
  if(u==='mg/dl')return n;
  if(u==='mg/l')return n/10;
  if(u==='umol/l')return n/88.4;
  if(u==='mmol/l')return n*11.312;
 }
 if(kind==='urea'){
  if(u==='mg/dl')return n;
  if(u==='mg/l')return n/10;
  if(u==='mmol/l')return n*6.006;
 }
 if(kind==='sodio'||kind==='cloro'||kind==='hco3'){
  if(u==='mmol/l'||u==='meq/l')return n;
 }
 if(kind==='albumina'){
  if(u==='g/dl')return n;
  if(u==='g/l')return n/10;
 }
 if(kind==='transferrina'){
  if(u==='mg/dl')return n;
  if(u==='g/l')return n*100;
 }
 return null;
}
export function urineGap(items){
 const pick=(k,section='orina_bioq')=>{const a=items.filter(x=>x.key===k&&x.section===section&&!x.historical);return a.length===1&&Number.isFinite(a[0].num)&&!/[<>≤≥]/.test(a[0].raw)&&!a[0].unitInferred?a[0]:null;};
 const conv=(k,type,section?)=>{const e=pick(k,section);if(!e)return null;const u=clean(e.unit).replace(/\s/g,'');if(type==='osm')return ['mosm/kg','mosm/kg h2o','mosm/kgh2o','mosmol/kg'].includes(u)?e.num:null;if(['mmol/l','meq/l'].includes(u)&&type==='ion')return e.num;if(u==='mmol/l'&&type!=='ion')return e.num;if(u==='mg/dl')return e.num/({urea:6,uun:2.8,glucose:18}[type]||NaN);if(u==='mg/l')return e.num/10/({urea:6,uun:2.8,glucose:18}[type]||NaN);return null;};
 const os=conv('osmol_orina','osm'),na=conv('sodio_orina','ion'),k=conv('potasio_orina','ion'),ur=conv('urea_orina','urea')??conv('uun_orina','uun'),g=conv('glucosa_orina','glucose')??conv('glucosa_orina','glucose','orina_sistema');if(![os,na,k,ur,g].every(v=>v!==null&&Number.isFinite(v)&&v>=0))return null;const calc=2*(na+k)+ur+g,gap=os-calc;return {gap,calc,ammonium:gap>=0?gap/2:null};
}
export function summaryParts(elems,sec){const e=k=>elems.find(x=>x.key===k&&!x.historical),val=x=>x.short+' '+x.raw+historicalLabel(x),out=[];const normal=x=>x.abnormal==='normal'&&!x.rangeInferred;const cells=k=>elems.find(x=>x.key===k&&asCells(x)!==null&&!x.historical);if(sec==='hemograma'){const hb=e('hb');if(hb){const morph=[];if(e('vcm')?.abnormal==='low')morph.push('microcítica');else if(e('vcm')?.abnormal==='high')morph.push('macrocítica');if(e('hcm')?.abnormal==='low')morph.push('hipocrómica');out.push('Hb '+hb.raw+(morph.length?' ('+morph.join(' e ')+')':''));}const w=cells('leucocitos'),n=cells('neutro'),pl=cells('plaquetas');if(w)out.push('Leucocitos '+formattedCell(asCells(w),false)+(n?' (neutrófilos '+formattedCell(asCells(n),false)+')':''));else if(n)out.push('Neutrófilos '+formattedCell(asCells(n),false));if(pl)out.push('Plaquetas '+formattedCell(asCells(pl),false));return out;}
 if(sec==='coagulacion'){const relevant=elems.filter(x=>!x.historical),ab=relevant.filter(x=>!normal(x));return [...ab.map(val),...(relevant.some(normal)?[ab.length?'resto normal':'normal']:[])];}
 if(sec==='bioquimica'){for(const k of ['glucosa','urea','creatinina','fg']){const x=e(k);if(x&&(k!=='urea'||!normal(x)))out.push(k==='fg'&&(x.num>60||x.num===60&&/^>/.test(x.raw))&&!/^</.test(x.raw)?'FG normal':val(x));}const ions=['sodio','potasio','cloro','calcio','calcio_corr','calcio_ionico','calcio_ionico_ph','magnesio','fosforo','zinc','cobre','selenio','plomo'].map(e).filter(Boolean);out.push(...ions.filter(x=>!normal(x)).map(val));if(ions.some(normal))out.push(ions.some(x=>!normal(x))?'resto de iones determinados normales':'iones determinados normales');const enz=['ast','alt','ggt','alp','ldh','cpk','bili_total','bili_directa','bili_indirecta'].map(e).filter(Boolean);out.push(...enz.filter(x=>!normal(x)).map(val));if(enz.some(normal))out.push(enz.filter(normal).map(x=>x.short).join(', ')+' normal'+(enz.filter(normal).length>1?'es':''));out.push(...['amonio','haptoglobina'].map(e).filter(x=>x&&!normal(x)).map(val));return out;}
 if(sec==='ferrico')return ['ferritina','sat_trans'].map(e).filter(Boolean).map(val);
 if(sec==='gasometria'){const a=['ph','pco2','po2','hco3'].map(e);return a.some(Boolean)?['pH/pCO₂/pO₂/HCO₃ '+a.map(x=>x?x.raw:'—').join('/')+(e('lactato')?', lactato '+e('lactato').raw:'')]:[];}
 if(sec==='cardiacos')return elems.filter(x=>x.key==='ntprobnp').map(x=>x.raw);if(['pcr','pct'].includes(sec))return elems.map(val);return null;
}
export function derivedUrine(items,opts){const blood=items.filter(x=>x.section==='bioquimica');
 const urine=items.filter(x=>x.section==='orina_bioq');
 const by=(arr,k)=>first(arr,k);
 const pNa=inUnit(by(blood,'sodio'),'sodio'),pCr=inUnit(by(blood,'creatinina'),'creat'),pUrea=inUnit(by(blood,'urea'),'urea');
 const uNa=inUnit(by(urine,'sodio_orina'),'sodio'),uCr=inUnit(by(urine,'creatinina_orina'),'creat'),uUrea=inUnit(by(urine,'urea_orina'),'urea');
 const good=(...xs)=>xs.every(x=>x!==null&&Number.isFinite(x)&&x>0);
 const o=[];
 if(opts.fena&&good(uNa,pCr,pNa,uCr))o.push('FeNa '+displayNum(100*uNa*pCr/(pNa*uCr),2)+' %');
 if(opts.feurea&&good(uUrea,pCr,pUrea,uCr))o.push('FeUrea '+displayNum(100*uUrea*pCr/(pUrea*uCr),2)+' %');
 if(opts.ureaRatio&&good(uUrea,pUrea))o.push('urea orina/suero '+displayNum(uUrea/pUrea,2));
 if(opts.crRatio&&good(uCr,pCr))o.push('creatinina orina/suero '+displayNum(uCr/pCr,2));
 if(opts.rfi&&good(uNa,pCr,uCr))o.push('IFR '+displayNum(uNa*pCr/uCr,2));
 return o;
}
export function derivedGas(allItems,opts){if(!opts.anionGap&&!opts.deltaRatio)return[];
 const blood=allItems.filter(x=>x.section==='bioquimica');const gas=allItems.filter(x=>x.section==='gasometria');
 const unique=(arr,k)=>{const a=arr.filter(x=>x.key===k&&!x.historical);return a.length===1?a[0]:null;};const na=inUnit(unique(blood,'sodio'),'sodio'),cl=inUnit(unique(blood,'cloro'),'cloro'),bicarb=inUnit(unique(gas,'hco3'),'hco3');
 if(na===null||cl===null||bicarb===null)return[];
 const ag=na-cl-bicarb;let agCorr=ag;
 const alb=inUnit(unique(blood,'albumina'),'albumina');
 if(alb!==null&&alb<4&&alb>=0)agCorr=ag+2.5*(4-alb);
 const out=[];
 if(opts.anionGap){out.push('anion gap '+displayNum(ag,1)+' mmol/L');if(agCorr!==ag)out.push('anion gap corregido por albúmina '+displayNum(agCorr,1)+' mmol/L');}
 // Delta ratio is an elevated-anion-gap acidosis index. Do not compute in non-applicable contexts.
 if(opts.deltaRatio&&bicarb<24&&agCorr>12){out.push('razón delta-delta '+displayNum((agCorr-12)/(24-bicarb),2));}
 return out;
}
export function derivedTibc(items,opts){if(!opts.tibc)return'';
 const t=first(items.filter(x=>x.section==='ferrico'),'transferrina');const tf=inUnit(t,'transferrina');
 if(tf===null||tf<=0)return'';
 // The multiplier depends on laboratory assay. Explicit label as an estimate, not a measured value.
 return 'TIBC '+displayNum(tf*1.4,1)+' µg/dL';
}

// Sistemático (tira) de orina: estas pruebas solo se escriben si están alteradas.
// Densidad y pH se escriben siempre; la bioquímica de orina, también. Si no hay nada alterado, «sistemático normal».
const STRIP_ALWAYS=new Set(['densidad','ph_orina']);
const STRIP_ONLY_ALTERED=new Set(['nitrito_orina','glucosa_orina','proteinas','proteinuria','cetonas_orina','bili_orina','urobilinogeno_orina','hematíes_orina','hem_orina','leucocitos_orina','leuc_orina']);
const isSediment=(e: Item)=>e.key.startsWith('sedimento_');
function stripNormal(e: Item): boolean{
 if(e.qualitative)return /^(?:negativo|normal|no detectado)$/i.test(e.raw.trim());
 if(e.flag||e.abnormal==='high'||e.abnormal==='low')return false;
 return e.abnormal==='normal'||e.num===0||/^\s*[<≤]/.test(e.raw);
}
export const isPending=(e: Item)=>/^\s*PENDIENTE\b/i.test(String(e.raw||''));
export function urineForReport(elems: Item[],pendingStrip=false): Item[]{
 const isStrip=(e: Item)=>e.section!=='orina_bioq'&&STRIP_ONLY_ALTERED.has(e.key);
 const kept=elems.filter(e=>!(isStrip(e)&&stripNormal(e)));
 // Con dos o más pruebas de la tira y ninguna alterada ni pendiente, se resume en una frase tras la densidad y el pH.
 const current=elems.filter(e=>isStrip(e)&&!e.historical);
 if(current.length>1&&current.every(stripNormal)&&!pendingStrip){
  const at=kept.reduce((n,e,i)=>STRIP_ALWAYS.has(e.key)?i+1:n,0);
  kept.splice(at,0,{key:'sistematico_normal',name:'Sistemático de orina',short:'sistemático normal',section:'orina_sistema',num:NaN,raw:'',unit:'',range:null,abnormal:null,line:'',qualitative:true});
 }
 // Glucosa medida y de la tira: se deja la alterada; si lo están las dos, la medida.
 const strip=kept.find(e=>e.key==='glucosa_orina'&&e.section==='orina_sistema'&&!e.historical&&!/^pendiente/i.test(e.raw));
 const measured=kept.find(e=>e.key==='glucosa_orina'&&e.section==='orina_bioq'&&!e.historical&&Number.isFinite(e.num));
 const drop=!strip||!measured?null:measured.abnormal==='high'?strip:measured.abnormal==='normal'?measured:null;
 return kept.filter(e=>e!==drop&&!isSediment(e));
}
// Texto del sedimento, en una sola frase: va siempre al final de la orina.
function sedimentText(elems: Item[]): string{
 const list=elems.filter(isSediment);
 return list.length?'sedimento: '+list.map(e=>e.raw+historicalLabel(e)).join(', '):'';
}

// Unificamos resultados y cálculos de orina bajo un solo encabezado de informe.
// Líquidos biológicos: una línea por líquido, aparte de la sangre.
// «- Líquido pleural (aspecto …): pH 7,180, hematíes 2.000/µL, leucocitos 273/µL (PMN 88 %, MN 12 %), …»
export function fluidValue(e: Item,opts): string{
 const v=e.qualitative?e.raw:textValue(e,opts.units).replace(/ (\/(?:µL|uL|μL|mm3|mm³))/,'$1');
 return e.short+' '+v;
}
export function makeFluids(items: Item[],allItems: Item[],opts): string[]{
 const byFluid: Record<string, Item[]>={};
 for(const e of items)(byFluid[e.fluid||'otro']??=[]).push(e);
 const out=[];
 for(const id of Object.keys(byFluid)){
  const key=(e: Item)=>e.key.replace('liq_'+id+'_','');
  const list=[...byFluid[id]].sort((a,b)=>{const ai=FLUID_ORDER.indexOf(key(a)),bi=FLUID_ORDER.indexOf(key(b));return (ai<0?999:ai)-(bi<0?999:bi);});
  const get=(k: string)=>list.find(e=>key(e)===k);
  const aspect=get('aspecto'),pmn=get('pmn'),mn=get('mn');
  const parts=[];
  for(const e of list){
   const k=key(e);
   if(k==='aspecto')continue;
   if((k==='pmn'||k==='mn')&&get('leucocitos'))continue;
   if(k==='leucocitos'&&(pmn||mn)){parts.push(fluidValue(e,opts)+' ('+[pmn,mn].filter(Boolean).map(x=>fluidValue(x,opts)).join(', ')+')');continue;}
   parts.push(fluidValue(e,opts));
  }
  const notes=[];
  if(id==='pleural'){
   const light=opts.light!==false?lightCriteria(list,allItems):'';if(light)notes.push(light);
   const mod=opts.lightMod!==false?lightModified(list,allItems):'';if(mod)notes.push(mod);
  }
  if(!parts.length&&!aspect)continue;
  out.push('- '+(FLUID_TITLES[id]||'Líquido biológico')+(aspect?' (aspecto '+aspect.raw+')':'')+(parts.length?': '+parts.join(', '):'')+'.'+notes.map(x=>' '+x.charAt(0).toUpperCase()+x.slice(1)+'.').join(''));
 }
 return out;
}
// Ayudas para los criterios de Light: solo cifras exactas y actuales, en unidades conocidas.
function exactItem(e: Item|undefined|null): Item|null{return e&&Number.isFinite(e.num)&&!/[<>≤≥]/.test(e.raw)&&!e.historical?e:null;}
export function gdl(e: Item|null): number|null{if(!e)return null;const u=clean(e.unit).replace(/\s/g,'');return u==='g/dl'?e.num:u==='g/l'?e.num/10:null;}
export function uL(e: Item|null): number|null{if(!e)return null;const u=clean(e.unit).replace(/\s/g,'');return /^(?:u|ui|iu)\/l$/.test(u)?e.num:null;}
export function mgdl(e: Item|null): number|null{if(!e)return null;const u=clean(e.unit).replace(/\s/g,'');return u==='mg/dl'?e.num:u==='mmol/l'?e.num*38.67:null;}
function pleuralItem(fluid: Item[],k: string): Item|null{return exactItem(fluid.find(e=>e.key==='liq_pleural_'+k));}
// Valor en sangre: solo si hay uno, del apartado de bioquímica y de esta analítica.
export function serumItem(all: Item[],k: string): Item|null{const a=all.filter(e=>e.section==='bioquimica'&&e.key===k&&!e.historical);return a.length===1?exactItem(a[0]):null;}
const n2=(n: number)=>displayNum(n,2);
// Criterios de Light: con proteínas y LDH medidas en sangre en el mismo texto.
// Exudado si se cumple cualquiera: proteínas L/S > 0,5; LDH L/S > 0,6; LDH del
// líquido > 2/3 del límite alto de la LDH sérica (si el laboratorio lo da).
// Si sale exudado y hay albúmina en sangre, gradiente de albúmina S−L > 1,2 g/dL:
// trasudado mal clasificado (típico con diuréticos).
export function lightCriteria(fluid: Item[],allItems: Item[]): string{
 const fp=gdl(pleuralItem(fluid,'proteinas')),fl=uL(pleuralItem(fluid,'ldh'));
 const sl0=serumItem(allItems,'ldh'),sp=gdl(serumItem(allItems,'proteinas')),sl=uL(sl0);
 if(fp===null||fl===null||sp===null||sl===null||sp<=0||sl<=0)return '';
 const rp=fp/sp,rl=fl/sl,met=['proteínas L/S '+n2(rp)+(rp>0.5?' (>0,5)':''),'LDH L/S '+n2(rl)+(rl>0.6?' (>0,6)':'')];
 const uln=sl0.range&&Number.isFinite(sl0.range.high)&&sl0.range.high>0?sl0.range.high:null;
 const third=uln!==null&&fl>uln*2/3;
 if(uln!==null)met.push('LDH del líquido '+(third?'>':'≤')+' 2/3 del límite alto sérico');
 const exud=rp>0.5||rl>0.6||third;
 let out='criterios de Light: '+(exud?'exudado':'trasudado')+' ('+met.join('; ')+')';
 const fa=gdl(pleuralItem(fluid,'albumina')),sa=gdl(serumItem(allItems,'albumina'));
 if(exud&&fa!==null&&sa!==null){const grad=sa-fa;out+=', gradiente de albúmina S−L '+n2(grad)+' g/dL'+(grad>1.2?' (>1,2: sugiere trasudado, p. ej. con diuréticos)':'');}
 return out;
}
// Light modificados (abreviados, sin sangre): exudado si proteínas del líquido
// > 2,9 g/dL, colesterol del líquido > 45 mg/dL o LDH del líquido > 0,45 × límite
// alto de la LDH sérica. Se valora con los que haya; si ninguno se cumple y falta
// alguno, no se concluye trasudado.
export function lightModified(fluid: Item[],allItems: Item[]): string{
 const fp=gdl(pleuralItem(fluid,'proteinas')),fc=mgdl(pleuralItem(fluid,'colesterol')),fl=uL(pleuralItem(fluid,'ldh'));
 const sl0=serumItem(allItems,'ldh');const uln=sl0&&uL(sl0)!==null&&sl0.range&&Number.isFinite(sl0.range.high)&&sl0.range.high>0?sl0.range.high:null;
 const met=[],miss=[];let exud=false;
 if(fp!==null){const x=fp>2.9;exud||=x;met.push('proteínas '+(x?'>':'≤')+' 2,9 g/dL');}else miss.push('proteínas');
 if(fc!==null){const x=fc>45;exud||=x;met.push('colesterol '+(x?'>':'≤')+' 45 mg/dL');}else miss.push('colesterol');
 if(fl!==null&&uln!==null){const x=fl>0.45*uln;exud||=x;met.push('LDH '+(x?'>':'≤')+' 0,45 × límite alto sérico');}else miss.push('LDH frente al límite alto sérico');
 if(!met.length)return '';
 if(exud)return 'criterios de Light modificados: exudado ('+met.filter(x=>x.includes('>')&&!x.includes('≤')).join('; ')+')';
 return 'criterios de Light modificados: '+(miss.length?'ningún criterio de exudado con los datos disponibles ('+met.join('; ')+'; falta '+miss.join(', ')+')':'trasudado ('+met.join('; ')+')');
}
export const URINE_SECTIONS=new Set(['orina','orina_bioq','orina_sistema','indices_renales']);
export function reportSection(section){return URINE_SECTIONS.has(section)?'orina':section;}
export const EGFR_LABEL='FGe (CKD-EPI 2021)';
export function format(parsed: Parsed,opts: FormatOptions,selected?: Record<string, boolean>,extras: {calculationItems?: Item[]; sodiumCorrection?: any; egfr?: string; bySection?: any}={}): FormatResult{
 const sections: Record<string, string>={},ignored=[],pending=parsed.personal?[]:[...parsed.unrecognized],out=[];
 if(parsed.personal)return{output:'',sections:{},pending,ignored,blocked:'Se han detectado posibles datos identificativos. Elimina la información personal antes de procesar.'};
 if(parsed.multipleDates)return{output:'',sections:{},pending,ignored,blocked:'Se han encontrado varias fechas fuera de microbiología. Separa las analíticas para impedir que se mezclen resultados.'};
 if(parsed.cultures.some(c=>c.ambiguous))return{output:'',sections:{},pending,ignored,blocked:'Se han detectado varios microorganismos en un cultivo sin poder asociar cada antibiograma a su aislamiento. Separa los aislamientos antes de generar el informe.'};
 for(const c of parsed.cultures){if(!c.status&&!c.organism)pending.push({line:c.raw.join(' | '),reason:'Cultivo sin resultado identificable; requiere revisión'});}
 const seenValues=new Set();
 const processedItems=parsed.items.filter(e=>{const k=[e.section,e.key,e.raw,e.unit,clean(e.name),e.historicalDate||'',e.historical?'hist':'act'].join('|');if(seenValues.has(k))return false;seenValues.add(k);return true;}).map(e=>enrichItem(e,opts));
 for(const e of processedItems)if(e.historical&&!e.historicalDate)pending.push({line:'[Resultado histórico sin fecha]',reason:'El laboratorio indica que es histórico, pero no se ha reconocido la fecha original. Comprobar antes de interpretar.'});
 const inferred=[];
 for(const e of processedItems){if(e.unitInferred||e.rangeInferred){
  inferred.push({line:e.name+' '+e.raw+(e.unit?' '+e.unit:''),reason:(e.unitInferred?'Unidad inferida':'')+(e.unitInferred&&e.rangeInferred?' · ':'')+(e.rangeInferred?'Intervalo orientativo (no aportado por laboratorio)':'')});
 }}
 // Omitir pendientes afecta exclusivamente al informe exportado. Se mantienen
 // en los datos procesados y en la tabla de revisión, sin crear resultados ficticios.
 const reportItems=opts.omitPending?processedItems.filter(e=>!isPending(e)):processedItems;
 const bySec={};for(const e of reportItems){(bySec[reportSection(e.section)]??=[]).push(e);}
 // Nunca combinar resultados históricos y actuales para cálculos derivados.
 const currentForCalculations=(extras.calculationItems||processedItems).filter(e=>!e.historical);
 const urinaryDerived=derivedUrine(currentForCalculations,opts),gasDerived=derivedGas(currentForCalculations,opts),tibcDerived=derivedTibc(currentForCalculations,opts);
 // Pedido por Javier: «- Bioquímica (muestra hemolizada): …»; sin bioquímica, en el primer apartado de esa muestra.
 const hemolysedIn=new Set((parsed.issues||[]).filter(x=>x.kind==='hemolizada').flatMap(x=>x.sections.map(reportSection)));let hemolysedDone=false;
 for(const sec of ORDER){
  const all=labelIons(sorted(bySec[sec]||[],sec),opts.ionSymbols),elems=sec==='orina'?urineForReport(all,processedItems.some(e=>e.section!=='orina_bioq'&&STRIP_ONLY_ALTERED.has(e.key)&&isPending(e))):all;let parts=[];
  const summary=opts.profile==='evolutivo'?summaryParts(elems,sec):null;if(summary!==null){parts=summary;}else if(sec==='hemograma')parts=makeHemogram(elems,opts,opts.profile);
  else if(sec==='bioquimica')parts=makeBio(elems,opts,opts.profile,pending);
  else if(sec==='ferrico')parts=elems.map(e=>fullValue(e,opts));
  else if(sec==='lipidico')parts=makeLipid(elems,opts);
  else if(sec==='gasometria'){
   if(elems.length){const detail=makeGas(elems,opts,opts.gasType);parts=[detail+(gasDerived.length?(detail?', ':'')+gasDerived.join(', '):'')];}
  }
  else if(sec==='cultivos')parts=makeMicro(opts.omitPending?parsed.cultures.filter(c=>c.status!=='pendiente'):parsed.cultures,[],opts);
  else if(sec==='microbiologia')parts=elems.map(e=>fullValue(e,opts));
  else if(sec==='serologias')parts=serologyParts(elems);
  else if(sec==='frotis')parts=parsed.texts.frotis?[parsed.texts.frotis]:[];
  else if(sec==='proteinograma'){
   // Con la interpretación del laboratorio delante, de las fracciones basta con las alteradas.
   const text=parsed.texts.proteinograma,list=elems.filter(e=>e.abnormal!=='normal'||opts.profile!=='alterados'&&!(text&&e.key.startsWith('frac_')));
   parts=[...(text?[list.length?text.replace(/[.\s]+$/,''):text]:[]),...list.map(e=>fullValue(e,opts))];}
  else if(sec==='liquidos'){const lines=makeFluids(elems,currentForCalculations,opts);
   // Índices de líquidos calculados en la página (GASA, LCR corregido): al final de la línea de su líquido.
   if(opts.profile!=='evolutivo'&&extras.bySection)for(const id of Object.keys(FLUID_TITLES)){
    const fx=extras.bySection['liq_'+id];if(!Array.isArray(fx)||!fx.length)continue;
    const i=lines.findIndex(l=>l.startsWith('- '+FLUID_TITLES[id]));if(i>=0)lines[i]=lines[i].replace(/\.?$/,', '+fx.join(', ')+'.');}
   if(lines.length)sections[sec]=lines.join('\n');continue;}
  else parts=elems.filter(e=>!NEVER.has(e.key)).map(e=>fullValue(e,opts));
  // Modo alterados: resumir exclusivamente los resultados con intervalo de referencia.
  // No se recortan gasometrías, cultivos, microbiología, serologías ni textos descriptivos.
  if(opts.profile==='alterados'&&!(sec==='hemograma'&&opts.hemogramShort)&&!['cultivos','microbiologia','serologias','genetica','gasometria','frotis','proteinograma'].includes(sec)){
   const eligible=elems.filter(e=>!NEVER.has(e.key)&&!(sec==='hemograma'&&['neutro','linfo','mono','eos','baso'].includes(e.key)&&e.unit.includes('%')));
   // En la orina, densidad, pH y «sistemático normal» salen también en este perfil.
   const always=eligible.filter(e=>sec==='orina'&&(STRIP_ALWAYS.has(e.key)||e.key==='sistematico_normal'));
   const rest=eligible.filter(e=>!always.includes(e));
   const altered=rest.filter(e=>e.historical||e.abnormal==='high'||e.abnormal==='low');
   const normalCount=rest.filter(e=>!e.historical&&e.abnormal==='normal').length;
   const unknown=rest.filter(e=>!e.abnormal);
   if(sec==='hemograma'){
    const keep=[...altered,...unknown];
    if(opts.differentialPct){for(const e of elems){if(['neutro','linfo','mono','eos','baso'].includes(e.key)&&e.unit.includes('%')&&keep.some(a=>a.key===e.key&&!a.unit.includes('%')))keep.push(e);}}
    parts=makeHemogram(keep,{...opts,normal:false,rnl:false,retic:false},'alterados');
   }else parts=[...always,...altered,...unknown].map(e=>fullValue(e,{...opts,normal:false}));
   for(const e of unknown)if(!e.qualitative)pending.push({line:e.line,reason:'Sin rango de referencia: se conserva el valor numérico; no se presume normalidad'});
   if(normalCount>0&&!unknown.length)parts.push('resto normal');
  }
  // Cada cálculo se añade a su perfil, también cuando se muestran solo alteraciones.
  if(opts.profile!=='evolutivo'&&sec==='orina'&&urinaryDerived.length)parts.push(...urinaryDerived);
  if(sec==='ferrico'&&tibcDerived)parts.push(tibcDerived);
  if(sec==='hemograma'&&opts.profile==='alterados'){
   const calculations=makeHemogram(elems,{...opts,normal:false,differentialPct:false},'completo')
    .filter(x=>x.startsWith('Ratio neutrófilo-linfocito (RNL) ')||x.startsWith('Reticulocitos corregidos '));
   parts.push(...calculations);
  }
  if(sec==='lipidico'&&opts.profile==='alterados'&&opts.nonhdl){
   const computed=makeLipid(elems,{...opts,normal:false}).find(x=>x.startsWith('no-HDL '));
   if(computed)parts.push(computed);
  }
  // v46: índices de las preferencias, siempre después de las mediciones originales de su perfil.
  // El sodio corregido es una excepción visual: se coloca junto al sodio medido.
  if(sec==='bioquimica'&&extras.sodiumCorrection!==null&&extras.sodiumCorrection!==undefined){
   const original=elems.find(e=>e.key==='sodio'&&Number.isFinite(e.num));
   if(original){
    const unit=opts.units&&original.unit?' '+original.unit:'';
    const sodiumLabel=original.short||'Na';
    const corrected=sodiumLabel+' '+original.raw+' (sodio corregido '+extras.sodiumCorrection+')'+unit;
    const idx=parts.findIndex(x=>/^(?:Sodio|Na)\s/i.test(x));
    if(idx>=0)parts[idx]=corrected;else parts.push(corrected);
   }
  }
  // El filtrado calculado (CKD-EPI 2021) va detrás de la creatinina o, si no se muestra, al final de lo medido.
  if(sec==='bioquimica'&&extras.egfr){
   const text=EGFR_LABEL+' '+extras.egfr+(opts.units?' mL/min/1,73 m²':''),after=parts.findIndex(x=>/^creatinina\s/i.test(x)),rest=parts.indexOf('resto normal');
   parts.splice(after>=0?after+1:rest>=0?rest:parts.length,0,text);
  }
  if(opts.profile!=='evolutivo'&&extras.bySection&&Array.isArray(extras.bySection[sec]))parts.push(...extras.bySection[sec]);
  if(sec==='orina'){const sediment=sedimentText(all);if(sediment)parts.push(sediment);}
  if(!parts.length)continue;
  const title=sec==='gasometria'?'Gasometría'+(opts.gasType?' '+opts.gasType:''):opts.profile==='evolutivo'&&sec==='cardiacos'?'NT-proBNP':sec==='proteinograma'&&!parsed.texts.proteinograma&&!elems.some(e=>e.key==='cm'||e.key==='inmunofijacion'||e.key.startsWith('frac_'))?'Inmunoglobulinas y cadenas ligeras':TITLES[sec];
  const mark=hemolysedIn.has(sec)&&!hemolysedDone&&(sec==='bioquimica'||!reportItems.some(e=>e.section==='bioquimica'))?' (muestra hemolizada)':'';if(mark)hemolysedDone=true;
  sections[sec]=['serologias','autoinmunidad','cultivos','microbiologia','genetica'].includes(sec)?'- '+(sec==='cultivos'?'Microbiología':title)+':\n    '+parts.map(v=>'• '+v).join('\n    '):
   sec==='gasometria'&&parsed.gas?.comment?'- '+title+mark+': '+parts.join(', ')+'. '+parsed.gas.comment:
   sec==='tumorales'?'- '+parts.join(', ')+'.':
   '- '+title+mark+': '+((sec==='pcr'||sec==='vsg'||sec==='pct')?parts.join(', ').replace(/^(?:PCR|VSG|Procalcitonina)[: ]+/, ''):parts.join(sec==='cultivos'?'; ':', '))+( ['proteinograma','frotis'].includes(sec)&&/[.!?]$/.test(parts[parts.length-1])?'':'.');
 }
 // Incidencias y pruebas no realizadas se descartan sin introducirse en revisión.
 for(const e of parsed.items){if(NEVER.has(e.key))ignored.push({line:e.line,reason:'Omitido por regla fija'});}
 for(const sec of Object.keys(sections))sections[sec]=plain(sections[sec]);
 for(const sec of ORDER){if(!sections[sec]||selected?.[sec]===false)continue;if(sec==='microbiologia'&&sections.cultivos&&selected?.cultivos!==false){out[out.length-1]+='\n'+sections[sec].split('\n').slice(1).join('\n');}else out.push(sections[sec]);}
 return{output:out.join('\n'),sections,pending,ignored,inferred,processedItems,blocked:''};
}
export const defaults={profile:'completo',normal:false,inferUnits:true,units:true,omitPending:false,rnl:false,nonhdl:false,retic:false,sodiumCorr:false,fena:false,feurea:false,ureaRatio:false,crRatio:false,rfi:false,anionGap:false,deltaRatio:false,tibc:false,cmi:false,microDetail:false,vpm:true,differentialPct:false,gasFormat:'barras',ionSymbols:true,includeStandard:false,hemogramShort:false,gasType:'',light:true,lightMod:true};

