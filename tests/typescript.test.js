/* Código TypeScript de src/: sin errores de tipos y con el .js publicado al día.
 * Si falla «al día»: node tests/construir.js y sube también el .js generado. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {test} = require('node:test');
const {generar, OBJETIVOS} = require('./construir.js');
const RAIZ = path.join(__dirname, '..');

test('TypeScript: sin errores de tipos en src/', () => {
  const tsc = path.join(__dirname, 'node_modules', 'typescript', 'bin', 'tsc');
  try {
    execFileSync(process.execPath, [tsc, '-p', path.join(RAIZ, 'src', 'tsconfig.json')], {stdio: 'pipe'});
  } catch (e) {
    assert.fail(String(e.stdout || '') + String(e.stderr || ''));
  }
});

for (const o of OBJETIVOS) {
  test('TypeScript: ' + o.salida + ' generado y al día', () => {
    assert.equal(fs.readFileSync(path.join(RAIZ, o.salida), 'utf8'), o.generar ? o.generar() : generar(o),
      o.salida + ' no coincide con src/: ejecuta node tests/construir.js (no se edita a mano)');
  });
}
