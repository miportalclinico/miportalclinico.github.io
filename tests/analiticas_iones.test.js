// Analíticas · preferencia «Iones»: con símbolos, sin símbolos o mixto (por defecto).
// node --test tests/analiticas_iones.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con } = require('./ayudas');

const TEXTO = `BIOQUÍMICA
Glucosa: 400 mg/dL (70-110)
Creatinina: 1,45 mg/dL (0,50-0,90)
Sodio: 131 mmol/L (136-145)
Potasio: 5,6 mmol/L (3,5-5,1)
Cloro: 99 mmol/L (98-107)
Calcio: 9 mg/dL (8,5-10,5)
Calcio corregido: 9,4 mg/dL (8,5-10,5)
Magnesio: 1,2 mg/dL (1,6-2,6)
Fósforo: 3 mg/dL (2,5-4,5)
Sodio en orina: 30 mmol/L`;
const L = cargar();
const informe = (o) => L.format(L.parse(TEXTO), { ...L.defaults, units: false, ...o }).output;

test('Iones: por defecto, igual que siempre', () => {
  const mixto = /Na 131, K 5,6, Cl 99, calcio 9, calcio corregido 9,4, magnesio 1,2, fosfato 3/;
  assert.match(informe({}), mixto);
  assert.match(informe({ ionFormat: undefined }), mixto); // preferencias guardadas antes de existir la opción
});

test('Iones: con símbolos y sin símbolos', () => {
  assert.match(informe({ ionFormat: 'simbolos' }), /Na 131, K 5,6, Cl 99, Ca 9, Ca corregido 9,4, Mg 1,2, P 3/);
  assert.match(informe({ ionFormat: 'nombres' }), /sodio 131, potasio 5,6, cloro 99, calcio 9, calcio corregido 9,4, magnesio 1,2, fosfato 3/);
});

const salida = (texto, ionFormat) => L.format(L.parse(texto), { ...L.defaults, units: false, ionFormat }).output;
const IONES = 'Sodio 130 mmol/L\nPotasio 4 mmol/L\nCloro 100 mmol/L\nCalcio 10 mg/dL\nMagnesio 5 mg/dL\nFósforo 20 mg/dL\nZinc 80 µg/dL\nCobre 100 µg/dL\nSelenio 90 µg/L\nPlomo 3 µg/dL';
const ESPERADO = {
  simbolos: 'Na 130, K 4, Cl 100, Ca 10, Mg 5, P 20, Zn 80, Cu 100, Se 90, Pb 3.',
  nombres: 'sodio 130, potasio 4, cloro 100, calcio 10, magnesio 5, fosfato 20, zinc 80, cobre 100, selenio 90, plomo 3.',
};

test('Iones: igual en sangre, orina y líquidos, cada uno en su apartado', () => {
  for (const [f, linea] of Object.entries(ESPERADO)) {
    assert.equal(salida('BIOQUÍMICA\n' + IONES, f), '- Bioquímica: ' + linea);
    assert.equal(salida('ORINA\n' + IONES, f), '- Orina: ' + linea);
    assert.equal(salida('LÍQUIDO ASCÍTICO\n' + IONES, f), '- Líquido ascítico: ' + linea);
  }
  assert.equal(salida('Sodio en orina 30 mmol/L\nCalcio en orina 10 mg/dL\nSodio/creatinina en orina 46 mmol/g', 'nombres'), '- Orina: sodio 30, sodio/creatinina 46, calcio 10.');
  assert.equal(salida('Cloro en LCR 120 mmol/L', 'nombres'), '- LCR: cloro 120.');
});

test('Iones: «Se reciben 2 tubos» no es selenio', () => {
  assert.equal(L.parse('BIOQUÍMICA\nSe reciben 2 tubos\nSodio 140 mmol/L').items.length, 1);
});

test('Iones: también en alterados, en evolutivo y con el sodio corregido', () => {
  assert.match(informe({ ionFormat: 'nombres', profile: 'alterados' }), /sodio 131, potasio 5,6, magnesio 1,2, resto normal/);
  assert.match(informe({ ionFormat: 'nombres', profile: 'evolutivo' }), /sodio 131, potasio 5,6, magnesio 1,2, resto de iones/);
  assert.match(informe({ ionFormat: 'simbolos', profile: 'evolutivo' }), /Na 131, K 5,6, Mg 1,2, resto de iones/);
  const corregido = L.format(L.parse(TEXTO), { ...L.defaults, ionFormat: 'nombres' }, {}, { sodiumCorrection: '138,2' }).output;
  assert.match(corregido, /sodio 131 \(sodio corregido 138,2\) mmol\/L, potasio/);
  assert.equal(corregido.match(/sodio 131/g).length, 1);
});

test('Iones en la página: el informe cambia al elegir y la preferencia se guarda', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', TEXTO);
  await c.pulsar('#processBtn');
  assert.match(await c.texto('outputText'), /Na 131 mmol\/L.*calcio 9 mg/);
  await c.page.selectOption('#ionFormat', 'nombres', { force: true });
  assert.match(await c.texto('outputText'), /sodio 131 mmol\/L, potasio 5,6/);
  await c.page.selectOption('#ionFormat', 'simbolos', { force: true });
  assert.match(await c.texto('outputText'), /Na 131 mmol\/L.*Ca 9 mg\/dL.*Mg 1,2/);
  await c.page.evaluate(() => document.getElementById('savePrefs').click());
  await c.page.reload();
  assert.equal(await c.page.inputValue('#ionFormat'), 'simbolos');
}));

test('Iones en el evolucionador: el informe usa la misma opción', () => con('editor_analiticas.html', async (c) => {
  const dia = (f, na) => `Fecha de realización: ${f} 08:00\nBIOQUÍMICA\nSodio: ${na} mmol/L (136-145)\nPotasio: 4 mmol/L (3,5-5,1)\nCloro: 99 mmol/L (98-107)`;
  await c.page.getByRole('button', { name: 'Evolucionador' }).click();
  const zona = c.page.locator('#evolucionador');
  await zona.locator('input[type=file]').setInputFiles([
    { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from(dia('01/12/2026', 131)) },
    { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from(dia('03/12/2026', 138)) },
  ]);
  await zona.getByText('b.txt').waitFor({ state: 'attached' });
  await c.page.selectOption('#ionFormat', 'nombres', { force: true });
  await zona.getByRole('button', { name: 'Procesar analíticas' }).first().click();
  const t = await c.page.getByLabel('Informe evolutivo editable').inputValue();
  assert.match(t, /sodio 131 mmol/);
  assert.match(t, /cloro 99/);
}));
