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

test('Oncológicos: Khorana (0 bajo, 1–2 intermedio, ≥3 alto)', () => con('etv_largo_plazo.html#khorana', async (c) => {
  await c.todas('kho-', 'no'); await c.opcion('kho-sitio', 0);
  assert.match(await c.texto('khorana-title'), /^0 puntos · Riesgo bajo/);
  await c.opcion('kho-sitio', 2); // páncreas 2 → intermedio, con profilaxis a valorar
  assert.match(await c.texto('khorana-title'), /^2 puntos · Riesgo intermedio/);
  assert.match(await c.texto('khorana-desc'), /apixabán/);
  await c.opcion('kho-plaq', 'yes');
  assert.match(await c.texto('khorana-title'), /^3 puntos · Riesgo alto/);
}));

test('Oncológicos: CATS/MICA con la fórmula publicada y control de unidades', () => con('etv_largo_plazo.html#cats-mica', async (c) => {
  await c.opcion('cats-sitio', 0); await c.page.fill('#cats-dd', '1000');
  // Mama, dímero D 1 µg/mL: 1−(1−0,02137053)^exp(0,2793001) = 2,8 %.
  assert.match(await c.texto('cats-mica-title'), /2,8 %/);
  await c.opcion('cats-sitio', 2); // exp(1,3418316 + 0,2793001) = 5,06 → 10,4 %
  assert.match(await c.texto('cats-mica-title'), /10,4 %/);
  await c.opcion('cats-unidad', 'mg'); await c.page.fill('#cats-dd', '1,0');
  assert.match(await c.texto('cats-mica-title'), /10,4 %/);
  await c.opcion('cats-unidad', 'ng');
  assert.match(await c.texto('cats-mica-desc'), /Revise las unidades/);
  await c.page.fill('#cats-dd', '1.200');
  assert.match(await c.texto('cats-mica-desc'), /separador de miles/);
}));

test('Oncológicos: COMPASS-CAT, alto desde 7 puntos y máximo 28', () => con('etv_largo_plazo.html#compass-cat', async (c) => {
  await c.todas('com-', 'no'); await c.opcion('com-dx', 'yes'); await c.opcion('com-avanzado', 'yes');
  assert.match(await c.texto('compass-cat-title'), /^6 puntos · Riesgo bajo o intermedio/);
  await c.opcion('com-etv', 'yes');
  assert.match(await c.texto('compass-cat-title'), /^7 puntos · Riesgo alto/);
  await c.todas('com-', 'yes');
  assert.match(await c.texto('compass-cat-title'), /^28 puntos/);
}));

test('Oncológicos: Hokusai y Ottawa, y resumen para copiar', () => con('etv_largo_plazo.html#oncologicos', async (c) => {
  await c.todas('hok-', 'no'); await c.opcion('hok-hb', 'yes');
  assert.match(await c.texto('hokusai-title'), /^1 punto · Sangrado mayor 1,0 %/);
  await c.todas('hok-', 'yes');
  assert.match(await c.texto('hokusai-title'), /^5 puntos · Sangrado mayor 5,4 %/);
  // Ottawa: mujer +1, mama −1, estadio I −2, ETV previa +1 = −1 → bajo.
  await c.opcion('ott-sexo', 1); await c.opcion('ott-tumor', -1); await c.opcion('ott-estadio', -2); await c.opcion('ott-previa', 1);
  assert.match(await c.texto('ottawa-title'), /^−1 punto · Riesgo bajo/);
  await c.opcion('ott-tumor', 1); await c.opcion('ott-estadio', 0); // 3 → alto
  assert.match(await c.texto('ottawa-title'), /^3 puntos · Riesgo alto/);
  assert.equal(await c.page.inputValue('#oncoReport'), 'Hokusai (sangrado): 5 puntos de 5.\nOttawa (recurrencia): 3 puntos (riesgo alto).');
}));

test('Consulta de ETEV: pestañas, enlaces directos y limpiar cada pestaña por separado', () => con('etv_largo_plazo.html', async (c) => {
  const visible = (id) => c.page.locator(id).isVisible();
  assert.ok(await visible('#vistaGeneral') && !await visible('#vistaOnco'));
  await c.page.click('#tab-onco');
  assert.ok(!await visible('#vistaGeneral') && await visible('#vistaOnco'));
  assert.match(c.page.url(), /#oncologicos$/);
  await c.page.click('#vistaOnco .navsteps a[href="#onco-recurrencia"]');
  assert.ok(await visible('#ottawa') && await visible('#vistaOnco'));
  await c.opcion('ott-sexo', 1);
  await c.page.click('#tab-general');
  assert.ok(await visible('#vistaGeneral'));
  c.page.once('dialog', (d) => d.accept());
  await c.page.click('#reset');
  assert.ok(await c.page.locator('input[name="ott-sexo"][value="1"]').isChecked());
}));

test('ETEV en cáncer: tarjeta en Calculadoras, vuelta y buscador de la portada', () => con('calculadoras.html#/categoria/etev', async (c) => {
  await c.page.click('#main a[href="etv_largo_plazo.html#oncologicos"]');
  await c.page.waitForURL(/etv_largo_plazo/);
  assert.ok(await c.page.locator('#vistaOnco').isVisible());
  assert.equal(await c.page.locator('a.pcBack').getAttribute('href'), 'calculadoras.html#/categoria/etev');
  await c.page.goto(c.page.url().replace(/etv_largo.*/, 'index.html'));
  await c.page.fill('#globalSearch', 'khorana');
  assert.equal(await c.page.locator('#globalResults a[href="etv_largo_plazo.html#oncologicos"]').count(), 1);
}));
