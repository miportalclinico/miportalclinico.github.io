'use strict';
/* MI Portal Clínico · Organización del servicio: perfiles.
   Jefe de servicio (manager): ve y modifica todo; asigna correo y perfil a cada profesional en Profesionales.
   Coordinador HTB (coordinator): ve todo y modifica la planificación y el reparto de camas del HTB.
   Internista (reader): ve solo lo publicado y su propio calendario; usa el Sorteador (historial personal)
   y el Reparto de preferencias para responder a las convocatorias en las que participa.
   El servidor (Supabase, supabase/servicio.sql) aplica las mismas reglas; esto solo adapta la pantalla. */
(function(){
const P=window.ServicioPortal;
const PERFILES=[['','Sin acceso'],['internista','Internista HME/HTB'],['coordinador','Coordinador HTB'],['jefe','Jefe de servicio']];
const vinculado=()=>!!(P.persona&&person(P.persona));
const SIN_VINCULO='Tu cuenta no está vinculada a ningún profesional. Pide al jefe de servicio que añada tu correo en Profesionales.';

// Cada uno ve su propio calendario; solo el jefe puede consultar el de otros.
if(vinculado())self=P.persona;else if(role!=='manager')self='';
const baseOwner=chooseLocalOwner10;
chooseLocalOwner10=function(id){if(role==='manager')baseOwner(id)};
const baseGo=go;
go=function(v){if(v==='my'&&!vinculado()&&role!=='manager')return toast(SIN_VINCULO);if(role==='reader'&&!['g','b','p','beds','my','draw','preferencias'].includes(v))v='g';baseGo(v)};

// Profesionales: el jefe asigna el correo de acceso y el perfil.
const baseModal=peopleModal;
peopleModal=function(id){
  baseModal(id);
  const correo=$('pemail');
  if(role!=='manager'||!correo)return;
  const actual=person(id)?.perfil||'';
  const bloque=document.createElement('div');
  bloque.className='perfil15';
  bloque.innerHTML='<label>Correo con el que entra en el portal<input id="pemail" type="email" autocomplete="off"></label><label>Perfil en el organizador<select id="pperfil">'+PERFILES.map(([v,t])=>`<option value="${v}" ${actual===v?'selected':''}>${t}</option>`).join('')+'</select></label><small class="muted">Esa persona debe tener ya cuenta o invitación en el portal con ese correo. También puedes hacerlo en Área privada → Administración → Gestión de usuarios.</small>';
  bloque.querySelector('#pemail').value=correo.value;
  correo.replaceWith(bloque);
};
const baseSave=savePerson;
savePerson=async function(id){
  const perfil=$('pperfil')?.value, antes=new Set(S.people.map(x=>x.id)), previo=person(id);
  const guardado={perfil:previo?.perfil||'',email:previo?.email||''};
  await baseSave(id);
  if($('modal').open)return;
  const p=person(id)||S.people.find(x=>!antes.has(x.id));
  if(!p)return;
  if(role==='manager'&&perfil!==undefined)p.perfil=perfil;
  else{p.perfil=guardado.perfil;if(previo)p.email=guardado.email}
  p.access=!!p.perfil;
  save();render();
};

// Barra de navegación y herramientas del internista.
const baseRender=render;
render=function(){
  baseRender();
  if(role!=='manager')for(const l of document.querySelectorAll('.personal-owner10 label'))l.remove();
  if(role==='reader'){
    const nav=$('nav');
    nav.querySelector('[onclick="settingsMenu33()"]')?.remove();
    nav.querySelector('[onclick="go(\'people\')"]')?.remove();
    if(!nav.querySelector('[onclick="toolsMenu33()"]'))nav.insertAdjacentHTML('beforeend',icon33('tools','Otras herramientas','toolsMenu33()'));
  }
};
const baseTools=toolsMenu33;
toolsMenu33=function(){
  if(role!=='reader')return baseTools();
  openModal('Otras herramientas',btn('Sorteador',"closeModal();go('draw')")+btn('Reparto de preferencias',"closeModal();go('preferencias')"));
};
const baseSettings=settingsMenu33;
settingsMenu33=function(){if(role!=='reader')baseSettings()};

// Reparto de preferencias: fuera de la jefatura, cada uno responde solo por sí mismo.
const basePersonal=prefPersonal107;
prefPersonal107=function(p){
  if(role==='manager')return basePersonal(p);
  if(!self||!p.list.includes(self))return '<p class="muted">No participas en esta convocatoria.</p>';
  if(prefPerson107!==self){prefPerson107=self;prefDraft107=null}
  return basePersonal(p).replace(/<label>Profesional \(selección local\)<select[\s\S]*?<\/select><\/label>/,'');
};
const basePref=renderPref106;
renderPref106=function(){
  if(role!=='reader')return basePref();
  const todas=prefDB106();
  if(!todas.some(x=>x.id===prefId106))prefId106=todas[0]?.id||'';
  const p=prefNormalize107(currentPref106());
  $('content').innerHTML=`<section class="panel"><h2>Reparto de preferencias</h2><p class="muted">Vacaciones, puentes y otros periodos · Las preferencias no son concesiones.</p>${todas.length?`<label>Convocatoria<select onchange="prefId106=this.value;prefDraft107=null;render()">${todas.map(x=>option106(x.id,x.title,prefId106)).join('')}</select></label>`:'<p>No tienes convocatorias abiertas.</p>'}${p?`<h3>${E(p.title)}</h3>${p.description109?`<p>${E(p.description109)}</p>`:''}<p class="muted">${p.deadline107?'Hasta '+fmt(p.deadline107)+' · ':''}${self?prefState107(p,self):''}</p>${prefPersonal107(p)}`:''}</section>`;
};
const baseSavePref=prefPersonalSave107;
prefPersonalSave107=async function(){
  if(role!=='reader')return baseSavePref();
  const p=prefNormalize107(currentPref106());
  if(!p||p.closed||!self||!prefValid107(p,prefDraft107))return;
  try{await P.guardarPreferencias(p.id,prefDraft107)}catch(e){return toast(e.message)}
  p.ranks107[self]=structuredClone(prefDraft107);prefSync107(p,self);
  p.none=p.none.filter(x=>x!==self);if(!p.answers[self].length)p.none.push(self);
  render();toast('Preferencias guardadas');
};

render();
})();
