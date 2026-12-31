// Analíticas · apartado 3 en una sola vista: alterados plegados y agrupados y recuadro «Revisa en el original».
// node --test tests/analiticas_revision.test.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con, limpio } = require('./ayudas');

const caso = (n) => fs.readFileSync(path.join(__dirname, 'analiticas', 'casos', n + '.txt'), 'utf8');

async function procesar(c, texto) {
  if (await c.page.locator('#editInputBtn').isVisible()) await c.pulsar('#editInputBtn'); // apartado 1 plegado tras procesar
  await c.escribir('rawInput', texto);
  await c.pulsar('#processBtn');
}
const revision = (c) => c.page.$eval('#issuesPreview', (e) => [...e.children].map((f) => [...f.querySelectorAll('.reviewGroup, .issueItem')].map((x) => [...x.childNodes].map((n) => n.textContent.trim()).join(' ')).join(' | ')).join(' | '));

test('Revisión: todos los alterados, plegados de entrada y agrupados; la referencia sale al pulsar', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, ['hemograma_alterado', 'bioquimica'].map(caso).join('\n'));
  const t = limpio(await revision(c));
  assert.match(t, /^Hemograma \| /);
  assert.equal(await c.page.isVisible('#issuesPreview'), false);
  assert.equal(await c.page.isVisible('#countCritical'), false);
  await c.pulsar('#alteredDetails > summary');
  const hb = c.page.locator('#issuesPreview .issueItem', { hasText: 'Hb' });
  assert.equal(await hb.locator('.ref').isVisible(), false);
  await hb.click();
  assert.equal(await hb.locator('.ref').isVisible(), true);
  assert.equal(await c.page.locator('.reviewPanel [role=tab]').count(), 0);
  assert.match(t, /Hb 8,9 ↓ g\/dL · ref\. 12–16/);
  assert.match(t, /Bioquímica \| .*Creatinina 1,45 ↑ mg\/dL · ref\. 0,5–0,9/);
  assert.doesNotMatch(t, /alteraciones adicionales|Otras comprobaciones|Corregir valores/);
  const alterados = Number((await c.texto('countWarning')).split(' ')[0]);
  assert.equal(await c.page.locator('#issuesPreview .issueItem.warning').count(), alterados);
  assert.equal(await c.page.locator('#recognizedList, #otherChecksDetails').count(), 0);
  assert.match(await c.texto('readCheck'), /^✓ Lectura sin dudas: \d+ valores leídos\.$/);
}));

test('Revisión: neutrófilos % y absolutos no son «dos valores para la misma determinación»; hematíes omitidos en nota discreta', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, caso('real_planta_bioquimica'));
  const t = await c.texto('readCheck');
  assert.match(t, /^✓ Lectura sin dudas/);
  assert.doesNotMatch(t, /Dos valores/);
  assert.match(t, /No incluido en el informe por el formato: Hematíes\./);
}));

test('Revisión: lo dudoso o pendiente sale en «Revisa en el original»; los datos del paciente, como nota', () => con('editor_analiticas.html', async (c) => {
  // Sin la fila de fechas no se sabe de cuándo es cada columna (con ella: analiticas_columnas.test.js).
  await procesar(c, caso('varias_fechas').split('\n').slice(1).join('\n'));
  assert.match(await c.texto('readCheck'), /^Revisa en el original \(2\) Pendiente: Creatinina 1,2 1,6 2,1 — Varios resultados/);
  await procesar(c, caso('datos_personales'));
  assert.match(await c.texto('readCheck'), /^✓ Lectura sin dudas.*Se han ignorado 2 líneas con datos del paciente/);
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.locator('#readCheck').isHidden(), true);
  assert.equal(await c.texto('countWarning'), '0 alterados');
}));

test('Revisión: los hematíes (omitidos del informe a propósito) tampoco salen entre los alterados', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, caso('real_urgencias_completa'));
  const t = limpio(await revision(c));
  assert.match(t, /Hb 12,10/);
  assert.doesNotMatch(t, /Hematíes/);
}));

test('Apartado 1: se pliega al procesar y se recupera con «Ver o editar el texto»; botón de archivo en español; sin motor experimental', () => con('editor_analiticas.html', async (c) => {
  assert.equal(await c.page.locator('label.filePick[for=documentFile]').innerText(), 'Elegir PDF o TXT');
  assert.equal(await c.page.locator('#experimentalLabBtn, #experimentalLabPanel, script[src*="motor_clinico"]').count(), 0);
  await procesar(c, caso('bioquimica'));
  assert.equal(await c.page.locator('#rawInput').isVisible(), false);
  assert.match(await c.texto('inputStatus'), /valores o cultivos identificados/);
  await c.pulsar('#editInputBtn');
  assert.equal(await c.page.locator('#rawInput').isVisible(), true);
  await c.pulsar('#processBtn');
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.locator('#rawInput').isVisible(), true);
  assert.equal(await c.texto('rawInput'), '');
}));

test('Gasometría sin intervalo del laboratorio: límites orientativos según sea venosa o arterial', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'GASOMETRÍA VENOSA\npH 7,31\npCO2 52 mmHg\nHCO3 25,1 mmol/L\nLactato 2,8 mmol/L');
  let t = limpio(await revision(c));
  assert.doesNotMatch(t, /pH 7,31/);
  assert.match(t, /pCO₂ 52 ↑ mmHg · orientativo 41–51/);
  assert.match(t, /Lactato 2,8 ↑ mmol\/L · orientativo 0,5–2/);
  await procesar(c, 'GASOMETRÍA ARTERIAL\npH 7,31\npCO2 40 mmHg\npO2 70 mmHg\nHCO3 19 mmol/L');
  t = limpio(await revision(c));
  assert.match(t, /pH 7,31 ↓ orientativo 7,35–7,45/);
  assert.match(t, /pO₂ 70 ↓ mmHg · orientativo 80–100/);
  assert.match(t, /HCO₃ 19 ↓ mmol\/L · orientativo 22–26/);
  assert.doesNotMatch(t, /pCO₂ 40/);
}));

test('Un valor crítico se ve sin desplegar los alterados; al procesar otra analítica vuelven a salir plegados', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nPotasio 6,8 mmol/L (3,5-5,1)\nSodio 130 mmol/L (135-145)');
  assert.equal(await c.page.isVisible('#countCritical'), true);
  assert.equal(await c.texto('countCritical'), '1 crítico: Potasio 6,8 ↑');
  assert.equal(await c.texto('countWarning'), '1 alterado');
  await c.pulsar('#alteredDetails > summary');
  await c.page.evaluate(() => document.getElementById('optUnits').click()); // cambiar una preferencia no lo pliega
  assert.equal(await c.page.isVisible('#issuesPreview'), true);
  await procesar(c, 'BIOQUÍMICA\nPotasio 5,4 mmol/L (3,5-5,1)');
  assert.equal(await c.page.isVisible('#issuesPreview'), false);
  assert.equal(await c.page.isVisible('#countCritical'), false);
  await procesar(c, 'BIOQUÍMICA\nPotasio 4 mmol/L (3,5-5,1)');
  assert.match(await c.texto('issuesPreview'), /^Sin valores alterados/);
  assert.equal(await c.page.isVisible('#issuesPreview'), true);
}));

test('Texto copiable sin superíndices ni subíndices (pCO2, HCO3, m2)', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, caso('gasometria_venosa') + '\n' + caso('real_visor_completa'));
  const t = await c.texto('outputText');
  assert.match(t, /1,73 m2/);
  assert.doesNotMatch(t, /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉₊₋]/);
}));
