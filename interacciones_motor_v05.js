/* Motor de coincidencias DOCUMENTALES v0.7. No es un detector clínico validado.
   Cruce exclusivamente local. Nunca convierte borradores en alertas asistenciales.
   Desde el 26/12/2026 toda la base está en interacciones_grupos.js (grupos de riesgo y
   reglas concretas con «=»); la antigua base por parejas se migró y se retiró. */
'use strict';
(function(root){
const base=root.PCInteractionGroups;
const clean=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const normAlias=x=>clean(x).replace(/[^a-z0-9\/ ]/g,' ').replace(/\s+/g,' ').trim();
const catalogue=new Map();
const aliases=[];
if(base){
 for(const drug of base.catalogo()){
  const id=clean(drug.id);
  catalogue.set(id,{id:drug.id,nombre:drug.nombre,familias:drug.familias,alias:drug.alias});
  for(const name of [drug.id,drug.nombre,...(drug.alias||[])]){
   if(!name||name.trim().length<3)continue;
   const al=normAlias(name);
   if(!aliases.some(x=>x.alias===al))aliases.push({alias:al,id});
  }
 }
}
aliases.sort((a,b)=>b.alias.length-a.alias.length);
const combos=(base?base.COMBINACIONES:[]).map(c=>({id:clean(c.id),marca:c.marca,aliases:[c.marca,...(c.alias||[])].map(normAlias),components:c.componentes.map(clean)}));
// Sólo reconocemos nombres en el comienzo de cada ficha, nunca subcadenas arbitrarias.
function startsAs(text,term){return text===term||(text.startsWith(term)&&/^[ \(\[0-9\/.,;:-]/.test(text.slice(term.length)));}
function findCombo(item){const raw=normAlias(item.rawName||item.name||'');const key=normAlias(item.drugKey||'');
 return combos.find(c=>c.aliases.some(a=>a&&startsAs(raw,a))||c.components.join('/')===key)||null;
}
function ingredientsFor(item){if(item.kind!=='drug')return {ingredientIds:[],combo:null,uncertain:true};
 if(item.components?.length>1){const resolved=item.components.map(c=>{const k=normAlias(c).replace(/^insulina .*/,'insulina');return Array.from(catalogue.keys()).find(id=>normAlias(id)===k)||aliases.find(a=>a.alias===k)?.id;});return {ingredientIds:resolved.filter(Boolean),combo:item.components.join('/'),uncertain:resolved.some(x=>!x)||item.identificationComplete===false};}
 const combo=findCombo(item);
 if(combo)return {ingredientIds:combo.components.filter(id=>catalogue.has(id)),combo:combo.id,uncertain:combo.components.some(id=>!catalogue.has(id))};
 // Todas las insulinas comparten reglas: «insulina lispro bifásica», «insulina NPH»…
 const k=normAlias(item.drugKey||'').replace(/^insulina .*/,'insulina');
 let id=Array.from(catalogue.keys()).find(i=>normAlias(i)===k);
 if(!id){const raw=normAlias(item.rawName||'');const found=aliases.find(x=>startsAs(raw.replace(/^(?:cronico|agudo) /,''),x.alias));if(found)id=found.id;}
 // Las combinaciones no verificadas no se expanden por coincidencia de palabras.
 return {ingredientIds:id?[id]:[],combo:null,uncertain:!id};
}
function entriesFor(items){return items.filter(i=>i.kind!=='drug'?false:true).map(item=>({item, ...ingredientsFor(item)}));}
const priority={contraindicacion:0,interaccion_clinicamente_relevante:1,precaucion_monitorizacion:2,informacion:3};
const labels={contraindicacion:'Contraindicación',interaccion_clinicamente_relevante:'Interacción clínicamente relevante',precaucion_monitorizacion:'Precaución / monitorización',informacion:'Información'};
function analyze(items){
 const entries=entriesFor(items);
 const matched=base?base.analizar(entries):[];
 matched.sort((x,y)=>(priority[x.rule.categoria]??10)-(priority[y.rule.categoria]??10)||x.rule.id.localeCompare(y.rule.id));
 const unknown=entries.filter(x=>!x.ingredientIds.length||x.uncertain).map(x=>x.item);
 const combosIdentified=entries.filter(x=>x.combo).map(x=>({name:x.item.rawName,combo:x.combo,components:x.ingredientIds}));
 return {matched,withheld:[],unknown,combosIdentified,recognized:entries.length-unknown.length,total:entries.length,
  baseRules:base?base.REGLAS.length:0,baseDrugs:catalogue.size};
}
const api={analyze,ingredientsFor,entriesFor,labels,priority,version:'0.7.0',groups:!!base};
root.DocumentalInteractionEngine=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
