/* Lectura de medicamentos en fotos (Revisión de tratamientos → «📷 Foto»).
 * - Casos de tests/fotos/casos: líneas leídas en fotos reales, SIN la foto y sin datos de personas.
 * - Una prueba completa en el navegador con una imagen fabricada (lector, modelos y ventana).
 * Para aceptar un cambio en los casos: node tests/fotos.test.js --actualizar */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const RAIZ = path.resolve(__dirname, '..'), CASOS = path.join(__dirname, 'fotos/casos');

const js = esbuild.buildSync({ entryPoints: [path.join(RAIZ, 'src/fotos/farmacos.ts')], bundle: true, write: false, format: 'cjs', target: 'es2022' }).outputFiles[0].text;
const mod = { exports: {} }; new Function('module', 'exports', js)(mod, mod.exports);
const F = mod.exports, cat = F.abrirCatalogo(JSON.parse(fs.readFileSync(path.join(RAIZ, 'fotos_medicamentos.json'), 'utf8')).productos);
const linea = (texto, cx, cy, mas = {}) => ({ texto, conf: 1, cx, cy, ancho: texto.length * 20, alto: 40, angulo: 0, ...mas });
const describir = (r) => [r.modo, ...r.medicamentos.map((m) => (m.seguro ? '✓ ' : '? ') + m.texto + (m.opciones ? ' {' + m.opciones.join(', ') + '}' : '') + (m.dudas.length ? ' | ' + m.dudas.join(' · ') : ''))].join('\n') + '\n';

if (process.argv.includes('--actualizar')) {
  for (const f of fs.readdirSync(CASOS).filter((x) => x.endsWith('.json'))) fs.writeFileSync(path.join(CASOS, f.replace('.json', '.esperado.txt')), describir(F.interpretar(cat, JSON.parse(fs.readFileSync(path.join(CASOS, f), 'utf8')))));
  process.exit(0);
}
const { abrir, navegadorYBase } = require('./ayudas.js');

for (const f of fs.readdirSync(CASOS).filter((x) => x.endsWith('.json'))) test('Foto real: ' + f.replace('.json', '').replace(/_/g, ' '), () => {
  assert.equal(describir(F.interpretar(cat, JSON.parse(fs.readFileSync(path.join(CASOS, f), 'utf8')))), fs.readFileSync(path.join(CASOS, f.replace('.json', '.esperado.txt')), 'utf8'));
});

test('Fotos: los datos de personas no se proponen ni como línea suelta', () => {
  const r = F.interpretar(cat, [linea('PACIENTE: NOMBRE INVENTADO', 300, 40), linea('DR./A: OTRO INVENTADO TELÉFONO: 600-000000', 400, 100), linea('OMEPRAZOL 20', 200, 160), linea('1-0-0', 700, 160), linea('ENALAPRIL 5', 200, 220), linea('0-0-1', 700, 220)]);
  assert.deepEqual(r.medicamentos.map((m) => m.texto), ['OMEPRAZOL 20 mg 1-0-0', 'ENALAPRIL 5 mg 0-0-1']);
  assert.deepEqual(r.sueltas, []);
});

test('Fotos: un nombre solo parecido queda sin marcar y una dosis inexistente avisa', () => {
  const r = F.interpretar(cat, [linea('ESPIRONOLACTOUO cada 24 horas', 300, 40), linea('ENALAPRIL 70 mg cada 24 horas', 300, 120)]);
  assert.equal(r.medicamentos[0].seguro, false);
  assert.deepEqual(r.medicamentos[0].opciones, ['Espironolactona']);
  assert.match(r.medicamentos[1].dudas.join(), /No consta una presentación de 70 mg/);
});

test('Fotos: código nacional con dígito de control', () => {
  assert.deepEqual(F.codigoNacional('C.N. 997817.4'), [997817]);
  assert.deepEqual(F.codigoNacional('997817.5'), []);
});

test('Fotos: equivalencias de dosis', () => {
  assert.equal(F.dosisDe('1 g')[0].valores, F.dosisDe('1.000 mg')[0].valores);
  assert.equal(F.dosisDe('75 microgramos')[0].texto, '75 MCG');
  assert.equal(F.dosisDe('28 comprimidos').length, 0);
});

test('Fotos: sin sesión pide iniciarla; con sesión lee la foto en el dispositivo y la pasa al tratamiento', async () => {
  const p = await abrir('analizador_tratamientos.html');
  try {
    const page = p.page, fuera = [];
    page.on('request', (q) => { if (!/^(?:http:\/\/127\.0\.0\.1|blob:|data:)/.test(q.url()) || q.method() !== 'GET') fuera.push(q.url()); });
    await page.click('#photoButton');
    assert.match(await page.textContent('#parseStatus'), /inicia sesión/);
    await page.evaluate(() => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: 'x', expiry: Date.now() + 9e5, idle: Date.now() })));
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 900; c.height = 500; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 500); x.fillStyle = '#123'; x.rotate(.05); x.font = 'bold 60px sans-serif'; x.fillText('Eliquis 5 mg', 120, 150);
      x.font = '34px sans-serif'; x.fillText('comprimidos recubiertos con película', 120, 215); x.fillText('apixabán', 120, 270); return c.toDataURL('image/png').split(',')[1];
    });
    await page.click('#photoButton');
    await page.locator('.fotoVentana input[type=file]').last().setInputFiles({ name: 'caja.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    await page.waitForSelector('.fotoLectura, .fotoEstado.mal', { timeout: 60000 });
    assert.match(await page.textContent('.fotoEstado'), /Comprueba cada línea/);
    assert.equal(await page.inputValue('.fotoTexto'), 'Eliquis 5 mg (apixaban)');
    await page.click('.fotoPie .primary');
    assert.match(await page.inputValue('#rawInput'), /Eliquis 5 mg/);
    assert.match(await page.inputValue('#outputText'), /Eliquis/);
    assert.deepEqual(fuera, []);
  } finally { await p.cerrar(); }
});

// Bandeja móvil → ordenador con un servidor simulado (nunca se llama a Supabase desde las pruebas).
async function conBandeja(movil, filas, pasos) {
  const { navegador, base } = navegadorYBase();
  const c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', ...(movil ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } } : {}) });
  try {
    await c.addInitScript(() => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: 'prueba', expiry: Date.now() + 9e5, idle: Date.now() })));
    const page = await c.newPage(), pedidos = [];
    await page.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const q = r.request(), cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cab });
      pedidos.push({ m: q.method(), url: q.url(), body: q.postData(), auth: q.headers().authorization });
      if (q.method() === 'GET') return r.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(filas) });
      if (q.method() === 'DELETE') filas.length = 0;
      return r.fulfill({ status: q.method() === 'POST' ? 201 : 204, headers: cab });
    });
    await page.goto(base + 'analizador_tratamientos.html');
    await pasos(page, pedidos);
  } finally { await c.close(); }
}

test('Bandeja: el móvil envía solo el texto marcado y frena si hay datos de una persona', () => conBandeja(true, [], async (page, pedidos) => {
  await page.click('#photoButton');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 400); x.fillStyle = '#123'; x.font = 'bold 60px sans-serif'; x.fillText('Enalapril 20 mg', 100, 180); return c.toDataURL('image/png').split(',')[1]; });
  await page.locator('.fotoVentana input[type=file]').last().setInputFiles({ name: 'caja.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await page.waitForSelector('.fotoLectura', { timeout: 60000 });
  await page.fill('.fotoTexto', 'Paciente: Nombre Inventado');
  await page.getByRole('button', { name: /al ordenador/ }).click();
  await page.getByText('parece llevar datos de una persona').waitFor();
  assert.equal(pedidos.length, 0);
  await page.fill('.fotoTexto', 'Enalapril 20 mg 1-0-0');
  await page.getByRole('button', { name: /al ordenador/ }).click();
  await page.getByRole('button', { name: 'Enviado ✓' }).waitFor();
  assert.deepEqual(pedidos.map((p) => [p.m, p.body, p.auth]), [['POST', '{"texto":"Enalapril 20 mg 1-0-0"}', 'Bearer prueba']]);
}));

test('Bandeja: el ordenador avisa, carga la lectura y la borra', () => conBandeja(false, [{ id: 'a1', texto: 'Enalapril 20 mg 1-0-0\nOmeprazol 20 mg 1-0-0', created_at: new Date().toISOString() }], async (page, pedidos) => {
  await page.getByText('Lectura del móvil: 2 fármacos').waitFor();
  await page.getByRole('button', { name: 'Cargar' }).click();
  await page.waitForFunction(() => document.getElementById('mobileInbox').hidden);
  assert.match(await page.inputValue('#rawInput'), /Enalapril 20 mg 1-0-0\nOmeprazol/);
  assert.match(await page.inputValue('#outputText'), /Enalapril/);
  assert.ok(pedidos.some((p) => p.m === 'DELETE' && p.url.endsWith('?id=eq.a1')));
}));
