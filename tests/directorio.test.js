/* Directorio (acceso.html): filtros compactos y lista de contactos.
 * Servidor simulado y contactos inventados: nunca se llama a Supabase desde las pruebas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas.js');

const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const JWT = ['e30', b64({ sub: 'u1', email: 'prueba@example.org', session_id: 's1', exp: Math.floor(Date.now() / 1000) + 3600 }), 'x'].join('.');
const centro = (id, name, center_type) => ({ id, name, center_type, health_area_id: 'a1', is_archived: false, locality: '', address: '' });
const contacto = (id, hospital_id, service, number) => ({ id, hospital_id, health_area_id: 'a1', is_area_shared: false, service, subtitle: '', number, aliases: '' });
const DATOS = {
  profiles: [{ id: 'u1', is_active: true, can_access_directory: true }],
  user: { id: 'u1', email: 'prueba@example.org' },
  health_areas: [{ id: 'a1', name: 'Área 1' }],
  hospitals: [centro('h1', 'Hospital A', 'hospital'), centro('h2', 'Centro de Salud B', 'primary_care')],
  directory: [contacto('d1', 'h1', 'Farmacia hospitalaria', '00001'), contacto('d2', 'h2', 'Admisión', '00002')],
};

async function con(width, permisos, pasos) {
  const { navegador, base } = navegadorYBase(), c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', viewport: { width, height: 800 } });
  try {
    c.setDefaultTimeout(8000);
    const page = await c.newPage(), errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await c.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      const ruta = new URL(r.request().url()).pathname.split('/').pop();
      const x = ruta === 'profiles' ? [{ ...DATOS.profiles[0], ...permisos }] : DATOS[ruta] || [];
      return r.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(x) });
    });
    await page.addInitScript((t) => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: t, expiry: Date.now() + 36e5, idle: Date.now() })), JWT);
    await page.goto(base + 'acceso.html?vista=directorio');
    await page.locator('.entry').first().waitFor();
    await pasos(page);
    assert.deepEqual(errores, []);
  } finally { await c.close(); }
}
const caja = (l) => l.boundingBox();

test('Directorio: en el ordenador los tres filtros van en una fila y siempre a la vista', () => con(1200, {}, async (page) => {
  const y = await Promise.all(['#area', '#centerType', '#hospital'].map(async (s) => Math.round((await caja(page.locator(s))).y)));
  assert.equal(new Set(y).size, 1, 'alturas: ' + y);
  assert.equal(await page.locator('#toggleFilters').isVisible(), false);
}));

test('Directorio: los contactos no llevan dibujo del centro y el número queda a la derecha del nombre', () => con(1200, {}, async (page) => {
  assert.equal(await page.locator('#entries .center-icon').count(), 0);
  const fila = page.locator('.entry').filter({ hasText: 'Farmacia hospitalaria' });
  assert.equal(await fila.locator('.hospital-name').innerText(), 'Hospital A');
  assert.ok((await caja(fila.locator('.num'))).x > (await caja(fila.locator('strong'))).x);
}));

test('Directorio: en el móvil los filtros se despliegan con un botón que dice lo elegido', () => con(390, {}, async (page) => {
  const boton = page.locator('#toggleFilters');
  assert.equal(await boton.innerText(), 'Área, tipo y centro');
  assert.equal(await page.locator('#area').isVisible(), false);
  await boton.click();
  assert.equal(await boton.getAttribute('aria-expanded'), 'true');
  await page.locator('#centerType').selectOption('hospital');
  await page.waitForFunction(() => document.querySelector('#filtersSummary').textContent === 'Hospitales');
  await boton.click();
  assert.equal(await page.locator('#area').isVisible(), false);
  await page.locator('#resetFilters').click();
  await page.waitForFunction(() => document.querySelector('#filtersSummary').textContent === 'Área, tipo y centro');
}));

for (const [quien, permisos, misma] of [['quien consulta', {}, true], ['un administrador', { is_admin: true }, false]]) {
  test('Directorio: en el móvil la fila cabe para ' + quien, () => con(390, permisos, async (page) => {
    // Las dos medidas a la vez: para un administrador la lista se vuelve a dibujar cuando llegan sus datos.
    const { num, acc } = await page.evaluate(() => {
      const fila = document.querySelector('.entry'), medir = (s) => fila.querySelector(s).getBoundingClientRect().toJSON();
      return { num: medir('.num'), acc: medir('.entry-actions') };
    });
    assert.equal(acc.y < num.y + num.height, misma);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }));
}

test('Directorio: los contactos salen sin esperar a lo de Mi cuenta y Administración', () => con(1200, { is_admin: true }, async (page) => {
  let soltar; const espera = new Promise((ok) => { soltar = ok; });
  await page.route(/directory_reports|directory_history|portal_usernames|manage_portal_users|portal_list_invitations|directory_audit_meta|service_state/, async (r) => { await espera; await r.fallback(); });
  await page.reload(); assert.equal(await page.locator('#login').isVisible(), false);
  await page.getByText('Farmacia hospitalaria').waitFor(); assert.equal(await page.locator('#status').textContent(), '');
  soltar(); await page.locator('#users input[type=search]').waitFor({ state: 'attached' }); assert.equal(await page.locator('#directory').isVisible(), true);
}));

test('Directorio: sin permiso no se enseña aunque el servidor conteste', () => con(1200, {}, async (page) => {
  await page.route('**/rest/v1/profiles*', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify([{ id: 'u1', is_active: true }]) })));
  await page.reload(); await page.locator('#accountPanel').waitFor(); assert.equal(await page.locator('#directory').isVisible(), false); assert.equal(await page.locator('.entry').count(), 0);
}));

test('Directorio: si la sesión ya no vale vuelve a pedir entrar', () => con(1200, {}, async (page) => {
  await page.route('**/rest/v1/**', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, body: '{}' })));
  await page.reload(); await page.locator('#login').waitFor(); assert.equal(await page.locator('#status').textContent(), 'Sesión no válida o caducada.');
}));

test('Directorio: salir de la página a media carga o quedarse sin conexión no cierra la sesión', () => con(1200, { is_admin: true }, async (page) => {
  const sesion = () => page.evaluate(() => !!sessionStorage.getItem('miportal.session.v67'));
  await page.route(/rest\/v1\/directory\?/, (r) => r.abort()); await page.reload();
  await page.getByText('No se ha podido conectar.').waitFor(); assert.equal(await sesion(), true); assert.equal(await page.locator('#login').isVisible(), false);
}));
