/* Sesión mantenida e inicio de sesión: un fallo de conexión no debe cerrar la sesión ni dar errores falsos.
 * Servidor simulado: nunca se llama a Supabase desde las pruebas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas.js');

const CLAVE = 'miportal.rememberedSession.v72', CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
let serie = 0;
const jwt = (sesion = 's1', desfase = 0) => { const iat = Math.floor(Date.now() / 1000) + desfase; return ['e30', b64({ sub: 'u1', email: 'ana.perez@example.org', session_id: sesion, iat, exp: iat + 3600, n: ++serie }), 'x'].join('.'); };
const PERFIL = { id: 'u1', is_active: true, can_access_directory: true };

/** `server.falla(ruta)` devuelve 'corte', un código de error o nada (respuesta normal). */
async function con(pasos) {
  const { navegador, base } = navegadorYBase(), c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES' });
  try {
    c.setDefaultTimeout(12000);
    const server = { falla: () => null, pedidos: [], desfase: 0 }, errores = [], page = await c.newPage();
    page.on('pageerror', (e) => errores.push(e.message));
    await c.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const q = r.request(), u = new URL(q.url()), ruta = u.pathname + (u.searchParams.get('grant_type') || '');
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
      server.pedidos.push(ruta);
      const f = server.falla(ruta, q); if (f === 'corte') return r.abort();
      const json = (status, x) => r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(x) });
      if (f) return json(f, {});
      if (ruta.startsWith('/auth/v1/token')) return json(200, { access_token: jwt(ruta.endsWith('password') ? 's2' : 's1', server.desfase), refresh_token: 'nuevo' });
      if (ruta === '/auth/v1/user') return json(200, { id: 'u1', email: 'ana.perez@example.org' });
      if (ruta === '/rest/v1/profiles') return json(200, [PERFIL]);
      if (ruta === '/rest/v1/rpc/service_me') return json(200, { rol: 'manager', persona: null });
      if (ruta === '/rest/v1/rpc/service_role') return json(200, null);
      if (ruta === '/rest/v1/service_state' && q.method() !== 'GET') return json(201, [{ id: 'main', version: 1 }]);
      return json(200, []);
    });
    await pasos(page, { base, server, c }); assert.deepEqual(errores, []);
  } finally { await c.close(); }
}
/** Deja una sesión mantenida guardada; caducada = el token ya no vale y hay que renovarlo. */
const mantenida = async (page, base, caducada) => { await page.goto(base + 'novedades.html'); await page.evaluate(([k, t, d]) => localStorage.setItem(k, JSON.stringify({ token: t, expiry: Date.now() + d, idle: 0, refreshToken: 'viejo', rememberUntil: Date.now() + 5 * 864e5 })), [CLAVE, jwt(), caducada ? -1000 : 36e5]); };
const guardada = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLAVE);
const RENOVAR = '/auth/v1/tokenrefresh_token';

test('Sesión mantenida: sin conexión al abrir el área privada no se borra y entra sola al volver', () => con(async (page, { base, server }) => {
  await mantenida(page, base, true); server.falla = () => 'corte'; await page.goto(base + 'acceso.html');
  await page.getByText('No se ha podido conectar.').first().waitFor(); await page.waitForTimeout(1500);
  assert.equal((await guardada(page)).refreshToken, 'viejo'); assert.equal(await page.locator('#login').isVisible(), false);
  server.falla = () => null; await page.locator('#account').waitFor(); assert.equal((await guardada(page)).refreshToken, 'nuevo');
}));

test('Sesión mantenida: con el área privada abierta, un corte al caducar el token no pide entrar', () => con(async (page, { base, server }) => {
  await mantenida(page, base, false); await page.goto(base + 'acceso.html'); await page.locator('#account').waitFor();
  server.falla = () => 'corte'; await page.evaluate(() => { expiry = Date.now() - 1; }); await page.waitForTimeout(2500);
  assert.ok(server.pedidos.includes(RENOVAR)); assert.ok(await guardada(page)); assert.equal(await page.locator('#login').isVisible(), false);
  server.falla = () => null; await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k))?.refreshToken === 'nuevo', CLAVE);
}));

test('Sesión mantenida: si el servidor la rechaza, sí se cierra', () => con(async (page, { base, server }) => {
  await mantenida(page, base, true); server.falla = (r) => (r === RENOVAR ? 400 : null);
  await page.goto(base + 'acceso.html'); await page.locator('#login').waitFor(); assert.equal(await guardada(page), null);
  await mantenida(page, base, true); await page.goto(base + 'grace.html'); await page.waitForFunction((k) => !localStorage.getItem(k), CLAVE);
  await page.waitForFunction(() => document.querySelector('.pcCuenta').innerText === 'Entrar');
}));

test('Sesión mantenida: un 401 se arregla renovando, sin pedir la contraseña', () => con(async (page, { base, server }) => {
  await mantenida(page, base, false); server.falla = (r) => (r.startsWith('/rest/') && !server.pedidos.includes(RENOVAR) ? 401 : null);
  await page.goto(base + 'acceso.html'); await page.locator('#account').waitFor(); assert.equal((await guardada(page)).refreshToken, 'nuevo');
  assert.equal(server.pedidos.filter((x) => x === RENOVAR).length, 1);
}));

test('Sesión mantenida: volver a entrar en otra pestaña no deja esta pidiendo la contraseña', () => con(async (page, { base, c }) => {
  await mantenida(page, base, false); await page.goto(base + 'acceso.html'); await page.locator('#account').waitFor();
  const otra = await c.newPage(); await otra.goto(base + 'grace.html');
  await otra.evaluate(([k, t]) => { const x = JSON.parse(localStorage.getItem(k)); localStorage.removeItem(k); localStorage.setItem(k, JSON.stringify({ ...x, token: t })); }, [CLAVE, jwt('s2')]);
  await page.waitForTimeout(1000); await page.locator('#account').waitFor(); assert.equal(await page.locator('#login').isVisible(), false);
}));

test('Sesión mantenida: el Servicio la renueva con la página abierta', () => con(async (page, { base, server }) => {
  await mantenida(page, base, false); await page.goto(base + 'servicio.html'); await page.waitForSelector('#nav button');
  await page.evaluate((k) => { const r = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify({ ...r, expiry: Date.now() + 1000 })); }, CLAVE);
  // La página tiene en memoria el token de una hora: se adelanta su reloj.
  await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 3590e3; }); await page.evaluate(() => save());
  await page.waitForFunction(() => document.getElementById('servicioEstado').textContent === 'Guardado'); assert.ok(server.pedidos.includes(RENOVAR));
}));

for (const p of ['grace', 'acceso']) {
  const abrir = async (page, base) => { await page.goto(base + p + '.html'); if (p === 'grace') await page.click('.pcCuenta'); };
  const caja = (page) => (p === 'grace' ? page.locator('.cuentaVentana') : page.locator('#loginForm'));
  const enviar = async (page) => { const f = caja(page); await f.locator('input[autocomplete=username]').fill('ana.perez@example.org'); await f.locator('input[autocomplete=current-password]').fill('buena'); await f.locator('input[type=checkbox]').check(); await f.locator('button[type=submit], button:not([type])').first().click(); };

  test('Entrar en ' + p + ': un corte momentáneo se repite solo, sin enseñar error', () => con(async (page, { base, server }) => {
    let n = 0; server.falla = (r) => (r.endsWith('password') && n++ === 0 ? 'corte' : null);
    await abrir(page, base); await enviar(page); await page.locator('.pcCuenta.dentro').waitFor(); assert.equal((await guardada(page)).refreshToken, 'nuevo');
  }));

  test('Entrar en ' + p + ': con el reloj del equipo mal la sesión dura lo mismo', () => con(async (page, { base, server }) => {
    server.desfase = -2 * 3600; await abrir(page, base); await enviar(page); await page.locator('.pcCuenta.dentro').waitFor();
    assert.ok((await guardada(page)).expiry > Date.now() + 3000e3);
  }));

  test('Entrar en ' + p + ': contraseña incorrecta se dice y se vacía; sin conexión se conserva', () => con(async (page, { base, server }) => {
    const valor = () => caja(page).locator('input[autocomplete=current-password]').inputValue();
    server.falla = (r) => (r.endsWith('password') ? 400 : null); await abrir(page, base); await enviar(page); await page.getByText('Usuario o contraseña incorrectos.').waitFor(); assert.equal(await valor(), '');
    server.falla = (r) => (r.endsWith('password') ? 'corte' : null); await enviar(page); await page.getByText('No se ha podido conectar.').waitFor(); assert.equal(await valor(), 'buena'); assert.equal(await guardada(page), null);
  }));
}

test('Entrar: si la contraseña es correcta y falla la comprobación posterior por la conexión, se entra igual', () => con(async (page, { base, server }) => {
  server.falla = (r) => (r === '/rest/v1/profiles' ? 'corte' : null); await page.goto(base + 'grace.html'); await page.click('.pcCuenta');
  await page.getByLabel('Correo electrónico o nombre de usuario').fill('ana.perez@example.org'); await page.getByLabel('Contraseña').fill('buena'); await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.locator('.cuentaVentana').waitFor({ state: 'detached' }); assert.equal(await page.locator('.pcCuenta').innerText(), 'AP'); assert.equal(server.pedidos.filter((x) => x.endsWith('password')).length, 1);
}));
