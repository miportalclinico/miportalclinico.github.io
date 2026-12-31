/* Estudios genéticos. Pedido por Javier (31/12/2026): del informe solo interesa el resultado; las guías, la
 * interpretación, la metodología, las limitaciones y la bibliografía no se transcriben.
 * El estudio se saca del texto antes de leer lo demás: si no, tras un proteinograma o un frotis entraba entero. */
import {ADMIN_LINE, isHeader, matchEntry} from './filas';
import {CULTURE_RE, clean} from './texto';
import {numericOrQualitative} from './valor';
import type {Item, Note} from './tipos';

const TITLE=/^(?:(?:area|seccion|unidad|laboratorio|informe|servicio)\s+(?:de\s+)?)?(?:genetica\b|citogenetica|farmacogenetica|farmacogenomica|(?:estudio|analisis|diagnostico|test|prueba|panel)s?\s+(?:de\s+)?(?:genetic|farmacogenetic|citogenetic|mutacion|genotip))/;
// Títulos que también usan microbiología o coagulación: solo valen si detrás viene un resultado genético.
const MAYBE_TITLE=/^(?:biologia molecular|(?:estudio\s+)?molecular\b|(?:estudio|perfil|panel)\s+(?:de\s+)?(?:trombofilia|hemocromatosis|celiaquia|hla)|trombofilia|tipaje\s+hla)/;
// Genes y marcadores que se reconocen aunque el estudio no lleve título.
const GENE=/(?:\bhla\b|\bfactor v (?:de )?leiden\b|\bleiden\b|\bg1691a\b|\bg20210a\b|\b(?:c282y|cys282tyr|h63d|s65c|mthfr|c677t|a1298c|jak ?2|v617f|calr|mpl|hfe|brca ?[12]|dpyd|tpmt|nudt15|ugt1a1|cyp\d\w+|vkorc1|slco1b1|cftr|serpina1|apoe|cariotipo)\b|\bbcr ?[-/:]+ ?abl)/;
const GENERIC=/\b(?:gen|genes|mutacion(?:es)?|variantes?|polimorfismos?|genotipo|haplotipo|alelos?|exon|translocacion|delecion|duplicacion|expansion|fish|[cgp]\.\(?[a-z]*\d+)/;
const MICROBE=/\b(?:mec ?[ac]|kpc|oxa|ndm|vim|imp|ctx|blee|rpob|katg|inha|van ?[ab]|toxina\w*|resistencia\w*|virus|bacteri\w*|mycobacterium|chlamydia\w*|neisseria|influenza|sars|papiloma|vph|adn viral|arn)\b/;
const RESULT='(?:hetero[cz]ig\\w+|homo[cz]ig\\w+|hemi[cz]ig\\w+|no\\s+mutad\\w+|mutad\\w+|no\\s+(?:se\\s+)?detecta\\w*|(?:se\\s+)?detecta\\w*|positiv\\w+|negativ\\w+|normal|ausen\\w+|presen(?:te|cia)|no\\s+portador\\w*|portador\\w*|nativ[oa]|wild\\s*type|patogenica|probablemente\\s+\\w+|benigna|significado\\s+incierto|metabolizador\\w*|pendiente|genotipo|haplotipo)';
const RESULT_RE=new RegExp('\\b'+RESULT+'\\b');
const ONLY_RESULT=new RegExp('^'+RESULT+'\\b');
const PROSE=/\b(?:guias?|segun|recom\w+|recomienda\w*|aconseja\w*|asocia\w*|aumenta\w*|incrementa\w*|riesgo|interpretacion\w*|metodo\w*|metodologia|tecnicas?|sensibilidad|especificidad|limitacion\w*|bibliografia|referencias?|criterios|consejo|asesoramiento|familiares|portadores|pueden?|podria\w*|predictivo|enfermedad(?:es)?|pacientes?|comentarios?|notas?|observacion\w*|clasifican?|frecuencia|prevalencia|poblacion|estudio realizado|et al|se (?:requiere|detecta en|considera|encuentra)|debe\w*)\b/;
const COMMENT_LABEL=/^(?:interpretacion|comentarios?|nota|metod\w+|tecnica|limitacion\w*|bibliografia|referencias?|observacion\w*|recomendacion\w*|informacion|significado|guias?|descripcion|indicacion|motivo)\b/;
const OUTCOME=/^(?:resultados?|conclusion(?:es)?|diagnostico genetico|clasificacion(?: de la variante)?|genotipo|haplotipo|cariotipo|formula cromosomica|gen(?:es)?|variante|carga alelica|fraccion alelica|frecuencia alelica|vaf|ratio bcr\S*)\s*[:\s]/;
const NEXT=/^(?:hematologia|bioquimica|serologia|microbiologia|hormonas|marcadores|metabolismo|sistematico|coagulacion|autoinmunidad|inmunologia|proteinograma|electroforesis|frotis|inmunofijacion|gasometria|orina|liquido|alergia|vih\b|vh[abcde]\b|hepatitis|hbsag|anti-?\s?\w|anticuerpos|ac\.|antigeno|sifilis|rpr\b|pcr\b|tinci)/;
const VALUE_ROW=/^[^.:]{2,50}[:\s]\s*[*<>]?\s*\d+(?:[.,]\d+)?\s*(?:%|\S{1,8}\/\S{1,6}|segundos|s|u|ui)\s*(?:[(\[][^)\]]*[)\]])?\s*$/i;

const words=(s: string)=>s.trim().split(/\s+/).length;
const strong=(c: string)=>GENE.test(c)&&!MICROBE.test(c);
const alleleLoad=(c: string)=>/^(?:carga alelica|fraccion alelica|frecuencia alelica|vaf|ratio bcr)/.test(c);
/** Fila de resultado: gen o variante con su resultado, corta y sin explicación. */
function resultRow(line: string,titled: boolean): boolean{
 const c=clean(line);if(MICROBE.test(c)||COMMENT_LABEL.test(c)||PROSE.test(c)||words(c)>14)return false;
 if(strong(c)&&(RESULT_RE.test(c)||/\*\s?\d|:\s*\S/.test(c)))return true;
 return titled&&(alleleLoad(c)&&/\d/.test(c)||OUTCOME.test(c)&&!/^(?:resultados?|conclusion(?:es)?)\s*:?\s*$/.test(c)||GENERIC.test(c)&&RESULT_RE.test(c)||new RegExp('^[^:]{2,60}:\\s*'+RESULT+'\\b').test(c));
}
/** Otra prueba u otro apartado: el estudio genético ha terminado. */
function ends(line: string): boolean{
 const c=clean(line);if(strong(c)||alleleLoad(c))return false;
 if(isHeader(c)||NEXT.test(c)||CULTURE_RE.test(c)||VALUE_ROW.test(line.trim())&&!PROSE.test(c))return true;
 const hit=matchEntry(line);if(!hit||PROSE.test(c)||words(c)>12)return false;
 return !!numericOrQualitative(line.replace(/^[\-•\s]+/,'').slice(hit.alias.length).replace(/^[\s:=]+/,''));
}
// «Mutación C282Y: Heterocigoto» → nombre y resultado; sin separador, se parte donde empieza el resultado.
function toItem(line: string,n: number): Item{
 const t=line.trim().replace(/^[\-•*\s]+/,'').replace(/\*\s+(?=\d)/g,'*').replace(/\s+/g,' ').replace(/[.\s]+$/,'');
 const c=clean(t),colon=t.search(/:(?!\d)/),at=c.length===t.length?c.search(RESULT_RE):-1;
 const cut=colon>0?colon:at>0?at:t.length;
 const name=t.slice(0,cut).replace(/[\s,:–—-]+$/,''),raw=t.slice(cut).replace(/^[\s,:–—-]+/,'');
 const qualifier=/^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(raw)?raw.charAt(0).toLowerCase()+raw.slice(1):raw;
 return {key:'gen_'+clean(raw?name:'estudio '+n).replace(/[^a-z0-9]+/g,'_'),name:raw?name:'Estudio genético',short:name,section:'genetica',num:NaN,raw:qualifier,unit:'',range:null,abnormal:null,line:t,qualitative:true} as Item;
}

export function takeGenetics(text: string): {text: string; items: Item[]; notes: Note[]; dropped: boolean}{
 const L=text.split('\n'),out: string[]=[],items: Item[]=[],notes: Note[]=[];let dropped=false;
 const nextFull=(i: number)=>{let j=i+1;while(j<L.length&&(!L[j].trim()||/^[\s*]+$/.test(L[j])))j++;return j;};
 // El visor pone nombre y resultado en líneas distintas.
 const split=(i: number,titled: boolean)=>{const c=clean(L[i]),j=nextFull(i);
  if(j>=L.length||words(c)>9||PROSE.test(c)||COMMENT_LABEL.test(c)||RESULT_RE.test(c)||MICROBE.test(c)||!(strong(c)||titled&&GENERIC.test(c)))return 0;
  const v=clean(L[j]);return ONLY_RESULT.test(v)&&words(v)<=6&&!v.includes(':')&&!PROSE.test(v)&&!strong(v)?j:0;};
 for(let i=0;i<L.length;i++){
  const c=clean(L[i]);
  let titled=TITLE.test(c)&&words(c)<=12&&!PROSE.test(c);
  if(!titled&&MAYBE_TITLE.test(c)&&words(c)<=8)for(let j=nextFull(i),n=0;j<L.length&&n<3&&!titled;j=nextFull(j),n++){if(resultRow(L[j],true)||split(j,true))titled=true;else if(ends(L[j]))break;}
  if(!c||!titled&&!resultRow(L[i],false)&&!split(i,false)){out.push(L[i]);continue;}
  const before=items.length;let prose=false;
  // El título puede llevar ya el resultado («Estudio genético HLA-B27: Positivo»).
  let j=titled&&!(resultRow(L[i],false)||split(i,false))?i+1:i;
  for(;j<L.length;j++){
   const line=L[j].trim(),k=clean(line);if(!line||/^\*+$/.test(line))continue;
   const continued=prose&&j>0&&!!L[j-1].trim()&&/^[a-záéíóúñ(]/.test(line);
   if(!continued){
    if(resultRow(line,titled)){items.push(toItem(line,items.length));prose=false;continue;}
    const v=split(j,titled);if(v){items.push(toItem(line.replace(/:\s*$/,'')+': '+L[v].trim(),items.length));j=v;prose=false;continue;}
    if(ends(line))break;
    if(ADMIN_LINE.test(k)&&!PROSE.test(k)){out.push(L[j]);continue;}
   }
   const comment=continued||PROSE.test(k)||COMMENT_LABEL.test(k);
   if(!titled&&!comment)break;
   // «Resultado: se detecta…» con explicación detrás: solo la frase del resultado.
   const outcome=line.match(/^(?:resultados?|conclusi[oó]n(?:es)?)\s*:\s*(.+)$/i);
   if(titled&&outcome){const s=outcome[1].split(/\.\s+/)[0];if(RESULT_RE.test(clean(s))&&!/guias?|recom/.test(clean(s))){items.push(toItem('Resultado: '+s,items.length));prose=true;continue;}}
   prose=true;dropped=true;
  }
  if(items.length===before)notes.push({line:'Estudio genético',reason:'No se ha identificado el resultado: comprueba el informe original'});
  i=j-1;
 }
 return {text:out.join('\n'),items,notes,dropped};
}
