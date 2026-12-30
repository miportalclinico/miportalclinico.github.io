/* Lectura de medicamentos en fotos (Revisión de tratamientos → «Foto»).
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
const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'fotos_medicamentos.json'), 'utf8'));
const F = mod.exports, cat = F.abrirCatalogo(datos.productos, datos.otros.productos);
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

test('Fotos: cajas no financiadas (sin receta, hospitalarias) con su principio activo', () => {
  const caja = (...t) => F.interpretar(cat, t.map((x, i) => linea(x, 300, 60 + i * 50, { alto: i ? 30 : 60 }))).medicamentos.map((m) => m.texto).join(' ; ');
  assert.equal(caja('Dalsy 40 mg/ml', 'suspensión oral', 'Ibuprofeno'), 'Dalsy 40 mg/ml (ibuprofeno)');
  assert.equal(caja('Almax 500 mg', 'comprimidos masticables', 'Almagato'), 'Almax 500 mg (almagato)');
  assert.equal(caja('Biodramina', 'Dimenhidrinato 50 mg'), 'Biodramina 50 mg (dimenhidrinato)');
  assert.equal(caja('Humira 40 mg', 'adalimumab'), 'Humira 40 mg (adalimumab)');
  // Lo financiado sigue igual y las palabras corrientes no se toman por marcas.
  assert.equal(caja('OMEPRAZOL 20 mg'), 'Omeprazol 20 mg');
  for (const x of ['TRAGAR ENTERO', 'LIMPIEZA CON ALCOHOL', 'MARIA ROMERO', 'ZUMO DE NARANJA']) assert.equal(caja(x), '', x);
});

test('Fotos: las asociaciones son un solo medicamento y se quitan laboratorio y presentación', () => {
  const leer = (...t) => F.interpretar(cat, [...t.map(([x, u, v]) => linea(x, u + x.length * 10, v)), linea('OMEPRAZOL NORMON 20 MG CÁPSULAS DURAS GASTRORRESISTENTES EFG', 600, 300), linea('1-0-0', 1500, 300)]).medicamentos.map((m) => m.texto);
  assert.deepEqual(leer(['VALSARTÁN/', 0, 100], ['1-0-0', 1450, 100], ['HIDROCLOROTIAZIDA 160/25 MG', 0, 150]), ['VALSARTÁN/HIDROCLOROTIAZIDA 160/25 MG 1-0-0', 'OMEPRAZOL 20 MG 1-0-0']);
  assert.equal(leer(['Valsartán/hidro 160/25 mg 1-0-0', 0, 100])[0], 'Valsartán/hidroclorotiazida 160/25 mg 1-0-0');
  assert.equal(leer(['Pregabalina Sandoz 25 mg 56 cápsulas duras EFG 1-0-1', 0, 100])[0], 'Pregabalina 25 mg 1-0-1');
  for (const x of ['1 MAÑANA', 'IMEDIODIA', 'con pelfcula', '28 comprimidos recubiertos', 'NORMON', 'SANDOZ']) assert.ok(F.sobra(x), x);
  assert.ok(!F.sobra('Januvia 100 mg'));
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
    await page.getByText('Para leer fotos hace falta tu cuenta.').waitFor(); await page.getByRole('button', { name: 'Cerrar', exact: true }).click(); 
    // El navegador avisa del cierre un instante después: hasta entonces no se pone la sesión (si no, contaría como «ha entrado» y abriría la foto sola).
    await page.locator('.cuentaVentana').waitFor({ state: 'detached' }); assert.equal(await page.locator('.fotoVentana').count(), 0);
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
    // Una foto hecha de lado se gira antes de leerla.
    const lado = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 500; c.height = 900; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 500, 900); x.fillStyle = '#123'; x.translate(500, 0); x.rotate(Math.PI / 2); x.font = 'bold 60px sans-serif'; x.fillText('Januvia 100 mg', 120, 150);
      x.font = '34px sans-serif'; x.fillText('comprimidos recubiertos con película', 120, 215); x.fillText('sitagliptina', 120, 270); return c.toDataURL('image/png').split(',')[1];
    });
    await page.locator('.fotoVentana input[type=file]').last().setInputFiles({ name: 'lado.png', mimeType: 'image/png', buffer: Buffer.from(lado, 'base64') });
    await page.locator('.fotoTexto').nth(1).waitFor({ timeout: 60000 });
    assert.equal(await page.locator('.fotoTexto').nth(1).inputValue(), 'Januvia 100 mg (sitagliptina)');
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
  await page.getByRole('button', { name: 'Enviado como A ✓' }).waitFor();
  assert.deepEqual(pedidos.filter((p) => p.m === 'POST').map((p) => [p.body, p.auth]), [['{"texto":"#A\\nEnalapril 20 mg 1-0-0"}', 'Bearer prueba']]);
}));

test('Bandeja: el apartado 2 revisado en el móvil se abre igual en el ordenador', async () => {
  const filas = [], TEXTO = 'Enalapril 20 mg cada 12 horas\nLorazepam 1 mg cada 24 horas\nSintrom 4 mg cada 24 horas\nMetformina 850 mg 1-0-1\nAlendronato 70 mg semanal\nParacetamol 1 g cada 8 horas si dolor';
  const estado = (page) => page.$$eval('.medRow', (r) => r.map((x) => [x.querySelector('strong').textContent, x.classList.contains('excluded'), [...x.querySelectorAll('.slotPill.selected')].map((b) => b.textContent).join(' '), [...x.querySelectorAll('.dayChip.active')].map((b) => b.textContent).join('')].join('|')));
  let movil, copia;
  await conBandeja(true, [], async (page, pedidos) => {
    assert.ok(await page.locator('#sendReview').isHidden());
    await page.fill('#rawInput', TEXTO + '\nPaciente: Nombre Inventado'); await page.click('#parseButton');
    await page.click('#sendReview'); await page.getByText('parece llevar datos de una persona').waitFor(); assert.equal(pedidos.length, 0);
    await page.click('#editInput'); await page.fill('#rawInput', TEXTO); await page.click('#parseButton');
    const med = (n) => page.locator('.medRow').filter({ hasText: n }), toma = (n, i) => med(n).locator('.slotPill').nth(i).click();
    await toma('Enalapril', 0); await toma('Enalapril', 0); await toma('Enalapril', 1); // comida y cena (una toma marcada se quita al segundo toque)
    await med('Lorazepam').locator('.moreBtn').click(); await med('Lorazepam').getByText('± Ajustar cantidades').click(); await med('Lorazepam').getByRole('button', { name: 'Restar 0.5 unidades' }).click();
    await toma('Sintrom', 1); await med('Alendr').locator('.dayChip').nth(2).click(); await med('Metformina').locator('.omit').click(); await med('Metformina').getByRole('button', { name: '▲' }).click();
    movil = await estado(page); copia = await page.inputValue('#outputText');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.click('#sendReview'); await page.getByText('Enviado como A ✓').waitFor();
    if (process.env.CAPTURA) { await page.locator('#sendReview').scrollIntoViewIfNeeded(); await page.screenshot({ path: process.env.CAPTURA + 'movil.png' }); }
    // Otro paciente: la página queda vacía y el siguiente envío lleva la letra B.
    await page.getByRole('button', { name: 'Empezar con otro paciente' }).click(); assert.equal(await page.inputValue('#rawInput'), ''); assert.ok(await page.locator('#sendReview').isHidden());
    await page.fill('#rawInput', 'Furosemida 40 mg 1-0-0'); await page.click('#parseButton'); await page.click('#sendReview'); await page.getByText('Enviado como B ✓').waitFor();
    pedidos.filter((p) => p.m === 'POST').forEach((p, i) => filas.push({ id: 'r' + i, texto: JSON.parse(p.body).texto, created_at: new Date().toISOString() })); assert.equal(filas.length, 2);
  });
  assert.ok(movil.some((x) => /Enalapril.*\|Com 1 Cena 1/.test(x)) && movil.some((x) => /Sintrom.*\|Com\|/.test(x)) && movil.some((x) => /Metformina.*\|true/.test(x)) && movil.some((x) => /\|X$/.test(x)), movil.join('\n'));
  await conBandeja(false, filas, async (page, pedidos) => {
    await page.fill('#rawInput', 'Omeprazol 20 mg 1-0-0'); await page.click('#parseButton');
    await page.getByText('6 fármacos: Metformina, Enalapril, Lorazepam…').waitFor(); await page.getByText('1 fármaco: Furosemida (').waitFor();
    assert.deepEqual(await page.locator('.bandejaLetra').allTextContents(), ['A', 'B']); if (process.env.CAPTURA) await page.locator('#mobileInbox').screenshot({ path: process.env.CAPTURA + 'filas.png' });
    page.once('dialog', (d) => d.dismiss()); await page.getByRole('button', { name: 'Cargar' }).first().click(); // cancelar no borra ni sustituye
    await page.waitForFunction(() => !document.querySelector('#mobileInbox button:disabled'));
    assert.ok(!pedidos.some((p) => p.m === 'DELETE')); assert.match(await page.inputValue('#rawInput'), /Omeprazol/);
    page.once('dialog', (d) => d.accept()); await page.getByRole('button', { name: 'Cargar' }).first().click();
    await page.getByText('A: cargado tal como se revisó en el móvil').waitFor(); await page.waitForFunction(() => document.getElementById('mobileInbox').hidden);
    if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA + 'ordenador.png', fullPage: true });
    assert.deepEqual(await estado(page), movil); assert.equal(await page.inputValue('#outputText'), copia);
    assert.ok(await page.locator('#sendReview').isHidden());
  });
});

test('Bandeja: las polipíldoras puestas en el móvil llegan al ordenador y allí se pueden deshacer', async () => {
  const filas = []; let copia, sinPoner;
  await conBandeja(true, [], async (page, pedidos) => {
    await page.fill('#rawInput', 'Furosemida 40 mg 1-0-0\nAdiro 100 mg 0-1-0\nAtorvastatina 40 mg 0-0-1\nBisoprolol 5 mg 1-0-0'); await page.click('#parseButton');
    sinPoner = await page.inputValue('#outputText');
    const poli = page.locator('.reviewFold', { hasText: 'Polipíldoras' }).first(); await poli.locator('summary').first().click();
    await poli.locator('details.docInteraction', { hasText: 'Rosuvastatina + ' }).first().locator('summary').click(); await poli.getByRole('button', { name: 'Poner en el tratamiento' }).first().click();
    await page.locator('.medRow', { hasText: 'Rosuvastatina' }).locator('.slotPill').nth(1).click(); // y además un cambio en la nueva
    copia = await page.inputValue('#outputText'); assert.match(copia, /Rosuvastatina/); assert.ok(!/Atorvastatina/.test(copia));
    await page.click('#sendReview'); await page.getByText('Enviado como A ✓').waitFor();
    const { texto } = JSON.parse(pedidos.find((p) => p.m === 'POST').body); assert.ok(texto.length < 2500, String(texto.length));
    filas.push({ id: 'r0', texto, created_at: new Date().toISOString() });
  });
  await conBandeja(false, filas, async (page) => {
    await page.getByRole('button', { name: 'Cargar' }).first().click(); await page.getByText('A: cargado tal como se revisó en el móvil').waitFor();
    assert.equal(await page.inputValue('#outputText'), copia);
    await page.locator('.medRow').getByRole('button', { name: /Deshacer/ }).click();
    assert.equal((await page.inputValue('#outputText')).split('\n').sort().join('\n'), sinPoner.split('\n').sort().join('\n'));
  });
});

test('Bandeja: el ordenador avisa, carga la lectura y la borra', () => conBandeja(false, [{ id: 'a1', texto: 'Enalapril 20 mg 1-0-0\nOmeprazol 20 mg 1-0-0', created_at: new Date().toISOString() }], async (page, pedidos) => {
  await page.getByText('2 fármacos: Enalapril, Omeprazol (').waitFor();
  await page.getByRole('button', { name: 'Cargar' }).click();
  await page.waitForFunction(() => document.getElementById('mobileInbox').hidden);
  assert.match(await page.inputValue('#rawInput'), /Enalapril 20 mg 1-0-0\nOmeprazol/);
  assert.match(await page.inputValue('#outputText'), /Enalapril/);
  assert.ok(pedidos.some((p) => p.m === 'DELETE' && p.url.endsWith('?id=eq.a1')));
}));
