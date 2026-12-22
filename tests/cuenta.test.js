/* Iniciar y cerrar sesión desde las páginas principales sin salir de ellas (cuenta.js).
 * Servidor simulado: nunca se llama a Supabase desde las pruebas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas.js');
const PAGINAS = ['calculadoras', 'vademecum', 'analizador_tratamientos', 'editor_analiticas', 'recursos_clinicos', 'formacion', 'documentos', 'ia'];
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt = () => ['e30', b64({ sub: 'u1', email: 'prueba@example.org', session_id: 's1', exp: Math.floor(Date.now() / 1000) + 3600 }), 'x'].join('.');

async function con(opciones, pasos) {
  const { navegador, base } = navegadorYBase(), c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', viewport: { width: 1200, height: 800 }, ...opciones });
  try {
    const page = await c.newPage(), pedidos = [], errores = [], server = { activa: true, filas: [] };
    page.on('pageerror', (e) => errores.push(e.message)); page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) errores.push(m.text()); });
    await c.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const q = r.request(), u = new URL(q.url()), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      const json = (status, x) => r.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(x) });
      pedidos.push(q.method() + ' ' + u.pathname);
      if (u.pathname === '/auth/v1/token' || u.pathname === '/functions/v1/portal-login') return JSON.parse(q.postData()).password === 'buena' ? json(200, { access_token: jwt(), refresh_token: 'r1', expires_in: 3600 }) : json(400, {});
      if (u.pathname === '/rest/v1/profiles') return json(200, [{ id: 'u1', is_active: server.activa }]);
      if (u.pathname === '/rest/v1/photo_inbox') return json(200, server.filas);
      return r.fulfill({ status: 204, headers });
    });
    await pasos(page, { base, pedidos, server }); assert.deepEqual(errores, []);
  } finally { await c.close(); }
}
const entrar = async (page, clave = 'buena', usuario = 'prueba@example.org') => { await page.getByLabel('Correo electrónico o nombre de usuario').fill(usuario); await page.getByLabel('Contraseña').fill(clave); await page.getByRole('button', { name: 'Entrar', exact: true }).click(); };
const guardado = (page) => page.evaluate(() => [sessionStorage.getItem('miportal.session.v67'), localStorage.getItem('miportal.rememberedSession.v72')].map((x) => JSON.parse(x)));

for (const p of PAGINAS) test('Cuenta: entrar y salir en ' + p + ' sin cambiar de página', () => con({}, async (page, { base, pedidos }) => {
  await page.goto(base + p + '.html'); const b = page.locator('.pcCuenta');
  assert.equal(await b.innerText(), 'Iniciar sesión'); await b.click(); await entrar(page);
  await page.locator('.cuentaVentana').waitFor({ state: 'detached' }); assert.equal(await b.innerText(), 'Mi cuenta'); assert.equal(page.url(), base + p + '.html');
  await b.click(); await page.getByText('Sesión iniciada como prueba@example.org.').waitFor(); await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  assert.equal(await b.innerText(), 'Iniciar sesión'); assert.deepEqual(await guardado(page), [null, null]);
  await page.waitForTimeout(50); assert.ok(pedidos.includes('POST /auth/v1/logout'));
}));

test('Cuenta: la portada usa su enlace «Mi cuenta» y vuelve a la portada', () => con({}, async (page, { base }) => {
  await page.goto(base + 'index.html'); await page.click('#pc-account'); await entrar(page); await page.locator('.cuentaVentana').waitFor({ state: 'detached' });
  assert.equal(page.url(), base + 'index.html'); assert.ok(await page.getByText('Mi cuenta').count()); assert.equal(await page.locator('.pcCuenta').count(), 0);
}));

test('Cuenta: la sesión normal queda en la pestaña y «mantener» en el navegador; nunca la contraseña', () => con({}, async (page, { base }) => {
  await page.goto(base + 'calculadoras.html'); await page.click('.pcCuenta'); await entrar(page, 'mala'); await page.getByText('Usuario o contraseña incorrectos.').waitFor();
  assert.equal(await page.getByLabel('Contraseña').inputValue(), ''); assert.deepEqual(await guardado(page), [null, null]);
  await entrar(page, 'buena', 'usuario.prueba'); await page.locator('.cuentaVentana').waitFor({ state: 'detached' });
  let [s, r] = await guardado(page); assert.ok(s.token && !s.refreshToken); assert.equal(r, null);
  await page.click('.pcCuenta'); await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await page.click('.pcCuenta'); await page.getByLabel(/Mantener la sesión abierta/).check(); await entrar(page); await page.locator('.cuentaVentana').waitFor({ state: 'detached' });
  [s, r] = await guardado(page); assert.equal(s, null); assert.ok(r.token && r.rememberUntil > Date.now() + 6.9 * 864e5 && r.rememberUntil < Date.now() + 7.1 * 864e5);
  assert.ok(!JSON.stringify([s, r]).includes('buena'));
  await page.goto(base + 'vademecum.html'); assert.equal(await page.locator('.pcCuenta').innerText(), 'Mi cuenta');
}));

test('Cuenta: una cuenta sin activar no entra y se dirige al área privada', () => con({}, async (page, { base, server }) => {
  server.activa = false; await page.goto(base + 'formacion.html'); await page.click('.pcCuenta'); await entrar(page);
  await page.getByText('Tu cuenta aún no está activa').waitFor(); await page.getByRole('link', { name: 'Ir al área privada' }).waitFor(); assert.deepEqual(await guardado(page), [null, null]);
}));

test('Cuenta: en Tratamientos, al entrar aparece la bandeja del móvil sin perder lo escrito; al salir desaparece', () => con({}, async (page, { base, server }) => {
  server.filas = [{ id: 'a', texto: '#A\nEnalapril 20 mg 1-0-0', created_at: new Date().toISOString() }];
  await page.goto(base + 'analizador_tratamientos.html'); await page.fill('#rawInput', 'Omeprazol 20 mg 1-0-0'); await page.click('#parseButton'); assert.ok(await page.locator('#mobileInbox').isHidden());
  await page.click('.pcCuenta'); if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA + 'pc.png' }); await entrar(page); await page.getByText('1 fármaco: Enalapril').waitFor();
  assert.equal(await page.inputValue('#rawInput'), 'Omeprazol 20 mg 1-0-0'); assert.equal(await page.locator('.medRow').count(), 1);
  if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA + 'pc2.png' });
  await page.click('.pcCuenta'); await page.getByRole('button', { name: 'Cerrar sesión' }).click(); await page.waitForFunction(() => document.getElementById('mobileInbox').hidden);
}));

test('Cuenta: en el móvil el botón cabe en la cabecera y «Foto» sigue tras entrar', () => con({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, async (page, { base }) => {
  for (const p of PAGINAS) {
    await page.goto(base + p + '.html');
    const r = await page.evaluate(() => { const c = [...document.querySelector('.pcNav').children].map((x) => x.getBoundingClientRect()); return { fuera: c.some((x) => x.right > innerWidth || x.left < 0), pisan: c.some((x, i) => i && x.left < c[i - 1].right - 1), ancho: document.documentElement.scrollWidth <= innerWidth }; });
    assert.deepEqual(r, { fuera: false, pisan: false, ancho: true }, p);
    if (process.env.CAPTURA && /editor|tratam/.test(p)) await page.screenshot({ path: process.env.CAPTURA + p + '.png' });
  }
  await page.goto(base + 'analizador_tratamientos.html'); await page.click('#photoButton'); await page.getByText('Para leer fotos hace falta tu cuenta.').waitFor();
  if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA + 'movil.png' });
  await entrar(page); await page.locator('.fotoVentana').waitFor();
}));
