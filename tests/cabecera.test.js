// Cabecera común: el logotipo siempre a la izquierda (inicio), cuenta y modo oscuro juntos, subtítulo corto.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const PAGINAS = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')).map((f) => [f, fs.readFileSync(path.join(RAIZ, f), 'utf8')])
  .map(([f, t]) => [f, t, /<nav class="pcNav[^"]*".*?<\/nav>/s.exec(t)?.[0]]).filter(([f, , nav]) => nav && f !== 'index.html');

test('Cabecera: misma fila en todas las páginas', () => {
  assert.ok(PAGINAS.length > 80);
  for (const [f, , nav] of PAGINAS) {
    assert.match(nav, /^<nav class="pcNav(?: pcNav--light)?" aria-label="Navegación"><a class="pcHomeLink(?: pcHomeLink--texto)?" href="index\.html"/, f + ': el logotipo va primero');
    assert.match(nav, /<span class="pcAcciones"><\/span><\/nav>$/, f + ': falta .pcAcciones');
    assert.ok(nav.includes('pcHomeLink--texto') !== nav.includes('class="pcBack"'), f + ': o «Inicio» o volver a la sección, no los dos');
    assert.ok(!/class="pcBack" href="index\.html"/.test(nav) && !nav.includes('←'), f);
  }
});

test('Cabecera: subtítulos de una frase corta y sin rótulo de sección ni etiquetas', () => {
  for (const [f, t] of PAGINAS) {
    const cab = /<header\b.*?<\/header>/s.exec(t)?.[0] || '';
    for (const [, p] of cab.matchAll(/<\/h1>\s*<p\b[^>]*>(.*?)<\/p>/gs)) if (!cab.includes('id="profileLabel"')) assert.ok(p.replace(/<[^>]+>/g, '').length <= 55, f + ': ' + p);
    assert.ok(!/class="(?:chips|pills|pillrow|leadrow)"/.test(cab), f + ': sin etiquetas en la cabecera');
    assert.ok(!/class="brand">\s*(?:CALCULADORAS|FARMACOLOGÍA)/.test(cab), f);
  }
});

for (const [nombre, viewport] of [['móvil', { width: 360, height: 740 }], ['ordenador', { width: 1280, height: 800 }]]) test('Cabecera: cuenta y modo oscuro juntos a la derecha, en el ' + nombre, async () => {
  for (const p of ['imc.html', 'editor_analiticas.html', 'vademecum.html']) {
    const c = await abrir(p, { viewport });
    const r = await c.page.evaluate(() => { const x = (s) => document.querySelector('.pcNav ' + s).getBoundingClientRect(); return { logo: x('.pcHomeLink').left, h1: document.querySelector('h1').getBoundingClientRect().left, cuenta: x('.pcAcciones>.pcCuenta').right, tema: x('.pcAcciones>.pcTema').left, abajo: document.querySelector('header').getBoundingClientRect().bottom, main: document.querySelector('main').getBoundingClientRect().top }; });
    assert.ok(Math.abs(r.logo - r.h1) < 12 && Math.abs(r.cuenta - r.tema) < 2, p + JSON.stringify(r));
    assert.ok(r.main >= r.abajo - 1, p + ': el contenido no se monta sobre la cabecera');
    await c.cerrar();
  }
});

test('Cabecera: sin iconos junto al título', () => {
  for (const [f, t, nav] of PAGINAS) assert.ok(!/<svg|<img|pcIc/.test((/<header\b.*?<\/header>/s.exec(t)?.[0] || '').replace(nav, '')), f);
});

// Con versiones distintas, una página guardada en el dispositivo podía usar un índice antiguo y quedarse sin estrella.
test('Estrella de favoritos: mismo índice en todas las páginas y visible en Terapia inhalada', async () => {
  for (const g of ['portal_registry_v70', 'portal_preferences_v70']) assert.equal(new Set(PAGINAS.flatMap(([, t]) => t.match(new RegExp(g + '\\.js\\?v=\\d+', 'g')) || [])).size, 1, g);
  const c = await abrir('terapia_inhalada.html');
  assert.ok(await c.page.locator('header .pcTitulo button').isVisible());
  await c.cerrar();
});
