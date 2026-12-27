import type {Culture} from './tipos';
import {ADMIN_LINE} from './filas';
import {historicalLabel} from './informe';
import {DATE_RE, clean} from './texto';

export function emptyCulture(name: string,line: string): Culture{const date=(line.match(DATE_RE)||[])[0]||'';return{name:name.replace(/\s+/g,' ').trim(),date,status:'',organism:'',ambiguous:false,sens:{S:[],I:[],R:[]},comments:[],raw:[line]};}
export function splitDrugList(str){let depth=0,start=0,out=[];for(let i=0;i<str.length;i++){const c=str[i];if(c==='(')depth++;if(c===')')depth=Math.max(0,depth-1);if((c===','||c===';')&&depth===0){out.push(str.slice(start,i).trim());start=i+1;}}out.push(str.slice(start).trim());return out.filter(Boolean);}
export function addSusceptibility(culture,line){let keyMatch=line.match(/^\s*([SIR])\s*[:：]\s*(.+)$/i);if(keyMatch){const key=keyMatch[1].toUpperCase();for(const part of splitDrugList(keyMatch[2])){const p=part.trim();if(p&&!culture.sens[key].includes(p))culture.sens[key].push(p);}return true;}
 keyMatch=line.match(/^(.{3,50}?)\s*(?:\||\t|\s{2,}|\s+\()\s*([SIR])\)?\s*(?:\||\t|\s+|$)(.*)$/i);
 if(keyMatch){const name=keyMatch[1].trim().replace(/\s+$/,'');const key=keyMatch[2].toUpperCase();const rest=keyMatch[3].trim();if(/^(?:escherichia|klebsiella|staphylo|enterococcus|proteus|pseudomonas)/i.test(name))return false;
 let data=name;const mic=rest.match(/(?:CMI|MIC)\s*[:=]?\s*([<>≤≥]?\s*[\d.,]+\s*(?:mg\/L|mg\/l)?)/i);if(mic)data+=' (CMI '+mic[1].trim()+')';if(!culture.sens[key].includes(data))culture.sens[key].push(data);return true;
 }
 return false;
}
export const DRUGS_MICRO=new Set(('ceftarolina imipenem oxacilina tobramicina gentamicina cotrimoxazol vancomicina teicoplanina linezolid daptomicina clindamicina eritromicina fosfomicina tetraciclina ciprofloxacina levofloxacina ampicilina penicilina mupirocina rifampicina delafloxacino meropenem ceftriaxona amoxicilina cefuroxima cefepima piperacilina/tazobactam azitromicina tigeciclina cefoxitina ertapenem amikacina cefotaxima ceftazidima cefepima ciprofloxacino levofloxacino nitrofurantoina cefazolina cefalotina cefixima cefiderocol cloxacilina meticilina ampicilina/sulbactam piperacilina ceftazidima/avibactam ceftolozano/tazobactam aztreonam colistina minociclina doxiciclina moxifloxacino norfloxacino metronidazol trimetoprim trimetoprim/sulfametoxazol estreptomicina cloranfenicol dalbavancina tedizolid fluconazol voriconazol posaconazol isavuconazol caspofungina micafungina anidulafungina anfotericina').split(' '));
export function microDrugName(raw){let d=clean(raw).replace(/\s*[-/+]\s*(?:(?:ac\.?|acido)\s*)?(clavulanico|tazobactam|sulbactam|avibactam|sulfametoxazol)\b/,'/$1').replace(/^penicilina [gv]\b/,'penicilina').replace(/^anfotericina b\b/,'anfotericina').replace(/\s*\(eucast\)/g,'').replace(/cefepime/g,'cefepima').replace(/ciprofloxacina/g,'ciprofloxacino').replace(/levofloxacina/g,'levofloxacino').replace(/^a\.?\s*fusidico$/,'acido fusidico').replace(/[^a-z/ ]/g,'').trim();return DRUGS_MICRO.has(d)||['acido fusidico','amoxicilina/clavulanico','cefuroxima axetil'].includes(d)?d:'';}
export function microAdd(c,drug,status){if(!drug)return;for(const k of ['S','I','R'])if(c.sens[k].some(v=>clean(v)===clean(drug))){if(k!==status)c.ambiguous=true;return;}
 c.sens[status].push(drug);}
export function microOrganism(line){const m=line.match(/^\s*(?:\d+\s+)?((?:Staphylococcus|Escherichia|Klebsiella|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida|Corynebacterium|Acinetobacter|Morganella|Providencia)\s+[a-z][\w.-]+)/i);return m?m[1].trim().replace(/urealiticum/i,'urealyticum'):'';}


/* ---------- Hemocultivos: germen y antibiograma ---------- */

const GENUS='Staphylococcus|Escherichia|Klebsiella|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida|Corynebacterium|Acinetobacter|Morganella|Providencia|Bacteroides|Clostridium|Clostridioides|Haemophilus|Listeria|Salmonella|Campylobacter|Neisseria|Stenotrophomonas|Burkholderia|Bacillus|Cutibacterium|Propionibacterium|Micrococcus|Aeromonas|Achromobacter|Raoultella|Hafnia|Pantoea|Shigella|Nakaseomyces|Pichia|Cryptococcus|Aspergillus|Fusarium|Fusobacterium|Prevotella|Parvimonas|Peptostreptococcus|Finegoldia|Gemella|Abiotrophia|Granulicatella|Aerococcus|Lactobacillus|Kocuria|Rothia|Moraxella|Pasteurella|Brucella|Kingella|Eikenella|Aggregatibacter|Cardiobacterium|Capnocytophaga|Mycobacterium|Nocardia|Actinomyces|Yersinia|Vibrio';
const ORGANISM=new RegExp('\\b((?:'+GENUS+')(?:\\s+(?:coagulasa\\s+negativ[oa]|del\\s+grupo\\s+[a-z]+|grupo\\s+[a-z]+|complejo\\s+[a-z]+|spp?\\b\\.?|(?!(?:sensible|resistente|positiv|negativ|en|y|de|del|con|sin|productor)\\b)[a-z][a-z-]{3,})(?:\\s+(?:subsp\\.?|complex|cpx)(?:\\s+[a-z]+)?)?)?)','ig');
// «S. aureus», «E. coli»: solo detrás de «se aísla», «crece», «positivo para»…
const SHORT_ORGANISM=/(?:[Aa][ií]slan?|[Cc]recen?|[Cc]recimiento(?:\s+de)?|[Aa]islamiento(?:\s+de)?|[Ii]dentificaci[oó]n|[Mm]icroorganismo|[Gg]ermen|[Pp]ositivos?(?:\s+(?:para|a))?)\s*:?\s*([A-Z]\.\s?[a-z]{4,})/;
const nameCase=(s: string)=>{const t=s.replace(/\s+/g,' ').replace(/[.,;:]+$/,m=>/\bspp?\.$/i.test(s)?m:'').trim();return t.charAt(0).toUpperCase()+t.slice(1).toLowerCase();};
/** Gérmenes nombrados en una línea, en cualquier posición. */
export function organismsIn(line: string): string[]{
 if(/\bno se (?:aislan?|detectan?|observan?)\b|\bausencia de\b|\bsin (?:crecimiento|aislamiento)/.test(clean(line)))return [];
 const found=(line.normalize('NFC').match(ORGANISM)||[]).map(nameCase),short=found.length?null:line.match(SHORT_ORGANISM);
 return [...new Set(short?[short[1].replace(/\.\s?/,'. ')]:found)];
}
/** Positivo, negativo o pendiente. «gramnegativo» y «coagulasa negativo» no hacen negativo un cultivo. */
export function cultureStatus(text: string): string{
 const t=clean(text).replace(/\bgram\s*-?\s*(?:negativ|positiv)[oa]s?/g,'').replace(/(?:coagulasa|oxidasa|catalasa|blee|carbapenemasas?)\s*:?\s*(?:negativ|positiv)[oa]s?/g,'');
 return /pendiente|en estudio|en curso|preliminar/.test(t)&&!/positiv|se aisla/.test(t)?'pendiente':/negativ|sin crecimiento|no (?:se )?(?:observa |detecta )?crec|no se aisla|esteril/.test(t)?'negativo':/positiv|aislamient|se aisla|crecimiento de|\bcrecen?\b/.test(t)?'positivo':'';
}
/** BLEE, carbapenemasa, SARM o posible contaminación, dichos en la misma línea que el germen. */
export function organismComments(line: string): string[]{
 const all=line.match(/\bBLEE\b|betalactamasas? de espectro extendido|carbapenemasas?(?:\s+(?:tipo\s+)?(?:KPC|OXA-?48|NDM|VIM|IMP)\b)?|\bSARM\b|(?:posible |probable )?contaminaci[oó]n|(?:posible |probable )?contaminante/gi)||[];
 return /\b(?:no|sin)\b[^.,;]*(?:blee|carbapenemasa|betalactamasa|contamina)|(?:blee|carbapenemasas?)\s*:?\s*negativ/i.test(line)?[]:[...new Set(all.map(x=>/betalactamasa/i.test(x)?'BLEE':x))];
}
const SIR: Record<string,string>={s:'S',i:'I',r:'R',sensible:'S',susceptible:'S',intermedio:'I','sensible con exposicion incrementada':'I','sensible exposicion incrementada':'I',resistente:'R'};
/** «Oxacilina S», «Vancomicina 1 S», «Vancomicina S CMI 1», «Penicilina Resistente». */
export function drugRow(line: string): {drug: string; key: string}|null{
 const m=clean(line).replace(/^[-•*\s]+/,'').match(/^([a-z][a-z.\/+\- ]{3,40}?)(?:\s*\((?:eucast|clsi)\))?[\s:|]+(?:(?:cmi|mic)\s*[:=]?\s*)?([<>≤≥]?=?\s*\d[\d.,\/]*)?\s*(?:mg\/l|ug\/ml)?[\s|(]*(sensible(?: con)? exposicion incrementada|sensible|susceptible|intermedio|resistente|[sir])\)?[\s|]*(?:\(?(?:(?:cmi|mic)\s*[:=]?\s*)?([<>≤≥]?=?\s*\d[\d.,\/]*)\s*(?:mg\/l|ug\/ml)?\)?)?\s*$/);
 const drug=m&&microDrugName(m[1]);if(!drug)return null;
 const cmi=(m[2]||m[4]||'').replace(/\s/g,'');
 return {drug:drug+(cmi?' (CMI '+cmi+')':''),key:SIR[m[3]]};
}
/** Aísla el nombre propio del cultivo: «HEMOCULTIVO 2» y «Hemocultivo periférico» se distinguen; «HEMOCULTIVO» solo se escribe normal. */
export function bloodCultureName(base: string,rest: string): string{
 const m=clean(rest).match(/^[\s:(\-]*((?:de\s+)?(?:n[ºo°.]*\s*)?[1-9](?!\d|\s*(?:\/|h\b|dias|frasco|de\s+\d))|(?:de |por |extraido de |a traves de )?(?:via |vena |sangre )?(?:periferic[oa]s?|central(?:es)?)|(?:de |del |por |extraido de |a traves de(?:l)? )?(?:cateter(?: venoso)?(?: central)?|port-a-cath|reservorio|picc|hickman)|aerobios?|anaerobios?)(?=$|[\s:),;.\-])/);
 const name=base.charAt(0).toUpperCase()+base.slice(1).toLowerCase();
 return name+(m?' '+m[1].replace(/perifericos?/,x=>x.replace('periferico','periférico')).replace(/periferica/,'periférica').replace(/cateter/,'catéter'):'');
}

export function serologyResult(line){
 const status=/\s+(PENDIENTE|Negativo|Positivo|Reactivo|No\s+reactivo|No\s+detectado|Detectado|Indeterminado)(?=\s|$)/i.exec(line);
 if(!status)return null;
 const name=line.slice(0,status.index).replace(/[\s:=*]+$/,'').trim();
 if(name.length<3||name.length>110||ADMIN_LINE.test(clean(name)))return null;
 let raw=/pendiente/i.test(status[1])?'PENDIENTE':status[1];
 const after=line.slice(status.index+status[0].length).trim();
 if(/^(?:Positivo|Reactivo)$/i.test(status[1])){
  const t=after.match(/^\(\s*[<>]?\s*[-\d.,]+\s*\)(?:\s+(?:UI\/mL|mUI\/mL|U\/mL|IU\/mL))?/i);
  if(t)raw+=' '+t[0].trim().replace(/\s+/g,' ');
 }
 return {name,raw};
}
// Agrupar sólo determinaciones serológicas del mismo agente; IgG siempre antes de IgM.
// Esta normalización es de presentación: el nombre y el resultado originales
// permanecen en los datos analizados para su revisión.
export function serologyParts(items){
 const groups=new Map();
 for(const e of items){
  const n=clean(e.name),ig=/\bigg\b/.test(n)?'IgG':/\bigm\b/.test(n)?'IgM':'';
  let group='',component='',order=25;
  if(/\bvih\b|\bhiv\b/.test(n)){group='VIH';component='Ac. VIH-1/2';order=10;}
  else if(/\bvha\b|hepatitis a/.test(n)){group='VHA';component=ig||'Ac. totales';order=ig==='IgG'?0:ig==='IgM'?10:5;}
  else if(/\bhbs\b|\bhbc\b|\bvhb\b|hepatitis b/.test(n)){
   group='VHB';
   if(/\bhbc\b/.test(n)){component='Ac. anti-HBc';order=10;}
   else if(/\bhbs\b/.test(n)&&/\bantigeno\b|\bag\b|\bhbsag\b/.test(n)){component='Ag HBs';order=0;}
   else if(/\bhbs\b/.test(n)){component='Ac. anti-HBs';order=20;}
   else component=e.name.replace(/^anticuerpos\s+/i,'Ac. ');
  }
  else if(/\bvhc\b|\bhcv\b|hepatitis c/.test(n)){group='VHC';component='Ac. anti-VHC';}
  else if(/citomegalovirus|\bcmv\b/.test(n)){group='Citomegalovirus';component=ig||'Ac.';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/epstein.?barr|\bebv\b/.test(n)){group='Virus Epstein-Barr';component=(ig||'Ac.')+(/capside|\bvca\b/.test(n)?' anti-VCA':'');order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/rubeola/.test(n)){group='Rubéola';component=ig||'Ac.';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/sifilis|syphilis|treponem|\brpr\b/.test(n)){group='Sífilis';component=/\brpr\b/.test(n)?'RPR':ig||'Ac. totales';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/sarampion/.test(n)){group='Sarampión';component=ig||'Ac.';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/parotiditis/.test(n)){group='Parotiditis';component=ig||'Ac.';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else if(/varicela|zoster/.test(n)){group='Varicela';component=ig||'Ac.';order=ig==='IgG'?0:ig==='IgM'?10:20;}
  else {
   const display=e.name.replace(/^anticuerpos\b\s*/i,'Ac. ').replace(/\banticuerpos\b/ig,'Ac.').trim();
   if(ig){group=display.replace(/^Ac\.\s*/i,'').replace(/\bIg[GMA]\b/ig,'').replace(/\s+/g,' ').trim().replace(/[:\-]\s*$/,'');component=ig;order=ig==='IgG'?0:10;}
   else {group=display;component='';}
  }
  const raw=String(e.raw||'').trim();
  // La referencia NEG no es un segundo resultado: se conserva sólo la primera
  // calificación informada en la columna 'Resultado'.
  const value=/^PENDIENTE$/i.test(raw)?'PENDIENTE':raw.replace(/^(Positivo|Negativo|Reactivo|No reactivo|Detectado|No detectado|Indeterminado)\b/i,m=>m.toLowerCase());
  const fragment=(component?component+' ':'')+value+historicalLabel(e);
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push({fragment,order,position:groups.get(group).length});
 }
 return [...groups].map(([group,results])=>group+': '+results.sort((a,b)=>a.order-b.order||a.position-b.position).map(v=>v.fragment).join(', ')+'.');
}
