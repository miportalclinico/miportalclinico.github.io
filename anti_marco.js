/* MI Portal Clínico · impide que esta página se muestre dentro de otra web (clickjacking).
   GitHub Pages no permite la cabecera frame-ancestors, así que se hace aquí: si la página
   está dentro de un marco, se oculta y se intenta abrir a pantalla completa. */
'use strict';
if(window.top!==window.self){
  document.documentElement.style.display='none';
  try{window.top.location.replace(window.self.location.href);}catch(e){}
}
