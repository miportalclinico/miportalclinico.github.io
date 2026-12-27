/* Más pruebas en Analíticas: hormonas, niveles de fármacos, calcio iónico, fracciones del
 * proteinograma y hemocultivos con germen y antibiograma. Textos inventados. */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar} = require('./analiticas/lector.js');
const L = cargar();
const leer = (t, o = {}) => { const p = L.parse(t); return {p, texto: L.format(p, {...L.defaults, ...o}).output}; };
const linea = (t, inicio) => t.split('\n').find((l) => l.startsWith(inicio)) || '';

test('Hormonas y pruebas sueltas que antes no se leían', () => {
  const {texto} = leer('PTH intacta 120 pg/mL (15 - 65)\nProlactina 35 ng/mL (4 - 15)\nAmonio 95 µmol/L (11 - 51)\nHaptoglobina 8 mg/dL (30 - 200)\nProteína C reactiva 12 mg/L');
  assert.equal(linea(texto, '- Hormonas'), '- Hormonas: PTH 120 pg/mL, prolactina 35 ng/mL.');
  assert.equal(linea(texto, '- Bioquímica'), '- Bioquímica: amonio 95 µmol/L, haptoglobina 8 mg/dL.');
  assert.equal(linea(texto, '- PCR'), '- PCR: 12 mg/L.');
});

test('El calcio iónico no sale como calcio', () => {
  const t = 'Calcio 8,9 mg/dL\nCalcio iónico 1,02 mmol/L (1,15 - 1,30)\nCalcio iónico corregido a pH 7,4 1,05 mmol/L';
  assert.equal(leer(t).texto, '- Bioquímica: Ca 8,9 mg/dL, Ca iónico 1,02 mmol/L, Ca iónico a pH 7,4 1,05 mmol/L.');
  assert.match(leer(t, {ionSymbols: false}).texto, /calcio iónico 1,02/);
  assert.match(leer('Ca++ 1,02 mmol/L').texto, /Ca iónico 1,02/);
});

test('Niveles de fármacos: con su momento y solo si son una concentración', () => {
  const {p, texto} = leer('Vancomicina valle 22 µg/mL (10 - 20)\nDigoxina 2,4 ng/mL\nAnti-Xa 0,75 UI/mL\nLitio 1,3 mmol/L\nAmikacina 500 mg\nGentamicina 1 S');
  assert.equal(texto, '- Niveles de fármacos: vancomicina valle 22 µg/mL, digoxina 2,4 ng/mL, anti-Xa 0,75 UI/mL, litio 1,3 mmol/L.');
  assert.deepEqual([...p.unrecognized].map((x) => x.line), ['Amikacina', 'Gentamicina']);
});

test('COHb y MetHb: en el formato breve, solo si están altas', () => {
  const gas = 'Gasometría arterial\npH 7,38\npCO2 40 mmHg\npO2 90 mmHg\nHCO3 24 mmol/L\n';
  assert.match(leer(gas + 'Carboxihemoglobina 22 %').texto, /COHb 22 %/);
  assert.doesNotMatch(leer(gas + 'Carboxihemoglobina 1,2 %').texto, /COHb/);
  assert.match(leer(gas + 'Carboxihemoglobina 1,2 %', {gasFormat: 'completo'}).texto, /COHb 1,2 %/);
});

const PROT = 'PROTEINOGRAMA\nProteínas totales 7,2 g/dL (6,4 - 8,3)\nAlbúmina 52,1 % (55,8 - 66,1)\nAlfa-1 globulina 4,8 % (2,9 - 4,9)\nAlfa 2 globulina % 10,2 % (7,1 - 11,8)\nBeta globulina 9,9 % (8,4 - 13,1)\nGamma globulina 23,0 % 1,66 g/dL (11,1 - 18,8)';
test('Proteinograma: fracciones, sin confundir su albúmina con la del suero', () => {
  const {p, texto} = leer(PROT);
  assert.equal(linea(texto, '- Proteinograma'), '- Proteinograma: albúmina 52,1 %, alfa-1 4,8 %, alfa-2 10,2 %, beta 9,9 %, gamma 23,0 %.');
  assert.ok(!p.items.some((e) => e.key === 'albumina'));
  assert.equal(p.items.find((e) => e.key === 'frac_gamma').abnormal, 'high');
  // Las proteínas totales no se repiten si ya están en la bioquímica.
  assert.equal(leer('Proteínas totales 7,2 g/dL\n' + PROT).p.items.filter((e) => e.key === 'proteinas').length, 1);
  // Con la interpretación del laboratorio, solo las fracciones alteradas.
  assert.equal(linea(leer(PROT + '\nInterpretación del proteinograma: Hipergammaglobulinemia policlonal').texto, '- Proteinograma'),
    '- Proteinograma: Hipergammaglobulinemia policlonal, albúmina 52,1 %, gamma 23,0 %.');
});
test('Proteinograma: la GGT que va detrás no es la fracción gamma', () => {
  const {p} = leer(PROT + '\nGamma-GT 45 U/L');
  assert.equal(p.items.find((e) => e.key === 'ggt').raw, '45');
});

test('Hemocultivo: germen y antibiograma en líneas sueltas', () => {
  const {texto} = leer('HEMOCULTIVO\nHemocultivo periférico: Positivo\nTiempo de positividad 14 h\nSe aísla Staphylococcus aureus\nOxacilina S\nVancomicina S CMI 1\nPenicilina Resistente\nHEMOCULTIVO 2\nNegativo a los 5 días\nCreatinina 1,2 mg/dL', {cmi: true});
  assert.equal(texto, '- Bioquímica: creatinina 1,2 mg/dL.\n- Microbiología:\n    • Hemocultivo periférico: Staphylococcus aureus\n        Sensible: oxacilina, vancomicina (CMI 1)\n        Resistente: penicilina\n    • Hemocultivo 2: negativo');
});
test('Hemocultivo: «coagulasa negativo» y «gramnegativos» no lo hacen negativo', () => {
  assert.match(leer('Hemocultivo: Se aísla Staphylococcus coagulasa negativo (posible contaminación)').texto, /Hemocultivo: Staphylococcus coagulasa negativo \(posible contaminación\)/);
  assert.match(leer('Hemocultivo: positivo, bacilos gramnegativos').texto, /Hemocultivo: positivo/);
  assert.match(leer('Hemocultivo: no se aísla Staphylococcus aureus').texto, /Hemocultivo: negativo/);
});
test('Hemocultivo con dos gérmenes: cada antibiograma con el suyo, o se avisa', () => {
  const dos = leer('Hemocultivo\nCrece E. coli productor de BLEE\nMeropenem S\nSe aísla ENTEROCOCCUS FAECIUM\nAmpicilina R').texto;
  assert.match(dos, /E\. coli \(BLEE\)\n\s+Sensible: meropenem\n\s+• Hemocultivo: Enterococcus faecium\n\s+Resistente: ampicilina/);
  assert.match(leer('Hemocultivo\nSe aíslan Escherichia coli y Klebsiella pneumoniae').texto, /Escherichia coli y Klebsiella pneumoniae/);
  assert.equal(L.parse('Hemocultivo\nSe aíslan Escherichia coli y Klebsiella pneumoniae\nMeropenem S').cultures[0].ambiguous, true);
});

test('Una prueba fuera del catálogo se nombra en el aviso; un nombre propio, no', () => {
  assert.equal(L.parse('Osteocalcina 12 ng/mL').unrecognized[0].line, 'Osteocalcina');
  assert.ok(!JSON.stringify(L.parse('Pérez García 12 mg\nCama 12 mg').unrecognized).includes('Pérez'));
});
