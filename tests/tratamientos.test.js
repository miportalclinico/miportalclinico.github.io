/* Captador de tratamientos (analizador_tratamientos_captador.js + _core.js), sin navegador.
 * 1) Casos fijos: tests/tratamientos/casos/X.txt (listas inventadas, nunca de pacientes)
 *    y lo que debe leerse en X.esperado.txt. Para ver qué lee ahora un texto:
 *      node tests/tratamientos/lector.js tests/tratamientos/casos/X.txt
 *    Para crear o rehacer el .esperado.txt de un caso (revísalo antes de subirlo):
 *      node tests/tratamientos.test.js --actualizar X
 * 2) Listas generadas al azar (semilla fija) en varios formatos: cada medicamento
 *    debe salir una vez, con su dosis y su frecuencia, sin mezclarse con el siguiente. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {cargar, describir} = require('./tratamientos/lector.js');

const DIR = path.join(__dirname, 'tratamientos', 'casos');
const A = cargar();
const casos = fs.readdirSync(DIR).filter(f => f.endsWith('.txt') && !f.endsWith('.esperado.txt')).sort();

const i = process.argv.indexOf('--actualizar');
if (i > 0) {
  for (const nombre of process.argv.slice(i + 1)) {
    const base = path.join(DIR, nombre.replace(/\.txt$/, ''));
    fs.writeFileSync(base + '.esperado.txt', describir(A, fs.readFileSync(base + '.txt', 'utf8')));
    console.log('Escrito ' + base + '.esperado.txt');
  }
  process.exit(0);
}

test('Hay casos de tratamientos y todos tienen resultado esperado', () => {
  assert.ok(casos.length >= 8);
  for (const f of casos) assert.ok(fs.existsSync(path.join(DIR, f.replace(/\.txt$/, '.esperado.txt'))), 'Falta ' + f.replace(/\.txt$/, '.esperado.txt'));
});

for (const f of casos) {
  test('Tratamiento: ' + f.replace(/\.txt$/, '').replace(/_/g, ' '), () => {
    const esperado = path.join(DIR, f.replace(/\.txt$/, '.esperado.txt'));
    if (!fs.existsSync(esperado)) return;
    assert.equal(describir(A, fs.readFileSync(path.join(DIR, f), 'utf8')), fs.readFileSync(esperado, 'utf8'));
  });
}

test('Catálogo ampliado: ningún principio repetido y cada marca lleva a sus principios activos', () => {
  const B = cargar.contexto().PCTreatmentBrands;
  const nombres = B.principios.map((x) => A.normal(x[0]));
  assert.equal(new Set(nombres).size, nombres.length);
  const grupos = new Set(A.GROUPS.map((g) => g[0]));
  for (const [n, g] of B.principios) { assert.ok(A.lookup(n), n); assert.ok(grupos.has(g), n + ': grupo ' + g); }
  assert.ok(B.marcas.length > 2000);
  for (const [marca, pa] of B.marcas) {
    const r = A.lookup(marca);
    assert.ok(r, marca);
    // «Ácido alendrónico» y «alendronato» son el mismo: se compara el principio reconocido.
    const canon = (t) => t.split('/').map((x) => A.normal(A.lookup(x)?.drug.name || x)).sort();
    assert.deepEqual(canon(r.drug.name), canon(pa), marca);
  }
});

test('Asociación sin orden de dosis conocido: no se empareja cada dosis con un principio', () => {
  const m = A.parse('Captor 37,5/325 mg cada 8 horas').items[0];
  assert.equal(m.strength, '');
  assert.ok(A.warnings(m).some((x) => /combinación/.test(x)));
});

// ---------- listas generadas ----------
// [principio activo reconocido, nombre en el texto estructurado, nombre en texto libre, concentración]
const FARMACOS = [
  ['Omeprazol', 'OMEPRAZOL 20 MG CAPSULA DURA GASTRORRESISTENTE', 'Omeprazol', '20 mg'],
  ['Enalapril', 'ENALAPRIL 10 MG COMPRIMIDO', 'Enalapril', '10 mg'],
  ['Furosemida', 'SEGURIL 40 MG COMPRIMIDO', 'Furosemida', '40 mg'],
  ['Atorvastatina', 'ATORVASTATINA CINFA 40 MG COMPRIMIDO RECUBIERTO', 'Atorvastatina', '40 mg'],
  ['Metformina', 'METFORMINA 850 MG COMPRIMIDO', 'Metformina', '850 mg'],
  ['Bisoprolol', 'BISOPROLOL 2,5 MG COMPRIMIDO', 'Bisoprolol', '2,5 mg'],
  ['Sertralina', 'SERTRALINA 50 MG COMPRIMIDO', 'Sertralina', '50 mg'],
  ['Tramadol', 'TRAMADOL 50 MG CAPSULA', 'Tramadol', '50 mg'],
  ['Levotiroxina', 'EUTIROX 75 MICROGRAMOS COMPRIMIDO', 'Levotiroxina', '75 mcg'],
  ['Prednisona', 'PREDNISONA 5 MG COMPRIMIDO', 'Prednisona', '5 mg'],
  ['Quetiapina', 'QUETIAPINA 25 MG COMPRIMIDO', 'Quetiapina', '25 mg'],
  ['Apixabán', 'APIXABAN 5 MG COMPRIMIDO', 'Apixabán', '5 mg'],
  ['Pregabalina', 'PREGABALINA 75 MG CAPSULA', 'Pregabalina', '75 mg'],
  ['Amlodipino', 'AMLODIPINO 5 MG COMPRIMIDO', 'Amlodipino', '5 mg'],
  ['Paracetamol', 'PARACETAMOL 1 G COMPRIMIDO', 'Paracetamol', '1 g'],
  ['Clopidogrel', 'CLOPIDOGREL 75 MG COMPRIMIDO', 'Clopidogrel', '75 mg'],
];
// [pauta estructurada, pauta libre, cantidad esperada, frecuencia esperada]
const PAUTAS = [
  ['VO, 1 C/U, C 24 H', 'cada 24 horas', 1, 'cada 24 h'],
  ['VO, 1 C/U, C 12 H', '1-0-1', 1, 'cada 12 h'],
  ['VO, 1 C/U, C 8 H', '1-1-1', 1, 'cada 8 h'],
  ['VO, 1/2 C/U, C 24 H', '1/2 comprimido cada 24 horas', 0.5, 'cada 24 h'],
  ['VO, 0,5 C/U, C 12 H', '½-0-½', 0.5, 'cada 12 h'],
  ['VO, 2 C/U, C 24 H', '2 comprimidos al día', 2, 'cada 24 h'],
  ['VO, 1 C/U, C 48 H', '1 comprimido en días alternos', 1, 'cada 48 h'],
  ['VO, 1 C/U, DE-CE', '1 comprimido en desayuno y cena', 1, 'cada 12 h'],
];

function azar(semilla) {
  let x = semilla >>> 0;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; };
}
const r = azar(20261209);
const elegir = (l) => l[Math.floor(r() * l.length)];

function lista(formato) {
  const usados = new Set();
  const filas = [];
  const n = 3 + Math.floor(r() * 8);
  while (filas.length < n) {
    const f = elegir(FARMACOS);
    if (usados.has(f[0])) continue;
    usados.add(f[0]);
    filas.push({f, p: elegir(PAUTAS)});
  }
  let texto;
  if (formato === 'estructurado') texto = filas.map(({f, p}) => (r() < 0.5 ? 'CRÓNICO (' + f[1] + ')' : f[1]) + ' ' + p[0]).join('\n');
  else if (formato === 'una línea') texto = filas.map(({f, p}) => f[1] + ' ' + p[0]).join(' ');
  else if (formato === 'arroba') texto = filas.map(({f, p}) => f[1] + ' ' + p[0]).join('@0L@');
  else if (formato === 'libre') texto = filas.map(({f, p}, k) => (r() < 0.3 ? (k + 1) + '. ' : r() < 0.3 ? '- ' : '') + f[2] + ' ' + f[3] + ' ' + p[1]).join('\n');
  else texto = filas.map(({f, p}) => '- ' + f[1].toUpperCase() + (r() < 0.5 ? ' EFG' : '') + ': ' + p[1]).join('\n');
  return {texto, filas};
}

for (const formato of ['estructurado', 'una línea', 'arroba', 'libre', 'receta']) {
  test('Listas generadas (' + formato + '): cada medicamento con su dosis y frecuencia', () => {
    for (let k = 0; k < 60; k++) {
      const {texto, filas} = lista(formato);
      const p = A.parse(texto);
      const meds = p.items.filter((x) => x.kind === 'drug');
      assert.equal(meds.length, filas.length, 'Número de medicamentos en:\n' + texto);
      filas.forEach(({f, p: pauta}, j) => {
        const m = meds[j];
        const ctx = '\n' + texto + '\n→ ' + JSON.stringify([m.drugKey, m.dose, A.getFrequency(m), m.slotAmounts]);
        assert.equal(m.drugKey, f[0], 'Medicamento' + ctx);
        assert.equal(A.getFrequency(m), pauta[3], 'Frecuencia de ' + f[0] + ctx);
        const unidades = A.unitsPerDose(m);
        const franjas = (m.slotAmounts || []).filter((x) => x > 0);
        assert.ok(unidades === pauta[2] || (franjas.length && franjas.every((x) => x === pauta[2])), 'Cantidad de ' + f[0] + ctx);
      });
    }
  });
}

test('Franjas automáticas: cada 12 h → desayuno y cena; cada 24 h según el grupo', () => {
  const franjas = (t) => {
    const m = A.parse(t).items[0];
    return [...(A.suggestedSchedule(m) || [0, 0, 0, 0, 0])];
  };
  assert.deepEqual(franjas('Metformina 850 mg cada 12 horas'), [1, 0, 0, 1, 0]);
  assert.deepEqual(franjas('Pregabalina 75 mg cada 12 horas'), [1, 0, 0, 1, 0]);
  for (const t of ['Enalapril 20 mg cada 24 horas', 'Amlodipino 5 mg cada 24 horas', 'Bisoprolol 5 mg cada 24 horas', 'Levotiroxina 50 mcg cada 24 horas',
    'Prednisona 10 mg cada 24 horas', 'Furosemida 40 mg cada 24 horas', 'Hidroclorotiazida 25 mg cada 24 horas', 'Empagliflozina 10 mg cada 24 horas',
    'Dapagliflozina 10 mg cada 24 horas', 'Espironolactona 25 mg cada 24 horas', 'Losartán 50 mg cada 24 horas'])
    assert.deepEqual(franjas(t), [1, 0, 0, 0, 0], t);
  for (const t of ['Atorvastatina 40 mg cada 24 horas', 'Rosuvastatina 10 mg cada 24 horas', 'Simvastatina 20 mg cada 24 horas'])
    assert.deepEqual(franjas(t), [0, 0, 0, 1, 0], t);
  // Lo que el texto dice explícitamente manda sobre la regla.
  assert.deepEqual(franjas('Atorvastatina 40 mg en el desayuno'), [1, 0, 0, 0, 0]);
  // Pautas a demanda: sin franjas.
  assert.deepEqual(franjas('Paracetamol 1 g cada 8 horas si dolor'), [0, 0, 0, 0, 0]);
});

test('Datos del paciente pegados: se quitan esas líneas y se sigue', () => {
  const p = A.parse('Paciente: PRUEBA PRUEBA\nDNI: 00000000T\nOmeprazol 20 mg 1-0-0');
  assert.equal(p.blocked, false);
  assert.equal(p.ignored, 2);
  assert.equal(p.items.length, 1);
  assert.ok(!JSON.stringify(p.items).includes('PRUEBA'));
});

test('Carga anticolinérgica: clasificación alta/baja y total ACB', () => {
  const T = require('./tratamientos/lector.js').cargar.contexto();
  const evaluar = (t) => T.TreatmentAnticholinergic.evaluar(T.TreatmentAnalyzer.parse(t).items);
  let r = evaluar('Oxibutinina 5 mg 1-0-1\nOmeprazol 20 mg 1-0-0\nLorazepam 1 mg 0-0-1');
  assert.equal(r.total, 4);
  assert.equal(r.carga, 'alta');
  assert.equal(r.hallazgos[0].nivel, 'alta');
  assert.match(r.hallazgos[0].alternativa, /mirabegrón/);
  r = evaluar('Atorvastatina 40 mg 0-0-1\nEnalapril 10 mg 1-0-0');
  assert.equal(r.total, 0);
  assert.equal(r.carga, 'nula');
  // Colchimax lleva dicicloverina: alta aunque el principio reconocido sea colchicina.
  r = evaluar('COLCHIMAX 0,5 MG/5 MG COMPRIMIDOS: 1 cada 24 horas');
  assert.equal(r.hallazgos[0].nivel, 'alta');
  // Puntos 2 de la ACB (carbamazepina) y discrepancias marcadas.
  r = evaluar('Carbamazepina 200 mg cada 12 horas\nQuetiapina 25 mg 0-0-1');
  assert.equal(r.total, 3);
  assert.ok(r.hallazgos.every((h) => h.discrepancia));
});

test('Carga anticolinérgica: inhaladores de efecto local se muestran pero no suman', () => {
  const T = require('./tratamientos/lector.js').cargar.contexto();
  const evaluar = (t) => T.TreatmentAnticholinergic.evaluar(T.TreatmentAnalyzer.parse(t).items);
  let r = evaluar('Atrovent 20 mcg 2 inhalaciones cada 6 horas\nSpiriva 2,5 mcg 2 inhalaciones cada 24 horas');
  assert.equal(r.total, 0);
  assert.equal(r.carga, 'nula');
  assert.equal(r.locales, 2);
  assert.ok(r.hallazgos.length >= 2 && r.hallazgos.every((h) => h.local));
  // Un oral sí suma aunque haya un inhalado.
  r = evaluar('Atrovent 20 mcg 2 inhalaciones cada 6 horas\nOxibutinina 5 mg 1-0-1');
  assert.equal(r.total, 3);
  assert.equal(r.locales, 1);
});

test('Página: carga los scripts generados desde src/ y el bloque de avisos', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'analizador_tratamientos.html'), 'utf8');
  for (const f of ['analizador_tratamientos_core.js', 'analizador_tratamientos_ui.js', 'analizador_tratamientos_captador.js']) {
    assert.match(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), /GENERADO desde src\//, f);
  }
  assert.match(html, /id="checkBeforeCopy"/);
  assert.match(html, /id="inputSummary"/);
  assert.match(html, /class="panel copyPanel"/);
});

test('Nombres en la copia: comercial y principio activo, o solo principio activo', () => {
  const A = cargar();
  const p = A.parse('(ADIRO 100 MG COMPRIMIDOS) VO,100 MG,C24H\n(OMEPRAZOL) VO,20 MG,C24H');
  const meds = p.items.filter((x) => x.kind === 'drug');
  A.setNameMode('brand');
  assert.deepEqual(Array.from(meds, (m) => A.displayName(m)), ['Adiro (ácido acetilsalicílico)', 'Omeprazol']);
  A.setNameMode('generic');
  assert.deepEqual(Array.from(meds, (m) => A.displayName(m)), ['Ácido acetilsalicílico', 'Omeprazol']);
  A.setNameMode('brand');
});

test('Suplementos descritos por su composición se resumen por tipo', () => {
  const A = cargar();
  assert.equal(A.nutritionSummary('FÓRMULAS COMPLETAS POLIMÉRICAS HIPERPROTEICAS HIPERCALÓRICAS. SIN FIBRA. PARA ADULTOS.'), 'Suplemento hiperproteico e hipercalórico, sin fibra');
  assert.equal(A.nutritionSummary('FÓRMULA COMPLETA POLIMÉRICA NORMOPROTEICA HIPERCALÓRICA CON FIBRA'), 'Suplemento normoproteico e hipercalórico, con fibra');
  assert.equal(A.nutritionSummary('FÓRMULA OLIGOMÉRICA HIPERPROTEICA'), 'Suplemento hiperproteico, peptídico');
  assert.equal(A.nutritionSummary('MÓDULO PROTEICO EN POLVO'), 'Módulo proteico');
});

test('Dosis sin concentración: franja automática y copia con la dosis', () => {
  const A = cargar();
  const p = A.parse('(PITAVASTATINA) VO,2 MG,C24H\n(METAMIZOL) VO,575 MG,C12H\n(QUETIAPINA) VO,25 MG,C24H\n(GLUCOSA + POTASIO CLORURO + SODIO CLORURO + SODIO CITRATO) VO,1 C/U,C24H');
  for (const m of p.items) m.slotAmounts = A.suggestedSchedule(m) || [0, 0, 0, 0, 0];
  assert.equal(A.exportText(p.items, 'compact').split('\n').slice(0, 2).join('\n'), '- Pitavastatina 2 mg: 0-0-1\n- Metamizol 575 mg: 1-0-1');
  const paciente = A.exportText(p.items, 'patient');
  assert.match(paciente, /Metamizol 575 mg: en el desayuno y en la cena/);
  assert.match(paciente, /Quetiapina 25 mg: antes de dormir/);
  assert.match(paciente, /Sales de rehidratación oral: un sobre cada 24 horas/);
});

test('Franjas de Javier: antiprostáticos en la cena, alopurinol y AAS en la comida', () => {
  const A = cargar();
  const p = A.parse('(TAMSULOSINA) VO,0,4 MG,C24H\n(ALOPURINOL) VO,100 MG,C24H\n(ADIRO 100 MG COMPRIMIDOS) VO,1 C/U,C24H');
  for (const m of p.items) m.slotAmounts = A.suggestedSchedule(m) || [0, 0, 0, 0, 0];
  assert.equal(A.exportText(p.items, 'compact'), '- Tamsulosina 0,4 mg: 0-0-1\n- Alopurinol 100 mg: 0-1-0\n- Adiro (ácido acetilsalicílico) 100 mg: 0-1-0');
});

test('Franjas de Javier: hierro en el desayuno, trazodona en la cena, nitroglicerina en parche de 9 a 23 h', () => {
  const A = cargar();
  const meds = A.parse('Hierro gluconato 80 mg cada 24 horas\nSulfato ferroso 80 mg cada 24 horas\nTrazodona 100 mg cada 24 horas\nNitroglicerina parche 10 mg cada 24 horas\n(NITROGLICERINA) TD,1 PARCHE,C24H').items.filter((x) => x.kind === 'drug');
  assert.deepEqual(Array.from(meds[0].slotAmounts), [1, 0, 0, 0, 0]);
  assert.deepEqual(Array.from(meds[1].slotAmounts), [1, 0, 0, 0, 0]);
  assert.deepEqual(Array.from(meds[2].slotAmounts), [0, 0, 0, 1, 0]);
  assert.equal(A.getFrequency(meds[3]), 'de 9 a 23 h');
  assert.equal(A.getFrequency(meds[4]), 'de 9 a 23 h');
});

test('Día de la semana en pautas semanales y día del mes en mensuales o más largas', () => {
  const A = cargar();
  const meds = A.parse('Alendronato 70 mg semanal\nDenosumab 60 mg cada 6 meses\n(ZOLEDRONICO) IV,5 MG,ANUAL\nOmeprazol 20 mg cada 24 horas').items.filter((x) => x.kind === 'drug');
  assert.deepEqual(Array.from(meds, (m) => A.periodKind(m)), ['week', 'month', 'month', '']);
  meds[0].weekDay = 5; meds[1].monthDay = 15; meds[2].monthDay = 1;
  assert.equal(A.getFrequency(meds[0]), 'semanal, los sábados');
  assert.equal(A.getFrequency(meds[1]), 'cada 6 meses, el día 15');
  assert.match(A.exportText(meds, 'compact'), /Alendronato 70 mg: semanal, los sábados/);
  assert.equal(meds[2].drugKey ? 'ok' : 'no', 'ok');
});

test('Solo nombre comercial y cantidades para el paciente según la presentación', () => {
  const A = cargar();
  const meds = A.parse('Adiro 100 mg comprimidos gastrorresistentes 1-0-0\n(OMEPRAZOL) VO,20 MG,C24H\nOmeprazol 20 mg cápsulas 1-0-0\nParacetamol 1 g 1-1-1\nFurosemida 40 mg 1/2-0-0').items.filter((x) => x.kind === 'drug');
  A.setNameMode('brandOnly');
  assert.deepEqual(Array.from(meds.slice(0, 2), (m) => A.displayName(m)), ['Adiro', 'Omeprazol']);
  A.setNameMode('brand');
  const txt = A.exportText(meds, 'patient');
  assert.match(txt, /un comprimido en el desayuno/);
  assert.match(txt, /una cápsula en el desayuno/);
  assert.match(txt, /Paracetamol 1 g: uno en el desayuno, uno en la comida y uno en la cena/);
  assert.match(txt, /Furosemida 40 mg: medio en el desayuno/);
  assert.doesNotMatch(txt, /unidad/);
});

test('Franjas de Javier: benzodiacepinas cada 24 h antes de dormir; corticoides orales en el desayuno', () => {
  const A = cargar();
  const meds = A.parse('Lorazepam 1 mg cada 24 horas\nLormetazepam 1 mg cada 24 horas\nDexametasona 4 mg cada 24 horas\nPrednisona 30 mg cada 24 horas').items.filter((x) => x.kind === 'drug');
  assert.deepEqual(Array.from(meds, (m) => Array.from(m.slotAmounts || []).join('')), ['00001', '00001', '10000', '10000']);
});

test('Franjas de Javier: cada 8 h desayuno-comida-cena; cada 6 h desayuno-comida-merienda-cena', () => {
  const A = cargar();
  const meds = A.parse('Paracetamol 1 g cada 8 horas\nIbuprofeno 600 mg cada 6 horas\nParacetamol 1 g cada 8 horas si dolor').items.filter((x) => x.kind === 'drug');
  assert.deepEqual(Array.from(meds[0].slotAmounts), [1, 1, 0, 1, 0]);
  assert.deepEqual(Array.from(meds[1].slotAmounts), [1, 1, 1, 1, 0]);
  assert.ok(!Array.from(meds[2].slotAmounts || []).some((x) => x > 0));
});

test('Copia: guion delante de cada medicamento, sin leyendas entre paréntesis y recomendación en la misma línea', () => {
  const A = cargar();
  const meds = A.parse('Lorazepam 1 mg cada 24 horas\nOmeprazol 20 mg cápsulas cada 12 horas\nHierro 80 mg cada 24 horas').items.filter((x) => x.kind === 'drug');
  const compact = A.exportText(meds, 'compact');
  assert.ok(compact.split('\n').every((l) => l.startsWith('- ')));
  assert.doesNotMatch(compact, /\(desayuno/);
  const pac = A.exportText(meds, 'patient', (m) => /hierro/i.test(m.drugKey) ? 'mejor en ayunas.' : '');
  assert.doesNotMatch(pac, /cada 12 horas\)/);
  assert.match(pac, /- Hierro 80 mg: uno en el desayuno\. Mejor en ayunas\./);
});

// Duplicidades por clase (28/12/2026): Javier vio que linagliptina + sitagliptina no avisaba.
const duplicidades = (texto) => { const A = cargar(); return [...A.review(A.parse(texto).items).duplicates]; };

test('Duplicidades: dos fármacos distintos de la misma clase', () => {
  assert.deepEqual(duplicidades('Trajenta 5 mg 1-0-0\nJanuvia 100 mg 1-0-0'), ['Linagliptina y sitagliptina: dos iDPP-4.']);
  assert.deepEqual(duplicidades('Jentadueto 2,5/1000 1-0-1\nSitagliptina 100 mg 1-0-0'), ['Linagliptina (en Jentadueto) y sitagliptina: dos iDPP-4.']);
  for (const [a, b, clase] of [
    ['Forxiga 10 mg', 'Jardiance 10 mg', 'iSGLT2'], ['Atorvastatina 40 mg', 'Rosuvastatina 10 mg', 'estatinas'],
    ['Captopril 25 mg', 'Enalapril 5 mg', 'IECA'], ['Losartán 50 mg', 'Olmetec plus 20/12,5', 'ARA II'],
    ['Omeprazol 20 mg', 'Rabeprazol 20 mg', 'inhibidores de la bomba de protones'], ['Bisoprolol 5 mg', 'Nebivolol 5 mg', 'betabloqueantes'],
    ['Lorazepam 1 mg', 'Zolpidem 10 mg', 'benzodiacepinas o hipnóticos'], ['Furosemida 40 mg', 'Torasemida 10 mg', 'diuréticos de asa'],
    ['Lantus 20 UI', 'Tresiba 10 UI', 'insulinas basales'], ['Sertralina 50 mg', 'Clomipramina 25 mg\nDuloxetina 60 mg', 'ISRS o IRSN'],
  ]) {
    const d = duplicidades(a + ' 1-0-0\n' + b + ' 1-0-0');
    assert.equal(d.length, 1, a + ' + ' + b + ': ' + d);
    assert.ok(d[0].includes(': dos ' + clase + '.'), d[0]);
  }
  assert.match(duplicidades('Ozempic 1 mg semanal\nJanuvia 100 mg 1-0-0')[0], /iDPP-4 con agonista del GLP-1/);
});

test('Duplicidades: no avisa de combinaciones correctas ni de lo tópico', () => {
  for (const t of [
    'Levemir 20 UI 0-0-1\nApidra 4 UI 1-1-1', 'Toujeo 20 UI 0-0-1\nNovorapid 4 UI 1-1-1', 'Adiro 100 mg 0-1-0\nClopidogrel 75 mg 1-0-0',
    'Aripiprazol 5 mg 1-0-0\nOmeprazol 20 mg 1-0-0', 'Quetiapina 25 mg 0-0-1\nMirtazapina 15 mg 0-0-1', 'Haloperidol 2 mg 0-0-1\nDomperidona 10 mg 1-1-1',
    'Voltaren emulgel 1-0-1\nIbuprofeno 600 mg 1-0-1', 'Timolol colirio 1-0-1\nBisoprolol 5 mg 1-0-0', 'Furosemida 40 mg 1-0-0\nHidroclorotiazida 25 mg 1-0-0',
    'Jentadueto 2,5/1000 1-0-1\nJardiance 10 mg 1-0-0', 'Pulmicort 200 1-0-1\nPrednisona 5 mg 1-0-0',
  ]) assert.deepEqual(duplicidades(t), [], t);
});

test('Duplicidades: el mismo principio repetido avisa una sola vez', () => {
  assert.deepEqual(duplicidades('Olmesartán 20 mg 1-0-0\nOlmetec plus 20/12,5 1-0-0'), ['Se repite olmesartán; revisar si son pautas complementarias.']);
});
