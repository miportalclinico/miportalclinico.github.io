/* Fallos encontrados en la revisión general del 30/12/2026: dosis mal leídas, medicamentos perdidos y pautas
 * que no se reconocían. Textos inventados. node --test tests/tratamientos_fallos.test.js */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar} = require('./tratamientos/lector');
const A = cargar();
const activos = (t) => A.parse(t).items.filter((i) => !i.suspended);
const copia = (t) => [...activos(t).map((i) => A.formatted(i, 'compact'))];
const avisos = (t) => A.parse(t).items.flatMap((i) => A.warnings(i)).join(' ');

const casos = {
  // Dosis mal leídas
  'asociación con barra, no una división': ['(AMOXICILINA/CLAVULANICO) VO,875/125 MG,C8H', ['Amoxicilina/clavulanico (amoxicilina/ácido clavulánico): 875/125 mg cada 8 h']],
  'uno y medio': ['Enalapril 20 mg 1 y 1/2 comprimidos al día\nEnalapril 20 mg 1 1/2-0-0\nEnalapril 20 mg 1½-0-0\n(ENALAPRIL) VO,1 Y 1/2 C/U,C12H', ['Enalapril 20 mg: 1.5-0-0', 'Enalapril 20 mg: 1.5-0-0', 'Enalapril 20 mg: 1.5-0-0', 'Enalapril: 1.5-0-1.5']],
  '«alternando con» son dos medicamentos': ['Paracetamol 1 g cada 8 horas alternando con ibuprofeno 600 mg cada 8 horas', ['Paracetamol 1 g: 1-1-1', 'Ibuprofeno 600 mg: 1-1-1']],
  'la dosis de antes o la futura no es la de ahora': ['Bisoprolol 2,5 mg 1-0-0 (antes 5 mg)\nBisoprolol 2,5 mg 1-0-0 (aumentar a 5 mg si tolera)', ['Bisoprolol 2,5 mg: 1-0-0', 'Bisoprolol 2,5 mg: 1-0-0']],
  'solución oral: los ml de la toma': ['Morfina 10 mg/5 ml 5 ml cada 4 horas', ['Morfina 10 mg/5 mL: 5 mL cada 4 h']],
  'dosis sin unidad, como está escrita': ['Eutirox 88 1-0-0\nAdiro 100 0-1-0\nSymbicort 160/4,5 2 inh cada 12 h', ['Eutirox (levotiroxina) 88: 1-0-0', 'Adiro (ácido acetilsalicílico) 100: 0-1-0', 'Symbicort (budesonida/formoterol) 160/4,5: 2 inhalaciones cada 12 h']],
  '«Enalapril 1 al día»: el 1 no es la dosis del comprimido': ['Enalapril 1 al día', ['Enalapril: cada 24 h']],
  'cantidad en intervalo': ['Movicol 1-2 sobres al día', ['Movicol (macrogol): 1-2 sobres cada 24 h']],
  // Medicamentos perdidos o inventados
  'lista separada por barras': ['Omeprazol 20 mg 1-0-0 / Enalapril 10 mg 1-0-1 / Bisoprolol 2,5 mg 1-0-0', ['Omeprazol 20 mg: 1-0-0', 'Enalapril 10 mg: 1-0-1', 'Bisoprolol 2,5 mg: 1-0-0']],
  'lista separada por «+»': ['Levetiracetam 500 mg 1-0-1 + Valproico 500 mg 1-1-1', ['Levetiracetam 500 mg: 1-0-1', 'Valproico (valproato) 500 mg: 1-1-1']],
  'lista numerada seguida': ['1. Omeprazol 20 mg 1-0-0 2. Enalapril 10 mg 1-0-1', ['Omeprazol 20 mg: 1-0-0', 'Enalapril 10 mg: 1-0-1']],
  'los comentarios no son medicamentos': ['Alergia a penicilina\nDieta sin sal\nOmeprazol 20 mg 1-0-0\nResto de tratamiento igual.\nControl por su médico en 7 días.\nHidratación abundante', ['Omeprazol 20 mg: 1-0-0']],
  'el comentario de la pauta estructurada tampoco': ['(LEVOTIROXINA) VO,75 MCG,C24H ANTES DE DESAYUNO', ['Levotiroxina 75 µg: 1-0-0']],
  'suspendidos en otras palabras': ['Se suspende enalapril.\nNo tomar ibuprofeno\nFurosemida 40 mg 1-0-0 (suspendido)\nSe inicia amlodipino 5 mg 1-0-0', ['Amlodipino 5 mg: 1-0-0']],
  // Pautas que no se reconocían
  'guiones largos y barras': ['Enalapril 20 mg 1–0–1\nEnalapril 20 mg 1/0/0\nEnalapril 20 mg 1 0 0', ['Enalapril 20 mg: 1-0-1', 'Enalapril 20 mg: 1-0-0', 'Enalapril 20 mg: 1-0-0']],
  '«/día», «1c/12h», «cada doce horas»': ['Prednisona 30 mg/día\nEnalapril 20 mg 1 comp/día\nEnalapril 20 mg 1c/12h\nEnalapril 20 mg cada doce horas', ['Prednisona 30 mg: 1-0-0', 'Enalapril 20 mg: 1-0-0', 'Enalapril 20 mg: 1-0-1', 'Enalapril 20 mg: 1-0-1']],
  'comidas': ['Omeprazol 20 mg antes del desayuno\nAtorvastatina 80 mg cenando', ['Omeprazol 20 mg: 1-0-0', 'Atorvastatina 80 mg: 0-0-1']],
  'días en letras': ['Digoxina 0,25 mg L-X-V\nEutirox 125 mcg L-V y 100 mcg S-D\n(DIGOXINA) VO,0,25 MG,L-X-V', ['Digoxina 0,25 mg: los lunes, miércoles y viernes', 'Eutirox (levotiroxina): 125 µg lunes a viernes y 100 µg sábado y domingo', 'Digoxina 0,25 mg: los lunes, miércoles y viernes']],
  'cada 6-8 horas': ['(PARACETAMOL) VO,1 G,C6-8H\nParacetamol 1 g cada 6-8 horas si dolor', ['Paracetamol 1 g: cada 6-8 h', 'Paracetamol 1 g: cada 6-8 h si precisa por dolor']],
  'descendente por días': ['Prednisona 30 mg 3 días, 20 mg 3 días, 10 mg 3 días y suspender', ['Prednisona: 30 mg 3 días, 20 mg 3 días, 10 mg 3 días y suspender']],
  'pauta en la línea siguiente': ['Omeprazol 20 mg\n1-0-0\nEnalapril 10 mg:\n1 comprimido cada 12 horas', ['Omeprazol 20 mg: 1-0-0', 'Enalapril 10 mg: 1-0-1']],
  'tabla con una columna por toma': ['Medicamento\tDesayuno\tComida\tCena\nOmeprazol 20 mg\t1\t\t\nEnalapril 10 mg\t1\t0\t1\nBisoprolol 2,5 mg | 1 | 0 | 0 |', ['Omeprazol 20 mg: 1-0-0', 'Enalapril 10 mg: 1-0-1', 'Bisoprolol 2,5 mg: 1-0-0']],
  'estructurado: ayunas, si dolor, vía rectal': ['(LEVOTIROXINA) VO,75 MCG,AYUNAS\n(PARACETAMOL) VO,1 G,SI DOLOR\n(PARACETAMOL) RECTAL,650 MG,C8H', ['Levotiroxina 75 µg: en ayunas', 'Paracetamol 1 g: si precisa por dolor', 'Paracetamol 650 mg: cada 8 h']],
};
for (const [n, [t, esperado]] of Object.entries(casos)) test('Tratamientos: ' + n, () => assert.deepEqual(copia(t), esperado));

test('Tratamientos: lo que no se copia se avisa', () => {
  assert.match(avisos('(OMEPRAZOL) VO,20 MG,C24H DURANTE 7 DIAS'), /No se copia: «DURANTE 7 DIAS»/);
  assert.match(avisos('Bisoprolol 2,5 mg 1-0-0 (antes 5 mg)'), /No se copia: «antes 5 mg»/);
  assert.match(avisos('Movicol 1-2 sobres al día'), /Dosis en intervalo/);
});
test('Tratamientos: las asociaciones con «+» o «/» siguen siendo un solo medicamento', () => {
  assert.equal(activos('Levodopa 100 mg + carbidopa 25 mg 1-1-1').length, 1);
  assert.equal(activos('Tramadol/paracetamol 37,5/325 mg 1-1-1').length, 1);
});
test('Tratamientos: una pauta descendente que acaba en «suspender» no es un fármaco suspendido', () => {
  assert.equal(A.parse('Prednisona 10 mg 3 días y suspender').items[0].suspended, false);
});
test('Tratamientos: el nombre que acaba en número no se toma por dosis', () => {
  assert.equal(A.parse('(ÁCIDOS OMEGA 3) VO,1 C/U,C24H').items[0].strength, '');
});
