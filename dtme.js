// Enlace al Diccionario de términos médicos (DTME) de la Real Academia Nacional de Medicina.
// Solo abre su buscador con el término escrito: su contenido está protegido y no se copia aquí.
window.enlaceDTME=function(termino){
  'use strict';
  var a=document.createElement('a');
  a.href='https://dtme.ranm.es/buscador.aspx?NIVEL_BUS=3&LEMA_BUS='+encodeURIComponent(termino);
  a.target='_blank';
  a.rel='noopener noreferrer';
  a.textContent='Buscar «'+termino+'» en el DTME ↗';
  a.title='Diccionario de términos médicos · Real Academia Nacional de Medicina (se abre en otra pestaña)';
  return a;
};
