/* MI Portal Clínico · Analizador independiente de tratamientos · prototipo v60.
   Análisis LOCAL. Catálogo parcial de reconocimiento; NO verificador integral ni base CIMA completa. */
// Fuente TypeScript del núcleo (antes analizador_tratamientos_core.js). Genera ese .js con
// node tests/construir.js. Tipos laxos de momento (strict:false), como src/analiticas/.
import {duplicidades} from './duplicidades';
import {redondear} from '../redondeo';
const root: any = globalThis;
const GROUPS=[['hta','HTA'],['dlp','Dislipemia'],['dm','Diabetes mellitus'],['inmuno','Inmunosupresión'],['neuro','Neurología'],['psiq','Psiquiatría'],['hormonal','Endocrinología y hormonal'],['resp','Respiratorio'],['cardio','Cardiología'],['hema','Hematología'],['reuma','Reumatología y metabolismo óseo'],['digestivo','Digestivo'],['nefro','Nefrología y urología'],['antimicro','Antiinfecciosos'],['analgesia','Analgesia'],['vitaminas','Vitaminas y suplementos'],['otros','Otros'],['inyectables','Otros inyectables'],['parches','Parches'],['inhaladores','Inhaladores'],['oftalmo','Colirios y oftálmicos'],['topicos','Otros tópicos']];
const meds=[];
function add(name,group,aliases=[],family=''){meds.push({name,group,family,aliases:[name,...aliases]});}
// Catálogo de reconocimiento INICIAL, no catálogo completo CIMA ni vademécum validado.
add('Paracetamol','analgesia',['gelocatil','termalgin'],'analgesico');add('Ibuprofeno','analgesia',['espidifen','neobrufen'],'aine');add('Naproxeno','analgesia',['naprosyn','antalgín'],'aine');add('Dexketoprofeno','analgesia',['enantyum'],'aine');add('Metamizol','analgesia',['nolotil'],'analgesico');add('Tramadol','analgesia',['adolonta'],'opioide');add('Morfina','analgesia',['sevredol','mst continus'],'opioide');add('Fentanilo','parches',['durogesic'],'opioide');
add('Candesartán','hta',['atacand','parapres'],'ara2');add('Enalapril','hta',['renitec'],'ieca');add('Ramipril','hta',['acovil'],'ieca');add('Lisinopril','hta',[],'ieca');add('Losartán','hta',['cozaar'],'ara2');add('Valsartán','hta',['diovan'],'ara2');add('Olmesartán','hta',['olmetec'],'ara2');add('Irbesartán','hta',['aprovel'],'ara2');add('Amlodipino','hta',['norvas'],'calcioantagonista');add('Lercanidipino','hta',['zanidip'],'calcioantagonista');add('Nifedipino','hta',['adalat'],'calcioantagonista');add('Doxazosina','hta',['carduran'],'alfa_bloqueante');
add('Atorvastatina','dlp',['prevencor','zarator'],'estatina');add('Rosuvastatina','dlp',['crestor'],'estatina');add('Simvastatina','dlp',['zocor'],'estatina');add('Ezetimiba','dlp',['ezetrol'],'hipolipemiante');add('Fenofibrato','dlp',['secalip'],'hipolipemiante');
add('Metformina','dm',['dianben'],'biguanida');add('Sitagliptina','dm',['januvia','tesavel','xelevia'],'idpp4');add('Linagliptina','dm',['trajenta'],'idpp4');add('Empagliflozina','dm',['jardiance'],'isglt2');add('Dapagliflozina','dm',['forxiga','edistride'],'isglt2');add('Gliclazida','dm',['diamicron'],'sulfonilurea');add('Semaglutida','dm',['ozempic','rybelsus'],'ar_glp1');add('Dulaglutida','dm',['trulicity'],'ar_glp1');add('Liraglutida','dm',['victoza'],'ar_glp1');add('Insulina glargina','dm',['lantus','toujeo','abasaglar'],'insulina');add('Insulina degludec','dm',['tresiba'],'insulina');add('Insulina aspart','dm',['novorapid','fiasp'],'insulina');add('Insulina lispro','dm',['humalog'],'insulina');
add('Prednisona','inmuno',['dacortin'],'corticoide');add('Metilprednisolona','inmuno',['urbason'],'corticoide');add('Metotrexato','inmuno',['metoject'],'inmunosupresor');add('Azatioprina','inmuno',['imurel'],'inmunosupresor');add('Micofenolato','inmuno',['cellcept','myfortic','ácido micofenólico','acido micofenolico','micofenolato de mofetilo','micofenolato sodico'],'inmunosupresor');add('Tacrolimus','inmuno',['prograf','advagraf'],'inmunosupresor');add('Ciclosporina','inmuno',['sandimmun'],'inmunosupresor');
add('Levetiracetam','neuro',['keppra'],'antiepileptico');add('Pregabalina','neuro',['lyrica'],'antiepileptico');add('Gabapentina','neuro',['neurontin'],'antiepileptico');add('Carbidopa/levodopa','neuro',['sinemet'],'antiparkinsoniano');add('Donepezilo','neuro',['aricept'],'anti_demencia');
add('Sertralina','psiq',['besitran'],'isrs');add('Trazodona','psiq',['deprax'],'antidepresivo_serotoninergico');add('Escitalopram','psiq',['cipralex'],'isrs');add('Citalopram','psiq',['prisdal'],'isrs');add('Fluoxetina','psiq',['prozac'],'isrs');add('Paroxetina','psiq',['seroxat'],'isrs');add('Mirtazapina','psiq',['remeron'],'antidepresivo');add('Duloxetina','psiq',['cymbalta'],'irsn');add('Venlafaxina','psiq',['vandral'],'irsn');add('Amitriptilina','psiq',['tryptizol'],'triciclico');add('Lorazepam','psiq',['orfidal'],'benzodiazepina');add('Diazepam','psiq',['valium'],'benzodiazepina');add('Alprazolam','psiq',['trankimazin'],'benzodiazepina');add('Quetiapina','psiq',['seroquel'],'antipsicotico');add('Olanzapina','psiq',['zyprexa'],'antipsicotico');
add('Levotiroxina','hormonal',['eutirox'],'hormona_tiroidea');add('Tiamazol','hormonal',['tirodril'],'antitiroideo');
add('Torasemida','cardio',['sutril'],'diuretico_asa');add('Furosemida','cardio',['seguril'],'diuretico_asa');add('Espironolactona','cardio',['aldactone'],'antialdosteronico');add('Eplerenona','cardio',['inspra'],'antialdosteronico');add('Bisoprolol','cardio',['emconcor'],'beta_bloqueante');add('Carvedilol','cardio',['coropres'],'beta_bloqueante');add('Metoprolol','cardio',['lopresor'],'beta_bloqueante');add('Amiodarona','cardio',['trangorex'],'antiarritmico');add('Digoxina','cardio',['lanacordin'],'digitalico');add('Sacubitrilo/valsartán','cardio',['entresto'],'arni');
add('Acenocumarol','hema',['sintrom'],'avk');add('Warfarina','hema',['aldocumar'],'avk');add('Apixabán','hema',['eliquis'],'acod');add('Rivaroxabán','hema',['xarelto'],'acod');add('Dabigatrán','hema',['pradaxa'],'acod');add('Edoxabán','hema',['lixiana'],'acod');add('Ácido acetilsalicílico','hema',['adiro','aas'],'antiagregante');add('Clopidogrel','hema',['plavix','iscover'],'antiagregante');add('Prasugrel','hema',['efient'],'antiagregante');add('Ticagrelor','hema',['brilique'],'antiagregante');add('Enoxaparina','hema',['clexane'],'heparina');add('Hierro','hema',['ferplex','tardyferon','ferrogradumet','fero gradumet','sulfato ferroso','ferro sanol','ferrosanol','glicina sulfato ferroso'],'suplemento_hierro');
add('Alopurinol','reuma',['zyloric'],'antigotoso');add('Colchicina','reuma',['colchimax'],'antigotoso');add('Alendronato','reuma',['fosamax','ácido alendrónico','acido alendronico'],'antirresortivo');add('Risedronato','reuma',['actonel','acrel','ácido risedrónico','acido risedronico'],'antirresortivo');
add('Omeprazol','digestivo',['losec'],'ibp');add('Pantoprazol','digestivo',['pantecta'],'ibp');add('Esomeprazol','digestivo',['nexium'],'ibp');add('Lansoprazol','digestivo',['opiren'],'ibp');add('Lactulosa','digestivo',['duphalac'],'laxante');add('Macrogol','digestivo',['movicol','casenlax'],'laxante');add('Metoclopramida','digestivo',['primperan'],'antiemetico');
add('Tamsulosina','nefro',['omnic'],'urologico');add('Finasterida','nefro',['proscar'],'urologico');add('Sevelámero','nefro',['renvela'],'quelante_fosforo');
add('Cefixima','antimicro',['denvar'],'cefalosporina');add('Amoxicilina','antimicro',['clamoxyl'],'penicilina');add('Amoxicilina/ácido clavulánico','antimicro',['augmentine'],'penicilina');add('Ciprofloxacino','antimicro',['baycip'],'quinolona');add('Levofloxacino','antimicro',['tavanic'],'quinolona');add('Azitromicina','antimicro',['zithromax'],'macrolido');add('Doxiciclina','antimicro',['vibracina'],'tetraciclina');add('Cotrimoxazol','antimicro',['septra','septrin'],'antimicrobiano');add('Fluconazol','antimicro',['diflucan'],'antifungico');
add('Budesonida/formoterol','inhaladores',['symbicort'],'inhalador');add('Umeclidinio/vilanterol','inhaladores',['anoro ellipta','anoro'],'inhalador');add('Fluticasona/vilanterol','inhaladores',['relvar ellipta'],'inhalador');add('Salbutamol','inhaladores',['ventolin'],'inhalador');add('Tiotropio','inhaladores',['spiriva'],'inhalador');
add('Colecalciferol','vitaminas',['hidroferol d3'],'vitamina');add('Ácido fólico','vitaminas',['acfol'],'vitamina');add('Cianocobalamina','vitaminas',['optovite'],'vitamina');

add('Montelukast','resp',['singulair'],'antileucotrieno');add('Roflumilast','resp',['daxas'],'respiratorio');add('Budesonida','inhaladores',['pulmicort'],'inhalador');add('Salbutamol/ipratropio','inhaladores',['combivent'],'inhalador');

add('Pitavastatina','dlp',['livazo','alipza'],'estatina');add('Deflazacort','inmuno',['dezacor','zamene'],'corticoide');add('Pravastatina','dlp',[],'estatina');add('Fluvastatina','dlp',[],'estatina');add('Telmisartán','hta',[],'ara2');add('Perindopril','hta',[],'ieca');add('Fluticasona/umeclidinio/vilanterol','inhaladores',['trelegy ellipta','trelegy'],'inhalador');add('Beclometasona/formoterol/glicopirronio','inhaladores',['trimbow'],'inhalador');add('Ipratropio/salbutamol','inhaladores',['combiprasal'],'nebulizacion');add('Ipratropio','inhaladores',['atrovent','bromuro ipratropio','bromuro de ipratropio'],'inhalador');add('Glucosa','otros');add('Cloruro de potasio','otros',['potasio cloruro']);add('Cloruro de sodio','otros',['sodio cloruro']);add('Citrato de sodio','otros',['sodio citrato']);add('Olmesartán/amlodipino/hidroclorotiazida','hta',[],'ara2');
add('Hidroclorotiazida','hta',[],'tiazida');add('Indapamida','hta',[],'tiazida');add('Clortalidona','hta',[],'tiazida');add('Ácido ascórbico','vitaminas');add('Codeína','analgesia',[],'opioide');add('Solifenacina','nefro');add('Cetirizina','otros');add('Ferroglicina sulfato','hema');add('Hierro gluconato','hema',[],'suplemento_hierro');add('Domperidona','digestivo');add('Mesalazina','digestivo');add('Acetilcisteína','resp',['acetilcisteina cinfa']);add('Cefditoreno','antimicro');add('Nitroglicerina','cardio',['nitroderm','trinispray','nitroplast','minitran','nitro dur'],'nitrato');add('Clonazepam','psiq',['rivotril'],'benzodiazepina');add('Bromazepam','psiq',['lexatin'],'benzodiazepina');add('Lormetazepam','psiq',[],'benzodiazepina');add('Atorvastatina/ácido acetilsalicílico/ramipril','hta',['trinomia']);add('Tamsulosina/solifenacina','nefro');add('Paracetamol/ácido ascórbico/codeína','analgesia');add('Eplerenona','cardio',['elecor'],'antialdosteronico');
// 13/12/2026: frecuentes en listas reales de Javier que no se reconocían.
add('Denosumab','reuma',['prolia'],'antirresortivo');add('Ácido zoledrónico','reuma',['aclasta','zometa','zoledronico'],'antirresortivo');add('Ácido ibandrónico','reuma',['bonviva'],'antirresortivo');add('Teriparatida','reuma',['forsteo','movymia','terrosa'],'osteoformador');add('Calcifediol','vitaminas',['hidroferol'],'vitamina');
add('Silodosina','nefro',['urorec','silodyx'],'urologico');add('Dutasterida','nefro',['avidart'],'urologico');add('Dutasterida/tamsulosina','nefro',['duodart'],'urologico');add('Mirabegrón','nefro',['betmiga'],'urologico');
// 20/12/2026: listas reales de Javier.
add('Manidipino','hta',['artedil'],'calcioantagonista');add('Megestrol','hormonal',['borea','maygace'],'progestageno');add('Darbepoetina alfa','hema',['aranesp','darbepoetina'],'eritropoyetina');add('Bicarbonato sódico','nefro',['bicarbonato sodico','bicarbonato'],'alcalinizante');add('Brinzolamida/timolol','otros',['azarga'],'colirio');add('Brinzolamida','otros',['azopt'],'colirio');add('Timolol','otros',['timoftol'],'colirio');
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
// En esta COPIA DE PRUEBA ampliar reconocimiento con el catálogo editorial v0.5.
// No implica que el producto o presentación esté comercializado ni que la base esté validada.
// Catálogo ligero (analizador_tratamientos_datos.js); la base completa de interacciones se carga al revisar.
const editorialSeed=root.PCTreatmentCatalogue||root.PCInteractionSeed;
if(editorialSeed){
 const groupFor=entry=>{const f=(entry.familias||[]).join(' ').toLowerCase();
   if(/antirretroviral|antibi[oó]tico|antituberculo|antif[uú]ngico|antiviral|antiinfeccio/.test(f))return 'antimicro';
   if(/anticoagulante|antiagregante|heparin/.test(f))return 'hema';
   if(/antidepresivo|ansiol[ií]tico|antipsic|neurol[eé]ptico|psic/.test(f))return 'psiq';
   if(/hipolipemiante|estatina/.test(f))return 'dlp';
   if(/diabet/.test(f))return 'dm';
   if(/inmuno|corticoid/.test(f))return 'inmuno';
   if(/cardio|antiarr[ií]tmico|diur[eé]tico/.test(f))return 'cardio';
   if(/respiratorio|broncodilatador/.test(f))return 'resp';
   if(/analges|antiinflamatorio/.test(f))return 'analgesia';
   return 'otros';};
 for(const entry of editorialSeed.medicamentos){
   const nombre=entry.nombre||entry.id;
   const found=meds.find(x=>normal(x.name)===normal(nombre)||normal(x.name)===normal(entry.id));
   if(found){const known=new Set(found.aliases.map(normal));for(const alias of [nombre,...(entry.alias||[])])if(alias&&!known.has(normal(alias))){found.aliases.push(alias);known.add(normal(alias));}}
   else add(sentenceName(nombre),groupFor(entry),[nombre,...(entry.alias||[])],'');
 }
 for(const combo of editorialSeed.combinaciones){
   const generic=combo.componentes.join('/');
   if(!meds.some(m=>normal(m.name)===normal(generic))) add(generic,'antimicro',[combo.marca,...(combo.alias||[])],'antirretroviral_combinado');
 }
}
// Nombres abreviados frecuentes en informes («amoxicilina/clavulánico»).
for(const [name,extra] of [['acido clavulanico',['clavulanico']],['Amoxicilina/ácido clavulánico',['amoxicilina/clavulanico','amoxicilina-clavulanico','amoxicilina clavulanico','amoxi/clavulanico','amoxiclavulanico']]]){const m=meds.find(x=>normal(x.name)===normal(name));if(m)for(const al of extra)if(!m.aliases.some(x=>normal(x)===normal(al)))m.aliases.push(al);}
// Marcas de asociaciones a dosis fijas (Olmetec Plus, Exforge HCT, Duodart…), del Nomenclátor
// del SNS vía window.TreatmentPolypills (bundle del captador). Antes «Olmetec plus 20/12,5» se
// leía solo como olmesartán y no se veía la hidroclorotiazida (duplicidades, interacciones).
{const P=(globalThis as any).TreatmentPolypills;const usados=new Set(meds.flatMap(m=>m.aliases.map(normal)));
 for(const {marca,componentes} of (P&&P.marcas?P.marcas():[])){
  const k=normal(marca);if(usados.has(k))continue;usados.add(k);
  const nombre=componentes.map((c,i)=>i?c.toLowerCase():c.charAt(0).toUpperCase()+c.slice(1)).join('/');
  const existe=meds.find(m=>normal(m.name)===normal(nombre));
  if(existe){existe.aliases.push(marca);continue;}
  const bases=componentes.map(c=>meds.find(m=>normal(m.name)===normal(c))).filter(Boolean);
  // Familia: la que vigila duplicidades (IECA, ARA-II…) si alguna la tiene; si no, la del primero.
  const base=bases.find(m=>['ieca','ara2','acod','avk','ibp','aine'].includes(m.family))||bases[0];
  add(nombre,base?.group||'otros',[marca],base?.family||'');
 }}
// Índice por la primera palabra de cada nombre; dentro de cada una, primero el nombre más largo.
const primera=s=>s.split(/[\s(.,;:-]/)[0];
let indice=new Map<string,any[]>();
function indexar(){indice=new Map();for(const d of meds)for(const alias of d.aliases){const key=normal(alias);if(!key)continue;const p=primera(key);if(!indice.has(p))indice.set(p,[]);indice.get(p).push({key,alias,drug:d});}for(const l of indice.values())l.sort((a,b)=>b.key.length-a.key.length);}
/** Catálogo ampliado (analizador_tratamientos_marcas.js, se carga sin bloquear la página). No cambia lo ya reconocido.
 *  principios: [nombre, grupo, familia, otros nombres…]; marcas: [marca, principio/principio, grupo si es de uso local]. */
let ampliado=false;
function ampliar(datos){if(ampliado||!datos)return;ampliado=true;
 const nombres=new Map(meds.map(m=>[normal(m.name),m])),usados=new Set(meds.flatMap(m=>m.aliases.map(normal)));
 const alias=(m,a)=>{const k=normal(a);if(!usados.has(k)){usados.add(k);m.aliases.push(a);}};
 const nuevo=(name,group,family)=>{const m={name,group,family,aliases:[]};meds.push(m);if(!nombres.has(normal(name)))nombres.set(normal(name),m);alias(m,name);return m;};
 for(const [n,g,f,...a] of datos.principios){const m=nombres.get(normal(n))||nuevo(n,g,f);for(const x of a)alias(m,x);}
 const locales=new Map();
 for(const [marca,pa,local] of datos.marcas){if(usados.has(normal(marca)))continue;
  let m=nombres.get(normal(pa));
  if(!m){const bases=pa.split('/').map(c=>nombres.get(normal(c)));const b=bases.find(x=>x&&['ieca','ara2','acod','avk','ibp','aine'].includes(x.family))||bases[0];m=nuevo(pa.split('/').map((c,i)=>i?c.toLowerCase():c).join('/'),b?.group||'otros',b?.family||'');}
  // El Nomenclátor da los principios por orden alfabético, no en el de las dosis de la etiqueta: no se emparejan.
  if(!local&&pa.includes('/')){const k='=|'+m.name;if(!locales.has(k)){const l={name:m.name,group:m.group,family:m.family,aliases:[],sinOrden:true};meds.push(l);locales.set(k,l);}m=locales.get(k);}
  if(local&&m.group!==local){const k=local+'|'+m.name;if(!locales.has(k)){const l={name:m.name,group:local,family:'',aliases:[],sinOrden:pa.includes('/')};meds.push(l);locales.set(k,l);}m=locales.get(k);}
  alias(m,marca);}
 indexar();}
indexar();ampliar(root.PCTreatmentBrands);
const routeNames={VO:'Oral',IN:'Inhalatoria',IV:'Intravenosa',IM:'Intramuscular',SC:'Subcutánea',SL:'Sublingual',TD:'Transdérmica',TOP:'Tópica',OF:'Oftálmica',OV:'Otra/no especificada'};
const specialBrands={'deprax':'Deprax','sintrom':'Sintrom','anoro ellipta':'Anoro Ellipta','eutirox':'Eutirox','emconcor':'Emconcor','symbicort':'Symbicort','seguril':'Seguril','renitec':'Renitec','januvia':'Januvia','lantus':'Lantus','forxiga':'Forxiga','jardiance':'Jardiance','eliquis':'Eliquis','xarelto':'Xarelto','clexane':'Clexane','aldactone':'Aldactone','spiriva':'Spiriva'};
function lookup(raw){const n=normal(raw);for(const x of indice.get(primera(n))||[]){if(n===x.key||(n.startsWith(x.key)&&/^[\s(.,;:-]/.test(n.slice(x.key.length)))){return {drug:x.drug,brand:normal(x.alias)===normal(x.drug.name)||normal(x.alias).startsWith(normal(x.drug.name)+' ')?'':(specialBrands[x.key]||(/[a-z]/.test(x.alias)&&/[A-Z]/.test(x.alias)?x.alias:null)||x.alias.split(' ').map(v=>v.charAt(0).toUpperCase()+v.slice(1).toLowerCase()).join(' '))};}}return null;}
function kindOf(name){const n=normal(name);if(/espesante|modulos espesantes|nutrisens|vegenat|suplemento nutricional|nutricion enteral|batido hiperproteico|formulas? (?:completas?|nutricionales?|polimeric|oligomeric|peptidic|especial)|(?:dieta|formula) (?:polimeric|oligomeric|enteral)|suplementos? (?:hiper|normo|oral)|modulos? (?:proteic|nutricional|calorico|hidrocarbon|lipidic)|hiperproteic[ao]s? hipercaloric|hipercaloric[ao]s? hiperproteic/.test(n))return 'nutrition';if(/absorb|bsorb inc|\babs inc\b|incontinencia|\bpants\b|aposit|bolsas? recog|colector|camara (?:de )?inhal|medias? de compres|vendaje|panal|sonda|funda de orina|empapador|guantes? |baston|ortesis|esparadrapo|gasas?\b|agujas? (?:de )?(?:insulina|pluma)|lancetas?|tiras? reactivas?|glucometro|apositos?/.test(n))return 'device';return 'drug';}
// Suplementos y fórmulas descritos por su composición («FÓRMULAS COMPLETAS POLIMÉRICAS
// HIPERPROTEICAS HIPERCALÓRICAS. SIN FIBRA») → «Suplemento hiperproteico e hipercalórico, sin fibra».
// Solo con lo que dice el texto; si no consta, no se inventa.
function nutritionSummary(name){const n=normal(name);const t=[];
 if(/hiperproteic/.test(n))t.push('hiperproteico');else if(/normoproteic/.test(n))t.push('normoproteico');
 if(/hipercaloric|hiperenergetic/.test(n))t.push('hipercalórico');else if(/normocaloric|normoenergetic/.test(n))t.push('normocalórico');
 const extra=[];if(/oligomeric|peptidic/.test(n))extra.push('peptídico');if(/diabet/.test(n))extra.push('para diabetes');if(/renal|nefro/.test(n))extra.push('renal');
 const fib=/sin fibra/.test(n)?'sin fibra':/con fibra|\bfibra\b/.test(n)?'con fibra':'';
 const modulo=/modulos? proteic/.test(n)?'Módulo proteico':/modulos? (?:calorico|hidrocarbon|lipidic)/.test(n)?'Módulo calórico':'';
 if(modulo)return modulo;
 if(!t.length&&!extra.length&&!fib)return '';
 const tipo=t.length===2?t[0]+' e '+t[1]:t.join('');
 return ('Suplemento '+[tipo,...extra].filter(Boolean).join(', ')+(fib?(t.length||extra.length?', ':'')+fib:'')).replace(/ +/g,' ').trim();}
function tidyOther(name,kind){const n=normal(name);if(kind==='nutrition'){if(/espesante|modulos espesantes/.test(n))return /nutrisens/.test(n)?'Espesante Nutrisens':/vegenat/.test(n)?'Espesante Vegenat':'Espesante';return /nutrisens/.test(n)?'Espesante Nutrisens':/vegenat/.test(n)?'Espesante Vegenat':nutritionSummary(name)||'Espesante / producto nutricional';}if(/esparadrapo/.test(n))return 'Esparadrapo';if(/lancetas?|tiras? reactivas?|glucometro/.test(n))return 'Material de control de glucemia';if(/absorb|bsorb|\babs inc\b|incontinencia|\bpants\b/.test(n))return 'Absorbentes de incontinencia'+(/sup(?:er)?[- ]?noc/.test(n)?' (supernoche)':/\bnoc\b|noche/.test(n)?' (noche)':/\bdia\b/.test(n)?' (día)':'');if(/gasas?\b/.test(n))return 'Gasas estériles';if(/aposit/.test(n))return /allevyn/.test(n)?'Apósito Allevyn Gentle Border Lite':'Apósito';if(/colector/.test(n))return 'Colector urinario'+(/conveen/.test(n)?' Conveen Optima':'');if(/bolsas? recog/.test(n))return 'Bolsas de recogida de orina';if(/camara/.test(n))return 'Cámara de inhalación';if(/medias?/.test(n))return 'Medias de compresión';return name.trim().slice(0,95);}
function dataRisk(text){return /\b(?:DNI|CIP|NSS|NHC|NIF|NIE|Paciente|Apellidos?|Domicilio|N[úu]mero de historia|Historia cl[íi]nica|Tel[ée]fono)\s*:/i.test(text)||/\b[A-Z]{0,2}\d{7,8}[A-Z]\b/i.test(text);}
function cleanName(x){let s=String(x||'').replace(/@0L@/gi,' ').replace(/[\t\r\n]+/g,' ').trim().replace(/\s+/g,' ').replace(/^(?:CR[ÓO]NICO|AGUDO)\b\s*/i,'');if(s.startsWith('(')&&s.endsWith(')')){let depth=0,valid=true;for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')'){depth--;if(depth===0&&i!==s.length-1){valid=false;break;}}}if(valid&&depth===0)s=s.slice(1,-1).trim();}return s.replace(/^(?:CR[ÓO]NICO|AGUDO)\b\s*/i,'').trim();}
let lastCapture=null;
// La pauta se identifica por el código de vía, sin depender de tabulaciones ni paréntesis.
const routePattern=/(?<![\p{L}\d])(VO|OV|IN|IV|IM|SC|SL|TD|TOP|OF|RE)\s*,\s*([<>]?\s*\d+(?:[.,]\d+)?\s*(?:C\s*\/\s*U|COMPRIMIDOS?|COMP\.?|INHALACIONES?|UNIDAD(?:ES)?|MCG|µG|MG|ML|UI|G|U))\s*,\s*(C\s*\d+\s*H\b|C\s*\d+(?=\s*(?:$|\r?\n))|BISEMANAL\b|C\s*\d+\s*D\b|A\s*DEMANDA\b|S\s*\/\s*P\b|PRN\b|(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADO|DOMINGO)\b)/giu;
function extractEntries(text){if(root.TreatmentCapture){const r=root.TreatmentCapture.leer(text,x=>!!lookup(x));lastCapture=r;return r.entradas;}lastCapture=null;const s=String(text||'').replace(/\u00a0/g,' ');const matches=[...s.matchAll(routePattern)];if(!matches.length){return s.split(/\r?\n/).map(l=>l.trim()).filter(x=>x&&!/^@0L@$/.test(x)).map(name=>({name:cleanName(name),pauta:null}));}let cursor=0;const out=[];for(const m of matches){const chunk=s.slice(cursor,m.index);let name=cleanName(chunk);if(name){out.push({name,acute:/^\s*AGUDO\b/i.test(chunk),pauta:{route:m[1].toUpperCase(),dose:m[2],frequency:m[3]},rawPauta:m[0].trim()});}else{out.push({name:'Pauta sin medicamento identificado',pauta:{route:m[1].toUpperCase(),dose:m[2],frequency:m[3]},rawPauta:m[0].trim()});}cursor=m.index+m[0].length;}
 const leftover=cleanName(s.slice(cursor));if(leftover)for(const line of leftover.split(/\n+/)){if(line.trim())out.push({name:line.trim(),pauta:null});}
 return out;}
function fmtDose(s){return String(s||'').trim().replace(/\s+/g,' ').replace(/\bMCG\b/gi,'µg').replace(/\bMG\b/gi,'mg').replace(/\bUI\b/gi,'UI').replace(/\bML\b/gi,'mL').replace(/\bG\b/gi,'g').replace(/\bC\s*\/\s*U\b/gi,'unidad');}
function unitNumber(s){const m=String(s||'').trim().match(/^([<>]?\s*\d+(?:[.,]\d+)?)\s*(mg|µg|mcg|g|mL|UI|unidad|C\s*\/\s*U)\b/i);return m?{value:Number(m[1].replace(',','.')),unit:normal(m[2]).replace('mcg','µg').replace('c/u','unidad')}:null;}
function strengthFromName(name){const str=name.split(/\s*\([^()]*(?:\+|\w)[^()]*\)\s*$/)[0]||name;const m=str.match(/(\d+(?:[.,]\d+)?\s*(?:MICROGRAMOS?|MCG|µG|MG|G|UI)(?:\s*\/\s*\d+(?:[.,]\d+)?\s*(?:MICROGRAMOS?|MCG|µG|MG|G|UI))+)/i);if(m){const pieces=[...m[1].matchAll(/(\d+(?:[.,]\d+)?)\s*(MICROGRAMOS?|MCG|µG|MG|G|UI)/gi)].map(x=>[x[1].replace('.',','),fmtDose(x[2].replace(/MICROGRAMOS?/i,'MCG'))]);return pieces.every(x=>x[1]===pieces[0][1])?pieces.map(x=>x[0]).join('/')+' '+pieces[0][1]:pieces.map(x=>x.join(' ')).join('/');}const mult=str.match(/(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)+)\s*(MICROGRAMOS?|MCG|µG|MG|G|UI)\b/i);if(mult)return mult[1].replace(/\s/g,'')+' '+fmtDose(mult[2].replace(/MICROGRAMOS?/i,'MCG'));const single=str.match(/(\d+(?:[.,]\d+)?)\s*(MICROGRAMOS?|MCG|µG|MG|G|UI)\b/i);return single?(/^[1-9]\d{0,2}\.\d{3}$/.test(single[1])?single[1].replace('.',''):single[1].replace('.',','))+' '+fmtDose(single[2].replace(/MICROGRAMOS?/i,'MCG')):'';}
function normalizeInterval(f){const t=String(f||'').trim().toUpperCase();const m=t.match(/^C\s*(\d+)\s*H?$/);if(m)return {interval:m[1],other:'',frequency:`cada ${m[1]} h`};if(/BISEMANAL/.test(t))return {interval:'other',other:'bisemanal',frequency:'bisemanal'};if(/DEMANDA|PRN|S\s*\/\s*P/.test(t))return {interval:'other',other:'a demanda',frequency:'a demanda'};if(/^C\s*\d+$/.test(t))return{interval:'other',other:'frecuencia incompleta ('+t+')',frequency:'frecuencia incompleta ('+t+')'};if(t)return{interval:'other',other:t.toLowerCase(),frequency:t.toLowerCase()};return{interval:'',other:'',frequency:''};}
function getFrequency(item){if(item.interval==='other')return String(item.otherInterval||'').trim()+dayText(item);if(item.interval)return `cada ${item.interval} h`;return'';}
// Pedido por Javier: en pautas semanales, el día de la semana; en mensuales o más largas, el día del mes.
// «days»: varios días a la semana, que se marcan en la propia tarjeta.
function periodKind(item){if(item.interval!=='other')return '';const t=normal(item.otherInterval||'');
 if(/si precisa|demanda/.test(t))return '';
 if(/^(?:semanal|cada [23] semanas|cada (?:14|21) dias)$/.test(t))return 'week';
 if(/^(?:bisemanal|\d veces por semana)$/.test(t))return 'days';
 if(/^(?:mensual|cada mes|cada \d+ mes(?:es)?|trimestral|semestral|anual|cada ano|cada (?:28|30|31) dias|cada 4 semanas)$/.test(t))return 'month';
 return '';}
function dayText(item){const k=periodKind(item);
 if(k==='week'&&Number.isInteger(item.weekDay)&&item.weekDay>=0&&item.weekDay<7){const d=DAYS[item.weekDay];return ', los '+(/s$/.test(d)?d:d+'s');}
 if(k==='month'&&Number.isInteger(item.monthDay)&&item.monthDay>=1&&item.monthDay<=31)return ', el día '+item.monthDay;
 return '';}
function isPrn(item){return /\b(?:a demanda|si precisa|prn|s\s*\/\s*p)\b/i.test(getFrequency(item));}
function sentenceName(s){s=String(s||'').trim().toLocaleLowerCase('es');return s.charAt(0).toLocaleUpperCase('es')+s.slice(1);}
function activePart(raw){const m=raw.match(/\(([^()]+)\)\s*$/);if(m)return m[1].trim();// «+» separa principios solo si lo sigue un nombre («10 MG/ML + 5 MG/ML» son concentraciones).
if(/\+\s*[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(raw))return raw.replace(/^[()]|[()]$/g,'').trim();return '';}
// Sales de rehidratación oral (Sueroral y similares) vienen como «GLUCOSA + POTASIO CLORURO +
// SODIO CLORURO + SODIO CITRATO»: un solo producto, no cuatro principios activos.
const ORS=/\bglucosa\b.*\b(?:potasio|sodio)\b.*\b(?:citrato|cloruro)\b|\bsueroral\b|\bsales? de rehidratacion\b|\bsuero oral\b/;
function identify(raw){if(ORS.test(normal(raw))&&!/\b(?:iv|intravenos|perfusion)\b/.test(normal(raw)))return {drug:{name:'Sales de rehidratación oral',group:'digestivo',family:'rehidratacion'},brand:/sueroral/.test(normal(raw))?'Sueroral':'',components:['Sales de rehidratación oral'],complete:true,matchingOrder:true,hasActive:true};const active=activePart(raw);const prefix=raw.split(/\s+\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)*\s*(?:mg|g|microgramos?|mcg|µg|ui|u|unidades|ml)\b/i)[0]// «Symbicort 160/4,5» (dosis sin unidad): la barra de la dosis no separa principios.
const prefixClean=prefix.split(/\s+\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)+/)[0];const parts=active?active.split(/\s*[+\/]\s*/):prefixClean.split(/\s*[+\/]\s*/);const fromBrand=lookup(raw);if(parts.length>1){let components=parts.map(x=>lookup(x)?.drug.name||sentenceName(x));const exact=components.every(x=>!!lookup(x));const named=components.map((x,i)=>i?x.toLowerCase():sentenceName(x)).join('/');const combo=fromBrand?.drug?.name.includes('/')?fromBrand.drug:null;if(combo&&!combo.sinOrden&&components.length===combo.name.split('/').length&&components.map(normal).sort().join('/')===combo.name.split('/').map(normal).sort().join('/')){components=combo.name.split('/');return {drug:combo,brand:fromBrand.brand,components,complete:true,matchingOrder:true,hasActive:true};}const matchingOrder=!active||(!strengthFromName(raw))||(combo&&!combo.sinOrden&&normal(combo.name)===normal(named));return {drug:{name:named,group:combo?.group||lookup(parts[0])?.drug.group||'otros',family:combo?.family||lookup(parts[0])?.drug.family||''},brand:'',components,complete:exact,matchingOrder:!!matchingOrder,hasActive:true};}if(active){const single=lookup(active);if(single)return {...single,brand:fromBrand?.brand||'',components:single.drug.name.split('/'),complete:true};}if(fromBrand)return {...fromBrand,components:fromBrand.drug.name.split('/'),complete:true,matchingOrder:!(fromBrand.drug.sinOrden)||!strengthFromName(raw),hasActive:true};return null;}
// Insulinas: nombre, marca y tipo salen del captador (src/tratamientos/insulinas.ts), no del catálogo general.
function insulinaFound(x){return {drug:{name:x.nombre,group:'dm',family:'insulina'},brand:x.marca,components:x.nombre.split('/').map((c,i)=>i?sentenceName(c):c),complete:true,matchingOrder:true,hasActive:true};}
function buildItem(entry,i){const rawName=entry.name;const ins=entry.insulina;const kind=ins?'drug':kindOf(rawName);const found=ins?insulinaFound(ins):kind==='drug'?identify(rawName):null;const d=found?.drug;const route=entry.pauta?.route||'';const dose=entry.pauta?fmtDose(entry.pauta.dose):'';const fi=entry.freq?{interval:entry.freq.interval,other:entry.freq.other,frequency:''}:normalizeInterval(entry.pauta?.frequency);const item:any={id:'med-'+i,kind,rawName,rawPauta:entry.rawPauta||'',drugKey:d?.name||'',components:found?.components||[],identificationComplete:found?.complete??false,brand:found?.brand||'',name:d?.name||(kind==='drug'?sentenceName(rawName.replace(/^\(|\)$/g,'').split(/\s+\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)*\s*(?:mg|g|microgramos?|mcg|µg|ui)\b/i)[0]):tidyOther(rawName,kind)),group:d?.group||'otros',family:d?.family||'',insulina:ins||null,strength:kind==='drug'&&!ins?((found?.components?.length>1&&!found.matchingOrder)?'':strengthFromName(rawName)):'',dose,route,interval:fi.interval,otherInterval:fi.other,acute:!!entry.acute,sourceIndex:i,excluded:!!entry.suspended,suspended:!!entry.suspended,confirmed:false,manualOrder:null,schedule:null,extraSlot:'noche',avkText:'',verified48:'',timeSlots:null,slotTouched:false,slotAmounts:[0,0,0,0,0],amountEdited:false,irregular:{mode:entry.texto?"text":"days",days:Array.isArray(entry.days)&&entry.days.length?entry.days.slice():[0,1,2,3,4,5,6],text:entry.texto||""},captureSlots:Array.isArray(entry.slots)?entry.slots.slice(0,5):null,slotPauta:!!entry.slotPauta,captureNotes:Array.isArray(entry.doubts)?entry.doubts.slice():[]};if(entry.diaMes)item.monthDay=entry.diaMes;if(periodKind(item)==='week'&&item.irregular.mode==='days'&&item.irregular.days.length===1){item.weekDay=item.irregular.days[0];item.irregular.days=[0,1,2,3,4,5,6];}if(item.acute&&['analgesico','aine','opioide'].includes(item.family)&&item.route==='VO'&&(item.family!=='opioide'||/liberaci[oó]n inmediata|soluci[oó]n oral|gotas/i.test(rawName))&&!/retard|prolongada|modificada|continus|parche/i.test(rawName)&&item.interval&&item.interval!=='other'){item.prnSuggested=true;item.originalInterval=item.interval;item.otherInterval='cada '+item.interval+' h si precisa por dolor';item.interval='other';}if(found?.components?.length>1&&found.hasActive&&!found.matchingOrder){const str=strengthFromName(rawName);if(str)item.strengthUncertain=true;}// Pedido por Javier: parches de nitroglicerina de 9 a 23 h (descanso nocturno) por defecto.
 if(item.drugKey&&normal(item.drugKey)==='nitroglicerina'&&(item.route==='TD'||/parche|transd[eé]rmic|nitroplast|nitroderm|minitran/i.test(rawName+' '+(entry.pauta?.raw||'')+' '+dose))&&(!item.interval||item.interval==='24')){item.originalInterval=item.interval;item.otherInterval='de 9 a 23 h';item.interval='other';}
 const slots=suggestedSchedule(item);if(slots)item.slotAmounts=slots;return item;}
function parse(text){const input=String(text||'').trim();if(!input)return{blocked:false,items:[],format:'',ignored:0};
 // Con el captador, las líneas con datos del paciente se quitan y se sigue (no se bloquea).
 if(!root.TreatmentCapture&&dataRisk(text))return {blocked:true,items:[],format:'',ignored:0};
 const items=extractEntries(input).map(buildItem);if(lastCapture)return {blocked:false,items,format:lastCapture.formato,ignored:lastCapture.ignoradas};
 const format=/@0L@/i.test(input)?'D':/^\s*\(/.test(input)?'A':/\b(?:VO|IN|OV|IV|IM|SC|OF|TD|TOP)\s*,/i.test(input)?'C / mixto':'B (sin pauta)';return {blocked:false,items,format,ignored:0};}
function warnings(item){if(item.kind!=='drug')return [];const notes=[];if(item.acute)notes.push('Tratamiento agudo: revisar si pertenece al tratamiento habitual.');if(item.prnSuggested)notes.push('Sugerencia a demanda: confirmar antes de copiar.');if(item.strengthUncertain)notes.push('Concentraciones de la combinación pendientes de comprobar.');if(!item.drugKey||item.identificationComplete===false)notes.push('Medicamento no reconocido: confirmar nombre/principio activo.');for(const n of item.captureNotes||[])if(!notes.includes(n))notes.push(n);if(item.insulina){if(item.insulina.aviso&&!chosenAmounts(item).some(x=>x>0))notes.push(item.insulina.aviso);}else if(!item.slotPauta&&(!item.dose||!getFrequency(item))&&!/frecuencia incompleta/.test(getFrequency(item)))notes.push('No se ha recuperado una dosis o pauta completa; no inferirla del envase.');if(item.interval==='48'&&!item.verified48&&!/alternos/i.test(item.rawPauta))notes.push('Frecuencia cada 48 h: confirmar si corresponde a media unidad diaria o a días alternos.');if(['Acenocumarol','Warfarina'].includes(item.drugKey)&&!item.avkText.trim())notes.push('AVK: la concentración del comprimido no equivale a una pauta diaria; confirmar pauta individual.');if(['Empagliflozina','Dapagliflozina'].includes(item.drugKey)&&item.interval&&item.interval!=='24')notes.push('Frecuencia de iSGLT2 no habitual: comprobar prescripción.');if(item.group==='antimicro'&&!/(?:\d+\s*d[ií]as|hasta|fecha fin|fin tratamiento)/i.test(item.rawPauta+' '+item.avkText))notes.push('Antiinfeccioso: duración o fecha de finalización no disponible.');return notes;}
function status(item){if(item.kind!=='drug')return 'ok';if(!item.drugKey)return 'unknown';return warnings(item).length?'review':'ok';}
// Nombre en la copia: «brand» = comercial (principio activo) si se reconoce la marca; «generic» = solo principio activo.
let nameMode='brand';function setNameMode(v){nameMode=v==='generic'||v==='brandOnly'?v:'brand';}
function displayName(item){if(item.insulina&&(!item.brand||nameMode==='generic'))return item.name+(item.brand==='Toujeo'?' 300 UI/ml':'');if(item.brand&&nameMode==='brandOnly')return item.brand;if(!item.brand||nameMode==='generic')return sentenceName(item.brand&&item.drugKey?item.drugKey:item.name);const gen=item.drugKey||item.name;return `${item.brand} (${gen.charAt(0).toLowerCase()+gen.slice(1)})`;}
function isAvk(item){return ['Acenocumarol','Warfarina'].includes(item.drugKey);}
function isInhaler(item){return !/nebuliz|ampoll|c[aá]psul.*inhal/i.test(item.rawName)&&item.family!=='nebulizacion'&&(item.group==='inhaladores'||item.route==='IN');}
function labelDose(item){if(isInhaler(item)&&/^(?:1|1[.,]0)\s*(?:unidad|C\s*\/\s*U)$/i.test(item.dose))return '1 inhalación';if(isInhaler(item)&&/\bunidad\b/i.test(item.dose))return item.dose.replace(/unidad(?:es)?/i,parseFloat(item.dose)===1?'inhalación':'inhalaciones');return item.dose;}
function baseText(item){const title=displayName(item);const strength=item.strength||'';return title+(strength?' '+strength:'');}
function unitsPerDose(item){const d=unitNumber(item.dose),s=unitNumber(item.strength);if(d&&d.unit==='unidad')return d.value;if(item.components?.length>1)return null;if(!s&&d&&item.route==='VO'&&item.interval&&item.identificationComplete)return null;if(!d||!s||!Number.isFinite(s.value)||s.value<=0)return null;const scales={g:1000,mg:1,'µg':0.001};const q=d.unit===s.unit?d.value/s.value:scales[d.unit]&&scales[s.unit]?d.value*scales[d.unit]/(s.value*scales[s.unit]):NaN;return Number.isFinite(q)&&q>0&&q<=8?Number(q.toFixed(3)):null;}
// Sin concentración en el nombre («(PITAVASTATINA) VO,2 MG,C24H»): la franja lleva la dosis
// completa (1 = una toma de 2 mg), nunca un número de comprimidos inventado.
function doseOnly(item){return !item.strength&&item.route==='VO'&&!(item.components?.length>1)&&/^\d+(?:[.,]\d+)?\s*(?:mg|g|µg|mcg|microgramos?|ui|ml|mL)$/i.test(String(item.dose||'').trim());}
function suggestedSchedule(item){if(isAvk(item)||isPrn(item))return null;if(item.insulina)return item.captureSlots;if(Array.isArray(item.captureSlots)&&item.captureSlots.some(x=>x>0))return item.captureSlots.slice(0,5);let n=unitsPerDose(item);if(n===null&&doseOnly(item))n=1;if(n===null)return null;const q=item.interval;if(item.route&&item.route!=='VO'||/retard|liberaci[oó]n modificada|ayunas|antes de|despu[eé]s de|desayuno|cena/i.test(item.rawName))return null;
 // Pedido por Javier: cada 12 h → desayuno y cena; cada 24 h → desayuno en antihipertensivos, levotiroxina,
 // corticoides, diuréticos e iSGLT2; estatinas siempre en la cena.
 // Pedido por Javier (14/12): cada 8 h → de-co-ce; cada 6 h → de-co-me-ce.
 if(q==='12')return [n,0,0,n,0];if(q==='8')return [n,n,0,n,0];if(q==='6')return [n,n,n,n,0];if(q!=='24')return null;
 const keys=(item.components?.length?item.components:[item.drugKey]).filter(Boolean);
 const fams=keys.map(k=>momentFamily(k));
 if((fams.includes('noche')||fams.includes('dormir'))&&fams.some(f=>f==='mañana'))return null;
 // Asociaciones con estatina (rosuvastatina/ezetimiba…): también en la cena.
 if(fams.length&&fams.some(f=>f==='noche')&&fams.every(f=>f==='noche'||!f))return [0,0,0,n,0];
 if(fams.length&&fams.every(f=>f==='dormir'))return [0,0,0,0,n];
 if(fams.length&&fams.every(f=>f==='comida'))return [0,n,0,0,0];
 if(fams.includes('mañana')&&!fams.includes('noche'))return [n,0,0,0,0];
 return null;}
const MORNING_FAMILIES=['corticoide','ieca','ara2','diuretico_asa','tiazida','antialdosteronico','hormona_tiroidea','isglt2','calcioantagonista','beta_bloqueante','alfa_bloqueante','antihipertensivo','diuretico'];
function momentFamily(key){const d=lookup(key)?.drug;const f=d?.family||'';const n=normal(key);
 if(f==='estatina'||/statina$/.test(n))return 'noche';
 // Pedido por Javier: antiprostáticos por la noche (cena); alopurinol y AAS en la comida.
 if(/^(?:tamsulosina|silodosina|alfuzosina|finasterida|dutasterida|dutasterida\/tamsulosina)$/.test(n))return 'noche';
 if(/^(?:alopurinol|acido acetilsalicilico)$/.test(n))return 'comida';
 // Pedido por Javier: hierro cada 24 h en el desayuno; trazodona en la cena.
 if(f==='suplemento_hierro'||/^(?:hierro|ferroglicina|sulfato ferroso|ferroso)/.test(n))return 'mañana';
 if(n==='trazodona')return 'noche';
 // Pedido por Javier: benzodiacepinas cada 24 h antes de dormir.
 if(f==='benzodiazepina'||/^(?:lorazepam|lormetazepam|alprazolam|diazepam|clonazepam|bromazepam|clorazepato|ketazolam|loprazolam|midazolam|clobazam|flurazepam|triazolam)$/.test(n))return 'dormir';
 // Pedido por Javier: antipsicóticos cada 24 h antes de dormir (aripiprazol no: suele ir por la mañana).
 if(f==='antipsicotico'&&n!=='aripiprazol'||/^(?:quetiapina|olanzapina|risperidona|haloperidol|clozapina|levomepromazina|tiaprida)$/.test(n))return 'dormir';
 if(MORNING_FAMILIES.includes(f)||d?.group==='hta'||/(?:pril|sartan|tiazida|gliflozina|olol|dipino)$/.test(n)||/^(?:levotiroxina|prednisona|prednisolona|metilprednisolona|deflazacort|dexametasona|hidrocortisona|furosemida|torasemida|espironolactona|eplerenona|clortalidona|indapamida|amilorida)$/.test(n))return 'mañana';
 return '';}
// Las cinco franjas se guardan por unidades, en el orden real del día.
const TIME_SLOTS=['desayuno','comida','merienda','cena','antes de dormir'];
const DAYS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
function effectiveDose(item){
 const n=unitsPerDose(item);
 return item.interval==='48'&&item.verified48==='half'?(n===1?0.5:null):n;
}
function chosenAmounts(item){
 return Array.isArray(item.slotAmounts)?item.slotAmounts.slice(0,5).map(n=>Number.isFinite(n)&&n>0?n:0):[0,0,0,0,0];
}
// Jarabes y soluciones («VO,15 ML»): las franjas guardan tomas; al mostrarlas se pasan a mL.
function mlDose(item){const m=(!item.route||item.route==='VO')&&String(item.dose||'').trim().match(/^(\d+(?:[.,]\d+)?)\s*ml$/i);const n=m?Number(m[1].replace(',','.')):0;return n>0?n:null;}
function mlString(item,n){return numberString(Math.round(n*mlDose(item)*100)/100);}
function numberString(n){return String(Number(n.toFixed(3)));}
function unitName(item,n){
 const pres=String(item.rawName||'')+' '+String(item.rawPauta||'');
 if(isInhaler(item))return /envase a presi[oó]n|presuriz/i.test(item.rawName)?(n===1?'pulsación':'pulsaciones'):(n===1?'inhalación':'inhalaciones');
 if(/nebuliz|ampoll/i.test(item.rawName)&&item.route==='IN')return n===1?'ampolla para nebulización':'ampollas para nebulización';if(/supositorio/i.test(pres))return n===1?'supositorio':'supositorios';if(/c[aá]psul|\bcaps?\b/i.test(pres))return n===1?'cápsula':'cápsulas';
 if(/comprimi|\bcomp\.?\b|\bcpr\b|tableta|\btab\b|gragea/i.test(pres))return n===1?'comprimido':'comprimidos';
 if(/\bsobre(s)?\b|granulado|polvo para/i.test(pres)||item.family==='rehidratacion')return n===1?'sobre':'sobres';
 if(/\bparche(s)?\b|transd[eé]rmic/i.test(pres))return n===1?'parche':'parches';
 return n===1?'unidad':'unidades';
}
function patientQuantity(item,n){
 if(item.insulina)return numberString(n)+' UI';
 if(mlDose(item))return mlString(item,n)+' mL';
 if(doseOnly(item))return n===1?String(item.dose).trim():numberString(n)+' tomas de '+String(item.dose).trim();
 const unit=unitName(item,n),tablet=/comprimido/.test(unit);
 // Presentación desconocida (pedido por Javier): «uno», «medio», «dos»… en vez de «una unidad».
 if(/^unidad(?:es)?$/.test(unit)){if(n===1&&/^(?:SC|IM|IV)$/.test(item.route))return 'una dosis';const g={0.25:'un cuarto',0.5:'medio',0.75:'tres cuartos',1:'uno',1.5:'uno y medio',2:'dos',2.5:'dos y medio',3:'tres',4:'cuatro',5:'cinco',6:'seis'}[n];return g||numberString(n);}
 const exact={0.25:tablet?'un cuarto de comprimido':'un cuarto de unidad',0.5:tablet?'medio comprimido':'media unidad',0.75:tablet?'tres cuartos de comprimido':'tres cuartos de unidad',1.5:tablet?'un comprimido y medio':'una unidad y media',2.5:tablet?'dos comprimidos y medio':'dos unidades y media'};
 if(exact[n] && (tablet||!/c[aá]psul/i.test(unit)))return exact[n];
 const number={1:'un',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis'}[n];
 if(n===1&&/cápsula|inhalación|nebulización|unidad/.test(unit))return 'una '+unit;
 if(number)return number+' '+unit;
 return numberString(n)+' '+unit;
}
function slotText(item,i,n){
 const when=TIME_SLOTS[i]==='antes de dormir'?'antes de dormir':`en ${TIME_SLOTS[i]==='desayuno'?'el':'la'} ${TIME_SLOTS[i]}`;
 return `${patientQuantity(item,n)} ${when}`;
}

function joinWords(words){return words.length<=1?(words[0]||''):words.length===2?words.join(' y '):words.slice(0,-1).join(', ')+' y '+words.at(-1);}
function scheduleInfo(item){
 if(isPrn(item)||isAvk(item))return null;
 const values=chosenAmounts(item),active=values.some(x=>x>0);
 if(!active)return null;
 let compact=null,legend='';const enMl=!!mlDose(item)&&(item.amountEdited||!doseOnly(item)),cifra=n=>enMl?mlString(item,n):numberString(n);
 const [des,com,mer,cena,dorm]=values;
 if(mer&&dorm){compact=null;}
 else if(mer){compact=[des,com,mer,cena].map(cifra).join('-');legend='desayuno-comida-merienda-cena';}
 else if(dorm){compact=[des,com,cena,dorm].map(cifra).join('-');legend='desayuno-comida-cena-antes de dormir';}
 else compact=[des,com,cena].map(cifra).join('-');
 if(enMl&&compact)compact+=' mL';if(item.insulina&&compact)compact+=' UI';
 return {values,active,compact,legend,patient:joinWords(values.map((n,i)=>n>0?slotText(item,i,n):null).filter(Boolean))};
}
function weeklyData(item){
 const w=item.irregular;
 if(!w)return null;
 if(w.mode==='text')return w.text?.trim()?{mode:'text',text:w.text.trim()}:null;
 if(w.mode==='days'&&Array.isArray(w.days)&&w.days.length>0&&w.days.length<7)
  return {mode:'days',days:w.days.slice().sort((a,b)=>a-b)};
 return null;
}
function weeklySuffix(w){if(w.days.length===1)return 'los '+DAYS[w.days[0]].replace(/o$/,'os');return 'los '+joinWords(w.days.map(i=>DAYS[i]));}
function normalizedDoseText(item){const d=labelDose(item);if(!d)return '';if(item.strength&&(normal(d)===normal(item.strength)||(!item.components?.length||item.components.length===1)&&unitsPerDose(item)===1&&!isInhaler(item)))return '';return d;}
function literalPauta(item){
 // «6 comprimidos semanal»: en una pauta semanal o mensual, la cantidad con su nombre.
 if(periodKind(item)&&!isInhaler(item)){const n=unitNumber(item.dose);if(n?.unit==='unidad'&&n.value>1)return numberString(n.value)+' '+unitName(item,n.value)+' '+getFrequency(item);}
 if(item.verified48==='half')return '0.5 comprimido cada 24 h';
 if(item.verified48==='alternate')return (normalizedDoseText(item)?normalizedDoseText(item)+' ':'')+'cada 48 h';
 const freq=getFrequency(item),d=normalizedDoseText(item);
 if(isInhaler(item)||item.family==='nebulizacion'){const n=unitsPerDose(item);return [n!==null?numberString(n)+' '+unitName(item,n):(labelDose(item)||'dosis no especificada'),freq].filter(Boolean).join(' ');}
 return [d,freq].filter(Boolean).join(' ');
}
// Insulina: unidades por toma. Lo que falta sale como hueco («__») para escribirlo, nunca en mL ni como «una unidad».
function insulinText(item,mode){
 const base=displayName(item),w=weeklyData(item),freq=getFrequency(item),suf=w?.mode==='days'?' ('+weeklySuffix(w)+')':'';
 if(w?.mode==='text')return base+': '+w.text;
 const data=scheduleInfo(item),en=i=>TIME_SLOTS[i]==='antes de dormir'?TIME_SLOTS[i]:(i?'en la ':'en el ')+TIME_SLOTS[i];
 if(data)return base+': '+(mode==='compact'&&data.compact?data.compact:data.patient)+suf;
 const libre=item.interval==='other'&&freq&&!item.insulina.donde.length;
 if(item.dose&&libre)return base+' '+item.dose+': '+freq+(item.weekDay==null&&!/semanal/.test(freq)?suf:'');
 if(libre)return base+': '+(/seg[uú]n|demanda|precisa/.test(freq)?'':'__ UI ')+freq;
 const t=item.insulina.donde.length?item.insulina.donde:[0,1,3];
 if(mode!=='compact'||t.includes(2))return base+': '+joinWords(t.map(i=>'__ UI '+en(i)))+suf;
 return base+': '+[0,1,3,...(t.includes(4)?[4]:[])].map(i=>t.includes(i)?'__':'0').join('-')+' UI'+suf;
}
// Pautas de más de dos días (semanal, mensual, cada 15 días…): la frecuencia va siempre en la copia, también con tomas marcadas.
function periodica(item){const f=getFrequency(item);return !isPrn(item)&&(item.interval==='other'?/seman|mensual|\bmes|d[ií]as|trimestral|semestral|anual/i.test(item.otherInterval||''):Number(item.interval)>48)?f:'';}
function formatted(item,mode='literal'){
 const t=formattedBase(item,mode);
 // Para el paciente: «a la semana», «al mes».
 return mode==='patient'&&periodKind(item)?t.replace(/\bsemanal\b/,'a la semana').replace(/\bmensual\b/,'al mes'):t;
}
function formattedBase(item,mode){
 if(item.insulina)return insulinText(item,mode);
 const base=baseText(item);if(item.route==='TD'&&item.drugKey==='Fentanilo'&&item.interval==='72')return base+': '+(normalizedDoseText(item)?normalizedDoseText(item)+'; ':'')+'cambiar el parche cada 72 h (3 días), retirar el anterior.';if(item.route==='TD'&&item.drugKey==='Nitroglicerina'&&item.interval==='24')return base+': '+(normalizedDoseText(item)?normalizedDoseText(item)+'; ':'')+'colocar el parche a las 9:00 y retirar a las 23:00.';if(mode==='patient'&&item.drugKey==='Levotiroxina'&&item.interval==='24')return base+': '+(unitsPerDose(item)!==null?patientQuantity(item,unitsPerDose(item)):item.dose)+' en ayunas, al menos 30 minutos antes del desayuno.';
 const output=x=>{const d=normalizedDoseText(item);
  // Cantidad cambiada a mano sin concentración: no perder los mg («Enalapril 5 mg: 1.5-0-0»).
  if(doseOnly(item)&&item.amountEdited&&!mlDose(item)&&d)return base+' '+d+': '+x;
  // Dosis sin concentración: «Pitavastatina 2 mg: 0-0-1», «Metamizol 575 mg: en el desayuno y en la cena».
  if(doseOnly(item)&&d&&!item.amountEdited&&!item.verified48){const dd=String(item.dose).trim(),esc=dd.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const rest=x.split(dd+' ').join('').replace(new RegExp('^'+esc+'\\s*'),'').replace(/\s{2,}/g,' ').trim();return base+' '+dd+': '+(rest||'pauta no disponible');}if(!item.strength&&d&&!isAvk(item)&&!isInhaler(item)&&!item.verified48&&!item.amountEdited&&/^\d+(?:[.,]\d+)?\s*(?:mg|µg|mcg|g|UI)\b/i.test(d)&&(x===d||x.startsWith(d+' ')))return base+' '+d+': '+(x.slice(d.length).trim()||'pauta no disponible');return base+': '+x;};
 if(isAvk(item)){const time=Number.isInteger(item.avkSlot)?TIME_SLOTS[item.avkSlot]:null;const where=time?(time==='antes de dormir'?'antes de dormir':`en ${time==='desayuno'?'el':'la'} ${time}`):'';return output(mode==='patient'&&where?where+', según pauta':'según pauta');}
 const fallback=()=>output(isAvk(item)?(item.avkText?.trim()||'según pauta individual (no disponible)'):(literalPauta(item)||'pauta no disponible'));
 const weekly=weeklyData(item);
 if(weekly?.mode==='text')return output(weekly.text);
 const data=scheduleInfo(item),per=data?periodica(item):'';
 if(per&&!(mode==='literal'&&!item.amountEdited)){const d=weekly?.mode==='days'?' ('+weeklySuffix(weekly)+')':'';return output((mode==='patient'||!data.compact?data.patient:data.compact)+(mode==='patient'?', '+per.replace(/^(?=semanal|mensual)/,'una vez '):' '+per)+d);}
 if(weekly?.mode==='days'){
  if(!data&&item.dose&&item.interval)return output(item.interval==='24'?[normalizedDoseText(item),weeklySuffix(weekly)].filter(Boolean).join(' '):literalPauta(item)+' ('+weeklySuffix(weekly)+')');
  if(!data)return output('pauta semanal '+weeklySuffix(weekly)+'; dosis/momento pendiente de confirmar');
  const text=mode==='compact'?(data.compact?data.compact:data.patient):data.patient;
  return output(text+' ('+weeklySuffix(weekly)+')');
 }
 if(mode==='literal'){
  // Los horarios de comida nunca se añaden entre paréntesis a «cada X horas».
  // Si se cambia explícitamente el número de comprimidos, no ocultar un 2-0-1 bajo un «cada 12 h».
  if(item.amountEdited&&data){
   return output(data.compact?(data.compact):data.patient);
  }
  return fallback();
 }
 if(!data){if(!/retard|liberaci[oó]n modificada|ayunas|antes de|despu[eé]s de|desayuno|cena/i.test(item.rawName)&&item.route==='VO'&&item.interval==='24'&&['estatina','benzodiazepina','corticoide','ieca','ara2','diuretico_asa','tiazida','hormona_tiroidea'].includes(item.family)&&item.dose&&(mode==='patient'||mode==='compact')){const when=['estatina','benzodiazepina'].includes(item.family)?'en la cena':'en el desayuno';return output(item.dose+' cada 24 h, '+when);}if(mode==='patient'){const n=unitsPerDose(item);if(n!==null&&getFrequency(item))return output(patientQuantity(item,n)+' '+getFrequency(item).replace(/ h\b/,' horas'));}return fallback();}
 if(mode==='compact')return output(data.compact?(data.compact):data.patient);
 if(mode==='patient')return output(data.patient);
 return fallback();
}
const groupRank=Object.fromEntries(GROUPS.map(([k],i)=>[k,i]));
function sort(items,mode='group'){const list=items.filter(e=>e.kind==='drug'&&!e.excluded).slice();const cmp=mode==='original'?(a,b)=>a.sourceIndex-b.sourceIndex:mode==='alphabetical'?(a,b)=>displayName(a).localeCompare(displayName(b),'es'):mode==='frequency'?(a,b)=>getFrequency(a).localeCompare(getFrequency(b),'es')||displayName(a).localeCompare(displayName(b),'es'):(a,b)=>(groupRank[a.group]??100)-(groupRank[b.group]??100)||displayName(a).localeCompare(displayName(b),'es');// Pedido por Javier: los agudos siempre al final de su bloque, sea cual sea su grupo.
const chronicFirst=arr=>[...arr.filter(e=>!e.acute),...arr.filter(e=>e.acute)];const regular=chronicFirst(list.filter(e=>!isPrn(e)).sort(cmp)),demand=chronicFirst(list.filter(isPrn).sort(cmp));return [...regular,...demand];}
// Cada medicamento con guion delante; «note» añade la recomendación de toma en su misma línea (pedido por Javier).
function exportText(ordered,mode='literal',note?:(item:any)=>string){
 const line=x=>{let t=formatted(x,mode);const n=note?note(x):'';if(n)t=t.replace(/\.\s*$/,'')+'. '+n.charAt(0).toUpperCase()+n.slice(1);return '- '+t;};
 const normalList=ordered.filter(x=>!isPrn(x));const prn=ordered.filter(isPrn);
 return [normalList.map(line).join('\n'),prn.length?'A DEMANDA\n'+prn.map(line).join('\n'):''].filter(Boolean).join('\n\n');}
/** Dosis en mL con más de una pluma posible: al elegir la concentración salen las unidades, en sus tomas. */
function presentacion(item,conc){const x=item.insulina,ui=redondear(x.ml*conc);item.presentacion=conc;item.slotAmounts=[0,1,2,3,4].map(i=>x.donde.includes(i)?ui:0);return ui;}
function review(items){return{duplicates:duplicidades(items.filter(x=>x.kind==='drug'),normal,isInhaler)};}
const api={ampliar,periodKind,parse,sort,exportText,formatted,review,warnings,status,displayName,setNameMode,nutritionSummary,getFrequency,unitsPerDose,mlDose,suggestedSchedule,isAvk,isInhaler,normal,lookup,scheduleInfo,chosenAmounts,weeklyData,unitName,TIME_SLOTS,DAYS,GROUPS,catalogue:meds,presentacion,unidadesDe:(ml,c)=>redondear(ml*c)};root.TreatmentAnalyzer=api;
export {};
