// Analíticas · orientación de los líquidos biológicos en «Revisión».
// node --test tests/analiticas_liquidos.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con, limpio } = require('./ayudas');
const { cargar } = require('./analiticas/lector.js');

const L = cargar();
const orienta = (texto) => L.fluidReview(L.parse(texto).items).fluids[0];
const titulos = (texto) => orienta(texto).conclusions.map((c) => c.title).join(' | ');
const SANGRE = 'BIOQUÍMICA\nGlucosa 100 mg/dL\nAlbúmina 2,8 g/dL\nProteínas totales 7 g/dL\nLDH 200 U/L (0-250)\n';
const lcr = (leu, dif, prot, glu, mas = '') => `${SANGRE}LCR\nLeucocitos ${leu} /µL\n${dif}\nProteínas ${prot} mg/dL\nGlucosa ${glu} mg/dL\n${mas}`;

test('LCR: bacteriana, vírica, tuberculosa o fúngica, disociación y normal', () => {
  assert.match(titulos(lcr(1800, 'PMN 92 %', 250, 15)), /^Sugiere meningitis bacteriana$/);
  assert.match(titulos(lcr(150, 'Linfocitos 90 %', 70, 60)), /^Sugiere meningitis vírica$/);
  assert.match(titulos(lcr(200, 'Linfocitos 80 %', 180, 25)), /glucosa baja: sugiere tuberculosa o fúngica/);
  assert.match(titulos(lcr(2, '', 120, 60)), /Proteínas altas sin pleocitosis/);
  assert.match(titulos(lcr('<5', '', 30, 60)), /Sin pleocitosis/);
});

test('LCR dudoso: no se fuerza un diagnóstico', () => {
  // Neutrófilos sin más datos de bacteriana: puede ser vírica precoz.
  assert.match(titulos(lcr(120, 'PMN 70 %', 60, 65)), /Predominio de neutrófilos sin otros datos/);
  assert.match(titulos(lcr(120, '', 60, 65)), /Pleocitosis sin diferencial/);
  // Sin glucosa no se llama vírica.
  assert.match(titulos('LCR\nLeucocitos 120 /µL\nLinfocitos 90 %'), /^Predominio linfocitario$/);
  assert.match(titulos('LCR\nGlucosa 60 mg/dL'), /no se puede orientar/);
  // Glucosa sérica alta: manda el cociente, no la cifra absoluta (60/200 = 0,3).
  assert.match(titulos(lcr(120, 'Linfocitos 90 %', 60, 60).replace('Glucosa 100', 'Glucosa 200')), /glucosa baja/);
});

test('LCR con sangre: usa los leucocitos corregidos', () => {
  const t = titulos(lcr(12, 'PMN 70 %', 55, 60, 'Hematíes 10000 /µL'));
  assert.match(t, /explicables por la sangre/);
  assert.match(t, /LCR con hematíes/);
  assert.doesNotMatch(t, /bacteriana/);
});

const sin = (leu, pmn, cr = '') => `LÍQUIDO SINOVIAL\nLeucocitos ${leu} /µL\nPMN ${pmn} %\n${cr}`;
test('Sinovial: séptico, cristales, inflamatorio y mecánico', () => {
  assert.match(titulos(sin('85.000', 95, 'Cristales: No se observan')), /^Sugiere artritis séptica$/);
  assert.match(titulos(sin('30.000', 93)), /^Sugiere artritis séptica$/);
  assert.match(titulos(sin('18.000', 80, 'Se observan cristales de urato monosódico')), /cristales: gota/);
  assert.match(titulos(sin('70.000', 92, 'Cristales: pirofosfato cálcico')), /cristales, con recuento en rango séptico/);
  assert.match(titulos(sin('12.000', 75)), /^Sugiere líquido inflamatorio$/);
  assert.match(titulos(sin('600', 10)), /no inflamatorio/);
});

test('Cristales negativos no se toman por positivos y se leen en el informe', () => {
  for (const c of ['Cristales: Negativo', 'No se observan cristales', 'Cristales de urato: negativo', 'Cristales: no se observan cristales de urato, pirofosfato', 'Cristales: no se observan cristales de urato ni de pirofosfato']) {
    assert.match(titulos(sin('12.000', 75, c)), /^Sugiere líquido inflamatorio$/, c);
  }
  assert.match(titulos(sin('12.000', 75, 'Cristales: no se observan de urato, se observan de pirofosfato')), /: pirofosfato/);
  const p = L.parse(sin('12.000', 75, 'Se observan cristales de urato monosódico'));
  assert.match(L.format(p, L.defaults).output, /cristales de urato monosódico/);
});

test('Ascítico: peritonitis espontánea o secundaria, sin peritonitis y GASA con proteínas', () => {
  const a = (leu, pmn, prot, glu, mas = '') => `${SANGRE}LÍQUIDO ASCÍTICO\nLeucocitos ${leu} /µL\nPMN ${pmn} %\nAlbúmina 0,8 g/dL\nProteínas ${prot} g/dL\nGlucosa ${glu} mg/dL\n${mas}`;
  assert.match(titulos(a(900, 80, '0,9', 100)), /Sugiere peritonitis bacteriana \| Sugiere hipertensión portal/);
  assert.match(titulos(a(9000, 90, '3,0', 20, 'LDH 600 U/L')), /Sugiere peritonitis bacteriana secundaria/);
  assert.match(titulos(a(300, 20, '1,5', 100)), /Sin datos de peritonitis/);
  // 1.000 × 60 % − 100.000/250 = 200 PMN: la sangre lo explica.
  assert.match(titulos(a(1000, 60, '1,5', 100, 'Hematíes 100000 /µL')), /Sin datos de peritonitis/);
  assert.match(orienta(a(300, 20, '3,2', 100)).conclusions[1].detail, /insuficiencia cardiaca/);
});

test('Pleural: complicado, tuberculosis y trasudado', () => {
  const p = (x) => `${SANGRE}LÍQUIDO PLEURAL\n${x}`;
  assert.match(titulos(p('pH 7,05\nGlucosa 30 mg/dL\nPMN 90 %\nProteínas 4,5 g/dL\nLDH 1500 U/L')), /complicado o empiema/);
  assert.match(titulos(p('pH 7,35\nGlucosa 80 mg/dL\nMononucleares 90 %\nProteínas 5 g/dL\nLDH 400 U/L\nADA 60 U/L')), /tuberculosis pleural/);
  assert.match(titulos(p('pH 7,42\nGlucosa 95 mg/dL\nMononucleares 80 %\nProteínas 1,8 g/dL\nLDH 80 U/L')), /^Sugiere trasudado$/);
});

test('En pantalla: aparece con líquidos, no entra en el informe y desaparece sin ellos', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', lcr(1800, 'PMN 92 %', 250, 15));
  await c.pulsar('#processBtn');
  assert.match(limpio(await c.page.$eval('#fluidBlock', (e) => e.textContent)), /LCR.*Sugiere meningitis bacteriana.*Leucocitos 1\.800\/µL/);
  assert.doesNotMatch(await c.texto('outputText'), /meningitis/);
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.isVisible('#fluidBlock'), false);
  await c.escribir('rawInput', 'BIOQUÍMICA\nGlucosa 95 mg/dL');
  await c.pulsar('#processBtn');
  assert.equal(await c.page.isVisible('#fluidBlock'), false);
}));

test('Tabla de rangos: marca dónde cae cada valor y solo eso', () => {
  const marcadas = (texto) => { const t = orienta(texto).table; return Array.from(t.rows, (r) => r.cells.map((x, i) => (x.hit ? t.head[i + 2] : null)).filter(Boolean).join('+')); };
  const s = marcadas(sin('18.000', 80, 'Se observan cristales de urato'));
  assert.deepEqual(s.slice(0, 3), ['Inflamatorio', 'Inflamatorio+Séptico', 'Inflamatorio']);
  assert.equal(marcadas(sin('600', 10))[0], 'No inflamatorio');
  const l = marcadas(lcr(1800, 'PMN 92 %', 250, 15));
  assert.deepEqual(l.slice(1, 3), ['Bacteriana', 'Bacteriana']);
  assert.equal(l[4], 'Bacteriana+Tuberculosa+Fúngica+Carcinomatosa');
  // Sin el dato no se marca nada.
  assert.deepEqual(marcadas('LCR\nLeucocitos 3 /µL'), ['', 'Normal', '', '', '', '', '']);
});

test('En pantalla: la tabla se abre al pulsar el nombre del líquido y sigue abierta al redibujar', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', sin('18.000', 80));
  await c.pulsar('#processBtn');
  assert.equal(await c.page.isVisible('#fluidTable-sinovial'), false);
  await c.pulsar('#fluidBlock > summary');
  await c.page.click('[data-fluid="sinovial"] .fluidTitle');
  assert.equal(await c.page.isVisible('#fluidTable-sinovial'), true);
  assert.match(limpio(await c.page.$eval('#fluidTable-sinovial', (e) => e.textContent)), /18\.000.*✓ 2\.000–50\.000/);
  await c.pulsar('#regenBtn');
  assert.equal(await c.page.isVisible('#fluidTable-sinovial'), true);
}));

test('LCR: presión de apertura, proteínas en el límite y citología', () => {
  assert.match(titulos(lcr(2, '', 30, 60, 'Presión de apertura 32 cmH2O')), /Sin pleocitosis.*Presión de apertura alta/);
  assert.match(orienta(lcr(2, '', 30, 60, 'Presión de apertura 32 cmH2O')).conclusions[1].detail, /hipertensión intracraneal idiopática/);
  // 180 mm de agua = 18 cm: normal.
  assert.doesNotMatch(titulos(lcr(2, '', 30, 60, 'Presión de apertura 180 mmH2O')), /Presión/);
  assert.match(titulos(lcr(2, '', 30, 60, 'Presión de apertura 4 cmH2O')), /Presión de apertura baja/);
  const limite = orienta(lcr(2, '', 56, 60));
  assert.match(limite.conclusions[0].title, /Sin pleocitosis/);
  assert.match(limite.limits.join(' '), /hasta 60 mg/);
  assert.match(titulos(lcr(40, 'Linfocitos 85 %', 180, 25, 'Citología: células malignas compatibles con adenocarcinoma')), /Citología con células malignas/);
  const neg = orienta(lcr(40, 'Linfocitos 85 %', 180, 25, 'Citología: negativa para células malignas'));
  assert.doesNotMatch(neg.conclusions.map((c) => c.title).join(), /Citología/);
  assert.match(neg.limits.join(' '), /citología negativa no descarta/);
  // La presión entra en el informe con su líquido, no como otra cosa.
  assert.match(L.format(L.parse('LCR\nPresión de apertura 32 cmH2O'), L.defaults).output, /LCR: presión de apertura 32 cmH2O/);
});
