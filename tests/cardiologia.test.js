// Cardiología: fibrilación auricular, insuficiencia cardiaca y síndrome coronario agudo.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('CHA₂DS₂-VA: sin componente de sexo (ESC 2024)', () => con('cha2ds2_va.html', async (c) => {
  // ESC 2024: 65–74 años 1, IC 1, enfermedad vascular 1 → 3. Ictus +2 → 5.
  await c.todas('ans-', 0);
  await c.opcion('ans-edad', 1); await c.opcion('ans-ic', 1); await c.opcion('ans-vascular', 1);
  assert.match(await c.texto('score'), /^3\b/);
  await c.opcion('ans-ictus', 1);
  assert.match(await c.texto('score'), /^5\b/);
  await c.todas('ans-', 0);
  assert.match(await c.texto('score'), /^0\b/);
}));

test('CHA₂DS₂-VA: umbrales 0, 1 y ≥2, máximo 8 y texto para copiar', () => con('cha2ds2_va.html', async (c) => {
  // ESC 2024: 1 punto, considerar anticoagulación (IIa); ≥2, recomendada (I).
  assert.equal(await c.page.locator('input[name="ans-sexo"]').count(), 0);
  await c.todas('ans-', 0);
  assert.match(await c.texto('resultText'), /^0 puntos: no se recomienda anticoagulación/);
  await c.opcion('ans-edad', 1);
  assert.match(await c.texto('resultText'), /^1 punto: considerar anticoagulación/);
  assert.equal(await c.page.locator('#report').inputValue(), 'CHA2DS2-VA: 1 punto.');
  await c.opcion('ans-edad', 2);
  assert.match(await c.texto('score'), /^2\b/);
  assert.match(await c.texto('resultText'), /^≥2 puntos: se recomienda anticoagulación/);
  await c.todas('ans-', 1); await c.opcion('ans-edad', 2);
  assert.match(await c.texto('score'), /^8\b/);
}));

test('CHA₂DS₂-VASc: la dirección antigua lleva a CHA₂DS₂-VA y ya no está en el menú', () => con('cha2ds2_vasc.html', async (c) => {
  await c.page.waitForURL(/cha2ds2_va\.html$/);
  await c.page.goto(new URL('calculadoras.html', c.page.url()).href);
  assert.equal(await c.page.locator('#main a[href="cha2ds2_va.html"]').count(), 1);
  assert.equal(await c.page.locator('#main a[href="cha2ds2_vasc.html"]').count(), 0);
}));

test('CHA₂DS₂-VASc guardada en favoritos pasa a CHA₂DS₂-VA sin duplicarse', () => con('has_bled.html', async (c) => {
  await c.page.evaluate(() => localStorage.setItem('miportal.publicTools.v1', JSON.stringify({ favorites: ['cha2ds2_vasc.html', 'imc.html', 'cha2ds2_va.html'], recent: ['cha2ds2_vasc.html'] })));
  await c.page.reload();
  const s = await c.page.evaluate(() => JSON.parse(localStorage.getItem('miportal.publicTools.v1')));
  assert.deepEqual(s, { favorites: ['cha2ds2_va.html', 'imc.html'], recent: ['has_bled.html', 'cha2ds2_va.html'] });
}));

test('HAS-BLED: suma de factores', () => con('has_bled.html', async (c) => {
  // Pisters 2010: HTA 1, edad >65 1, fármacos 1, INR lábil 1 → 4 (alto riesgo, ≥3).
  await c.todas('ans-', 0);
  await c.opcion('ans-hta', 1); await c.opcion('ans-edad', 1); await c.opcion('ans-farmacos', 1); await c.opcion('ans-inr', 2);
  assert.match(await c.texto('score'), /^4\b/);
  assert.match(await c.texto('resultTitle') + ' ' + await c.texto('resultText'), /alto|elevado/i);
}));

test('H₂FPEF: suma y probabilidad', () => con('h2fpef.html', async (c) => {
  // Reddy 2018: obesidad 2 + FA 3 + edad >60 1 = 6 → probabilidad alta (6–9).
  for (const id of ['heavy', 'hyper', 'af', 'pas', 'age', 'ee']) await c.opcion(id, 0);
  await c.opcion('heavy', 2); await c.opcion('af', 3); await c.opcion('age', 1);
  assert.match(await c.texto('score'), /^6\b/);
  assert.match(await c.texto('resultTitle') + ' ' + await c.texto('resultText'), /alta/i);
  await c.opcion('af', 0); // 3 → intermedia (2–5)
  assert.match(await c.texto('score'), /^3\b/);
  assert.match(await c.texto('resultTitle') + ' ' + await c.texto('resultText'), /intermedia/i);
}));

test('EVEREST: suma de los seis parámetros (0–18)', () => con('everest.html', async (c) => {
  // Gheorghiade 2007 (EVEREST): cada parámetro 0–3.
  await c.todas('ans-', 1);
  await c.opcion('ans-edemas', 3); await c.opcion('ans-fatiga', 0);
  assert.match(await c.texto('score'), /^7\b/);
}));

test('GRACE: puntuación de mortalidad intrahospitalaria (Granger 2003)', () => con('grace.html', async (c) => {
  // Tabla de Granger 2003: edad 65 (58) + FC 80 (9) + PAS 130 (34) + creatinina 1,0 mg/dL (7)
  // + Killip I (0) + desviación ST (28) + marcadores (14) = 150 → riesgo alto (>140 en SCASEST).
  await c.escribir('edad', 65); await c.escribir('fc', 80); await c.escribir('pas', 130); await c.escribir('cr', '1.0');
  await c.opcion('killip', 0); await c.casilla('st'); await c.casilla('enz');
  assert.match(await c.texto('metric'), /^150\b/);
  // Mismo caso en µmol/L: 1,0 mg/dL ≈ 88 µmol/L → mismo tramo (7 puntos).
  await c.elegir('ucr', 'umol'); await c.escribir('cr', 88);
  assert.match(await c.texto('metric'), /^150\b/);
  // Parada al ingreso (+39) y Killip III (+39) → 228.
  await c.casilla('arrest'); await c.opcion('killip', 2);
  assert.match(await c.texto('metric'), /^228\b/);
}));

test('TIMI SCASEST: un punto por criterio', () => con('timi.html', async (c) => {
  // Antman 2000: 3 criterios → riesgo de eventos a 14 días 13,2 %.
  await c.opcion('tipo', 'nste');
  for (const id of ['n1', 'n4', 'n6']) await c.casilla(id);
  assert.match(await c.texto('metric'), /^3\b/);
  assert.match(await c.texto('meaning') + await c.texto('report'), /13[,.]2/);
}));

test('TIMI IAMCEST: puntos ponderados y mortalidad a 30 días', () => con('timi.html', async (c) => {
  // Morrow 2000: 65–74 años (2) + PAS <100 (3) + FC >100 (2) + Killip II–IV (2) = 9 → >8: 35,9 %.
  await c.opcion('tipo', 'stemi');
  await c.opcion('sedad', 2);
  for (const id of ['s3', 's4', 's5']) await c.casilla(id);
  assert.match(await c.texto('metric'), /^9\b/);
  assert.match(await c.texto('meaning') + await c.texto('report'), /35[,.]9/);
  await c.casilla('s3', false); await c.casilla('s4', false); await c.casilla('s5', false); // 2 → 2,2 %
  assert.match(await c.texto('metric'), /^2\b/);
  assert.match(await c.texto('meaning') + await c.texto('report'), /2[,.]2/);
}));
