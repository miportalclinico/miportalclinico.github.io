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

test('Horas del reloj: se copian tal como están escritas', () => {
  assert.deepEqual(copia('Lantus 22 UI a las 22h'), ['Lantus (insulina glargina) 22 UI: a las 22 h']);
  assert.deepEqual(copia('Furosemida 40 mg 1 comp a las 8 y a las 16 h'), ['Furosemida 40 mg: a las 8 y 16 h']);
  assert.deepEqual(copia('Risperidona 1 mg a las 9 de la noche'), ['Risperidona 1 mg: a las 21 h']);
  assert.deepEqual(copia('Alendronato 70 mg 1 comp cada lunes a las 8 h'), ['Alendronato 70 mg: a las 8 h (los lunes)']);
  assert.deepEqual(copia('Lorazepam 1 mg a las 23 h si insomnio'), ['Lorazepam 1 mg: a las 23 h si precisa por insomnio']);
  assert.equal(avisos('Lantus 22 UI a las 22h'), '');
});

test('«7-11-15-19 h» son horas, no comprimidos', () => {
  assert.match(copia('Madopar 200/50 1/2 comp a las 7-11-15-19 h')[0], /: 0,5 unidad a las 7, 11, 15 y 19 h$/);
  assert.deepEqual(copia('Enalapril 10 mg 1-0-1'), ['Enalapril 10 mg: 1-0-1']);
});

test('Una cantidad distinta a cada hora se copia entera; una hora que no cuadra se avisa', () => {
  assert.deepEqual(copia('Insulina glargina 10 UI a las 8 h y 12 UI a las 22 h'), ['Insulina glargina: 10 UI a las 8 h y 12 UI a las 22 h']);
  assert.match(avisos('Paracetamol 1 g cada 8 h a las 9 h'), /No se copia: «a las 9 h»/);
  assert.match(avisos('Midazolam 5 mg repetir a las 24 h'), /repetir a las 24 h/);
});

test('Pauta entre paréntesis y «cada semana»', () => {
  assert.deepEqual(copia('Pantoprazol 40 mg (0-0-1)'), ['Pantoprazol 40 mg: 0-0-1']);
  assert.deepEqual(copia('Mounjaro 5 mg cada semana'), ['Mounjaro (tirzepatida) 5 mg: semanal']);
});

test('Parches: la dosis conserva «/h» o «/24 h», y las pautas por defecto son las de Javier', () => {
  assert.match(copia('Fentanilo 25 mcg/h parche')[0], /^Fentanilo 25 µg\/h: cambiar el parche cada 72 h/);
  assert.match(copia('FENTANILO MATRIX 50 MICROGRAMOS/HORA PARCHES TRANSDERMICOS')[0], /^Fentanilo 50 µg\/h: .*72 h/);
  assert.deepEqual(copia('Fentanilo 50 mcg/h parche cada 48 h'), ['Fentanilo 50 µg/h: cada 48 h']);
  assert.deepEqual(copia('Rivastigmina 9,5 mg/24 h parche'), ['Rivastigmina 9,5 mg/24 h: cada 24 h']);
  assert.deepEqual(copia('Nitroglicerina 5 mg/24 h parche 1-0-0'), ['Nitroglicerina 5 mg/24 h: de 9 a 23 h']);
  assert.deepEqual(copia('Nitroglicerina 10 mg parche de 8 a 20 h'), ['Nitroglicerina 10 mg: de 8 a 20 h']);
  // «/24 h» es lo que libera, no la frecuencia.
  assert.deepEqual(copia('Estradiol 50 mcg/24 h parche 2 veces por semana'), ['Estradiol 50 µg/24 h: 2 veces por semana']);
  assert.match(copia('Estradiol 50 mcg/24 h parche')[0], /pauta no disponible/);
  // Lo que no es parche sigue igual.
  assert.deepEqual(copia('Abstral 100 mcg si dolor'), ['Abstral (fentanilo) 100 µg: si precisa por dolor']);
  assert.deepEqual(copia('Omeprazol 20 mg/24 h'), ['Omeprazol 20 mg: cada 24 h']);
});
