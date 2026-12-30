// Analíticas · frotis de sangre periférica: lectura y orientación en «Revisión».
// node --test tests/analiticas_frotis.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con, limpio } = require('./ayudas');

const L = cargar();
const revisar = (t) => { const p = L.parse(t); return L.smearReview(p.items, p.texts).casts; };
const nombres = (t) => Array.from(revisar(t), (c) => c.name);
const frotis = (t) => nombres('Frotis de sangre periférica: ' + t);
const informe = (t) => L.format(L.parse(t), { ...L.defaults }).output;

test('Frotis: cada forma de escribir la alteración lleva a su comentario', () => {
  const casos = {
    'se observan esquistocitos': 'Esquistocitos', 'hematíes fragmentados': 'Esquistocitos', 'dacriocitos aislados': 'Dacriocitos (hematíes en lágrima)',
    'hematíes en lágrima': 'Dacriocitos (hematíes en lágrima)', 'dianocitos': 'Dianocitos (hematíes en diana)', 'células en diana': 'Dianocitos (hematíes en diana)',
    'microesferocitos': 'Esferocitos', 'acantocitos ++': 'Acantocitos', 'equinocitos': 'Equinocitos', 'ovalocitos': 'Eliptocitos', 'macro-ovalocitos': 'Macrocitos',
    'macrocitosis': 'Macrocitos', 'hipocromía y microcitosis': 'Microcitos o hipocromía', 'estomatocitos': 'Estomatocitos', 'drepanocitos': 'Drepanocitos (hematíes falciformes)',
    'hematíes mordidos': 'Hematíes mordidos', 'cristales de hemoglobina C': 'Cristales de hemoglobina C', 'aglutinación de hematíes': 'Aglutinación de hematíes',
    'fenómeno de rouleaux': 'Rouleaux (hematíes en pilas de monedas)', 'hematíes en pila de monedas': 'Rouleaux (hematíes en pilas de monedas)',
    'cuerpos de Howell-Jolly': 'Cuerpos de Howell-Jolly', 'punteado basófilo': 'Punteado basófilo', 'blastos 12 %': 'Blastos', 'mieloblastos': 'Blastos',
    'neutrófilos hipersegmentados': 'Neutrófilos hipersegmentados', 'agregados plaquetarios': 'Agregados de plaquetas', 'plaquetas agregadas': 'Agregados de plaquetas',
    'aglutinación plaquetaria': 'Agregados de plaquetas', 'sombras de Gumprecht': 'Sombras de Gumprecht', 'eritroblastos aislados': 'Eritroblastos',
    'cuadro leucoeritroblástico': 'Cuadro leucoeritroblástico', 'anisopoiquilocitosis': 'Anisocitosis o poiquilocitosis',
  };
  for (const [t, esperado] of Object.entries(casos)) assert.deepEqual(frotis(t), [esperado], t);
});

test('Frotis: lo que se niega no se comenta', () => {
  for (const t of ['sin alteraciones', 'no se observan esquistocitos', 'no se observan blastos ni esquistocitos', 'no se observan blastos, esquistocitos ni agregados plaquetarios',
    'sin blastos, dacriocitos ni esquistocitos', 'esquistocitos: no se observan', 'esquistocitos ausentes', 'esquistocitos 0 %', 'ausencia de blastos', 'plaquetas sin agregados',
    'plaquetas: no se observan agregados', 'se descartan blastos', 'No se observan\nesquistocitos', 'hematíes normocíticos y normocrómicos', 'pendiente', 'anemia megaloblástica']) assert.deepEqual(frotis(t), [], t);
});

test('Frotis: afirmaciones y negaciones en la misma frase', () => {
  assert.deepEqual(frotis('anisocitosis con dacriocitos, no se observan blastos'), ['Dacriocitos (hematíes en lágrima)']);
  assert.deepEqual(frotis('dacriocitos sin esquistocitos'), ['Dacriocitos (hematíes en lágrima)']);
  assert.deepEqual(frotis('sin blastos, dianocitos moderados'), ['Dianocitos (hematíes en diana)']);
  assert.deepEqual(frotis('sin esquistocitos, dianocitos'), ['Dianocitos (hematíes en diana)']);
  assert.deepEqual(frotis('no se observan blastos, pero sí esquistocitos'), ['Esquistocitos']);
  assert.deepEqual(frotis('esquistocitos sin otras alteraciones'), ['Esquistocitos']);
  assert.deepEqual(frotis('no se pueden descartar blastos'), ['Blastos']);
  assert.deepEqual(frotis('Serie roja: esquistocitos 2 %.\nSerie blanca: sin blastos.\nSerie plaquetar: agregados de plaquetas.'), ['Esquistocitos', 'Agregados de plaquetas']);
});

test('Frotis: se cruza con la misma analítica', () => {
  const base = 'HEMOGRAMA\nHemoglobina 8,2 g/dL (13 - 17,8)\nPlaquetas 32 x10^3/uL (150 - 450)\nBIOQUÍMICA\nLDH 900 U/L (135 - 250)\n';
  const [e] = revisar(base + 'Frotis de sangre periférica: esquistocitos 3 %');
  assert.match(e.main, /plaquetas bajas.*microangiopatía trombótica/);
  assert.deepEqual(Array.from(e.labs), ['Hemoglobina 8,2 g/dL ↓', 'Plaquetas 32 x10^3/uL ↓', 'LDH 900 U/L ↑']);
  assert.doesNotMatch(revisar('Frotis: esquistocitos 3 %')[0].main, /plaquetas/);
  assert.match(revisar('Frotis: esquistocitos <1 %')[0].note, /personas sanas/);
  assert.match(revisar('Frotis: esquistocitos 1 %')[0].note, /Un 1 % o más/);
  assert.match(revisar(base + 'Frotis: agregados plaquetarios')[0].main, /pueden no ser reales/);
  assert.match(revisar('Frotis: macrocitos, neutrófilos hipersegmentados').find((c) => c.name === 'Macrocitos').main, /megaloblástica/);
});

test('Frotis: las filas sueltas del hemograma se leen y pasan al informe', () => {
  const t = 'HEMOGRAMA\nHemoglobina 9 g/dL (13 - 17,8)\nEsquistocitos 3 %\nAnisocitosis ++\nBlastos 0 %\nPlaquetas 200 x10^3/uL (150 - 450)';
  assert.deepEqual(nombres(t), ['Esquistocitos']);
  assert.match(informe(t), /Frotis de sangre periférica: Esquistocitos 3 %\s+Anisocitosis \+\+/);
  assert.match(informe(t), /Plaquetas 200/);
  assert.doesNotMatch(informe(t), /Blastos/);
  assert.deepEqual(nombres('ORINA\nEquinocitos 3 %'), []);
});

test('Frotis: la orientación no entra en el informe ni aconseja manejo', () => {
  const t = 'Frotis de sangre periférica: esquistocitos 3 %';
  assert.equal(limpio(informe(t)), '- Frotis de sangre periférica: esquistocitos 3 %.');
  for (const c of revisar('Frotis: blastos, esquistocitos, dacriocitos, eritroblastos, rouleaux, agregados plaquetarios, macrocitos'))
    assert.doesNotMatch(JSON.stringify(c), /\b(?:pedir|solicitar|repetir|derivar|tratar con|iniciar)\b/i, c.name);
});

test('Frotis: bloque en «Revisión»', async () => {
  await con('editor_analiticas.html', async (c) => {
    await c.page.fill('#rawInput', 'HEMOGRAMA\nPlaquetas 32 x10^3/uL (150 - 450)\nFrotis de sangre periférica: esquistocitos 3 %. Equinocitos aislados. No se observan blastos.');
    await c.page.click('#processBtn');
    const bloque = c.page.locator('#smearBlock');
    assert.equal(await bloque.isVisible(), true);
    const texto = limpio(await bloque.textContent());
    assert.match(texto, /Esquistocitos.*En esta analítica también: Plaquetas 32.*Equinocitos/);
    assert.doesNotMatch(texto, /Blastos/);
    assert.equal(await c.texto('countWarning'), '2 alterados'); // plaquetas y esquistocitos; los equinocitos no cuentan
    await c.page.click('#newInputBtn');
    assert.equal(await bloque.isVisible(), false);
  });
});
