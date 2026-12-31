// Analíticas · índices sugeridos (se calculan al pulsar) y LCR corregido por hematíes.
// node --test tests/analiticas_sugeridos.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con, limpio } = require('./ayudas');

const procesar = async (c, texto) => { await c.escribir('rawInput', texto); await c.pulsar('#processBtn'); };
// Tarjetas de un índice sugerido, por su clave.
const IDS = { anionGap: ['anionGap', 'anionGapCorr'], lcrCorr: ['lcrLeu', 'lcrProt'] };
const sugeridos = (c) => c.page.$$eval('#suggestBlock [data-suggest]', (l) => l.map((e) => e.dataset.suggest));
const fila = async (c, id) => limpio(await c.page.$$eval((IDS[id] || [id]).map((x) => `[data-index="${x}"]`).join(), (l) => l.map((e) => e.textContent).join(' ')));
const calcular = (c, id) => c.pulsar(`[data-suggest="${id}"]`);
const HEPATICO = 'BIOQUÍMICA\nGPT 300 U/L (0-55)\nFosfatasa alcalina 150 U/L (40-150)';

test('Se sugiere, se calcula e interpreta al pulsar, y solo entra en el informe si se añade', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, HEPATICO);
  assert.deepEqual(await sugeridos(c), ['rFactor']);
  assert.match(await c.texto('suggestList'), /^Factor R GPT\/ALT 300 U\/L$/);
  assert.equal(await c.page.isVisible('#indicesDetails'), false); // no se calcula solo
  await calcular(c, 'rFactor');
  assert.equal(await c.page.isVisible('#suggestBlock'), false);
  assert.match(await fila(c, 'rFactor'), /^Factor R ?5,5 ?Hepatocelular/);
  assert.doesNotMatch(await c.texto('outputText'), /Factor R/);
  assert.equal(await c.page.isChecked('#optRFactor'), false);
  await c.page.click('[data-index="rFactor"] .resultActions button');
  assert.match(await c.texto('outputText'), /FA 150 U\/L, Factor R 5,5\./);
  // Al empezar otra analítica no queda nada de la anterior.
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.isVisible('#suggestBlock'), false);
  await procesar(c, HEPATICO);
  assert.doesNotMatch(await c.texto('outputText'), /Factor R/);
}));

test('Con la preferencia activada no se sugiere; si se activa después, entra en el informe', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, HEPATICO);
  await calcular(c, 'rFactor');
  await c.page.evaluate(() => document.getElementById('optRFactor').click());
  assert.deepEqual(await sugeridos(c), []);
  assert.match(await c.texto('outputText'), /Factor R 5,5/);
}));

test('Analítica normal: ninguna sugerencia', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'HEMOGRAMA\nHemoglobina 14 g/dL (12-16)\nHematíes 4,6 x10^6/µL (4,3-5,8)\nVCM 90 fL (80-100)\nBIOQUÍMICA\nGlucosa 95 mg/dL (70-110)\nSodio 140 mmol/L (135-145)\nCreatinina 0,8 mg/dL (0,5-1,1)\nGPT 20 U/L (0-55)\nFosfatasa alcalina 90 U/L (40-150)');
  assert.deepEqual(await sugeridos(c), []);
  assert.equal(await c.page.isVisible('#indicesDetails'), false);
}));

test('Sodio corregido con glucosa >250: interpreta si la hiponatremia se explica por la glucosa', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nGlucosa 600 mg/dL (70-110)\nSodio 128 mmol/L (135-145)');
  assert.deepEqual(await sugeridos(c), ['sodiumCorr', 'tonicity']);
  await calcular(c, 'sodiumCorr');
  // 128 + 2,4 × 5 = 140; con 1,6, 136.
  assert.match(await fila(c, 'sodiumCorr'), /140 mmol\/L ?Normal: lo explica la hiperglucemia.*136 mmol\/L/);
}));

test('Sodio >145: déficit de agua libre con peso y sexo, sin perder el foco al escribir', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nSodio 165 mmol/L (135-145)');
  assert.deepEqual(await sugeridos(c), ['water']);
  await calcular(c, 'water');
  await c.page.click('[data-from="patientWeight"]');
  await c.page.keyboard.type('70');
  assert.equal(await c.page.evaluate(() => document.activeElement.dataset.from), 'patientWeight');
  await c.page.selectOption('[data-from="patientSex"]', 'male');
  // 70 × 0,6 × (165/145 − 1) = 5,79 L.
  assert.match(await fila(c, 'water'), /5,79 L.*de 165 a 145 mmol\/L/);
  await c.page.click('[data-from="patientAge"]');
  await c.page.keyboard.type('80');
  assert.match(await fila(c, 'water'), /4,83 L/); // 70 × 0,5
  await c.page.click('[data-index="water"] .resultActions button');
  assert.match(await c.texto('outputText'), /Déficit de agua libre: 4,83 L/);
}));

test('Acidosis metabólica: anion gap y delta-delta; con anion gap normal no se sugiere delta', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nSodio 140 mmol/L\nCloro 100 mmol/L\nGASOMETRÍA VENOSA\npH 7,20\npCO2 30 mmHg\nHCO3 12 mmol/L');
  assert.deepEqual(await sugeridos(c), ['anionGap', 'deltaRatio']);
  await calcular(c, 'deltaRatio');
  // (28−12)/(24−12) = 1,33
  assert.match(await fila(c, 'deltaRatio'), /1,33.*anion gap elevado aislada/);
  await c.pulsar('#newInputBtn');
  await procesar(c, 'BIOQUÍMICA\nSodio 140 mmol/L\nCloro 116 mmol/L\nGASOMETRÍA VENOSA\npH 7,25\npCO2 32 mmHg\nHCO3 14 mmol/L');
  assert.deepEqual(await sugeridos(c), ['anionGap']);
}));

test('Umbrales de sugerencia: glucosa >250 y sodio >145; con la preferencia, el sodio corregido sale desde 200', () => con('editor_analiticas.html', async (c) => {
  const con2 = async (glucosa, sodio) => { await procesar(c, `BIOQUÍMICA\nGlucosa ${glucosa} mg/dL (70-110)\nSodio ${sodio} mmol/L (135-145)`); const s = await sugeridos(c); await c.pulsar('#newInputBtn'); return s; };
  assert.deepEqual(await con2(250, 145), []);
  assert.deepEqual(await con2(251, 145), ['sodiumCorr', 'tonicity']);
  assert.deepEqual(await con2(100, 146), ['water']);
  await c.page.evaluate(() => document.getElementById('optSodiumCorr').click());
  await procesar(c, 'BIOQUÍMICA\nGlucosa 220 mg/dL (70-110)\nSodio 130 mmol/L (135-145)');
  assert.match(await c.texto('outputText'), /corregido/i);
}));

test('Creatinina alta con orina: FeNa y FeUrea', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nCreatinina 3,0 mg/dL (0,5-1,1)\nUrea 150 mg/dL (17-43)\nSodio 138 mmol/L (135-145)\nBIOQUÍMICA DE ORINA\nSodio en orina 15 mmol/L\nCreatinina en orina 120 mg/dL\nUrea en orina 1200 mg/dL');
  assert.deepEqual(await sugeridos(c), ['fena', 'feurea', 'ureaCreat']);
}));

test('LCR con hematíes: usa el hemograma si lo hay; si no, 1 por cada 1.000; proteínas 1 mg/dL por cada 1.000', () => con('editor_analiticas.html', async (c) => {
  const lcr = 'LCR\nHematíes 10000 /µL\nLeucocitos 40 /µL\nProteínas 80 mg/dL\nGlucosa 60 mg/dL';
  await procesar(c, 'HEMOGRAMA\nHematíes 5,0 x10^6/µL (4,3-5,8)\nLeucocitos 10,0 x10^3/µL (4-11)\n' + lcr);
  assert.deepEqual(await sugeridos(c), ['lcrCorr']);
  await calcular(c, 'lcrCorr');
  // Esperables 10.000 × 10.000/5.000.000 = 20 → 20/µL; proteínas 80 − 10 = 70.
  assert.match(await fila(c, 'lcrCorr'), /20 \/µL ?Siguen altos.*esperables por la sangre 20 \(hematíes.*70 mg\/dL ?Siguen altas/);
  for (const id of ['lcrLeu', 'lcrProt']) await c.page.click(`[data-index="${id}"] .resultActions button`);
  assert.match(await c.texto('outputText'), /LCR: .*leucocitos corregidos por hematíes 20\/µL, proteínas corregidas por hematíes 70 mg\/dL\./);
  await c.pulsar('#newInputBtn');
  await procesar(c, lcr.replace('40 /µL', '12 /µL'));
  await calcular(c, 'lcrCorr');
  assert.match(await fila(c, 'lcrCorr'), /2 \/µL.*No descarta meningitis.*1 por cada 1\.000/);
  await c.pulsar('#newInputBtn');
  await procesar(c, lcr.replace('10000', '40'));
  assert.deepEqual(await sugeridos(c), []);
}));
