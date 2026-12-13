/* Pruebas sin navegador ni datos reales: node --test tests/pdf_compat.test.js */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function browser() {
  class LegacyURL extends URL {}
  LegacyURL.parse = undefined;
  class LocalFileReader {
    readAsArrayBuffer(file) { this.result = file.bytes; this.onload(); }
  }
  const ctx = vm.createContext({
    console, URL: LegacyURL, Blob, TextDecoder, TextEncoder, ReadableStream,
    AbortController, AbortSignal, structuredClone, setTimeout, clearTimeout, atob, btoa,
    FileReader: LocalFileReader, Uint8Array, ArrayBuffer, Uint16Array, Uint32Array,
    Int32Array, Float32Array, Float64Array, Int8Array, Int16Array, Uint8ClampedArray, DataView,
    navigator: {platform: 'Win32', userAgent: 'test'},
    document: {baseURI: 'https://example.invalid/editor_analiticas.html'},
    location: new URL('https://example.invalid/editor_analiticas.html'),
    fetch: async () => { throw Error('No se espera tráfico de red en esta prueba'); }
  });
  ctx.window = ctx;
  ctx.self = ctx;
  vm.runInContext(`
    delete globalThis.Iterator;
    delete Promise.withResolvers;
    delete Promise.try;
    delete Map.prototype.getOrInsert;
    delete Map.prototype.getOrInsertComputed;
    delete Math.sumPrecise;
    const iterator = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
    for (const key of ['join','find','some','filter','toArray']) delete iterator[key];
  `, ctx);
  return ctx;
}

function syntheticPdf(withTable = true) {
  const rows = ['Nombre: EJEMPLO FICTICIO',
    ...(withTable ? ['Determinacion Resultado'] : []),
    'Hemoglobina 13.5 g/dL', 'Glucosa 95 mg/dL', 'Creatinina 0.9 mg/dL'];
  const stream = 'BT /F1 12 Tf 50 760 Td ' +
    rows.map((row, i) => (i ? '0 -20 Td ' : '') + '(' + row + ') Tj').join(' ') + ' ET';
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'];
  let out = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(out.length);
    out += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n';
  });
  const xref = out.length;
  out += 'xref\n0 ' + offsets.length + '\n0000000000 65535 f \n' +
    offsets.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  const f = Buffer.from(out, 'ascii');
  return {name: 'synthetic.pdf', size: f.length, type: 'application/pdf',
    arrayBuffer: async () => f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength)};
}

test('Carga PDF.js real con APIs recientes ausentes, sin workers ni tráfico de red', async () => {
  const ctx = browser();
  for (const file of ['pdf_local_reader.js', 'pdf.worker.compat.js', 'pdf.compat.js']) {
    vm.runInContext(read(file), ctx, {filename: file});
  }
  const R = ctx.LabFileReader;
  assert.equal(vm.runInContext('typeof Iterator', ctx), 'function');
  assert.equal(vm.runInContext('typeof Promise.withResolvers', ctx), 'function');
  assert.equal(vm.runInContext('new Map([[1,2]]).keys().filter(x=>x===1).toArray().join(",")', ctx), '1');
  const result = await R.read(syntheticPdf());
  assert.equal(result.text, 'Hemoglobina 13.5 g/dL\nGlucosa 95 mg/dL\nCreatinina 0.9 mg/dL');
  assert.equal(result.pages, 1);
  assert.doesNotMatch(result.text, /FICTICIO|Determinacion/);
  await assert.rejects(R.read(syntheticPdf(false)), /tabla analítica reconocible/);
  let fallback = false;
  ctx.FileReader = class { constructor() { fallback = true; } };
  await assert.rejects(R.readBytes({size:100, arrayBuffer:async()=>{throw Error('access denied')}}), {name:'LocalFileReadError'});
  assert.equal(fallback, false, 'No intenta una ruta alternativa si la lectura está denegada');
});

test('FileReader solo si la API moderna no existe; TXT y límites locales', async () => {
  const ctx = browser();
  vm.runInContext(read('pdf_local_reader.js'), ctx);
  const R = ctx.LabFileReader;
  const bytes = Uint8Array.from([72, 98, 32, 49, 51]).buffer;
  const result = await R.read({name:'sin-datos.txt', type:'text/plain', size:5, bytes});
  assert.equal(result.text, 'Hb 13');
  await assert.rejects(R.readBytes({size:21 * 1024 * 1024}), /demasiado grande/);
  await assert.rejects(R.read(syntheticPdf()), {name:'PdfEngineUnavailable'});
});

test('PDF.js no se carga al abrir el editor, solo al leer el primer PDF', async () => {
  const html = read('editor_analiticas.html');
  const sw = read('sw.js');
  assert.doesNotMatch(html, /src="pdf(?:\.worker)?\.compat\.js/);
  // Misma versión en la página y en la lista sin conexión (sin fijar el número aquí).
  for (const name of ['pdf_local_reader.js', 'editor_ui.js', 'evolucionador_v76.js']) {
    const file = (html.match(new RegExp(name.replace(/\./g, '\\.') + '\\?v=\\d+')) || [])[0];
    assert.ok(file && sw.includes(file), name);
  }
  // Documento simulado: cada <script> añadido se ejecuta en el mismo contexto.
  const ctx = browser();
  const cargados = [];
  ctx.document.head = {appendChild(s) {
    cargados.push(s.src);
    vm.runInContext(read(s.src), ctx, {filename: s.src});
    setTimeout(s.onload, 0);
  }};
  ctx.document.createElement = () => ({});
  vm.runInContext(read('pdf_local_reader.js'), ctx);
  assert.deepEqual(cargados, [], 'Nada de PDF.js al cargar la página');
  const [a, b] = await Promise.all([ctx.LabFileReader.read(syntheticPdf()), ctx.LabFileReader.read(syntheticPdf())]);
  assert.equal(a.text, 'Hemoglobina 13.5 g/dL\nGlucosa 95 mg/dL\nCreatinina 0.9 mg/dL');
  assert.equal(b.text, a.text);
  assert.deepEqual(cargados, ['pdf.worker.compat.js', 'pdf.compat.js'], 'Se carga una sola vez y en orden');
});

test('El editor mantiene su CSP restrictiva', () => {
  const html = read('editor_analiticas.html');
  assert.match(html, /worker-src 'none'/);
  assert.match(html, /connect-src 'self'/);
  assert.match(html, /form-action 'none'/);
});
