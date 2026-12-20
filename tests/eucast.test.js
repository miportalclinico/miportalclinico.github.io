'use strict';
// Dosificación EUCAST (eucast.html + eucast_datos.js): la página muestra todas las dosis
// de la tabla sin cambiarlas, agrupadas por familia, y conserva la búsqueda por ?q=.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir, limpio } = require('./ayudas');

const DATA = new Function(fs.readFileSync(path.join(__dirname, '..', 'eucast_datos.js'), 'utf8') + ';return DATA;')();

test('EUCAST: todas las entradas y todas sus dosis aparecen tal cual', async () => {
  const { page, errores } = await abrir('eucast.html');
  assert.equal(await page.locator('.fila').count(), DATA.length);
  assert.equal(await page.locator('.grupo').count(), new Set(DATA.map((r) => r[0])).size);
  const texto = limpio(await page.locator('#results').textContent());
  for (const r of DATA) for (const v of r.slice(1)) if (v) assert.ok(texto.includes(limpio(v)), 'falta: ' + v);
  assert.deepEqual(errores, []);
});

test('EUCAST: búsqueda desde el buscador del portal y filtro por familia', async () => {
  const { page } = await abrir('eucast.html?q=' + encodeURIComponent('Amoxicilina IV'));
  assert.equal(await page.locator('.fila').count(), 1);
  assert.match(limpio(await page.locator('.fila').textContent()), /1 g × 3–4 IV.*2 g × 6 IV.*Meningitis: 2 g × 6 IV/);
  await page.fill('#q', '');
  await page.selectOption('#f', 'Aminoglucósidos');
  assert.equal(await page.locator('.fila').count(), DATA.filter((r) => r[0] === 'Aminoglucósidos').length);
});
