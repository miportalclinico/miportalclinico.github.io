/* Autoanticuerpos: enfermedades asociadas, frecuencias y lectura de positivo/negativo.
 * Lo usa la pestaña «Revisión» (editor_ui.js) mediante LabEditor.autoReview().
 * Los porcentajes son «pacientes con la enfermedad que tienen el anticuerpo», NO la
 * probabilidad de tenerla. Sin cifra cuando no hay una fuente comprobada. */
import type {Item} from './tipos';

/** Asociación: enfermedad ('' si es un grupo sin enfermedad), frecuencia, peso y nombre distinto si hace falta.
 *  Peso 2 = característico (abre bloque en «Por enfermedad»); 1 = posible o inespecífico. */
type Row = [disease: string, pct: string, weight: 0|1|2, label?: string];
interface Antibody {main: string; rows: Row[]; note?: string}

/** Enfermedades y anticuerpos que conviene ver juntos (cada grupo: basta con uno). */
/** clinic = manifestaciones típicas; also = otros datos asociados; labs = valores de la misma analítica que encajan. */
export const DISEASES: Record<string,{name: string; core: string[][]; clinic?: string; also?: string; labs?: [string,'high'|'low'][]}>={
 les:{name:'Lupus eritematoso sistémico',core:[['ana'],['dsdna'],['sm'],['ro60','ssa'],['ssb'],['u1rnp']],
  clinic:'Artritis, eritema malar o discoide, fotosensibilidad, úlceras orales, serositis, nefritis, citopenias, convulsiones o psicosis.',also:'En los brotes suelen subir los anti-dsDNA y bajar C3 y C4. Asociado a endocarditis de Libman-Sacks y a síndrome antifosfolípido.',labs:[['c3','low'],['c4','low'],['leucocitos','low'],['linfo','low'],['plaquetas','low'],['hb','low'],['upcr','high'],['prot_orina','high']]},
 dil:{name:'Lupus inducido por fármacos',core:[['ana'],['histona'],['dsdna']],
  clinic:'Artralgias, mialgias, fiebre y serositis; rara vez riñón o sistema nervioso.',also:'Suele ceder al retirar el fármaco.'},
 sjo:{name:'Síndrome de Sjögren',core:[['ana'],['ro60','ssa'],['ssb'],['rf']],
  clinic:'Sequedad ocular y oral, parotidomegalia, artralgias, caries.',also:'Riesgo de linfoma, sobre todo MALT; C4 bajo y crioglobulinas lo aumentan. La biopsia de glándula salival menor muestra sialoadenitis linfocítica focal.',labs:[['c4','low'],['igg','high'],['leucocitos','low']]},
 ssc:{name:'Esclerosis sistémica',core:[['ana'],['centromero'],['scl70'],['rnapiii']],
  clinic:'Raynaud, engrosamiento cutáneo, esclerodactilia, telangiectasias, calcinosis, disfagia y reflujo.',also:'Limitada: hipertensión pulmonar tardía. Difusa: afectación visceral precoz, enfermedad pulmonar intersticial y crisis renal.',labs:[['creatinina','high'],['ntprobnp','high']]},
 emtc:{name:'Enfermedad mixta del tejido conectivo',core:[['ana'],['u1rnp']],
  clinic:'Rasgos de lupus, esclerosis sistémica y polimiositis: Raynaud, manos hinchadas, artritis, miositis.',also:'Suele cursar con ANA de patrón moteado y anti-U1-RNP a título alto. La hipertensión pulmonar marca el pronóstico.',labs:[['cpk','high'],['ntprobnp','high']]},
 sol:{name:'Síndromes de solapamiento con miositis',core:[['ana'],['pmscl'],['ku'],['u1rnp']]},
 mii:{name:'Miopatías inflamatorias',core:[],
  clinic:'Debilidad proximal y simétrica.',labs:[['cpk','high'],['ast','high'],['ldh','high']]},
 dm:{name:'Dermatomiositis',core:[['mi2'],['tif1'],['nxp2'],['mda5'],['sae']],
  clinic:'Debilidad proximal, pápulas de Gottron, eritema en heliotropo, signo del chal.',also:'Asociada a neoplasia en adultos y a enfermedad pulmonar intersticial.',labs:[['cpk','high'],['ast','high'],['ldh','high'],['ferritina','high']]},
 asys:{name:'Síndrome antisintetasa',core:[['jo-1'],['pl-7'],['pl-12'],['ro52']],
  clinic:'Miositis, artritis, Raynaud, fiebre, manos de mecánico y disnea.',also:'La enfermedad pulmonar intersticial puede ser la primera manifestación.',labs:[['cpk','high'],['ldh','high']]},
 imnm:{name:'Miopatía necrosante inmunomediada',core:[['hmgcr'],['srp']],
  clinic:'Debilidad proximal intensa con CPK muy alta y pocas manifestaciones fuera del músculo.',labs:[['cpk','high'],['ast','high'],['ldh','high']]},
 mci:{name:'Miositis por cuerpos de inclusión',core:[['cn1a']]},
 saf:{name:'Síndrome antifosfolípido',core:[['la'],['acl'],['b2gp']],
  clinic:'Trombosis venosa o arterial, abortos de repetición o pérdidas fetales, livedo.',also:'También trombocitopenia, valvulopatía y nefropatía. Las anticardiolipinas pueden dar un falso positivo en VDRL o RPR. El anticoagulante lúpico alarga el TTPA.',labs:[['plaquetas','low'],['tpta','high']]},
 ar:{name:'Artritis reumatoide',core:[['ccp'],['rf']],
  clinic:'Artritis simétrica de manos y pies, rigidez matutina de más de una hora.',also:'Fuera de la articulación: enfermedad pulmonar intersticial, pleuritis, nódulos, escleritis, síndrome de Felty, amiloidosis AA.',labs:[['pcr','high'],['vsg','high'],['neutro','low']]},
 gpa:{name:'Granulomatosis con poliangeítis (GPA)',core:[['pr3'],['mpo']],
  clinic:'Sinusitis, costras o perforación nasal, hemoptisis, nódulos pulmonares, glomerulonefritis.',also:'Granulomas en la biopsia. Puede haber neuropatía y púrpura.',labs:[['creatinina','high'],['pcr','high'],['upcr','high']]},
 mpa:{name:'Poliangeítis microscópica (PAM)',core:[['mpo'],['pr3']],
  clinic:'Glomerulonefritis rápidamente progresiva, hemorragia alveolar, neuropatía, púrpura.',also:'Sin granulomas en la biopsia.',labs:[['creatinina','high'],['pcr','high'],['upcr','high']]},
 egpa:{name:'Granulomatosis eosinofílica con poliangeítis (GEPA)',core:[['mpo'],['pr3']],
  clinic:'Asma de inicio en el adulto, rinosinusitis con pólipos, neuropatía, afectación cardiaca.',also:'Suele haber eosinofilia e IgE alta. Los ANCA son negativos en más de la mitad.',labs:[['eos','high'],['pcr','high']]},
 gbm:{name:'Enfermedad por anticuerpos anti-membrana basal glomerular',core:[['gbm'],['mpo'],['pr3']]},
 hai1:{name:'Hepatitis autoinmune tipo 1',core:[['ana'],['asma'],['sla']]},
 hai2:{name:'Hepatitis autoinmune tipo 2',core:[['lkm'],['lc1']]},
 cbp:{name:'Colangitis biliar primaria',core:[['ama'],['gp210'],['sp100']]},
 mem:{name:'Nefropatía membranosa',core:[['pla2r'],['thsd7a']]},
 celi:{name:'Enfermedad celíaca',core:[['ttg'],['ema']]},
 hash:{name:'Tiroiditis de Hashimoto',core:[['tpo'],['tgab']]},
 graves:{name:'Enfermedad de Graves',core:[['trab']]},
 gast:{name:'Gastritis autoinmune / anemia perniciosa',core:[['ifab'],['parietal']]},
 mg:{name:'Miastenia gravis',core:[['achr'],['musk']]},
 nmo:{name:'Espectro de la neuromielitis óptica',core:[['aqp4']]},
 mogad:{name:'Enfermedad asociada a anticuerpos anti-MOG',core:[['mog']]},
 dm1:{name:'Diabetes autoinmune (tipo 1, LADA)',core:[['gad']]},
};

const JO='Pulmón (EPI), artritis, manos de mecánico, Raynaud y miositis, a veces sin miositis.';
const APL='Solo cuenta si persiste a las 12 semanas o más.';
export const ANTIBODIES: Record<string,Antibody>={
 ana:{main:'Inespecíficos aislados: LES, esclerosis sistémica, Sjögren, hepatitis autoinmune…',
  rows:[['les','94-100 %',1],['ssc','≈ 95 %',1],['hai1','≈ 65 %',1],['sjo','42-64 %',1],['emtc','',1],['dil','',1],['ar','',1],['mii','',1],['','≈ 32 %',0,'Personas sanas, a 1/40'],['','≈ 5 %',0,'Personas sanas, a 1/160'],['','≈ 3 %',0,'Personas sanas, a 1/320']],
  note:'Completar con anti-dsDNA y ENA si hay clínica. El título no sirve para seguir la actividad.'},
 dsdna:{main:'LES, sobre todo con nefritis',rows:[['les','40-70 %',2],['','< 3 %',0,'Otras enfermedades sistémicas']],note:'Se usa también para seguir la actividad: en los brotes suele subir, con C3 y C4 bajos.'},
 sm:{main:'LES, muy específico',rows:[['les','5-20 %',2],['','< 2 %',0,'Otras enfermedades sistémicas']],note:'Un negativo no descarta LES.'},
 nucleosoma:{main:'LES',rows:[['les','40-70 %',2],['mii','5-18 %',1]]},
 histona:{main:'Lupus inducido por fármacos, LES',rows:[['dil','≈ 95 %',2],['les','50-81 %',1]],note:'Revisar fármacos: hidralazina, procainamida, isoniazida, minociclina, anti-TNF.'},
 c1q:{main:'LES con nefritis, vasculitis urticariforme hipocomplementémica',rows:[['les','4-60 %',2]]},
 ribp:{main:'LES',rows:[['les','10-30 %',2],['','< 2 %',0,'Otras enfermedades sistémicas']]},
 ssa:{main:'Sjögren, LES',rows:[['sjo','60-90 %',2],['les','40-70 %',2],['ssc','3-10 %',1]],note:'Embarazo: riesgo de bloqueo AV congénito (≈ 2 %) y lupus neonatal.'},
 ro60:{main:'Sjögren, LES (también lupus cutáneo subagudo)',rows:[['sjo','60-90 %',2],['les','40-70 %',2],['ssc','3-10 %',1]],note:'Embarazo: riesgo de bloqueo AV congénito (≈ 2 %) y lupus neonatal.'},
 ro52:{main:'Poco específico: Sjögren, LES, miopatías inflamatorias, esclerosis sistémica',rows:[['sjo','70-90 %',1],['les','40-70 %',1],['mii','25-50 %',1],['ssc','15-30 %',1]],note:'Aislado, buscar miositis y enfermedad pulmonar intersticial. Embarazo: riesgo de bloqueo AV congénito.'},
 ssb:{main:'Sjögren, LES; aislado tiene poco valor',rows:[['sjo','60-80 %',2],['les','15-30 %',1],['mii','5-15 %',1]],note:'Suele acompañar a anti-Ro.'},
 u1rnp:{main:'Enfermedad mixta del tejido conectivo, LES',rows:[['emtc','100 % (criterio)',2],['les','10-40 %',1],['ssc','5-15 %',1],['mii','5-15 %',1]],note:'Suele dar ANA de patrón moteado. Vigilar hipertensión pulmonar y Raynaud.'},
 scl70:{main:'Esclerosis sistémica, sobre todo difusa',rows:[['ssc','20-40 %',2],['les','0-5 %',1]],note:'Más riesgo de enfermedad pulmonar intersticial y úlceras digitales.'},
 centromero:{main:'Esclerosis sistémica limitada',rows:[['ssc','20-40 %',2],['sjo','5-10 %',1],['les','2-5 %',1],['cbp','',1]],note:'Vigilar hipertensión pulmonar.'},
 rnapiii:{main:'Esclerosis sistémica difusa',rows:[['ssc','5-25 %',2]],note:'Riesgo de crisis renal: vigilar la tensión arterial y evitar corticoides a dosis altas. Asociación con cáncer.'},
 u3rnp:{main:'Esclerosis sistémica',rows:[['ssc','1-8 %',2]],note:'Asociado a miositis e hipertensión pulmonar.'},
 thto:{main:'Esclerosis sistémica limitada',rows:[['ssc','3-10 %',2]]},
 pmscl:{main:'Solapamiento de esclerosis sistémica y miositis',rows:[['sol','',2],['ssc','5-10 %',1],['mii','5-10 %',1]]},
 ku:{main:'Solapamiento con miositis, LES, esclerosis sistémica',rows:[['sol','',2],['les','5-20 %',1],['mii','3-10 %',1],['ssc','3-8 %',1]]},
 mda5:{main:'Dermatomiositis, a menudo sin debilidad',rows:[['dm','≈ 10 % (≈ 40 % en Asia)',2]],note:'Riesgo de enfermedad pulmonar intersticial rápidamente progresiva: valoración preferente.'},
 tif1:{main:'Dermatomiositis; en adultos, asociada a cáncer',rows:[['dm','13-38 %',2]],note:'En adultos, buscar neoplasia.'},
 nxp2:{main:'Dermatomiositis',rows:[['dm','≈ 17 %',2]],note:'Calcinosis. En adultos, valorar neoplasia.'},
 mi2:{main:'Dermatomiositis',rows:[['dm','18-35 %',2]]},
 sae:{main:'Dermatomiositis',rows:[['dm','7-8 %',2]]},
 hmgcr:{main:'Miopatía necrosante, a menudo con estatinas',rows:[['imnm','12-34 %',2]],note:'Con toma previa de estatinas, hasta el 63 %. No suele resolverse solo con retirarlas.'},
 srp:{main:'Miopatía necrosante',rows:[['imnm','18-24 %',2]]},
 cn1a:{main:'Miositis por cuerpos de inclusión',rows:[['mci','≈ 33 %',2]]},
 'jo-1':{main:'Síndrome antisintetasa',rows:[['asys','≈ 70 %',2]],note:JO},
 'pl-12':{main:'Síndrome antisintetasa',rows:[['asys','≈ 15 %',2]],note:JO},
 'pl-7':{main:'Síndrome antisintetasa',rows:[['asys','≈ 10 %',2]],note:JO},
 ej:{main:'Síndrome antisintetasa',rows:[['asys','< 5 %',2]],note:JO},
 oj:{main:'Síndrome antisintetasa',rows:[['asys','< 5 %',2]],note:JO},
 ks:{main:'Síndrome antisintetasa',rows:[['asys','< 5 %',2]],note:JO},
 acl:{main:'Síndrome antifosfolípido, LES',rows:[['saf','≈ 82 %',2],['les','≈ 30 %',1]],note:APL+' Más valor si es IgG y ≥ 40 U. Puede aparecer de forma transitoria en infecciones y dar un falso positivo en VDRL o RPR.'},
 b2gp:{main:'Síndrome antifosfolípido, LES',rows:[['saf','',2],['les','',1]],note:APL+' Más valor si es IgG y ≥ 40 U.'},
 la:{main:'Síndrome antifosfolípido, LES',rows:[['saf','',2],['les','≈ 40 %',1]],note:APL+' Los anticoagulantes pueden dar falsos positivos.'},
 ccp:{main:'Artritis reumatoide, muy específico',rows:[['ar','≈ 67 %',2]],note:'Especificidad ≈ 95 %. Asociado a enfermedad erosiva.'},
 rf:{main:'Artritis reumatoide; poco específico',rows:[['ar','≈ 69 %',2],['sjo','',1]],note:'También en crioglobulinemia, hepatitis C, endocarditis y personas mayores sanas.'},
 anca:{main:'Vasculitis asociadas a ANCA',rows:[['gpa','',1],['mpa','',1],['egpa','≈ 40 %',1]],note:'Confirmar con anti-PR3 y anti-MPO.'},
 canca:{main:'GPA; confirmar con anti-PR3',rows:[['gpa','',2],['mpa','',1]],note:'Confirmar con anti-PR3 y anti-MPO.'},
 panca:{main:'PAM y GEPA; confirmar con anti-MPO',rows:[['mpa','',2],['egpa','',1],['gpa','',1]],note:'Con anti-MPO negativo, pensar en colitis ulcerosa, colangitis esclerosante o hepatitis autoinmune.'},
 pr3:{main:'GPA',rows:[['gpa','69-88 %',2],['mpa','',1],['egpa','≈ 10 %',1]],note:'También en endocarditis, colitis ulcerosa y cocaína con levamisol.'},
 mpo:{main:'PAM, GEPA',rows:[['mpa','47-96 %',2],['egpa','≈ 23 %',1],['gpa','',1],['gbm','',1]],note:'También por fármacos: propiltiouracilo, hidralazina.'},
 gbm:{main:'Síndrome pulmón-riñón',rows:[['gbm','≈ 90 %',2]],note:'Urgente: riesgo de fracaso renal y hemorragia alveolar. Pedir ANCA: coexisten en el 13-47 %.'},
 ama:{main:'Colangitis biliar primaria',rows:[['cbp','> 90 %',2]],note:'Con fosfatasa alcalina normal, seguimiento.'},
 gp210:{main:'Colangitis biliar primaria',rows:[['cbp','≈ 20 %',2]],note:'Útil si los AMA son negativos (30-50 %).'},
 sp100:{main:'Colangitis biliar primaria',rows:[['cbp','30-50 % con AMA negativos',2]]},
 asma:{main:'Hepatitis autoinmune tipo 1',rows:[['hai1','50-85 %',2]],note:'A título bajo es poco específico.'},
 lkm:{main:'Hepatitis autoinmune tipo 2',rows:[['hai2','la define',2]],note:'También en hepatitis C.'},
 lc1:{main:'Hepatitis autoinmune tipo 2',rows:[['hai2','≈ 30 %',2]],note:'También en hepatitis C.'},
 sla:{main:'Hepatitis autoinmune, muy específico',rows:[['hai1','10-30 %',2]]},
 pla2r:{main:'Nefropatía membranosa primaria',rows:[['mem','70-80 %',2]],note:'El título se usa para seguir la actividad.'},
 thsd7a:{main:'Nefropatía membranosa',rows:[['mem','3-5 %',2]],note:'Valorar neoplasia asociada.'},
 ttg:{main:'Enfermedad celíaca',rows:[['celi','85-95 %',2]],note:'Comprobar IgA total: con déficit de IgA, el resultado IgA no es valorable.'},
 ema:{main:'Enfermedad celíaca, muy específico',rows:[['celi','80-90 %',2]],note:'Comprobar IgA total.'},
 dgp:{main:'Enfermedad celíaca',rows:[['celi','',2]],note:'La IgG es útil con déficit de IgA.'},
 tpo:{main:'Tiroiditis de Hashimoto; también Graves',rows:[['hash','> 80 %',2],['graves','≈ 80 %',1],['','10-15 %',0,'Personas sin enfermedad tiroidea']]},
 tgab:{main:'Tiroiditis de Hashimoto; también Graves',rows:[['hash','> 50 %',2],['graves','30-60 %',1],['','≈ 10 %',0,'Adultos jóvenes sanos']],note:'Interfiere en la medición de tiroglobulina.'},
 trab:{main:'Enfermedad de Graves',rows:[['graves','≥ 90 %',2],['hash','≈ 10 %',1]],note:'Embarazo: riesgo de hipertiroidismo fetal y neonatal.'},
 ifab:{main:'Anemia perniciosa, muy específico',rows:[['gast','40-60 %',2]],note:'Un negativo no la descarta.'},
 parietal:{main:'Gastritis autoinmune; menos específico',rows:[['gast','',2]]},
 achr:{main:'Miastenia gravis',rows:[['mg','80-85 %',2,'Miastenia gravis generalizada'],['mg','50-75 %',2,'Miastenia gravis ocular']],note:'Descartar timoma (TC de tórax).'},
 musk:{main:'Miastenia gravis',rows:[['mg','1-10 %',2]],note:'Predominio bulbar. Suele responder mal a piridostigmina.'},
 aqp4:{main:'Neuromielitis óptica',rows:[['nmo','60-94 % según la técnica',2]]},
 mog:{main:'Enfermedad asociada a anti-MOG',rows:[['mogad','la define',2]],note:'A título bajo puede ser un falso positivo.'},
 gad:{main:'Diabetes autoinmune; a título muy alto, síndrome de la persona rígida',rows:[['dm1','',2]]},
 dfs70:{main:'Aislado, va en contra de una enfermedad autoinmune sistémica',rows:[],note:'Solo si anti-dsDNA y ENA son negativos.'},
};

/** Patrón de los ANA: qué anticuerpos conviene mirar. No confirma ninguno. */
const PATTERNS: [RegExp,string,string][]=[
 [/centromer/,'Centromérico','Anticentrómero: esclerosis sistémica limitada; también colangitis biliar primaria.'],
 [/moteado (?:fino )?denso|denso (?:fino )?moteado|\bdfs/,'Moteado fino denso','Anti-DFS70: frecuente en personas sanas. Si es aislado, va en contra de enfermedad autoinmune sistémica.'],
 [/homogene|difuso/,'Homogéneo','Anti-dsDNA, antinucleosoma, antihistonas: LES, lupus inducido por fármacos, hepatitis autoinmune.'],
 [/moteado (?:grueso|grosero)|grueso moteado/,'Moteado grueso','Anti-Sm, anti-U1-RNP, anti-ARN polimerasa III: LES, enfermedad mixta del tejido conectivo, esclerosis sistémica.'],
 [/moteado|granular/,'Moteado','Anti-Ro, anti-La, anti-Sm, anti-U1-RNP, anti-Mi-2, anti-TIF1-γ: Sjögren, LES, enfermedad mixta del tejido conectivo, miopatías inflamatorias.'],
 [/nucleolar/,'Nucleolar','Anti-PM/Scl, anti-Th/To, anti-U3-RNP: esclerosis sistémica y solapamiento con miositis.'],
 [/citoplas/,'Citoplasmático','Antisintetasa (Jo-1 y otros), anti-P ribosomal, anti-SRP, antimitocondriales: miopatías inflamatorias, LES, colangitis biliar primaria. El ANA puede ser negativo.'],
];
export function anaPattern(raw: string): {name: string; text: string}[]{
 let t=raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const out: {name: string; text: string}[]=[];
 for(const [re,name,text] of PATTERNS)if(re.test(t)){out.push({name,text});t=t.replace(new RegExp(re.source,'g'),' ');}
 return out;
}

/** Fuentes de las cifras y los avisos (se muestran plegadas). */
export const AUTO_SOURCES: [string,string][]=[
 ['Autoanticuerpos en enfermedades sistémicas (tabla de frecuencias)','https://pmc.ncbi.nlm.nih.gov/articles/PMC4020446/'],
 ['Autoantibodies in systemic autoimmune diseases. Front Immunol 2018','https://www.frontiersin.org/articles/10.3389/fimmu.2018.00541/full'],
 ['Autoanticuerpos en esclerosis sistémica','https://pmc.ncbi.nlm.nih.gov/articles/PMC4299717/'],
 ['Patrones de los ANA y su relevancia clínica (ICAP). Ann Rheum Dis 2019','https://pmc.ncbi.nlm.nih.gov/articles/PMC6585284/'],
 ['Criterios de clasificación del LES EULAR/ACR 2019. Manual MSD','https://www.msdmanuals.com/professional/multimedia/table/eularacr-criteria-for-the-classification-of-systemic-lupus-erythematosusa'],

 ['Anti-CCP y factor reumatoide: metaanálisis. Ann Intern Med 2007','https://pubmed.ncbi.nlm.nih.gov/17548411/'],
 ['Criterios de clasificación del síndrome antifosfolípido ACR/EULAR 2023','https://pubmed.ncbi.nlm.nih.gov/37635643/'],
 ['Cohorte europea de 1.000 pacientes con síndrome antifosfolípido','https://pubmed.ncbi.nlm.nih.gov/24464962/'],
 ['Consenso internacional sobre ANCA fuera de las vasculitis, 2020','https://discovery-pp.ucl.ac.uk/10112198/3/Salama_ANCA-testing-consensus22.12.pdf'],
 ['ANCA en GPA y PAM','https://pmc.ncbi.nlm.nih.gov/articles/PMC9727534/'],
 ['ANCA en GEPA (registro POLVAS)','https://pmc.ncbi.nlm.nih.gov/articles/PMC11065486/'],
 ['Enfermedad anti-membrana basal glomerular y doble positividad con ANCA','https://pmc.ncbi.nlm.nih.gov/articles/PMC5567410/'],
 ['Autoanticuerpos en hepatopatías autoinmunes. Front Immunol 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC5880919/'],
 ['Autoanticuerpos en hepatitis autoinmune. Clin Rev Allergy Immunol 2021','https://link.springer.com/article/10.1007/s12016-021-08888-9'],
 ['Anti-PLA2R y anti-THSD7A en la nefropatía membranosa','https://pmc.ncbi.nlm.nih.gov/articles/PMC8019786/'],
 ['Serología en la enfermedad celíaca','https://pmc.ncbi.nlm.nih.gov/articles/PMC5738024/'],
 ['Autoanticuerpos tiroideos. Front Immunol 2017','https://www.frontiersin.org/articles/10.3389/fimmu.2017.00521/full'],
 ['TRAb en la enfermedad de Graves','https://pmc.ncbi.nlm.nih.gov/articles/PMC5881005/'],
 ['Anticuerpos antifactor intrínseco','https://pmc.ncbi.nlm.nih.gov/articles/PMC8716657/'],
 ['Anticuerpos en la miastenia gravis. Front Neurol 2020','https://frontiersin.org/articles/10.3389/fneur.2020.596621/full'],
 ['Anti-AQP4: comparación de técnicas','https://pmc.ncbi.nlm.nih.gov/articles/PMC6787171/'],
 ['Anti-Ro y bloqueo AV congénito','https://pmc.ncbi.nlm.nih.gov/articles/PMC5551504/'],
];

export type AutoState = 'positivo'|'negativo'|'dudoso'|'pendiente'|'sinref';
// Título a partir del cual cuenta como positivo cuando el laboratorio no da su corte.
const TITER_CUT: Record<string,number>={ana:80,centromero:80,ama:40,asma:40,lkm:40,parietal:40,anca:20,canca:20,panca:20,ema:10,dsdna:10};

/** Positivo, negativo o no valorable. Sin texto, corte ni intervalo no se adivina. */
export function autoState(e: Item): AutoState{
 const raw=String(e.raw||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(/^pendiente/.test(raw))return 'pendiente';
 if(/^(?:negativ|no (?:reactiv|detectad)|normal\b|ausen)/.test(raw))return 'negativo';
 if(/^(?:indeterminad|dudos|debil|indicios|trazas)/.test(raw))return 'dudoso';
 if(/^(?:positiv|reactiv|detectad|presen|\+)/.test(raw))return 'positivo';
 if(e.titer){
  if(/^</.test(raw))return 'negativo';
  const cut=e.titerLimit||TITER_CUT[e.key];
  return cut?e.titer>=cut?'positivo':'negativo':'sinref';
 }
 if(e.abnormal==='high')return 'positivo';
 if(e.abnormal==='normal'||e.abnormal==='low')return 'negativo';
 return 'sinref';
}

const known=(items: Item[])=>items.filter(e=>e.section==='autoinmunidad'&&ANTIBODIES[e.key]&&!e.historical);
const shown=(e: Item)=>e.raw+(e.unit?' '+e.unit:'');

/** Lista simple (evolucionador). */
export function autoAssociations(items: Item[]){
 return known(items).filter(e=>autoState(e)==='positivo').map(e=>({label:e.name+': '+shown(e),association:ANTIBODIES[e.key].main.replace(/[.…]?$/,'.')}));
}

/** Datos de las dos vistas de «Revisión». */
export function autoReview(items: Item[]){
 const uniq=(l: string[])=>[...new Set(l)];
 const all=known(items).map(e=>({e,state:autoState(e)})),pos=all.filter(x=>x.state==='positivo');
 // Otros valores de la misma analítica que encajan con la enfermedad (C3 bajo, CPK alta…).
 const labs=(list: [string,'high'|'low'][]=[])=>uniq(list.map(([k,dir])=>items.find(e=>e.key===k&&!e.historical&&e.abnormal===dir&&e.section!=='orina_sistema'&&!/%/.test(e.section==='hemograma'?e.unit||'':''))).filter(Boolean).map(e=>e!.name+' '+shown(e!)+(e!.abnormal==='low'?' ↓':' ↑')));
 const antibodies=pos.map(({e})=>{const a=ANTIBODIES[e.key];return {
  item:e,name:e.name,value:shown(e),high:e.abnormal==='high',main:a.main,note:a.note||'',patterns:e.key==='ana'?anaPattern(e.raw):[],
  rows:a.rows.map(([d,pct,,label])=>({label:label||DISEASES[d].name,pct})),
 };});
 // Una enfermedad se abre si algún positivo es característico; si no, va a «menos específico».
 const found=new Map<string,{weight: number; chars: number; keys: Set<string>}>();
 for(const {e} of pos){const seen=new Set<string>();for(const [d,,w] of ANTIBODIES[e.key].rows){
  if(!d||seen.has(d))continue;seen.add(d);
  const f=found.get(d)||{weight:0,chars:0,keys:new Set<string>()};
  if(!f.keys.has(e.key)){f.keys.add(e.key);f.weight+=w;if(w===2)f.chars++;}
  found.set(d,f);
 }}
 const names=(x: {e: Item})=>x.e.name+(x.e.titer?' 1/'+x.e.titer:'');
 const diseases=[...found].filter(([,f])=>f.chars).sort((a,b)=>b[1].chars-a[1].chars||b[1].weight-a[1].weight).map(([id,f])=>{
  const d=DISEASES[id],core=new Set(d.core.flat());
  const rest=(s: AutoState)=>uniq(all.filter(x=>x.state===s&&core.has(x.e.key)&&!f.keys.has(x.e.key)).map(names));
  const missing=d.core.filter(g=>!g.some(k=>all.some(x=>x.e.key===k))).map(g=>AUTO_NAMES[g[0]]||g[0]);
  return {name:d.name,count:f.keys.size,positive:uniq(pos.filter(x=>f.keys.has(x.e.key)).map(names)),
   clinic:d.clinic||'',also:d.also||'',labs:labs(d.labs),
   negative:rest('negativo'),doubtful:rest('dudoso'),pending:rest('pendiente'),unrated:rest('sinref'),missing};
 });
 const weak=[...found].filter(([,f])=>!f.chars).map(([id,f])=>({name:DISEASES[id].name,by:uniq(pos.filter(x=>f.keys.has(x.e.key)).map(x=>x.e.name))}));
 return {antibodies,diseases,weak,
  doubtful:uniq(all.filter(x=>x.state==='dudoso').map(x=>x.e.name)),
  unrated:uniq(all.filter(x=>x.state==='sinref').map(x=>x.e.name+' '+shown(x.e))),sources:AUTO_SOURCES};
}

/** Nombres para «no consta»; los rellena catalogo.ts con las determinaciones conocidas. */
export const AUTO_NAMES: Record<string,string>={};
