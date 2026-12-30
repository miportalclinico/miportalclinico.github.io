'use strict';
/* MI Portal Clínico · Organización del servicio: conexión con el área privada.
   Usa la sesión iniciada en acceso.html, carga la planilla compartida de Supabase
   (tabla service_state) y guarda allí los cambios. No guarda datos del servicio en el navegador.
   Los nombres de los profesionales viven solo en Supabase, nunca en este código. */
(function(){
const API='https://vgshuxqhvyrogjskucnh.supabase.co';
const KEY='sb_publishable__w3JofN92bZaNwiYB3dW_w_XeEbcTv_';
const SESSION='miportal.session.v67', REMEMBER='miportal.rememberedSession.v72', IDLE=900000;
const $=id=>document.getElementById(id);
let ses=null, version=0, existe=false, pendiente=null, temporizador=0, guardando=false, bloqueado=false;

function leerSesion(){
  for(const [almacen,clave,persistente] of [[sessionStorage,SESSION,false],[localStorage,REMEMBER,true]]){
    try{
      const x=JSON.parse(almacen.getItem(clave)||'null');
      if(typeof x?.token==='string'&&x.expiry>Date.now()&&(persistente||Date.now()-x.idle<IDLE))return {x,almacen,clave,persistente};
    }catch{}
  }
  return null;
}
function actividad(){
  if(!ses||ses.persistente)return;
  try{const x=JSON.parse(ses.almacen.getItem(ses.clave)||'null');if(x?.token===ses.x.token){x.idle=Date.now();ses.almacen.setItem(ses.clave,JSON.stringify(x));ses.x=x;}}catch{}
}
let ultimaActividad=0;
['click','keydown','touchstart'].forEach(e=>addEventListener(e,()=>{if(Date.now()-ultimaActividad>30000){ultimaActividad=Date.now();actividad();}},{passive:true}));

const usuarioDe=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||'';}catch{return '';}};
// La sesión mantenida se renueva también con la página abierta (el token dura una hora). Sin conexión no se da por caducada.
async function renovar(){
  if(!ses?.persistente||ses.x.expiry>Date.now()+60000||!window.PCCuenta)return;
  await window.PCCuenta.llave();
  const n=leerSesion();
  if(n&&usuarioDe(n.x.token)===usuarioDe(ses.x.token))ses=n;
  else if(!n&&ses.x.expiry<=Date.now()&&window.PCCuenta.sesion())throw Error('No se ha podido conectar con el servidor.');
}
async function api(ruta,{method='GET',body,prefer}={}){
  await renovar();
  if(!ses||ses.x.expiry<=Date.now())throw Object.assign(Error('Sesión caducada.'),{sesion:true});
  const headers={apikey:KEY,Authorization:'Bearer '+ses.x.token,'Content-Type':'application/json'};
  if(prefer)headers.Prefer=prefer;
  let r;
  try{r=await fetch(API+ruta,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(20000)});}
  catch{throw Error('No se ha podido conectar con el servidor.');}
  if(r.status===401)throw Object.assign(Error('Sesión no válida o caducada.'),{sesion:true});
  if(!r.ok)throw Object.assign(Error('Error del servidor ('+r.status+').'),{status:r.status});
  const t=await r.text();return t?JSON.parse(t):null;
}

function aviso(titulo,texto,enlace){
  $('servicioGate').hidden=false;
  $('servicioGate').innerHTML='<h2></h2><p></p>'+(enlace?'<p><a class="servicioBoton" href="acceso.html">Ir al área privada</a></p>':'');
  $('servicioGate').querySelector('h2').textContent=titulo;
  $('servicioGate').querySelector('p').textContent=texto;
}
function mostrarEstado(t,error){const e=$('servicioEstado');if(!e)return;e.textContent=t;e.classList.toggle('error',!!error);}

// Copia para internistas: solo lo publicado, sin borradores, sin correos ni perfiles,
// sin calendarios personales ni sorteos de otros y sin preferencias (cada uno recibe las suyas aparte).
function publicada(S){
  const d=JSON.parse(JSON.stringify(S||{}));
  const pub=d.pub||{};
  for(const t of ['g','b','p']){const out={};for(const [k,v] of Object.entries(pub))if(k[0]===t&&v&&typeof v==='object')Object.assign(out,v);d[t]=out;}
  d.planLists=JSON.parse(JSON.stringify(d.pubLists||{}));
  d.notes=JSON.parse(JSON.stringify(d.pubNotes||{}));
  d.hist=(d.hist||[]).filter(x=>x&&x.confirmed);
  if(d.htb11){d.htb11.days={};d.htb11.pending=[];}
  d.people=(d.people||[]).map(({email,perfil,access,...x})=>x);
  d.preferences106=[];d.draws=[];d.personal={};
  delete d.interconsultas106;delete d.localCalendarPerson;
  return d;
}
window.ServicioPublicada=publicada;

async function escribirPublicada(datos){
  await api('/rest/v1/service_published?on_conflict=id',{method:'POST',body:{id:'main',data:publicada(datos),updated_at:new Date().toISOString()},prefer:'resolution=merge-duplicates,return=minimal'});
}

async function escribir(){
  if(!pendiente||guardando||bloqueado)return;
  guardando=true;const datos=pendiente;pendiente=null;mostrarEstado('Guardando…');
  try{
    if(window.ServicioPortal.rol==='reader'){
      await api('/rest/v1/service_personal?on_conflict=user_id',{method:'POST',body:datos,prefer:'resolution=merge-duplicates,return=minimal'});
      mostrarEstado('Guardado');return;
    }
    let filas;
    if(existe){
      filas=await api('/rest/v1/service_state?id=eq.main&version=eq.'+version,{method:'PATCH',body:{data:datos,version:version+1,updated_at:new Date().toISOString()},prefer:'return=representation'});
      if(!filas?.length){bloqueado=true;mostrarEstado('Otra persona ha guardado cambios. Recarga la página antes de seguir editando; tus últimos cambios no se han guardado.',true);return;}
    }else{
      filas=await api('/rest/v1/service_state',{method:'POST',body:{id:'main',data:datos,version:1},prefer:'return=representation'});
      existe=true;
    }
    version=filas[0].version;
    await escribirPublicada(datos);
    mostrarEstado('Guardado');
  }catch(e){
    pendiente=pendiente||datos;
    mostrarEstado(e.sesion?'La sesión ha caducado: vuelve a entrar en el área privada para guardar. Tus cambios siguen en esta pestaña.':'No se ha podido guardar ('+e.message+'). Se reintentará.',true);
    if(!e.sesion)temporizador=setTimeout(escribir,10000);
  }finally{guardando=false;if(pendiente&&!bloqueado)programar();}
}
function programar(){clearTimeout(temporizador);temporizador=setTimeout(escribir,1200);}

window.ServicioPortal={
  datos:null, rol:'reader', persona:null,
  guardar(S){
    if(bloqueado){mostrarEstado('Otra persona ha guardado cambios. Recarga la página antes de seguir editando.',true);return;}
    if(this.rol==='reader'){
      // El internista solo guarda lo suyo: sus sorteos y su calendario personal.
      const mio=this.persona&&S.personal?.[this.persona];
      pendiente={data:{draws:(S.draws||[]).slice(-200),personal:mio||null},updated_at:new Date().toISOString()};
    }else if(['manager','coordinator'].includes(this.rol))pendiente=JSON.parse(JSON.stringify(S));
    else return;
    actividad();programar();
  },
  async guardarPreferencias(convocatoria,rangos){
    actividad();
    try{await api('/rest/v1/rpc/service_save_preference',{method:'POST',body:{conv:convocatoria,ranks:rangos}});}
    catch(e){throw Error(e.sesion?'La sesión ha caducado: vuelve a entrar en el área privada.':e.status===400||e.status===403?'No se han podido guardar: la convocatoria está cerrada o ha cambiado. Recarga la página.':e.message);}
  }
};
addEventListener('beforeunload',e=>{if(pendiente||guardando){e.preventDefault();e.returnValue='';}});
// Botón de cuenta de la cabecera (cuenta.js): no salir con cambios sin guardar y recargar al entrar o salir.
document.addEventListener('pc-salir',e=>{if(pendiente||guardando)e.preventDefault();});
document.addEventListener('pc-sesion',e=>{if(!e.detail.dentro||!ses)location.reload();});

function cargarScript(src){return new Promise((ok,mal)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=mal;document.body.append(s);});}

const APP='servicio_app.js?v=2', PERFILES='servicio_perfiles.js?v=2';
function adelantarScripts(){for(const href of [APP,PERFILES]){const l=document.createElement('link');l.rel='preload';l.as='script';l.href=href;document.head.append(l);}}
// Lo que lee cada rol; el servidor solo devuelve lo que la cuenta puede ver.
function pedirDatos(rol){
  return rol==='reader'?Promise.all([
    api('/rest/v1/service_published?id=eq.main&select=data'),
    api('/rest/v1/service_personal?select=data'),
    api('/rest/v1/rpc/service_my_preferences',{method:'POST',body:{}})
  ]):api('/rest/v1/service_state?id=eq.main&select=data,version');
}

async function iniciar(){
  // cuenta.js renueva la sesión mantenida si había caducado.
  if(document.readyState==='loading')await new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true}));
  try{await window.PCCuenta?.llave();}catch{}
  ses=leerSesion();
  if(!ses){aviso('Inicia sesión','La organización del servicio forma parte del área privada. Entra con tu cuenta y vuelve a esta página.',true);return;}
  adelantarScripts();
  // Con el último rol conocido, los datos se piden a la vez que la comprobación del acceso.
  const previsto=window.PCCuenta?.rolServicio?.()||null, adelantado=previsto?pedirDatos(previsto):null;
  adelantado?.catch(()=>{});
  let yo, datos=null;
  try{
    yo=await api('/rest/v1/rpc/service_me',{method:'POST',body:{}});
    if(!yo?.rol){aviso('Sin acceso','Tu cuenta no tiene acceso a la organización del servicio. Pide a la jefatura del servicio que te añada.',false);return;}
    const leido=await(adelantado&&(previsto==='reader')===(yo.rol==='reader')?adelantado:pedirDatos(yo.rol));
    if(yo.rol==='reader'){
      const [pub,propio,prefs]=leido;
      if(!pub?.length){aviso('Sin planillas publicadas','Todavía no hay planillas publicadas en la organización del servicio.',false);return;}
      datos=pub[0].data;
      const mio=propio?.[0]?.data||{};
      datos.draws=Array.isArray(mio.draws)?mio.draws:[];
      datos.personal=yo.persona&&mio.personal?{[yo.persona]:mio.personal}:{};
      datos.preferences106=Array.isArray(prefs)?prefs:[];
      existe=true;
    }else{
      const filas=leido;
      existe=!!filas?.length;version=existe?filas[0].version:0;datos=existe?filas[0].data:null;
    }
  }catch(e){
    if(e.sesion)aviso('Sesión caducada','Vuelve a entrar en el área privada y abre de nuevo la organización del servicio.',true);
    else if(e.status===404)aviso('Pendiente de activar','La organización del servicio todavía no está activada en el servidor.',false);
    else aviso('No disponible',e.message,false);
    return;
  }
  const rol=yo.rol;
  Object.assign(window.ServicioPortal,{datos,rol,persona:yo.persona||null});
  document.body.classList.add('servicio-rol-'+rol);
  $('servicioGate').hidden=true;$('servicioApp').hidden=false;
  if(!existe&&rol==='manager')mostrarEstado('Aún no hay datos guardados. Importa tu copia de seguridad desde Configuración.');
  // Mantiene al día la copia publicada para internistas.
  if(existe&&rol!=='reader')escribirPublicada(datos).catch(()=>{});
  await cargarScript(APP);
  const original=window.roleSet12;
  if(typeof original==='function'){window.roleSet12=r=>original(rol);if(rol!=='manager')original(rol);}
  await cargarScript(PERFILES);
}
iniciar();
})();
