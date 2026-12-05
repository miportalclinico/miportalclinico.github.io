(function(g){
'use strict';
const num=x=>x===''||x==null?null:Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
const div=(a,b)=>a!=null&&b>0?a/b:null;
const f=x=>Number(x.toFixed(2)).toLocaleString('es-ES');
const ckd=(cr,age,sex)=>cr>0&&age>=18&&age<=120&&['male','female'].includes(sex)?142*Math.min(cr/(sex==='female'?.7:.9),1)**(sex==='female'?-.241:-.302)*Math.max(cr/(sex==='female'?.7:.9),1)**-1.2*.9938**age*(sex==='female'?1.012:1):null;
const G=n=>n>=90?'G1':n>=60?'G2':n>=45?'G3a':n>=30?'G3b':n>=15?'G4':'G5';
const A=n=>n<30?'A1':n<=300?'A2':'A3';
const fields={
 pleural:[['p','Proteínas pleurales (g/dL)'],['ps','Proteínas séricas (g/dL)'],['l','LDH pleural (U/L)'],['ls','LDH sérica (U/L)'],['ul','LSN LDH sérica (U/L)'],['a','Albúmina pleural (g/dL)'],['as','Albúmina sérica (g/dL)'],['chol','Colesterol pleural (mg/dL)'],['tg','Triglicéridos pleurales (mg/dL)'],['h','Hematocrito pleural (%)'],['hs','Hematocrito sanguíneo (%)'],['ph','pH pleural'],['glu','Glucosa pleural (mg/dL)'],['pus','Pus franco','check'],['infection','Contexto de sospecha de infección pleural','check']],
 ascitico:[['a','Albúmina ascítica (g/dL)'],['as','Albúmina sérica (g/dL)'],['p','Proteínas ascíticas (g/dL)'],['w','Leucocitos (/mm³)'],['pm','PMN (%)'],['abs','PMN absolutos (/mm³)'],['r','Hematíes (/mm³)'],['glu','Glucosa ascítica (mg/dL)'],['l','LDH ascítica (U/L)'],['ul','LSN LDH sérica (U/L)']],
 sinovial:[['w','Leucocitos (/mm³)'],['pm','PMN (%)'],['blood','Aspecto hemorrágico','check'],['crystals','Cristales identificados','check']],
 lcr:[['w','Leucocitos (/mm³)'],['pm','Neutrófilos (%)'],['glu','Glucosa LCR (mg/dL)'],['gs','Glucemia simultánea (mg/dL)'],['p','Proteínas (mg/dL)'],['lac','Lactato (mmol/L)'],['r','Hematíes (/mm³)']]
};
function interpret(type,v){
 const n=k=>num(v[k]), has=(...ks)=>ks.every(k=>n(k)!==null), out=[],alerts=[];
 const add=(s)=>out.push(s), alert=s=>alerts.push(s);
 if(type==='pleural'){
  const q=[div(n('p'),n('ps')),div(n('l'),n('ls')),div(n('l'),n('ul'))], cut=[.5,.6,2/3];
  const results=q.map((x,i)=>x===null?null:x>cut[i]);
  add('Light: '+results.filter(x=>x===true).length+' positivos de '+results.filter(x=>x!==null).length+' evaluables. '+(results.includes(true)?'Exudado':results.every(x=>x===false)?'Trasudado':'Datos insuficientes'));
  if(!results.every(x=>x!==null)){
   const alt=[n('chol')===null?null:n('chol')>45,q[2]===null?null:q[2]>.45,n('p')===null?null:n('p')>2.9];
   for(const k of [2,3]){const r=alt.slice(0,k);add('Regla alternativa '+k+' pruebas: '+(r.includes(true)?'Sugiere exudado':r.every(x=>x===false)?'Sugiere trasudado':'Datos insuficientes'));}
  }
  if(has('a','as'))add('Gradiente albúmina suero-pleura: '+f(n('as')-n('a'))+' g/dL'+(n('as')-n('a')>1.2?' · apoya trasudado/pseudoexudado si contexto concordante':''));
  if(has('p','ps'))add('Gradiente proteínas suero-pleura: '+f(n('ps')-n('p'))+' g/dL'+(n('ps')-n('p')>3.1?' · apoya pseudoexudado':''));
  const h=div(n('h'),n('hs'));if(h!==null&&n('h')<=100&&n('hs')<=100){add('Hematocrito pleural/sangre: '+f(h*100)+' %');if(h>=.5)alert('Cumple criterio de hemotórax');else if(h>=.25)alert('Posible hemotórax diluido');}
  if(n('tg')!==null){if(n('tg')>110)add('Perfil sugestivo de quilotórax');else if(n('tg')>=50)add('Triglicéridos indeterminados: valorar quilomicrones');}
  if(n('chol')>200&&n('tg')!==null&&n('tg')<110)add('Sugiere pseudoquilotórax; confirmar con estudio lipídico');
  if(v.pus)alert('Pus franco: compatible con empiema');
  if(v.infection&&!v.pus){const p=n('ph');if(p!==null&&p>0&&p<=7.2)alert('Alto riesgo de derrame paraneumónico complicado');else if(p>7.2&&p<7.4){add('Riesgo intermedio de infección pleural');if(n('l')>900)alert('LDH >900 U/L: apoya complicación');}else if(p>=7.4)add('pH de bajo riesgo en contexto de infección');else if(n('glu')!==null&&n('glu')<60)alert('Glucosa baja: posible infección pleural complicada');}
 }else if(type==='ascitico'){
  if(has('a','as')){const d=n('as')-n('a');add('GASA '+f(d)+' g/dL: '+(d>=1.1?'sugiere hipertensión portal':'no apoya hipertensión portal'));if(d>=1.1&&n('p')!==null)add(n('p')>=2.5?'Proteínas altas: considerar origen cardíaco u otras causas':'Proteínas bajas: patrón compatible con ascitis cirrótica');}
  const pm=n('abs')??(has('w','pm')&&n('pm')<=100?n('w')*n('pm')/100:null);
  if(pm!==null){const corrected=n('r')!==null?Math.max(0,pm-n('r')/250):pm;add('PMN '+f(corrected)+'/mm³'+(n('r')!==null?' (corregidos por hematíes)':''));if(corrected>=250)alert('PMN ≥250/mm³: cumple criterio celular de PBE si no hay foco secundario');else add('No alcanza umbral celular de PBE; no excluye infección');}
  const r=[n('p')===null?null:n('p')>1,n('glu')===null?null:n('glu')<50,has('l','ul')&&n('ul')>0?n('l')>n('ul'):null];if(r.filter(x=>x===true).length>=2)alert('≥2 criterios de Runyon: sospechar peritonitis secundaria');
 }else if(type==='sinovial'){
  const w=n('w');if(w!==null){add(w<200?'Celularidad de rango normal':w<2000?'Patrón no inflamatorio':'Patrón inflamatorio');if(w>50000)alert('Leucocitos >50.000/mm³: sospecha de artritis séptica');}if(n('pm')!==null&&n('pm')<=100)add('PMN '+f(n('pm'))+' %');if(v.blood)add('Componente hemorrágico');if(v.crystals)add('Cristales presentes; no excluyen infección');if(v.blood&&w>=2000)add('Patrón mixto hemorrágico/inflamatorio');
 }else if(type==='lcr'){
  const w=n('w'),p=n('p'),q=div(n('glu'),n('gs')),pm=n('pm');if(q!==null)add('Glucosa LCR/sangre: '+f(q));
  if(w!==null){add('Celularidad: '+(w>5?'pleocitosis':'sin pleocitosis significativa'));if(w>5&&pm!==null&&pm<=100&&q!==null&&p!==null){if(pm>=50&&q<.4&&p>45)alert('Patrón sugestivo de meningitis bacteriana');else if(pm<50&&q>=.5&&p<=100)add('Patrón compatible con meningitis viral');else if(pm<50&&q<.4&&p>45)alert('Patrón compatible con meningitis tuberculosa/fúngica u otras causas');else add('Patrón mixto o indeterminado');}else if(w<=5&&p>45)add('Hiperproteinorraquia sin pleocitosis: posible disociación albuminocitológica');else if(w>5)add('Patrón indeterminado: faltan parámetros');}
  if(n('lac')!==null)add('Lactato '+f(n('lac'))+' mmol/L');if(n('r')>0)add('Hematíes presentes: valorar punción traumática o hemorragia');
 }
 if(!out.length&&!alerts.length)add('Datos insuficientes para interpretar.');
 return {out,alerts};
}
const casts=[['Hialinos','Inespecíficos; pueden ser fisiológicos'],['Hialinogranulares','Hallazgo inespecífico'],['Granulares','Sugiere lesión tubular, especialmente si marrones y abundantes'],['Céreos','Estasis tubular o enfermedad renal avanzada'],['Eritrocitarios','Sugiere origen glomerular'],['Leucocitarios','Inflamación renal: intersticial, infecciosa o glomerular'],['Epiteliales tubulares','Sugiere lesión tubular'],['Grasos','Sugiere lipiduria/proteinuria importante'],['Pigmentarios','Valorar hemoglobina, mioglobina o pigmentos biliares'],['Bacterianos','Posible infección renal'],['Cristalinos','Posible nefropatía por cristales'],['Mixtos','Interpretar según componentes']];
g.LabClinical={ckd,G,A,interpret,fields,casts};
})(typeof window==='undefined'?globalThis:window);
(function(g){
'use strict';
if(!g.document)return;
const C=g.LabClinical, el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const root=()=>document.getElementById('clinicalInterpretation');
let current=null, renalResult=null, controls={}, selectedCasts=[], fluid='', panel=null;
function card(title){const d=el('details',null,'toolCard');d.append(el('summary',title));const b=el('div',null,'toolBody');d.append(b);return [d,b];}
function line(b,t,cls='mini'){b.append(el('p',t,cls));}
function copy(b,text){const btn=el('button','Copiar resultado','btn light');btn.type='button';btn.onclick=async()=>{try{await navigator.clipboard.writeText(text);btn.textContent='Copiado';}catch{btn.textContent='Selecciona el texto para copiar';}};b.append(btn);}
function pick(items,section,key){const v=items.filter(x=>x.section===section&&x.key===key&&!x.historical);return v.length===1?v[0]:null;}
function exact(e){return e&&Number.isFinite(e.num)&&!/[<>≤≥]/.test(e.raw||'')&&!e.unitInferred?e.num:null;}
function unit(e){return String(e?.unit||'').toLowerCase().replace(/\s/g,'').replace(/[µμ]/g,'u');}
function convert(e,kind){const n=exact(e),u=unit(e);if(n===null)return null;if(kind==='creat')return u==='mg/dl'?n:u==='umol/l'?n/88.4:u==='mg/l'?n/10:null;if(kind==='protein')return u==='g/dl'?n:u==='g/l'?n/10:null;if(kind==='glucose')return u==='mg/dl'?n:u==='mmol/l'?n*18.018:null;if(kind==='ldh')return u==='u/l'?n:null;if(kind==='hct')return u==='%'?n:null;return null;}
function renal(items,age,sex){
 const supplied=pick(items,'bioquimica','fg'), cr=convert(pick(items,'bioquimica','creatinina'),'creat'), u=unit(supplied);
 const validFg=supplied&&(/ml\/min/.test(u))&&Number.isFinite(supplied.num)&&supplied.num>=0;
 const calculated=!supplied?C.ckd(cr,age,sex):null;
 const value=validFg?exact(supplied):calculated;
 const acr=pick(items,'orina_bioq','uacr'), a=exact(acr), au=unit(acr);
 const ac=a!==null&&au==='mg/g'?a:a!==null&&au==='mg/mmol'?a*8.84:null;
 return {value,calculated,reported:validFg?supplied.raw:null,category:value!==null?C.G(value):null,albumin:ac!==null? (au==='mg/mmol'?(a<3?'A1':a<=30?'A2':'A3'):C.A(ac)):null,ac};
}
function showRenal(b,r){
 if(r.reported!==null)line(b,'FG informado: '+r.reported+' mL/min/1,73 m²','indexValue');
 else if(r.calculated!==null)line(b,'FG calculado (CKD-EPI 2021): '+f(r.calculated)+' mL/min/1,73 m²','indexValue');
 else line(b,'FG no evaluable: se requiere creatinina con unidades, edad y sexo (adultos) o FG informado.');
 const cats=[r.category,r.albumin].filter(Boolean);if(cats.length){line(b,'Categoría KDIGO: '+cats.join(' '),'meaning');copy(b,'Categoría analítica KDIGO: '+cats.join(' ')+' (cronicidad no establecida).');}
 line(b,'El FG estimado no es fiable con creatinina inestable. ERC: alteración renal durante ≥3 meses. G1/G2 sin otros marcadores no definen ERC.');
}
function sources(b,links){const d=el('details');d.append(el('summary','Fuentes'));for(const [name,url] of links){const a=el('a',name,'toolLink');a.href=url;a.target='_blank';a.rel='noopener noreferrer';d.append(a,el('div'));}b.append(d);}
function renderFluid(b,items){
 line(b,'Introduce los valores del líquido manualmente; no pegues la muestra como analítica sanguínea.');
 const selector=el('select');selector.setAttribute('aria-label','Tipo de líquido');for(const [v,label] of [['','Seleccionar muestra'],['pleural','Pleural'],['ascitico','Ascítico'],['sinovial','Sinovial'],['lcr','LCR']]){const o=el('option',label);o.value=v;selector.append(o);}selector.value=fluid;b.append(selector);
 const body=el('div');b.append(body);
 function draw(){body.replaceChildren();if(!fluid)return;
  const grid=el('div',null,'toolGrid'), result=el('div',null,'toolResult');const inputs={};
  const pre={ps:convert(pick(items,'bioquimica','proteinas'),'protein'),as:convert(pick(items,'bioquimica','albumina'),'protein'),ls:convert(pick(items,'bioquimica','ldh'),'ldh'),hs:convert(pick(items,'hemograma','hematocrito'),'hct'),gs:convert(pick(items,'bioquimica','glucosa'),'glucose')};
  for(const [k,label,type] of C.fields[fluid]){const l=el('label',label),i=el('input');i.type=type==='check'?'checkbox':'number';if(i.type==='number'){i.min='0';i.step='any';if(k==='pm'||k==='h'||k==='hs')i.max='100';if(k==='ph')i.max='14';i.value=controls[fluid+':'+k]??'';if(pre[k]!=null){i.placeholder='Sangre: '+pre[k]+' (confirmar)';}}else i.checked=!!controls[fluid+':'+k];inputs[k]=i;l.append(i);grid.append(l);i.addEventListener('input',update);}
  const fill=el('button','Usar valores sanguíneos detectados (confirmar misma fecha)','btn light');fill.type='button';fill.onclick=()=>{for(const [k,v] of Object.entries(pre))if(inputs[k]&&v!=null)inputs[k].value=v;update();};body.append(grid,fill,result);
  function update(){const v={};for(const [k,i] of Object.entries(inputs)){v[k]=i.type==='checkbox'?i.checked:i.validity.valid?i.value:'';controls[fluid+':'+k]=v[k];}const r=C.interpret(fluid,v);result.replaceChildren();for(const a of r.alerts)line(result,a,'warn');for(const o of r.out)line(result,o,'meaning');copy(result,[...r.alerts,...r.out].join('; '));line(result,'Interpretación orientativa. Verificar muestras simultáneas y contexto; un patrón no excluye otros diagnósticos.');}
  update();
 }
 selector.onchange=()=>{fluid=selector.value;draw();};draw();
 sources(b,[['BTS 2023','https://thorax.bmj.com/content/78/11/1143'],['AASLD 2021','https://doi.org/10.1002/hep.31884'],['SANJO 2023','https://doi.org/10.5194/jbji-8-29-2023'],['OMS meningitis','https://www.ncbi.nlm.nih.gov/books/NBK614846/']]);
}
function render(parsed,age,sex){
 const target=root();if(!target)return;
 if(!parsed){target.replaceChildren();current=null;controls={};selectedCasts=[];fluid='';renalResult=null;return;}
 const items=parsed.items||[];
 if(current!==parsed){current=parsed;controls={};selectedCasts=[];fluid='';}
 const opened=new Set([...target.querySelectorAll('details[open] > summary')].map(x=>x.textContent));
 target.replaceChildren();renalResult=renal(items,age,sex);
 const [rd,rb]=card('Función renal · KDIGO');showRenal(rb,renalResult);sources(rb,[['KDIGO 2024','https://kdigo.org/guidelines/ckd-evaluation-and-management/'],['CKD-EPI 2021','https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults']]);target.append(rd);
 const [fd,fb]=card('Interpretación de líquidos biológicos');renderFluid(fb,items);target.append(fd);
 const [sd,sb]=card('Sedimento urinario');const list=el('div',null,'toolGrid'), out=el('div',null,'toolResult');
 for(const [name,meaning] of C.casts){const l=el('label',name),i=el('input');i.type='checkbox';i.checked=selectedCasts.includes(name);i.onchange=()=>{selectedCasts=i.checked?[...selectedCasts,name]:selectedCasts.filter(x=>x!==name);drawCasts();};l.prepend(i);list.append(l);}
 function drawCasts(){out.replaceChildren();const values=C.casts.filter(x=>selectedCasts.includes(x[0]));if(!values.length){line(out,'Selecciona los cilindros identificados en el informe.');return;}for(const [n,m] of values)line(out,n+': '+m,'meaning');if(values.length>1)line(out,'Hallazgos múltiples: valorar patrón mixto según el contexto.');copy(out,values.map(x=>x.join(': ')).join('; '));}
 sb.append(list,out);drawCasts();sources(sb,[['EFLM 2023','https://doi.org/10.1515/cclm-2024-0070']]);target.append(sd);
 const autos=g.LabEditor.autoAssociations(items);{const [ad,ab]=card('Autoanticuerpos');if(!autos.length)line(ab,'No se han detectado autoanticuerpos cualitativamente positivos reconocidos. No equivale a un estudio negativo.');for(const a of autos){line(ab,a.label+': '+a.association,'meaning');}line(ab,'Positividad aislada no establece diagnóstico. Valorar método, título, patrón y contexto.');target.append(ad);}
 for(const d of target.querySelectorAll(':scope > details'))d.open=opened.has(d.firstChild.textContent);
}
C.render=render;C.renal=renal;
C.extra=()=>renalResult?.calculated;
})(typeof window==="undefined"?globalThis:window);
