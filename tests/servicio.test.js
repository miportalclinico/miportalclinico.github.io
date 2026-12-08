// Organización del servicio (área privada): sin datos personales en el código y conectada a Supabase.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { navegadorYBase } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(RAIZ, 'servicio_app.js'), 'utf8');

test('el código del organizador no lleva profesionales ni guarda en el navegador', () => {
  assert.match(app, /function seed\(\)\{let p=\[\];/, 'la lista inicial de profesionales debe estar vacía');
  assert.match(app, /const surnameSeed=\[\];/);
  assert.doesNotMatch(app, /localStorage|sessionStorage/, 'los datos del servicio solo se guardan en Supabase');
  const motivos = app.match(/reasons33=(\[\[.*?\]\])/)[1];
  assert.doesNotMatch(motivos, /BL|Médico|LS|Baja|sindical/, 'sin motivos de ausencia de salud o sindicales');
});

test('sin sesión pide entrar en el área privada y con sesión carga la planilla de Supabase', async () => {
  const { navegador, base } = await navegadorYBase();
  const pagina = await navegador.newPage();
  const escrituras = [];
  await pagina.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
    const u = r.request().url();
    if (u.includes('rpc/service_me')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"rol":"manager","persona":null}' });
    if (u.includes('service_published')) return r.fulfill({ status: 201, body: '' });
    if (u.includes('service_state') && r.request().method() === 'GET') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    if (u.includes('service_state')) { escrituras.push(r.request().method()); return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify([{ id: 'main', version: 1 }]) }); }
    return r.fulfill({ status: 404, body: '{}' });
  });
  await pagina.goto(base + 'servicio.html');
  await pagina.waitForSelector('#servicioGate h2:text("Inicia sesión")');
  await pagina.evaluate(() => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: 'a.b.c', expiry: Date.now() + 3600e3, idle: Date.now() })));
  await pagina.reload();
  await pagina.waitForSelector('#nav button');
  assert.equal(await pagina.locator('#servicioGate').isHidden(), true);
  assert.equal(await pagina.locator('#role12').isVisible(), false, 'el selector de perfil de prueba no se muestra');
  await pagina.evaluate(() => { S.people.push({ id: 'x1', name: 'Persona Prueba', first: 'Persona', surname: 'Prueba', service: 'Medicina Interna', center: 'HME', g: true, b: true, p: true }); save(); });
  await pagina.waitForFunction(() => document.getElementById('servicioEstado').textContent === 'Guardado');
  assert.deepEqual(escrituras, ['POST']);
  await pagina.close();
});

// Datos inventados para probar los perfiles (nunca nombres reales).
function personasDePrueba() {
  return ['Ana Uno', 'Bea Dos', 'Carlos Tres', 'Dani Cuatro'].map((n, i) => ({ id: 'p' + i, name: n, first: n.split(' ')[0], surname: n.split(' ')[1], short: n.split(' ')[1], service: 'Medicina Interna', center: 'HME', cat: 'FEA', g: true, b: true, p: true, pref: 'dif', start: '2020-01-01', end: '', email: 'p' + i + '@ejemplo.es', perfil: i ? 'internista' : 'jefe', access: true }));
}
// Estado completo creado por la propia app (con todas sus estructuras) y cuatro personas inventadas.
async function estadoDePrueba(navegador, base) {
  const { pagina } = await abrirComo(navegador, base, { rol: 'manager', datos: null });
  const S = await pagina.evaluate((gente) => { S.people = gente; return JSON.parse(JSON.stringify(S)); }, personasDePrueba());
  await pagina.close();
  return S;
}
async function abrirComo(navegador, base, { rol, persona, datos, prefs = [] }) {
  const pagina = await navegador.newPage();
  const peticiones = [];
  await pagina.route('https://vgshuxqhvyrogjskucnh.supabase.co/**', (r) => {
    const u = r.request().url(), m = r.request().method();
    peticiones.push({ m, u: u.replace(/^.*\/rest\/v1\//, ''), body: r.request().postData() });
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.includes('rpc/service_me')) return J({ rol, persona });
    if (u.includes('rpc/service_my_preferences')) return J(prefs);
    if (u.includes('rpc/service_save_preference')) return r.fulfill({ status: 204, body: '' });
    if (u.includes('service_state') && m === 'GET') return J(datos ? [{ data: datos, version: 1 }] : []);
    if (u.includes('service_published') && m === 'GET') return J([{ data: datos }]);
    if (u.includes('service_personal') && m === 'GET') return J([]);
    if (u.includes('service_state')) return J([{ version: 2 }]);
    return r.fulfill({ status: 201, body: '' });
  });
  await pagina.goto(base + 'servicio.html');
  await pagina.evaluate(() => sessionStorage.setItem('miportal.session.v67', JSON.stringify({ token: 'a.b.c', expiry: Date.now() + 3600e3, idle: Date.now() })));
  await pagina.reload();
  await pagina.waitForFunction(() => typeof window.chooseLocalOwner10 === 'function' && document.querySelector('#nav button'));
  await pagina.waitForTimeout(200);
  return { pagina, peticiones };
}

test('la copia para internistas solo lleva lo publicado y ningún correo ni perfil', async () => {
  const { navegador, base } = await navegadorYBase();
  const { pagina } = await abrirComo(navegador, base, { rol: 'manager', datos: await estadoDePrueba(navegador, base) });
  const r = await pagina.evaluate(() => {
    const ids = S.people.map((x) => x.id);
    for (const d of monthdays('2026-12')) S.g[d] = [ids[0], ids[1], ids[2]];
    snapshotMonth('g', '2026-12');
    for (const d of monthdays('2026-12')) S.g[d] = [ids[3], ids[3], ids[3]];
    for (const d of monthdays('2027-01')) S.g[d] = [ids[3], ids[2], ids[1]];
    S.hist.push({ id: 'h1', t: 'g', d: '2027-01-02', confirmed: false });
    S.preferences106 = [{ id: 'c1', list: ids, answers: { p1: ['o1'] } }];
    S.personal = { p1: { overrides: {}, added: [{ key: 'x' }] } };
    const c = ServicioPublicada(S);
    return { dic: c.g['2026-12-01'], ene: c.g['2027-01-02'], hist: c.hist.length, prefs: c.preferences106.length, personal: Object.keys(c.personal).length, texto: JSON.stringify(c.people) };
  });
  assert.deepEqual(r.dic, ['p0', 'p1', 'p2'], 'guardias publicadas, no el borrador posterior');
  assert.equal(r.ene, undefined, 'sin borradores de meses no publicados');
  assert.equal(r.hist, 0);
  assert.equal(r.prefs, 0);
  assert.equal(r.personal, 0);
  assert.doesNotMatch(r.texto, /@|perfil|access/);
  await pagina.close();
});

test('el jefe asigna correo y perfil en Profesionales', async () => {
  const { navegador, base } = await navegadorYBase();
  const { pagina, peticiones } = await abrirComo(navegador, base, { rol: 'manager', datos: await estadoDePrueba(navegador, base) });
  await pagina.evaluate(() => peopleModal('p2'));
  assert.equal(await pagina.locator('#pperfil').inputValue(), 'internista');
  await pagina.fill('#pemail', 'nuevo@ejemplo.es');
  await pagina.selectOption('#pperfil', 'coordinador');
  await pagina.evaluate(() => savePerson('p2'));
  await pagina.waitForFunction(() => document.getElementById('servicioEstado').textContent === 'Guardado');
  const p = await pagina.evaluate(() => person('p2'));
  assert.equal(p.email, 'nuevo@ejemplo.es');
  assert.equal(p.perfil, 'coordinador');
  const patch = peticiones.find((x) => x.m === 'PATCH');
  assert.match(patch.body, /nuevo@ejemplo\.es/);
  assert.ok(peticiones.some((x) => x.m === 'POST' && x.u.startsWith('service_published')), 'actualiza la copia publicada');
  await pagina.close();
});

test('el internista ve lo publicado, su calendario, el sorteador personal y sus preferencias', async () => {
  const { navegador, base } = await navegadorYBase();
  const conv = { id: 'c1', title: 'Verano', mode: 'rank', list: ['p1'], options: [{ id: 'o1', label: 'Julio' }, { id: 'o2', label: 'Agosto' }], answers: {}, none: [], grants: {}, closed: false, ranks107: {}, levels107: 2, limits107: [1, 1], publications107: [] };
  const { pagina, peticiones } = await abrirComo(navegador, base, { rol: 'reader', persona: 'p1', datos: await estadoDePrueba(navegador, base), prefs: [conv] });
  assert.ok(peticiones.some((x) => x.u.startsWith('service_published')), 'lee la copia publicada');
  assert.ok(!peticiones.some((x) => x.u.startsWith('service_state')), 'no pide la planilla con borradores');
  assert.equal(await pagina.evaluate(() => self), 'p1');
  const nav = await pagina.evaluate(() => [...document.querySelectorAll('#nav button')].map((b) => b.textContent.trim() || b.title));
  assert.ok(nav.includes('Otras herramientas'));
  assert.ok(!nav.includes('Configuración'));
  await pagina.evaluate(() => go('my'));
  assert.equal(await pagina.locator('.personal-owner10 select').count(), 0, 'no puede abrir el calendario de otros');
  await pagina.evaluate(() => toolsMenu33());
  assert.match(await pagina.locator('#mb').innerText(), /Sorteador[\s\S]*Reparto de preferencias/);
  await pagina.evaluate(() => { closeModal(); go('draw'); });
  await pagina.fill('#drawreason', 'Prueba');
  await pagina.click('text=Realizar sorteo');
  await pagina.waitForFunction(() => document.getElementById('servicioEstado').textContent === 'Guardado');
  const personal = peticiones.find((x) => x.m === 'POST' && x.u.startsWith('service_personal'));
  assert.match(personal.body, /"draws":\[\{/, 'el sorteo va a su historial personal');
  assert.ok(!peticiones.some((x) => ['PATCH', 'POST'].includes(x.m) && x.u.startsWith('service_state')), 'nunca escribe la planilla del servicio');
  await pagina.evaluate(() => go('preferencias'));
  assert.doesNotMatch(await pagina.locator('#content').innerText(), /Gestionar preferencias|Nueva convocatoria/);
  await pagina.evaluate(async () => { prefPersonalSet107('o2', 1); await prefPersonalSave107(); });
  const pref = peticiones.find((x) => x.u.startsWith('rpc/service_save_preference'));
  assert.deepEqual(JSON.parse(pref.body), { conv: 'c1', ranks: { o2: 1 } });
  await pagina.close();
});
