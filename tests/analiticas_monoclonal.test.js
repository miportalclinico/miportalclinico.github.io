// Analíticas · componente monoclonal y cadenas ligeras: lectura y orientación en «Revisión».
// Criterios: IMWG 2014. Riesgo: Rajkumar, Blood 2005. Cociente κ/λ con filtrado bajo: iStopMM 2022.
// node --test tests/analiticas_monoclonal.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con, limpio } = require('./ayudas');

const L = cargar();
const BASE = 'HEMOGRAMA\nHemoglobina 13,8 g/dL (13 - 17,5)\nBIOQUÍMICA\nCreatinina 0,9 mg/dL (0,7 - 1,2)\nCalcio 9,4 mg/dL (8,5 - 10,5)\n';
const FLC = (k, l) => `\nCadenas ligeras libres kappa ${k} mg/L (3,3 - 19,4)\nCadenas ligeras libres lambda ${l} mg/L (5,7 - 26,3)`;
const revisar = (t) => { const p = L.parse(t); return L.monoclonalReview(p.items, p.texts).fluids[0]; };
const titulos = (t) => revisar(BASE + t).conclusions.map((c) => c.title).join(' | ');
const informe = (t) => L.format(L.parse(t), L.defaults).output;

test('GMSI: los tres factores dan el riesgo; lo que no consta no se da por normal', () => {
  assert.match(titulos('PROTEINOGRAMA\nInterpretación del proteinograma: Banda monoclonal IgG kappa de 0,8 g/dL en gamma.' + FLC(20, 15)), /^Compatible con GMSI \| Riesgo bajo de progresión: ≈5 %/);
  const cm = (v, tipo) => `PROTEINOGRAMA\nComponente monoclonal ${v} g/dL\nInmunofijación en suero: Componente monoclonal ${tipo}`;
  assert.match(titulos(cm('1,8', 'IgG kappa') + FLC(20, 15)), /Riesgo intermedio-bajo.*≈21 %/);
  assert.match(titulos(cm('1,5', 'IgG kappa') + FLC(80, 15)), /Riesgo intermedio-alto.*≈37 %/);
  assert.match(titulos(cm('1,8', 'IgA lambda') + FLC(5, 80)), /Riesgo alto.*≈58 %/);
  const sin = revisar(BASE + cm('1,1', 'IgM kappa'));
  assert.match(sin.conclusions.map((c) => c.title + c.detail).join(), /1 de 3 factores, falta 1 dato.*Entre ≈21 % y ≈37 %/);
  assert.ok(sin.missing.includes('cadenas ligeras libres en suero'));
});

test('Fuera de GMSI: ≥3 g/dL, orina, daño orgánico, biomarcador y Waldenström', () => {
  const cm = (v) => `PROTEINOGRAMA\nComponente monoclonal ${v} g/dL\nInmunofijación en suero: IgG lambda`;
  assert.match(titulos(cm('3,0')), /^Por encima del rango de GMSI: sugiere mieloma$/);
  assert.match(titulos(cm('2,9')), /^Compatible con GMSI/);
  assert.match(titulos(cm('1,0') + '\nProteína de Bence Jones 0,6 g/24 h'), /Por encima del rango de GMSI/);
  const t = BASE.replace('13,8', '9,1').replace('Creatinina 0,9', 'Creatinina 2,6');
  assert.equal(revisar(t + cm('4,2')).conclusions[0].title, 'Sugiere mieloma activo');
  assert.match(revisar(t + cm('1,2')).conclusions[0].title, /<3 g\/dL con posible daño orgánico/);
  assert.doesNotMatch(revisar(t + cm('1,2')).conclusions.map((c) => c.title).join(), /Riesgo|Compatible/);
  assert.match(titulos(cm('1,2') + FLC(4, 600)), /^Sugiere mieloma activo$/);
  // Cociente ≥100 pero cadena implicada <100 mg/L: no cumple el biomarcador.
  assert.match(titulos(cm('1,2') + FLC('0,5', 60)), /Cociente de cadenas ligeras ≥100/);
  assert.match(titulos('PROTEINOGRAMA\nComponente monoclonal 3,4 g/dL\nInmunofijación: IgM kappa'), /Waldenström/);
});

test('Cadenas ligeras: GMSI de cadenas ligeras y cociente explicable por la función renal', () => {
  assert.match(titulos('Inmunofijación en suero: No se observa componente monoclonal' + FLC(60, 12)), /^Compatible con GMSI de cadenas ligeras$/);
  assert.match(titulos(FLC(60, 12)), /^Exceso de cadenas ligeras kappa$/);
  // κ/λ 2,25: alterado con función normal, admisible con filtrado 28.
  assert.match(titulos('Filtrado glomerular estimado 28 mL/min' + FLC(90, 40)), /explicable por la función renal/);
  assert.equal(revisar(BASE + FLC(15, 12)), undefined);
  // Cociente de cadenas totales (referencia 1,35-2,65): no es el de las libres.
  assert.equal(revisar(BASE + 'Cociente kappa/lambda 2,1 (1,35 - 2,65)'), undefined);
});

test('Negaciones, dudas y valores cero no se toman por positivos', () => {
  for (const t of ['Interpretación del proteinograma: No se observa componente monoclonal. Hipergammaglobulinemia policlonal.', 'Inmunofijación en suero: Negativa', 'Inmunofijación: No se detectan bandas monoclonales',
    'Componente monoclonal: No se observa', 'Componente monoclonal 0 g/dL', 'Interpretación del proteinograma: Sin alteraciones evidentes']) assert.equal(revisar(BASE + 'PROTEINOGRAMA\n' + t), undefined, t);
  assert.match(titulos('Interpretación del proteinograma: Posible componente monoclonal, se recomienda inmunofijación'), /sin confirmar/);
  assert.match(titulos('Interpretación del proteinograma: Componente monoclonal IgG kappa no cuantificable'), /sin cuantificar/);
});

test('Lectura: unidades, isotipos y pruebas parecidas', () => {
  assert.match(titulos('Componente monoclonal 34 g/L'), /Por encima del rango/);
  assert.match(titulos('Proteínas totales 8 g/dL\nComponente monoclonal 25 %'), /Compatible con GMSI/);
  assert.match(informe('PROTEINOGRAMA\nInterpretación del proteinograma: Banda en gamma.\nIgG 2350 mg/dL (700 - 1600)\nInmunofijación en suero: IgG kappa'), /Proteinograma: Banda en gamma, IgG 2350 mg\/dL, inmunofijación: IgG kappa\./);
  assert.match(informe('Proteína de Bence Jones Positivo'), /Orina: proteína de Bence Jones: Positivo/);
  assert.match(informe('IgA total 200 mg/dL (70 - 400)'), /Inmunoglobulinas y cadenas ligeras: IgA 200/);
  const claves = (t) => Array.from(L.parse(t).items, (e) => e.key);
  assert.deepEqual(claves('AUTOINMUNIDAD\nIgG anti-cardiolipina 90 GPL (0 - 20)'), ['acl']);
  assert.ok(!claves('SEROLOGÍA\nCitomegalovirus IgG Positivo\nIgM 0,3').includes('igm'));
  assert.ok(!claves('LCR\nLeucocitos 2 /µL\nIgG 3 mg/dL').includes('igg'));
  assert.ok(!claves('Cadenas ligeras libres kappa en orina 30 mg/L').includes('kappa_libre'));
});

test('En pantalla: bloque con tablas, no entra en el informe y se borra al empezar otra', () => con('editor_analiticas.html', async (c) => {
  await c.escribir('rawInput', BASE + 'PROTEINOGRAMA\nComponente monoclonal 1,8 g/dL\nInmunofijación en suero: Componente monoclonal IgA lambda' + FLC(5, 80));
  await c.pulsar('#processBtn');
  assert.match(limpio(await c.page.$eval('#monoBlock', (e) => e.innerText)), /Compatible con GMSI.*Riesgo alto de progresión/);
  await c.pulsar('#monoBlock > summary');
  await c.page.click('#monoBlock .fluidTitle');
  assert.match(limpio(await c.page.$eval('#fluidTable-cm', (e) => e.innerText)), /✓ <3.*✓ ≥1,5.*✓ ≈58 %/s);
  assert.doesNotMatch(await c.page.$eval('#outputText', (e) => e.value), /GMSI|Riesgo/);
  await c.pulsar('#newInputBtn');
  assert.equal(await c.page.locator('#monoBlock').isHidden(), true);
}));
