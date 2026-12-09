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
export const DRUGS_MICRO=new Set(('ceftarolina imipenem oxacilina tobramicina gentamicina cotrimoxazol vancomicina teicoplanina linezolid daptomicina clindamicina eritromicina fosfomicina tetraciclina ciprofloxacina levofloxacina ampicilina penicilina mupirocina rifampicina delafloxacino meropenem ceftriaxona amoxicilina cefuroxima cefepima piperacilina/tazobactam azitromicina tigeciclina cefoxitina ertapenem amikacina cefotaxima ceftazidima cefepima ciprofloxacino levofloxacino nitrofurantoina').split(' '));
export function microDrugName(raw){let d=clean(raw).replace(/\s*\(eucast\)/g,'').replace(/cefepime/g,'cefepima').replace(/ciprofloxacina/g,'ciprofloxacino').replace(/levofloxacina/g,'levofloxacino').replace(/^a\.?\s*fusidico$/,'acido fusidico').replace(/[^a-z/ ]/g,'').trim();return DRUGS_MICRO.has(d)||['acido fusidico','amoxicilina/clavulanico','cefuroxima axetil'].includes(d)?d:'';}
export function microAdd(c,drug,status){if(!drug)return;for(const k of ['S','I','R'])if(c.sens[k].some(v=>clean(v)===clean(drug))){if(k!==status)c.ambiguous=true;return;}
 c.sens[status].push(drug);}
export function microOrganism(line){const m=line.match(/^\s*(?:\d+\s+)?((?:Staphylococcus|Escherichia|Klebsiella|Enterococcus|Pseudomonas|Proteus|Enterobacter|Streptococcus|Serratia|Citrobacter|Candida|Corynebacterium|Acinetobacter|Morganella|Providencia)\s+[a-z][\w.-]+)/i);return m?m[1].trim().replace(/urealiticum/i,'urealyticum'):'';}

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
