"use strict";
// MI Portal Clínico · service worker: permite usar el portal sin conexión.
// - Al instalarse guarda todas las páginas y lo que cargan (lista de abajo).
// - Páginas: se piden a internet; si no hay respuesta en 3 s o no hay conexión, se usa la copia guardada.
// - Estilos, scripts e imágenes con versión (?v=): se usa la copia guardada sin volver a descargarla.
// - Lector de fotos (vendor/ocr y vendor/ort, unos 15 MB): se guarda la primera vez que se usa y no se vuelve a descargar.
//   Si algún día cambian esos archivos, hay que ponerlos en una carpeta con otro nombre.
// - El resto de estilos, scripts e imágenes: copia guardada al momento y se actualiza en segundo plano.
// - Solo guarda archivos del propio portal. Nunca datos introducidos ni llamadas a Supabase.
// La lista se rehace con: node tests/lista_offline.js
const CACHE="miportal-offline";
const LISTA=/*LISTA*/["4AT_delirium_app.html","acceso.css?v=93","acceso.html","acceso.js?v=93","acod.html","acod.js","acr_tirads.html","analizador_tratamientos.css?v=94","analizador_tratamientos.html","analizador_tratamientos_captador.js?v=17","analizador_tratamientos_core.js?v=98","analizador_tratamientos_datos.js?v=9","analizador_tratamientos_marcas.js?v=7","analizador_tratamientos_ui.js?v=105","anti_marco.js?v=1","antibioticos.html","antibioticos.js?v=8","antibioticos_datos.js?v=9","antitromboticos.html","antitromboticos.js","apple-touch-icon.png","apple-touch-icon.png?v=2","audit_c.html","aviso-legal.html","barthel.html","bicarbonato_core.js?v=75","calculadoras.html","calculadoras_v70.css?v=77","caprini.html","carga_tabaquica.html","cha2ds2_va.html","cha2ds2_vasc.html","charlson.html","child_pugh.html","ciwa_ar.html","condiciones-de-uso.html","cookies.html","cribado_desnutricion.html","css/cuenta.css?v=4","css/familia_audit.css?v=84","css/familia_barthel.css?v=81","css/familia_barthel.css?v=83","css/familia_caprini.css?v=86","css/familia_child_pugh.css?v=85","css/familia_deficit.css?v=81","css/familia_imc.css?v=86","css/formacion.css?v=1","css/iconos.css?v=1","css/inicio_fichas.css?v=1","css/navegacion.css?v=87","css/pagina_texto.css?v=1","css/plantilla.css?v=83","css/plantilla_complejas.css?v=2","css/plantilla_consulta.css?v=2","css/plantilla_familias.css?v=85","css/portada.css?v=1","css/resultado_puntuacion.css?v=81","css/tarjetas_seccion.css?v=1","cuenta.js?v=7","deficit_agua_libre.html","deficit_bicarbonato.html","desnutricion.js?v=1","desprescripcion.js?v=7","diccionario_datos.js?v=71","diccionario_siglas.html","diccionario_v71.js?v=81","documentos.html","documentos_catalogo_v72.js?v=76","documentos_v72.css?v=78","documentos_v72.js?v=78","dtme.js?v=1","duke_iscvid_2023.html","ecog.html","editor_analiticas.html","editor_analiticas.js?v=107","editor_ia_local.html","editor_ui.js?v=107","eoss.html","equivalencias.html","equivalencias_v49.js?v=78","espectro.html","espectro.js?v=2","espectro_datos.js?v=2","etv_largo_plazo.html","etv_oncologicos.js?v=1","eucast.html","eucast_datos.js","everest.html","evolucionador_v76.js?v=98","expedientes.html","expedientes.js","fa_escalas.html","factor_sensibilidad_insulina.html","favicon-16x16.png?v=2","favicon-32x32.png?v=2","favicon.ico?v=2","fib4.html","formacion.html","formacion_anamnesis.html","formacion_ecg.html","formacion_ecg.js?v=1","formacion_ecg_casos.js?v=1","formacion_ecg_chuleta.html","formacion_ecg_chuleta.js?v=1","formacion_ecg_motor.js?v=1","formacion_gasometria.html","formacion_gasometria.js?v=2","formacion_gasometria_chuleta.html","formacion_gasometria_chuleta.js?v=1","formacion_gasometria_datos.js?v=2","formacion_hemograma.html","formacion_hemograma.js?v=1","formacion_hemograma_chuleta.html","formacion_hemograma_chuleta.js?v=1","formacion_hemograma_datos.js?v=1","formacion_hoja_pase.html","formacion_hoja_pase.js?v=1","formacion_insulina.html","formacion_insulina.js?v=1","formacion_pruebas.html","formacion_tratamientos.html","formacion_vmni.html","formacion_vmni.js?v=1","formacion_vmni_datos.js?v=1","formacion_vmni_motor.js?v=1","fotos.css?v=2","fotos.js?v=8","funcion_diastolica.html","funcion_renal.html","gds_reisberg.html","grace.html","h2fpef.html","has_bled.html","hbpm.html","hbpm.js","herramientas_consulta.html","herzig.html","ia.html","icon-192.png?v=2","icon-512.png?v=2","icon-maskable-512.png","imc.html","index.html","indice_cintura_altura.html","interacciones_grupos.js?v=7","interacciones_motor_v05.js?v=74","invitacion.html","invitacion_v71.js?v=71","laboratorio_catalogo_datos.js","legal.css?v=71","logo_sin_mi.png?v=71","manifest.webmanifest","manifest.webmanifest?v=72","meld.html","meld_na.html","metadona.html","nihss.html","novedades.html","nutricion_clinica.html","nutricion_clinica.js?v=1","nutricion_sonda.html","padua.html","pautas_insulina.html","pautas_insulina.js?v=3","pautas_insulina_ui.js?v=1","pdf_local_reader.js?v=89","perfiles.html","pfeiffer.html","portal_buscador.js?v=2","portal_buscador_datos.js?v=2","portal_index_v70.js?v=86","portal_preferences_v70.js?v=81","portal_registry_v70.js?v=85","portal_v70.css?v=74","presion_arterial_media.html","privacidad.html","productos_nutricion.html","productos_nutricion.js?v=1","productos_nutricion_datos.js?v=1","profund.html","propiedad-intelectual.html","rankin.html","ranson.html","recursos_clinicos.html","sarc_f.html","sarcopenia_fragilidad.html","servicio.css?v=2","servicio.html","servicio_portal.js?v=6","shorter_is_better.html","sobre.html","sodio_corregido_glucemia.html","sonda.js?v=2","stop_bang.html","suplementos.js?v=1","suplementos_nutricionales.html","tema_oscuro.js?v=4","tep_escalas.html","terapia_inhalada.html","timi.html","ube_alcohol.html","vademecum.html","vademecum_app.js?v=126","vademecum_calculos_v75.js?v=97","vademecum_clinico.html","vademecum_datos.js?v=130","vademecum_indice.js?v=9","vademecum_sinonimos.js?v=8","valoracion_geriatrica.html","valoracion_geriatrica.js?v=1","vexus.html","villalta.html","wells.html"]/*FIN LISTA*/;
const ESPERA_RED=3000;
const FIJOS=["vendor/ocr/","vendor/ort/"];
const base=new URL("./",self.location).href;
const clavePagina=u=>{const x=new URL(u);x.search="";x.hash="";if(x.href===base||x.pathname.endsWith("/"))x.pathname+="index.html";return x.href};
const guardable=res=>res&&res.status===200&&res.type==="basic";
// La copia se saca antes de esperar a nada: si no, la página ya ha empezado a leer la respuesta y no se puede guardar.
async function guardar(clave,res){if(!guardable(res))return;const copia=res.clone();await(await caches.open(CACHE)).put(clave,copia)}

self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.allSettled(LISTA.map(async f=>{
    const url=new URL(f,base).href;
    if(f.includes("?v=")&&await c.match(url))return; // versión ya guardada
    const res=await fetch(url,{cache:"no-cache"});
    if(guardable(res))await c.put(f.endsWith(".html")?clavePagina(url):url,res);
  }));
  await self.skipWaiting();
})()));

self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith("miportal-")&&k!==CACHE)await caches.delete(k);
  // Quita versiones antiguas (?v=) de archivos que ya no se usan.
  const c=await caches.open(CACHE),vigentes=new Set(LISTA.map(f=>new URL(f,base).href));
  for(const r of await c.keys())if(new URL(r.url).search.startsWith("?v=")&&!vigentes.has(r.url))await c.delete(r);
  await self.clients.claim();
})()));

const sinConexion=()=>new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;line-height:1.5"><h1>Sin conexión</h1><p>Esta página no se ha guardado todavía en este dispositivo. Las calculadoras y el resto del portal sí funcionan sin conexión.</p><p><a href="'+base+'index.html">Ir al inicio</a></p></body></html>',{status:503,headers:{"Content-Type":"text/html; charset=utf-8"}});

function pagina(e){
  const clave=clavePagina(e.request.url);
  const red=fetch(e.request);
  e.waitUntil(red.then(res=>guardar(clave,res)).catch(()=>{}));
  return (async()=>{
    const guardada=await caches.match(clave,{cacheName:CACHE});
    if(!guardada)return red.catch(()=>sinConexion());
    const plazo=new Promise(ok=>setTimeout(ok,ESPERA_RED,guardada));
    return Promise.race([red.then(res=>res.ok?res:guardada,()=>guardada),plazo]);
  })();
}

function recurso(e){
  const r=e.request;
  // Archivos con versión (?v=) y lector de fotos: si ya están guardados no cambian, así que no se vuelven a descargar.
  // El índice de herramientas cambia a menudo sin subir de versión: se sirve el guardado y se renueva en segundo plano.
  const conVersion=new URL(r.url).search.startsWith("?v=")&&!r.url.includes("/portal_registry_v70.js");
  if(conVersion||FIJOS.some(f=>r.url.startsWith(base+f)))
    return caches.match(r,{cacheName:CACHE}).then(guardada=>guardada||descargar(e));
  return descargar(e);
}

function descargar(e){
  const r=e.request;
  const red=fetch(r);
  const guardado=red.then(res=>guardar(r,res)).catch(()=>{});
  e.waitUntil(guardado);
  return (async()=>{
    const c=await caches.open(CACHE);
    const guardada=await c.match(r);
    if(guardada)return guardada;
    try{return await red}catch(err){const otra=await c.match(r,{ignoreSearch:true});if(otra)return otra;throw err}
  })();
}

self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||r.headers.has("range"))return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin||!r.url.startsWith(base)||u.pathname.endsWith("/sw.js"))return;
  if(r.mode==="navigate"||r.destination==="document")e.respondWith(pagina(e));
  else e.respondWith(recurso(e));
});

