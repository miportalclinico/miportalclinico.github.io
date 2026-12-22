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
    // El peso va en el campo único de la fila fija de la ficha.
    await c.page.fill('#pesoFicha', '70');
    await c.page.locator('#pesoFicha').dispatchEvent('input');
    await panel.locator('label', { hasText: 'Dosis prescrita' }).locator('input').fill('18');   // UI/kg/h
    // 25.000 UI/250 ml = 100 UI/ml → 18 × 70 / 100 = 12,6 ml/h
    assert.match(await panel.innerText(), /12,6 ml\/h/);
  });
});

test('Vademécum: el buscador entiende siglas y sinónimos', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const buscar = async (t) => {
      await c.page.fill('#drugSearch', t);
      return c.page.$$eval('#drugList .drugBtn strong', (els) => els.map((e) => e.textContent.replace('●', '').trim()));
    };
    // Las HBPM tienen página propia: el buscador enseña el enlace a hbpm.html.
    assert.equal((await buscar('HBPM'))[0], 'HBPM');
    assert.equal(await c.page.locator('#drugList a[href="hbpm.html"]').count(), 1);
    assert.equal((await buscar('enoxaparina'))[0], 'HBPM');
    for (const q of ['ACOD', 'Eliquis', 'dabigatrán']) assert.equal((await buscar(q))[0], 'ACOD', q);
    assert.equal(await c.page.locator('#drugList a[href="acod.html"]').count(), 1);
    assert.deepEqual(await buscar('NTG'), ['Nitroglicerina']);
    assert.deepEqual(await buscar('rt-PA'), ['Alteplasa']);
    assert.deepEqual(await buscar('TNK'), ['Tenecteplasa']);
    assert.ok((await buscar('aspirina')).includes('Ácido acetilsalicílico (AAS)'));
    assert.ok((await buscar('Mg')).includes('Sulfato de magnesio'));
    assert.ok((await buscar('isoproterenol')).includes('Isoprenalina'));
    // Lo de siempre sigue funcionando: nombre, marca, grupo e indicación.
    assert.deepEqual(await buscar('Metalyse'), ['Tenecteplasa']);
    assert.ok((await buscar('antiagregante')).length >= 4);
    // Relevancia: primero lo que empieza por lo escrito, y se resalta.
    assert.equal((await buscar('nora'))[0], 'Noradrenalina');
    assert.equal(await c.page.locator('#drugList mark').first().innerText(), 'Nora');
    // Siglas cortas como palabra entera (no «fa» dentro de «fase») y su equivalente.
    const fa = await buscar('FA');
    for (const n of ['Digoxina', 'Esmolol', 'Verapamilo']) assert.ok(fa.includes(n), n);
    assert.ok(!fa.includes('Somatostatina') && !fa.includes('Protamina'));
    assert.equal((await buscar('Mg'))[0], 'Sulfato de magnesio');
    assert.ok(!(await buscar('Mg')).includes('Dobutamina'), '«mg» de la marca no cuenta como magnesio');
    // Situación clínica: dice por qué sale cada ficha.
    const hk = await buscar('hiperpotasemia');
    for (const n of ['Cálcico, gluconato', 'Insulina regular (perfusión)']) assert.ok(hk.includes(n), n);
    assert.match(await c.page.locator('#drugList .searchReason').first().innerText(), /Coincide: indicación/);
    // Erratas: si no hay nada exacto, propone lo parecido.
    assert.deepEqual(await buscar('noradernalina'), ['Noradrenalina']);
    assert.deepEqual(await buscar('amiodarone'), ['Amiodarona']);
    assert.match(await c.page.locator('#drugCount').innerText(), /Querías decir/);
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

test('Vademécum: índice de apartados de la ficha, fijo arriba en el móvil', async () => {
  await con('vademecum_clinico.html#noradrenalina', async (c) => {
    const p = c.page;
    await p.setViewportSize({ width: 390, height: 800 });
    await p.waitForSelector('.fichaIndice');
    const chips = await p.$$eval('.fichaIndice button', (bs) => bs.map((b) => b.textContent));
    assert.deepEqual(chips, ['↑ Lista', 'Dosis', 'Calculadora', 'Detalle', 'Preparación', 'Monitorización', 'Fuentes']);
    await p.locator('.fichaIndice button', { hasText: 'Calculadora' }).click();
    await p.waitForFunction(() => Math.abs(document.querySelector('#drugDetail > section.v82Prescription').getBoundingClientRect().top - 64) < 30);
    assert.equal(await p.evaluate(() => Math.round(document.querySelector('.fichaIndice').getBoundingClientRect().top)), 0);
    await p.locator('.fichaIndice button', { hasText: 'Fuentes' }).click();
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('#drugDetail > details')].find((d) => /Fuentes/.test(d.textContent)).open), true);
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum en el móvil: la ficha ocupa la pantalla y «↑ Lista» vuelve a la lista', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    await p.setViewportSize({ width: 390, height: 800 });
    await p.waitForSelector('.drugBtn');
    // Filtros con botones: «En revisión» deja solo fichas pendientes.
    await p.locator('.filtroChips button', { hasText: 'En revisión' }).click();
    assert.equal(await p.$eval('.filtroChips [data-estado="pending"]', (b) => b.getAttribute('aria-pressed')), 'true');
    const pendientes = await p.evaluate(() => window.VADE_DRUGS.filter((d) => !d.reviewed).length);
    assert.match(await p.$eval('#drugCount', (e) => e.textContent), new RegExp('^' + pendientes + ' '));
    await p.locator('.filtroChips button', { hasText: 'Todas' }).click();
    // Buscador fijo al bajar la lista.
    await p.evaluate(() => scrollTo(0, 1500));
    assert.ok(Math.abs(await p.$eval('.buscaFija', (e) => e.getBoundingClientRect().top)) < 2);
    await p.locator('.drugBtn', { hasText: 'Amiodarona' }).first().click();
    await p.waitForSelector('.fichaIndice');
    assert.equal(await p.$eval('.catalog', (e) => getComputedStyle(e).display), 'none');
    // Cabecera con distintivos y apartados clínicos plegados.
    assert.match(await p.$eval('.distintivos', (e) => e.textContent), /Revisada/);
    assert.deepEqual(await p.$$eval('.clinPlegable', (ds) => ds.map((d) => d.open)), [false, false, false]);
    await p.locator('.fichaIndice button', { hasText: 'Lista' }).click();
    await p.waitForFunction(() => getComputedStyle(document.querySelector('.catalog')).display !== 'none');
    assert.equal(await p.evaluate(() => location.hash), '');
    // Un protocolo también ocupa la pantalla y tiene su «↑ Lista».
    await p.locator('.protoChips a', { hasText: 'Vasoactivos' }).click();
    await p.waitForSelector('.volverLista');
    await p.click('.volverLista');
    await p.waitForFunction(() => getComputedStyle(document.querySelector('.catalog')).display !== 'none');
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: los avisos genéricos de las calculadoras van plegados en «ⓘ Notas de cálculo»', async () => {
  await con('vademecum_clinico.html#noradrenalina', async (c) => {
    const p = c.page;
    await p.waitForSelector('.v82Prescription');
    const visible = await p.$eval('.v82Prescription', (e) => e.innerText);
    assert.doesNotMatch(visible, /Velocidades calculadas|Volumen final incluido|Cambiar el peso/);
    assert.equal(await p.$$eval('.v82Prescription .notaInfo', (n) => n.length), 1);
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: el inicio enseña protocolos y fichas favoritas', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    await p.setViewportSize({ width: 1200, height: 800 });
    assert.deepEqual(await p.$$eval('.inicioTarjetas a', (l) => l.map((a) => a.getAttribute('href'))), await p.$$eval('.protoChips a', (l) => l.map((a) => a.getAttribute('href'))));
    assert.equal(await p.locator('.protoChips').isVisible(), false);
    assert.match(await p.locator('#inicioFavoritos').innerText(), /Pulsa la estrella/);
    await p.locator('#drugList .starBtn').first().click();
    assert.equal(await p.locator('#inicioFavoritos a').count(), 1);
    await p.locator('#inicioFavoritos a').click();
    await p.waitForSelector('.distintivos');
    assert.equal(await p.locator('.protoChips').isVisible(), true);
    assert.deepEqual(c.errores, []);
  });
});
