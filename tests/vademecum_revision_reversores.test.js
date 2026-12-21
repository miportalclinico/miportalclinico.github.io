'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'vademecum_datos.js'),'utf8'),ctx);
const ds=ctx.window.VADE_DRUGS,drug=id=>ds.find(d=>d.id===id);
const ids=['glucagon','neostigmina','piridostigmina','flecainida','nimodipino','dronedarona','insulina_iv','manitol','prothromplex','fitomenadiona','protamina','idarucizumab','desmopresina'];
test('Revisión de fichas: presentación, fuentes, ajuste y sin pautas copiables pendientes',()=>{
 for(const id of ids){const d=drug(id);assert.ok(d,id);assert.match(d.presentation,/\d/);assert.ok(d.sources.some(s=>s[1].includes('cima.aemps.es')),id);assert.ok(d.ajuste.renal&&d.ajuste.hepatico,id);assert.equal(d.reviewed,false,id);assert.ok(!d.copyPautas?.length&&!d.doseRows?.some(r=>r.copy),id)}
 assert.equal(ds.length,92);
});
test('Preparaciones acordadas: volumen final y orden de menor a mayor concentración',()=>{
 const prep=id=>Array.from(drug(id).fixedInfusionReference.preparations,p=>[p.amount,p.volume,p.amount/p.volume]);
 assert.deepEqual(prep('glucagon'),[[10,500,0.02],[10,100,0.1]]);
 assert.deepEqual(prep('insulina_iv'),[[50,500,0.1],[100,100,1],[50,50,1]]);
 assert.deepEqual(prep('insulina_iv').map(p=>7/p[2]),[70,7,7]);
 assert.deepEqual(prep('insulina_iv').map(p=>p[0]/7),[50/7,100/7,50/7]);
 assert.equal(drug('glucagon').fixedInfusionReference.doses.length,0);
 assert.match(drug('glucagon').notes,/fuera de ficha técnica/);
});
test('Reversores: Prothromplex 500, formulación LEO y desmopresina por indicación',()=>{
 assert.match(drug('prothromplex').presentation,/500 UI.*17 ml/);
 assert.doesNotMatch(drug('prothromplex').presentation,/600 UI|Beriplex/);
 assert.match(drug('protamina').dosing,/1\.400 UI HNF/);
 assert.match(drug('protamina').dosing,/Máximo 50 mg/);
 assert.match(drug('idarucizumab').referenceShort,/5 g IV/);
 assert.match(drug('desmopresina').referenceShort,/^Rescate de sobrecorrección: 2 µg IV[^\n]*\nDiabetes insípida central:/);
 assert.match(drug('desmopresina').referenceShort,/0,3 µg\/kg/);
});
test('PWA: bitmap opaco cuadrado y máscara independiente',()=>{
 const cfg=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
 for(const [name,size] of [['icon-192.png',192],['icon-512.png',512],['apple-touch-icon.png',180]]){
  const b=fs.readFileSync(path.join(root,name)); assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);assert.equal(b[25],2,'PNG RGB, sin alfa');
 }
 assert.ok(cfg.icons.some(x=>x.purpose==='maskable'&&x.src==='icon-maskable-512.png'));
 assert.ok(cfg.icons.filter(x=>x.purpose==='any').every(x=>x.src.endsWith('?v=2')));
});
