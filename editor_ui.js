
'use strict';
const $=x=>document.getElementById(x), L=window.LabEditor, KEYS={omitPending:'optOmitPending',normal:'optNormal',units:'optUnits',rnl:'optRnl',nonhdl:'optNonhdl',hemogramShort:'optHemogramShort',includeStandard:'optIncludeStandard',inferUnits:'optInferUnits',cmi:'optCmi',differentialPct:'optDifferentialPct',urineGap:'optUrineGap',fena:'optFena',feurea:'optFeurea',ureaRatio:'optUreaRatio',crRatio:'optCrRatio',rfi:'optRfi',anionGap:'optAnionGap',deltaRatio:'optDeltaRatio',tibc:'optTibc',ionSymbols:'optIonSymbols',sodiumCorr:'optSodiumCorr',light:'optLight',lightMod:'optLightMod',rFactor:'optRFactor',saag:'optSaag',mentzer:'optMentzer',lcrCorr:'optLcrCorr',ckdEpi:'optCkdEpi',fib4:'optFib4',redCellWords:'optRedCellWords',osm:'optOsm',tonicity:'optTonicity',osmGap:'optOsmGap',astAlt:'optAstAlt',meldNa:'optMeldNa',ureaCreat:'optUreaCreat',ldlCalc:'optLdlCalc'};
let importedMetadata=null;let lastNormalProfile='completo';let parsed=null,selected={},generated='',manual=false,confirmRegen=false;
// Tabla con una columna por fecha: qué fecha se ve («evolucion» = todas, con «->»).
let dateColumns=null,dateChoice=-1;
function readOpts(){const o={profile:$('profile').value,gasType:$('gasType').value,gasFormat:$('gasFormat').value,microDetail:false,microSummary:$('microFormat').value==='resumido',retic:false,showRpi:$('showRpi').checked,lipTotal:$('showLipTotal').checked,lipTg:$('showLipTg').checked,lipLdl:$('showLipLdl').checked};for(const [k,id] of Object.entries(KEYS))o[k]=$(id).checked;return o;}
function writeOpts(o){if(o.profile==='resumen'){o={...o,profile:'completo',normal:true};}$('profile').value=['completo','alterados'].includes(o.profile)?o.profile:'completo';lastNormalProfile=$('profile').value;$('gasFormat').value=['completo','etiquetado','barras'].includes(o.gasFormat)?o.gasFormat:'barras';$('microFormat').value=o.microSummary?'resumido':'agrupado';$('showRpi').checked=!!o.showRpi;for(const [id,key] of [['showLipTotal','lipTotal'],['showLipTg','lipTg'],['showLipLdl','lipLdl']])$(id).checked=!!(o[key]??o.showLipids);updateToolVisibility();$('optDifferentialPct').disabled=false;for(const [k,id] of Object.entries(KEYS))$(id).checked=o[k]??L.defaults[k];syncDifferential();if(o.gasType)$('gasType').value=o.gasType;}
// El hemograma resumido no lleva porcentajes: la casilla se bloquea y, al quitar el resumido, vuelve a como estaba.
function syncDifferential(){
 const pct=$('optDifferentialPct'),short=$('optHemogramShort').checked;
 if(short&&!pct.disabled){pct.dataset.before=pct.checked?'yes':'';pct.checked=false;}
 else if(!short&&pct.disabled)pct.checked=pct.dataset.before==='yes';
 pct.disabled=short;pct.closest('.pref').classList.toggle('off',short);$('differentialWhy').hidden=!short;
}
$('optHemogramShort').addEventListener('change',syncDifferential);
$('optFib4').addEventListener('change',()=>{addedResults.delete('fib4');renderCalculators();});
function formatOpts(){const o=readOpts();for(const k of ['rnl','nonhdl','fena','feurea','ureaRatio','crRatio','rfi','anionGap','deltaRatio','tibc','rFactor','saag','mentzer','lcrCorr'])o[k]=false;return o;}
const activeResults=new Map(), addedResults=new Map(), suppressedIndices=new Set();
// Índices sugeridos para esta analítica: los que se han pulsado para calcular. No cambian las preferencias.
const onDemandIndices=new Set();
function fmtLine(record){return plainReport(record?.short||'');}
function replaceLineIn(text,oldLine,newLine){
 let lines=text?text.split('\n'):[];
 if(oldLine){const pos=lines.findIndex(x=>x.trim()===oldLine);if(pos>=0)lines.splice(pos,1);}
 if(newLine&&!lines.includes(newLine))lines.push(newLine);
 return lines.join('\n').trimEnd();
}
function applyLineReplacement(oldLine,newLine){
 const oldEditor=$('outputText').value;
 $('outputText').value=replaceLineIn(oldEditor,oldLine,newLine);
 generated=replaceLineIn(generated,oldLine,newLine);
 manual=$('outputText').value!==generated;
 $('restoreBtn').hidden=!manual;
}
function resultToggle(id){
 const record=activeResults.get(id);
 if(record?.kind==='index'){
  if(manual&&!window.confirm('El informe contiene cambios manuales. ¿Regenerarlo para actualizar este índice?'))return;
  if(suppressedIndices.has(id))suppressedIndices.delete(id);else suppressedIndices.add(id);
  regenerate(true);outputStatus(suppressedIndices.has(id)?'Índice retirado del informe.':'Índice incluido en su apartado del informe.');
  return;
 }
 if(addedResults.has(id)){const previous=addedResults.get(id);addedResults.delete(id);applyLineReplacement(previous,null);outputStatus('Resultado retirado del informe.');}
 else if(record){const line=fmtLine(record);addedResults.set(id,line);applyLineReplacement(null,line);outputStatus('Resultado añadido al informe, sin interpretación.');}
 renderAllActionButtons();
}
async function copyShortResult(id){
 const r=activeResults.get(id);if(!r)return;
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(fmtLine(r));}
 else{const f=document.createElement('textarea');f.value=fmtLine(r);f.style.position='fixed';f.style.opacity='0';document.body.append(f);f.select();if(!document.execCommand('copy'))throw Error('copy');f.remove();}
 outputStatus('Resultado copiado.');}catch(e){outputStatus('No se pudo copiar automáticamente. Selecciona el resultado mostrado.');}
}
function resultActionRow(id,container){
 const r=activeResults.get(id);if(!r||!container)return;
 const row=document.createElement('div');row.className='actionLine';row.dataset.resultId=id;
 const label=document.createElement('span');label.className='actionLabel';label.textContent=fmtLine(r);
 const controls=document.createElement('div');controls.className='resultActions';
 const indexAuto=r.kind==='index';const included=indexAuto?!suppressedIndices.has(id):addedResults.has(id);
 const add=document.createElement('button');add.type='button';add.className='btn '+(included?'takeOut':'putIn');add.textContent=included?'Quitar del informe':'Añadir al informe';add.onclick=()=>resultToggle(id);
 const copy=document.createElement('button');copy.type='button';copy.className='btn light';copy.textContent=container.className==='indexActions'?'Copiar':'Copiar resultado';copy.onclick=()=>copyShortResult(id);
 controls.append(add,copy);row.append(label,controls);container.append(row);
}
function renderAllActionButtons(){
 for(const [id,containerId] of [['bic','bicActions'],['katz','naActions'],['hillier','naActions'],['water','waterActions']]){
  // shared container (Na two results) is cleared only once below
 }
 for(const id of ['bicActions','naActions','waterActions','fibActions'])$(id).replaceChildren();
 resultActionRow('bic',$('bicActions'));resultActionRow('katz',$('naActions'));resultActionRow('hillier',$('naActions'));resultActionRow('water',$('waterActions'));resultActionRow('fib4',$('fibActions'));
 for(const node of document.querySelectorAll('#indicesDetails [data-actions-for]')){node.replaceChildren();resultActionRow(node.dataset.actionsFor,node);}
}
function updateAddedResults(){
 for(const [id,old] of [...addedResults]){
  const next=activeResults.get(id)?.short||null;
  if(!next){addedResults.delete(id);applyLineReplacement(old,null);}
  else if(next!==old){addedResults.set(id,next);applyLineReplacement(old,next);}
 }
}
function settingStatus(msg){$('prefsStatus').textContent=msg;}
function outputStatus(msg){$('outputStatus').textContent=msg;}
// Con sesión, las preferencias se guardan en la cuenta (cuenta.js); sin ella, en este navegador.
let prefsPuestas='';
function currentPrefs(){const c=readOpts();if(c.profile==='evolutivo')c.profile=lastNormalProfile;delete c.gasType;return c;}
function savePrefs(){const c=currentPrefs(),P=window.PCPreferencias;let ok;if(P)ok=P.guardar('analiticas',c);else try{localStorage.setItem('editor_analiticas_prefs_v27',JSON.stringify(c));ok=true}catch(e){ok=false}
 if(ok)prefsPuestas=JSON.stringify(c);settingStatus(!ok?'No se ha podido guardar en el navegador; puedes exportar el archivo.':P?.enCuenta()?'Preferencias guardadas en tu cuenta.':'Preferencias guardadas en este navegador.');}
function loadPrefs(){try{const P=window.PCPreferencias,data=P?.enCuenta()?P.leer('analiticas'):JSON.parse(localStorage.getItem('editor_analiticas_prefs_v27')||localStorage.getItem('editor_analiticas_prefs_v26')||localStorage.getItem('editor_analiticas_prefs_v25')||localStorage.getItem('editor_analiticas_prefs_v24')||'null');if(data&&typeof data==='object')writeOpts({...L.defaults,...data});else if(P)writeOpts(L.defaults)}catch(e){}prefsPuestas=JSON.stringify(currentPrefs());}
// Al entrar, salir o cambiarlas en otro dispositivo se aplican, salvo que haya opciones tocadas sin guardar.
document.addEventListener('pc-preferencias',()=>{if(JSON.stringify(currentPrefs())!==prefsPuestas)return;const antes=prefsPuestas;loadPrefs();if(prefsPuestas!==antes)markStale();});
function downloadFile(name,body){const blob=new Blob([body],{type:'application/json;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function visibleSections(){
 if(!parsed)return[];
 const found=new Set(parsed.items.map(e=>['orina','orina_bioq','orina_sistema','indices_renales'].includes(e.section)?'orina':e.section));
 if(parsed.cultures.length)found.add('cultivos');
 if(parsed.texts.frotis)found.add('frotis');
 if(parsed.texts.proteinograma)found.add('proteinograma');
 return L.ORDER.filter(k=>found.has(k));
}
function buildSections(){const el=$('sectionChecks');el.replaceChildren();const keys=visibleSections();if(!keys.length){el.innerHTML='<span class="empty">No se han reconocido apartados.</span>';return;}
 for(const k of keys){selected[k]=selected[k]!==false;const label=document.createElement('label');label.className='secCheck';const inp=document.createElement('input');inp.type='checkbox';inp.checked=selected[k];inp.dataset.section=k;inp.addEventListener('change',()=>{selected[k]=inp.checked;markStale()});label.append(inp,document.createTextNode(L.TITLES[k]));el.append(label)}
 $('allSections').checked=keys.every(k=>selected[k]);}
function fmtNum(n,dec=2){return Number(n.toFixed(dec)).toLocaleString('es-ES',{maximumFractionDigits:dec});}
function tryNum(value){const s=String(value||'').trim();if(!/^[+-]?\d+(?:[.,]\d+)?$/.test(s))return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)?n:null;}
function cells(v){if(!Number.isFinite(v.num))return null;const u=L.clean(v.unit||'').replace(/\s/g,'');if(/(?:10\^?3|10³|x10\^?3|10e3|10\^?9|10⁹)/.test(u))return v.num*1000;if(/\/(?:ul|mm3|mm³)/.test(u))return v.num;return null;}
// Límites orientativos de gasometría cuando el laboratorio no da intervalo (venosa si así consta; si no, arterial).
function gasLimits(e,u){
 if(e.section!=='gasometria'&&e.key!=='lactato')return {};
 const venosa=(($('gasType')&&$('gasType').value)||parsed?.gas?.sourceType)==='venosa';
 const r={ph:venosa?[7.31,7.41]:[7.35,7.45],hco3:venosa?[22,29]:[22,26]};
 if(u==='mmhg'){r.pco2=venosa?[41,51]:[35,45];if(!venosa)r.po2=[80,100];}
 if(['mmol/l','meq/l'].includes(u))r.lactato=[0.5,2];
 return r;
}
function clinicalSignal(e){
 const n=e.num,u=L.clean(e.unit||'').replace(/\s/g,'');
 if(!Number.isFinite(n))return {severity:'none',why:''};
 const mmol=['mmol/l','meq/l'].includes(u),mgdl=u==='mg/dl';
 let x=null,min=null,max=null,rule='';
 if(e.key==='potasio'&&mmol){x=n;min=2.5;max=6.0;rule='K <2,5 o >6,0 mmol/L';}
 if(e.key==='sodio'&&mmol){x=n;min=120;max=160;rule='Na <120 o >160 mmol/L';}
 if(e.key==='glucosa'&&(mgdl||u==='mmol/l')){x=mgdl?n:n*18.018;min=50;max=500;rule='Glucosa <50 o >500 mg/dL';}
 if(e.key==='hb'&&(u==='g/dl'||u==='g/l')){x=u==='g/l'?n/10:n;min=7;max=21;rule='Hb <7 o >21 g/dL';}
 if(e.key==='plaquetas'){x=cells(e);min=20e3;max=1e6;rule='Plaquetas ≤20.000 o ≥1.000.000 /mm³';}
 if(e.key==='neutro'){x=cells(e);min=500;rule='Neutrófilos <500/mm³';}
 if(e.key==='inr'&&(!u||u==='')){x=n;max=5;rule='INR ≥5 (interpretar según anticoagulación)';}
 if(e.key==='lactato'&&(mmol)){x=n;max=4;rule='Lactato ≥4 mmol/L';}
 const lowCritical=x!==null&&min!==null&&(e.key==='plaquetas'?x<=min:x<min);
 const highCritical=x!==null&&max!==null&&(e.key==='inr'||e.key==='lactato'||e.key==='plaquetas'?x>=max:x>max);
 if(e.critical||lowCritical||highCritical)return {severity:'critical',why:e.critical?'El laboratorio marca el valor como crítico.':'Umbral orientativo de aviso: '+rule};
 if(e.range&&(n<e.range.low||n>e.range.high))return{severity:'warning',why:'Fuera del intervalo informado por el laboratorio ('+e.range.low+'–'+e.range.high+').'};
 if(e.abnormal==='high'||e.abnormal==='low')return{severity:'warning',why:'Marcado como alterado en la analítica.'};
 const orient={potasio:[3.5,5.1],sodio:[135,145],hb:[11,17.5],plaquetas:[150000,450000],creatinina:[0.5,1.5],glucosa:[70,180],...gasLimits(e,u)};
 if(!e.range&&orient[e.key]&&Number.isFinite(x===null?n:x)){const y=x===null?n:x;const r=orient[e.key];if(y<r[0]||y>r[1])return{severity:'warning',why:'Fuera de límites orientativos generales; confirmar con el laboratorio.',ref:r};}
 return{severity:'none',why:''};
}
function doubtfulItems(res){
 const list=[...(res.pending||[])], seen=new Map();
 for(const [idx,e] of parsed.items.entries()){
  const code=e.section+':'+(e.section==='autoinmunidad'?e.name:e.key)+(/%/.test(e.unit||'')?':%':'');// % y absoluto (neutrófilos %, neutrófilos) no son duplicados
  if(seen.has(code)&&!/^other_|_cristales$/.test(e.key))list.push({line:e.name,reason:'Dos valores para la misma determinación; verificar muestra y fecha (filas '+(seen.get(code)+1)+' y '+(idx+1)+').'});
  else seen.set(code,idx);
  if(e.unit&&/[<>{}\[\]]/.test(e.unit))list.push({line:e.line,reason:'Unidad o texto de unidad de lectura dudosa.'});
  if(e.unit&&e.unit.length>28)list.push({line:e.line,reason:'Unidad inusualmente larga: comprobar transcripción.'});
  const u=L.clean(e.unit||'').replace(/\s/g,'');
  if(['sodio','potasio','cloro'].includes(e.key)&&u&&!['mmol/l','meq/l'].includes(u))list.push({line:e.line,reason:'Unidad no habitual para este electrolito; comprobar en el original.'});
  if(e.key==='hb'&&u&&!['g/dl','g/l'].includes(u))list.push({line:e.line,reason:'Unidad de hemoglobina poco habitual; comprobar antes de interpretar.'});
 }
 return list;
}
function reviewDirection(e,sig){
 const n=e.num;if(!Number.isFinite(n))return '';
 if(!e.range&&sig?.ref){if(n<sig.ref[0])return '↓';if(n>sig.ref[1])return '↑';}
 if(e.range&&n<e.range.low)return '↓';if(e.range&&n>e.range.high)return '↑';
 if(e.abnormal==='low')return '↓';if(e.abnormal==='high')return '↑';return '';
}
function reviewRef(e,sig){
 const f=x=>String(x).replace('.',',');
 if(e.range)return 'ref. '+f(e.range.low)+'–'+f(e.range.high);
 if(sig.ref)return 'orientativo '+f(sig.ref[0])+'–'+f(sig.ref[1]);
 if(sig.severity==='critical')return e.critical?'crítico (laboratorio)':'umbral crítico';
 return e.abnormal==='high'||e.abnormal==='low'?'marcado por el laboratorio':'límites orientativos';
}
function renderReadCheck(res,doubts){
 // Arriba solo lo que hay que mirar en el original; lo omitido a propósito y los avisos informativos van en una línea discreta.
 const box=$('readCheck');box.replaceChildren();box.hidden=false;
 const pending=new Set(res.pending||[]),isPersonal=x=>/datos del paciente/i.test(x.line||'');
 const rows=[...doubts.filter(x=>!isPersonal(x)).map(x=>[pending.has(x)?'Pendiente':'Dudoso',x]),...(res.inferred||[]).map(x=>['Unidad o rango inferido',x])];
 const notes=[];
 const personal=doubts.filter(isPersonal);for(const x of personal)notes.push(x.reason||'');
 const omitted=(res.ignored||[]).map(x=>String(x.line||'').split(/\s+[*\d]/)[0].trim()).filter(Boolean);
 if(omitted.length)notes.push('No incluido en el informe por el formato: '+[...new Set(omitted)].join(', ')+'.');
 const n=parsed.items.length+parsed.cultures.length;
 if(!rows.length){box.className='readCheck ok';box.textContent='✓ Lectura sin dudas: '+n+(n===1?' valor leído.':' valores leídos.');}
 else{
  box.className='readCheck check';const t=document.createElement('strong');t.textContent='Revisa en el original ('+rows.length+')';const ic=document.createElement('span');ic.className='pcIc pcIc-aviso';ic.setAttribute('aria-hidden','true');t.prepend(ic);
  const ul=document.createElement('ul');
  for(const [kind,x] of rows){const li=document.createElement('li');const b=document.createElement('b');b.textContent=kind+': ';li.append(b,document.createTextNode((x.line||'')+(x.reason?' — '+x.reason:'')));ul.append(li);}
  box.append(t,ul);
 }
 for(const note of notes){const p=document.createElement('div');p.className='readNote';p.textContent=note;box.append(p);}
}
// Autoanticuerpos positivos: por anticuerpo (enfermedades y frecuencias) o por enfermedad (qué apoya, qué es negativo, qué no consta).
// Solo orienta en pantalla: nunca entra en el texto del informe.
let autoView='ab';
// Los bloques de orientación salen plegados: título y, debajo, lo principal en una línea.
function blockSummary(title,gist){
 const s=document.createElement('summary'),h=document.createElement('h3');h.textContent=title;s.className='blockSummary';s.append(h);
 if(gist){const g=document.createElement('span');g.className='autoMain';g.textContent=gist;s.append(g);}
 return s;
}
const ORIENTATION=['autoBlock','smearBlock','castBlock','monoBlock','fluidBlock'];
function renderAutoBlock(data){
 const box=$('autoBlock');box.replaceChildren();
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 box.hidden=!data.antibodies.length&&!data.unrated.length&&!data.doubtful.length;if(box.hidden)return;
 const n=data.antibodies.length,[d1,d2]=data.diseases,top=d1&&(!d2||d1.count>d2.count)?d1.name:'';
 box.append(blockSummary(n?'Autoanticuerpos positivos ('+n+')':'Autoanticuerpos sin valorar',data.antibodies.map(a=>a.name).join(', ')+(top?' · Orienta a '+top.charAt(0).toLowerCase()+top.slice(1):'')));
 if(n){
  const byAb=mk('div','autoList'),byDis=mk('div','autoList'),tabs=mk('div','autoTabs'),views={ab:byAb,dis:byDis};
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Agrupar autoanticuerpos');
  const show=v=>{autoView=v;for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.view===v));byAb.hidden=v!=='ab';byDis.hidden=v!=='dis';};
  for(const [v,t] of [['ab','Por anticuerpo'],['dis','Por enfermedad']]){const b=mk('button','',t);b.type='button';b.dataset.view=v;b.addEventListener('click',()=>show(v));tabs.append(b);}
  box.append(tabs);
  for(const a of data.antibodies){
   const d=mk('details','autoRow'),s=mk('summary'),l=mk('span','autoName');l.append(mk('b','',a.name),document.createTextNode(': '+a.value+(a.high?' ↑':'')));s.append(l,mk('span','autoMain',a.main));d.append(s);
   if(a.rows.length){const dl=mk('dl');for(const r of a.rows){const row=mk('div');row.append(mk('dt','',r.label),mk('dd','',r.pct||'asociado'));dl.append(row);}d.append(dl);}
   for(const p of a.patterns){const w=mk('p','castWhat');w.append(mk('b','','Patrón '+p.name.toLowerCase()+': '),document.createTextNode(p.text));d.append(w);}
   if(a.note)d.append(mk('p','autoNote',a.note));
   byAb.append(d);
  }
  for(const x of data.diseases){
   const r=mk('div','autoRow'),t=mk('div','autoDis');t.append(mk('b','',x.name),mk('span','',x.count+' a favor'));
   const chips=mk('div','autoChips');
   for(const [list,cls,pre,post] of [[x.positive,'pos','✓ ',''],[x.negative,'neg','',' negativo'],[x.doubtful,'neg','',' dudoso'],[x.pending,'miss','',' pendiente'],[x.unrated,'miss','',' sin referencia'],[x.missing,'miss','',' no consta']])
    for(const name of list)chips.append(mk('span',cls,pre+name+post));
   r.append(t,chips);
   if(x.labs.length)r.append(mk('p','autoLabs','En esta analítica también: '+x.labs.join(', ')+'.'));
   if(x.clinic){const d=mk('details','autoSrc autoClinic');d.append(mk('summary','','Clínica y datos asociados'),mk('p','castWhat',x.clinic));if(x.also)d.append(mk('p','castWhat',x.also));r.append(d);}
   byDis.append(r);
  }
  if(data.weak.length)byDis.append(mk('p','autoFoot','Menos específico: '+data.weak.map(w=>w.name+' (por '+w.by.join(', ')+')').join('; ')+'.'));
  if(!byDis.children.length)byDis.append(mk('p','autoFoot','Ningún positivo apunta a una enfermedad concreta.'));
  box.append(...Object.values(views));show(autoView);
 }
 if(data.doubtful.length)box.append(mk('p','autoFoot','Resultado dudoso: '+data.doubtful.join(', ')+'.'));
 if(data.unrated.length)box.append(mk('p','autoFoot','Sin intervalo de referencia, no se valora: '+data.unrated.join('; ')+'.'));
 if(n){
  box.append(mk('p','autoFoot','% = pacientes con esa enfermedad que tienen el anticuerpo, no la probabilidad de tenerla. Varía según la población y la técnica. Orientativo, no diagnóstico.'));
  const src=mk('details','autoSrc'),ul=mk('ul');src.append(mk('summary','','Fuentes'));
  for(const [t,u] of data.sources){const li=mk('li'),a=mk('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);}
  src.append(ul);box.append(src);
 }
}
// Cilindros del sedimento y morfología del frotis: qué significan y con qué se relacionan. Nunca entra en el texto del informe.
function renderMeaningBlock(id,heading,data){
 const box=$(id);box.replaceChildren();box.hidden=!data.casts.length;if(box.hidden)return;
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 box.append(blockSummary(heading,data.casts.map(c=>c.name).join(', ')));
 for(const c of data.casts){
  const d=mk('details','autoRow'),s=mk('summary'),l=mk('span','autoName');l.append(mk('b','',c.name));s.append(l,mk('span','autoMain',c.main));d.append(s);
  d.open=data.casts.length===1;
  if(c.what)d.append(mk('p','castWhat',c.what));
  if(c.note)d.append(mk('p','castWhat',c.note));
  if(c.causes.length){d.append(mk('p','castTitle','Puede relacionarse con'));const ul=mk('ul','castCauses');for(const x of c.causes)ul.append(mk('li','',x));d.append(ul);}
  if(c.labs?.length)d.append(mk('p','autoLabs','En esta analítica también: '+c.labs.join(', ')+'.'));
  box.append(d);
 }
 box.append(mk('p','autoFoot','Orientativo, no diagnóstico.'));
 const src=mk('details','autoSrc'),ul=mk('ul');src.append(mk('summary','','Fuentes'));
 for(const [t,u] of data.sources){const li=mk('li'),a=mk('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);}
 src.append(ul);box.append(src);
}
// Líquidos biológicos: a qué patrón se parecen y con qué datos. Nunca entra en el texto del informe.
const openFluidTables=new Set();
function fluidTableNode(t,title){
 const mk=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const wrap=mk('div'),table=mk('table'),hr=mk('tr'),head=mk('thead'),body=mk('tbody');wrap.className='fluidTable'+(t.head.length>7?' wide':'');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Tabla de rangos: '+title);
 for(const h of t.head){const th=mk('th',h);th.scope='col';hr.append(th);}head.append(hr);
 for(const r of t.rows){const tr=mk('tr'),th=mk('th',r.name);th.scope='row';const pt=mk('td',r.patient);pt.className='pt';tr.append(th,pt);
  r.cells.forEach((c,i)=>{const td=mk('td'),val=mk('span',(c.hit?'✓ ':'')+c.text);td.dataset.label=t.head[i+2];if(c.hit)td.className='hit';td.append(val);tr.append(td);});body.append(tr);}
 table.append(head,body);wrap.append(table);return wrap;
}
// La misma presentación sirve para los líquidos y para el componente monoclonal.
function renderOrientation(id,heading,foot,data){
 const box=$(id);box.replaceChildren();box.hidden=!data.fluids.length;if(box.hidden)return;
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 box.append(blockSummary(heading,data.fluids.flatMap(f=>f.conclusions.map(c=>c.title.replace(/[.:]\s*$/,''))).join(' · ')));
 for(const f of data.fluids){
  const row=mk('div','fluidRow');row.dataset.fluid=f.id;
  const btn=mk('button','fluidTitle'),panel=mk('div','fluidPanel'),label=mk('span','fluidMore');btn.type='button';panel.id='fluidTable-'+f.id;btn.setAttribute('aria-controls',panel.id);btn.append(mk('span','',f.title),label);
  (f.tables||[f.table]).forEach((t,i)=>panel.append(fluidTableNode(t,f.title),mk('p','autoFoot',(i?'':'✓ = donde cae el valor del paciente. ')+t.note)));
  const show=on=>{on?openFluidTables.add(f.id):openFluidTables.delete(f.id);panel.hidden=!on;btn.setAttribute('aria-expanded',String(on));label.textContent=on?'Ocultar rangos ▴':'Ver rangos ▾';};
  show(openFluidTables.has(f.id));btn.addEventListener('click',()=>show(panel.hidden));row.append(btn,panel);
  for(const c of f.conclusions){const p=mk('p','fluidSay');p.append(mk('b','',c.title));if(c.detail)p.append(mk('span','autoMain',c.detail));row.append(p);}
  if(f.findings.length){const chips=mk('div','autoChips');for(const x of f.findings)chips.append(mk('span',x.altered?'pos':'neg',x.text));row.append(chips);}
  if(f.missing.length)row.append(mk('p','autoFoot','Para afinar falta: '+f.missing.join(', ')+'.'));
  for(const x of f.limits)row.append(mk('p','autoFoot',x));
  box.append(row);
 }
 box.append(mk('p','autoFoot',foot));
 const src=mk('details','autoSrc'),ul=mk('ul');src.append(mk('summary','','Fuentes'));
 for(const [t,u] of data.sources){const li=mk('li'),a=mk('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);}
 src.append(ul);box.append(src);
}
// Valores alterados: plegados de entrada, en pastillas por apartado; al pulsar una se ve la unidad y la referencia.
const SHORT_NAMES={hb:'Hb',hematocrito:'Hto',alp:'FA',pcr:'PCR',hco3:'HCO₃'};
function alteredChip(name,value,dir,severity,ref,why){
 const chip=document.createElement(ref?'button':'span'),val=document.createElement('span');
 chip.className='issueItem '+severity;val.className='val';val.textContent=value;chip.append(document.createTextNode(name+(value?' ':'')),val);
 if(dir){const d=document.createElement('span');d.className='dir';d.textContent=dir;d.setAttribute('aria-label',dir==='↑'?'alto':'bajo');chip.append(d);}
 if(ref){
  const r=document.createElement('span');r.className='ref';r.textContent=ref;r.hidden=true;chip.append(r);chip.type='button';chip.title=why;chip.setAttribute('aria-expanded','false');
  chip.addEventListener('click',()=>{r.hidden=!r.hidden;chip.setAttribute('aria-expanded',String(!r.hidden));});
 }
 return chip;
}
function clearReview(text){// sin valores alterados (o sin analítica) no hay nada que plegar
 const box=$('alteredDetails'),t=document.createElement('span');t.className='empty';t.textContent=text;$('issuesPreview').replaceChildren(t);box.classList.add('none');box.open=true;
}
function resetReview(){$('alteredDetails').open=false;for(const id of ORIENTATION)$(id).open=false;$('calculatorContent').open=false;openIndex.clear();$('waterCard').replaceChildren();}
function updateReview(res){
 const critical=[],groups=new Map();let warnings=0;
 const push=(sec,chip)=>{if(!groups.has(sec))groups.set(sec,[]);groups.get(sec).push(chip);};
 const auto=L.autoReview(parsed.items),autoItems=new Set(auto.antibodies.map(a=>a.item.name+'|'+a.item.line));// con su propio criterio, más abajo
 const ignored=new Set((res.ignored||[]).map(x=>x.line));// p. ej. hematíes: fuera del informe, fuera de la revisión
 for(const e of (res.processedItems||parsed.items)){
  if(e.line&&ignored.has(e.line)||autoItems.has(e.name+'|'+e.line))continue;
  const sig=clinicalSignal(e);if(sig.severity==='none')continue;
  const name=SHORT_NAMES[e.key]||e.name,dir=reviewDirection(e,sig);
  if(sig.severity==='critical')critical.push(name+' '+e.raw+(dir?' '+dir:''));else warnings++;
  push(L.TITLES[e.section]||e.section,alteredChip(name,e.raw,dir,sig.severity,[e.unit,reviewRef(e,sig)].filter(Boolean).join(' · '),sig.why));
 }
 const cast=L.castReview(parsed.items);// los hialinos no cuentan como alterados
 const smear=L.smearReview(parsed.items,parsed.texts);
 for(const [sec,list] of [['Frotis',smear.casts],['Sedimento urinario',cast.casts]])for(const c of list)if(!c.mild){warnings++;push(sec,alteredChip(c.name,'','','warning'));}
 for(const a of auto.antibodies){warnings++;push('Autoinmunidad',alteredChip(a.name,a.value,a.high?'↑':'','warning'));}
 const mono=L.monoclonalReview(parsed.items,parsed.texts);
 $('countWarning').textContent=warnings+(warnings===1?' alterado':' alterados');$('countWarning').hidden=!warnings;
 $('countCritical').textContent=critical.length+(critical.length===1?' crítico':' críticos')+(critical.length?': '+critical.join(', '):'');$('countCritical').hidden=!critical.length;
 if(groups.size){
  const box=$('alteredDetails'),list=$('issuesPreview');if(box.classList.contains('none')){box.classList.remove('none');box.open=false;}
  list.replaceChildren();
  for(const [sec,chips] of groups){
   const row=document.createElement('div'),h=document.createElement('div'),values=document.createElement('div');row.className='reviewRow';h.className='reviewGroup';h.textContent=sec;values.className='reviewValues';values.append(...chips);row.append(h,values);list.append(row);
  }
 }else clearReview(mono.fluids.length?'Sin otros valores alterados. El componente monoclonal se valora más abajo.':parsed.items.some(e=>e.section==='liquidos')?'Sin valores alterados fuera de los líquidos, que se valoran más abajo.':'Sin valores alterados. Comprueba siempre el informe original.');
 renderAutoBlock(auto);
 renderMeaningBlock('smearBlock','Frotis: alteraciones descritas',smear);
 renderMeaningBlock('castBlock','Cilindros en el sedimento',cast);
 renderOrientation('monoBlock','Orientación del componente monoclonal','Orientativo, no diagnóstico. La médula ósea y las pruebas de imagen no constan aquí y deciden el diagnóstico.',mono);
 renderOrientation('fluidBlock','Orientación de los líquidos','Orientativo en adultos, no diagnóstico. Gram, cultivo y clínica mandan sobre estas cifras.',L.fluidReview(parsed.items));
 renderReadCheck(res,doubtfulItems(res));
 renderIndices();
}
function plainReport(t){// Sin superíndices ni subíndices en el texto copiable (pCO₂ → pCO2, m² → m2, 10⁹ → 10^9).
 const m={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'-','₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'-'};
 return String(t).replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,d)=>'10^'+[...d].map(c=>m[c]).join('')).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉₊₋]/g,c=>m[c]);}
function markStale(){if(parsed){if(manual)outputStatus('Has editado el texto. Las opciones han cambiado; pulsa Regenerar si deseas sustituirlo.');else regenerate(true);}window.dispatchEvent(new Event('lab-preferences-updated'));}
function regenerate(force=false){if(!parsed){outputStatus('Procesa una analítica primero.');return;}
 if(manual&&!force&&!confirmRegen){confirmRegen=true;outputStatus('Tienes cambios manuales. Vuelve a pulsar Regenerar para sustituirlos, o usa «Deshacer cambios manuales».');return;}
 confirmRegen=false;syncOnDemand();const opts=readOpts();const fopts=formatOpts();if(opts.profile==='evolutivo'){fopts.units=false;fopts.inferUnits=false;fopts.gasFormat='barras';fopts.normal=false;}const res=L.format(parsed,fopts,selected,opts.profile==='evolutivo'?{egfr:automaticExtras().egfr}:automaticExtras());updateReview(res);$('parseAlert').hidden=!res.blocked;$('parseAlert').textContent=res.blocked||'';
 if(res.blocked){outputStatus('Generación detenida: revisa el aviso.');return;}
 const reportExtras=[...addedResults.values()].filter(Boolean);const evolution=dateColumns&&dateChoice==='evolucion'?L.evolution(dateColumns,fopts,selected):'';generated=plainReport([evolution||res.output,...reportExtras].filter(Boolean).join('\n'));$('outputText').value=generated;manual=false;$('restoreBtn').hidden=true;outputStatus(res.pending.length?'Resultado generado. Revisa los '+res.pending.length+' elementos pendientes.':'Resultado generado. Puedes editarlo y copiarlo.');}
function renderDateBar(){
 const bar=$('dateBar');bar.replaceChildren();bar.hidden=!dateColumns;if(!dateColumns)return;
 const options=dateColumns.columns.map((c,i)=>[i,c.label]);if(options.length>1)options.push(['evolucion','Evolución']);
 for(const [value,label] of options){const b=document.createElement('button');b.type='button';b.className='tabBtn';b.textContent=label;b.setAttribute('aria-pressed',String(value===dateChoice));
  b.addEventListener('click',()=>{if(value===dateChoice||manual&&!confirm('¿Cambiar de fecha y sustituir los cambios manuales?'))return;process(value);$('dateBar').querySelector('[aria-pressed=true]')?.focus();});bar.append(b);}
}
function process(choice){let raw=$('rawInput').value;if(!raw.trim()){$('inputStatus').textContent='Pega una analítica anonimizada o selecciona un archivo de prueba.';return;}
 // De entrada, la fecha más reciente; en «Evolución», la revisión es también la de la más reciente.
 dateColumns=L.dateTable(raw);
 if(dateColumns){const last=dateColumns.columns.length-1;dateChoice=choice==='evolucion'||choice>=0?choice:last;raw=dateColumns.columns[dateChoice==='evolucion'?last:dateChoice].text;}
 parsed=L.parse(raw);if(dateColumns)parsed.unrecognized.push(...dateColumns.notes);renderDateBar();if(parsed.personal){$('outputText').value='';$('parseAlert').hidden=false;$('parseAlert').textContent='Posibles datos identificativos: se ha detenido la revisión y no se ha generado ningún informe. Retira esos datos del texto original.';$('inputStatus').textContent='Documento no procesado por protección de datos.';parsed=null;return;}selected={};addedResults.clear();activeResults.clear();suppressedIndices.clear();onDemandIndices.clear();const kept=choice===undefined?null:['patientAge','patientWeight','patientSex'].map(id=>[id,$(id).value]);resetPatientContext();const meta=importedMetadata||window.LabFileReader.metadata(raw);if(meta.age!==null&&meta.age!==undefined)setInput('patientAge',meta.age);if(meta.sex)$('patientSex').value=meta.sex;for(const [id,v] of kept||[])if(v)$(id).value=v;// otra fecha del mismo paciente
 autoFillCalculators();synchronizePatientInputs();$('patientBar').hidden=false;if(egfrData()?.fromLab)suppressedIndices.add('ckdEpi');$('gasField').classList.toggle('hidden',!parsed.seenGas);$('gasType').value=parsed.gas.sourceType||'';buildSections();manual=false;confirmRegen=false;generated='';$('restoreBtn').hidden=true;$('outputText').value='';$('inputStatus').textContent='Análisis completado localmente: '+(parsed.items.length+parsed.cultures.length)+' valores o cultivos identificados.';if(choice===undefined)resetReview();regenerate(true);foldInput(true);if(meta.date||meta.sex||meta.age!=null||meta.service){$('inputStatus').textContent+=' '+[meta.date,meta.sex==='male'?'Hombre':meta.sex==='female'?'Mujer':'',meta.age!=null?meta.age+' años':'',meta.service].filter(Boolean).join(' · ');}}
$('processBtn').addEventListener('click',()=>process());$('rawInput').addEventListener('input',()=>{importedMetadata=null;});
function foldInput(on){$('inputPanel').classList.toggle('folded',on);$('inputFoldBar').hidden=!on;}
$('editInputBtn').addEventListener('click',()=>{foldInput(false);$('rawInput').focus();});
$('newInputBtn').addEventListener('click',()=>{$('clearBtn').click();$('rawInput').focus();});
$('clearBtn').addEventListener('click',()=>{foldInput(false);importedMetadata=null;$('rawInput').value='';$('outputText').value='';$('documentFile').value='';$('retirePdfBtn').hidden=true;$('fileStatus').textContent='No lee escaneados.';$('inputStatus').textContent='';$('outputStatus').textContent='';$('parseAlert').hidden=true;$('gasField').classList.add('hidden');parsed=null;dateColumns=null;renderDateBar();selected={};addedResults.clear();activeResults.clear();suppressedIndices.clear();onDemandIndices.clear();generated='';manual=false;confirmRegen=false;$('restoreBtn').hidden=true;clearContext();$('patientBar').hidden=true;resetReview();clearReview('Procesa una analítica para revisar sus resultados.');$('indicesList').replaceChildren();$('indicesDetails').hidden=true;$('readCheck').hidden=true;for(const id of ORIENTATION)$(id).hidden=true;renderSuggestions([]);$('readCheck').replaceChildren();$('countWarning').textContent='0 alterados';$('countCritical').textContent='';$('sectionChecks').innerHTML='<span class="empty">Primero procesa una analítica para ver sus apartados.</span>';});
$('outputText').addEventListener('input',()=>{manual=$('outputText').value!==generated;$('restoreBtn').hidden=!manual;confirmRegen=false;outputStatus(manual?'Texto modificado manualmente; tus cambios se conservarán hasta regenerar.':'Texto generado sin modificaciones.');});
$('regenBtn').addEventListener('click',()=>regenerate());
$('restoreBtn').addEventListener('click',()=>{$('outputText').value=generated;manual=false;$('restoreBtn').hidden=true;confirmRegen=false;outputStatus('Restaurado el último resultado generado, sin modificar la analítica original.');});
$('copyBtn').addEventListener('click',async()=>{const txt=$('outputText').value;if(!txt){outputStatus('No hay texto que copiar.');return;}try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(txt);else{$('outputText').focus();$('outputText').select();if(!document.execCommand('copy'))throw Error('No disponible')}outputStatus('Texto copiado.')}catch(e){outputStatus('No se ha podido copiar automáticamente. Selecciona el texto y utiliza Ctrl+C.');}});
$('profile').addEventListener('change',()=>{if($('profile').value!=='evolutivo')lastNormalProfile=$('profile').value;if($('profile').value==='alterados'&&$('optNormal').checked){$('prefsStatus').textContent='El perfil de resultados alterados muestra las determinaciones fuera de rango y resume las restantes como «resto normal» cuando procede.';}markStale();});$('gasFormat').addEventListener('change',markStale);$('microFormat').addEventListener('change',markStale);$('gasType').addEventListener('change',markStale);for(const id of Object.values(KEYS))$(id).addEventListener('change',()=>{if(parsed){buildSections();if(!manual)regenerate(true);else{renderIndices();markStale();}}});
$('allSections').addEventListener('change',e=>{for(const k of visibleSections())selected[k]=e.target.checked;buildSections();markStale();});
$('savePrefs').addEventListener('click',savePrefs);
const preferenceGroups=[...document.querySelectorAll('.prefsAccordions > details.prefGroup')];
function refreshPrefsToggle(){const allOpen=preferenceGroups.every(el=>el.open);$('togglePrefs').textContent=allOpen?'Replegar todo':'Desplegar todo';$('togglePrefs').setAttribute('aria-expanded',String(allOpen));}
$('togglePrefs').addEventListener('click',()=>{const shouldOpen=!preferenceGroups.every(el=>el.open);preferenceGroups.forEach(el=>{el.open=shouldOpen});refreshPrefsToggle();});
preferenceGroups.forEach(el=>el.addEventListener('toggle',refreshPrefsToggle));refreshPrefsToggle();
$('resetPrefs').addEventListener('click',()=>{writeOpts(L.defaults);settingStatus('Opciones restablecidas. Guarda si quieres mantenerlas.');markStale();});
$('exportPrefs').addEventListener('click',()=>{const obj=readOpts();if(obj.profile==='evolutivo')obj.profile=lastNormalProfile;delete obj.gasType;downloadFile('preferencias_editor_analiticas.json',JSON.stringify({version:1,editor:'Editor de analíticas',preferences:obj},null,2));settingStatus('Archivo de configuración preparado.');});
$('importPrefs').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>25000)throw Error('Archivo demasiado grande');const j=JSON.parse(await f.text());if(j.editor!=='Editor de analíticas'||!j.preferences||j.version!==1)throw Error('Configuración no reconocida');writeOpts({...L.defaults,...j.preferences});settingStatus('Preferencias importadas. Pulsa Guardar preferencias para conservarlas.');markStale();}catch(err){settingStatus('No se pudo importar: '+err.message)}finally{e.target.value='';}});
async function importLocalFile(file){if(!file)return;const el=$('fileStatus');el.textContent='Extrayendo el texto en el dispositivo…';
 try{const result=await window.LabFileReader.read(file);$('rawInput').value=result.text;importedMetadata=result.metadata;$('retirePdfBtn').hidden=result.type!=='pdf';
  el.textContent=result.type==='pdf'?'PDF.js: '+result.pages+' páginas leídas localmente. Comprueba el texto extraído y el informe.':'Texto cargado localmente.';
  process();if(parsed&&result.metadata){if(result.metadata.age!==null)setInput('patientAge',result.metadata.age);if(result.metadata.sex)$('patientSex').value=result.metadata.sex;synchronizePatientInputs();renderCalculators();}if(result.type==='pdf')$('inputStatus').textContent+=' PDF.js local: coteja los valores con el informe original.';
 }catch(err){el.textContent=window.LabFileReader.errorMessage(err);}
 finally{$('documentFile').value='';}
}
$('retirePdfBtn').addEventListener('click',()=>{$('rawInput').value='';$('retirePdfBtn').hidden=true;$('fileStatus').textContent='Texto fuente retirado de la pantalla. El informe generado permanece disponible; usa Borrar todo para eliminarlo.';$('inputStatus').textContent='Se ha retirado el texto original. El resultado puede editarse y copiarse.';});
$('documentFile').addEventListener('change',e=>importLocalFile(e.target.files?.[0]));
const zone=$('dropZone');
for(const type of ['dragenter','dragover'])zone.addEventListener(type,e=>{e.preventDefault();e.stopPropagation();zone.classList.add('dragOver');});
for(const type of ['dragleave','drop'])zone.addEventListener(type,e=>{e.preventDefault();e.stopPropagation();zone.classList.remove('dragOver');});
zone.addEventListener('drop',e=>importLocalFile(e.dataTransfer?.files?.[0]));
// Avoid accidentally opening a dropped document over this editor.
window.addEventListener('dragover',e=>e.preventDefault());
window.addEventListener('drop',e=>e.preventDefault());
loadPrefs();
for(const id of ['showRpi','showLipTotal','showLipTg','showLipLdl'])$(id).addEventListener('change',()=>{updateToolVisibility();if(parsed&&!manual)regenerate(true);else{renderIndices();markStale();}});
for(const el of document.querySelectorAll('.toolBody input,.toolBody select')){el.addEventListener(el.tagName==='SELECT'?'change':'input',renderCalculators);}
for(const id of ['rpiRetic','rpiHct','lipTotal','lipHdl','lipLdl','lipTg'])$(id).addEventListener('change',()=>{if(parsed&&!manual)regenerate(true);else markStale();});
updateToolVisibility();

// Calculadoras contextuales: la entrada se procesa en memoria y NUNCA entra en el informe.
function setInput(id,val){$(id).value=val===null||val===undefined?'':String(val);}
function nlrValues(){
 if(!parsed)return null;
 const all=parsed.items.filter(e=>e.section==='hemograma'&&['neutro','linfo'].includes(e.key)&&Number.isFinite(e.num));
 const abs=(k)=>all.map(e=>e.key===k?cells(e):null).find(v=>v!==null&&v>0);
 const na=abs('neutro'),la=abs('linfo');
 if(na!==undefined&&la!==undefined&&la>0)return na/la;
 const pct=(k)=>all.find(e=>e.key===k&&((e.unit||'').trim()==='%'||/(?:porcentaje|\%)/i.test(e.line||''))&&e.num>=0&&e.num<=100)?.num;
 const np=pct('neutro'),lp=pct('linfo');
 return np!==undefined&&lp!==undefined&&lp>0?np/lp:null;
}
function nlrClassification(value){
 if(value<1)return {name:'Por debajo de 1: sin clasificación',color:'#94a3b8'};
 if(value<=3)return {name:'Normal',color:'#27966f'};
 if(value<6)return {name:'Indeterminado (normal-leve)',color:'#64748b'};
 if(value<9)return {name:'Estrés leve',color:'#d9ac35'};
 if(value<=18)return {name:'Estrés moderado',color:'#e38b42'};
 return {name:'Estrés intenso/grave',color:'#cc4c4c'};
}
function firstKey(section,key){return parsed?.items.find(e=>e.section===section&&e.key===key&&Number.isFinite(e.num)&&!e.historical)||null;}
function numUnit(e,kind){if(!e)return null;let n=e.num,u=L.clean(e.unit||'').replace(/\s/g,'');
 if(!Number.isFinite(n))return null;
 if(kind==='glucose'){if(u==='mg/dl')return n;if(u==='mmol/l')return n*18.018;}
 if(kind==='lipid'){if(u==='mg/dl')return n;if(u==='mmol/l')return n*38.67;}
 if(kind==='tg'){if(u==='mg/dl')return n;if(u==='mmol/l')return n*88.57;}
 if(kind==='sodium'||kind==='hco3'){if(u==='mmol/l'||u==='meq/l')return n;}
 if(kind==='percent'){if(u==='%')return n;}
 return null;
}
function resetPatientContext(){
 for(const id of ['patientAge','patientWeight','fibAge','fibAst','fibAlt','fibPlatelets','bicWeight','waterWeight'])setInput(id,'');
 $('patientSex').value='';$('waterSex').value='';$('waterAge').value='adult';
}
function synchronizePatientInputs(){
 const weight=getInput('patientWeight');
 setInput('bicWeight',weight);setInput('waterWeight',weight);
 const sex=$('patientSex').value;if(sex)$('waterSex').value=sex;
 const age=getInput('patientAge');
 if(age!==null&&Number.isInteger(age)&&age>=1&&age<=120)$('waterAge').value=age<18?'child':age>=65?'elderly':'adult';
 if(age!==null&&(getInput('fibAge')===null||$('fibAge').dataset.fromPatient==='yes')){$('fibAge').value=String(age);$('fibAge').dataset.fromPatient='yes';}
 else if(age===null&&$('fibAge').dataset.fromPatient==='yes')setInput('fibAge','');// si se borra la edad, se borra también su copia
 renderCalculators();
}
$('fibAge').addEventListener('input',()=>{$('fibAge').dataset.fromPatient='no';renderCalculators();});
// Edad y sexo se escriben en el apartado 2 (o en «Calcular con más datos», que es el mismo dato) y rehacen el filtrado.
function patientChanged(){synchronizePatientInputs();if(parsed&&($('optCkdEpi').checked||$('optFib4').checked))markStale();else renderPatientNote();}
for(const id of ['patientAge','patientWeight','patientSex'])$(id).addEventListener(id==='patientSex'?'change':'input',id==='patientWeight'?synchronizePatientInputs:patientChanged);
const patientCopies=[...document.querySelectorAll('[data-patient]')];
for(const f of patientCopies)f.addEventListener(f.tagName==='SELECT'?'change':'input',()=>{$(f.dataset.patient).value=f.value;patientChanged();});
function egfrData(){return parsed?L.egfr(parsed.items,getInput('patientAge'),$('patientSex').value):null;}
function egfrStage(v){return v>=90?'G1: normal o alto.':v>=60?'G2: descenso leve.':v>=45?'G3a: descenso leve o moderado.':v>=30?'G3b: descenso moderado o grave.':v>=15?'G4: descenso grave.':'G5: fallo renal.';}
function renderPatientNote(){
 const g=$('optCkdEpi').checked?egfrData():null,note=$('patientNote'),missing=new Set(g&&!g.fromLab?g.missing:[]),goals=[];
 if(missing.size)goals.push('el filtrado');
 // El FIB-4 solo pide la edad si el resto de los datos está.
 if(parsed&&$('optFib4').checked&&getInput('patientAge')===null&&getInput('fibAge')===null&&['fibAst','fibAlt','fibPlatelets'].every(id=>getInput(id)>0)){missing.add('edad');goals.push('el FIB-4');}
 const ask=goals.length>0;
 $('patientAge').classList.toggle('missing',missing.has('edad'));$('patientSex').classList.toggle('missing',missing.has('sexo'));
 note.classList.toggle('ask',ask);
 const text=ask?'Falta '+(missing.size>1?'la edad y el sexo':missing.has('edad')?'la edad':'el sexo')+' para calcular '+goals.join(' y ')+'.':!g?'':g.fromLab?'El laboratorio ya da el filtrado.':g.child?'CKD-EPI 2021 solo sirve en adultos.':'';
 if(note.textContent!==text)note.textContent=text;
}
function autoFillCalculators(){
 if(!parsed){clearContext();return;}
 const gas=firstKey('gasometria','hco3');const na=firstKey('bioquimica','sodio'),glu=firstKey('bioquimica','glucosa');
 setInput('bicActual',numUnit(gas,'hco3'));setInput('naActual',numUnit(na,'sodium'));setInput('naGlucose',numUnit(glu,'glucose'));
 setInput('waterNa',numUnit(na,'sodium'));
 setInput('rpiRetic',numUnit(firstKey('hemograma','retic'),'percent'));
 setInput('rpiHct',numUnit(firstKey('hemograma','hematocrito'),'percent'));
 for(const [id,key,kind] of [['lipTotal','col_total','lipid'],['lipHdl','col_hdl','lipid'],['lipLdl','col_ldl','lipid'],['lipTg','tg','tg']])setInput(id,numUnit(firstKey('lipidico',key),kind));
 for(const [id,key] of [['fibAst','ast'],['fibAlt','alt']]){
  const e=firstKey('bioquimica',key)||parsed.items.find(z=>z.section==='bioquimica'&&Number.isFinite(z.num)&&new RegExp(key==='ast'?'^(?:got|ast)(?:\\b|\\s|\\/)':'^(?:gpt|alt)(?:\\b|\\s|\\/)','i').test(L.clean(z.short||z.name||'')));setInput(id,L.enzymeUnits(e));
 }
 const platelets=parsed.items.find(e=>e.section==='hemograma'&&e.key==='plaquetas'&&cells(e)!==null);
 setInput('fibPlatelets',platelets?cells(platelets)/1000:null);
 renderCalculators();
}
function clearContext(){for(const id of ['patientAge','patientWeight','fibAge','fibAst','fibAlt','fibPlatelets','bicActual','bicWeight','bicTarget','naActual','naGlucose','waterNa','waterWeight','rpiRetic','rpiHct','lipTotal','lipHdl','lipLdl','lipTg'])setInput(id,'');$('patientSex').value='';$('waterSex').value='';$('waterAge').value='adult';renderCalculators();}
function getInput(id){return tryNum($(id).value);}
function renderCalculators(){
 for(const f of patientCopies)if(f!==document.activeElement)f.value=$(f.dataset.patient).value;
 for(const id of ['bic','katz','hillier','water','fib4'])activeResults.delete(id);
 const a=getInput('bicActual'),w=getInput('bicWeight'),t=getInput('bicTarget');
 const bicDef=window.PCBicarbonato.deficit(w,a,t);
 if(bicDef!==null){const val=bicDef;
  activeResults.set('bic',{short:'Déficit de bicarbonato: '+fmtNum(val,1)+' mEq'});
  $('bicResult').textContent=fmtNum(val,1)+' mEq';}
 else $('bicResult').textContent='Introduce bicarbonato, peso y objetivo.';
 const na=getInput('naActual'),g=getInput('naGlucose');
 if(na!==null&&g!==null&&na>0&&g>=0){const delta=Math.max(0,(g-100)/100),k=na+1.6*delta,h=na+2.4*delta;
  activeResults.set('katz',{short:'Na corregido (Katz): '+fmtNum(k,1)+' mmol/L'});
  activeResults.set('hillier',{short:'Na corregido (Hillier): '+fmtNum(h,1)+' mmol/L'});
  $('naResult').textContent='Katz: '+fmtNum(k,1)+' mmol/L · Hillier: '+fmtNum(h,1)+' mmol/L';}
 else $('naResult').textContent='Introduce sodio y glucemia.';
 const wn=getInput('waterNa'),ww=getInput('waterWeight'),wt=getInput('waterTarget');
 const age=$('waterAge').value,sex=$('waterSex').value;
 const wf=!['male','female'].includes(sex)?null:age==='child'?0.6:age==='elderly'?(sex==='male'?0.5:0.45):(sex==='male'?0.6:0.5);
 if(wn!==null&&ww!==null&&wt!==null&&ww>0&&wn>0&&wt>0&&Number.isFinite(wf)){
  const val=Math.max(0,ww*wf*(wn/wt-1));
  activeResults.set('water',{short:'Déficit de agua libre: '+fmtNum(val,2)+' L'});
  $('waterResult').textContent=fmtNum(val,2)+' L';}
 else $('waterResult').textContent='Introduce sodio, peso y objetivo.';
 const fib=fib4Now();
 if(fib)activeResults.set('fib4',{short:'FIB-4: '+fmtNum(fib.value,2)});
 $('fibResult').textContent=fib?fmtNum(fib.value,2):'Introduce edad, GOT/AST, GPT/ALT y plaquetas.';$('fibInterpretation').textContent=fib?fib.meaning:'';
 renderIndices();updateAddedResults();renderAllActionButtons();
}
function fib4Now(){
 const age=getInput('fibAge')??getInput('patientAge'),ast=getInput('fibAst'),alt=getInput('fibAlt'),platelets=getInput('fibPlatelets');
 const value=L.fib4Value(age,ast,alt,platelets);if(value===null)return null;
 return {value,meaning:age<35?'Precisión limitada antes de los 35 años.':value<(age>=65?2:1.3)?'Riesgo bajo de fibrosis avanzada, según edad y contexto.':value<=2.67?'Zona intermedia; considerar valoración adicional.':'Riesgo elevado; interpretar según contexto y pruebas complementarias.'};
}
for(const id of ['fibAge','fibAst','fibAlt','fibPlatelets'])$(id).addEventListener('input',()=>{if(parsed&&$('optFib4').checked)markStale();});
function updateToolVisibility(){
 $('rpiDetails').hidden=!$('showRpi').checked;
 $('lipidsDetails').hidden=!['showLipTotal','showLipTg','showLipLdl'].some(id=>$(id).checked);
}

function unitValue(e,kind){if(!e||!Number.isFinite(e.num))return null;const u=L.clean(e.unit||'').replace(/\s/g,'').replace(/µ/g,'u');const n=e.num;
 if(kind==='creat'){if(u==='mg/dl')return n;if(u==='mg/l')return n/10;if(u==='umol/l')return n/88.4;if(u==='mmol/l')return n*11.312;}
 if(kind==='urea'){if(u==='mg/dl')return n;if(u==='mg/l')return n/10;if(u==='mmol/l')return n*6.006;}
 if(kind==='sodium'||kind==='hco3'||kind==='chloride'){if(['mmol/l','meq/l'].includes(u))return n;}
 if(kind==='albumin'){if(u==='g/dl')return n;if(u==='g/l')return n/10;}
 if(kind==='transferrin'){if(u==='mg/dl')return n;if(u==='g/l')return n*100;}
 return null;
}
function firstVal(sec,key,kind){return unitValue(firstKey(sec,key),kind);}
// La interpretación puede ser [breve, detalle]: en la tarjeta se ve la breve; el detalle y los rangos, en «Rangos».
function makeIndex(id,label,value,unit,interpretation,ranges,dec=2,fixed=false){
 if(!Number.isFinite(value))return null;
 const formatted=fixed?Number(value).toLocaleString('es-ES',{minimumFractionDigits:dec,maximumFractionDigits:dec}):fmtNum(value,dec);
 const section=({rnl:'hemograma',rpi:'hemograma',urineGap:'orina',ammonium:'orina',fena:'orina',feurea:'orina',ureaRatio:'orina',crRatio:'orina',rfi:'orina',anionGap:'gasometria',anionGapCorr:'gasometria',deltaRatio:'gasometria',tibc:'ferrico',lipTotal:'lipidico',lipTg:'lipidico',lipLdl:'lipidico',nonhdl:'lipidico',sodiumCorr:'bioquimica',mentzer:'hemograma',rFactor:'bioquimica',saag:'liq_ascitico',lcrLeu:'liq_lcr',lcrProt:'liq_lcr',ckdEpi:'bioquimica',fib4:'bioquimica',osm:'bioquimica',tonicity:'bioquimica',osmGap:'bioquimica',astAlt:'bioquimica',meldNa:'bioquimica',ureaCreat:'bioquimica',ldlCalc:'lipidico'})[id]||'otros';
 return {id,label,value:formatted,unit:unit||'',kind:'index',section,short:label+': '+formatted+(unit?' '+unit:''),inline:label+' '+formatted+(unit?' '+unit:''),interpretation:[interpretation].flat()[0],detail:[interpretation].flat()[1]||'',ranges};
}
function indexData(force=onDemandIndices){
 if(!parsed)return[];
 const opts=readOpts(),out=[];for(const k of force)opts[k]=true;const add=(r)=>{if(r)out.push(r)};
 const rnl=nlrValues();
 if(opts.rnl&&rnl!==null){const cl=nlrClassification(rnl);add(makeIndex('rnl','Ratio neutrófilo-linfocito (RNL)',rnl,'',[cl.name,'Escala orientativa de respuesta inflamatoria/estrés, no diagnóstico ni clasificación clínica universal.'],'1–3 normal · >3–<6 indeterminado (normal-leve) · 6–<9 estrés leve · 9–18 estrés moderado · >18 estrés intenso/grave.',2));}
 const pna=firstVal('bioquimica','sodio','sodium'),pcr=firstVal('bioquimica','creatinina','creat'),pu=firstVal('bioquimica','urea','urea');
 const glucose=numUnit(firstKey('bioquimica','glucosa'),'glucose');
 if(opts.sodiumCorr&&pna!==null&&pna>0&&glucose!==null&&glucose>=200){
  const corrected=pna+2.4*(glucose-100)/100;
  add(makeIndex('sodiumCorr','Sodio corregido por glucemia',corrected,'mmol/L',corrected<135?'Sigue bajo: no lo explica solo la hiperglucemia.':corrected>145?'Alto: orienta a déficit de agua libre.':pna<135?'Normal: lo explica la hiperglucemia.':'Normal.','Suma 2,4 mmol/L por cada 100 mg/dL de glucosa por encima de 100. Con el factor clásico de 1,6 serían '+fmtNum(pna+1.6*(glucose-100)/100,1)+' mmol/L.',1));
 }
 if(opts.ckdEpi){const g=egfrData();if(g&&g.value!==null)add(makeIndex('ckdEpi','Filtrado glomerular (CKD-EPI 2021)',Math.round(g.value),'mL/min/1,73 m²',[egfrStage(Math.round(g.value)),(g.fromLab?'El laboratorio ya da un filtrado; este no entra en el informe si no lo añades. ':'')+'No es fiable si la creatinina está cambiando (fracaso renal agudo).'],'Con creatinina '+fmtNum(g.creatinine,2)+' mg/dL, '+getInput('patientAge')+' años, '+($('patientSex').value==='male'?'hombre':'mujer')+'. La enfermedad renal crónica exige más de 3 meses.',0));}
 const una=firstVal('orina_bioq','sodio_orina','sodium'),ucr=firstVal('orina_bioq','creatinina_orina','creat'),uu=firstVal('orina_bioq','urea_orina','urea');
 const valid=(...xs)=>xs.every(x=>x!==null&&Number.isFinite(x)&&x>0);
 if(opts.urineGap){const g=L.urineGap(parsed.items);if(g){add(makeIndex('urineGap','Gap osmolar urinario',g.gap,'mOsm/kg (aprox.)',g.gap<0?'Negativo: revisar muestra, unidades y osmoles.':[g.gap<150?'Sugiere amonio insuficiente.':g.gap<=200?'Zona limítrofe.':'Sugiere amonio conservado.','Válido en acidosis metabólica hiperclorémica.'],'Basal 10–100; acidosis <150 orienta a defecto renal; >200 respuesta conservada. Misma muestra; interferencias por osmoles no medidos. EMCrit / Berend / Core Curriculum 2025.',1));if(g.ammonium!==null)add(makeIndex('ammonium','Amonio urinario estimado',g.ammonium,'mmol/L',['Estimación indirecta.','Es la mitad del gap, no una medición directa.'],'Interpretar junto a acidosis, diuresis y función renal.',1));}}
 if(opts.fena&&valid(una,pcr,pna,ucr)){
  const v=100*una*pcr/(pna*ucr);
  add(makeIndex('fena','FeNa',v,'%',[v<1?'Sugiere componente prerrenal.':v<=2?'Zona indeterminada.':'Sugiere lesión tubular.','Interpretación limitada con diuréticos, ERC y sepsis.'],'<1 % prerrenal · 1–2 % indeterminado · >2 % posible lesión tubular.'));
 }
 if(opts.feurea&&valid(uu,pcr,pu,ucr)){
  const v=100*uu*pcr/(pu*ucr);
  add(makeIndex('feurea','FeUrea',v,'%',v<35?'Sugiere componente prerrenal.':v>50?'Sugiere lesión intrínseca.':'Intermedio, no concluyente.','<35 % orienta a prerrenal · 35–50 % intermedio · >50 % sugiere intrínseca.'));
 }
 if(opts.ureaRatio&&valid(uu,pu))add(makeIndex('ureaRatio','Urea orina/suero',uu/pu,'',['','Cociente de concentraciones, no diagnóstico aislado.'],'Depende de las condiciones clínicas y la diuresis.'));
 if(opts.crRatio&&valid(ucr,pcr))add(makeIndex('crRatio','Creatinina orina/suero',ucr/pcr,'',['','Cociente de concentraciones; interpretar según el contexto.'],'Sin punto de corte universal de gravedad.'));
 if(opts.rfi&&valid(una,pcr,ucr))add(makeIndex('rfi','Índice de fallo renal',una*pcr/ucr,'',['','Índice orientativo de manejo renal de sodio.'],'<1 orienta a prerrenal; >1 puede sugerir lesión tubular, con limitaciones similares a FeNa.'));
 const st=firstVal('bioquimica','sodio','sodium'),cl=firstVal('bioquimica','cloro','chloride'),b=firstVal('gasometria','hco3','hco3');
 const albumin=firstVal('bioquimica','albumina','albumin');
 if(st!==null&&cl!==null&&b!==null){const ag=st-cl-b,agc=(albumin!==null&&albumin>=0&&albumin<4)?ag+2.5*(4-albumin):ag;
  if(opts.anionGap){add(makeIndex('anionGap','Anion gap',ag,'mmol/L',ag>12?'Elevado.':'No elevado.','Intervalo orientativo sin K: 8–12 mmol/L; depende del método y la albúmina.',1));
   if(agc!==ag)add(makeIndex('anionGapCorr','Anion gap corregido por albúmina',agc,'mmol/L',agc>12?'Elevado.':'No elevado.','Suma 2,5 mmol/L por cada g/dL de albúmina por debajo de 4. Orientativo: 8–12 mmol/L.',1));}
  if(opts.deltaRatio&&agc>12&&b<24){const v=(agc-12)/(24-b);add(makeIndex('deltaRatio','Razón delta-delta',v,'',v<0.4?'Orienta a acidosis con anion gap normal asociada.':v<0.8?'Orienta a acidosis mixta, con anion gap elevado y normal.':v<=2?'Orienta a acidosis con anion gap elevado aislada.':'Orienta a alcalosis metabólica asociada o HCO₃ previo elevado.','<0,4 acidosis de anion gap normal asociada · 0,4–0,8 mezcla frecuente · 0,8–2 orienta a AG elevado aislado · >2 considerar alcalosis o HCO₃ previo elevado.'));}
 }
 // Índice de Mentzer (VCM/hematíes): solo con microcitosis (VCM <80 fL).
 const vcm=firstKey('hemograma','vcm'),rbcItem=firstKey('hemograma','hematíes');
 if(opts.mentzer&&vcm&&rbcItem&&vcm.num>0&&vcm.num<80){const rbc=rbcItem.num>100?rbcItem.num/1e6:rbcItem.num;
  if(rbc>0&&rbc<12){const v=vcm.num/rbc;add(makeIndex('mentzer','Índice de Mentzer',v,'',v<13?['Orienta a rasgo talasémico.','Confirmar con ferrocinética y electroforesis de hemoglobinas.']:['Orienta a ferropenia.','Confirmar con ferritina y saturación de transferrina.'],'En microcitosis: <13 talasemia · >13 ferropenia. Orientativo, con zona gris cerca de 13.',1));}}
 // Factor R: (GPT/ALT ÷ LSN) / (FA ÷ LSN), con los LSN del propio laboratorio; solo si alguna está elevada.
 if(opts.rFactor){const v=L.rFactor(parsed.items);
  if(v!==null)add(makeIndex('rFactor','Factor R',v,'',v>=5?'Patrón hepatocelular.':v<=2?'Patrón colestásico.':'Patrón mixto.','≥5 hepatocelular · 2–5 mixto · ≤2 colestásico. GPT/ALT y FA expresadas en veces su límite superior.',1));}
 if(opts.fib4){const f=fib4Now();if(f)add(makeIndex('fib4','FIB-4',f.value,'',f.meaning,'Con edad, GOT/AST, GPT/ALT y plaquetas (se pueden cambiar en «Calcular con más datos»). Bajo: <1,3 (<2 desde los 65 años) · Alto: >2,67.',2));}
 const calc=L.calculated(parsed.items);
 if(opts.osm&&calc.osm!==null)add(makeIndex('osm','Osmolalidad calculada',calc.osm,'mOsm/kg',calc.osm<275?'Baja.':calc.osm<=295?'Normal.':calc.osm<=320?'Alta.':'Muy alta.','2 × Na + glucosa/18 + urea/6 (urea, no BUN). Normal: 275–295. >320 en el estado hiperosmolar.',0));
 if(opts.tonicity&&calc.tonicity!==null)add(makeIndex('tonicity','Tonicidad',calc.tonicity,'mOsm/kg',calc.tonicity<275?'Hipotónico.':calc.tonicity<=295?'Isotónico.':calc.tonicity<=300?'Hipertónico.':'Hipertónico, en rango de estado hiperosmolar.','Osmolalidad efectiva: 2 × Na + glucosa/18, sin la urea. Normal: 275–295. >300 en el estado hiperosmolar.',0));
 if(opts.osmGap&&calc.osmGap!==null)add(makeIndex('osmGap','Gap osmolar',calc.osmGap,'mOsm/kg',calc.osmGap>10?['Alto: sugiere osmoles no medidos.','Etanol, metanol, etilenglicol, manitol, cetoacidosis…']:'No elevado.','Osmolalidad medida − calculada. Normal: hasta 10. Un gap normal no descarta intoxicación.',0));
 if(opts.astAlt&&calc.astAlt!==null){const v=calc.astAlt,normal=calc.ast<=50;
  add(makeIndex('astAlt','GOT/GPT',v,'',normal?'Sin valor con GOT normal.':calc.ast>=400||calc.alt>=400?'Con cifras ≥400 U/L, hepatitis alcohólica poco probable.':v>1.5?'Sugiere hepatitis alcohólica.':v>1?'Inespecífico.':'No sugiere origen alcohólico.','Hepatitis alcohólica: >1,5 con GOT >50 y las dos <400 U/L. >1 también en cirrosis y daño muscular.',1));}
 if(opts.meldNa&&calc.meldNa!==null)add(makeIndex('meldNa','MELD-Na',calc.meldNa,'',calc.meldNa>=15?'≥15: mayor mortalidad; umbral habitual para valorar trasplante.':'Por debajo de 15.','Solo en cirrosis. De 6 a 40 (clásico, no MELD 3.0). No vale con anticoagulantes orales; en diálisis, usar la calculadora completa.',0));
 if(opts.ureaCreat&&calc.ureaCreat!==null){const v=calc.ureaCreat;
  add(makeIndex('ureaCreat','Urea/creatinina',v,'',v>=75?'Muy alto: prerrenal o hemorragia digestiva alta.':v>40?'Orienta a causa prerrenal.':'No orienta a causa prerrenal.','Con urea, no BUN: >40 prerrenal (BUN/creatinina >20) · ≥75 apoya hemorragia digestiva alta si hay sangrado, menos fiable con fracaso renal. También sube con corticoides y catabolismo.',0));}
 if(opts.ldlCalc&&calc.ldl!==null)add(makeIndex('ldlCalc','LDL calculado',calc.ldl,'mg/dL',calc.ldl<70?'Poco fiable por debajo de 70.':'','Friedewald: total − HDL − triglicéridos/5. No se calcula con triglicéridos ≥400. Objetivo según el riesgo cardiovascular.',0));
 // GASA: albúmina sérica − albúmina en líquido ascítico (g/dL), idealmente del mismo día.
 const albS=firstVal('bioquimica','albumina','albumin'),albA=firstVal('liquidos','liq_ascitico_albumina','albumin');
 if(opts.saag&&albS!==null&&albA!==null&&albS>0&&albA>=0){const v=albS-albA;
  add(makeIndex('saag','GASA',v,'g/dL',v>=1.1?['Orienta a hipertensión portal.','Cirrosis, insuficiencia cardiaca, Budd-Chiari…']:['Orienta a causa no portal.','Carcinomatosis peritoneal, tuberculosis, pancreatitis, síndrome nefrótico…'],'≥1,1 g/dL hipertensión portal · <1,1 g/dL otras causas. Sangre y líquido extraídos el mismo día.',1));}
 for(const x of lcrCorrection(opts.lcrCorr))add(x);
 const trans=firstVal('ferrico','transferrina','transferrin');
 if(opts.tibc&&trans!==null&&trans>0)add(makeIndex('tibc','TIBC',trans*1.4,'µg/dL',['','Estimación derivada de transferrina, no medición directa.'],'Intervalo típico orientativo: 250–450 µg/dL; depende del laboratorio.',1));
 const h=getInput('rpiHct'),rt=getInput('rpiRetic');
 if(opts.showRpi&&rt!==null&&h!==null&&rt>=0&&h>0&&h<=80){const corr=rt*h/45,maturation=h>=40?1:h>=35?1.5:h>=25?2:h>=15?2.5:3,v=corr/maturation;
  add(makeIndex('rpi','IPR',v,'',v<2?'Respuesta medular insuficiente.':v>3?'Respuesta regenerativa.':'Zona intermedia.','<2 respuesta insuficiente · 2–3 intermedio · >3 regenerativa. Factor de maduración aproximado.'));
  $('rpiResult').textContent='Reticulocitos corregidos '+fmtNum(corr,2)+' % · IPR '+fmtNum(v,2);
 }else $('rpiResult').textContent='Introduce reticulocitos y hematocrito.';
 const hd=getInput('lipHdl');
 for(const [pref,id,label,input] of [['lipTotal','lipTotal','Colesterol total/HDL','lipTotal'],['lipTg','lipTg','Triglicéridos/HDL','lipTg'],['lipLdl','lipLdl','LDL/HDL','lipLdl']]){
  if(!opts[pref])continue;const value=getInput(input);
  if(hd!==null&&hd>0&&value!==null&&value>=0)add(makeIndex(id,label,value/hd,'',['','Complementario; no sustituye los objetivos de LDL, no-HDL o ApoB.'],'No hay objetivos clínicos universales validados para este cociente.',2,true));
 }
 if(opts.nonhdl){const ct=firstKey('lipidico','col_total'),h=firstKey('lipidico','col_hdl'),t=ct?numUnit(ct,'lipid'):null,hi=h?numUnit(h,'lipid'):null;
  if(t!==null&&hi!==null&&t>=hi)add(makeIndex('nonhdl','Colesterol no-HDL',t-hi,'mg/dL',['','Objetivo individualizado según el riesgo cardiovascular.'],'Los objetivos varían por categoría de riesgo.',1));}
 $('lipResult').textContent=hd!==null&&hd>0?'HDL disponible para calcular los cocientes seleccionados.':'Introduce HDL y los parámetros que falten.';
 return out;
}
// LCR con sangre (≥500 hematíes/µL): la cuenta está en src/analiticas/orientacion.ts (csfCorrection).
function lcrCorrection(on=true){
 const c=on?L.csfCorrection(parsed.items):null,out=[];if(!c)return out;
 if(c.leu!==null){
  const v=c.leuCorrected,x=makeIndex('lcrLeu','Leucocitos en LCR corregidos por hematíes',v,'/µL',c.leu<=5?'Ya eran normales sin corregir.':v>5?['Siguen altos.','No se explican solo por la punción traumática.']:['Los puede explicar la sangre. No descarta meningitis.','La corrección puede restar de más.'],
   'Medidos '+fmtNum(c.leu,0)+' − esperables por la sangre '+fmtNum(c.expected,c.expected<10?1:0)+(c.useBlood?' (hematíes del LCR × leucocitos/hematíes en sangre).':' (1 por cada 1.000 hematíes; con hemograma sería más preciso).')+' Normal en adultos: ≤5/µL.',0);
  if(x){x.inline='leucocitos corregidos por hematíes '+x.value+'/µL';x.short=x.label+': '+x.value+'/µL';out.push(x);}
 }
 if(c.prot!==null){
  const v=c.protCorrected,x=makeIndex('lcrProt','Proteínas en LCR corregidas por hematíes',v,'mg/dL',c.prot<=c.protHigh?'Ya eran normales sin corregir.':v>c.protHigh?'Siguen altas.':'Las puede explicar la sangre.',
   'Se resta 1 mg/dL por cada 1.000 hematíes/µL. Límite alto: '+fmtNum(c.protHigh,0)+' mg/dL'+(c.protHighFromLab?' (laboratorio).':' (orientativo en adultos).'),1);
  if(x){x.inline='proteínas corregidas por hematíes '+x.value+' mg/dL';out.push(x);}
 }
 return out;
}
// Índices sugeridos: solo si hay datos para calcularlos, los valores los justifican
// y no están ya activados en Mis preferencias. Se calculan al pulsarlos y no tocan el informe hasta que se añadan.
const INDEX_IDS={anionGap:['anionGap','anionGapCorr'],urineGap:['urineGap','ammonium'],showRpi:['rpi'],lcrCorr:['lcrLeu','lcrProt']};
const indexIds=k=>INDEX_IDS[k]||[k];
// Si el índice se activa después en Mis preferencias, manda la preferencia y entra en el informe.
function syncOnDemand(){const o=readOpts();for(const k of [...onDemandIndices])if(o[k]){onDemandIndices.delete(k);for(const id of indexIds(k))suppressedIndices.delete(id);}}
function suggestedIndices(){
 if(!parsed)return[];
 const item=firstKey,show=e=>e.raw+(e.unit?' '+e.unit:'');
 const altered=(e,dir)=>{if(!e)return false;const sig=clinicalSignal(e);return sig.severity!=='none'&&reviewDirection(e,sig)===dir;};
 const naItem=item('bioquimica','sodio'),glu=item('bioquimica','glucosa'),gpt=item('bioquimica','alt'),fa=item('bioquimica','alp'),creat=item('bioquimica','creatinina');
 const hco3=item('gasometria','hco3'),b=unitValue(hco3,'hco3'),acid=b!==null&&b<22;
 const na=firstVal('bioquimica','sodio','sodium'),cl=firstVal('bioquimica','cloro','chloride'),alb=firstVal('bioquimica','albumina','albumin');
 const ag=na!==null&&cl!==null&&b!==null?na-cl-b+(alb!==null&&alb>=0&&alb<4?2.5*(4-alb):0):null;
 const vcm=item('hemograma','vcm'),hb=item('hemograma','hb'),rbc=item('liquidos','liq_lcr_hematies');
 const enzymes=[[gpt,'GPT/ALT'],[fa,'Fosfatasa alcalina']].filter(([e])=>e?.range?.high>0&&e.num>e.range.high).map(([e,n])=>n+' '+show(e));
 const rules=[
  ['sodiumCorr','Sodio corregido',glu&&numUnit(glu,'glucose')>250&&'glucosa '+show(glu)],
  ['water','Déficit de agua libre',naItem&&na>145&&'sodio '+show(naItem)],
  ['rFactor','Factor R',enzymes.join(' · ')],
  ['anionGap','Anion gap',acid&&'HCO₃ '+show(hco3)],
  ['deltaRatio','Razón delta-delta',acid&&ag>12&&'anion gap elevado ('+fmtNum(ag,1)+') con HCO₃ '+show(hco3)],
  ['urineGap','Gap osmolar urinario',acid&&ag!==null&&ag<=12&&'HCO₃ bajo con anion gap normal ('+fmtNum(ag,1)+')'],
  ['fena','FeNa',altered(creat,'↑')&&'creatinina '+show(creat)+', con iones en orina'],
  ['feurea','FeUrea',altered(creat,'↑')&&'creatinina '+show(creat)+', con urea en orina; útil si toma diuréticos'],
  ['mentzer','Índice de Mentzer',vcm&&'VCM '+show(vcm)],
  ['showRpi','Índice reticulocitario (IPR)',altered(hb,'↓')&&'Hb '+show(hb)+', con reticulocitos'],
  ['saag','GASA','albúmina en sangre y en líquido ascítico'],
  ['lcrCorr','LCR corregido por hematíes',rbc&&'LCR con hematíes '+show(rbc)],
 ];
 const calc=L.calculated(parsed.items),ureaItem=item('bioquimica','urea'),ast=item('bioquimica','ast'),ct=item('lipidico','col_total');
 rules.push(
  ['tonicity','Tonicidad',calc.tonicity!==null&&(na<135||numUnit(glu,'glucose')>250)&&(na<135?'sodio '+show(naItem):'glucosa '+show(glu))],
  ['osmGap','Gap osmolar',calc.osmGap!==null&&'osmolalidad medida '+show(item('bioquimica','osmol'))],
  ['ureaCreat','Urea/creatinina',calc.ureaCreat>40&&altered(ureaItem,'↑')&&'urea '+show(ureaItem)],
  ['astAlt','GOT/GPT',calc.astAlt>1.5&&calc.ast>50&&calc.ast<400&&calc.alt<400&&'GOT '+show(ast)],
  ['meldNa','MELD-Na',calc.meldNa!==null&&calc.bilirubin>=2&&calc.inr>=1.3&&'bilirrubina '+show(item('bioquimica','bili_total'))+', INR '+fmtNum(calc.inr,2)+'; solo en cirrosis'],
  ['ldlCalc','LDL calculado',calc.ldl!==null&&ct&&'colesterol '+show(ct)+', sin LDL'],
 );
 const opts=readOpts(),results=indexData(rules.map(x=>x[0]));
 return rules.filter(([k,,why])=>why&&!opts[k]).map(([key,title,why])=>({key,title,why,results:results.filter(x=>indexIds(key).includes(x.id))})).filter(x=>x.results.length||x.key==='water');
}
function calculateSuggested(key){
 onDemandIndices.add(key);if(key!=='water')for(const id of indexIds(key))suppressedIndices.add(id);
 renderIndices();const card=$('indicesDetails').querySelector('[data-index="'+indexIds(key)[0]+'"]')||$('indicesDetails').querySelector('[data-index="'+indexIds(key)[1]+'"]');card?.focus();
}
// Déficit de agua libre sugerido: pide aquí peso y sexo, y usa la misma cuenta que «Calcular con más datos».
function waterForm(){
 const box=document.createElement('div'),grid=document.createElement('div');box.className='indexCard';grid.className='toolGrid suggestWater';
 for(const [id,label] of [['patientWeight','Peso (kg)'],['patientSex','Sexo'],['patientAge','Edad (años)']]){
  const l=document.createElement('label'),src=$(id),f=src.cloneNode(true);f.removeAttribute('id');f.dataset.from=id;f.value=src.value;
  f.addEventListener(src.tagName==='SELECT'?'change':'input',()=>{src.value=f.value;if(id==='patientWeight')synchronizePatientInputs();else patientChanged();});
  l.append(document.createTextNode(label),f);grid.append(l);
 }
 const val=document.createElement('output');val.className='indexValue';const why=document.createElement('p');why.className='meaning';
 const actions=document.createElement('div');actions.dataset.actionsFor='water';box.append(grid,val,why,actions);return box;
}
function updateWaterForm(){
 const box=$('waterCard').querySelector('.indexCard');if(!box)return;
 for(const f of box.querySelectorAll('[data-from]'))if(f!==document.activeElement)f.value=$(f.dataset.from).value;
 const ok=activeResults.has('water');box.querySelector('.indexValue').textContent=ok?$('waterResult').textContent:'';
 box.querySelector('.meaning').textContent=ok?'Para llevar el sodio de '+$('waterNa').value.replace('.',',')+' a '+$('waterTarget').value.replace('.',',')+' mmol/L, sin contar pérdidas ni mantenimiento.':'Indica peso y sexo.';
}
// Pastillas con lo que se sugiere y por qué; al pulsar una se calcula y su tarjeta pasa a «Índices».
function renderSuggestions(list){
 const box=$('suggestList'),left=list.filter(x=>!onDemandIndices.has(x.key)),water=$('waterCard');
 $('suggestBlock').hidden=!left.length;box.replaceChildren();
 for(const x of left){
  const b=document.createElement('button'),n=document.createElement('b'),w=document.createElement('span');b.type='button';b.className='suggestPill';b.dataset.suggest=x.key;
  n.textContent=x.title;w.textContent=x.why;b.append(n,w);b.addEventListener('click',()=>calculateSuggested(x.key));box.append(b);
 }
 // La tarjeta del agua libre no se rehace, para no perder el foco mientras se escribe el peso.
 const on=onDemandIndices.has('water')&&list.some(x=>x.key==='water');water.hidden=!on;
 if(!on)water.replaceChildren();
 else if(!water.firstChild){const form=waterForm(),t=document.createElement('strong');t.textContent='Déficit de agua libre';form.dataset.index='water';form.tabIndex=-1;form.prepend(t);water.append(form);}
 updateWaterForm();
}
function automaticExtras(){
 const bySection={};let sodiumCorrection=null,egfr='';
 if(!parsed)return{bySection,sodiumCorrection,egfr};
 for(const r of indexData()){
  if(suppressedIndices.has(r.id))continue;
  if(r.id==='sodiumCorr'){sodiumCorrection=r.value;continue;}
  if(r.id==='ckdEpi'){egfr=r.value;continue;}
  (bySection[r.section]??=[]).push(r.inline);
 }
 return{bySection,sodiumCorrection,egfr};
}
// Regla de colores del índice: tramos [color, desde, hasta]; el último valor de la escala incluye todo lo que lo supera.
const GAUGES={
 rnl:{name:'RNL',max:24,ticks:[0,3,6,9,18],classify:nlrClassification,steps:[['#94a3b8',0,1],['#27966f',1,3],['#64748b',3,6],['#d9ac35',6,9],['#e38b42',9,18],['#cc4c4c',18,24]]},
 rFactor:{name:'factor R',max:10,ticks:[0,2,5],classify:v=>v<=2?{name:'Colestásico',color:'#a8710a'}:v<5?{name:'Mixto',color:'#64748b'}:{name:'Hepatocelular',color:'#426b98'},steps:[['#d9ac35',0,2],['#94a3b8',2,5],['#426b98',5,10]]},
};
function gaugeNode(value,g){
 const node=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n;};
 const cl=g.classify(value),position=Math.max(0,Math.min(100,value/g.max*100));
 const wrap=node('div','rnlGaugeWrap'),badge=node('span','indexGrade rnlFloatingGrade'),pointer=node('span','rnlPointer'),bar=node('div','indexGauge rnlScaledGauge'),ticks=node('div','rnlGaugeTicks');
 badge.style.color=cl.color;badge.style.background=cl.color+'20';badge.style.left=position+'%';badge.style.transform='translateX(-'+position+'%)';/* así nunca se sale de la tarjeta */badge.textContent=cl.name;
 pointer.style.left=Math.max(1,Math.min(99,position))+'%';pointer.setAttribute('role','img');pointer.setAttribute('aria-label','Posición del '+g.name+' en la barra');
 for(const [c,start,end] of g.steps){const step=document.createElement('span');step.style.background=c;step.style.flex=(end-start)+' 1 0';bar.append(step);}
 for(const t of [...g.ticks,g.max]){const tick=document.createElement('span');tick.textContent=t===g.max?t+'+':t;tick.style.left=Math.max(2,Math.min(98,t/g.max*100))+'%';ticks.append(tick);}
 wrap.append(badge,pointer,bar,ticks);return wrap;
}
// Tarjeta escueta: nombre y resultado, interpretación breve (o regla de colores, que ya la lleva) y botones. Lo demás, en «Rangos».
const openIndex=new Set();
function indexCard(r){
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const card=mk('div','indexCard'),hd=mk('div','indexHead'),gauge=GAUGES[r.id],foot=mk('div','indexFoot'),controls=mk('div','indexActions'),btn=mk('button','indexToggle'),more=mk('div','indexMore');
 card.dataset.index=r.id;card.tabIndex=-1;hd.append(mk('strong','',r.label),mk('div','indexValue',r.value+(r.unit?' '+r.unit:'')));card.append(hd);
 if(gauge)card.append(gaugeNode(Number(r.value.replace(',','.')),gauge));else if(r.interpretation)card.append(mk('p','meaning',r.interpretation));
 controls.dataset.actionsFor=r.id;btn.type='button';btn.setAttribute('aria-controls','indexMore-'+r.id);more.id='indexMore-'+r.id;
 more.append(mk('p','range',[r.detail,r.ranges].filter(Boolean).join(' ')));
 const show=on=>{on?openIndex.add(r.id):openIndex.delete(r.id);more.hidden=!on;btn.textContent=on?'Rangos ▴':'Rangos ▾';btn.setAttribute('aria-expanded',String(on));};
 show(openIndex.has(r.id));btn.addEventListener('click',()=>show(more.hidden));
 foot.append(controls,btn);card.append(foot,more);return card;
}
function renderIndices(){
 if(!parsed){return;}
 for(const [id,r] of [...activeResults])if(!['bic','katz','hillier','water','fib4'].includes(id))activeResults.delete(id);
 syncOnDemand();const suggested=suggestedIndices();
 const out=indexData(),dest=$('indicesList');dest.replaceChildren();
 for(const r of out){activeResults.set(r.id,r);dest.append(indexCard(r));}
 renderSuggestions(suggested);
 renderPatientNote();updateToolVisibility();
 $('indicesDetails').hidden=!dest.children.length&&$('waterCard').hidden&&$('rpiDetails').hidden&&$('lipidsDetails').hidden;
 updateAddedResults();renderAllActionButtons();
}
