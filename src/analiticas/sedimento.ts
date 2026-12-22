/* Cilindros del sedimento urinario: qué significan y con qué se relacionan.
 * Lo usa la pestaña «Revisión» (editor_ui.js) mediante LabEditor.castReview().
 * Solo orienta en pantalla: nunca entra en el texto del informe. */
import type {Item} from './tipos';

interface Cast {re: RegExp; name: string; main: string; what: string; causes: string[]; note?: string; mild?: boolean}

// Orden de presentación: primero lo que más cambia la actitud.
const CASTS: Cast[]=[
 {re:/hem[aá]tic|eritrocit|(?:de|con) (?:hemat[ií]es|eritrocitos)/i,name:'Hemáticos',
  main:'Hematuria de origen glomerular: sospechar glomerulonefritis',what:'Hematíes atrapados en el cilindro: el sangrado viene de la nefrona, no de la vía urinaria.',
  causes:['Glomerulonefritis, nefritis lúpica, vasculitis','Raro: nefritis intersticial, lesión tubular aguda, necrosis cortical'],
  note:'Valorar junto con creatinina, proteinuria y hematíes dismórficos. Si la creatinina está subiendo, valoración preferente por Nefrología.'},
 {re:/leucocit/i,name:'Leucocitarios',
  main:'Inflamación renal: pielonefritis o nefritis intersticial',what:'Leucocitos atrapados en el cilindro: la inflamación está en el riñón, no solo en la vía urinaria baja.',
  causes:['Pielonefritis aguda','Nefritis intersticial aguda','Glomerulonefritis proliferativa, sobre todo si hay también cilindros hemáticos'],
  note:'Si el urocultivo es negativo, revisar fármacos (antibióticos, IBP, AINE). Su ausencia no descarta nefritis intersticial: aparecen en ≈ 14 % de las confirmadas con biopsia.'},
 {re:/marr[oó]n|pardo|parduzc|fangos/i,name:'Granulosos marrones',
  main:'Muy a favor de necrosis tubular aguda',what:'Restos de células tubulares necróticas, densos y pigmentados.',
  causes:['Necrosis tubular aguda, isquémica o por tóxicos'],note:'Revisar hipotensión, sepsis, contrastes y fármacos nefrotóxicos.'},
 {re:/granul/i,name:'Granulosos',
  main:'Daño tubular: sobre todo necrosis tubular aguda',what:'Restos de células degeneradas y proteínas.',
  causes:['Necrosis tubular aguda','Otras enfermedades renales','Pocos y con función renal normal: ejercicio o deshidratación'],
  note:'En el fracaso renal agudo, la cantidad ayuda a separar necrosis tubular de causa prerrenal: 6 o más por campo de bajo aumento apoyan necrosis tubular (LR ≈ 16) y ninguno la hace menos probable (LR ≈ 0,2).'},
 {re:/epiteli|tubular/i,name:'Epiteliales (células tubulares)',
  main:'Lesión tubular aguda',what:'Células del túbulo renal desprendidas.',
  causes:['Necrosis tubular aguda','Nefritis intersticial aguda','Glomerulonefritis, síndrome nefrótico']},
 {re:/c[eé]re[oa]|\banchos?\b/i,name:'Céreos',
  main:'Insuficiencia renal, a menudo avanzada',what:'Cilindros degradados por permanecer mucho tiempo en túbulos con poco flujo.',
  causes:['Enfermedad renal crónica avanzada','Glomerulonefritis','También en fracaso renal agudo'],
  note:'Poco frecuentes con función renal normal: comparar con creatininas previas.'},
 {re:/gras[oa]|lip[ií]dic/i,name:'Grasos',
  main:'Proteinuria intensa: sospechar síndrome nefrótico',what:'Gotas de grasa o cuerpos ovales grasos.',
  causes:['Síndrome nefrótico o proteinuria en rango nefrótico','Otras enfermedades tubulointersticiales'],
  note:'Completar con cociente proteínas/creatinina en orina, albúmina y perfil lipídico.'},
 {re:/mioglob/i,name:'De mioglobina',main:'Rabdomiólisis',what:'Pigmento muscular filtrado.',causes:['Fracaso renal agudo por rabdomiólisis'],
  note:'Pedir CK, potasio, calcio y fósforo.'},
 {re:/hemoglob/i,name:'De hemoglobina',main:'Hemólisis intravascular o hematuria glomerular',what:'Hemoglobina libre filtrada o procedente de cilindros hemáticos degradados.',causes:['Hemólisis intravascular','Glomerulonefritis, si acompañan a cilindros hemáticos'],
  note:'Pedir LDH, haptoglobina, bilirrubina, reticulocitos y frotis.'},
 {re:/bilirrub|biliar/i,name:'De bilirrubina',main:'Ictericia con bilirrubina directa alta',what:'Cilindros teñidos por la bilirrubina.',causes:['Hepatopatía grave','Colestasis']},
 {re:/pigment/i,name:'Pigmentados',main:'Hemólisis, rabdomiólisis o necrosis tubular',what:'Cilindros teñidos por un pigmento; el informe no aclara cuál.',causes:['Hemólisis','Rabdomiólisis','Necrosis tubular aguda','Bilirrubina, en hepatopatías'],
  note:'Orientar con CK, LDH, haptoglobina y bilirrubina.'},
 {re:/bacterian|(?:de|con) bacterias/i,name:'Bacterianos',main:'Pielonefritis',what:'Bacterias dentro del cilindro: la infección está en el riñón.',causes:['Pielonefritis bacteriana'],note:'Confirmar con urocultivo.'},
 {re:/cristalin|(?:de|con) (?:cristales|oxalato|urato|[aá]cido [uú]rico)/i,name:'De cristales',main:'Nefropatía por cristales',what:'Cristales precipitados dentro del túbulo.',causes:['Fármacos: aciclovir, metotrexato, sulfadiazina, ciprofloxacino, amoxicilina','Litiasis, precipitación de oxalato o ácido úrico'],note:'Revisar fármacos e hidratación.'},
 {re:/mixt|celular/i,name:'Mixtos o celulares',main:'Enfermedad renal activa: depende de las células que contengan',what:'Contienen hematíes, leucocitos o células tubulares.',causes:['Glomerulonefritis proliferativa, sobre todo'],note:'Preguntar al laboratorio qué células contienen.'},
 {re:/hialin/i,name:'Hialinos',mild:true,
  main:'Inespecíficos: pueden verse en personas sanas',what:'Proteína normal del túbulo (uromodulina), sin células.',
  causes:['Orina concentrada: deshidratación, diuréticos','Ejercicio intenso, fiebre','Fracaso renal agudo prerrenal','Enfermedad renal crónica'],
  note:'Aislados, con creatinina normal y sin proteinuria ni hematuria, tienen poco valor.'},
];
const UNKNOWN={name:'Tipo no indicado',main:'El significado depende del tipo de cilindro',what:'',causes:[] as string[],note:'Preguntar al laboratorio el tipo: los hialinos pueden ser normales; los hemáticos, leucocitarios o granulosos orientan a enfermedad renal.'};

export const CAST_SOURCES: [string,string][]=[
 ['Cilindros urinarios. Manual MSD, versión para profesionales','https://www.msdmanuals.com/es/professional/multimedia/table/cilindros-urinarios'],
 ['Gaggar P, Raju SB. Diagnostic utility of urine microscopy in kidney diseases. Indian J Nephrol 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11303840/'],
 ['Cavanaugh C. Urine sediment exam in AKI. Kidney360 2021 (cocientes de probabilidad)','https://pmc.ncbi.nlm.nih.gov/articles/PMC9136907'],
 ['Xu D, et al. Waxy casts in urine sediment, 2022 (cilindros céreos y biopsia)','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9246008/'],
];

const CAST=/\bcilindr(?:os?\b|uria)/i;
const NEGATIVE=/\bno (?:se|hay|contiene|presenta)\b|\bausen|\bausentes?\b|\bnegativ|\bsin\b|\bning[uú]n|\bpendiente\b|:\s*no\b|\s0(?:[.,]0+)?\s*(?:$|[\/(]|por\b)/i;

/** ¿Es una línea del sedimento que habla de cilindros? (no «epitelio cilíndrico») */
export function isCastLine(line: string): boolean{return line.length<=160&&CAST.test(line);}
/** Nombre partido en dos líneas: «Escasos cilindros» / «hialinos», «Cilindros» / «No se observan». */
export function castContinues(line: string,next: string): boolean{
 if(!next||CAST.test(next)||next.length>60)return false;
 if(/\bcilindros?\s*:?\s*$/i.test(line)&&CASTS.some(c=>new RegExp('^(?:'+c.re.source+')','i').test(next.trim())))return true;
 return /^\s*cilindros?(?:\s+[a-záéíóú]+)?\s*:?\s*$/i.test(line)&&/^\s*(?:no se|negativ|ausen|escas|aislad|algun|moderad|abundant|\d)/i.test(next);
}
/** Texto para el informe: sin marcas ni intervalo de referencia. */
export function castText(line: string): string{
 const x=line.replace(/\([^()]*\d\s*[-–]\s*\d[^()]*\)|\(\s*[<≤][^()]*\)/g,' ').replace(/\*/g,' ').replace(/\s+/g,' ').replace(/\s*[.;,]\s*$/,'').trim();
 return x.replace(/(^|\s)([A-ZÁÉÍÓÚÑ])(?=[a-záéíóúñ])/g,(_,s,c)=>s+c.toLowerCase());
}

function withinRange(p: string): boolean{
 const m=p.match(/(\d+(?:[.,]\d+)?)[^()\d]*\(\s*(?:(\d+(?:[.,]\d+)?)\s*[-–]|[<≤])\s*(\d+(?:[.,]\d+)?)/);
 if(!m)return false;
 const n=(s: string)=>Number(s.replace(',','.'));
 return n(m[1])<=n(m[3]);
}

/** Frases que nombran cilindros presentes. «hialinos, granulosos y céreos» sigue siendo la misma lista. */
function castPhrases(text: string): string[]{
 const parts=text.split(/;|\n|[,.](?!\d)|\s(?=(?:(?:y|e|pero)\s+)?(?:sin|no se \S+|ausencia de)\s+(?:\S+\s+)?cilindr)|\s[ye]\s+(?=(?:\S+\s+)?(?:c[eé]lulas|cristales|leucocitos|hemat[ií]es|bacterias|bacteriuria|levaduras|moco|filamentos|cilindr))/i);
 const out: string[]=[];let open=false,negative=false;
 for(const raw of parts){
  const p=(raw||'').trim();if(!p)continue;
  const at=p.search(CAST);
  if(at>=0){
   const kept=p.match(/\b(?:salvo|excepto)\b(.*)$/i);
   negative=!kept&&(NEGATIVE.test(p)||withinRange(p));open=true;
   if(!negative)out.push(kept?kept[1]:p.slice(at));
  }else if(open&&/^(?:(?:y|e)\s+)?(?:escasos|aislados|algunos|moderados|abundantes)?\s*[a-záéíóú-]+(?:\s+(?:y|e)\s+[a-záéíóú-]+)?(?:\s+(?:escasos|aislados))?$/i.test(p)&&CASTS.some(c=>c.re.test(p))&&!/leucocitos|hemat[ií]es|celulas|células|uria\b/i.test(p)){
   if(!negative)out.push(p);
  }else open=false;
 }
 return out;
}

/** Cilindros presentes en el sedimento, con su comentario. */
export function castReview(items: Item[]){
 const found=new Set<Cast>();let unknown=false;
 for(const e of items){
  if(!/^sedimento_/.test(e.key)||e.historical)continue;
  for(const p of castPhrases(e.line)){
   const hits=CASTS.filter(c=>c.re.test(p)).filter((c,_,all)=>
    !(c.name==='Granulosos'&&all.some(o=>o.name==='Granulosos marrones'))&&
    !(c.name==='Hialinos'&&/hialino\s*-?\s*granul/i.test(p))&&
    !(c.name==='Mixtos o celulares'&&all.length>1)&&
    !(c.name==='Pigmentados'&&all.length>1));
   if(hits.length)hits.forEach(c=>found.add(c));else unknown=true;
  }
 }
 const casts=CASTS.filter(c=>found.has(c)).map(({name,main,what,causes,note,mild})=>({name,main,what,causes,note:note||'',mild:!!mild}));
 if(unknown&&!casts.length)casts.push({...UNKNOWN,mild:true});
 return {casts,sources:CAST_SOURCES};
}
