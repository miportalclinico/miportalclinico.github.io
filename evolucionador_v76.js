/* MI Portal Clínico: evolución local de analíticas. Ningún dato clínico se guarda o transmite. */
(()=>{'use strict';const L=window.LabEditor, R=window.LabFileReader;
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a;};
const button=(txt,fn,cls='btn light')=>{const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b;};
const keys=[['hb','Hb'],['leucocitos','Leucocitos'],['neutro','Neutrófilos'],['plaquetas','Plaquetas'],['creatinina','Creatinina'],['fg','FG'],['sodio','Na'],['potasio','K'],['calcio','Ca total'],['ph','pH'],['pco2','pCO₂'],['po2','pO₂'],['hco3','HCO₃'],['lactato','Lactato'],['ntprobnp','NT-proBNP'],['pcr','PCR'],['pct','PCT'],['urea','Urea'],['magnesio','Mg'],['fosforo','P'],['ast','GOT/AST'],['alt','GPT/ALT'],['ggt','GGT'],['alp','FA'],['bili_total','Bilirrubina total'],['inr','INR'],['troponina','Troponina']];
const gasKeys=new Set(['ph','pco2','po2','hco3','lactato']);let files=[],seq=0,busy=false,loadNotes='',hasRendered=false,generated='',manual=false,chartKey='';const hiddenSections=new Set();
const main=document.querySelector('main.wrap'),layout=main?.querySelector('.editorLayout');if(!layout)return;
const icono=n=>{const s=el('span',undefined,'pcIc pcIc-'+n);s.setAttribute('aria-hidden','true');return s},conIcono=(n,nodo)=>{nodo.prepend(icono(n));return nodo};
const root=el('section',undefined,'panel inputPanel');root.id='evolucionador';const title=el('div',undefined,'paneHead');title.append(el('h2','1. Introducir analíticas'));root.append(title,conIcono('candado',el('div','No se envía ni se guarda automáticamente. Usa analíticas del mismo episodio.','secureInfo')));
const zone=el('div',undefined,'dropZone');zone.setAttribute('role','group');zone.setAttribute('aria-label','Importar PDF o texto');const picker=el('input');picker.type='file';picker.id='evoFile';picker.multiple=true;picker.accept='.pdf,.txt,.text,application/pdf,text/plain';picker.className='localFilePicker fileHidden';const pick=conIcono('subir',el('label','Elegir PDF o TXT','btn light filePick'));pick.htmlFor=picker.id;zone.append(el('strong','Arrastra aquí varios PDF o TXT, o'),picker,pick,el('span','Varios a la vez. No lee escaneados.','mini'));root.append(zone);
const raw=el('textarea',undefined,'textInput');raw.placeholder='Pega una o varias analíticas. Si llevan su encabezado con la fecha, se separan solas. Si no, pega una, pulsa «Añadir analítica» y pega la siguiente.';raw.rows=8;raw.setAttribute('aria-label','Texto de analíticas');root.append(raw);
const dateRow=el('label',undefined,'mini evoDate');const dateInput=el('input');dateInput.type='date';dateRow.append('Fecha, si no aparece en el texto: ',dateInput);root.append(dateRow);const takeText=async()=>{if(!raw.value.trim())return false;await addText(raw.value,dateInput.value);raw.value='';dateInput.value='';return true;};const actions=el('div',undefined,'buttons');const add=button('Añadir analítica',async()=>{if(await takeText()){invalidate();raw.focus();}});const generate=button('Procesar analíticas',async()=>{await takeText();render(true);},'btn primary');const clear=button('Borrar todo',()=>{if(busy)return;files=[];loadNotes='';raw.value='';hasRendered=false;manual=false;invalidate();renderList();});actions.append(generate,add,clear);root.append(actions);
const info=el('p','','status');info.setAttribute('role','status');const list=el('details',undefined,'evoFiles');list.append(el('summary','Analíticas cargadas'));const fileList=el('div');list.append(fileList);list.hidden=true;root.append(info,list);
const trackSlot=el('div');const resultPanel=el('section',undefined,'panel outputPanel');const rh=el('div',undefined,'paneHead');rh.append(el('h2','2. Editar y copiar'));const output=el('textarea',undefined,'textInput output');output.placeholder='El resultado aparecerá aquí...';output.spellcheck=false;const outInfo=el('p','','status');outInfo.setAttribute('role','status');output.setAttribute('aria-label','Informe evolutivo editable');const copy=button('Copiar resultado',async()=>{if(!output.value)return;try{await navigator.clipboard.writeText(output.value);outInfo.textContent='Texto copiado.';}catch{output.focus();output.select();outInfo.textContent='No se ha podido copiar automáticamente. Selecciona el texto y utiliza Ctrl+C.';}},'btn primary');const ra=el('div',undefined,'buttons');const sectionChooser=el('details',undefined,'sectionChooser');sectionChooser.append(el('summary','Apartados'));const sectionBody=el('div',undefined,'prefBody');const sectionChecks=el('div',undefined,'checks');sectionBody.append(sectionChecks);sectionChooser.append(sectionBody);ra.append(copy,button('Regenerar',()=>render(true)),sectionChooser);const restore=button('Deshacer cambios manuales',()=>{output.value=generated;manual=false;restore.hidden=true;outInfo.textContent='Restaurado el último resultado generado.';});restore.hidden=true;ra.append(restore);output.addEventListener('input',()=>{manual=output.value!==generated;restore.hidden=!manual;outInfo.textContent='';});
// El enlace a Copilot y la nota son los mismos del Analizador.
const shared=['.externalCopilot','.noteBox'].map(q=>layout.querySelector('.outputPanel '+q)?.cloneNode(true)).filter(Boolean);resultPanel.append(rh,trackSlot,output,ra,...shared.slice(0,1),outInfo,...shared.slice(1));
const reviewPanel=el('section',undefined,'panel reviewPanel');const vh=el('div',undefined,'paneHead');vh.append(el('h2','3. Resultados y herramientas'));const autoArea=el('div'),emptyChart=()=>el('span','Procesa las analíticas para ver su tabla y su gráfica.','empty'),chartArea=el('div');chartArea.append(emptyChart());reviewPanel.append(vh,autoArea,chartArea);
const single=[...layout.children].filter(x=>!x.classList.contains('prefsPanel'));const evol=[root,resultPanel,reviewPanel];evol.forEach(x=>x.classList.add('evoPanel'));layout.append(...evol);const tabs=el('div',undefined,'tabBar');const tab1=button('Analizador',()=>switchTab(false),'tabBtn'),tab2=button('Evolucionador',()=>switchTab(true),'tabBtn');tabs.append(tab1,tab2);main.insertBefore(tabs,layout);function switchTab(e){document.getElementById('gasField')?.classList.toggle('hidden',e||!parsed?.seenGas);single.forEach(x=>x.hidden=e);evol.forEach(x=>x.hidden=!e);tab1.classList.toggle('active',!e);tab2.classList.toggle('active',e);tab1.setAttribute('aria-pressed',String(!e));tab2.setAttribute('aria-pressed',String(e));if(e&&hasRendered)autoRender();}switchTab(false);
// A date without a time remains a date, not a fictional midnight.
const dayCompare=(a,b)=>a.date.localeCompare(b.date);
const strictlyLater=(a,b)=>dayCompare(a,b)>0||(a.date===b.date&&a.time&&b.time&&a.time>b.time);
function ordered(input){const days=new Map();for(const f of input){if(!days.has(f.date))days.set(f.date,[]);days.get(f.date).push(f);}return [...days.keys()].sort((a,b)=>(a||'9999').localeCompare(b||'9999')).flatMap(day=>{const group=days.get(day);return [...group].sort((a,b)=>group.every(f=>f.time)?a.time.localeCompare(b.time)||a.id-b.id:a.id-b.id);});}
function identityState(){if(files.some(f=>f.meta.demographicConflict)||new Set(files.map(f=>f.meta.sex).filter(Boolean)).size>1||new Set(files.map(f=>f.meta.dob).filter(Boolean)).size>1)return 'conflict';let sets={};for(const f of files){for(const [k,ids] of Object.entries(f.meta.identities||{})){(sets[k]??=new Set());for(const id of ids)sets[k].add(id);}}if(Object.values(sets).some(s=>s.size>1))return 'conflict';return Object.keys(sets).some(k=>files.every(f=>f.meta.identities?.[k]?.length===1))?'same':'unknown';}
function invalidate(){info.className='status';output.value='';generated='';manual=false;restore.hidden=true;outInfo.textContent='';chartArea.className='';chartArea.replaceChildren(emptyChart());autoArea.replaceChildren();}
// Momento de cada analítica: el que marca el usuario (f.mark) o, si no ha marcado nada, el que se deduce de fecha, hora, servicio y contenido.
const MARKS=[['urg','Urgencias'],['hospital','Hospitalización'],['alta','Al alta']],SHORT={urg:'Urg.',hospital:'Hosp.',alta:'Alta'};
const ROLE_TEXT={posterior:'Posterior al alta: no se incluye si no la marcas.',undated:'Sin fecha: marca su momento para incluirla.'};
const DAY=864e5,dayNumber=f=>Date.parse(f.date+'T00:00Z')/DAY,daysApart=(a,b)=>a.date&&b.date?Math.abs(dayNumber(a)-dayNumber(b)):0;
const isER=f=>/^(?:(?:servicio|serv\.?|s\.|[áa]rea|unidad)\s*(?:de\s+)?)?(?:urgencias?|urg)\b/i.test((f.meta.service||'').trim());
const ROUTINE=['hb','leucocitos','plaquetas','creatinina','sodio','potasio'],isGeneral=f=>ROUTINE.filter(k=>f.parsed.items.some(e=>e.key===k&&!e.historical)).length>=3;
function classify(){
 const sorted=ordered(files.filter(f=>f.date)),free=f=>!f.mark,has=k=>files.some(f=>f.mark===k);
 for(const f of files){f.phase=f.mark||(f.date?'hospital':'');f.role=f.mark||f.date?'':'undated';}
 // Urgencias: las primeras del episodio pedidas desde Urgencias, y las del mismo día sin servicio que las siguen.
 if(!has('urg')){let last=null;for(const f of sorted){if(!free(f)||daysApart(f,sorted[0])>2)break;if(isER(f)||last&&!f.meta.service&&f.date===last.date){f.phase='urg';last=f;}else break;}}
 const stay=sorted.filter(f=>f.phase==='hospital');
 if(has('alta')){const last=sorted.filter(f=>f.mark==='alta').at(-1);if(last)for(const f of stay)if(free(f)&&strictlyLater(f,last)){f.phase='';f.role='posterior';}}
 else{ // Al alta: la última analítica general de la hospitalización, si no es también la del ingreso, y lo que venga después.
  const last=stay.filter(isGeneral).at(-1);
  if(last&&free(last)&&last.date>stay[0].date)for(const f of stay)if(f===last||free(f)&&strictlyLater(f,last))f.phase='alta';
 }
}
// Orden de la evolución: por fecha; las marcadas sin fecha se colocan según su momento.
function timeline(input){const out=ordered(input.filter(f=>f.date)),loose=k=>input.filter(f=>!f.date&&f.mark===k);out.unshift(...loose('urg'));const end=out.findIndex(f=>f.phase==='alta');out.splice(end<0?out.length:end,0,...loose('hospital'));out.push(...loose('alta'));return out;}
function setMark(f,mark){f.mark=mark;classify();refreshList();autoRender();}
function refreshList(){const open=list.open;renderList();list.open=open;}
// El servicio puede arrastrar el resto del informe si el texto no trae más encabezados.
const shortService=f=>{const s=(f.meta.service||'').replace(/\s+(?:HEMOGRAMA|HEMATOLOG[IÍ]A|COAGULACI[OÓ]N|BIOQU[IÍ]MICA|GASOMETR[IÍ]A|SISTEM[AÁ]TICO|HORMONAS)\b.*$/i,'');return s.length>40?s.slice(0,40).replace(/\s+\S*$/,'')+'…':s;};
const fileLabel=f=>f.date?dateLabel(f.date)+(f.time?' '+f.time:''):'Sin fecha';
function markChooser(f){const box=el('div',undefined,'evoMarks');box.setAttribute('role','radiogroup');box.setAttribute('aria-label','Momento de la analítica '+(f.date?'del '+fileLabel(f):f.filename));for(const [k,name] of MARKS){const l=el('label',undefined,'evoMark'),c=el('input');c.type='radio';c.name='evoMark'+f.id;c.value=k;c.checked=f.phase===k;c.onchange=()=>{setMark(f,k);fileList.querySelector('input[name="evoMark'+f.id+'"][value="'+k+'"]')?.focus();};const text=el('span');c.setAttribute('aria-label',name);text.append(el('b',name,'long'),el('b',SHORT[k],'short'));l.append(c,text);box.append(l);}return box;}
function useBox(f){const text=el('span',f.date?shortDate(f.date)+(f.time?' '+f.time:''):'Sin fecha');text.append(el('small',shortService(f)||f.filename));const l=el('label',undefined,'evoUse'),c=el('input');c.type='checkbox';c.checked=f.use;l.title=f.filename;c.setAttribute('aria-label','Incluir la analítica '+(f.date?'del '+fileLabel(f):f.filename));c.onchange=()=>{f.use=c.checked;l.closest('.evoItem').classList.toggle('off',!f.use);renderTracking();autoRender();};l.append(c,text);return l;}
function accept(text,meta,digest,filename='Texto pegado'){const parsed=L.parse(text);if(parsed.personal||parsed.multipleDates||(meta.dates?.length>1&&meta.dateSource!=='firma')||meta.petitionConflict||parsed.cultures.some(x=>x.ambiguous)||!parsed.items.length&&!parsed.cultures.length&&!Object.values(parsed.texts||{}).some(Boolean))throw Error('Analítica no procesable');const sameIdentity=(a,b)=>Object.keys(a.identities||{}).some(k=>a.identities[k].length===1&&b.identities?.[k]?.length===1&&a.identities[k][0]===b.identities[k][0])&&!Object.keys(a.identities||{}).some(k=>b.identities?.[k]&&JSON.stringify(a.identities[k])!==JSON.stringify(b.identities[k]));if(files.some(f=>digest&&f.digest===digest||!meta.demographicConflict&&!Object.values(meta.identities||{}).some(v=>v.length>1)&&!f.meta.demographicConflict&&!Object.values(f.meta.identities||{}).some(v=>v.length>1)&&meta.petition&&f.meta.petition===meta.petition&&meta.date===f.date&&sameIdentity(meta,f.meta)&&JSON.stringify(f.parsed.items)===JSON.stringify(parsed.items)&&JSON.stringify(f.parsed.cultures)===JSON.stringify(parsed.cultures)))return false;files.push({id:++seq,filename,digest,parsed,meta,date:meta.date||'',time:meta.time||'',phase:'hospital',use:true,gas:parsed.gas?.sourceType||''});return true;}
async function addFiles(input){if(busy)return;busy=true;generate.disabled=true;invalidate();let errors=0,dupes=0;const reasons=new Set();info.textContent='Leyendo archivos localmente…';try{for(const f of Array.from(input||[])){if(files.length>=50){errors++;reasons.add('Máximo 50 analíticas.');continue;}try{const bytes=await R.readBytes(f);let digest=null;try{if(window.crypto?.subtle)digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');}catch{/* El hash es opcional: no bloquear la lectura si Web Crypto no está disponible. */}const r=await R.read(f,bytes);if(!accept(r.text,r.metadata||{},digest,f.name))dupes++;}catch(err){errors++;reasons.add(R.errorMessage(err));}}loadNotes=dupes||errors?' · Última carga: '+dupes+' duplicados omitidos, '+errors+' archivos no procesados.'+(reasons.size?' '+Array.from(reasons).join(' '):''):'';classify();renderList();}finally{busy=false;generate.disabled=false;picker.value='';}}
const HEAD_LINE=/^\s*(?:Informe de Laboratorio|Datos del Paciente|Datos de la orden|Identificador\s*:|Nombre\s*:|Apellidos\s*:|Paciente\s*:|Sexo\s*:|Edad\s*:|Fecha\s*(?:de\s*)?nacimiento|F\.?\s*N\.?\s*:|CIP\s*:|DNI\s*:|NHC\s*:|NSS\s*:|Domicilio|Solicitado\s+por|Solicitante|Servicio\s*:|Laboratorio\s*:|Centro|Origen\s*:|M[ée]dico|Doctor|Dra?\.\s|Diagn[oó]stico\s*:|Observaciones\s*:|Estado\s+petici|N[º°o]\.?\s*(?:de\s*)?petici|N[úu]mero\s+de\s+petici|Poblaci[oó]n|Direcci[oó]n|Tel[ée]fono|Categ|Descripci[oó]n\s+Valor|Determinaci[oó]n\s+Resultado)/i,FOOT_LINE=/P[áa]gina\s*\d+\s*de|Fecha\s*(?:de\s*)?impresi|F\.?\s*Firma|Fecha\s*(?:de\s*)?firma|INFORME\s+FINAL|\d+\s*\/\s*\d+\s*p[áa]g|Validad[oa]\s+por/i,LABEL_LINE=/^[^\d:]{2,40}:/,RESULT_WORD=/\b(?:NEGATIVO|POSITIVO|NORMAL|AUSENCIA|PRESENCIA|DETECTADO|INDETECTABLE|REACTIVO)\b/i,DATE_LINE=/(?:^|\s)(?:Fecha\s*(?:de\s*)?(?:orden|realizaci[oó]n|extracci[oó]n|solicitud)|Toma\s+de\s+muestra)\s*:?\s*\d/i;
// Separa varias analíticas pegadas seguidas: por líneas «---» y, además, donde empieza un encabezado nuevo con fecha.
function splitReports(text){const out=[];for(const part of String(text).split(/^\s*---\s*$/m)){const lines=part.split('\n'),isHead=l=>!l.trim()||HEAD_LINE.test(l)||DATE_LINE.test(l)||FOOT_LINE.test(l),headerAbove=l=>!FOOT_LINE.test(l)&&(!l.trim()||HEAD_LINE.test(l)||LABEL_LINE.test(l)&&!L.parse(l).items.length||!/\d/.test(l)&&l===l.toUpperCase()&&!RESULT_WORD.test(l));const starts=[0];let last=-1,results=false;for(let i=0;i<lines.length;i++){if(DATE_LINE.test(lines[i])){if(last>=0&&results){let k=i;while(k>starts.at(-1)+1&&k-1>last&&headerAbove(lines[k-1]))k--;starts.push(k);}last=i;results=false;}else if(!isHead(lines[i]))results=true;}
 const blocks=starts.map((a,j)=>lines.slice(a,starts[j+1]??lines.length).join('\n')).filter(x=>x.trim());
 // Un mismo informe copiado de varias páginas repite el encabezado: se vuelve a unir.
 for(const b of blocks){const prev=out.at(-1),m=R.metadata(b),pm=prev&&R.metadata(prev);if(prev&&m.date&&m.date===pm.date&&(m.petition&&m.petition===pm.petition||!m.petition&&!pm.petition&&m.time&&m.time===pm.time))out[out.length-1]=prev+'\n'+b;else out.push(b);}}
 return out.filter(x=>x.trim());}
// Fechas escritas a mano: «Analítica 01/03/2026», «Fecha: 01/03/26», «Analítica de urgencias (1/3)» o la fecha sola en su renglón.
// Solo si el texto no trae la cabecera del laboratorio. Antes los resultados de todos los días salían mezclados en un bloque.
const FREE_DATE=/^[\s*•#-]*((?:fecha|anal[ií]ticas?|a\.?\s?s\.?(?=[\s:])|laboratorio|control|urgencias|ingreso|alta)(?![a-záéíóúñ])[a-záéíóúñ .]{0,40}?)?[\s:(,-]*(\d{4}-\d{2}-\d{2}|\d{1,2}[/.-]\d{1,2}(?:[/.-](?:\d{4}|\d{2}))?|\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)\s+\d{4})(?:[\s,)(-]*(?:a\s+las\s+)?(\d{1,2}:\d{2})\s*h?(?:oras)?)?[\s).:]*$/i,NOT_SAMPLE=/nac|impres|firma|valid|recep|inform|pr[oó]xim|cita/i;
function freeDates(text){if(DATE_LINE.test(text)||text.split('\n').some(l=>DATE_LINE.test(l))||R.metadata(text).date)return text;
 const today=new Date();return text.split('\n').map(l=>{const m=FREE_DATE.exec(l);if(!m||NOT_SAMPLE.test(m[1]||''))return l;let d=m[2].replace(/\s+del\s+/i,' de ');
  // Sin año, solo con rótulo delante («AS 01/03») y con barra: el último día 1 de marzo que ya ha pasado.
  if(/^\d{1,2}[/.-]\d{1,2}$/.test(d)){if(!m[1]||!d.includes('/'))return l;const [a,b]=d.split('/').map(Number);if(a<1||a>31||b<1||b>12)return l;const y=today.getFullYear();d+='/'+(new Date(y,b-1,a)>today?y-1:y);}
  return 'Fecha orden: '+d+(m[3]?' '+m[3]:'')+(/urgencias/i.test(m[1]||'')?'\nServicio: Urgencias':'');}).join('\n');}
async function addText(raw,fallbackDate=''){let errors=0,undated=0;const table=L.dateTable?.(raw),text=table?table.columns.map(c=>freeDates('Fecha: '+c.label)+'\n'+c.text).join('\n---\n'):freeDates(String(raw).replace(/\r/g,''));if(table?.notes.length)loadNotes+=' · '+table.notes.length+(table.notes.length===1?' fila de la tabla sin leer: ':' filas de la tabla sin leer: ')+table.notes.map(n=>n.line).join(', ')+'.';for(const block of splitReports(text)){try{let meta=R.metadata(block);if(!meta.date&&fallbackDate)meta={...meta,date:fallbackDate,dates:[fallbackDate],dateSource:'manual'};if(!meta.date)undated++;accept(block,meta,null);}catch{errors++;}}classify();renderList();if(errors){loadNotes+=' · '+errors+' bloques no procesados.';info.textContent+=loadNotes;}}
picker.onchange=()=>addFiles(picker.files);for(const type of ['dragenter','dragover','drop'])zone.addEventListener(type,e=>{e.preventDefault();e.stopPropagation();if(type==='drop')addFiles(e.dataTransfer.files)});
function renderList(){fileList.replaceChildren();if(list.hidden&&files.length)list.open=true;list.hidden=!files.length;const state=identityState(),m=files[0]?.meta||{};info.textContent=files.length+' analíticas'+(m.sex?' · '+(m.sex==='male'?'Hombre':'Mujer'):'')+(m.age!=null?' · '+m.age+' años':'')+(state==='conflict'?' · Atención: los datos del paciente no parecen coincidir: revísalos.':state==='unknown'&&files.length>1&&files.some(f=>f.meta.sex||f.meta.dob||Object.keys(f.meta.identities||{}).length)?' · Atención: no se ha podido comprobar que sean del mismo paciente.':'')+loadNotes;if(files.length)fileList.append(el('p','Desmarca las que no quieras usar y corrige el momento si hace falta.','mini'));for(const f of ordered(files)){const row=el('div',undefined,'issueItem evoItem'+(f.use?'':' off')),head=el('div',undefined,'evoItemHead');const remove=button('×',()=>{files=files.filter(x=>x!==f);classify();invalidate();renderList();},'evoRemove');remove.setAttribute('aria-label','Quitar la analítica '+(f.date?'del '+fileLabel(f):f.filename));head.append(useBox(f),markChooser(f),remove);row.append(head);
 if(f.meta.demographicConflict||Object.values(f.meta.identities||{}).some(v=>v.length>1))row.append(el('small','Identificadores discordantes'));
 const kinds=[...new Set((f.parsed.issues||[]).map(x=>x.kind))];if(kinds.length)row.append(conIcono('aviso',el('small','Muestra '+kinds.join(', ')+': se usa otra cercana si la hay.','evoIssue')));
 if(ROLE_TEXT[f.role])row.append(el('small',ROLE_TEXT[f.role]));fileList.append(row);}
renderTracking();if(state==='conflict'){for(const issue of identityDetails())fileList.append(el('p',issue,'warn'));list.open=true;}}
function pref(){try{const p=typeof readOpts==='function'?readOpts():L.defaults;return {...L.defaults,...p,profile:p.profile==='evolutivo'?'completo':p.profile};}catch{return {...L.defaults};}}
function current(f,k){const v=f.parsed.items.filter(e=>e.key===k&&!e.historical&&Number.isFinite(e.num)&&(!gasKeys.has(k)||e.section==='gasometria')&&(!['hb','leucocitos','neutro','plaquetas'].includes(k)||k==='hb'?true:L.asCells(e)!==null));const a=v.filter(e=>!['orina','orina_bioq','orina_sistema'].includes(e.section));if(a.length===1)return a[0];if(a.length>1&&a.every(e=>e.raw===a[0].raw&&e.unit===a[0].unit))return a[0];return null;}
function trendValue(f,k){const e=current(f,k);if(!e)return null;let val=e.num,raw=e.raw,unit=e.unit||'';if(['leucocitos','neutro','plaquetas'].includes(k)){val=L.asCells(e);if(val===null)return null;unit='/mm³';raw=(e.raw.match(/^[<>≤≥]/)?.[0]||'')+Math.round(val).toLocaleString('es-ES',{useGrouping:'always'});}return {val,raw,unit,cmp:L.clean(unit).replace(/\s/g,''),bound:/[<>≤≥]/.test(e.raw),type:gasKeys.has(k)?(f.gas||''):'',uncertain:gasKeys.has(k)&&!f.gas};}
function sampleType(f,k){if(gasKeys.has(k))return f.gas||'';if(k!=='troponina')return '';const m=(current(f,k)?.line||'').match(/troponina\s+([ti])\b/i);return m?m[1].toUpperCase():'';}
function series(sorted,k){const groups=new Map();for(const f of sorted){const t=trendValue(f,k);if(!t)continue;const type=sampleType(f,k),key=t.cmp+'|'+type;if(!groups.has(key))groups.set(key,{unit:t.unit,type,values:[]});groups.get(key).values.push({...t,type,f});}return [...groups.values()];}
function identityDetails(){const result=[];for(const k of ['CIP','DNI','NHC','Identificador','sex','dob']){const values=f=>k==='sex'||k==='dob'?[f.meta[k]].filter(Boolean):f.meta.identities?.[k]||[];const count=new Set(files.flatMap(values));if(count.size<2)continue;const label={sex:'Sexo',dob:'Fecha de nacimiento'}[k]||k;for(const f of files){if(!values(f).length)continue;const pp=(f.meta.pageMetadata||[]).filter(m=>k==='sex'||k==='dob'?m[k]:m.identities?.[k]?.length);const pv=m=>k==='sex'||k==='dob'?[m[k]].filter(Boolean):m.identities?.[k]||[];const first=pp[0];const differences=first?pp.filter(m=>JSON.stringify(pv(m))!==JSON.stringify(pv(first))):[];const pages=(differences.length?differences:pp).map(m=>m.page).join(', ');let detail=f.filename+(pages?' · pág. '+pages:'')+' · '+label;if(values(f).length>1)detail+=': discordante '+(first?'respecto a pág. '+first.page:'dentro del archivo');else detail+=': no coincide con todos los informes';result.push(detail);}}for(const f of files.filter(f=>f.meta.demographicConflict))result.push(f.filename+': datos demográficos discordantes entre páginas.');return [...new Set(result)];}
const clinicalOff={rnl:false,nonhdl:false,fena:false,feurea:false,ureaRatio:false,crRatio:false,rfi:false,tibc:false,anionGap:false,deltaRatio:false,retic:false,sodiumCorr:false,urineGap:false,ckdEpi:false,rFactor:false,fib4:false};
// Falta la edad o el sexo en el informe de origen: se avisa al generar.
const noPatientData=new Set();
// Factor R y FIB-4: solo si todos sus valores salen en el bloque y son de la misma muestra.
function liverIndices(items,opts){
 const out=[],keys=k=>items.find(e=>e.key===k&&!e.historical&&(e.section==='bioquimica'||k==='plaquetas'&&e.section==='hemograma'&&L.asCells(e)!==null));
 const same=(...ks)=>{const list=ks.map(keys),f=list[0]&&files.find(x=>x.parsed.items.includes(list[0]));return f&&list.every(e=>e&&f.parsed.items.includes(e))?{f,list}:null;};
 const es=(n,d)=>n.toLocaleString('es-ES',{maximumFractionDigits:d});
 if(opts.rFactor){const s=same('alt','alp'),v=s&&L.rFactor(s.list);if(v)out.push('Factor R '+es(v,1));}
 if(opts.fib4){const s=same('ast','alt','plaquetas'),d=s&&L.fib4Data(s.list);if(d){if(s.f.meta.age==null)noPatientData.add('el FIB-4');const v=L.fib4Value(s.f.meta.age,d.ast,d.alt,d.platelets);if(v!==null)out.push('FIB-4 '+es(v,2));}}
 return out;
}
function sourceExtras(f,opts,items){const sections={};const add=(k,x)=>(sections[k]??=[]).push(x);const pick=(section,key,kind)=>{const a=f.parsed.items.filter(e=>e.section===section&&e.key===key&&!e.historical&&!/[<>≤≥]/.test(e.raw));if(a.length!==1||!Number.isFinite(a[0].num))return null;const e=a[0],u=L.clean(e.unit).replace(/\s/g,'');if(kind==='pct')return u==='%'?e.num:null;if(kind==='lipid')return u==='mg/dl'?e.num:u==='mmol/l'?e.num*(key==='tg'?88.57:38.67):null;return null;};const fmt=x=>Number(x.toFixed(2)).toLocaleString('es-ES',{maximumFractionDigits:2});if(items.some(e=>e.section==='hemograma')&&opts.showRpi){const rt=pick('hemograma','retic','pct'),h=pick('hemograma','hematocrito','pct');if(rt!==null&&rt>=0&&h!==null&&h>0&&h<=80){const corr=rt*h/45,m=h>=40?1:h>=35?1.5:h>=25?2:h>=15?2.5:3;add('hemograma','IPR '+fmt(corr/m));}}if(items.some(e=>e.section==='lipidico')){const h=pick('lipidico','col_hdl','lipid');if(h!==null&&h>0)for(const [flag,key,name] of [['lipTotal','col_total','Colesterol total/HDL'],['lipTg','tg','Triglicéridos/HDL'],['lipLdl','col_ldl','LDL/HDL']]){if(!opts[flag])continue;const v=pick('lipidico',key,'lipid');if(v!==null&&v>=0)add('lipidico',name+' '+fmt(v/h));}}if(opts.urineGap&&items.some(e=>e.section==='orina_bioq')){const z=L.urineGap(f.parsed.items);if(z)add('orina','gap osmolar urinario '+z.gap.toFixed(1).replace('.',',')+' mOsm/kg (aprox.)'+(z.ammonium===null?'':', amonio estimado '+z.ammonium.toFixed(1).replace('.',',')+' mmol/L'));}if(opts.rnl&&items.some(e=>e.section==='hemograma')&&(!items.some(e=>e.key==='neutro'&&L.asCells(e)!==null)||opts.hemogramShort)){const n=f.parsed.items.filter(e=>e.section==='hemograma'&&e.key==='neutro'&&!e.historical&&L.asCells(e)!==null),l=f.parsed.items.filter(e=>e.section==='hemograma'&&e.key==='linfo'&&!e.historical&&L.asCells(e)!==null);if(n.length===1&&l.length===1&&L.asCells(l[0])>0)add('hemograma','Ratio neutrófilo-linfocito (RNL) '+fmt(L.asCells(n[0])/L.asCells(l[0])));}return sections;}
function formatSource(f,opts,items,cultures=[],texts={},calculate=true){const o={...opts,...(!calculate?clinicalOff:{}),gasType:f.gas||'',urineGap:false};const extras={calculationItems:calculate?f.parsed.items:[]};if(calculate&&opts.profile!=='evolutivo')extras.bySection=sourceExtras(f,opts,items);if(calculate&&opts.sodiumCorr){const na=current(f,'sodio'),gl=current(f,'glucosa');if(na&&gl&&items.includes(na)&&gl.num>=200&&L.clean(gl.unit)==='mg/dl'&&['mmol/l','meq/l'].includes(L.clean(na.unit))&&!/[<>≤≥]/.test(na.raw+gl.raw))extras.sodiumCorrection=(na.num+2.4*(gl.num-100)/100).toLocaleString('es-ES',{maximumFractionDigits:1});}if(calculate&&opts.ckdEpi){const cr=items.find(e=>e.section==='bioquimica'&&e.key==='creatinina'&&!e.historical),own=cr&&files.find(x=>x.parsed.items.includes(cr)),g=own&&L.egfr(items,own.meta.age,own.meta.sex);if(g&&!g.fromLab&&g.missing.length)noPatientData.add('el filtrado');if(g&&g.value!==null&&!g.fromLab)extras.egfr=String(Math.round(g.value));}if(calculate&&opts.profile!=='evolutivo'){const liver=liverIndices(items,opts);if(liver.length)(extras.bySection.bioquimica??=[]).push(...liver);}// El título dice «(muestra hemolizada)» si todos los valores del apartado lo son; si hay de otra muestra, basta la nota.
 const own=e=>files.find(x=>x.parsed.items.includes(e)),bad=e=>{const x=own(e);return !!x&&issuesOf(x,[e.section]).includes('hemolizada');},issues=[...new Set(items.map(e=>e.section))].filter(s=>items.filter(e=>e.section===s).every(bad)).map(s=>({kind:'hemolizada',sections:[s]}));return L.format({...f.parsed,issues,items,cultures,texts,multipleDates:false},o,{},extras).sections;}
const dateLabel=d=>d?d.split('-').reverse().join('/'):'Sin fecha',shortDate=d=>d?dateLabel(d).slice(0,5):'',whenLabel=f=>f.date||!f.phase?dateLabel(f.date):MARKS.find(([k])=>k===f.phase)[1]+', sin fecha';
const STRIP=['orina','orina_sistema'],hasGas=f=>f.parsed.items.some(e=>e.section==='gasometria'&&!e.historical);
const isWaiting=e=>/^\s*PENDIENTE\b/i.test(String(e.raw||''));
// Lo que no se puede mezclar entre muestras (la tira de orina, cada líquido) va en bloque; lo demás, prueba a prueba.
function testId(e){
 if(STRIP.includes(e.section))return 'orina';
 if(e.section==='liquidos')return 'liquido|'+e.fluid;
 if(e.section==='microbiologia')return 'micro|'+L.clean(e.name)+'|'+e.raw;
 return e.section+'|'+(/^(?:other|catalogo|tincion)_/.test(e.key)?L.clean(e.name):e.key)+(/%/.test(e.unit||'')?'|%':'');
}
const issuesOf=(f,sections)=>(f.parsed.issues||[]).filter(x=>x.sections.some(s=>sections.includes(s))).map(x=>x.kind);
// De cada prueba, una sola analítica: la primera (al alta, la última), salvo que esté pendiente o la muestra
// tenga una incidencia y haya otra de ese día o del contiguo sin ella.
function chooseSource(list){
 const usable=list.filter(c=>c.items.some(e=>!e.historical&&!isWaiting(e))),pool=usable.length?usable:list,firstOne=pool[0];
 if(!firstOne.issues.length)return firstOne;
 return pool.find(c=>!c.issues.length&&daysApart(c.f,firstOne.f)<=1)||firstOne;
}
function mergeGroup(group,phase){
 const order=phase==='alta'?[...group].reverse():group,options=new Map(),items=[],texts={},cultures=[],warnings=new Map(),warn=(name,f,kind)=>{const from='de una muestra '+kind+(f.date?' ('+shortDate(f.date)+(f.time?' '+f.time:'')+')':'');if(!warnings.has(from))warnings.set(from,new Set());warnings.get(from).add(name);};
 for(const f of order){
  const own=new Map();for(const e of f.parsed.items){if(e.section==='gasometria')continue;const id=testId(e);if(!own.has(id))own.set(id,[]);own.get(id).push(e);}
  for(const [id,list] of own){if(!options.has(id))options.set(id,[]);options.get(id).push({f,items:list,issues:issuesOf(f,[list[0].section])});}
  for(const [k,v] of Object.entries(f.parsed.texts||{}))if(v&&!texts[k])texts[k]=v;
 }
 const source=new Map();
 for(const list of options.values()){const c=chooseSource(list);items.push(...c.items);source.set(c.f,(source.get(c.f)||0)+c.items.length);for(const kind of c.issues)warn(L.TITLES[c.items[0].section]||c.items[0].section,c.f,kind);}
 // Cultivos en orden cronológico, sin repetir el mismo resultado ni un «pendiente» que ya tiene resultado.
 const all=group.flatMap(f=>f.parsed.cultures),same=(a,b)=>L.clean(a.name)===L.clean(b.name);
 all.forEach((c,i)=>{const text=JSON.stringify([c.name,c.status,c.organism,c.sens]);if(all.findIndex(x=>JSON.stringify([x.name,x.status,x.organism,x.sens])===text)<i||c.status==='pendiente'&&all.slice(i+1).some(x=>same(x,c)&&x.status!=='pendiente'))return;cultures.push(c);});
 // Gasometrías: nunca se mezclan valores de dos; una de cada tipo de muestra conocido.
 const gases=[],gasOptions=order.filter(hasGas).map(f=>({f,items:f.parsed.items.filter(e=>e.section==='gasometria'),issues:issuesOf(f,['gasometria'])}));
 if(gasOptions.length){gases.push(chooseSource(gasOptions));const type=gases[0].f.gas,other=gasOptions.filter(c=>c.f.gas&&c.f.gas!==type);if(type&&other.length)gases.push(chooseSource(other));for(const c of gases)for(const kind of c.issues)warn('Gasometría',c.f,kind);}
 // Ratio y no-HDL solo con dos valores de la misma muestra.
 const from=k=>[...options.values()].map(chooseSource).find(c=>c.items.some(e=>e.key===k&&!/%/.test(e.unit||'')))?.f,oneSample=(a,b)=>from(a)===from(b);
 const base=[...source].sort((a,b)=>b[1]-a[1])[0]?.[0]||group[0];
 return {base,items,only:{rnl:oneSample('neutro','linfo'),nonhdl:oneSample('col_total','col_hdl')},texts,cultures,gases:gases.map(c=>c.f),warnings:[...warnings].map(([from,names])=>[...names].join(', ')+' '+from),date:(phase==='alta'?group.filter(f=>f.date).at(-1):group.find(f=>f.date))?.date||''};
}
const gasItems=f=>f.parsed.items.filter(e=>e.section==='gasometria');
const gasLine=(f,opts)=>formatSource(f,opts,gasItems(f)).gasometria||'';
const trackedKeys=()=>TRACK.flatMap(([,section,list])=>list.filter(([k])=>tracked.has(k)).map(([k,name,long])=>({k,section,name:pref().ionSymbols===false&&long?long:name})));
function sectionText(sections,below={}){
 const out=[];
 for(const k of L.ORDER){
  const own=!hiddenSections.has(k)&&sections[k],lines=below[k]||[];
  if(own){if(k==='microbiologia'&&sections.cultivos&&!hiddenSections.has('cultivos'))out[out.length-1]+='\n'+own.split('\n').slice(1).join('\n');else out.push(own);}
  // Con sangría si van debajo de su apartado; si el apartado no está, como un renglón más.
  for(const line of lines)out.push((own?'    ':'- ')+line);
 }
 return out.join('\n');
}
function updateSections(found){sectionChecks.replaceChildren();for(const k of L.ORDER.filter(k=>found.has(k))){const label=el('label',undefined,'secCheck'),c=el('input');c.type='checkbox';c.checked=!hiddenSections.has(k);c.onchange=()=>{if(c.checked)hiddenSections.delete(k);else hiddenSections.add(k);autoRender();};label.append(c,document.createTextNode(k==='cultivos'?'Cultivos':L.TITLES[k]));sectionChecks.append(label);}}
function autoRender(){if(hasRendered&&!busy&&!resultPanel.hidden){if(manual){outInfo.textContent='Hay cambios manuales. Pulsa Regenerar para aplicar las preferencias.';return;}render(false);}}
function render(explicit=false){
 if(explicit&&manual&&!confirm('¿Regenerar el informe y sustituir los cambios manuales?'))return;
 invalidate();hasRendered=true;noPatientData.clear();renderTracking();
 if(!files.length){info.textContent='Carga al menos una analítica.';return;}
 const idState=identityState(),idWarn=idState==='conflict'?'Revisa los datos del paciente: no parecen coincidir entre las analíticas (detalle en Analíticas cargadas). ':files.length>1&&idState==='unknown'&&files.some(f=>f.meta.sex||f.meta.dob||Object.keys(f.meta.identities||{}).length)?'Revisa los datos del paciente: no se ha podido comprobar que todas las analíticas sean del mismo paciente. ':'';
 if(idState==='conflict'){renderList();list.open=true;}
 const opts=pref(),use=included(),undated=files.filter(f=>f.use&&f.role==='undated'),blocks={},notes=[],found=new Set();
 for(const [phase] of MARKS){const group=use.filter(f=>f.phase===phase);if(group.length)blocks[phase]=mergeGroup(group,phase);}
 // Seguimiento en los bloques elegidos, nunca en «Al alta».
 const places=activePlaces(use),lines={urg:{},hospital:{}},used={urg:new Set(),hospital:new Set()},affected=new Set();
 if((tracked.size||wholeGases)&&!places.length&&use.length)notes.push(trackPlaces.size?'El seguimiento necesita una analítica de Urgencias o de Hospitalización.':'Elige si el seguimiento se escribe en Urgencias, en Hospitalización o en las dos.');
 for(const place of places)for(const {k,section,name} of trackedKeys()){
  const scope=use.filter(f=>inPlace(f,place)),groups=series(scope,k),values=groups.flatMap(g=>g.values);if(values.length<2)continue;
  for(const g of groups){for(const v of g.values)used[place].add(current(v.f,k));const unit=g.unit==='/mm³'?'/mm3':opts.units&&g.unit?' '+g.unit:'';(lines[place][section]??=[]).push(name+(g.type?' '+g.type:'')+': '+g.values.map(v=>v.raw).join(' -> ')+unit+'.');}
  if(values.some(v=>issuesOf(v.f,[current(v.f,k).section]).length))affected.add(name);
  if(scope.some(f=>!current(f,k)&&f.parsed.items.filter(e=>e.key===k&&!e.historical&&Number.isFinite(e.num)&&!/^orina/.test(e.section)).length>1))notes.push(name+': una analítica trae dos valores distintos y no está en el seguimiento.');
 }
 if(affected.size)notes.push('Seguimiento: hay valores de una muestra con incidencia ('+[...affected].join(', ')+').');
 if(places.length&&(places.some(p=>Object.keys(lines[p]).length)||wholeGases)){const days=new Map();for(const f of use)days.set(f.date,[...(days.get(f.date)||[]),f]);if([...days].some(([d,g])=>d&&g.length>1&&(g.some(f=>!f.time)||new Set(g.map(f=>f.time)).size<g.length)))notes.push('Hay analíticas del mismo día sin hora distinta: comprueba el orden del seguimiento.');}
 // Gasometrías enteras: las que ya salen en Urgencias o Al alta no se repiten.
 if(wholeGases&&places.length){
  const shown=new Set([...(blocks.urg?.gases||[]),...(blocks.alta?.gases||[])]),rest=use.filter(f=>hasGas(f)&&!shown.has(f));
  if(blocks.hospital&&places.includes('hospital'))blocks.hospital.gases=[];
  for(const place of places){
   const own=rest.filter(f=>inPlace(f,place));
   const text=own.map(f=>gasLine(f,opts).replace(/^- ([^:]+):/,(_,title)=>title+(f.date?' ('+shortDate(f.date)+(f.time?' '+f.time:'')+')':'')+':')).filter(Boolean);
   if(text.length)lines[place].gasometria=[...text,...(lines[place].gasometria||[])];
  }
 }
 const report=[];
 for(const [phase,label] of MARKS){const b=blocks[phase];if(!b)continue;
  // PCR, procalcitonina y marcadores cardíacos no se repiten si ya van en el seguimiento de este bloque.
  const items=b.items.filter(e=>!(['pcr','pct','cardiacos'].includes(e.section)&&used[phase]?.has(e)));
  const sections=formatSource(b.base,{...opts,anionGap:false,deltaRatio:false,rnl:opts.rnl&&b.only.rnl,nonhdl:opts.nonhdl&&b.only.nonhdl},items,b.cultures,b.texts);
  const gas=b.gases.map(f=>gasLine(f,opts)).filter(Boolean);if(gas.length)sections.gasometria=gas.join('\n');
  for(const k of Object.keys(sections))found.add(k);
  const text=sectionText(sections,lines[phase]);
  if(text)report.push(label+(phase!=='hospital'&&b.date?' ('+shortDate(b.date)+')':'')+':\n'+text);
  for(const w of b.warnings)notes.push(label+': '+w+'; no hay otra mejor.');
 }
 for(const f of undated){const sections=formatSource(f,opts,f.parsed.items,f.parsed.cultures,f.parsed.texts);for(const k of Object.keys(sections))found.add(k);const text=sectionText(sections);if(text)report.push('Analítica sin fecha:\n'+text);}
 if(noPatientData.size)notes.push('No se calcula '+[...noPatientData].join(' ni ')+': el informe no trae la edad'+(noPatientData.has('el filtrado')?' o el sexo':'')+'.');
 updateSections(found);generated=plainReport(report.join('\n\n'));output.value=generated;manual=false;
 for(const n of new Set(notes))autoArea.append(conIcono('aviso',el('p',n,'evoNote')));
 for(const f of [...use,...undated])for(const a of L.autoAssociations(f.parsed.items))autoArea.append(el('p',whenLabel(f)+' · '+a.label+' — '+a.association+' Asociación, no diagnóstico.','mini'));
 info.className=idWarn?'status warn':'status';
 info.textContent=idWarn+(report.length?'Informe generado.':'No hay ninguna analítica incluida.')+(undated.length?' '+undated.length+' sin fecha: marca su momento para situarla.':'')+loadNotes;
 renderCharts(use);
}
function renderCharts(sorted){chartArea.replaceChildren();chartArea.className='evoCharts';chartArea.append(el('h3','Tabla y gráfica de evolución','smallHead'));const available=keys.filter(([k])=>series(sorted,k).length);if(!available.length)return;const field=el('div',undefined,'field evoChartField'),selector=el('select');selector.id='evoChartParameter';const label=el('label','Parámetro');label.htmlFor=selector.id;for(const [k,n] of available)selector.append(new Option(n,k));if(available.some(([k])=>k===chartKey))selector.value=chartKey;field.append(label,selector);const display=el('div');chartArea.append(field,display);function draw(){chartKey=selector.value;display.replaceChildren();for(const g of series(sorted,selector.value)){const table=el('table',undefined,'reviewTable evoTable');const header=el('tr');for(const x of ['Fecha','Resultado'])header.append(el('th',x));const thead=el('thead');thead.append(header);table.append(thead);const body=el('tbody');for(const v of g.values){const tr=el('tr');tr.append(el('td',whenLabel(v.f)+(v.f.time?' '+v.f.time:'')),el('td',v.raw+' '+v.unit+(v.type?' ('+v.type+')':'')));body.append(tr);}table.append(body);display.append(table);const exact=g.values.filter(x=>!x.bound&&x.f.date);if(!exact.length)continue;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 640 280');svg.setAttribute('width','100%');svg.setAttribute('role','img');svg.setAttribute('aria-label','Gráfica cronológica de '+selector.selectedOptions[0].textContent);const shape=(tag,attrs,txt)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(txt!==undefined)a.textContent=txt;svg.append(a);return a;};const vals=exact.map(v=>v.val),lo=Math.min(...vals),hi=Math.max(...vals),pad=(hi-lo)*.15||Math.max(Math.abs(lo)*.08,.1),min=lo-pad,max=hi+pad;const time=v=>Date.parse(v.f.date+'T'+(v.f.time||'00:00')+'Z');const dates=exact.map(time),start=Math.min(...dates),end=Math.max(...dates),x=v=>end===start?340:84+526*(time(v)-start)/(end-start),y=v=>224-182*(v-min)/(max-min);for(let i=0;i<5;i++){const value=min+(max-min)*i/4,yy=y(value);shape('line',{x1:80,x2:614,y1:yy,y2:yy,stroke:'#dce5ec'});shape('text',{x:72,y:yy+4,'text-anchor':'end','font-size':11,fill:'#516e80'},Number(value.toPrecision(4)).toLocaleString('es-ES',{maximumFractionDigits:4}));}shape('path',{d:'M80 42 V224 H614',fill:'none',stroke:'#9aafbd','stroke-width':1});const dayGroups=new Map();for(const v of g.values){if(!dayGroups.has(v.f.date))dayGroups.set(v.f.date,[]);dayGroups.get(v.f.date).push(v);}const canConnect=v=>{const day=dayGroups.get(v.f.date);return day.length===1||day.every(x=>x.f.time)&&new Set(day.map(x=>x.f.time)).size===day.length;};let prev=null;for(const v of g.values){if(v.bound||!v.f.date){prev=null;continue;}if(prev&&strictlyLater(v.f,prev.f)&&canConnect(v)&&canConnect(prev))shape('line',{x1:x(prev),y1:y(prev.val),x2:x(v),y2:y(v.val),stroke:'#426B98','stroke-width':2.5,'stroke-linecap':'round'});prev=v;}for(const v of exact){shape('circle',{cx:x(v),cy:y(v.val),r:4.5,fill:'#426B98'});shape('text',{x:x(v),y:y(v.val)-10,'text-anchor':'middle','font-size':11,fill:'#315378'},v.raw);}const dayList=[...new Map(exact.map(v=>[v.f.date,v])).values()];const step=Math.max(1,Math.ceil(dayList.length/7));dayList.forEach((v,i)=>{if(i%step===0||i===dayList.length-1)shape('text',{x:x(v),y:248,'text-anchor':'middle','font-size':11,fill:'#516e80'},dateLabel(v.f.date).slice(0,5));});display.append(svg);}}selector.onchange=draw;draw();}
// Seguimiento: qué valores se escriben en renglón aparte. Nada marcado al empezar; no se guarda.
const TRACK=[
 ['Hemograma','hemograma',[['hb','Hb'],['leucocitos','Leucocitos'],['neutro','Neutrófilos'],['plaquetas','Plaquetas']]],
 ['Coagulación','coagulacion',[['inr','INR']]],
 ['Bioquímica','bioquimica',[['creatinina','Creatinina'],['fg','FG'],['urea','Urea'],['sodio','Na','Sodio'],['potasio','K','Potasio'],['calcio','Ca','Calcio'],['magnesio','Mg','Magnesio'],['fosforo','P','Fosfato'],['ast','GOT/AST'],['alt','GPT/ALT'],['ggt','GGT'],['alp','FA'],['bili_total','Bilirrubina total'],['pcr','PCR'],['pct','Procalcitonina']]],
 ['Marcadores cardíacos','cardiacos',[['troponina','Troponina'],['ntprobnp','NT-proBNP']]],
 ['Gasometría','gasometria',[['ph','pH'],['pco2','pCO2'],['lactato','Lactato']]]];
const tracked=new Set();let wholeGases=false;const trackPlaces=new Set(['hospital']),openGroups=new Set();
const trackPanel=el('details',undefined,'evoTrack');trackPanel.append(el('summary','Seguimiento de valores'));const trackBody=el('div',undefined,'prefBody');trackPanel.append(trackBody);
const included=()=>timeline(files.filter(f=>f.use&&f.phase));
// Dónde se escribe: lo marcado o, si no hay analíticas de eso, donde las haya. Cada sitio lleva solo sus valores:
// Urgencias, los de Urgencias; Hospitalización, desde el ingreso hasta el alta.
const inPlace=(f,place)=>(f.phase==='urg')===(place==='urg');
function activePlaces(use){const there=['hospital','urg'].filter(k=>use.some(f=>f.phase===k)),chosen=there.filter(k=>trackPlaces.has(k));return chosen.length||!trackPlaces.size?chosen:there.slice(0,1);}
function trackCheck(text,checked,onchange){const l=el('label',undefined,'evoChip'),c=el('input');c.type='checkbox';c.checked=checked;c.onchange=()=>{onchange(c.checked);const name=text;autoRender();[...trackBody.querySelectorAll('.evoChip')].find(x=>x.textContent===name)?.querySelector('input').focus();};l.append(c,el('span',text));return l;}
function renderTracking(){
 const use=included(),scopes=activePlaces(use).map(p=>use.filter(f=>inPlace(f,p))),repeated=test=>scopes.some(g=>g.filter(test).length>1),ion=pref().ionSymbols!==false;trackBody.replaceChildren();trackPanel.hidden=!files.length;
 const place=el('div',undefined,'evoPlace'),box=el('div',undefined,'evoMarks two');box.setAttribute('role','group');box.setAttribute('aria-label','Dónde escribir el seguimiento');
 for(const [k,name] of MARKS.slice(0,2)){const l=el('label',undefined,'evoMark'),c=el('input');c.type='checkbox';c.checked=trackPlaces.has(k);c.onchange=()=>{if(c.checked)trackPlaces.add(k);else trackPlaces.delete(k);autoRender();};l.append(c,el('span',name));box.append(l);}
 place.append(el('span','Escribir en'),box);trackBody.append(place);
 // Solo los que tienen algo que comparar: los que están en dos o más analíticas (y los ya marcados).
 let any=false;
 for(const [title,,list] of TRACK){const chips=[];
  for(const [k,name,long] of list)if(tracked.has(k)||repeated(f=>trendValue(f,k)))chips.push(trackCheck(ion||!long?name:long,tracked.has(k),on=>{if(on)tracked.add(k);else tracked.delete(k);}));
  if(title==='Gasometría'&&(wholeGases||repeated(hasGas)))chips.push(trackCheck('Gasometrías enteras',wholeGases,on=>{wholeGases=on;}));
  if(!chips.length)continue;any=true;
  // Cada apartado, plegado; al lado del título, lo que hay marcado.
  const group=el('details',undefined,'evoGroup'),head=el('summary',title),box=el('div',undefined,'evoChips'),chosen=chips.filter(x=>x.querySelector('input').checked).map(x=>x.textContent);
  if(chosen.length)head.append(el('small',chosen.join(', ')));group.open=openGroups.has(title);group.ontoggle=()=>{if(group.open)openGroups.add(title);else openGroups.delete(title);};box.append(...chips);group.append(head,box);trackBody.append(group);}
 trackBody.append(el('p',any?'Salen los valores repetidos en Urgencias o en el ingreso, según lo marcado arriba.':'No hay valores repetidos en lo marcado arriba.','mini'));
}
trackSlot.append(trackPanel);
// Preference changes apply without regenerating or reading the PDFs again. Preserve manual edits.
const prefsPanel=layout.querySelector('.prefsPanel');prefsPanel?.addEventListener('change',()=>queueMicrotask(autoRender));window.addEventListener('lab-preferences-updated',autoRender);prefsPanel?.addEventListener('click',e=>{if(e.target.closest('#resetPrefs'))queueMicrotask(autoRender);});
})();
