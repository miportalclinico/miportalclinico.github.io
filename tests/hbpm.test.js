'use strict';
// HBPM (hbpm.html + hbpm.js): dosis de enoxaparina, bemiparina, tinzaparina y dalteparina en la ETV.
// Casos de las fichas técnicas de la AEMPS (CIMA, apartado 4.2), revisadas el 20/12/2026.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hbpm.js');
const { con } = require('./ayudas');

test('HBPM: tratamiento con función renal normal', () => {
  const r = H.calcular({ ind: 'tx', peso: 76, renal: 'normal' });
  assert.equal(r.eno.pauta, 'Enoxaparina 80 mg SC cada 12 h');      // 1 mg/kg c/12 h, redondeo a 10 mg
  assert.match(r.eno.alternativa, /110 mg/);                         // 1,5 mg/kg c/24 h
  assert.equal(r.bem.dosis, '10.000 UI');                            // tramo 71–100 kg
  assert.equal(r.tin.dosis, '13.000 UI (0,65 ml)');                  // 175 UI/kg, tabla de ficha 72–77 kg
  assert.equal(r.dal.pauta, 'Dalteparina 15.000 UI SC cada 24 h');   // 200 UI/kg, jeringa más próxima
});

test('HBPM: límites que el prototipo dejaba sin dosis', () => {
  assert.equal(H.calcular({ ind: 'tx', peso: 70, renal: 'normal' }).bem.dosis, '7.500 UI');   // 50–70 kg
  assert.equal(H.calcular({ ind: 'tx', peso: 100, renal: 'normal' }).bem.dosis, '10.000 UI'); // 71–100 kg
  assert.equal(H.calcular({ ind: 'tx', peso: 130, renal: 'normal' }).bem.dosis, '15.000 UI'); // >120 kg: 115 UI/kg
  const d = H.calcular({ ind: 'tx', peso: 95, renal: 'normal' }).dal;                         // >18.000 UI/día → c/12 h
  assert.equal(d.pauta, 'Dalteparina 10.000 UI SC cada 12 h');
  assert.equal(H.tramoRenal(30), 'normal');
  assert.equal(H.tramoRenal(29.9), 'grave');
  assert.equal(H.tramoRenal(14), 'terminal');
});

test('HBPM: ajuste renal y profilaxis', () => {
  const g = H.calcular({ ind: 'tx', peso: 72, renal: 'grave' });
  assert.equal(g.eno.pauta, 'Enoxaparina 70 mg SC cada 24 h');       // 1 mg/kg c/24 h con ClCr 15–30
  assert.equal(g.bem.dosis, '7.500 UI');                             // 75 % de 10.000
  assert.equal(g.tin.estado, 'no');
  const p = H.calcular({ ind: 'px', peso: 70, renal: 'grave', riesgo: 'elevado' });
  assert.equal(p.eno.dosis, '20 mg');
  assert.equal(p.bem.dosis, '2.500 UI');                             // 3.500 reducida hasta 2.500
  const n = H.calcular({ ind: 'px', peso: 70, renal: 'normal', riesgo: 'moderado' });
  assert.deepEqual([n.eno.dosis, n.bem.dosis, n.tin.dosis, n.dal.dosis], ['40 mg', '2.500 UI', '3.500 UI', '2.500 UI']);
  const c = H.calcular({ ind: 'cancer', peso: 64, renal: 'normal' });
  assert.match(c.dal.pauta, /12\.500 UI .* primer mes; después 10\.000 UI/);   // tabla meses 2–6: 57–68 kg
  for (const k of ['eno', 'bem', 'tin', 'dal']) assert.equal(H.calcular({ ind: 'tx', peso: 70, renal: 'terminal' })[k].estado, 'no');
});

test('HBPM: tablas propias de cada heparina', () => {
  const tin = H.tablaHeparina('tin', 'tx', 'normal').filas;
  const ficha = ['32–37', '38–42', '43–48', '49–54', '55–59', '60–65', '66–71', '72–77', '78–82', '83–88', '89–94', '95–99', '100–105'];
  assert.deepEqual(tin.slice(1, -1).map((f) => f.etiqueta), ficha);
  assert.deepEqual(tin[1].celdas, ['6.000 UI', '0,30 ml']);
  assert.deepEqual(H.tablaHeparina('bem', 'tx', 'normal').filas.map((f) => f.etiqueta), ['<50', '50–70', '71–100', '101–120', '>120']);
  assert.match(H.tablaHeparina('tin', 'tx', 'grave').mensaje, /no recomendada/);
  assert.deepEqual(H.tablaHeparina('dal', 'px', 'normal').filas[0].celdas, ['2.500 UI', '5.000 UI']);
});

test('HBPM: página con pestañas, cálculo y tablas', async () => {
  await con('hbpm.html', async (c) => {
    const p = c.page;
    await p.click('label:has(input[name=ind][value=tx])');
    await p.fill('#peso', '76');
    await p.click('label:has(input[name=renal][value=normal])');
    assert.equal(await p.locator('#tarjetas .hbpm').count(), 4);
    assert.match(await p.locator('#tarjetas').innerText(), /80 mg/);
    await p.click('label:has(input[name=modo][value=tablas])');
    assert.equal(await p.locator('#vistaCalc').isVisible(), false);
    assert.equal(await p.locator('#tablas .tablaHep').count(), 4);
    assert.equal(await p.locator('#tablas tr.sel').count(), 4);       // fila del paciente resaltada en cada tabla
    await p.click('label:has(input[name=tind][value=px])');
    assert.match(await p.locator('#tablas').innerText(), /Riesgo elevado/);
    assert.deepEqual(c.errores, []);
  });
});

test('HBPM: los enlaces antiguos del vademécum llevan a la página', async () => {
  await con('vademecum_clinico.html#enoxaparina', async (c) => {
    await c.page.waitForURL(/hbpm\.html/);
  });
});
