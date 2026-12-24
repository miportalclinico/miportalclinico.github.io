/* Nutrición clínica (nutricion_clinica.html): desnutrición, suplementos, necesidades y sonda, vademécum.
   Los cálculos están en desnutricion.js, suplementos.js, sonda.js y productos_nutricion.js. */
(()=>{'use strict';
const D=window.Desnutricion,U=window.Suplementos,S=window.Sonda,P=window.ProductosNutricion,L=window.PRODUCTOS_NUTRICION.lista;
/* Nombres actuales de los laboratorios; el anterior se conserva porque la lista oficial y los envases aún lo usan. */
const LAB={'Vegenat Healthcare':'Nutrisens (antes Vegenat)','Adventia Pharma':'NutriMed (antes Adventia)','Nutrición Médica':'NutriMed (antes Nutrición Médica)','Nutrimed Clinical Nutrition':'NutriMed'};for(const p of L)p.lab=LAB[p.lab]||p.lab;
const $=id=>document.getElementById(id),fmt=D.fmt,fin=Number.isFinite;
const f1=x=>x.toLocaleString('es-ES',{maximumFractionDigits:1});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=id=>{const n=parseFloat(String($(id).value).replace(',','.'));return fin(n)?n:NaN};
const G={
 sexo:[['H','Hombre'],['M','Mujer']],escala:[['mna','MNA-SF · 65 años o más'],['must','MUST · menores de 65']],
 mA:[['0','Mucho menos · 0'],['1','Algo menos · 1'],['2','Igual · 2']],mB:[['0','Más de 3 kg · 0'],['1','No lo sabe · 1'],['2','1–3 kg · 2'],['3','Sin pérdida · 3']],mC:[['0','Cama o sillón · 0'],['1','No sale de casa · 1'],['2','Sale de casa · 2']],mD:[['0','Sí · 0'],['2','No · 2']],mE:[['0','Demencia o depresión grave · 0'],['1','Demencia leve · 1'],['2','No · 2']],mF:[['0','<19 · 0'],['1','19–20,9 · 1'],['2','21–22,9 · 2'],['3','≥23 · 3'],['p0','Pantorrilla <31 cm · 0'],['p3','Pantorrilla ≥31 cm · 3']],
 uI:[['0','>20 · 0'],['1','18,5–20 · 1'],['2','<18,5 · 2']],uP:[['0','<5 % · 0'],['1','5–10 % · 1'],['2','>10 % · 2']],uA:[['0','No'],['2','Sí · 2']],
 gP:[['0','No'],['1','Moderada: >5 % en 6 meses o >10 % en más tiempo'],['2','Grave: >10 % en 6 meses o >20 % en más tiempo']],gI:[['0','No'],['1','Moderado: <20 (<22 desde los 70 años)'],['2','Grave: <18,5 (<20 desde los 70 años)']],gM:[['0','Normal'],['1','Déficit leve-moderado'],['2','Déficit grave']],gG:[['0','No'],['1','Sí']],gF:[['aguda','Enfermedad aguda o lesión grave'],['cronica','Enfermedad crónica con inflamación (cáncer, EPOC, IC, ERC, cirrosis…)'],['cronicaSin','Enfermedad crónica sin inflamación (disfagia neurológica, demencia…)'],['ayuno','Sin enfermedad: ayuno o falta de alimentos']],
 deg:[['normal','Sí'],['liquidos','Se atraganta con líquidos'],['soloLiquidos','Solo tolera líquidos'],['no','No, o riesgo de aspiración']],int:[['1','Sí'],['0','No (obstrucción, íleo, isquemia, sangrado)']],ing:[['75','≥75 %'],['50','50–75 %'],['25','25–50 %'],['0','<25 %']],die:[['1','Sí, y no basta'],['0','Todavía no']],
 kk:[['25','25 · estable'],['30','30 · enfermedad aguda'],['35','35 · agresión grave']],pk:[['0.8','0,8'],['1','1,0'],['1.2','1,2'],['1.5','1,5']],ak:[['20','20'],['25','25'],['30','30'],['35','35']],
 rI:[['0','18,5 o más'],['1','16–18,4'],['2','14–15,9'],['3','Menos de 14']],rP:[['0','10 % o menos'],['1','Más del 10 %'],['2','Más del 15 %']],
 ay:[['0','Ha comido'],['5','Más de 5 días sin comer'],['10','Más de 10 días'],['15','Más de 15 días']],via:[['sng','SNG'],['sny','Nasoyeyunal'],['peg','Gastrostomía'],['yey','Yeyunostomía']],pre:[['comia','Comía hasta hace 24–48 h'],['ayuno','Más de 48–72 h sin comer, desnutrido o muy mayor']],
 modo:[['24','Continua 24 h'],['20','Continua 20 h'],['16','Continua 16 h'],['bolos','Bolos']],den:[['1','1 kcal/ml'],['1.5','1,5 kcal/ml'],['2','2 kcal/ml']]};
const PATS=[['infeccion','Infección o cirugía'],['ulceras','Úlceras por presión'],['diabetes','Diabetes'],['cancer','Cáncer'],['ercSin','ERC sin diálisis'],['dialisis','Diálisis'],['cirrosis','Cirrosis'],['encefalopatia','Encefalopatía hepática'],['epoc','EPOC'],['volumen','Restricción de líquidos'],['malabsorcion','Malabsorción'],['estrenimiento','Estreñimiento']];
const INI={int:'1',kk:'30',ay:'0',via:'sng',pre:'ayuno',modo:'24'};
for(const b of document.querySelectorAll('[data-g]')){const n=b.dataset.g;b.setAttribute('role','radiogroup');b.innerHTML=G[n].map(([v,t])=>`<label class="choice"><input type="radio" name="${n}" value="${v}"><span>${esc(t)}</span></label>`).join('')}
$('pats').innerHTML=PATS.map(([v,t])=>`<label class="choice"><input type="checkbox" value="${v}"><span>${t}</span></label>`).join('');
const val=n=>{const r=document.querySelector(`input[name="${n}"]:checked`);return r?r.value:null};
const ent=n=>{const v=val(n);return v==null?null:+v};
/* Marca lo deducido solo cuando cambia: lo que se corrige a mano se respeta. */
let ult={};const marcar=(n,v)=>{if(ult[n]===v)return;const a=ult[n];ult[n]=v;const r=document.querySelector(`input[name="${n}"][value="${v==null?a:v}"]`);if(r)r.checked=v!=null};
let tab='1',sel2=null,sel3=null,ver2=5,ver3=5;
const porc=p=>p.c.p*4/p.c.kcal; /* % de energía en proteínas: g/100 ml × 4 ÷ (kcal/ml × 100) × 100 */

function paciente(){
 const d={sexo:val('sexo'),edad:num('edad'),peso:num('peso'),talla:num('talla'),previo:num('previo'),meses:+$('cuando').value||NaN,pat:new Set([...document.querySelectorAll('#pats input:checked')].map(x=>x.value))};
 if(!(d.peso>=20&&d.peso<=350))d.peso=NaN;if(!(d.talla>=120&&d.talla<=230))d.talla=NaN;if(!(d.edad>=18&&d.edad<=115))d.edad=NaN;
 d.imc=D.imc(d.peso,d.talla);d.pct=d.previo>=20?D.perdida(d.previo,d.peso):NaN;d.pp=fin(d.pct)&&fin(d.meses)?Math.max(0,d.pct):NaN;
 const pi=d.sexo&&fin(d.talla)?(d.sexo==='H'?50:45.5)+.9055*(d.talla-152.4):NaN;
 d.obeso=d.imc>=30;d.pc=d.obeso?(fin(pi)?Math.min(d.peso,pi+.25*(d.peso-pi)):NaN):d.peso;return d}
function deducir(d){const p=d.pat,n=(c,v)=>c?String(v):null;
 marcar('escala',fin(d.edad)?(d.edad>=65?'mna':'must'):'mna');
 marcar('mB',n(d.pp>=0&&d.meses<=3,D.mnaPerdidaKg(Math.max(0,d.previo-d.peso))));marcar('mF',n(fin(d.imc),D.mnaImc(d.imc)));marcar('mD',p.has('infeccion')?'0':null);
 marcar('uI',n(fin(d.imc),D.mustImc(d.imc)));marcar('uP',n(d.pp>=0&&d.meses<=6,D.mustPerdida(d.pp)));
 marcar('gP',n(d.pp>=0,D.glimPerdida(d.pp,d.meses)));marcar('gI',n(fin(d.imc)&&fin(d.edad),D.glimImc(d.imc,d.edad>=70)));
 const a=val('mA');marcar('gG',val('escala')==='mna'&&a!=null?(a==='2'?'0':'1'):null);
 marcar('gF',p.has('infeccion')?'aguda':['cancer','epoc','ercSin','dialisis','cirrosis'].some(x=>p.has(x))?'cronica':null);
 marcar('ak',p.has('volumen')||p.has('dialisis')?'20':'30');marcar('den',p.has('volumen')||p.has('dialisis')?'2':'1');
 marcar('rI',n(fin(d.imc),d.imc<14?3:d.imc<16?2:d.imc<18.5?1:0));marcar('rP',n(d.pp>=0&&d.meses<=6,d.pp>15?2:d.pp>10?1:0));
 for(const k in INI)if(!(k in ult))marcar(k,INI[k])}
function cribado(){if(val('escala')==='must')return D.must({imcPts:ent('uI'),perdidaPts:ent('uP'),agudo:val('uA')==null?null:val('uA')==='2',ambito:'hospital'});
 const f=val('mF');return D.mnaSf({a:ent('mA'),b:ent('mB'),c:ent('mC'),d:ent('mD'),e:ent('mE'),f:f==null?null:+f.replace('p','')})}
function realim(){const M=[],m=[],a=+val('ay')||0,i=ent('rI')||0,l=ent('rP')||0;
 if(i>=2)M.push(i===3?'IMC <14':'IMC <16');else if(i)m.push('IMC <18,5');if(l===2)M.push('pérdida >15 %');else if(l)m.push('pérdida >10 %');
 if(a>=10)M.push('más de '+a+' días sin comer');else if(a>=5)m.push('más de 5 días sin comer');if($('rIon').checked)M.push('iones bajos');if($('rAlc').checked)m.push('alcohol o fármacos de riesgo');
 return{...S.realimentacion({mayores:M,menores:m,extremo:i===3||a>=15}),por:M.concat(m)}}

/* Productos orales que corresponden a la fórmula recomendada. */
function orales(r,d,deg){const e=r.formula.especial;let q=P.filtrar(L,{via:'oral'}).filter(p=>p.g!=='modulo'&&p.g!=='espesante'),t;
 if(r.formula.base!=='polimérica'){q=q.filter(p=>p.g==='peptidica');t='Peptídicos'}
 else if(/diálisis \(hipercalórica e/.test(e)){q=q.filter(p=>p.g==='renal'&&(!p.c||!p.c.kcal||porc(p)>=12));t='Específicos para diálisis'}
 else if(/ERC sin/.test(e)){q=q.filter(p=>p.g==='renal'&&(!p.c||!p.c.kcal||porc(p)<12));t='Renales bajos en proteínas'}
 else if(/diabetes/.test(e)){q=q.filter(p=>p.g==='diabetes');const h=q.filter(p=>p.dieta==='hphc');if(h.length)q=h;t='Específicos para diabetes, hiperproteicos e hipercalóricos'}
 else if(/ramificados/.test(e)){q=q.filter(p=>p.g==='hepatica');t='Con aminoácidos ramificados'}
 else if(d.pat.has('ulceras')&&deg!=='liquidos'){q=q.filter(p=>(p.pat||[]).includes('ulceras'));t='Para cicatrización'}
 else{q=q.filter(p=>p.g==='polimerica'&&p.dieta===(r.formula.hiperprot?'hphc':'nphc')&&!(p.pat||[]).some(x=>x!=='disfagia'));t=r.formula.hiperprot?'Hiperproteicos e hipercalóricos':'Hipercalóricos normoproteicos';if(deg!=='liquidos')q=q.filter(p=>!(p.pat||[]).includes('disfagia'))}
 if(deg==='liquidos'){const dl=q.filter(p=>(p.pat||[]).includes('disfagia'));if(dl.length){q=dl;t+=', de textura espesa'}else t+=' (líquidos: hay que espesarlos)'}
 return orden(q,t,p=>P.aporteEnvase(p),(a,b)=>(r.formula.hiperprot?b.prot-a.prot:0)||b.kcal-a.kcal)}
function orden(q,t,f,cmp){const con=q.map(p=>({p,a:f(p)})).filter(x=>x.a).sort((x,y)=>cmp(x.a,y.a)||x.p.n.localeCompare(y.p.n));return{t,con,sin:q.filter(p=>!f(p)).map(p=>p.n)}}
function deSonda(d,den,hp){const q0=P.filtrar(L,{via:'sonda'}).filter(p=>p.g!=='modulo'&&p.g!=='espesante');let g='polimerica',t='Poliméricas';if(d.pat.has('malabsorcion')){g='peptidica';t='Peptídicas'}else if(d.pat.has('diabetes')){g='diabetes';t='Específicas para diabetes'}
 const q=q0.filter(p=>p.g===g&&(!p.c||!p.c.kcal||(Math.abs(p.c.kcal-den)<=.25&&(porc(p)>=19.5)===hp)));
 return orden(q,t+(hp?' hiperproteicas':' normoproteicas')+', '+fmt(den,den%1?1:0)+' kcal/ml',p=>p.c&&p.c.kcal&&p.c.p!=null?{kcal:p.c.kcal,prot:p.c.p}:null,(a,b)=>Math.abs(a.kcal-den)-Math.abs(b.kcal-den)||b.prot-a.prot)}
function pintaProds(k,o,sel,ver,linea){$('cp'+k).textContent=o.con.length?o.t+'. Pulsa uno para usarlo en el cálculo y en el texto.':o.t+': ninguno con composición conocida.';
 $('lp'+k).innerHTML=o.con.slice(0,ver).map(({p,a})=>`<button type="button" class="pr" data-k="${k}" data-n="${esc(p.n)}" aria-pressed="${sel===p.n}"><div><b>${esc(p.n)}</b><span>${esc(p.lab)} · ${linea(a)}${p.fib===1?' · con fibra':p.fib===0?' · sin fibra':''}</span>${etiquetas(p)}</div><em>CN ${esc(p.p[0][0])}</em></button>`).join('')+(o.con.length>ver?`<button type="button" class="btn mas" data-mas="${k}">Ver los ${o.con.length}</button>`:'')+(o.sin.length?`<small class="help" style="margin-left:0">Sin composición publicada: ${esc(o.sin.join(', '))}.</small>`:'')}
/* Etiquetas según la clasificación oficial (p.dieta); si falta, según la categoría. Espesantes y módulos no llevan. */
function etiquetas(p,conVia){const e=[],d=p.dieta||'',mod=p.g==='espesante'||p.g==='modulo';if(conVia&&p.via!=='oral')e.push(['so',p.via==='sonda'?'Sonda':'Oral y sonda']);if(!mod){
 const hp=/^hp/.test(d)||/hiperproteica/.test(p.cat)||p.hp===1,np=!hp&&(/^np/.test(d)||/normoproteica/.test(p.cat)||(d==='hipo'&&p.c&&p.c.kcal));
 if(hp)e.push(['hp','Hiperproteico']);else if(p.c&&p.c.kcal&&p.c.p!=null&&porc(p)<10)e.push(['','Bajo en proteínas']);else if(np)e.push(['','Normoproteico']);
 if(/hc$/.test(d))e.push(['hc','Hipercalórico']);else if(/nc$/.test(d))e.push(['','Normocalórico']);else if(d==='hipo')e.push(['','Hipocalórico']);
 if(p.g==='diabetes')e.push(['dm','Diabetes'])}return e.length?`<div class="ets">${e.map(([c,t])=>`<span class="et ${c}">${t}</span>`).join('')}</div>`:''}
/* Agua libre de una fórmula (fracción del volumen) según su densidad: 84 % con 1 kcal/ml, 77 % con 1,5 y 70 % con 2. */
const aguaLibre=k=>Math.min(.86,.84-.14*(k-1)),R10=x=>Math.round(x/10)*10;
/* Agua por boca: la comida completa cubre ≈20 % del agua diaria; se ajusta a lo que come. El resto, suplementos y bebida. */
function aguaOral(nec,ing,soloFormula,n,e){const com=soloFormula?0:R10(nec*.2*U.INGESTA[ing].f),ml=e.ml||200,sup=R10(n*ml*aguaLibre(e.kcal/ml));return{nec:R10(nec),com,sup,beber:Math.max(0,R10(nec)-com-sup)}}
const caja=(i,b,s,c='')=>`<div class="resbox ${c}"><i>${esc(i)}</i><b>${esc(b)}</b><span>${esc(s||'')}</span></div>`;
const lista=(h,a)=>a.length?`<h3>${esc(h)}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';

/* Los mismos campos se usan en varias pestañas: se colocan donde los pide cada una y lo escrito se conserva. */
function colocar(){const h=n=>document.querySelector(`[data-h=${n}]`);h(tab==='3'?'peso3':'pesoF').append($('nPeso'));if(tab==='2'||tab==='3')h('pats'+tab).append($('nPats'))}
/* Ficha única con los datos del paciente: cada botón «Calcular» enseña solo los campos que le hacen falta. */
function abrir(b){const f=b.dataset.f.split(',');document.querySelectorAll('#ficha .field').forEach(e=>e.hidden=!f.includes(e.dataset.c));$('fT').textContent=f.includes('previo')?'Pérdida de peso':f.includes('sexo')?(tab==='2'?'Ajustar a su peso':'Peso ajustado'):'IMC';$('ficha').showModal()}
function botones(d){for(const b of document.querySelectorAll('.calc')){const f=b.dataset.f,t=f.includes('previo')?(d.pct>0?'−'+f1(d.pct)+' %'+(fin(d.meses)?'':' · ¿cuándo?'):d.pct<=0?'Sin pérdida':''):f.includes('sexo')?(tab==='2'?(fin(d.peso)?'Ajustado a '+f1(d.peso)+' kg'+(d.obeso?fin(d.pc)?' (ajustado '+f1(d.pc)+')':' · falta el sexo':''):''):d.obeso?fin(d.pc)?'Ajustado: '+f1(d.pc)+' kg':'Falta el sexo':fin(d.imc)?'IMC '+f1(d.imc)+': no hace falta':''):fin(d.imc)?'IMC '+f1(d.imc)+(f.includes('edad')&&!fin(d.edad)?' · falta la edad':''):'';b.textContent=t||b.dataset.t0;b.classList.toggle('hecho',!!t)}}
function update(){
 const d=paciente();deducir(d);const c=cribado(),mna=val('escala')==='mna';$('mna').hidden=!mna;$('must').hidden=mna;$('escInfo').textContent=fin(d.edad)?'Elegida por la edad':'';
 const pos=!!(c&&c.positivo);if(pos&&!update.pos)$('glimBox').open=true;update.pos=pos;
 const g=D.glim({perdida:ent('gP'),imc:ent('gI'),musculo:ent('gM'),ingesta:val('gG')==null?null:val('gG')==='1',inflamacion:val('gF')});
 const dg=!!(g&&g.diagnostico),p=d.pat;
 marcar('pk',p.has('ulceras')?'1.5':p.has('dialisis')||p.has('infeccion')||p.has('cancer')||p.has('cirrosis')||p.has('encefalopatia')?'1.2':p.has('ercSin')?'0.8':dg?'1.2':'1');
 const kcal=+val('kk')*d.pc,prot=+val('pk')*d.pc,agua=+val('ak')*d.pc,ra=realim();
 const kg=f1(d.pc)+' kg'+(d.obeso?' (peso ajustado)':''),hay=fin(d.pc);
 const pq=val('pk')!==ult.pk?'':p.has('ulceras')?'úlceras por presión':p.has('dialisis')?'diálisis':p.has('infeccion')?'infección o cirugía':p.has('cancer')?'cáncer':p.has('cirrosis')||p.has('encefalopatia')?'cirrosis':p.has('ercSin')?'enfermedad renal':dg?'desnutrición':'';
 const aq=val('ak')!==ult.ak?'':p.has('dialisis')?'diálisis, pero manda la diuresis':p.has('volumen')?'restricción de líquidos':'';
 $('ck').textContent=hay?val('kk')+' × '+kg+' = '+fmt(kcal)+' kcal al día':'';
 $('cp').textContent=hay?val('pk').replace('.',',')+' × '+kg+' = '+fmt(prot)+' g al día'+(pq?' · propuesto por '+pq:''):'';
 $('ca').textContent=hay?val('ak')+' × '+kg+' = '+fmt(agua)+' ml al día'+(aq?' · propuesto por '+aq:''):'';
 $('ne2').textContent=hay?'Necesita '+fmt(kcal)+' kcal ('+val('kk')+'/kg), '+fmt(prot)+' g de proteínas ('+val('pk').replace('.',',')+'/kg)'+(p.has('dialisis')?'':' y '+fmt(agua)+' ml de agua ('+val('ak')+'/kg)')+'. Se cambia en Necesidades y SNG.':'Con el peso se calcula cuánta energía, proteínas y agua necesita y cuánto le falta.';
 botones(d);for(const k of ['mB','mD','mF','uI','uP','gP','gI','gG','gF','rI','rP'])document.querySelector(`[data-g=${k}]`).toggleAttribute('data-auto',ult[k]!=null&&val(k)===ult[k]);
 $('nPat').textContent=p.size?PATS.filter(x=>p.has(x[0])).map(x=>x[1]).join(', '):'opcional: ajusta proteínas, agua y fórmula';
 {const o=[];if(fin(d.imc))o.push('IMC '+f1(d.imc));if(d.pct>0)o.push('Ha perdido '+f1(d.previo-d.peso)+' kg ('+f1(d.pct)+' %)'+(fin(d.meses)?' '+D.PERIODOS[d.meses].txt:'; indica cuándo pesaba eso'));else if(d.pct<=0)o.push('No ha perdido peso');if(d.obeso)o.push(fin(d.pc)?'Peso ajustado para los cálculos: '+f1(d.pc)+' kg':'Marca el sexo para calcular el peso ajustado');
 $('sum').textContent=o.join(' · ');$('sum').hidden=!o.length}
 $('hb').textContent=d.sexo&&fin(d.edad)&&fin(d.pc)&&fin(d.talla)?(()=>{const b=d.sexo==='H'?66.473+13.7516*d.pc+5.0033*d.talla-6.755*d.edad:655.0955+9.5634*d.pc+1.8496*d.talla-4.6756*d.edad;return'Contraste con Harris-Benedict: basal '+fmt(b)+' kcal; encamado sin estrés '+fmt(b*1.2)+', con estrés moderado '+fmt(b*1.2*1.2)+'.'})():'';
 const est=(id,hecho,t)=>{$(id).textContent=t;$(id).classList.toggle('hecho',hecho)};est('sC',!!c,c?c.resumen:'MNA-SF o MUST');est('sG',dg||!!(g&&g.completo),dg?g.titulo:g&&g.completo?'No cumple criterios':'Criterios GLIM');
 /* Suplementos */
 const deg=val('deg'),ing=val('ing'),die=val('die'),cat=['infeccion','ulceras','cancer'].some(x=>p.has(x));
 const r=deg&&ing&&(die!=null||ing==='75')?U.recomendar({deglucion:deg,intestino:val('int')==='1',ingesta:ing,dieta:die==='1',tipo:p.has('ercSin')&&!p.has('dialisis')&&!cat?'calorica':'mixta',peso:d.pc,kcal,prot,pat:[...p]}):null;
 let o2=null,x2=null,n2=0;if(r&&r.formula){o2=orales(r,d,deg);x2=o2.con.find(x=>x.p.n===sel2)||null;if(!x2)sel2=null;const e=x2?x2.a:r.formula.envase;n2=r.indicacion==='enteralOral'?(fin(kcal)?Math.ceil(kcal/e.kcal):0):r.deficit?Math.min(2,Math.max(1,Math.round(r.deficit.kcal/e.kcal))):2;
  pintaProds(2,o2,sel2,ver2,a=>fmt(a.ml)+' ml: '+fmt(a.kcal)+' kcal, '+fmt(a.prot)+' g prot.')}
 $('bp2').hidden=!o2;
 /* Sonda */
 const v=val('via'),via=S.via(v==='peg'||v==='yey',v==='sny'||v==='yey');$('viaDet').textContent=via.detalle;const bol=document.querySelector('input[name=modo][value=bolos]');bol.disabled=!via.gastrica;if(bol.disabled&&bol.checked)document.querySelector('input[name=modo][value="24"]').checked=true;
 const den=+val('den'),hp=fin(kcal)&&prot>kcal/100*S.PROT100.normo*1.05,o3=deSonda(d,den,hp),x3=o3.con.find(x=>x.p.n===sel3)||null;if(!x3)sel3=null;pintaProds(3,o3,sel3,ver3,a=>fmt(a.kcal,2)+' kcal/ml, '+fmt(a.prot,1)+' g prot./100 ml');
 const base={...S.DENSIDAD[val('den')]};if(x3)S.DENSIDAD.sel={kcalMl:x3.a.kcal,agua:aguaLibre(x3.a.kcal),txt:''};
 const m=val('modo'),s=S.plan({peso:d.pc,kcal,densidad:x3?'sel':val('den'),hiperproteica:hp,modo:m==='bolos'?'bolos':'continua',horas:+m||null,previa:val('pre'),via,realim:ra,aguaMlKg:+val('ak')});
 if(s&&x3){s.prot=Math.round(s.vol*x3.a.prot/100);s.protKg=s.prot/d.pc}
 if(s)s.pasos=s.pasos.map(x=>({...x,txt:x.txt.replace(/: (\d+) kcal → (.*)$/,': $2 ($1 kcal)')}));
 /* Pestañas */
 $('t1').textContent=dg?g.titulo:c?c.resumen.replace(/ \(.*/,'')+' · '+(c.positivo?'positivo':'negativo'):'MNA-SF y GLIM';
 const T2={dieta:'Basta la dieta',dietaPrimero:'Primero la dieta',sonda:'Pasar a sonda',parenteral:'Parenteral',enteralOral:'Fórmula completa oral',suplementos:'Indicados · '+n2+' al día'};$('t2').textContent=r?T2[r.indicacion]:'Cuál elegir';
 $('t3').textContent=s?fmt(s.kcal)+' kcal · '+(s.modo==='continua'?s.ritmo+' ml/h':s.tomas.n+' × '+s.tomas.ml+' ml'):'Energía, proteínas y agua';
 document.querySelectorAll('[data-p]').forEach(e=>e.hidden=e.dataset.p!==tab);document.querySelectorAll('.tab').forEach(e=>e.setAttribute('aria-selected',e.dataset.t===tab));const solo=tab==='5';$('side').hidden=solo;$('lay').classList.toggle('solo',solo);
 /* Panel y texto */
 const tx=[],av=[];let res='',det='';
 const datos=[];if(fin(d.peso))datos.push('Peso '+f1(d.peso)+' kg');if(fin(d.imc))datos.push('IMC '+f1(d.imc));if(d.pct>0)datos.push('pérdida de '+f1(d.previo-d.peso)+' kg ('+f1(d.pct)+' %)'+(fin(d.meses)?' '+D.PERIODOS[d.meses].txt:''));
 if(c||dg||g&&g.completo)tx.push((dg?g.texto+' ':g&&g.completo?'No cumple criterios GLIM de desnutrición. ':'')+(c?c.resumen+'. ':'')+(datos.length?datos.join(', ')+'.':''));else if(datos.length)tx.push(datos.join(', ')+'.');
 const nec=fin(kcal)?'Necesidades: '+fmt(Math.round(kcal/10)*10)+' kcal y '+fmt(prot)+' g de proteínas al día.':'';
 if(ra.alto&&tab!=='1')av.push('Riesgo alto de realimentación ('+ra.por.join(', ')+'): empezar despacio, con tiamina 100 mg antes y control de fósforo, potasio y magnesio.');
 if(tab==='1'){$('sh').textContent='Desnutrición';const falta=g&&!g.diagnostico&&!g.completo?g.texto:'';
  res=caja('Cribado',c?c.total+'/'+c.max:dg?'Sin hacer':'—',c?c.titulo:dg?'no hace falta para el diagnóstico':'Faltan respuestas','g '+(c?c.alto?'risk':c.positivo?'warn':'':''))+caja('Diagnóstico',dg?(g.grave?'Grave':'Moderada'):g&&g.completo?'No cumple':c&&!c.positivo?'No procede':'—',dg?'desnutrición':g&&g.completo?'criterios de desnutrición':c&&!c.positivo?'cribado negativo':falta,'g '+(dg?g.grave?'risk':'warn':''));
  if(dg&&c&&!c.positivo)av.push('Cumple criterios de desnutrición aunque el cribado sale negativo: revisar las respuestas.');
  det=lista('Qué hacer',dg?['Pasar a Suplementos si come, o a Necesidades y SNG si no puede.','Hacer constar el diagnóstico en el informe de alta.']:c?[c.plan]:[])}
 if(tab==='2'){$('sh').textContent='Suplementos';if(r){av.push(...r.avisos);if(r.formula){const e=x2?x2.a:r.formula.envase,cu=r.indicacion==='enteralOral'?'repartidos en 5–6 tomas':n2===1?'a media mañana o al acostarse':'a media mañana y al acostarse';
   res=caja(r.titulo,n2?n2+(n2===1?' envase':' envases')+' al día':'Escribe el peso',cu,'g')+(r.deficit?caja('Le faltan',fmt(r.deficit.kcal)+' kcal',fmt(r.deficit.prot)+' g de proteínas'):'')+(n2?caja('Aportan','≈'+fmt(n2*e.kcal)+' kcal',fmt(n2*e.prot)+' g de proteínas'):'');const dia=p.has('dialisis'),w=fin(agua)&&!dia?aguaOral(agua,ing,r.indicacion==='enteralOral',n2,e):null,wt=w?[w.com?'la comida da ≈'+fmt(w.com):'','los suplementos ≈'+fmt(w.sup)].filter(Boolean).join(' y '):'';
   if(w)res+=caja('Agua para beber','≈'+fmt(w.beber)+' ml/día','de '+fmt(w.nec)+' ml: '+wt,'g');else if(dia)res+=caja('Agua para beber','Según diuresis','y el peso entre sesiones','g');det=lista('Fórmula',[r.formula.texto+'.'])+lista('Por qué',r.notas)+lista('Dieta',r.dieta);
   if(nec)tx.push(nec);tx.push('Come '+U.INGESTA[ing].txt.replace(' de lo que necesita','')+' de lo que necesita.');
   if(dia)tx.push('Agua: según diuresis residual y peso entre sesiones.');if(w)tx.push('Agua: beber ≈'+fmt(w.beber)+' ml al día (necesita '+fmt(w.nec)+' ml; '+wt+').');
   if(r.indicacion==='dietaPrimero')tx.push('Medidas dietéticas primero; si no bastan:');
   const nom=x2?x2.p.n+' '+fmt(x2.a.ml)+' ml':r.formula.texto.replace(/^F/,'f');tx.push('- '+nom[0].toUpperCase()+nom.slice(1)+': '+(r.indicacion==='enteralOral'?(n2?n2+' envases al día, repartidos':'cubrir todas las necesidades, repartida')+' en 5–6 tomas.':n2===1?'1 envase a media mañana o al acostarse.':'1 envase a media mañana y 1 al acostarse.'))}
   else{res=caja('Indicación',r.titulo,'','g');det=lista('Dieta',r.dieta);tx.push(r.titulo+'.')}}else res=caja('Pauta','—','Marca deglución, ingesta y dieta','g')}
 if(tab==='3'){$('sh').textContent='Necesidades y SNG';if(s){av.push(...s.avisos.filter(x=>!/^Cada toma/.test(x)));if(p.has('dialisis'))av.push('En diálisis el agua se ajusta a la diuresis residual y al peso entre sesiones: revisar el balance antes de añadirla.');if(s.prot<prot*.9)av.push('La fórmula aporta '+s.prot+' g de proteínas y necesita '+fmt(prot)+' g: elegir una más proteica o añadir módulo de proteína.');
   res=caja('Energía',fmt(s.kcal)+' kcal',val('kk')+' kcal/kg')+caja('Proteínas',fmt(prot)+' g','la fórmula da '+s.prot+' g')+(p.has('dialisis')?caja('Agua de la fórmula',fmt(s.aguaFormula)+' ml','añadir solo según diuresis'):caja('Agua que falta',fmt(Math.max(0,s.aguaNec-s.aguaFormula))+' ml','de '+fmt(s.aguaNec)+'; la fórmula ya da '+fmt(s.aguaFormula)))+caja('Volumen',fmt(s.vol)+' ml/día',fmt(s.den.kcalMl,2)+' kcal/ml')+caja('Ritmo final',s.modo==='continua'?s.ritmo+' ml/h':s.tomas.n+' tomas de '+s.tomas.ml+' ml',s.modo==='continua'?'en '+s.horas+' h con bomba':'a las '+s.tomas.horario,'g');
   const lv=s.lavados?s.lavados.total:s.tomas.n*50,cu='La fórmula aporta '+fmt(s.aguaFormula)+(p.has('dialisis')?' ml de agua':' de los '+fmt(s.aguaNec)+' ml que necesita')+' y los lavados ≈'+fmt(lv)+'.',ex=p.has('dialisis')?'No añadir agua sin revisar diuresis y balance.':s.aguaExtra>0?'Añadir ≈'+fmt(s.aguaExtra)+' ml/día por la sonda, restando los sueros y el agua de la medicación.':'No hace falta más agua salvo pérdidas.',lav=s.lavados?s.lavados.txt:'50 ml de agua tras cada toma';
   det=lista('Progresión',s.pasos.map(x=>x.txt))+lista('Agua',[cu,'Lavados: '+lav+'.',ex].concat(p.has('dialisis')?[]:['Mientras se sube la nutrición, la fórmula aporta menos agua: completar hasta el total con agua o sueros.']))+lista('Controles',['Cabecero a 30–45° durante la infusión y 1 h después.'].concat(via.gastrica?['Residuo gástrico cada 6–8 h las primeras 24 h y luego cada 12–24 h; más de 200 ml es mala tolerancia.']:[],['Glucemia capilar cada 6–8 h los primeros días.','Iones y función renal a las 48 h y luego cada semana; peso 2 veces por semana.']));
   tx.push(nec);tx.push('- '+(x3?x3.p.n:'Fórmula '+(p.has('malabsorcion')?'peptídica ':p.has('diabetes')?'para diabetes ':'')+(hp?'hiperproteica':'normoproteica')+' de '+fmt(s.den.kcalMl,1).replace(',0','')+' kcal/ml')+' por '+via.nombre.replace(/ \(.*/,'').toLowerCase()+': '+fmt(s.vol)+' ml/día, '+(s.modo==='continua'?s.ritmo+' ml/h en '+s.horas+' h.':s.tomas.n+' tomas de '+s.tomas.ml+' ml ('+s.tomas.horario+').'));
   tx.push('- Inicio: '+s.pasos.map(x=>x.txt.replace(/\.$/,'')).join('; ')+'.');tx.push('- Agua: '+lav+'. '+cu+' '+ex);if(ra.alto)tx.push('- Riesgo de realimentación: tiamina 100 mg antes de empezar y diaria 5–7 días; fósforo, potasio y magnesio diarios los primeros 3 días.');tx.push('- Cabecero a 30–45°.')}
  else res=caja('Pauta','—',d.obeso?'Marca el sexo':'Escribe el peso','g')}
 $('avisos').innerHTML=av.map(x=>`<div class="aviso">${esc(x)}</div>`).join('');$('res').innerHTML=res;$('det').innerHTML=det;$('report').value=tx.filter(Boolean).join('\n');$('copy').disabled=!tx.length;
}
/* Vademécum: por boca o por sonda. Los botones filtran dentro de la vía elegida; el buscador mira en las dos. */
const VIAS={oral:P.filtrar(L,{via:'oral'}),sonda:P.filtrar(L,{via:'sonda'})},TIPOS=[],GV=[['Por dieta','dieta'],['Por patología','patologia']];
for(const [h,m] of GV)for(const [o,t] of P.OPCIONES[m]){const l=P.deOpcion(L,m,o);if(l.length)TIPOS.push({h,t:t.replace(' - ',' e ').toLowerCase().replace(/^./,c=>c.toUpperCase()).replace(' e normo',' y normo'),l})}
{const ya=new Set(TIPOS.flatMap(t=>t.l));TIPOS.splice(TIPOS.findIndex(t=>t.h!==GV[0][0]),0,{h:GV[0][0],t:'Otros',l:L.filter(p=>!ya.has(p))})}const vs=[null,null];let vv='oral';
$('vv').innerHTML=[['oral','Oral'],['sonda','Por sonda']].map(([v,t])=>`<button type="button" class="vv" data-w="${v}">${t} <small>${VIAS[v].length}</small></button>`).join('');
$('vt').innerHTML=GV.map(([h])=>`<div><h3>${h}</h3><div class="vg">${TIPOS.map((t,i)=>t.h===h?`<button type="button" class="vb" data-v="${i}">${t.t} <small></small></button>`:'').join('')}</div></div>`).join('');
const linea=p=>{if(p.c&&p.c.kcal&&p.c.p!=null&&(p.via==='sonda'||p.via==='ambas'&&vv==='sonda'))return fmt(p.c.kcal,2)+' kcal/ml, '+fmt(p.c.p,1)+' g de proteínas/100 ml';const a=P.aporteEnvase(p);return a?fmt(a.ml)+' ml: '+fmt(a.kcal)+' kcal, '+fmt(a.prot)+' g de proteínas':p.g==='espesante'||p.g==='modulo'?p.cat:p.c&&p.c.kcal?P.resumenComposicion(p):'Sin composición publicada'};
function vade(){const q=$('vq').value.trim();$('vt').hidden=$('vv').hidden=!!q;const base=VIAS[vv];document.querySelectorAll('.vv').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===vv));const hay=vs.some(x=>x!=null),en=(l,x)=>x==null?l:l.filter(p=>TIPOS[x].l.includes(p));let l=q?P.filtrar(L,{q}):hay?en(en(base,vs[0]),vs[1]):[];l=[...l].sort((a,b)=>a.n.localeCompare(b.n));
 document.querySelectorAll('.vb').forEach((b,i)=>{const g=TIPOS[i].h===GV[0][0]?0:1,n=en(TIPOS[i].l.filter(p=>base.includes(p)),vs[1-g]).length;b.hidden=!TIPOS[i].l.some(p=>base.includes(p));b.setAttribute('aria-pressed',vs[g]===i);b.disabled=!n&&vs[g]!==i;b.querySelector('small').textContent=n});
 $('vgo').hidden=q||!hay;$('vgo').textContent='Ver '+(l.length===1?'1 producto':l.length+' productos')+' ↓';$('vc').textContent=q||hay?(l.length===1?'1 producto':l.length+' productos')+'. Pulsa uno para ver sabores y códigos.':'Escribe un nombre o elige dieta, patología o las dos.';
 $('vl').innerHTML=l.map(p=>`<details><summary><div><b>${esc(p.n)}</b><span>${esc(linea(p))}${p.fib===1?' · con fibra':p.fib===0?' · sin fibra':''}</span>${etiquetas(p,true)}</div>${p.p.length===1?`<em>CN ${esc(p.p[0][0])}</em>`:`<em>${p.p.length} códigos</em>`}</summary><div class="in">${esc(p.lab)} · ${esc(p.cat)}<ul>${p.p.map(x=>`<li><strong>CN ${esc(x[0])}</strong> ${esc(x[1])}</li>`).join('')}</ul><button type="button" class="btn" data-c="${esc(p.n+' ('+linea(p)+'). CN '+p.p.map(x=>x[0]).join(', '))}">Copiar</button></div></details>`).join('')}
$('vq').addEventListener('input',vade);$('vv').addEventListener('click',e=>{const b=e.target.closest('.vv');if(b&&b.dataset.w!==vv){vv=b.dataset.w;vs.forEach((x,g)=>{if(x!=null&&!TIPOS[x].l.some(p=>VIAS[vv].includes(p)))vs[g]=null});vade()}});$('vt').addEventListener('click',e=>{const b=e.target.closest('.vb');if(b){const i=+b.dataset.v,g=TIPOS[i].h===GV[0][0]?0:1;vs[g]=vs[g]===i?null:i;vade()}});$('vgo').addEventListener('click',()=>$('vc').scrollIntoView({behavior:'smooth'}));
$('vl').addEventListener('click',async e=>{const b=e.target.closest('[data-c]');if(b){try{await navigator.clipboard.writeText(b.dataset.c);b.textContent='Copiado'}catch{b.textContent=b.dataset.c}}});vade();
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(b){tab=b.dataset.t;history.replaceState(null,'','#'+ANCLA[tab]);colocar();update()}});
/* Cada pestaña tiene su enlace directo: #desnutricion, #suplementos, #sonda, #vademecum. */
const ANCLA={1:'desnutricion',2:'suplementos',3:'sonda',5:'vademecum'},ir=()=>{const t=Object.keys(ANCLA).find(k=>'#'+ANCLA[k]===location.hash);if(t){tab=t;colocar();update()}};addEventListener('hashchange',ir);
document.addEventListener('click',e=>{const b=e.target.closest('.calc');if(b)abrir(b);else if(e.target===$('ficha'))$('ficha').close()});
document.addEventListener('input',e=>{if(e.target.id!=='report'){$('status').textContent='';update()}});
$('lay').addEventListener('click',e=>{const b=e.target.closest('.pr'),m=e.target.closest('[data-mas]');if(b){const n=b.dataset.n;if(b.dataset.k==='2')sel2=sel2===n?null:n;else sel3=sel3===n?null:n;update()}if(m){if(m.dataset.mas==='2')ver2=99;else ver3=99;update()}});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('report').value);$('status').textContent='Copiado.'}catch{$('report').select();document.execCommand('copy');$('status').textContent='Copiado.'}});
$('reset').addEventListener('click',()=>{document.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(x=>x.checked=false);document.querySelectorAll('#nPeso input,#nMas input[type=number]').forEach(x=>x.value='');$('cuando').value='';ult={};sel2=sel3=null;ver2=ver3=5;tab='1';history.replaceState(null,'','#'+ANCLA[tab]);document.querySelectorAll('.opc').forEach(x=>x.open=false);document.querySelectorAll('.blo').forEach(x=>x.open=false);colocar();update()});
colocar();update();ir();
})();
