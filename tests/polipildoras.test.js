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

// ---------- Cambiando a un equivalente ----------
function equivalentes(texto) {
  const r = A.parse(texto);
  for (const m of r.items) m.slotAmounts = A.suggestedSchedule(m) || [0, 0, 0, 0, 0];
  return JSON.parse(JSON.stringify(P.equivalentes(r.items, {unitsPerDose: A.unitsPerDose, isInhaler: A.isInhaler, displayName: A.displayName})));
}
const resumen = (p) => clave(p) + ' ' + p.presentacion.d.join('/') + ' ' + p.antes + '>' + p.despues;

test('AAS + atorvastatina 40 → AAS + rosuvastatina 10, con aviso si toma ticagrelor', () => {
  const lista = 'Adiro 100 mg: 0-1-0\nAtorvastatina 40 mg: 0-0-1';
  const ps = equivalentes(lista);
  assert.deepEqual(ps.map(resumen), ['rosuvastatina+aas 10/100 2>1']);
  assert.deepEqual(ps[0].cambios, [{rango: [], de: 'atorvastatina', dosisDe: 40, a: 'rosuvastatina', dosisA: 10, ldl: 47}]);
  assert.equal(ps[0].alerta, '');
  assert.match(equivalentes(lista + '\nTicagrelor 90 mg: 1-0-1')[0].alerta, /ticagrelor/);
});

test('Sin dosis equivalente no se propone nada (atorvastatina 10 y 60)', () => {
  for (const d of [10, 60]) assert.equal(equivalentes('Adiro 100 mg: 0-1-0\nAtorvastatina ' + d + ' mg: 0-0-1').length, 0);
});

test('Dapagliflozina + Janumet → Glyxambi con metformina aparte: mismos comprimidos', () => {
  const [p] = equivalentes('Dapagliflozina 10 mg: 1-0-0\nJanumet 50/1000 mg: 1-0-1');
  assert.equal(resumen(p), 'empagliflozina+linagliptina 10/5 3>3');
  assert.deepEqual(p.aparte, ['metformina']);
});

test('iSGLT2 en dosis partidas con metformina cada 12 h: cuenta la dosis del día', () => {
  // 5/1000 cada 12 h = 10 mg al día.
  assert.deepEqual(equivalentes('Xigduo 5/1000 mg: 1-0-1\nLinagliptina 5 mg: 1-0-0').map(resumen), ['empagliflozina+linagliptina 10/5 3>3']);
  assert.deepEqual(equivalentes('Xigduo 5/1000 mg: 1-0-0\nLinagliptina 5 mg: 1-0-0'), []);
  const [d] = proponer('Dapagliflozina 10 mg: 1-0-0\nMetformina 1000 mg: 1-0-1');
  assert.deepEqual([d.coincide.d, d.coincide.tomas], [[5, 1000], 2]);
  // Empagliflozina con metformina 850 no existe: las partidas de otro iSGLT2, una cada 12 h.
  const e = equivalentes('Empagliflozina 10 mg: 1-0-0\nMetformina 850 mg: 1-0-1');
  assert.deepEqual(e.map((p) => resumen(p) + ' x' + p.presentacion.tomas).sort(), ['canagliflozina+metformina 50/850 3>2 x2', 'dapagliflozina+metformina 5/850 3>2 x2']);
});

test('Dapagliflozina + linagliptina → Glyxambi: ahorra un comprimido', () => {
  assert.deepEqual(equivalentes('Dapagliflozina 10 mg: 1-0-0\nLinagliptina 5 mg: 1-0-0').map(resumen), ['empagliflozina+linagliptina 10/5 2>1']);
});

test('Losartán + amlodipino → otro ARA-II; con la dosis de la columna si no hay concentración', () => {
  const esperado = ['irbesartan+amlodipino 150/5 2>1', 'olmesartan+amlodipino 20/5 2>1'];
  assert.deepEqual(equivalentes('Losartán 50 mg: 1-0-0\nAmlodipino 5 mg: 1-0-0').map(resumen).sort(), esperado);
  assert.deepEqual(equivalentes('(LOSARTAN) VO,50 MG,C24H\n(AMLODIPINO) VO,5 MG,C24H').map(resumen).sort(), esperado);
});

test('IECA y ARA-II: dosis de la tabla de referencia y, si hay rango, las otras presentaciones', () => {
  const de = (t, k) => equivalentes(t).find((p) => p.pa.includes(k));
  const t = 'Losartán 100 mg: 1-0-0\nAmlodipino 5 mg: 1-0-0';
  assert.deepEqual(equivalentes(t).map(resumen).sort(), ['irbesartan+amlodipino 300/5 2>1', 'olmesartan+amlodipino 20/5 2>1', 'telmisartan+amlodipino 80/5 2>1', 'valsartan+amlodipino 160/5 2>1']);
  assert.deepEqual([de(t, 'olmesartan').cambios[0].rango, de(t, 'olmesartan').otras.map((o) => o.d)], [[20, 40], [[40, 5]]]);
  assert.deepEqual([de(t, 'irbesartan').cambios[0].rango, de(t, 'irbesartan').otras], [[], []]);
  // El captopril solo como origen.
  assert.deepEqual(de('Captopril 50 mg: 1-0-1\nHidroclorotiazida 12,5 mg: 1-0-0', 'enalapril').presentacion.d, [20, 12.5]);
});

test('Los rangos coinciden con las tablas de hipertensión de Equivalencias', () => {
  const fs = require('node:fs'), path = require('node:path');
  const js = fs.readFileSync(path.join(__dirname, '..', 'equivalencias_v49.js'), 'utf8');
  const obj = (n) => new Function('return ' + js.match(new RegExp('const ' + n + '=(\\{[\\s\\S]*?\\n\\});'))[1])();
  const nums = (x) => { const n = x.match(/^(?:\D*)([\d,]+)(?:–([\d,]+))?/); const f = (y) => Number(y.replace(',', '.')); return [f(n[1]), f(n[2] || n[1])]; };
  const clave2 = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(' ')[0];
  const raas = obj('RAAS').hta, tabla = {};
  for (const f of [...raas.IECA, ...raas['ARA-II']]) if (!/arginina/.test(f[0])) tabla[clave2(f[0])] = f.slice(1, 4).map(nums);
  for (const f of obj('CA').dih.hta) tabla[clave2(f[0])] = f.slice(1, 3).map(nums);
  tabla.enalapril[0][0] = 10; // a propósito: ver equivalentes.ts
  const ts = fs.readFileSync(path.join(__dirname, '..', 'src', 'tratamientos', 'equivalentes.ts'), 'utf8');
  const HTA = new Function('return ' + ts.match(/const HTA: [^=]+= (\{[\s\S]*?\n\});/)[1])();
  for (const k in HTA) assert.deepEqual(HTA[k], tabla[k], k);
});

test('Calcioantagonistas: si la tabla da un rango, todas las presentaciones que caen dentro', () => {
  const de = (t, k) => equivalentes(t).find((p) => p.pa.includes(k));
  const l = de('Enalapril 20 mg: 1-0-0\nAmlodipino 5 mg: 1-0-0', 'lercanidipino');
  assert.deepEqual([l.presentacion.d, l.cambios[0].rango, l.otras.map((o) => o.d)], [[20, 10], [10, 20], [[20, 20]]]);
  assert.match(l.notas.join(' '), /15 min antes de comer/);
  // Amlodipino 10 = nitrendipino 20 (Eneas); lercanidipino 30 no existe combinado.
  assert.deepEqual(equivalentes('Enalapril 10 mg: 1-0-0\nAmlodipino 10 mg: 1-0-0').filter((p) => /lercani|nitrendi/.test(clave(p))).map(resumen), ['enalapril+nitrendipino 10/20 2>1']);
  // Al revés, hacia amlodipino.
  assert.deepEqual(de('Valsartán 160 mg: 1-0-0\nLercanidipino 20 mg: 1-0-0', 'valsartan').presentacion.d, [160, 5]);
  assert.deepEqual(de('Valsartán 160 mg: 1-0-0\nLacidipino 4 mg: 1-0-0', 'valsartan').presentacion.d, [160, 5]);
  assert.match(de('Enalapril 20 mg: 1-0-0\nAmlodipino 5 mg: 1-0-0\nCiclosporina 100 mg: 1-0-1', 'lercanidipino').alerta, /ciclosporina/);
  // Verapamilo y diltiazem no se cambian.
  assert.equal(equivalentes('Enalapril 20 mg: 1-0-0\nDiltiazem 60 mg: 1-1-1').length, 0);
});

test('Si ya existe con los mismos fármacos y dosis, no se propone cambiar', () => {
  assert.equal(equivalentes('Enalapril 20 mg 1-0-0\nHidroclorotiazida 12,5 mg 1-0-0').length, 0);
});

test('Entresto no cuenta como valsartán ni admite un IECA', () => {
  assert.equal(proponer('Entresto 24/26 mg 1-0-1\nAmlodipino 5 mg 1-0-0').length, 0);
  assert.equal(equivalentes('Entresto 97/103 mg 1-0-1\nAmlodipino 5 mg 1-0-0').length, 0);
  const ieca = 'AAS 100 mg 0-1-0\nAtorvastatina 40 mg 0-0-1\nEnalapril 10 mg 1-0-0';
  assert.ok(equivalentes(ieca).some((p) => p.pa.includes('ramipril')));
  assert.ok(!equivalentes(ieca + '\nEntresto 24/26 mg 1-0-1').some((p) => p.pa.includes('ramipril')));
});

test('Lo suspendido no cuenta: excluido de la copia y de las polipíldoras', () => {
  for (const pre of ['*** SUSPENDER ', '- Suspender ', 'SUSPENDIDO: ', '- STOP ', 'Retirar ']) {
    const [m] = A.parse(pre + 'TRINOMIA 20 MG/100 MG/2.5 MG').items;
    assert.equal(m.brand, 'Trinomia', pre);
    assert.ok(m.excluded && m.suspended, pre);
  }
  assert.ok(!A.parse('Atorvastatina 40 mg 0-0-1').items[0].excluded);
  const estado = (t) => [...A.parse(t).items.map((m) => m.excluded)];
  assert.deepEqual(estado('SUSPENDER (ENALAPRIL) VO,20 MG,C24H'), [true]);
  // Lista debajo de «SUSPENDER:»: hasta la línea en blanco o sin viñeta.
  assert.deepEqual(estado('SUSPENDER:\n- Trinomia 20/100/2,5 mg\n- Enalapril 20 mg 1-0-0\n\n- Bisoprolol 5 mg 1-0-0'), [true, true, false]);
  assert.deepEqual(estado('Suspender:\n- Enalapril 20 mg 1-0-0\nBisoprolol 5 mg 1-0-0'), [true, false]);
  assert.equal(proponer('SUSPENDER enalapril 20 mg 1-0-0\nHidroclorotiazida 12,5 mg 1-0-0').length, 0);
});

test('Las estatinas equivalentes coinciden con la tabla de Equivalencias', () => {
  const fs = require('node:fs'), path = require('node:path');
  const js = fs.readFileSync(path.join(__dirname, '..', 'equivalencias_v49.js'), 'utf8');
  const LR = new Function('return ' + js.match(/const LR=(\[[\s\S]*?\n\]);/)[1])();
  const N = {Prava: 'pravastatina', Fluva: 'fluvastatina', Lova: 'lovastatina', Simva: 'simvastatina', Pita: 'pitavastatina', Atorva: 'atorvastatina', Rosu: 'rosuvastatina'};
  const tabla = LR.map(([p, v]) => [p, Object.fromEntries(Object.entries(v).filter(([k]) => N[k]).map(([k, d]) => [N[k], Number(d)]))]).filter(([, v]) => Object.keys(v).length);
  const ts = fs.readFileSync(path.join(__dirname, '..', 'src', 'tratamientos', 'equivalentes.ts'), 'utf8');
  assert.deepEqual(new Function('return ' + ts.match(/ESTATINAS: \[number, Fila\]\[\] = (\[[\s\S]*?\n\]);/)[1])(), tabla);
});

test('IBP: gastroprotección visible en el tratamiento y pauta de retirada corta', () => {
  const js = require('./node_modules/esbuild').buildSync({entryPoints: [require('node:path').join(__dirname, '..', 'src', 'tratamientos', 'ibp.ts')], bundle: true, write: false, format: 'cjs'}).outputFiles[0].text;
  const mod = {exports: {}}; new Function('module', 'exports', js)(mod, mod.exports);
  const {gastroproteccion, retirada} = mod.exports;
  const motivo = (t) => gastroproteccion(A.parse(t).items, (m) => m.brand || m.name);
  assert.equal(motivo('Adiro 100 mg 0-1-0\nTicagrelor 90 mg 1-0-1\nOmeprazol 20 mg 1-0-0'), 'Adiro + Ticagrelor');
  assert.equal(motivo('Ibuprofeno 600 mg 1-1-1'), 'Ibuprofeno');
  assert.equal(motivo('Adiro 100 mg 0-1-0\nEnalapril 5 mg 1-0-0'), '');
  assert.equal(motivo('SUSPENDER ticagrelor 90 mg 1-0-1\nAdiro 100 mg 0-1-0'), '');
  const r = (t) => retirada(A.parse(t).items[0]);
  assert.equal(r('Omeprazol 20 mg 1-0-0'), 'bajar a 10 mg cada 24 h durante 1–2 semanas y suspender.');
  assert.equal(r('Omeprazol 40 mg 1-0-0'), 'bajar a 20 mg cada 24 h durante 1–2 semanas, después a 10 mg cada 24 h durante 1–2 semanas y suspender.');
  assert.equal(r('Pantoprazol 40 mg 1-0-1'), 'bajar a 40 mg cada 24 h durante 1–2 semanas, después a 20 mg cada 24 h durante 1–2 semanas y suspender.');
  assert.equal(r('Pantoprazol 20 mg 1-0-0'), 'suspender (ya toma la dosis mínima).');
});
