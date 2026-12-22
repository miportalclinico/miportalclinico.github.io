'use strict';
// Fallos encontrados al revisar las 88 fichas (22/12/2026): que no vuelvan.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

async function abrir(p, id) {
  await p.evaluate((i) => { location.hash = '#' + i; }, id);
  await p.waitForFunction((i) => document.querySelector('#drugDetail h2') && location.hash === '#' + i, id);
}

test('Vademécum: la pauta de una ficha no se queda en la siguiente (alteplasa y tenecteplasa)', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const pautas = () => p.$$eval('#drugDetail .pautaCopiar', (x) => x.map((b) => b.dataset.copy || ''));
    for (const orden of [['alteplasa', 'tenecteplasa'], ['alteplasa', 'magnesio_iv', 'tenecteplasa'], ['tenecteplasa', 'alteplasa']]) {
      for (const id of orden) await abrir(p, id);
      const ultima = orden.at(-1);
      const otra = ultima === 'alteplasa' ? /tenecteplasa/i : /alteplasa/i;
      const hay = await pautas();
      assert.ok(hay.length <= 1, orden.join(' → ') + ': más de una línea para copiar');
      assert.ok(!hay.some((t) => otra.test(t)), orden.join(' → ') + ': ' + hay.join(' | '));
    }
  });
});

test('Vademécum: las unidades no se ponen en mayúsculas (µg no puede leerse MG)', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const malas = [];
    for (const id of await p.evaluate(() => window.VADE_DRUGS.map((d) => d.id))) {
      await abrir(p, id);
      const m = await p.evaluate(() => [...document.querySelectorAll('#drugDetail *')]
        .filter((e) => getComputedStyle(e).textTransform === 'uppercase' && [...e.childNodes].some((n) => n.nodeType === 3 && /[µμ]g|\bmg\b|\bml\b/.test(n.data)))
        .map((e) => e.textContent.slice(0, 60)));
      if (m.length) malas.push(id + ': ' + m.join(' | '));
    }
    assert.deepEqual(malas, []);
  });
});

test('Vademécum: la concentración no se redondea hasta cambiar (12 µg/ml = 0,012 mg/ml)', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const num = (t) => Number(t.replace(/\./g, '').replace(',', '.'));
    const malas = [];
    let vistas = 0;
    for (const id of await p.evaluate(() => window.VADE_DRUGS.filter((d) => d.special?.preparations).map((d) => d.id))) {
      await abrir(p, id);
      for (const t of await p.$$eval('#drugDetail .selectedConcentration', (x) => x.map((e) => e.textContent))) {
        const m = t.match(/^([\d.,]+) µg\/ml · ([\d.,]+) mg\/ml$/);
        if (!m) continue;
        vistas++;
        if (Math.abs(num(m[1]) / 1000 - num(m[2])) > 0.001 * num(m[2]) + 0.0005) malas.push(id + ': ' + t);
      }
    }
    assert.ok(vistas >= 5, 'solo ' + vistas);
    assert.deepEqual(malas, []);
  });
});

test('Vademécum: textos sin frases cortadas ni restos de edición', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const malas = await c.page.evaluate(() => {
      const ROTO = [/,\.(?!\d)/, /,:/, /\.;/, /[a-záéíóú]\.\.(?!\.)/, /\(\s*\)/, /[^\s(]\s+\)/, /^[,;.]/, /(?:según|que los|con el|de la|del) *\.(?:\s|$)/, /[a-záéíóú]{3}\. [a-záéíóú]{4}/, /\bFT No\b/];
      const EDICION = /en este vademécum|esta herramienta|órdenes copiables|orden copiable|orden automática|calculadora universal|activar la plantilla|que no se automatizan aquí/i;
      const out = [];
      const ver = (o, r) => {
        if (typeof o === 'string') {
          const m = [...ROTO, EDICION].map((x) => o.match(x)).find(Boolean);
          if (m) out.push(r + ': «' + o.slice(Math.max(0, m.index - 30), m.index + 30) + '»');
        } else if (o && typeof o === 'object') for (const k in o) if (!/^(sources|sourcesNotes|reviewSupplement|reviewNote|id)$/.test(k)) ver(o[k], r + '.' + k);
      };
      for (const d of window.VADE_DRUGS) ver(d, d.id);
      return out;
    });
    assert.deepEqual(malas, []);
  });
});
