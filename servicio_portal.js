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

async function api(ruta,{method='GET',body,prefer}={}){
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

async function escribir(){
  if(!pendiente||guardando||bloqueado)return;
  guardando=true;const datos=pendiente;pendiente=null;mostrarEstado('Guardando…');
  try{
    let filas;
    if(existe){
      filas=await api('/rest/v1/service_state?id=eq.main&version=eq.'+version,{method:'PATCH',body:{data:datos,version:version+1,updated_at:new Date().toISOString()},prefer:'return=representation'});
      if(!filas?.length){bloqueado=true;mostrarEstado('Otra persona ha guardado cambios. Recarga la página antes de seguir editando; tus últimos cambios no se han guardado.',true);return;}
    }else{
      filas=await api('/rest/v1/service_state',{method:'POST',body:{id:'main',data:datos,version:1},prefer:'return=representation'});
      existe=true;
    }
    version=filas[0].version;mostrarEstado('Guardado');
  }catch(e){
    pendiente=pendiente||datos;
    mostrarEstado(e.sesion?'La sesión ha caducado: vuelve a entrar en el área privada para guardar. Tus cambios siguen en esta pestaña.':'No se ha podido guardar ('+e.message+'). Se reintentará.',true);
    if(!e.sesion)temporizador=setTimeout(escribir,10000);
  }finally{guardando=false;if(pendiente&&!bloqueado)programar();}
}
function programar(){clearTimeout(temporizador);temporizador=setTimeout(escribir,1200);}

window.ServicioPortal={
  datos:null, rol:'reader',
  guardar(S){
    if(!['manager','coordinator'].includes(this.rol))return;
    if(bloqueado){mostrarEstado('Otra persona ha guardado cambios. Recarga la página antes de seguir editando.',true);return;}
    pendiente=JSON.parse(JSON.stringify(S));actividad();programar();
  }
};
addEventListener('beforeunload',e=>{if(pendiente||guardando){e.preventDefault();e.returnValue='';}});

async function iniciar(){
  ses=leerSesion();
  if(!ses){aviso('Inicia sesión','La organización del servicio forma parte del área privada. Entra con tu cuenta y vuelve a esta página.',true);return;}
  let rol, filas;
  try{
    rol=await api('/rest/v1/rpc/service_role',{method:'POST',body:{}});
    if(!rol){aviso('Sin acceso','Tu cuenta no tiene acceso a la organización del servicio. Pide a la jefatura del servicio que te añada.',false);return;}
    filas=await api('/rest/v1/service_state?id=eq.main&select=data,version');
  }catch(e){
    if(e.sesion)aviso('Sesión caducada','Vuelve a entrar en el área privada y abre de nuevo la organización del servicio.',true);
    else if(e.status===404)aviso('Pendiente de activar','La organización del servicio todavía no está activada en el servidor.',false);
    else aviso('No disponible',e.message,false);
    return;
  }
  existe=!!filas?.length;version=existe?filas[0].version:0;
  window.ServicioPortal.datos=existe?filas[0].data:null;
  window.ServicioPortal.rol=rol;
  document.body.classList.add('servicio-rol-'+rol);
  $('servicioGate').hidden=true;$('servicioApp').hidden=false;
  if(!existe&&rol==='manager')mostrarEstado('Aún no hay datos guardados. Importa tu copia de seguridad desde Configuración.');
  const s=document.createElement('script');s.src='servicio_app.js?v=1';
  s.onload=()=>{
    const original=window.roleSet12;
    if(typeof original==='function'){window.roleSet12=r=>original(rol);if(rol!=='manager')original(rol);}
  };
  document.body.append(s);
}
iniciar();
})();
