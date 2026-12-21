'use strict';
// Recuadro «Dosis» del vademécum (CRITERIOS_VADEMECUM.md §4.1): con 3 o más indicaciones hay una
// fila de botones, uno por indicación, y solo se ve la elegida (la primera al abrir la ficha);
// «Ver todas» las enseña juntas. Con 1-2 indicaciones el recuadro no cambia.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Vademécum: selector de indicaciones en el recuadro «Dosis»', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const ids = await p.evaluate(() => window.VADE_DRUGS.map((d) => d.id));
    const malas = [];
    let conSelector = 0;
    for (const id of ids) {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((i) => document.querySelector('#drugDetail h2') && location.hash === '#' + i, id);
      const r = await p.evaluate(() => {
        const caja = document.querySelector('#drugDetail section.dosePanel .posologyText');
        if (!caja) return null;
        const conTitulo = [...caja.querySelectorAll(':scope>.posologyGroup')].filter((g) => g.querySelector(':scope>.posologyHeading'));
        const botones = [...caja.querySelectorAll('.dosisIndicacion')];
        return {
          n: conTitulo.length,
          botones: botones.map((b) => b.textContent),
          pulsado: botones.map((b) => b.getAttribute('aria-pressed')),
          visibles: conTitulo.map((g) => !g.hidden),
        };
      });
      if (!r) continue;
      if (r.n < 3) { if (r.botones.length) malas.push(`${id}: selector con ${r.n} indicaciones`); continue; }
      conSelector++;
      if (r.botones.length !== r.n + 1) { malas.push(`${id}: ${r.botones.length} botones para ${r.n} indicaciones`); continue; }
      if (r.botones.at(-1) !== 'Ver todas') malas.push(`${id}: falta «Ver todas»`);
      if (r.pulsado[0] !== 'true' || r.pulsado.slice(1).includes('true')) malas.push(`${id}: al abrir no está elegida solo la primera`);
      if (r.visibles.filter(Boolean).length !== 1 || !r.visibles[0]) malas.push(`${id}: al abrir se ve más de una indicación`);
      for (const t of r.botones) if (!t.trim() || t.length > 60 || /[()]/.test(t)) malas.push(`${id}: etiqueta «${t}»`);
      // Elegir la segunda y luego «Ver todas».
      const botones = p.locator('#drugDetail .dosisIndicacion');
      await botones.nth(1).click();
      const segunda = await p.evaluate(() => [...document.querySelectorAll('#drugDetail .dosePanel .posologyGroup')].filter((g) => g.querySelector(':scope>.posologyHeading')).map((g) => !g.hidden));
      if (!segunda[1] || segunda.filter(Boolean).length !== 1) malas.push(`${id}: elegir la segunda no la enseña sola`);
      await botones.last().click();
      const todas = await p.evaluate(() => [...document.querySelectorAll('#drugDetail .dosePanel .posologyGroup')].every((g) => !g.hidden));
      if (!todas) malas.push(`${id}: «Ver todas» no enseña todas`);
    }
    assert.ok(conSelector >= 10, `solo ${conSelector} fichas con selector`);
    assert.deepEqual(malas, []);
  });
});
