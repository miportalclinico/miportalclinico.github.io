/* Apartado 4 de Revisión de tratamientos en el navegador: orden de los bloques, polipíldoras con un
 * equivalente, suspendidos, textos del protector gástrico y bibliografía al final. Lista inventada. */
'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { abrir, limpio } = require('./ayudas');

test('Apartado 4: orden, equivalentes, suspendidos, protector gástrico y bibliografía', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', '*** SUSPENDER TRINOMIA 20 MG/100 MG/2.5 MG\n- ADIRO 100 MG: 0-1-0\n- ATORVASTATINA 40 MG: 0-0-1\n- DAPAGLIFLOZINA 10 MG: 1-0-0\n- JANUMET 50/1000 MG: 1-0-1\n- TICAGRELOR 90 MG: 1-0-1\n- OMEPRAZOL 20 MG: 1-0-0');
  await page.click('#parseButton');
  await page.waitForFunction(() => window.DocumentalInteractionEngine && document.querySelectorAll('.reviewFold').length === 6);
  assert.deepEqual((await page.locator('.reviewFold .foldTitle').allTextContents()).map((t) => t.replace(/^\S+\s/, '')),
    ['Duplicidades', 'Interacciones', 'Polipíldoras', 'Carga anticolinérgica', 'Optimización terapéutica', 'Bibliografía']);
  const copia = () => page.inputValue('#outputText');
  assert.ok(!/Trinomia/i.test(await copia()));
  const poli = page.locator('.reviewFold', { hasText: 'Polipíldoras' }).first();
  assert.match(limpio(await poli.textContent()), /1 con un equivalente.*Rosuvastatina \+ ácido acetilsalicílico 10\/100 mg.*Toma ticagrelor/);
  assert.equal(await poli.locator('.poliMas').getAttribute('open'), null);
  assert.match(await poli.locator('.poliMas').textContent(), /Empagliflozina \+ linagliptina/);
  // Protector gástrico: nada en la copia hasta que se pulsa; se quita al volver a pulsar.
  const opt = page.locator('#optimizationReview .reviewFold').first();
  await opt.locator('summary').first().click(); await opt.locator('.clinicalTool > summary').first().click();
  assert.match(await opt.textContent(), /A favor de mantenerlo: toma Adiro \+ Ticagrelor/);
  assert.ok(!/ardor|PROTECTOR/.test(await copia()));
  await opt.getByRole('button', { name: 'Pauta descendente' }).click(); await opt.getByRole('button', { name: 'Antiácido' }).click();
  assert.match(await copia(), /RETIRADA DEL PROTECTOR GÁSTRICO\n- Omeprazol: bajar a 10 mg cada 24 h durante 1–2 semanas y suspender\.\n- Si tiene ardor: almagato 1 g/);
  await opt.getByRole('button', { name: 'Pauta descendente' }).click(); await opt.getByRole('button', { name: 'Antiácido' }).click();
  assert.ok(!/ardor|PROTECTOR/.test(await copia()));
  assert.deepEqual(errores || [], []);
  await page.close();
});
