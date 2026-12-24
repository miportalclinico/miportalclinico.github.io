// Analíticas · orina: sistemático solo con lo alterado, glucosa medida frente a tira y sedimento al final.
// node --test tests/analiticas_orina.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');

const L = cargar();
const orina = (texto, o) => (L.format(L.parse(texto), { ...L.defaults, ...o }).output.split('\n').find((l) => l.startsWith('- Orina')) || '');

const TIRA_NORMAL = `Sistematico Orina
Densidad 1.010 (1005 - 1030)
pH orina 6,0 (5 - 7)
Hematíes orina 10 (0 - 49)
Leucocitos orina Negativo (0 - 49)
Nitrito Negativo NEG
Glucosa orina Normal NEG
Proteínas orina Negativo NEG
Cetonas Negativo NEG
Urobilinógeno Normal (0 - 1)
Bilirrubina orina Negativo`;

test('Sistemático normal: densidad, pH y «sistemático normal»', () => {
  for (const profile of ['completo', 'evolutivo', 'alterados']) {
    assert.equal(orina(TIRA_NORMAL, { profile }), '- Orina: densidad 1.010, pH 6,0, sistemático normal.');
  }
});

test('Sistemático alterado: se escribe, también con el asterisco pegado al valor', () => {
  const t = orina(`Sistematico Orina
Hematíes orina               *50        (0 - 49)
Leucocitos orina             *500       (0 - 49)
Nitrito                      *Positivo  NEG
Glucosa orina                Trazas     NEG
Proteínas orina              150 mg/dL  NEG
Cetonas                      ++         NEG
Urobilinógeno                *8 mg/dL   (0 - 1)
Bilirrubina orina            Positivo`);
  for (const x of [/Hematíes 50/, /Leucocitos 500/, /nitritos: Positivo/, /Glucosa urinaria: Trazas/, /proteínas 150 mg\/dL/, /cetonas: \+\+/, /urobilinógeno 8 mg\/dL/, /bilirrubina: Positivo/]) assert.match(t, x);
});

test('Glucosa: se deja la alterada, de la bioquímica o de la tira', () => {
  const con = (medida, tira) => orina(`BIOQUÍMICA EN ORINA AISLADA\nGlucosa orina ${medida} (0 - 50)\nSistematico Orina\nGlucosa orina ${tira} NEG`);
  assert.equal(con('19 mg/dL', 'Normal'), '- Orina: Glucosa urinaria 19 mg/dL.');
  assert.equal(con('*800 mg/dL', 'Normal'), '- Orina: Glucosa urinaria 800 mg/dL.');
  assert.equal(con('19 mg/dL', '*500 mg/dL'), '- Orina: Glucosa urinaria 500 mg/dL.');
  assert.equal(con('*800 mg/dL', '*500 mg/dL'), '- Orina: Glucosa urinaria 800 mg/dL.');
});

test('Hiato osmolar urinario: usa la glucosa medida aunque también esté la de la tira', () => {
  const p = L.parse(`BIOQUÍMICA EN ORINA AISLADA
Glucosa orina 18 mg/dL (0 - 50)
Urea orina 600 mg/dL
Sodio orina 50 mmol/L
Potasio orina 20 mmol/L
Osmolalidad orina 300 mOsm/kg
Sistematico Orina
Glucosa orina Normal NEG`);
  assert.equal(Math.round(L.urineGap(p.items).gap), 59);
});

test('Sedimento: texto en la misma fila, varias frases y siempre al final de la orina', () => {
  const fila = 'Sedimento urinario                 De 11 a 20 hematies/campo.\n\nDe 4 a 10 leucocitos/campo';
  const resto = '\nBIOQUÍMICA EN SANGRE\nSodio 140 mmol/L (135 - 145)\nCreatinina 2 mg/dL (0,5 - 1,1)\nBIOQUÍMICA EN ORINA AISLADA\nSodio orina 97 mmol/L\nCreatinina orina 25 mg/dL';
  const t = orina(fila + resto, { fena: true });
  assert.match(t, /Na 97 mmol\/L.*FeNa.*, sedimento: de 11 a 20 hematies\/campo, de 4 a 10 leucocitos\/campo\.$/);
  assert.match(orina(fila + resto, { profile: 'alterados' }), /, sedimento: [^:]*leucocitos\/campo\.$/);
  assert.equal(orina('Sedimento urinario\nModerada bacteriuria\nEscasos cristales de oxalato\ncálcico\nANÁLISIS DE HECES'), '- Orina: sedimento: moderada bacteriuria, escasos cristales de oxalato cálcico.');
});

test('«No procede»: nunca aparece', () => {
  const casos = ['Sistemático de orina: No procede', 'Sistematico Orina\nGlucosa orina No procede\nNitrito No procede.', 'Sedimento urinario   No procede.', 'Sedimento urinario\nNO PROCEDE.', 'Sedimento urinario: No procede'];
  for (const c of casos) assert.equal(L.format(L.parse(c), L.defaults).output, '', c);
});

test('Asterisco pegado y nota del filtrado: no se pierde el resultado', () => {
  const t = L.format(L.parse('BIOQUÍMICA EN SANGRE\nCreatinina      *5,43 mg/dL    (0,50 - 1,10)\nFiltrado glomerular estimado (CKD-EPI)   6 mL/min/1,73 m²    Indicador ERC estadio 5 si persiste mas de 3 meses.'), L.defaults).output;
  assert.match(t, /creatinina 5,43 mg\/dL/);
  assert.match(t, /FGe 6 mL\/min/);
});

test('«Sistemático normal» no sale si algo está alterado o pendiente, y el sedimento se mantiene', () => {
  const cambia = (de, a) => TIRA_NORMAL.replace(de, a);
  assert.equal(orina(cambia('Nitrito Negativo NEG', 'Nitrito *Positivo NEG')), '- Orina: densidad 1.010, pH 6,0, nitritos: Positivo.');
  for (const omitPending of [false, true]) assert.doesNotMatch(orina(cambia('Cetonas Negativo NEG', 'Cetonas PENDIENTE'), { omitPending }), /sistemático normal/);
  assert.equal(orina(TIRA_NORMAL + '\nSedimento urinario: Escasas células'), '- Orina: densidad 1.010, pH 6,0, sistemático normal, sedimento: escasas células.');
  assert.equal(orina(TIRA_NORMAL + '\nSedimento urinario: No procede'), '- Orina: densidad 1.010, pH 6,0, sistemático normal.');
});
