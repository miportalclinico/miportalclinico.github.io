// Enfermedad tromboembólica venosa.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Wells TVP: un punto por criterio y −2 si hay diagnóstico alternativo', () => con('wells.html', async (c) => {
  // Wells 2003: cáncer 1 + edema con fóvea 1 + TVP previa 1 = 3 (probable, ≥2).
  await c.todas('tvp-', 0);
  await c.opcion('tvp-cancer', 1); await c.opcion('tvp-pitting', 1); await c.opcion('tvp-previous', 1);
  assert.match(await c.texto('score'), /^3\b/);
  assert.match(await c.texto('resultTitle'), /^(?!.*poco).*probable/i);
  await c.opcion('tvp-alternative', 1); // 3 − 2 = 1 → improbable
  assert.match(await c.texto('score'), /^1\b/);
  assert.match(await c.texto('resultTitle'), /poco probable/i);
}));

test('Wells TEP: puntos ponderados', () => con('wells.html', async (c) => {
  // Wells 2000: signos de TVP 3 + FC >100 1,5 + hemoptisis 1 = 5,5 → TEP probable (>4).
  await c.pulsar('#tab-tep');
  await c.todas('tep-', 0);
  await c.opcion('tep-dvt', 1); await c.opcion('tep-pulse', 1); await c.opcion('tep-hemopt', 1);
  assert.match(await c.texto('score'), /^5[,.]5\b/);
  assert.match(await c.texto('resultTitle'), /^(?!.*poco).*probable/i);
  await c.opcion('tep-dvt', 0); // 2,5 → improbable (≤4)
  assert.match(await c.texto('score'), /^2[,.]5\b/);
  assert.match(await c.texto('resultTitle'), /poco probable/i);
}));

test('Padua: alto riesgo con 4 o más puntos', () => con('padua.html', async (c) => {
  // Barbar 2010: cáncer 3 + edad ≥70 1 = 4 → alto riesgo.
  await c.todas('p-', 0);
  await c.opcion('p-cancer', 1); await c.opcion('p-age', 1);
  assert.match(await c.texto('score'), /^4\b/);
  assert.match(await c.texto('resultTitle'), /alto|elevado/i);
  await c.opcion('p-age', 0); // 3 → bajo
  assert.match(await c.texto('score'), /^3\b/);
  assert.match(await c.texto('resultTitle'), /bajo/i);
}));

test('Caprini 2013: suma de factores', () => con('caprini.html', async (c) => {
  // Caprini 2005/2013: 61–74 años 2 + cirugía mayor 2 + IMC ≥25 1 + cáncer 2 = 7 (riesgo alto, ≥5).
  await c.opcion('cap-age', 2); await c.opcion('cap-surgery', 2);
  await c.casilla('cap-bmi25'); await c.casilla('cap-malignancy'); await c.casilla('reviewed');
  assert.match(await c.texto('score'), /^7\b/);
  assert.match(await c.texto('resultTitle'), /alto/i);
}));

test('PESI: suma de puntos y clase', () => con('tep_escalas.html#pesi', async (c) => {
  // Aujesky 2005: edad 70 + varón 10 + cáncer 30 + FC ≥110 20 = 130 → clase V (>125).
  await c.escribir('pesi-age', 70);
  await c.opcion('pesi-sex', 'male');
  await c.todas('pesi-', 0);
  await c.opcion('pesi-cancer', 1); await c.opcion('pesi-pulse', 1);
  assert.equal(await c.texto('score'), '130');
  assert.match(await c.texto('resultTitle'), /^Clase V\b/);
  await c.opcion('pesi-cancer', 0); await c.opcion('pesi-pulse', 0); // 80 → clase II (66–85)
  assert.equal(await c.texto('score'), '80');
  assert.match(await c.texto('resultTitle'), /^Clase II\b/);
}));

test('sPESI: un punto por criterio', () => con('tep_escalas.html#spesi', async (c) => {
  // Jiménez 2010: 0 = bajo riesgo; ≥1 = no bajo riesgo.
  await c.todas('spesi-', 0);
  assert.equal(await c.texto('score'), '0');
  assert.match(await c.texto('resultTitle'), /bajo riesgo/i);
  await c.opcion('spesi-age', 1); await c.opcion('spesi-sat', 1);
  assert.equal(await c.texto('score'), '2');
  assert.doesNotMatch(await c.texto('resultTitle'), /bajo riesgo/i);
}));

test('Hestia: cualquier «Sí» excluye el tratamiento ambulatorio', () => con('tep_escalas.html#hestia', async (c) => {
  // Zondag 2011.
  await c.todas('hestia-', 0);
  assert.match(await c.texto('resultTitle'), /negativa/i);
  await c.opcion('hestia-oxygen', 1);
  assert.match(await c.texto('resultTitle'), /positiva/i);
}));

test('Villalta: suma de 11 ítems y gravedad', () => con('villalta.html', async (c) => {
  // Villalta 1994 / Kahn 2009: 0–4 sin SPT, 5–9 leve, 10–14 moderado, ≥15 o úlcera grave.
  await c.todas('v-', 1); await c.opcion('ulcer', 'no');
  assert.match(await c.texto('score'), /^11\b/);
  assert.match(await c.texto('level') + ' ' + await c.texto('interpret'), /moderad/i);
  await c.todas('v-', 0); await c.opcion('v-edema', 3); await c.opcion('v-dolor', 3);
  assert.match(await c.texto('score'), /^6\b/);
  assert.match(await c.texto('level') + ' ' + await c.texto('interpret'), /leve/i);
  await c.opcion('ulcer', 'yes');
  assert.match(await c.texto('level') + ' ' + await c.texto('interpret'), /grave/i);
}));

test('ETV a largo plazo: VTE-BLEED, RIETE, ACCP y HERDOO2', () => con('etv_largo_plazo.html', async (c) => {
  // VTE-BLEED (Klok 2016): cáncer activo 2 + anemia 1,5 = 3,5 → alto (≥2).
  await c.todas('vte-', 'no');
  await c.opcion('vte-cancer', 'yes'); await c.opcion('vte-anemia', 'yes');
  assert.match(await c.texto('vteTitle'), /^VTE-BLEED 3,5 puntos · Riesgo hemorrágico alto/);
  await c.opcion('vte-cancer', 'no'); // 1,5 → bajo
  assert.match(await c.texto('vteTitle'), /^VTE-BLEED 1,5 puntos · Riesgo hemorrágico bajo/);
  // RIETE (Ruiz-Giménez 2008): anemia 1,5 + edad >75 1 = 2,5 → moderado (1–4).
  await c.todas('riete-', 'no');
  await c.opcion('riete-anemia', 'yes'); await c.opcion('riete-age', 'yes');
  assert.match(await c.texto('rieteTitle'), /^RIETE 2,5 puntos · Moderado/);
  await c.opcion('riete-bleed', 'yes'); // +2 = 4,5 → alto (>4)
  assert.match(await c.texto('rieteTitle'), /^RIETE 4,5 puntos · Alto/);
  // ACCP (Kearon 2016): 0 bajo, 1 moderado, ≥2 alto.
  await c.casilla('accp-age65');
  assert.match(await c.texto('accpTitle'), /1 factores? · Riesgo moderado/);
  await c.casilla('accp-anemia');
  assert.match(await c.texto('accpTitle'), /2 factores · Riesgo alto/);
  // HERDOO2 (Rodger 2008/2017): mujer con primer episodio no provocado; 0–1 bajo riesgo, ≥2 alto.
  await c.opcion('sex', 'female'); await c.opcion('herFirst', 'yes'); await c.opcion('herPhase', 'yes');
  await c.todas('her-', 'no'); await c.opcion('her-age', 'yes');
  assert.match(await c.texto('herTitle'), /^HERDOO2 1\/4 · Riesgo bajo/);
  await c.opcion('her-bmi', 'yes');
  assert.match(await c.texto('herTitle'), /^HERDOO2 2\/4/);
  assert.doesNotMatch(await c.texto('herTitle'), /Riesgo bajo/);
}));
