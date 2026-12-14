'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { con } = require('./ayudas');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(read('vademecum_datos.js'), ctx);
vm.runInNewContext(read('vademecum_indice.js'), ctx);
const drugs = ctx.window.VADE_DRUGS;
const drug = (id) => drugs.find((x) => x.id === id);
const acod = ['apixaban', 'rivaroxaban', 'edoxaban', 'dabigatran'];
const simple = ['enoxaparina', 'bemiparina', 'tinzaparina', 'fondaparinux', ...acod, 'aas', 'triflusal'];
const ids = ['heparina_sodica', ...simple];

test('Anticoagulantes: fichas e índice coherentes; consulta sin órdenes automáticas', () => {
  for (const id of ids) {
    const d = drug(id);
    assert.ok(d, id);
    assert.equal(d.group, 'Antiagregantes y anticoagulantes');
    assert.ok(d.sources.some((x) => x[1].includes('cima.aemps.es')), id);
    const i = ctx.window.VADE_INDICE.find((x) => x.id === id);
    assert.ok(i, id);
    assert.equal(i.reviewed, d.reviewed, id);
    assert.equal(i.name, d.name, id);
    if (simple.includes(id)) {
      for (const key of ['mathInfusion','hourlyInfusion','minuteInfusion','infusionReference','special','bolusCalc','copyPautas']) assert.equal(d[key], undefined, id + ' ' + key);
      assert.ok(!(d.doseRows || []).some((x) => x.copy), id);
    }
  }
  assert.equal(drug('acenocumarol'), undefined);
  const hnf = drug('heparina_sodica');
  assert.equal(hnf.reviewed, false);
  assert.match(hnf.preparationDetail, /250 ml de volumen final de SG 5 % \(100 UI\/ml\)/);
  assert.match(hnf.preparationDetail, /retirar 25 ml.*5 viales/);
  assert.match(hnf.preparationDetail, /retirar 5 ml.*1 vial/);
  assert.doesNotMatch(hnf.preparationDetail, /500 ml/);
  assert.match(hnf.notes, /Sala admite[n]? SG 5 %/);
  assert.match(hnf.notes, /Rovi.*desaconseja/);
  assert.match(hnf.referenceTable.note, /65–85 s/);
  assert.equal(drug('heparina_sodica').mathInfusion.amount / drug('heparina_sodica').mathInfusion.volume, 100);
});

test('Anticoagulantes: bandas terapéuticas, concentración y límites por indicación', () => {
  const bem = drug('bemiparina').referenceTable.rows;
  assert.deepEqual(Array.from(bem, (r) => r[0]), ['<50','50–70','71–100','101–120','>120']);
  for (const row of bem.slice(0,4)) assert.equal(Number(row[1].replace('.', '')) / Number(row[2].replace(',', '.')), 25000);
  const tin = drug('tinzaparina').referenceTable.rows;
  assert.equal(tin.length, 13);
  for (let i=0; i<tin.length; i++) {
    const [range, dose, volume] = tin[i];
    assert.equal(Math.round(Number(dose.replace('.', '')) / Number(volume.replace(',', '.'))), 20000);
    if (i) assert.equal(Number(range.split('–')[0]), Number(tin[i-1][0].split('–')[1])+1);
  }
  const f = drug('fondaparinux');
  assert.deepEqual(Array.from(f.referenceTable.rows, (r) => r[0]), ['<50','50–100','>100']);
  assert.match(f.dosing, /TVP\/TEP: <30 ml\/min, contraindicado/);
  assert.match(f.dosing, /IAMCEST con fibrinólisis o sin reperfusión inicial/);
  assert.match(f.dosing, /No utilizar en ICP primaria/);
  assert.doesNotMatch(f.contraindication, /antecedente.*TIH|antecedente.*heparina/i);
  assert.match(drug('enoxaparina').dosing, /ClCr 15–30 ml\/min/);
  assert.match(drug('apixaban').dosing, /al menos 2 de 3 criterios/);
  assert.match(drug('rivaroxaban').dosing, /modelo farmacocinético, dosis no estudiada clínicamente/);
  assert.match(drug('edoxaban').dosing, /ClCr 15–50 ml\/min, peso ≤60 kg/);
  assert.match(drug('dabigatran').contraindication, /ClCr <30 ml\/min/);
  assert.match(drug('dabigatran').administration, /no abrir ni triturar/);
  assert.match(drug('aas').preparationDetail, /180 mg\/ml de acetilsalicilato de lisina, equivalentes a 100 mg\/ml de AAS/);
  assert.match(drug('aas').preparationDetail, /2,5 ml.*450 mg de sal y 250 mg de AAS/);
  for (const id of ['bemiparina', 'tinzaparina']) {
    assert.ok(drug(id).sources.some((s) => s[1] === 'padua.html'));
    assert.ok(drug(id).sources.some((s) => s[1] === 'caprini.html'));
    assert.ok(!drug(id).sources.some((s) => /improve/i.test(s[0])));
  }
});

test('Anticoagulantes: fichas y tablas visibles en móvil y escritorio sin botones de pauta', async () => {
  await con('vademecum_clinico.html#bemiparina', async (c) => {
    const p = c.page;
    await p.waitForFunction(() => window.VADE_DRUGS && document.querySelector('#drugDetail h2')?.textContent === 'Bemiparina');
    const ir = async (id) => {
      await p.evaluate((i) => { location.hash = '#' + i; }, id);
      await p.waitForFunction((name) => document.querySelector('#drugDetail h2')?.textContent === name, drug(id).name);
    };
    for (const size of [{width:1280,height:800},{width:390,height:844}]) {
      await p.setViewportSize(size);
      for (const id of ids) {
        await ir(id);
        const det = p.locator('#drugDetail .detailDose');
        await det.evaluate((d) => { d.open = true; });
        if (drug(id).referenceTable) {
          assert.equal(await det.locator('tbody tr').count(), drug(id).referenceTable.rows.length, id);
          assert.equal(await det.locator('table').isVisible(), true, id);
        }
        assert.equal(await p.locator('#drugDetail .pautaCopiar').isVisible(), false, id);
        assert.equal(await p.locator('#drugDetail .pautaElegir, #drugDetail .cellChoice:not([data-calc])').count(), 0, id);
        assert.match(await p.locator('#drugDetail').innerText(), /Fuentes bibliográficas/, id);
      }
    }
    await ir('heparina_sodica');
    await p.fill('#pesoFicha', '70');
    await p.locator('#pesoFicha').dispatchEvent('input');
    const panel = p.locator('section.specialInfusion', {hasText:'Conversión de dosis prescrita a velocidad'});
    await panel.locator('label',{hasText:'Dosis prescrita'}).locator('input').fill('18');
    assert.match(await panel.innerText(), /12,6 ml\/h/);
    await ir('bemiparina');
    await p.locator('#drugDetail .sourcesDisclosure').evaluate((d) => { d.open = true; });
    assert.equal(await p.locator('#drugDetail a[href="padua.html"]').count(), 1);
    assert.equal(await p.locator('#drugDetail a[href="caprini.html"]').count(), 1);
    assert.deepEqual(c.errores, []);
  });
});
