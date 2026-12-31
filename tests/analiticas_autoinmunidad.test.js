// Analíticas · autoanticuerpos: lectura de nombres, positivo/negativo y bloque de «Revisión».
// node --test tests/analiticas_autoinmunidad.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con, limpio } = require('./ayudas');

const L = cargar();
const leer = (t) => L.parse('AUTOINMUNIDAD\n' + t).items;
const positivos = (t) => Array.from(L.autoReview(leer(t)).antibodies, (a) => a.name);

test('Autoanticuerpos: las distintas formas de escribir cada nombre llevan a la misma determinación', () => {
  const casos = {
    'jo-1': ['Anti-Jo1', 'Ac. anti Jo-1', 'Anticuerpos anti-Jo-1'],
    mpo: ['Anticuerpos anti-MPO', 'Anti-MPO (mieloperoxidasa)', 'Anti-mieloperoxidasa'],
    gbm: ['Anti-membrana basal glomerular', 'Anti-MBG'],
    asma: ['Anti músculo liso', 'Anticuerpos anti-músculo liso'],
    ro60: ['Anti-SSA/Ro60', 'Anti-Ro60'], ro52: ['Anti-SSA/Ro52', 'Anti Ro-52'], ssa: ['Anti-SSA', 'Anti-SSA/Ro'],
    achr: ['Anti-receptor de acetilcolina'], rf: ['Factor reumatoide'], u1rnp: ['Anti-Sm/RNP', 'Anti-U1-RNP'], sm: ['Anti-Sm'],
    b2gp: ['Anti-beta2 glicoproteína I', 'Anticuerpos anti-β2-glicoproteína I IgG'],
    ana: ['ANA', 'Anticuerpos antinucleares (ANA)'], ama: ['Anticuerpos antimitocondriales'],
  };
  for (const [clave, nombres] of Object.entries(casos)) for (const n of nombres) {
    const it = leer(n + ' Positivo');
    assert.equal(it.length, 1, n);
    assert.equal(it[0].key, clave, n);
  }
});

test('Autoanticuerpos: pruebas parecidas que no son la misma no se confunden', () => {
  for (const n of ['Anti-DNA simple cadena', 'Anti-membrana basal epidérmica', 'Anti-DNAasa B', 'Anti-HBs', 'Anticuerpos anti-VHC']) {
    assert.deepEqual(positivos(n + ' Positivo'), [], n);
    assert.deepEqual(positivos(n + ' 80 U/mL (0 - 20)'), [], n);
  }
  assert.ok(!L.parse('IgA 230 mg/dL (70 - 400)').items.some((e) => e.section === 'autoinmunidad'));
});

test('Autoanticuerpos: positivo por texto, por valor alto o por título; sin referencia no se adivina', () => {
  assert.deepEqual(positivos('Anti-dsDNA 85 UI/mL (0 - 15)'), ['Anti-dsDNA']);
  assert.deepEqual(positivos('Anti-dsDNA 8 UI/mL (0 - 15)'), []);
  assert.deepEqual(positivos('Anti-Sm No reactivo'), []);
  assert.deepEqual(positivos('ANA 1/320'), ['ANA']);
  assert.deepEqual(positivos('ANA 1:80'), ['ANA']);
  assert.deepEqual(positivos('ANA 1/40'), []);
  assert.deepEqual(positivos('ANA <1/80'), []);
  assert.deepEqual(positivos('ANA 1/80 (<1/160)'), []);
  assert.deepEqual(positivos('ANA Negativo'), []);
  const r = L.autoReview(leer('Anti-Ro60 240\nAnti-Ro52 Indeterminado'));
  assert.equal(r.antibodies.length, 0);
  assert.deepEqual([...r.unrated], ['Anti-Ro60 240']);
  assert.deepEqual([...r.doubtful], ['Anti-Ro52']);
});

test('Autoanticuerpos: el informe conserva isotipo y título', () => {
  const p = L.parse('AUTOINMUNIDAD\nAnticardiolipina IgG 90 GPL (0 - 20)\nAnticardiolipina IgM 5 MPL (0 - 20)\nANA 1/640 patrón moteado');
  const t = L.format(p, { ...L.defaults }).output;
  assert.match(t, /Anticardiolipina IgG 90 GPL/);
  assert.match(t, /Anticardiolipina IgM 5 MPL/);
  assert.match(t, /ANA: 1\/640 patrón moteado/);
});

test('Autoanticuerpos: por enfermedad, los ANA solos no abren ninguna; las siglas antiguas no se usan', () => {
  const solo = L.autoReview(leer('ANA 1/640'));
  assert.equal(solo.diseases.length, 0);
  assert.ok(solo.weak.some((w) => w.name === 'Lupus eritematoso sistémico'));
  const r = L.autoReview(leer('ANA 1/640\nAnti-dsDNA 85 UI/mL (0 - 15)\nAnti-Sm Positivo\nAnti-La Negativo\nAnticoagulante lúpico Positivo'));
  assert.equal(r.diseases[0].name, 'Lupus eritematoso sistémico');
  assert.equal(r.diseases[0].count, 4);
  assert.deepEqual([...r.diseases[0].negative], ['Anti-SSB/La']);
  assert.ok(r.diseases.find((d) => d.name === 'Síndrome antifosfolípido').missing.includes('Anticardiolipina'));
  assert.doesNotMatch(JSON.stringify(L.autoReview(leer('Anti-MPO Positivo\nAMA Positivo'))), /Churg|cirrosis biliar/i);
});

test('Revisión: bloque de autoanticuerpos con las dos vistas; no entra en el informe', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', 'AUTOINMUNIDAD\nANA 1/640\nAnti-dsDNA 85 UI/mL (0 - 15)\nAnti-La Negativo\nAnticardiolipina IgG 90 GPL (0 - 20)\nAnticardiolipina IgM 50 MPL (0 - 20)\nComplemento C3 52 mg/dL (90 - 180)');
  await c.pulsar('#processBtn');
  const bloque = () => c.page.$eval('#autoBlock', (e) => e.innerText).then(limpio);
  assert.equal(await c.page.$eval('#autoBlock', (e) => e.open), false); // plegado de entrada
  await c.pulsar('#autoBlock > summary');
  assert.match(await bloque(), /Autoanticuerpos positivos \(4\)/);
  assert.equal(await c.texto('countWarning'), '5 alterados');
  assert.equal(await c.page.locator('#issuesPreview .issueItem').count(), 5);
  assert.match(await c.page.$eval('#issuesPreview', (e) => e.textContent), /Anti-dsDNA 85/);
  assert.doesNotMatch(await c.texto('readCheck'), /Dos valores/);
  await c.page.locator('.autoRow summary', { hasText: 'Anti-dsDNA' }).click();
  assert.match(await bloque(), /Lupus eritematoso sistémico\s40-70\s%/);
  await c.pulsar('.autoTabs button[data-view=dis]');
  assert.match(await bloque(), /✓ ANA 1\/640 ✓ Anti-dsDNA .*Anti-SSB\/La negativo/);
  assert.doesNotMatch(await c.page.$eval('#outputText', (e) => e.value), /Lupus|asociad/i);
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.locator('#autoBlock').isHidden(), true);
}));

test('Autoanticuerpos: patrón de los ANA, en la misma línea o en la siguiente', () => {
  const patron = (t) => Array.from(L.autoReview(leer(t)).antibodies[0].patterns, (p) => p.name);
  assert.deepEqual(patron('ANA 1/640 patrón moteado'), ['Moteado']);
  assert.deepEqual(patron('ANA 1/640\nPatrón: Homogéneo'), ['Homogéneo']);
  assert.deepEqual(patron('ANA 1/320 patrón moteado fino denso'), ['Moteado fino denso']);
  assert.deepEqual(patron('ANA 1/320 nucleolar y centromérico'), ['Centromérico', 'Nucleolar']);
  assert.deepEqual(patron('ANA 1/320'), []);
  assert.match(L.format(L.parse('AUTOINMUNIDAD\nANA 1/640\nPatrón: Homogéneo'), L.defaults).output, /ANA: 1\/640 patrón homogéneo/);
});

test('Autoanticuerpos: clínica de cada enfermedad y valores de la misma analítica que encajan', () => {
  const r = L.autoReview(L.parse('HEMOGRAMA\nPlaquetas 90 10^3/µL (150 - 450)\nAUTOINMUNIDAD\nAnti-dsDNA 85 UI/mL (0 - 15)\nC3 52 mg/dL (90 - 180)\nC4 20 mg/dL (10 - 40)').items);
  const les = r.diseases[0];
  assert.match(les.clinic, /nefritis/);
  assert.match(les.labs.join(', '), /C3 52 mg\/dL ↓, Plaquetas 90/);
  assert.doesNotMatch(les.labs.join(', '), /C4/);
  // Solo significado: sin tratamientos.
  assert.doesNotMatch(JSON.stringify(r.diseases), /hidroxicloroquina|warfarina|rituximab|ciclofosfamida/i);
});
