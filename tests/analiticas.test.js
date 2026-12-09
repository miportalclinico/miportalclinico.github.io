/* Lector de texto de analíticas (editor_analiticas.js), sin navegador.
 * Cada caso es un texto inventado o anonimizado en tests/analiticas/casos/X.txt
 * y lo que debe leerse en X.esperado.txt. Para ver qué lee ahora un texto:
 *   node tests/analiticas/lector.js tests/analiticas/casos/X.txt
 * Para crear o rehacer el .esperado.txt de un caso (revísalo antes de subirlo):
 *   node tests/analiticas.test.js --actualizar X */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar, describir} = require('./analiticas/lector.js');

const DIR = path.join(__dirname, 'analiticas', 'casos');
const L = cargar();
const casos = fs.readdirSync(DIR).filter(f => f.endsWith('.txt') && !f.endsWith('.esperado.txt')).sort();

const i = process.argv.indexOf('--actualizar');
if (i > 0) {
  for (const nombre of process.argv.slice(i + 1)) {
    const base = path.join(DIR, nombre.replace(/\.txt$/, ''));
    fs.writeFileSync(base + '.esperado.txt', describir(L, fs.readFileSync(base + '.txt', 'utf8')));
    console.log('Escrito ' + base + '.esperado.txt');
  }
  process.exit(0);
}

test('Hay casos de analíticas y todos tienen resultado esperado', () => {
  assert.ok(casos.length >= 10);
  for (const f of casos) assert.ok(fs.existsSync(path.join(DIR, f.replace(/\.txt$/, '.esperado.txt'))), 'Falta ' + f.replace(/\.txt$/, '.esperado.txt'));
});

for (const f of casos) {
  test('Analítica: ' + f.replace(/\.txt$/, '').replace(/_/g, ' '), () => {
    const esperado = path.join(DIR, f.replace(/\.txt$/, '.esperado.txt'));
    if (!fs.existsSync(esperado)) return;
    assert.equal(describir(L, fs.readFileSync(path.join(DIR, f), 'utf8')), fs.readFileSync(esperado, 'utf8'));
  });
}
