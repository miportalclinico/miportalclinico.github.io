/* Hormonas, niveles de fármacos y otras pruebas sueltas, y fracciones del proteinograma.
 * [clave, nombre, nombre en el informe, apartado, alias]: catalogo.ts las añade a las demás. */
import type {Item} from './tipos';
import {clean} from './texto';
import {numericOrQualitative} from './valor';

export const MAS_DEF: string[][]=[
 ['pth','Hormona paratiroidea (PTH)','PTH','hormonas','hormona paratiroidea intacta|hormona paratiroidea|paratohormona intacta|paratohormona|parathormona intacta|parathormona|pth intacta|pth-intacta|pth-i|pthi|ipth|pth'],
 ['prolactina','Prolactina','prolactina','hormonas','prolactina|prl'],
 ['fsh','FSH','FSH','hormonas','hormona foliculoestimulante|hormona foliculo estimulante|foliculotropina|fsh'],
 ['lh','LH','LH','hormonas','hormona luteinizante|lutropina|lh'],
 ['estradiol','Estradiol','estradiol','hormonas','17-beta-estradiol|17 beta estradiol|estradiol'],
 ['progesterona','Progesterona','progesterona','hormonas','progesterona'],
 ['testo_libre','Testosterona libre','testosterona libre','hormonas','testosterona libre calculada|testosterona libre'],
 ['testo','Testosterona','testosterona','hormonas','testosterona total|testosterona'],
 ['shbg','SHBG','SHBG','hormonas','globulina transportadora de hormonas sexuales|shbg'],
 ['dheas','DHEA-S','DHEA-S','hormonas','dehidroepiandrosterona sulfato|sulfato de dehidroepiandrosterona|dhea-sulfato|dhea sulfato|dhea-s|dheas'],
 ['oh17p','17-OH-progesterona','17-OH-progesterona','hormonas','17-hidroxiprogesterona|17 hidroxiprogesterona|17-oh-progesterona|17-oh progesterona|17 oh progesterona'],
 ['acth','ACTH','ACTH','hormonas','hormona adrenocorticotropa|adrenocorticotropina|corticotropina|acth'],
 ['aldosterona','Aldosterona','aldosterona','hormonas','aldosterona'],
 ['renina','Renina','renina','hormonas','actividad de renina plasmatica|concentracion de renina|renina directa|renina plasmatica|renina activa|renina'],
 ['gh','GH','GH','hormonas','hormona del crecimiento|hormona de crecimiento|somatotropina|gh'],
 ['igf1','IGF-1','IGF-1','hormonas','somatomedina c|igf-1|igf-i|igf1'],
 ['insulina','Insulina','insulina','hormonas','insulina basal|insulina'],
 ['tiroglobulina','Tiroglobulina','tiroglobulina','hormonas','tiroglobulina'],

 // Calcio iónico: nunca como «Ca» a secas. Los gasómetros lo escriben «Ca++», «iCa» o «cCa2+».
 ['calcio_ionico_ph','Calcio iónico a pH 7,4','calcio iónico a pH 7,4','bioquimica',['calcio ionico','calcio ionizado','calcio libre','ca ionico','ca++','ca2+','cca2+','ica'].flatMap(a=>[' corregido a ph 7,4',' corregido a ph 7.4',' (ph 7,4)',' (ph 7.4)',' (7,4)',' (7.4)',' a ph 7,4',' a ph 7.4',' ph 7,4',' ph 7.4'].map(x=>a+x)).join('|')+'|ca++(7,4)|ca++(7.4)|cca2+(7.4)|ca2+(7.4)'],
 ['calcio_ionico','Calcio iónico','calcio iónico','bioquimica','calcio ionico|calcio ionizado|calcio libre|ca ionico|ca ionizado|cca2+|cca++|ca2+|ca++|ca²⁺|ica'],
 ['amonio','Amonio','amonio','bioquimica','amonio plasmatico|amonio en plasma|amonio|amoniaco|amonemia'],
 ['haptoglobina','Haptoglobina','haptoglobina','bioquimica','haptoglobina'],
 ['ceruloplasmina','Ceruloplasmina','ceruloplasmina','bioquimica','ceruloplasmina'],
 ['homocisteina','Homocisteína','homocisteína','bioquimica','homocisteina total|homocisteina'],
 ['cistatina','Cistatina C','cistatina C','bioquimica','cistatina c'],
 ['alfa1at','Alfa-1 antitripsina','alfa-1 antitripsina','bioquimica','alfa-1-antitripsina|alfa-1 antitripsina|alfa 1 antitripsina|alfa1-antitripsina|alfa1 antitripsina|α1-antitripsina'],
 ['prealbumina','Prealbúmina','prealbúmina','bioquimica','prealbumina|transtirretina'],
 ['eca','Enzima convertidora de angiotensina (ECA)','ECA','bioquimica','enzima convertidora de la angiotensina|enzima convertidora de angiotensina|enzima conversora de angiotensina|eca'],
 ['il6','Interleucina 6','IL-6','bioquimica','interleucina-6|interleucina 6|interleuquina-6|interleuquina 6|il-6|il 6|il6'],
 ['ige','IgE total','IgE','proteinograma','inmunoglobulina e total|inmunoglobulina e|ige total'],

 ['antitrombina','Antitrombina','antitrombina','coagulacion','actividad de antitrombina|antitrombina iii|antitrombina'],
 ['cohb','Carboxihemoglobina','COHb','gasometria','carboxihemoglobina|cohb|hbco|fcohb'],
 ['methb','Metahemoglobina','MetHb','gasometria','metahemoglobina|methb|fmethb'],

 ['digoxina','Digoxina','digoxina','farmacos','digoxinemia|digoxina'],
 ['litio','Litio','litio','farmacos','litemia|litio'],
 ['valproato','Ácido valproico','ácido valproico','farmacos','acido valproico|valproico|valproato'],
 ['fenitoina_libre','Fenitoína libre','fenitoína libre','farmacos','fenitoina libre'],
 ['fenitoina','Fenitoína','fenitoína','farmacos','fenitoina total|fenitoina|difenilhidantoina'],
 ['carbamazepina','Carbamazepina','carbamazepina','farmacos','carbamazepina|carbamacepina'],
 ['fenobarbital','Fenobarbital','fenobarbital','farmacos','fenobarbital'],
 ['levetiracetam','Levetiracetam','levetiracetam','farmacos','levetiracetam'],
 ['lamotrigina','Lamotrigina','lamotrigina','farmacos','lamotrigina'],
 ['lacosamida','Lacosamida','lacosamida','farmacos','lacosamida'],
 ['clozapina','Clozapina','clozapina','farmacos','clozapina'],
 ['teofilina','Teofilina','teofilina','farmacos','teofilina'],
 ['tacrolimus','Tacrolimus','tacrolimus','farmacos','tacrolimus|tacrolimo|fk506|fk-506'],
 ['ciclosporina','Ciclosporina','ciclosporina','farmacos','ciclosporina a|ciclosporina'],
 ['sirolimus','Sirolimus','sirolimus','farmacos','sirolimus'],
 ['everolimus','Everolimus','everolimus','farmacos','everolimus'],
 ['micofenolato','Ácido micofenólico','ácido micofenólico','farmacos','acido micofenolico|micofenolato'],
 ['metotrexato','Metotrexato','metotrexato','farmacos','metotrexato|metotrexate'],
 ['vancomicina','Vancomicina','vancomicina','farmacos','vancomicina'],
 ['gentamicina','Gentamicina','gentamicina','farmacos','gentamicina'],
 ['amikacina','Amikacina','amikacina','farmacos','amikacina'],
 ['tobramicina','Tobramicina','tobramicina','farmacos','tobramicina'],
 ['voriconazol','Voriconazol','voriconazol','farmacos','voriconazol'],
 ['antixa','Actividad anti-Xa','anti-Xa','farmacos','actividad anti-factor xa|actividad anti-xa|actividad antixa|anti-factor xa|anti factor xa|anti-xa|anti xa|antixa'],
 ['paracetamol','Paracetamol','paracetamol','farmacos','paracetamol|acetaminofeno'],
 ['salicilato','Salicilatos','salicilatos','farmacos','salicilatos|salicilato|acido salicilico'],
 ['etanol','Etanol','etanol','farmacos','alcohol etilico|alcoholemia|etanol'],
];
export const MAS_KEYS=new Set(MAS_DEF.map(d=>d[0]));
export const DRUG_KEYS=new Set(MAS_DEF.filter(d=>d[3]==='farmacos').map(d=>d[0]));

/** «Vancomicina valle 22 µg/mL», «Digoxina (predosis)»: el momento de la extracción va con el nombre. */
export function drugMoment(tail: string): {moment: string; rest: string}{
 const m=tail.match(/^[\s,(:\-–]*(?:nivel(?:es)?\s+)?(?:en\s+|de\s+)?(valle|pico|predosis|pre-dosis|posdosis|postdosis|post-dosis|basal|aleatori[oa])\b[\s):]*/i);
 if(!m)return {moment:'',rest:tail};
 const w=clean(m[1]);
 return {moment:/^pre/.test(w)?'predosis':/^pos/.test(w)?'posdosis':w,rest:tail.slice(m[0].length)};
}
/** Un nivel se mide en masa, moles o unidades por volumen. «Vancomicina 1 S» o «Digoxina 0,25 mg» no lo son. */
export const isLevelUnit=(unit: string)=>/^(?:[mnpuµμ]?g|[mnpuµμ]?mol|m?eq|[mµuμ]?(?:ui|iu|u))\s*\/\s*(?:d|m|µ|μ|u)?l\b/i.test(clean(unit));

/* ---------- Fracciones del proteinograma ---------- */

const FRACTIONS: [string,RegExp][]=[
 ['frac_albumina',/^(?:fraccion\s+)?albumina/],
 ['frac_alfa1',/^(?:fraccion\s+|globulinas?\s+)?(?:alfa|alpha|α)[ -]?1/],
 ['frac_alfa2',/^(?:fraccion\s+|globulinas?\s+)?(?:alfa|alpha|α)[ -]?2/],
 ['frac_beta1',/^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)[ -]?1/],
 ['frac_beta2',/^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)[ -]?2/],
 ['frac_beta',/^(?:fraccion\s+|globulinas?\s+)?(?:beta|β)(?![ -]?\d)/],
 ['frac_gamma',/^(?:fraccion\s+|globulinas?\s+)?(?:gamma|γ)/],
 ['frac_ag',/^(?:cociente|relacion|ratio|indice)\s+(?:a\s*\/\s*g|albumina\s*\/\s*globulinas?)/],
];
const FRACTION_NAMES: Record<string,string>={frac_albumina:'albúmina',frac_alfa1:'alfa-1',frac_alfa2:'alfa-2',frac_beta1:'beta-1',frac_beta2:'beta-2',frac_beta:'beta',frac_gamma:'gamma',frac_ag:'cociente A/G'};
export const FRACTION_ORDER=Object.keys(FRACTION_NAMES);
/** «Alfa 1 globulina % 4,6 % (2,9 - 4,9)». Si hay % y g/dL en la misma fila, se toma el %.
 *  inside: la línea está en el proteinograma; fuera de él solo valen las que dicen «globulina» o van en %. */
export function proteinFraction(line: string,inside: boolean): Item|null{
 const src=line.replace(/^[\-•\s]+/,''),norm=clean(src);
 const hit=FRACTIONS.find(([,re])=>re.test(norm));if(!hit)return null;
 const [key,re]=hit;let rest=norm.slice(norm.match(re)[0].length);
 const glob=/^[ -]*globulinas?/.test(rest);
 rest=rest.replace(/^[ -]*globulinas?/,'').replace(/^[\s:=]*(?:\(\s*%\s*\)|%)/,' % ');
 // Tras el nombre solo caben la cifra o la unidad: «gamma-GT», «alfa-1 antitripsina» son otras pruebas.
 if(!/^[\s:=*%\-–]*(?:\((?:%|g\/dl)\)\s*)?[<>]?\s*\d/.test(rest)&&!/^[\s:=*]*\(\s*[\d.,]+\s*[-–]/.test(rest))return null;
 const percent=/%/.test(rest);
 if(!inside&&!(percent&&(glob||key==='frac_albumina')))return null;
 const both=rest.match(/^(.*?\d[\d.,]*\s*%)\s*[\d.,]+\s*g\/d?l\b(.*)$/),val=numericOrQualitative((both?both[1]+' '+both[2]:rest).replace(/^\s*%/,''));
 if(!val||val.columns||val.qualitative)return null;
 delete val.previous;
 if(key==='frac_ag')val.unit='';else if(!val.unit&&percent)val.unit='%';
 const short=FRACTION_NAMES[key];
 return {...val,key,name:key==='frac_ag'?'Cociente albúmina/globulina':'Fracción '+short+' del proteinograma',short,section:'proteinograma',line};
}
