// Buscador de la portada (index.html). Zona Claude (ver ESTADO.md).
// Junta window.PC_INDEX (portal_index_v70.js, a mano) con window.PC_BUSCADOR
// (portal_buscador_datos.js, GENERADO: vademécum, antibióticos, documentos y diccionario),
// así una ficha nueva aparece sola. Siglas, sinónimos y erratas: vademecum_sinonimos.js.
(function(){
  'use strict';
  var V=window.VadeBuscar,DATOS=window.PC_BUSCADOR;

  // Páginas que no están en portal_index_v70.js.
  var PAGINAS=[
    {title:'Anamnesis e historia clínica',desc:'Cómo hacer la historia clínica en planta',href:'formacion_anamnesis.html',cat:'Formación',group:'Formación',aliases:'anamnesis exploración antecedentes entrevista docencia residentes estudiantes'},
    {title:'Pruebas complementarias',desc:'ECG, hemograma, gasometría y otras pruebas',href:'formacion_pruebas.html',cat:'Formación',group:'Formación',aliases:'pruebas ecg hemograma gasometría docencia residentes estudiantes'},
    {title:'Tratamientos (Formación)',desc:'Pautas explicadas para estudiantes y residentes',href:'formacion_tratamientos.html',cat:'Formación',group:'Formación',aliases:'tratamiento insulina docencia residentes estudiantes'},
    {title:'Directorio hospitalario',desc:'Teléfonos y buscas · Acceso restringido',href:'acceso.html?vista=directorio',cat:'Directorio hospitalario',group:'Directorio hospitalario',aliases:'teléfonos busca buscas extensiones contactos'},
    {title:'Metadona · Tabla de referencia',desc:'Equivalencias de opioides',href:'equivalencias.html#metadona-reference',cat:'Equivalencias farmacológicas',group:'Farmacología clínica',aliases:'opioide conversión'}
  ];

  // Palabras de más para encontrar una herramienta. Clave = href en el índice.
  var EXTRA={
    'editor_analiticas.html':'gasometría osmolaridad anion gap hiato aniónico calcio corregido autoanticuerpos ANA ANCA',
    '4AT_delirium_app.html':'delirio síndrome confusional agudo',
    'funcion_renal.html':'FG ERC insuficiencia renal',
    'terapia_inhalada.html':'broncodilatadores salbutamol ventolin',
    'nutricion_clinica.html#vademecum':'dieta enteral',
    'presion_arterial_media.html':'PAM tensión arterial',
    'eucast.html':'dosis antibiótico'
  };

  // Otros nombres de una herramienta: cuentan casi como su título (los de las fichas
  // del vademécum están en vademecum_sinonimos.js).
  var NOMBRES={
    'equivalencias.html#estatinas':['estatinas','estatina','hipolipemiantes'],
    'equivalencias.html#benzodiazepinas':['benzodiacepinas','benzodiacepina','BZD'],
    'equivalencias.html#ieca':['IECA','ARA2','ARA-II'],
    'terapia_inhalada.html':['EPOC','asma'],
    'editor_analiticas.html':['ANA','autoanticuerpos','gasometría']
  };

  // Siglas y nombres que valen en todo el portal, además de V.equivalencias.
  var EQUIVALENCIAS=V.equivalencias.concat([
    ['sng','sonda nasogastrica'],
    ['itu','infeccion urinaria'],
    ['fg','filtrado glomerular'],
    ['erc','enfermedad renal cronica']
  ]);

  // Palabras vacías: no obligan a nada («función de la insulina» = «función insulina»).
  var VACIAS=['de','del','la','el','los','las','y','en','con','para','por','un','una','al'];

  function norm(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function compacto(s){return norm(s).replace(/[^a-z0-9]/g,'');}
  function palabras(s){return norm(s).split(/[^a-z0-9]+/).filter(Boolean);}

  // --- Lista de resultados posibles ---------------------------------------
  function construir(){
    var porClave=new Map(),vade=new Set(DATOS.vademecum.map(function(d){return d.id;}));
    function poner(x,nombres,peso){
      // El mismo acceso puede estar en dos áreas (?categoria=): sale una sola vez.
      var clave=x.href.replace(/\?categoria=.*$/,''),e=porClave.get(clave);
      if(!e){
        e={x:x,nombres:[],texto:[],peso:peso||0};
        porClave.set(clave,e);
      }
      e.texto.push(x.title,x.aliases||'',x.desc||'');
      if(EXTRA[clave]&&e.texto.indexOf(EXTRA[clave])<0)e.texto.push(EXTRA[clave]);
      e.nombres=e.nombres.concat(nombres||[]);
      if(NOMBRES[clave])e.nombres=e.nombres.concat(NOMBRES[clave]);
    }
    window.PC_INDEX.concat(PAGINAS).forEach(function(x){
      var ficha=/^vademecum_clinico\.html#(.+)$/.exec(x.href);
      if(ficha&&!vade.has(ficha[1]))return; // ficha retirada del vademécum
      // Las siete tablas de equivalencias comparten sinónimos: cada una responde solo a los suyos.
      if(x.href.indexOf('equivalencias.html#')===0)x=Object.assign({},x,{aliases:'equivalencia conversión'});
      poner(x,[],x.href.indexOf('eucast.html?')===0?-3:0);
    });
    DATOS.vademecum.forEach(function(d){
      poner({title:d.nombre,desc:d.grupo,href:'vademecum_clinico.html#'+d.id,cat:'Vademécum hospitalario',group:'Farmacología clínica',aliases:d.marca},
        (V.sinonimos[d.id]||[]).concat(d.sigla||[]));
    });
    DATOS.antibioticos.forEach(function(d){
      poner({title:d.nombre,desc:d.familia,href:'antibioticos.html?ab='+d.id,cat:'Antimicrobianos',group:'Farmacología clínica',aliases:d.marca+' antibiótico antimicrobiano'},[d.id],2);
    });
    DATOS.documentos.forEach(function(d){
      poner({title:d.titulo,desc:d.fuente,href:'documentos.html?doc='+d.id,cat:'Documentos',group:'Documentos',aliases:d.categoria+' PDF'},[],/anterior|alternativo/.test(d.titulo)?-2:0);
    });
    return Array.from(porClave.values()).map(function(e){
      e.titulo=compacto(e.x.title);
      e.palTitulo=palabras(e.x.title);
      e.nombres=e.nombres.map(compacto);
      e.pal=Array.from(new Set(palabras(e.texto.join(' '))));
      e.palArea=palabras(e.x.cat+' '+e.x.group);
      return e;
    });
  }

  // --- Puntuación: nombre > siglas y sinónimos > marcas y descripción > sección ---
  function empieza(lista,t){return lista.some(function(p){return p.indexOf(t)===0;});}

  // Una palabra o una frase corta escrita tal cual. Con 2 letras solo vale la palabra
  // entera («IC» no debe encontrar «clínica»); con 3 o más, también el comienzo.
  function puntuarTermino(e,t){
    var c=compacto(t);
    if(!c)return 0;
    var una=/^[a-z0-9]+$/.test(t);
    if(e.titulo===c)return 100;
    if(e.palTitulo.indexOf(t)>=0)return e.palTitulo[0]===t?95:88;
    if(e.nombres.indexOf(c)>=0)return 86;
    if(e.pal.indexOf(t)>=0)return 70;
    if(c.length>=3){
      if(e.titulo.indexOf(c)===0)return c.length>3?90:84; // «ANA» antes el anticuerpo que «Anamnesis»
      if(una&&empieza(e.palTitulo,t))return 80;
      if(c.length>3&&e.nombres.some(function(n){return n.indexOf(c)===0;}))return 66;
      if(una&&empieza(e.pal,t))return 55;
      if(!una&&c.length>4&&(e.titulo.indexOf(c)>=0))return 75;
    }
    if(una&&(e.palArea.indexOf(t)>=0||c.length>3&&empieza(e.palArea,t)))return 30;
    return 0;
  }

  // Todas las palabras tienen que estar; puntúa la media.
  function puntuarFrase(e,q){
    var directo=puntuarTermino(e,q),trozos=palabras(q);
    if(trozos.length<2)return directo;
    var utiles=trozos.filter(function(p){return VACIAS.indexOf(p)<0;}),total=0;
    if(!utiles.length)return directo;
    for(var i=0;i<utiles.length;i++){
      var p=conEquivalencias(e,utiles[i]);
      if(!p)return directo;
      total+=p;
    }
    return Math.max(directo,total/utiles.length*0.9);
  }

  function conEquivalencias(e,t){
    var mejor=puntuarTermino(e,t);
    EQUIVALENCIAS.forEach(function(g){
      if(g.indexOf(t)<0)return;
      g.forEach(function(otra){if(otra!==t)mejor=Math.max(mejor,frase(e,otra)*0.8);});
    });
    return mejor;
  }
  // Equivalencia de varias palabras: todas presentes, sin volver a expandir.
  function frase(e,t){
    var l=palabras(t).filter(function(p){return VACIAS.indexOf(p)<0;}),total=0;
    for(var i=0;i<l.length;i++){var p=puntuarTermino(e,l[i]);if(p<50)return 0;total+=p;}
    return total/l.length;
  }

  // Erratas de una palabra: 0 = igual o comienzo; si no, número de letras cambiadas.
  function errata(e,t){
    if(puntuarTermino(e,t))return 0;
    var max=t.length<5?0:t.length<8?1:2,mejor=9;
    if(!max)return mejor;
    e.palTitulo.concat(e.nombres,e.pal).forEach(function(p){
      if(p.length<4)return;
      var d=V.distancia(t,p,max);
      if(p.length>t.length)d=Math.min(d,V.distancia(t,p.slice(0,t.length),max));
      if(d<=max&&d<mejor)mejor=d;
    });
    return mejor;
  }

  var lista=null;

  function buscar(texto){
    var q=norm(texto).trim().replace(/\s+/g,' ');
    if(!q)return {resultados:[],siglas:[]};
    if(!lista)lista=construir();
    var r=[];
    lista.forEach(function(e){
      var p=Math.max(conEquivalencias(e,q),puntuarFrase(e,q));
      if(p)r.push({x:e.x,puntos:p+e.peso});
    });
    var c=compacto(q);
    var siglas=c?DATOS.siglas.filter(function(s){return compacto(s[0])===c;}):[];
    // Al empezar a escribir (1 o 2 letras) sin ninguna sigla igual: nombres que empiezan así.
    if(!r.length&&c.length<3)lista.forEach(function(e){if(e.titulo.indexOf(c)===0)r.push({x:e.x,puntos:10+e.peso});});
    // Solo si no hay nada se prueba con erratas, y se quedan las más parecidas.
    if(!r.length&&!siglas.length){
      var trozos=palabras(q).filter(function(p){return VACIAS.indexOf(p)<0;}),cerca=[],minimo=9;
      if(trozos.length)lista.forEach(function(e){
        var suma=0;
        for(var i=0;i<trozos.length;i++){suma+=errata(e,trozos[i]);if(suma>=9)return;}
        minimo=Math.min(minimo,suma);
        var nombre=trozos.some(function(t){return e.palTitulo.some(function(p){return V.distancia(t,p,2)<=2;});});
        cerca.push({x:e.x,suma:suma,nombre:nombre,puntos:e.peso});
      });
      cerca=cerca.filter(function(z){return z.suma===minimo;});
      // Si alguna se parece por el nombre, las demás sobran («bartel» no es «cartel»).
      var porNombre=cerca.filter(function(z){return z.nombre;});
      r=porNombre.length?porNombre:cerca;
    }
    r.sort(function(a,b){return b.puntos-a.puntos||a.x.title.localeCompare(b.x.title,'es');});
    return {resultados:r.map(function(z){return z.x;}),siglas:siglas};
  }

  window.PCBuscador={buscar:buscar};

  // --- Pantalla ------------------------------------------------------------
  var entrada=document.getElementById('globalSearch');
  if(!entrada)return;
  var caja=document.getElementById('globalResults'),cuenta=document.getElementById('resultCount'),borrar=document.getElementById('searchClear');

  // Debajo de la lista (que tiene su propio desplazamiento), siempre a la vista.
  var dtme=nodo('p','resultCount');dtme.id='dtme';dtme.hidden=true;caja.after(dtme);

  function nodo(etiqueta,clase,texto){var n=document.createElement(etiqueta);if(clase)n.className=clase;if(texto)n.textContent=texto;return n;}
  function fila(href,titulo,nota){
    var a=nodo('a','resultItem');a.href=href;
    a.append(nodo('strong','',titulo),nodo('small','',nota));
    return a;
  }

  function dibujar(){
    var escrito=entrada.value.trim();
    caja.replaceChildren();
    borrar.hidden=!escrito;
    entrada.setAttribute('aria-expanded',escrito?'true':'false');
    caja.hidden=cuenta.hidden=dtme.hidden=!escrito;
    if(!escrito)return;
    var r=buscar(escrito),n=r.resultados.length+r.siglas.length;
    cuenta.textContent=n+' resultado'+(n===1?'':'s')+' para «'+escrito+'»';
    // Las secciones salen en el orden de su mejor resultado: el primero de todos es el que abre Intro.
    var grupos=new Map();
    r.resultados.slice(0,100).forEach(function(x){
      if(!grupos.has(x.group))grupos.set(x.group,[]);
      grupos.get(x.group).push(x);
    });
    grupos.forEach(function(items,grupo){
      caja.append(nodo('div','pc-result-group',grupo));
      items.forEach(function(x){caja.append(fila(x.href,x.title,x.group===x.cat?x.group:x.group+' · '+x.cat));});
    });
    if(r.siglas.length){
      caja.append(nodo('div','pc-result-group','Diccionario de siglas'));
      r.siglas.forEach(function(s){caja.append(fila('diccionario_siglas.html?q='+encodeURIComponent(s[0]),s[0]+': '+s[1],'Diccionario de siglas · '+s[2]));});
    }
    if(!n)caja.append(nodo('p','muted','Sin coincidencias. Prueba otro término o abre una de las secciones.'));
    dtme.replaceChildren(window.enlaceDTME(escrito));
  }

  entrada.addEventListener('input',dibujar);
  entrada.addEventListener('keydown',function(ev){
    if(ev.key==='Escape'){entrada.value='';dibujar();}
    if(ev.key==='Enter'){var a=caja.querySelector('a.resultItem');if(a){ev.preventDefault();window.location.href=a.href;}}
  });
  borrar.addEventListener('click',function(){entrada.value='';dibujar();entrada.focus();});
  // Por si se ha escrito algo antes de que cargue este archivo o se vuelve atrás en el navegador.
  if(entrada.value)dibujar();
})();
