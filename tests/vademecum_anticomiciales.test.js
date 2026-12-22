'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={window:{}};vm.runInNewContext(read('vademecum_datos.js'),ctx);
const ds=ctx.window.VADE_DRUGS,drug=id=>ds.find(x=>x.id===id);
test('catálogo: IDs únicos y presentaciones locales',()=>{
 assert.equal(new Set(ds.map(d=>d.id)).size,ds.length);
 for(const [id,p] of [['levetiracetam',/500 mg/],['lacosamida',/200 mg\/20 ml/],['fenitoina',/250 mg\/5 ml/],['fenobarbital',/200 mg\/1 ml/],['diazepam',/10 mg\/2 ml/]]){
  assert.match(drug(id).presentation,p);assert.equal(drug(id).reviewed,true);assert.ok(drug(id).preparationDetail);
 }
});
test('estatus: cargas y mantenimiento separados, fuentes ESETT',()=>{
 for(const [id,dose,max,min] of [['valproato',40,'3.000',10],['levetiracetam',60,'4.500',15]]){
 const d=drug(id);assert.ok(d.referenceShort.includes(dose+' mg/kg'));assert.ok(d.referenceShort.includes(max+' mg'));assert.ok(d.referenceShort.includes('en '+min+' min'));assert.match(d.referenceShort,/Mantenimiento/);assert.ok(d.sources.some(s=>s[1].includes('PMC7241415')));
 }
});
test('diluyentes y velocidades de seguridad',()=>{
 assert.match(drug('fenitoina').diluent,/Único diluyente/);
 assert.match(drug('fenitoina').administration,/50 mg\/min/);
 assert.match(drug('fenobarbital').diluent,/Dilución exclusiva/);
 assert.match(drug('fenobarbital').administration,/60 mg\/min/);
 assert.match(drug('diazepam').diluent,/Para inyección IV lenta/);
 assert.match(drug('diazepam').administration,/2–4 min/);
 assert.match(drug('lacosamida').referenceShort,/30–60 min/);
});
test('octreotida pendiente, sin pautas copiables; midazolam IV pendiente de validación local',()=>{
 const d=drug('octreotida');assert.equal(d.reviewed,false);assert.equal(d.doseRows,undefined);assert.equal(d.copyPautas,undefined);
 assert.equal(drug('midazolam').reviewed,false);
});
test('algoritmo accesible desde catálogo, carga inicial y hash, y enlaces a fichas',()=>{
 const app=read('vademecum_app.js'),html=read('vademecum_clinico.html');
 assert.match(html,/href="#estatus-epileptico"/);assert.match(app,/firstId==='estatus-epileptico'\)showStatusProtocol/);
 assert.match(app,/id==='estatus-epileptico'\)showStatusProtocol/);assert.match(app,/STATUS_IDS.has\(id\)/);
 const code=app.slice(app.indexOf('function showStatusProtocol(){'),app.indexOf('function showDiuresisProtocol(){'));
 for(const id of ['valproato','levetiracetam','fenitoina','lacosamida','fenobarbital','diazepam','midazolam'])assert.ok(code.includes("'"+id+"'")&&drug(id));
 assert.match(code,/Refractario · UCI/);assert.match(code,/No automatizar perfusiones anestésicas/);
});
test('midazolam oral: misma fuente de datos para conversión, suma y tabla, sin duplicado',()=>{
 const s=read('equivalencias_v49.js'),c={};vm.runInNewContext(s.slice(s.indexOf('const BENZOS='),s.indexOf('const BENZO_CHARACTERISTICS='))+'\n'+s.slice(s.indexOf('function calcBenzo('),s.indexOf('function renderBz('))+'\nthis.data=BENZOS;this.convert=calcBenzo;',c);
 const m=c.data.find(x=>x.id==='midazolam'),d=c.data.find(x=>x.id==='diazepam');
 assert.equal(c.data.filter(x=>x.id==='midazolam').length,1);assert.deepEqual(Array.from(c.convert(m,d,7.5)),[5,5]);assert.deepEqual(Array.from(c.convert(d,m,5)),[7.5,7.5]);assert.equal(15*5/m.d[0],10);
 assert.doesNotMatch(s,/No incluida en conversión oral/);assert.match(s,/BENZOS.forEach/);assert.match(s,/arr=isOp\?OPIOIDS:BENZOS/);
 assert.match(read('equivalencias.html'),/no aplicar a midazolam IV, IM, SC/);
});
test('versionado offline coherente con HTML',()=>{
 const {listaEnSw}=require('./lista_offline');const offline=new Set(listaEnSw());
 for(const [file,script] of [['vademecum_clinico.html','vademecum_datos.js'],['vademecum_clinico.html','vademecum_app.js'],['equivalencias.html','equivalencias_v49.js']]){
  const refs=[...read(file).matchAll(/\bsrc=["']([^"']+)["']/g)].map(m=>m[1]);
  const ref=refs.find(r=>r.startsWith(script+'?v='));
  assert.ok(ref&&/^\d+$/.test(ref.split('?v=')[1]),file+': versión explícita de '+script);
  assert.ok(offline.has(ref),'Falta en caché offline: '+ref);
 }
});

test('midazolam: dos indicaciones de perfusión separadas, preparaciones coherentes y pauta copiable por celda',()=>{
 const d=drug('midazolam');assert.equal(d.mathInfusion,undefined);assert.equal(d.copyPautas,undefined);assert.equal(d.lightProtection,undefined);
 assert.match(d.presentation,/5 mg\/5 ml/);assert.match(d.presentation,/15 mg\/3 ml/);assert.doesNotMatch(d.presentation,/50 mg\/10/);
 assert.equal(d.infusionReference.indications.length,2);assert.match(d.infusionReference.indications[0].title,/sedación continua/);assert.match(d.infusionReference.indications[1].title,/estatus epiléptico refractario/);
 assert.deepEqual(Array.from(d.infusionReference.preparations,p=>[p.amountMg,p.volumeMl]),[[50,250],[75,115],[50,50],[60,50]]);
 assert.ok(d.infusionReference.preparations.slice(0,2).every(p=>p.label.includes('bomba volumétrica')));assert.ok(d.infusionReference.preparations.slice(2).every(p=>p.label.includes('bomba de jeringa')));assert.ok(d.infusionReference.preparations.every(p=>!p.label.includes('preferida')));assert.match(d.infusionReference.preparations[0].detail,/236 ml/);
 assert.match(d.referenceShort,/endoscopia/);assert.match(d.dosing,/sedación moderada/);assert.doesNotMatch(JSON.stringify(d),/paliativ/i);assert.match(d.administration,/No usar las perfusiones de UCI como pauta para procedimientos breves/);
 assert.match(read('vademecum_app.js'),/Comprobar compatibilidad y estabilidad de la preparación/);
});

test('fentanilo: analgesia procedimental y UCI separadas, preparaciones en microgramos y pauta copiable por celda',()=>{
 const d=drug('fentanilo'),r=d.infusionReference;
 assert.match(d.presentation,/150 µg\/3 ml/);assert.match(d.referenceShort,/0,5–1 µg\/kg/);assert.match(d.referenceShort,/Analgesia para procedimientos/);
 assert.equal(d.reviewed,false);assert.equal(d.mathInfusion,undefined);assert.equal(d.copyPautas,undefined);assert.equal(d.lightProtection,undefined);
 assert.equal(r.amountUnit,'µg');assert.equal(r.antidote,'naloxona');assert.ok(drug(r.antidote));assert.equal(r.indications.length,1);assert.match(r.indications[0].title,/UCI/);
 assert.deepEqual(Array.from(r.preparations,p=>[p.amount,p.volumeMl,p.amount/p.volumeMl]),[[600,100,6],[900,50,18]]);
 assert.match(r.preparations[0].detail,/88 ml/);assert.match(r.preparations[1].detail,/32 ml/);
 assert.match(d.preparationDetail,/5 µg\/ml/);assert.doesNotMatch(JSON.stringify(d),/750 µg/);
 assert.match(read('vademecum_app.js'),/ref.amountUnit\|\|'mg'/);
});

test('ketamina: tres finalidades de perfusión y dosis diferenciadas, sin calculadora de perfusión ni antídoto incorrecto',()=>{
 const d=drug('ketamina'),r=d.infusionReference;
 assert.match(d.presentation,/500 mg\/10 ml/);assert.equal(d.reviewed,false);assert.equal(d.mathInfusion,undefined);assert.equal(d.copyPautas,undefined);assert.equal(d.lightProtection,undefined);assert.equal(r.antidote,null);
 assert.equal(r.indications.length,3);assert.match(r.indications[0].text,/0,1–0,3 mg\/kg\/h/);assert.match(r.indications[0].text,/planta seleccionada/);assert.match(r.indications[1].text,/1–5 mg\/kg\/h/);assert.match(r.indications[2].text,/1–7,5 mg\/kg\/h/);
 assert.deepEqual(Array.from(r.preparations,p=>[p.amountMg,p.volumeMl,p.amountMg/p.volumeMl]),[[500,500,1],[500,250,2],[400,50,8]]);
 assert.ok(r.preparations.slice(0,2).every(p=>p.label.includes('volumétrica')));assert.match(r.preparations[2].label,/jeringa/);assert.match(read('vademecum_app.js'),/ref.antidote===null\?null/);
});


test('etomidato: inducción y cardioversión separadas, sin perfusión ni orden automática',()=>{
 const d=drug('etomidato');assert.equal(d.reviewed,true);assert.match(d.presentation,/20 mg\/10 ml \(2 mg\/ml\)/);
 assert.match(d.referenceShort,/Intubación \(SIR\): 0,3 mg\/kg/);assert.match(d.referenceShort,/Cardioversión eléctrica: 0,1 mg\/kg/);assert.match(d.referenceShort,/0,05 mg\/kg a los 3–5 min/);
 assert.match(d.administration,/sin diluir/);assert.match(d.precautions,/supresión suprarrenal/i);assert.match(d.precautions,/No administrar corticoides sistemáticamente/);assert.match(d.notes,/fuera de la indicación/);
 for(const field of ['infusionReference','mathInfusion','copyPautas','lightProtection'])assert.equal(d[field],undefined);
});

test('bolos: solo medios envases dentro del rango, respetando máximos y dosis exactas',()=>{
 const js=read('vademecum_app.js'),c={};vm.runInNewContext(js.slice(js.indexOf('function computeBolus('),js.indexOf('function createBolusCalculator('))+'\nthis.calc=computeBolus;',c);
 const calc=(w,id,index=0)=>{const b=drug(id).bolusCalc;return c.calc(w,b.rows[index],b.amount,b.volume)};
 const opts=r=>Array.from(r.options,x=>x.containers);
 assert.deepEqual(opts(calc(70,'rocuronio',1)),[1.5]);
 assert.deepEqual(opts(calc(90,'rocuronio',1)),[2]);
 assert.deepEqual(opts(calc(125,'rocuronio',1)),[2.5,3]);
 assert.deepEqual(opts(calc(90,'rocuronio',0)),[]);
 assert.equal(calc(90,'rocuronio',0).minMl,5.4);
 assert.deepEqual(opts(calc(100,'diazepam')),[1]);
 assert.equal(calc(100,'diazepam').max,10);
 assert.equal(calc(90,'valproato').max,3000);
 assert.equal(calc(100,'levetiracetam').max,4500);
 assert.deepEqual(opts(calc(70,'etomidato',1)),[]);
 assert.deepEqual(opts(calc(70,'fentanilo',0)),[]);
 assert.equal(calc(0,'rocuronio'),null);
 for(const d of ds.filter(x=>x.bolusCalc))for(const row of d.bolusCalc.rows)for(const weight of [20,49.5,60,70,90,110,125,250]){
  const b=c.calc(weight,row,d.bolusCalc.amount,d.bolusCalc.volume);assert.ok(b);
  for(const x of b.options){assert.ok(x.dose>=b.min-1e-10&&x.dose<=b.max+1e-10);assert.ok(Number.isInteger(2*x.containers));assert.ok(x.dose<=(row[3]||Infinity));}
 }
 assert.match(js,/if\(d\.bolusCalc\)toolsPanel\.append\(createBolusCalculator\(d\)\)/);
});

test('succinilcolina: presentación confirmada, bolo SIR, precauciones y equivalencias',()=>{
 const d=drug('succinilcolina');assert.equal(d.reviewed,true);assert.match(d.presentation,/100 mg\/2 ml \(50 mg\/ml\)/);
 assert.match(d.dosingBrief,/1–1,5 mg\/kg/);assert.match(d.contraindication,/Hiperpotasemia/);assert.match(d.monitoring,/Sugammadex no revierte/);assert.match(d.stability,/2–8/);
 for(const field of ['infusionReference','mathInfusion','copyPautas','lightProtection'])assert.equal(d[field],undefined);
 const js=read('vademecum_app.js'),c={};vm.runInNewContext(js.slice(js.indexOf('function computeBolus('),js.indexOf('function createBolusCalculator('))+'\nthis.calc=computeBolus;',c);
 const b=d.bolusCalc,calc=(w,i)=>c.calc(w,b.rows[i],b.amount,b.volume);
 assert.deepEqual(Array.from(calc(70,0).options,x=>[x.containers,x.dose,x.ml]),[[1,100,2]]);
 assert.deepEqual(Array.from(calc(80,0).options,x=>x.containers),[1]);
 assert.deepEqual(Array.from(calc(90,1).options),[]);assert.equal(calc(90,1).min,90);
});

test('cotejo rocuronio y succinilcolina: EMCrit, 12 de Octubre, límite de SIR y peso de dosificación',()=>{
 const r=drug('rocuronio'),s=drug('succinilcolina');
 for(const d of [r,s]){assert.ok(d.sources.some(x=>x[0].includes('EMCrit')));assert.ok(d.sources.some(x=>x[0].includes('12 de Octubre')));assert.match(d.sourcesNotes,/Toledo/);assert.match(d.sourcesNotes,/Cáceres/);}
 assert.equal(r.bolusCalc.rows[1][3],150);assert.match(r.bolusCalc.note,/masa magra/);assert.match(s.bolusCalc.note,/peso real/);
 assert.match(s.preparationDetail,/10 mg\/ml/);assert.equal(s.bolusCalc.amount/s.bolusCalc.volume,50);
});

test('dexmedetomidina: perfusión por hora, concentración, límites por indicación y carga de 10 min',()=>{
 const d=drug('dexmedetomidina'),cfg=d.hourlyInfusion;assert.equal(d.reviewed,true);assert.doesNotMatch(d.presentation,/disponibilidad local provisional/);assert.match(d.administration,/Sin bolo directo/);
 assert.equal(d.mathInfusion,undefined);assert.equal(d.bolusCalc,undefined);assert.equal(d.lightProtection,undefined);assert.deepEqual(Array.from(cfg.preparations,p=>p.amount/p.volume),[4,4,8,8]);
 assert.deepEqual(Array.from(cfg.indications,i=>Math.max(...i.doses)),[1.4,0.7,1]);assert.equal(cfg.indications[0].load,undefined);assert.equal(cfg.indications[1].load,undefined);assert.equal(cfg.indications[2].load.minutes,10);
 const js=read('vademecum_app.js'),c={};vm.runInNewContext(js.slice(js.indexOf('function computeHourlyInfusion('),js.indexOf('function createHourlyInfusion('))+'\nthis.calc=computeHourlyInfusion;',c);
 assert.equal(c.calc(70,0.7,200,50).rate,12.25);assert.equal(c.calc(70,1.4,1000,250).rate,24.5);assert.equal(c.calc(70,1.4,400,50).rate,12.25);
 const l=c.calc(70,1,200,50,10);assert.equal(l.quantity,70);assert.equal(l.ml,17.5);assert.equal(l.rate,105);
 assert.equal(c.calc(0,0.7,200,50),null);assert.match(js,/if\(d\.hourlyInfusion\)toolsPanel\.append\(createHourlyInfusion\(d\)\)/);
});


test('morfina: única presentación local, titulación y perfusión de referencia sin cálculo automático',()=>{
 const d=drug('morfina');assert.equal(d.reviewed,false);assert.match(d.presentation,/10 mg\/1 ml/);assert.match(d.referenceShort,/2–3 mg/);assert.match(d.dosing,/1\/6–1\/10 de la dosis SC de 24 h/);assert.match(d.ajuste.renal,/FG <30/);assert.match(d.preparationDetail,/9 ml SF/);
 const p=d.infusionReference.preparations[0];assert.equal(p.amount/p.volumeMl,1);assert.match(p.detail,/10 ampollas/);assert.equal(d.infusionReference.antidote,'naloxona');assert.match(d.sourcesNotes,/Toledo/);assert.match(d.sourcesNotes,/Cáceres/);
 for(const field of ['bolusCalc','mathInfusion','copyPautas','lightProtection'])assert.equal(d[field],undefined);
});

test('remifentanilo: vial local 1, 2, 5 mg, preparación y tabla por minuto sin bolo ni VMNI calculable',()=>{
 const d=drug('remifentanilo'),cfg=d.minuteInfusion;assert.equal(d.reviewed,false);assert.match(d.presentation,/1 mg, 2 mg y 5 mg/);assert.match(d.referenceShort,/0,1–0,15 µg\/kg\/min/);assert.match(d.administration,/No administrar bolo/);
 assert.deepEqual(Array.from(cfg.preparations,p=>p.amount/p.volume),[50,20,25,100]);
 assert.equal(cfg.indications.length,1);assert.match(cfg.indications[0].title,/UCI/);assert.equal(cfg.indications[0].load,undefined);assert.equal(d.hourlyInfusion,undefined);assert.equal(d.bolusCalc,undefined);
 const js=read('vademecum_app.js'),c={};vm.runInNewContext(js.slice(js.indexOf('function computeHourlyInfusion('),js.indexOf('function createHourlyInfusion('))+'\nthis.calc=computeMinuteInfusion;',c);
 assert.equal(c.calc(70,0.1,5000,100).rate,8.4);assert.equal(c.calc(70,0.1,5000,100).quantity,420);
 assert.equal(c.calc(70,0.15,5000,50).rate,6.3);assert.equal(c.calc(70,0.05,2000,80).rate,8.4);
 assert.equal(c.calc(70,0.2,2000,100).rate,42);assert.equal(c.calc(0,0.1,5000,100),null);assert.equal(c.calc(70,0,5000,100),null);
 assert.match(js,/if\(d\.minuteInfusion\)toolsPanel\.append\(createHourlyInfusion\(d\)\)/);
 assert.match(js,/period=minute\?'min':'h'/);assert.match(js,/minute\?computeMinuteInfusion/);
});

test('antipsicóticos: presentaciones confirmadas, vías y límites; perfusión exclusivamente paliativa',()=>{
 const h=drug('haloperidol'),o=drug('olanzapina'),l=drug('levomepromazina');assert.equal(drug('droperidol'),undefined);
 for(const d of [h,o,l]){assert.equal(d.reviewed,false);assert.equal(d.group,'Analgesia y sedación');for(const k of ['bolusCalc','mathInfusion','hourlyInfusion','minuteInfusion','infusionReference','copyPautas'])assert.equal(d[k],undefined)}
 assert.match(h.presentation,/5 mg\/1 ml/);assert.match(h.dosing,/1,5–3 mg\/24 h/);assert.match(h.administration,/No perfusión continua para agitación convencional/);assert.match(h.monitoring,/ECG continuo/);assert.match(h.precautions,/QTc >500 ms/);
 assert.match(o.presentation,/10 mg/);assert.match(o.diluent,/2,1 ml/);assert.match(o.administration,/nunca IV ni SC/);assert.match(o.precautions,/≥1 h/);assert.match(o.referenceShort,/20 mg\/día/);assert.match(o.monitoring,/4 h/);
 assert.match(l.presentation,/25 mg\/1 ml/);assert.match(l.dosing,/50–75 mg\/24 h/);assert.match(l.compatibility,/no ofrecer mezcla/);assert.match(l.administration,/exclusivamente paliativos/);
});

test('antipsicóticos orales y clorpromazina: presentaciones y seguridad',()=>{
 const r=drug('risperidona'),q=drug('quetiapina'),c=drug('clorpromazina');
 for(const d of [r,q,c]){assert.equal(d.reviewed,false);assert.equal(d.group,'Analgesia y sedación');for(const k of ['bolusCalc','mathInfusion','hourlyInfusion','minuteInfusion','infusionReference','copyPautas'])assert.equal(d[k],undefined)}
 assert.equal(r.routes,'VO');assert.match(r.presentation,/Comprimidos de 1 mg/);assert.doesNotMatch(r.presentation,/0,5 mg/);assert.match(r.presentation,/1 mg\/ml/);assert.match(r.dosing,/0,25–0,5 mg/);assert.match(r.ajuste.hepatico,/a la mitad/);
 assert.equal(q.routes,'VO');assert.match(q.presentation,/25 mg de liberación inmediata/);assert.match(q.administration,/dos dosis iguales/);assert.match(q.contraindication,/CYP3A4/);
 assert.match(c.presentation,/25 mg\/5 ml/);assert.match(c.administration,/Nunca bolo IV directo/);assert.match(c.diluent,/25–50 min/);assert.match(c.dosing,/150 mg\/día/);assert.equal(c.lightProtection,undefined);
});

test('naloxona: presentacion local, preparaciones, cálculo por respuesta y sin orden automática',()=>{
 const d=drug('naloxona'),c=d.responseInfusion;assert.match(d.presentation,/0,4 mg\/1 ml/);assert.match(d.dosing,/nueva titulación/);assert.equal(c.factor,.6);assert.equal(d.mathInfusion,undefined);assert.equal(d.bolusCalc,undefined);assert.equal(d.copyPautas,undefined);
 assert.deepEqual(Array.from(c.preparations,p=>[p.amount,p.volume,p.amount/p.volume]),[[2,250,.008],[2,100,.02],[4,40,.1]]);
 const js=read('vademecum_app.js'),ctx={};vm.runInNewContext(js.slice(js.indexOf('function computeResponseInfusion('),js.indexOf('function createResponseInfusion('))+'\nthis.calc=computeResponseInfusion;',ctx);
 assert.equal(ctx.calc(1,.6,2,250).rate,75);assert.equal(ctx.calc(1,.6,2,100).rate,30);assert.ok(Math.abs(ctx.calc(1,.6,4,40).rate-6)<1e-10);
 assert.ok(Math.abs(ctx.calc(.4,.6,2,250).rate-30)<1e-10);for(const x of [0,-1,11,NaN,Infinity])assert.equal(ctx.calc(x,.6,2,250),null);
 assert.match(js,/if\(d\.responseInfusion\)toolsPanel\.append\(createResponseInfusion\(d\)\)/);
});
test('flumazenilo: dosis diferenciadas, riesgo de convulsión y perfusión excepcional',()=>{
 const d=drug('flumazenilo');assert.match(d.dosing,/0,2 mg IV en 15 s/);assert.match(d.dosing,/2 mg acumulados/);assert.match(d.dosing,/0,1–0,4 mg\/h/);assert.match(d.contraindication,/dependencia/);assert.match(d.preparationDetail,/225 ml SF/);assert.equal(d.mathInfusion,undefined);assert.equal(d.reviewed,false);
});
test('sugammadex: peso real, dosis exacta y viales confirmados de uso único',()=>{
 const d=drug('sugammadex'),c=d.bolusCalc;assert.equal(d.group,'Antídotos y reversores');assert.equal(c.exactOnly,true);assert.match(d.dosing,/peso real/);assert.match(d.dosing,/No extrapolar a vecuronio/);assert.match(d.monitoring,/≥0,9/);assert.match(d.contraindication,/ClCr <30/);assert.equal(d.reviewed,true);assert.deepEqual(Array.from(c.vialSizes),[200,500]);assert.match(d.preparationDetail,/extraer solo el volumen calculado/);
 const js=read('vademecum_app.js'),ctx={};vm.runInNewContext(js.slice(js.indexOf('function computeBolus('),js.indexOf('function createBolusCalculator('))+'\nthis.calc=computeBolus;this.plan=computeVialPlan;',ctx);
 for(const [i,dose,vol,vials,unused] of [[0,140,1.4,[[200,1]],60],[1,280,2.8,[[200,2]],120],[2,1120,11.2,[[200,1],[500,2]],80]]){
  const r=ctx.calc(70,c.rows[i],c.amount,c.volume);assert.equal(r.min,dose);assert.equal(r.max,dose);assert.equal(r.minMl,vol);const p=ctx.plan(r.min,c.vialSizes);assert.deepEqual(Array.from(p.vials,v=>[v.amount,v.count]),vials);assert.equal(p.unused,unused);
 }
 for(const kg of [20,20.1,50,62.5,70.1,99.9,100,100.1,125,249.9,250]){
  for(const row of c.rows){
   const b=ctx.calc(kg,row,c.amount,c.volume),p=ctx.plan(b.min,c.vialSizes);assert.ok(p.capacity>=b.min-1e-9);assert.equal(p.capacity,Array.from(p.vials,v=>v.amount*v.count).reduce((a,b)=>a+b,0));
   // Comprobar independientemente todas las combinaciones posibles para dosis hasta 4.000 mg.
   const alternatives=[];for(let i=0;i<=20;i++)for(let j=0;j<=8;j++)if(200*i+500*j>=b.min-1e-9)alternatives.push([200*i+500*j,i+j]);
   alternatives.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);assert.deepEqual([p.capacity,p.count],alternatives[0]);
   assert.ok(Math.abs(b.minMl-kg*row[1]/100)<1e-10);
  }
 }
 for(const [dose,capacity,count] of [[200,200,1],[200.0001,400,2],[400,400,2],[500,500,1],[500.0001,600,3],[1000,1000,2],[1121.6,1200,3],[4000,4000,8]]){const p=ctx.plan(dose,[200,500]);assert.deepEqual([p.capacity,p.count],[capacity,count]);}
 assert.equal(ctx.plan(0,[200,500]),null);assert.equal(ctx.plan(140,[0,500]),null);
 assert.match(js,/if\(!hide\)tr\.append\(practical\)/);
});


test('Diluyentes: distintivos sin repetir texto; conservar restricciones y fallback seguro',()=>{
 const js=read('vademecum_app.js'),start=js.indexOf('const DILUENT_TAGS='),end=js.indexOf('// Calculadora de bolos:',start);
 const ctx={element:(tag,cls='',text='')=>({tag,cls,text,children:[],append(...items){this.children.push(...items)}})};
 vm.runInNewContext(js.slice(start,end)+'\nthis.cell=renderDiluentCell;this.tags=DILUENT_TAGS;',ctx);
 for(const id of Object.keys(ctx.tags)){
   const d=drug(id),cell=ctx.cell(d);assert.ok(cell,id);
   const tags=cell.children.find(x=>x.cls==='diluentTags');assert.equal(tags.children.length,ctx.tags[id].length);
   const p=cell.children.find(x=>x.tag==='p');assert.equal(p?.text??'',d.diluent||'');
 }
 for(const id of ['levetiracetam','lacosamida','clevidipino'])assert.equal(ctx.cell(drug(id)).children.some(x=>x.tag==='p'),false);
 const p=id=>ctx.cell(drug(id)).children.find(x=>x.tag==='p')?.text;
 assert.match(p('amiodarona'),/Único diluyente/);
 assert.match(p('fenitoina'),/1–10 mg\/ml/);
 assert.match(p('noradrenalina'),/No utilizar SF/);
 assert.match(p('albumina'),/Nunca agua/);
 assert.match(p('labetalol'),/Ringer lactato/);
 assert.match(p('fosfato_iv'),/No mezclar con calcio/);
 const plain=drug('flumazenilo');assert.equal(ctx.cell(plain).children.find(x=>x.tag==='p').text,plain.diluent);
 const changed={...drug('amiodarona'),diluent:'Nueva restricción clínica'};assert.equal(ctx.cell(changed).children.find(x=>x.tag==='p').text,changed.diluent);
 assert.equal(ctx.cell(drug('diltiazem')),null);
 assert.match(js,/if\(title==='Diluyentes'\)\{const cell=renderDiluentCell\(d\)/);
});

test('Albúmina: tres indicaciones diferenciadas y ambas dosis de PBE',()=>{
 const d=drug('albumina');
 for(const k of ['referenceShort','dosingBrief','dosing']){
  const lines=d[k].split('\n');
  assert.equal(lines.length,3,k);
  assert.match(lines[0],/^Paracentesis/);
  assert.match(lines[1],/^Peritonitis bacteriana espontánea.*Día 1: 1,5 g\/kg; día 3: 1 g\/kg/);
  assert.match(lines[2],/^Síndrome hepatorrenal/);
 }
});
test('Las indicaciones posológicas conservan saltos de línea',()=>{
 for(const id of ['adrenalina','amiodarona','dexmedetomidina','haloperidol','fentanilo']){
  const d=drug(id);assert.ok(d.dosing.includes('\n'),id);
 }
});
