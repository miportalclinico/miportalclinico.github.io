// Uso sin conexión: el service worker guarda el portal y las calculadoras abren sin internet.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { generar, listaEnSw } = require('./lista_offline');
const { navegadorYBase } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const indice = fs.readFileSync(path.join(RAIZ, 'calculadoras.html'), 'utf8');
const calculadoras = [...new Set([...indice.matchAll(/href:'([A-Za-z0-9_]+\.html)/g)].map((m) => m[1]))].sort();

test('la lista de sw.js está al día (si falla: node tests/lista_offline.js)', () => {
  assert.deepEqual(listaEnSw(), generar());
});

test('todos los archivos de la lista existen', () => {
  for (const f of listaEnSw()) assert.ok(fs.existsSync(path.join(RAIZ, f.split('?')[0])), `no existe ${f}`);
});

test('todas las calculadoras están en la lista sin conexión', () => {
  const lista = new Set(listaEnSw());
  for (const p of calculadoras) assert.ok(lista.has(p), `${p} no se guarda para uso sin conexión`);
});

test('sin conexión: el portal y todas las calculadoras abren y calculan', async () => {
  const { navegador, base } = navegadorYBase();
  const contexto = await navegador.newContext({ locale: 'es-ES' });
  try {
    const page = await contexto.newPage();
    await page.goto(base + 'index.html');
    // Espera a que el service worker termine de guardar el portal.
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(async () => {
      const c = await caches.open('miportal-offline');
      return (await c.keys()).length >= 100;
    }, null, { timeout: 30000 });

    await contexto.setOffline(true);
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));

    for (const p of ['index.html', 'calculadoras.html', ...calculadoras]) {
      const res = await page.goto(base + p);
      assert.equal(res.status(), 200, `${p}: no abre sin conexión`);
      assert.ok((await page.locator('h1').first().innerText()).trim(), `${p}: sin título`);
    }
    // La portada abierta como «/» (así la abre la app instalada en algunos móviles).
    assert.equal((await page.goto(base)).status(), 200);

    // Un cálculo completo sin conexión: IMC 70 kg, 175 cm → 22,86.
    await page.goto(base + 'imc.html');
    await page.locator('#weight').fill('70');
    await page.locator('#height').fill('175');
    assert.match(await page.locator('#score').innerText(), /22,86/);

    // Una página nunca guardada muestra un aviso claro, no un error del navegador.
    const r = await page.goto(base + 'no_existe.html');
    assert.match(await page.locator('h1').innerText(), /Sin conexión/);
    assert.equal(r.status(), 503);

    assert.deepEqual(errores, [], 'errores de JavaScript sin conexión');
  } finally {
    await contexto.close();
  }
});

test('el lector de fotos se descarga una sola vez y después sirve sin conexión', async () => {
  const { navegador, base } = navegadorYBase();
  const contexto = await navegador.newContext({ locale: 'es-ES' });
  try {
    const page = await contexto.newPage(), pedidos = [];
    contexto.on('request', (q) => { if (q.serviceWorker() && /vendor\/o/.test(q.url())) pedidos.push(q.url().slice(base.length)); });
    await page.goto(base + 'imc.html');
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
    const archivos = ['vendor/ocr/deteccion.onnx', 'vendor/ocr/lectura.onnx', 'vendor/ort/ort-wasm-simd-threaded.wasm'];
    const bajar = () => page.evaluate((l) => Promise.all(l.map(async (f) => (await (await fetch(f)).arrayBuffer()).byteLength)), archivos);
    const pesos = archivos.map((f) => fs.statSync(path.join(RAIZ, f)).size);
    assert.deepEqual(await bajar(), pesos);
    await page.waitForFunction(async (l) => (await Promise.all(l.map((f) => caches.match(f)))).every(Boolean), archivos, { timeout: 15000 });
    assert.deepEqual([...pedidos].sort(), archivos, 'la primera vez se piden');
    assert.deepEqual(await bajar(), pesos);
    assert.equal(pedidos.length, archivos.length, 'la segunda vez no se vuelven a pedir');
    await contexto.setOffline(true);
    assert.deepEqual(await bajar(), pesos);
  } finally {
    await contexto.close();
  }
});
