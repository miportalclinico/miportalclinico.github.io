'use strict';
// Dosificación EUCAST (eucast.html + eucast_datos.js): la página muestra todas las dosis
// de la tabla sin cambiarlas, agrupadas por familia, y conserva la búsqueda por ?q=.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir, limpio } = require('./ayudas');

const HTML = fs.readFileSync(path.join(__dirname, '..', 'eucast.html'), 'utf8');
// Misma función que usa la página para pasar «× n» a «cada X h».
const pauta = new Function(HTML.slice(HTML.indexOf('const HORAS'), HTML.indexOf('// Celdas que son texto')) + ';return pauta;')();
const DATA = new Function(fs.readFileSync(path.join(__dirname, '..', 'eucast_datos.js'), 'utf8') + ';return DATA;')();

test('EUCAST: todas las entradas y todas sus dosis aparecen tal cual', async () => {
  const { page, errores } = await abrir('eucast.html');
  assert.equal(await page.locator('.fila').count(), DATA.length);
  assert.equal(await page.locator('.grupo').count(), new Set(DATA.map((r) => r[0])).size);
  const texto = limpio(await page.locator('#results').textContent());
  for (const r of DATA) for (const v of r.slice(1)) if (v) assert.ok(texto.includes(limpio(pauta(v))), 'falta: ' + v);
  assert.ok(!texto.includes('×'), 'queda algún «× n» sin pasar a intervalo');
  assert.deepEqual(errores, []);
});

test('EUCAST: × n pasa a intervalo sin perder información', () => {
  assert.equal(pauta('(4 g + 0,5 g) × 4 IV en 30 min o × 3 IV en 4 h'), '(4 g + 0,5 g) IV cada 6 h en 30 min o IV cada 8 h en 4 h');
  assert.equal(pauta('0,25–1 g × 2–3 VO'), '0,25–1 g VO cada 8–12 h');
  assert.equal(pauta('0,5 g × 1 VO o IV'), '0,5 g VO o IV cada 24 h');
  assert.equal(pauta('(2 g + 0,67 g) × 1; después (1,5 g + 0,5 g) × 4 IV en 3 h'), '(2 g + 0,67 g) una vez; después (1,5 g + 0,5 g) IV cada 6 h en 3 h');
  assert.equal(pauta('0,5 g × 4 IV o 1 g × 2 IV o 2 g × 1 en perfusión continua'), '0,5 g IV cada 6 h o 1 g IV cada 12 h o 2 g al día en perfusión continua');
  assert.equal(pauta('La pauta × 2 se ha utilizado'), 'La pauta cada 12 h se ha utilizado');
});

test('EUCAST: búsqueda desde el buscador del portal y filtro por familia', async () => {
  const { page } = await abrir('eucast.html?q=' + encodeURIComponent('Amoxicilina IV'));
  assert.equal(await page.locator('.fila').count(), 1);
  assert.match(limpio(await page.locator('.fila').textContent()), /1 g IV cada 6–8 h.*2 g IV cada 4 h.*Meningitis: 2 g IV cada 4 h/);
  await page.fill('#q', '');
  await page.selectOption('#f', 'Aminoglucósidos');
  assert.equal(await page.locator('.fila').count(), DATA.filter((r) => r[0] === 'Aminoglucósidos').length);
});
