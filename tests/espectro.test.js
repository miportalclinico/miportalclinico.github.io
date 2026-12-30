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
  const fuera = ['fidaxomicina', 'rifaximina'];   // solo actúan en el intestino (decisión de Javier)
  assert.deepEqual([...ids].sort(), D.filter((a) => a.familia !== 'Antivirales' && !fuera.includes(a.id)).map((a) => a.id).sort());
  for (const t of Object.values(E)) {
    const cols = M.columnas(t);
    assert.deepEqual(t.secciones.flatMap((x) => x[1]).sort(), Object.keys(t.filas).sort(), 'cada fila está en una sección, una sola vez');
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
  strep: /[Ee]streptococos/, faecalis: /faecalis|Enterococcus( \(|$|, también)/, hi: /H\. influenzae/, entero: /^Enterobacterias( \(|$| sin BLEE| sensibles| y Pseudo|, también)|^E\. coli/,
  ampc: /AmpC/, blee: /BLEE/, carba: /carbapenemasa|KPC/i, pseudo: /Pseudomonas/, acine: /Acinetobacter/, boca: /Anaerobios (de (la )?boca)|^Anaerobios$/, frag: /B\. fragilis|^Anaerobios$/,
  atip: /^Atípicos/, albicans: /^Candida( albicans|,| \(|$)/, tropicalis: /tropicalis|^Candida(,| \(|$)/, parapsilosis: /parapsilosis|^Candida(,| \(|$)/, krusei: /krusei/, glabrata: /glabrata/, auris: /auris/,
  crypto: /Cryptococcus/, fumigatus: /^Aspergillus( \(|$| y|,)/, terreus: /terreus/, muco: /[Mm]ucorales/, fusa: /Fusarium/, histo: /dimórficos|Histoplasma/, blasto: /dimórficos|Blastomyces/, cocci: /dimórficos|Coccidioides/
};
// La ficha nombra el grupo, pero la frase no habla de cobertura útil de esa columna.
const EXCEPCIONES = new Set(['aztreonam/blee', 'clindamicina/frag']);
// Variable en la tabla porque depende de la especie o de la enzima: la ficha las reparte entre «Cubre» y «No cubre».
const POR_ESPECIES = new Set(['colistina/entero', 'colistina/ampc', 'tigeciclina/entero', 'tigeciclina/ampc', 'nitrofurantoina/entero', 'norfloxacino/entero', 'cazavi/carba']);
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
      const no = a.noCubre.filter((x) => re.test(x)), va = (a.variable || []).filter((x) => re.test(x));
      if (va.length && v !== 1) fallos.push(`${a.id}/${c.id}: la ficha lo da por variable (${va[0]}) y la tabla no`);
      // Variable en la tabla: la ficha lo pone en «Variable», o una parte en «Cubre» y otra en «No cubre».
      if (v === 1 && !va.length && !(si.length && no.length) && !POR_ESPECIES.has(a.id + '/' + c.id)) fallos.push(`${a.id}/${c.id}: variable en la tabla y sin nombrar en «Variable» de la ficha`);
      if (si.length && !v) fallos.push(`${a.id}/${c.id}: la ficha lo cubre (${si[0]}) y la tabla no`);
      if (no.length && !si.length && v === 2) fallos.push(`${a.id}/${c.id}: la ficha no lo cubre (${no[0]}) y la tabla sí`);
      if (no.some((x) => !MATIZ.test(x)) && !si.length && v) fallos.push(`${a.id}/${c.id}: la ficha no lo cubre, sin matices (${no[0]})`);
    }
  }
  assert.deepEqual(fallos, []);
});

test('Espectro: barras y reparto por microorganismo', () => {
  const b = E.bacterias, cols = M.columnas(b);
  const t = M.tramos(cols, M.valores(b.filas.amoxiclav));
  const i = (id) => cols.findIndex((c) => c.id === id);
  assert.deepEqual(t[i('sasm')], { v: 2, ini: true, fin: true });
  assert.deepEqual(t[i('strep')], { v: 2, ini: false, fin: true }, 'la barra se corta al cambiar de grupo');
  assert.equal(M.conjunta([2, 1, 0], [0, 1]), 1);
  assert.equal(M.conjunta([2, 1, 0], [0, 2]), 0);
  assert.deepEqual(t[i('pseudo')], { v: 0 });
  const r = M.reparto(M.filas(b, D), (x) => x.vals[i('pseudo')]);
  assert.ok(r[2].some((x) => x.ficha.id === 'cefepima') && r[1].some((x) => x.ficha.id === 'levofloxacino') && r[0].some((x) => x.ficha.id === 'ertapenem'));
  assert.equal(r[0].length + r[1].length + r[2].length, Object.keys(b.filas).length);
});

for (const [nombre, opciones] of [['escritorio', { viewport: { width: 1280, height: 900 } }], ['móvil', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }]]) {
  const movil = nombre === 'móvil';
  test('Espectro: seleccionar y resaltar en ' + nombre, async () => {
    await con('espectro.html', async (c) => {
      const p = c.page;
      assert.equal(await p.locator('tr.f').count(), Object.keys(E.bacterias.filas).length);
      assert.ok(await p.evaluate((w) => document.documentElement.scrollWidth <= w, opciones.viewport.width), 'la página no se desplaza de lado');
      assert.equal(await p.isVisible('#panel'), false);
      // Fármaco: su fila queda resaltada y el resto apagado; se abre su ficha desde el resumen.
      await p.selectOption('#farmaco', 'meropenem');
      assert.match(await p.innerText('#panel'), /Meropenem[\s\S]*Cubre[\s\S]*BLEE[\s\S]*Variable[\s\S]*Acinetobacter[\s\S]*No cubre[\s\S]*SARM/);
      assert.equal(await p.getAttribute('#panel .abrir', 'href'), 'antibioticos.html?ab=meropenem');
      assert.equal(await p.locator('tr.f.sel').getAttribute('data-id'), 'meropenem');
      assert.equal(await p.locator('tr.f:not(.ap)').count(), 1);
      // Además un microorganismo: se lee el cruce.
      await p.selectOption('#micro', 'sarm');
      assert.match(await p.innerText('#panel'), /Meropenem y S\. aureus resistente a meticilina[\s\S]*No cubre/);
      await p.click('#panel .cerrar');
      assert.equal(await p.locator('.sel, .ap').count(), 0);
      // Microorganismo solo: quedan encendidos los que tienen actividad.
      await p.selectOption('#micro', 'sarm');
      const k = M.columnas(E.bacterias).findIndex((x) => x.id === 'sarm');
      assert.equal(await p.locator('tr.f:not(.ap)').count(), Object.values(E.bacterias.filas).filter((f) => M.valores(f)[k]).length);
      await p.click('#panel [data-fila=linezolid]');
      assert.match(await p.innerText('#panel'), /Linezolid y S\. aureus[\s\S]*Cubre/);
      // Asterisco: activo in vitro con evidencia clínica limitada.
      await p.click('#panel .cerrar');
      await p.selectOption('#micro', 'erv');
      assert.match(await p.innerText('#panel'), /Linezolid[\s\S]*Oritavancina\*|Oritavancina\*[\s\S]*Linezolid/);
      assert.match(await p.innerText('#panel'), /Variable[\s\S]*Tedizolid\*[\s\S]*No equivale a linezolid/);
      // Varios microorganismos: los que cubren todos; si no hay ninguno, los de cada uno.
      await p.click('#panel .cerrar');
      await p.selectOption('#micro', 'blee');
      await p.selectOption('#micro', 'pseudo');
      assert.match(await p.innerText('#panel'), /Opciones que cubren los 2[\s\S]*Cubre[\s\S]*Meropenem/);
      assert.doesNotMatch(await p.innerText('#panel'), /Ertapenem|Por separado/);
      assert.equal(await p.locator('.mi .sel').count(), 2);
      await p.click('#panel [data-fila=meropenem]');
      await p.click('#panel .volver');
      await p.click('#panel [data-quita=blee]');
      await p.selectOption('#micro', 'sarm');
      assert.match(await p.innerText('#panel'), /Ningún fármaco cubre los dos[\s\S]*Pseudomonas[\s\S]*Cefepima[\s\S]*SARM[\s\S]*Linezolid/);
      await p.click('#panel .cerrar');
      await p.selectOption('#micro', 'ampc');
      assert.match(await p.innerText('#panel'), /Riesgo alto: Enterobacter cloacae[\s\S]*Serratia, Morganella y Providencia[\s\S]*evitar ceftriaxona[\s\S]*Ertapenem[\s\S]*cotrimoxazol/);
      await p.click('label:has(input[value=hongos])');
      assert.equal(await p.locator('tr.f').count(), Object.keys(E.hongos.filas).length);
      assert.equal(await p.isVisible('#panel'), false);
      assert.deepEqual(c.errores, []);
    }, opciones);
  });
  test('Espectro: cabecera y nombres fijos en ' + nombre, async () => {
    await con('espectro.html', async (c) => {
      const p = c.page;
      const donde = () => p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); const z = r('#caja'); return { cab: r('.mi [data-c=pseudo]').top - Math.max(z.top, 0), nombre: r('tr[data-id=linezolid] .n').left - z.left, col: r('.mi [data-c=pseudo]').left }; });
      const antes = await donde();
      await p.evaluate((m) => { if (m) document.querySelector('#caja').scrollTo(200, 500); else scrollTo(0, 900); }, movil);
      await p.waitForTimeout(700);
      const luego = await donde();
      assert.ok(luego.cab >= 0 && luego.cab < 60, 'la cabecera sigue a la vista: ' + luego.cab);
      assert.ok(Math.abs(luego.nombre - antes.nombre) < 2, 'los nombres no se mueven');
      if (movil) assert.ok(antes.col - luego.col > 150, 'las columnas se deslizan: ' + JSON.stringify([antes, luego]));
    }, opciones);
  });
}

test('Espectro: enlace desde la ficha y fármaco ya seleccionado', async () => {
  await con('antibioticos.html?ab=fluconazol', async (c) => {
    await c.page.click('.espT');
    await c.page.waitForURL(/espectro\.html\?ab=fluconazol/);
    assert.equal(await c.page.locator('tr.f.sel').getAttribute('data-id'), 'fluconazol');
    assert.deepEqual(c.errores, []);
  });
  // La ficha separa lo variable; sin nada variable no sale el recuadro.
  await con('antibioticos.html?ab=ceftazidima', async (c) => assert.match(await c.page.innerText('.espG .va'), /variable[\s\S]*Acinetobacter/i));
  await con('antibioticos.html?ab=ertapenem', async (c) => { await c.page.waitForSelector('.espG'); assert.equal(await c.page.locator('.espG .va').count(), 0); });
  // Sin fila en la tabla, la ficha no enlaza.
  await con('antibioticos.html?ab=rifaximina', async (c) => { await c.page.waitForSelector('.espG', { state: 'attached' }); assert.equal(await c.page.locator('.espT').count(), 0); });
});
