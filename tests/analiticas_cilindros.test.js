// Analíticas · cilindros del sedimento urinario: lectura y comentario en «Revisión».
// node --test tests/analiticas_cilindros.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con, limpio } = require('./ayudas');

const L = cargar();
const tipos = (t) => Array.from(L.castReview(L.parse(t).items).casts, (c) => c.name);
const informe = (t) => L.format(L.parse(t), { ...L.defaults }).output;

test('Cilindros: cada forma de escribirlos lleva a su tipo', () => {
  const casos = {
    'Escasos cilindros hialinos': ['Hialinos'], 'Cilindros granulosos 2-5/campo': ['Granulosos'], 'Cilindros hialino-granulosos': ['Granulosos'],
    'Cilindros granulosos marrones': ['Granulosos marrones'], 'Cilindros céreos': ['Céreos'], 'Cilindros hemáticos': ['Hemáticos'],
    'Cilindros eritrocitarios': ['Hemáticos'], 'Cilindros de hematíes': ['Hemáticos'], 'Cilindros leucocitarios': ['Leucocitarios'],
    'Cilindros epiteliales': ['Epiteliales (células tubulares)'], 'Cilindros grasos': ['Grasos'], 'Cilindros lipídicos': ['Grasos'],
    'Cilindros de hemoglobina': ['De hemoglobina'], 'Cilindros de mioglobina': ['De mioglobina'], 'Cilindros biliares': ['De bilirrubina'],
    'Cilindros bacterianos': ['Bacterianos'], 'Cilindros cristalinos': ['De cristales'], 'Cilindros mixtos': ['Mixtos o celulares'],
    'Escasos cilindros': ['Tipo no indicado'], 'Cilindros 3/campo': ['Tipo no indicado'],
  };
  for (const [t, esperado] of Object.entries(casos)) {
    assert.deepEqual(tipos('ORINA\n' + t), esperado, t);
    assert.deepEqual(tipos('Sedimento urinario: 3-5 leucocitos/campo, ' + t), esperado, t);
  }
});

test('Cilindros: varios tipos en una lista, sin arrastrar células ni cristales', () => {
  assert.deepEqual(tipos('Sedimento urinario: cilindros hialinos, granulosos y céreos'), ['Granulosos', 'Céreos', 'Hialinos']);
  assert.deepEqual(tipos('Sedimento urinario: escasos cilindros hialinos y escasos cristales de oxalato'), ['Hialinos']);
  assert.deepEqual(tipos('Sedimento urinario: cilindros hialinos, células epiteliales, bacterias, leucocitos aislados'), ['Hialinos']);
  assert.deepEqual(tipos('Sedimento urinario: células epiteliales y cilindros hialinos'), ['Hialinos']);
});

test('Cilindros: ausentes, cero, pendientes o dentro del intervalo no generan comentario', () => {
  for (const t of ['No se observan cilindros', 'Cilindros: No se observan', 'Cilindros: ausentes', 'Cilindros Negativo', 'Sin cilindros', 'Cilindros hialinos 0 /campo',
    'Cilindros hialinos 0,13 /µL (0 - 1)', 'Cilindros: pendiente', 'No se observan cilindros hemáticos ni granulosos', 'Células de epitelio cilíndrico']) assert.deepEqual(tipos('ORINA\n' + t), [], t);
  assert.deepEqual(tipos('ORINA\nCilindros hialinos sin cilindros hemáticos'), ['Hialinos']);
  assert.deepEqual(tipos('ORINA\nNo se observan cilindros salvo hialinos aislados'), ['Hialinos']);
  assert.deepEqual(tipos('ORINA\nCilindros hialinos * 3 /campo (0 - 1)'), ['Hialinos']);
});

test('Cilindros: en línea propia no se pierden y van con el resto del sedimento', () => {
  assert.equal(informe('SEDIMENTO URINARIO\nCilindros hialinos Escasos\nCilindros granulosos * 5 /campo (0 - 1)'), '- Orina: sedimento: cilindros hialinos escasos, cilindros granulosos 5 /campo.');
  assert.equal(informe('Sedimento urinario\n\nDe 5 a 10 hematíes/campo\n\nEscasos cilindros\nhialinos.\n\nModerados cilindros hemáticos'),
    '- Orina: sedimento: de 5 a 10 hematíes/campo, escasos cilindros hialinos, moderados cilindros hemáticos.');
  assert.equal(informe('ORINA\nCilindros\nNo se observan'), '- Orina: sedimento: cilindros no se observan.');
});

test('Revisión: bloque de cilindros; no entra en el informe y se borra al empezar otra', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', 'Sedimento urinario: moderados cilindros hemáticos, escasos cilindros hialinos');
  await c.pulsar('#processBtn');
  await c.pulsar('#castBlock > summary');
  assert.match(limpio(await c.page.$eval('#castBlock', (e) => e.innerText)), /Cilindros en el sedimento Hemáticos, Hialinos Hemáticos .*glomerulonefritis.* Hialinos Inespecíficos/);
  assert.equal(await c.texto('countWarning'), '1 alterado');
  assert.doesNotMatch(await c.texto('issuesPreview'), /Sin valores alterados/);
  await c.page.locator('#castBlock .autoRow summary', { hasText: 'Hemáticos' }).click();
  assert.match(await c.page.$eval('#castBlock', (e) => e.innerText), /Puede relacionarse con\s+Glomerulonefritis/);
  // Javier: solo significado y relaciones, sin sugerencias de manejo.
  assert.doesNotMatch(JSON.stringify(L.castReview(L.parse('ORINA\nCilindros hemáticos, leucocitarios, grasos y céreos').items).casts), /pedir|revisar|valorar|completar|preferente/i);
  assert.doesNotMatch(await c.page.$eval('#outputText', (e) => e.value), /glomerul|Inespec/i);
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.locator('#castBlock').isHidden(), true);
}));
