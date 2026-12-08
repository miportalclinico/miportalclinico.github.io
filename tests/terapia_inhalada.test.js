const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','terapia_inhalada.html'),'utf8');
const raw=html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const D=JSON.parse(raw);
const elements=new Map(),store=new Map();
function el(id){if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',value:'',checked:false,attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},querySelector(){return null},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false},select(){},validity:{valid:true}});return elements.get(id)}
el('data').textContent=raw;
const ctx=vm.createContext({console,innerWidth:1200,document:{getElementById:el,addEventListener(){},querySelectorAll(){return []}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},navigator:{clipboard:{writeText:async()=>{}}},window:{scrollTo(){}},setTimeout});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
let runs=0;
function test(expr){runs++;return vm.runInContext(expr,ctx)}
assert.equal(D.length,189);assert.equal(new Set(D.map(x=>x.id)).size,189);
for (const x of D) {
 const get='data.find(x=>x.id==='+JSON.stringify(x.id)+')';
 const f=test('pautaFields('+get+')');
 const amount=x.defaultAmount||'',schedule=x.defaultSchedule||'';
 const header=test('patientHeader('+get+','+JSON.stringify(amount)+','+JSON.stringify(schedule)+',false)');
 assert(x.pautaReview&&x.pautaSource,x.id+' provenance');
 if(amount)assert(f.includes('name="doseAmount" id="doseAmount-'+amount+'" value="'+amount+'" checked'),x.id);
 else assert(!/name="doseAmount"[^>]* checked/.test(f),x.id);
 if(schedule)assert(f.includes('name="doseSchedule" id="doseSchedule-'+schedule+'" value="'+schedule+'" checked'),x.id);
 else assert(!/name="doseSchedule"[^>]* checked/.test(f),x.id);
 if(x.type==='Nebulización'){
  assert(!f.includes('doseAmount'),x.id);
  if(schedule)assert(header.includes('nebulizar cada '+schedule+' horas'),x.id);
 } else if(amount&&schedule)assert(header.includes((amount==='1'?'una inhalación':'dos inhalaciones')+(schedule==='prn'?' si lo necesita':' cada '+schedule+' horas')),x.id);
 if(x.type==='Presurizado'&&amount&&schedule)assert(test('patientHeader('+get+','+JSON.stringify(amount)+','+JSON.stringify(schedule)+',true)').includes(' con ayuda de la cámara espaciadora'));
}
assert(test('patientTechnique(data.find(x=>x.id==="64796"),false)').includes('misma cápsula una segunda vez'));
assert(test('patientTechnique(data.find(x=>x.id==="85978"),false)').includes('No trague la cápsula'));
assert(test('patientHeader(data.find(x=>x.id==="85978"),"1","24",false)').includes('una inhalación cada 24 horas'));
assert(test('patientHeader(data.find(x=>x.id==="58859"),"1","prn",false)').includes('una inhalación si lo necesita'));
assert(test('patientHeader(data.find(x=>x.id==="65536"),"1","24",false)').includes('por la tarde-noche'));
assert(test('patientHeader(data.find(x=>x.id==="54674"),"2","6",true)').includes('dos inhalaciones cada 6 horas con ayuda de la cámara'));
assert(test('pautaFields(data.find(x=>x.id==="84405"))').includes('value="12" checked'));
console.log('OK: 189 presentaciones; '+runs+' evaluaciones de funciones; selección de dosis/frecuencia, texto, nebulización, cámara, cápsulas, a demanda y horario nocturno.');
const restricted='80248 62839 62840 62867 62868 85847 62842 62843 81790 62667 62668 60477 60480 60525 60528 60686 60689 61787 61971'.split(' ');
for (const id of restricted) {
 assert.deepEqual(D.find(x=>x.id===id).ind,['Asma'],id);
}
for (const id of ['62669','60479','60482','60527','60530','60688','60691','61788','61972']) assert(D.find(x=>x.id===id).ind.includes('EPOC'),id);
assert.equal(D.find(x=>x.id==='63924').dose,'25/125 µg');
assert.equal(D.find(x=>x.id==='113862003').brand,'Ultibro Breezhaler');
assert.equal(D.find(x=>x.id==='113862003').dose,'85/43 µg');
assert.equal(D.find(x=>x.id==='12778003').dose,'44 µg');
assert.equal(D.find(x=>x.id==='55147').dose,'5 mg/ml');
assert(D.every(x=>/^\d/.test(x.dose)&&/[µm]g/.test(x.dose)));
test('state.ind="EPOC"');for(const id of restricted)assert(!test('filtered().some(x=>x.id==="'+id+'")'));
test('state.ind="Asma"');for(const id of restricted)assert(test('filtered().some(x=>x.id==="'+id+'")'));
const base={fev:50,mmrc:1,caat:9,moderate:0,severe:0,eos:300,asthma:'no',mode:'initial'};
function evaluate(overrides){return test('epocEvaluate('+JSON.stringify({...base,...overrides})+')')}
function scenario(o,es,go){const r=evaluate(o);assert(r.es.treatment.includes(es),JSON.stringify({o,expected:es,actual:r.es}));assert(r.go.treatment.includes(go),JSON.stringify({o,expected:go,actual:r.go}))}
scenario({},'LAMA','LAMA');
scenario({fev:49.9},'LABA + LAMA','LAMA');
scenario({mmrc:2},'LABA + LAMA','LABA + LAMA');
scenario({caat:10},'LAMA','LABA + LAMA');
scenario({moderate:1},'LAMA','LABA + LAMA');
scenario({moderate:2,eos:300},'LABA + LAMA','LABA + LAMA');
scenario({moderate:2,eos:301},'LABA + CI','LABA + LAMA');
scenario({severe:1,eos:301,fev:49.9},'LABA + LAMA + CI','LABA + LAMA');
scenario({moderate:2,eos:301,mmrc:2},'LABA + LAMA + CI','LABA + LAMA');
scenario({asthma:'yes'},'Asma concomitante','Asma concomitante');
scenario({asthma:null},'Aclarar','Aclarar');
scenario({moderate:null},'Complete','Complete');
assert(!evaluate({moderate:2,eos:100}).es.notes.some(n=>n.includes('segunda opción')));
assert(evaluate({moderate:2,eos:101}).es.notes.some(n=>n.includes('segunda opción')));
assert(evaluate({moderate:1,eos:300}).go.notes.some(n=>n.includes('Considerar LABA + LAMA + CI')));
assert(!evaluate({moderate:1,eos:299}).go.notes.some(n=>n.includes('Considerar LABA + LAMA + CI')));
console.log('OK: 19 restricciones, normalización, filtros Asma/EPOC, 16 escenarios/umbrales de los algoritmos activos.');
