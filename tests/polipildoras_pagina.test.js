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

test('Apartado 2 en el móvil: burbuja bajo la toma, sin tapar nombres, y se empieza en 1', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
  await page.fill('#rawInput', '- EPLERENONA 25 MG: Medio comprimido en comida.\n- ENALAPRIL 20 MG: 1-0-0');
  await page.click('#parseButton');
  await page.selectOption('#copyMode', 'compact', { force: true });
  const med = page.locator('.medRow').filter({ hasText: 'Eplerenona' }), caja = page.locator('.tomaAjuste.burbuja');
  const copia = () => page.inputValue('#outputText');
  assert.match(await copia(), /Eplerenona 25 mg: 0-0\.5-0/);
  for (const i of [1, 0, 4]) {
    await med.locator('.slotPill').nth(i).tap(); await page.waitForTimeout(60);
    const r = await caja.evaluate((c) => {
      const b = c.getBoundingClientRect(), f = c.closest('.medRow').getBoundingClientRect();
      const pisa = [...document.querySelectorAll('.medRow .slotPill, .medRow strong, .medRow .moreBtn')].some((e) => { const o = e.getBoundingClientRect(); return o.width && o.left < b.right && o.right > b.left && o.top < b.bottom && o.bottom > b.top; });
      return { pisa, dentro: b.left >= f.left && b.right <= f.right && b.bottom <= f.bottom, zonas: [...c.querySelectorAll('button')].map((x) => { const q = x.getBoundingClientRect(); return Math.min(q.width, q.height); }) };
    });
    assert.equal(r.pisa, false); assert.ok(r.dentro); assert.ok(r.zonas.every((z) => z >= 44), String(r.zonas));
    assert.equal(await caja.locator('input').inputValue(), i === 1 ? '0,5' : '1');
  }
  await caja.getByRole('button', { name: /Restar/ }).tap();
  await caja.locator('input').fill('0,25'); await caja.locator('input').press('Enter');
  assert.match(await copia(), /Eplerenona 25 mg: .*0\.25/);
  // Otro toque en la misma toma la quita.
  await med.locator('.slotPill').nth(4).tap(); assert.equal(await caja.count(), 0); assert.ok(!/0\.25/.test(await copia()));
  assert.deepEqual(errores, []);
  await page.close();
});

test('Apartado 2: «−» y «+» en el botón al tocar una toma (pastillas y ml, no inhaladores ni insulina)', async () => {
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
  // Dosis menos habitual: «⋯» abre la cantidad de esa toma para escribirla.
  await med('Enalapril').locator('.moreBtn').click(); await page.locator('.amountEditor input').fill('0.25'); await page.locator('.amountEditor input').press('Enter');
  assert.match(await copia(), /Enalapril 20 mg: 0\.25-0-0/); await med('Enalapril').locator('.moreBtn').click();
  await toma('Enalapril', 0); assert.equal(await caja.count(), 0);
  // Sin marcar: se marca y sale ya el ajuste.
  await toma('Enalapril', 3); assert.equal(await caja.count(), 1); assert.match(await copia(), /Enalapril 20 mg: 0-0-1/);
  await toma('Lactulosa', 0); await caja.getByRole('button', { name: /Añadir/ }).click();
  assert.equal(await caja.textContent(), 'Des 15.5 ml'); assert.match(await copia(), /Lactulosa: 15\.5-0-15 mL/);
  // Sin concentración no se pierden los mg.
  await toma('Bisoprolol', 0); await caja.getByRole('button', { name: /Añadir/ }).click(); assert.match(await copia(), /Bisoprolol 5 mg: 1\.5-0-0/);
  for (const n of ['Spiriva', 'Lantus']) { await toma(n, 1); assert.equal(await caja.count(), 0, n); }
  assert.deepEqual(errores, []);
  await page.close();
});
