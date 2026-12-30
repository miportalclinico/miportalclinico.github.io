/* MI Portal Clínico · Analizador de tratamientos. Interfaz compacta y procesamiento local. */
// Fuente TypeScript de la interfaz (antes analizador_tratamientos_ui.js). Genera ese .js con
// node tests/construir.js.
// Los textos del IBP (ibp.ts) llegan con desprescripcion.js, al abrir el apartado 4.
const ibp=()=>(window as any).TreatmentIbp;
const A:any=(globalThis as any).TreatmentAnalyzer;
// Elementos de la página: tipados laxos (value, checked, hidden…) de momento.
const $=(id:string):any=>document.getElementById(id);
let items=[],order=[],draggingId=null;
let ppiDecisions=new Map();
// Fármacos a evitar o revisar en el mayor: edad escrita por el usuario y avisos descartados o puestos en la copia.
let edadPaciente:number|null=null;
const despreDescartados=new Set<string>();
const despreCopia=new Set<string>();
const despreCerrados=new Set<string>();
function el(tag:string,className='',text?:any):any{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=String(text);return n;}
// Iconos propios (css/iconos.css) en lugar de emojis.
function icono(n:string){const s=el('span','pcIc pcIc-'+n);s.setAttribute('aria-hidden','true');return s;}
function conIcono(n:string,nodo:any){nodo.prepend(icono(n));return nodo;}
function button(text:any,cb:(e?:any)=>void,cls='',title=''):any{const b=el('button',cls,text);b.type='button';if(title)b.title=title;b.addEventListener('click',cb);return b;}
function isPrn(m){return /a demanda|si precisa|\bprn\b|s\s*\/\s*p/i.test(A.getFrequency(m));}
// Lo suspendido («SUSPENDER X») no cuenta para interacciones ni duplicidades, salvo que se vuelva a incluir.
// Tampoco lo sustituido por una polipíldora, que además desaparece del apartado 2 mientras esté aplicada.
function activos(){return items.filter(x=>!(x.suspended&&x.excluded)&&!x.sustituido);}
function medicines(){return items.filter(x=>x.kind==='drug'&&!x.sustituido);}
function getItem(id){return items.find(x=>x.id===id);}
function orderedReview(){const idx=new Map(order.map((id,i)=>[id,i]));const list=medicines().slice().sort((a,b)=>(idx.get(a.id)??999)-(idx.get(b.id)??999));const block=a=>[...a.filter(x=>!x.acute),...a.filter(x=>x.acute)];return [...block(list.filter(x=>!isPrn(x))),...block(list.filter(isPrn))];}
function orderedCopy(){return orderedReview().filter(x=>!x.excluded);}
function chooseSort(){const drugs=medicines();const incl=A.sort(drugs.map(x=>({...x,excluded:false})),$('sortSelect').value);order=incl.map(x=>x.id);renderAll();}
function normalUnitCount(m){const n=A.unitsPerDose(m);return n!==null&&Number.isFinite(n)&&n>0?n:null;}
// Orden de las tomas: desayuno, comida, merienda, cena y antes de dormir.
const TACTIL=matchMedia('(pointer:coarse)').matches;
const SLOT_NAMES=['Desayuno','Comida','Merienda','Cena','Antes de dormir'];
const SLOT_SHORT=['Des','Com','Mer','Cena','Dorm'];
const DAYS_SHORT=['L','M','X','J','V','S','D'];
function activeAmounts(m){return A.chosenAmounts(m);}
// Pastillas y jarabes: al tocar una toma salen «−» y «+» de 0,5 en 0,5: en el propio botón con ratón y en una burbuja debajo en el móvil (pedido por Javier).
function ajustable(m){return !A.isAvk(m)&&!A.isInhaler(m)&&(!m.route||m.route==='VO')&&!/ui$/i.test(m.dose||'')&&!/insulin/.test(A.normal(m.drugKey||''))&&!/colirio|gotas|parche|pomada|crema|\bgel\b|supositorio|nebuliz|nasal|spray|pluma|jeringa|inyect/.test(A.normal(m.rawName));}
const cantidad=(m,n:number)=>Math.round(n*(A.mlDose(m)||1)*1000)/1000;
function toggleSlot(id,j){
 const m=getItem(id);if(!m)return;
 for(const x of items)if(x!==m)x.focoToma=null;
 if(A.isAvk(m)){m.avkSlot=m.avkSlot===j?null:j;renderAll();$('reviewStatus').textContent='Antivitamina K: se indica el momento, siempre según pauta de INR, sin asignar dosis.';return;}
 if(m.interval==='48'&&!m.verified48){m._choose48=true;renderReview();$('reviewStatus').textContent='Confirma primero cómo se administra la pauta de 48 horas.';return;}
 const counts=activeAmounts(m);
 if(ajustable(m)&&counts[j]>0&&m.focoToma!==j){m.focoToma=j;renderReview();$('reviewStatus').textContent='Ajusta la cantidad; para quitar la toma, púlsala otra vez. Con «⋯» puedes escribirla.';return;}
 m.focoToma=counts[j]>0?null:j;
 counts[j]=counts[j]>0?0:(m.verified48==='half'?0.5:ajustable(m)?1:(normalUnitCount(m)||1));
 m.slotAmounts=counts;
 // Pastillas: al marcar una toma se empieza siempre en 1 (en jarabes, la dosis escrita). Lo captado del texto no cambia.
 // Seleccionar una franja no abre ni cierra el editor de cantidades.
 renderAll();$('reviewStatus').textContent=counts[j]?'Toma seleccionada: comprueba la cantidad antes de copiar.':'Toma desactivada.';
}
// Insulina (pedido por Javier): un hueco por comida para escribir las unidades, sin pasos de 0,5.
// Al escribir no se redibuja la tarjeta: se perdería el cursor.
function ponerUI(m,j,campo){
 const t=campo.value.trim().replace(',','.'),n=t===''?0:Number(t),mal=!Number.isFinite(n)||n<0||n>200;
 campo.classList.toggle('mal',mal);if(mal){$('reviewStatus').textContent='Unidades de insulina: un número entre 0 y 200.';return;}
 const c=activeAmounts(m);c[j]=n;m.slotAmounts=c;m.amountEdited=true;
 campo.parentElement.classList.toggle('puesta',n>0);
 const aviso=campo.closest('.medRow').querySelector('.avisoInsulina');if(aviso)aviso.hidden=c.some(x=>x>0);
 $('reviewStatus').textContent='';renderOrder();renderChecks();
}
function huecosInsulina(m,todas){
 const caja=el('div','uiHuecos'),q=activeAmounts(m);
 for(let j=0;j<5;j++){
  if((j===2||j===4)&&!todas&&!(q[j]>0))continue;
  const l=el('label','uiHueco'+(q[j]>0?' puesta':'')),n=el('input');n.type='text';n.inputMode='decimal';n.maxLength=5;n.autocomplete='off';
  n.value=q[j]>0?String(q[j]).replace('.',','):'';n.setAttribute('aria-label','Unidades en '+SLOT_NAMES[j]);
  n.addEventListener('input',()=>ponerUI(m,j,n));n.addEventListener('focus',()=>n.select());
  l.append(el('span','',SLOT_SHORT[j]),n);caja.append(l);
 }
 caja.append(el('span','uiUnidad','UI'));return caja;
}
function editSlot(id,j){const m=getItem(id);if(!m||A.isAvk(m))return;
 if(m.interval==='48'&&!m.verified48){m._choose48=true;renderReview();return;}
 m.editSlot=m.editSlot===j?null:j;renderReview();
}
function setAmount(id,j,value){const m=getItem(id);if(!m)return;const n=Number(String(value).replace(',','.'));
 if(!Number.isFinite(n)||n<0||n>20){$('reviewStatus').textContent='Introduce entre 0 y 20 unidades, o elimina la toma con «Quitar».';return;}
 const counts=activeAmounts(m);counts[j]=Math.round(n*1e6)/1e6;m.slotAmounts=counts;m.amountEdited=true;if(m.editSlot!=null)m.editSlot=j;
 renderAll();renderClinical();$('reviewStatus').textContent=n?'Unidades actualizadas para los formatos correspondientes.':'Toma eliminada; puedes volver a activarla.';
}
function confirm48(id,choice){
 const m=getItem(id);if(!m)return;
 if(choice==='half'&&!m._confirmHalfPending){m._confirmHalfPending=true;renderReview();$('reviewStatus').textContent='Comprueba que realmente toma medio comprimido diario (no 0.5 mg).';return;}
 m.verified48=choice;m.slotAmounts=[0,0,0,0,0];m.editSlot=null;m.amountEdited=false;m._choose48=false;m._confirmHalfPending=false;
 renderAll();$('reviewStatus').textContent=choice==='half'?'Confirmado: medio comprimido cada 24 h. No se calculan mg si falta la presentación.':choice==='alternate'?'Pauta cada 48 horas confirmada.':'Pauta de 48 horas sin confirmar.';
}
function setDays(id,days){const m=getItem(id);if(!m)return;m.irregular.days=days.slice().sort((a,b)=>a-b);renderAll();}
function irregularMode(id,mode){const m=getItem(id);if(!m)return;m.irregular.mode=mode;renderAll();}
function renderIrregular(row,m){
 const toggle=button((m.irregularOpen?'▾':'▸')+' Pauta irregular',()=>{m.irregularOpen=!m.irregularOpen;renderReview();},'irregularToggle'+(A.weeklyData(m)?' active':'') );
 row.append(toggle);
 if(!m.irregularOpen)return;
 const panel=el('div','irregularPanel');
 const line=el('div','irregularMode');const legend=el('label','','Tipo de pauta');const select=el('select');
 [['days','Días concretos de la semana'],['text','Pauta variable por días (texto libre)']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;o.selected=m.irregular.mode===v;select.append(o);});
 select.addEventListener('change',()=>irregularMode(m.id,select.value));line.append(legend,select);panel.append(line);
 if(m.irregular.mode==='days'){
  panel.append(el('div','minorHeading','Días en que se administra (resto: descanso)'));
  const buttons=el('div','daysButtons');for(let i=0;i<7;i++){
   const selected=m.irregular.days.includes(i);const b=button(DAYS_SHORT[i],()=>{const d=new Set(m.irregular.days);selected?d.delete(i):d.add(i);setDays(m.id,[...d]);},'weekday'+(selected?' active':''),A.DAYS[i]);
   b.setAttribute('aria-pressed',String(selected));buttons.append(b);
  }panel.append(buttons);
  const shortcuts=el('div','smallActions');shortcuts.append(button('L-X-V',()=>setDays(m.id,[0,2,4]),'quiet'),button('Todos',()=>setDays(m.id,[0,1,2,3,4,5,6]),'quiet'));panel.append(shortcuts);
  panel.append(el('p','hint',m.irregular.days.length===0?'No hay días seleccionados: no se generará una pauta semanal.':m.irregular.days.length===7?'Todos los días: no se añade una restricción semanal.':'Se incluirán los días concretos en todos los formatos. Comprueba también las unidades por toma.'));
 }else{
  panel.append(el('label','fieldLabel','Pauta exacta, con días y cantidades (sin inferencias)'));
  const ta=el('textarea');ta.rows=3;ta.placeholder='Ej.: lunes 1 comprimido; martes 0.5; miércoles 1...';ta.value=m.irregular.text||'';
  ta.addEventListener('input',()=>{m.irregular.text=ta.value;renderOrder();renderClinical();});panel.append(ta);
  panel.append(el('p','hint','El texto se reproducirá tal cual en los tres formatos. Útil para dosis variables según días; comprueba el original.'));
 }
 row.append(panel);
}
function deviceOf(m){const n=A.normal(m.rawName);if(/nebuliz/.test(n)||m.family==='nebulizacion')return 'neb';if(/respimat/.test(n))return 'respimat';if(/envase a presion|presuriz|cartucho presurizado/.test(n))return 'pmdi';if(/capsula.*(?:inhal|polvo)|handihaler|breezhaler/.test(n))return 'capsule';if(/ellipta|turbuhaler|accuhaler|genuair|nexthaler|polvo para inhalacion/.test(n))return 'dpi';return '';}
function inhalerInstructions(){if(!$('includeInhalerNotes').checked)return [];const notes=[];for(const m of orderedCopy()){if(m.route!=='IN')continue;const d=m.inhalerDevice??deviceOf(m);if(!d||d==='neb')continue;const withChamber=m.chamber===true;let t='';if(d==='pmdi')t=withChamber?'Acople el inhalador a una cámara compatible. Si el prospecto indica agitar, agítelo antes de cada pulsación. Administre una sola pulsación cada vez e inhale lentamente según la cámara. Repita para cada pulsación prescrita.':'Retire la tapa. Si el prospecto indica agitar, agítelo. Expulse el aire lejos de la boquilla. Inspire lenta y profundamente al mismo tiempo que pulsa; mantenga el aire unos 10 segundos si puede.';else if(d==='respimat')t=withChamber?'Use únicamente una cámara compatible confirmada por su profesional. Prepare la dosis según el prospecto del Respimat y administre una pulsación cada vez según las instrucciones de la cámara.':'Con la tapa cerrada, gire la base hasta el clic, abra la tapa y pulse mientras inspira lenta y profundamente. Retenga el aire unos 10 segundos si puede.';else if(d==='capsule')t='Introduzca una cápsula en el dispositivo y perfórela según su prospecto. No trague la cápsula. Expulse el aire lejos de la boquilla, inhale según el dispositivo y compruebe que la cápsula se ha vaciado.';else if(d==='dpi')t='Prepare una dosis según el prospecto del dispositivo. Expulse el aire lejos del inhalador, inspire de forma profunda y enérgica por la boquilla y mantenga el aire unos segundos. No sople dentro del dispositivo.';if(t)notes.push(A.displayName(m)+': '+t);}return notes;}
// Tomas marcadas distintas de la frecuencia registrada (cada 24 h = 1, cada 12 h = 2…).
function slotMismatch(m){if(A.isAvk(m)||m.insulina||m.excluded)return false;const expected={'24':1,'12':2,'8':3,'6':4}[m.interval];const count=activeAmounts(m).filter(x=>x>0).length;return !!(expected&&count&&count!==expected);}
// Todos los avisos juntos, junto al texto que se va a copiar. Pulsar uno lleva a su tarjeta.
function renderChecks(){
 const box=$('checkBeforeCopy');if(!box)return;box.replaceChildren();
 const rows=[];
 for(const m of orderedReview()){
  if(m.excluded)continue;
  const notes=A.warnings(m).slice();
  if(slotMismatch(m))notes.unshift('Tomas marcadas distintas de la frecuencia registrada.');
  if(notes.length)rows.push([m,notes]);
 }
 box.hidden=!items.length;
 if(!items.length)return;
 const head=el('p','checkHead');head.append(el('strong','',rows.length?'Revisar antes de copiar ('+rows.length+')':'Sin avisos pendientes'));box.append(head);
 box.classList.toggle('clean',!rows.length);
 if(!rows.length)return;
 const list=el('ul','checkList');
 for(const [m,notes] of rows){
  const li=el('li',m.acute?'acute':'');const b=button(A.displayName(m),()=>{const card=$('tarjeta-'+m.id);if(card){card.scrollIntoView({behavior:'smooth',block:'center'});card.classList.add('flash');setTimeout(()=>card.classList.remove('flash'),1200);}},'checkLink','Ir a '+A.displayName(m));
  li.append(b,el('span','',' · '+notes.join(' ')));list.append(li);
 }
 box.append(list);
}
function renderReview(){
 renderChecks();
 const dest=$('medList');dest.replaceChildren();const meds=orderedReview();
 $('medCount').replaceChildren(el('span','',meds.length+' medicamentos'),el('span','',meds.filter(x=>!x.excluded).length+' para copiar'),el('span','',meds.filter(x=>!A.isAvk(x)&&x.interval==='48'&&!x.verified48).length+' pautas de 48 h pendientes'));
 if(!meds.length){dest.append(el('p','muted','No se han identificado medicamentos.'));return;}
 // Separadores de bloque (crónicos / agudos / si precisa) solo si hay más de uno.
 const blockOf=m=>(isPrn(m)?'Si precisa':'Pauta fija')+(m.acute?' · agudos':' · crónicos');const blocks=new Set(meds.map(blockOf));let lastBlock='';
 for(const m of meds){
  if(blocks.size>1&&blockOf(m)!==lastBlock){lastBlock=blockOf(m);dest.append(el('div','listDivider',lastBlock));}
  const row=el('div','medRow compactMed'+(m.acute?' acuteMed':'')+(m.excluded?' excluded':''));row.dataset.id=m.id;row.id='tarjeta-'+m.id;
  const top=el('div','medSummary compactSummary');
  const grip=button('☰',()=>{},'reviewGrip','Arrastrar '+A.displayName(m));grip.setAttribute('aria-label','Arrastrar '+A.displayName(m));grip.addEventListener('pointerdown',e=>dragStart(e,m.id,grip));
  const omit=button(m.excluded?'↶':'×',()=>{m.excluded=!m.excluded;renderAll();if(m.suspended)renderClinical();},'omit'+(m.excluded?' inactive':''),m.excluded?'Incluir en copia':'Excluir solo del texto copiado');
  const ident=el('div','medIdentity');const explicitDose=!m.strength&&!m.insulina&&!A.isAvk(m)&&!A.isInhaler(m)&&/^\d+(?:[.,]\d+)?\s*(?:mg|µg|mcg|g|UI)\b/i.test(m.dose||'')?m.dose:'';const displayStrength=m.strength||explicitDose;ident.append(el('strong','',(A.displayName(m)+(displayStrength?' '+displayStrength:'')).replace(/\//g,'/\u200b')));
  if(m.acute)ident.append(el('small','smallReview','Agudo · revisar si es tratamiento habitual.'));if(m.prnSuggested){ident.append(button('Confirmar pauta fija / si dolor',()=>{if(m.interval==='other'){m.interval=m.originalInterval;m.otherInterval='';}else{m.otherInterval='cada '+m.originalInterval+' h si precisa por dolor';m.interval='other';}m.slotAmounts=A.suggestedSchedule(m)||[0,0,0,0,0];renderAll();},'miniLinkButton'));}let freq=A.getFrequency(m)||'Pauta no identificada';
  if(m.verified48==='half')freq='0.5 comprimido cada 24 h · confirmado';
  if(m.verified48==='alternate')freq='cada 48 h · confirmado';
  const fija=/confirmado$/.test(freq),detalle=()=>(fija?freq:A.getFrequency(m)||'Pauta no identificada')+(!A.isAvk(m)&&m.dose&&A.normal(m.dose)!==A.normal(displayStrength)?' · Dosis: '+m.dose:'');
  const ml=m.insulina?.ml,num=x=>String(x).replace('.',',');
  if(ml&&(m.presentacion||m.insulina.conc.length===1)){const c=m.presentacion||m.insulina.conc[0];ident.append(el('div','detail',freq+' · '+num(ml)+' ml de '+c+' UI/ml = '+num(A.unidadesDe(ml,c))+' UI'));}
  else ident.append(el('div','detail',detalle()));
  const cambio=aplicadas.find(a=>a.nuevos.some(n=>n.id===m.id));
  if(cambio){const x=el('small','poliOrigen','Sustituye a '+nombresDe(cambio.ids)+'. ');x.append(button('↶ Deshacer',()=>deshacerPoli(cambio),'miniLinkButton','Volver a los fármacos de antes'));ident.append(x);}
  if(ml&&m.insulina.conc.length>1){const w=el('div','dayPick');w.append(el('span','dayPickLabel',num(ml)+' ml, pluma de'));for(const c of m.insulina.conc){const b=button(c+' UI/ml',()=>{const u=A.presentacion(m,c);renderAll();$('reviewStatus').textContent=num(ml)+' ml son '+num(u)+' UI.';},'dayChip plumaChip'+(m.presentacion===c?' active':''));b.setAttribute('aria-pressed',String(m.presentacion===c));w.append(b);}ident.append(w);}
  if(m.insulina?.aviso){const a=conIcono('aviso',el('small','smallReview avisoInsulina',m.insulina.aviso));a.hidden=activeAmounts(m).some(x=>x>0);ident.append(a);}
  // Día de la semana (semanales) o del mes (mensuales, semestrales…), pedido por Javier.
  const period=A.periodKind(m);
  if(period==='week'||period==='days'){
   // Varias veces por semana: se marcan varios días; semanal, uno.
   const varios=period==='days',dd=varios?(m.irregular.days.length<7?m.irregular.days:[]):[m.weekDay],w=el('div','dayPick');w.setAttribute('role','group');w.setAttribute('aria-label',varios?'Días de la semana':'Día de la semana');
   for(let j=0;j<7;j++){const on=dd.includes(j);const b=button(DAYS_SHORT[j],()=>{if(varios){const n=on?dd.filter(x=>x!==j):[...dd,j].sort();m.irregular.days=n.length?n:[0,1,2,3,4,5,6];}else m.weekDay=on?null:j;renderAll();},'dayChip'+(on?' active':''),A.DAYS[j]);b.setAttribute('aria-pressed',String(on));w.append(b);}
   ident.append(w);}
  if(period==='month'){const w=el('label','dayPick');w.append(el('span','dayPickLabel','Día del mes'));const n=el('input','dayInput');n.type='text';n.inputMode='numeric';n.maxLength=2;n.autocomplete='off';n.value=m.monthDay?String(m.monthDay):'';
   n.addEventListener('input',()=>{const t=n.value.trim(),d=Number(t),mal=t!==''&&!(Number.isInteger(d)&&d>=1&&d<=31);n.classList.toggle('mal',mal);m.monthDay=t===''||mal?null:d;$('reviewStatus').textContent=mal?'Día del mes: un número del 1 al 31.':'';w.closest('.medRow').querySelector('.detail').textContent=detalle();renderOrder();});
   n.addEventListener('focus',()=>n.select());w.append(n);ident.append(w);}
  // Dudas del captador: se muestran en vez de adivinar la pauta.
  for(const n of (m.captureNotes||[]))ident.append(conIcono('aviso',el('small','smallReview captureDoubt',n)));
  if(!m.drugKey)ident.append(el('small','smallReview','No reconocido; comprueba el original.'));
  else if(!A.isAvk(m)&&m.interval==='48'&&!m.verified48)ident.append(conIcono('aviso',button('Confirmar pauta',()=>{m._choose48=!m._choose48;renderReview();},'interval48')));
  else if(!A.isAvk(m)&&m.interval==='48')ident.append(button('Cambiar pauta',()=>{m._choose48=!m._choose48;renderReview();},'miniLinkButton'));
  if(A.isAvk(m))ident.append(el('small','smallReview','Dosis según pauta individual de INR; selecciona solo el momento de toma.'));
  // En la misma línea de la frecuencia; si falta sitio se recorta la dosis, no el aviso. La tarjeta no crece ni se mueven las tomas.
  if(slotMismatch(m)){const d=ident.querySelector('.detail'),n=activeAmounts(m).filter(x=>x>0).length,f=A.getFrequency(m),resto=d.textContent.slice(f.length);d.replaceChildren(el('span','',f),conIcono('aviso',el('span','tomasMal',n+(n>1?' tomas':' toma'))),el('span','tomasResto',resto));d.classList.add('mismatch');d.title='Tomas marcadas distintas de la frecuencia';}
  const actions=el('div','moveButtons');const i=meds.findIndex(x=>x.id===m.id);
  const up=button('▲',()=>move(m.id,-1),'','Subir');const down=button('▼',()=>move(m.id,1),'','Bajar');
  const same=(a,b)=>isPrn(a)===isPrn(b)&&!!a.acute===!!b.acute;up.disabled=i===0||!same(m,meds[i-1]);down.disabled=i===meds.length-1||!same(m,meds[i+1]);actions.append(up,down);
  // Flechas debajo del símbolo de arrastrar (a la izquierda): más sitio para las franjas.
  const handleCol=el('div','dragColumn');handleCol.append(grip,actions);
  // Tarjeta compacta: franjas en la misma línea que el nombre (se bajan solas si no caben)
  // y «Ajustar cantidades» + «Pauta irregular» detrás de «⋯».
  const moreOpen=!!(m.moreOpen||m.editSlot!=null||m.irregularOpen||(A.weeklyData(m)&&A.periodKind(m)!=='days'));
  const more=button('⋯',()=>{m.moreOpen=!moreOpen;if(!moreOpen&&m.focoToma!=null&&activeAmounts(m)[m.focoToma]>0)m.editSlot=m.focoToma;if(moreOpen){m.editSlot=null;m.irregularOpen=false;}renderReview();},'moreBtn'+(moreOpen?' open':''),moreOpen?'Ocultar ajustes':'Ajustar cantidades o pauta irregular');more.setAttribute('aria-expanded',String(moreOpen));
  const extra=el('div','cardMore');
  {
   let burbuja:any=null;const slots=el('div','slotPills');const amounts=activeAmounts(m);
   if(m.insulina&&!isPrn(m)&&A.weeklyData(m)?.mode!=='text')slots.append(huecosInsulina(m,moreOpen));
   for(let j=m.insulina?5:0;j<5;j++){
    const avk=A.isAvk(m), amount=avk?(m.avkSlot===j?1:0):amounts[j], small=j===2||j===4;
    const lab=SLOT_SHORT[j]+(!avk&&amount>0?' '+cantidad(m,amount)+(A.mlDose(m)?' ml':''):'');
    const b=button(lab,()=>toggleSlot(m.id,j),'slotPill'+(small?' minor':'')+(amount>0?' selected':''),SLOT_NAMES[j]+' · '+(avk?'según pauta':amount>0?cantidad(m,amount)+(A.mlDose(m)?' ml':' unidades'):'sin configurar'));
    b.setAttribute('aria-pressed',String(amount>0));
    if(m.focoToma===j&&ajustable(m)&&amount>0){
     // Los signos van por CSS para que el texto del botón siga siendo la toma y su cantidad.
     const paso=0.5/(A.mlDose(m)||1),caja=el('div','tomaAjuste'+(TACTIL?' burbuja':'')),u=A.mlDose(m)?' ml':'';
     const menos=button('',()=>setAmount(m.id,j,amount-paso<1e-4?0:amount-paso),'tomaPaso menos'),mas=button('',()=>setAmount(m.id,j,amount+paso),'tomaPaso mas');
     menos.setAttribute('aria-label','Restar 0,5'+u+' en '+SLOT_NAMES[j]);mas.setAttribute('aria-label','Añadir 0,5'+u+' en '+SLOT_NAMES[j]);
     if(TACTIL){
      const n=el('input');n.type='text';n.inputMode='decimal';n.value=String(cantidad(m,amount)).replace('.',',');n.setAttribute('aria-label','Cantidad en '+SLOT_NAMES[j]+(u||', unidades'));
      n.addEventListener('change',()=>setAmount(m.id,j,Number(n.value.replace(',','.'))/(A.mlDose(m)||1)));
      caja.append(menos,n,mas);slots.append(b);burbuja=caja;
      // Centrada bajo su toma, sin salirse de la tarjeta.
      requestAnimationFrame(()=>{const f=row.getBoundingClientRect(),t=b.getBoundingClientRect(),w=caja.offsetWidth,c=t.left+t.width/2-f.left,x=Math.max(8,Math.min(c-w/2,f.width-w-8));caja.style.left=x+'px';caja.style.setProperty('--pico',(c-x)+'px');});
     }else{caja.append(menos,b,mas);slots.append(caja);}
    }else slots.append(b);
   }const slotGroup=el('div','slotGroup');slotGroup.append(slots,more);top.append(handleCol,omit,ident,slotGroup);row.append(top);if(burbuja)row.append(burbuja);
   if(moreOpen)row.append(extra);
   if(!A.isAvk(m)&&!m.insulina){
    const any=amounts.some(x=>x>0);
    if(true){
     const tools=el('div','amountTools');
     tools.append(button(m.editSlot!==null?'Cerrar ajuste de cantidades':'± Ajustar cantidades',()=>{
      m.editSlot=m.editSlot!==null?null:Math.max(0,amounts.findIndex(x=>x>0));renderReview();
     },'quiet miniAction'));tools.firstChild.disabled=!any&&m.editSlot==null;extra.append(tools);
    }
    if(m.editSlot!=null){const j=m.editSlot,amount=amounts[j];const editor=el('div','amountEditor');
     const select=el('select');select.setAttribute('aria-label','Franja a ajustar');
     SLOT_NAMES.forEach((name,i)=>{const op=el('option','',name);op.value=String(i);op.selected=i===j;select.append(op);});
     select.addEventListener('change',()=>{m.editSlot=Number(select.value);renderReview();});editor.append(select);
     const minus=button('−',()=>setAmount(m.id,j,Math.max(0,amount-0.5/(A.mlDose(m)||1))),'qtyBtn','Restar 0.5');minus.setAttribute('aria-label','Restar 0.5 unidades');editor.append(minus);
     const n=el('input');n.type='number';n.step='any';n.min='0';n.max='20';n.value=cantidad(m,amount);n.setAttribute('aria-label','Unidades en '+SLOT_NAMES[j]);
     n.addEventListener('change',()=>setAmount(m.id,j,Number(String(n.value).replace(',','.'))/(A.mlDose(m)||1)));editor.append(n);
     const plus=button('+',()=>setAmount(m.id,j,amount+0.5/(A.mlDose(m)||1)),'qtyBtn','Añadir 0.5');plus.setAttribute('aria-label','Añadir 0.5 unidades');editor.append(plus);
     extra.append(editor);
    }
   }
  }
  if(!A.isAvk(m)&&m._choose48){const p=el('div','confirm48');p.append(el('span','','¿Cómo toma realmente este medicamento?'));
   const actions=el('div','choice48');const half=button('0.5 comprimido cada 24 h',()=>confirm48(m.id,'half'),'quiet');
   actions.append(half,button('Dosis cada 48 h',()=>confirm48(m.id,'alternate'),'quiet'),button('Sin confirmar',()=>confirm48(m.id,''),'quiet'));p.append(actions);
   if(m._confirmHalfPending){const confirm=el('div','halfConfirm');
    confirm.append(el('p','hint','Confirma que la pauta REAL es medio comprimido al día y que su presentación permite partirse. Si no consta concentración, no se calcularán mg. Si es cápsula o liberación modificada, revisa la ficha técnica.'));
    confirm.append(button('Sí, confirmar medio comprimido al día',()=>confirm48(m.id,'half'),'primary miniAction'));
    p.append(confirm);
   }row.append(p);
  }
  if(m.route==='IN'&&deviceOf(m)!=='neb'){const dev=el('div','amountTools');const select=el('select');select.setAttribute('aria-label','Tipo de inhalador');for(const [v,label] of [['','Confirmar dispositivo'],['pmdi','Presurizado'],['dpi','Polvo seco multidosis'],['capsule','Polvo seco (cápsulas)'],['respimat','Respimat'],['neb','Nebulizador']]){const opt=el('option','',label);opt.value=v;select.append(opt);}select.value=m.inhalerDevice??deviceOf(m);select.onchange=()=>{m.inhalerDevice=select.value;m.chamber=false;renderAll()};dev.append(select);if(['pmdi','respimat'].includes(select.value)){const label=el('label','checkline'),ck=el('input');ck.type='checkbox';ck.checked=!!m.chamber;ck.onchange=()=>{m.chamber=ck.checked;renderOrder()};label.append(ck,document.createTextNode(' Con cámara compatible'));dev.append(label);}row.append(dev);}if(!A.isAvk(m)&&moreOpen)renderIrregular(extra,m);dest.append(row);
 }
}
function supplementalLines(){
 if(!$('includeSupplements').checked)return [];
 const timing=$('supplementTiming').value==='after'?'después de las comidas principales':'entre comidas';
 return items.filter(x=>x.kind==='nutrition'&&!/espesante|modulos espesantes/i.test(A.normal(x.rawName)))
   .map(x=>(x.name&&x.name!=='Espesante / producto nutricional'?x.name:'Suplemento nutricional oral')+': '+timing);
}
// Espesantes: un comentario de líquidos con espesante, detrás de los suplementos (pedido por Javier).
function thickenerLines(){
 if(!$('includeSupplements').checked)return [];
 const th=items.filter(x=>x.kind==='nutrition'&&/espesante|modulos espesantes/i.test(A.normal(x.rawName)));
 if(!th.length)return [];
 const marcas=[...new Set(th.map(x=>String(x.name||'').replace(/^Espesante\s*(?:\/.*)?/i,'').trim()).filter(Boolean))];
 return ['Líquidos con espesante'+(marcas.length?' ('+marcas.join(', ')+')':'')+'.'];
}
// Reglas de instrucciones con respaldo en fichas técnicas. No inferir horarios
// ni aplicarlas a formulaciones, concentraciones o vías no comprobadas.
// Recomendaciones de toma para la pauta del paciente (pedido por Javier).
function foodInstruction(m){
 if(m.route&&!/^VO$/i.test(m.route))return '';
 const name=A.normal(m.drugKey||'');
 if(name==='levotiroxina')return 'en ayunas, al menos 30 minutos antes del desayuno.';
 if(/^(?:alendronato|acido alendronico|risedronato|acido risedronico)$/.test(name))return 'en ayunas, con un vaso lleno de agua del grifo, al menos 30 minutos antes del desayuno, de otra bebida o de otro medicamento. No tumbarse en los 30 minutos siguientes.';
 if(/^(?:ibandronato|acido ibandronico)$/.test(name))return 'en ayunas, con un vaso lleno de agua del grifo, al menos 60 minutos antes del desayuno, de otra bebida o de otro medicamento. No tumbarse en los 60 minutos siguientes.';
 if(m.family==='suplemento_hierro'||/^hierro/.test(name))return 'mejor en ayunas, con un vaso de zumo de naranja. No tomarlo a la vez que leche, café, té o antiácidos.';
 if(name==='rivaroxaban'&&/^\s*(15|20)\s*mg\s*$/i.test(m.strength||''))return 'con alimentos.';
 return '';
}
function exportFinal(){
 const withNotes=$('copyMode').value==='patient'&&$('includeFoodNotes').checked;
 const pharmacology=A.exportText(orderedCopy(),$('copyMode').value,withNotes?(m=>A.normal(m.drugKey||'')==='levotiroxina'?'':foodInstruction(m)):undefined);
 const extra=supplementalLines();
 // Protector gástrico: pauta descendente y opciones para el ardor elegidas en Optimización.
 const retiradas=[],ardor=new Set<string>();
 for(const m of medicines()){
  const d=ppiDecisions.get(m.id);if(m.excluded||!d)continue;
  if(d.pauta)retiradas.push('- '+A.displayName(m)+': '+ibp().retirada(m));
  for(const o of ibp().OPCIONES)if(d.opciones.includes(o.id))ardor.add('- '+o.texto);
 }
 const protector=[...retiradas,...ardor];
 const revision=avisosDespre().filter(a=>despreCopia.has(a.id)&&!despreDescartados.has(a.id)).map(a=>'- '+a.copia);
const inhaledNotes=$('copyMode').value==='patient'?orderedCopy().filter(m=>m.route==='IN'&&/budesonida|beclometasona|fluticasona|mometasona|ciclesonida/.test(A.normal(m.components.join(' ')))).map(m=>A.displayName(m)+': después de cada administración, enjuagar la boca con agua, hacer gárgaras y escupir el agua.'):[];
 const technique=inhalerInstructions();const head=[...extra,...thickenerLines()];return [head.length?head.join('\n'):'',pharmacology, ...inhaledNotes,technique.length?'TÉCNICA INHALATORIA\n'+technique.join('\n'):'',
  revision.length?'REVISIÓN DE LA MEDICACIÓN\n'+revision.join('\n'):'',
  protector.length?(retiradas.length?'RETIRADA DEL PROTECTOR GÁSTRICO':'SI TIENE ARDOR')+'\n'+protector.join('\n'):'', $('suspendOthers').getAttribute('aria-pressed')==='true'?'Resto de su medicación suspendida.':''].filter(Boolean).join('\n\n');
}

let generatedOutput='';
function renderOrder(force=false){
 const next=exportFinal();const field=$('outputText');
 const hasUserChanges=field.value!==generatedOutput&&field.value.trim()!=='';
 if(!hasUserChanges||force){field.value=next;generatedOutput=next;$('manualEditWarning').hidden=true;}
 else {$('manualEditWarning').hidden=false;$('copyStatus').textContent='El texto tiene cambios manuales. No se sobrescribirá; pulsa «Regenerar» para aplicar la nueva pauta.';}
}
function move(id,delta){const list=orderedReview(),i=list.findIndex(x=>x.id===id),j=i+delta;if(j<0||j>=list.length)return;if(isPrn(list[i])!==isPrn(list[j])){$('reviewStatus').textContent='La medicación a demanda permanece al final.';return;}
 const a=order.indexOf(list[i].id),b=order.indexOf(list[j].id);if(a<0||b<0)return;[order[a],order[b]]=[order[b],order[a]];renderAll();}
function dragStart(ev,id,handle){if(ev.pointerType==='mouse'&&ev.button!==0)return;ev.preventDefault();handle.setPointerCapture(ev.pointerId);handle.classList.add('dragging');let targetId=null;const ghost=handle.closest('.medRow').cloneNode(true);ghost.classList.add('dragGhost');ghost.setAttribute('aria-hidden','true');ghost.style.width=Math.min(handle.closest('.medRow').offsetWidth,420)+'px';document.body.append(ghost);const moveGhost=e=>{ghost.style.left=(e.clientX+12)+'px';ghost.style.top=(e.clientY+12)+'px';};moveGhost(ev);
 const onMove=e=>{moveGhost(e);if(e.clientY<65)window.scrollBy(0,-12);else if(e.clientY>innerHeight-65)window.scrollBy(0,12);const node=document.elementFromPoint(e.clientX,e.clientY)?.closest('.medRow') as HTMLElement;document.querySelectorAll('.drag-target').forEach(x=>x.classList.remove('drag-target'));targetId=node?.dataset.id||null;if(node&&targetId!==id)node.classList.add('drag-target');};
 const finish=e=>{ghost.remove();if(e?.type==='pointercancel')targetId=null;handle.removeEventListener('pointermove',onMove);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);document.querySelectorAll('.drag-target').forEach(x=>x.classList.remove('drag-target'));handle.classList.remove('dragging');if(!targetId||targetId===id)return;const first=getItem(id),second=getItem(targetId);if(!first||!second)return;if(isPrn(first)!==isPrn(second)){$('reviewStatus').textContent='La medicación a demanda permanece en su bloque.';return;}
 const a=order.indexOf(id),b=order.indexOf(targetId);if(a<0||b<0)return;order.splice(a,1);order.splice(b,0,id);renderAll();};
 handle.addEventListener('pointermove',onMove);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
}
function clearSchedules(){
 for(const m of medicines()){m.slotAmounts=[0,0,0,0,0];m.avkSlot=null;m.amountEdited=false;m.editSlot=null;}
 renderAll();$('reviewStatus').textContent='Franjas desmarcadas. En los formatos no horarios se conservará cada frecuencia original.';
}
// Apoyo a la revisión, sin modificar nunca prescripciones ni presentarse como verificador completo.
// Bibliografía de todo el apartado 4, junta al final (pedido por Javier). Los enlaces de consulta siguen en cada bloque.
const biblio=new Map<string,Map<string,string>>();
function citar(bloque:string,texto:string,url:string){if(!biblio.has(bloque))biblio.set(bloque,new Map());biblio.get(bloque)!.set(texto,url);}
function renderBiblio(){
 if(!biblio.size)return;
 const f=fold($('optimizationReview'),'biblio','siglas','Bibliografía');let n=0;
 for(const [bloque,citas] of biblio){f.body.append(el('p','poliHead',bloque));const ul=el('ul','poliList docRefs');for(const [t,u] of citas){const li=el('li');li.append(u?makeLink(t,u):document.createTextNode(t));ul.append(li);n++;}f.body.append(ul);}
 f.set(n,false);
}
function guidanceLink(text,url){const a=el('a','',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function renderOptimization(){
 const host=$('optimizationReview');host.replaceChildren();if(!items.length)return;
 const fo=fold(host,'opt','ajustes','Optimización terapéutica');const root=fo.body;
 const drugs=medicines().filter(x=>activos().includes(x)),found=new Set(drugs.map(x=>x.drugKey)),ibps=drugs.filter(x=>x.family==='ibp');
 if(ibps.length&&!ibp())root.append(el('p','hint','Cargando la revisión del protector gástrico…'));
 const motivo=ibp()?ibp().gastroproteccion(drugs,(m:any)=>m.brand||m.name):'';
 if(ibp())for(const med of ibps){
  const state=ppiDecisions.get(med.id)||{pauta:false,opciones:[]};ppiDecisions.set(med.id,state);
  const clave='ibp-'+med.id,pane=el('details','clinicalTool');pane.open=openFolds.has(clave);pane.addEventListener('toggle',()=>{pane.open?openFolds.add(clave):openFolds.delete(clave);});
  pane.append(el('summary','','¿Sigue necesitando '+(med.drugKey||med.name).toLowerCase()+'?'));
  if(motivo){const x=el('p','caution');x.append(el('strong','','A favor de mantenerlo: '),document.createTextNode('toma '+motivo+'.'));pane.append(x);}
  for(const [titulo,casos] of ibp().INDICACIONES){pane.append(el('p','ibpTitulo',titulo));const ul=el('ul','poliList');for(const c of casos)ul.append(el('li','',c));pane.append(ul);}
  const fila=el('div','ibpFila');
  const opcion=(texto:string,activa:()=>boolean,pulsar:()=>void)=>{const b=button(texto,()=>{pulsar();sync();},'segBtn');b.activa=activa;fila.append(b);};
  opcion('Pauta descendente',()=>state.pauta,()=>{state.pauta=!state.pauta;});
  for(const o of ibp().OPCIONES)opcion(o.boton,()=>state.opciones.includes(o.id),()=>{state.opciones=state.opciones.includes(o.id)?state.opciones.filter((x:string)=>x!==o.id):[...state.opciones,o.id];});
  const sync=()=>{for(const b of [...fila.children] as any[])b.setAttribute('aria-pressed',String(b.activa()));renderOrder();};
  pane.append(el('p','ibpTitulo','Añadir a la copia'),fila,el('p','','Antiácido y alginato: evitar en insuficiencia renal grave; el alginato aporta sodio. Famotidina: reducir la dosis con aclaramiento < 50 ml/min.'));
  const B='Optimización: protector gástrico';
  citar(B,'AGA · Deprescripción de IBP','https://gastro.org/clinical-guidance/de-prescribing-proton-pump-inhibitors-ppis/');
  citar(B,'Guía de retirada · deprescribing.com','https://deprescribing.com/08-alimentary-tract-and-metabolism/01-proton-pump-inhibitors.html');
  citar(B,'SESCAM · Boletín 1/2023, deprescripción de IBP','https://sanidad.castillalamancha.es/sites/sescam.castillalamancha.es/files/documentos/farmacia/bft_2023_1_deprescripcion_ibp_.pdf');
  citar(B,'Ficha técnica de omeprazol (CIMA)','https://cima.aemps.es/cima/dochtml/ft/63983/FT_63983.html');
  citar(B,'Ficha técnica de famotidina (CIMA)','https://cima.aemps.es/cima/dochtml/ft/63319/FT_63319.html');
  citar(B,'Ficha técnica de almagato (CIMA)','https://cima.aemps.es/cima/dochtml/ft/55396/FT_55396.html');
  citar(B,'Ficha técnica de Gaviscon Forte (CIMA)','https://cima.aemps.es/cima/dochtml/ft/79018/FT_79018.html');
root.append(pane);sync();
 }
 const combination=[];
 if(found.has('Sitagliptina')&&found.has('Metformina'))combination.push('Sitagliptina + metformina: comprobar si las dosis y frecuencias coinciden con una combinación autorizada en España.');
 if(found.has('Amlodipino')&&found.has('Valsartán'))combination.push('Amlodipino + valsartán: valorar una presentación combinada si las dosis, la pauta y la indicación son compatibles.');
 if(combination.length){const pane=el('details','clinicalTool');pane.append(el('summary','','Posibles combinaciones a dosis fijas'));for(const msg of combination)pane.append(el('p','',msg));pane.append(el('p','caution','Coincidencia de principios activos solamente. No implica equivalencia de dosis ni recomendación de cambio. Revisar ficha técnica y comercialización.'));pane.append(guidanceLink('Buscar asociación en CIMA (AEMPS)','https://cima.aemps.es/cima/publico/home.html'));root.append(pane);}
 const options=[];
 if(found.has('Furosemida'))options.push('Furosemida: torasemida (otro diurético de asa; dosis NO intercambiables automáticamente).');
 if(found.has('Torasemida'))options.push('Torasemida: furosemida (otro diurético de asa; dosis NO intercambiables automáticamente).');
 if(drugs.some(d=>d.family==='ieca'))options.push('IECA: existen otros IECA; la elección y dosis dependen de la indicación, función renal y tolerancia.');
 if(drugs.some(d=>d.family==='ara2'))options.push('ARA-II: existen otros ARA-II; no hay una equivalencia universal en miligramos.');
 if(options.length){const pane=el('details','clinicalTool');pane.append(el('summary','','Consultar alternativas de la misma familia'));for(const msg of options)pane.append(el('p','',msg));pane.append(el('p','hint','Listado orientativo, sin cambios automáticos ni equivalencias posológicas calculadas.'));root.append(pane);}
 const nOpt=ibps.length+(combination.length?1:0)+(options.length?1:0);
 if(!nOpt)root.append(el('p','hint','Sin propuestas con las reglas disponibles.'));
 fo.set(nOpt,false);
}
// Actualizar los avisos por fraccionamiento sin reiniciar formularios clínicos del IBP.
function renderFractionWarnings(){
 const dest=$('fractionWarnings');if(!dest)return;dest.replaceChildren();
 for(const m of medicines()){
  if(m.insulina)continue;
  const fractional=A.chosenAmounts(m).some(n=>n>0&&Math.abs(n-Math.round(n))>0.0001)||
   (m.verified48==='half')||(()=>{const n=A.unitsPerDose(m);return n!==null&&n>0&&Math.abs(n-Math.round(n))>0.0001;})();
  if(!fractional)continue;
  const raw=A.normal(m.rawName);
  const modified=/\b(?:retard|lp|xr|sr|cr|oros|gastroresistente|gastro-resistente)\b|liberacion (?:prolongada|modificada|retardada)|recubrimiento enterico/.test(raw);
  const capsule=/capsul/.test(raw);
  if(modified)addAlert(dest,'Fraccionamiento y formulación especial: '+A.displayName(m),'Hay una fracción de unidad en una presentación de liberación modificada o gastrorresistente. Algunas permiten partirse y otras no: comprobar la ficha técnica concreta antes de hacerlo.');
  if(capsule)addAlert(dest,'Fracción de cápsula: '+A.displayName(m),'La división del contenido no garantiza una dosis homogénea y abrir una cápsula puede estar contraindicado según formulación. Revisar ficha técnica y presentación alternativa.');
 }
 }
function makeLink(text,url){
 if(!/^https:\/\/|^[a-z_]+\.html/i.test(String(url||'')))return el('span','',text+' (enlace no disponible)');
 const l=el('a','',text);l.href=url;l.target='_blank';l.rel='noopener noreferrer';return l;
}
function sectionHeading(text){return el('h3','docSectionHeading',text);}
// La base de interacciones (≈500 KB) se descarga solo la primera vez que hace falta.
let interactionsLoading=null;
function loadInteractions(){
 if((window as any).DocumentalInteractionEngine)return Promise.resolve();
 if(interactionsLoading)return interactionsLoading;
 const tpl=document.getElementById('interaccionesDiferidas') as HTMLTemplateElement;
 const srcs=tpl?[...tpl.content.querySelectorAll('script')].map(x=>x.getAttribute('src')):[];
 interactionsLoading=srcs.reduce((p,src)=>p.then(()=>new Promise((ok,ko)=>{const sc=document.createElement('script');sc.src=src;sc.onload=()=>ok();sc.onerror=()=>ko(new Error(src));document.head.append(sc);})),Promise.resolve());
 interactionsLoading.catch(()=>{interactionsLoading=null;});
 return interactionsLoading;
}
function renderDocumental(dest){
 const engine=(window as any).DocumentalInteractionEngine;
 if(!engine){const wait=el('p','hint','Cargando la base de interacciones…');dest.append(wait);loadInteractions().then(()=>{if(items.length)renderClinical();}).catch(()=>{wait.textContent='No se ha podido cargar la base de interacciones (¿sin conexión?). Vuelve a pulsar «Reconocer tratamiento».';});return null;}
 const result=engine.analyze(activos());
 dest.append(el('p','hint','Función en pruebas. La ausencia de coincidencias no descarta interacciones.'));
 if(!result.matched.length){dest.append(el('p','hint','No se han detectado coincidencias.'));}
 const groups=[
  {id:'contraindicacion',icon:'contra',cls:'contra'},
  {id:'interaccion_clinicamente_relevante',icon:'aviso',cls:'relevant'},
  {id:'precaucion_monitorizacion',icon:'●',cls:'monitor'},
  {id:'informacion',icon:'ℹ',cls:'information'}
 ];
 for(const g of groups){const found=result.matched.filter(x=>x.rule.categoria===g.id);if(!found.length)continue;
  const box=el('section','docGroup');const cab=sectionHeading((g.icon.length>1?'':g.icon+' ')+engine.labels[g.id]+' ('+found.length+')');if(g.icon.length>1)conIcono(g.icon,cab);box.append(cab);
  for(const hit of found){const r=hit.rule;
   const node=el('details','docInteraction doc-'+g.cls);
   const summary=el('summary');const title=el('span','docLabel',hit.medications.map(m=>m.brand||m.name||m.rawName).join(' + '));summary.append(title);
   summary.append(el('span','docStatus',hit.decision==='conditional'?'Comprobar condiciones':'Consultar'));node.append(summary);
   const inner=el('div','docBody');
   const field=(label,value)=>{if(!value)return;const p=el('p');p.append(el('strong','',label+': '),document.createTextNode(value));inner.append(p);};
   field('Principios implicados',r.principios_activos.join(' + '));field('Consecuencia descrita',r.consecuencia);
   field('Mecanismo',r.mecanismo);field('Actuación descrita en la fuente',r.actuacion_orientativa);
   field('Contexto / excepciones',r.contexto_y_limitaciones);if(hit.needs)field('Comprobar',hit.needs);
   for(const f of (r.fuentes||[]))citar('Interacciones',(f.organismo||'Fuente')+' · '+(f.documento||r.id)+' ('+hit.medications.map(m=>m.brand||m.name||m.rawName).join(' + ')+')',f.url);
   node.append(inner);box.append(node);
  }dest.append(box);
 }
 const links=el('div','docExternal');links.append(el('strong','','Consulta complementaria: '));
 links.append(makeLink('CIMA / AEMPS','https://cima.aemps.es/'),document.createTextNode(' · '),makeLink('BOT PLUS','https://www.farmaceuticos.com/botplus/'),document.createTextNode(' · '),makeLink('Liverpool','https://www.druginteractions.org/'));
 dest.append(links);
 return result.matched.filter(x=>x.rule.categoria!=='informacion').length;
}
function avisosDespre():any[]{
 const D=(window as any).TreatmentDeprescribing;
 if(!D||!items.length)return [];
 return D.evaluar(activos(),edadPaciente,{nombre:(m:any)=>A.displayName(m),prn:isPrn,unidades:(m:any)=>A.unitsPerDose(m)});
}
// Fármacos a evitar o revisar según el propio tratamiento y la edad (primera tanda, pedida por Javier el 26/12/2026).
function renderDesprescripcion(dest){
 const fila=el('div','edadFila');
 const etiqueta=el('label','','Edad');etiqueta.setAttribute('for','edadPaciente');
 const campo=el('input');campo.type='number';campo.id='edadPaciente';campo.min='0';campo.max='120';campo.inputMode='numeric';
 campo.value=edadPaciente===null?'':String(edadPaciente);
 campo.addEventListener('change',()=>{
  const v=Number(String(campo.value).replace(',','.'));
  edadPaciente=String(campo.value).trim()===''||!Number.isFinite(v)?null:Math.max(0,Math.min(120,Math.round(v)));
  renderClinical();renderOrder();
 });
 fila.append(etiqueta,campo,el('span','edadUnidad','años'),el('small','hint','Sin la edad solo se muestran los avisos que no dependen de ella.'));
 dest.append(fila);
 if(!(window as any).TreatmentDeprescribing){
  const espera=el('p','hint','Cargando…');dest.append(espera);
  loadInteractions().then(()=>{if(items.length)renderClinical();}).catch(()=>{espera.textContent='No se ha podido cargar esta comprobación (¿sin conexión?). Vuelve a pulsar «Reconocer tratamiento».';});
  return {n:0,alarm:false,text:'Cargando…'};
 }
 const avisos=avisosDespre();
 const vivos=avisos.filter(a=>!despreDescartados.has(a.id));
 if(!avisos.length){dest.append(el('p','hint',edadPaciente===null?'Ningún aviso con las reglas disponibles. Escribe la edad para ver también los que dependen de ella.':'Ningún aviso con las reglas disponibles.'));}
 for(const a of [...vivos,...avisos.filter(x=>despreDescartados.has(x.id))]){
  const fuera=despreDescartados.has(a.id);
  const node=el('details','docInteraction '+(a.nivel==='alta'?'doc-contra':'doc-monitor')+(fuera?' despreFuera':''));
  node.open=!fuera&&!despreCerrados.has(a.id);
  node.addEventListener('toggle',()=>{node.open?despreCerrados.delete(a.id):despreCerrados.add(a.id);});
  const sum=el('summary');
  sum.append(el('span','docLabel',a.titulo+(a.matiz?' · '+a.matiz:'')),el('span','docStatus',fuera?'Descartado':a.nivel==='alta'?'Riesgo inmediato':'Revisar'));
  node.append(sum);
  const body=el('div','docBody');
  body.append(el('p','',a.que),el('p','docFoot',a.porque));
  const acciones=el('div','despreAcciones');
  const enCopia=despreCopia.has(a.id);
  const bCopia=button(enCopia?'Quitar de la copia':'Añadir a la copia',()=>{
   if(despreCopia.has(a.id))despreCopia.delete(a.id);else despreCopia.add(a.id);
   renderClinical();renderOrder();
  },'segBtn');
  bCopia.setAttribute('aria-pressed',String(enCopia));
  const bFuera=button(fuera?'Recuperar':'Descartar',()=>{
   if(despreDescartados.has(a.id)){despreDescartados.delete(a.id);}else{despreDescartados.add(a.id);despreCopia.delete(a.id);}
   renderClinical();renderOrder();
  },'quiet miniAction');
  acciones.append(bCopia,bFuera);
  body.append(acciones);node.append(body);dest.append(node);
 }
 citar('Fármacos a evitar o revisar','Criterios STOPP/START, versión 3 (O\u2019Mahony D, et al. Eur Geriatr Med. 2023)','https://pubmed.ncbi.nlm.nih.gov/37256475/');
 return {n:vivos.length,alarm:vivos.some(a=>a.nivel==='alta'),text:vivos.length?String(vivos.length):'Sin avisos'};
}
function renderClinical(){
 const dest=$('clinicalReview');dest.replaceChildren();biblio.clear();if(!items.length){dest.append(el('p','muted','Introduce un tratamiento.'));return;}
 // Orden pedido por Javier (22/12/2026); la optimización va después, en #optimizationReview.
 const fd=fold(dest,'dup','dup','Duplicidades');const old=A.review(activos());if(!old.duplicates.length)fd.body.append(el('p','hint','No se han detectado duplicidades con las reglas disponibles.'));
 for(const duplicate of old.duplicates)addAlert(fd.body,'Posible duplicidad · comprobar',duplicate);fd.set(old.duplicates.length,old.duplicates.length>0);
 const fi=fold(dest,'inter','inter','Interacciones');const n=renderDocumental(fi.body);if(n===null)fi.set(0,false,'Cargando…');else fi.set(n,n>0);
 const fp=fold(dest,'poli','poli','Polipíldoras');const pp=renderPolypills(fp.body);fp.set(pp.n,false,pp.text);
 const fa=fold(dest,'acb','carga','Carga anticolinérgica');const ac=renderAnticholinergic(fa.body);fa.set(ac.n,ac.alarm,ac.text);
 const fe=fold(dest,'despre','aviso','Fármacos a evitar o revisar');const de=renderDesprescripcion(fe.body);fe.set(de.n,de.alarm,de.text);
 const fractionContainer=el('div','fractionWarnings');fractionContainer.id='fractionWarnings';dest.append(fractionContainer);
 renderFractionWarnings();renderOptimization();renderBiblio();
}
// Carga anticolinérgica: clasificación alta/baja con comentario y alternativa; total con la escala ACB.
function renderAnticholinergic(dest){
 const ac=(window as any).TreatmentAnticholinergic;if(!ac){dest.append(el('p','hint','No disponible.'));return {n:0,alarm:false,text:'—'};}
 const r=ac.evaluar(activos());
 if(!r.hallazgos.length){dest.append(el('p','hint','Ningún fármaco reconocido con actividad anticolinérgica.'));}
 else{
  const txt={alta:'Carga anticolinérgica alta',moderada:'Carga anticolinérgica moderada',baja:'Carga anticolinérgica baja',nula:'Sin carga anticolinérgica sistémica'}[r.carga];
  const head=el('p','acTotal ac-'+r.carga);head.append(el('strong','',txt+' · ACB '+r.total),document.createTextNode(r.carga==='alta'?' (≥3: más riesgo de deterioro cognitivo, delirium y caídas en mayores; valorar desprescripción).':' (ACB ≥3 se considera alta).'));dest.append(head);
  if(r.locales)dest.append(el('p','hint',r.locales===1?'1 inhalado anticolinérgico de efecto local: se muestra, pero no suma al total.':r.locales+' inhalados anticolinérgicos de efecto local: se muestran, pero no suman al total.'));
  if(r.altos>=2)dest.append(el('p','acTotal ac-alta',r.altos+' fármacos de actividad anticolinérgica alta a la vez.'));
  for(const h of r.hallazgos){
   const node=el('details','docInteraction '+(h.local?'doc-acbaja':h.nivel==='alta'?'doc-contra':'doc-acbaja'));
   const summary=el('summary');summary.append(el('span','docLabel',h.nombre),el('span','docStatus',h.local?'Inhalado de efecto local · no suma':(h.nivel==='alta'?'Actividad alta (evitar en >65 años)':'Actividad baja (precaución en >65 años)')+' · '+h.puntos+' p.'));node.append(summary);
   const inner=el('div','docBody');inner.append(el('p','',h.titulo+'.'));
   for(const c of h.comentario)inner.append(el('p','',c));
   if(h.alternativa){const p=el('p');p.append(el('strong','','Alternativa: '),document.createTextNode(h.alternativa));inner.append(p);}
   if(h.discrepancia)inner.append(el('p','docFoot','Clasificación discrepante entre fuentes.'));
   node.append(inner);dest.append(node);
  }
 }
 citar('Carga anticolinérgica','Bol Ter Andal 2021;36(2): carga anticolinérgica','https://www.saludyfarmacos.org/boletin-farmacos/boletines/feb202205/36_ca/');
 citar('Carga anticolinérgica','Escala ACB (Boustani 2008; actualización 2012)','https://www.hii.iu.edu/resources/anticholinergic-cognitive-burden-scale.pdf');
 const alarm=r.carga==='alta'||r.altos>=2;
 return {n:r.hallazgos.length,alarm,text:r.hallazgos.length?'ACB '+r.total:'Sin avisos'};
}
// Polipíldoras (pedido por Javier): fármacos que se toman por separado y existen juntos en una
// presentación financiada en España (Nomenclátor del SNS). Solo informa: no cambia la copia.
const fmtNum=(v:number)=>String(Math.round(v*1000)/1000).replace('.',',');
function dosisTexto(pa:string[],d:(number|null)[]){
 const ui=pa.map(k=>k==='colecalciferol');
 if(ui.some(Boolean))return d.map((v,i)=>(v==null?'?':fmtNum(v))+(ui[i]?' UI':' mg')).join(' / ');
 return d.map(v=>v==null?'?':fmtNum(v)).join('/')+' mg';
}
function marcasTexto(p){const m=p.m.slice();if(p.efg)m.push('genérico (EFG)');return m.join(', ');}
// ---- Poner una sugerencia en el tratamiento y deshacerla (pedido por Javier) ----
// Los fármacos sustituidos siguen en «items» sin tocar, marcados con «sustituido»: deshacer es quitar la marca.
interface Nuevo{id:string;texto:string;base:any}
interface Aplicada{ids:string[];nuevos:Nuevo[];alerta:string;notas:string[]}
let aplicadas:Aplicada[]=[];
function etiqueta(m){return A.displayName(m)+(m.strength||m.dose?' '+(m.strength||m.dose):'');}
function nombresDe(ids:string[]){return ids.map(getItem).filter(Boolean).map(etiqueta).join(' + ');}
function crearNuevo(n:Nuevo){const m=prepararItems(A.parse(n.texto).items)[0];return Object.assign(m,{captureSlots:null,dose:'1 unidad',route:'VO'},JSON.parse(JSON.stringify(n.base)),{id:n.id});}
// Tomas: las que ya tenían si coinciden; si no, la habitual del fármaco o la del primero que encaje.
function tomasNuevas(n:number,antes:number[][],m):number[]{
 const cuenta=(q:number[])=>q.filter(x=>x>0).length,q=Math.max(1,n),encajan=antes.filter(x=>cuenta(x)===q);
 if(antes.every(x=>!cuenta(x)))return [0,0,0,0,0];
 if(encajan.length===antes.length&&new Set(encajan.map(String)).size===1)return encajan[0];
 const s=q===1?A.suggestedSchedule(m):null;
 if(s&&cuenta(s)===1)return s.map((x:number)=>x>0?1:0);
 return encajan[0]||[[1,0,0,0,0],[1,0,0,1,0],[1,1,0,1,0],[1,1,1,1,0]][q-1]||[0,0,0,0,0];
}
function aplicarPoli(o:{nombres:string[];pa:string[];d:number[];tomas:number;ids:string[];alerta?:string;notas?:string[];avisos?:string[];aparte?:{id:string;nombre:string;dosis:number}[]}){
 const orig=o.ids.map(getItem).filter(Boolean);if(orig.length<2)return;
 const antes=orig.map(m=>activeAmounts(m).map(x=>x>0?1:0)),avisos=(o.avisos||[]).slice();if(o.alerta)avisos.unshift(o.alerta);
 if(new Set(antes.map(String)).size>1)avisos.push('Antes en momentos distintos: comprobar la toma elegida.');
 let k=1;const id=()=>{while(getItem('poli-'+k)||nuevos.some(n=>n.id==='poli-'+k))k++;return 'poli-'+k;};
 const nuevos:Nuevo[]=[];
 const base:any={interval:({1:'24',2:'12',3:'8',4:'6'} as any)[o.tomas]||orig[0].interval,otherInterval:'',captureNotes:avisos};
 if(o.tomas<1)Object.assign(base,{interval:'other',otherInterval:'semanal'});
 const n:Nuevo={id:id(),texto:o.nombres.join('/')+' '+dosisTexto(o.pa,o.d).replace(/ \/ /g,'/').replace(/\./g,','),base};
 base.slotAmounts=tomasNuevas(o.tomas,antes,crearNuevo(n));nuevos.push(n);
 // Lo que no entra en la polipíldora (metformina de una asociación) queda como estaba, suelto.
 for(const x of o.aparte||[]){const m=getItem(x.id),q=activeAmounts(m),u=Math.max(...q)||1;nuevos.push({id:id(),texto:x.nombre+' '+String(Math.round(x.dosis/u*1000)/1000).replace('.',',')+' mg',base:{interval:m.interval,otherInterval:m.otherInterval,slotAmounts:q,captureNotes:[]}});}
 const a:Aplicada={ids:orig.map(m=>m.id),nuevos,alerta:o.alerta||'',notas:o.notas||[]};
 ponerAplicada(a);
 const pos=Math.min(...a.ids.map(x=>order.indexOf(x)).filter(x=>x>=0),order.length);order.splice(pos,0,...nuevos.map(x=>x.id));
 renderAll();renderClinical();$('reviewStatus').textContent=nombresDe([n.id])+' sustituye a '+nombresDe(a.ids)+'.';
 $('aplicada-'+n.id)?.scrollIntoView({block:'nearest'});
}
function ponerAplicada(a:Aplicada){for(const x of a.ids)getItem(x).sustituido=a.nuevos[0].id;items.push(...a.nuevos.map(crearNuevo));aplicadas.push(a);}
function deshacerPoli(a:Aplicada){
 const fuera=a.nuevos.map(n=>n.id),pos=Math.max(0,order.findIndex(x=>fuera.includes(x)));
 for(const x of a.ids)delete getItem(x).sustituido;
 items=items.filter(m=>!fuera.includes(m.id));aplicadas=aplicadas.filter(x=>x!==a);
 // Si se reordenó la lista mientras tanto, vuelven al sitio de la polipíldora.
 order.splice(pos,0,...a.ids.filter(x=>!order.includes(x)));order=order.filter(x=>!fuera.includes(x));
 renderAll();renderClinical();$('reviewStatus').textContent='Cambio deshecho: vuelve '+nombresDe(a.ids)+'.';
}
function botonPoner(o,texto='Poner en el tratamiento'){return button(texto,()=>aplicarPoli(o),'quiet poliPoner');}
// Las aplicadas, arriba. Si otra polipíldora la ha sustituido después, solo se puede deshacer la última.
function renderAplicadas(dest){
 const l=aplicadas.filter(a=>!a.nuevos.some(n=>getItem(n.id)?.sustituido));if(!l.length)return 0;
 dest.append(el('p','poliHead','En el tratamiento'));
 for(const a of l){
  const node=el('div','poliAplicada');node.id='aplicada-'+a.nuevos[0].id;
  node.append(el('strong','',nombresDe(a.nuevos.map(n=>n.id))),el('p','','Sustituye a '+nombresDe(a.ids)+'.'));
  if(a.alerta){const x=el('p','poliAlerta');x.append(conIcono('aviso',el('strong','',a.alerta)));node.append(x);}
  if(a.notas.length)node.append(el('p','docFoot',a.notas.join(' ')));
  const b=button('✓ Puesta · deshacer',()=>deshacerPoli(a),'quiet poliPoner on');b.setAttribute('aria-pressed','true');node.append(b);dest.append(node);
 }
 return l.length;
}
function tarjetaEquivalente(p,nombres,TOMAS){
 const node=el('details','docInteraction '+(p.despues<p.antes?'doc-poli':'doc-poliotra')),summary=el('summary');
 const t=p.nombres.join(' + ')+' '+dosisTexto(p.pa,p.presentacion.d);
 const etiqueta=el('span','docLabel',t.charAt(0).toUpperCase()+t.slice(1));if(p.alerta)conIcono('aviso',etiqueta);
 summary.append(etiqueta,el('span','docStatus',fmtNum(p.antes)+' → '+fmtNum(p.despues)+' al día'));node.append(summary);
 const inner=el('div','docBody');
 const linea=(a:string,b:string)=>{const x=el('p');x.append(el('strong','',a+': '),document.createTextNode(b));inner.append(x);};
 linea('Ahora',p.ahora.map((x:any)=>x.nombre+' '+(x.concentracion||dosisTexto(x.pa,x.dosis))+(x.tomas>1?' ('+fmtNum(x.tomas)+' al día)':'')).join(' + ')+'.');
 linea('Cambio',p.cambios.map((c:any)=>nombres[c.de]+' '+fmtNum(c.dosisDe)+' mg → '+nombres[c.a]+' '+fmtNum(c.dosisA)+' mg al día'+(c.ldl?' (ambas bajan el cLDL en torno a un '+c.ldl+' %)':'')+(c.rango.length?' (rango equivalente: '+fmtNum(c.rango[0])+'–'+fmtNum(c.rango[1])+' mg)':'')).join('; ')+'.');
 linea('Presentación',marcasTexto(p.presentacion)+' · '+TOMAS(p.presentacion.tomas)+'.'+(p.aparte.length?' Sigue aparte: '+p.aparte.map((k:string)=>nombres[k]).join(', ')+'.':''));
 const aparte=p.aparte.map((k:string)=>{const i=p.ahora.findIndex((x:any)=>x.pa.includes(k)),x=p.ahora[i];return {id:p.ids[i],nombre:nombres[k],dosis:x.dosis[x.pa.indexOf(k)]};});
 const poner=(o:any,texto?:string)=>botonPoner({nombres:p.nombres,pa:p.pa,d:o.d,tomas:o.tomas,ids:p.ids,alerta:p.alerta,notas:p.notas,aparte},texto);
 inner.append(poner(p.presentacion));
 for(const o of p.otras){linea('Otra dosis',dosisTexto(p.pa,o.d)+' · '+marcasTexto(o)+' · '+TOMAS(o.tomas)+'.');inner.append(poner(o,'Poner '+dosisTexto(p.pa,o.d)));}
 if(p.alerta){const x=el('p','poliAlerta');x.append(conIcono('aviso',el('strong','',p.alerta)));inner.append(x);}
 const notas=p.notas.slice();if(p.franjasDistintas)notas.push('Ahora se toman en momentos distintos.');
 if(notas.length)inner.append(el('p','docFoot',notas.join(' ')));
 node.append(inner);return node;
}
function renderPolypills(dest){
 const P=(window as any).TreatmentPolypills;if(!P){dest.append(el('p','hint','No disponible.'));return {n:0,text:'—'};}
 // Cantidades cambiadas a mano: cuenta lo marcado; si las tomas son distintas entre sí, la dosis queda sin calcular.
 const lista=items.filter(m=>!m.sustituido).map(m=>{if(!m.amountEdited)return m;const q=activeAmounts(m).filter(x=>x>0),igual=q.length&&q.every(x=>x===q[0]);return {...m,interval:igual?String(24/q.length):'',_u:q[0]};});
 const unidades=m=>m._u??A.unitsPerDose(m);
 const props=P.evaluar(lista,{unitsPerDose:unidades,isInhaler:A.isInhaler,displayName:A.displayName});
 const equiv=P.equivalentes(lista,{unitsPerDose:unidades,isInhaler:A.isInhaler,displayName:A.displayName});
 const ahorran=equiv.filter((p:any)=>p.despues<p.antes),resto=equiv.filter((p:any)=>p.despues>=p.antes);
 const puestas=renderAplicadas(dest);
 if(ahorran.length||puestas&&props.length)dest.append(el('p','poliHead','Con los fármacos que ya toma'));
 if(!props.length&&(ahorran.length||!puestas))dest.append(el('p','hint',ahorran.length?'Ninguna combinación financiada.':'No hay fármacos tomados por separado que existan juntos en una presentación financiada.'));
 const TOMAS=(t:number)=>t===1?'1 al día':t===2?'1 cada 12 h':Math.abs(t-1/7)<1e-9?'1 a la semana':fmtNum(t)+' al día';
 // Inhalados: una sola tarjeta con todos los dispositivos que juntan esas clases.
 const inh=props.filter((p:any)=>p.tipo==='inhalado');let inhNode=null;
 if(inh.length){
  const node=el('details','docInteraction doc-poliotra');const summary=el('summary');
  const nombre={CI:'corticoide',LABA:'LABA',LAMA:'LAMA'};
  summary.append(el('span','docLabel',(inh[0].clases.length===3?'Triple terapia':'Doble terapia')+' en un solo inhalador'),el('span','docStatus',inh[0].clases.map((c:string)=>nombre[c]||c).join(' + ')));node.append(summary);
  const inner=el('div','docBody');const ahora=el('p');ahora.append(el('strong','','Ahora: '),document.createTextNode(inh[0].medicamentos.join(' + ')+' ('+inh[0].medicamentos.length+' inhaladores).'));inner.append(ahora);
  const lista=el('ul','poliList');
  for(const p of inh){const li=el('li');const t=p.nombres.join('/');li.append(el('strong','',t.charAt(0).toUpperCase()+t.slice(1)),document.createTextNode(': '+p.presentaciones.map((pr:any)=>(pr.disp?pr.disp+' (':'')+marcasTexto(pr)+(pr.disp?')':'')).join('; ')));lista.append(li);}
  inner.append(lista,el('p','docFoot','Comprobar la indicación (asma o EPOC), la dosis equivalente del corticoide y que el paciente maneje el dispositivo.'));
  node.append(inner);inhNode=node;
 }
 for(const p of props.filter((x:any)=>x.tipo!=='inhalado')){
  const node=el('details','docInteraction '+(p.coincide?'doc-poli':'doc-poliotra'));
  const summary=el('summary');
  const t0=p.tipo==='inhalado'?p.nombres.join(' + ')+' en un solo inhalador':p.nombres.join(' + ');const titulo=t0.charAt(0).toUpperCase()+t0.slice(1);
  const estado=p.tipo==='inhalado'?'Inhalador combinado ('+p.clases.join(' + ')+')':p.coincide?'Misma dosis · '+dosisTexto(p.pa,p.coincide.d):p.sinDosis?'Comprobar dosis en ficha técnica':'Existe en otras dosis';
  summary.append(el('span','docLabel',titulo),el('span','docStatus',estado));node.append(summary);
  const inner=el('div','docBody');
  const ahora=el('p');ahora.append(el('strong','','Ahora: '),document.createTextNode(p.medicamentos.join(' + ')+' ('+p.medicamentos.length+' '+(p.tipo==='inhalado'?'inhaladores':'medicamentos')+').'));inner.append(ahora);
  if(p.tipo==='oral'&&p.dosisActual&&p.dosisActual.some((v:any)=>v!=null)){
   inner.append(el('p','',(p.porToma?'Dosis por toma: ':'Dosis al día: ')+dosisTexto(p.pa,p.dosisActual)+' ('+p.nombres.join(' / ')+').'));
  }
  if(p.coincide){
   const c=el('p');c.append(el('strong','','Con la misma dosis: '),document.createTextNode(dosisTexto(p.pa,p.coincide.d)+', '+(p.porToma?'en las mismas tomas':TOMAS(p.coincide.tomas))+' · '+marcasTexto(p.coincide)+'.'));inner.append(c);
   inner.append(botonPoner({nombres:p.nombres,pa:p.pa,d:p.coincide.d,tomas:p.coincide.tomas,ids:p.ids}));
  }
  if(p.tipo==='inhalado'){
   const lista=el('ul','poliList');for(const pr of p.presentaciones){const li=el('li');li.append(el('strong','',pr.disp||'Inhalador'),document.createTextNode(': '+marcasTexto(pr)));lista.append(li);}inner.append(lista);
   inner.append(el('p','docFoot','Comprobar la indicación (asma o EPOC), la dosis equivalente del corticoide y que el paciente maneje el dispositivo.'));
  }else{
   const otras=p.presentaciones.filter((x:any)=>!p.coincide||x!==p.presentaciones.find((y:any)=>y.d&&p.coincide.d&&y.d.join()===p.coincide.d.join()));
   if(otras.length){
    inner.append(el('p','',p.coincide?'Otras presentaciones ('+p.nombres.join(' / ')+'):':'Presentaciones ('+p.nombres.join(' / ')+'):'));
    const lista=el('ul','poliList');for(const pr of otras){const li=el('li');li.append(el('strong','',pr.d?dosisTexto(p.pa,pr.d):'Varias dosis'),document.createTextNode(': '+marcasTexto(pr)));
     if(!p.coincide&&pr.d&&p.tomas)li.append(' ',botonPoner({nombres:p.nombres,pa:p.pa,d:pr.d,tomas:p.tomas,ids:p.ids,avisos:['Polipíldora con otra dosis: comprobar.']},'Poner'));
     lista.append(li);}inner.append(lista);
   }
   if(p.franjasDistintas)inner.append(el('p','docFoot','Ahora se toman en momentos distintos: con la polipíldora, todo en la misma toma.'));
  }
  node.append(inner);dest.append(node);
 }
 if(inhNode)dest.append(inhNode);
 if(ahorran.length){dest.append(el('p','poliHead','Cambiando a un equivalente'));for(const p of ahorran)dest.append(tarjetaEquivalente(p,P.nombres,TOMAS));}
 if(resto.length){
  const otras=el('details','poliMas');otras.append(el('summary','','Otras opciones que no ahorran comprimidos ('+resto.length+')'));
  for(const p of resto)otras.append(tarjetaEquivalente(p,P.nombres,TOMAS));dest.append(otras);
 }
 if(equiv.length)dest.append(el('p','docFoot','Dosis equivalentes orientativas. Tras el cambio, revisar las interacciones del fármaco nuevo. Algunas fichas técnicas piden estar antes controlado con los mismos fármacos por separado.'));
 const refs=el('div','docExternal');refs.append(document.createTextNode('Solo presentaciones financiadas. Comprobar en '),makeLink('CIMA','https://cima.aemps.es/'),document.createTextNode(' antes de cambiar.'));dest.append(refs);
 citar('Polipíldoras','Nomenclátor de facturación del SNS ('+String(P.fecha).split('-').reverse().join('/')+')','https://www.sanidad.gob.es/farmacia/nomenclator.do');
 if(equiv.some((p:any)=>p.cambios.some((c:any)=>c.ldl)))citar('Polipíldoras','Potencia de las estatinas: tabla y referencias en Equivalencias','equivalencias.html');
 if(equiv.some((p:any)=>p.cambios.some((c:any)=>/sartan$|pril$|dipino$/.test(c.a)))){
  citar('Polipíldoras','Rangos de dosis en hipertensión: tablas de Equivalencias','equivalencias.html');
  citar('Polipíldoras','Intercambio terapéutico en hipertensión: dosis equivalentes de IECA, ARA-II y calcioantagonistas (Ferrer, abril de 2026; adaptado de Díaz et al. 2014 y Coca et al. 2020)','');
 }
 if(equiv.some((p:any)=>/ticagrelor/.test(p.alerta)))citar('Polipíldoras','Ficha técnica de Brilique (ticagrelor), interacción con rosuvastatina','https://www.ema.europa.eu/es/documents/product-information/brilique-epar-product-information_es.pdf');
 const exactas=props.filter((p:any)=>p.coincide).length;
 const total=props.length-inh.length+(inh.length?1:0);
 const texto=[puestas?puestas+(puestas===1?' puesta':' puestas'):'',total?(exactas?exactas+' con la misma dosis':String(total)):'',ahorran.length?ahorran.length+' con un equivalente':''].filter(Boolean).join(' · ');
 return {n:puestas+total+ahorran.length,text:texto||(resto.length?'Otras opciones':'Sin propuestas')};
}
// Apartado 4 compacto: cada bloque plegado; campana y número si hay algo que mirar (pedido por Javier).
const openFolds=new Set<string>();
function fold(dest,key:string,icon:string,title:string){
 const d=el('details','reviewFold');d.open=openFolds.has(key);d.addEventListener('toggle',()=>{d.open?openFolds.add(key):openFolds.delete(key);});
 const sum=el('summary');const badge=el('span','foldBadge');
 // «toggle» llega tarde: si se redibuja entre medias (p. ej. al cargar las interacciones), se perdería lo recién abierto.
 sum.addEventListener('click',()=>{d.open?openFolds.delete(key):openFolds.add(key);});sum.append(conIcono(icon,el('span','foldTitle',title)),badge);
 const body=el('div','foldBody');d.append(sum,body);dest.append(d);
 return {body,set(n:number,alarm:boolean,text?:string){badge.className='foldBadge'+(alarm?' alarm':n?' info':' ok');badge.textContent=text||(n?String(n):'Sin avisos');if(alarm)conIcono('campana',badge);badge.title=alarm?'Hay avisos que revisar':'';}};
}
function addAlert(target,title,text){const row=el('div','alertLine');row.append(el('strong','',title),el('span','',text));target.append(row);}
function renderAll(){$('sendReview').hidden=!TACTIL||!medicines().length;$('sendReviewStatus').textContent='';renderReview();renderOrder();renderFractionWarnings();}
function prescriptionKey(m){return JSON.stringify([m.rawName,m.rawPauta,m.drugKey,m.strength,m.dose,m.route,m.interval,m.otherInterval,m.components]);}
const EDITABLES=['excluded','confirmed','manualOrder','schedule','extraSlot','avkText','verified48','timeSlots','slotTouched','slotAmounts','amountEdited','irregular','avkSlot','inhalerDevice','chamber','weekDay','monthDay','presentacion'];
function preserveEdits(previous,previousOrder,previousPpi){const old=new Map(),fresh=new Map();for(const m of previous){const k=prescriptionKey(m);if(!old.has(k))old.set(k,[]);old.get(k).push(m);}for(const m of medicines()){const k=prescriptionKey(m);if(!fresh.has(k))fresh.set(k,[]);fresh.get(k).push(m);}const idMap=new Map();for(const [k,newItems] of fresh){const oldItems=old.get(k);if(newItems.length!==1||oldItems?.length!==1)continue;const a=oldItems[0],b=newItems[0];for(const field of EDITABLES)if(a[field]!==undefined)b[field]=JSON.parse(JSON.stringify(a[field]));idMap.set(a.id,b.id);if(previousPpi.has(a.id))ppiDecisions.set(b.id,JSON.parse(JSON.stringify(previousPpi.get(a.id))));}const retained=previousOrder.map(x=>idMap.get(x)).filter(Boolean);const sorted=A.sort(medicines().map(x=>({...x,excluded:false})),$('sortSelect').value).map(x=>x.id);order=[...retained,...sorted.filter(x=>!retained.includes(x))];return retained.length;}
// Estado inicial de cada medicamento, antes de los cambios hechos en el apartado 2.
function prepararItems(l){for(const m of l)if(m.kind==='drug'){m.verified48='';m.slotAmounts=A.suggestedSchedule(m)||[0,0,0,0,0];m._choose48=false;m._confirmHalfPending=false;m.avkSlot=null;m.irregularOpen=false;m.editSlot=null;m.amountEdited=false;}return l;}
let textoLeido='',lineasIgnoradas=0;
// ---- Pasar el apartado 2 del móvil al ordenador ----
// Viaja el texto reconocido y solo lo que se ha cambiado sobre él; el ordenador lo vuelve a leer y aplica los cambios.
const REVISION='PC-REVISION-1\n',CAMPOS_REVISION=[...EDITABLES,'interval','otherInterval'];
function huella(l){let h=5381;for(const c of l.filter(x=>x.kind==='drug').map(prescriptionKey).join('|'))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36);}
function empaquetar():string{
 const base=prepararItems(A.parse(textoLeido).items),cambios={},firma=huella(base)+(aplicadas.length?'p':'');
 // Las polipíldoras puestas van detrás de los medicamentos leídos, en el mismo orden que en «items».
 base.push(...aplicadas.flatMap(a=>a.nuevos.map(crearNuevo)));
 base.forEach((b,i)=>{const m=items[i];if(!m||b.kind!=='drug')return;const d={};for(const f of CAMPOS_REVISION)if(m[f]!==undefined&&JSON.stringify(m[f])!==JSON.stringify(b[f]))d[f]=m[f];if(Object.keys(d).length)cambios[i]=d;});
 return REVISION+JSON.stringify({n:medicines().length,f:orderedReview().slice(0,3).map(m=>A.displayName(m).replace(/\s*\(.*/,'').slice(0,24)),h:firma,...(aplicadas.length?{p:aplicadas}:{}),t:textoLeido,c:cambios,o:orderedReview().map(m=>items.indexOf(m))});
}
/** Abre una revisión del móvil. Devuelve false si se cancela. */
function abrirRevision(texto:string,letra=''):boolean{
 let r:any;try{r=JSON.parse(texto.slice(REVISION.length));}catch(e){}
 if(typeof r?.t!=='string'){$('parseStatus').textContent='No se ha podido abrir la revisión del móvil.';return false;}
 if((items.length||$('rawInput').value.trim())&&!window.confirm('Ya hay un tratamiento en esta página. ¿Sustituirlo por el revisado en el móvil?'))return false;
 $('rawInput').value=r.t;reset();parse(false);
 if(huella(items)+(r.p?'p':'')!==r.h){$('reviewStatus').textContent='Atención: se ha cargado el tratamiento, pero no los cambios hechos en el móvil: recarga la página en los dos y vuelve a enviarlo.';return true;}
 for(const a of r.p||[])ponerAplicada(a);
 for(const [i,d] of Object.entries(r.c||{}) as [string,any][]){const m=items[Number(i)];if(m?.kind==='drug')for(const f of CAMPOS_REVISION)if(d[f]!==undefined)m[f]=d[f];}
 const ids=(r.o||[]).map(i=>items[i]).filter(m=>m?.kind==='drug').map(m=>m.id);order=[...ids,...order.filter(x=>!ids.includes(x))];
 renderAll();renderClinical();$('reviewStatus').textContent=(letra?letra+': cargado':'Cargado')+' tal como se revisó en el móvil.';return true;
}
function parse(preserve=false){if(!preserve){$('suspendOthers').setAttribute('aria-pressed','false');$('suspendOthers').textContent='+ Resto de su medicación suspendida';}const habia=aplicadas.length,prev=preserve===true?items.filter(x=>x.kind==='drug'&&!aplicadas.some(a=>a.nuevos.some(n=>n.id===x.id))):[],prevOrder=order.slice(),prevPpi=ppiDecisions;const raw=$('rawInput').value;if(!raw.trim()){$('parseStatus').textContent='Introduce un tratamiento.';return;}const result=A.parse(raw);if(result.blocked){reset();$('parseStatus').classList.add('bad');$('parseStatus').textContent='Posible dato identificativo detectado: anonimiza el texto antes de procesarlo.';return;}
 $('parseStatus').classList.remove('bad');items=result.items;aplicadas=[];ppiDecisions=new Map();prepararItems(items);textoLeido=raw;lineasIgnoradas=result.ignored||0;
 const meds=medicines(),others=items.filter(x=>x.kind!=='drug');const doubtful=meds.filter(m=>(m.captureNotes||[]).length).length;$('parseStatus').textContent=`Formato ${result.format}: ${meds.length} medicamentos y ${others.length} productos no farmacológicos.`+(doubtful?` ${doubtful} con dudas que revisar.`:'')+(result.ignored?` Se ${result.ignored===1?'ha ignorado 1 línea':'han ignorado '+result.ignored+' líneas'} con datos del paciente.`:'')+' Revisa el texto antes de copiar.';
 $('otherList').replaceChildren();$('additionalProducts').hidden=!others.length;$('otherCount').textContent=String(others.length);for(const other of others)$('otherList').append(el('span','other-chip',other.name));$('reviewStatus').textContent='';$('copyStatus').textContent='';if(preserve===true){const kept=preserveEdits(prev,prevOrder,prevPpi);renderAll();$('reviewStatus').textContent=kept+' prescripciones idénticas conservadas. Revisa las nuevas, modificadas o duplicadas.'+(habia?' Las polipíldoras puestas se han quitado: vuelve a ponerlas si siguen valiendo.':'');}else{generatedOutput='';$('outputText').value='';chooseSort();}renderClinical();collapseInput(meds.length>0);}
function reset(){$('sendReview').hidden=true;$('sendReviewStatus').textContent='';$('suspendOthers').setAttribute('aria-pressed','false');$('suspendOthers').textContent='+ Resto de su medicación suspendida';items=[];order=[];aplicadas=[];ppiDecisions=new Map();despreDescartados.clear();despreCopia.clear();despreCerrados.clear();$('medList').replaceChildren(el('p','muted','Introduce un tratamiento para empezar.'));$('medCount').replaceChildren();$('otherList').replaceChildren();$('additionalProducts').hidden=true;$('outputText').value='';generatedOutput='';$('manualEditWarning').hidden=true;$('clinicalReview').replaceChildren(el('p','muted','Reconoce un tratamiento para consultar las comprobaciones disponibles.'));$('optimizationReview').replaceChildren();$('copyStatus').textContent='';$('reviewStatus').textContent='';$('parseStatus').textContent='';collapseInput(false);}
async function copy(){if(orderedCopy().some(m=>m.prnSuggested&&m.interval==='other')&&!window.confirm('Hay analgésicos agudos sugeridos a demanda. Confirma que has revisado la pauta antes de copiar.'))return;const txt=$('outputText').value;if(!txt.trim()){$('copyStatus').textContent='No hay medicamentos para copiar.';return;}try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(txt);else{$('outputText').focus();$('outputText').select();if(!document.execCommand('copy'))throw Error('no disponible');}$('copyStatus').textContent='Texto copiado. Los productos sanitarios y los espesantes no se incluyen.';}catch(e){$('outputText').focus();$('outputText').select();$('copyStatus').textContent='Selecciona el texto y pulsa Ctrl+C.';}}
// Las marcas ampliadas llegan sin bloquear la página: si se pulsa antes, se espera (como mucho 4 s; sin ellas también funciona).
function conMarcas(f:()=>void){if((window as any).PCTreatmentBrands)return f();const sc=document.querySelector('script[src*="tratamientos_marcas"]');let hecho=false;const ya=()=>{if(!hecho){hecho=true;f();}};if(!sc)return ya();sc.addEventListener('load',ya);sc.addEventListener('error',ya);setTimeout(ya,4000);}
$('parseButton').addEventListener('click',()=>conMarcas(()=>parse(false)));$('updateSameTreatment').addEventListener('click',()=>{if(items.length&&confirm('¿Confirmas que es el mismo paciente? Solo se conservarán decisiones de prescripciones idénticas y no duplicadas.'))parse(true);else if(!items.length)parse(false);});
// Foto de cajas o listas (solo con la sesión del área privada iniciada). El lector se carga al pulsar.
function conSesion(){for(const [a,k,fija] of [[sessionStorage,'miportal.session.v67',false],[localStorage,'miportal.rememberedSession.v72',true]] as [Storage,string,boolean][]){try{const x=JSON.parse(a.getItem(k)||'null');if(x?.token&&(fija?(x.rememberUntil||x.expiry)>Date.now():x.expiry>Date.now()&&Date.now()-x.idle<900000))return true;}catch(e){}}return false;}
let fotos:Promise<any>|null=null;
function cargarFotos(){return fotos=fotos||new Promise((ok,mal)=>{const t=($('fotosDiferidas') as unknown as HTMLTemplateElement).content,n=document.createElement('script');n.src=t.querySelector('script')!.getAttribute('src')!;n.onload=()=>ok((window as any).PCFotos);n.onerror=()=>{fotos=null;mal(Error('sin conexión'));};document.head.append(n);});}
function usarLectura(texto:string,letra=''){if(texto.startsWith(REVISION))return abrirRevision(texto,letra);const r=$('rawInput');r.value=(r.value.trim()?r.value.trimEnd()+'\n':'')+texto;parse(false);}
// En el ordenador, con sesión: avisa si hay una lectura enviada desde el móvil.
let mirando=false;
function mirarBandeja(){if(mirando||TACTIL||!conSesion())return;mirando=true;cargarFotos().then(f=>f.vigilar($('mobileInbox'),usarLectura)).catch(()=>{mirando=false;});}
document.addEventListener('DOMContentLoaded',mirarBandeja);document.addEventListener('pc-sesion',mirarBandeja);
// Sin sesión, el recuadro de cuenta.js deja entrar aquí mismo y, si se entra, se sigue con lo que se había pulsado.
async function pedirSesion(motivo:string):Promise<boolean>{const c=(window as any).PCCuenta;if(!c){location.href='acceso.html';return false;}return c.entrar(motivo);}
$('sendReview').addEventListener('click',async()=>{
 const st=$('sendReviewStatus'),b=$('sendReview');if(!conSesion()&&!await pedirSesion('Para enviarlo al ordenador, entra con la misma cuenta en los dos.'))return;
 b.disabled=true;st.textContent='Enviando…';
 try{
  const f=await cargarFotos(),texto=empaquetar();
  if(lineasIgnoradas||f.esPersonal(textoLeido)||medicines().some(m=>f.esPersonal(m.irregular?.text||'')))throw Error('El texto parece llevar datos de una persona. Quítalos con «Editar texto pegado» y vuelve a reconocerlo antes de enviar.');
  const letra=await f.enviar(texto);st.replaceChildren(el('strong','','Enviado como '+letra+' ✓'),' En el ordenador, abre esta página con tu cuenta y pulsa «Cargar» en la fila '+letra+'. Se borra al cargarlo o a las 8 horas. ',
   button('Empezar con otro paciente',()=>{$('rawInput').value='';reset();$('introduccion').scrollIntoView({block:'center'});},'quiet'));
 }catch(e){st.textContent=e.message==='sin conexión'?'No hay conexión.':e.message;}
 b.disabled=false;
});
$('photoButton').addEventListener('click',async()=>{const st=$('parseStatus');if(!conSesion()&&!await pedirSesion('Para leer fotos hace falta tu cuenta.'))return;
 try{(await cargarFotos()).abrir(usarLectura);}catch(e){st.textContent='No se ha podido abrir el lector de fotos. Comprueba la conexión.';}});
$('clearButton').addEventListener('click',()=>{$('rawInput').value='';reset();});
// Tras reconocer, el cuadro de texto pegado se pliega a una línea para dejar sitio a la revisión.
function collapseInput(on){const lines=$('rawInput').value.split(/\n/).filter(x=>x.trim()).length;$('inputBody').hidden=on;$('inputSummary').hidden=!on;$('inputSummaryText').textContent='Texto pegado: '+lines+(lines===1?' línea':' líneas');}
$('editInput').addEventListener('click',()=>{collapseInput(false);$('rawInput').focus();});
$('sortSelect').addEventListener('change',chooseSort);
$('resetOrder').addEventListener('click',chooseSort);
$('suspendOthers').addEventListener('click',()=>{if(!orderedCopy().length)return;const b=$('suspendOthers'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.textContent=(on?'− ':'+ ')+'Resto de su medicación suspendida';const t=$('outputText'),suffix='Resto de su medicación suspendida.';t.value=t.value.replace(/(?:\n\s*)?Resto de su medicación suspendida\.\s*$/,'').trimEnd()+(on?'\n\n'+suffix:'');generatedOutput=exportFinal();$('manualEditWarning').hidden=t.value===generatedOutput;});
// Nombres en la copia (se recuerda en este navegador).
try{const v=localStorage.getItem('pc_tratamientos_nombres');if(v){$('nameMode').value=v==='generic'||v==='brandOnly'?v:'brand';}}catch(e){}
A.setNameMode($('nameMode').value);
$('nameMode').addEventListener('change',()=>{A.setNameMode($('nameMode').value);try{localStorage.setItem('pc_tratamientos_nombres',$('nameMode').value);}catch(e){}renderAll();});
$('copyMode').addEventListener('change',()=>{ $('foodNotesControl').hidden=$('copyMode').value!=='patient';renderOrder();});
$('includeFoodNotes').addEventListener('change',()=>renderOrder());$('includeInhalerNotes').addEventListener('change',()=>renderOrder());
$('clearSchedules').addEventListener('click',clearSchedules);
$('includeSupplements').addEventListener('change',()=>{renderOrder();$('supplementOptions').hidden=!$('includeSupplements').checked;});
$('supplementTiming').addEventListener('change',renderOrder);
$('copyButton').addEventListener('click',copy);
$('regenerateText').addEventListener('click',()=>{renderOrder(true);$('copyStatus').textContent='Texto regenerado desde el tratamiento revisado.';});
$('outputText').addEventListener('input',()=>{$('manualEditWarning').hidden=$('outputText').value===generatedOutput;});
// Opciones del apartado 3 a la vista: cada <select class="segSource"> se muestra como botones
// (el select sigue existiendo, oculto, y es el que guarda el valor).
function segmentar(sel:HTMLSelectElement){
 const group=el('div','segGroup');group.setAttribute('role','group');
 const pintar=()=>{for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.value===sel.value));};
 for(const o of Array.from(sel.options)){
  const b=button(o.textContent,()=>{if(sel.value===o.value)return;sel.value=o.value;sel.dispatchEvent(new Event('change'));pintar();},'segBtn');
  b.dataset.value=o.value;group.append(b);
 }
 sel.hidden=true;sel.after(group);sel.addEventListener('change',pintar);pintar();
}
for(const s of Array.from(document.querySelectorAll('select.segSource')))segmentar(s as HTMLSelectElement);
export {};
