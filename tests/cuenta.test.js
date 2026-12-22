/* Botón de cuenta de todas las páginas: entrar, menú del área privada y salir (cuenta.js).
 * Servidor simulado: nunca se llama a Supabase desde las pruebas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas.js');
const fs = require('node:fs'), path = require('node:path'), RAIZ = path.resolve(__dirname, '..');
// Todas las páginas menos las que solo redirigen y el registro por invitación.
const PAGINAS = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html') && f !== 'invitacion.html' && !/http-equiv="refresh"/i.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))).map((f) => f.slice(0, -5));
const SECCIONES = ['index', 'calculadoras', 'vademecum', 'analizador_tratamientos', 'editor_analiticas', 'recursos_clinicos', 'formacion', 'documentos', 'ia', 'privacidad', 'grace'];
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt = (dura = 3600) => ['e30', b64({ sub: 'u1', email: 'ana.perez@example.org', session_id: 's1', exp: Math.floor(Date.now() / 1000) + dura }), 'x'].join('.');
const conSesion = (page) => page.addInitScript((t) => { if (!sessionStorage.getItem('puesta')) { sessionStorage.setItem('puesta', '1'); sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: t, expiry: Date.now() + 36e5, idle: Date.now() })); } }, jwt());

async function con(opciones, pasos) {
  const { navegador, base } = navegadorYBase(), c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', viewport: { width: 1200, height: 800 }, ...opciones });
  try {
    c.setDefaultTimeout(8000); const page = await c.newPage(), pedidos = [], errores = [], server = { activa: true, filas: [], permisos: {}, servicio: null };
    page.on('pageerror', (e) => errores.push(e.message)); page.on('console', (m) => { if (/connect-src/.test(m.text())) errores.push(m.text()); });
    await c.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const q = r.request(), u = new URL(q.url()), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      const json = (status, x) => r.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(x) });
      pedidos.push(q.method() + ' ' + u.pathname);
      if (u.pathname === '/auth/v1/token' || u.pathname === '/functions/v1/portal-login') return JSON.parse(q.postData()).password === 'buena' ? json(200, { access_token: jwt(), refresh_token: 'r1', expires_in: 3600 }) : json(400, {});
      if (u.pathname === '/rest/v1/profiles') return json(200, [{ id: 'u1', is_active: server.activa, ...server.permisos }]);
      if (u.pathname === '/rest/v1/rpc/service_role') return json(200, server.servicio);
      if (u.pathname === '/rest/v1/rpc/portal_list_invitations') return json(200, []);
      if (u.pathname === '/auth/v1/user') return json(200, { id: 'u1', email: 'ana.perez@example.org' });
      if (u.pathname === '/rest/v1/photo_inbox') return json(200, server.filas);
      return r.fulfill({ status: 204, headers });
    });
    await pasos(page, { base, pedidos, server }); assert.deepEqual(errores, []);
  } finally { await c.close(); }
}
const entrar = async (page, clave = 'buena', usuario = 'prueba@example.org') => { await page.getByLabel('Correo electrónico o nombre de usuario').fill(usuario); await page.getByLabel('Contraseña').fill(clave); await page.getByRole('button', { name: 'Entrar', exact: true }).click(); };
const guardado = (page) => page.evaluate(() => [sessionStorage.getItem('miportal.session.v67'), localStorage.getItem('miportal.rememberedSession.v72')].map((x) => JSON.parse(x)));

test('Cuenta: todas las páginas tienen el botón y pueden conectar para entrar', () => {
  assert.ok(PAGINAS.length > 80);
  for (const p of PAGINAS) {
    const t = fs.readFileSync(path.join(RAIZ, p + '.html'), 'utf8'), c = /connect-src[^;"]*/.exec(t);
    assert.match(t, /<link rel="stylesheet" href="css\/cuenta\.css\?v=\d+"><script src="cuenta\.js\?v=\d+" defer><\/script>/, p); assert.match(t, /class="pcNav/, p); if (c) assert.match(c[0], /vgshuxqhvyrogjskucnh\.supabase\.co/, p);
  }
});

for (const p of SECCIONES) test('Cuenta: entrar y salir en ' + p + ' sin cambiar de página', () => con({}, async (page, { base, pedidos }) => {
  await page.goto(base + p + '.html'); const b = page.locator('.pcCuenta');
  assert.equal(await b.innerText(), 'Entrar'); await b.click(); await entrar(page);
  await page.locator('.cuentaVentana').waitFor({ state: 'detached' }); assert.equal(await b.innerText(), 'AP'); assert.equal(page.url(), base + p + '.html');
  await b.click(); await page.getByText('ana.perez@example.org').waitFor(); await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  assert.equal(await b.innerText(), 'Entrar'); assert.deepEqual(await guardado(page), [null, null]);
  await page.waitForTimeout(50); assert.ok(pedidos.includes('POST /auth/v1/logout'));
}));

test('Cuenta: el menú solo enseña las partes del área privada a las que da acceso la cuenta', () => con({}, async (page, { base, server }) => {
  await conSesion(page); await page.goto(base + 'index.html');
  const partes = async () => { await page.click('.pcCuenta'); await page.locator('.cuentaCarga').waitFor({ state: 'detached' }); const r = await page.locator('.cuentaParte').evaluateAll((l) => l.map((a) => a.textContent + ' ' + a.getAttribute('href'))); await page.keyboard.press('Escape'); assert.equal(await page.locator('.cuentaMenu').count(), 0); return r; };
  const C = 'Mi cuenta acceso.html?vista=cuenta', D = 'Directorio acceso.html?vista=directorio', S = 'Servicio servicio.html', A = 'Administración acceso.html?vista=administracion';
  assert.deepEqual(await partes(), [C]);
  server.permisos = { can_access_directory: true }; assert.deepEqual(await partes(), [D, C]);
  server.permisos = {}; server.servicio = 'reader'; assert.deepEqual(await partes(), [S, C]);
  server.permisos = { can_edit_directory: true }; server.servicio = null; assert.deepEqual(await partes(), [C]); // editar exige poder consultar
  server.permisos = { is_admin: true }; server.servicio = 'manager'; assert.deepEqual(await partes(), [D, S, A, C]);
  await page.click('.pcCuenta'); await page.mouse.click(300, 600); assert.equal(await page.locator('.cuentaMenu').count(), 0);
}));

test('Cuenta: en el área privada el botón y la página van a la par', () => con({}, async (page, { base }) => {
  await page.goto(base + 'acceso.html'); await page.fill('#email', 'ana.perez@example.org'); await page.fill('#password', 'buena'); await page.locator('#loginForm').getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.locator('.pcCuenta.dentro').waitFor(); await page.locator('#account').waitFor();
  await page.click('.pcCuenta'); await page.locator('.cuentaMenu').getByRole('button', { name: 'Cerrar sesión' }).click(); await page.locator('#login').waitFor(); assert.equal(await page.locator('.pcCuenta').innerText(), 'Entrar');
  await page.click('.pcCuenta'); await entrar({ getByLabel: (n) => page.locator('.cuentaVentana').getByLabel(n), getByRole: (r, o) => page.locator('.cuentaVentana').getByRole(r, o) }); await page.locator('#account').waitFor();
}));

test('Cuenta: «Administración» abre esa pestaña del área privada', () => con({}, async (page, { base, server }) => {
  server.permisos = { can_invite_users: true }; await conSesion(page); await page.goto(base + 'acceso.html?vista=administracion');
  await page.locator('#admin').waitFor(); assert.equal(await page.getAttribute('#tabAdmin', 'aria-pressed'), 'true');
}));

test('Cuenta: la sesión mantenida se renueva sola al abrir el menú', () => con({}, async (page, { base, pedidos }) => {
  await page.addInitScript((t) => localStorage.setItem('miportal.rememberedSession.v72', JSON.stringify({ token: t, expiry: Date.now() - 1000, idle: 0, refreshToken: 'viejo', rememberUntil: Date.now() + 864e5 })), jwt(-1));
  await page.route('**/auth/v1/token?grant_type=refresh_token', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ access_token: jwt(), refresh_token: 'nuevo', expires_in: 3600 }) })));
  await page.goto(base + 'grace.html'); assert.equal(await page.locator('.pcCuenta').innerText(), 'AP'); await page.click('.pcCuenta'); await page.locator('.cuentaCarga').waitFor({ state: 'detached' });
  const [, r] = await guardado(page); assert.equal(r.refreshToken, 'nuevo'); assert.ok(r.expiry > Date.now()); assert.ok(pedidos.includes('GET /rest/v1/profiles'));
}));

test('Cuenta: si la página está guardando cambios, no cierra la sesión', () => con({}, async (page, { base }) => {
  await conSesion(page); await page.goto(base + 'grace.html'); await page.evaluate(() => document.addEventListener('pc-salir', (e) => e.preventDefault()));
  await page.click('.pcCuenta'); await page.getByRole('button', { name: 'Cerrar sesión' }).click(); await page.getByText('Se están guardando cambios.').waitFor(); assert.ok((await guardado(page))[0]);
}));

test('Portada: el botón de cuenta y el de modo oscuro están a la misma altura que en las demás páginas', () => con({}, async (page, { base }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 }); const y = [];
    for (const p of ['index', 'grace']) { await page.goto(base + p + '.html'); y.push(await page.evaluate(() => ['.pcCuenta', '.pcTema'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.top + r.height / 2, r.right]; }))); }
    for (const i of [0, 1]) { assert.ok(Math.abs(y[0][i][0] - y[1][i][0]) < 14, JSON.stringify(y)); assert.ok(Math.abs(y[0][i][1] - y[1][i][1]) < 75, JSON.stringify(y)); }
  }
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
  await page.goto(base + 'vademecum.html'); assert.equal(await page.locator('.pcCuenta').innerText(), 'AP');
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
    const r = await page.evaluate(() => { const c = [...document.querySelector('.pcNav').children].map((x) => x.getBoundingClientRect()); return { fuera: c.some((x) => x.right > innerWidth || x.left < 0), pisan: c.some((x, i) => i && x.left < c[i - 1].right - 1) }; });
    assert.ok(!r.fuera && !r.pisan, p + ' ' + JSON.stringify(r));
    if (process.env.CAPTURA && /editor|tratam/.test(p)) await page.screenshot({ path: process.env.CAPTURA + p + '.png' });
  }
  await page.goto(base + 'analizador_tratamientos.html'); await page.click('#photoButton'); await page.getByText('Para leer fotos hace falta tu cuenta.').waitFor();
  if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA + 'movil.png' });
  await entrar(page); await page.locator('.fotoVentana').waitFor();
}));
