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
    if (u.includes('rpc/service_role')) return r.fulfill({ status: 200, contentType: 'application/json', body: '"manager"' });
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
