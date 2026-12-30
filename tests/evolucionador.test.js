// Evolucionador · Urgencias, Hospitalización y Al alta, unión sin duplicar y seguimiento de valores.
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
const marcas = ({ page }) => page.locator('.evoItem').evaluateAll((x) => x.map((i) => i.querySelector('.evoMarks input:checked')?.value || ''));
const seguir = async ({ page }, ...nombres) => { if (!await page.locator('.evoTrack').evaluate((d) => d.open)) await page.locator('.evoTrack > summary').click(); for (const n of nombres) { while (await page.locator('.evoGroup:not([open])').count()) await page.locator('.evoGroup:not([open]) > summary').first().click(); await page.locator('.evoGroup').getByRole('checkbox', { name: n, exact: true }).check(); } };
const escribir = ({ page }, nombre, si = true) => page.locator('.evoPlace').getByRole('checkbox', { name: nombre }).setChecked(si);
const avisos = ({ page }) => page.locator('.evoNote').allInnerTexts();
const usar = ({ page }, n, si) => page.locator('.evoItem').nth(n).getByRole('checkbox').setChecked(si);
/** Texto de un bloque del informe, desde su título hasta el siguiente. */
const bloque = (txt, titulo) => txt.split('\n\n').find((b) => b.startsWith(titulo)) || '';

const gaso = (fecha, hora, ph, pco2, tipo = 'VENOSA', servicio = 'MEDICINA INTERNA') => `Fecha orden: ${fecha} ${hora}
Servicio: ${servicio}
GASOMETRÍA ${tipo}
pH ${ph} (7,31-7,41)
pCO2 ${pco2} mmHg (41-51)
pO2 40 mmHg
Bicarbonato actual 24 mmol/L (22-29)`;
const U = analitica('28/02/2026', '9,9', 150, '', 'URGENCIAS');

test('Reparte sola en Urgencias, Hospitalización y Al alta, sin fechas ni flechas dentro', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, U, A, B, C);
  assert.deepEqual(await marcas(c), ['urg', 'hospital', 'hospital', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Urgencias (28/02):\n'), /Hb 9,9[\s\S]*PCR: 150/);
  assert.match(bloque(t, 'Hospitalización:\n'), /Hb 10,1[\s\S]*PCR: 120/);
  assert.match(bloque(t, 'Al alta (05/03):\n'), /Hb 10,3[\s\S]*PCR: 12 /);
  assert.equal((t.match(/\d\d\/\d\d/g) || []).length, 2);
  assert.doesNotMatch(t, /→|->|10,2/); // sin seguimiento marcado, la intermedia no repite rutina
}));

test('Se puede cambiar el momento a mano; lo posterior a un alta marcada queda fuera', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  assert.deepEqual(await marcas(c), ['hospital', 'hospital', 'alta']);
  await marcar(c, 0, 'Urgencias');
  assert.match(await informe(c), /^Urgencias \(01\/03\)[\s\S]*Hospitalización:\n- Hemograma: Hb 10,2[\s\S]*Al alta \(05\/03\)/);
  await marcar(c, 1, 'Al alta');
  assert.deepEqual(await marcas(c), ['urg', 'alta', '']);
  assert.match(await c.page.locator('.evoItem').nth(2).innerText(), /Posterior al alta/);
  assert.doesNotMatch(await informe(c), /10,3/);
}));

test('La casilla quita una analítica del informe y del seguimiento', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await seguir(c, 'PCR');
  assert.match(await informe(c), /PCR: 120 -> 80 -> 12 mg\/L/);
  await usar(c, 1, false);
  assert.match(await informe(c), /PCR: 120 -> 12 mg\/L/);
  await usar(c, 2, false);
  assert.doesNotMatch(await informe(c), /Al alta|->/);
}));

test('Urgencias: a la primera se le añade solo lo nuevo de la segunda', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, 'Fecha orden: 01/03/2026 08:00\nServicio: URGENCIAS\nHEMOGRAMA\nHemoglobina: 11,1 g/dL (12-16)', `${gaso('01/03/2026', '10:00', '7,28', 52, 'VENOSA', 'URGENCIAS')}\nHEMOGRAMA\nHemoglobina: 11,9 g/dL (12-16)`);
  assert.deepEqual(await marcas(c), ['urg', 'urg']);
  assert.equal(await informe(c), 'Urgencias (01/03):\n- Hemograma: Hb 11,1 g/dL.\n- Gasometría venosa: 7,28/52/40/24.');
}));

test('Hospitalización: la primera más lo no hecho antes, con el resultado y no el pendiente', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, `${A}\nHORMONAS\nTSH: PENDIENTE`, 'Fecha orden: 03/03/2026\nServicio: MEDICINA INTERNA\nHORMONAS\nTSH: 2,1 mUI/L (0,4-4)\nBIOQUÍMICA\nLipasa: 45 U/L (13-60)\nPotasio: 3,9 mmol/L (3,5-5,1)');
  const t = await informe(c);
  assert.match(t, /^Hospitalización:\n/);
  assert.match(t, /K 4,2[^\n]*lipasa 45/);
  assert.match(t, /TSH 2,1/);
  assert.doesNotMatch(t, /3,9|PENDIENTE/);
}));

test('Muestra hemolizada: usa la cercana sin incidencia; si no la hay, lo dice el título y se avisa', () => con('editor_analiticas.html', async (c) => {
  const k = (fecha, v, nota = '') => `Fecha orden: ${fecha}\nServicio: MEDICINA INTERNA\nBIOQUÍMICA\nPotasio: ${v} mmol/L (3,5-5,1)\n${nota}`;
  await cargar(c, k('01/03/2026', '6,8', 'Muestra hemolizada'), k('02/03/2026', '4,1'));
  assert.equal(await informe(c), 'Hospitalización:\n- Bioquímica: K 4,1 mmol/L.');
  assert.match(await c.page.locator('.evoItem').nth(0).innerText(), /Muestra hemolizada/);
  assert.deepEqual(await avisos(c), []);
  await usar(c, 1, false);
  assert.equal(await informe(c), 'Hospitalización:\n- Bioquímica (muestra hemolizada): K 6,8 mmol/L.');
  assert.match((await avisos(c)).join(), /muestra hemolizada/);
}));

test('Seguimiento: nada marcado al empezar; con sangría tras su apartado y donde se elija', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, U, A, B, C);
  assert.equal(await c.page.locator('.evoGroup input:checked').count(), 0);
  assert.equal(await c.page.locator('.evoGroup[open]').count(), 0);
  assert.equal(await c.page.locator('.evoTrack').getByText(/glucosa|alb[úu]mina/i).count(), 0);
  await seguir(c, 'Hb', 'PCR', 'Leucocitos');
  const t = await informe(c), h = bloque(t, 'Hospitalización:');
  assert.match(h, /\n- Hemograma: [^\n]*\n {4}Hb: 10,1 -> 10,2 -> 10,3 g\/dL\.\n {4}Leucocitos: 9\.500 -> 9\.500 -> 9\.500\/mm3\.\n- Bioquímica: [^\n]*\n {4}PCR: 120 -> 80 -> 12 mg\/L\.$/);
  assert.doesNotMatch(bloque(t, 'Al alta'), /->/);
}));

test('Gasometrías enteras: una por renglón con día y hora, sin repetir la de Urgencias', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, gaso('24/12/2026', '08:30', '7,28', 52, 'VENOSA', 'URGENCIAS'), gaso('24/12/2026', '14:00', '7,32', 48), gaso('25/12/2026', '09:15', '7,38', 43));
  await seguir(c, 'Gasometrías enteras');
  assert.match(await informe(c), /^Urgencias \(24\/12\):\n- Gasometría venosa: 7,28\/52\/40\/24\.\n\n/);
  assert.match(await informe(c), /\n\nHospitalización:\n- Gasometría venosa \(24\/12 14:00\): 7,32\/48\/40\/24\.\n- Gasometría venosa \(25\/12 09:15\)/);
  await seguir(c, 'pH');
  assert.match(await informe(c), /pH venosa: 7,32 -> 7,38/);
}));

test('Analíticas sin fecha: al marcarlas entran en su orden', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, analitica('', '11,3', 7), analitica('', '11,1', 150), analitica('', '11,2', 60));
  assert.deepEqual(await marcas(c), ['', '', '']);
  await marcar(c, 0, 'Al alta');
  await marcar(c, 1, 'Urgencias');
  await marcar(c, 2, 'Hospitalización');
  await seguir(c, 'PCR');
  const t = await informe(c);
  assert.match(bloque(t, 'Urgencias:'), /Hb 11,1/);
  assert.match(bloque(t, 'Hospitalización:'), /Hb 11,2[\s\S]*PCR: 60 -> 7 mg/);
  assert.match(bloque(t, 'Al alta:'), /Hb 11,3/);
}));

test('Varias pegadas seguidas con resultados «Nombre: valor»: cada resultado se queda en su fecha', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, [A, B, C].join('\n'));
  assert.deepEqual(await marcas(c), ['hospital', 'hospital', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Hospitalización:'), /Hb 10,1/);
  assert.match(bloque(t, 'Al alta (05/03)'), /Hb 10,3/);
}));

test('Los cambios escritos a mano no se pierden al cambiar una marca', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, A, B, C);
  await c.page.getByLabel('Informe evolutivo editable').fill('Texto mío');
  await marcar(c, 0, 'Urgencias');
  await seguir(c, 'PCR');
  assert.equal(await informe(c), 'Texto mío');
  assert.match(await c.page.locator('.evoPanel.outputPanel .status').innerText(), /Regenerar/);
}));

test('Seguimiento en los dos sitios: cada uno con lo suyo', () => con('editor_analiticas.html', async (c) => {
  const U2 = U.replace('28/02/2026', '28/02/2026 20:00').replace(': 150 mg/L', ': 170 mg/L');
  await cargar(c, U.replace('28/02/2026', '28/02/2026 08:00'), U2, A, C);
  await seguir(c, 'PCR');
  await escribir(c, 'Urgencias');
  let t = await informe(c);
  assert.match(bloque(t, 'Urgencias'), / {4}PCR: 150 -> 170 mg\/L\./);
  assert.match(bloque(t, 'Hospitalización'), / {4}PCR: 120 -> 12 mg\/L\./);
  await escribir(c, 'Urgencias', false); await escribir(c, 'Hospitalización', false);
  assert.doesNotMatch(await informe(c), /->/);
  assert.match((await avisos(c)).join(), /Elige si el seguimiento/);
}));

test('Analizador y Evolucionador: mismas medidas, y los cambios a mano se pueden deshacer', () => con('editor_analiticas.html', async (c) => {
  const medidas = () => c.page.evaluate(() => ['.inputPanel', '.outputPanel', '.outputPanel h2', '.inputPanel .filePick', '.inputPanel > textarea', '.outputPanel > textarea', '.inputPanel .btn.primary', '.outputPanel .btn.primary', '.sectionChooser > summary'].map((q) => {
    const e = [...document.querySelectorAll('.editorLayout ' + q)].find((x) => x.offsetParent), s = getComputedStyle(e);
    return [q, s.padding, s.fontSize, s.borderRadius, s.minHeight, s.color, s.backgroundColor].join(' ');
  }));
  const analizador = await medidas();
  await cargar(c, A, B);
  assert.deepEqual(await medidas(), analizador);
  const antes = await informe(c), deshacer = c.page.locator('.evoPanel').getByRole('button', { name: 'Deshacer cambios manuales' });
  assert.equal(await deshacer.isVisible(), false);
  await c.page.getByLabel('Informe evolutivo editable').fill('Texto mío');
  await deshacer.click();
  assert.equal(await informe(c), antes);
  assert.equal(await deshacer.isVisible(), false);
}));

// Revisión del 30/12/2026: sin la cabecera del laboratorio, los días salían mezclados en un solo bloque.
const cuerpo = (hb) => analitica('', hb, 20);
for (const [nombre, una, otra] of [
  ['«Analítica 01/03/2026»', 'Analítica 01/03/2026', 'Analítica 04/03/2026'],
  ['«Fecha: 01/03/26»', 'Fecha: 01/03/26', 'Fecha: 04/03/26'],
  ['la fecha sola', '01/03/2026:', '04/03/2026:'],
  ['«1 de marzo de 2026»', '1 de marzo de 2026', '4 de marzo de 2026'],
  ['«AS 01/03», sin año', 'AS 01/03', 'AS 04/03'],
]) test('Separa las analíticas con ' + nombre, () => con('editor_analiticas.html', async (c) => {
  await cargar(c, `${una}\n${cuerpo('10,1')}\n${otra}\n${cuerpo('11,1')}`);
  assert.deepEqual(await marcas(c), ['hospital', 'alta']);
  const t = await informe(c);
  assert.match(bloque(t, 'Hospitalización:\n'), /Hb 10,1/);
  assert.match(bloque(t, 'Al alta (04/03):\n'), /Hb 11,1/);
}));
test('«Analítica de urgencias (01/03/2026)» va a Urgencias; la fecha de nacimiento no separa', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, `Analítica de urgencias (01/03/2026)\n${cuerpo('10,1')}\nAnalítica de control (03/03/2026)\n${cuerpo('10,6')}`);
  assert.equal((await marcas(c))[0], 'urg');
  await c.page.getByRole('button', { name: 'Borrar todo' }).last().click();
  await cargar(c, `Fecha de nacimiento: 01/03/1950\nFecha: 04/03/2026\n${cuerpo('11,1')}`);
  assert.equal((await marcas(c)).length, 1);
}));
test('Tabla con una columna por fecha: una analítica por fecha', () => con('editor_analiticas.html', async (c) => {
  await cargar(c, 'Parámetro\t01/03/2026\t04/03/2026\nHemoglobina\t10,1\t11,1\nCreatinina\t1,1\t0,9\nPotasio\t4,2\t4,4');
  const t = await informe(c);
  assert.match(t, /Hb 10,1[\s\S]*Hb 11,1/);
  assert.equal((await marcas(c)).length, 2);
}));
