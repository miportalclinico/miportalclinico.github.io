// Analíticas · filtrado CKD-EPI 2021: preferencia de Renal, edad y sexo en el apartado 2.
// node --test tests/analiticas_filtrado.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

const procesar = async (c, texto) => { await c.escribir('rawInput', texto); await c.pulsar('#processBtn'); };
const activar = (c) => c.page.evaluate(() => document.getElementById('optCkdEpi').click());
const BIO = 'BIOQUÍMICA\nUrea 60 mg/dL (17-43)\nCreatinina 1,45 mg/dL (0,5-1,1)\nSodio 140 mmol/L (135-145)';
const CAB = 'Sexo: Mujer\nFecha nacimiento: 10/03/1950\nFecha extracción: 12/12/2026\n';

test('La fórmula da lo mismo que la calculadora de función renal', async () => {
  const casos = [[0.5, 25, 'male'], [0.9, 40, 'male'], [1.45, 76, 'female'], [0.7, 60, 'female'], [0.6, 30, 'female'], [5.43, 81, 'male']];
  let lector;
  await con('editor_analiticas.html', async (c) => {
    lector = await c.page.evaluate((l) => l.map(([cr, e, s]) => Math.round(LabEditor.egfr(LabEditor.parse('BIOQUÍMICA\nCreatinina ' + String(cr).replace('.', ',') + ' mg/dL').items, e, s).value)), casos);
    // La misma creatinina en µmol/L.
    assert.equal(await c.page.evaluate(() => Math.round(LabEditor.egfr(LabEditor.parse('BIOQUÍMICA\nCreatinina 128,2 µmol/L').items, 76, 'female').value)), lector[2]);
  });
  await con('funcion_renal.html', async (c) => {
    assert.deepEqual(lector, await c.page.evaluate((l) => l.map(([cr, e, s]) => Math.round(ckdepi(cr, e, s === 'male'))), casos));
  });
  assert.equal(lector[2], 37);// 142 × (1,45/0,7)^-1,2 × 0,9938^76 × 1,012
});

test('Es la primera casilla de Renal, viene desactivada y se guarda', () => con('editor_analiticas.html', async (c) => {
  assert.equal(await c.page.$eval('#optCkdEpi', (e) => e.closest('.prefBody').querySelector('input') === e && e.closest('details').querySelector('summary').textContent === 'Renal'), true);
  await procesar(c, CAB + BIO);
  assert.doesNotMatch(await c.texto('outputText'), /CKD-EPI/);
  assert.equal(await c.texto('patientNote'), '');
  await activar(c);
  await c.pulsar('#savePrefs');
  await c.page.reload();
  assert.equal(await c.page.isChecked('#optCkdEpi'), true);
}));

test('Con edad y sexo en el informe del laboratorio sale solo, detrás de la creatinina', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  assert.equal(await c.page.isVisible('#patientBar'), false);
  await procesar(c, CAB + BIO);
  assert.equal(await c.page.inputValue('#patientAge'), '76');
  assert.match(await c.texto('outputText'), /creatinina 1,45 mg\/dL, FGe \(CKD-EPI 2021\) 37 mL\/min\/1,73 m2, Na 140/i);
  assert.match(await c.texto('indicesList'), /G3b/);
  await c.page.selectOption('#profile', 'alterados');
  assert.match(await c.texto('outputText'), /creatinina 1,45 mg\/dL, FGe \(CKD-EPI 2021\) 37/i);
  await c.page.selectOption('#profile', 'evolutivo');
  assert.match(await c.texto('outputText'), /creatinina 1,45, FGe \(CKD-EPI 2021\) 37,/i);
}));

test('Sin edad ni sexo los pide junto al resultado y se completa al escribirlos', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await procesar(c, BIO);
  assert.equal(await c.texto('patientNote'), 'Falta la edad y el sexo para calcular el filtrado.');
  assert.doesNotMatch(await c.texto('outputText'), /CKD-EPI/);
  await c.page.fill('#patientAge', '76');
  assert.equal(await c.texto('patientNote'), 'Falta el sexo para calcular el filtrado.');
  await c.page.selectOption('#patientSex', 'female');
  assert.equal(await c.texto('patientNote'), '');
  assert.match(await c.texto('outputText'), /FGe \(CKD-EPI 2021\) 37/);
  // En «Calcular con más datos» es el mismo dato, en los dos sentidos.
  await c.pulsar('#calculatorContent > summary');
  assert.equal(await c.page.inputValue('[data-patient="patientAge"]'), '76');
  await c.page.fill('[data-patient="patientAge"]', '40');
  assert.equal(await c.page.inputValue('#patientAge'), '40');
  assert.match(await c.texto('outputText'), /FGe \(CKD-EPI 2021\) 47/);
  await c.page.fill('#patientAge', '15');
  assert.match(await c.texto('patientNote'), /solo sirve en adultos/);
  assert.doesNotMatch(await c.texto('outputText'), /CKD-EPI/);
  // La edad de un paciente no pasa al siguiente.
  await c.pulsar('#newInputBtn');
  await procesar(c, BIO);
  assert.equal(await c.page.inputValue('#patientAge'), '');
  assert.doesNotMatch(await c.texto('outputText'), /CKD-EPI/);
}));

test('No pisa el texto editado a mano', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await procesar(c, BIO);
  await c.page.fill('#outputText', 'Mi texto');
  await c.page.fill('#patientAge', '76');
  await c.page.selectOption('#patientSex', 'female');
  assert.equal(await c.page.inputValue('#outputText'), 'Mi texto');
}));

test('Si el laboratorio ya da el filtrado no se duplica, pero se puede añadir', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await procesar(c, CAB + BIO + '\nFiltrado glomerular estimado (CKD-EPI) 34 mL/min/1,73m2');
  assert.match(await c.texto('outputText'), /FGe 34/);
  assert.doesNotMatch(await c.texto('outputText'), /CKD-EPI 2021/);
  assert.equal(await c.texto('patientNote'), 'El laboratorio ya da el filtrado.');
  await c.page.click('[data-result-id="ckdEpi"] button');
  assert.match(await c.texto('outputText'), /FGe \(CKD-EPI 2021\) 37/);
}));

test('Al cambiar de fecha se conservan la edad y el sexo escritos', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await procesar(c, 'BIOQUÍMICA\n\t10/12/2026\t12/12/2026\nCreatinina mg/dL\t1,45\t0,90\nSodio mmol/L\t138\t140');
  await c.page.fill('#patientAge', '76');
  await c.page.selectOption('#patientSex', 'female');
  const antes = await c.texto('outputText');
  assert.match(antes, /CKD-EPI 2021/);
  await c.page.click('#dateBar button >> nth=0');
  assert.equal(await c.page.inputValue('#patientAge'), '76');
  assert.match(await c.texto('outputText'), /1,45 mg\/dL, FGe \(CKD-EPI 2021\) 37/);
}));

test('Evolucionador: usa la edad y el sexo de cada informe', () => con('editor_analiticas.html', async (c) => {
  await activar(c);
  await c.page.click('text=Evolucionador');
  await c.page.fill('#evolucionador textarea', CAB + BIO);
  await c.page.click('#evolucionador >> text=Procesar analíticas');
  await c.page.waitForFunction(() => /creatinina/i.test(document.querySelector('.evoPanel .output').value));
  assert.match(await c.page.inputValue('.evoPanel .output'), /creatinina 1,45 mg\/dL, FGe \(CKD-EPI 2021\) 37/i);
}));

test('FIB-4: recoge GOT/AST, GPT/ALT, plaquetas y edad con cualquier forma de escribir U/L', () => con('editor_analiticas.html', async (c) => {
  for (const u of ['U/L', 'UI/L', 'IU/L', 'mU/mL', '']) {
    await c.page.evaluate(() => document.getElementById('clearBtn').click());
    await procesar(c, `Edad: 60 años\nHEMOGRAMA\nPlaquetas 200 x10^9/L\nBIOQUÍMICA\nGOT ${u && '40 ' + u || '40'}\nGPT ${u && '64 ' + u || '64'}`);
    assert.deepEqual(await c.page.evaluate(() => ['fibAge', 'fibAst', 'fibAlt', 'fibPlatelets'].map((i) => document.getElementById(i).value)), ['60', '40', '64', '200'], u);
    assert.equal(await c.texto('fibResult'), '1,5');
  }
  // Otra unidad de verdad no se toma por U/L.
  await c.page.evaluate(() => document.getElementById('clearBtn').click());
  await procesar(c, 'BIOQUÍMICA\nGOT 0,67 µkat/L\nGPT 0,8 µkat/L');
  assert.equal(await c.page.inputValue('#fibAst'), '');
}));

const clic = (c, id) => c.page.evaluate((i) => document.getElementById(i).click(), id);
const HEMO = 'HEMOGRAMA\nHemoglobina 8,9 g/dL (12-16)\nVCM 72 fL (80-100)\nHCM 23 pg (27-33)\nLeucocitos 8 x10^3/µL (4-11)\nNeutrófilos 5 x10^3/µL (2-7,5)\nNeutrófilos 62 %\nPlaquetas 200 x10^9/L (150-400)';

test('Preferencias: orden de los apartados y qué lleva Hepático', () => con('editor_analiticas.html', async (c) => {
  const orden = await c.page.$$eval('.prefsAccordions > details > summary', (l) => l.map((e) => e.textContent));
  assert.deepEqual(orden.slice(0, 6), ['Hemograma', 'Bioquímica', 'Hepático', 'Renal', 'Perfil lipídico', 'Perfil férrico']);
  assert.deepEqual(await c.page.$$eval('#optFib4', ([e]) => [...e.closest('.prefBody').querySelectorAll('input')].map((x) => x.id)), ['optRFactor', 'optFib4', 'optAstAlt', 'optMeldNa']);
}));

test('Los porcentajes leucocitarios se bloquean con el hemograma resumido', () => con('editor_analiticas.html', async (c) => {
  await clic(c, 'optDifferentialPct');
  await procesar(c, HEMO);
  assert.match(await c.texto('outputText'), /62 %/);
  await clic(c, 'optHemogramShort');
  assert.equal(await c.page.isDisabled('#optDifferentialPct'), true);
  assert.equal(await c.page.isChecked('#optDifferentialPct'), false);
  await c.pulsar('#savePrefs');
  await c.page.reload();
  assert.equal(await c.page.isDisabled('#optDifferentialPct'), true);
  await clic(c, 'optHemogramShort');
  assert.equal(await c.page.isDisabled('#optDifferentialPct'), false);
  await clic(c, 'optDifferentialPct');
  await clic(c, 'optHemogramShort');
  await clic(c, 'optHemogramShort');
  assert.equal(await c.page.isChecked('#optDifferentialPct'), true);
}));

test('VCM y HCM en palabras, con hemograma completo y resumido', () => con('editor_analiticas.html', async (c) => {
  await clic(c, 'optRedCellWords');
  await procesar(c, HEMO);
  assert.match(await c.texto('outputText'), /Hb 8,9 g\/dL, microcitosis, hipocromía, leucocitos/i);
  await clic(c, 'optHemogramShort');
  assert.match(await c.texto('outputText'), /Hb 8,9 g\/dL, microcitosis, hipocromía, leucocitos/i);
  // Manda el intervalo del laboratorio; sin intervalo, 80-100 y 27-33.
  for (const [vcm, hcm, espera] of [['98 fL (80-96)', '30 pg (27-33)', /macrocitosis, normocromía/], ['90 fL', '30 pg', /normocitosis, normocromía/], ['108 fL', '35 pg', /macrocitosis, hipercromía/]]) {
    await clic(c, 'newInputBtn');
    await procesar(c, `HEMOGRAMA\nHemoglobina 13 g/dL\nVCM ${vcm}\nHCM ${hcm}`);
    assert.match(await c.texto('outputText'), espera);
  }
}));

test('FIB-4 como preferencia: entra en la bioquímica, pide la edad y no se duplica', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'HEMOGRAMA\nPlaquetas 200 x10^9/L\nBIOQUÍMICA\nGOT 40 UI/L\nGPT 64 UI/L');
  await c.page.fill('#patientAge', '60');
  await c.pulsar('#calculatorContent > summary');
  await clic(c, 'fib4Card').catch(() => {});
  await c.page.evaluate(() => document.querySelector('#fibActions .resultActions button').click());
  assert.match(await c.texto('outputText'), /FIB-4: 1,5/);
  await clic(c, 'optFib4');
  assert.equal((await c.texto('outputText')).match(/FIB-4/g).length, 1);
  assert.match(await c.texto('outputText'), /64 UI\/L, FIB-4 1,5\./);
  await c.page.fill('#patientAge', '');
  assert.doesNotMatch(await c.texto('outputText'), /FIB-4/);
  assert.equal(await c.texto('patientNote'), 'Falta la edad para calcular el FIB-4.');
  await c.page.fill('#patientAge', '80');
  assert.match(await c.texto('outputText'), /FIB-4 2\b/);
  // Se puede quitar desde Calculadoras y, sin la preferencia, vuelve a añadirse a mano.
  await c.page.evaluate(() => document.querySelector('#fibActions .resultActions button').click());
  assert.doesNotMatch(await c.texto('outputText'), /FIB-4/);
  await clic(c, 'optFib4');
  assert.equal(await c.page.$eval('#fibActions .resultActions button', (e) => e.textContent), 'Añadir al informe');
}));

test('Índices: regla de colores del factor R y resultado sin repetir', () => con('editor_analiticas.html', async (c) => {
  await clic(c, 'optRFactor');
  for (const [gpt, grado, izquierda] of [['300', 'Hepatocelular', 55], ['165', 'Mixto', 30], ['5500', 'Hepatocelular', 99]]) {
    await clic(c, 'newInputBtn');
    await procesar(c, `BIOQUÍMICA\nGPT ${gpt} U/L (0-55)\nFosfatasa alcalina 151 U/L (40-151)`);
    assert.equal(await c.texto('indicesList').then((t) => t.includes(grado)), true, gpt);
    assert.ok(Math.abs(await c.page.$eval('#indicesList .rnlPointer', (e) => parseFloat(e.style.left)) - izquierda) < 1, gpt);
    assert.equal(await c.page.isVisible('#indicesList .actionLabel'), false);
  }
}));

test('Índices sugeridos: al pulsar sale la tarjeta escueta, con su regla de colores y los rangos plegados', () => con('editor_analiticas.html', async (c) => {
  await procesar(c, 'BIOQUÍMICA\nGPT 300 U/L (0-55)\nFosfatasa alcalina 150 U/L (40-150)');
  assert.equal(await c.page.isVisible('#suggestBlock'), true);
  await c.pulsar('[data-suggest="rFactor"]');
  assert.equal(await c.page.isVisible('#indicesList .rnlGaugeWrap'), true);
  assert.equal(await c.page.isVisible('#indicesList .range'), false);
  await c.pulsar('.indexToggle');
  assert.match(await c.page.locator('#indicesList .range').innerText(), /≥5 hepatocelular/);
  assert.equal(await c.page.$$eval('#indicesDetails .indexCard', (l) => l.length), 1);
  const boton = '#indicesList .resultActions button';
  assert.match(await c.page.$eval(boton, (e) => e.className + e.textContent), /putIn.*Añadir al informe/);
  await c.page.click(boton + ' >> nth=0');
  assert.match(await c.page.$eval(boton, (e) => e.className + e.textContent), /takeOut.*Quitar del informe/);
  assert.match(await c.texto('outputText'), /Factor R 5,5/);
}));

test('Evolucionador: factor R y FIB-4 según Mis preferencias, sin ofrecerse en el seguimiento', () => con('editor_analiticas.html', async (c) => {
  const VALORES = 'HEMOGRAMA\nPlaquetas 200 x10^9/L\nBIOQUÍMICA\nGOT 40 UI/L (5-34)\nGPT 120 UI/L (0-55)\nFosfatasa alcalina 90 UI/L (40-150)';
  const generar = async (t) => {
    await c.page.click('#evolucionador >> text=Borrar todo');
    await c.page.fill('#evolucionador textarea', t);
    await c.page.click('#evolucionador >> text=Procesar analíticas');
    await c.page.waitForFunction(() => /GOT/.test(document.querySelector('.evoPanel .output').value));
    return c.page.inputValue('.evoPanel .output');
  };
  await c.page.click('text=Evolucionador');
  assert.doesNotMatch(await generar(CAB + VALORES), /Factor R|FIB-4/);
  await clic(c, 'optRFactor');
  await clic(c, 'optFib4');
  assert.match(await generar(CAB + VALORES), /FA 90 UI\/L, Factor R 3,6, FIB-4 1,39\./);
  assert.doesNotMatch(await c.page.$$eval('.evoTrack', (l) => l.map((e) => e.textContent).join(' ')), /Factor R|FIB-4/);
  // Sin edad, el factor R sale igual y se avisa del FIB-4.
  const sinEdad = await generar('Fecha extracción: 12/12/2026\n' + VALORES);
  assert.match(sinEdad, /Factor R 3,6\./);
  assert.match(await c.page.$$eval('.evoNote', (l) => l.map((e) => e.textContent).join(' ')), /No se calcula el FIB-4: el informe no trae la edad\./);
  // Plaquetas de una analítica y transaminasas de otra: no se mezclan.
  const dos = await generar(CAB + 'HEMOGRAMA\nPlaquetas 200 x10^9/L\n' + CAB.replace('12/12', '13/12') + 'BIOQUÍMICA\nGOT 40 UI/L\nGPT 120 UI/L');
  assert.doesNotMatch(dos, /FIB-4/);
}));
