// Neurología: NIHSS y accesos compartidos.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('NIHSS: suma de los 15 apartados y gravedad (Brott 1989)', () => con('nihss.html', async (c) => {
  // Sin completar no se interpreta.
  await c.opcion('ans-1a', 0);
  assert.equal(await c.texto('score'), '—');
  // Todo normal → 0, sin déficit.
  await c.todas('ans-', 0);
  assert.equal(await c.texto('score'), '0');
  assert.match(await c.texto('resultTitle'), /Sin déficit/);
  // Hemiparesia izquierda con facial y extinción: 4=2, 5a=3, 6a=2, 11=1 → 8, moderado (≥6 sugiere gran vaso).
  await c.opcion('ans-4', 2); await c.opcion('ans-5a', 3); await c.opcion('ans-6a', 2); await c.opcion('ans-11', 1);
  assert.equal(await c.texto('score'), '8');
  assert.match(await c.texto('resultTitle'), /^Ictus moderado$/);
  assert.match(await c.texto('resultText'), /gran vaso/);
  const informe = await c.texto('report');
  assert.match(informe, /^NIHSS: 8 puntos · ictus moderado\./);
  assert.match(informe, /Puntúan: 4 facial 2, 5a brazo izquierdo 3, 6a pierna izquierda 2, 11 extinción 1\./);
  assert.match(informe, /Desglose: 1a 0 · 1b 0 · 1c 0 · 2 0 · 3 0 · 4 2 · 5a 3/);
  // "No valorable" suma 0 y se indica en el informe; el momento opcional aparece en la cabecera.
  await c.opcion('ans-5b', 5); await c.opcion('momento', 'A las 24 h');
  assert.equal(await c.texto('score'), '8');
  assert.match(await c.texto('report'), /^NIHSS \(a las 24 h\): 8 puntos/);
  assert.match(await c.texto('report'), /No valorable: 5b brazo derecho\./);
  assert.match(await c.texto('report'), /5b NV/);
  // Límites: 4 leve, 16 moderado-grave, 21 grave, 42 máximo.
  await c.todas('ans-', 0); await c.opcion('ans-5a', 4);
  assert.match(await c.texto('resultTitle'), /^Ictus leve$/);
  await c.opcion('ans-5b', 4); await c.opcion('ans-6a', 4); await c.opcion('ans-6b', 4);
  assert.equal(await c.texto('score'), '16');
  assert.match(await c.texto('resultTitle'), /moderado-grave/);
  await c.opcion('ans-1a', 3); await c.opcion('ans-1b', 2);
  assert.equal(await c.texto('score'), '21');
  assert.match(await c.texto('resultTitle'), /^Ictus grave$/);
  for (const [n, v] of [['1c', 2], ['2', 2], ['3', 3], ['4', 3], ['7', 2], ['8', 2], ['9', 3], ['10', 2], ['11', 2]]) await c.opcion('ans-' + n, v);
  assert.equal(await c.texto('score'), '42');
}));

for (const p of ['rankin.html', 'pfeiffer.html']) {
  test(`${p} desde Neurología vuelve a Neurología`, () => con(p + '?categoria=neurologia', async (c) => {
    assert.equal(await c.page.locator('a.pcBack').getAttribute('href'), 'calculadoras.html#/categoria/neurologia');
  }));
}

test('calculadoras.html muestra el área de Neurología con NIHSS', () => con('calculadoras.html#/categoria/neurologia', async (c) => {
  const t = await c.todo();
  assert.match(t, /NEUROLOGÍA/);
  assert.match(t, /NIHSS · Escala de ictus del NIH/);
  assert.match(t, /Rankin modificada/);
  assert.match(t, /Pfeiffer/);
}));

test('el área de insuficiencia cardiaca se llama Cardiología', () => con('calculadoras.html', async (c) => {
  const t = await c.todo();
  assert.match(t, /CARDIOLOGÍA/);
  assert.doesNotMatch(t, /FIBRILACIÓN AURICULAR/);
}));

for (const p of ['grace.html', 'timi.html']) {
  test(`${p} está en Cardiología`, () => con(p, async (c) => {
    assert.equal(await c.page.locator('a.pcBack').getAttribute('href'), 'calculadoras.html#/categoria/cardiologia');
  }));
}
