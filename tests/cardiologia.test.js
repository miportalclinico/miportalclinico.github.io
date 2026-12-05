// Cardiología: fibrilación auricular, insuficiencia cardiaca y síndrome coronario agudo.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('CHA₂DS₂-VASc: suma y sexo femenino', () => con('cha2ds2_vasc.html', async (c) => {
  // Lip 2010: edad ≥75 = 2, HTA 1, DM 1, sexo femenino 1 → 5.
  await c.todas('ans-', 0);
  await c.opcion('ans-edad', 2); await c.opcion('ans-hta', 1); await c.opcion('ans-dm', 1); await c.opcion('ans-sexo', 1);
  assert.match(await c.texto('score'), /^5\b/);
  await c.opcion('ans-ictus', 1); // ictus/AIT = 2 → 7
  assert.match(await c.texto('score'), /^7\b/);
}));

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

test('HAS-BLED: suma de factores', () => con('has_bled.html', async (c) => {
  // Pisters 2010: HTA 1, edad >65 1, fármacos 1, INR lábil 1 → 4 (alto riesgo, ≥3).
  await c.todas('ans-', 0);
  await c.opcion('ans-hta', 1); await c.opcion('ans-edad', 1); await c.opcion('ans-farmacos', 1); await c.opcion('ans-inr', 2);
  assert.match(await c.texto('score'), /^4\b/);
  assert.match(await c.texto('resultTitle') + ' ' + await c.texto('resultText'), /alto|elevado/i);
}));

test('H₂FPEF: suma y probabilidad', () => con('h2fpef.html', async (c) => {
  // Reddy 2018: obesidad 2 + FA 3 + edad >60 1 = 6 → probabilidad alta (6–9).
  for (const id of ['heavy', 'hyper', 'af', 'pas', 'age', 'ee']) await c.elegir(id, 0);
  await c.elegir('heavy', 2); await c.elegir('af', 3); await c.elegir('age', 1);
  assert.match(await c.texto('score'), /^6\b/);
  assert.match(await c.texto('resultTitle') + ' ' + await c.texto('resultText'), /alta/i);
  await c.elegir('af', 0); // 3 → intermedia (2–5)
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
