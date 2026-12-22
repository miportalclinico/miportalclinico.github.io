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

test('ACOD: la escala y el esquema coinciden con el cálculo', () => {
  for (const ind of Object.keys(A.IND)) for (const [k, b] of Object.entries(A.escala(ind))) {
    assert.equal(b[0].desde, 0); assert.equal(b[b.length - 1].hasta, 4);
    for (let i = 1; i < b.length; i++) assert.equal(b[i].desde, b[i - 1].hasta + 1, ind + ' ' + k);
  }
  const f = A.escala('fa');
  assert.deepEqual(f.riv.map((x) => x.texto), ['20 mg c/24 h', '15 mg c/24 h', '15 mg c/24 h', 'No recomendado']);
  assert.deepEqual(f.edo.map((x) => x.estado), ['aviso', 'ok', 'ajuste', 'aviso', 'no']);
  assert.equal(f.dab[f.dab.length - 1].desde, 3);                          // contraindicado desde <30
  // Última línea de cada esquema = dosis sin criterios de reducción
  const r = calc({});
  for (const k of Object.keys(A.ESQUEMA)) assert.ok(A.ESQUEMA[k].at(-1)[1].startsWith(r[k].dosis + ' '), k);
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
    assert.equal(await p.locator('.escala h3').count(), 4);
    await clic('eind', 'px');
    assert.match(await p.locator('#escala').innerText(), /220 mg/);
    await clic('vista', 'cambios');
    await clic('cambio', 'dab');
    assert.match(await p.locator('#cambios').innerText(), /3 días antes/);
    assert.deepEqual(c.errores, []);
  });
});
