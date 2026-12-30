// Buscador de la portada: encuentra todo el contenido, con siglas, marcas, erratas y sin tildes.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { con } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const ctx = vm.createContext({ document: { getElementById: () => null } });
ctx.window = ctx;
const cargar = (f, fin = '') => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8') + fin, ctx);
for (const f of ['portal_index_v70.js', 'vademecum_sinonimos.js', 'portal_buscador_datos.js', 'portal_buscador.js']) cargar(f);
cargar('vademecum_datos.js');
cargar('antibioticos_datos.js');
cargar('documentos_catalogo_v72.js');
const hrefs = (q) => Array.from(ctx.PCBuscador.buscar(q).resultados, (x) => x.href);

test('cada ficha del vademécum, antibiótico y documento sale al escribir su nombre', () => {
  const faltan = [];
  const mirar = (nombre, href) => { if (!hrefs(nombre).includes(href)) faltan.push(`${nombre} → ${href}`); };
  for (const d of ctx.VADE_DRUGS) mirar(d.name, 'vademecum_clinico.html#' + d.id);
  for (const d of ctx.ANTIBIOTICOS) mirar(d.nombre, 'antibioticos.html?ab=' + d.id);
  for (const d of ctx.PC_DOCUMENTS) mirar(d.title, 'documentos.html?doc=' + d.id);
  assert.deepEqual(faltan, [], 'Si falta una ficha nueva, ejecuta: node tests/construir.js');
});

test('cada calculadora de calculadoras.html y cada página de Formación está en el buscador', () => {
  const calculadoras = [...fs.readFileSync(path.join(RAIZ, 'calculadoras.html'), 'utf8').matchAll(/href:'([A-Za-z0-9_]+\.html)/g)].map((m) => m[1]);
  const formacion = fs.readdirSync(RAIZ).filter((f) => /^formacion.*\.html$/.test(f));
  const enlaces = new Set([...ctx.PC_INDEX.map((x) => x.href), ...hrefs('formacion')].map((h) => h.split(/[?#]/)[0]));
  assert.deepEqual([...new Set([...calculadoras, ...formacion])].filter((f) => !enlaces.has(f)), []);
});

test('no lleva a páginas que no existen ni a fichas retiradas', () => {
  for (const q of ['a', 'escala', 'vademecum', 'calculadoras', 'documentos', 'farmacologia', 'formacion'])
    for (const h of hrefs(q)) assert.ok(fs.existsSync(path.join(RAIZ, h.split(/[?#]/)[0])), h);
  assert.deepEqual(hrefs('andexanet'), []);
  assert.deepEqual(hrefs('lidocaína'), []);
});

// Lo escrito → enlace que tiene que salir el primero (es el que abre Intro).
const PRIMERO = {
  fib4: 'fib4.html', hasbled: 'fa_escalas.html#has-bled', chads: 'fa_escalas.html#cha2ds2-va', wel: 'wells.html',
  TNK: 'vademecum_clinico.html#tenecteplasa', NTG: 'vademecum_clinico.html#solinitrina_fuerte',
  CCP: 'vademecum_clinico.html#prothromplex', norepinefrina: 'vademecum_clinico.html#noradrenalina',
  Eliquis: 'acod.html#apixaban', ACOD: 'acod.html', Sintrom: 'antitromboticos.html', clexane: 'hbpm.html#enoxaparina',
  noradernalina: 'vademecum_clinico.html#noradrenalina', amiodarnoa: 'vademecum_clinico.html#amiodarona',
  meropemen: 'antibioticos.html?ab=meropenem', cefazolina: 'antibioticos.html?ab=cefazolina',
  Septrin: 'antibioticos.html?ab=cotrimoxazol', Zavicefta: 'antibioticos.html?ab=cazavi',
  estatinas: 'equivalencias.html#estatinas', benzodiacepinas: 'equivalencias.html#benzodiazepinas',
  'equivalencia corticoides': 'equivalencias.html#corticoides', EPOC: 'terapia_inhalada.html',
  ANA: 'editor_analiticas.html', 'función renal': 'funcion_renal.html', 'funcion renal': 'funcion_renal.html',
  'codigo infarto': 'documentos.html?doc=' + ctx.PC_DOCUMENTS.find((d) => /^Código Infarto · actualización/.test(d.title)).id,
  insulina: 'pautas_insulina.html', bartel: 'barthel.html', directorio: 'acceso.html?vista=directorio',
};
test('siglas, marcas, erratas y tildes: sale primero lo que se busca', () => {
  for (const [q, esperado] of Object.entries(PRIMERO)) assert.equal(hrefs(q)[0], esperado, q);
});

test('las siglas cortas cuentan solo como palabra entera', () => {
  for (const q of ['IC', 'FA', 'SCA', 'HTA', 'IAM']) {
    const n = hrefs(q).length;
    assert.ok(n > 0 && n < 20, `${q}: ${n} resultados`);
  }
  assert.ok(!hrefs('IC').includes('imc.html'));
});

test('en la página: diccionario al final, Intro abre el primero y Escape borra', async () => {
  await con('index.html', async ({ page }) => {
    const q = page.locator('#globalSearch');
    await q.fill('EPOC');
    const filas = page.locator('#globalResults a.resultItem');
    assert.match(await filas.first().innerText(), /Terapia inhalada/);
    // El enlace al DTME va al final, en otra pestaña y con el término escrito.
    const dtme = page.locator('#dtme a[href^="https://dtme.ranm.es/"]');
    assert.match(await dtme.getAttribute('href'), /=EPOC$/);
    assert.equal(await dtme.getAttribute('target'), '_blank');
    assert.match(await filas.last().innerText(), /EPOC: Enfermedad pulmonar obstructiva crónica/);
    assert.match(await page.locator('#resultCount').innerText(), /^4 resultados/); // terapia inhalada, simulador de VMNI y siglas
    await q.press('Escape');
    assert.equal(await page.locator('#globalResults').isVisible(), false);
    await q.fill('xyzxyz');
    assert.match(await page.locator('#globalResults').innerText(), /Sin coincidencias/);
    await q.fill('cefazolina');
    await q.press('Enter');
    await page.waitForURL(/antibioticos\.html\?ab=cefazolina/);
  });
  await con('diccionario_siglas.html?q=EPOC', async ({ page }) => {
    assert.equal(await page.locator('#q').inputValue(), 'EPOC');
    assert.match(await page.locator('#dtme a').getAttribute('href'), /=EPOC$/);
    assert.match(await page.locator('#results').innerText(), /Enfermedad pulmonar obstructiva crónica/);
  });
});
