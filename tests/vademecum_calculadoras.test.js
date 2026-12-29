'use strict';
// Calculadoras del vademécum con casos de referencia calculados a mano.
// Cada caso abre la ficha, rellena los datos como un usuario y compara el resultado
// con la cuenta escrita en el comentario (no con lo que la página dio la última vez).
// Además, todas las tablas «dosis → ml/h» se comprueban celda a celda con la
// concentración de la preparación elegida.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

/** Abre una ficha por su id y despliega todos los apartados. */
async function ficha(c, id) {
  await c.page.evaluate((i) => { location.hash = '#' + i; }, id);
  await c.page.waitForFunction((i) => document.querySelector('#drugDetail h2') && location.hash === '#' + i, id);
  await c.page.evaluate(() => document.querySelectorAll('#drugDetail details').forEach((d) => { d.open = true; }));
}

/** El peso va en un único campo de la fila fija de la ficha (#pesoFicha). */
async function peso(c, valor) {
  await c.page.fill('#pesoFicha', String(valor));
  await c.page.locator('#pesoFicha').dispatchEvent('input');
}

/** Rellena el campo cuya etiqueta contiene `etiqueta` (input o select). */
async function poner(c, etiqueta, valor) {
  if (/^Peso/.test(etiqueta)) return peso(c, valor);
  const el = c.page.locator('#drugDetail label', { hasText: etiqueta }).locator('input,select').first();
  if (await el.evaluate((e) => e.tagName) === 'SELECT') await el.selectOption(String(valor));
  else await el.fill(String(valor));
  await el.dispatchEvent('input');
  await el.dispatchEvent('change');
}

async function pulsar(c, texto) {
  await c.page.locator('#drugDetail button.preparationButton', { hasText: texto }).first().click();
}

async function texto(c, selector) {
  return (await c.page.locator(selector).first().innerText()).replace(/\s+/g, ' ');
}

const num = (s) => Number(String(s).replace(/\./g, '').replace(',', '.'));

test('Vademécum: casos de referencia de las calculadoras', async () => {
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;

    // Fenitoína, carga 15–20 mg/kg, 70 kg: 1050–1400 mg; a 50 mg/ml, 21–28 ml.
    await ficha(c, 'fenitoina');
    await peso(c, 70);
    let t = await texto(c, '#drugDetail .v82Prescription');
    assert.match(t, /1050\s*1400/); assert.match(t, /21–28/);

    // Naloxona: dosis eficaz 0,4 mg → 60 % por hora = 0,24 mg/h = 240 µg/h.
    // 2 mg/250 ml = 8 µg/ml → 30 ml/h; 2 mg/100 ml = 20 µg/ml → 12 ml/h; 4 mg/40 ml = 100 µg/ml → 2,4 ml/h.
    await ficha(c, 'naloxona');
    await p.fill('#responseDose_naloxona', '0.4'); await p.locator('#responseDose_naloxona').dispatchEvent('input');
    t = await texto(c, '#drugDetail .v82Prescription');
    assert.match(t, /0,24 mg\/h/); assert.match(t, /8 µg\/ml 30 /); assert.match(t, /20 µg\/ml 12 /); assert.match(t, /100 µg\/ml 2,4 /);

    // Dexmedetomidina 200 µg/50 ml = 4 µg/ml; 0,7 µg/kg/h × 70 kg = 49 µg/h → 12,25 ml/h, que se muestra a un decimal: 12,3.
    await ficha(c, 'dexmedetomidina');
    await peso(c, 70);
    assert.match(await texto(c, '#drugDetail .v82Prescription'), /0,7 Inicio habitual 49 12,3/);

    // Remifentanilo 5 mg/100 ml = 50 µg/ml; 0,025 µg/kg/min × 70 kg × 60 = 105 µg/h → 2,1 ml/h.
    await ficha(c, 'remifentanilo');
    await peso(c, 70);
    assert.match(await texto(c, '#drugDetail .v82Prescription'), /0,025 105 2,1/);

    // Insulina 100 UI/100 ml = 1 UI/ml; 0,1 UI/kg/h × 70 kg = 7 UI/h → 7 ml/h; 100 ml / 7 = 14,29 h.
    await ficha(c, 'insulina_iv');
    await poner(c, 'Peso (kg)', 70); await poner(c, 'Dosis prescrita', 0.1);
    t = await texto(c, '#drugDetail section.specialInfusion:has-text("Conversión")');
    assert.match(t, /7 ml\/h/); assert.match(t, /14,29 h/);

    // Isoprenalina 1 mg/100 ml = 10 µg/ml; 5 µg/min × 60 = 300 µg/h → 30 ml/h; 7,2 mg/24 h.
    await ficha(c, 'isoprenalina');
    await poner(c, 'Dosis prescrita', 5);
    t = await texto(c, '#drugDetail .specialInfusion:has-text("CALCULADORA")');
    assert.match(t, /10 µg\/ml/); assert.match(t, /30 ml\/h Mantenimiento: 7,2 mg\/24 h/);

    // Milrinona 10 mg/50 ml = 200 µg/ml; 0,5 µg/kg/min × 70 × 60 = 2100 µg/h → 10,5 ml/h; 50,4 mg/24 h.
    // Carga 50 µg/kg × 70 = 3,5 mg = 17,5 ml en 10 min → 105 ml/h.
    await ficha(c, 'milrinona');
    await poner(c, 'Peso (kg)', 70); await poner(c, 'Dosis de mantenimiento', 0.5); await pulsar(c, '50 µg/kg');
    t = await texto(c, '#drugDetail .specialInfusion:has-text("CALCULADORA")');
    assert.match(t, /10,5 ml\/h Mantenimiento: 50,4 mg\/24 h/); assert.match(t, /Carga: 3,5 mg · 17,5 ml .*ritmo 105 ml\/h/);

    // Levosimendán 12,5 mg/250 ml = 50 µg/ml; 0,1 × 70 × 60 = 420 µg/h → 8,4 ml/h; 10,08 mg/24 h.
    // Carga 12 µg/kg × 70 = 840 µg = 16,8 ml en 10 min → 100,8 ml/h.
    await ficha(c, 'levosimendan');
    await poner(c, 'Peso (kg)', 70); await poner(c, 'Dosis de mantenimiento', 0.1); await pulsar(c, '12 µg/kg');
    t = await texto(c, '#drugDetail .specialInfusion:has-text("CALCULADORA")');
    assert.match(t, /8,4 ml\/h Mantenimiento: 10,08 mg\/24 h/); assert.match(t, /Carga: 0,84 mg · 16,8 ml .*ritmo 100,8 ml\/h/);

    // Terlipresina, hemorragia variceal: 50–70 kg → 1,5 mg cada 4 h.
    await ficha(c, 'terlipresina');
    await poner(c, 'Peso (kg)', 60);
    assert.match(await texto(c, '#drugDetail .specialInfusion:has-text("CÁLCULO")'), /1,5 mg IV cada 4 h/);

    // Esmolol 10 mg/ml, 70 kg: carga 500 µg/kg = 35 mg = 3,5 ml; 50 µg/kg/min = 210 mg/h → 21 ml/h.
    await ficha(c, 'esmolol');
    await poner(c, 'Peso del paciente', 70);
    t = await texto(c, '#drugDetail .specialInfusion:has-text("VELOCIDADES DE PERFUSIÓN")');
    assert.match(t, /Dosis: 35 mg · Volumen: 3,5 ml/); assert.match(t, /50 µg\/kg\/min → 21 ml\/h/);
    assert.match(t, /70 kg 10,5 21 42 63 84 105 126/);

    // Carboximaltosa: ≥70 kg y Hb <10 → 2000 mg; máximo 1000 mg por perfusión.
    await ficha(c, 'ferinject');
    await poner(c, 'Peso (kg)', 70); await poner(c, 'Hb (g/dl)', 9);
    t = await texto(c, '#drugDetail .specialInfusion:has-text("NECESIDAD TOTAL")');
    assert.match(t, /Necesidad total estimada por tabla: 2000 mg/); assert.match(t, /individual para 70 kg: 1000 mg/);

    // Hierro sacarosa (Ganzoni): 70 × (15 − 9) × 2,4 + 500 = 1508 mg; a 20 mg/ml, 75,4 ml.
    await ficha(c, 'venofer');
    await peso(c, 70); await p.fill('#ironHb', '9'); await p.locator('#ironHb').dispatchEvent('input');
    t = await texto(c, '#drugDetail .ironCalc');
    assert.match(t, /1508 mg de déficit/); assert.match(t, /75,4 ml/);

    // Bicarbonato: déficit 0,5 × 70 × (15 − 10) = 175 mEq; 50 % = 87,5 mEq; 1/6 M (1 mEq/6 ml) = 525 ml; en 4 h, 131,25 ml/h.
    await ficha(c, 'bicarbonato_1m');
    await poner(c, 'Modalidad', 'deficit'); await poner(c, 'Peso (kg)', 70); await poner(c, 'HCO₃ actual', 10);
    await poner(c, 'HCO₃ objetivo', 15); await poner(c, 'Presentación', '1/6M'); await poner(c, 'Duración (horas)', '4');
    t = await texto(c, '#drugDetail .specialInfusion:has-text("REPOSICIÓN DE BICARBONATO")');
    assert.match(t, /Déficit teórico: 175 mEq/); assert.match(t, /87,5 mEq \(525 ml\) en 4 h, a 131,3 ml\/h/);

    // Fosfatos IV: 0,16 mmol/kg × 70 = 11,2 mmol; 15 mmol/250 ml = 0,06 mmol/ml → 186,67 ml; en 6 h, 31,11 ml/h.
    await ficha(c, 'fosfato_iv');
    await poner(c, 'Peso (kg)', 70); await poner(c, 'Dosis', '0.16'); await poner(c, 'Vía venosa', 'per');
    await poner(c, 'Preparación', '15'); await poner(c, 'Duración de la perfusión', '6');
    t = await texto(c, '#drugDetail .specialInfusion:has-text("FOSFATOS IV")');
    assert.match(t, /Dosis calculada 11,2 mmol/); assert.match(t, /186,67 ml/); assert.match(t, /31,1 ml\/h/);

    // Alteplasa ictus, 80 kg: 0,9 × 80 = 72 mg; bolo 10 % = 7,2 mg; resto 64,8 mg en 60 min.
    await ficha(c, 'alteplasa');
    await p.selectOption('#lyticType', 'alteplase_stroke'); await peso(c, 80);
    t = await texto(c, '#lyticResult');
    assert.match(t, /total 72 mg; bolo 10% 7,2 mg/); assert.match(t, /64,8 mg/);
    // Tope de 90 mg: 110 kg × 0,9 = 99 → 90 mg.
    await peso(c, 110);
    assert.match(await texto(c, '#lyticResult'), /total 90 mg/);

    // Tenecteplasa ictus por tramos de peso (ficha técnica): 80–<90 kg → 22,5 mg.
    await ficha(c, 'tenecteplasa');
    await p.selectOption('#lyticType', 'tenecteplase_stroke'); await peso(c, 80);
    assert.match(await texto(c, '#lyticResult'), /22,5 mg/);
    // IAM, 80 kg: 45 mg; con ≥75 años, media dosis (22,5 mg).
    await p.selectOption('#lyticType', 'tenecteplase_mi'); await peso(c, 80);
    assert.match(await texto(c, '#lyticResult'), /45 mg.*≥75 años, media dosis: 22,5 mg/);

    assert.deepEqual(c.errores, []);
  });
});

test('Sugammadex: tabla de dosis exacta, viales a abrir, peso único y sin copia', async () => {
  await con('vademecum_clinico.html#sugammadex', async (c) => {
    const p = c.page;
    await p.locator('#drugDetail h2').filter({hasText:'Sugammadex'}).waitFor();
    await p.evaluate(() => document.querySelectorAll('#drugDetail details').forEach(d => { d.open = true; }));
    const table = p.locator('#drugDetail .specialInfusion .specialTable').filter({hasText:'Viales a abrir'});
    await peso(c, 70);
    assert.deepEqual(await table.locator('thead th').allTextContents(), ['Indicación','Dosis (mg)','Volumen (ml)','Viales a abrir']);
    let rows = await table.locator('tbody tr').evaluateAll(rs => rs.map(r => [...r.cells].map(c=>c.textContent)));
    assert.deepEqual(rows.map(r=>r.slice(1,3)),[['140','1,4'],['280','2,8'],['1120','11,2']]);
    assert.match(rows[0][3],/1 × 200 mg.*Sobrante: 60 mg/);assert.match(rows[1][3],/2 × 200 mg.*Sobrante: 120 mg/);assert.match(rows[2][3],/1 × 200 mg \+ 2 × 500 mg.*Sobrante: 80 mg/);
    await peso(c, 70.1);
    rows = await table.locator('tbody tr').evaluateAll(rs => rs.map(r => [...r.cells].map(c=>c.textContent)));
    assert.deepEqual(rows.map(r=>r.slice(1,3)),[['140,2','1,402'],['280,4','2,804'],['1121,6','11,216']]);
    assert.equal(await p.locator('#pesoFicha').count(),1);
    assert.equal(await p.locator('#bolusWeight').isVisible(),false);
    assert.equal(await table.locator('button').count(),0);
    await ficha(c,'rocuronio');
    assert.equal(await p.getByRole('columnheader',{name:'Viales a abrir'}).count(),0);
    assert.deepEqual(c.errores,[]);
  });
});

// Concentración de la preparación a partir de su rótulo: «10 mg / 100 ml», «1 g en 250 ml»,
// «200 mg/250 ml · 0,8 mg/ml», «Habitual · 200 µg/ml». Devuelve µg/ml.
function concentracion(rotulo) {
  const s = String(rotulo || '');
  let m = s.match(/([\d.,]+)\s*(µg|mg)\/ml/);
  if (m) return num(m[1]) * (m[2] === 'mg' ? 1000 : 1);
  m = s.match(/([\d.,]+)\s*(g|mg|µg)\s*(?:\/|en)\s*([\d.,]+)\s*ml/);
  if (m) return num(m[1]) * ({ g: 1e6, mg: 1000, µg: 1 })[m[2]] / num(m[3]);
  return null;
}

test('Vademécum: cada celda de las tablas dosis → ml/h cuadra con la preparación', async () => {
  // Fichas sin rótulo de concentración en el botón: concentración de la presentación (µg/ml).
  const fija = { clevidipino: 500, dopamina: 1600 }; // µg/ml de la única preparación (sin botones)
  await con('vademecum_clinico.html', async (c) => {
    const p = c.page;
    const ids = await p.evaluate(() => window.VADE_DRUGS.map((d) => d.id));
    const revisadas = [];
    const malas = [];
    for (const id of ids) {
      await ficha(c, id);
      // Celdas elegibles (botón) y celdas de consulta de preparaciones pendientes (data-velocidad).
      const celdas = p.locator('#drugDetail button.cellChoice[aria-label^="Seleccionar "], #drugDetail td[data-velocidad]');
      if (!(await celdas.count())) continue;
      const botones = p.locator('#drugDetail button.preparationButton');
      const nPrep = await botones.count();
      const pesoInput = p.locator(`#doseWeight_${id}`);
      const pesos = (await pesoInput.count()) ? [70, 55] : [null];
      for (let k = 0; k < Math.max(nPrep, 1); k++) {
        if (nPrep) { const b = botones.nth(k); if (await b.isDisabled()) continue; await b.click(); }
        const rotulo = nPrep ? await p.locator('#drugDetail button.preparationButton.active').first().innerText() : '';
        const conc = concentracion(rotulo) || fija[id];
        if (!conc) continue;
        for (const kg of pesos) {
          if (kg) await peso(c, kg);
          const etiquetas = await celdas.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || 'Seleccionar ' + e.dataset.velocidad));
          for (const e of etiquetas) {
            // «Seleccionar 4,2 ml/h para 70 kg y 0,1 µg/kg/min» o «Seleccionar 10 ml/h para 10 mg/h».
            let m = e.match(/^Seleccionar ([\d.,]+) ml\/h para ([\d.,]+) kg y ([\d.,]+) µg\/kg\/min$/);
            let esperado;
            if (m) esperado = num(m[3]) * num(m[2]) * 60 / conc;
            else if ((m = e.match(/^Seleccionar ([\d.,]+) ml\/h para ([\d.,]+) (mg|µg)\/(h|min)$/))) esperado = num(m[2]) * (m[3] === 'mg' ? 1000 : 1) * (m[4] === 'min' ? 60 : 1) / conc;
            else if (/^Seleccionar [\d.,]+$/.test(e)) continue; // tablas sin unidades en la etiqueta (isoprenalina, milrinona): se comprueban arriba
            else { malas.push(`${id}: etiqueta sin formato conocido «${e}»`); continue; }
            const mostrado = num(m[1]);
            revisadas.push(id);
            // Ritmos redondeados a un decimal (Javier, 21/12/2026): se admite medio décimo de diferencia.
            if (Math.abs(mostrado - esperado) > 0.05 + 1e-9) malas.push(`${id} · ${rotulo} · ${e} → esperado ${esperado.toFixed(2)}`);
          }
        }
      }
    }
    assert.deepEqual(malas, []);
    for (const id of ['adrenalina', 'noradrenalina', 'dobutamina', 'dopamina', 'nitroprusiato', 'labetalol', 'urapidilo', 'solinitrina_fuerte', 'clevidipino']) {
      assert.ok(revisadas.includes(id), 'Sin celdas comprobadas en ' + id);
    }
    assert.deepEqual(c.errores, []);
  });
});

test('Terlipresina y octreótida: concentraciones, ritmos, límites de bolsa y solo referencia', async () => {
 await con('vademecum_clinico.html#terlipresina', async c=>{
  await ficha(c,'terlipresina');
  await pulsar(c,'SHR · perfusión');
  await c.page.locator('#drugDetail .preparationButton').filter({hasText:/^8$/}).click();
  const t=c.page.locator('#drugDetail .specialInfusion .specialTable tbody tr');
  assert.equal(await t.count(),3);
  assert.match(await t.nth(0).innerText(),/4 mg \/ 250 ml[\s\S]*16 µg\/ml\s*—/);
  assert.match(await t.nth(1).innerText(),/8 mg \/ 250 ml[\s\S]*32 µg\/ml\s*10,4\b/);
  assert.match(await t.nth(2).innerText(),/12 mg \/ 250 ml[\s\S]*48 µg\/ml\s*6,9\b/);
  assert.equal(await c.page.locator('#drugDetail .cellChoice').count(),0);
  assert.deepEqual(await t.locator('[data-prep-strength]').evaluateAll(els=>els.map(e=>e.dataset.prepStrength)),['0','2','4']);
  await ficha(c,'octreotida');
  const o=c.page.locator('#drugDetail .specialInfusion .specialTable tbody tr');
  assert.equal(await o.count(),2);
  assert.match(await o.nth(0).innerText(),/1 µg\/ml\s*25\s*20 h hasta agotarse\s*50\s*10 h hasta agotarse/);
  assert.match(await o.nth(1).innerText(),/10 µg\/ml\s*2,5\s*40 h hasta agotarse\s*5\s*20 h hasta agotarse/);
  assert.equal(await c.page.locator('#drugDetail .cellChoice').count(),0);
  assert.doesNotMatch(await c.page.locator('#drugDetail').innerText(),/sulfonilurea/i);
  await ficha(c,'isoprenalina');
  assert.deepEqual(await c.page.locator('#drugDetail .preparationButton[data-prep-strength]').allTextContents(),['0,2 mg / 100 ml','1 mg / 250 ml','1 mg / 100 ml','2 mg / 100 ml']);
  assert.equal(await c.page.locator('#drugDetail .cellChoice').count(),0); // SF pendiente para el sulfato
  await ficha(c,'milrinona');
  const mil=c.page.locator('#drugDetail .preparationButton[data-prep-strength]');
  assert.equal(await mil.count(),2);
  assert.deepEqual(await mil.evaluateAll(els=>els.map(e=>e.dataset.prepStrength)),['0','0']);
  assert.deepEqual(c.errores,[]);
 });
});
