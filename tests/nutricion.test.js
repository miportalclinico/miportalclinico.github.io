// Diabetes, nutrición y obesidad.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('IMC: peso / talla² y clasificación OMS', () => con('imc.html', async (c) => {
  // OMS: 70 kg y 175 cm → 22,9 kg/m² (normopeso 18,5–24,9).
  await c.escribir('weight', 70); await c.escribir('height', 175);
  assert.match(await c.texto('score'), /^22[,.]86? kg/);
  assert.match(await c.texto('resultTitle'), /normopeso|normal/i);
  // 95 kg y 170 cm → 32,9 (obesidad grado I, 30–34,9).
  await c.escribir('weight', 95); await c.escribir('height', 170);
  assert.match(await c.texto('score'), /^32[,.]87? kg/);
  assert.match(await c.texto('resultTitle'), /obesidad/i);
}));

test('Índice cintura-altura', () => con('indice_cintura_altura.html', async (c) => {
  // Ashwell 2012 / NICE 2022: 90 / 175 = 0,51 → riesgo aumentado (0,5–0,59).
  await c.escribir('waist', 90); await c.escribir('height', 175);
  assert.match(await c.texto('score'), /^0[,.]514?\b/);
  // 70 / 175 = 0,40 → sin riesgo aumentado (<0,5).
  assert.match(await c.texto('resultTitle'), /aumentad/i);
  await c.escribir('waist', 70);
  assert.match(await c.texto('score'), /^0[,.]40?0?\b/);
  assert.doesNotMatch(await c.texto('resultTitle'), /aumentad/i);
}));

test('EOSS: el estadio es el mayor de los dos ejes', () => con('eoss.html', async (c) => {
  // Sharma 2009: estadio = afectación más grave (médica o funcional).
  await c.opcion('medical', 2); await c.opcion('functional', 1);
  assert.match(await c.texto('resultTitle'), /estadio 2/);
  await c.opcion('functional', 3);
  assert.match(await c.texto('resultTitle'), /estadio 3/);
}));

test('Factor de sensibilidad a la insulina: regla 1800 / 1700 / 1500', () => con('factor_sensibilidad_insulina.html', async (c) => {
  // Davidson 2008: FSI = 1800 / dosis total diaria. 40 UI/día → 45 mg/dL por unidad.
  await c.escribir('tdd', 40); await c.elegir('kind', 1800);
  assert.match(await c.texto('metric'), /^45\b/);
  await c.elegir('kind', 1500); // insulina regular: 1500 / 40 = 37,5
  assert.match(await c.texto('metric'), /^37[,.]5\b/);
}));
