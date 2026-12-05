// Comprobaciones generales: todas las calculadoras del índice abren sin errores.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { con } = require('./ayudas');

// Lista de herramientas tal como aparece en calculadoras.html (TOOLS).
const indice = fs.readFileSync(path.join(__dirname, '..', 'calculadoras.html'), 'utf8');
const paginas = [...new Set([...indice.matchAll(/href:'([A-Za-z0-9_]+\.html)/g)].map((m) => m[1]))].sort();

test('el índice de calculadoras enlaza al menos 40 páginas', () => {
  assert.ok(paginas.length >= 40, `solo ${paginas.length}`);
});

for (const p of paginas) {
  test(`${p}: existe, abre sin errores y tiene título`, () => {
    assert.ok(fs.existsSync(path.join(__dirname, '..', p)), `no existe ${p}`);
    return con(p, async (c) => {
      const h1 = await c.page.locator('h1').first().innerText();
      assert.ok(h1.trim().length > 0, 'sin título <h1>');
    });
  });
}
