// Pautas semanales y mensuales en Revisión de tratamientos: formas de escribirlas, día y copia.
// node --test tests/tratamientos_semanales.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./tratamientos/lector');
const { abrir } = require('./ayudas');

const A = cargar();
const uno = (t) => { const l = A.parse(t).items; assert.equal(l.length, 1, t); return l[0]; };
const copia = (t, modo = 'compact') => A.formatted(uno(t), modo).replace(/^.*?: /, '');

test('Semanal, se escriba como se escriba', () => {
  for (const p of ['semanal', '1 comp a la semana', '1 comp/semana', '1/semana', '1 comprimido por semana', 'una vez a la semana', '1 vez por semana', '1 vez en semana', 'cada semana', 'cada 7 días', 'semanalmente', '1 comprimido semanal', '1 comp semana']) {
    const m = uno('Alendronato 70 mg ' + p);
    assert.equal(A.periodKind(m), 'week', p);
    assert.equal(A.getFrequency(m), 'semanal', p);
    assert.deepEqual([...A.warnings(m)], [], p);
  }
  assert.equal(A.periodKind(uno('Alendronato semanal 70 mg: 1 comprimido')), 'week');
  for (const f of ['SEMANAL', 'C7D', 'C168H', 'CADA SEMANA', '1 SEMANA', 'C 1 SEM', 'SEMANA']) assert.equal(A.getFrequency(uno('ALENDRONATO 70 MG COMPRIMIDOS\t@0L@\tVO,1 C/U,' + f)), 'semanal', f);
});

test('Mensual o más largo, se escriba como se escriba', () => {
  for (const p of ['mensual', '1 cápsula al mes', '1 caps/mes', 'cada mes', 'una vez al mes']) assert.equal(A.getFrequency(uno('Hidroferol 0,266 mg ' + p)), 'mensual', p);
  for (const [p, f] of [['cada 30 días', 'cada 30 días'], ['cada 4 semanas', 'cada 4 semanas'], ['cada 2 meses', 'cada 2 meses'], ['semestral', 'cada 6 meses'], ['anual', 'anual']]) {
    const m = uno('Hidroferol 0,266 mg 1 cápsula ' + p);
    assert.equal(A.getFrequency(m), f); assert.equal(A.periodKind(m), 'month', p);
  }
  for (const f of ['MENSUAL', 'CADA MES', 'C 1 MES']) assert.equal(A.getFrequency(uno('HIDROFEROL 0,266 MG CAPSULAS\t@0L@\tVO,1 C/U,' + f)), 'mensual', f);
  assert.equal(A.getFrequency(uno('Hidroferol 0,266 mg cada 2 semanas')), 'cada 2 semanas');
});

test('El día escrito en el texto sale ya marcado', () => {
  assert.equal(uno('Metotrexato 10 mg 1 vez a la semana, los jueves').weekDay, 3);
  assert.equal(uno('ALENDRONATO 70 MG COMPRIMIDOS\t@0L@\tVO,1 C/U,LUNES').weekDay, 0);
  assert.equal(copia('Hidroferol 0,266 mg 1 cápsula el día 5 de cada mes'), 'mensual, el día 5');
  assert.equal(copia('Hidroferol 0,266 mg 1 cápsula mensual el día 5', 'patient'), 'una cápsula al mes, el día 5');
});

test('Al marcar una toma no se pierde que es semanal', () => {
  const m = uno('Alendronato 70 mg 1 comp semanal');
  m.slotAmounts = [1, 0, 0, 0, 0]; m.weekDay = 0;
  assert.equal(A.formatted(m, 'compact'), 'Alendronato 70 mg: 1-0-0 semanal, los lunes');
  assert.equal(A.formatted(m, 'patient'), 'Alendronato 70 mg: un comprimido en el desayuno, una vez a la semana, los lunes');
  assert.equal(copia('Metotrexato 2,5 mg 6 comp los lunes'), '6 comprimidos semanal, los lunes');
});

test('Una duración no es una frecuencia', () => {
  assert.equal(A.periodKind(uno('Prednisona 30 mg durante 1 semana')), '');
  assert.equal(A.getFrequency(uno('Ibuprofeno 600 mg cada 8 h una semana')), 'cada 8 h');
});

test('Tarjeta: días de la semana para marcar y recuadro para el día del mes', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', 'Alendronato 70 mg 1 comp a la semana\nHidroferol 0,266 mg 1 cápsula al mes\nDigoxina 0,25 mg 2 veces por semana');
  await page.click('#parseButton');
  const med = (n) => page.locator('.medRow').filter({ hasText: n }), texto = () => page.inputValue('#outputText');
  assert.equal(await med('Alendronato').locator('.dayChip').count(), 7);
  await med('Alendronato').getByRole('button', { name: 'X', exact: true }).click();
  assert.match(await texto(), /Alendronato 70 mg: semanal, los miércoles/);
  await med('Alendronato').locator('.slotPill').first().click();
  assert.match(await texto(), /Alendronato 70 mg: 1-0-0 semanal, los miércoles/);
  const dia = med('Hidroferol').getByLabel('Día del mes');
  await dia.click(); await page.keyboard.type('15');
  assert.match(await texto(), /Hidroferol[^\n]*mensual, el día 15/);
  assert.match(await med('Hidroferol').locator('.detail').textContent(), /mensual, el día 15/);
  await dia.fill('40');
  assert.doesNotMatch(await texto(), /el día/);
  await med('Digoxina').getByRole('button', { name: 'L', exact: true }).click();
  await med('Digoxina').getByRole('button', { name: 'J', exact: true }).click();
  assert.match(await texto(), /2 veces por semana \(los lunes y jueves\)/);
  assert.deepEqual(errores, []);
  await page.close();
});
