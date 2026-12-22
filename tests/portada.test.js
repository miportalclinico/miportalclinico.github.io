// Portada: orden de las secciones y favoritos/recientes en pastillas (plegados en el móvil).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas');

async function abrir(ancho, guardado) {
  const { navegador, base } = navegadorYBase();
  const c = await navegador.newContext({ viewport: { width: ancho, height: 800 }, serviceWorkers: 'block' });
  await c.addInitScript((g) => { if (g && !sessionStorage.puesto) { sessionStorage.puesto = 1; localStorage.setItem('miportal.publicTools.v1', JSON.stringify(g)); } }, guardado);
  const page = await c.newPage(); page.on('pageerror', (e) => { throw e; });
  await page.goto(base + 'index.html'); await page.locator('#pc-fav .guardadosCab').waitFor({ state: 'attached' });
  return { page, cerrar: () => c.close() };
}
const G = { favorites: ['fib4.html', 'hbpm.html', 'vademecum_clinico.html#venofer', 'vademecum_clinico.html#ferinject'], recent: ['grace.html'] };
const textos = (page, s) => page.$$eval(s, (l) => l.map((a) => a.textContent));

test('Portada: orden de las secciones', async () => {
  const { page, cerrar } = await abrir(1300);
  assert.deepEqual(await textos(page, '.sec strong'), ['Farmacología clínica', 'Analíticas', 'Revisión de tratamientos', 'Calculadoras y escalas', 'Consultas', 'Directorio hospitalario']);
  assert.match(await page.locator('#pc-fav').innerText(), /Añadir a favoritos/); assert.equal(await page.locator('#pc-rec').isVisible(), false);
  await cerrar();
});

test('Portada: en el ordenador, favoritos y recientes a la vista; se quitan con «Editar»', async () => {
  const { page, cerrar } = await abrir(1300, G);
  assert.equal(await page.locator('.guardadosBotones').isVisible(), false);
  assert.deepEqual(await textos(page, '#pc-fav .pastilla a'), ['FIB-4', 'HBPM', 'Hierro IV · Sacarosa férrica', 'Hierro IV · Carboximaltosa férrica']);
  assert.deepEqual(await textos(page, '#pc-rec .pastilla a'), ['Escala GRACE']);
  await page.getByRole('button', { name: 'Editar' }).click(); await page.getByRole('button', { name: 'Quitar HBPM de favoritos' }).click(); await page.getByRole('button', { name: 'Listo' }).click();
  assert.equal(await page.locator('#pc-fav .pastilla').count(), 3); assert.equal(await page.locator('#pc-fav .pastilla button').count(), 0);
  await page.getByRole('button', { name: 'Borrar recientes' }).click(); await page.reload();
  assert.equal(await page.locator('#pc-fav .pastilla').count(), 3); assert.equal(await page.locator('#pc-rec').isVisible(), false);
  await cerrar();
});

test('Portada: en el móvil van plegados y solo se abre uno cada vez', async () => {
  const { page, cerrar } = await abrir(390, G);
  const ve = async () => [await page.locator('#pc-fav').isVisible(), await page.locator('#pc-rec').isVisible()];
  assert.deepEqual(await ve(), [false, false]);
  await page.click('#pc-favorites'); assert.deepEqual(await ve(), [true, false]); assert.equal(await page.locator('#pc-favorites').getAttribute('aria-expanded'), 'true');
  await page.click('#pc-recents'); assert.deepEqual(await ve(), [false, true]);
  await page.click('#pc-recents'); assert.deepEqual(await ve(), [false, false]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento horizontal');
  await cerrar();
});
