// Formación: portada de la sección y hoja de pase de planta.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Portada: acceso a Formación en «Otros accesos»', () => con('index.html', async (c) => {
  assert.equal(await c.page.locator('.secondaryLinks a[href="formacion.html"]').count(), 1);
}));

test('Formación: cinco apartados y Anamnesis enlazada', () => con('formacion.html', async (c) => {
  const nombres = await c.page.$$eval('.grid .card .name', (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(nombres, ['Anamnesis e historia clínica', 'Exploración física', 'Pruebas complementarias', 'Tratamientos', 'Autoevaluación']);
  assert.equal(await c.page.locator('a.card[href="formacion_anamnesis.html"]').count(), 1);
}));

test('Hoja de pase: formatos, número de pacientes y hojas', () => con('formacion_hoja_pase.html', async (c) => {
  const filas = () => c.page.locator('.hoja tbody tr').count();
  assert.equal(await c.page.locator('.hoja').count(), 1);
  assert.equal(await filas(), 6);
  await c.pulsar('[data-opcion="porHoja:8"]');
  assert.equal(await filas(), 8);
  await c.pulsar('[data-opcion="hojas:3"]');
  assert.equal(await c.page.locator('.hoja').count(), 3);
  assert.equal(await filas(), 24);
  await c.pulsar('[data-opcion="formato:fichas"]');
  assert.equal(await c.page.locator('.ficha').count(), 6);
  assert.ok(await c.page.locator('#grupoPorHoja').isHidden());
}));

test('Hoja de pase: lo escrito se conserva al cambiar de formato, no se guarda y se puede vaciar', () => con('formacion_hoja_pase.html', async (c) => {
  const campo = (k) => c.page.locator(`[data-clave="${k}"]`).first();
  await campo('p1.nombre').fill('Paciente de prueba');
  await campo('p1.problemas').fill('1. Neumonía');
  await c.pulsar('[data-opcion="formato:fichas"]');
  assert.equal((await campo('p1.nombre').innerText()).trim(), 'Paciente de prueba');
  await c.pulsar('[data-opcion="formato:tabla"]');
  assert.equal((await campo('p1.problemas').innerText()).trim(), '1. Neumonía');
  const guardado = await c.page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
  assert.doesNotMatch(guardado, /Paciente de prueba|Neumon/);
  await c.pulsar('#vaciar');
  assert.equal((await campo('p1.nombre').innerText()).trim(), '');
}));

test('Hoja de pase: al imprimir solo sale la hoja, en una página A4 por hoja', () => con('formacion_hoja_pase.html', async (c) => {
  await c.page.emulateMedia({ media: 'print' });
  assert.ok(await c.page.locator('.opciones').isHidden());
  assert.ok(await c.page.locator('body > header').isHidden());
  for (const formato of ['tabla', 'fichas']) {
    await c.page.emulateMedia({ media: 'screen' });
    await c.pulsar(`[data-opcion="formato:${formato}"]`);
    if (formato === 'tabla') await c.pulsar('[data-opcion="porHoja:8"]');
    await c.pulsar('[data-opcion="hojas:2"]');
    await c.page.emulateMedia({ media: 'print' });
    const pdf = await c.page.pdf({ preferCSSPageSize: true });
    const paginas = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    assert.equal(paginas, 2, `${formato}: ${paginas} páginas`);
  }
}));
