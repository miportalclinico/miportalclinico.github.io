'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={window:{}};
vm.runInNewContext(read('vademecum_datos.js'),ctx);
vm.runInNewContext(read('vademecum_indice.js'),ctx);
const drug=id=>ctx.window.VADE_DRUGS.find(d=>d.id===id);
const js=read('vademecum_app.js'),c={};
vm.runInNewContext(js.slice(js.indexOf('function computeWeightDoseReference('),js.indexOf('function createWeightDoseReference('))+'\nthis.calc=computeWeightDoseReference;',c);
test('Presentaciones acordadas de consulta hospitalaria',()=>{
 const f=drug('fenilefrina'),h=drug('heparina_sodica'),z=drug('zoledronato'),r=drug('risperidona'),q=drug('quetiapina'),p=drug('propofol'),d=drug('diltiazem');
 assert.match(f.presentation,/10 mg\/1 ml/);assert.doesNotMatch(f.presentation,/100 µg\/ml|50 µg\/ml/);
 assert.match(h.presentation,/5\.000 UI\/5 ml.*25\.000 UI\/5 ml/);assert.match(h.brand,/Sala/);
 assert.match(z.presentation,/4 mg\/5 ml.*5 mg\/100 ml/);assert.doesNotMatch(z.presentation,/4 mg\/100 ml/);
 assert.match(r.presentation,/Comprimidos de 1 mg.*1 mg\/ml/);assert.match(q.referenceShort,/25 mg/);assert.match(q.administration,/dos dosis iguales/);
 assert.match(p.presentation,/200 mg\/20 ml.*1\.000 mg\/100 ml.*1\.000 mg\/50 ml.*2\.000 mg\/100 ml/);
 assert.match(d.presentation,/60 mg.*120 o 180 mg/);assert.equal(d.routes,'VO');
 for(const item of [f,h,z,r,q,p,d])assert.equal(ctx.window.VADE_INDICE.find(i=>i.id===item.id).brand,item.brand);
});
test('Prothromplex: peso y elección de INR; UI exactas y envases a abrir',()=>{
 const d=drug('prothromplex'),cfg=d.weightDoseReference;
 assert.equal(d.reviewed,false);assert.equal(cfg.containerDose,500);assert.equal(cfg.containerVolume,undefined);
 assert.deepEqual(Array.from(cfg.options,x=>x.factor),[25,35,50]);
 assert.equal(c.calc(70,null,cfg),null);
 for(const [i,dose,n] of [[0,1750,4],[1,2450,5],[2,3500,7]]){
  const r=c.calc(70,cfg.options[i],cfg);assert.equal(r.dose,dose);assert.equal(r.containers,n);assert.equal(r.ml,null);
 }
 assert.equal(c.calc(70.5,cfg.options[0],cfg).dose,1762.5);
 assert.equal(c.calc(80,cfg.options[0],cfg).containers,4);
 for(const w of [NaN,Infinity,-1,0,19.9,250.1,'70',null])assert.equal(c.calc(w,cfg.options[0],cfg),null);
 assert.match(d.referenceShort,/^Reversión de AVK:\n- INR.*\n- INR.*\n- INR.*\nAnti-Xa/);
});
test('Desmopresina: solo cálculo hemostático; cantidad de medicamento y ampollas',()=>{
 const d=drug('desmopresina'),cfg=d.weightDoseReference;
 assert.equal(cfg.options.length,1);assert.equal(cfg.options[0].factor,.3);
 assert.equal(cfg.finalVolume,50);assert.equal(cfg.durationMinutes,30);
 const r=c.calc(70,cfg.options[0],cfg);assert.equal(r.dose,21);assert.equal(r.ml,5.25);assert.equal(r.containers,6);
 assert.equal(c.calc(80,cfg.options[0],cfg).containers,6);
 assert.equal(c.calc(0,cfg.options[0],cfg),null);assert.equal(d.reviewed,false);
 assert.doesNotMatch(d.dosing,/intracran|intracerebr|clamp/i);
 assert.match(d.referenceShort,/^Rescate.*\nDiabetes insípida central:/);
});
