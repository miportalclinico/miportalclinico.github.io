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

test('Nutrición clínica: Harris-Benedict, proteínas y líquidos', () => con('nutricion_clinica.html', async (c) => {
  // Harris-Benedict 1919, hombre 70 kg, 175 cm, 40 años:
  // 66,473 + 13,7516·70 + 5,0033·175 − 6,755·40 = 1634 kcal/día. × FA 1,2 × FE 1,0 = 1961.
  await c.opcion('sexo', 'H');
  await c.escribir('edad', 40); await c.escribir('peso', 70); await c.escribir('talla', 175);
  assert.match(await c.texto('energia'), /^1\.?961$/);
  assert.match(await c.texto('resultText'), /1\.?634 kcal/);
  // Proteínas 1,0 g/kg (polimórbido, ESPEN 2018) → 70 g; líquidos 30–35 ml/kg → 2100–2450 ml.
  assert.match(await c.texto('proteinas'), /^70$/);
  assert.match(await c.texto('agua'), /^2\.?100–2\.?450$/);
  // Holliday-Segar 70 kg: 1000 + 500 + 20·50 = 2500 ml/día.
  await c.elegir('liquidos', 'hs');
  assert.match(await c.texto('agua'), /^2\.?500$/);
  // Crítico 1,3 g/kg (ESPEN 2019) → 91 g; FE 1,3 → 1634 × 1,2 × 1,3 = 2550.
  await c.elegir('proteina', 'critico'); await c.elegir('estres', '1.3');
  assert.match(await c.texto('proteinas'), /^91$/);
  assert.match(await c.texto('energia'), /^2\.?550$/);
  // Mujer 60 kg, 165 cm, 30 años: 655,0955 + 9,5634·60 + 1,8496·165 − 4,6756·30 = 1394 kcal/día.
  await c.opcion('sexo', 'M'); await c.escribir('edad', 30); await c.escribir('peso', 60); await c.escribir('talla', 165);
  await c.elegir('estres', '1'); await c.elegir('actividad', '1.2');
  assert.match(await c.texto('resultText'), /1\.?394 kcal/);
  // Obesidad (IMC ≥30): automático usa peso ajustado. Hombre 120 kg, 175 cm: ideal (Devine) 70,5 kg,
  // ajustado 70,5 + 0,25·(120 − 70,5) = 82,8 kg.
  await c.opcion('sexo', 'H'); await c.escribir('peso', 120); await c.escribir('talla', 175);
  assert.match(await c.texto('resultTitle'), /82[,.]8 kg \(ajustado\)/);
}));
