(()=>{'use strict';
// Carga en dos tiempos: la lista se pinta con el índice ligero (vademecum_indice.js) y las
// fichas completas llegan después con vademecum_datos.js, que se pide desde aquí (está en
// <template id="vadeDatos"> para que no compita con la app al descargar). Hasta entonces show() espera.
let D=window.VADE_DRUGS||window.VADE_INDICE||[],completo=!!window.VADE_DRUGS,pendiente=null;const $=id=>document.getElementById(id),fmt=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:3}),norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let current='';let lastCopy='';const favKey='vademecum_favoritos_v1';let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem(favKey)||'[]').filter(x=>typeof x==='string'))}catch(_){favorites=new Set()}let onlyFavorites=false;function saveFaves(){if(window.PCPreferencias){window.PCPreferencias.guardar('vademecum',[...favorites]);return}try{localStorage.setItem(favKey,JSON.stringify([...favorites]))}catch(_){}}document.addEventListener('pc-preferencias',()=>{const n=(window.PCPreferencias.leer('vademecum')||[]).filter(x=>typeof x==='string');if(n.length===favorites.size&&n.every(x=>favorites.has(x)))return;favorites=new Set(n);renderList();inicioFavoritos();if(current)refreshDetailStar()});function toggleFav(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);saveFaves();renderList();inicioFavoritos();if(current===id)refreshDetailStar()}function makeStar(id){const b=element('button','starBtn'+(favorites.has(id)?' isFav':''),favorites.has(id)?'★':'☆');b.type='button';b.title=favorites.has(id)?'Quitar de favoritos':'Añadir a favoritos';b.setAttribute('aria-label',(favorites.has(id)?'Quitar de favoritos: ':'Añadir a favoritos: ')+(D.find(x=>x.id===id)?.name||id));b.setAttribute('aria-pressed',String(favorites.has(id)));b.onclick=(ev)=>{ev.stopPropagation();toggleFav(id)};return b}function refreshDetailStar(){const target=document.getElementById('detailStar');if(target){const fresh=makeStar(current);fresh.id='detailStar';target.replaceWith(fresh)}}
const element=(tag,cl,t)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(t!==undefined)e.textContent=t;return e};
for(const g of [...new Set(D.map(d=>d.group))].sort((a,b)=>a.localeCompare(b,'es'))){let o=document.createElement('option');o.value=g;o.textContent=g;$('drugGroup').append(o)}
const movil=()=>window.matchMedia('(max-width:800px)').matches;let scrollLista=0;
function modoFicha(on){const b=document.body;if(on===b.classList.contains('vadeFicha'))return;b.classList.toggle('vadeFicha',on);if(!movil())return;if(on){scrollTo(0,0)}else requestAnimationFrame(()=>scrollTo(0,scrollLista))}
function volverLista(){if(history.state&&history.state.vadeFicha){history.back();return}history.replaceState(null,'',location.pathname+location.search);current='';modoFicha(false)}
const PAGINAS_PROPIAS=[
{href:'hbpm.html',nombre:'HBPM',texto:'Enoxaparina, bemiparina, tinzaparina y dalteparina: página propia →',ids:['enoxaparina','bemiparina','tinzaparina','dalteparina'],busca:/^(hbpm|heparina|enox|bemip|tinza|dalte|clexan|hibor|innohe|fragmi)/},
{href:'acod.html',nombre:'ACOD',texto:'Apixabán, rivaroxabán, edoxabán y dabigatrán: página propia →',ids:['apixaban','rivaroxaban','edoxaban','dabigatran'],busca:/^(acod|doac|anticoagulante|apixa|rivarox|edoxa|dabig|eliquis|xarelto|lixiana|pradaxa)/}
];
function renderList(){const raw=$('drugSearch').value.trim(),term=norm(raw),gr=$('drugGroup').value,st=$('drugStatus').value;document.querySelectorAll('.filtroChips [data-estado]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.estado===st)));$('drugGroup').classList.toggle('on',!!gr);const B=window.VadeBuscar;const base=D.filter(d=>(!gr||d.group===gr)&&(!st||(st==='ready'?d.reviewed:!d.reviewed))&&(!onlyFavorites||favorites.has(d.id)));
// Con texto: VadeBuscar.buscar filtra, ordena por relevancia (nombre > siglas/marca > grupo > indicación) y tolera erratas si no hay nada exacto.
const res=term&&B&&B.buscar?B.buscar(base,raw):base.filter(d=>!term||norm([d.name,d.brand,d.group,d.indication].join(' ')).includes(term)).map(d=>({d,motivo:'',aproximado:false})).sort((a,b)=>a.d.name.localeCompare(b.d.name,'es',{sensitivity:'base'}));
const aprox=res.length&&res[0].aproximado;$('drugCount').textContent=aprox?'Sin coincidencias exactas. ¿Querías decir…? ('+res.length+')':res.length+' de '+D.length+' medicamentos';const host=$('drugList');host.replaceChildren();
const marcar=(texto)=>{const t=norm(raw);const k=t&&!aprox?norm(texto).indexOf(t):-1;const strong=element('strong','');if(k<0||t.length<2){strong.textContent=texto;return strong}strong.append(texto.slice(0,k),element('mark','',texto.slice(k,k+t.length)),texto.slice(k+t.length));return strong};
// HBPM y ACOD tienen página propia (hbpm.html, acod.html): el buscador lleva a ella.
const propias=term?PAGINAS_PROPIAS.filter(x=>x.busca.test(term)):[];for(const x of propias){const row=element('div','drugRow');const a=element('a','drugBtn');a.href=x.href;a.append(element('strong','',x.nombre),element('small','',x.texto));row.append(a);host.append(row)}
for(const {d,motivo} of res){const row=element('div','drugRow');const btn=element('button','drugBtn'+(d.id===current?' active':''));btn.type='button';const name=marcar(d.name);if(d.sigla)name.append(element('span','sigla',' – '+d.sigla));if(d.reviewed)name.append(element('span','dot','●'));btn.append(name,element('small','',d.brand+(d.reviewed?'':' · Ficha en revisión')));if(motivo&&norm(motivo)!==term)btn.append(element('small','searchReason','Coincide: '+motivo));btn.onclick=()=>{if(!document.body.classList.contains('vadeFicha'))scrollLista=scrollY;show(d.id,true)};row.append(btn,makeStar(d.id));host.append(row)}if(!res.length&&!propias.length)host.append(element('p','blank','Sin coincidencias.'))}
/* Pantalla de inicio: protocolos y fichas favoritas. En el móvil no se ve (la lista ocupa la pantalla). */
const PROTOCOLOS=[['comparador','Vasoactivos','Comparador de perfusiones'],['transicion-oral','Emergencias HTA','Objetivos, IV y paso a vía oral'],['protocolo-diuresis','Descongestión','Resistencia a diuréticos'],['estatus-epileptico','Estatus epiléptico','Tratamiento por fases']];
function emptyDetail(){const b=element('div','emptyDetail inicioFichas'),p=element('div','inicioTarjetas');for(const [id,t,x] of PROTOCOLOS){const a=element('a');a.href='#'+id;a.append(element('b','',t),element('span','',x));p.append(a)}const f=element('div');f.id='inicioFavoritos';b.append(element('h2','','Elige un medicamento de la lista'),element('p','','También puedes buscar por marca, siglas o situación.'),element('h3','','Protocolos'),p,element('h3','','Tus fichas favoritas'),f);$('drugDetail').replaceChildren(b);inicioFavoritos()}
function inicioFavoritos(){const f=$('inicioFavoritos');if(!f)return;const l=D.filter(d=>favorites.has(d.id));if(!l.length){f.className='';f.replaceChildren(element('p','','Pulsa la estrella de un medicamento en la lista y lo tendrás aquí.'));return}f.className='inicioPastillas';f.replaceChildren(...l.map(d=>{const a=element('a','',d.name);a.href='#'+d.id;return a}))}
// v35 · Fichas de perfusión de consulta rápida.
function specialDisclosure(title,content,cls=''){
  const wrap=element('details','specialDisclosure '+cls);
  wrap.append(element('summary','',title));
  const body=element('div','specialDisclosureBody');
  if(typeof content==='string')body.append(element('p','',content));
  else if(content)body.append(content);
  wrap.append(body);return wrap;
}
function specialSources(d){
  const content=element('div','sourceLinks');
  for(const [label,url] of d.sources||[]){
    const a=element('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';content.append(a);
  }
  if(!(d.sources||[]).length)content.append(element('p','','Sin fuentes verificadas.'));
  if(d.sourcesNotes)content.append(element('p','sourceNote',d.sourcesNotes));
  if(d.reviewSupplement)content.append(element('p','sourceNote',d.reviewSupplement));
  if(d.id==='solinitrina_fuerte')content.append(element('p','sourceNote','La dilución predeterminada de 200 µg/ml corresponde a la preparación local indicada como validada. La ficha técnica propone la alternativa de 100 µg/ml.'));
  return specialDisclosure('Fuentes bibliográficas',content,'sourcesDisclosure');
}
// Noradrenalina B. Braun · base/bitartrato · volumen final libre según preparación real.
// No hay dilución hospitalaria predeterminada: requiere consignar un volumen final explícito.
// V38 · componentes clínicos específicos y tablas seleccionables.
function createDoseCards(d){
 const items=[];for(const item of d.special.cards||[]){if(item.choices){for(const c of item.choices)if(esPautaCompleja(c.copy))items.push({label:item.title+' · '+c.label,copy:c.copy})}else if(item.copy&&esPautaCompleja(item.copy))items.push({label:item.title,copy:item.copy})}
 return botonesPauta(items);
}
// Pautas fijas (perfusiones continuas o intermitentes): un ⧉ junto a la propia línea del recuadro
// «Dosis», sin repetir su texto en botones aparte. Si una pauta no se localiza en el texto, su botón
// va al final del recuadro con su nombre. Al pulsar se copia y la línea copiada aparece debajo.
function tokensPauta(copy){
 const t=String(copy||''),rate=t.match(/\((\d[\d.,]*\s*(?:µg|mg|g|mmol|UI)\/h)\)/),amount=t.match(/(\d[\d.,]*)\s*(mg|g|mmol|µg|mEq|UI)\b/),time=t.match(/\b(?:en|durante)\s+(\d[\d.,]*(?:[–-]\d[\d.,]*)?\s*(?:min|h))\b/);
 return {rate:rate&&rate[1],amount:amount&&amount[1]+' '+amount[2],time:time&&time[1]};
}
function insertarTrasTexto(li,desde,token,nodo){
 const texto=li.textContent,ini=texto.indexOf(token,desde);if(ini<0)return false;let fin=ini+token.length,pos=0;
 const w=document.createTreeWalker(li,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const len=n.nodeValue.length;if(fin<=pos+len){const resto=n.splitText(fin-pos);resto.parentNode.insertBefore(nodo,resto);return true}pos+=len}
 return false;
}
function botonCopiaDosis(it,texto){
 const b=element('button','copiaDosis',texto||'⧉');b.type='button';b.title='Copiar: '+it.label;b.setAttribute('aria-label','Copiar pauta: '+it.label);
 b.onclick=()=>{ponerPauta(it.copy);const c=pautaCorta(it.copy).texto;if(c)copyClinical(c,b)};return b;
}
function botonesPauta(items){
 if(!items.length)return null;
 const panel=document.querySelector('#drugDetail .dosePanel');const usados=new Set(),resto=[];
 for(const it of items){
  const k=tokensPauta(it.copy);let hecho=false;
  if(panel)for(const li of panel.querySelectorAll('li')){
   const tx=li.textContent;
   if(k.rate&&tx.includes(k.rate)&&!usados.has(li.textContent+'|'+k.rate)){hecho=insertarTrasTexto(li,0,k.rate,botonCopiaDosis(it));if(hecho){usados.add(tx+'|'+k.rate);break}}
   if(k.amount&&k.time){const a=tx.indexOf(k.amount);if(a>=0&&tx.indexOf(k.time,a)>=0&&!usados.has(tx+'|'+k.time)){hecho=insertarTrasTexto(li,a,k.time,botonCopiaDosis(it));if(hecho){usados.add(li.textContent+'|'+k.time);break}}}
  }
  if(!hecho)resto.push(it);
 }
 if(panel&&items.length>resto.length&&!panel.querySelector('.copiaDosisNota'))panel.append(element('p','copiaDosisNota','⧉ copia esa perfusión en una línea, con su ritmo.'));
 if(!resto.length)return null;
 const host=element('div','pautaBotones');
 for(const it of resto)host.append(botonCopiaDosis(it,'⧉ '+it.label));
 if(panel){panel.append(host);return null}
 return host;
}
function makeTable(headings){const wrap=element('div','specialTableScroll'),table=element('table','specialTable');const thead=document.createElement('thead'),tr=document.createElement('tr');for(const h of headings){const th=document.createElement('th');th.scope='col';th.textContent=h;tr.append(th)}thead.append(tr);table.append(thead);const body=document.createElement('tbody');table.append(body);wrap.append(table);return {wrap,table,body}}
function addTableChoice(td,label,onClick,aria){const b=element('button','cellChoice',label);b.type='button';b.setAttribute('aria-label',aria||label);b.onclick=()=>onClick(b);td.append(b);return b}
function selectCell(table,btn){desmarcarPautas();table.querySelectorAll('.cellChoice.chosen').forEach(x=>x.classList.remove('chosen'));btn.classList.add('chosen')}
function v38Info(parent,text,cls='small'){parent.append(element('p',cls,text))}

function createLevosimendan(d){
 const host=element('section','specialInfusion levoProgram');host.append(element('h3','specialTitle','Preparación de la perfusión'),element('div','selectedPreparation'));
 const prep=host.querySelector('.selectedPreparation');prep.append(element('strong','','12,5 mg (5 ml) en 250 ml finales de SG 5 %'),element('span','selectedConcentration','50 µg/ml'),element('p','small','Una única concentración. Si se requieren dos viales, 25 mg (10 ml) en 500 ml finales: también 50 µg/ml.'));
 const controls=element('div','weightControls'),lab=element('label','','Peso del paciente (kg)'),weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.value='70';lab.append(weight);controls.append(lab);host.append(controls);
 const panel=element('div','v38SelectedPlan'),loadChoose=element('div','v38DoseChoices'),maintChoose=element('div','v38DoseChoices');
 let load=0,rate=0.1;panel.append(element('b','','Pauta seleccionada'),element('p','small','Dosis de carga (10 min)'));
 for(const opt of [0,6,12]){const b=element('button','preparationButton',opt===0?'Sin carga':opt+' µg/kg');b.type='button';b.onclick=()=>{load=opt;render()};b.dataset.value=String(opt);loadChoose.append(b)}panel.append(loadChoose,element('p','small','Mantenimiento (24 h)'));
 for(const opt of [0.05,0.1,0.2]){const b=element('button','preparationButton',es(opt)+' µg/kg/min');b.type='button';b.dataset.value=String(opt);b.onclick=()=>{rate=opt;render()};maintChoose.append(b)}panel.append(maintChoose);
 const result=element('div','selectedPreparation'),warning=element('div','v38BagWarning'),copy=copyButton('Copiar',()=>makeOrder());panel.append(result,warning,copy);host.append(panel);
 const area=element('div','infusionTableArea');host.append(area);
 function totalMg(w){return w*load/1000+w*rate*60*24/1000}
 function makeOrder(){const w=Number(weight.value);if(!(w>=20&&w<=250))return '';const t=totalMg(w),mg=t>12.5?25:12.5,vol=t>12.5?500:250;if(t>25)return ''; 
  return `Levosimendán: ${es(mg)} mg en ${es(vol)} ml finales de SG 5 % (50 µg/ml). ${load>0?'Carga '+es(load)+' µg/kg ('+es(load*w/1000)+' mg) durante 10 min a '+ritmo(load*w*6/50)+' ml/h; ':'Sin dosis de carga; '}mantenimiento ${es(rate)} µg/kg/min a ${ritmo(rate*w*60/50)} ml/h durante 24 h para ${es(w)} kg. Requiere ${es(t)} mg en total (${es(t*20)} ml). ${t>25?'La cantidad supera 25 mg; preparar una bolsa adicional y verificar estabilidad.':''}`;
 }
 function render(){const w=Number(weight.value),valid=w>=20&&w<=250;copy.disabled=!valid;
  [...loadChoose.children].forEach(b=>{const on=Number(b.dataset.value)===load;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  [...maintChoose.children].forEach(b=>{const on=Number(b.dataset.value)===rate;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  if(!valid){result.textContent='Indica un peso entre 20 y 250 kg.';warning.textContent='';return}
  const t=totalMg(w),vol=t*20,bag=t<=12.5?250:500,vials=t<=12.5?1:t<=25?2:Math.ceil(t/12.5);copy.disabled=t>25;result.replaceChildren();result.append(element('strong','',`Carga: ${load?' '+es(load*w/1000)+' mg a '+ritmo(load*w*6/50)+' ml/h durante 10 min':'sin carga'} · Mantenimiento: ${ritmo(rate*w*60/50)} ml/h`),element('p','small',`Total estimado 24 h + carga: ${es(t)} mg (${es(vol)} ml a 50 µg/ml).`));
  warning.replaceChildren();if(t>25)warning.append(element('b','','Necesitas más de dos viales'),element('p','','Planificar '+vials+' viales, con preparaciones adicionales a 50 µg/ml, de acuerdo con estabilidad y protocolo local.'));else if(t>12.5)warning.append(element('b','','Se necesitan dos viales: cambiar a 25 mg en 500 ml finales de SG 5 %.'),element('p','','La concentración se mantiene en 50 µg/ml, por lo que no cambian las velocidades.'));else warning.append(element('p','','Un vial de 12,5 mg en 250 ml es suficiente para la pauta calculada.'));
  area.replaceChildren();area.append(element('h4','','Tabla de carga · 10 minutos'),element('p','specialUnitLabel','Pulsar una celda selecciona la dosis de carga · velocidades en ml/h'));
  const weights=[...new Set([60,70,80,90,100,w])].sort((a,b)=>a-b);
  const ltab=makeTable(['Peso','6 µg/kg','12 µg/kg']);for(const wt of weights){const tr=document.createElement('tr'),th=document.createElement('th');th.textContent=es(wt)+' kg';tr.append(th);for(const n of [6,12]){const td=document.createElement('td');addTableChoice(td,ritmo(n*wt*6/50),()=>{weight.value=String(wt);load=n;render()},`Carga ${n} µg/kg en 10 minutos para ${wt} kg`);tr.append(td)}ltab.body.append(tr)}area.append(ltab.wrap);
  area.append(element('h4','','Tabla de mantenimiento · 24 horas'),element('p','specialUnitLabel','Dosis en µg/kg/min; resultados en ml/h, misma concentración 50 µg/ml'));
  const tab=makeTable(['Peso','0,05','0,1','0,2']);for(const wt of weights){const tr=document.createElement('tr'),th=document.createElement('th');th.textContent=es(wt)+' kg';tr.append(th);for(const n of [0.05,0.1,0.2]){const td=document.createElement('td');addTableChoice(td,ritmo(n*wt*60/50),()=>{weight.value=String(wt);rate=n;render()},`Mantenimiento ${es(n)} µg/kg/min para ${wt} kg`);tr.append(td)}tab.body.append(tr)}area.append(tab.wrap);
 }
 weight.oninput=render;render();
 v38Info(host,'Reevaluar hemodinámica a los 30–60 min y tras ajustes: hipotensión o taquicardia → reducir a 0,05 µg/kg/min o suspender; si bien tolerado y precisa mayor efecto → hasta 0,2. Duración de mantenimiento: 24 h.');
 return host;
}
function createEsmolol(d){
 const host=element('section','specialInfusion esmololProgram');host.append(element('h3','specialTitle','Administración y velocidades de perfusión'));
 const prep=element('div','selectedPreparation');prep.append(element('strong','','Brevibloc, solución lista para perfusión · 2.500 mg/250 ml'),element('span','selectedConcentration','10 mg/ml'),element('p','small','No confundir con el concentrado de 2.500 mg que debe diluirse.'));host.append(prep);
 const controls=element('div','weightControls'),lab=element('label','','Peso del paciente (kg)'),input=element('input','control');input.type='number';input.min='20';input.max='250';input.value='70';input.step='0.1';lab.append(input);controls.append(lab);host.append(controls);
 const load=element('div','esmololBlock'),maint=element('div','esmololBlock');host.append(load,maint);
 load.append(element('h4','','Carga opcional · 500 µg/kg durante 1 minuto'));
 const loadResult=element('div','selectedPreparation esmololResult');
 load.append(loadResult);pautaPosible();
 maint.append(element('h4','','Perfusión de mantenimiento'),element('p','specialUnitLabel','Dosis en µg/kg/min · Velocidad en ml/h · Concentración 10 mg/ml'));
 const doses=[25,50,100,150,200,250,300];
 const table=makeTable(['Peso',...doses.map(n=>String(n)+(n>200?' *':''))]);maint.append(table.wrap,element('p','small','* 250–300 µg/kg/min: únicamente para indicaciones hipertensivas seleccionadas bajo protocolo; no son dosis habituales de control de frecuencia.'));
 const maintResult=element('div','selectedPreparation esmololResult');maint.append(maintResult);
 let selectedDose=50;
 function render(){const w=Number(input.value),ok=input.value.trim()!==''&&w>=20&&w<=250;if(ok)ponerPauta(`Esmolol 2.500 mg en 250 ml (10 mg/ml) IV a ${ritmo(selectedDose*w*.006)} ml/h (${es(selectedDose)} µg/kg/min, ${es(w)} kg).`,selectedDose>200?['Dosis alta reservada a indicaciones hipertensivas específicas.']:[]);else if(pautaActual)pautaActual.limpiar();
  loadResult.textContent=ok?`Dosis: ${es(w*.5)} mg · Volumen: ${es(w*.05)} ml (10 mg/ml)`:'Introduce un peso entre 20 y 250 kg.';
  table.body.replaceChildren();maintResult.textContent=ok?`Mantenimiento: ${es(selectedDose)} µg/kg/min → ${ritmo(selectedDose*w*.006)} ml/h`:'Introduce un peso válido.';
  if(!ok)return;
  const tr=table.body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=es(w)+' kg';tr.append(th);
  for(const n of doses){const td=tr.insertCell(),b=addTableChoice(td,ritmo(n*w*.006),()=>{selectedDose=n;render()},`${n} µg/kg/min para ${es(w)} kg`);if(n===selectedDose)b.classList.add('chosen')}
 }
 input.addEventListener('input',render);render();return host;
}
function createFurosemide(d){
 const host=element('section','specialInfusion furosemideProgram');host.append(element('h3','specialTitle','Perfusión continua'));
 const panel=element('div','selectedPreparation');panel.append(element('strong','','Furosemida 250 mg en 250 ml finales de SF 0,9 %'),element('span','selectedConcentration','1 mg/ml'),element('p','small','Perfusión mediante bomba; la presentación 250 mg/25 ml no se administra en bolo IV.'));host.append(panel);
 const choice=selectedOrderBox(),tbl=makeTable(['Dosis (mg/h)','Velocidad (ml/h)']);for(const mg of [5,10,15,20,30,40]){const tr=document.createElement('tr'),th=document.createElement('th');th.textContent=mg+' mg/h';tr.append(th);const td=document.createElement('td');addTableChoice(td,mg.toString(),b=>{selectCell(tbl.table,b);choice.setOrder(`Furosemida 250 mg en 250 ml finales de SF 0,9 % (1 mg/ml), perfusión IV a ${mg} ml/h (${mg} mg/h).`)});tr.append(td);tbl.body.append(tr)}host.append(tbl.wrap,choice);
 return host;
}
function createNoradrenalineInfusion(d){
 const adapted={...d,special:{kind:'weight',decimals:2,doses:[.02,.05,.1,.2,.3,.5,.75,1],preparations:[[10,100],[20,100],[10,250],[20,250],[40,500]].map(([mg,ml])=>({amountMg:mg,volumeMl:ml,label:`${mg} mg / ${ml} ml`,name:`${mg} mg en ${ml} ml finales de SG 5 %`,detail:`${mg/5} ampollas de 5 mg/10 ml + ${ml-mg*2} ml de SG 5 %.`}))}};
 return createSpecialInfusion(adapted);
}

// SSH para IC resistente: una preparación conjunta, con selección explícita de natremia y dosis.
function createSSHProgram(){
 const host=element('section','specialInfusion sshProgram');host.append(element('h3','specialTitle','SSH + furosemida · 100 ml de SSF 0,9 %'));
 const rows=[{range:'≤125',amp:'2 y 1/2',volume:25,meq:86,ref:'4,6 %',percent:'4,72 %'},{range:'>125–135',amp:'1 y 1/2',volume:15,meq:51,ref:'3,5 %',percent:'3,39 %'},{range:'>135–145',amp:'3/4',volume:7.5,meq:26,ref:'2,4 %',percent:'2,23 %'},{range:'>145',amp:'1/4',volume:2.5,meq:9,ref:'1,4 %',percent:'1,37 %'}];
 let row=null,furo=null;
 const table=makeTable(['Na (mEq/l)','SSH · SEMI','NaCl 20 %','SSH preparado']);
 const buttons=[];
 for(const item of rows){const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=item.range;tr.append(th);const td=tr.insertCell(),b=addTableChoice(td,item.ref,()=>{row=item;render()},'Na '+item.range+' mEq/l · SSH '+item.ref);buttons.push([item,b]);tr.insertCell().textContent=item.amp+' amp. ('+es(item.volume)+' ml)';tr.insertCell().textContent=item.percent;table.body.append(tr)}
 host.append(table.wrap,element('p','small','Concentraciones antes de añadir furosemida. NaCl 20 %: ampollas de 10 ml; los mEq de la pauta son los añadidos, sin contar el SSF. Adaptación de menor carga de sodio que los 150 ml de la SEMI.'));
 const controls=element('div','sshSelector');controls.append(element('b','','Furosemida IV por administración'));const fuPanel=element('div','preparationOptions'),fuButtons=[];
 for(const amount of [125,250,500]){const b=element('button','preparationButton',amount+' mg');b.type='button';b.onclick=()=>{furo=amount;render()};fuPanel.append(b);fuButtons.push([amount,b])}controls.append(fuPanel);host.append(controls);
 const chosen=element('div','selectedPreparation'),order=element('div','v51Order');chosen.append(order);host.append(chosen);pautaPosible();
 const warning=element('p','warn','Precaución: estas velocidades superan 4 mg/min de furosemida IV (ficha técnica). Mayor riesgo de ototoxicidad en insuficiencia renal, hipoalbuminemia o asociación con otros ototóxicos; en insuficiencia renal grave (creatinina >5 mg/dl), el límite indicado es 2,5 mg/min. La seguridad auditiva no se evaluó específicamente en estos ensayos.');host.append(warning);
 const finalConcentration=element('p','small','');host.append(finalConcentration);
 const contextual=element('p','small','');host.append(contextual);
 function render(){
  for(const [item,b] of buttons){b.classList.toggle('chosen',item===row);b.setAttribute('aria-pressed',String(item===row))}
  for(const [n,b] of fuButtons){b.classList.toggle('active',n===furo);b.setAttribute('aria-pressed',String(n===furo))}
  const duration=furo===500?60:30;
  const text=row&&furo?`100 ml SSF + NaCl 20 % ${row.amp} amp (${row.meq} mEq) + furosemida ${furo} mg IV en ${duration} min cada 12 h.`:'';
  order.textContent=text?'100 ml de SSF + '+row.amp+' ampollas de NaCl 20 % ('+row.meq+' mEq) + '+furo+' mg de furosemida, en '+duration+' minutos cada 12 horas.':'Selecciona natremia y dosis de furosemida.';if(text)ponerPauta(text);else if(pautaActual)pautaActual.limpiar();
  if(row&&furo){const ml=100+row.volume+furo/10,percent=(.9+row.volume*.2)*100/ml;finalConcentration.textContent='NaCl final aproximado: '+es(percent)+' % en '+es(ml)+' ml (furosemida 10 mg/ml; sin contar su contenido en sodio). Referencia SEMI: '+row.ref+'.'}else finalConcentration.textContent='';finalConcentration.hidden=!(row&&furo);
  contextual.textContent=[row===rows[3]?'Hipernatremia: valorar individualmente si procede administrar SSH.':'',furo===500?'500 mg por administración: pauta excepcional de descongestión intensiva.':''].filter(Boolean).join(' ');contextual.hidden=!contextual.textContent;
 }
 render();return host;
}

// v51: official Ferinject table + selectable infusion + optional Ganzoni formula.
function createFerinjectPanel(){
 const host=element('section','specialInfusion ferinjectProgram');host.append(element('h3','specialTitle','Necesidad total de hierro · tabla simplificada'));
 const ref=[['35–<70 kg','<10',1500,1000,500],['35–<70 kg','10–<14',1000,1000,null],['35–<70 kg','≥14',500,500,null],['≥70 kg','<10',2000,1000,1000],['≥70 kg','10–<14',1500,1000,500],['≥70 kg','≥14',500,500,null]];
 const tbl=makeTable(['Peso','Hb (g/dl)','Hierro total','1.ª semana','2.ª semana']);
 const tableRows=[];
 for(const r of ref){const tr=document.createElement('tr');for(let i=0;i<5;i++){const td=document.createElement(i<2?'th':'td');td.textContent=r[i]==null?'—':(i>=2?r[i]+' mg':r[i]);tr.append(td)}tbl.body.append(tr);tableRows.push(tr)}host.append(tbl.wrap);
 host.append(element('p','small','Tabla de necesidades según AEMPS. No administrar automáticamente 1.000 mg si el peso no permite 20 mg/kg por perfusión. Para <35 kg se aplica cálculo por peso.'));
 const inputs=element('div','v51InputGrid'),wLab=element('label','','Peso (kg)'),hbLab=element('label','','Hb (g/dl)');const weight=element('input','control'),hb=element('input','control');weight.type=hb.type='number';weight.min='15';weight.max='350';weight.step='0.1';weight.placeholder='Peso';hb.min='1';hb.max='25';hb.step='0.1';hb.placeholder='Hemoglobina';wLab.append(weight);hbLab.append(hb);inputs.append(wLab,hbLab);host.append(inputs);
 const dialysisLabel=element('label','checkline v51Dialysis'),dialysis=element('input','');dialysis.type='checkbox';dialysisLabel.append(dialysis,document.createTextNode(' Paciente en hemodiálisis (máximo 200 mg de hierro/día)'));host.append(dialysisLabel);
 const totals=element('div','selectedPreparation');host.append(totals);
 const prepTitle=element('h3','specialTitle','Diluciones para perfusión intravenosa');host.append(prepTitle);
 const dt=makeTable(['Dosis','Cantidad de Ferinject','SF 0,9 % · máximo','Tiempo mínimo']);
 for(const [range,volume,saline,minutes] of [['100–200 mg','2–4 ml','50 ml','Sin mínimo establecido'],['>200–500 mg','>4–10 ml','100 ml','6 min'],['>500–1.000 mg','>10–20 ml','250 ml','15 min']]){const tr=document.createElement('tr');for(const v of [range,volume,saline,minutes])tr.append(element('td','',v));dt.body.append(tr)}host.append(dt.wrap);
 host.append(element('p','small','El volumen de SF indica diluyente máximo, NO volumen final. Diluir exclusivamente en SF 0,9 %; concentración de hierro ≥2 mg/ml.'));
 const doseBar=element('div','preparationOptions');host.append(doseBar);
 const opts=[100,200,500,750,1000];let chosenDose=500;const doseButtons=[];for(const n of opts){const b=element('button','preparationButton',n+' mg');b.type='button';b.onclick=()=>{chosenDose=n;render()};doseBar.append(b);doseButtons.push([n,b])}
 const result=element('div','v51OrderResult');host.append(result);pautaPosible();
 const caution=element('p','v51SafetyWarning');host.append(caution);
 const g=element('details','specialDisclosure');g.append(element('summary','','Cálculo individualizado del déficit de hierro · Ganzoni'));const gb=element('div','specialDisclosureBody'),gNote=element('p','small','Estimación complementaria; no sustituye la tabla oficial ni determina una dosis por administración.');const gOut=element('div','calcresult');gb.append(gNote,gOut);g.append(gb);host.append(g);
 function render(){const w=weight.value.trim()===''?NaN:Number(weight.value),h=hb.value.trim()===''?NaN:Number(hb.value),valid=w>=15&&w<=350&&h>0&&h<=25;
  for(const [n,b] of doseButtons){b.classList.toggle('active',chosenDose===n);b.setAttribute('aria-pressed',String(chosenDose===n))}
  for(let i=0;i<tableRows.length;i++)tableRows[i].classList.remove('v51Highlight');
  let need=NaN,limit=NaN;
  if(valid){const row=h<10?0:h<14?1:2;const col=w<35?-1:w<70?0:1;if(col<0)need=w*(h<10?30:15);else{const ix=col*3+row;need=ref[ix][2];tableRows[ix].classList.add('v51Highlight')};limit=Math.min(1000,20*w,dialysis.checked?200:Infinity);totals.textContent='Necesidad total estimada por tabla: '+fmt(need)+' mg. Máximo por perfusión individual para '+fmt(w)+' kg: '+fmt(limit)+' mg; máximo acumulado 1.000 mg/semana. Si se precisa otra sesión, separar ≥7 días. Para inyección IV (sin diluir), límite 15 mg/kg.';
   const target=w<35?13:15,stores=w<35?15*w:500;if(h<target){const formula=w*(target-h)*2.4+stores;gOut.textContent='Ganzoni: '+fmt(formula)+' mg = '+fmt(w)+' × ('+target+' − '+fmt(h)+') × 2,4 + '+fmt(stores)+' mg de depósitos. Resultado estimado, no pauta.'}else{gOut.textContent='Hb ≥ objetivo convencional ('+target+' g/dl). Ganzoni no proporciona una pauta válida automática en este contexto.'}
  }else{totals.textContent='Introduce peso y Hb para aplicar la tabla y comprobar el límite de la dosis seleccionada.';gOut.textContent='Introduce peso y Hb para calcular.'}
  const volume=chosenDose/50,saline=chosenDose<=200?50:chosenDose<=500?100:250,min=chosenDose<=200?'sin tiempo mínimo prescrito':chosenDose<=500?'al menos 6 minutos':'al menos 15 minutos';
  const preparation=`Carboximaltosa férrica (Ferinject) ${chosenDose} mg IV (${fmt(volume)} ml de 50 mg/ml) diluida en ${saline} ml de SF 0,9 %, administrar en perfusión ${min}.`;
  result.textContent=preparation;
  const safe=valid&&chosenDose<=limit&&chosenDose<=need&&chosenDose>=100;
  if(safe)ponerPauta(`Ferinject ${chosenDose} mg (${fmt(volume)} ml) en ${saline} ml SF 0,9 % IV en perfusión ${min}.`);else if(pautaActual)pautaActual.limpiar();
  caution.textContent=!valid?'Introduce peso y Hb.':!safe?'La dosis seleccionada supera el límite individual o la necesidad estimada.':'Observar al menos 30 minutos tras administración. En hemodiálisis, respetar límite 200 mg/día; esta calculadora de perfusión no debe utilizarse para esa situación sin revisar el ajuste.';
 }
 weight.addEventListener('input',render);hb.addEventListener('input',render);dialysis.addEventListener('change',render);render();return host;
}

// Orden visual estable: conserva los índices de preparación y la selección por defecto.
function orderedPreparations(list){
 const entries=list.map((p,i)=>({p,i,c:(p.amountMg??p.amount)/(p.volumeMl??p.volume)})).sort((a,b)=>a.c-b.c||a.i-b.i);
 const levels=[...new Set(entries.map(e=>e.c))];
 return entries.map(e=>({...e,rank:levels.length===1?0:Math.round(4*levels.indexOf(e.c)/(levels.length-1))}));
}
function prepTint(el,rank){el.dataset.prepStrength=String(rank);return el}
function fixedReferenceTable(ref){
 const t=makeTable(['Preparación (volumen final)','Concentración',...ref.doses.map(q=>fmt(q)+' '+ref.doseUnit+' · ml/h')]);
 for(const {p,c,rank} of orderedPreparations(ref.preparations)){
  const tr=t.body.insertRow(),cell=prepTint(tr.insertCell(),rank);cell.append(element('strong','',p.label),element('div','small',p.detail));
  tr.insertCell().textContent=fmt(ref.daily?c*1000:c)+' '+(ref.daily?'µg':ref.amountUnit)+'/ml';
  for(const q of ref.doses){const rate=q/c/(ref.daily?24:1),td=tr.insertCell();td.textContent=ref.daily&&q>(p.amountMg??p.amount)?'—':ritmo(rate);if(!ref.daily)td.append(element('div','small',ritmo((p.volumeMl??p.volume)/rate)+' h hasta agotarse'));}
 }
 return t.wrap;
}
function createSpecialInfusion(d){
 if(d.special.kind==='dose_cards')return createDoseCards(d);
 if(d.special.kind==='levosimendan')return createLevosimendan(d);
 if(['iso83','mil83','terli83','levo83'].includes(d.special.kind))return createV83Infusion(d);
 if(d.special.kind==='esmolol')return createEsmolol(d);
 if(d.special.kind==='furosemide')return createFurosemide(d);
 if(d.special.kind==='ssh_heart_failure')return createSSHProgram(d);
 if(d.special.kind==='ferinject')return createFerinjectPanel();
 if(d.special.kind==='noradrenaline')return createNoradrenalineInfusion(d);
 if(d.special.kind==='amiodarone')return null;
 const conf=d.special,host=element('section','specialInfusion');host.append(element('h3','specialTitle','Seleccionar preparación'));
 const buttons=element('div','preparationOptions'),chosen=element('div','selectedPreparation'),area=element('div','infusionTableArea'),order=selectedOrderBox();
 let prepIndex=0,full=false,weight=null,selection=null;let solvent='SG 5 %';
 orderedPreparations(conf.preparations).forEach(({p,i,rank})=>{const b=prepTint(element('button','preparationButton',p.label),rank);b.dataset.prepIndex=String(i);b.type='button';b.onclick=()=>{prepIndex=i;if(d.id==='adrenalina'&&p.solvent==='SF 0,9 %')solvent=p.solvent;selection=null;render()};buttons.append(b)});
 if(conf.preparations.length>1)host.append(buttons);
 const allowedDiluents=d.id==='adrenalina'?['SG 5 %','SF 0,9 %']:[];
 if(allowedDiluents.length>1){const bar=element('div','infusionDiluent'),label=element('b','','Diluyente de perfusión'),options=element('div','preparationOptions');bar.append(label,options);
  for(const value of allowedDiluents){const b=element('button','preparationButton',value);b.type='button';b.dataset.solvent=value;b.onclick=()=>{solvent=value;selection=null;render()};options.append(b)}host.append(bar)}
 host.append(chosen);
 if(conf.kind==='weight'){
   const controls=element('div','weightControls'),wrap=element('div','weightInputGroup'),label=element('label','','Peso del paciente (kg)');
   weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.value='70';weight.id='doseWeight_'+d.id;
   label.htmlFor=weight.id;wrap.append(label,weight);
   const view=element('div','viewSelector');for(const [name,value] of [['Una fila',false],['Tabla completa',true]]){const b=element('button','viewButton',name);b.type='button';b.onclick=()=>{full=value;selection=null;render()};view.append(b)}
   controls.append(wrap,view);host.append(controls);weight.oninput=()=>{selection=null;render()};
   if(d.id==='dopamina'){
     const legend=element('div','dopamineLegend');for(const r of conf.colorRanges)legend.append(element('span','doseLegend '+r.css,r.label+' · '+r.note));
     host.append(legend,element('p','small pharmacologyCaution','Rangos aproximados y solapados; los colores representan efectos predominantes, no seguridad ni indicación.'));
   }
 }
 host.append(area,order);
 if(conf.equivalent)host.append(element('p','small equivalentPreparation',conf.equivalent));
 host.append(notaInfo('Velocidades calculadas matemáticamente para la concentración seleccionada.','Volumen final incluido el medicamento.','Verificar prescripción, volumen final, bomba y condiciones del centro.'));if(d.id==='solinitrina_fuerte')host.append(element('p','warn','Usar recipiente de vidrio y equipo compatible sin PVC. No administrar el concentrado directamente.'));if(d.id==='nitroprusiato')host.append(element('p','warn','Alto riesgo de toxicidad por cianuro y tiocianato. Fotoproteger; no administrar en bolo. Uso en críticos con monitorización estrecha.'));
 function effect(n){return n<=2?'dopaminergic':n<=10?'beta':'alpha'}
 function orderText(p,w,dose,rate){const mg=es(p.amountMg),vol=es(p.volumeMl),r=ritmo(rate);
   if(conf.kind==='fixed'){if(d.id==='clevidipino')return `Clevidipino 0,5 mg/ml sin diluir IV a ${r} ml/h (${es(dose)} mg/h). Vía exclusiva. No superar 1.000 ml/24 h.${dose>21?' Dosis alta: solo contexto perioperatorio.':''}`;const nitro=d.id==='solinitrina_fuerte';return `${d.name}: ${mg} mg en ${vol} ml finales de ${p.solvent||'SG 5 %'}. Perfusión IV continua a ${r} ml/h (${es(dose)} mg/h${nitro?' ≈ '+ritmo(dose*1000/60)+' µg/min':''}).${nitro?' Recipiente de vidrio y equipo sin PVC.':''}`;}
   if(conf.kind==='fixed_micro')return `${d.name}: ${mg} mg en ${vol} ml finales de SF 0,9 %. Perfusión IV continua a ${r} ml/h (${es(dose)} µg/min).`;
   if(d.id==='nitroprusiato')return `Nitroprusiato ${mg} mg en ${vol} ml SG 5 % IV a ${r} ml/h (${es(dose)} µg/kg/min, ${es(w)} kg). Fotoproteger. Vía exclusiva y bomba; monitorización estrecha.`;
   const dil=d.id==='adrenalina'?solvent:d.id==='dobutamina'?'SG 5 %':d.id==='dopamina'||d.id==='noradrenalina'?'SG 5 %':'diluyente indicado';
   return `${d.name}: ${mg} mg en ${vol} ml finales de ${dil}. Perfusión IV continua a ${r} ml/h (${es(dose)} µg/kg/min para ${es(w)} kg).`
 }
 function render(){const p=conf.preparations[prepIndex],micro=conf.kind==='fixed_micro',fixed=conf.kind==='fixed'||micro;
   for(const btn of buttons.children){const on=Number(btn.dataset.prepIndex)===prepIndex;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on))}
   host.querySelectorAll('[data-solvent]').forEach(b=>{const on=b.dataset.solvent===solvent;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));b.disabled=d.id==='adrenalina'&&p.solvent==='SF 0,9 %'&&b.dataset.solvent!==p.solvent});
   const views=host.querySelectorAll('.viewButton');views.forEach((b,i)=>{b.classList.toggle('active',Boolean(i)===full);b.setAttribute('aria-pressed',String(Boolean(i)===full))});
   chosen.replaceChildren();chosen.append(element('strong','',d.id==='adrenalina'?p.name.replace('SG 5 % o SF 0,9 %',solvent):p.name),element('span','selectedConcentration',es(1000*p.amountMg/p.volumeMl)+' µg/ml · '+fmt(p.amountMg/p.volumeMl)+' mg/ml'),element('p','small',p.detail+' '+(d.id==='adrenalina'?' Diluyente seleccionado: '+solvent+'.':'')));
   area.replaceChildren();area.append(element('h4','',fixed?'Tabla de perfusión':'Calculadora de perfusión por peso'));
   area.append(element('p','specialUnitLabel',fixed?(micro?'Dosis: µg/min · Velocidad: ml/h':'Dosis: mg/h · Velocidad: ml/h'):'Cabeceras: µg/kg/min · Resultados: ml/h'));{const ley=leyendaDosis(d.id);if(ley)area.append(ley)}
   const scroll=element('div','specialTableScroll'),table=element('table','specialTable'),head=document.createElement('thead'),hr=document.createElement('tr');
   const th=document.createElement('th');th.textContent=fixed?'Dosis':'Peso';hr.append(th);
   if(fixed){const h=document.createElement('th');h.textContent='Velocidad (ml/h)';hr.append(h)}
   else for(const dose of conf.doses){const h=document.createElement('th');h.textContent=es(dose);if(d.id==='dopamina')h.className='doseHead '+effect(dose);const mk=marcaDosis(d.id,dose);if(mk)h.classList.add(mk);hr.append(h)}
   head.append(hr);table.append(head);const body=document.createElement('tbody');
   const kg=weight?Number(weight.value):NaN,validKg=Number.isFinite(kg)&&kg>=20&&kg<=250;
   if(!fixed&&!validKg){area.append(element('p','weightWarning','Introduce peso válido entre 20 y 250 kg.'));if(selection)order.setOrder('');return}
   const all=[40,50,60,70,80,90,100,110,120];const rows=fixed?conf.doses:(full?[...new Set([...all,kg])].sort((a,b)=>a-b):[kg]);
   for(const row of rows){const tr=document.createElement('tr');if(!fixed&&row===kg)tr.className='selectedWeightRow';
     const title=document.createElement('th');title.scope='row';title.textContent=fixed?es(row)+(micro?' µg/min':' mg/h')+(d.id==='solinitrina_fuerte'?' · ≈ '+ritmo(row*1000/60)+' µg/min':'')+(d.id==='clevidipino'&&row>21?' *':''):es(row)+' kg';tr.append(title);if(fixed){const mk=marcaDosis(d.id,row);if(mk)tr.classList.add(mk)}
     const ds=fixed?[row]:conf.doses;
     for(const dose of ds){const rate=fixed?(micro?dose*60*p.volumeMl/(1000*p.amountMg):dose*p.volumeMl/p.amountMg):dose*row*60*p.volumeMl/(1000*p.amountMg);
       const td=document.createElement('td'),mkc=fixed?'':marcaDosis(d.id,dose),etiqueta=`${ritmo(rate)} ml/h para ${fixed?es(dose)+(micro?' µg/min':' mg/h'):es(row)+' kg y '+es(dose)+' µg/kg/min'}`;if(mkc)td.classList.add(mkc);if(p.pending){td.textContent=ritmo(rate);td.dataset.velocidad=etiqueta;tr.append(td);continue}const b=element('button','cellChoice',ritmo(rate));b.type='button';
       const key=String(row)+'|'+String(dose);if(selection===key)b.classList.add('chosen');
       b.setAttribute('aria-label',`Seleccionar ${ritmo(rate)} ml/h para ${fixed?es(dose)+(micro?' µg/min':' mg/h'):es(row)+' kg y '+es(dose)+' µg/kg/min'}`);
       b.onclick=()=>{selection=key;desmarcarPautas();order.setOrder(orderText(p,fixed?null:row,dose,rate));render();};td.append(b);tr.append(td)
     }body.append(tr)
   }
   table.append(body);scroll.append(table);area.append(scroll);
   if(!selection&&pautaActual&&!document.querySelector('#drugDetail .pautaElegir.active'))pautaActual.limpiar();
 }
 render();return host;
}
function createSpecialInfo(d){
  const host=element('div','specialDetails');
  for(const item of d.special.sections||[]){if(/precauciones y contraindicaciones/i.test(item.title))continue;host.append(specialDisclosure(item.title,item.text));}
  host.append(specialSources(d));return host;
}

// v37 · órdenes copiables y equivalencias de presentación; nunca se copian solo ampollas.
const es=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2});
function asciiFractions(text){const f={"½":"1/2","¼":"1/4","¾":"3/4","⅓":"1/3","⅔":"2/3","⅛":"1/8","⅜":"3/8","⅝":"5/8","⅞":"7/8"};return String(text??'').replace(/(\d)?([½¼¾⅓⅔⅛⅜⅝⅞])/g,(_,n,c)=>(n?n+' y ':'')+f[c]);}
async function copyClinical(text,button){
  text=asciiFractions(text);
  if(!text)return;
  let copied=false;try{await navigator.clipboard.writeText(text);copied=true}catch(_){
    const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';document.body.append(ta);ta.select();copied=document.execCommand('copy');ta.remove();
  }
  if(button){const old=button.textContent;button.textContent=copied?'✓ Copiado':'No se pudo copiar';setTimeout(()=>{if(button.isConnected)button.textContent=old},1800)}
}
function copyButton(label,getText){const b=element('button','action v37CopyButton','⧉ '+label);b.type='button';b.addEventListener('click',()=>copyClinical(getText(),b));return b}
// Pauta para copiar: una sola línea por ficha que solo aparece al elegir una pauta y se coloca
// junto a lo que se ha tocado (debajo de la tabla, de la calculadora o dentro de «Dosis»).
// Solo perfusiones continuas e intermitentes (no bolos ni orales). Los avisos quedan en pantalla.
let pautaActual=null,ultimoControl=null;
['click','input','change'].forEach(ev=>document.addEventListener(ev,x=>{const t=x.target;if(t&&t.closest&&t.closest('#drugDetail')&&!t.closest('.pautaCopiar'))ultimoControl=t},true));
function colocarPauta(box){
 situarPauta(box,ultimoControl);
 // Algunas tablas se vuelven a dibujar al elegir: entonces se busca la celda marcada nueva.
 queueMicrotask(()=>{const e=document.getElementById('drugDetail');if(!e||(box.isConnected&&e.contains(box)))return;const marcada=e.querySelector('.cellChoice.chosen');if(marcada)situarPauta(box,marcada);if(!box.isConnected){const t=e.querySelector('.v82Prescription')||e.querySelector('.dosePanel');if(t)t.append(box)}});
}
function situarPauta(box,a){
 if(!a||!a.isConnected)return;
 const dosis=a.closest('.dosePanel');if(dosis){dosis.append(box);return}
 const tabla=a.closest('.specialTableScroll');if(tabla){tabla.after(box);return}
 const fila=a.closest('.copyPautaRow,.doseRow');if(fila){fila.after(box);return}
 const sec=a.closest('.specialInfusion,section');if(sec&&sec.id!=='drugDetail')sec.append(box);
}
// Iconos propios (css/iconos.css) en lugar de emojis.
function icono(n){const s=element('span','pcIc pcIc-'+n);s.setAttribute('aria-hidden','true');return s}
function conIcono(n,nodo){nodo.prepend(icono(n));return nodo}
function crearPautaFicha(){
 // Fuera cualquier pauta de la ficha anterior: la calculadora de trombólisis es un mismo bloque que
 // se mueve entre alteplasa y tenecteplasa y se la llevaba dentro.
 document.querySelectorAll('.pautaCopiar').forEach(x=>x.remove());ultimoControl=null;
 const box=element('div','pautaCopiar'),fila=element('div','pautaTitulo'),txt=element('p','pautaTexto',''),b=element('button','action pautaBoton','⧉ Copiar'),av=element('p','pautaAvisos');
 b.type='button';av.hidden=true;box.hidden=true;box.setAttribute('aria-live','polite');box.setAttribute('aria-label','Pauta para copiar');fila.append(txt,b);box.append(fila,av);
 b.onclick=()=>copyClinical(box.dataset.copy||'',b);
 const api={el:box,flag:false,posible(){api.flag=true},
  poner(texto,avisos=[]){const c=pautaCorta(texto||'');if(!c.texto){api.limpiar();return}colocarPauta(box);box.hidden=false;box.classList.add('lleno');txt.replaceChildren(icono('farma'),c.texto);box.dataset.copy=c.texto;const a=[...c.avisos,...avisos].filter(Boolean);av.replaceChildren(...(a.length?[icono('aviso'),a.join(' ')]:[]));av.hidden=!a.length},
  limpiar(){box.classList.remove('lleno');box.hidden=true;txt.textContent='';box.dataset.copy='';av.textContent='';av.hidden=true}};
 pautaActual=api;return api}
// Ritmos en ml/h (tablas, botones y texto copiado): redondeados a un decimal (Javier, 21/12/2026).
function ritmo(x){return Number(x).toLocaleString('es-ES',{maximumFractionDigits:1})}
function mlh(x){return ritmo(x)}
function ponerPauta(t,avisos){if(pautaActual)pautaActual.poner(t,avisos)}
function pautaPosible(){if(pautaActual)pautaActual.posible()}
window.vadePauta=t=>{pautaPosible();if(t)ponerPauta(t);else if(pautaActual)pautaActual.limpiar()};
const AVISO_RE=/vidrio|PVC|fotoproteg|\bluz\b|monitoriz|verific|confirm|según|protocolo|no superar|exclusiva|solo con|bolsas sucesivas|estabilidad|validaci|dosis alta|reservad|individualiz|precauci|lavado|\bECG\b|requiere|no utilizar|observar|reevalu|coadyuvante/i;
// Perfusión o administración compleja (dilución con tiempo o ritmo), no un bolo ni un oral.
function esPautaCompleja(t){t=String(t||'');return /ml\/h/.test(t)||(/\ben \d[\d.,]* ml\b|hasta \d[\d.,]* ml/.test(t)&&/\b(min|minutos|h|horas)\b/.test(t))}
function pautaCorta(texto){
 let t=String(texto).replace(/\s+/g,' ').trim().replace(/^BORRADOR\s*·\s*/i,'');if(!t)return {texto:'',avisos:[]};
 const avisos=[],keep=[];t.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿*])/).forEach((f,i)=>{if(i>0&&AVISO_RE.test(f)&&f.split(" ").length>2)avisos.push(f.replace(/\s*\.?$/,'.'));else keep.push(f)});
 t=keep.join(' ').replace(/[;,]\s*([^,;.()]*)\.?$/,(m,c)=>AVISO_RE.test(c)?(avisos.unshift(c.charAt(0).toUpperCase()+c.slice(1)+'.'),''):m);
 t=t.replace(/^([A-ZÁÉÍÓÚa-záéíóúñ][A-Za-zÁÉÍÓÚáéíóúñü ()]{1,40}):\s+/,'$1 ').replace(/ finales de /g,' ').replace(/ finales\b/g,'').replace(/\.\s*Perfusión IV continua a /,' IV a ').replace(/,?\s*perfusión IV(?: continua)? a /i,' IV a ').replace(/ para (\d[\d.,]*) kg\)/g,', $1 kg)');
 if(!/\b(IV|VO|SC|IM)\b/.test(t))t=t.replace(/,? a (\d[\d.,]* ml\/h)/,' IV a $1');
 t=t.replace(/\s+([.,])/g,'$1').trim();if(t&&!/[.)]$/.test(t))t+='.';
 return {texto:t,avisos};
}
// Recuadro de tabla antiguo: ahora reenvía al recuadro único de la ficha.
function selectedOrderBox(){const s=element('span','');s.hidden=true;s.setOrder=(txt,allowed=true)=>{if(txt&&allowed)ponerPauta(txt);else if(pautaActual)pautaActual.limpiar()};return s}
// Pauta de una lista que se puede elegir para copiar.
function elegirPauta(getText){const b=element('button','pautaElegir','Seleccionar');b.type='button';b.setAttribute('aria-pressed','false');pautaPosible();b.onclick=()=>{desmarcarPautas();b.setAttribute('aria-pressed','true');b.classList.add('active');ponerPauta(getText())};return b}
function desmarcarPautas(){document.querySelectorAll('#drugDetail .pautaElegir.active').forEach(x=>{x.classList.remove('active');x.setAttribute('aria-pressed','false')})}
function createPautaCopies(d){
 if(!d.reviewed||!d.copyPautas?.length)return null;
 return botonesPauta(d.copyPautas.filter(x=>esPautaCompleja(x.text)).map(x=>({label:x.title,copy:x.text})));
}
function clinicalField(title,value,extra='',fold=false){
  if(fold)return specialDisclosure(title,value,'clinicalFold');
  const e=element('section','field'+(extra?' '+extra:''));
  e.append(element('b','',title),element('p','',value||'—'));
  return e;
}
// Distintivos de la cabecera: estado de revisión, vía y fotoprotección.
// Avisos genéricos de cálculo, plegados tras un ⓘ para no repetirlos en cada calculadora.
function notaInfo(...textos){const d=element('details','notaInfo'),s=document.createElement('summary');s.textContent='ⓘ Notas de cálculo';const b=element('div','');for(const t of textos.filter(Boolean))b.append(element('p','',t));d.append(s,b);return d}
function distintivos(d){
 const b=element('div','distintivos');
 b.append(d.reviewed?element('span','distintivo ok','✓ Revisada'):conIcono('aviso',element('span','distintivo pendiente status','En revisión')));
 if(d.access){const a=element('span','distintivo via '+d.access.level);a.append(element('span','v81AccessDot'),document.createTextNode(d.access.text));b.append(a)}
 if(d.lightProtection)b.append(conIcono('sol',element('span','distintivo','Fotoproteger')));
 return b;
}
// Indicaciones, precauciones y contraindicaciones plegadas, con el comienzo del texto a la vista.
function plegableClinico(title,value,cls,ico){
 const f=element('details','field clinPlegable '+cls),s=document.createElement('summary');
 const t=element('span','clinTitulo',title);if(ico)conIcono(ico,t);s.append(t,element('span','clinAvance',value||'—'));f.append(s,element('p','',value||'—'));return f;
}
function renderIndications(d){
 const e=element('div','clinicalEssentials');
 const ind=plegableClinico('Indicaciones',d.indication,'ind',''),prec=plegableClinico('Precauciones',d.precautions,'pre','aviso'),contra=plegableClinico('Contraindicaciones',d.contraindication,'ci','contra');
 const extra=sectionGroup(d,t=>/^precauciones$|^indicaciones y seguridad|precauciones y contraindicaciones|contraindicaciones y precauciones/.test(t));
 if(extra.length)prec.append(infoItems(extra));
 if(d.extravasationRisk)prec.append(element('p','v82Risk','Extravasación: '+d.extravasationRisk));
 e.append(ind,prec,contra);return e;
}
function showDoseRows(d,panel,copyOnly=false){
 const items=(d.doseRows||[]).filter(it=>!copyOnly||(it.copy&&d.reviewed&&esPautaCompleja(it.copy)));
 if(!items.length)return;
 const rows=element('div','doseRows');
 for(const it of items){
   const line=element('div','doseRow');const text=element('div','doseRowText');
   text.append(element('b','',it.title));if(['aas','clopidogrel','prasugrel','ticagrelor','triflusal'].includes(d.id)){const ul=element('ul','posologyList');for(const step of it.text.split('\n'))ul.append(element('li','',step));text.append(ul);}else text.append(element('span','',it.text));line.append(text);
   if(copyOnly)line.append(elegirPauta(()=>it.copy));
   rows.append(line);
 }
 panel.append(rows);
}
function showDiluent(d,e){
 if(d.diluent){const z=element('div','diluentTop');z.append(element('b','','Diluyente / administración'),element('span','',d.diluent));e.append(z)}
}
function relatedPhosphateLink(id){
 const target=id==='fosfato_iv'?'fosfatos_orales':'fosfato_iv';
 const b=element('button','action phosphateLink',id==='fosfato_iv'?'Ver fosfatos orales':'Ver fosfatos IV');
 b.type='button';b.onclick=()=>{show(target,true);document.getElementById('drugSearch').value='';document.getElementById('drugGroup').value='';document.getElementById('drugStatus').value='';renderList()};
 return b;
}
function createPhosphateCalculator(){
 const host=element('section','specialInfusion phosphateCalc');host.append(element('h3','specialTitle','Calculadora de fosfatos IV · dosis por peso'));
 const controls=element('div','phosphateControls');
 const chooser=(title,opts,value)=>{const wrap=element('label','phosLabel'),select=element('select','control');wrap.append(element('span','',title));for(const [v,t] of opts){const o=element('option','',t);o.value=v;select.append(o)}select.value=value;wrap.append(select);controls.append(wrap);return select};
 const weightWrap=element('label','phosLabel');weightWrap.append(element('span','','Peso (kg)'));const weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.value='70';weightWrap.append(weight);controls.append(weightWrap);
 const dose=chooser('Dosis',[['0.08','0,08 mmol/kg · inicial'],['0.16','0,16 mmol/kg'],['0.25','0,25 mmol/kg'],['0.5','0,50 mmol/kg']],'0.08');
 const route=chooser('Vía venosa',[['per','Periférica'],['cen','Central monitorizada']],'per');
 const prep=chooser('Preparación',[['15','1,5 ampollas · 15 mmol'],['30','3 ampollas · 30 mmol']],'15');
 const diluent=chooser('Diluyente compatible',[['SF 0,9 %','SF 0,9 %'],['SG 5 %','SG 5 %']],'SF 0,9 %');
 const hours=chooser('Duración de la perfusión',[['6','6 horas']],'6');
 host.append(controls);
 const prepInfo=element('div','selectedPreparation phosPreparation'),result=element('div','phosResult'),alerts=element('div','phosAlerts');host.append(prepInfo,result,alerts);
 const note=element('p','small','Las dos preparaciones periféricas contienen 0,06 mmol de fósforo/ml. Los ejemplos centrales son más concentrados y solo son utilizables si el servicio de Farmacia valida la formulación y vía. NO asumir que las diluciones de fosfato dipotásico son aptas para vía periférica: 15 mmol/250 ml o 30 mmol/500 ml implican 120 mEq/l de potasio.');host.append(note);
 const f=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:2});
 const cell=(title,value,cls='')=>{const e=element('div','phosMetric '+cls);e.append(element('span','',title),element('strong','',value));return e};
 const warning=(title,desc)=>{const a=element('div','phosAlert');a.append(element('strong','',title),element('p','',desc));alerts.append(a);return a};
 function minHours(){return route.value==='per'?(prep.value==='15'?4:6):(prep.value==='15'?2:4)}
 function updateHours(){const min=minHours(),old=Number(hours.value)||6;hours.replaceChildren();for(const n of [2,3,4,5,6,7,8,10,12,16,24])if(n>=min){const o=element('option','',n+' horas');o.value=String(n);hours.append(o)}hours.value=String(old>=min?[...hours.options].some(o=>o.value===String(old))?old:min:min)}
 function calc(){updateHours();const kg=Number(weight.value),ok=weight.value.trim()!==''&&Number.isFinite(kg)&&kg>=20&&kg<=250;
  result.replaceChildren();alerts.replaceChildren();prepInfo.replaceChildren();
  const bagDose=Number(prep.value),bagVolume=route.value==='per'?(bagDose===15?250:500):100,concentration=bagDose/bagVolume;
  prepInfo.append(element('strong','',`${bagDose===15?'1,5':'3'} ampollas (${bagDose} mmol de fósforo) en ${bagVolume} ml de volumen FINAL de ${diluent.value}`),element('span','selectedConcentration',`${f(concentration)} mmol/ml de fósforo`));
  if(!ok){result.append(element('p','weightWarning','Introduce un peso válido entre 20 y 250 kg.'));return}
  const mmol=kg*Number(dose.value),duration=Number(hours.value),vtbi=mmol/concentration,pump=vtbi/duration,phosRate=mmol/duration,potRate=2*phosRate;
  const pFast=phosRate>7.5+1e-9,tooLarge=mmol>bagDose+1e-9,tooLargeBoth=mmol>30+1e-9;
  const grid=element('div','phosMetrics');grid.append(cell('Dosis calculada',f(mmol)+' mmol'),cell('Duración seleccionada',f(duration)+' h'));
  grid.append(cell('VOLUMEN A ADMINISTRAR · VTBI',f(vtbi)+' ml','phosPrimary'),cell('VELOCIDAD DE BOMBA',ritmo(pump)+' ml/h','phosPrimary'));
  grid.append(cell('Velocidad de fósforo',f(phosRate)+' mmol/h',pFast?'isOver':''));
  result.append(grid);
  if(tooLarge){const row=warning('Preparación insuficiente',tooLargeBoth?`La dosis calculada (${f(mmol)} mmol) supera incluso los 30 mmol de la preparación mayor: se requiere revisión de pauta y otra preparación validada.`:`La dosis calculada (${f(mmol)} mmol) supera los 15 mmol (1,5 ampollas) disponibles. Cambia a 3 ampollas.`);
   if(!tooLargeBoth&&bagDose===15){const b=element('button','action phosUpgrade',route.value==='per'?'Cambiar a 3 ampollas en 500 ml':'Cambiar a 3 ampollas en 100 ml · vía central');b.type='button';b.onclick=()=>{prep.value='30';const min=minHours();if(Number(hours.value)<min)hours.value=String(min);calc()};row.append(b)}
  }
  if(pFast)warning('Velocidad de fósforo superior al límite conservador',`${f(phosRate)} mmol/h supera 7,5 mmol/h. Revisa la duración (mínimo matemático ${f(mmol/7.5)} h) o la dosis.`);
  // Potassium safety remains explicit despite no salt selector: the same pump rate delivers 2 mEq K/mmol P with dipotassium.
  const kLimit=route.value==='per'?10:20;
  if(potRate>kLimit+1e-9)warning('Posible exceso de potasio si se utiliza dipotásico',`Esta dosis aportaría ${f(potRate)} mEq/h de K con fosfato dipotásico, por encima de la referencia general de ${kLimit} mEq/h para la vía seleccionada. Verificar también concentración y otros aportes.`);
  if(route.value==='cen')warning('Preparación central concentrada pendiente de validación',`Con fosfato dipotásico español, esta preparación tendría ${f(2*bagDose*1000/bagVolume)} mEq/l de K. No administrar sin protocolo central validado y monitorización.`);
  const vtbiNotice=element('div','phosVTBINotice');
  vtbiNotice.append(element('strong','',tooLarge?'NO programar esta pauta con la preparación seleccionada':`PROGRAMAR EN LA BOMBA: ${f(vtbi)} ml de volumen a infundir (VTBI)`));
  vtbiNotice.append(element('p','',tooLarge?'La dosis calculada supera el contenido de la bolsa elegida. Selecciona otra preparación y verifica de nuevo todos los datos.':mmol<bagDose-1e-9?`NO ADMINISTRAR LA BOLSA COMPLETA: pasar solo ${f(vtbi)} ml a ${ritmo(pump)} ml/h durante ${f(duration)} horas; detener al alcanzar ese volumen.`:`La dosis calculada coincide con el contenido total de la bolsa. Programar ${f(vtbi)} ml como volumen a infundir y confirmar la pauta.`));
  if(!tooLarge)result.append(vtbiNotice);else alerts.prepend(vtbiNotice);
  if(dose.value!=='0.08')alerts.append(element('p','phosInfo','La duración inicial de 6 h recogida en AEMPS corresponde a 0,08 mmol/kg en hipofosfatemia reciente no complicada; las dosis mayores requieren individualización.'));
  if(dose.value==='0.08'&&duration<6)warning('Duración inferior a la pauta inicial de ficha técnica','La pauta inicial de 0,08 mmol/kg se administra durante 6 horas en hipofosfatemia reciente no complicada. Si eliges menos tiempo, debe existir justificación clínica y un protocolo validado.');
  if(!tooLarge)alerts.append(element('p','phosInfo','Antes de administrar, comprobar P, Ca, Na, K, Mg, creatinina/FGe, diuresis y acceso venoso. En cetoacidosis diabética, el fosfato dipotásico tiene un límite específico de 5 mEq/h. Las preparaciones están pendientes de validación local.'));
 }
 for(const node of [weight,dose,route,prep,hours,diluent])node.addEventListener('change',calc);
 weight.addEventListener('input',calc);
 calc();return host;
}
function createPresentations(d, mainDose){
 return null; // v38: presentación visible en cabecera; sin conversor de ampollas/ml.
}
function createAmiodarone(d){
 const host=element('section','specialInfusion amiodaroneProgram');host.append(element('h3','specialTitle','Taquiarritmias con pulso · pauta IV seleccionada'));
 const stages=[{name:'Carga IV',mg:300,vol:250,minutes:60},{name:'Mantenimiento · primeras 12 h',mg:600,vol:250,minutes:720},{name:'Mantenimiento · siguientes 24 h',mg:600,vol:250,minutes:1440}];
 for(const it of stages){const card=element('div','amioStage');const detail=element('div','v38DoseLine');detail.append(element('b','',it.name),element('strong','v38DoseText',`${it.mg} mg en ${it.vol} ml finales de SG 5 %`),element('span','small',`${it.minutes===60?'60 minutos':it.minutes/60+' horas'} · ${ritmo(it.vol*60/it.minutes)} ml/h`));
  card.append(detail,copyButton('Copiar',()=>`Amiodarona ${it.mg} mg IV en SG 5 % hasta ${it.vol} ml finales, durante ${it.minutes===60?'60 minutos':it.minutes/60+' horas'}, a ${ritmo(it.vol*60/it.minutes)} ml/h.`));host.append(card)}
 host.append(element('p','small','No confundir pauta de perfusión con 300 mg IV/IO tras tercera descarga (y 150 mg tras quinta) en FV/TV sin pulso. La continuación oral no es obligatoria.'));return host;
}
// v49 · Pautas por pasos/indicaciones mediante viñetas; aclaraciones de la misma pauta, como adenosina, en párrafo separado.
function posologyText(value,id,quick=false){
 // Formato del texto posológico (CRITERIOS_VADEMECUM.md §4):
 //  · «Indicación: texto» abre una indicación nueva (encabezado y línea fina encima).
 //  · «- texto» (o «• texto») es un paso más de la indicación en curso, sin línea;
 //    si empieza por «Etiqueta: …», la etiqueta va en negrita dentro de la viñeta.
 //  · Cada «; » separa pasos, salvo si lo siguiente es una condición (si, salvo…),
 //    que se queda con su dosis.
 //  · Una línea «Indicación:» sola abre la indicación y los pasos van debajo con «- ».
 const HEAD_RE=/^((?:[^:;.!?(]|\([^)]*\)){2,100}):\s*(.*)$/;
 // Cada viñeta empieza en mayúscula (Javier, 21/12/2026), salvo unidades y siglas como «mg» o «mEq».
 const mayus=t=>/^(mg|µg|mcg|ml|mEq|mmol|g|kg|UI|h|min)\b/.test(t)?t:t.charAt(0).toLocaleUpperCase('es')+t.slice(1);
 const host=element('div','posologyText');
 const lines=String(value||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
 let group=null;
 const newGroup=heading=>{group=element('div','posologyGroup');if(heading)group.append(element('b','posologyHeading',heading+':'));group.append(element('ul','posologyList'));host.append(group)};
 // «; » dentro de un paréntesis no separa pasos: «(20–40 mg; máximo 200 mg)» es una sola viñeta.
 const partir=text=>{const out=[];let depth=0,last=0;for(let i=0;i<text.length;i++){const c=text[i];if(c==='(')depth++;else if(c===')')depth=Math.max(0,depth-1);else if(c===';'&&!depth&&/\s/.test(text[i+1]||'')){out.push(text.slice(last,i));last=i+1;while(/\s/.test(text[last]||''))last++;i=last-1}}out.push(text.slice(last));return out};
 const steps=text=>{const out=[];for(const part of partir(text)){if(out.length&&/^(si|salvo|excepto|en caso)\b/.test(part))out[out.length-1]+='; '+part;else out.push(part)}return out};
 for(const raw of lines){
  const sub=raw.match(/^[-•]\s+(.*)$/);
  const line=sub?sub[1]:raw;
  const m=line.match(HEAD_RE);
  if(!group||(m&&!sub))newGroup(m&&!sub?m[1]:'');
  const content=m&&!sub?m[2]:line;
  const list=group.lastElementChild;
  if(content)steps(content).forEach((step,k)=>{const li=element('li','');const lm=sub&&k===0&&step.match(HEAD_RE);if(lm)li.append(element('b','',lm[1]+': '),lm[2]);else li.textContent=mayus(step);list.append(li)});
 }
 return host;
}
// Recuadro «Dosis» con 3 o más indicaciones: una fila de botones (una por indicación, la primera
// elegida) y solo se ve la indicación elegida; «Ver todas» las enseña juntas. Con 1-2 indicaciones
// no cambia nada. Los grupos sin encabezado (notas sueltas) se ven siempre. La etiqueta del botón
// es el encabezado sin paréntesis; la indicación más habitual va primero en los datos.
function selectorIndicaciones(host){
 const grupos=[...host.querySelectorAll(':scope>.posologyGroup')],con=grupos.filter(g=>g.querySelector(':scope>.posologyHeading'));
 if(con.length<3)return host;
 host.classList.add('dosisSelector');
 const fila=element('div','dosisIndicaciones');fila.setAttribute('role','group');fila.setAttribute('aria-label','Indicación');
 const botones=[];
 const elegir=i=>{con.forEach((g,k)=>g.hidden=i>=0&&k!==i);host.classList.toggle('dosisTodas',i<0);botones.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i||(i<0&&k===con.length))))};
 con.forEach((g,i)=>{const t=g.querySelector(':scope>.posologyHeading').textContent.replace(/:\s*$/,'').replace(/\s*\([^)]*\)/g,'').replace(/\s+/g,' ').trim();const b=element('button','dosisIndicacion',t);b.type='button';b.onclick=()=>elegir(i);botones.push(b);fila.append(b)});
 const todas=element('button','dosisIndicacion todas','Ver todas');todas.type='button';todas.onclick=()=>elegir(-1);botones.push(todas);fila.append(todas);
 host.prepend(fila);elegir(0);return host;
}
// Dosis de inicio y rango habitual resaltados en las tablas de perfusión (Javier, 21/12/2026).
// Valores copiados del recuadro «Dosis» de cada ficha; si cambian allí, cambiarlos aquí.
// Unidades de la tabla: µg/kg/min (por peso), mg/h o µg/min (dosis fija).
const MARCAS_DOSIS={
 noradrenalina:{inicio:[.05,.1]},adrenalina:{inicio:[.1,.1]},
 dobutamina:{inicio:[2,2.5],rango:[2.5,10]},dopamina:{inicio:[2,5],rango:[5,20]},
 nitroprusiato:{inicio:[.25,.5],rango:[.5,2]},clevidipino:{inicio:[2,2],rango:[4,6]},
 labetalol:{rango:[30,120]},solinitrina_fuerte:{inicio:[.6,1.2],rango:[3,6]},urapidilo:{inicio:[9,9],rango:[9,30]},
 milrinona:{inicio:[.125,.25],rango:[.375,.75]},levosimendan:{inicio:[.1,.1],rango:[.05,.2]},isoprenalina:{inicio:[2,5],rango:[2,10]}
};
function marcaDosis(id,x){const m=MARCAS_DOSIS[id];if(!m)return '';const en=r=>r&&x>=r[0]-1e-9&&x<=r[1]+1e-9;return en(m.inicio)?'dosisInicio':en(m.rango)?'dosisRango':''}
function leyendaDosis(id){const m=MARCAS_DOSIS[id];if(!m)return null;const l=element('p','leyendaDosis');if(m.inicio)l.append(element('span','dosisInicio','Inicio'));if(m.rango)l.append(element('span','dosisRango','Rango habitual'));return l}
// Tablas de dos columnas dosis → ml/h (4 filas o más) en rejilla de casillas (Javier, 21/12/2026).
// Solo cambia el aspecto con CSS (.dosRejilla): la tabla, sus botones y la selección siguen igual.
function rejillaTablas(root){
 for(const t of root.querySelectorAll('.v82Prescription table:not(.dosRejilla)')){
  const hs=[...t.querySelectorAll(':scope>thead th')];if(hs.length!==2||!/ml\/h/.test(hs[1].textContent))continue;
  const filas=[...t.querySelectorAll(':scope>tbody>tr')];if(filas.length<4||filas.some(tr=>tr.children.length!==2))continue;
  t.classList.add('dosRejilla');const wrap=t.parentElement;wrap.classList.add('rejillaWrap');
  if(!wrap.previousElementSibling?.classList.contains('rejillaLeyenda'))wrap.before(element('p','rejillaLeyenda',hs[0].textContent+' → ml/h'));
 }
}
{const dd=document.getElementById('drugDetail');if(dd)new MutationObserver(()=>rejillaTablas(dd)).observe(dd,{childList:true,subtree:true})}
function sectionGroup(d,selector){return (d.special?.sections||[]).filter(s=>selector(s.title.toLocaleLowerCase('es')))}
// Apartado fijo al final del detalle posológico: «Ajuste renal y hepático» (campo `ajuste` o apartados «Ajuste…» antiguos).
function ajusteRenalHepatico(d,secciones){
 const lineas=[];if(d.ajuste?.renal)lineas.push(['Renal',d.ajuste.renal]);if(d.ajuste?.hepatico)lineas.push(['Hepático',d.ajuste.hepatico]);
 if(!lineas.length)for(const x of secciones||[])lineas.push([x.title.replace(/^ajustes?\s*(renal(es)?\s*y\s*hep[aá]tico?s?|y precauciones)?\s*/i,'')||'',x.text]);
 if(!lineas.length)return null;
 const host=element('div','ajusteRH');host.append(element('h4','','Ajuste renal y hepático'));const ul=element('ul','posologyList');
 for(const [t,x] of lineas){const li=element('li','');if(t)li.append(element('b','',t.charAt(0).toUpperCase()+t.slice(1)+': '));li.append(document.createTextNode(x));ul.append(li)}
 host.append(ul);return host}
function infoItems(items){const host=element('div','infoItems');for(const item of items){const p=element('div','infoItem');p.append(element('b','',item.title),element('p','',item.text));host.append(p)}return host}
function addDisclosure(parent,title,content){const h=specialDisclosure(title,content,'clinicalFold v49Fold');parent.append(h);return h}
const STATUS_IDS=new Set(['diazepam','levetiracetam','valproato','fenitoina','lacosamida','fenobarbital','midazolam']);
function showStatusProtocol(){
 current='estatus-epileptico';const e=$('drugDetail'),stored=$('lyticBox');if(stored&&stored.parentNode!==$('lyticHome'))$('lyticHome').append(stored);$('genericAccordion').open=false;e.replaceChildren();
 e.append(element('h2','','Estatus epiléptico convulsivo'),element('p','small','Adultos · crisis ≥5 min o repetidas sin recuperación. Tratamiento urgente simultáneo a la investigación etiológica. No extrapolar al estatus no convulsivo ni a pediatría.'));
 const step=(title,text)=>{const card=element('section','dosePanel diuresisStep');card.append(element('h3','',title),posologyText(text,'estatus-epileptico'));e.append(card);return card};
 const link=(id,label)=>{const a=element('a','v83CompareLink',label||D.find(d=>d.id===id)?.name||id);a.href='#'+id;return a};
 step('1. Estabilización inmediata','ABCDE, ayuda urgente, monitorización y acceso IV/IO. Glucemia capilar y corrección de hipoglucemia si existe. Extraer analítica y buscar causa sin retrasar tratamiento.');
 const first=step('2. Benzodiacepina · desde los 5 min','Diazepam IV 0,15–0,2 mg/kg (máx. 10 mg por dosis), lentamente; repetir una vez si persiste según protocolo. Si no hay acceso IV, midazolam IM según protocolo (10 mg en adultos >40 kg). Contabilizar las dosis ya administradas y vigilar ventilación.');
 first.append(link('diazepam','Consultar diazepam'),link('midazolam','Consultar midazolam'));
 const second=step('3. Estatus establecido · segunda línea','Si persiste tras benzodiacepina adecuada, administrar sin demora un anticomicial IV. Elegir según comorbilidades, tratamiento previo y disponibilidad; no administrar todos de forma sistemática.');
 const rows=[
 ['levetiracetam','60 mg/kg · máx. 4.500 mg','10 min (ESETT)','Pocas interacciones; ajustar mantenimiento renal.'],
 ['valproato','40 mg/kg · máx. 3.000 mg','10 min (ESETT)','Evitar hepatopatía grave, POLG y situaciones reproductivas contraindicadas.'],
 ['fenitoina','15–20 mg/kg','≤50 mg/min; menor si riesgo','ECG/PA; ESETT estudió fosfenitoína, no fenitoína.'],
 ['lacosamida','200–400 mg','400 mg en 30–60 min','Alternativa seleccionada; vigilar PR y bloqueo AV.'],
 ['fenobarbital','15–20 mg/kg','≤60 mg/min (FT española)','Alternativa seleccionada; depresión respiratoria y hemodinámica.']
 ];
 const t=makeTable(['Fármaco','Carga IV orientativa','Tiempo / límite','Selección y precauciones']);
 for(const [id,dose,time,note] of rows){const tr=document.createElement('tr');const td=element('td','');td.append(link(id));tr.append(td,element('td','',dose),element('td','',time),element('td','',note));t.body.append(tr)}
 second.append(t.wrap,element('p','small','Las cargas de estatus no son pautas de mantenimiento ni equivalen necesariamente a las dosis autorizadas. Consultar la ficha y protocolo de preparación antes de administrar.'));
 step('4. Refractario · UCI / Neurología','Si persiste tras benzodiacepina y una segunda línea adecuadas: activar UCI, valorar control de vía aérea, anestesia IV y EEG continuo. No automatizar perfusiones anestésicas aquí. Si no recupera consciencia, valorar estatus no convulsivo con EEG.');
 const refs=element('div','infoItems');for(const [title,url] of [['SEN · Neurología crítica 2023, cap. 5','https://www.sen.es/pdf/2023/MANUAL_NEUROLOGIA_CRITICA.pdf#page=71'],['SEN · Urgencias neurológicas 2023','https://www.sen.es/profesionales/guias-y-protocolos/3734-manual-de-urgencias-neurologicas'],['ESETT · segunda línea','https://pmc.ncbi.nlm.nih.gov/articles/PMC7241415/'],['AES · tratamiento inicial','https://aesnet.org/docs/default-source/pdfs-clinical/42981132_aes_summary_of_antiseizure_medications_available_in_the_united_states_4th_edition_april_2024.pdf']]){const a=element('a','v83CompareLink',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}addDisclosure(e,'Referencias clínicas',refs);
 renderList();
}
function showDiuresisProtocol(){
 current='protocolo-diuresis';const e=$('drugDetail'),stored=$('lyticBox');if(stored&&stored.parentNode!==$('lyticHome'))$('lyticHome').append(stored);$('genericAccordion').open=false;e.replaceChildren();
 e.append(element('h2','','Descongestión y resistencia diurética'),element('p','small','Insuficiencia cardíaca aguda con congestión · adaptar a perfusión, función renal y electrolitos.'));
 const step=(title,text)=>{const card=element('section','dosePanel diuresisStep');card.append(element('h3','',title),posologyText(text,'furosemida'));e.append(card);return card};
 step('1. Optimizar el diurético de asa','Confirmar congestión y perfusión; revisar aportes, AINE y otros factores de resistencia. Considerar restricción hídrica según contexto.\nFurosemida IV: 20–40 mg si no tomaba diurético de asa; si lo tomaba, individualizar aproximadamente 1–2,5 veces la dosis oral diaria previa.');
 const f=element('a','v83CompareLink','Consultar ficha y perfusión de furosemida');f.href='#furosemida';e.append(f);
 step('2. Reevaluar respuesta','Na urinario a las 2 h: objetivo ≥70 mEq/l (SEMI: 50–70). Diuresis durante las primeras 6 h: ≥100 ml/h (SEMI: 100–150).\nSi no responde y sigue congestionado, duplicar dosis IV de forma escalonada y/o valorar bloqueo secuencial. Si responde, mantener hasta descongestión; después reducir y pasar a VO.');
 const block=step('3. Bloqueo secuencial de la nefrona','Seleccionar según Na, K, Cl, bicarbonato, función renal y respuesta. No añadir todos de forma sistemática.');
 block.append(infoItems([{title:'Tiazidas VO',text:'Hidroclorotiazida: opción con evidencia directa (CLOROTIC); ajustar a FGe y electrolitos. Indapamida de liberación modificada 1,5 mg: alternativa local, no equivalente a las dosis de indapamida inmediata de EMCrit. Evitar intensificar ante hiponatremia o hipopotasemia.'},{title:'Acetazolamida VO',text:'Valorar especialmente si alcalosis metabólica o bicarbonato elevado. Solo VO en nuestro entorno; no trasladar automáticamente la pauta IV de ADVOR. Evitar en acidosis metabólica, alteraciones electrolíticas relevantes o insuficiencia renal/hepática grave.'},{title:'Espironolactona VO',text:'Valorar según indicación, K y función renal; no como rescate inmediato. Evitar hiperpotasemia e insuficiencia renal avanzada.'},{title:'Controles',text:'Na, K, Cl, Mg, creatinina, bicarbonato, PA, diuresis, balance y peso. Reponer electrolitos según analítica; valorar agua libre si hipernatremia según estado de volumen.'}]));
 step('4. SSH + furosemida','Rescate en congestión persistente con resistencia diurética, con o sin hiponatremia. Hipocloremia: posible predictor de respuesta (análisis post-hoc SALT-HF). Reevaluar antes de cada dosis; duración máxima orientativa 4–5 días.');
 e.append(createSSHProgram());
 const ssh=D.find(d=>d.id==='ssh_ic');if(ssh){const a=element('a','v83CompareLink','Ficha de SSH · monitorización y fuentes');a.href='#ssh_ic';e.append(a)}
 step('5. Si persiste congestión refractaria','Valorar con Nefrología/Cardiología ultrafiltración o terapia renal sustitutiva en casos seleccionados; no de rutina.');
 e.append(specialSources({sources:[['SEMI · Protocolo IC aguda 2022','https://www.fesemi.org/sites/default/files/documentos/grupos/noticias/semi_protocolo-manejo-ic_2022_v2.pdf'],['ESC · IC 2026','https://academic.oup.com/eurheartj/article/47/38/5346/8766302'],['EMCrit · Diuretics & Deresuscitation','https://emcrit.org/ibcc/diurese/'],['CLOROTIC','https://pubmed.ncbi.nlm.nih.gov/36423214/'],['ORION-A · acetazolamida VO','https://pubmed.ncbi.nlm.nih.gov/41010721/'],['Núñez 2025 · cloro y respuesta diurética','https://doi.org/10.1002/ejhf.3597'],['AEMPS · Seguril','https://cima.aemps.es/cima/dochtml/ft/56508/FichaTecnica_56508.html']]}));
 renderList();if(window.innerWidth<801)e.scrollIntoView({block:'start'});
}
function showAntihypertensiveTransition(){
 current='transicion-oral';const e=$('drugDetail'),stored=$('lyticBox');if(stored&&stored.parentNode!==$('lyticHome'))$('lyticHome').append(stored);
 $('genericAccordion').open=false;e.replaceChildren();
 e.append(element('h2','','Emergencias hipertensivas y transición oral'));
 e.append(element('p','warn','Sin daño agudo de órgano diana: no reducir la PA bruscamente ni utilizar IV por la cifra aislada.'));
 const table=makeTable(['Situación clínica','Objetivo de PA y plazo','Fármacos de elección']);
 table.wrap.classList.add('htaTableWrap');
 table.table.classList.add('htaTable');
 const rows=[
  ['Emergencia sin objetivo específico','PAS: descenso ≤25 % en 1 h; <160/100 en 2–6 h si estable; reducción gradual en 24–48 h.','Según órgano afectado.'],
  ['HTA maligna ± lesión renal aguda','PAM: ↓20–25 % en varias horas.','Labetalol o nicardipino; urapidilo como alternativa.'],
  ['Encefalopatía hipertensiva / PRES','PAM: ↓20–25 % en 1 h.','Nicardipino o labetalol.'],
  ['Síndrome coronario agudo hipertensivo','PAS <140 en 1 h si tolera; conservar perfusión coronaria.','Nitroglicerina; labetalol o esmolol si no IC aguda, bajo gasto ni otras contraindicaciones.'],
  ['Edema agudo de pulmón hipertensivo','PAS <140 rápidamente si tolera.','Nitroglicerina; urapidilo como alternativa. Evitar betabloqueantes IV en IC aguda.'],
  ['Síndrome aórtico agudo','PAS <120 y FC ≤60 lpm rápidamente, manteniendo perfusión.','Esmolol o labetalol primero; añadir nicardipino o nitroglicerina si precisa.'],
  ['Hemorragia intracerebral','Leve/moderada, PAS 150–220: objetivo 140 (130–150) en ~1 h. Individualizar si grave o PAS >220.','Nicardipino o labetalol.'],
  ['Ictus isquémico · reperfusión','Trombólisis: <185/110 antes, <180/105 durante 24 h. Trombectomía: ≤185/110 antes si no trombólisis; ≤180/105 durante y 24 h después.','Labetalol o nicardipino.'],
  ['Ictus isquémico · sin reperfusión','Si <220/120, no bajar de rutina. Si ≥220/120, valorar ↓15 % en 24 h (beneficio incierto). Excepción: otra emergencia.','Labetalol o nicardipino si precisa.'],
  ['Preeclampsia / eclampsia / HELLP','PA persistente ≥160 sistólica o ≥110 diastólica: <160/110 en 30–60 min.','Labetalol IV o nifedipino VO según protocolo obstétrico; hidralazina de segunda línea. MgSO₄ si indicado para convulsiones.']
 ];
 for(const [condition,target,preferred] of rows){
  const tr=table.body.insertRow(),th=element('th','',condition);th.scope='row';tr.append(th);
  for(const value of [target,preferred])tr.insertCell().textContent=value;
 }
 e.append(table.wrap,element('p','small','PA en mmHg. En hemorragia intracerebral leve/moderada evitar PAS <130 y descensos >70 mmHg. Tras trombectomía efectiva, no buscar PAS <140 durante 72 h salvo otra indicación. Clevidipino: alternativa seleccionada fuera de ficha técnica no perioperatoria; nitroprusiato: de reserva. Confirmar disponibilidad de nicardipino. Monitorización y protocolo específicos según patología.'));
 e.append(element('h3','','Transición a vía oral'));
 e.append(infoItems([
  {title:'Cuándo',text:'Tras varias horas de estabilidad, con lesión aguda controlada y tolerancia oral.'},
  {title:'Cómo',text:'Reintroducir o iniciar VO de forma progresiva; reducir IV conforme empieza el efecto oral. Vigilar hipotensión por solapamiento.'},
  {title:'Qué elegir',text:'Según tratamiento habitual, respuesta al IV y comorbilidad: nifedipino de liberación prolongada tras vasodilatador arterial; labetalol/carvedilol según FC y estabilidad; IECA/ARA-II según función renal y K⁺. Amlodipino para mantenimiento, no para control rápido. No usar nifedipino inmediato como rescate general (excepción obstétrica).'}
 ]));
 const refs=element('div','sourceLinks');for(const [t,u] of [['ESC · Guía de hipertensión 2024','https://doi.org/10.1093/eurheartj/ehae178'],['AHA/ACC · Guía de hipertensión 2025','https://doi.org/10.1161/CIR.0000000000001356'],['ESC · Enfermedades aórticas 2024','https://academic.oup.com/eurheartj/article/45/36/3538/7738955'],['AHA/ASA · Ictus isquémico 2026','https://doi.org/10.1161/STR.0000000000000513'],['AHA/ASA · Hemorragia intracerebral 2022','https://doi.org/10.1161/STR.0000000000000407'],['ESO/EANS · Hemorragia intracerebral 2025','https://eso-stroke.org/wp-content/uploads/2025-ESO-ICH-guideline-ESOC.pdf'],['ESC · Cardiopatía y embarazo 2025','https://academic.oup.com/eurheartj/article/46/43/4462/8234487'],['AHA · PA elevada en cuidados agudos 2024','https://doi.org/10.1161/HYP.0000000000000238'],['EMCrit · Emergencias hipertensivas y transición oral','https://emcrit.org/ibcc/htn/'],['AEMPS · Trandate','https://cima.aemps.es/cima/dochtml/ft/55318/FT_55318.html']]){const a=element('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}refs.append(element('p','sourceNote','Bibliografía de apoyo: Manual de Urgencias de Toledo, tabla 33.2; Manual clínico de Urgencias Virgen del Rocío, pp. 409–410, aportados por el usuario. Objetivos contrastados con guías específicas.'));e.append(specialDisclosure('Fuentes bibliográficas',refs));renderList();if(window.innerWidth<801)e.scrollIntoView({block:'start'});
}
function showV83Comparator(){
 current='comparador'; const e=$('drugDetail'),stored=$('lyticBox'); if(stored&&stored.parentNode!==$('lyticHome'))$('lyticHome').append(stored);e.replaceChildren();
 e.append(element('h2','','Comparador de vasoactivos e inotrópicos'),element('p','small','Adultos · perfiles fisiológicos orientativos, dependientes de dosis y situación hemodinámica. No equivale a un algoritmo de selección ni a una escala de potencia.'));
 const groups=[['Inodilatadores',[
 ['dobutamina','2–2,5 inicio; 2,5–10 habitual','β₁ > β₂','↑','↑↑','↓ / ↔','↑↑','Variable','↓','Alto','Bajo gasto; respuesta rápida'],
 ['milrinona','0,125–0,25 inicio clínico; 0,375–0,75 autorizada','PDE-3','↔ / ↑','↑↑','↓↓','↑↑','Variable / ↓','↓↓','Sí','Bajo gasto, VD, betabloqueo; ajuste renal'],
 ['levosimendan','0,05–0,2','Ca²⁺ / KATP','↔ / ↑','↑↑','↓↓','↑↑','Variable / ↓','↓','Sí','IC aguda seleccionada; efecto prolongado'],
 ['isoprenalina','2–10 µg/min (sulfato)','β₁ / β₂','↑↑↑','↑↑','↓↓','↑↑','Variable','↓','Alto','Bradicardia y bloqueo AV']]],
 ['Vasopresores predominantemente puros',[
 ['fenilefrina','1 % inyectable · pauta pendiente de validación','α₁','↓','↔','↑↑↑','Variable / ↓','↑↑↑','↑↑','Menor actividad β','Vasodilatación con gasto conservado, casos seleccionados']]],
 ['Inopresores',[
 ['noradrenalina','0,05–0,1 inicio','α₁ > β₁','↔ / ↓','↑','↑↑↑','Variable','↑↑↑','↔ / ↑','Sí','Shock vasodilatador; hipotensión grave'],
 ['adrenalina','Según indicación; perfusión 0,1 inicio anafilaxia refractaria','α / β','↑↑','↑↑↑','Variable','↑↑↑','↑↑','Variable','Alto','Anafilaxia, PCR, bradicardia y shock seleccionado'],
 ['dopamina','1–<5 (efecto predominante, no indicación)','D₁ / D₂','↔ / ↑','↔ / ↑','↓','↔ / ↑','↓ / ↔','Variable','Sí','Sin indicación nefroprotectora'],
 ['dopamina','5–10','β₁ / D','↑↑','↑↑','Variable','↑↑','Variable','Variable','Alto','Alternativa secundaria'],
 ['dopamina','>10–20','α₁ / β₁','↑↑','↑↑','↑↑','Variable','↑↑↑','↑','Alto','Alternativa secundaria']]],
 ['Vasoconstrictor de predominio esplácnico',[
 ['terlipresina','SHR 2 mg/24 h inicial; HDA 1–2 mg/4 h','V1a','↓','↔','↑','↔ / ↓','↑','Variable','Sí','SHR y hemorragia variceal; no sustituye vasopresina en shock séptico']]]];
 const controls=element('div','v83CompareControls'),toggle=element('button','viewButton','Ampliar tabla'),area=element('div','v83CompareArea'),legend=element('p','small v83CompareLegend');let full=false;
 toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','v83CompareArea');area.id='v83CompareArea';controls.append(toggle);e.append(controls,area,legend);
 function paint(){
  const headings=full?['Fármaco / dosis de referencia','Mecanismo','FC','Inotropismo','RVS','GC','PA','RVP','Riesgo arrítmico','Uso principal','Acceso']:['Fármaco / dosis','FC','Inot.','RVS','GC','PA','RVP','Uso principal'];
  const table=makeTable(headings);table.table.classList.add('v83Comparison');if(!full){table.table.classList.add('v83Compact');table.table.tHead.rows[0].cells[2].title='Inotropismo'}
  for(const [group,rows] of groups){const tr=table.body.insertRow(),th=document.createElement('th');th.colSpan=headings.length;th.scope='colgroup';th.className='v83Group';th.textContent=group;tr.append(th);
   for(const [id,dose,...values] of rows){const d=D.find(x=>x.id===id);if(!d)continue;const r=table.body.insertRow(),td=r.insertCell(),a=element('a','',d.name+(d.reviewed?'':' *'));a.href='#'+id;td.append(a,element('p','small',dose));
    const visible=full?values:[...values.slice(1,7),values[8]];
    for(const v of visible){const cell=r.insertCell();cell.textContent=!full?v.replace('Variable','Var.'):v;if(cell.textContent!==v)cell.title=v;if(v.startsWith('↑'))cell.className='v83Up';if(v.startsWith('↓'))cell.className='v83Down'}
    if(full){const cell=r.insertCell(),access=element('div','v81Access '+(d.access?.level||'amber'));access.append(element('span','v81AccessDot'),element('span','',d.access?.text||'Acceso venoso no establecido'));cell.append(access)}
   }
  }
  area.replaceChildren(table.wrap);toggle.textContent=full?'Vista compacta':'Ampliar tabla';toggle.setAttribute('aria-expanded',String(full));
  legend.textContent='Dosis en µg/kg/min salvo unidades indicadas. FC: frecuencia cardíaca; Inot.: inotropismo; RVS/RVP: resistencias vasculares sistémicas/pulmonares; GC: gasto cardíaco; PA: presión arterial. ↑ / ↓ tendencias; ↔ escasa modificación; Var.: variable. * Ficha o preparación pendiente de confirmación local.'+(full?' Riesgo arrítmico cualitativo, no comparaciones de incidencia. Acceso según formulación, concentración y duración.':'');
 }
 toggle.onclick=()=>{full=!full;paint()};paint();
 const refs=element('div','sourceLinks');for(const [t,u] of [['EMCrit · Shock y vasoactivos','https://emcrit.org/ibcc/shock/'],['ESC · Insuficiencia cardíaca','https://doi.org/10.1093/eurheartj/ehab368']]){const a=element('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}e.append(specialDisclosure('Fuentes bibliográficas',refs));renderList();if(window.innerWidth<801)e.scrollIntoView({block:'start'});
}
function createV83Infusion(d){
 const host=element('section','specialInfusion v83Infusion');const k=d.special.kind,iso=k==='iso83',mil=k==='mil83',levo=k==='levo83',terli=k==='terli83';
 host.append(element('h3','specialTitle',terli?'Cálculo de dosis de referencia':'Calculadora de perfusión'));
 const pending=!d.reviewed; if(pending)host.append(notaInfo('Confirmar presentación y preparación con Farmacia.'));
 const field=(title,type='number')=>{const box=element('label','v83Field',title),i=element('input','control');i.type=type;if(type==='number'){i.min='0';i.step='any'}box.append(i);host.append(box);return i};
 const selector=(title,opts,cb,initial=opts[0][0])=>{const box=element('div','v83Selector');box.append(element('b','',title));const row=element('div','preparationOptions');let val=initial;for(const [v,t,rank] of opts){const b=element('button','preparationButton',t);if(rank!==undefined)prepTint(b,rank);b.type='button';b.onclick=()=>{val=v;paint();cb()};b.dataset.value=String(v);row.append(b)}function paint(){for(const b of row.children){const on=b.dataset.value===String(val);b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}}paint();box.append(row);host.append(box);return {get value(){return val},set(v){val=v;paint()}}};
 let prepSel,mode,weight,dose,load,ind;const f=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:3});
 if(terli){ind=selector('Indicación',[['var','Hemorragia variceal'],['shr','SHR · perfusión']],render);weight=field('Peso (kg)');dose=selector('Dosis diaria prescrita (mg de acetato)',[2,4,6,8,10,12].map(x=>[x,String(x)]),render)}else{
 prepSel=selector('Preparación (volumen final)',orderedPreparations(d.special.preparations).map(({p,i,rank})=>[i,p.label,rank]),render,0);
 if(iso)mode={value:'absolute'};
 weight=field('Peso (kg)');dose=field(iso?'Dosis prescrita (µg/min)':'Dosis de mantenimiento (µg/kg/min)');
 if(mil||levo)load=selector('Carga en 10 minutos', (mil?[0,25,50]:[0,6,12]).map(x=>[x,x===0?'Sin carga':x+' µg/kg']),render);
 }
 const result=element('div','selectedPreparation'),area=element('div','infusionTableArea');host.append(result,area);let order='';const copia=levo||iso||mil;if(copia)pautaPosible();
 function render(){
  if(!result)return;order='';if(copia&&pautaActual)pautaActual.limpiar();result.replaceChildren();area.replaceChildren();const w=Number(weight.value),wok=weight.value.trim()!==''&&w>=20&&w<=250;
  if(terli){const variceal=ind.value==='var';weight.parentElement.hidden=!variceal;// dose selector remains visible for reference in SHR only
   const dosebox=host.querySelectorAll('.v83Selector')[1];if(dosebox)dosebox.hidden=variceal;
   if(variceal){if(!wok){result.textContent='Introduce peso válido (20–250 kg).';return}const mg=w<50?1:w<=70?1.5:2;result.append(element('strong','',f(mg)+' mg IV cada 4 h'),element('p','small','Dosis inicial ponderal de acetato, condicionada a la presentación.'))}else{const mg=Number(dose.value);result.append(element('strong','',f(mg)+' mg/24 h · '+f(mg/24)+' mg/h'),element('p','small',mg+' unidades de 1 mg al día. Preparaciones pendientes de validación local; no generan orden.'));area.append(fixedReferenceTable({preparations:d.special.preparations,amountUnit:'mg',doseUnit:'mg/24 h',doses:[mg],daily:true}),element('p','small','—: la bolsa no contiene la dosis diaria completa. Recambiar en ≤24 h o antes si se agota; validar estabilidad y material con Farmacia.'))}return;
  }
  const p=d.special.preparations[Number(prepSel.value)],c=p.amountMg*1000/p.volumeMl,absolute=iso&&mode.value==='absolute';weight.parentElement.hidden=absolute;
  result.append(element('strong','',p.name),element('span','selectedConcentration',f(c)+' µg/ml'),element('p','small',p.detail));
  const n=Number(dose.value),max=iso?10:mil ? .75 : .2,min=iso?2:mil ? .125 : .05;
  const valid=dose.value.trim()!==''&&Number.isFinite(n)&&n>=min&&n<=max&&(absolute||wok);if(!valid)result.append(element('p','small','Introduce dosis dentro del intervalo de referencia seleccionado y peso si corresponde.'));
  if(valid){const ugmin=absolute?n:n*w,rate=ugmin*60/c,mg24=ugmin*1440/1000,loading=(load?.value||0)*w/1000,total=mg24+loading;
   result.append(element('strong','',ritmo(rate)+' ml/h'),element('p','small','Mantenimiento: '+f(mg24)+' mg/24 h. Duración teórica de una preparación: '+f(p.volumeMl/rate)+' h (respetar estabilidad).')); if(p.volumeMl/rate>24)result.append(element('p','warn','No prolongar el uso de una preparación más allá de su estabilidad; renovar antes de 24 h o antes si corresponde.'));
   if(load?.value){const lv=loading*1000/c;result.append(element('p','small','Carga: '+f(loading)+' mg · '+f(lv)+' ml de solución diluida en 10 min (ritmo '+f(lv*6)+' ml/h; programar volumen exacto). Valorar riesgo de hipotensión.'))}
   if(levo){const vials=Math.ceil(total/12.5);result.append(element('p','small','Carga + mantenimiento: '+f(total)+' mg; disponer de '+vials+' vial(es) como mínimo teórico. Preparar bolsas sucesivas según estabilidad; no administrar el sobrante. Si se supera el tiempo de uso, puede requerirse otro vial.'));order=`Levosimendán ${p.name.replace(/ finales de /,' ')} IV ${load.value?'carga '+ritmo(loading*6000/c)+' ml/h 10 min, luego ':'a '}${ritmo(rate)} ml/h (${f(n)} µg/kg/min, ${f(w)} kg) 24 h.`;ponerPauta(order,['Total '+f(total)+' mg ('+vials+' vial'+(vials>1?'es':'')+'); bolsas sucesivas según estabilidad.'])}
   if(mil)result.append(element('p','small','Comprobar ajuste renal y máximo diario de ficha técnica; la herramienta no decide la dosis.'));
   if(iso&&p.solvent==='SF 0,9 %')result.append(element('p','warn','Diluyente pendiente de confirmación para el sulfato; no se genera pauta copiable.'));
   if(mil||(iso&&p.solvent==='SG 5 %')){const prep=p.name.replace(/ finales de /,' '),carga=load?.value?'carga '+mlh(loading*6000/c)+' ml/h 10 min, luego ':'a ';order=`${iso?'Isoprenalina':'Milrinona'} ${prep} IV ${carga}${mlh(rate)} ml/h (${f(n)} ${absolute?'µg/min':'µg/kg/min, '+f(w)+' kg'}).`;ponerPauta(order)}
  }
  const doses=iso?[2,3,4,5,6,7,8,9,10]:mil?[.125,.2,.23,.25,.28,.33,.375,.38,.43,.5,.75]:[.05,.1,.2];
  const t=makeTable(['Dosis '+(absolute?'(µg/min)':'(µg/kg/min)'),'Ritmo (ml/h)']);{const ley=leyendaDosis(d.id);if(ley)area.append(ley)}for(const x of doses){const tr=t.body.insertRow();{const mk=marcaDosis(d.id,x);if(mk)tr.classList.add(mk)}tr.insertCell().textContent=f(x);const td=tr.insertCell();if(absolute||wok){const rate=ritmo(x*(absolute?1:w)*60/c);if(iso&&p.solvent==='SF 0,9 %')td.textContent=rate;else addTableChoice(td,rate,()=>{dose.value=String(x);render()},'Seleccionar '+f(x))}else td.textContent='—'}area.append(t.wrap);
 }
 weight.oninput=render;if(!terli)dose.oninput=render;render();return host;
}

// Distintivos visuales de los diluyentes documentados en cada ficha. No inferir
// compatibilidad de una mención textual (puede ser una contraindicación).
const DILUENT_TAGS={
 insulina_iv:['sf'],verapamilo:['direct'],acido_tranexamico:['direct'],haloperidol:['direct','water'],levomepromazina:['direct'],
 dexmedetomidina:['sf','sg5'],fentanilo:['sf','sg5'],rocuronio:['direct','sf','sg5'],succinilcolina:['direct'],etomidato:['direct'],sugammadex:['direct'],flumazenilo:['sf','sg5','rl'],ketamina:['sf','sg5'],remifentanilo:['sf','sg5','gs','sf045'],midazolam:['direct','sf'],morfina:['sf'],clorpromazina:['sf'],adenosina:['direct'],atropina:['direct'],metoprolol:['direct'],bicarbonato_1_6m:['direct'],propofol:['direct'],idarucizumab:['direct'],olanzapina:['water'],fenobarbital:['water'],
 adrenalina:['sg5','sf'],alteplasa:['sf'],amiodarona:['sg5'],ssh_ic:['sf'],
 gluconato_calcico:['sf','sg5'],dobutamina:['sg5','sf','gs','rl'],dopamina:['sg5','sf','gs','rl'],
 fenitoina:['sf'],fosfato_iv:['sf','sg5'],furosemida:['sf'],ferinject:['sf'],venofer:['sf'],
 somatostatina:['sf'],labetalol:['sg5'],levosimendan:['sg5'],naloxona:['sf','sg5'],nicardipino:['sf','sg5'],
 solinitrina_fuerte:['sg5','sf'],noradrenalina:['sg5'],pantoprazol:['sf','sg5'],
 magnesio_iv:['sf','sg5'],nitroprusiato:['sg5'],urapidilo:['sg5','sf','sg10'],
 valproato:['sf','sg5'],zoledronato:['sf','sg5'],albumina:['sf','sg5'],
 levetiracetam:['sf','sg5','rl'],diazepam:['direct'],lacosamida:['direct','sf','sg5','rl'],milrinona:['sf','sg5','sf045'],
 clevidipino:['direct'],esmolol:['direct'],terlipresina:['sf'],octreotida:['sf']
};
const DILUENT_LABELS={sf:'SF 0,9 %',sg5:'SG 5 %',sg10:'SG 10 %',gs:'Glucosalino',rl:'Ringer lactato',sf045:'NaCl 0,45 %',direct:'Sin diluir',water:'Agua para inyección'};
function diluentTags(d){
 const tags=element('div','diluentTags');
 for(const key of DILUENT_TAGS[d.id]||[])tags.append(element('span','diluentTag diluent-'+key,DILUENT_LABELS[key]));
 return tags;
}
// Texto de presentación: solo matices que no representan los distintivos.
// La frase original se conserva en los datos. Si cambia, mostrarla íntegra hasta revisar el resumen.
function renderDiluentCell(d){
 const tags=diluentTags(d),note=d.diluent;
 if(!tags.children.length&&!note)return null;
 const cell=element('div','v81PresentCell');cell.append(element('b','','Diluyentes'));
 if(tags.children.length)cell.append(tags);
 if(note)cell.append(element('p','',note));
 return cell;
}
// Calculadora de bolos: extremos prescritos, sin redondear fuera del intervalo.
function computeBolus(weight,row,amount,volume){
 const [title,low,high,cap=Infinity]=row;
 if(![weight,low,high,amount,volume].every(Number.isFinite)||weight<20||weight>250||low<=0||high<low||amount<=0||volume<=0||!(cap>0))return null;
 const min=Math.min(weight*low,cap),max=Math.min(weight*high,cap),options=[];
 // Enumerar medios envases; tolerancia únicamente para representación binaria.
 const step=amount/2, tol=1e-10;
 const first=Math.max(1,Math.ceil(min/step-tol)),last=Math.floor(max/step+tol);
 for(let i=first;i<=last;i++){const dose=i*step;if(dose>=min-tol&&dose<=max+tol&&dose<=cap+tol)options.push({containers:i/2,dose,ml:dose*volume/amount});}
 return {min,max,minMl:min*volume/amount,maxMl:max*volume/amount,options};
}
// Envases de dos tamaños: cubrir la dosis exacta minimizando sobrante; a igualdad, abrir menos viales.
function computeVialPlan(dose,sizes){
 if(!Number.isFinite(dose)||dose<=0||!Array.isArray(sizes)||sizes.length!==2||!sizes.every(x=>Number.isSafeInteger(x)&&x>0)||sizes[0]===sizes[1])return null;
 const [small,large]=[...sizes].sort((a,b)=>a-b),tol=Number.EPSILON*Math.max(dose,large)*4;
 let best=null;
 for(let big=0;big<=Math.ceil(dose/large);big++){
  const little=Math.max(0,Math.ceil((dose-big*large-tol)/small)),capacity=little*small+big*large,count=little+big;
  if(capacity<dose-tol)continue;
  if(!best||capacity<best.capacity||(capacity===best.capacity&&count<best.count))best={capacity,count,unused:Math.max(0,capacity-dose),vials:[{amount:small,count:little},{amount:large,count:big}].filter(v=>v.count>0)};
 }
 return best;
}
function createBolusCalculator(d){
 const conf=d.bolusCalc,unit=conf.unit||'mg',host=element('section','specialInfusion');const CARGA_EE={levetiracetam:15,valproato:10},cargaEE=row=>CARGA_EE[d.id]&&/estatus/i.test(row[0]);if((d.id==='fenitoina'||CARGA_EE[d.id])&&d.reviewed)pautaPosible();
 host.append(element('h3','specialTitle','Calculadora de dosis por peso'));
 host.append(element('p','small',fmt(conf.amount)+' '+unit+'/'+fmt(conf.volume)+' ml'+(conf.exactOnly?' · presentación de referencia':(' · '+conf.container))+'.'),notaInfo('Volumen del medicamento, no volumen final de dilución.'));
 const label=element('label','small',conf.exactOnly?'Peso corporal real (kg)':'Peso de dosificación (kg)'),weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.inputMode='decimal';weight.placeholder='Introducir peso';weight.id='bolusWeight';label.htmlFor=weight.id;
 host.append(label,weight);
 const result=element('div','');result.setAttribute('aria-live','polite');host.append(result);
 const vialPlan=conf.exactOnly&&Array.isArray(conf.vialSizes)&&conf.rows.every(row=>row[1]===row[2]);
 const number=vialPlan?x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:6}):fmt;
 const range=(x,y)=>Math.abs(x-y)<1e-10?number(x):number(x)+'–'+number(y);
 function render(){
  result.replaceChildren();if(weight.value.trim()===''||!Number.isFinite(Number(weight.value))||Number(weight.value)<20||Number(weight.value)>250){result.append(element('p','small','Introduce el peso de dosificación de un adulto (20–250 kg).'));return;}
  const conElegir=(d.id==='fenitoina'||CARGA_EE[d.id])&&d.reviewed,choice=conElegir?selectedOrderBox():null,hide=conf.exactOnly||conf.hideEquivalence;const headings=['Indicación','Dosis ('+unit+')','Volumen (ml)'];if(vialPlan)headings.push('Viales a abrir');else if(!hide)headings.push('Equivalencia práctica');const t=makeTable(headings);
  for(const row of conf.rows){const b=computeBolus(Number(weight.value),row,conf.amount,conf.volume);if(!b)continue;const tr=element('tr','');
   const name=element('td','');name.append(element('strong','',row[0]),element('div','small',range(row[1],row[2])+' '+unit+'/kg'+(row[3]?' · máx. '+fmt(row[3])+' '+unit:'')));
   const practical=element('td',''),doseCell=element('td','');
   const choose=(dose,btn)=>{
    selectCell(t.table,btn);const ml=dose*conf.volume/conf.amount;
    const base=d.name+' '+fmt(dose)+' '+unit+' ('+fmt(ml)+' ml)';
    let order=base+' IV',allowed=false;
    const timings={etomidato:' IV lento, sin diluir, en aproximadamente 30 s.',rocuronio:row[0].includes('secuencia')?' IV sin diluir en 10 s.':row[0].includes('convencional')?' IV sin diluir en 60 s.':null,succinilcolina:' IV sin diluir.',diazepam:' IV lento sin diluir, a 0,5–1 ml/min.',fentanilo:' IV lento en 2 min.',sugammadex:' IV sin diluir en 10 s.'};
    if(timings[d.id]){order=base+timings[d.id];allowed=d.reviewed;}
    if(d.id==='fenitoina'){const final=dose/5,minutes=Math.ceil(dose/25);order=d.name+' '+fmt(dose)+' '+unit+' ('+fmt(ml)+' ml) en SF 0,9 % hasta '+fmt(final)+' ml (5 mg/ml) IV en '+minutes+' min ('+ritmo(final*60/minutes)+' ml/h).';allowed=d.reviewed;}
    if(cargaEE(row)){order=base.replace(/^Ácido valproico \(valproato sódico\)/,'Valproato')+' en 100 ml SF 0,9 % IV en '+CARGA_EE[d.id]+' min.';allowed=d.reviewed;}
    choice.setOrder(order,allowed&&ml>=0.001);
   };
   const elegible=conElegir&&(d.id==='fenitoina'||cargaEE(row));
   if(!elegible){doseCell.textContent=range(b.min,b.max);practical.textContent=b.options.map(x=>fmt(x.containers)+' '+(x.containers>1?(conf.container==='vial'?'viales':conf.container+'s'):conf.container)+' ('+fmt(x.dose)+' '+unit+' · '+fmt(x.ml)+' ml)').join(' · ');tr.append(name,doseCell,element('td','',range(b.minMl,b.maxMl)));if(vialPlan){const plan=computeVialPlan(b.min,conf.vialSizes);const cell=element('td','');if(plan){cell.append(element('strong','',plan.vials.map(v=>v.count+' × '+fmt(v.amount)+' '+unit).join(' + ')),element('div','small','Sobrante: '+number(plan.unused)+' '+unit));}else cell.textContent='—';tr.append(cell);}else if(!hide)tr.append(practical);t.body.append(tr);continue}
   for(const dose of [...new Set([b.min,b.max])])addTableChoice(doseCell,fmt(dose),btn=>choose(dose,btn),'Seleccionar '+fmt(dose)+' '+unit);
   if(b.max>b.min){const input=element('input','control');input.type='number';input.min=String(b.min);input.max=String(b.max);input.step='any';input.placeholder='Otra dosis';input.setAttribute('aria-label','Dosis exacta '+row[0]);input.oninput=()=>{const q=Number(input.value);if(!input.value||q<b.min||q>b.max){choice.setOrder('');return}choose(q,input)};doseCell.append(input);}
   for(const x of b.options)addTableChoice(practical,fmt(x.containers)+' '+(x.containers>1?(conf.container==='vial'?'viales':conf.container+'s'):conf.container)+' ('+fmt(x.dose)+' '+unit+' · '+fmt(x.ml)+' ml)',btn=>choose(x.dose,btn));
   tr.append(name,doseCell,element('td','',range(b.minMl,b.maxMl)));if(!hide)tr.append(practical);t.body.append(tr);
  }result.append(t.wrap);if(choice)result.append(choice);
 }
 weight.addEventListener('input',render);render();
 host.append(vialPlan?notaInfo('Abrir los viales indicados y administrar solo la dosis y el volumen calculados. Desechar sobrante (uso único).','Se minimiza el sobrante y, a igualdad, el número de viales abiertos; no se estima el coste.'):conf.exactOnly?notaInfo('Dosis exacta sin redondeo ni equivalencia de envases.'):notaInfo('Las fracciones de 1/2 envase son opciones matemáticas dentro del intervalo; no se redondea una dosis exacta.','No equivalen al número de envases a abrir. Desechar sobrante según FT.'));
 if(d.id==='fenitoina')host.append(element('p','warn','La pauta seleccionable usa 5 mg/ml en SF y velocidad ≤25 mg/min. Reducir a 5–10 mg/min si procede por riesgo; monitorización ECG/PA y lavado con SF antes y después.'));
 if(conf.note)host.append(element('p','warn',conf.note));
 return host;
}

// Perfusiones por peso y por HORA: ruta separada de las tablas de vasoactivos por minuto.

function computeResponseInfusion(dose,factor,amount,volume){
 if(![dose,factor,amount,volume].every(Number.isFinite)||dose<=0||dose>10||factor<=0||factor>1||amount<=0||volume<=0)return null;
 const hourly=dose*factor,concentration=amount/volume;
 return {hourly,rate:hourly/concentration,concentration};
}
function createResponseInfusion(d){
 const conf=d.responseInfusion,host=element('section','specialInfusion');pautaPosible();
 host.append(element('h3','specialTitle','Perfusión según dosis eficaz de reversión'));
 host.append(element('p','small','Introducir la dosis acumulada eficaz de la nueva titulación tras recurrencia de depresión respiratoria. No la dosis total administrada durante toda la estancia.'));
 const label=element('label','small','Dosis eficaz acumulada (mg)'),input=element('input','control');input.type='number';input.inputMode='decimal';input.step='any';input.min='0.001';input.max='10';input.placeholder='Introducir dosis';input.id='responseDose_'+d.id;label.htmlFor=input.id;
 const result=element('div','infusionTableArea');result.setAttribute('aria-live','polite');
 host.append(label,input,result);
 function form(v){return v.toLocaleString('es-ES',{maximumFractionDigits:4});}
 function render(){
  result.replaceChildren();
  const dose=Number(input.value),p0=conf.preparations[0],x=computeResponseInfusion(dose,conf.factor,p0.amount,p0.volume);
  if(pautaActual)pautaActual.limpiar();
  if(!input.value.trim()||!x){result.append(element('p','small','Introduce una dosis válida mayor de 0 y hasta 10 mg; dosis mayores requieren valoración especializada.'));return;}
  result.append(element('h4','', 'Ritmo inicial orientativo: '+form(x.hourly)+' mg/h (60 % de la dosis eficaz por hora).'));
  const t=makeTable(['Preparación (volumen final)','Concentración','Ritmo (ml/h)']);
  for(const {p,rank} of orderedPreparations(conf.preparations)){const r=computeResponseInfusion(dose,conf.factor,p.amount,p.volume);const tr=element('tr',''),prep=prepTint(element('td',''),rank);prep.append(element('strong','',p.label),element('div','small',p.detail));const td=element('td','');addTableChoice(td,form(r.rate),btn=>{selectCell(t.table,btn);ponerPauta(`${d.name} ${form(p.amount)} mg en ${form(p.volume)} ml SF 0,9 % IV a ${mlh(r.rate)} ml/h (${form(r.hourly)} mg/h).`)},'Seleccionar '+form(r.rate)+' ml/h');tr.append(prep,element('td','',form(r.concentration*1000)+' µg/ml'),td);t.body.append(tr);}
  result.append(t.wrap);
 }
 input.addEventListener('input',render);render();
 host.append(element('p','warn','Ajustar por ventilación, recurrencia y abstinencia. Solo referencia matemática inicial; sin redosis automáticas. Confirmar preparación, dispositivo y ritmo con Farmacia/protocolo local.'));
 return host;
}

function computeHourlyInfusion(weight,dose,amount,volume,minutes=null){
 if(![weight,dose,amount,volume].every(Number.isFinite)||weight<20||weight>250||dose<=0||amount<=0||volume<=0||(minutes!==null&&(!Number.isFinite(minutes)||minutes<=0)))return null;
 const quantity=weight*dose,ml=quantity*volume/amount;
 return {quantity,ml,rate:minutes===null?ml:ml*60/minutes};
}
function computeMinuteInfusion(weight,dose,amount,volume){
 if(!Number.isFinite(dose)||dose<=0)return null;
 return computeHourlyInfusion(weight,dose*60,amount,volume);
}
function createHourlyInfusion(d){
 const minute=Boolean(d.minuteInfusion),conf=minute?d.minuteInfusion:d.hourlyInfusion,unit=conf.unit,period=minute?'min':'h',host=element('section','specialInfusion');pautaPosible();
 host.append(element('h3','specialTitle','Perfusión por peso · '+unit+'/kg/'+period));
 const prepLabel=element('b','','Seleccionar preparación'),prepOptions=element('div','preparationOptions'),chosen=element('div','selectedPreparation');
 const indicationLabel=element('b','','Indicación'),indicationOptions=element('div','preparationOptions'),indicationNote=element('p','small');
 let pi=0,ii=0;
 orderedPreparations(conf.preparations).forEach(({p,i,rank})=>{const b=prepTint(element('button','preparationButton',p.label),rank);b.dataset.prepIndex=String(i);b.type='button';b.onclick=()=>{pi=i;render()};prepOptions.append(b)});
 conf.indications.forEach((p,i)=>{const b=element('button','preparationButton',p.title);b.type='button';b.onclick=()=>{ii=i;render()};indicationOptions.append(b)});
 const wrap=element('div','weightInputGroup'),label=element('label','','Peso de dosificación (kg)'),weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.inputMode='decimal';weight.placeholder='Introducir peso';weight.id='hourlyWeight_'+d.id;label.htmlFor=weight.id;wrap.append(label,weight);
 const area=element('div','infusionTableArea');area.setAttribute('aria-live','polite');
 host.append(prepLabel,prepOptions,chosen,indicationLabel,indicationOptions,indicationNote,wrap,area,notaInfo('Verificar concentración, peso de dosificación, objetivo, monitorización y protocolo local.','Selecciona la dosis conforme a la indicación.'));
 function selected(list,index){[...list.children].forEach((b,i)=>{const on=Number(b.dataset.prepIndex??i)===index;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})}
 function render(){const p=conf.preparations[pi],ind=conf.indications[ii],kg=Number(weight.value);
  selected(prepOptions,pi);selected(indicationOptions,ii);chosen.replaceChildren();chosen.append(element('strong','',p.label),element('span','selectedConcentration',fmt(p.amount/p.volume)+' '+unit+'/ml'),element('p','small',p.detail));
  indicationNote.textContent=ind.note;area.replaceChildren();if(weight.value.trim()===''||!Number.isFinite(kg)||kg<20||kg>250){area.append(element('p','small','Introduce peso de dosificación de un adulto (20–250 kg).'));return;}
  const elegible=true,choice=selectedOrderBox(),solvent=element('select','control');
  const solvents=d.id==='dexmedetomidina'?['SF 0,9 %','SG 5 %']:['SF 0,9 %'];
  for(const name of solvents)solvent.append(new Option(name,name));area.append(element('label','small','Diluyente'),solvent);solvent.onchange=()=>choice.setOrder('');
  const cantidad=unit==='µg'&&p.amount>=1000&&d.id!=='dexmedetomidina'?fmt(p.amount/1000)+' mg':fmt(p.amount)+' '+unit;
  const order=(dose,r,loading=false)=>d.name+' '+cantidad+' en '+fmt(p.volume)+' ml '+solvent.value+' IV a '+mlh(r.rate)+' ml/h ('+fmt(dose)+' '+unit+'/kg'+(loading?' en '+fmt(ind.load.minutes)+' min, '+fmt(r.ml)+' ml':'/'+period)+', '+fmt(kg)+' kg).';
  if(ind.load){const l=ind.load,lt=makeTable(['Carga ('+unit+'/kg)','Dosis ('+unit+')','Volumen (ml)','ml/h durante '+fmt(l.minutes)+' min']);
   for(const dose of l.doses){const r=computeHourlyInfusion(kg,dose,p.amount,p.volume,l.minutes);if(!r)continue;const tr=lt.body.insertRow();tr.insertCell().textContent=fmt(dose);tr.insertCell().textContent=fmt(r.quantity);tr.insertCell().textContent=fmt(r.ml);if(elegible)addTableChoice(tr.insertCell(),ritmo(r.rate),btn=>{selectCell(lt.table,btn);choice.setOrder(order(dose,r,true))});else tr.insertCell().textContent=ritmo(r.rate);}
   area.append(element('h4','','Dosis de carga para sedación procedimental'),element('p','small','Dosis inicial total en perfusión IV durante '+fmt(l.minutes)+' minutos. No bolo directo. '+l.note),lt.wrap);
  }
  if(ind.load)area.append(element('h4','','Perfusión de mantenimiento'));
  const t=makeTable(['Dosis ('+unit+'/kg/'+period+')',unit+'/h','Velocidad (ml/h)']);
  for(const dose of ind.doses){const r=minute?computeMinuteInfusion(kg,dose,p.amount,p.volume):computeHourlyInfusion(kg,dose,p.amount,p.volume);if(!r)continue;const tr=t.body.insertRow(),cell=tr.insertCell();cell.textContent=fmt(dose);if(d.id==='dexmedetomidina'&&((ii===0&&dose===0.7)||(ii===2&&[0.6,0.7].includes(dose)))||d.id==='remifentanilo'&&[0.1,0.125,0.15].includes(dose))cell.append(element('div','small','Inicio habitual'));tr.insertCell().textContent=fmt(r.quantity);if(elegible)addTableChoice(tr.insertCell(),ritmo(r.rate),btn=>{selectCell(t.table,btn);choice.setOrder(order(dose,r))});else tr.insertCell().textContent=ritmo(r.rate);}area.append(t.wrap);if(elegible)area.append(choice);

 }
 weight.addEventListener('input',render);render();return host;
}

// Cálculos de dosis exacta por peso: consulta, no orden ni redondeo de la dosis.
// El selector no aplica ninguna dosis hasta elegir el tramo explícitamente.
function computeWeightDoseReference(weight,option,conf){
 if(typeof weight!=='number'||!Number.isFinite(weight)||weight<20||weight>250||!option||!Number.isFinite(option.factor)||option.factor<=0||!Number.isFinite(conf.containerDose)||conf.containerDose<=0)return null;
 const dose=Number((weight*option.factor).toFixed(8));
 const containers=Math.ceil(dose/conf.containerDose);
 const ml=conf.containerVolume?dose*conf.containerVolume/conf.containerDose:null;
 if(conf.finalVolume&&(!(ml>0)||ml>=conf.finalVolume))return null;
 return {dose,containers,ml};
}
function createWeightDoseReference(d){
 const conf=d.weightDoseReference,host=element('section','specialInfusion weightDoseReference');
 host.append(element('h3','specialTitle',conf.title));
 const weight=element('input','control');weight.type='number';weight.min='20';weight.max='250';weight.step='0.1';weight.inputMode='decimal';weight.placeholder='Peso corporal real (kg)';weight.setAttribute('aria-label','Peso corporal real (kg)');host.append(weight);
 let selected=conf.selectorLabel?null:conf.options[0];
 const buttons=[];
 if(conf.selectorLabel){
  const group=element('div','preparationOptions');group.setAttribute('role','group');group.setAttribute('aria-label',conf.selectorLabel);
  host.append(element('b','',conf.selectorLabel),group);
  for(const opt of conf.options){
   const b=element('button','preparationButton',opt.label);b.type='button';b.setAttribute('aria-pressed','false');
   b.onclick=()=>{selected=opt;for(const [button,entry] of buttons){const on=entry===selected;button.classList.toggle('active',on);button.setAttribute('aria-pressed',String(on))}render()};
   buttons.push([b,opt]);group.append(b);
  }
 }
 const result=element('div','selectedPreparation');result.setAttribute('aria-live','polite');host.append(result);
 const f=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:6});
 function render(){
  result.replaceChildren();
  if(!selected){result.append(element('p','small','Selecciona el rango de INR para calcular la dosis.'));return;}
  const value=weight.value.trim()===''?NaN:Number(weight.value),r=computeWeightDoseReference(value,selected,conf);
  if(!r){result.append(element('p','weightWarning','Introduce un peso adulto válido entre 20 y 250 kg.'));return}
  result.append(element('strong','',f(r.dose)+' '+conf.unit+' IV'),element('p','small',f(selected.factor)+' '+conf.unit+'/kg · '+f(value)+' kg'));
  if(r.ml!==null)result.append(element('p','',f(r.ml)+' ml de medicamento'));
  result.append(element('p','',r.containers+' '+conf.container+(r.containers===1?'':conf.container==='vial'?'es':'s')+' a abrir (no administrar el sobrante).'));
  if(conf.finalVolume)result.append(element('p','small','Completar a '+f(conf.finalVolume)+' ml con '+conf.solvent+'; perfundir en '+f(conf.durationMinutes)+' min ('+f(conf.finalVolume*60/conf.durationMinutes)+' ml/h).'));
 }
 weight.addEventListener('input',render);render();host.append(notaInfo(conf.note,'Administrar solo la dosis calculada, no el contenido completo de todos los envases.'));return host;
}

function show(id,scroll){if(!completo){pendiente=[id,scroll];const e=$('drugDetail');e.replaceChildren(element('p','blank','Cargando ficha…'));return}const d=D.find(x=>x.id===id);if(!d)return;if(current!==id)$('genericAccordion').open=false;current=id;if(location.hash!=='#'+id){if(movil()&&!document.body.classList.contains('vadeFicha'))history.pushState({vadeFicha:1},'','#'+id);else history.replaceState(history.state,'','#'+id)}const e=$('drugDetail');const stored=$('lyticBox');if(stored&&stored.parentNode!==$('lyticHome'))$('lyticHome').append(stored);document.querySelectorAll('#lyticBox .pesoOculto').forEach(x=>x.classList.remove('pesoOculto'));e.replaceChildren();const pauta=crearPautaFicha();
const hd=element('div','drugHead'),hwrap=element('div','');const h2=element('h2','',d.name);if(d.sigla)h2.append(element('span','sigla',' – '+d.sigla));hwrap.append(h2,element('div','subdrug',d.brand+' · '+d.routes),distintivos(d));
if(d.briefMechanism||(['adrenalina','dopamina','dobutamina','levosimendan','isoprenalina'].includes(d.id)&&d.mechanism))hwrap.append(element('div','mechanismBrief',d.briefMechanism||d.mechanism));const star=makeStar(id);star.id='detailStar';hd.append(hwrap,star);e.append(hd);/* Vasoactivos y antiHTA: sin enlace repetido al comparador; ya está en los accesos de arriba (Javier, 21/12/2026). */if(id==='furosemida'||id==='ssh_ic'){const a=element('a','v83CompareLink','↔ Protocolo de descongestión y resistencia diurética');a.href='#protocolo-diuresis';e.append(a)}
if(STATUS_IDS.has(id)){const a=element('a','v83CompareLink','↔ Algoritmo de estatus epiléptico');a.href='#estatus-epileptico';e.append(a)}
const present=element('div','v38PresentationHeader v81Presentation');for(const [title,value] of [['Presentación',d.presentation],['Diluyentes',d.diluent],['Administración',d.administration]]){if(title==='Diluyentes'){const cell=renderDiluentCell(d);if(cell)present.append(cell);continue}if(value||(title==='Administración'&&d.lightProtection)){const cell=element('div','v81PresentCell');cell.append(element('b','',title));if(title==='Administración'&&d.lightProtection){cell.append(conIcono('sol',element('span','lightProtectionTag','Fotoproteger')));if(!/^proteger\b.*\bluz\b/i.test(d.lightProtection))cell.append(element('p','small',d.lightProtection))};if(value)cell.append(element('p','',value));present.append(cell)}}if(present.children.length)e.append(present);
if(d.notes){e.append(specialDisclosure(d.noteTitle||'Nota importante',d.notes,'v81Note v83Note'))}
const doseCard=element('section','dosePanel'+(d.reviewed?'':' pending')+(['aas','clopidogrel','prasugrel','ticagrelor','triflusal'].includes(d.id)?' antiagDose':''));doseCard.append(element('h3','','Dosis'));
const resumen=d.referenceShort||d.dosingBrief||d.dosing,remite=d.doseRows?.length&&(!resumen||/consultar|según el escenario/i.test(resumen));if(resumen&&!remite)doseCard.append(selectorIndicaciones(posologyText(resumen,d.id,true)));if(remite)showDoseRows(d,doseCard);e.append(doseCard);
const indic=renderIndications(d);e.append(indic);
const toolsPanel=element('section','v82Prescription');
if(d.bolusCalc)toolsPanel.append(createBolusCalculator(d));
if(d.weightDoseReference)toolsPanel.append(createWeightDoseReference(d));
if(d.responseInfusion)toolsPanel.append(createResponseInfusion(d));
if(d.hourlyInfusion)toolsPanel.append(createHourlyInfusion(d));
if(d.minuteInfusion)toolsPanel.append(createHourlyInfusion(d));
if(d.reviewed){const bp=botonesPauta((d.doseRows||[]).filter(it=>it.copy&&esPautaCompleja(it.copy)).map(it=>({label:it.title,copy:it.copy})));if(bp)toolsPanel.append(bp)}
const copyPautas=(d.id==='atropina'||d.id==='furosemida'||d.doseRows?.length)?null:createPautaCopies(d);if(copyPautas)toolsPanel.append(copyPautas);
if(d.id==='fosfato_iv'){toolsPanel.append(createPhosphateCalculator(),relatedPhosphateLink(id))}else if(d.id==='fosfatos_orales'){toolsPanel.append(relatedPhosphateLink(id))}
if(d.special?.kind&&d.special.kind!=='none'&&d.special.kind!=='amiodarone'&&d.id!=='adenosina'){const inf=createSpecialInfusion(d);if(inf)toolsPanel.append(inf)}
if(!d.special&&(id==='ferinject'||id==='venofer'))toolsPanel.append(createIronCalc(id));
if(d.id.startsWith('bicarbonato_'))toolsPanel.append(VadeCalc75.bicarbonate(d));
if(id==='albumina')toolsPanel.append(VadeCalc75.albumin());
if(id==='valproato'){const host=element('section','specialInfusion');host.append(element('h3','specialTitle','Preparaciones de perfusión continua'));const t=makeTable(['Cantidad','Volumen final','Concentración']);for(const [mg,ml] of [[400,250],[800,500]]){const tr=t.body.insertRow();for(const v of [mg+' mg',ml+' ml','1,6 mg/ml'])tr.insertCell().textContent=v;}host.append(t.wrap,element('p','small','Individualizar dosis total diaria incluida la carga; no iniciar automáticamente una perfusión tras carga.'));toolsPanel.append(host);}
if(d.fixedInfusionReference){const ref=d.fixedInfusionReference,host=element('section','specialInfusion');host.append(element('h3','specialTitle',ref.title),fixedReferenceTable(ref),notaInfo(ref.note));toolsPanel.append(host)}
if(d.infusionReference){
 const ref=d.infusionReference, amountUnit=ref.amountUnit||'mg';
 for(const indication of ref.indications){
  const host=element('section','specialInfusion');
  host.append(element('h3','specialTitle',indication.title),posologyText(indication.text,d.id));
  const table=makeTable(['Preparación (volumen final)','Concentración',ref.preparationHeading||'Preparación con SF 0,9 %']);
  for(const {p,rank} of orderedPreparations(ref.preparations)){const tr=document.createElement('tr');tr.append(prepTint(element('td','',p.label),rank),element('td','',fmt((p.amount??p.amountMg)/p.volumeMl)+' '+amountUnit+'/ml'),element('td','',p.detail));table.body.append(tr)}
  host.append(table.wrap);
  pautaPosible();const cant=p=>p.amount??p.amountMg,pauta=(p,rate,dosis)=>`${d.name} ${fmt(cant(p))} ${amountUnit} en ${fmt(p.volumeMl)} ml SF 0,9 % IV a ${mlh(rate)} ml/h (${dosis}).`,celda=(tr,zona,p,rate,dosis)=>addTableChoice(tr.insertCell(),ritmo(rate),btn=>{selectCell(zona,btn);ponerPauta(pauta(p,rate,dosis))},'Seleccionar '+ritmo(rate)+' ml/h');
  if(d.id==='fentanilo'){for(const {p,rank} of orderedPreparations(ref.preparations)){const t=makeTable(['Dosis (µg/h)','Velocidad (ml/h)']);host.append(prepTint(element('h4','',p.label),rank));for(const q of [25,50,75,100,150,200]){const tr=t.body.insertRow();tr.insertCell().textContent=fmt(q)+(q<=50?' · Inicio':' · Mantenimiento');const rate=q*p.volumeMl/cant(p);celda(tr,host,p,rate,fmt(q)+' µg/h');}host.append(t.wrap);}}
  if(d.id!=='fentanilo'){
   const choices={ketamina:[[0.1,0.2,0.3],[1,2,3,4,5],[1,2,3,4,5,7.5]],rocuronio:[[0.3,0.4,0.5,0.6]],midazolam:[[0.03,0.05,0.1,0.15,0.2],[0.05,0.1,0.2,0.5,1,1.5,2]],morfina:[[0.8,1,2,3,5,10]]};
   const doses=choices[d.id]?.[ref.indications.indexOf(indication)]||[],byWeight=d.id!=='morfina',w=element('input','control'),area=element('div','');w.type='number';w.min='20';w.max='250';w.step='0.1';w.placeholder='Peso de dosificación (kg)';if(byWeight)host.append(w);host.append(area);
   const render=()=>{area.replaceChildren();const kg=byWeight?Number(w.value):1;if(byWeight&&(!w.value||kg<20||kg>250))return;for(const {p,rank} of orderedPreparations(ref.preparations)){const t=makeTable(['Dosis (mg/'+(byWeight?'kg/':'')+'h)','Velocidad (ml/h)']);area.append(prepTint(element('h4','',p.label),rank));for(const q of doses){const tr=t.body.insertRow();tr.insertCell().textContent=fmt(q);const rate=q*kg*p.volumeMl/cant(p);celda(tr,area,p,rate,byWeight?fmt(q)+' mg/kg/h, '+fmt(kg)+' kg':fmt(q)+' mg/h');}area.append(t.wrap);}};w.oninput=()=>{if(pautaActual)pautaActual.limpiar();render()};render();
  }
  host.append(notaInfo('Comprobar compatibilidad y estabilidad de la preparación.'));
  toolsPanel.append(host);
 }
 const antidote=ref.antidote===null?null:(ref.antidote||'flumazenilo');if(antidote){const a=element('a','v83CompareLink','Consultar '+antidote+' (reversión; valorar contraindicaciones)');a.href='#'+antidote;toolsPanel.append(a);}
}
if(d.mathInfusion)toolsPanel.append(VadeCalc75.manualInfusion(d));
// Calculadora de trombólisis, como preparación, antes de los apartados clínicos complementarios.
const lyticBox=$('lyticBox'),lyticHome=$('lyticHome');
if(id==='alteplasa'||id==='tenecteplasa'){
const opt=($('lyticType')); opt.replaceChildren();
const types=id==='alteplasa'?[['alteplase_stroke','Alteplasa · ictus isquémico'],['alteplase_mi','Alteplasa · IAM, pauta acelerada'],['alteplase_pe','Alteplasa · TEP de alto riesgo']]:[['tenecteplase_stroke','Tenecteplasa · ictus isquémico (vial 25 mg)'],['tenecteplase_mi','Tenecteplasa · IAM (presentación IAM)']];
for(const [value,label] of types){const o=document.createElement('option');o.value=value;o.textContent=label;opt.append(o)}
$('lyticWeight').value='';$('lyticAccordion').open=true;toolsPanel.append(lyticBox);
}else{lyticHome.append(lyticBox);$('lyticAccordion').open=false}

const adjustments=sectionGroup(d,t=>/^ajustes?/.test(t));
const details=sectionGroup(d,t=>!/^ajustes?|^monitorizaci[oó]n|^interacciones|farmacocin[eé]tica|^precauciones|contraindicaciones y precauciones|^vía|^condiciones de administración|^indicaciones y seguridad/.test(t));
// «Detalle posológico» siempre que la ficha lo tenga; no repite las filas cuyas cifras ya se ven arriba,
// y en las fichas con tarjetas de dosis muestra cada paso con su pauta completa.
const cifras=t=>(String(t||'').match(/\d+(?:[.,]\d+)?(?:\s?[a-zµ%]+(?:\/[a-z]+)*)?/gi)||[]).map(x=>x.replace(/\s+/g,' ').replace(/(minutos?|min)$/i,'min').replace(/horas?$/i,'h').toLowerCase()),arriba=new Set(cifras(resumen));
const detTexto=d.dosing&&!(d.special?.kind==='dose_cards'&&!/\d/.test(d.dosing))?d.dosing:'',enDetalle=new Set(cifras(detTexto));
const filasDetalle=remite?[]:(d.doseRows||[]).filter(it=>cifras(it.text).some(x=>!arriba.has(x)&&!enDetalle.has(x))),detFilas=filasDetalle.length>0;
const pasos=d.special?.kind==='dose_cards'?d.special.cards.map(c=>({title:c.title.replace(/\s*·\s*seleccionar$/i,''),text:(c.choices?c.choices.map(x=>x.copy):[c.copy]).filter(Boolean).map(x=>x.replace(/[;,]\s*(monitorizar|con) (ECG|PA)[^;]*$/i,'').replace(/\s*\.?$/,'.')).join('\n')})):[];
const detailNeeded=(d.referenceShort&&d.referenceShort!==d.dosing)||(d.dosingBrief&&d.dosingBrief!==d.dosing)||details.length||adjustments.length||d.ajuste||d.doseRows?.length||toolsPanel.children.length||pasos.length;
if(detailNeeded||d.referenceTable){const det=element('details','detailDose');det.append(element('summary','','Detalle posológico'));const body=element('div','doseBody');if(detTexto)body.append(posologyText(detTexto,d.id,false));if(d.referenceTable){const t=d.referenceTable;body.append(element('h4','',t.title));const table=makeTable(t.headers);for(const row of t.rows){const tr=document.createElement('tr');for(const v of row)tr.append(element('td','',v));table.body.append(tr)}body.append(table.wrap,element('p','small',t.note))}if(pasos.length){const ul=element('div','doseRows');for(const p of pasos){const line=element('div','doseRow'),t=element('div','doseRowText'),l=element('ul','posologyList');for(const x of p.text.split('\n'))l.append(element('li','',x));t.append(element('b','',p.title),l);line.append(t);ul.append(line)}body.prepend(ul)}if(detFilas)showDoseRows({...d,doseRows:filasDetalle},body);if(details.length)body.append(infoItems(details));{const aj=ajusteRenalHepatico(d,adjustments);if(aj)body.append(aj)}det.append(body);e.append(det)}
if(toolsPanel.children.length){toolsPanel.append(pauta.el);pauta.el.hidden=!pauta.el.classList.contains('lleno');e.append(toolsPanel);toolsPanel.querySelectorAll('details.calcAccordion').forEach(x=>x.open=true);if(id==='alteplasa'||id==='tenecteplasa')calcLytic()}
const prep=sectionGroup(d,t=>/^vía(?!, vigilancia)|^condiciones de administración/.test(t));
if(d.preparationDetail||prep.length||d.compatibility||d.stability){const body=element('div','infoItems');if(d.preparationDetail)body.append(infoItems([{title:'Preparación',text:d.preparationDetail}]));if(prep.length)body.append(infoItems(prep));if(d.compatibility)body.append(infoItems([{title:'Incompatibilidades fisicoquímicas',text:d.compatibility}]));if(d.stability)body.append(infoItems([{title:'Conservación y estabilidad',text:d.stability}]));addDisclosure(e,'Preparación de la perfusión',body)}
const monitoring=sectionGroup(d,t=>/^monitorizaci[oó]n|^vía, vigilancia/.test(t));
if(monitoring.length||d.monitoring||d.care||d.extravasation||d.monitoringExtra){const body=element('div','infoItems');if(monitoring.length)body.append(infoItems(monitoring));for(const [title,value] of [['Monitorización',d.monitoring],['Cuidados',d.care],['Controles y cuidados',d.monitoringExtra]])if(value)body.append(infoItems([{title,text:value}]));if(d.extravasation)body.append(specialDisclosure('Actuación ante extravasación',d.extravasation,'clinicalFold v81Extra'));addDisclosure(e,'Monitorización y cuidados',body)}
if(d.adverse)addDisclosure(e,'Reacciones adversas',d.adverse);
const interactions=sectionGroup(d,t=>/^interacciones/.test(t));if(d.interactions||interactions.length)addDisclosure(e,'Interacciones farmacológicas',d.interactions||infoItems(interactions));
if(d.mechanism)addDisclosure(e,'Mecanismo de acción',d.mechanism);
const kinetics=sectionGroup(d,t=>/farmacocin[eé]tica/.test(t));if(kinetics.length)addDisclosure(e,'Farmacocinética clínica',infoItems(kinetics));else if(d.clinicalKinetics)addDisclosure(e,'Farmacocinética clínica',d.clinicalKinetics);
e.append(specialSources(d));
// Orden: dosis y calculadora arriba (tras la nota importante); presentación e indicaciones después.
if(toolsPanel.isConnected)doseCard.after(toolsPanel);(toolsPanel.isConnected?toolsPanel:doseCard).after(...[e.querySelector(':scope>.v81Presentation'),indic].filter(Boolean));
fichaIndice(e);
renderList();if(scroll&&window.innerWidth<801)e.scrollIntoView({behavior:'smooth',block:'start'})}
// Índice de apartados de la ficha: fila de accesos (fija arriba en el móvil) para saltar a la
// dosis, la calculadora, el detalle, la preparación, la monitorización o las fuentes sin
// recorrer toda la ficha. Abre el desplegable si el apartado está cerrado.
// Peso único de la ficha: un campo en la fila fija que rellena todas sus tablas y calculadoras.
let pesoFicha='70';
function camposPeso(e){return [...e.querySelectorAll('input[type=number]')].filter(i=>!i.closest('.fichaIndice')&&/peso|weight/i.test([...(i.labels||[])].map(l=>l.textContent).join(' ')+' '+(i.placeholder||'')+' '+i.id))}
function pesoUnico(e){const campos=camposPeso(e);if(!campos.length)return null;
 const lab=element('label','pesoFicha'),inp=element('input','');inp.type='number';inp.min='20';inp.max='250';inp.step='0.1';inp.inputMode='decimal';inp.value=pesoFicha;inp.id='pesoFicha';inp.setAttribute('aria-label','Peso del paciente (kg)');lab.append(icono('peso'),inp,' kg');
 for(const c of campos){c.classList.add('pesoOculto');for(const l of c.labels||[])l.classList.add('pesoOculto');const g=c.closest('.weightInputGroup');if(g)g.classList.add('pesoOculto')}
 const aplicar=()=>{pesoFicha=inp.value;for(const c of camposPeso(e))if(c.value!==inp.value){c.value=inp.value;c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}))}};
 inp.addEventListener('input',aplicar);aplicar();return lab}
function fichaIndice(e){const destinos=[];const anadir=(nombre,el)=>{if(el)destinos.push([nombre,el])};
const plegable=re=>[...e.querySelectorAll(':scope>details')].find(x=>re.test(x.querySelector('summary')?.textContent||''));
const calc=e.querySelector(':scope>section.v82Prescription');
anadir('Dosis',e.querySelector(':scope>section.dosePanel'));if(calc&&calc.children.length)anadir(calc.querySelector('input,.cellChoice,.pautaElegir,.v38DoseChoices button')?'Calculadora':'Pautas',calc);
anadir('Detalle',e.querySelector(':scope>details.detailDose'));anadir('Preparación',plegable(/^Preparaci/));anadir('Monitorización',plegable(/^Monitorizaci/));anadir('Fuentes',plegable(/^Fuentes/));
const peso=pesoUnico(e);if(destinos.length<3&&!peso)return;const nav=element('nav','fichaIndice');nav.setAttribute('aria-label','Apartados de la ficha');
const lista=element('button','fichaIndiceLista','↑ Lista');lista.type='button';lista.onclick=()=>{if(movil()){volverLista();return}const s=$('drugSearch');s.scrollIntoView({behavior:'smooth',block:'center'});s.focus({preventScroll:true})};nav.append(lista);if(peso)nav.append(peso);
for(const [nombre,el] of destinos){const b=element('button','',nombre);b.type='button';b.onclick=()=>{if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})};nav.append(b)}
const head=e.querySelector(':scope>.drugHead');if(head)head.after(nav);else e.prepend(nav)}
function val(id){const s=$(id).value.trim().replace(',','.');return s===''?NaN:Number(s)}
function createIronCalc(drug){const host=element('section','ironCalc');const details=element('details','calcAccordion');const summary=document.createElement('summary');const text=element('span','');text.append(element('span','accordionName',drug==='ferinject'?'Calculadora de necesidad de hierro · Ferinject':'Calculadora de hierro · Ganzoni / Venofer'),element('span','accordionSub','Peso + Hb → necesidad acumulada y límites de administración'));summary.append(text,element('span','accordionSide'));details.append(summary);const body=element('div','calcAccordionBody');const grid=element('div','calcgrid');const weightBox=element('div','inputgroup'),hbBox=element('div','inputgroup');weightBox.innerHTML='<label for="ironWeight">Peso (kg)</label><input id="ironWeight" class="control" type="number" min="15" max="350" step="0.1" inputmode="decimal" placeholder="Peso">';hbBox.innerHTML='<label for="ironHb">Hemoglobina (g/dL)</label><input id="ironHb" class="control" type="number" min="1" max="25" step="0.1" inputmode="decimal" placeholder="Hb">';grid.append(weightBox,hbBox);if(drug==='ferinject'){const route=element('div','inputgroup');route.innerHTML='<label for="ironRoute">Administración</label><select class="control" id="ironRoute"><option value="infusion">Perfusión IV</option><option value="injection">Inyección IV</option></select>';grid.append(route)}body.append(grid);if(drug==='ferinject'){const label=element('label','checkline');label.innerHTML='<input id="ironDialysis" type="checkbox"> Paciente en hemodiálisis (máximo 200 mg/día)';body.append(label)}const result=element('div','calcresult','Introduce peso y Hb para calcular.');result.id='ironResult';result.setAttribute('aria-live','polite');body.append(result,element('div','warn',drug==='ferinject'?'Solo ≥14 años; aplicar tabla y límites de ficha técnica. No elegir automáticamente indicación ni pauta.':'Cálculo de Ganzoni según FT. No es una orden de administración ni determina de forma automática número o frecuencia de perfusiones.'));details.append(body);host.append(details);
function update(){const w=Number(weightBox.querySelector('input').value),hb=Number(hbBox.querySelector('input').value);result.replaceChildren();result.className='calcresult';if(!(w>=15&&w<=350&&hb>=1&&hb<=25)){result.textContent='Introduce peso de 15–350 kg y Hb de 1–25 g/dL.';return}if(drug==='ferinject'){let total;if(w<35)total=w*(hb<10?30:15);else if(w<70)total=hb<10?1500:hb<14?1000:500;else total=hb<10?2000:hb<14?1500:500;const route=body.querySelector('#ironRoute').value,hd=body.querySelector('#ironDialysis').checked;const maxByKg=w*(route==='infusion'?20:15);const maxAdmin=Math.min(total,1000,maxByKg,hd?200:Infinity);const n=Math.ceil(total/Math.max(maxAdmin,1));result.append(element('strong','',fmt(total)+' mg de hierro necesarios'));result.append(element('div','small','Máximo orientativo de esta administración: '+fmt(maxAdmin)+' mg ('+fmt(maxAdmin/50)+' ml de Ferinject). '+(hd?'Hemodiálisis: no superar 200 mg/día. ':'')+'Límite semanal 1.000 mg; si se requieren dosis adicionales, respetar al menos 7 días. Tabla oficial para ≥14 años.'));if(n>1)result.append(element('div','small','La necesidad total supera una administración: individualizar fraccionamiento y tiempos según FT.'));if(maxAdmin<100)result.append(element('div','small','Dosis inferior a 100 mg: verificar viabilidad y presentación antes de prescribir.'));}
else{const target=w<35?13:15;if(hb>=target){result.classList.add('error');result.textContent='Hb igual o superior al objetivo de la fórmula ('+fmt(target)+' g/dL). Revalorar indicación y depósitos; no generar dosis automática.';return}const stores=w<35?15*w:500,total=w*(target-hb)*2.4+stores;result.append(element('strong','',fmt(total)+' mg de déficit de hierro'));result.append(element('div','small','Equivalente teórico a '+fmt(total/20)+' ml de Venofer 20 mg/ml. En adultos, dosis habituales 100–200 mg IV por administración, 1–3 veces por semana. Individualizar total y fraccionamiento.'));result.append(element('div','small','Ganzoni: objetivo Hb '+fmt(target)+' g/dL; depósitos '+fmt(stores)+' mg.'))}}
body.querySelectorAll('input,select').forEach(x=>x.addEventListener('input',update));return host}

function calculate(){$('copyCalc').hidden=true;const dose=val('orderedDose'),amount=val('drugAmount'),vol=val('finalVolume'),kg=val('patientWeight'),kind=$('doseKind').value,unit=$('drugAmountUnit').value,out=$('genericResult');out.className='calcresult';lastCopy='';if(![dose,amount,vol].every(x=>Number.isFinite(x)&&x>0)){out.textContent='Introduce dosis prescrita, cantidad del medicamento y volumen final positivos.';return}if(kind.includes('kg')&&!(kg>=1&&kg<=350)){out.textContent='Introduce el peso en kg para esta pauta.';return}
const mg=kind.startsWith('mg')||kind.startsWith('mcg');if((mg&&unit!=='mg')||(kind.startsWith('UI')&&unit!=='UI')||(kind.startsWith('mmol')&&unit!=='mmol')||(kind.startsWith('mEq')&&unit!=='mEq')){out.classList.add('error');out.textContent='Dosis y preparado usan unidades incompatibles.';return}
let rate=0,text='',bolus=kind==='mgkgdose';switch(kind){case'mcgkgmin':rate=dose*kg*60/1000;text=fmt(dose*kg)+' µg/min';break;case'mgkgh':rate=dose*kg;text=fmt(rate)+' mg/h';break;case'mgkgdose':rate=dose*kg;text=fmt(rate)+' mg/dosis';break;case'mgh':rate=dose;text=fmt(rate)+' mg/h';break;case'mcgmin':rate=dose*60/1000;text=fmt(dose)+' µg/min';break;case'mgmin':rate=dose*60;text=fmt(dose)+' mg/min';break;case'UIh':rate=dose;text=fmt(rate)+' UI/h';break;case'UIkgh':rate=dose*kg;text=fmt(rate)+' UI/h';break;case'mmolh':rate=dose;text=fmt(rate)+' mmol/h';break;case'mEqh':rate=dose;text=fmt(rate)+' mEq/h';break;default:out.textContent='Unidad no válida';return}
const conc=amount/vol,ml=rate/conc;if(!Number.isFinite(ml)||ml<=0||ml>1e6){out.classList.add('error');out.textContent='Resultado matemático no válido.';return}const label=bolus?'ml por dosis':'ml/h',final=fmt(ml)+' '+label;out.replaceChildren();out.append(element('strong','',final),element('div','small','Equivalente a '+text+' · concentración '+fmt(conc)+' '+unit+'/ml.'));lastCopy=''}
function calcLytic(){const kg=val('lyticWeight'),type=$('lyticType').value,out=$('lyticResult');out.replaceChildren();if(/^alteplase/.test(type))pautaPosible();if(pautaActual)pautaActual.limpiar();if(!(kg>=20&&kg<=250)){out.textContent='Introduce peso entre 20 y 250 kg.';return}let text='';if(type==='alteplase_stroke'){const tot=Math.min(90,kg*.9),bolus=tot*.1;text=`Alteplasa ICTUS · total ${fmt(tot)} mg; bolo 10% ${fmt(bolus)} mg en 1 min; inmediatamente después perfusión 60 min ${fmt(tot-bolus)} mg (máx. 90 mg). A 1 mg/ml: bolo ${fmt(bolus)} ml, perfusión ${ritmo(tot-bolus)} ml/h. Si viales de 50 mg, disponer de ${Math.ceil(tot/50)}; administrar solo dosis calculada.`}else if(type==='alteplase_mi'){const a=kg>=65?50:0.75*kg,b=kg>=65?35:0.5*kg;text=`Alteplasa IAM (90 min): total ${fmt(15+a+b)} mg; bolo 15 mg; ${fmt(a)} mg en 30 min; ${fmt(b)} mg en 60 min. Si reconstituida a 1 mg/ml, respectivamente 15, ${fmt(a)} y ${fmt(b)} ml.`;}else if(type==='alteplase_pe'){const total=kg>=65?100:1.5*kg;text=`Alteplasa TEP de alto riesgo: ${fmt(total)} mg total; bolo 10 mg en 1–2 min y ${fmt(total-10)} mg en 2 h. A 1 mg/ml: 10 ml y ${fmt(total-10)} ml, perfusión ${ritmo((total-10)/2)} ml/h.`;}else{let i=kg<60?0:kg<70?1:kg<80?2:kg<90?3:4;const stroke=type==='tenecteplase_stroke',mg=(stroke?[15,17.5,20,22.5,25]:[30,35,40,45,50])[i];text=`Tenecteplasa ${stroke?'ICTUS (vial 25 mg)':'IAM (presentación IAM)'} · ${fmt(mg)} mg = ${fmt(mg*200)} unidades; bolo IV único. Banda ${['<60','60–<70','70–<80','80–<90','≥90'][i]} kg.`;if(stroke&&kg<=50)text+=' Precaución: datos limitados con peso ≤50 kg.';if(!stroke)text+=` Si edad ≥75 años, media dosis: ${fmt(mg/2)} mg = ${fmt(mg*100)} unidades.`}out.append(element('strong','',text),notaInfo('No verifica elegibilidad, tiempo, anticoagulación ni contraindicaciones.'));let copia='';if(type==='alteplase_stroke'){const tot=Math.min(90,kg*.9),bo=tot*.1;copia=`Alteplasa ${fmt(tot)} mg IV (1 mg/ml): bolo ${fmt(bo)} mg en 1 min y ${fmt(tot-bo)} mg en 60 min (${ritmo(tot-bo)} ml/h), ${fmt(kg)} kg.`}else if(type==='alteplase_mi'){const a=kg>=65?50:0.75*kg,b2=kg>=65?35:0.5*kg;copia=`Alteplasa ${fmt(15+a+b2)} mg IV (1 mg/ml): bolo 15 mg, ${fmt(a)} mg en 30 min (${ritmo(a*2)} ml/h) y ${fmt(b2)} mg en 60 min (${ritmo(b2)} ml/h), ${fmt(kg)} kg.`}else if(type==='alteplase_pe'){const total=kg>=65?100:1.5*kg;copia=`Alteplasa ${fmt(total)} mg IV (1 mg/ml): bolo 10 mg en 1–2 min y ${fmt(total-10)} mg en 2 h (${ritmo((total-10)/2)} ml/h), ${fmt(kg)} kg.`}if(copia)ponerPauta(copia);}
for(const id of ['patientWeight','doseKind','orderedDose','drugAmount','drugAmountUnit','finalVolume'])$(id).addEventListener('input',calculate);for(const id of ['lyticWeight','lyticType'])$(id).addEventListener('input',calcLytic);for(const id of ['drugSearch','drugGroup','drugStatus'])$(id).addEventListener(id==='drugSearch'?'input':'change',renderList);
$('resetCalc').onclick=()=>{for(const id of ['patientWeight','orderedDose','drugAmount','finalVolume'])$(id).value='';$('doseKind').value='mcgkgmin';$('drugAmountUnit').value='mg';calculate()};$('copyCalc').onclick=async()=>{if(!lastCopy)return;try{await navigator.clipboard.writeText(asciiFractions(lastCopy));$('copyCalc').textContent='Copiado'}catch(e){const t=document.createElement('textarea');t.value=asciiFractions(lastCopy);document.body.append(t);t.select();document.execCommand('copy');t.remove();$('copyCalc').textContent='Copiado'}};
$('onlyFaves').onclick=()=>{onlyFavorites=!onlyFavorites;$('onlyFaves').setAttribute('aria-pressed',String(onlyFavorites));$('onlyFaves').textContent=(onlyFavorites?'★':'☆')+' Favoritos';renderList()};
document.querySelectorAll('.filtroChips [data-estado]').forEach(b=>b.onclick=()=>{$('drugStatus').value=b.dataset.estado;renderList()});
// Móvil: la ficha ocupa la pantalla; «↑ Lista» o el botón atrás vuelven a la lista.
new MutationObserver(()=>{const e=$('drugDetail'),hay=!!e.firstElementChild&&!e.querySelector(':scope>.emptyDetail');modoFicha(hay);if(hay&&!e.querySelector('.fichaIndice,.volverLista')){const b=element('button','volverLista','↑ Lista');b.type='button';b.onclick=volverLista;e.prepend(b)}}).observe($('drugDetail'),{childList:true});window.addEventListener('hashchange',()=>{const id=decodeURIComponent(location.hash.slice(1));if(id==='comparador')showV83Comparator();else if(id==='transicion-oral')showAntihypertensiveTransition();else if(id==='protocolo-diuresis')showDiuresisProtocol();else if(id==='estatus-epileptico')showStatusProtocol();else if(id&&id!==current)show(id,false);else if(!id){current='';emptyDetail();renderList()}});renderList();function arrancar(){const firstId=decodeURIComponent(location.hash.slice(1));const propia=PAGINAS_PROPIAS.find(x=>x.ids.includes(firstId));if(propia){location.replace(propia.href);return}if(firstId==='comparador')showV83Comparator();else if(firstId==='transicion-oral')showAntihypertensiveTransition();else if(firstId==='protocolo-diuresis')showDiuresisProtocol();else if(firstId==='estatus-epileptico')showStatusProtocol();else if(firstId==='bicarbonato')show('bicarbonato_1m',false);else if(firstId&&D.some(d=>d.id===firstId))show(firstId,false);else{emptyDetail();renderList()}}function datosListos(){if(completo||!window.VADE_DRUGS)return;D=window.VADE_DRUGS;completo=true;renderList();if(pendiente){const [id,scroll]=pendiente;pendiente=null;current='';show(id,scroll)}else arrancar()}if(completo)arrancar();else{if(decodeURIComponent(location.hash.slice(1)))$('drugDetail').replaceChildren(element('p','blank','Cargando ficha…'));else emptyDetail();const plantilla=$('vadeDatos'),origen=plantilla&&plantilla.content.querySelector('script');if(origen){const tag=document.createElement('script');tag.src=origen.getAttribute('src');tag.onload=datosListos;tag.onerror=()=>{$('drugDetail').replaceChildren(element('p','warn','No se han podido cargar las fichas. Comprueba la conexión y recarga la página.'))};document.body.append(tag)}}calculate();
})();
