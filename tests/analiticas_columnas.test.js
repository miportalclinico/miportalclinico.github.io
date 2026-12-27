// Analíticas · tablas con una columna por fecha: elegir fecha o ver la evolución.
// node --test tests/analiticas_columnas.test.js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./analiticas/lector');
const { con } = require('./ayudas');

const L = cargar();
const TABLA = 'Prueba\t12/12/2026\t13/12/2026\t14/12/2026\tUnidad\tRef\nCreatinina\t2,1\t1,8\t1,4\tmg/dL\t0,7-1,2\nPotasio\t5,9\t\t4,4\tmEq/L\t3,5-5,1\nHemoglobina\t8,1\t9,0\t9,2\tg/dL\t12-16';
const informe = (t) => L.format(L.parse(t), { ...L.defaults }).output;

test('Con tabuladores: cada fecha lleva sus valores; la casilla vacía no se rellena', () => {
  const d = L.dateTable(TABLA);
  assert.deepEqual([...d.columns.map((c) => c.label)], ['12/12/2026', '13/12/2026', '14/12/2026']);
  assert.match(informe(d.columns[0].text), /Hb 8,1 g\/dL[^]*creatinina 2,1 mg\/dL, K 5,9 mEq\/L/);
  assert.match(informe(d.columns[1].text), /creatinina 1,8 mg\/dL\./);
  assert.doesNotMatch(informe(d.columns[1].text), / K /);
  const e = L.evolution(d, { ...L.defaults });
  assert.match(e, /creatinina 2,1 -> 1,8 -> 1,4 mg\/dL, K 5,9 \(12\/12\) -> 4,4 \(14\/12\) mEq\/L/);
});

test('Con espacios: orden cronológico, y si faltan o sobran cifras se avisa sin repartirlas', () => {
  const d = L.dateTable('Bioquímica  14/12/2026  12/12/2026\nCreatinina  1,4  2,1 *  mg/dL  0,7 - 1,2\nLeucocitos  14,3  12,1  10^3/µL  (4 - 11)\nPlaquetas 98000\nSodio 131 136 145 mmol/L');
  assert.equal(d.columns[0].label, '12/12/2026');
  assert.match(informe(d.columns[0].text), /Leucocitos 12\.100\/mm3[^]*creatinina 2,1 mg\/dL/);
  assert.match(L.evolution(d, { ...L.defaults }), /Leucocitos 12\.100 -> 14\.300\/mm3/);
  assert.deepEqual([...d.notes.map((n) => n.line)], ['Plaquetas', 'Sodio']);
});

test('Diciembre y enero sin año: enero va detrás', () => {
  const d = L.dateTable('Prueba\t02/01\t30/12\nGlucosa\t98\t120');
  assert.deepEqual([...d.columns.map((c) => c.label)], ['30/12', '02/01']);
});

test('Una sola fecha, o fechas que no son columnas: sin cambios', () => {
  for (const t of ['Fecha: 12/12/2026 08:00\nCreatinina 1,2 mg/dL', 'Fecha extracción 12/12/2026  Fecha validación 13/12/2026\nCreatinina 1,2 mg/dL', 'Creatinina 1.2 2.1 mg/dL']) assert.equal(L.dateTable(t), null);
});

test('Sin fila de fechas, varias cifras antes de la unidad no entran juntas en el informe', () => {
  const p = L.parse('Creatinina  2,1  1,8  1,4  mg/dL\nLeucocitos 14,3 10^3/µL');
  assert.deepEqual([...p.items.map((e) => e.key)], ['leucocitos']);
  assert.match(p.unrecognized[0].reason, /varias fechas/);
});

test('En la página: la más reciente al procesar, otra fecha y «Evolución»', () => con('editor_analiticas.html', async (c) => {
  const salida = () => c.page.inputValue('#outputText');
  await c.page.fill('#rawInput', TABLA);
  await c.page.click('#processBtn');
  assert.match(await salida(), /creatinina 1,4 mg/);
  await c.page.click('#dateBar button:has-text("12/12/2026")');
  assert.match(await salida(), /creatinina 2,1 mg/);
  await c.page.click('#dateBar button:has-text("Evolución")');
  assert.match(await salida(), /^Evolución \(12\/12 -> 13\/12 -> 14\/12\):[^]*creatinina 2,1 -> 1,8 -> 1,4 mg\/dL/);
  await c.page.click('#clearBtn', { force: true }).catch(() => c.page.evaluate(() => document.getElementById('clearBtn').click()));
  assert.equal(await c.page.locator('#dateBar').isVisible(), false);
  await c.page.fill('#rawInput', 'Creatinina 1,2 mg/dL');
  await c.page.evaluate(() => document.getElementById('processBtn').click());
  assert.equal(await c.page.locator('#dateBar').isVisible(), false);
}));
