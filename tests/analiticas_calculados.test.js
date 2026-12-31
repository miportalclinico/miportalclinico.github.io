// Analíticas · osmolalidad, tonicidad, gap osmolar, GOT/GPT, MELD-Na, urea/creatinina y LDL calculado.
// node --test tests/analiticas_calculados.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con, limpio } = require('./ayudas');

const TODOS = ['optOsm', 'optTonicity', 'optOsmGap', 'optAstAlt', 'optMeldNa', 'optUreaCreat', 'optLdlCalc'];
const procesar = async (c, texto) => {
  if (await c.page.locator('#newInputBtn').isVisible()) await c.pulsar('#newInputBtn');
  await c.escribir('rawInput', texto); await c.pulsar('#processBtn');
};
const activar = (c, ids = TODOS) => c.page.evaluate((l) => l.forEach((id) => document.getElementById(id).click()), ids);
const sugeridos = (c) => c.page.$$eval('#suggestBlock [data-suggest]', (l) => l.map((e) => e.dataset.suggest));
const tarjeta = async (c, id) => limpio(await c.page.$$eval(`[data-index="${id}"]`, (l) => l.map((e) => e.textContent).join()));
const calcular = (c, t) => c.page.evaluate((x) => { const r = LabEditor.calculated(LabEditor.parse(x).items); return JSON.parse(JSON.stringify(r)); }, t);

test('Desactivados de entrada; activados, entran en el informe en su apartado', () => con('editor_analiticas.html', async (c) => {
  const t = 'BIOQUÍMICA\nGlucosa 412 mg/dL (74-106)\nUrea 96 mg/dL (17-49)\nCreatinina 1,9 mg/dL (0,5-0,9)\nSodio 128 mmol/L (136-145)\nOsmolalidad 310 mOsm/kg\nBilirrubina total 2 mg/dL (0,2-1,2)\nGOT 120 U/L (5-32)\nGPT 60 U/L (5-33)\nCOAGULACIÓN\nINR 1,5\nPERFIL LIPÍDICO\nColesterol total 210 mg/dL\nColesterol HDL 38 mg/dL\nTriglicéridos 190 mg/dL';
  await procesar(c, t);
  assert.doesNotMatch(await c.texto('outputText'), /onicidad|calculad|Gap|GOT\/GPT|MELD|Urea\/creatinina/);
  await activar(c);
  const informe = await c.texto('outputText');
  // 2×128 + 412/18 + 96/6 = 294,9; sin urea 278,9; 310 − 294,9 = 15,1; 96/1,9 = 50,5; 210 − 38 − 38 = 134.
  assert.match(informe, /Osmolalidad calculada 295 mOsm\/kg, Tonicidad 279 mOsm\/kg, Gap osmolar 15 mOsm\/kg, GOT\/GPT 2, MELD-Na \d+, Urea\/creatinina 51/);
  assert.match(informe, /Perfil lipídico: .*LDL calculado 134 mg\/dL/);
  assert.match(await tarjeta(c, 'astAlt'), /Sugiere hepatitis alcohólica/);
  assert.match(await tarjeta(c, 'ureaCreat'), /Orienta a causa prerrenal/);
  assert.match(await tarjeta(c, 'osmGap'), /osmoles no medidos/);
}));

test('MELD-Na: el mismo resultado que su calculadora', () => con('editor_analiticas.html', async (c) => {
  const casos = [[2, 1.2, 1.5, 130], [2, 1.2, 1.5, 120], [0.5, 0.8, 1, 140], [12, 5, 3, 126], [30, 4, 6, 125]];
  const propios = [];
  for (const [b, cr, inr, na] of casos) propios.push((await calcular(c, `BIOQUÍMICA\nBilirrubina total ${b} mg/dL\nCreatinina ${cr} mg/dL\nSodio ${na} mmol/L\nCOAGULACIÓN\nINR ${inr}`.replace(/\./g, ','))).meldNa);
  await con('meld_na.html', async (m) => {
    for (const [i, [b, cr, inr, na]] of casos.entries()) {
      await m.escribir('bil', b); await m.escribir('creat', cr); await m.escribir('inr', inr); await m.escribir('na', na);
      assert.equal(await m.texto('result'), String(propios[i]), casos[i].join());
    }
  });
}));

test('No se calcula lo que el laboratorio ya da ni con datos que faltan o no valen', () => con('editor_analiticas.html', async (c) => {
  const lip = (tg, extra = '') => `PERFIL LIPÍDICO\nColesterol total 210 mg/dL\nColesterol HDL 40 mg/dL\nTriglicéridos ${tg} mg/dL${extra}`;
  assert.equal(Math.round((await calcular(c, lip(150))).ldl), 140);
  assert.equal((await calcular(c, lip(400))).ldl, null);
  assert.equal((await calcular(c, lip(150, '\nColesterol LDL 139 mg/dL'))).ldl, null);
  const bio = 'BIOQUÍMICA\nGlucosa 90 mg/dL\nUrea 30 mg/dL\nSodio 140 mmol/L';
  assert.equal((await calcular(c, bio)).osm, 290);
  assert.equal((await calcular(c, bio + '\nOsmolalidad calculada 291 mOsm/kg')).osm, null);
  assert.equal((await calcular(c, bio)).osmGap, null);
  assert.equal((await calcular(c, 'BIOQUÍMICA\nSodio 140 mmol/L')).tonicity, null);
  assert.equal((await calcular(c, 'BIOQUÍMICA\nGlucosa 5 mmol/L\nUrea 5 mmol/L\nSodio 140 mmol/L')).osm.toFixed(0), '290');
}));

test('Sugerencias: hiponatremia, urea/creatinina alta, patrón alcohólico, hepatopatía con INR alto y LDL ausente', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nGlucosa 90 mg/dL (74-106)\nSodio 125 mmol/L (136-145)');
  assert.deepEqual(await sugeridos(c), ['tonicity']);
  await c.pulsar('[data-suggest="tonicity"]');
  assert.match(await tarjeta(c, 'tonicity'), /255 mOsm\/kg ?Hipotónico/);
  assert.doesNotMatch(await c.texto('outputText'), /onicidad/);
  await procesar(c, 'BIOQUÍMICA\nUrea 120 mg/dL (17-49)\nCreatinina 1,2 mg/dL (0,5-1,3)');
  assert.deepEqual(await sugeridos(c), ['ureaCreat']);
  await procesar(c, 'BIOQUÍMICA\nGOT 180 U/L (5-34)\nGPT 50 U/L (5-55)\nBilirrubina total 6 mg/dL (0,2-1,2)\nCreatinina 0,8 mg/dL (0,5-1,3)\nSodio 138 mmol/L (136-145)\nCOAGULACIÓN\nINR 1,8');
  assert.deepEqual(await sugeridos(c), ['astAlt', 'meldNa']);
  await procesar(c, 'PERFIL LIPÍDICO\nColesterol total 210 mg/dL\nColesterol HDL 40 mg/dL\nTriglicéridos 150 mg/dL');
  assert.deepEqual(await sugeridos(c), ['ldlCalc']);
  await procesar(c, 'BIOQUÍMICA\nGlucosa 90 mg/dL (74-106)\nUrea 30 mg/dL (17-49)\nCreatinina 0,8 mg/dL (0,5-1,3)\nSodio 140 mmol/L (136-145)\nGOT 20 U/L (5-34)\nGPT 12 U/L (5-55)');
  assert.deepEqual(await sugeridos(c), []);
}));

test('Evolucionador: según Mis preferencias', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await c.page.click('text=Evolucionador');
  await c.page.fill('#evolucionador textarea', 'Fecha extracción: 12/12/2026\nBIOQUÍMICA\nGlucosa 412 mg/dL\nUrea 96 mg/dL\nCreatinina 1,9 mg/dL\nSodio 128 mmol/L\nGOT 120 U/L\nGPT 60 U/L\nPERFIL LIPÍDICO\nColesterol total 210 mg/dL\nColesterol HDL 38 mg/dL\nTriglicéridos 190 mg/dL');
  await c.page.click('#evolucionador >> text=Procesar analíticas');
  await c.page.waitForFunction(() => /GOT/.test(document.querySelector('.evoPanel .output').value));
  const t = await c.page.inputValue('.evoPanel .output');
  assert.match(t, /osmolalidad calculada 295 mOsm\/kg, tonicidad 279 mOsm\/kg, GOT\/GPT 2, urea\/creatinina 51/);
  assert.match(t, /LDL calculado 134 mg\/dL/);
}));
