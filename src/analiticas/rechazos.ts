/* Comentarios del laboratorio que justifican por qué NO se ha hecho una prueba («No se considera indicada la
 * repetición del proteinograma…»). Pedido por Javier (31/12/2026): nunca se transcriben al informe.
 * Se quita la frase de rechazo y su explicación, aunque ocupe varias líneas; los hallazgos y los valores que
 * estén en el mismo comentario se conservan («Hipergammaglobulinemia policlonal. No se realiza inmunofijación»). */
import {ADMIN_LINE, LAB_CANCELLED, LAB_NOTES, PERSONAL_LINE, isHeader, matchEntry} from './filas';
import {clean} from './texto';
import {numericOrQualitative} from './valor';

const ADEQUATE='(?:indicad|justificad|necesari|oportun|pertinente|adecuad|procedente|conveniente)';
const REQUEST='(?:peticion|solicitud|prueba|determinacion|estudio|analisis|proteinograma|electroforesis|inmunofijacion|repeticion)';
const REJECTION=new RegExp('\\b(?:'+[
 'no (?:se )?(?:ha |han |va a |van a )?(?:realiza|realizar|realizan|realizara|realizado|realizamos|efectua|efectuado|procesa|procesado|repite|repetir|repetira|repetido|tramita|tramitado)(?= |$|[,.;:])',
 'no procede',
 'no (?:se )?(?:ha |han )?(?:considera|consideramos|considerado|cree|estima|ve|encuentra|juzga)(?: que)?(?: \\w+){0,4} '+ADEQUATE+'\\w*',
 'no (?:esta|estaria|es|seria|resulta|parece|queda)(?: \\w+){0,2} '+ADEQUATE+'\\w*',
 'no (?:cumple|cumplen|cumplir|cumplirse|reune|reunir)(?: con)?(?: \\w+){0,2} (?:criterio|requisito|indicacion|condicion)\\w*',
 REQUEST+'(?: \\w+){0,3} (?:no (?:realizad|adecuad|justificad|indicad|procedente|pertinente)\\w*|(?:rechazad|desestimad|denegad|cancelad)\\w*)',
 'se (?:ha |han )?(?:rechaza|rechazan|rechazado|desestima|desestimado|cancela|cancelado|deniega|denegado)(?= |$|[,.;:])',
 'criterios? de (?:adecuacion|rechazo)','adecuacion de la (?:demanda|solicitud|peticion)','intervalo minimo de (?:repeticion|solicitud)',
 '(?:falta|ausencia) de (?:justificacion|indicacion|informacion clinica|datos clinicos)','sin (?:justificacion|indicacion) clinica',
].join('|')+')');
const REQUESTED=new RegExp('\\b'+REQUEST+'\\b');
// Frase que explica el rechazo: habla de la petición o de resultados previos, no de lo que se ve hoy.
const PREVIOUS=/\b(?:previ[oa]s?|previamente|anterior(?:es|mente)?|ultim[oa]s?|reciente(?:s|mente)?|hace (?:menos|mas|\d|un|dos|tres|pocos)|historico|paciente|dispone|consta|tiene|existe|sospecha|(?:19|20)\d\d)\b/;
const COMMENT=/\b(?:laboratorio|solicit\w*|peticion\w*|clinic[oa]s?|criterios?|protocolos?|repet\w*|repeticion|contact\w*|sospecha|indicad[oa]s?|indicacion\w*|justific\w*|determinacion\w*|prueba|adecuacion|guias?|recomienda\w*|recomendacion\w*|consult\w*|analista|facultativ[oa]|precis[ae]\w*|intervalo minimo)\b/;
const FINDING=/\b(?:componente (?:monoclonal|m)|(?:banda|pico|proteina|gammapatia)s? (?:mono|oligo|bi|poli)clonal(?:es)?|policlonal|oligoclonal|patron|hiper\w{4,}|hipo\w{4,}|sin alteraciones|se (?:observa|detecta|aprecia|identifica|aisla|confirma)n?)\b/;
const PROTEIN_TITLE=/^\s*(?:proteinograma(?:\s+(?:s[eé]rico|en suero|en sangre))?|electroforesis\s+(?:de\s+)?prote[ií]nas(?:\s+s[eé]ricas|\s+en suero)?)(?=\s|:|$)/i;

// «Banda monoclonal similar a la previa»: compara el resultado de hoy, no justifica un rechazo.
const COMPARED=/\b(?:similar|respecto|igual|sin cambios|persiste\w*|estable|compar\w*)\b|^(?:no )?se (?:observa|detecta|aprecia|identifica)/;
const previous=(c: string)=>PREVIOUS.test(c)&&!COMPARED.test(c);

// Prueba conocida con su valor numérico: es un resultado, nunca parte del comentario.
function hasValue(line: string): boolean{
 const hit=matchEntry(line);if(!hit)return false;
 const val=numericOrQualitative(line.replace(/^[\-•\s]+/,'').slice(hit.alias.length).replace(/^[\s:=]+/,''));
 return !!val&&!val.qualitative&&/^\s*[:=*]?\s*[*<>≤≥]?\s*\d/.test(line.replace(/^[\-•\s]+/,'').slice(hit.alias.length));
}
const finding=(s: string)=>{const c=clean(s);return FINDING.test(c)&&!previous(c)&&!REJECTION.test(c);};
const boundary=(line: string)=>{const c=clean(line);return !!isHeader(c)||ADMIN_LINE.test(c)||LAB_NOTES.test(c)||PERSONAL_LINE.test(line)||hasValue(line);};
// Línea que sigue el comentario anterior: partida a media frase, o frase propia sobre la petición.
function continues(line: string): boolean{
 const t=line.trim();if(!t||boundary(t)||/^[^:]{2,60}:/.test(t)||finding(t))return false;
 return /^[a-záéíóúñ(]/.test(t)&&t.split(/\s+/).length>1||COMMENT.test(clean(t))&&t.split(/\s+/).length>3||REJECTION.test(clean(t));
}

/** Quita del texto los comentarios de rechazo. `removed`: cuántos se han quitado. */
export function dropRejections(text: string): {text: string; removed: number}{
 const L=text.split('\n'),out: string[]=[];let removed=0;
 for(let i=0;i<L.length;i++){
  const line=L[i];
  if(!line.trim()||PERSONAL_LINE.test(line)||/rescatado de hist[oó]rico/i.test(line)||hasValue(line)&&!REJECTION.test(clean(line))){out.push(line);continue;}
  let end=i;while(end+1<L.length&&continues(L[end+1]))end++;
  // Las líneas partidas se unen; una línea que empieza en mayúscula es otra frase.
  const joined=L.slice(i,end+1).map(x=>x.trim()).reduce((a,b)=>a+(/^[a-záéíóúñ(]/.test(b)?' ':'\n')+b);
  if(!REJECTION.test(clean(joined))){out.push(line);continue;}
  // «No procede», «Prueba rechazada»… sin más texto: ya los trata el lector.
  if(end===i&&LAB_CANCELLED.test(line)&&(hasValue(line)||!FINDING.test(clean(line)))){out.push(line);
  }else{
   removed++;
   const kept: string[]=[];let rejected=false;
   for(const row of joined.split('\n')){
    const same: string[]=[];
    for(const s of row.replace(/([^\s.]\.)\s+/g,'$1\n').split('\n')){
     const c=clean(s),label=s.match(/^[^:.]{2,60}:\s*/)?.[0]||s.match(PROTEIN_TITLE)?.[0]||'';
     if(REJECTION.test(c)){
      rejected=true;
      // Hallazgo y rechazo en la misma frase: se conserva lo que va antes de la última coma.
      const parts=s.split(/,\s+/),cut=parts.findIndex(p=>REJECTION.test(clean(p)));
      const before=parts.slice(0,cut).join(', ');
      if(cut>0&&finding(before))same.push(before+'.');
      else if(PROTEIN_TITLE.test(label))same.push(label.replace(/[\s:]+$/,''));
     }else if(rejected?finding(s)||hasValue(s):!(previous(c)&&(COMMENT.test(c)||FINDING.test(c)||REQUESTED.test(c))))same.push(s);
     else if(PROTEIN_TITLE.test(label))same.push(label.replace(/[\s:]+$/,''));
    }
    if(same.length)kept.push(same.join(' '));
   }
   out.push(...kept);
  }
  i=end;
  // Resto de la explicación, tras líneas en blanco (copia del visor).
  for(let j=i+1;j<L.length;j++){if(!L[j].trim())continue;if(!continues(L[j]))break;i=j;}
 }
 return {text:out.join('\n'),removed};
}
