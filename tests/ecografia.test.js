// Ecografía clínica: ACR TI-RADS, VExUS y función diastólica.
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

// Función diastólica (Nagueh 2025): e′ reducida, E/e′ elevado e IT ≥ 2,8 m/s como variables principales.
async function diastolica(c, { ea, sitio = 'septal', e, ee, it }) {
  await c.opcion('ritmo', 'sinusal');
  await c.opcion('ea', ea); await c.opcion('sitio', sitio);
  await c.opcion('e', e); await c.opcion('ee', ee); await c.opcion('it', it);
}

test('Función diastólica: tres variables alteradas → grado II o III según E/A', () => con('funcion_diastolica.html', async (c) => {
  await diastolica(c, { ea: 'media', e: 'reducida', ee: 'alto', it: 'alta' });
  assert.equal(await c.texto('grade'), 'II');
  assert.match(await c.texto('lap'), /elevada/);
  assert.match(await c.texto('report'), /^Función diastólica del VI \(ecografía clínica\): grado II/);
  await c.opcion('ea', 'alta');
  assert.equal(await c.texto('grade'), 'III');
  assert.match(await c.texto('resultTitle'), /restrictivo/);
}));

test('Función diastólica: todo normal → grado 0; solo e′ reducida con E/A ≤ 0,8 → grado I', () => con('funcion_diastolica.html', async (c) => {
  await diastolica(c, { ea: 'media', e: 'normal', ee: 'normal', it: 'normal' });
  assert.equal(await c.texto('grade'), '0');
  assert.equal(await c.page.locator('#extra').isVisible(), false);
  await c.opcion('ea', 'baja'); await c.opcion('e', 'reducida');
  assert.equal(await c.texto('grade'), 'I');
  assert.match(await c.texto('lap'), /normal/);
}));

test('Función diastólica: dos alteradas piden parámetros adicionales', () => con('funcion_diastolica.html', async (c) => {
  await diastolica(c, { ea: 'media', e: 'reducida', ee: 'alto', it: 'nv' });
  assert.equal(await c.page.locator('#extra').isVisible(), true);
  assert.equal(await c.texto('grade'), '?');
  for (const x of ['avi', 'lars', 'vp', 'triv']) await c.opcion('x-' + x, 'nm');
  assert.match(await c.texto('resultTitle'), /no determinable/);
  await c.opcion('x-avi', 'si'); // AI indexada > 34 ml/m² → presión elevada
  assert.equal(await c.texto('grade'), 'II');
  await c.opcion('x-avi', 'no'); // ninguno alterado → probablemente normal, e′ reducida → grado I
  assert.equal(await c.texto('grade'), 'I');
  assert.match(await c.texto('lap'), /probable/);
}));

test('Función diastólica: cortes según lugar de e′ y fibrilación auricular', () => con('funcion_diastolica.html', async (c) => {
  await c.opcion('sitio', 'lateral');
  assert.match(await c.todo(), /≤ 7 cm\/s · reducida/);
  assert.match(await c.todo(), /≥ 13/);
  await c.opcion('ritmo', 'fa');
  assert.match(await c.texto('resultTitle'), /No aplicable/);
}));
