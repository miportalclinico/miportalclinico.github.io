'use strict';
// Antitrombóticos periprocedimiento (antitromboticos.html + antitromboticos.js).
// Casos del consenso español 2025 (figuras 1 y 2, tablas 1 y 2 y material adicional), ESGE/BSG 2021,
// ESC 2022, CIRSE 2021 y ESAIC/ESRA 2022.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../antitromboticos.js');
const { con } = require('./ayudas');

const BASE = { modo: 'prog', ap: [], indac: 'fa', detac: 'cha', tap: 't13' };
const calc = (o) => A.calcular({ ...BASE, ...o });
const una = (o, i = 0) => { const r = calc(o); assert.deepEqual(r.falta, [], JSON.stringify(o)); return r.pautas[i]; };
const dias = (o, n) => assert.equal(una(o).dias, n, JSON.stringify(o));

test('Antitrombóticos: riesgo de sangrado de cada procedimiento', () => {
  const R = {
    min: 'picc artrocentesis mcp cv corona catarata piel paafsup recambio',
    bajo: 'paracentesis toracocentesis drenaje cvc arteria absceso aspirado endodx polipo1 cprest usesin bal bagsup artrosc fxmenor dental cisto',
    mod: 'dentalc dialisis traqueo bmo ebus bhepty bprost hernia cole procto tiroides rtu protesis cadera fxmayor',
    alto: 'pl pericardio polipo cpre peg usecon varices dilat tbb bhep brenal bprof drabd nefro abdomen uro pulmon revision',
    crit: 'critica'
  };
  for (const [r, ids] of Object.entries(R)) for (const id of ids.split(' ')) assert.equal(A.proc(id).riesgo, r, id);
  assert.equal(Object.values(R).join(' ').split(' ').length, A.PROCS.length - 1);   // todos menos «Otro»
});

test('Antitrombóticos: días sin ACOD según ClCr y riesgo', () => {
  for (const ac of ['api', 'riv', 'edo']) for (const [clcr, bajo, alto] of [['c80', 1, 2], ['c50', 1, 2], ['c30', 1, 2], ['c15', 2, 3]]) {
    dias({ proc: 'paracentesis', ac, clcr }, bajo); dias({ proc: 'cole', ac, clcr }, alto); dias({ proc: 'pl', ac, clcr }, alto);
  }
  for (const [clcr, bajo, alto] of [['c80', 1, 2], ['c50', 2, 3], ['c30', 3, 4]]) {
    dias({ proc: 'dental', ac: 'dab', clcr }, bajo); dias({ proc: 'abdomen', ac: 'dab', clcr }, alto);
  }
  assert.equal(una({ proc: 'cole', ac: 'dab', clcr: 'c15' }).accion, 'consultar');
  assert.equal(una({ proc: 'artrocentesis', ac: 'riv', clcr: 'c80' }).accion, 'ajustar');
  assert.equal(una({ proc: 'endodx', ac: 'api' }).accion, 'ajustar');
  assert.equal(una({ proc: 'polipo', ac: 'dab', clcr: 'c30' }).ultima, 5);
  assert.equal(una({ proc: 'hernia', neuro: true, ac: 'riv', clcr: 'c50' }).ultima, 3);   // 72 h
  assert.equal(una({ proc: 'hernia', neuro: true, ac: 'hbpm', hbpm: 'ter', clcr: 'c15' }).horas, 48);
});

test('Antitrombóticos: acenocumarol y warfarina, y puente solo con riesgo trombótico alto', () => {
  dias({ proc: 'cole', ac: 'sin', inr: 'rango' }, 3); dias({ proc: 'cole', ac: 'war', inr: 'rango' }, 5);
  dias({ proc: 'cole', ac: 'sin', inr: 'bajo' }, 2); dias({ proc: 'cole', ac: 'war', inr: 'bajo' }, 4);
  assert.equal(una({ proc: 'endodx', ac: 'sin' }).accion, 'mantener');
  assert.equal(una({ proc: 'cole', ac: 'sin', inr: 'rango' }).puente, 'Sin heparina puente.');
  assert.match(una({ proc: 'cole', ac: 'sin', inr: 'rango', detac: 'cha7' }).puente, /HBPM/);
  assert.equal(una({ proc: 'cole', ac: 'api', clcr: 'c80', detac: 'cha7' }).puente, 'Sin heparina puente.');
});

test('Antitrombóticos: riesgo trombótico y motivos', () => {
  for (const [t, f, x] of [['t1', '', 'alto'], ['t3', 'no', 'moderado'], ['t3', 'si', 'alto'], ['t6', '', 'moderado'], ['t12', 'no', 'bajo'], ['t12', 'si', 'moderado'], ['t13', '', 'bajo']]) assert.equal(A.trombAP('icp', t, f), x, t + f);
  for (const [i, d, x] of [['fa', 'cha', 'no'], ['fa', 'cha7', 'alto'], ['etv', 'nueva', 'alto'], ['etv', 'vieja', 'no'], ['valv', 'mi', 'alto'], ['valv', 'ao', 'no'], ['otra', 'saf', 'alto']]) assert.equal(A.trombAC(i, d), x, i + d);
  // Con ACOD no se ofrece la prótesis mecánica
  for (const ac of ['api', 'riv', 'edo', 'dab']) {
    assert(!A.motivosAC(ac).includes('valv'));
    assert(calc({ proc: 'cole', ac, clcr: 'c80', indac: 'valv', detac: 'mi' }).falta.includes('indac'));
  }
  assert(A.motivosAC('sin').includes('valv'));
});

test('Antitrombóticos: antiagregantes', () => {
  const ap = (proc, lista, motivo, i = 0, tap = 't13') => una({ proc, ap: lista, motivo, tap }, i);
  assert.equal(ap('cole', ['aas'], 'sinicp').dias, 3);
  assert.equal(ap('cole', ['aas'], 'icp').accion, 'mantener');
  assert.equal(ap('critica', ['aas'], 'sinicp').dias, 7);
  assert.equal(ap('critica', ['aas'], 'icp').accion, 'consultar');
  for (const p of ['pl', 'polipo', 'brenal', 'dental']) assert.equal(ap(p, ['aas'], 'sinicp').accion, 'mantener', p);
  assert.equal(ap('polipo', ['clo'], 'sinicp').dias, 7);
  assert.equal(ap('corona', ['clo'], 'icp').accion, 'mantener');
  assert.equal(ap('cole', ['aas', 'clo'], 'icp', 1).dias, 5);
  assert.equal(ap('cole', ['clo'], 'icp', 0, 't1').accion, 'consultar');
  // Combinaciones: uno solo, o AAS (o triflusal) más otro
  for (const l of [['aas', 'tic'], ['tri', 'clo'], ['cil']]) assert.equal(A.apCompatible(l), true, l.join());
  for (const l of [['clo', 'tic'], ['clo', 'cil'], ['aas', 'tri'], ['aas', 'clo', 'cil']]) assert.equal(A.apCompatible(l), false, l.join());
  assert.deepEqual(A.apMarcar(['aas', 'clo'], 'pra'), ['aas', 'pra']);
});

test('Antitrombóticos: urgente', () => {
  const u = (o) => una({ modo: 'urg', proc: 'abdomen', espera: 'no', ...o });
  assert.match(u({ ac: 'sin', inru: 'u2' }).titulo, /25 UI/); assert.match(u({ ac: 'sin', inru: 'u4' }).titulo, /35 UI/); assert.match(u({ ac: 'sin', inru: 'u6' }).titulo, /50 UI/);
  assert.equal(u({ ac: 'sin', inru: 'u0' }).accion, 'listo');
  assert.doesNotMatch(u({ ac: 'sin', inru: 'u4', espera: 'si' }).titulo, /UI/);
  assert.equal(u({ ac: 'dab', clcr: 'c50', ult: 'h16', coag: 'ok' }).accion, 'revertir');
  assert.equal(u({ ac: 'dab', clcr: 'c50', ult: 'h24', coag: 'ok' }).accion, 'listo');
  assert.equal(u({ ac: 'api', clcr: 'c30', ult: 'h16', coag: 'nd' }).accion, 'listo');
  assert.equal(u({ ac: 'riv', clcr: 'c30', ult: 'h16', coag: 'nd' }).accion, 'revertir');
  assert.equal(u({ ac: 'api', clcr: 'c15', ult: 'h24', coag: 'nivel' }).accion, 'listo');
});

test('Antitrombóticos: ninguna combinación queda sin pauta', () => {
  const VAL = { riesgo: ['min', 'crit'], espera: ['si', 'no'], inr: ['bajo', 'alto'], inru: ['u0', 'u1', 'u6'], clcr: ['c80', 'c30', 'c0'], ult: ['h0', 'h24'], coag: ['nivel', 'nd'], hbpm: ['prof', 'ter'], motivo: ['primaria', 'icp'], tap: ['t1', 't3', 't13'], fac: ['si', 'no'] };
  const valores = (e, k) => (k === 'indac' ? A.motivosAC(e.ac) : k === 'detac' ? Object.keys(A.IND_AC[e.indac][1]) : VAL[k]);
  const recorre = (e) => {
    const r = A.calcular(e);
    if (r.falta.length) { for (const v of valores(e, r.falta[0])) recorre({ ...e, [r.falta[0]]: v }); return; }
    assert.equal(r.pautas.length, (e.ac ? 1 : 0) + e.ap.length);
    for (const p of r.pautas) assert(!/undefined|NaN|null/.test([p.titulo, p.reinicio, p.puente, ...p.notas].join()), JSON.stringify(e));
  };
  for (const p of A.PROCS) for (const modo of ['prog', 'urg']) for (const neuro of [false, true]) {
    for (const ac of Object.keys(A.AC)) recorre({ proc: p.id, modo, neuro, ac, ap: [] });
    for (const ap of [['aas'], ['clo'], ['aas', 'tic'], ['tri'], ['cil']]) recorre({ proc: p.id, modo, neuro, ac: '', ap });
  }
});

test('Antitrombóticos: página, pauta, tablas y enlaces al vademécum', async () => {
  global.window = global.window || {}; require('../vademecum_datos.js');
  const fichas = global.window.VADE_DRUGS.map((d) => d.id);
  for (const id of ['fitomenadiona', 'prothromplex', 'idarucizumab', 'protamina']) assert(fichas.includes(id), id);
  await con('antitromboticos.html', async (c) => {
    const p = c.page, marca = (n, v) => p.click(`label:has(input[name=${n}][value="${v}"])`);
    await p.fill('#buscar', 'colecis'); await p.click('[data-p=cole]');
    await marca('ac', 'sin'); await marca('indac', 'valv');
    await marca('ac', 'api');
    assert.equal(await p.locator('[name=indac][value=valv]').count(), 0);
    assert.match(await p.innerText('#pendiente'), /motivo de la anticoagulación/);
    await marca('ac', 'sin'); await marca('indac', 'fa'); await marca('detac', 'cha7'); await marca('inr', 'rango');
    const t = await p.innerText('#salida');
    assert.match(t, /3 días sin tomarlo/); assert.match(t, /Trombótico: alto/); assert.match(t, /HBPM a dosis de tratamiento/);
    await marca('modo', 'urg'); await marca('espera', 'no'); await marca('inru', 'u4');
    assert.equal(await p.locator('#salida a[href="vademecum_clinico.html#prothromplex"]').count(), 1);
    await marca('vista', 'tablas');
    assert.match(await p.innerText('#tablas'), /Puente antiagregante/);
    assert.deepEqual(c.errores, []);
  });
});
