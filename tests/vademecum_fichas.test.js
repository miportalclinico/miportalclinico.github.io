'use strict';
// Abre todas las fichas del vademécum una a una y comprueba que se pintan enteras:
// sin errores de JavaScript y con la bibliografía al final (si una calculadora
// falla, la ficha se corta antes de llegar a las fuentes).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Vademécum: todas las fichas se pintan enteras y sin errores', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const ids = await c.page.evaluate(() => window.VADE_DRUGS.map((d) => d.id));
    assert.ok(ids.length > 50);
    const cortadas = [];
    for (const id of ids) {
      const antes = c.errores.length;
      await c.page.evaluate((i) => { location.hash = '#' + i; }, id);
      await c.page.waitForFunction((i) => document.querySelector('#drugDetail h2') && location.hash === '#' + i, id);
      const fuentes = await c.page.evaluate(() => /Fuentes bibliográficas/i.test(document.getElementById('drugDetail').innerText));
      if (!fuentes || c.errores.length > antes) cortadas.push(id + (c.errores.length > antes ? ' (' + c.errores.slice(antes).join(' | ') + ')' : ''));
    }
    c.errores.length = 0;
    assert.deepEqual(cortadas, [], 'Fichas que no se pintan enteras: ' + cortadas.join(', '));
  });
});

test('Vademécum: la conversión de dosis a velocidad calcula con la preparación de referencia', async () => {
  await con('vademecum_clinico.html#heparina_sodica', async (c) => {
    await c.page.waitForSelector('#drugDetail h2');
    const panel = c.page.locator('section.specialInfusion', { hasText: 'Conversión de dosis prescrita a velocidad' });
    const campos = panel.locator('input');
    await campos.nth(0).fill('70');   // peso
    await campos.nth(1).fill('18');   // UI/kg/h
    // 25.000 UI/500 ml = 50 UI/ml → 18 × 70 / 50 = 25,2 ml/h
    assert.match(await panel.innerText(), /25,2 ml\/h/);
  });
});

test('Vademécum: el buscador entiende siglas y sinónimos', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const buscar = async (t) => {
      await c.page.fill('#drugSearch', t);
      return c.page.$$eval('#drugList .drugBtn strong', (els) => els.map((e) => e.firstChild.textContent.trim()));
    };
    const hbpm = await buscar('HBPM');
    for (const n of ['Bemiparina', 'Enoxaparina', 'Tinzaparina']) assert.ok(hbpm.includes(n), n);
    assert.deepEqual(await buscar('NTG'), ['Nitroglicerina']);
    assert.deepEqual(await buscar('rt-PA'), ['Alteplasa']);
    assert.deepEqual(await buscar('TNK'), ['Tenecteplasa']);
    assert.ok((await buscar('aspirina')).includes('Ácido acetilsalicílico (AAS)'));
    assert.ok((await buscar('Mg')).includes('Sulfato de magnesio'));
    assert.ok((await buscar('isoproterenol')).includes('Isoprenalina'));
    // Lo de siempre sigue funcionando: nombre, marca, grupo e indicación.
    assert.deepEqual(await buscar('Metalyse'), ['Tenecteplasa']);
    assert.ok((await buscar('antiagregante')).length >= 4);
  });
});

test('Vademécum: la lista sale con el índice antes de que lleguen las fichas, y la ficha pedida se abre al llegar', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { chromium } = require('playwright');
  const raiz = path.resolve(__dirname, '..');
  // El índice ligero tiene que estar al día con los datos (lo genera node tests/construir.js).
  const ctx = { window: {} };
  require('node:vm').runInNewContext(fs.readFileSync(path.join(raiz, 'vademecum_datos.js'), 'utf8'), ctx);
  require('node:vm').runInNewContext(fs.readFileSync(path.join(raiz, 'vademecum_indice.js'), 'utf8'), ctx);
  assert.deepEqual(ctx.window.VADE_INDICE.map((d) => d.id), ctx.window.VADE_DRUGS.map((d) => d.id),
    'vademecum_indice.js no coincide con vademecum_datos.js: ejecuta node tests/construir.js');

  const navegador = await chromium.launch();
  try {
    const page = await navegador.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    let soltar;
    const retenido = new Promise((ok) => { soltar = ok; });
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== 'vade.test') return route.abort();
      if (url.pathname.endsWith('vademecum_datos.js')) await retenido;
      const archivo = path.join(raiz, decodeURIComponent(url.pathname));
      if (!fs.existsSync(archivo)) return route.fulfill({ status: 404, body: '' });
      const tipo = /\.html$/.test(archivo) ? 'text/html; charset=utf-8' : /\.js$/.test(archivo) ? 'text/javascript' : /\.css$/.test(archivo) ? 'text/css' : 'application/octet-stream';
      return route.fulfill({ status: 200, contentType: tipo, body: fs.readFileSync(archivo) });
    });
    await page.goto('http://vade.test/vademecum_clinico.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.drugBtn');
    assert.equal(await page.evaluate(() => !!window.VADE_DRUGS), false);
    assert.ok(await page.locator('.drugBtn').count() > 50);
    await page.locator('.drugBtn', { hasText: 'Adenosina' }).click();
    assert.match(await page.locator('#drugDetail').innerText(), /Cargando ficha/);
    soltar();
    await page.waitForSelector('#drugDetail h2');
    assert.equal(await page.locator('#drugDetail h2').innerText(), 'Adenosina');
    assert.deepEqual(errores, []);
  } finally {
    await navegador.close();
  }
});
