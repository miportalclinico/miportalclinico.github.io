// Siglas, sinónimos y nombres alternativos para el buscador del vademécum.
// Solo afectan a la búsqueda: no se muestran en la ficha. Zona Claude (ver ESTADO.md).
// Clave = id de la ficha en vademecum_datos.js. Si un id no existe, se ignora.
// La búsqueda no distingue mayúsculas, tildes, espacios, guiones ni puntos
// («rt-PA», «rtpa» y «RT PA» son lo mismo).
(function(){
  'use strict';
  var SINONIMOS={
    adrenalina:['epinefrina'],
    noradrenalina:['norepinefrina','NA'],
    isoprenalina:['isoproterenol'],
    alteplasa:['rtPA','tPA','activador tisular del plasminógeno','fibrinolisis','trombolisis'],
    tenecteplasa:['TNK','fibrinolisis','trombolisis'],
    aas:['aspirina','acido acetilsalicilico','AAS'],
    acido_tranexamico:['TXA','tranexamico'],
    solinitrina_fuerte:['NTG','NTG IV','nitroglicerina','nitratos','Solinitrina'],
    nitroprusiato:['NTP','nitroprusiato sodico'],
    heparina_sodica:['HNF','heparina no fraccionada','heparina IV'],
    enoxaparina:['HBPM','heparina de bajo peso molecular'],
    bemiparina:['HBPM','heparina de bajo peso molecular'],
    tinzaparina:['HBPM','heparina de bajo peso molecular'],
    fondaparinux:['anticoagulante parenteral'],
    apixaban:['ACOD','DOAC','anticoagulante oral directo','inhibidor del factor Xa'],
    rivaroxaban:['ACOD','DOAC','anticoagulante oral directo','inhibidor del factor Xa'],
    edoxaban:['ACOD','DOAC','anticoagulante oral directo','inhibidor del factor Xa'],
    dabigatran:['ACOD','DOAC','anticoagulante oral directo','inhibidor directo de trombina'],
    prothromplex:['CCP','PCC','complejo protrombinico','concentrado de complejo protrombinico','reversion de AVK','reversion de acenocumarol'],
    fitomenadiona:['vitamina K','vit K','reversion de AVK','reversion de acenocumarol'],
    idarucizumab:['reversion de dabigatran','antidoto dabigatran'],
    andexanet:['reversion de anti Xa','antidoto apixaban','antidoto rivaroxaban'],
    protamina:['reversion de heparina','antidoto heparina'],
    cloruro_sodico:['NaCl','SSH','suero salino hipertonico','salino hipertonico','hiponatremia'],
    ssh_ic:['SSH','NaCl','suero salino hipertonico','insuficiencia cardiaca'],
    bicarbonato_1m:['HCO3','bicarbonato sodico','bicarbonato 1M','acidosis'],
    bicarbonato_1_6m:['HCO3','bicarbonato sodico','bicarbonato 1/6M','bicarbonato isotonico','acidosis'],
    magnesio_iv:['Mg','MgSO4','sulfato de magnesio','magnesio','hipomagnesemia'],
    fosfato_iv:['fosforo','fosfato','P IV','hipofosfatemia'],
    fosfatos_orales:['fosforo','fosfato','Joulie','hipofosfatemia'],
    gluconato_calcico:['calcio','Ca','gluconato de calcio','hipocalcemia','hiperpotasemia'],
    cloruro_calcico:['calcio','Ca','CaCl2','cloruro de calcio','hipocalcemia','hiperpotasemia'],
    insulina_iv:['insulina rapida','insulina regular','perfusion de insulina','cetoacidosis','hiperpotasemia'],
    glucagon:['hipoglucemia'],
    ferinject:['hierro','hierro IV','carboximaltosa','ferropenia'],
    venofer:['hierro','hierro IV','hierro sacarosa','ferropenia'],
    furosemida:['diuretico de asa'],
    digoxina:['digital'],
    levetiracetam:['LEV','anticomicial','antiepileptico','crisis epileptica','estatus'],
    valproato:['VPA','valproico','anticomicial','antiepileptico','crisis epileptica','estatus'],
    lacosamida:['LCM','anticomicial','antiepileptico','crisis epileptica','estatus'],
    fenitoina:['PHT','DFH','difenilhidantoina','anticomicial','antiepileptico','crisis epileptica','estatus'],
    fenobarbital:['PB','anticomicial','antiepileptico','crisis epileptica','estatus'],
    diazepam:['benzodiacepina','BZD'],
    midazolam:['benzodiacepina','BZD','Dormicum'],
    flumazenilo:['antidoto benzodiacepinas','reversion de benzodiacepinas'],
    naloxona:['antidoto opioides','reversion de opioides'],
    succinilcolina:['suxametonio','SCh','relajante muscular','bloqueante neuromuscular','IOT','intubacion'],
    rocuronio:['relajante muscular','bloqueante neuromuscular','IOT','intubacion'],
    sugammadex:['reversion de rocuronio','reversion de bloqueo neuromuscular'],
    neostigmina:['reversion de bloqueo neuromuscular'],
    etomidato:['IOT','intubacion','induccion'],
    ketamina:['IOT','intubacion','induccion'],
    propofol:['IOT','intubacion','induccion','sedacion'],
    dexmedetomidina:['sedacion'],
    fentanilo:['opioide','opiaceo'],
    remifentanilo:['opioide','opiaceo'],
    morfina:['cloruro morfico','opioide','opiaceo'],
    lidocaina:['xilocaina','antiarritmico'],
    zoledronato:['zoledronico','bifosfonato','hipercalcemia'],
    desmopresina:['DDAVP'],
    somatostatina:['hemorragia digestiva','HDA','varices'],
    octreotida:['hemorragia digestiva','HDA','varices'],
    terlipresina:['hemorragia digestiva','HDA','varices','sindrome hepatorrenal','SHR'],
    pantoprazol:['IBP','inhibidor de la bomba de protones','hemorragia digestiva','HDA'],
    albumina:['albumina','paracentesis','PBE','sindrome hepatorrenal','SHR'],
    haloperidol:['antipsicotico','neuroleptico','delirium','agitacion'],
    olanzapina:['antipsicotico','neuroleptico','agitacion'],
    risperidona:['antipsicotico','neuroleptico','delirium'],
    quetiapina:['antipsicotico','neuroleptico','delirium'],
    clorpromazina:['antipsicotico','neuroleptico','hipo'],
    levomepromazina:['antipsicotico','neuroleptico','paliativos','sedacion paliativa'],
    labetalol:['betabloqueante','crisis hipertensiva'],
    metoprolol:['betabloqueante'],
    esmolol:['betabloqueante'],
    urapidilo:['crisis hipertensiva'],
    nicardipino:['crisis hipertensiva','calcioantagonista'],
    clevidipino:['crisis hipertensiva','calcioantagonista'],
    verapamilo:['calcioantagonista'],
    diltiazem:['calcioantagonista'],
    amiodarona:['antiarritmico'],
    flecainida:['antiarritmico'],
    dronedarona:['antiarritmico'],
    adenosina:['TSV','taquicardia supraventricular'],
    atropina:['bradicardia'],
    dobutamina:['inotropo'],
    dopamina:['vasopresor','inotropo'],
    milrinona:['inotropo'],
    levosimendan:['inotropo'],
    fenilefrina:['vasopresor'],
    clopidogrel:['antiagregante','iP2Y12'],
    prasugrel:['antiagregante','iP2Y12'],
    ticagrelor:['antiagregante','iP2Y12'],
    triflusal:['antiagregante']
  };

  // Siglas y frases clínicas que significan lo mismo: buscar una encuentra también
  // las fichas que usan la otra en su indicación («FA» ↔ «fibrilación auricular»).
  var EQUIVALENCIAS=[
    ['fa','fibrilacion auricular'],
    ['sca','sindrome coronario agudo'],
    ['iam','infarto agudo de miocardio','infarto'],
    ['tep','tromboembolismo pulmonar','embolia pulmonar'],
    ['etev','enfermedad tromboembolica venosa'],
    ['tvp','trombosis venosa profunda'],
    ['ic','insuficiencia cardiaca'],
    ['eap','edema agudo de pulmon'],
    ['hta','hipertension arterial','crisis hipertensiva','emergencia hipertensiva'],
    ['tsv','taquicardia supraventricular'],
    ['hda','hemorragia digestiva'],
    ['iot','intubacion'],
    ['sir','secuencia rapida'],
    ['cad','cetoacidosis'],
    ['ehh','estado hiperosmolar'],
    ['pcr','parada cardiaca','parada cardiorrespiratoria','rcp'],
    ['hsa','hemorragia subaracnoidea'],
    ['avk','acenocumarol','sintrom']
  ];

  // Minúsculas, sin tildes y sin nada que no sea letra o número.
  function compacto(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
  }

  // Minúsculas y sin tildes (como el buscador original).
  function normal(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }

  // Palabras de un texto ya normalizado.
  function palabras(s){return s.split(/[^a-z0-9]+/).filter(Boolean);}

  // ¿Contiene el texto la palabra buscada? Las de 3 letras o menos («FA», «SCA»,
  // «Mg») tienen que ser palabra entera, para no encontrar «fa» dentro de «fase».
  function contiene(texto,t){
    if(t.length>3)return texto.indexOf(t)>=0;
    return palabras(texto).indexOf(t)>=0;
  }

  // Distancia de edición con trasposición (Damerau): «noradernalina» → 1.
  function distancia(a,b,max){
    if(Math.abs(a.length-b.length)>max)return max+1;
    var d=[],i,j;
    for(i=0;i<=a.length;i++){d[i]=[i];}
    for(j=0;j<=b.length;j++){d[0][j]=j;}
    for(i=1;i<=a.length;i++){
      var fila=max+1;
      for(j=1;j<=b.length;j++){
        var c=a[i-1]===b[j-1]?0:1;
        d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
        if(d[i][j]<fila)fila=d[i][j];
      }
      if(fila>max)return max+1;
    }
    return d[a.length][b.length];
  }

  // Erratas toleradas: ninguna hasta 4 letras, 1 hasta 7 y 2 a partir de 8.
  function parecido(t,palabra){
    var max=t.length<5?0:t.length<8?1:2;
    if(!max)return false;
    if(distancia(t,palabra,max)<=max)return true;
    // También el comienzo de la palabra («amiodaron» → «amiodarona»).
    return palabra.length>t.length&&distancia(t,palabra.slice(0,t.length),max)<=max;
  }

  // Puntuación de una ficha para lo escrito (0 = no aparece). Sirve para filtrar y
  // para ordenar: primero el nombre, luego siglas y marca, luego grupo e indicación.
  // Devuelve {puntos, motivo}; motivo es el sinónimo o campo que ha coincidido
  // cuando no es el nombre, para enseñarlo en la lista.
  function puntuarUno(d,termino){
    var t=normal(termino).trim();
    if(!t)return {puntos:1,motivo:''};
    var nombre=normal(d.name),c=compacto(t);
    var lista=SINONIMOS[d.id]||[];
    function sinonimo(cc){
      for(var i=0;i<lista.length;i++){
        var s=compacto(lista[i]);
        if(cc.length<=3||s.length<=3){if(s===cc)return lista[i];}
        else if(s.indexOf(cc)>=0)return lista[i];
      }
      return '';
    }
    if(nombre.indexOf(t)===0||compacto(d.name).indexOf(c)===0)return {puntos:100,motivo:''};
    if(contiene(nombre,t))return {puntos:90,motivo:''};
    var s=c&&sinonimo(c);
    if(s)return {puntos:compacto(s)===c?80:60,motivo:s};
    if(t.length>3&&contiene(normal(d.brand),t))return {puntos:70,motivo:''};
    if(contiene(normal(d.group),t))return {puntos:40,motivo:d.group};
    if(d.indication&&contiene(normal(d.indication),t))return {puntos:30,motivo:'indicación'};
    // Varias palabras («hiperpotasemia calcio»): tienen que estar todas.
    var trozos=palabras(t);
    if(trozos.length>1){
      var total=0;
      for(var k=0;k<trozos.length;k++){var p=puntuarUno(d,trozos[k]).puntos;if(!p){total=0;break;}total+=p;}
      if(total)return {puntos:Math.round(total/trozos.length/2),motivo:''};
    }
    return {puntos:0,motivo:''};
  }

  // Prueba lo escrito y sus equivalencias; se queda con la mejor coincidencia.
  function puntuar(d,termino){
    var t=normal(termino).trim();
    var mejor=puntuarUno(d,t);
    for(var i=0;i<EQUIVALENCIAS.length;i++){
      if(EQUIVALENCIAS[i].indexOf(t)<0)continue;
      for(var j=0;j<EQUIVALENCIAS[i].length;j++){
        var otra=EQUIVALENCIAS[i][j];
        if(otra===t)continue;
        var r=puntuarUno(d,otra);
        if(r.puntos>mejor.puntos)mejor={puntos:r.puntos,motivo:r.motivo==='indicación'||!r.motivo?otra:r.motivo};
      }
    }
    return mejor;
  }

  // Si nada coincide, se prueba con erratas en el nombre y los sinónimos largos.
  function aproximado(d,termino){
    var t=compacto(termino);
    if(t.length<5)return false;
    var candidatas=palabras(normal(d.name)).concat([compacto(d.name)]);
    var lista=SINONIMOS[d.id]||[];
    for(var i=0;i<lista.length;i++){if(compacto(lista[i]).length>4)candidatas.push(compacto(lista[i]));}
    for(var j=0;j<candidatas.length;j++){if(parecido(t,candidatas[j]))return true;}
    return false;
  }

  // Filtra y ordena una lista de fichas para lo escrito en el buscador.
  // Devuelve [{d, puntos, motivo, aproximado}] ordenado por relevancia y nombre.
  function buscar(fichas,termino){
    var fuera=[],i;
    for(i=0;i<fichas.length;i++){var r=puntuar(fichas[i],termino);if(r.puntos)fuera.push({d:fichas[i],puntos:r.puntos,motivo:r.motivo,aproximado:false});}
    if(!fuera.length&&normal(termino).trim()){
      for(i=0;i<fichas.length;i++){if(aproximado(fichas[i],termino))fuera.push({d:fichas[i],puntos:1,motivo:'',aproximado:true});}
    }
    fuera.sort(function(a,b){return b.puntos-a.puntos||a.d.name.localeCompare(b.d.name,'es',{sensitivity:'base'});});
    return fuera;
  }

  // Compatibilidad: true si la ficha encaja (sin erratas).
  function coincide(d,termino){return puntuar(d,termino).puntos>0;}

  window.VadeBuscar={sinonimos:SINONIMOS,coincide:coincide,compacto:compacto,puntuar:puntuar,buscar:buscar,normal:normal};
})();
