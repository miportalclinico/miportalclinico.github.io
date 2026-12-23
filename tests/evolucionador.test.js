// Evolucionador · marcar cada analítica como urgencias, ingreso, evolución o alta.
// Datos inventados: node --test tests/evolucionador.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

const analitica = (fecha, hb, pcr, extra = '', servicio = 'MEDICINA INTERNA') => `${fecha ? `Fecha orden: ${fecha}\nServicio: ${servicio}\n` : ''}HEMOGRAMA
Hemoglobina: ${hb} g/dL (12-16)
Leucocitos: 9,5 10^3/µL (4-11)
Plaquetas: 210 10^3/µL (150-400)
BIOQUÍMICA
Creatinina: 0,9 mg/dL (0,5-0,9)
Sodio: 140 mmol/L (136-145)
Potasio: 4,2 mmol/L (3,5-5,1)
Proteína C reactiva: ${pcr} mg/L (0-5)
${extra}`;
const A = analitica('01/03/2026', '10,1', 120), B = analitica('02/03/2026', '10,2', 80), C = analitica('05/03/2026', '10,3', 12);

async function cargar({ page }, ...textos) {
  await page.getByRole('button', { name: 'Evolucionador' }).click();
  for (const t of textos) {
    await page.getByLabel('Texto de analíticas').fill(t);
    await page.getByRole('button', { name: 'Añadir analítica' }).click();
    await page.waitForFunction(() => !document.querySelector('#evolucionador textarea').value);
  }
  await page.getByRole('button', { name: 'Procesar analíticas' }).click();
}
const informe = ({ page }) => page.getByLabel('Informe evolutivo editable').inputValue();
const marcar = ({ page }, n, nombre) => page.locator('.evoItem').nth(n).getByRole('radio', { name: nombre }).check();
const marcas = ({ page }) => page.locator('.evoItem').evaluateAll((x) => x.map((i) => i.querySelector('input:checked')?.value || ''));
/** Texto de un bloque del informe, desde su título hasta el siguiente. */
const bloque = (txt, titulo) => txt.split('\n\n').find((b) => b.startsWith(titulo)) || '';

test('Sin marcar nada, propone ingreso, evolución y alta', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  assert.deepEqual(await marcas(c), ['ingreso', 'evol', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Analítica de Hospitalización (01/03/2026)'), /Hb 10,1[\s\S]*120 → 80 → 12/);
  assert.match(bloque(t, 'Analítica al alta (05/03/2026)'), /Hb 10,3/);
}));

test('Al marcar urgencias e ingreso, el informe se rehace con esas analíticas', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await marcar(c, 0, 'Urgencias');
  assert.deepEqual(await marcas(c), ['urg', 'ingreso', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Analítica de Urgencias (01/03/2026)'), /Hb 10,1/);
  assert.match(bloque(t, 'Analítica de Hospitalización (02/03/2026)'), /Hb 10,2/);
  assert.match(bloque(t, 'Analítica al alta (05/03/2026)'), /Hb 10,3/);
}));

test('Marcar la última como evolución quita el alta; marcar otra como alta deja la siguiente como control posterior', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await marcar(c, 2, 'Evolución');
  assert.deepEqual(await marcas(c), ['ingreso', 'evol', 'evol']);
  assert.doesNotMatch(await informe(c), /al alta/);
}));

test('Alta marcada antes de la última: la posterior sale como control', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await marcar(c, 1, 'Alta');
  assert.deepEqual(await marcas(c), ['ingreso', 'alta', '']);
  assert.match(await c.page.locator('.evoItem').nth(2).innerText(), /Control posterior al alta/);
  assert.match(bloque(await informe(c), 'Analítica al alta (02/03/2026)'), /Hb 10,2[\s\S]*Control posterior \(05\/03\/2026\)[\s\S]*Hb 10,3/);
}));

test('Dos de urgencias se unen y no se pierde lo que solo trae la segunda', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, 'Fecha orden: 01/03/2026\nServicio: MEDICINA INTERNA\nBIOQUÍMICA\nLipasa: 45 U/L (13-60)');
  await marcar(c, 0, 'Urgencias'); await marcar(c, 1, 'Urgencias');
  const t = await informe(c);
  assert.match(bloque(t, 'Analítica de Urgencias'), /Hb 10,1[\s\S]*lipasa 45/i);
  assert.match(bloque(t, 'Analítica de Urgencias'), /PCR: 120/);
  assert.doesNotMatch(t, /Hospitalización/);
}));

test('Analíticas sin fecha: al marcarlas entran en la evolución en su orden', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, analitica('', '11,3', 7), analitica('', '11,1', 150), analitica('', '11,2', 60));
  assert.deepEqual(await marcas(c), ['', '', '']);
  await marcar(c, 0, 'Alta');
  await marcar(c, 1, 'Urgencias');
  await marcar(c, 2, 'Ingreso');
  assert.deepEqual(await marcas(c), ['alta', 'urg', 'ingreso']); // la lista no se mueve; el informe sí se ordena
  const t = await informe(c);
  assert.match(bloque(t, 'Analítica de Urgencias:'), /Hb 11,1/);
  assert.match(bloque(t, 'Analítica de Hospitalización:'), /Hb 11,2[\s\S]*150 → 60 → 7/);
  assert.match(bloque(t, 'Analítica al alta:'), /Hb 11,3/);
  assert.doesNotMatch(t, /sin fecha/i);
}));

test('Varias pegadas seguidas con resultados «Nombre: valor»: cada resultado se queda en su fecha', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, [A, B, C].join('\n'));
  assert.deepEqual(await marcas(c), ['ingreso', 'evol', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Analítica de Hospitalización (01/03/2026)'), /Hb 10,1[\s\S]*120 → 80 → 12/);
  assert.match(bloque(t, 'Analítica al alta (05/03/2026)'), /Hb 10,3/);
}));

test('Los cambios escritos a mano no se pierden al cambiar una marca', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await c.page.getByLabel('Informe evolutivo editable').fill('Texto mío');
  await marcar(c, 0, 'Urgencias');
  assert.equal(await informe(c), 'Texto mío');
  assert.match(await c.page.locator('#evolucionador .status').innerText(), /Regenerar/);
}));
