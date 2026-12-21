// Analíticas · índices nuevos: factor R, GASA e índice de Mentzer (pestaña Índices y texto del informe).
// node --test tests/analiticas_indices.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con, limpio } = require('./ayudas');

async function procesar(c, texto, opciones) {
  await c.page.evaluate((ids) => { for (const id of ids) document.getElementById(id).checked = true; }, opciones);
  await c.escribir('rawInput', texto);
  await c.pulsar('#processBtn');
}
const indices = async (c) => limpio(await c.page.$eval('#indicesList', (e) => e.textContent));

test('Factor R con los LSN del laboratorio: hepatocelular, mixto, colestásico; sin elevación no se calcula', () => con('editor_analiticas.html', async (c) => {
  // (300/55)/(150/150) = 5,45 → hepatocelular.
  await procesar(c, 'BIOQUÍMICA\nGOT 180 U/L (5-34)\nGPT 300 U/L (0-55)\nFosfatasa alcalina 150 U/L (40-150)', ['optRFactor']);
  assert.match(await indices(c), /Factor R.*5,5.*Patrón hepatocelular/);
  assert.match(await c.texto('outputText'), /GPT 300 U\/L, FA 150 U\/L, Factor R 5,5\./);
  await c.pulsar('#newInputBtn');
  // (110/55)/(450/150) = 0,67 → colestásico.
  await procesar(c, 'BIOQUÍMICA\nGPT 110 U/L (0-55)\nFosfatasa alcalina 450 U/L (40-150)', ['optRFactor']);
  assert.match(await indices(c), /Factor R.*0,7.*Patrón colestásico/);
  await c.pulsar('#newInputBtn');
  await procesar(c, 'BIOQUÍMICA\nGPT 30 U/L (0-55)\nFosfatasa alcalina 90 U/L (40-150)', ['optRFactor']);
  assert.doesNotMatch(await indices(c), /Factor R/);
}));

test('GASA: albúmina sérica − ascítica, ≥1,1 hipertensión portal; va en la línea del líquido ascítico', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nAlbúmina 3,0 g/dL (3,5-5,2)\nLÍQUIDO ASCÍTICO\nAlbúmina 1,2 g/dL\nProteínas 2,0 g/dL', ['optSaag']);
  assert.match(await indices(c), /GASA.*1,8 g\/dL.*hipertensión portal/);
  assert.match(await c.texto('outputText'), /Líquido ascítico: .*albúmina 1,2 g\/dL, GASA 1,8 g\/dL\./);
  await c.pulsar('#newInputBtn');
  await procesar(c, 'BIOQUÍMICA\nAlbúmina 2,5 g/dL\nLÍQUIDO ASCÍTICO\nAlbúmina 2,0 g/dL', ['optSaag']);
  assert.match(await indices(c), /GASA.*0,5 g\/dL.*causa no portal/);
}));

test('Índice de Mentzer: solo con VCM <80 fL; <13 talasemia, >13 ferropenia', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'HEMOGRAMA\nHematíes 5,9 x10^6/µL (4,3-5,8)\nVCM 62 fL (80-100)', ['optMentzer']);
  assert.match(await indices(c), /Mentzer.*10,5.*rasgo talasémico/);
  await c.pulsar('#newInputBtn');
  await procesar(c, 'HEMOGRAMA\nHematíes 3,6 x10^6/µL (4,3-5,8)\nVCM 70 fL (80-100)', ['optMentzer']);
  assert.match(await indices(c), /Mentzer.*19,4.*ferropenia/);
  await c.pulsar('#newInputBtn');
  await procesar(c, 'HEMOGRAMA\nHematíes 4,6 x10^6/µL (4,3-5,8)\nVCM 90 fL (80-100)', ['optMentzer']);
  assert.doesNotMatch(await indices(c), /Mentzer/);
}));

test('Toda la web pone GOT/AST y GPT/ALT (no AST/GOT)', () => {
  const fs = require('node:fs'); const path = require('node:path');
  const raiz = path.join(__dirname, '..');
  for (const f of ['fib4.html', 'editor_analiticas.html', 'editor_ui.js', 'ranson.html', 'calculadoras.html', 'portal_index_v70.js']) {
    const t = fs.readFileSync(path.join(raiz, f), 'utf8');
    assert.doesNotMatch(t, /AST ?\/ ?GOT|ALT ?\/ ?GPT|\bAST, ALT\b/, f);
  }
});
