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
  await page.waitForFunction(() => window.DocumentalInteractionEngine && document.querySelectorAll('.reviewFold').length === 7);
  assert.deepEqual((await page.locator('.reviewFold .foldTitle').allTextContents()).map((t) => t.trim()),
    ['Duplicidades', 'Interacciones', 'Polipíldoras', 'Carga anticolinérgica', 'Fármacos a evitar o revisar', 'Optimización terapéutica', 'Bibliografía']);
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
  await toma('Spiriva', 1); assert.equal(await caja.count(), 0);
  assert.equal(await med('Lantus').locator('.slotPill').count(), 0); // huecos para escribir: tests/insulinas_tratamientos.test.js
  assert.deepEqual(errores, []);
  await page.close();
});

// ---------- Poner la polipíldora en el tratamiento y deshacerla ----------
async function conTratamiento(texto, opciones) {
  const { page, errores } = await abrir('analizador_tratamientos.html', opciones);
  await page.fill('#rawInput', texto); await page.click('#parseButton');
  await page.waitForFunction(() => window.DocumentalInteractionEngine && document.querySelectorAll('.reviewFold').length >= 6);
  await page.selectOption('#copyMode', 'compact', { force: true });
  const poli = page.locator('.reviewFold', { hasText: 'Polipíldoras' }).first();
  await poli.locator('summary').first().click();
  return { page, errores, poli, copia: () => page.inputValue('#outputText'), nombres: () => page.locator('.medRow .medIdentity > strong').allTextContents(),
    abrirTarjeta: (t) => poli.locator('details.docInteraction', { hasText: t }).first().locator('summary').first().click() };
}

test('Polipíldora con un equivalente: se pone, sustituye y se deshace como estaba', async () => {
  const { page, errores, poli, copia, abrirTarjeta } = await conTratamiento('Omeprazol 20 mg: 1-0-0\nAdiro 100 mg: 0-1-0\nAtorvastatina 40 mg: 0-0-1\nTicagrelor 90 mg: 1-0-1\nItraconazol 100 mg: 1-0-0');
  const interacciones = page.locator('.reviewFold', { hasText: 'Interacciones' }).first();
  await page.locator('.medRow', { hasText: 'Atorvastatina' }).locator('.moreBtn').click(); // un cambio de vista, no de datos
  const antes = await copia(), orden = await page.locator('.medRow').evaluateAll((l) => l.map((x) => x.dataset.id)), avisos = await interacciones.textContent();
  await abrirTarjeta('Rosuvastatina');
  await poli.getByRole('button', { name: 'Poner en el tratamiento' }).first().click();
  const despues = await copia();
  assert.match(despues, /Rosuvastatina\/ácido acetilsalicílico 10\/100 mg/i);
  assert.ok(!/Adiro|Atorvastatina/i.test(despues), despues);
  const nueva = page.locator('.medRow', { hasText: 'Rosuvastatina' });
  assert.match(limpio(await nueva.textContent()), /Sustituye a Atorvastatina 40 mg \+ Adiro.*100 mg/);
  assert.match(await nueva.textContent(), /Toma ticagrelor/);
  assert.equal(await page.locator('.medRow').count(), 4);
  assert.notEqual(await interacciones.textContent(), avisos);
  const boton = poli.getByRole('button', { name: /deshacer/ });
  assert.equal(await boton.getAttribute('aria-pressed'), 'true');
  await boton.click();
  assert.equal(await copia(), antes); assert.equal(await interacciones.textContent(), avisos);
  assert.deepEqual(await page.locator('.medRow').evaluateAll((l) => l.map((x) => x.dataset.id)), orden);
  assert.equal(await poli.getByRole('button', { name: /deshacer/ }).count(), 0);
  // También desde la tarjeta del apartado 2, y tras reordenar la lista.
  await abrirTarjeta('Rosuvastatina'); await poli.getByRole('button', { name: 'Poner en el tratamiento' }).first().click();
  await page.click('#resetOrder'); await nueva.getByRole('button', { name: /Deshacer/ }).click();
  assert.equal(await page.locator('.medRow').count(), 5); assert.match(await copia(), /Adiro[\s\S]*Atorvastatina|Atorvastatina[\s\S]*Adiro/);
  assert.deepEqual(errores, []); await page.close();
});

test('Polipíldora con los mismos fármacos, otra dosis del rango, metformina aparte y encadenadas', async () => {
  let t = await conTratamiento('Dapagliflozina 10 mg: 1-0-0\nMetformina 1000 mg: 1-0-1');
  await t.abrirTarjeta('Dapagliflozina'); await t.poli.getByRole('button', { name: 'Poner en el tratamiento' }).first().click();
  assert.match(await t.copia(), /Dapagliflozina\/metformina 5\/1000 mg: 1-0-1/i);
  assert.deepEqual(t.errores, []); await t.page.close();

  t = await conTratamiento('Losartán 100 mg: 1-0-0\nAmlodipino 5 mg: 1-0-0\nHidroclorotiazida 12,5 mg: 1-0-0');
  // Primero el doble con otra dosis; luego el triple encima. Se deshacen de la última a la primera.
  await t.poli.locator('details.docInteraction').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
  const inicio = await t.copia(), quitar = t.poli.getByRole('button', { name: /deshacer/ });
  const poner = async () => { await t.poli.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; })); await t.poli.locator('.poliPoner:not(.on)').first().click(); };
  await poner(); const uno = await t.copia(); assert.notEqual(uno, inicio); assert.equal(await quitar.count(), 1);
  if (await t.poli.locator('.poliPoner:not(.on)').count()) {
    await poner(); assert.notEqual(await t.copia(), uno); assert.equal(await quitar.count(), 1);
    await quitar.click(); assert.equal(await t.copia(), uno);
  }
  await quitar.click(); assert.equal(await t.copia(), inicio);
  assert.deepEqual(t.errores, []); await t.page.close();

  t = await conTratamiento('Dapagliflozina 10 mg: 1-0-0\nJanumet 50/1000 mg: 1-0-1');
  await t.poli.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
  await t.poli.getByRole('button', { name: 'Poner en el tratamiento' }).first().click();
  const c = await t.copia();
  assert.match(c, /Empagliflozina\/linagliptina 10\/5 mg: 1-0-0/i); assert.match(c, /Metformina 1000 mg: 1-0-1/i); assert.ok(!/Janumet|Dapagliflozina/i.test(c));
  assert.deepEqual(t.errores, []); await t.page.close();
});

test('Una polipíldora con otra dosis avisa en su tarjeta', async () => {
  const t = await conTratamiento('Olmesartán 20 mg: 1-0-0\nHidroclorotiazida 50 mg: 1-0-0');
  await t.poli.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
  await t.poli.getByRole('button', { name: 'Poner', exact: true }).first().click();
  assert.match(await t.page.locator('.medRow', { hasText: 'Olmesartán/' }).first().textContent(), /otra dosis: comprobar/);
  assert.deepEqual(t.errores, []); await t.page.close();
});

test('Apartado 2: el aviso de tomas distintas de la frecuencia no cambia el alto de la tarjeta ni se corta', async () => {
  for (const viewport of [{ width: 360, height: 800 }, { width: 900, height: 800 }, { width: 1366, height: 800 }]) {
    const { page, errores } = await abrir('analizador_tratamientos.html', { viewport });
    await page.fill('#rawInput', 'Enalapril 10 mg cada 12 h\nAtorvastatina 40 mg 0-0-1');
    await page.click('#parseButton');
    for (const [nombre, toma, aviso] of [['Enalapril', 1, '3 tomas'], ['Atorvastatina', 0, '2 tomas']]) {
      const med = page.locator('.medRow').filter({ hasText: nombre }), malo = med.locator('.tomasMal');
      const medida = () => med.evaluate((f) => [f.offsetHeight, f.querySelectorAll('.slotPill')[3].getBoundingClientRect().top - f.getBoundingClientRect().top]);
      const antes = await medida();
      await med.locator('.slotPill').nth(toma).click();
      assert.equal(limpio(await malo.textContent()), aviso);
      assert.ok(await malo.evaluate((t) => t.getBoundingClientRect().right <= t.closest('.medIdentity').getBoundingClientRect().right + 0.5), nombre + ' cortado a ' + viewport.width);
      assert.deepEqual(await medida(), antes, nombre + ' a ' + viewport.width);
    }
    assert.deepEqual(errores, []);
    await page.close();
  }
});
