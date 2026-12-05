// Ecografía clínica: ACR TI-RADS y VExUS.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

async function nodulo(c, { size, comp, echo, shape, margin }) {
  await c.pulsar('#radioTabBtn');
  await c.escribir('size', size);
  await c.opcion('ti-comp', comp); await c.opcion('ti-echo', echo);
  await c.opcion('ti-shape', shape); await c.opcion('ti-margin', margin);
  await c.casilla('assessed');
}

test('ACR TI-RADS: sólido hipoecoico de 18 mm → TR4 y PAAF (≥15 mm)', () => con('acr_tirads.html', async (c) => {
  // Tessler 2017: sólido 2 + hipoecoico 2 = 4 → TR4; PAAF si ≥15 mm, seguimiento si ≥10 mm.
  await nodulo(c, { size: 18, comp: '2', echo: '2', shape: '0', margin: '0' });
  assert.equal(await c.texto('metric'), 'TR4');
  assert.match(await c.texto('points'), /^4 puntos/);
  assert.match(await c.texto('follow'), /Cumple criterio de PAAF/);
  await c.escribir('size', 12); // 12 mm: seguimiento, no PAAF
  assert.doesNotMatch(await c.texto('follow'), /Cumple criterio de PAAF/);
}));

test('ACR TI-RADS: sólido, muy hipoecoico y más alto que ancho → TR5', () => con('acr_tirads.html', async (c) => {
  // 2 + 3 + 3 = 8 → TR5 (≥7); PAAF si ≥10 mm.
  await nodulo(c, { size: 12, comp: '2', echo: '3', shape: '3', margin: '0' });
  assert.equal(await c.texto('metric'), 'TR5');
  assert.match(await c.texto('points'), /^8 puntos/);
  assert.match(await c.texto('follow'), /Cumple criterio de PAAF/);
}));

test('ACR TI-RADS: espongiforme → TR1; mixto isoecoico → TR2', () => con('acr_tirads.html', async (c) => {
  // ACR TI-RADS: un nódulo espongiforme puntúa 0 sin sumar las demás categorías → TR1.
  await nodulo(c, { size: 20, comp: '0s', echo: '1', shape: '0', margin: '0' });
  assert.equal(await c.texto('metric'), 'TR1');
  assert.match(await c.texto('points'), /^0 puntos/);
  // Mixto sólido-quístico 1 + iso/hiperecoico 1 = 2 → TR2, sin PAAF ni seguimiento.
  await c.opcion('ti-comp', '1');
  assert.equal(await c.texto('metric'), 'TR2');
  assert.match(await c.texto('follow'), /^Sin PAAF ni seguimiento/);
}));

test('VExUS: grados 0 a 3', () => con('vexus.html', async (c) => {
  // Beaubien-Souligny 2020: VCI <2 cm = grado 0; VCI ≥2 cm con flujos normales o leves = 1;
  // un patrón grave = 2; dos o más graves = 3.
  await c.opcion('ivc', 'normal');
  assert.equal(await c.texto('grade'), '0');
  await c.opcion('ivc', 'dilated'); await c.opcion('hepatic', 'mild'); await c.opcion('portal', 'normal'); await c.opcion('renal', 'mild');
  assert.equal(await c.texto('grade'), '1');
  await c.opcion('hepatic', 'severe');
  assert.equal(await c.texto('grade'), '2');
  await c.opcion('portal', 'severe');
  assert.equal(await c.texto('grade'), '3');
  assert.match(await c.texto('statusTitle'), /grave/i);
}));
