// Miscelánea: fórmulas, función renal, hábitos tóxicos, endocarditis y otras.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Presión arterial media: (PAS + 2·PAD) / 3', () => con('presion_arterial_media.html', async (c) => {
  await c.escribir('sys', 120); await c.escribir('dia', 80);
  assert.equal(await c.texto('metric'), '93,3 mmHg');
  await c.escribir('sys', 70); // PAS < PAD: no calcula
  assert.equal(await c.texto('metric'), '—');
}));

test('Sodio corregido por glucemia (Katz 1,6 y Hillier 2,4)', () => con('sodio_corregido_glucemia.html', async (c) => {
  // Na 130, glucosa 500 mg/dL: exceso 400 → +6,4 (Katz 1973) o +9,6 (Hillier 1999).
  await c.escribir('sodium', 130); await c.escribir('glucose', 500);
  const t = await c.texto('metric') + ' ' + await c.texto('meaning') + ' ' + await c.texto('report');
  assert.match(t, /136[,.]4/);
  assert.match(t, /139[,.]6/);
}));

test('Déficit de agua libre', () => con('deficit_agua_libre.html', async (c) => {
  // Agua corporal total × (Na actual / Na objetivo − 1). Varón adulto: ACT = 0,6 × peso.
  // 70 kg, Na 160, objetivo 140 → 0,6 × 70 × (160/140 − 1) = 6,0 L.
  await c.escribir('weight', 70); await c.escribir('sodium', 160); await c.escribir('target', 140);
  await c.elegir('sex', 'male'); await c.elegir('age', 'adult');
  assert.match(await c.texto('metric'), /^6[,.]00? ?L/);
  // Mujer anciana: ACT = 0,45 × peso → 4,5 L.
  await c.elegir('sex', 'female'); await c.elegir('age', 'elderly');
  assert.match(await c.texto('metric'), /^4[,.]50? ?L/);
}));

test('Déficit de bicarbonato', () => con('deficit_bicarbonato.html', async (c) => {
  // Déficit = 0,5 × peso × (objetivo − actual). 70 kg, HCO₃ 12 → 22: 0,5 × 70 × 10 = 350 mmol.
  await c.escribir('weight', 70); await c.escribir('actual', 12); await c.escribir('target', 22);
  assert.match(await c.texto('metric') + ' ' + await c.texto('report'), /350/);
}));

test('Función renal: CKD-EPI 2021 y Cockcroft-Gault', () => con('funcion_renal.html', async (c) => {
  // Inker 2021 (sin raza): varón 60 años, creatinina 1,0 mg/dL → 86 mL/min/1,73 m² (G2).
  // Cockcroft-Gault 1976: (140 − 60) × 70 / (72 × 1,0) = 77,8 mL/min.
  await c.escribir('edad', 60); await c.opcion('sexo', 1); await c.escribir('cr', '1.0'); await c.escribir('peso', 70);
  assert.equal(await c.texto('metric'), 'FGe 86');
  assert.match(await c.texto('meaning'), /KDIGO G2/);
  assert.match(await c.texto('extra'), /peso real \(70 kg\): 78 mL\/min/);
  // Mujer 60 años, creatinina 0,6 mg/dL → 103 (G1). Cockcroft-Gault × 0,85: 80 × 70 / 43,2 × 0,85 = 110.
  // Con talla 170 cm, peso ideal (Devine) = 45,5 + 2,3 × (66,9 − 60) = 61,4 kg → 97 mL/min.
  await c.opcion('sexo', 0); await c.escribir('cr', '0.6'); await c.escribir('talla', 170);
  assert.equal(await c.texto('metric'), 'FGe 103');
  assert.match(await c.texto('meaning'), /KDIGO G1/);
  assert.match(await c.texto('extra'), /peso real \(70 kg\): 110 mL\/min/);
  assert.match(await c.texto('extra'), /peso ideal \(61,4 kg\): 97 mL\/min/);
  // Misma creatinina en µmol/L (0,6 mg/dL ≈ 53 µmol/L) → 103.
  await c.elegir('ucr', 'umol'); await c.escribir('cr', 53);
  assert.equal(await c.texto('metric'), 'FGe 103');
}));

test('Carga tabáquica: paquetes-año', () => con('carga_tabaquica.html', async (c) => {
  // Cigarrillos/día ÷ 20 × años. 20 cig/día × 30 años = 30 paquetes-año.
  const campos = c.page.locator('#periods input[type=number]');
  await campos.nth(0).fill('20'); await campos.nth(1).fill('30');
  assert.match(await c.texto('metric'), /^30\b/);
  await campos.nth(0).fill('10'); // 10 × 30 / 20 = 15
  assert.match(await c.texto('metric'), /^15\b/);
}));

test('Consumo de alcohol en UBE (10 g)', () => con('ube_alcohol.html', async (c) => {
  // Gramos = ml × graduación/100 × 0,8; 1 UBE = 10 g (Rodríguez-Martos 1999).
  // Caña 250 ml al 5 % = 10 g. Dos cañas al día, 7 días = 140 g = 14 UBE/semana.
  await c.page.locator('#drinks .n').first().fill('2');
  await c.page.locator('#drinks .days').first().fill('7');
  assert.equal(await c.texto('metric'), '14 UBE/semana');
  assert.equal(await c.texto('gramsw'), '140 g');
  // Añadir un combinado (60 ml al 40 % = 19,2 g), 1 al día, 2 días → +38,4 g → 178,4 g = 17,8 UBE.
  await c.pulsar('#add');
  const ultima = c.page.locator('#drinks .drinktype').last();
  await ultima.selectOption('combinado60');
  await c.page.locator('#drinks .n').last().fill('1');
  await c.page.locator('#drinks .days').last().fill('2');
  assert.match(await c.texto('metric'), /^17[,.]84? UBE\/semana/);
  assert.match(await c.texto('gramsw'), /^178[,.]4 g/);
}));

test('Duke-ISCVID 2023: endocarditis definida, posible y rechazada', () => con('duke_iscvid_2023.html', async (c) => {
  // Fowler 2023: definida = 2 mayores, 1 mayor + 3 menores, 5 menores o anatomía patológica.
  // Posible = 1 mayor + 1 menor, o 3 menores.
  await c.casilla('major_micro'); await c.casilla('major_img');
  assert.equal(await c.texto('metric'), 'Definitiva');
  await c.casilla('major_img', false); await c.casilla('fever'); // 1 mayor + 1 menor
  assert.equal(await c.texto('metric'), 'Posible');
  await c.casilla('major_micro', false); await c.casilla('pred'); // 2 menores
  assert.match(await c.texto('metric'), /^No alcanza/);
  await c.casilla('vasc'); // 3 menores
  assert.equal(await c.texto('metric'), 'Posible');
  await c.casilla('imm'); await c.casilla('micmin'); // 5 menores
  assert.equal(await c.texto('metric'), 'Definitiva');
  await c.casilla('imm', false); await c.casilla('micmin', false); await c.casilla('vasc', false);
  await c.casilla('major_img'); await c.casilla('vasc'); // 1 mayor + 3 menores
  assert.equal(await c.texto('metric'), 'Definitiva');
}));

test('Herzig: profilaxis de hemorragia digestiva en ingresados', () => con('herzig.html', async (c) => {
  // Herzig 2013: edad >60 2, varón 2, fracaso renal 2, hepatopatía 2, sepsis 2, anticoagulación profiláctica 2,
  // coagulopatía 3, ingreso en servicio médico 3.
  await c.todas('h-', 0);
  await c.opcion('h-age', 1); await c.opcion('h-male', 1); await c.opcion('h-med', 1);
  // Grupos de riesgo: ≤7 bajo, 8–9 intermedio-bajo, 10–11 intermedio-alto, ≥12 alto.
  assert.match(await c.texto('score'), /^7\b/);
  assert.match(await c.texto('resultTitle'), /^Riesgo bajo/);
  await c.opcion('h-coag', 1);
  assert.match(await c.texto('score'), /^10\b/);
  assert.match(await c.texto('resultTitle'), /intermedio-alto/);
  await c.opcion('h-sepsis', 1);
  assert.match(await c.texto('score'), /^12\b/);
  assert.match(await c.texto('resultTitle'), /^Riesgo alto/);
}));

test('STOP-Bang: riesgo de apnea obstructiva del sueño (Chung 2016)', () => con('stop_bang.html', async (c) => {
  // Todo "No" → 0 puntos, riesgo bajo.
  await c.todas('ans-', 0);
  assert.equal(await c.texto('score'), '0');
  assert.match(await c.texto('resultTitle'), /bajo/i);
  // Presión + edad + sexo = 3 puntos con un solo ítem STOP → intermedio.
  await c.opcion('ans-presion', 1); await c.opcion('ans-edad', 1); await c.opcion('ans-sexo', 1);
  assert.equal(await c.texto('score'), '3');
  assert.match(await c.texto('resultTitle'), /intermedio/i);
  // Ronquido + cansancio + sexo masculino = 3 puntos, pero ≥2 STOP + varón → alto.
  await c.opcion('ans-presion', 0); await c.opcion('ans-edad', 0);
  await c.opcion('ans-ronquido', 1); await c.opcion('ans-cansancio', 1);
  assert.equal(await c.texto('score'), '3');
  assert.match(await c.texto('resultTitle'), /alto/i);
  // 5 puntos → alto.
  await c.opcion('ans-apneas', 1); await c.opcion('ans-cuello', 1);
  assert.equal(await c.texto('score'), '5');
  assert.match(await c.texto('resultTitle'), /alto/i);
  assert.match(await c.texto('report'), /STOP-Bang: 5\/8/);
}));
