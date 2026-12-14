'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

// Aísla el selector del resto del vademécum para comprobar las pautas sin navegador.
function selector(){
  class El{
    constructor(tag,cls='',text=''){this.tag=tag;this.cls=cls;this.textContent=text;this.children=[];this.dataset={};this.attrs={};this.classList={toggle(){}}}
    append(...items){this.children.push(...items)}
    insertCell(){const cell=new El('td');this.append(cell);return cell}
    setAttribute(k,v){this.attrs[k]=v}
  }
  const element=(...args)=>new El(...args);
  const helpers={element,document:{createElement:tag=>element(tag)},es:n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2}),
    makeTable:()=>{const wrap=element('table'),body=element('tbody');wrap.append(body);return {wrap,body}},
    addTableChoice:(td,label,fn,aria)=>{const b=element('button','cellChoice',label);b.onclick=fn;b.setAttribute('aria-label',aria);td.append(b);return b},
    pautaPosible(){},ponerPauta(t){helpers.pauta=t},pautaActual:{limpiar(){helpers.pauta=''}},pauta:''};
  const src=fs.readFileSync(path.join(__dirname,'..','vademecum_app.js'),'utf8');
  const begin=src.indexOf('function createSSHProgram(){'),end=src.indexOf('// v51:',begin);
  assert.ok(begin>=0&&end>begin);
  const host=vm.runInNewContext(src.slice(begin,end)+'\ncreateSSHProgram()',helpers);
  function all(node){return [node,...node.children.flatMap(all)]}
  const els=all(host);els.pauta=()=>helpers.pauta;return els;
}
test('SSH: 4 tramos × 3 dosis, tiempos, texto copiable y concentración final',()=>{
  const els=selector(),rows=els.filter(x=>x.cls==='cellChoice'),doses=els.filter(x=>x.cls==='preparationButton'),order=els.find(x=>x.cls==='v51Order');
  const amps=['2 y 1/2','1 y 1/2','3/4','1/4'],meq=[86,51,26,9],vol=[25,15,7.5,2.5];
  assert.equal(rows.length,4);assert.equal(doses.length,3);assert.equal(els.pauta(),'');
  rows.forEach((row,i)=>{
    row.onclick();if(i===0)assert.equal(els.pauta(),'');
    doses.forEach((dose,j)=>{
      dose.onclick();const mg=[125,250,500][j],min=mg===500?60:30;
      const expected='100 ml de SSF + '+amps[i]+' ampollas de NaCl 20 % ('+meq[i]+' mEq) + '+mg+' mg de furosemida, en '+min+' minutos cada 12 horas.';
      assert.equal(order.textContent,expected);
      // Texto que va al recuadro «Pauta para copiar»: una línea corta.
      assert.equal(els.pauta(),'100 ml SSF + NaCl 20 % '+amps[i]+' amp ('+meq[i]+' mEq) + furosemida '+mg+' mg IV en '+min+' min cada 12 h.');
      const c=((.9+vol[i]*.2)*100/(100+vol[i]+mg/10)).toLocaleString('es-ES',{maximumFractionDigits:2});
      assert.ok(els.some(x=>x.textContent.startsWith('NaCl final aproximado: '+c+' %')));
      assert.equal(row.attrs['aria-pressed'],'true');assert.equal(dose.attrs['aria-pressed'],'true');
    });
  });
});

test('Acuerdos de catálogo: diltiazem solo VO, amiodarona IV/VO, digoxina sin calculadora',()=>{
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','vademecum_datos.js'),'utf8'),ctx);
  const byId=id=>ctx.window.VADE_DRUGS.find(d=>d.id===id);
  const dil=byId('diltiazem');
  assert.equal(dil.routes,'VO');assert.equal(dil.mathInfusion,undefined);assert.equal(dil.diluent,undefined);
  assert.ok(!dil.dosing.includes('mg/kg'));
  assert.equal(byId('amiodarona').routes,'IV, VO');assert.match(byId('amiodarona').presentation,/comprimidos de 200 mg/);
  const dig=byId('digoxina');assert.equal(dig.special.kind,'none');assert.equal(dig.referenceTable.rows.length,3);assert.equal(dig.mathInfusion,undefined);
});

test('Somatostatina: 3 mg por vial, única perfusión 6 mg/100 ml, carga y ritmos',()=>{
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','vademecum_datos.js'),'utf8'),ctx);
  const d=ctx.window.VADE_DRUGS.find(x=>x.id==='somatostatina');
  assert.match(d.presentation,/Vial de 3 mg/);assert.equal(d.reviewed,true);
  assert.match(d.doseRows[0].copy,/250 µg IV en 3 minutos/);
  const perf=d.doseRows.slice(1);assert.equal(perf.length,2);
  for(const [i,row] of perf.entries()){
    const [dose,hours]=i===0?[250,24]:[500,12];
    assert.match(row.copy,/6 mg en 100 ml finales/);assert.ok(row.copy.includes((dose/60).toFixed(2).replace('.',',')+' ml/h'));
    assert.ok(row.copy.includes(hours+' horas'));assert.equal(dose*hours,6000);
  }
  assert.match(d.referenceShort,/ClCr ≤30 ml\/min/);assert.match(d.referenceShort,/1,75 µg\/kg\/h/);
});

test('Fotoprotección: distintivo en administración solo según preparación; conservación permanece',()=>{
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','vademecum_datos.js'),'utf8'),ctx);
  const byId=id=>ctx.window.VADE_DRUGS.find(d=>d.id===id);
  for(const id of ['nitroprusiato','somatostatina','furosemida']){
    assert.ok(byId(id).lightProtection);assert.match(byId(id).stability,/luz/);
  }
  assert.match(byId('furosemida').lightProtection,/sin diluir/);
  for(const id of ['amiodarona','labetalol','nicardipino','clevidipino','alteplasa']){
    assert.equal(byId(id).lightProtection,undefined);assert.match(byId(id).stability,/luz|fotoprotec/i);
  }
  const app=fs.readFileSync(path.join(__dirname,'..','vademecum_app.js'),'utf8');
  assert.match(app,/title==='Administración'&&d.lightProtection/);
});

test('Albúmina: frasco local de 10 g, sin velocidad automática y mantenimiento en 24 h',()=>{
  class El{
    constructor(tag){this.tag=tag;this.children=[];this.value='';this.dataset={};this.handlers={};this.textContent=''}
    append(...items){for(const x of items){x.parentElement=this;this.children.push(x)}}
    addEventListener(event,fn){this.handlers[event]=fn}
    setAttribute(){}
  }
  const ctx={window:{},document:{createElement:tag=>new El(tag)},Option:class extends El{constructor(label,value){super('option');this.textContent=label;this.value=value}}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','vademecum_calculos_v75.js'),'utf8'),ctx);
  const p=ctx.window.VadeCalc75.albumin(),labels=p.children.filter(x=>x.tag==='label');
  const [ind,liters,w,dose]=labels.map(x=>x.children[0]);const r=p.children.find(x=>x.className==='calcresult');
  // La copia va al recuadro único de la ficha: la calculadora ya no tiene botón propio.
  assert.equal(labels.length,4);assert.equal(p.children.some(x=>x.tag==='button'),false);
  ind.value='shr';dose.value='40';p.handlers.change();
  assert.equal(r.dataset.copy,'Albúmina 20 %: 4 frascos (40 g; 200 ml) en perfusión IV a lo largo de las próximas 24 horas.');
  ind.value='para';liters.value='6';p.handlers.change();
  assert.equal(r.dataset.copy,'Albúmina 20 %: 4 frascos (40 g; 200 ml) en perfusión IV tras paracentesis.');
  ind.value='pbe';w.value='70';p.handlers.change();
  assert.match(r.dataset.copy,/11 frascos \(110 g; 550 ml\) en perfusión IV el día 1/);
  assert.match(r.dataset.copy,/7 frascos \(70 g; 350 ml\) en perfusión IV el día 3/);
  ind.value='para';liters.value='4';p.handlers.change();assert.equal(r.dataset.copy,'');
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','vademecum_datos.js'),'utf8'),ctx);
  const d=ctx.window.VADE_DRUGS.find(x=>x.id==='albumina');assert.equal(d.reviewed,true);assert.match(d.presentation,/10 g\/50 ml/);assert.match(d.stability,/luz/);assert.equal(d.lightProtection,undefined);
});
