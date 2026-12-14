'use strict';
// Pautas para copiar del vademécum: un único recuadro por ficha. Todo lo que se puede
// marcar (celda, pauta de una lista o tarjeta) tiene que rellenarlo con una línea corta
// y práctica: fármaco, dosis, vía, preparación y ritmo o tiempo, sin avisos dentro.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

const ELEGIBLES = '#drugDetail .v82Prescription .cellChoice:not([data-calc]), #drugDetail .pautaElegir, #drugDetail .v38DoseChoices button, #drugDetail .sshSelector button';
const PROHIBIDAS = /BORRADOR|verific|según|confirm|protocolo/i;

function revisar(id, t, malas) {
  if (!t) return malas.push(`${id}: marcar no rellena el recuadro`);
  if (t.length > 150) malas.push(`${id}: ${t.length} caracteres «${t}»`);
  if (PROHIBIDAS.test(t)) malas.push(`${id}: aviso dentro del texto «${t}»`);
  if (!/ml\/h/.test(t) && !/\ben (perfusión|\d[\d,–-]* ?(min|h)\b)/.test(t)) malas.push(`${id}: sin ritmo ni tiempo «${t}»`);
  if (!/\bIV\b/.test(t)) malas.push(`${id}: sin vía «${t}»`);
}

test('Vademécum: todo lo que se marca rellena «Pauta para copiar» con una línea práctica', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const ids = await p.evaluate(() => window.VADE_DRUGS.map((d) => d.id));
    const malas = [];
    const conPauta = [];
    for (const id of ids) {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((i) => document.querySelector('#drugDetail h2') && location.hash === '#' + i, id);
      const n = await p.locator(ELEGIBLES).count();
      if (!n) continue;
      // Solo un recuadro por ficha, visible si hay algo que marcar.
      assert.equal(await p.locator('#drugDetail .pautaCopiar').count(), 1, id);
      assert.equal(await p.locator('#drugDetail .pautaCopiar').isVisible(), true, id);
      for (let i = 0; i < Math.min(n, 40); i++) {
        const el = p.locator(ELEGIBLES).nth(i);
        if (!(await el.count())) break;
        await el.click();
        if (id === 'ssh_ic') { // natremia + dosis de furosemida
          await p.locator('#drugDetail .sshSelector button').first().click();
          await p.locator('#drugDetail .v82Prescription .cellChoice').first().click();
        }
        revisar(id, await p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy || ''), malas);
      }
      conPauta.push(id);
    }
    assert.ok(conPauta.length >= 15, 'Fichas con pautas elegibles: ' + conPauta.join(', '));
    assert.deepEqual([...new Set(malas)], []);
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: bolos y orales se leen, no se eligen para copiar', async () => {
  await con('vademecum_clinico.html#verapamilo', async (c) => {
    const p = c.page;
    await p.waitForSelector('#drugDetail .doseCards');
    assert.equal(await p.locator(ELEGIBLES).count(), 0);
    assert.equal(await p.locator('#drugDetail .pautaCopiar').isVisible(), false);
    assert.match(await p.locator('#drugDetail .doseCards').innerText(), /2,5 mg/);
    for (const id of ['rocuronio', 'adenosina', 'tenecteplasa']) {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((i) => location.hash === '#' + i && document.querySelector('#drugDetail h2'), id);
      assert.equal(await p.locator(ELEGIBLES).count(), 0, id);
    }
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: calculadoras que rellenan el recuadro y peso único en la fila fija', async () => {
  await con('vademecum_clinico.html#alteplasa', async (c) => {
    const p = c.page;
    await p.waitForSelector('#pesoFicha');
    await p.fill('#pesoFicha', '80');
    await p.locator('#pesoFicha').dispatchEvent('input');
    const texto = () => p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy || '');
    revisar('alteplasa', await texto(), []);
    assert.match(await texto(), /^Alteplasa 72 mg IV \(1 mg\/ml\): bolo 7,2 mg en 1 min y 64,8 mg en 60 min \(64,8 ml\/h\), 80 kg\.$/);
    // El peso se conserva al cambiar de ficha y llega a las tablas.
    await p.evaluate(() => { location.hash = '#noradrenalina'; });
    await p.waitForFunction(() => document.querySelector('#drugDetail h2')?.textContent === 'Noradrenalina');
    assert.equal(await p.inputValue('#pesoFicha'), '80');
    assert.equal(await p.locator('#doseWeight_noradrenalina').isVisible(), false);
    await p.locator('#drugDetail .cellChoice').first().click();
    assert.equal(await texto(), 'Noradrenalina 10 mg en 100 ml SG 5 % IV a 0,96 ml/h (0,02 µg/kg/min, 80 kg).');
    // La dosis y la calculadora van antes que la presentación y las indicaciones.
    const orden = await p.$$eval('#drugDetail > *', (els) => els.map((e) => e.className));
    const pos = (cls) => orden.findIndex((x) => x.split(' ').includes(cls));
    assert.ok(pos('dosePanel') < pos('v82Prescription') && pos('v82Prescription') < pos('v81Presentation') && pos('v81Presentation') < pos('clinicalEssentials'), orden.join(' | '));
    assert.deepEqual(c.errores, []);
  });
});
