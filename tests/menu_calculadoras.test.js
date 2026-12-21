// Página «Calculadoras y escalas»: un solo menú (lateral) y herramientas agrupadas por área.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('«Todas» muestra las herramientas agrupadas por área, en orden por aparatos', () => con('calculadoras.html', async (c) => {
  const areas = await c.page.locator('#main .areaSec .areaName').allTextContents();
  assert.deepEqual(areas, ['CARDIOLOGÍA', 'ENFERMEDAD TROMBOEMBÓLICA', 'NEUROLOGÍA', 'DIGESTIVO Y HEPATOLOGÍA', 'ENFERMEDADES INFECCIOSAS',
    'RENAL Y MEDIO INTERNO', 'DIABETES, OBESIDAD Y NUTRICIÓN', 'CRONICIDAD Y PLURIPATOLOGÍA', 'ECOGRAFÍA CLÍNICA', 'MISCELÁNEA']);
  // Sin tarjetas de área: se ve la calculadora directamente.
  assert.equal(await c.page.locator('#main .category').count(), 0);
  assert.equal(await c.page.locator('#main a[href="grace.html"]').count(), 1);
}));

test('Renal y medio interno reúne función renal e iones; vuelven a su área', () => con('calculadoras.html#/categoria/renal', async (c) => {
  const enlaces = await c.page.locator('#main a.tool').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  assert.deepEqual(enlaces.sort(), ['deficit_agua_libre.html', 'deficit_bicarbonato.html', 'funcion_renal.html', 'sodio_corregido_glucemia.html']);
  assert.equal(await c.page.locator('#filters button.active').textContent(), 'RENAL Y MEDIO INTERNORenal y medio interno');
}));

for (const p of ['funcion_renal.html', 'sodio_corregido_glucemia.html', 'deficit_bicarbonato.html', 'deficit_agua_libre.html']) {
  test(`${p} vuelve a Renal y medio interno`, () => con(p, async (c) => {
    assert.equal(await c.page.locator('a.pcBack').getAttribute('href'), 'calculadoras.html#/categoria/renal');
  }));
}
