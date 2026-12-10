// Desnutrición: cribado (MUST, NRS-2002, MNA-SF), diagnóstico GLIM y CONUT.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const D = require(path.join(__dirname, '..', 'desnutricion.js'));
const { con } = require('./ayudas');

test('Desnutrición · MUST (BAPEN 2003)', () => {
  // IMC >20 → 0; 18,5–20 → 1; <18,5 → 2. Pérdida <5 → 0; 5–10 → 1; >10 → 2.
  assert.equal(D.mustImc(20.1), 0); assert.equal(D.mustImc(20), 1); assert.equal(D.mustImc(18.5), 1); assert.equal(D.mustImc(18.4), 2);
  assert.equal(D.mustPerdida(4.9), 0); assert.equal(D.mustPerdida(5), 1); assert.equal(D.mustPerdida(10), 1); assert.equal(D.mustPerdida(10.1), 2);
  assert.equal(D.must({ imcPts: 0, perdidaPts: 0, agudo: false }).riesgo, 'bajo');
  assert.equal(D.must({ imcPts: 1, perdidaPts: 0, agudo: false }).riesgo, 'intermedio');
  const r = D.must({ imcPts: 0, perdidaPts: 0, agudo: true, ambito: 'comunidad' });
  assert.equal(r.total, 2); assert.equal(r.riesgo, 'alto'); assert.match(r.plan, /Tratar/);
});

test('Desnutrición · NRS-2002 (Kondrup 2003)', () => {
  assert.equal(D.nrs({ previo: [false, false, false, false] }).inicialNegativo, true);
  // Estado 2 + gravedad 1 + edad ≥70 → 4: en riesgo (≥3).
  let r = D.nrs({ previo: [true, false, false, false], estado: 2, gravedad: 1, edad70: true });
  assert.equal(r.total, 4); assert.equal(r.positivo, true);
  r = D.nrs({ previo: [false, true, false, false], estado: 1, gravedad: 1, edad70: false });
  assert.equal(r.total, 2); assert.equal(r.positivo, false);
});

test('Desnutrición · MNA-SF (Rubenstein 2001, Kaiser 2009)', () => {
  assert.equal(D.mnaImc(18.9), 0); assert.equal(D.mnaImc(19), 1); assert.equal(D.mnaImc(21), 2); assert.equal(D.mnaImc(23), 3);
  assert.equal(D.mnaPerdidaKg(3.5), 0); assert.equal(D.mnaPerdidaKg(2), 2); assert.equal(D.mnaPerdidaKg(0.5), 3);
  assert.match(D.mnaSf({ a: 2, b: 3, c: 2, d: 2, e: 2, f: 3 }).titulo, /normal/); // 14
  assert.match(D.mnaSf({ a: 1, b: 2, c: 1, d: 2, e: 2, f: 3 }).titulo, /Riesgo/); // 11
  assert.match(D.mnaSf({ a: 0, b: 0, c: 1, d: 2, e: 2, f: 2 }).titulo, /^Desnutrición/); // 7
});

test('Desnutrición · GLIM (Cederholm 2019) y CONUT (Ulíbarri 2005)', () => {
  // Pérdida: ≤6 meses >5 % moderada, >10 % grave; >6 meses >10 % moderada, >20 % grave.
  assert.equal(D.glimPerdida(5, 3), 0); assert.equal(D.glimPerdida(6, 3), 1); assert.equal(D.glimPerdida(11, 6), 2);
  assert.equal(D.glimPerdida(9, 12), 0); assert.equal(D.glimPerdida(15, 12), 1); assert.equal(D.glimPerdida(21, 12), 2);
  // IMC: <70 años <20 (grave <18,5); ≥70 años <22 (grave <20).
  assert.equal(D.glimImc(19, false), 1); assert.equal(D.glimImc(18, false), 2); assert.equal(D.glimImc(21, true), 1); assert.equal(D.glimImc(19.5, true), 2); assert.equal(D.glimImc(21, false), 0);
  // Fenotípico sin etiológico: no diagnostica.
  assert.equal(D.glim({ perdida: 2, imc: 0, musculo: 0, ingesta: false, inflamacion: 'ayuno' }).diagnostico, false);
  let r = D.glim({ perdida: 1, imc: 0, musculo: null, ingesta: null, inflamacion: 'cronica' });
  assert.equal(r.diagnostico, true); assert.equal(r.grave, false); assert.match(r.texto, /moderada.*crónica con inflamación/);
  r = D.glim({ perdida: 1, imc: 2, musculo: 0, ingesta: true, inflamacion: 'ayuno' });
  assert.equal(r.grave, true); assert.match(r.texto, /ayuno/);
  assert.equal(D.conut({ alb: 0, linf: 1, col: 0 }).grado, 'normal');
  assert.equal(D.conut({ alb: 2, linf: 1, col: 1 }).grado, 'leve');
  assert.equal(D.conut({ alb: 4, linf: 2, col: 1 }).grado, 'moderado');
  assert.equal(D.conut({ alb: 6, linf: 3, col: 3 }).grado, 'grave');
});

test('Desnutrición · página: datos → MUST y GLIM marcados solos', () => con('cribado_desnutricion.html', async (c) => {
  // 75 años, 52 kg, 165 cm (IMC 19,1), antes 60 kg hace 3 meses (13,3 %).
  await c.opcion('edad', '70');
  await c.escribir('peso', 52); await c.escribir('talla', 165); await c.escribir('pesoPrevio', 60); await c.opcion('periodo', '3');
  assert.match(await c.texto('datosInfo'), /IMC 19,1.*13,3 %/);
  await c.opcion('mustAgudo', '0');
  assert.equal(await c.texto('cribado'), '3/6'); // IMC 1 + pérdida 2
  assert.match(await c.texto('cribadoDet'), /MUST · alto/);
  await c.opcion('glimInflamacion', 'cronica');
  assert.equal(await c.texto('glim'), 'Grave');
  assert.match(await c.texto('report'), /MUST 3 \(riesgo alto\)[\s\S]*desnutrición grave \(estadio 2\) relacionada con enfermedad crónica/);
  // Corrección manual de un botón deducido: se respeta.
  await c.opcion('glimPerdida', '1'); await c.opcion('glimImc', '1');
  assert.equal(await c.texto('glim'), 'Moderada');
  // NRS-2002: estado 2 + gravedad 1 + edad ≥70 = 4.
  await c.opcion('escala', 'nrs');
  await c.opcion('nrsPrevio2', '1'); await c.opcion('nrsPrevio3', '0'); await c.opcion('nrsEstado', '2'); await c.opcion('nrsGravedad', '1');
  assert.equal(await c.texto('cribado'), '4/7');
  // CONUT 2+2+1 = 5 → moderado.
  await c.opcion('conutAlb', '2'); await c.opcion('conutLinf', '2'); await c.opcion('conutCol', '1');
  assert.match(await c.texto('conutDet'), /moderado/);
}));

const SU = require(path.join(__dirname, '..', 'suplementos.js'));
const SO = require(path.join(__dirname, '..', 'sonda.js'));

test('Suplementos: indicación y tipo de fórmula', () => {
  const base = { deglucion: 'normal', intestino: true, ingesta: '50', dieta: true, tipo: 'mixta', peso: 60 };
  let r = SU.recomendar(base);
  assert.equal(r.indicacion, 'suplementos'); assert.match(r.formula.texto, /polimérica, hipercalórica, hiperproteica, con fibra/);
  // 30 kcal/kg × 60 = 1800; come 62,5 % → faltan 680 kcal → 2 envases.
  assert.equal(r.deficit.kcal, 680); assert.equal(r.pauta.envases, 2);
  assert.equal(SU.recomendar({ ...base, ingesta: '75' }).indicacion, 'dieta');
  assert.equal(SU.recomendar({ ...base, dieta: false }).indicacion, 'dietaPrimero');
  assert.equal(SU.recomendar({ ...base, intestino: false }).indicacion, 'parenteral');
  assert.equal(SU.recomendar({ ...base, deglucion: 'no' }).indicacion, 'sonda');
  r = SU.recomendar({ ...base, deglucion: 'soloLiquidos' });
  assert.equal(r.indicacion, 'enteralOral'); assert.equal(r.pauta.envases, 6); // 1800 / 300
  assert.match(SU.recomendar({ ...base, pat: ['diabetes'] }).formula.texto, /específica para diabetes/);
  assert.match(SU.recomendar({ ...base, tipo: 'calorica', pat: ['ercSin'] }).formula.texto, /normoproteica.*ERC sin diálisis/);
  assert.match(SU.recomendar({ ...base, pat: ['malabsorcion'] }).formula.texto, /oligomérica.*sin fibra/);
  // Déficit pequeño: 1 envase.
  assert.equal(SU.recomendar({ ...base, kcal: 1500, ingesta: '50', tipo: 'proteica' }).pauta.envases, 2);
  assert.equal(SU.recomendar({ ...base, kcal: 800, ingesta: '50', tipo: 'proteica' }).pauta.envases, 1);
});

test('Nutrición por sonda: vía, ritmo, progresión y realimentación', () => {
  assert.equal(SO.via(false, false).id, 'sng'); assert.equal(SO.via(false, true).id, 'sny');
  assert.equal(SO.via(true, false).id, 'peg'); assert.equal(SO.via(true, true).id, 'yey');
  // NICE CG32: alto con 1 mayor o 2 menores.
  assert.equal(SO.realimentacion({ mayores: ['imc16'], menores: [] }).alto, true);
  assert.equal(SO.realimentacion({ mayores: [], menores: ['imc185'] }).alto, false);
  assert.equal(SO.realimentacion({ mayores: [], menores: ['imc185', 'alcohol'], extremo: true }).kcalKgInicio, 5);
  // 60 kg × 25 kcal/kg = 1500 kcal = 1500 ml de 1 kcal/ml → 62,5 ml/h en 24 h ≈ 65 ml/h.
  const sng = SO.via(false, false);
  let p = SO.plan({ peso: 60, kcalKg: 25, densidad: '1', modo: 'continua', horas: 24, previa: 'comia', via: sng });
  assert.equal(p.vol, 1500); assert.equal(p.ritmo, 65); assert.deepEqual(p.pasos.map((x) => x.ritmo), [30, 45, 65]);
  // Agua: 30 ml/kg = 1800; fórmula 84 % = 1260; lavados 6 × 30 = 180 → faltan 360.
  assert.equal(p.aguaExtra, 360);
  p = SO.plan({ peso: 60, kcalKg: 25, densidad: '1', modo: 'continua', horas: 24, previa: 'ayuno', via: sng });
  assert.equal(p.inicio, 25);
  // Realimentación: 10 kcal/kg = 600 kcal el día 1 → 25 ml/h; día 5 objetivo.
  p = SO.plan({ peso: 60, kcalKg: 25, densidad: '1', modo: 'continua', horas: 24, previa: 'ayuno', via: sng, realim: SO.realimentacion({ mayores: ['ayuno10'] }) });
  assert.equal(p.pasos[0].kcal, 600); assert.equal(p.pasos[0].valor, 25); assert.equal(p.pasos[4].kcal, 1500);
  // Sonda pospilórica: siempre continua aunque se pidan bolos.
  assert.equal(SO.plan({ peso: 60, kcalKg: 25, densidad: '1', modo: 'bolos', previa: 'comia', via: SO.via(false, true) }).modo, 'continua');
  // Bolos: 1500 ml en 5 tomas de 300 ml.
  p = SO.plan({ peso: 60, kcalKg: 25, densidad: '1', modo: 'bolos', previa: 'comia', via: sng });
  assert.equal(p.tomas.n, 5); assert.equal(p.tomas.ml, 300);
});

test('Suplementos y sonda: las páginas generan la pauta copiable', async () => {
  await con('suplementos_nutricionales.html', async (c) => {
    await c.opcion('deglucion', 'normal'); await c.opcion('intestino', '1'); await c.opcion('ingesta', '25'); await c.opcion('dieta', '1');
    await c.escribir('peso', 60); await c.casilla('pat-cancer');
    assert.match(await c.texto('report'), /hipercalórica, hiperproteica[\s\S]*2 envases al día/);
    assert.equal(await c.texto('pauta'), '2 envases/día');
  });
  await con('nutricion_sonda.html', async (c) => {
    await c.opcion('duracion', 'corta'); await c.opcion('aspiracion', '0'); await c.escribir('peso', 60); await c.opcion('kcalKg', '25');
    await c.opcion('previa', 'comia'); await c.opcion('densidad', '1'); await c.opcion('modo', 'continua24');
    assert.equal(await c.texto('ritmo'), '65 ml/h');
    assert.match(await c.texto('report'), /sonda nasogástrica[\s\S]*Día 1: 30 ml\/h/);
    await c.casilla('ra-imc16');
    assert.match(await c.texto('report'), /realimentación: tiamina 100 mg/);
  });
});
