/* Polipíldoras (apartado 4 de la revisión de tratamientos): window.TreatmentPolypills.
 * Datos: src/tratamientos/polipildoras_datos.ts (generado del Nomenclátor del SNS con
 * tests/polipildoras_nomenclator.js). Las listas de estos casos son inventadas. */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar} = require('./tratamientos/lector.js');

const ctx = cargar.contexto();
const A = ctx.TreatmentAnalyzer, P = ctx.TreatmentPolypills;
function proponer(texto) {
  const r = A.parse(texto);
  for (const m of r.items) m.slotAmounts = A.suggestedSchedule(m) || [0, 0, 0, 0, 0];
  return JSON.parse(JSON.stringify(P.evaluar(r.items, {unitsPerDose: A.unitsPerDose, isInhaler: A.isInhaler, displayName: A.displayName})));
}
const clave = (p) => p.pa.join('+');

test('Enalapril 20 + hidroclorotiazida 12,5: misma dosis en una presentación', () => {
  const [p] = proponer('Enalapril 20 mg 1-0-0\nHidroclorotiazida 12,5 mg 1-0-0');
  assert.equal(clave(p), 'enalapril+hctz');
  assert.deepEqual(p.coincide.d, [20, 12.5]);
  assert.ok(p.coincide.m.includes('Co-Renitec'));
});

test('Con otra dosis (hidroclorotiazida 25) se propone, pero sin «misma dosis»', () => {
  const [p] = proponer('Enalapril 20 mg 1-0-0\nHidroclorotiazida 25 mg 1-0-0');
  assert.equal(clave(p), 'enalapril+hctz');
  assert.equal(p.coincide, null);
  assert.deepEqual(p.dosisActual, [20, 25]);
});

test('Una asociación ya tomada (Olmetec Plus) + amlodipino → triple con la misma dosis', () => {
  const ps = proponer('Olmetec plus 20/12,5 mg 1-0-0\nAmlodipino 5 mg 1-0-0');
  assert.equal(clave(ps[0]), 'olmesartan+amlodipino+hctz');
  assert.deepEqual(ps[0].coincide.d, [20, 5, 12.5]);
});

test('Metformina c12h + sitagliptina c24h: dosis diaria igual a 50/1000 cada 12 h', () => {
  const [p] = proponer('Metformina 1000 mg 1-0-1\nSitagliptina 100 mg 1-0-0');
  assert.equal(clave(p), 'sitagliptina+metformina');
  assert.deepEqual(p.coincide.d, [50, 1000]);
  assert.equal(p.coincide.tomas, 2);
});

test('Prevención secundaria: AAS + atorvastatina + ramipril → Trinomia; avisa de franjas distintas', () => {
  const ps = proponer('AAS 100 mg 0-1-0\nAtorvastatina 20 mg 0-0-1\nRamipril 5 mg 1-0-0');
  assert.equal(clave(ps[0]), 'aas+atorvastatina+ramipril');
  assert.deepEqual(ps[0].coincide.d, [100, 20, 5]);
  assert.equal(ps[0].franjasDistintas, true);
  // Con la triple a la misma dosis no se repiten las parejas que caben dentro.
  assert.ok(!ps.some((p) => clave(p) === 'ramipril+amlodipino'));
});

test('Levodopa/carbidopa + entacapona con las mismas tomas → Stalevo por toma', () => {
  const [p] = proponer('Sinemet plus 25/100 mg 1-1-1\nEntacapona 200 mg 1-1-1');
  assert.equal(clave(p), 'levodopa+carbidopa+entacapona');
  assert.deepEqual(p.coincide.d, [100, 25, 200]);
});

test('Inhaladores: LAMA + CI/LABA → dispositivos con triple terapia', () => {
  const ps = proponer('Spiriva 18 mcg inhalado 1-0-0\nRelvar ellipta 92/22 1 inh cada 24 h');
  assert.ok(ps.length >= 3);
  assert.ok(ps.every((p) => p.tipo === 'inhalado' && p.clases.join() === 'CI,LABA,LAMA'));
  // Primero la que comparte más principios con lo que ya usa (fluticasona/vilanterol).
  assert.equal(clave(ps[0]), 'fluticasona+umeclidinio+vilanterol');
});

test('Sin propuestas: un solo fármaco por grupo, agudos, excluidos o repetidos', () => {
  assert.equal(proponer('Enalapril 20 mg 1-0-0\nOmeprazol 20 mg 1-0-0').length, 0);
  const r = A.parse('Enalapril 20 mg 1-0-0\nHidroclorotiazida 12,5 mg 1-0-0');
  r.items[1].excluded = true;
  assert.equal(P.evaluar(r.items, {unitsPerDose: A.unitsPerDose}).length, 0);
  // Hidroclorotiazida dos veces: es una duplicidad, no una polipíldora.
  assert.ok(!proponer('Olmetec plus 20/12,5 mg 1-0-0\nHidroclorotiazida 25 mg 1-0-0\nAmlodipino 5 mg 1-0-0')
    .some((p) => p.pa.includes('hctz') && p.pa.includes('amlodipino')));
});

test('Datos: cada presentación oral tiene una dosis por principio y valores razonables', () => {
  const datos = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'src', 'tratamientos', 'polipildoras_datos.ts'), 'utf8');
  const lista = JSON.parse(datos.match(/ASOCIACIONES: Asociacion\[\] = (\[[\s\S]*\]);/)[1]);
  assert.ok(lista.length >= 60);
  for (const a of lista) {
    assert.ok(a.pres.length, a.pa.join('+') + ' sin presentaciones');
    for (const p of a.pres) {
      assert.ok(p.m.length || p.efg, a.pa.join('+') + ' sin marca ni genérico');
      if (!p.d) continue;
      assert.equal(p.d.length, a.pa.length, a.pa.join('+'));
      for (const v of p.d) assert.ok(Number.isFinite(v) && v > 0);
      const d = Object.fromEntries(a.pa.map((k, i) => [k, p.d[i]]));
      if (d.metformina) assert.ok(d.metformina >= 500, 'metformina ' + d.metformina);
      if (d.hctz) assert.ok([6, 12.5, 25, 50].includes(d.hctz), 'hidroclorotiazida ' + d.hctz);
      if (d.amlodipino) assert.ok([2.5, 5, 10].includes(d.amlodipino), 'amlodipino ' + d.amlodipino);
      if (d.ezetimiba) assert.equal(d.ezetimiba, 10);
      if (d.aas) assert.equal(d.aas, 100);
    }
  }
});
