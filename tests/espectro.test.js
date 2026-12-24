'use strict';
// Espectro de antimicrobianos (espectro.html + espectro.js + espectro_datos.js).
// Comprueba que la tabla es completa y no contradice el «cubre / no cubre» de las fichas, y la página.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const M = require('../espectro.js');
const { con } = require('./ayudas');

global.window = global.window || {};
require(path.join(__dirname, '..', 'antibioticos_datos.js'));
require(path.join(__dirname, '..', 'espectro_datos.js'));
const D = global.window.ANTIBIOTICOS, E = global.window.ESPECTRO;

test('Espectro: cada ficha tiene una sola fila, con un valor por columna', () => {
  const ids = Object.values(E).flatMap((t) => Object.keys(t.filas));
  assert.deepEqual([...ids].sort(), D.filter((a) => a.familia !== 'Antivirales').map((a) => a.id).sort());
  for (const t of Object.values(E)) {
    const cols = M.columnas(t);
    assert.deepEqual(t.secciones.flatMap((x) => x[2]).sort(), Object.keys(t.filas).sort(), 'cada fila está en una sección, una sola vez');
    for (const [id, f] of Object.entries(t.filas)) {
      assert.match(f[0], /^[012 ]+$/, id);
      assert.deepEqual(f[0].split(' ').map((x) => x.length), t.grupos.map((g) => g.cols.length), id + ': columnas por grupo');
      assert.ok(M.valores(f).some((v) => v), id + ': no cubre nada');
      assert.equal(M.valores(f).length, cols.length);
    }
  }
});

// Cómo se nombra cada columna en las fichas.
const NOMBRES = {
  faecium: /E(\.|nterococcus) faecium|Enterococcus( \(|$|, también)/, sarm: /SARM/, sasm: /sensibles? a meticilina|^S\. aureus(,| \(|$)/,
  strep: /[Ee]streptococos/, faecalis: /faecalis|Enterococcus( \(|$|, también)/, hi: /H\. influenzae/, entero: /^Enterobacterias( \(|$| sin BLEE| sensibles| y Pseudo)|^E\. coli/,
  ampc: /AmpC/, blee: /BLEE/, carba: /carbapenemasa|KPC/i, pseudo: /Pseudomonas/, acine: /Acinetobacter/, boca: /Anaerobios (de (la )?boca)|^Anaerobios$/, frag: /B\. fragilis|^Anaerobios$/,
  cdiff: /difficile/, atip: /^Atípicos/, albicans: /^Candida( albicans|,| \(|$)/, tropicalis: /tropicalis|^Candida(,| \(|$)/, parapsilosis: /parapsilosis|^Candida(,| \(|$)/, krusei: /krusei/, glabrata: /glabrata/, auris: /auris/,
  crypto: /Cryptococcus/, fumigatus: /^Aspergillus( \(|$| y)/, terreus: /terreus/, muco: /[Mm]ucorales/, fusa: /Fusarium/, histo: /dimórficos|Histoplasma/, blasto: /dimórficos|Blastomyces/, cocci: /dimórficos|Coccidioides/
};
// La ficha nombra el grupo, pero la frase no habla de cobertura útil de esa columna.
const EXCEPCIONES = new Set(['aztreonam/blee', 'clindamicina/frag', 'clindamicina/cdiff', 'penicilinag/cdiff']);
const SIN = /sin BLEE ni AmpC|sin carbapenemasa|no frente a BLEE|sin ganancia/g;
const MATIZ = /\(|:|resistentes? a |^Bacteriemia|^Infecciones/;

test('Espectro: no contradice «cubre» ni «no cubre» de las fichas', () => {
  const fallos = [];
  for (const t of Object.values(E)) for (const [i, c] of M.columnas(t).entries()) {
    const re = NOMBRES[c.id]; if (!re) { assert.equal(c.id, 'erv', 'columna sin nombre para comprobar: ' + c.id); continue; }
    for (const a of D.filter((x) => t.filas[x.id])) {
      if (EXCEPCIONES.has(a.id + '/' + c.id)) continue;
      const v = M.valores(t.filas[a.id])[i];
      const si = a.cubre.filter((x) => re.test(x.replace(SIN, 'sin BLEE').replace(/ sin BLEE.*$/, c.id === 'entero' ? ' sin BLEE' : '')));
      const no = a.noCubre.filter((x) => re.test(x));
      if (si.length && !v) fallos.push(`${a.id}/${c.id}: la ficha lo cubre (${si[0]}) y la tabla no`);
      if (no.length && !si.length && v === 2) fallos.push(`${a.id}/${c.id}: la ficha no lo cubre (${no[0]}) y la tabla sí`);
      if (no.some((x) => !MATIZ.test(x)) && !si.length && v) fallos.push(`${a.id}/${c.id}: la ficha no lo cubre, sin matices (${no[0]})`);
    }
  }
  assert.deepEqual(fallos, []);
});

test('Espectro: barras y filtro por microorganismo', () => {
  const b = E.bacterias, cols = M.columnas(b);
  const t = M.tramos(cols, M.valores(b.filas.amoxiclav));
  const i = (id) => cols.findIndex((c) => c.id === id);
  assert.deepEqual(t[i('sasm')], { v: 2, ini: true, fin: false });
  assert.deepEqual(t[i('faecalis')], { v: 2, ini: false, fin: true }, 'la barra se corta al cambiar de grupo');
  assert.deepEqual(t[i('pseudo')], { v: 0 });
  const p = M.filas(b, D, { col: 'pseudo' });
  assert.ok(p.every((x, k) => x.vals[i('pseudo')] && (!k || p[k - 1].vals[i('pseudo')] >= x.vals[i('pseudo')])));
  assert.ok(p.some((x) => x.ficha.id === 'cefepima') && !p.some((x) => x.ficha.id === 'ertapenem'));
});

for (const [nombre, opciones] of [['escritorio', { viewport: { width: 1280, height: 900 } }], ['móvil', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }]]) {
  test('Espectro: la página funciona en ' + nombre, async () => {
    await con('espectro.html', async (c) => {
      const p = c.page;
      assert.equal(await p.locator('tr.f').count(), Object.keys(E.bacterias.filas).length);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento lateral');
      await p.click('tr[data-id=meropenem] button');
      assert.equal(await p.getAttribute('#det-meropenem .abrir', 'href'), 'antibioticos.html?ab=meropenem');
      assert.equal(await p.getAttribute('tr[data-id=meropenem] button', 'aria-expanded'), 'true');
      await p.selectOption('#micro', 'sarm');
      assert.deepEqual(await p.locator('tr.fam').allInnerTexts(), ['Lo cubren', 'Cobertura variable']);
      assert.equal(await p.locator('tr[data-id=meropenem]').count(), 0);
      await p.click('[data-col=sarm]');
      assert.equal(await p.inputValue('#micro'), '');
      await p.fill('#q', 'caspo');
      assert.equal(await p.isChecked('input[value=hongos]'), true);
      assert.equal(await p.locator('tr.f').count(), 1);
      assert.deepEqual(c.errores, []);
    }, opciones);
  });
}

test('Espectro: enlace desde la ficha y apertura directa de una fila', async () => {
  await con('antibioticos.html?ab=fluconazol', async (c) => {
    await c.page.click('.espT');
    await c.page.waitForURL(/espectro\.html\?ab=fluconazol/);
    assert.equal(await c.page.locator('#det-fluconazol').count(), 1);
    assert.deepEqual(c.errores, []);
  });
});
