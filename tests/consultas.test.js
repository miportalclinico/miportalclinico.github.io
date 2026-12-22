// Consultas monográficas: sección, consulta de ETEV y sitio del diccionario.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Portada: «Consultas monográficas» en tarjeta y el diccionario como enlace discreto', () => con('index.html', async (c) => {
  assert.equal(await c.page.locator('.grid a.card.resources .name').textContent(), 'Consultas monográficas');
  assert.equal(await c.page.locator('.grid a[href="diccionario_siglas.html"]').count(), 0);
  assert.equal(await c.page.locator('.pc-links a[href="diccionario_siglas.html"]').count(), 1);
}));

test('Portada: el buscador encuentra la consulta de ETEV y el diccionario', () => con('index.html', async (c) => {
  await c.page.fill('#globalSearch', 'herdoo2');
  assert.equal(await c.page.locator('#globalResults a[href="etv_largo_plazo.html"]').count(), 1);
  await c.page.fill('#globalSearch', 'siglas');
  assert.equal(await c.page.locator('#globalResults a[href="diccionario_siglas.html"]').count(), 1);
}));

test('Consultas monográficas lleva a la consulta de ETEV, y esta vuelve allí', () => con('recursos_clinicos.html', async (c) => {
  await c.page.click('a.card[href="etv_largo_plazo.html"]');
  await c.page.waitForURL(/etv_largo_plazo/);
  assert.equal(await c.page.locator('a.pcBack').getAttribute('href'), 'recursos_clinicos.html');
}));

test('Calculadoras: ETEV enlaza la consulta sin contarla como calculadora y el buscador la encuentra', () => con('calculadoras.html#/categoria/etev', async (c) => {
  assert.equal(await c.page.locator('#main a.tool[href="etv_largo_plazo.html"]').count(), 0);
  assert.equal(await c.page.locator('#main a.consultaLink[href="etv_largo_plazo.html"]').count(), 1);
  await c.page.fill('#query', 'riete');
  assert.equal(await c.page.locator('#main a.consultaLink').count(), 1);
  assert.equal(await c.page.locator('#main .empty').count(), 0);
}));

test('Una escala abierta desde la consulta vuelve a la consulta; abierta sola, a Calculadoras', () => con('etv_largo_plazo.html', async (c) => {
  await c.page.click('#relacionadas a[href="tep_escalas.html#spesi"]');
  await c.page.waitForURL(/tep_escalas/);
  const volver = c.page.locator('a.pcBack');
  assert.equal(await volver.textContent(), '← Consulta de ETEV');
  await volver.click();
  await c.page.waitForURL(/etv_largo_plazo/);
}));

test('Todos los enlaces de la consulta de ETEV existen', () => con('etv_largo_plazo.html', async (c) => {
  const enlaces = await c.page.locator('#relacionadas a').evaluateAll((a) => a.map((x) => x.href));
  assert.equal(enlaces.length, 10);
  for (const e of enlaces) assert.equal((await c.page.request.get(e)).status(), 200, e);
}));
