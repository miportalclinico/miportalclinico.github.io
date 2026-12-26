// Revisión de tratamientos · un apartado recién abierto no se cierra si la página se redibuja en ese instante
// (p. ej. al terminar de cargar la base de interacciones).
// node --test tests/analizador_plegados.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('El apartado sigue abierto aunque se redibuje justo tras pulsarlo', () => con('analizador_tratamientos.html', async (c) => {
  await c.page.fill('#rawInput', 'Furosemida 40 mg 1-0-0\nAdiro 100 mg 0-1-0\nAtorvastatina 40 mg 0-0-1');
  await c.page.click('#parseButton');
  const abierto = await c.page.evaluate(() => {
    const plegado = () => [...document.querySelectorAll('.reviewFold')].find((d) => /Polipíldoras/.test(d.textContent));
    plegado().querySelector('summary').click();
    document.getElementById('parseButton').click(); // redibuja antes de que llegue el evento «toggle»
    return plegado().open;
  });
  assert.equal(abierto, true);
}));
