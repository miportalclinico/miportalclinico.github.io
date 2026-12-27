// Tratamientos escritos en prosa: lo que se copia de cada uno.
// node --test tests/tratamientos_pautas.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./tratamientos/lector');

const A = cargar();
const copia = (t) => [...A.parse(t).items.map((i) => A.formatted(i, 'compact'))];
const avisos = (t) => A.parse(t).items.flatMap((i) => A.warnings(i)).join(' ');

test('Lista separada por comas, puntos o «y»: un medicamento por trozo, cada uno con su dosis', () => {
  assert.deepEqual(copia('Tratamiento habitual: omeprazol 20 mg 1-0-0, atorvastatina 40 mg 0-0-1 y bisoprolol 2,5 mg 1-0-1.'),
    ['Omeprazol 20 mg: 1-0-0', 'Atorvastatina 40 mg: 0-0-1', 'Bisoprolol 2,5 mg: 1-0-1']);
  assert.equal(copia('Omeprazol 20 mg, 1 cápsula en ayunas').length, 1);
  assert.equal(A.parse('SUSPENDER: enalapril 20 mg, omeprazol 20 mg').items.filter((i) => i.suspended).length, 2);
});

test('Pautas que cambian: se copian tal cual', () => {
  assert.deepEqual(copia('Prednisona 30 mg/24h durante 5 días, luego 20 mg 5 días, 10 mg 5 días y suspender'),
    ['Prednisona: 30 mg/24h durante 5 días, luego 20 mg 5 días, 10 mg 5 días y suspender']);
  assert.deepEqual(copia('Eutirox 88 mcg de lunes a viernes, 100 mcg sábado y domingo'), ['Eutirox (levotiroxina): 88 µg de lunes a viernes, 100 µg sábado y domingo']);
  assert.deepEqual(copia('Paracetamol 1 g cada 8 horas, después de las comidas'), ['Paracetamol 1 g: 1-1-1']);
});

test('Días excluidos y tramos de días', () => {
  assert.deepEqual(copia('Digoxina 0,25 mg 1/2 comp. salvo jueves y domingos'), ['Digoxina 0,25 mg: 0,5 unidad los lunes, martes, miércoles, viernes y sábado']);
  assert.deepEqual(copia('Eutirox 100 mcg de lunes a viernes'), ['Eutirox (levotiroxina) 100 µg: 1-0-0 (los lunes, martes, miércoles, jueves y viernes)']);
});

test('Tomas desiguales', () => {
  assert.deepEqual(copia('Seguril 40 mg 2 comp desayuno y 1 comida'), ['Seguril (furosemida) 40 mg: 2-1-0']);
  assert.deepEqual(copia('Metformina 850 mg 1 en desayuno y comida y 2 en cena'), ['Metformina 850 mg: 1-1-2']);
  assert.deepEqual(copia('Metformina 850 mg 1 comp en desayuno, comida y cena'), ['Metformina 850 mg: 1-1-1']);
});

test('Máximo diario, «2 al día» y miles', () => {
  assert.deepEqual(copia('Nolotil 575 mg si dolor o fiebre, máximo 3 al día'), ['Nolotil (metamizol) 575 mg: si precisa por dolor o fiebre, máximo 3 al día']);
  assert.deepEqual(copia('Metformina 850 mg 2 al día'), ['Metformina 850 mg: 1-0-1']);
  assert.match(copia('Vitamina D 25.000 UI, 1 ampolla al mes')[0], /25000 UI/);
});

test('Lo que no se copia, se avisa; una pauta leída entera no avisa', () => {
  assert.match(avisos('Paracetamol 1 g c/8h alternando con metamizol'), /No se copia: «alternando con metamizol»/);
  assert.match(avisos('Amoxicilina 500 mg cada 8 horas durante 7 días'), /No se copia: «durante 7 días»/);
  assert.equal(avisos('Metformina 850 mg 1 comp en desayuno, comida y cena\nIbuprofeno 600 mg 1 cada 8 horas si dolor'), '');
});
