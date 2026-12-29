// Insulinas en Revisión de tratamientos: marca, paso de mL a unidades, tomas y huecos en blanco.
// node --test tests/insulinas_tratamientos.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./tratamientos/lector');
const { abrir } = require('./ayudas');

const A = cargar();
const uno = (t) => { const l = A.parse(t).items; assert.equal(l.length, 1, t); return l[0]; };
const copia = (t) => [...A.parse(t).items.map((i) => A.formatted(i, 'compact'))];
const avisos = (t) => A.parse(t).items.flatMap((i) => A.warnings(i)).join(' ');
const receta = (n, d, f) => n + '\t@0L@\tSC,' + d + ',' + f;

test('Cada marca, con su insulina', () => {
  for (const [marca, nombre] of [['Lantus', 'Lantus (insulina glargina)'], ['TOUJEO 300 UNIDADES/ML SOLOSTAR', 'Toujeo (insulina glargina)'], ['Levemir', 'Levemir (insulina detemir)'],
    ['Apidra', 'Apidra (insulina glulisina)'], ['LYUMJEV 200 UNIDADES/ML KWIKPEN', 'Lyumjev (insulina lispro)'], ['Humalog Mix 25', 'Humalog Mix 25 (insulina lispro bifásica)'], ['HUMALOG MIX50 KWIKPEN 100 U/ML', 'Humalog Mix 50 (insulina lispro bifásica)'],
    ['Novomix 30 Flexpen', 'Novomix 30 (insulina aspart bifásica)'], ['Humulina NPH', 'Humulina NPH (insulina NPH)'], ['Humulina 30:70', 'Humulina 30:70 (insulina humana bifásica)'], ['Insulatard', 'Insulatard (insulina NPH)'], ['Actrapid', 'Actrapid (insulina regular)'],
    ['Xultophy', 'Xultophy (insulina degludec/liraglutida)'], ['Suliqua', 'Suliqua (insulina glargina/lixisenatida)'], ['Insulina Toujeo', 'Toujeo (insulina glargina)'], ['Insulina glargina (Lantus)', 'Lantus (insulina glargina)'], ['Novo Rapid', 'Novorapid (insulina aspart)'], ['Insulina NPH', 'Insulina NPH']]) {
    assert.equal(copia(marca + ' 10-0-12')[0], nombre + ': 10-0-12 UI');
  }
  assert.equal(A.parse('AGUJAS INSULINA 5 MM').items[0].kind, 'device');
});

test('De ml a unidades según la concentración de la pluma', () => {
  assert.deepEqual(copia(receta('TOUJEO 300 UNIDADES/ML SOLOSTAR', '0,114 ML', 'C24H')), ['Toujeo (insulina glargina): 0-0-34 UI']);
  assert.deepEqual(copia(receta('LANTUS SOLOSTAR', '0,18 ML', 'C24H')), ['Lantus (insulina glargina): 0-0-18 UI']);
  assert.deepEqual(copia(receta('TRESIBA 200 UNIDADES/ML FLEXTOUCH', '0,1 ML', 'C24H')), ['Tresiba (insulina degludec): 0-0-20 UI']);
  assert.deepEqual(copia(receta('HUMALOG KWIKPEN 100 U/ML', '0,06 ML', 'DE-CO-CE')), ['Humalog (insulina lispro): 6-6-6 UI']);
  assert.match(avisos(receta('LANTUS', '0,125 ML', 'C24H')), /0,125 ml son 12,5 UI: comprobar/);
});

test('Sin saber la pluma, no se calcula: se elige la concentración', () => {
  const m = uno(receta('TRESIBA FLEXTOUCH', '0,1 ML', 'C24H'));
  assert.equal(A.formatted(m, 'compact'), 'Tresiba (insulina degludec): 0-0-__ UI');
  assert.match(A.warnings(m).join(' '), /Elige la pluma/);
  assert.equal(A.presentacion(m, 200), 20);
  assert.equal(A.formatted(m, 'compact'), 'Tresiba (insulina degludec): 0-0-20 UI');
  assert.deepEqual([...A.warnings(m)], []);
});

test('Basales en la cena por defecto; lo escrito manda', () => {
  for (const t of ['Lantus 20', 'Lantus 20 UI', 'Lantus 20 UI cada 24 h', 'Lantus 0-0-20', 'Lantus 20 UI 0-0-1', 'Lantus 20 UI por la noche']) assert.deepEqual(copia(t), ['Lantus (insulina glargina): 0-0-20 UI'], t);
  assert.deepEqual(copia('Lantus 20 UI en desayuno'), ['Lantus (insulina glargina): 20-0-0 UI']);
  assert.deepEqual(copia('Lantus 20 UI al acostarse'), ['Lantus (insulina glargina): 0-0-0-20 UI']);
  assert.deepEqual(copia('Levemir 10 UI cada 12 horas'), ['Levemir (insulina detemir): 10-0-10 UI']);
  assert.deepEqual(copia('Lantus 22 UI a las 22h'), ['Lantus (insulina glargina) 22 UI: a las 22 h']);
});

test('Insulinas de las comidas: 6-8-6, dosis por toma y «antes de cada comida»', () => {
  assert.deepEqual(copia('Novorapid 6-8-6'), ['Novorapid (insulina aspart): 6-8-6 UI']);
  assert.deepEqual(copia('Novorapid 6 UI-8 UI-6 UI'), ['Novorapid (insulina aspart): 6-8-6 UI']);
  assert.deepEqual(copia('Novorapid 5 UI antes de cada comida'), ['Novorapid (insulina aspart): 5-5-5 UI']);
  assert.deepEqual(copia('Insulina rápida 4-4-4 y lenta 20 UI cena'), ['Insulina rápida: 4-4-4 UI', 'Insulina basal: 0-0-20 UI']);
  assert.equal(A.formatted(uno('Novomix 30 30-0-20'), 'patient'), 'Novomix 30 (insulina aspart bifásica): 30 UI en el desayuno y 20 UI en la cena');
  assert.match(avisos('Novorapid 4-6-4 + pauta correctora'), /correctora/);
});

test('Lo que no consta queda en blanco, nunca inventado', () => {
  // 22 UI en una sola toma de una rápida es el total del día: no se reparte solo.
  const total = receta('NOVORAPID FLEXPEN 100 U/ML', '0,22 ML', 'C24H');
  assert.deepEqual(copia(total), ['Novorapid (insulina aspart): __-__-__ UI']);
  assert.match(avisos(total), /22 UI cada 24 h: reparte/);
  assert.deepEqual(copia('Lantus'), ['Lantus (insulina glargina): 0-0-__ UI']);
  assert.deepEqual(copia('Lantus en la cena'), ['Lantus (insulina glargina): 0-0-__ UI']);
  assert.deepEqual(copia(receta('NOVORAPID FLEXPEN', '1 C/U', 'DE-CO-CE')), ['Novorapid (insulina aspart): __-__-__ UI']);
  assert.match(avisos(receta('LANTUS SOLOSTAR', '3 ML', 'C24H')), /envase/);
  assert.match(avisos('Lantus 100 UI 0-0-1'), /concentración/);
  assert.deepEqual(copia('Novorapid según pauta'), ['Novorapid (insulina aspart): según pauta']);
  assert.deepEqual(copia('Lantus 20 UI cena, subir 2 UI cada 3 días si glucemia > 130'), ['Lantus (insulina glargina): 20 UI cena, subir 2 UI cada 3 días si glucemia > 130']);
});

test('Tarjeta: huecos para escribir, sin pasos de 0,5, y elección de pluma', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', [receta('NOVORAPID FLEXPEN 100 U/ML', '0,22 ML', 'C24H'), receta('TOUJEO 300 UNIDADES/ML SOLOSTAR', '0,114 ML', 'C24H'), receta('TRESIBA FLEXTOUCH', '0,1 ML', 'C24H'), 'Enalapril 20 mg 1-0-0'].join('\n'));
  await page.click('#parseButton');
  const med = (n) => page.locator('.medRow').filter({ hasText: n }), hueco = (n, t) => med(n).getByLabel('Unidades en ' + t);
  const valores = (n) => med(n).locator('.uiHueco input').evaluateAll((l) => l.map((x) => x.value));
  const texto = () => page.inputValue('#outputText');
  assert.deepEqual(await valores('Novorapid'), ['', '', '']);
  assert.deepEqual(await valores('Toujeo'), ['', '', '34']);
  assert.match(await med('Toujeo').textContent(), /0,114 ml de 300 UI\/ml = 34 UI/);
  // Se escribe seguido, pasando de un hueco a otro con el tabulador.
  await hueco('Novorapid', 'Desayuno').click();
  await page.keyboard.type('6'); await page.keyboard.press('Tab'); await page.keyboard.type('10'); await page.keyboard.press('Tab'); await page.keyboard.type('6');
  assert.match(await texto(), /Novorapid \(insulina aspart\): 6-10-6 UI/);
  assert.equal(await med('Novorapid').locator('.avisoInsulina').isVisible(), false);
  await hueco('Novorapid', 'Comida').fill('abc');
  assert.match(await texto(), /6-10-6 UI/);
  await hueco('Novorapid', 'Comida').fill('');
  assert.match(await texto(), /Novorapid \(insulina aspart\): 6-0-6 UI/);
  await med('Tresiba').getByRole('button', { name: '200 UI/ml' }).click();
  assert.deepEqual(await valores('Tresiba'), ['', '', '20']);
  assert.match(await texto(), /Tresiba \(insulina degludec\): 0-0-20 UI/);
  // Merienda y al acostarse, con «⋯».
  await med('Toujeo').locator('.moreBtn').click();
  assert.equal((await valores('Toujeo')).length, 5);
  assert.deepEqual(errores, []);
  await page.close();
});
