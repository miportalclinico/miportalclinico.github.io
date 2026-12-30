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

test('Apartado 2 en el móvil: el menú de cantidades flota sin mover la tarjeta, y se empieza en 1', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
  await page.fill('#rawInput', '- EPLERENONA 25 MG: Medio comprimido en comida.\n- ENALAPRIL 20 MG: 1-0-0');
  await page.click('#parseButton');
  await page.selectOption('#copyMode', 'compact', { force: true });
  const med = page.locator('.medRow').filter({ hasText: 'Eplerenona' }), menu = page.locator('.menuToma'), toma = (i) => med.locator('.slotPill').nth(i);
  const copia = () => page.inputValue('#outputText'), alto = () => med.evaluate((f) => f.offsetHeight);
  assert.match(await copia(), /Eplerenona 25 mg: 0-0\.5-0/);
  assert.equal(await toma(1).textContent(), 'Com½');
  const antes = await alto();
  for (const i of [1, 0, 4]) {
    if (i !== 1) { await toma(i).tap(); assert.equal(await menu.count(), 0); } // sin marcar: queda en 1, sin menú
    await toma(i).tap(); await page.waitForTimeout(60);
    const r = await menu.evaluate((c) => {
      const b = c.getBoundingClientRect(), f = c.closest('.medRow').getBoundingClientRect(), t = c.closest('.medRow').querySelector('[aria-expanded=true].slotPill').getBoundingClientRect();
      return { dentro: b.left >= f.left - 1 && b.right <= f.right + 1, bajo: b.top >= t.bottom, alto: [...c.querySelectorAll('button')].map((x) => x.offsetHeight) };
    });
    assert.ok(r.dentro && r.bajo, JSON.stringify(r)); assert.ok(r.alto.every((z) => z >= 44), String(r.alto));
    assert.equal(await menu.locator('.on').textContent(), i === 1 ? '½' : '1');
    assert.equal(await alto(), antes);
    await toma(i).tap(); assert.equal(await menu.count(), 0); // otro toque lo cierra
  }
  // Pantalla estrecha y letra ancha (cada móvil trae la suya): el menú se encoge, no se sale.
  await page.setViewportSize({ width: 320, height: 800 }); await page.addStyleTag({ content: '.menuToma *{letter-spacing:.6px!important}' });
  await toma(4).tap(); await page.waitForTimeout(60);
  assert.ok(await menu.evaluate((c) => { const b = c.getBoundingClientRect(), f = c.closest('.medRow').getBoundingClientRect(); return b.left >= f.left - 1 && b.right <= f.right + 1 && c.scrollWidth <= c.clientWidth + 1 && [...c.querySelectorAll('button')].every((x) => x.offsetWidth >= 26); }));
  await toma(4).tap();
  await toma(4).tap(); await menu.locator('input').fill('0,25'); await menu.locator('input').press('Enter');
  assert.match(await copia(), /Eplerenona 25 mg: .*0\.25/);
  await toma(4).tap(); await menu.getByRole('button', { name: 'Quitar' }).tap(); assert.equal(await menu.count(), 0); assert.ok(!/0\.25/.test(await copia()));
  assert.deepEqual(errores, []);
  await page.close();
});

test('Apartado 2: menú de cantidades (pastillas, ml, inhaladores), teclado y más de 2 por toma', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', 'Enalapril 20 mg: 1-0-0\n(LACTULOSA) VO,15 ML,C12H\n(BISOPROLOL) VO,5 MG,C24H\nSpiriva 18 mcg inhalado 1-0-0\nLantus 10 UI 0-0-1');
  await page.click('#parseButton');
  await page.selectOption('#copyMode', 'compact', { force: true });
  const med = (n) => page.locator('.medRow').filter({ hasText: n }), toma = (n, i) => med(n).locator('.slotPill').nth(i).click();
  const copia = () => page.inputValue('#outputText'), menu = page.locator('.menuToma'), poner = (t) => menu.getByRole('button', { name: t, exact: true }).click();
  await toma('Enalapril', 0); assert.equal(await menu.count(), 1); assert.match(await copia(), /Enalapril 20 mg: 1-0-0/);
  await poner('½'); assert.equal(await menu.count(), 0); assert.match(await copia(), /Enalapril 20 mg: 0\.5-0-0/);
  // Más de 3 se escribe; Escape y pulsar fuera cierran el menú.
  await toma('Enalapril', 0); await menu.locator('input').fill('4'); await menu.locator('input').press('Enter'); assert.match(await copia(), /Enalapril 20 mg: 4-0-0/);
  await toma('Enalapril', 0); await menu.locator('input').fill('40'); await menu.locator('input').press('Enter'); assert.match(await copia(), /Enalapril 20 mg: 4-0-0/);
  await page.keyboard.press('Escape'); assert.equal(await menu.count(), 0);
  await toma('Enalapril', 0); await page.locator('#medCount').click(); assert.equal(await menu.count(), 0);
  await toma('Enalapril', 0); await poner('Quitar'); await toma('Enalapril', 3); assert.equal(await menu.count(), 0); assert.match(await copia(), /Enalapril 20 mg: 0-0-1/);
  await toma('Lactulosa', 0); await poner('22,5'); assert.match(await copia(), /Lactulosa: 22\.5-0-15 mL/);
  assert.equal(await med('Lactulosa').locator('.slotPill').first().textContent(), 'Des22,5 ml');
  // Sin concentración no se pierden los mg.
  await toma('Bisoprolol', 0); await poner('1½'); assert.match(await copia(), /Bisoprolol 5 mg: 1\.5-0-0/);
  await toma('Spiriva', 0); assert.equal(await menu.getByRole('button', { name: '½' }).count(), 0); await poner('2'); assert.match(await copia(), /Spiriva[^\n]*: 2-0-0/);
  assert.equal(await med('Lantus').locator('.slotPill').count(), 0); // huecos para escribir: tests/insulinas_tratamientos.test.js
  assert.deepEqual(errores, []);
  await page.close();
});

test('Apartado 2: parches, pauta escrita, días sueltos y familias', async () => {
  const { page, errores } = await abrir('analizador_tratamientos.html');
  await page.fill('#rawInput', 'Fentanilo 25 mcg/h parche\nNitroglicerina parche 10 mg\nMadopar 200/50 1/2 comp a las 7-11-15-19 h\nParacetamol 1 g cada 8 horas si dolor\nEnalapril 20 mg 1-0-0\nLosartán 50 mg 1-0-0');
  await page.click('#parseButton');
  const med = (n) => page.locator('.medRow').filter({ hasText: n }), copia = () => page.inputValue('#outputText');
  assert.deepEqual((await page.locator('.familia').allTextContents()).slice(0, 2), ['HTA', 'Neurología']);
  assert.match(await copia(), /Fentanilo 25 µg\/h: cambiar el parche cada 72 h/);
  await med('Fentanilo').getByRole('button', { name: '7 días' }).click(); await med('Fentanilo').getByRole('button', { name: 'J', exact: true }).click();
  assert.match(await copia(), /Fentanilo 25 µg\/h: semanal, los jueves/);
  await med('Nitroglicerina').getByLabel('Hora de poner el parche').fill('8'); assert.match(await copia(), /Nitroglicerina 10 mg: de 8 a 23 h/);
  await med('Madopar').locator('.pautaLibre').fill('a las 8, 12 y 20 h'); await page.keyboard.press('Tab'); assert.match(await copia(), /Madopar[^\n]*a las 8, 12 y 20 h/);
  await med('Paracetamol').locator('.pautaLibre').fill('cada 6 h si precisa por fiebre'); await page.keyboard.press('Tab'); assert.match(await copia(), /A DEMANDA\n[^\n]*cada 6 h si precisa por fiebre/);
  // «⋯»: días sueltos, pauta escrita y vuelta a casillas.
  const tipo = async (t) => { await med('Enalapril').locator('.moreBtn').click(); await med('Enalapril').getByRole('button', { name: t }).click(); };
  await tipo('Días sueltos'); await med('Enalapril').getByRole('button', { name: 'L', exact: true }).click(); assert.match(await copia(), /Enalapril 20 mg: [^\n]*los lunes/);
  await tipo('Escribir la pauta'); await page.keyboard.type('lunes 1; martes 2'); assert.match(await copia(), /Enalapril 20 mg: lunes 1; martes 2/);
  await tipo('Casillas'); assert.equal(await med('Enalapril').locator('.slotPill').count(), 5); assert.doesNotMatch(await copia(), /lunes/);
  // Orden con el teclado; con las familias separadas no se repiten títulos.
  await med('Enalapril').locator('.reviewGrip').press('ArrowDown'); assert.match(await page.locator('.medRow').first().textContent(), /Losartán/);
  await page.selectOption('#sortSelect', 'alphabetical', { force: true }); assert.equal(await page.locator('.familia').count(), 0);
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
