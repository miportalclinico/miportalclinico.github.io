'use strict';
// ACOD (acod.html + acod.js): dosis, ajustes, interacciones y cambios.
// Casos de las fichas técnicas de la AEMPS (CIMA, apartados 4.2 a 4.6), revisadas el 22/12/2026.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../acod.js');
const { con } = require('./ayudas');

const base = { ind: 'fa', renal: 'alto', edad: 'e0', peso: 'p1', creat: 'c0' };
const calc = (x) => A.calcular({ ...base, ...x });
const dosis = (r) => Object.values(r).map((t) => (t.pauta ? t.dosis : t.estado));

test('ACOD: fibrilación auricular según el aclaramiento', () => {
  assert.deepEqual(dosis(calc({})), ['5 mg', '20 mg', '60 mg', '150 mg']);
  assert.deepEqual(dosis(calc({ renal: 'medio' })), ['5 mg', '15 mg', '30 mg', '150 mg']);
  assert.match(calc({ renal: 'medio' }).dab.alternativa, /110 mg/);
  assert.deepEqual(dosis(calc({ renal: 'bajo' })), ['2,5 mg', '15 mg', '30 mg', 'no']);
  assert.deepEqual(dosis(calc({ renal: 'min' })), ['no', 'no', 'no', 'no']);
});

test('ACOD: criterios de reducción', () => {
  assert.equal(calc({ edad: 'e80' }).api.dosis, '5 mg');                    // un solo criterio
  assert.equal(calc({ edad: 'e80', peso: 'p0' }).api.dosis, '2,5 mg');      // dos de tres
  assert.equal(calc({ peso: 'p0', creat: 'c1' }).api.dosis, '2,5 mg');
  assert.equal(calc({ edad: 'e80', peso: '', creat: '' }).api.estado, 'falta');
  assert.equal(calc({ peso: 'p0' }).edo.dosis, '30 mg');
  assert.equal(calc({ peso: 'p0' }).riv.dosis, '20 mg');
  assert.equal(calc({ edad: 'e80' }).dab.dosis, '110 mg');
  assert.equal(calc({ edad: 'e75' }).dab.estado, 'valorar');
  // En TVP/TEP apixabán no se reduce por edad, peso ni creatinina
  assert.match(calc({ ind: 'tx', edad: 'e80', peso: 'p0', creat: 'c1' }).api.pauta, /10 mg .* 7 días; después 5 mg/);
});

test('ACOD: TVP/TEP, prevención prolongada y prótesis', () => {
  const t = calc({ ind: 'tx', renal: 'medio' });
  assert.match(t.riv.pauta, /15 mg VO cada 12 h con comida durante 21 días; después 20 mg/);
  assert.match(t.riv.alternativa, /día 22 valorar 15 mg/);
  assert.match(t.edo.pauta, /≥5 días de heparina: edoxabán 30 mg/);
  assert.deepEqual(dosis(calc({ ind: 'ext' })), ['2,5 mg', '10 mg', '60 mg', '150 mg']);
  assert.deepEqual(dosis(calc({ ind: 'px' })), ['2,5 mg', '10 mg', 'no', '220 mg']);
  const v = calc({ ind: 'px', renal: 'medio', asoc: ['vera'] }).dab;
  assert.equal(v.dosis, '150 mg');
  assert.match(v.alternativa, /75 mg cada 24 h/);
  assert.equal(calc({ ind: 'px', asoc: ['amio'] }).dab.dosis, '150 mg');
  assert.equal(calc({ asoc: ['amio'] }).dab.dosis, '150 mg');               // en FA amiodarona no reduce
});

test('ACOD: interacciones y situaciones que los descartan', () => {
  assert.deepEqual(dosis(calc({ asoc: ['keto'] })), ['no', 'no', '30 mg', 'no']);
  assert.deepEqual(dosis(calc({ asoc: ['drone'] })), ['5 mg', 'no', '30 mg', 'no']);
  assert.deepEqual(dosis(calc({ asoc: ['vera'] })), ['5 mg', '20 mg', '60 mg', '110 mg']);
  assert.equal(calc({ asoc: ['induc'] }).api.estado, 'aviso');
  assert.equal(calc({ ind: 'tx', asoc: ['induc'] }).api.estado, 'no');
  for (const s of ['valv', 'saf', 'emb', 'childc']) assert.deepEqual(dosis(calc({ situa: [s] })), ['no', 'no', 'no', 'no']);
  assert.deepEqual(dosis(calc({ situa: ['childb'] })), ['5 mg', 'no', '60 mg', 'no']);
});

test('ACOD: las tablas coinciden con el cálculo', () => {
  const KS = Object.keys(A.FARMACOS), txt = (c) => (Array.isArray(c) ? c[0] : c);
  for (const [ind, tabla] of [['tx', A.ETV_SITUA], ['fa', A.FA_SITUA]]) for (const [, filas] of tabla) for (const f of filas.filter((x) => x.caso)) {
    const r = calc({ ind, ...f.caso });
    KS.forEach((k, i) => {
      const t = txt(f.c[i]), m = t.match(/^([\d,]+ mg)\/(\d+ h)/), d = r[k];
      assert.equal(!m, d.estado === 'no', f.f + ' ' + k);
      if (m) assert.match(d.pauta, new RegExp(m[1] + '( VO)? cada ' + m[2]), f.f + ' ' + k);
      assert.equal(/valorar/.test(t), d.alternativa !== '', f.f + ' ' + k);
    });
  }
});

test('ACOD: criterios de reducción en fibrilación auricular y comparativa', () => {
  const KS = Object.keys(A.FARMACOS), txt = (c) => (Array.isArray(c) ? c[0] : c), fila = (t, n) => t.find((f) => f[0] === n).slice(1).map(txt);
  const pauta = (k, x) => calc(x)[k].pauta.replace(/^\S+ ([\d,]+ mg) VO cada (\d+ h).*/, '$1/$2');
  KS.forEach((k, i) => assert.equal(pauta(k, {}), fila(A.FA_CRITERIOS, 'Dosis habitual')[i], k));
  const reducen = { api: [{ edad: 'e80', peso: 'p0' }, { edad: 'e80', creat: 'c1' }, { peso: 'p0', creat: 'c1' }, { renal: 'bajo' }], riv: [{ renal: 'medio' }, { renal: 'bajo' }],
    edo: [{ renal: 'medio' }, { renal: 'bajo' }, { peso: 'p0' }, ...['ciclo', 'drone', 'eri', 'keto'].map((x) => ({ asoc: [x] }))], dab: [{ edad: 'e80' }, { asoc: ['vera'] }] };
  KS.forEach((k, i) => reducen[k].forEach((x) => assert.equal(pauta(k, x), fila(A.FA_CRITERIOS, 'Dosis reducida')[i], k + JSON.stringify(x))));
  for (const x of [{ edad: 'e75' }, { renal: 'medio' }, { situa: ['sang'] }]) assert.equal(calc(x).dab.estado, 'valorar');
  for (const t of [A.FA_CRITERIOS, A.COMPARATIVA, A.SANGRADO]) for (const f of t) assert.equal(f.length, 5, f[0]);
  KS.forEach((k, i) => assert.ok(A.cambios(k).a[0][1].includes(fila(A.COMPARATIVA, 'Pasar desde acenocumarol o warfarina')[i].replace('Con INR ', '')), k));
  assert.match(fila(A.SANGRADO, 'Antídoto específico')[3], /Idarucizumab 5 g/);
});

test('ACOD: tramos de Cockcroft-Gault y cambios', () => {
  assert.equal(A.tramos(80, 60, 1.5, 50).renal, 'medio');
  assert.deepEqual(A.tramos(80, 60, 1.5, 29.9), { edad: 'e80', peso: 'p0', creat: 'c1', renal: 'bajo' });
  assert.equal(A.tramos(79, 61, 1.4, 50.1).renal, 'alto');
  assert.match(A.cambios('edo').a[2][1], /4 h/);
  assert.match(A.cambios('dab').de[1][1], /12 h/);
  assert.match(A.cambios('riv').a[0][1], /≤3 .*≤2,5/);
});

test('ACOD: página', async () => {
  await con('acod.html', async (c) => {
    const p = c.page, clic = (n, v) => p.click(`label:has(input[name=${n}][value=${v}])`);
    await clic('ind', 'fa');
    await p.click('#cg summary');
    await p.fill('#edad', '82'); await p.fill('#peso', '58'); await p.fill('#creat', '1.3');
    await clic('sexo', 'f');
    assert.match(await p.locator('#cgres').innerText(), /30,5/);
    assert.match(await p.locator('[data-k=api]').innerText(), /2,5 mg/);
    await clic('ind', 'px');
    assert.equal(await p.locator('#c-peso').isVisible(), false);
    assert.match(await p.locator('[data-k=edo]').innerText(), /Sin indicación/);
    await p.click('#reset');
    assert.equal(await p.locator('#tarjetas article').count(), 0);
    await clic('vista', 'tablas');
    assert.equal(await p.locator('#vistaCalc').isVisible(), false);
    assert.equal(await p.locator('#tablas .tabla.grupos').count(), 4);
    // Los nombres de los fármacos siguen a la vista al bajar por una tabla alta
    const cab = await p.evaluate(() => {
      const t = document.querySelectorAll('#tablas .tabla.grupos')[1], r = t.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + r.height / 2, behavior: 'instant' });
      return t.querySelector('thead th').getBoundingClientRect().top;
    });
    assert.ok(Math.abs(cab) <= 2, 'cabecera fija: ' + cab);
    await clic('vista', 'cambios');
    await clic('cambio', 'dab');
    assert.match(await p.locator('#cambios').innerText(), /3 días antes/);
    assert.deepEqual(c.errores, []);
  });
});

test('ACOD: los enlaces antiguos del vademécum llevan a la página', async () => {
  await con('vademecum_clinico.html#dabigatran', async (c) => {
    await c.page.waitForURL(/acod\.html/);
  });
});
