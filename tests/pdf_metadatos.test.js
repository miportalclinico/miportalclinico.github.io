/* Metadatos de cabecera que usa el evolucionador para agrupar analíticas.
   Datos inventados: node --test tests/pdf_metadatos.test.js */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');

const ctx = vm.createContext({console, URL, TextDecoder, Uint8Array, ArrayBuffer, setTimeout, clearTimeout,
  navigator: {userAgent: 'test'}, document: {baseURI: 'https://example.invalid/'}});
ctx.window = ctx; ctx.self = ctx;
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'pdf_local_reader.js'), 'utf8'), ctx);
const meta = t => JSON.parse(JSON.stringify(ctx.LabFileReader.metadata(t)));

// Formato «Informe de Laboratorio» con Identificador y Fecha orden (sin CIP/DNI/NHC ni fecha de extracción).
const cabecera = (id, fecha, servicio) => ['Informe de Laboratorio', 'Datos del Paciente',
  'Identificador: ABCD000000000001\tFecha Nacimiento: 01/02/1970', 'Nombre: PRUEBA PRUEBA, PACIENTE\tSexo: Mujer',
  'Datos de la orden', 'Solicitado por: ' + servicio, 'Laboratorio: Laboratorio de ejemplo',
  'Fecha orden: ' + fecha + '\tEstado petición: Orden completada', 'Número de Petición: 20_' + id,
  'HEMATOLOGÍA - Hematimetría', 'Descripción\tValor\tUnidad\tRango', 'Hemoglobina\t13.50\tg/dL\t(12.00 - 16.00)',
  'Página 1 de2\tFecha Impresión: 02/01/2026 13:03:57'].join('\n');

test('Formato con «Identificador» y «Fecha orden»: identidad, fecha, hora, servicio y petición', () => {
  const m = meta(cabecera('20260101_1', '01/01/2026 14:00:03', 'URGENCIAS HOSPITAL'));
  assert.deepEqual(m.identities, {Identificador: ['ABCD000000000001']});
  assert.equal(m.date, '2026-01-01');
  assert.equal(m.dateSource, 'orden');
  assert.equal(m.time, '14:00');
  assert.equal(m.service, 'URGENCIAS HOSPITAL');
  assert.equal(m.petition, '20_20260101_1');
  assert.equal(m.sex, 'female');
  assert.equal(m.dob, '1970-02-01');
  assert.equal(m.age, 55);
  assert.equal(m.demographicConflict, false);
});

test('La fecha de impresión no cuenta como fecha de la analítica', () => {
  const m = meta(cabecera('20260105_2', '05/01/2026 08:26:53', 'PLANTA'));
  assert.deepEqual(m.dates, ['2026-01-05']);
});

test('Los formatos anteriores siguen igual (extracción manda sobre orden, CIP/NHC)', () => {
  const m = meta('CIP: XYZ123456789 NHC: 123456 Fecha extracción: 03/01/2026 09:15 Fecha orden: 02/01/2026 Servicio: Medicina Interna Determinación');
  assert.deepEqual(m.identities, {CIP: ['XYZ123456789'], NHC: ['123456']});
  assert.equal(m.dateSource, 'extraccion');
  assert.equal(m.date, '2026-01-03');
  assert.equal(m.time, '09:15');
  assert.equal(m.service, 'Medicina Interna');
});

test('El servicio acaba en su renglón: no arrastra la analítica ni otras etiquetas', () => {
  const s = (t) => meta(t).service;
  assert.equal(s('Fecha orden: 01/03/2026\nServicio: MEDICINA INTERNA\nHEMOGRAMA\nHemoglobina: 10,1 g/dL (12-16)'), 'MEDICINA INTERNA');
  assert.equal(s('Servicio: MEDICINA INTERNA\r\nHemoglobina 10,1 g/dL'), 'MEDICINA INTERNA');
  assert.equal(s('Servicio:\tURGENCIAS\tMédico: PRUEBA\nCreatinina 1'), 'URGENCIAS');
  assert.equal(s('Servicio: Medicina Interna Fecha orden: 02/01/2026 Hemoglobina 10'), 'Medicina Interna');
  assert.equal(s('Servicio: Medicina Interna HEMOGRAMA Hemoglobina: 10,1'), 'Medicina Interna');
  assert.equal(s('Servicio:\nURGENCIAS\nHemoglobina 10,1'), 'URGENCIAS');
  assert.equal(s('Servicio:\nHemoglobina 10,1'), '');
  assert.equal(s('Solicitado por: HEMATOLOGÍA\nHemoglobina 10,1'), 'HEMATOLOGÍA');
});

test('Edad escrita sin fecha de nacimiento: solo si es una y va en años', () => {
  assert.equal(meta('Sexo: Mujer Edad: 72 años').age, 72);
  assert.equal(meta('Edad : 72').age, 72);
  assert.equal(meta('Edad: 8 meses').age, null);
  assert.equal(meta('Edad: 72 años\nEdad: 45 años').age, null);
  assert.equal(meta('Edad: 10/03/1950').age, null);
});
