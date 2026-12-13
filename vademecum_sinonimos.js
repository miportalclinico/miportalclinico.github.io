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
    fenitoina:['DFH','difenilhidantoina','anticomicial','antiepileptico','crisis epileptica','estatus'],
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

  // Minúsculas, sin tildes y sin nada que no sea letra o número.
  function compacto(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
  }

  // Minúsculas y sin tildes (como el buscador original).
  function normal(s){
    return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }

  // true si la ficha encaja con lo escrito en el buscador.
  // 1) Igual que antes: nombre, marca, grupo e indicación contienen el texto.
  // 2) Además, los sinónimos de arriba, ignorando espacios, guiones y puntos.
  //    Si lo escrito o el sinónimo tiene 3 letras o menos («Mg», «NA», «Ca»),
  //    tiene que coincidir entero, para no encontrar media lista.
  function coincide(d,termino){
    var t=normal(termino).trim();
    if(!t)return true;
    if(normal([d.name,d.brand,d.group,d.indication].join(' ')).indexOf(t)>=0)return true;
    var c=compacto(t);
    if(!c)return false;
    var lista=SINONIMOS[d.id]||[];
    for(var i=0;i<lista.length;i++){
      var s=compacto(lista[i]);
      if(c.length<=3||s.length<=3){if(s===c)return true;}
      else if(s.indexOf(c)>=0)return true;
    }
    return false;
  }

  window.VadeBuscar={sinonimos:SINONIMOS,coincide:coincide,compacto:compacto};
})();
