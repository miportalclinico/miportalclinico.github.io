import type {Alias, Item, Parsed, Culture, Note, SampleIssue, Value} from './tipos';
import {anaPattern} from './autoinmunidad';
import {hemolysisOf, sampleIssue, withoutHemolysis} from './muestra';
import {isCastLine, castContinues, castText} from './sedimento';
import {takeGenetics} from './genetica';
import {dropRejections} from './rechazos';
import {ADMIN_LINE, LAB_CANCELLED, LAB_NOTES, PERSONAL_LINE, isHeader, matchEntry, normalizeSESLine, normalizeSource, splitAnalytes} from './filas';
import {addSusceptibility, bloodCultureName, cultureStatus, drugRow, emptyCulture, organismComments, organismsIn, microAdd, microDrugName, microOrganism, serologyResult} from './micro';
import {CULTURE_RE, DATE_RE, cellUnit, clean} from './texto';
import {looseSmear} from './frotis';
import {MONO_KEYS, monoNumeric, monoText} from './monoclonal';
import {DRUG_KEYS, MAS_KEYS, drugMoment, isLevelUnit, proteinFraction} from './mas_pruebas';
import {explicitPending, extractValue, implausible, numericOrQualitative, resolveThousands} from './valor';
import {FLUID_TEXT_KEYS, crystalText, fluidAnalytePrefix, fluidAspect, fluidCellUnit, fluidHeader, splitFluidLine} from './liquidos';

/** Resultado de un autoanticuerpo: texto, título (1/160) o cifra. Conserva el isotipo en el nombre. */
function autoValue(a: Alias,line: string){
 // «Anticuerpos IgG anti-…»: el isotipo puede ir delante; «(ANA)», «IgG», «totales», «en suero», detrás.
 let rest=line.replace(/^[\-•\s]+/,'').slice(a.alias.length),iso=(a.alias.match(/\big\s?([gam])\b/)||[])[1]||'',m;
 while((m=rest.match(/^[\s:=)*,\-]*(?:\((?![^()]*(?:\/\s*m?l|%))[^()\d<>]{1,40}\)|(?:isotipo\s+)?ig\s?([gam])\b|\(\s*ig\s?([gam])\s*\)|totales\b|en suero\b|en sangre\b|s[eé]ric[oa]s?\b)/i))){iso=iso||m[1]||m[2]||(m[0].match(/\(\s*ig\s?([gam])\s*\)/i)||[])[1]||'';rest=rest.slice(m[0].length);}
 rest=rest.replace(/^[\s:=)*]+/,'').trim();
 const name=a.name+(iso?' Ig'+iso.toUpperCase():''),base={name,short:a.short+(iso?' Ig'+iso.toUpperCase():'')};
 const text=(raw: string)=>({...base,num:NaN,raw,unit:'',range:null,abnormal:null,qualitative:true});
 if(explicitPending(rest))return text('PENDIENTE');
 const tit=rest.match(/([<>≤≥]?)\s*\b1\s*[\/:]\s*(\d{1,5})\b/),limit=rest.match(/[(\[]?\s*(?:ref\S*\s*)?[<≤]\s*1\s*[\/:]\s*(\d{1,5})\s*[)\]]?\s*$/i);
 const titer=tit&&!/^[<≤]/.test(tit[1])?{titer:Number(tit[2])}:{},cut=limit&&limit.index?{titerLimit:Number(limit[1])}:{};
 if(/^(?:positiv[oa]s?|negativ[oa]s?|reactiv[oa]s?|no reactiv[oa]s?|indeterminad[oa]s?|dudos[oa]s?|d[eé]bil(?:mente)?)\b/i.test(rest))return {...text(rest),...titer};
 if(tit&&tit.index===0){
  const extra=(cut.titerLimit?rest.slice(0,limit!.index):rest).slice(tit[0].length).trim();
  return {...text((tit[1]||'')+'1/'+tit[2]+(extra?' '+extra:'')),titer:Number(tit[2]),...cut};
 }
 const v=numericOrQualitative(rest);
 return v?{...base,...v}:null;
}

// Pruebas que el laboratorio acompaña de comentarios con cifras («LDL en pacientes <18 años
// es c-LDL <130 mg/dL», «Calprotectina entre 80 y 160 µg/g»): son objetivos, no resultados.
const COMMENTED_KEYS=new Set(['col_total','col_hdl','col_ldl','col_non_hdl','col_vldl','calprotectina']);
function isThresholdComment(tail: string,val: Value): boolean{
 const t=clean(tail);
 if(/^(?:en|es|entre|para|si|de|del|menor|mayor|inferior|superior|segun|debe|recomendad[oa]|deseable|optimo|objetivo)\b/.test(t))return true;
 if(/\b(?:pacientes?|riesgo|rcv|objetivos?|recomendad[oa]s?|anos|prevencion|interpretacion)\b/.test(t))return true;
 // «LDL <130 mg/dL» sin intervalo: es un umbral. Un «<10» del límite de detección sí es resultado.
 return val.num>=40&&/^[<>]/.test(val.raw)&&!val.range&&!val.limit;
}

// Unidad de laboratorio de verdad («mg/dL», «kU/L», «%»): entonces lo que va delante es el nombre de una prueba.
const LAB_UNIT=/^(?:%|(?:[mnpfkµμu]?(?:g|mol|ui|iu|u|kat|eq|osm)|copias|c[eé]lulas)\s*\/\s*(?:\d*\s*)?(?:d|m|µ|μ|u|k)?(?:l|g|kg|h)\b)/i;

export function parse(source: string): Parsed{
 // Comentarios que justifican por qué no se ha hecho una prueba: fuera antes de leer.
 const rejections=dropRejections(normalizeSource(source)),genetics=takeGenetics(rejections.text),text=genetics.text
 // A copied PDF/table may join the chemistry heading to the end of a previous range.
 .replace(/(\d)\s+OQU[IÍ]MICA EN SANGRE(?:\s+BIOQU[IÍ]MICA EN SANGRE)?/gi,'$1)\nBIOQUÍMICA EN SANGRE')
 .replace(/\b(BIOQU[IÍ]MICA EN SANGRE)\s+\1/gi,'$1');
 // Datos del paciente pegados por descuido: esas líneas se quitan antes de leer
 // y no llegan ni al informe ni a los listados de revisión. Solo se cuenta cuántas.
 let personalLines=0;
 const segments=text.split(/(\n|;(?=\s*[A-Za-zÁÉÍÓÚáéíóú]))/),lines=[],lineSeparators=[];for(let i=0;i<segments.length;i+=2){const l=segments[i].trim();if(l&&PERSONAL_LINE.test(l)){personalLines++;continue;}if(l){for(const part of splitAnalytes(l)){lines.push(part);lineSeparators.push(i?segments[i-1]:'');}}}
 const issues: SampleIssue[]=[],lipidRatios: Item[]=[],items: Item[]=[],unrecognized: Note[]=[],skipped: Note[]=[],dates=new Set<string>(),cultures: Culture[]=[],texts: Record<string, string>={};
 items.push(...genetics.items);unrecognized.push(...genetics.notes);
 if(genetics.dropped)skipped.push({line:'Comentario del estudio genético',reason:'Guías, interpretación o metodología: no se incluye en el informe'});
 if(rejections.removed)skipped.push({line:'Comentario del laboratorio',reason:'Justifica por qué no se ha hecho una prueba: no se incluye en el informe'});
 const gas={sourceType:'',suppliedType:false,comment:''};let respiratoryPanel=null,respiratoryBoilerplate=false,currentCulture=null,seenGas=false,sectionHint='',pendingAdministrative=false,microGroup='',microTable=false,microPending='',coagAnnulledCount=0,narrative='',captureNarrative=false;
 // Apartado de un líquido biológico abierto («LÍQUIDO PLEURAL»): sus filas no son de sangre.
 let fluidCtx: {id: string; title: string}|null=null,fluidItems=0;
 // Dentro del sistemático (tira) de orina, no de la bioquímica de orina.
 let urineStrip=false,proteinTotal: Item|null=null;
 // Ya no se detiene la lectura por datos personales: se han quitado arriba.
 const personal=false;
 if(personalLines)unrecognized.push({line:'[Datos del paciente]',reason:'Se '+(personalLines===1?'ha ignorado 1 línea':'han ignorado '+personalLines+' líneas')+' con datos del paciente: no se usan ni aparecen en el informe'});
 const hemolysedLines=new Set<string>();
 for(let lineIndex=0;lineIndex<lines.length;lineIndex++){
  let line=lines[lineIndex];if(/^[-|:\s]+$/.test(line))continue;if(/(?:resultados obtenidos|parecen corresponder).*(?:muestra|sangre)\s+(?:venosa|arterial)/i.test(line)){gas.comment='El laboratorio advierte que el tipo de muestra podría no corresponder al solicitado.';continue;}const ds=/\b(?:extracci[oó]n|toma de muestra|fecha (?:de )?realizaci[oó]n)\b/i.test(line)?line.match(DATE_RE):null;if(ds)for(const d of ds)dates.add(d.replace(/[.-]/g,'/'));
  // El laboratorio puede reutilizar un resultado previo en la petición actual.
  // Asociar la fecha SOLO a la determinación inmediatamente anterior; jamás
  // a la fecha de solicitud, nacimiento o firma del informe.
  const historicalDateNote=line.match(/^el resultado mostrado es del d[ií]a\s+(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}|\d{4}-\d{2}-\d{2})\b/i);
  if(historicalDateNote){
   const previous=items[items.length-1];
   if(previous&&lines.slice(Math.max(0,lineIndex-3),lineIndex).includes(previous.line)){
    const date=historicalDateNote[1];
    const iso=date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    previous.historicalDate=iso?`${iso[3]}/${iso[2]}/${iso[1]}`:date.replace(/[.\-]/g,'/');
    previous.historical=true;
   }
   continue;
  }
  if(/resultado rescatado de hist[oó]rico/i.test(line)){
   const previous=items[items.length-1];
   if(previous&&lines.slice(Math.max(0,lineIndex-3),lineIndex).includes(previous.line))previous.historical=true;
   continue;
  }
  // Hemólisis, coágulo, error de extracción…: se anota sin alterar la lectura de la línea.
  // Pedido por Javier (30/12/2026): el resultado de una muestra hemolizada se incluye; lo dice el título de su apartado.
  const hemolysed=currentCulture||fluidCtx||narrative?null:withoutHemolysis(line);
  if(hemolysed&&matchEntry(hemolysed)){line=hemolysed;hemolysedLines.add(line);}
  else if(narrative!=='frotis'){const issue=sampleIssue(line,currentCulture?'cultivos':fluidCtx?'liquidos':sectionHint);if(issue&&!issues.some(x=>x.kind===issue.kind&&x.sections.join()===issue.sections.join()))issues.push(issue);}
  if(LAB_CANCELLED.test(line)){if(sectionHint==='coagulacion'&&/prueba\s+anulada|anulada\s+por\s+regla/i.test(line))coagAnnulledCount++;
   // Resultado con cifra en una muestra con incidencia: no se copia, pero se dice de qué prueba es.
   const hit=matchEntry(line),value=hit&&numericOrQualitative(line.slice(hit.alias.length));
   if(hit&&value&&!value.qualitative&&!/anulad|no\s+procede|no\s+se\s+(?:realiza|ha)|insuficiente/i.test(line)){unrecognized.push({line:hit.name+' '+value.raw,reason:'Muestra con incidencia (hemólisis, coágulo…): no se incluye en el informe'});continue;}
   skipped.push({line:'Incidencia o prueba no realizada',reason:'Excluido por estado del laboratorio'});continue;}
  // Imagen del proteinograma u otras rutas de archivo: nunca al informe (pueden llevar fechas).
  if(/^imagen\b/i.test(line)||/\.(?:jpe?g|png|bmp|gif|tiff?)\s*$/i.test(line)){skipped.push({line:'Imagen o archivo adjunto',reason:'Ruta de archivo excluida'});continue;}
  // Tinciones (Gram, auramina, Ziehl): resultado en texto.
  {
   const st=line.match(/^tinci[oó]n de\s+(gram|auramina|ziehl[- ]?neelsen|giemsa|tinta china)\b[^:]*:\s*(.+)$/i);
   if(st){
    const kind=st[1].toLowerCase().startsWith('gram')?'Gram':st[1].charAt(0).toUpperCase()+st[1].slice(1).toLowerCase();
    let txt=st[2].replace(/^(?:gram|tinci[oó]n de [a-z ]+(?:\([^)]*\))?)\s*:\s*/i,'').replace(/\s+/g,' ').trim();
    if(txt&&txt===txt.toUpperCase())txt=txt.toLowerCase();
    txt=txt.replace(/\bmas de\b/g,'más de').replace(/\bacidoalcohol resistentes\b/g,'ácido-alcohol resistentes');
    items.push({key:'tincion_'+items.length,name:'Tinción de '+kind,short:'Tinción de '+kind,section:'microbiologia',num:NaN,raw:txt,unit:'',range:null,abnormal:null,line,qualitative:true});
    continue;
   }
  }
  // Líquidos biológicos: apartado propio, nunca mezclados con sangre.
  {
   const fh=fluidHeader(line);
   if(fh){fluidCtx=fh;fluidItems=0;currentCulture=null;sectionHint='liquidos';narrative='';continue;}
   const fn=clean(line);
   const microLine=/\b(?:cultivo|gram|tincion|aislamiento|baciloscopia|micobacteri|auramina|crecimiento|antibiograma|ufc)\b/.test(fn);
   const bloodLine=/\b(?:sangre|suero|serico|serica|plasma|plasmatico|plasmatica)\b/.test(fn);
   if(fluidCtx&&(bloodLine&&!/\d/.test(line)||isHeader(fn)&&fluidItems>0)){fluidCtx=null;}
   let fl=microLine||bloodLine?null:splitFluidLine(line);
   // «Diagnóstico: derrame pleural» no es una determinación: sin prueba conocida ni valor, se deja pasar.
   if(fl&&!fl.analyte&&!(fl.label&&matchEntry(fl.label))&&!(fl.label&&numericOrQualitative(fl.tail)))fl=null;
   const inCtx=!fl&&fluidCtx&&!microLine&&!bloodLine?fluidAnalytePrefix(line):null;
   if(fl||inCtx){
    const fluid=fl?fl.fluid:fluidCtx,label=fl?fl.label:inCtx.label,tail=(fl?fl.tail:inCtx.tail).trim();
    let analyte=fl?fl.analyte:inCtx.analyte;
    if(!analyte){const known=matchEntry(label);if(known)analyte={key:known.key,name:known.short||known.name};}
    const base={section:'liquidos',fluid:fluid.id,line};
    const named=(a: {key: string; name: string})=>({key:'liq_'+fluid.id+'_'+a.key,name:a.name.charAt(0).toUpperCase()+a.name.slice(1)+' ('+fluid.title.charAt(0).toLowerCase()+fluid.title.slice(1)+')',short:a.name});
    if(!analyte){unrecognized.push({line:'[Determinación de líquido no catalogada]',reason:fluid.title+': comprobar en el informe de origen'});fluidItems++;continue;}
    if(FLUID_TEXT_KEYS.has(analyte.key)){
     const txt=analyte.key==='aspecto'?fluidAspect(tail):analyte.key==='cristales'?crystalText(tail):tail.replace(/\s+/g,' ').trim();
     if(txt)items.push({...named(analyte),...base,num:NaN,raw:txt,unit:'',range:null,abnormal:null,qualitative:true});
     else unrecognized.push({line:named(analyte).name,reason:'Determinación reconocida, valor no identificado'});
     fluidItems++;continue;
    }
    const val=explicitPending(tail)?{num:NaN,raw:'PENDIENTE',unit:'',range:null,abnormal:null,qualitative:true}:numericOrQualitative(tail);
    if(!val){unrecognized.push({line:named(analyte).name,reason:'Determinación reconocida, valor no identificado'});fluidItems++;continue;}
    if(val.columns){unrecognized.push({line:named(analyte).name,reason:'Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras'});fluidItems++;continue;}
    delete val.previous;
    val.unit=fluidCellUnit(val.unit||'');
    if(['hematies','leucocitos'].includes(analyte.key)){if(/^\d{1,3}(?:\.\d{3})+$/.test(val.raw))val.num=Number(val.raw.replace(/\./g,''));}
    else if(resolveThousands(analyte.key,val)==='ambiguous'){unrecognized.push({line:named(analyte).name,reason:'Cifra ambigua ('+val.raw+'): puede ser decimal o miles; comprueba el informe original'});fluidItems++;continue;}
    if(analyte.key==='ph'){const odd=implausible('ph',val);if(odd){unrecognized.push({line:named(analyte).name,reason:odd});fluidItems++;continue;}}
    items.push({...named(analyte),...base,...val});fluidItems++;continue;
   }
  }
  if(/^\s*[•·.\-]\s*(?:prevenci[oó]n secundaria|rcv|riesgo cardiovascular|muy alto|moderado)/i.test(line)||/^\d+\s*mg\/dL(?:\s+y\s+reducci[oó]n.*)?$/i.test(line)||/^\d+\s*mg\/dL\s+y\s+reducci[oó]n/i.test(line)){continue;}
  // Text-only reports: maintain a bounded context and never interpret numeric fractions.
  const narrativeNorm=clean(line);
  const proteinTitle=/^(?:proteinograma(?:\s+(?:serico|en suero|en sangre))?|electroforesis\s+(?:de\s+)?proteinas(?:\s+sericas|\s+en suero)?)(?=$|\s|[:\-])/i;
  const smearTitle=/^(?:frotis(?:\s+de\s+sangre(?:\s+periferica)?)?|extension\s+de\s+sangre(?:\s+periferica)?|morfologia\s+(?:de\s+sangre\s+periferica|eritrocitaria|hematologica)|estudio\s+morfologico\s+hematologico)(?=$|\s|[:\-])/i;
  const proteinInterp=/^(?:interpretacion|conclusion|comentario|informe)(?:\s+(?:del?|de la))?\s+(?:proteinograma|electroforesis(?:\s+de\s+proteinas(?:\s+sericas)?)?)(?=$|\s|[:\-])/i;
  const smearInterp=/^(?:interpretacion|conclusion|comentario|informe)(?:\s+(?:del?|de la))?\s+(?:frotis(?:\s+de\s+sangre(?:\s+periferica)?)?|extension\s+de\s+sangre(?:\s+periferica)?)(?=$|\s|[:\-])/i;
  const fraction=/^(?:(?:fraccion|globulinas?)\s+)?(?:albumina|alfa[ -]?[12]|alpha[ -]?[12]|beta(?:[ -]?[12])?|gamma(?:globulinas?)?|globulinas|cociente\s+a\s*\/\s*g|relacion\s+albumina\s*\/\s*globulina|proteinas\s+totales)(?:\s|$|[:\-])/i;
  const explicit=/^(?:interpretacion|conclusion(?:es)?|comentario(?:s)?|informe|resultado\s+interpretativo|valoracion)(?=$|\s|[:\-])/i;
  const addNarrative=(kind,part)=>{part=part.trim();if(part)texts[kind]=[texts[kind],part].filter(Boolean).join(lineSeparators[lineIndex]===';'?'; ':'\n');};
  const headerMatch=narrativeNorm.match(proteinInterp)||narrativeNorm.match(smearInterp)||narrativeNorm.match(proteinTitle)||narrativeNorm.match(smearTitle);
  if(headerMatch){
   narrative=proteinInterp.test(narrativeNorm)||proteinTitle.test(narrativeNorm)?'proteinograma':'frotis';
   currentCulture=null;microGroup='';microTable=false;microPending='';sectionHint=narrative;fluidCtx=null;
   const desc=line.slice(headerMatch[0].length).replace(/^[\s:=–—-]+/,'').trim();
   captureNarrative=narrative==='frotis'||proteinInterp.test(narrativeNorm)||!!(desc&&/(?:normal|patron|componente|pico|gammapat|hiper|hipo|sin alteraciones|monoclonal|policlonal|no se observa|no se detecta)/i.test(clean(desc)));
   if(desc&&captureNarrative&&!/^\d/.test(desc))addNarrative(narrative,desc);continue;
  }
  // Componente monoclonal, inmunofijación, inmunoglobulinas y cadenas ligeras libres: con cifra, valor propio;
  // sin ella, la frase del laboratorio se conserva entera. No cierran la interpretación del proteinograma.
  if(!fluidCtx&&!currentCulture&&sectionHint!=='serologias'){
   const a=matchEntry(line);
   if(a&&MONO_KEYS.has(a.key)){
    const tail=line.replace(/^[\-•\s]+/,'').slice(a.alias.length),bence=/bence/.test(a.alias),base={key:a.key,name:bence?'Proteína de Bence Jones':a.name,short:bence?'proteína de Bence Jones':a.short,section:a.section,line};
    const text=(raw: string)=>{items.push({...base,num:NaN,raw,unit:'',range:null,abnormal:null,qualitative:true});};
    if(explicitPending(monoText(tail))){text('PENDIENTE');continue;}
    if(/^inmunofijacion/.test(a.key)){
     const next=lines[lineIndex+1]||'',own=monoText(tail);
     if(own)text(own);else if(/monoclonal|\big\s?[gamde]\b|kappa|lambda|negativ|no se |policlonal/i.test(next)&&!matchEntry(next)){text(monoText(next));lineIndex++;}
     continue;
    }
    const cm=a.key==='cm'||a.key==='cm_orina',phrase=cm&&!monoNumeric(tail);
    if(phrase){
     if(a.key==='cm_orina'){text(monoText(tail)||'sin valor');continue;}
     if(monoText(tail)){addNarrative('proteinograma',line);continue;}
    }else{
     const val=numericOrQualitative(tail.replace(/^[\s:=*–—-]+/,m=>m.includes('*')?'* ':''));
     if(val?.columns)unrecognized.push({line,reason:'Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras'});
     else if(val){
      if(resolveThousands(a.key,val)==='ambiguous')unrecognized.push({line,reason:'Cifra ambigua ('+val.raw+'): puede ser decimal o miles; comprueba el informe original'});
      else{
       delete val.previous;
       // Un componente monoclonal medible ya es un hallazgo, aunque el laboratorio no dé intervalo.
       if(cm&&!val.abnormal&&val.num>0&&!/^[<≤]/.test(val.raw))val.abnormal='high';
       const kind=cm?(tail.match(/\big\s?[gamde]\b/i)||[''])[0]+' '+(tail.match(/kappa|lambda|κ|λ/i)||[''])[0]:'';
       items.push({...base,short:(base.short+' '+kind.trim()).trim(),...val});
      }
     }else unrecognized.push({line,reason:'Determinación reconocida, valor no identificado'});
     continue;
    }
   }
  }
  if(narrative){
   const known=matchEntry(line),hdr=isHeader(narrativeNorm);
   const boundary=hdr||ADMIN_LINE.test(narrativeNorm)||LAB_NOTES.test(narrativeNorm)||CULTURE_RE.test(line);
   const knownValue=known&&numericOrQualitative(line.slice(known.alias.length).replace(/^[\s:=–—-]+/,''));
   const numericKnown=knownValue&&(!knownValue.qualitative||narrative==='proteinograma');
   if(narrative==='proteinograma'){
    const fr=proteinFraction(line,true);if(fr){items.push(fr);continue;}
    // Proteínas totales del proteinograma: solo si la bioquímica no las trae (se decide al final).
    if(known?.key==='proteinas'&&/^proteinas totales/.test(narrativeNorm)&&knownValue&&!knownValue.qualitative&&!knownValue.columns){delete knownValue.previous;proteinTotal={...knownValue,key:'proteinas',name:known.name,short:known.short,section:'bioquimica',line};continue;}
    if(fraction.test(narrativeNorm)&&/\d/.test(narrativeNorm)&&!numericKnown)continue;
   }
   if(boundary||numericKnown||/^(?:procalcitonina|pct)\b/i.test(narrativeNorm)){narrative='';captureNarrative=false;if(!hdr)sectionHint='';}
   else{
    const ex=narrativeNorm.match(explicit);
    if(ex){captureNarrative=true;addNarrative(narrative,line.slice(ex[0].length).replace(/^[\s:=–—-]+/,''));continue;}
    if(narrative==='frotis'&&/^(?:serie\s+(?:roja|blanca|plaquetar(?:ia)?)|morfologia\s+(?:leucocitaria|plaquetaria))\b/.test(narrativeNorm)){addNarrative(narrative,line);captureNarrative=true;continue;}
    if(captureNarrative){addNarrative(narrative,line);continue;}
    if(narrative==='proteinograma'&&/(?:normal|patron|componente|pico|gammapat|hiper|hipo|sin alteraciones|monoclonal|policlonal|no se observa|no se detecta)/i.test(narrativeNorm)&&!/^\d/.test(line)){captureNarrative=true;addNarrative(narrative,line);continue;}
    // Unknown proteinogram rows are not copied as interpretation.
    if(narrative==='proteinograma'){unrecognized.push({line,reason:'Proteinograma: no se ha identificado una interpretación textual'});continue;}
   }
  }
  // Alteración de los hematíes en una fila suelta del hemograma: pasa al frotis en lugar de perderse.
  if(!fluidCtx&&!currentCulture&&(sectionHint===''||sectionHint==='hemograma')&&looseSmear(line)){texts.frotis=[texts.frotis,line.replace(/^[\s•·*-]+/,'').replace(/[.\s]+$/,'')].filter(Boolean).join('\n');continue;}
  // PCT alone is accepted only with a concentration unit or clear serum context;
  // a percent is plateletcrit, never procalcitonin. Preserve comparator and unit.
  const pctLabel=/^(?:procalcitonina(?:\s+s[eé]rica)?(?:\s*\(PCT\))?|PCT)(?=$|\s|[:=(])/i;
  const pctPrefix=line.match(pctLabel);
  const pctReverse=line.match(/^([<>≤≥]?=?\s*\d+(?:[.,]\d+)*)\s+(?:procalcitonina(?:\s+s[eé]rica)?(?:\s*\(PCT\))?|PCT)\b\s*(.*)$/i);
  if(pctPrefix||pctReverse){
   const explicitPCT=/procalcitonina/i.test(line),body=pctPrefix?line.slice(pctPrefix[0].length).replace(/^[\s:=]+/,''):pctReverse[1]+' '+pctReverse[2];
   const concentration=/(?:ng\s*\/\s*m[lL]|[µμu]g\s*\/\s*[lL]|pg\s*\/\s*m[lL]|mg\s*\/\s*[lL])/i.test(body);
   if(!explicitPCT&&/%/.test(body)){skipped.push({line,reason:'PCT en porcentaje: plaquetocrito, no procalcitonina'});continue;}
   if(!explicitPCT&&!concentration&&!['bioquimica','pcr'].includes(sectionHint)){unrecognized.push({line,reason:'PCT ambiguo: confirma si es plaquetocrito o procalcitonina'});continue;}
   if(!explicitPCT&&sectionHint==='hemograma'&&!concentration){skipped.push({line,reason:'PCT del hemograma: no se interpreta como procalcitonina'});continue;}
   const original=body.match(/(?:^|\s)([<>≤≥]=?)\s*\d/);
   const value=explicitPending(body)?{num:NaN,raw:'PENDIENTE',unit:'',range:null,abnormal:null,qualitative:true}:numericOrQualitative(body.replace(/≤\s*/g,'<').replace(/≥\s*/g,'>').replace(/([<>])=\s*/g,'$1'));
   if(value){if(original&&/^[<>]/.test(value.raw))value.raw=original[1]+value.raw.slice(1).trim();items.push({key:'pct',name:'Procalcitonina',short:'Procalcitonina',section:'pct',...value,line});}
   else unrecognized.push({line,reason:'Procalcitonina reconocida, valor no identificado'});continue;
  }
  if(!isHeader(clean(line))&&(ADMIN_LINE.test(clean(line))||LAB_NOTES.test(clean(line)))){continue;}

  if(/^\s*PCR\s+m[uú]ltiple\s+(?:panel\s+)?respiratori[oa]\b/i.test(line)){
   respiratoryPanel=emptyCulture('PCR múltiple respiratoria',line);cultures.push(respiratoryPanel);respiratoryBoilerplate=false;currentCulture=null;continue;
  }
  // Panel pegado sin su título: el texto fijo «Esta prueba puede detectar por PCR…»
  // lo delata. Se recuperan las líneas «Microorganismo: positivo» justo anteriores.
  if(!respiratoryPanel&&/esta prueba puede detectar.*\bpcr\b|detectar por pcr los siguientes/i.test(line)){
   const panel=emptyCulture('PCR múltiple respiratoria',line),found=[];let negative=false;
   for(let k=lineIndex-1;k>=0&&k>=lineIndex-20;k--){
    const prev=lines[k];if(isHeader(clean(prev))||items.some(e=>e.line===prev))break;
    const m=prev.match(/^\s*([^:]{2,100}):\s*(positivo|detectado)\s*\.?$/i);
    if(m)found.unshift(m[1].trim());else if(/^(?:negativo|no detectado|panel negativo|todos negativos)\.?$/i.test(prev.trim()))negative=true;
   }
   if(found.length){panel.organism=found.join(', ');panel.status='positivo';}else if(negative)panel.status='negativo';
   cultures.push(panel);respiratoryPanel=panel;respiratoryBoilerplate=true;currentCulture=null;continue;
  }
  if(respiratoryPanel){
   if(/esta prueba puede detectar|microorganismos (?:detectables|incluidos)|los siguientes microorganismos/i.test(line)){respiratoryBoilerplate=true;continue;}
   // Fin del panel: otro apartado, o una determinación conocida con su valor
   // (si no, la lista de «puede detectar…» se tragaría el resto de la analítica).
   const nextKnown=(()=>{const a=matchEntry(normalizeSESLine(line).line);if(!a)return false;const v=numericOrQualitative(normalizeSESLine(line).line.slice(a.alias.length).replace(/^[\s:=–—]+/,''));return !!v&&!v.qualitative;})();
   if(/^(?:hemograma|coagulaci[oó]n|bioqu[ií]mica|serolog[ií]a|cultivo|urocultivo|hemocultivo|gasometr[ií]a)\b/i.test(line)||isHeader(clean(line))||fluidHeader(line)||nextKnown){respiratoryPanel=null;respiratoryBoilerplate=false;}
   else {
    if(!respiratoryBoilerplate){const m=line.match(/^\s*([^:]{2,100}):\s*(positivo|detectado)\s*\.?$/i);if(m){respiratoryPanel.organism=[respiratoryPanel.organism,m[1].trim()].filter(Boolean).join(', ');respiratoryPanel.status='positivo';continue;}if(/^(?:negativo|no detectado|panel negativo|todos negativos)\.?$/i.test(line)&&!respiratoryPanel.organism){respiratoryPanel.status='negativo';continue;}if(/:\s*(?:negativo|no detectado)\s*\.?$/i.test(line))continue;}
    if(respiratoryBoilerplate)continue;
   }
  }
  if(/^\s*cultivo bacteriol[oó]gico\b/i.test(line)){
   currentCulture=emptyCulture('Cultivo bacteriológico',line);cultures.push(currentCulture);microGroup='';microTable=false;microPending='';
   // Resultado en la misma fila («Cultivo Bacteriológico Negativo»).
   const rest=clean(line.replace(/^\s*cultivo bacteriol[oó]gico\b[\s:]*/i,''));
   if(/^(?:negativo|sin crecimiento|no se aisla|esteril)/.test(rest))currentCulture.status='negativo';else if(/^(?:pendiente|en estudio|preliminar)/.test(rest))currentCulture.status='pendiente';
   continue;
  }
  if(currentCulture&&/cultivo bacteriol[oó]gico|urocultivo/i.test(currentCulture.name)&&!/^\s*(?:cultivo bacteriol[oó]gico|urocultivo|hemocultivo)\b/i.test(line)){
   const norm=clean(line).replace(/^[\s*•-]+/,'').trim();
   if(isHeader(norm)||/^(?:bioquimica|hemograma|coagulacion|gasometria|hematologia|micobacterias|analisis de heces|heces|parasitos|virologia|serologia|tincion\b|sangre oculta|calprotectina|antigeno)\b/.test(norm)){currentCulture=null;microGroup='';microTable=false;microPending='';}
   else{
    const known=matchEntry(line),kv=known&&!microDrugName(line)&&!drugRow(line)&&!/ufc|campo|\bcmi\b/.test(norm)?extractValue(line.slice(known.alias.length)):null;
    // Una determinación con su cifra ya no es del cultivo: sin esto se perdía el resto de la analítica.
    if(known&&kv&&!DRUG_KEYS.has(known.key)){currentCulture=null;microGroup='';microTable=false;microPending='';}
    else{
    const org=microOrganism(line);
    if(org){if(currentCulture.organism&&clean(currentCulture.organism)!==clean(org))currentCulture.ambiguous=true;
     currentCulture.organism=org;currentCulture.status='positivo';if(currentCulture.raw.some(x=>microOrganism(x))) {microTable=true;microGroup='';}currentCulture.raw.push(line);continue;}
    if(/^[<>≤≥]?\s*[\d.,]+\s*ufc\s*\/\s*ml/i.test(line)){currentCulture.count=line.trim();continue;}if(/negativ|sin crecimiento|no se aisla/.test(norm)){currentCulture.status='negativo';continue;}if(/^(?:estado|cmi|comentario|antibiograma|microorganismo)$/.test(norm)){microTable=true;continue;}
    if(/^\s*S\s*:\s*Sensible/i.test(line))continue;
    const inline=line.match(/^(.+?)\s+(S|I|R)\s*$/i);if(inline){const drug=microDrugName(inline[1]);if(drug){microAdd(currentCulture,drug,inline[2].toUpperCase());continue;}}
    const group={sensible:'S',intermedio:'I','sensible con exposicion incrementada':'I',resistente:'R',susceptible:'S'}[norm];
    if(group){if(microPending){microAdd(currentCulture,microPending,group);microPending='';}else microGroup=group;continue;}
    const d=microDrugName(line);
    if(d){if(microTable){microPending=d;}else if(microGroup){microAdd(currentCulture,d,microGroup);}else{microPending=d;}continue;}
    if(!norm||/^(?:-+|\|+)$/.test(norm))continue;
    currentCulture.raw.push(line);
    if(/(?:interpretacion|blee|carbapenemasa|betalactamasa de espectro extendido)/.test(norm))currentCulture.comments.push(line);
    continue;
    }
   }
  }
  if(/^\s*(?:hemocultivos?|urocultivos?|exudados?|esputos?|cultivo de |liquido (?:pleural|ascitico|cefalorraquideo)|líquido (?:pleural|ascítico|cefalorraquídeo)|lcr)\b/i.test(line)){
   const m=line.match(CULTURE_RE);const name=m?m[0]:'Cultivo';currentCulture=emptyCulture(name,line);cultures.push(currentCulture);
   const rem=line.slice(m?m.index+m[0].length:0);const remClean=clean(rem);
   // Hemocultivo: el germen puede venir en la misma fila o en las siguientes («Se aísla…»), con su antibiograma.
   if(/^hemocultivo/i.test(name)){
    currentCulture.name=bloodCultureName(name,rem);
    const empty=cultures[cultures.length-2];
    // Título y, debajo, el frasco con su resultado: es el mismo cultivo.
    if(empty&&/^hemocultivos?$/i.test(empty.name)&&!empty.status&&!empty.organism&&cultures.length>1){currentCulture.date=currentCulture.date||empty.date;cultures.splice(cultures.length-2,1);}
    currentCulture.organism=organismsIn(rem).join(' y ')||(rem.match(/:\s*([A-Z]\.\s?[a-z]{4,})/)||[])[1]||'';
    currentCulture.status=currentCulture.organism?'positivo':cultureStatus(rem);
    if(currentCulture.organism)currentCulture.comments.push(...organismComments(rem));
    continue;
   }
   if(/pendiente|en estudio|preliminar/.test(remClean))currentCulture.status='pendiente';
   else if(/negativ|sin crecimiento|no se aisla|esteril/.test(remClean))currentCulture.status='negativo';
   else if(/positiv|aislamient|se aisla/.test(remClean))currentCulture.status='positivo';
   const org=rem.match(/(?:positivo(?:s)?\s*(?::|para)?|aislamiento de|se aisla)\s*:?\s*(?:[\d.]+\s*ufc\/ml\s*)?([A-ZÁÉÍÓÚa-záéíóú]+\s+[a-z][\w.-]+(?:\s+subsp\.\s+\w+)?)/i);
   if(org)currentCulture.organism=org[1].trim();
   // «Urocultivo: E. coli BLEE», «Cultivo de herida: Staphylococcus aureus»: germen sin la palabra «positivo».
   if(!currentCulture.organism&&currentCulture.status!=='negativo'){
    const found=organismsIn(rem).join(' y ')||(rem.match(/^[^:]{0,40}:\s*([A-Z]\.\s?[a-z]{4,}(?:\s+[a-z]{4,})?)|^\s*:?\s*([A-Z]\.\s?[a-z]{4,})/)||[]).slice(1).find(Boolean)||'';
    if(found){currentCulture.organism=found;currentCulture.status='positivo';currentCulture.comments.push(...organismComments(rem));}
   }
   continue;
  }
  if(currentCulture){
   const cn=clean(line);
   if(/^hemocultivo/i.test(currentCulture.name)&&!isHeader(cn)){
    const c=currentCulture,single=/^(?:[sir]|sensible|resistente|intermedio)$/i,next=lines[lineIndex+1]||'';
    const row=drugRow(line)||(single.test(next.trim())&&microDrugName(line)?drugRow(line+' '+next):null);
    if(row){
     if(row.key&&!drugRow(line))lineIndex++;
     // Dos gérmenes en la misma fila y un solo antibiograma: no se sabe de cuál es.
     if(/ y /.test(c.organism))c.ambiguous=true;
     microAdd(c,row.drug,row.key);c.status='positivo';c.raw.push(line);continue;
    }
    const orgs=organismsIn(line),fresh=orgs.filter(o=>!clean(c.organism).includes(clean(o)));
    if(orgs.length){
     const tested=c.sens.S.length+c.sens.I.length+c.sens.R.length>0;
     // Otro germen detrás de un antibiograma ya leído: aislamiento aparte, con el suyo.
     if(fresh.length&&c.organism&&tested){currentCulture=emptyCulture(c.name,line);currentCulture.date=c.date;currentCulture.organism=fresh.join(' y ');currentCulture.status='positivo';cultures.push(currentCulture);}
     else{if(fresh.length)c.organism=[c.organism,...fresh].filter(Boolean).join(' y ');c.status='positivo';c.raw.push(line);}
     for(const x of organismComments(line))if(!currentCulture.comments.includes(x))currentCulture.comments.push(x);
     continue;
    }
    if(/^(?:resultado\s*:?\s*)?(?:positiv|negativ|pendiente|en curso|en estudio|sin crecimiento|no se aisla|no (?:se observa |se detecta )?crec|esteril|preliminar)/.test(cn)){const st=cultureStatus(line);if(st&&!c.organism)c.status=st;c.raw.push(line);continue;}
    if(/^(?:tiempo (?:de|hasta)|horas? (?:de|hasta)|antibiograma|microorganismos?|cmi|antibiotico|interpretacion|frascos?|aerobio|anaerobio|muestra|informe (?:definitivo|preliminar|final|provisional)|resultado (?:definitivo|preliminar|final|provisional))\b/.test(cn)&&!matchEntry(line)){c.raw.push(line);continue;}
   }
   if(!/^hemocultivo/i.test(currentCulture.name)&&!isHeader(cn)){const row=drugRow(line);if(row){microAdd(currentCulture,row.drug,row.key);currentCulture.status='positivo';currentCulture.raw.push(line);continue;}}
   if(addSusceptibility(currentCulture,line)){currentCulture.raw.push(line);continue;}
   if(/^(?:microorganismo|germen|aislamiento|identificacion|resultado|antibiograma|comentarios?|blee|carbapenemasa)/.test(cn)||/\b(?:escherichia coli|klebsiella|staphylococcus|enterococcus|pseudomonas|proteus)\b/.test(cn)){
    currentCulture.raw.push(line);
    if(/negativ|sin crecimiento|esteril/.test(cn))currentCulture.status='negativo';
    if(/positiv|aislamient|se aisla|identificacion/.test(cn))currentCulture.status='positivo';
    const org=line.match(/(?:microorganismo|germen|aislamiento(?: de)?|identificaci[oó]n|positivo(?:s)?\s*(?::|para)?)(?:\s*:\s*|\s+)([A-ZÁÉÍÓÚa-záéíóú]+\s+[a-z][\w.-]+)/i)||line.match(/^\s*((?:Escherichia|Klebsiella|Staphylococcus|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida)\s+[a-z][\w.-]+)/i);
    if(org&&!/^(?:cultivo|positivo|negativo)/i.test(org[1])){const organism=org[1].trim();if(currentCulture.organism&&clean(currentCulture.organism)!==clean(organism))currentCulture.ambiguous=true;else currentCulture.organism=organism;currentCulture.status='positivo';}
    if(/\bblee\b|carbapenemasa|resistencia inducible|contaminad/.test(cn))currentCulture.comments.push(line.trim());
    continue;
   }
   currentCulture=null;
  }
  const gn=clean(line),hdr=isHeader(gn);
  // Cocientes lipídicos del laboratorio: no confundir con el colesterol medido. Se guardan
  // aparte y solo se usan si faltan los valores con los que se calculan (ver el final).
  {
   const ratio=gn.match(/^(?:indice\s+|cociente\s+|relacion\s+)?(?:colesterol\s+(total|ldl)|(ldl))\s*\/\s*(?:colesterol\s+)?hdl\b/);
   if(ratio){
    const total=ratio[1]==='total',val=extractValue(gn.slice(ratio[0].length));
    if(val&&!val.columns){delete val.previous;lipidRatios.push({key:total?'ratio_ct_hdl':'ratio_ldl_hdl',name:total?'Colesterol total/HDL':'LDL/HDL',short:total?'colesterol total/HDL':'LDL/HDL',section:'lipidico',...val,unit:'',line});}
    continue;
   }
   if(/^(?:indice\s+colesterol\s+(?:total|ldl)\s*\/|colesterol\s+ldl\s*\/)/.test(gn))continue;
  }
  // «Sedimento urinario: De 11 a 20 leucocitos/campo, Moderada bacteriuria, …» (texto del laboratorio, sin interpretar).
  {const sm=line.match(/^\s*sedimento(?:\s+urinario)?\s*:\s*(.+)$/i);if(sm&&!/^\s*$/.test(sm[1])){const txt=sm[1].replace(/\s*\.\s*$/,'').split(/\s*,\s*/).map(x=>isCastLine(x)?castText(x):/^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(x)?x.charAt(0).toLowerCase()+x.slice(1):x).join(', ');items.push({key:'sedimento_'+items.length,name:'Sedimento urinario',short:'sedimento',section:'orina_sistema',num:NaN,raw:txt,unit:'',range:null,abnormal:null,line,qualitative:true});sectionHint='orina';continue;}}
  // Cilindros en su propia línea: texto del laboratorio, junto al resto del sedimento. Antes se perdían sin avisar.
  if(isCastLine(line)){
   let full=line.trim();
   if(castContinues(full,lines[lineIndex+1]||''))full+=' '+lines[++lineIndex].trim();
   const prev=items.find(e=>/^sedimento_/.test(e.key)&&!e.historical),txt=castText(full);
   if(prev){prev.raw=prev.raw.replace(/\.$/,'')+', '+txt;prev.line+='; '+full;}
   else items.push({key:'sedimento_'+items.length,name:'Sedimento urinario',short:'sedimento',section:'orina_sistema',num:NaN,raw:txt,unit:'',range:null,abnormal:null,line:full,qualitative:true});
   continue;
  }
  if(sectionHint==='orina'&&/^(?:leucocitos|hemat[ií]es)\s+aislados?$/i.test(gn)){items.push({key:'sedimento_'+items.length,name:'Sedimento urinario',short:'Sedimento',section:'orina_sistema',num:NaN,raw:line.toLowerCase(),unit:'',range:null,abnormal:null,line,qualitative:true});continue;}
  // Reconocer el tipo de muestra antes de consumir la línea como encabezado.
  // Nunca deducir arterial/venosa por los valores analíticos.
  if(/\bgasometria\s+(?:arterial|venosa)\b|\b(?:sangre|muestra)\s+(?:arterial|venosa)\b/.test(gn)){gas.sourceType=/\barterial\b/.test(gn)?'arterial':'venosa';gas.suppliedType=true;seenGas=true;}
  if(hdr){sectionHint=hdr;if(hdr==='orina')urineStrip=!/bioquimica|orina aislada/.test(gn);if(hdr==='gasometria')seenGas=true;pendingAdministrative=false;continue;}
  // Solo fechas de la MUESTRA; no nacimientos, firmas, impresión ni notas históricas.
  const dated=/\b(?:extracci[oó]n|toma de muestra|fecha de realizaci[oó]n)\b/i.test(line)?line.match(DATE_RE):null;
  if(dated)for(const d of dated)dates.add(d);
  if(/gasometria\s+(arterial|venosa)|(?:sangre|muestra)\s+(arterial|venosa)/.test(gn)){
   gas.sourceType=/arterial/.test(gn)?'arterial':'venosa';gas.suppliedType=true;seenGas=true;sectionHint='gasometria';if(/^gasometria\b/.test(gn)||!/[\d]/.test(line))continue;
  }
  if(/^gasometria\b/.test(gn)){seenGas=true;sectionHint='gasometria';continue;}
  if(/^\s*pcr\s+(?:sars|influenza|vrs|cmv|ebv|vih|vhc|vhb|vsr|gripe|covid|coronavirus|metapneumo|rinovirus|adenovirus|parvovirus|herpes|vhs|virus|respiratoria|bacteriana|mycoplasma|mycobacterium|tuberculosis|bordetella|pneumocystis|clostri|legionella|chlamydia)/i.test(gn)){
   const matches=(line.match(/^(.*?)(?:[:=]\s*)(.*?)$/)||line.match(/^(.*?)\s+((?:no\s+)?(?:positiv|negativ|detectad|indetectab)\S*.*)$/i));items.push({key:'other_'+items.length,name:matches?matches[1]:line,short:matches?matches[1]:line,section:'microbiologia',num:NaN,raw:matches?matches[2]:'',unit:'',range:null,abnormal:null,line,qualitative:true});continue;
  }
  // Administrative lines, rejected tests and narrative notes are excluded from the formatted report.
  if(/(?:prueba rechazada|no procede|no se realiza la determinaci[oó]n|no se ha realizado|periodicidad de realizaci[oó]n|objetivo terap[eé]utico|indicador erc|resultado no disponible|muestra insuficiente|recomendaciones de gu[ií]as cl[ií]nicas)/i.test(gn)||/^\s*(?:al existir|la periodicidad|en un periodo|moderado rcv|muy alto rcv)/.test(gn)){
   skipped.push({line,reason:/prueba rechazada|no procede|no se ha realizado|no se realiza|muestra insuficiente/.test(gn)?'Prueba no realizada o sin resultado':'Texto administrativo / comentario del laboratorio'});continue;
  }
  if(/^\s*(?:fecha|paciente|solicitante|peticion|petici[oó]n|numero|n[uú]mero|laboratorio|hospital|muestra|sexo|edad|unidad|identificador|secci[oó]n|observaciones|comentarios generales)\b/i.test(gn)||/^[\-=_\s]+$/.test(line)||/^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{4}$/.test(line)){skipped.push({line,reason:'Cabecera o metadato'});continue;}
  // «Patrón: moteado» en su propia línea: va con los ANA.
  {
   const pt=line.match(/^\s*patr[oó]n(?:\s+(?:de\s+)?(?:los\s+)?(?:ana|fluorescencia|ifi|nuclear|antinuclear))?\s*:?\s+([a-záéíóúñ][^\d]{4,60})$/i),ana=pt&&[...items].reverse().find(e=>e.key==='ana'&&!e.historical);
   if(ana&&anaPattern(pt[1]).length&&!/patr[oó]n/i.test(ana.raw)){ana.raw+=' patrón '+pt[1].trim().replace(/\.$/,'').toLowerCase();continue;}
  }
  {
   const a=matchEntry(line);
   if(a&&a.section==='autoinmunidad'){const v=autoValue(a,line);if(v){items.push({...v,key:a.key,section:'autoinmunidad',line});continue;}}
  }
  if(!MAS_KEYS.has(matchEntry(line)?.key||'')&&matchEntry(line)?.key!=='folato'&&matchEntry(line)?.key!=='urato'&&/^(?:rpr|vdrl|sifilis|treponema|toxoplasma|rubeola|sarampion|parotiditis|varicela|cmv|citomegalovirus|epstein|veb|ebv|vh[abce]|hepatitis|rosa de bengala|brucella|quantiferon|igra|paul.?bunnell|monotest|mononucleosis|borrelia|coxiella|rickettsia|leishmania|strongyloides|htlv)\b.*\b(?:positiv|negativ|reactiv|detectad|indeterminad|pendiente)|^(?:serologia|serolog[ií]a|antigeno|ant[ií]geno|pcr viral|pcr de|anticuerpos|ac\.|anti-|vih|hbsag|vhc|anti-hbc|anti-hbs|anti-hcv)/i.test(gn)||sectionHint==='serologias'){
   const isSerology=sectionHint==='serologias'||!/^(?:serologia|serolog[ií]a|antigeno|ant[ií]geno|pcr viral|pcr de|anticuerpos|ac\.|anti-|vih|hbsag|vhc)/i.test(gn)||/^(?:ac\.?\s*)?anti-?\s?(?:vh[abcde]|vih|h[abci]v|hb[sce]|cmv|vca|ebna|treponema|toxoplasma)\b/.test(gn)||/^(?:serologia|serolog[ií]a|ant[ií]geno|antigeno|anticuerpos|ac\.|vih|hbsag|vhc|anti-hbc|anti-hbs|anti-hcv)/i.test(gn);
   const section=/^pcr (?:viral|de)/i.test(gn)?'microbiologia':isSerology?'serologias':'autoinmunidad';
   const sr=serologyResult(line);
   // «Anti-HBs 120 mUI/mL»: título sin «positivo».
   const titer=sr?null:line.match(/^\s*((?:ac\S*\s+)?anti-?\s?hbs(?:\s*\(?ag\)?)?)[\s:]+([<>]?\s*\d[\d.,]*\s*m?[UI]+\s*\/\s*m?L)/i);
   if(titer){items.push({key:'other_'+items.length,name:titer[1].trim(),short:titer[1].trim(),section:'serologias',num:NaN,raw:titer[2].trim(),unit:'',range:null,abnormal:null,line,qualitative:true});continue;}
   if(sr)items.push({key:'other_'+items.length,name:sr.name,short:sr.name,section,num:NaN,raw:sr.raw,unit:'',range:null,abnormal:null,line,qualitative:true});
   else if(/\b(?:pendiente|positivo|negativo|reactivo|detectado|indeterminado)\b/i.test(line)&&/^(?:anticuerpos|ac\.|ant[ií]geno|anti-|vih)/i.test(gn))unrecognized.push({line,reason:'Serología con resultado ambiguo; verificar'});
   // Comentarios de técnica o ensayos anulados nunca pasan a revisión.
   continue;
  }
  let normalized=normalizeSESLine(line);
  let mapped=matchEntry(normalized.line);
  // Albúmina y globulinas en %, sin el título «Proteinograma» delante.
  if(!fluidCtx&&sectionHint!=='orina'&&!/\b(?:orina|urinari[ao])\b/.test(gn)){const fr=proteinFraction(normalized.line,false);if(fr){items.push(fr);continue;}}
  if(mapped&&fluidCtx&&MONO_KEYS.has(mapped.key)){unrecognized.push({line:'[Determinación de líquido no catalogada]',reason:fluidCtx.title+': comprobar en el informe de origen'});continue;}
  if(mapped){
   const tail=normalized.line.slice(mapped.alias.length).replace(/^[\s:=–—]+/,'').replace(/^(?:orina|urinari[oa])\s+/i,'');
   let tailValue=tail;
   if(DRUG_KEYS.has(mapped.key)){const {moment,rest}=drugMoment(tail);if(moment){mapped={...mapped,name:mapped.name+' ('+moment+')',short:mapped.short+' '+moment};tailValue=rest;}}
   let val=explicitPending(tail)?{num:NaN,raw:'PENDIENTE',unit:'',range:null,abnormal:null,qualitative:true}:numericOrQualitative(tailValue);
   // «Hb previa 9,5», «creatinina basal 1,1»: no es el resultado de hoy.
   if(/^\s*(?:previ[oa]s?|anterior|habitual|de hace)\b/i.test(tail)||mapped.key==='creatinina'&&/^\s*basal\b/i.test(tail)){skipped.push({line,reason:'Resultado anterior, no incluido'});continue;}
   if(!val){unrecognized.push({line,reason:'Determinación reconocida, valor no identificado'});continue;}
   // «Creatinina-1,2»: el guion separa el nombre del valor; solo el exceso de bases puede ser negativo.
   if(val.num<0&&!/^be/.test(mapped.key)){val.num=-val.num;val.raw=val.raw.replace(/^-\s*/,'');if(val.range)val.abnormal=val.num<val.range.low?'low':val.num>val.range.high?'high':'normal';}
   if(['leucocitos','neutro','linfo','mono','eos','baso','plaquetas','retic','retic_abs'].includes(mapped.key))val.unit=cellUnit(val.unit||'');
   // Cifras detrás del resultado, en la misma línea, que no son de una prueba conocida.
   if(val.rest){if(/\d/.test(val.rest)&&!/^\s*(?:sin|igual|estable|similar|previ|desde|en\s)/i.test(val.rest))unrecognized.push({line:'[Detrás de '+mapped.name+']',reason:'Hay más cifras en esa línea que no se han leído: comprobar en el original'});delete val.rest;}
   // «Filtrado glomerular < 60 durante más de 3 meses»: explicación del laboratorio.
   if(mapped.key==='fg'&&/^(?:entre|menor|mayor|inferior|superior|si|de)\b|\b(?:meses|estadio|persist)/i.test(tail)&&!/^[<>]?\s*\d[\d.,]*\s*m[lL]/.test(tail)){skipped.push({line,reason:'Texto del laboratorio sobre el filtrado, no resultado'});continue;}
   // «<175 en ayunas» es un umbral de referencia de triglicéridos, NO un resultado.
   // Si hay una cifra real (ej. 210 mg/dL) mantenemos la medición y retiramos
   // exclusivamente la anotación de referencia de su campo de unidades.
   if(mapped.key==='tg'){
    if(/^\s*[<>≤≥]\s*175\b(?:\s*mg\s*\/\s*dL)?(?:\s*en\s*ayunas)?\s*$/i.test(tail)){
     skipped.push({line,reason:'Umbral de referencia de triglicéridos, no resultado del paciente'});
     continue;
    }
    val.unit=String(val.unit||'').replace(/\s*(?:\(?\s*(?:ref(?:erencia)?\s*:?\s*)?[<>≤≥]\s*175\s*(?:mg\s*\/\s*dL)?\s*(?:en\s*ayunas)?\s*\)?)\s*$/i,'').trim();
    // La anotación 'en ayunas' acompaña al umbral del laboratorio, no a la unidad del resultado.
    val.unit=val.unit.replace(/\s+en\s+ayunas\s*$/i,'').trim();
   }
   // La HbA1c se informa solo en % (NGSP): la misma cifra en mmol/mol (IFCC) se descarta.
   if(mapped.key==='hba1c'&&(/mmol\s*\/\s*mol/i.test(line)||/\bifcc\b/i.test(line)&&val.unit!=='%')){
    skipped.push({line,reason:'HbA1c en mmol/mol: se informa solo en %'});continue;
   }
   if(COMMENTED_KEYS.has(mapped.key)&&!val.qualitative&&isThresholdComment(tail,val)){
    skipped.push({line,reason:'Umbral u objetivo del laboratorio, no resultado del paciente'});continue;
   }
   // Dosis de un tratamiento o antibiograma suelto: no es un nivel en sangre.
   if(DRUG_KEYS.has(mapped.key)&&!val.qualitative&&!(val.unit?isLevelUnit(val.unit):val.range||sectionHint==='farmacos')){
    unrecognized.push({line:mapped.name,reason:'Fármaco sin unidad de concentración: no se ha tomado como nivel en sangre'});continue;
   }
   let key=mapped.key,section=mapped.section;
   if(key==='neutro'||key==='linfo'||key==='retic'){
    if(key==='retic'&&/\b(?:abs|absolutos?)\b/i.test(line))key='retic_abs';
    if((key==='neutro'||key==='linfo')&&!val.unit&&line.includes('%'))val.unit='%';
   }
   if(sectionHint==='orina'||/\b(?:en orina|orina|urinari[ao]s?)\b/i.test(line)||/\/\s*24\s*h/i.test(val.unit)){
     const day=/\/\s*24\s*h/i.test(val.unit);if(day&&key==='proteinas'){key='prot_orina';mapped={...mapped,name:'Proteínas totales en orina',short:'proteínas totales'};}
     // Proteínas en orina: cociente con creatinina y proteínas totales (bioquímica) aparte de la tira.
     if(key==='proteinas'&&/\/\s*creatinina|creatinina/i.test(gn.split(/\s{2,}|\d/)[0])){key='upcr';mapped={...mapped,name:'Cociente proteínas/creatinina en orina',short:'proteínas/creatinina'};}
     else if(key==='proteinas'&&/totales/i.test(gn.split(/\s{2,}|\d/)[0])){key='prot_orina';mapped={...mapped,name:'Proteínas totales en orina',short:'proteínas totales'};}
     if(key==='upcr'||key==='prot_orina'){section='orina_bioq';}
     else if(key==='uacr'){section='orina_bioq';}
     else if(MAS_KEYS.has(key)&&/orina|urinari/i.test(line)){section='orina_bioq';key+='_orina';mapped={...mapped,name:mapped.name+' en orina'};}
     else if(['sodio_creat_orina','potasio_creat_orina','bun_creat_orina'].includes(key)){section='orina_bioq';}
     else if(['creatinina','urea','albumina','sodio','potasio','cloro','calcio','magnesio','fosforo','zinc','cobre','selenio','plomo','glucosa','osmol'].includes(key)){
       section='orina_bioq';key=key+'_orina';
     }else if(['ph','hematíes','leucocitos','glucosa','proteinas','bili_total','nitrito_orina','cetonas_orina','urobilinogeno_orina'].includes(key)||['leuc_orina','hem_orina','proteinuria','densidad'].includes(key)){
       section='orina_sistema';urineStrip=true;if(key==='ph')key='ph_orina';if(key==='hematíes')key='hematíes_orina';if(key==='leucocitos')key='leucocitos_orina';if(key==='bili_total'){key='bili_orina';mapped={...mapped,name:'Bilirrubina en orina',short:'bilirrubina'};};
     }
   }
   // El catálogo local puede asignar IDs genéricos a analitos urinarios.
   // Canonizar los utilizados por FeNa/FeUrea y los iones sin inferir otras muestras.
   if(section==='orina_bioq'&&key.startsWith('catalogo_')){
    const label=clean(mapped.name);
    if(/^sodio (?:en )?orina$/.test(label))key='sodio_orina';
    else if(/^creatinina (?:en )?orina$/.test(label))key='creatinina_orina';
    else if(/^urea (?:en )?orina$/.test(label))key='urea_orina';
    else{const ion=label.match(/^(potasio|cloro|calcio|magnesio|fosforo) (?:en )?orina$/);if(ion)key=ion[1]+'_orina';}
   }
   if(key==='uacr')section='orina_bioq';
   // Glucosa de la tira (sistemático): aparte de la glucosa medida en la bioquímica de orina.
   if(key==='glucosa_orina'&&(urineStrip||val.qualitative&&!explicitPending(val.raw)))section='orina_sistema';
   if((key==='ph'||key==='hco3'||key==='pco2'||key==='po2')&&sectionHint==='gasometria'){section='gasometria';seenGas=true;}
   if(key==='calcio'&&/calcio corregido/i.test(line)){key='calcio_corr';}
   if(section==='gasometria')seenGas=true;
   if(key==='apob'&&/\bg\/L\b/i.test(val.unit)&&val.num>10){unrecognized.push({line,reason:'Unidad de Apo-B potencialmente discordante con el valor: comprobar en el informe original, no se ha convertido'});}
   if(['leucocitos','neutro','linfo','mono','eos','baso','plaquetas','retic_abs'].includes(key)&&/(?:\/mm3|\/mm³|\/ul|\/µl)/i.test(val.unit)&&!/10\s*\^?\s*[39]|10[³⁹]|10e[39]/i.test(val.unit)&&/^[+-]?\d{1,3}\.\d{3}$/.test(val.raw))val.num=Number(val.raw.replace('.',''));
   if(val.columns){unrecognized.push({line,reason:'Varios resultados en la misma fila (¿columnas de varias fechas?): copia solo la columna que quieras'});continue;}
   if(val.previous){skipped.push({line,reason:'Resultado anterior ('+val.previous+') no incluido'});delete val.previous;}
   if(resolveThousands(key,val)==='ambiguous'){unrecognized.push({line,reason:'Cifra ambigua ('+val.raw+'): puede ser decimal o miles; comprueba el informe original'});continue;}
   const odd=implausible(key,val);
   if(odd){unrecognized.push({line,reason:odd});continue;}
   items.push({key,name:mapped.name,short:mapped.short,section,...val,line});continue;
  }
  // Las determinaciones no catalogadas también pueden estar realmente pendientes.
  const pend=line.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][\p{L}\p{N} .()\/+\-]{3,100}?)\s+(?:PENDIENTE|En estudio|En proceso)\s*$/iu);
  if(pend&&!ADMIN_LINE.test(clean(pend[1]))){items.push({key:'other_'+items.length,name:pend[1].trim(),short:pend[1].trim(),section:sectionHint||'otros',num:NaN,raw:'PENDIENTE',unit:'',range:null,abnormal:null,line,qualitative:true});continue;}
  if(/(?:sin valor|sin resultado|no detectado)/i.test(gn)){skipped.push({line,reason:'Sin valor numérico informado'});continue;}
  // Determinaciones no incluidas en el diccionario: reconocer solo filas con
  // nombre, valor Y unidad explícitos. No adivinar cifras de texto administrativo.
  const generic=line.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9()\/+.\- ]{3,85}?)\s+([<>]?\s*-?\d+(?:[.,]\d+)?)\s+([A-Za-zµμ%°][A-Za-zµμ%°0-9^\/\-]*)(?:\s+\([^()]{3,40}\))?$/);
  if(generic&&!/\b(?:fecha|firma|peticion|diagnostico|referencia|pagina|página)\b/i.test(generic[1])){
   const result=extractValue(line.slice(generic[1].length).trim());
   if(result&&result.unit){unrecognized.push(LAB_UNIT.test(result.unit)&&!PERSONAL_LINE.test(generic[1])&&!ADMIN_LINE.test(clean(generic[1]))?{line:generic[1].trim(),reason:'Prueba que no está en el catálogo: su valor no entra en el informe; añádelo a mano si lo necesitas'}:{line:'[Determinación no catalogada]',reason:'Valor no incorporado automáticamente por protección frente a datos identificativos'});continue;}
  }
  if(/\d+\s*(?:mg\/dL|g\/dL|mmol\/L|UI\/L|µg\/dL|ng\/mL|uUI\/mL|%)\b/i.test(line) && !ADMIN_LINE.test(gn))unrecognized.push({line:'[Determinación no catalogada]',reason:'Comprobar en el informe de origen; el texto no se reproduce para proteger datos identificativos'});
  // «T3 80 ng/dL», «Anion gap 18»: fila corta «nombre cifra» que no se conoce. Se avisa; antes se perdía sin decirlo.
  else if(!ADMIN_LINE.test(gn)&&/^[a-zñ][a-zñ0-9 .+()\/-]{0,28}?[\s:=]+[<>]?\d{1,5}(?:[.,]\d+)?(?:\s*(?:%|[a-zµ]{0,6}\s*\/\s*[a-z0-9]{1,6}))?$/.test(gn)&&!/\d\/\d{1,2}(?:\/|\s|$)|\b(?:hora|parametro|pagina|informe|registro|codigo|habitacion|cama|box|planta|telefono|dia|ano|anos|dias|meses|horas|estadio|fase|grado)\b/.test(gn))unrecognized.push({line:'[Determinación no catalogada]',reason:'Comprobar en el informe de origen; el texto no se reproduce para proteger datos identificativos'});
  else skipped.push({line:'Comentario o encabezado',reason:'Texto no analítico excluido'});
 }
 if(proteinTotal&&!items.some(e=>e.key==='proteinas'&&e.section==='bioquimica'))items.push(proteinTotal);
 // En un mismo bloque de coagulación con numerosas determinaciones anuladas y
 // constancia de muestra coagulada, un TP ratio aislado como «Pendiente» es
 // incoherente. Se excluye del informe, SIN transformarlo en un resultado anulado.
 // Si hay cualquier resultado numérico de coagulación, no asumimos invalidez global.
 if(coagAnnulledCount>=3&&/muestra\s+coagulada/i.test(text)&&
    !items.some(e=>e.section==='coagulacion'&&Number.isFinite(e.num))){
  for(let i=items.length-1;i>=0;i--){
   const e=items[i];
   if(e.section==='coagulacion'&&e.raw==='PENDIENTE'){
    skipped.push({line:'Determinación pendiente en serie de coagulación anulada',reason:'Muestra coagulada: estado no confirmable; resultado omitido'});
    items.splice(i,1);
   }
  }
 }
 // Cociente del laboratorio: solo si no se puede calcular con los valores del propio informe.
 for(const e of lipidRatios){const has=(k: string)=>items.some(x=>x.key===k&&Number.isFinite(x.num));if(!(has('col_hdl')&&has(e.key==='ratio_ct_hdl'?'col_total':'col_ldl')))items.push(e);}
 if(gas.comment){gas.sourceType='';gas.suppliedType=false;}
 hemolysisOf(items.filter(e=>hemolysedLines.has(e.line)).map(e=>e.section),issues);
 return{items,cultures,unrecognized,skipped,dates:[...dates],multipleDates:dates.size>1,gas,seenGas,texts,personal,issues};
}
