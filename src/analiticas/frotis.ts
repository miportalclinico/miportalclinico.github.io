/* Frotis de sangre periférica: qué sugiere cada alteración de la morfología.
 * Lo usa la pestaña «Revisión» (editor_ui.js) mediante LabEditor.smearReview().
 * Solo orienta en pantalla: nunca entra en el texto del informe. */
import type {Item} from './tipos';
import {clean} from './texto';

type Dir='high'|'low';
interface Context {has: (id: string)=>boolean; lab: (key: string,dir: Dir)=>boolean; percent: number|null}
interface Finding {
 id: string; re: RegExp; name: string; main: string; what: string; causes: string[];
 mild?: boolean;                    // inespecífico: no cuenta como alterado
 labs?: [string,Dir][];             // valores de la misma analítica que encajan
 adapt?: (c: Context)=>string;      // resumen distinto según el resto de la analítica
 note?: (c: Context)=>string;
}

// Orden de presentación: primero lo más relevante.
const FINDINGS: Finding[]=[
 {id:'blastos',re:/\b(?:mielo|linfo|mono)?blast(?:os?|ic[ao]s?)\b/,name:'Blastos',
  main:'Sugieren leucemia aguda',what:'Células inmaduras que normalmente no salen de la médula ósea.',
  causes:['Leucemia aguda','Síndrome mielodisplásico o neoplasia mieloproliferativa en transformación','En escasa cantidad: infiltración de la médula, sepsis grave o factores estimulantes de colonias (G-CSF)'],
  labs:[['leucocitos','high'],['leucocitos','low'],['hb','low'],['plaquetas','low'],['neutro','low'],['ldh','high'],['urato','high']]},
 {id:'esquistocitos',re:/esquistocit|esquizocit|(?:hematies|eritrocitos) fragmentados|fragmentos (?:de hematies|eritrocitari)|celulas en casco/,name:'Esquistocitos',
  main:'Rotura mecánica del hematíe: sugiere anemia hemolítica microangiopática',what:'Fragmentos de hematíes, en casco o en triángulo.',
  causes:['Microangiopatía trombótica: PTT, síndrome hemolítico urémico, HTA maligna, HELLP','Coagulación intravascular diseminada','Prótesis valvular mecánica o circulación extracorpórea','Déficit grave de vitamina B12, que puede simular una PTT'],
  labs:[['hb','low'],['plaquetas','low'],['ldh','high'],['bili_total','high'],['bili_indirecta','high'],['retic_abs','high'],['retic','high'],['creatinina','high'],['dimero_d','high'],['fibrinogeno','low'],['b12','low']],
  adapt:c=>c.lab('plaquetas','low')?'Con plaquetas bajas sugiere microangiopatía trombótica (PTT, SHU) o CID: puede ser una urgencia':'',
  note:c=>c.percent!==null&&c.percent<1?'Aquí son menos del 1 %: en esa cantidad pueden verse en personas sanas.':'Un 1 % o más, si son la alteración principal de los hematíes, apoya una microangiopatía trombótica.'},
 {id:'leucoeritroblastosis',re:/leuco-?eritroblast/,name:'Cuadro leucoeritroblástico',
  main:'Sugiere médula ocupada o fibrosada, o un estrés medular intenso',what:'Eritroblastos y granulocitos inmaduros a la vez en sangre.',
  causes:['Infiltración de la médula: metástasis, linfoma, leucemia','Mielofibrosis','Sepsis grave, hipoxia, hemorragia o hemólisis intensas','Factores estimulantes de colonias (G-CSF)'],
  labs:[['hb','low'],['plaquetas','low'],['ldh','high'],['alp','high'],['calcio','high'],['pct','high']]},
 {id:'drepanocitos',re:/drepanocit|falciform|en hoz\b/,name:'Drepanocitos (hematíes falciformes)',
  main:'Enfermedad falciforme',what:'Hematíes en hoz por la hemoglobina S.',causes:['Hemoglobinopatía SS, SC o SD','S-betatalasemia'],
  labs:[['hb','low'],['retic_abs','high'],['retic','high'],['ldh','high'],['bili_total','high']]},
 {id:'mordidos',re:/mordid[oa]s?|degmacit|excentrocit|cuerpos? de heinz/,name:'Hematíes mordidos',
  main:'Daño oxidativo: sugiere déficit de G6PD',what:'Al hematíe le falta un trozo: el bazo ha retirado la hemoglobina dañada (cuerpos de Heinz).',
  causes:['Déficit de glucosa-6-fosfato deshidrogenasa','Fármacos oxidantes: dapsona, sulfamidas, nitrofurantoína','Hemoglobinas inestables'],
  labs:[['hb','low'],['retic_abs','high'],['retic','high'],['ldh','high'],['bili_total','high'],['bili_indirecta','high']]},
 {id:'esferocitos',re:/esferocit/,name:'Esferocitos',
  main:'Sugieren hemólisis autoinmune o esferocitosis hereditaria',what:'Hematíes pequeños, redondos y sin centro claro.',
  causes:['Anemia hemolítica autoinmune por anticuerpos calientes','Esferocitosis hereditaria','Transfusión reciente, incompatibilidad ABO','Quemaduras graves'],
  labs:[['hb','low'],['chcm','high'],['retic_abs','high'],['retic','high'],['ldh','high'],['bili_total','high'],['bili_indirecta','high']]},
 {id:'aglutinacion',re:/aglutina(?:cion|dos?)(?! (?:de )?plaquet)|crioaglutinin/,name:'Aglutinación de hematíes',
  main:'Sugiere crioaglutininas',what:'Hematíes en grumos por anticuerpos IgM que actúan en frío. Falsea el hemograma: baja el recuento de hematíes y sube el VCM y la CHCM.',
  causes:['Enfermedad por crioaglutininas','Infección por Mycoplasma, virus de Epstein-Barr o citomegalovirus','Linfoma con componente IgM, macroglobulinemia de Waldenström','Hemoglobinuria paroxística por frío'],
  labs:[['hb','low'],['vcm','high'],['chcm','high'],['ldh','high'],['bili_total','high'],['igm','high'],['cm','high']]},
 {id:'dacriocitos',re:/dacriocit|dacrocit|en lagrima/,name:'Dacriocitos (hematíes en lágrima)',
  main:'Sugieren mielofibrosis o médula infiltrada',what:'Hematíes con una sola punta.',
  causes:['Mielofibrosis primaria o secundaria','Infiltración de la médula: metástasis, linfoma, leucemia','Talasemia, anemia megaloblástica o ferropenia intensa'],
  labs:[['hb','low'],['plaquetas','low'],['leucocitos','low'],['ldh','high']],
  adapt:c=>c.has('eritroblastos')||c.has('leucoeritroblastosis')?'Con eritroblastos en sangre: más a favor de mielofibrosis o médula infiltrada':''},
 {id:'eritroblastos',re:/(?:^|[^o-])eritroblast|normoblast|hematies nucleados/,name:'Eritroblastos',
  main:'Médula muy estimulada o infiltrada',what:'Hematíes todavía con núcleo; en el adulto no deberían verse. Algunos contadores los suman a los leucocitos.',
  causes:['Hemólisis o hemorragia intensas, hipoxia, sepsis grave','Infiltración de la médula o mielofibrosis','Talasemia mayor, anemia megaloblástica','Falta de bazo'],
  labs:[['hb','low'],['retic_abs','high'],['retic','high'],['ldh','high'],['plaquetas','low'],['pct','high']]},
 {id:'cristales_c',re:/cristales? de (?:hemoglobina|hb) ?c\b/,name:'Cristales de hemoglobina C',
  main:'Hemoglobinopatía C',what:'Cristales de hemoglobina dentro del hematíe.',causes:['Hemoglobinopatía CC','Hemoglobinopatía SC'],labs:[['hb','low'],['vcm','low']]},
 {id:'howell',re:/howell|jolly/,name:'Cuerpos de Howell-Jolly',
  main:'Falta de bazo o bazo que no funciona',what:'Resto de núcleo que el bazo suele retirar.',
  causes:['Esplenectomía','Hipoesplenismo: enfermedad falciforme, celiaquía, enfermedades autoinmunes','Más raro: anemia megaloblástica']},
 {id:'hipersegmentados',re:/hipersegment|polisegment|pleocariocit/,name:'Neutrófilos hipersegmentados',
  main:'Sugieren anemia megaloblástica: déficit de vitamina B12 o folato',what:'Neutrófilos con demasiados lóbulos en el núcleo.',
  causes:['Déficit de vitamina B12 o de folato','Fármacos que alteran el ADN: metotrexato, hidroxiurea','Menos frecuente: síndrome mielodisplásico, insuficiencia renal, ferropenia'],
  labs:[['vcm','high'],['b12','low'],['folato','low'],['hb','low'],['ldh','high']]},
 {id:'agregados',re:/(?:agregad\w*|agregacion|agrupacion|grumos|cumulos|aglutinacion|satelitismo)\s+(?:de\s+)?(?:plaquet|plaquetari)|plaquet(?:(?!\b(?:sin|no)\b)[^,;.])*?\b(?:agregad|agrupad|grumos|cumulos)/,name:'Agregados de plaquetas',
  main:'El recuento de plaquetas puede ser falsamente bajo',what:'Suele ocurrir en el tubo, por el anticoagulante EDTA, y no en el paciente (pseudotrombopenia).',
  causes:['Pseudotrombopenia por EDTA','Extracción difícil o muestra parcialmente coagulada','Raro: enfermedad de von Willebrand tipo 2B, con trombopenia verdadera'],labs:[['plaquetas','low']],
  adapt:c=>c.lab('plaquetas','low')?'Las plaquetas bajas de esta analítica pueden no ser reales':''},
 {id:'rouleaux',re:/rouleau|roleaux|pilas? de monedas/,name:'Rouleaux (hematíes en pilas de monedas)',
  main:'Exceso de proteínas en plasma: gammapatía o inflamación',what:'Hematíes apilados por aumento de inmunoglobulinas o fibrinógeno.',
  causes:['Mieloma múltiple, macroglobulinemia de Waldenström','Inflamación o infección, con fibrinógeno alto','Hepatopatía crónica, por hipergammaglobulinemia policlonal'],
  labs:[['proteinas','high'],['cm','high'],['igg','high'],['iga','high'],['igm','high'],['vsg','high'],['pcr','high'],['fibrinogeno','high'],['calcio','high'],['creatinina','high']]},
 {id:'gumprecht',re:/gumprecht|smudge/,name:'Sombras de Gumprecht',
  main:'Con linfocitosis mantenida sugieren leucemia linfática crónica',what:'Linfocitos frágiles que se rompen al extender la muestra. No son específicas: también pueden ser un artefacto.',
  causes:['Leucemia linfática crónica','Otras leucemias con muchos linfocitos','Artefacto de la extensión'],labs:[['linfo','high'],['leucocitos','high'],['hb','low'],['plaquetas','low']]},
 {id:'acantocitos',re:/acantocit|en espuela/,name:'Acantocitos',
  main:'Sugieren hepatopatía avanzada',what:'Hematíes con pocas espículas, largas e irregulares.',
  causes:['Hepatopatía grave, sobre todo cirrosis alcohólica','Esplenectomía','Abetalipoproteinemia, neuroacantocitosis, fenotipo McLeod','Malnutrición, hipotiroidismo'],
  labs:[['bili_total','high'],['albumina','low'],['inr','high'],['plaquetas','low']]},
 {id:'dianocitos',re:/dianocit|codocit|en diana|target/,name:'Dianocitos (hematíes en diana)',
  main:'Hepatopatía, talasemia u otra hemoglobinopatía',what:'Hematíes con un punto central oscuro, por exceso de membrana o falta de hemoglobina.',
  causes:['Hepatopatía, sobre todo colestásica','Talasemia; hemoglobinopatías C y S','Esplenectomía','Ferropenia','Artefacto'],
  labs:[['vcm','low'],['bili_total','high'],['alp','high'],['ggt','high'],['ferritina','low']]},
 {id:'punteado',re:/punteado bas|punteados bas/,name:'Punteado basófilo',
  main:'Alteración en la formación del hematíe: talasemia, plomo o anemia sideroblástica',what:'Restos de ARN en forma de puntos azules.',
  causes:['Talasemia','Intoxicación por plomo o arsénico','Anemia sideroblástica o megaloblástica','Infección grave'],labs:[['plomo','high'],['vcm','low'],['hb','low']]},
 {id:'eliptocitos',re:/eliptocit|\bovalocit/,name:'Eliptocitos',
  main:'Ferropenia o eliptocitosis hereditaria',what:'Hematíes alargados. Si son la mayoría, sugieren eliptocitosis hereditaria; en menor número son poco específicos.',
  causes:['Ferropenia','Eliptocitosis hereditaria (más del 25 % de los hematíes)','Talasemia, mielofibrosis, anemia megaloblástica'],labs:[['vcm','low'],['ferritina','low'],['hierro','low'],['hb','low']]},
 {id:'macrocitos',re:/macrocit|macroovalocit|megalocit/,name:'Macrocitos',
  main:'Déficit de vitamina B12 o folato, alcohol o hepatopatía',what:'Hematíes grandes. Si son ovalados, orientan a anemia megaloblástica o mielodisplasia; si son redondos, a hepatopatía o alcohol.',
  causes:['Déficit de vitamina B12 o de folato','Alcohol, hepatopatía','Síndrome mielodisplásico','Fármacos: metotrexato, hidroxiurea, otros quimioterápicos'],
  labs:[['vcm','high'],['b12','low'],['folato','low'],['hb','low'],['ggt','high'],['tsh','high']],
  adapt:c=>c.has('hipersegmentados')?'Con neutrófilos hipersegmentados: sugiere anemia megaloblástica':''},
 {id:'microcitos',re:/microcit|hipocrom/,name:'Microcitos o hipocromía',
  main:'Ferropenia o talasemia',what:'Hematíes pequeños o pálidos, por falta de hemoglobina.',
  causes:['Ferropenia','Talasemia','A veces, anemia de la enfermedad crónica','Anemia sideroblástica, incluido el déficit de piridoxina'],
  labs:[['vcm','low'],['hcm','low'],['ferritina','low'],['ferritina','high'],['hierro','low'],['hb','low'],['pcr','high']]},
 {id:'estomatocitos',re:/estomatocit/,name:'Estomatocitos',mild:true,
  main:'Alcohol, hepatopatía o artefacto',what:'Hematíes con el centro claro en forma de boca. Unos pocos pueden verse en personas sanas.',
  causes:['Alcohol, hepatopatía','Artefacto por secado lento','Raro: estomatocitosis hereditaria'],labs:[['ggt','high'],['bili_total','high']]},
 {id:'equinocitos',re:/equinocit|crenocit|crenad[oa]s?/,name:'Equinocitos',mild:true,
  main:'A menudo un artefacto; también uremia',what:'Hematíes con espículas cortas y regulares. Suelen aparecer cuando la muestra tarda en procesarse.',
  causes:['Artefacto','Uremia','Hepatopatía','Déficit de piruvato cinasa'],labs:[['urea','high'],['creatinina','high']]},
 {id:'policromasia',re:/policromasia|policromat/,name:'Policromasia',mild:true,
  main:'Hematíes jóvenes: la médula está respondiendo',what:'Equivale a tener reticulocitos altos.',
  causes:['Hemólisis','Hemorragia','Recuperación tras tratar un déficit'],labs:[['retic_abs','high'],['retic','high'],['ldh','high'],['bili_total','high']]},
 {id:'aniso',re:/anisocit|poiquilocit|anisopoiquilocit/,name:'Anisocitosis o poiquilocitosis',mild:true,
  main:'Inespecífico por sí solo',what:'Hematíes de distinto tamaño (anisocitosis) o forma (poiquilocitosis). Orienta más la forma concreta que se describa.',causes:[],labs:[['ade','high']]},
];

export const SMEAR_SOURCES: [string,string][]=[
 ['Peripheral blood film: a review. Ann Ib Postgrad Med 2014','https://pmc.ncbi.nlm.nih.gov/articles/PMC4415389/'],
 ['Alteraciones de los hematíes en las anemias hemolíticas. Manual MSD (en inglés)','https://www.msdmanuals.com/en-nz/professional/multimedia/table/red-blood-cell-morphologic-changes-in-hemolytic-anemias'],
 ['Peripheral Blood Smear. Clinical Methods, NCBI Bookshelf','https://www.ncbi.nlm.nih.gov/books/NBK263/'],
 ['Esquistocitos: identificación, recuento y umbral del 1 % (ICSH). Int J Lab Hematol 2012','https://pubmed.ncbi.nlm.nih.gov/22081912/'],
 ['Rouleaux y criterios de revisión del frotis','https://pmc.ncbi.nlm.nih.gov/articles/PMC3535191/'],
 ['Pseudotrombopenia por agregados de plaquetas. Case Rep Hematol 2016','https://pmc.ncbi.nlm.nih.gov/articles/PMC5164902'],
 ['Hemogramas automáticos poco fiables: crioaglutininas y agregados','https://pmc.ncbi.nlm.nih.gov/articles/PMC9057813/'],
];

/* ---------- Qué se describe y qué se niega ---------- */

const NAMED=(s: string)=>FINDINGS.some(f=>f.re.test(s));
const DOUBLE=/\bno (?:se )?(?:puede[n]? )?(?:descarta\w*|excluye\w*|excluir)/;
const NEGATOR=/\b(?:no (?:se \w+|hay|existen?|presenta|contiene|aparecen?|muestra)|sin|ausencia de|ausentes?|negativ[oa]s? para|ningun[oa]?|descarta\w*|descartar)\b(?! (?:otras?|mas)\b)/;
const AFTER=/\bausentes?\b|\bnegativ[oa]s?\b|\bno (?:se \w+|hay|presenta)\b(?! (?:otras?|mas)\b)|\bdescartad[oa]s?\b|:\s*no\b|\bno\s*$|(?:^|[\s:(])0(?:[.,]0+)?\s*(?:%|\/|\)|$)/;
const AMOUNT=/\b(?:moderad|escas|aislad|lev|liger|discret|frecuent|abundant|marcad|intens|algun|ocasional|numeros|presen|predomin|destaca|se observa|se aprecia|si\b)|\+|\d/;

/** Alteraciones presentes en el texto del frotis, con el porcentaje de los esquistocitos si consta. */
function described(text: string): {ids: Set<string>; percent: number|null}{
 const ids=new Set<string>();let percent: number|null=null;
 // Una frase partida en dos renglones se lee entera.
 const joined=String(text||'').replace(/\n(?=\s*[a-záéíóúñ(])/g,' ').replace(/(no se observan?|sin|ausencia de|,)\s*\n/gi,'$1 ');
 for(const sentence of joined.split(/\n|;|\.(?!\d)/)){
  const s=clean(sentence).replace(/macro-ovalo/g,'macroovalo');if(!s)continue;
  const parts: {text: string; reset: boolean}[]=[];
  for(const chunk of s.split(/,(?!\d)/)){
   chunk.split(/\b(?=(?:pero|salvo|excepto|aunque)\b)/).forEach((piece,i)=>{
    // «anisocitosis sin esquistocitos» son dos afirmaciones; «esquistocitos: no se observan», una.
    const at=piece.search(NEGATOR);
    if(at>0&&!DOUBLE.test(piece)&&NAMED(piece.slice(0,at))&&NAMED(piece.slice(at)))parts.push({text:piece.slice(0,at),reset:i>0},{text:piece.slice(at),reset:false});
    else parts.push({text:piece,reset:i>0||/^\s*(?:pero|salvo|excepto|aunque)\b/.test(piece)});
   });
  }
  let carry: ''|'strong'|'weak'='';
  parts.forEach((p,i)=>{
   const first=Math.min(...FINDINGS.map(f=>p.text.search(f.re)).filter(x=>x>=0),Infinity),neg=p.text.search(NEGATOR);
   let absent: boolean;
   if(DOUBLE.test(p.text)||p.reset){carry='';absent=false;}
   else if(neg>=0&&neg<first){absent=true;carry=/^sin|^ausen/.test(p.text.slice(neg))?'weak':'strong';}
   else if(AFTER.test(p.text))absent=true;
   else if(AMOUNT.test(p.text)){absent=false;carry='';}
   // «No se observan A, B ni C» niega las tres; «sin A, B» solo la primera, salvo que siga un «ni».
   else absent=carry==='strong'||carry==='weak'&&parts.slice(i).some(q=>/\bni\b/.test(q.text));
   if(absent)return;
   for(const f of FINDINGS)if(f.re.test(p.text)){
    ids.add(f.id);
    if(f.id==='esquistocitos'){const m=p.text.match(/([<≤]?)\s*(\d+(?:[.,]\d+)?)\s*%/);if(m){const v=Number(m[2].replace(',','.'));percent=m[1]?v*0.999:v;}}
   }
  });
 }
 return {ids,percent};
}

// Fila suelta del hemograma («Esquistocitos 3 %», «Anisocitosis ++»), fuera de un apartado de frotis.
const LOOSE=/^(?:esquistocitos|dacriocitos|dianocitos|esferocitos|drepanocitos|eliptocitos|estomatocitos|equinocitos|rouleaux|blastos|agregados (?:de plaquetas|plaquetarios)|cuerpos de howell-? ?jolly|punteado basofilo|sombras de gumprecht|(?:aniso|poiquilo|anisopoiquilo|micro|macro|esfero|elipto)citosis|hipocromia|policromasia)[\s:=*]*(?:\(?\+{1,4}\)?|(?:muy )?(?:leve|ligera|discreta|moderada|marcada|intensa|escasos|aislados|algunos|frecuentes|abundantes|presentes?|presencia|positiv[oa]|si|se observan)|[<>]?\s*\d+(?:[.,]\d+)?\s*%)?\s*\*?$/;
export function looseSmear(line: string): boolean{const c=clean(line).replace(/^[-•·*\s]+/,'').replace(/[.\s]+$/,'');return LOOSE.test(c)&&c!=='blastos'&&described(c).ids.size>0;}

export function smearReview(items: Item[],texts: Record<string,string>={}){
 const {ids,percent}=described(texts.frotis||''),now=items.filter(e=>!e.historical);
 // Los porcentajes de la fórmula leucocitaria no dicen si el recuento es alto o bajo.
 const get=(k: string,dir: Dir)=>now.find(e=>e.key===k&&e.abnormal===dir&&e.section!=='liquidos'&&!/^orina/.test(e.section)&&!(k!=='retic'&&e.section==='hemograma'&&/%/.test(e.unit||'')));
 if(ids.size>1)ids.delete('aniso');
 if(ids.has('leucoeritroblastosis'))ids.delete('eritroblastos');
 const c: Context={has:id=>ids.has(id),lab:(k,d)=>!!get(k,d),percent};
 const casts=FINDINGS.filter(f=>ids.has(f.id)).map(f=>{
  const labs=(f.labs||[]).map(([k,d])=>get(k,d)).filter((e): e is Item=>!!e).map(e=>e.name+' '+e.raw+(e.unit?' '+e.unit:'')+(e.abnormal==='low'?' ↓':' ↑'));
  return {name:f.name,main:f.adapt?.(c)||f.main,what:f.what,causes:f.causes,mild:!!f.mild,labs:[...new Set(labs)],note:f.note?.(c)||''};
 });
 return {casts,sources:SMEAR_SOURCES};
}
