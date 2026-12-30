/* Fallos encontrados en la revisión general del 30/12/2026: cada caso se perdía, se leía mal o
 * mezclaba columnas. Textos inventados. node --test tests/analiticas_fallos.test.js */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar} = require('./analiticas/lector.js');
const L = cargar();
const leer = (t) => L.parse(t);
const val = (t, k) => leer(t).items.filter((e) => e.key === k).map((e) => e.raw + (e.unit ? ' ' + e.unit : ''));
const texto = (t) => L.format(leer(t), {...L.defaults}).output;
const avisos = (t) => leer(t).unrecognized.map((x) => x.line + ' ' + x.reason).join(' | ');

const casos = [
  // [nombre, texto, clave, valores]
  ['unidad pegada a la cifra', 'Creatinina 1,2mg/dL', 'creatinina', ['1,2 mg/dL']],
  ['nombre y cifra con guion', 'Creatinina-1,2 mg/dL', 'creatinina', ['1,2 mg/dL']],
  ['«Glu»', 'Glu 110 Cr 1,2 Na 140 K 4,5', 'glucosa', ['110']],
  ['«Cr»', 'Glu 110 Cr 1,2 Na 140 K 4,5', 'creatinina', ['1,2']],
  ['«Ca», «Mg» y «P» sueltos', 'Ca 8,5 mg/dL\nMg 1,8 mg/dL\nP 3,4 mg/dL', 'fosforo', ['3,4 mg/dL']],
  ['«leucos»', 'Hb 9,8, Hto 30, leucos 12000, plaquetas 230000', 'leucocitos', ['12000']],
  ['separador punto y espacio', 'Sodio 140 mmol/L. Potasio 4,2 mmol/L. Cloro 101 mmol/L.', 'cloro', ['101 mmol/L']],
  ['GOT/GPT en una fila', 'GOT/GPT 45/60 U/L', 'alt', ['60 U/L']],
  ['bilirrubina abreviada', 'Bilirrubina T 2,1 mg/dL', 'bili_total', ['2,1 mg/dL']],
  ['HbA1c abreviada', 'Hb A1c 7,2 %', 'hba1c', ['7,2 %']],
  ['filtrado glomerular a secas', 'Filtrado glomerular 45 mL/min/1,73m2', 'fg', ['45 mL/min/1,73m2']],
  ['potasio en orina de 24 h no es de la sangre', 'ORINA DE 24 HORAS\nCreatinina 1.100 mg/24 h\nHEMOGRAMA\nHemoglobina 11 g/dL', 'creatinina', []],
];
for (const [n, t, k, v] of casos) test('Analíticas: ' + n, () => assert.deepEqual([...val(t, k)], v));

test('Analíticas: el intervalo «(15-45)» no se toma por una fecha', () => {
  assert.match(JSON.stringify(leer('Urea 60 mg/dL (15-45)').items[0]), /"low":15|"min":15|15/);
  assert.deepEqual([...val('Creatinina 1,2 mg/dL (30/12)', 'creatinina')], ['1,2 mg/dL']);
});
test('Analíticas: «1,2 -> 1,8» son dos resultados, no se elige uno', () => {
  assert.equal(val('Creatinina 1,2 -> 1,8 mg/dL', 'creatinina').length, 0);
  assert.match(avisos('Creatinina 1,2 -> 1,8 mg/dL'), /Varios resultados/);
});
test('Analíticas: el valor previo entre paréntesis no sustituye al actual', () => {
  assert.deepEqual([...val('Creatinina 1,8 mg/dL (previa 1,1)', 'creatinina')], ['1,8 mg/dL']);
});
test('Analíticas: unidades de células escritas de otra forma', () => {
  for (const u of ['K/µL', 'miles/mm3', '10*3/µL', 'G/L']) assert.match(texto('Leucocitos 12,5 ' + u), /Leucocitos 12\.500\/mm3/, u);
});
test('Analíticas: fila con porcentaje y valor absoluto', () => {
  assert.match(texto('Leucocitos 12,5 10^3/µL\nNeutrófilos 85 % 10,6 10^3/µL'), /neutrófilos 10\.600\/mm3/);
});
test('Analíticas: el resultado de una muestra hemolizada se incluye y lo dice el título', () => {
  const uno = '- Bioquímica (muestra hemolizada): K 6,8 mmol/L.';
  for (const t of ['Potasio 6,8 mmol/L (muestra hemolizada)', 'Potasio 6,8 mmol/L (3,5-5,1) Hemólisis moderada', 'Potasio 6,8 mmol/L\nMuestra hemolizada', 'Potasio hemolizado 6,8 mmol/L', 'K 6,8 mmol/L (hemólisis +++)', uno])
    assert.equal(texto(t), uno, t);
  assert.equal(texto('HEMOGRAMA\nHemoglobina 12 g/dL\nPotasio 6,8 mmol/L (muestra hemolizada)'), '- Hemograma: Hb 12 g/dL.\n' + uno);
  assert.equal(texto('Troponina T 20 ng/L (muestra hemolizada)'), '- Marcadores cardíacos (muestra hemolizada): troponina 20 ng/L.');
});
test('Analíticas: sin hemólisis no se marca, y lo anulado o por repetir sigue fuera', () => {
  assert.equal(texto('Sodio 140 mmol/L\nHemólisis: no'), '- Bioquímica: Na 140 mmol/L.');
  assert.doesNotMatch(texto('Haptoglobina 10 mg/dL. Anemia hemolítica'), /hemolizada/);
  for (const t of ['Potasio 6,8 mmol/L anulada por muestra hemolizada', 'Potasio 6,8 mmol/L. Repetir por hemólisis', 'Potasio 6,8 mmol/L muestra coagulada'])
    assert.equal(val(t, 'potasio').length, 0, t);
});
test('Analíticas: lo que va detrás de un cultivo no se pierde', () => {
  assert.deepEqual([...val('UROCULTIVO\nEscherichia coli >100.000 UFC/mL\nBIOQUÍMICA\nCreatinina 1,2 mg/dL', 'creatinina')], ['1,2 mg/dL']);
  assert.match(texto('Hemocultivo: Escherichia coli\nAmpicilina R\nCeftriaxona S'), /Sensible: ceftriaxona[\s\S]*Resistente: ampicilina/);
});
test('Analíticas: cifras de más y pruebas que no están en el catálogo se avisan', () => {
  assert.match(avisos('Creatinina 1,8, urea 88, algo 120'), /Detrás de Urea/);
  assert.match(avisos('T3 total 80 ng/dL'), /./);
});
test('Analíticas: la copia del propio informe se vuelve a leer', () => {
  assert.match(texto('- Bioquímica: Ca 8,9 mg/dL, Ca iónico 1,02 mmol/L.'), /Ca 8,9 mg\/dL, Ca iónico 1,02 mmol\/L/);
});
