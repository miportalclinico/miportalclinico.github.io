/* Administración → Gestión de usuarios: perfil de cada cuenta en el organizador del servicio.
 * Servidor simulado y personas inventadas: nunca se llama a Supabase desde las pruebas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { navegadorYBase } = require('./ayudas.js');

const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const JWT = ['e30', b64({ sub: 'u1', email: 'admin@example.org', session_id: 's1', exp: Math.floor(Date.now() / 1000) + 3600 }), 'x'].join('.');
const cuentaDe = (id, email, mas) => ({ id, email, is_active: true, is_admin: false, email_confirmed_at: '2026-01-01', account_status: 'active', ...mas });
const persona = (id, first, surname, mas) => ({ id, first, surname, name: first + ' ' + surname, end: '', email: '', ...mas });

async function abrir({ admin = true, choque = false, ancho = 1100 }, pasos) {
  const { navegador, base } = navegadorYBase(), c = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', viewport: { width: ancho, height: 900 } });
  const estado = { version: 7, data: { g: { intacto: 1 }, people: [persona('p1', 'Ana', 'Uno'), persona('p2', 'Bea', 'Dos', { email: 'Bea@example.org', perfil: 'internista', access: true }), persona('p3', 'Eva', 'Baja', { end: '2020-01-01' })] } };
  const guardados = [], pedidos = [];
  try {
    c.setDefaultTimeout(8000);
    const page = await c.newPage(), errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await c.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      const q = r.request(), url = new URL(q.url()), ruta = url.pathname.split('/').pop();
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
      pedidos.push(ruta);
      let x = [];
      if (ruta === 'profiles') x = [{ id: 'u1', is_active: true, is_admin: admin, can_access_directory: true, can_manage_users: true }];
      if (ruta === 'user') x = { id: 'u1', email: 'admin@example.org' };
      if (ruta === 'service_role') x = 'manager';
      if (ruta === 'manage_portal_users') x = [cuentaDe('u1', 'admin@example.org', { is_admin: true }), cuentaDe('u2', 'ana@example.org'), cuentaDe('u3', 'bea@example.org')];
      if (ruta === 'service_state' && q.method() === 'GET') x = [estado];
      if (ruta === 'service_state' && q.method() === 'PATCH') {
        guardados.push({ filtro: url.searchParams.get('version'), ...JSON.parse(q.postData()) });
        if (!choque) { estado.version += 1; estado.data = guardados.at(-1).data; x = [estado]; }
      }
      return r.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(x) });
    });
    await page.addInitScript((t) => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: t, expiry: Date.now() + 36e5, idle: Date.now() })), JWT);
    await page.goto(base + 'acceso.html?vista=administracion');
    await page.locator('#userManagement > summary').click();
    const usuario = (correo) => page.locator('#users .user').filter({ hasText: correo });
    await usuario('ana@example.org').locator('summary').click();
    await pasos({ page, usuario, guardados, pedidos });
    assert.deepEqual(errores, []);
  } finally { await c.close(); }
}

test('el administrador da el perfil del Servicio desde Gestión de usuarios', () => abrir({}, async ({ page, usuario, guardados }) => {
  const ana = usuario('ana@example.org');
  assert.equal(await ana.getByLabel('Profesional').inputValue(), '');
  assert.doesNotMatch(await ana.getByLabel('Profesional').innerText(), /Baja/, 'sin personas dadas de baja');
  await ana.getByLabel('Profesional').selectOption('p1');
  await ana.getByRole('combobox', { name: 'Perfil', exact: true }).selectOption('coordinador');
  await ana.getByText('Guardar perfil del Servicio').click();
  await page.locator('#status', { hasText: 'Perfil del Servicio actualizado' }).waitFor();
  const g = guardados[0];
  assert.equal(g.filtro, 'eq.7'); // solo si nadie ha guardado entre medias
  assert.deepEqual(g.data.g, { intacto: 1 });
  assert.deepEqual(g.data.people.find((p) => p.id === 'p1'), persona('p1', 'Ana', 'Uno', { email: 'ana@example.org', perfil: 'coordinador', access: true }));
  assert.equal(g.data.people.find((p) => p.id === 'p2').perfil, 'internista', 'no toca a los demás');
}));

test('muestra el perfil que ya tiene la cuenta y permite quitarlo', () => abrir({}, async ({ page, usuario, guardados }) => {
  const bea = usuario('bea@example.org');
  await bea.locator('summary').click();
  assert.equal(await bea.getByLabel('Profesional').inputValue(), 'p2', 'el correo se compara sin mayúsculas');
  assert.equal(await bea.getByRole('combobox', { name: 'Perfil', exact: true }).inputValue(), 'internista');
  await bea.getByRole('combobox', { name: 'Perfil', exact: true }).selectOption('');
  await bea.getByText('Guardar perfil del Servicio').click();
  await page.locator('#status', { hasText: 'Perfil del Servicio actualizado' }).waitFor();
  assert.equal(guardados[0].data.people.find((p) => p.id === 'p2').perfil, '');
}));

test('avisa si falta el profesional o si otra persona ha guardado a la vez', () => abrir({ choque: true }, async ({ page, usuario, guardados }) => {
  const ana = usuario('ana@example.org');
  await ana.getByRole('combobox', { name: 'Perfil', exact: true }).selectOption('jefe');
  await ana.getByText('Guardar perfil del Servicio').click();
  await page.locator('#status', { hasText: 'Elige qué profesional' }).waitFor();
  assert.equal(guardados.length, 0);
  await ana.getByLabel('Profesional').selectOption('p1');
  await ana.getByText('Guardar perfil del Servicio').click();
  await page.locator('#status', { hasText: 'Otra persona acaba de guardar' }).waitFor();
}));

test('quien gestiona usuarios sin ser administrador no ve ni pide los perfiles del Servicio', () => abrir({ admin: false }, async ({ page, pedidos }) => {
  assert.equal(await page.locator('.servicio-perfil').count(), 0);
  assert.ok(!pedidos.includes('service_state'));
}));
