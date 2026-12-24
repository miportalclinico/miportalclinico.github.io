// Analíticas · incidencias de la muestra que avisa el laboratorio (hemólisis, coágulo, error de extracción).
// node --test tests/analiticas_muestra.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');

const L = cargar();
const incidencias = (t) => JSON.parse(JSON.stringify(L.parse(t).issues));
const tipos = (t) => incidencias(t).map((x) => x.kind).join();

test('Reconoce los avisos habituales y a qué apartado afectan', () => {
  assert.equal(tipos('BIOQUÍMICA\nPotasio 6,8 mmol/L\nMuestra hemolizada'), 'hemolizada');
  assert.equal(tipos('BIOQUÍMICA\nSuero ligeramente hemolizado.'), 'hemolizada');
  assert.equal(tipos('BIOQUÍMICA\nHemólisis moderada'), 'hemolizada');
  assert.deepEqual(incidencias('COAGULACIÓN\nINR Muestra coagulada'), [{ kind: 'coagulada', sections: ['coagulacion'] }]);
  assert.equal(tipos('Observaciones: posible error de extracción'), 'con error de extracción');
  assert.deepEqual(incidencias('Sistematico Orina\nMuestra contaminada')[0].sections, ['orina', 'orina_sistema', 'orina_bioq']);
});

test('No inventa incidencias', () => {
  for (const t of ['Hemólisis: No', 'Suero no hemolizado', 'Índice de hemólisis 5', 'Hemólisis 0', 'Muestra sin hemólisis', 'Diagnóstico: anemia hemolítica', 'FROTIS DE SANGRE PERIFÉRICA\nEsquistocitos, datos de hemólisis', 'Muestra insuficiente', 'Fecha de extracción: 01/03/2026']) assert.equal(tipos(t), '', t);
});
