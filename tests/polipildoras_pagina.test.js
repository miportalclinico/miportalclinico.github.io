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

test('Apartado 2: «− cantidad +» debajo al tocar una toma (pastillas y ml, no inhaladores ni insulina)', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', 'Enalapril 20 mg: 1-0-0\n(LACTULOSA) VO,15 ML,C12H\n(BISOPROLOL) VO,5 MG,C24H\nSpiriva 18 mcg inhalado 1-0-0\nLantus 10 UI 0-0-1');
  await page.click('#parseButton');
  await page.selectOption('#copyMode', 'compact', { force: true });
  const med = (n) => page.locator('.medRow').filter({ hasText: n }), toma = (n, i) => med(n).locator('.slotPill').nth(i).click();
  const copia = () => page.inputValue('#outputText'), caja = page.locator('.tomaAjuste');
  assert.equal(await caja.count(), 0);
  // Marcada: el primer toque abre el ajuste; el segundo la quita.
  await toma('Enalapril', 0); assert.equal(await caja.count(), 1); assert.match(await copia(), /Enalapril 20 mg: 1-0-0/);
  await caja.getByRole('button', { name: /Restar/ }).click(); assert.match(await copia(), /Enalapril 20 mg: 0\.5-0-0/);
  await caja.locator('input').fill('0,25'); await caja.locator('input').press('Enter'); assert.match(await copia(), /Enalapril 20 mg: 0\.25-0-0/);
  await caja.locator('input').fill('x'); await caja.locator('input').press('Enter'); assert.match(await copia(), /Enalapril 20 mg: 0\.25-0-0/);
  await toma('Enalapril', 0); assert.equal(await caja.count(), 0);
  // Sin marcar: se marca y sale ya el ajuste.
  await toma('Enalapril', 3); assert.equal(await caja.count(), 1); assert.match(await copia(), /Enalapril 20 mg: 0-0-1/);
  await toma('Lactulosa', 0); await caja.getByRole('button', { name: /Añadir/ }).click();
  assert.equal(await caja.locator('input').inputValue(), '15,5'); assert.match(await copia(), /Lactulosa: 15\.5-0-15 mL/);
  // Sin concentración no se pierden los mg.
  await toma('Bisoprolol', 0); await caja.getByRole('button', { name: /Añadir/ }).click(); assert.match(await copia(), /Bisoprolol 5 mg: 1\.5-0-0/);
  for (const n of ['Spiriva', 'Lantus']) { await toma(n, 1); assert.equal(await caja.count(), 0, n); }
  assert.deepEqual(errores, []);
  await page.close();
});
