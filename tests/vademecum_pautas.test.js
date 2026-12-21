'use strict';
// Pautas para copiar del vademécum: una sola línea por ficha, oculta hasta que se elige algo y
// colocada junto a lo elegido. Todo lo que se puede marcar (celda, ⧉ del recuadro «Dosis» o
// tarjeta) tiene que rellenarla con una línea corta y práctica: fármaco, dosis, vía,
// preparación y ritmo o tiempo, sin avisos dentro. Solo perfusiones continuas e intermitentes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

const ELEGIBLES = '#drugDetail .v82Prescription .cellChoice:not([data-calc]), #drugDetail .pautaElegir, #drugDetail .v38DoseChoices button, #drugDetail .sshSelector button, #drugDetail .pautaBotones button, #drugDetail .copiaDosis';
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
      // Con selector de indicaciones, enseñar todas para poder marcar cada ⧉ del recuadro «Dosis».
      if (await p.locator('#drugDetail .dosisIndicacion.todas').count()) await p.locator('#drugDetail .dosisIndicacion.todas').click();
      const n = await p.locator(ELEGIBLES).count();
      if (!n) continue;
      // Como mucho una línea por ficha, oculta hasta que se elige algo
      assert.ok(await p.locator('#drugDetail .pautaCopiar').count() <= 1, id);
      // (las calculadoras con peso ya rellenado pueden mostrarla de entrada, nunca vacía).
      if (await p.locator('#drugDetail .pautaCopiar').isVisible()) assert.ok(await p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy), id);
      for (let i = 0; i < Math.min(n, 40); i++) {
        const el = p.locator(ELEGIBLES).nth(i);
        if (!(await el.count())) break;
        await el.click();
        if (id === 'ssh_ic') { // natremia + dosis de furosemida
          await p.locator('#drugDetail .sshSelector button').first().click();
          await p.locator('#drugDetail .v82Prescription .cellChoice').first().click();
        }
        revisar(id, await p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy || ''), malas);
        if (!(await p.locator('#drugDetail .pautaCopiar').isVisible())) malas.push(`${id}: la línea para copiar no se ve tras elegir`);
        assert.equal(await p.locator('#drugDetail .pautaCopiar').count(), 1, id);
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
    await p.waitForSelector('#drugDetail .dosePanel');
    assert.equal(await p.locator(ELEGIBLES).count(), 0);
    assert.equal(await p.locator('#drugDetail .pautaCopiar').isVisible(), false);
    // Las dosis están en «Dosis» y en el detalle por pasos, sin bloque de pautas que las repita.
    assert.match(await p.locator('#drugDetail .dosePanel').innerText(), /2,5 o 5 mg/);
    assert.equal(await p.locator('#drugDetail .doseCards, #drugDetail .v82DoseCopies').count(), 0);
    await p.evaluate(() => { document.querySelector('#drugDetail .detailDose').open = true; });
    assert.match(await p.locator('#drugDetail .detailDose').innerText(), /Verapamilo 10 mg IV lento tras al menos 30 min/);
    for (const id of ['diazepam', 'adenosina', 'tenecteplasa']) {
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
    assert.equal(await texto(), 'Noradrenalina 10 mg en 100 ml SG 5 % IV a 1 ml/h (0,02 µg/kg/min, 80 kg).');
    // La dosis y la calculadora van antes que la presentación y las indicaciones.
    const orden = await p.$$eval('#drugDetail > *', (els) => els.map((e) => e.className));
    const pos = (cls) => orden.findIndex((x) => x.split(' ').includes(cls));
    assert.ok(pos('dosePanel') < pos('v82Prescription') && pos('v82Prescription') < pos('v81Presentation') && pos('v81Presentation') < pos('clinicalEssentials'), orden.join(' | '));
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: pautas habilitadas por Javier (perfusiones de UCI, naloxona, cargas de LEV y VPA, isoprenalina, milrinona)', async () => {
  await con('vademecum_clinico.html#fentanilo', async (c) => {
    const p = c.page;
    const texto = () => p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy || '');
    const ir = async (id) => {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((i) => location.hash === '#' + i && document.querySelector('#drugDetail h2'), id);
    };
    const celda = (aria) => p.locator(`#drugDetail .cellChoice[aria-label="${aria}"]`).first().click();
    await p.waitForSelector('#drugDetail .cellChoice');
    await p.locator('#drugDetail .cellChoice').nth(1).click();
    assert.equal(await texto(), 'Fentanilo 600 µg en 100 ml SF 0,9 % IV a 8,3 ml/h (50 µg/h).');
    await ir('morfina');
    await celda('Seleccionar 2 ml/h');
    assert.equal(await texto(), 'Morfina 100 mg en 100 ml SF 0,9 % IV a 2 ml/h (2 mg/h).');
    await ir('remifentanilo');
    await p.locator('#drugDetail .cellChoice').nth(3).click();
    assert.equal(await texto(), 'Remifentanilo 5 mg en 100 ml SF 0,9 % IV a 8,4 ml/h (0,1 µg/kg/min, 70 kg).');
    await ir('naloxona');
    await p.fill('#drugDetail input[id^="responseDose"]', '0.4');
    await celda('Seleccionar 30 ml/h');
    assert.equal(await texto(), 'Naloxona 2 mg en 250 ml SF 0,9 % IV a 30 ml/h (0,24 mg/h).');
    await ir('levetiracetam');
    assert.match(await p.locator('#drugDetail h2').innerText(), /^Levetiracetam – LEV$/);
    await p.locator('#drugDetail .cellChoice').first().click();
    assert.equal(await texto(), 'Levetiracetam 4200 mg (42 ml) en 100 ml SF 0,9 % IV en 15 min.');
    await ir('valproato');
    await p.locator('#drugDetail .cellChoice').first().click();
    assert.equal(await texto(), 'Valproato 2800 mg (28 ml) en 100 ml SF 0,9 % IV en 10 min.');
    await ir('milrinona');
    await p.locator('#drugDetail .preparationButton', { hasText: '20 mg / 100 ml' }).click();
    await celda('Seleccionar 0,375');
    assert.equal(await texto(), 'Milrinona 20 mg en 100 ml SF 0,9 % IV a 7,9 ml/h (0,375 µg/kg/min, 70 kg).');
    await ir('isoprenalina');
    await p.locator('#drugDetail .preparationButton', { hasText: '1 mg / 250 ml' }).click();
    await celda('Seleccionar 2');
    assert.equal(await texto(), 'Isoprenalina 1 mg en 250 ml SG 5 % IV a 30 ml/h (2 µg/min).');
    // Dopamina: solo la preparación de 400 mg/250 ml.
    await ir('dopamina');
    assert.doesNotMatch(await p.locator('#drugDetail').innerText(), /1 g en 250|4 mg\/ml/);
    // Las siglas de neurología también buscan.
    await p.fill('#drugSearch', 'PHT');
    await p.waitForFunction(() => document.querySelector('#drugList .drugBtn')?.textContent.includes('Fenitoína – PHT'));
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: las dosis no se repiten (amiodarona: ⧉ en la propia línea de «Dosis», sin botones ni recuadro aparte)', async () => {
  await con('vademecum_clinico.html#amiodarona', async (c) => {
    const p = c.page;
    await p.waitForSelector('#drugDetail .dosePanel .copiaDosis');
    assert.equal(await p.locator('#drugDetail .dosePanel .copiaDosis').count(), 3);
    assert.equal(await p.locator('#drugDetail .pautaBotones, #drugDetail .pautaElegir').count(), 0);
    assert.equal(await p.locator('#drugDetail .pautaCopiar:visible').count(), 0);
    assert.equal(await p.locator('#drugDetail .v82DoseCopies, #drugDetail .detailDose .doseRows').count(), 0);
    // Cada ⧉ va justo detrás de su perfusión.
    const lineas = await p.$$eval('#drugDetail .dosePanel li', (ls) => ls.filter((l) => l.querySelector('.copiaDosis')).map((l) => l.textContent));
    assert.match(lineas[0], /durante 60 min\.?⧉/);
    assert.match(lineas[1], /en 12 h⧉.*en 24 h⧉/);
    await p.locator('#drugDetail .copiaDosis').nth(1).click();
    assert.match(await p.$eval('#drugDetail .pautaCopiar', (b) => b.dataset.copy), /^Amiodarona 600 mg IV en 250 ml SG 5 %, durante 12 h \(20,8 ml\/h\)\.$/);
    assert.equal(await p.locator('#drugDetail .dosePanel .pautaCopiar').isVisible(), true);
    // Somatostatina: el bolo ya está en «Dosis»; las perfusiones, cuyas cifras no están arriba, siguen en el detalle.
    await p.evaluate(() => { location.hash = '#somatostatina'; });
    await p.waitForFunction(() => document.querySelector('#drugDetail h2')?.textContent === 'Somatostatina');
    await p.evaluate(() => document.querySelectorAll('#drugDetail details').forEach((d) => { d.open = true; }));
    assert.match(await p.locator('#drugDetail .dosePanel').innerText(), /250 µg IV en 3 min/);
    const detalle = await p.locator('#drugDetail .detailDose').innerText();
    assert.match(detalle, /4,2 ml\/h/);
    assert.doesNotMatch(detalle, /250 µg IV en 3 minutos/);
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: la línea para copiar aparece debajo de la tabla que se ha tocado', async () => {
  await con('vademecum_clinico.html#noradrenalina', async (c) => {
    const p = c.page;
    await p.waitForSelector('#drugDetail .cellChoice');
    assert.equal(await p.locator('#drugDetail .pautaCopiar:visible').count(), 0);
    await p.locator('#drugDetail .cellChoice').nth(2).click();
    const junto = await p.$eval('#drugDetail .pautaCopiar', (b) => b.previousElementSibling?.classList.contains('specialTableScroll'));
    assert.equal(junto, true);
    assert.doesNotMatch(await p.locator('#drugDetail .pautaCopiar').innerText(), /Sin pauta|Pauta para copiar/);
    assert.deepEqual(c.errores, []);
  });
});

test('Vademécum: «Detalle posológico» termina con «Ajuste renal y hepático» en todas las fichas', async () => {
  // Fichas que aún no tienen ajuste documentado (pendiente de redactar y validar con Javier).
  const SIN_AJUSTE = ['adrenalina', 'albumina', 'protamina'];
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    await p.waitForFunction(() => window.VADE_DRUGS);
    const ids = await p.evaluate(() => window.VADE_DRUGS.map((d) => d.id));
    const faltan = [];
    for (const id of ids) {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((i) => location.hash === '#' + i && document.querySelector('#drugDetail h2'), id);
      const n = await p.locator('#drugDetail .detailDose .ajusteRH').count();
      if (!n && !SIN_AJUSTE.includes(id)) faltan.push(id);
    }
    assert.deepEqual(faltan, [], 'Fichas sin «Ajuste renal y hepático»: añadir el campo `ajuste` {renal, hepatico}');
    await p.evaluate(() => { location.hash = '#verapamilo'; });
    await p.waitForFunction(() => document.querySelector('#drugDetail h2')?.textContent.startsWith('Verapamilo'));
    await p.evaluate(() => { document.querySelector('#drugDetail .detailDose').open = true; });
    assert.match(await p.locator('#drugDetail .ajusteRH').innerText(), /Renal: Sin ajuste[\s\S]*Hepático: Aclaramiento reducido/);
    assert.deepEqual(c.errores, []);
  });
});
