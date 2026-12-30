/* Interacciones: base de grupos de riesgo y reglas concretas
 * (src/interacciones/ → interacciones_grupos.js), cruzadas por interacciones_motor_v05.js
 * con lo que reconoce el captador. Listas inventadas, nunca de pacientes. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const RAIZ = path.join(__dirname, '..');

function cargar() {
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  for (const f of ['analizador_tratamientos_datos.js', 'analizador_tratamientos_captador.js', 'analizador_tratamientos_core.js', 'analizador_tratamientos_marcas.js',
    'interacciones_grupos.js', 'interacciones_motor_v05.js']) {
    vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), ctx, {filename: f});
  }
  return ctx;
}
const C = cargar();
const NIVEL = {contraindicacion: 'contraindicación', interaccion_clinicamente_relevante: 'relevante', precaucion_monitorizacion: 'precaución'};
function interacciones(texto) {
  const items = C.TreatmentAnalyzer.parse(texto).items;
  return C.DocumentalInteractionEngine.analyze(items).matched.map((m) => ({
    nivel: NIVEL[m.rule.categoria], id: m.rule.id,
    farmacos: m.medications.map((x) => C.TreatmentAnalyzer.normal(x.drugKey || x.name)).sort().join(' + '),
  }));
}
function hay(texto, farmacos, nivel) {
  const r = interacciones(texto);
  const f = farmacos.map((x) => C.TreatmentAnalyzer.normal(x)).sort().join(' + ');
  const m = r.find((x) => x.farmacos === f);
  assert.ok(m, 'Falta ' + f + ' en:\n' + texto + '\n→ ' + JSON.stringify(r));
  if (nivel) assert.equal(m.nivel, nivel, f + ' (' + m.id + ')');
  return m;
}

test('Grupos: datos coherentes (fuentes, grupos usados, fármacos de la base)', () => {
  const G = C.PCInteractionGroups;
  const props = new Set(Object.values(G.FARMACOS).flatMap((f) => [...f.p]));
  for (const r of G.REGLAS) {
    assert.ok(r.fuentes.length, r.id + ' sin fuentes');
    for (const k of r.fuentes) assert.ok(G.FUENTES[k], r.id + ': fuente desconocida ' + k);
    for (const s of [r.a, r.b, r.c].filter(Boolean)) {
      if (s.startsWith('=')) assert.ok(G.FARMACOS[s.slice(1)], r.id + ': fármaco desconocido ' + s);
      else assert.ok(props.has(s), r.id + ': ningún fármaco tiene el grupo ' + s);
    }
    assert.ok(/^(contraindicacion|interaccion_clinicamente_relevante|precaucion_monitorizacion)$/.test(r.categoria), r.id);
  }
  // Desde la retirada de la base por parejas, cada fármaco lleva su propio nombre.
  for (const [id, f] of Object.entries(G.FARMACOS)) assert.ok(f.nombre, 'Fármaco ' + id + ' sin nombre');
  assert.equal(new Set(G.COMBINACIONES.map((c) => c.id)).size, G.COMBINACIONES.length, 'combinaciones repetidas');
  assert.equal(new Set(G.REGLAS.map((r) => r.id)).size, G.REGLAS.length, 'ids de regla repetidos');
});

test('Interacciones frecuentes en primaria y medicina interna', () => {
  hay('Claritromicina 500 mg cada 12 horas\nAtorvastatina 40 mg 0-0-1', ['Claritromicina', 'Atorvastatina'], 'relevante');
  hay('Claritromicina 500 mg cada 12 horas\nSimvastatina 20 mg 0-0-1', ['Claritromicina', 'Simvastatina'], 'contraindicación');
  hay('Amlodipino 10 mg 1-0-0\nSimvastatina 40 mg 0-0-1', ['Amlodipino', 'Simvastatina']); // ya hay regla por pareja: manda la pareja
  hay('Morfina 10 mg cada 4 horas\nLorazepam 1 mg 0-0-1', ['Morfina', 'Lorazepam'], 'relevante');
  hay('Oxicodona 10 mg cada 12 horas\nPregabalina 75 mg cada 12 horas', ['Oxicodona', 'Pregabalina'], 'relevante');
  hay('Quetiapina 25 mg 0-0-1\nCitalopram 20 mg 1-0-0', ['Quetiapina', 'Citalopram'], 'relevante');
  hay('Escitalopram 10 mg 1-0-0\nLevofloxacino 500 mg cada 24 horas', ['Escitalopram', 'Levofloxacino'], 'contraindicación');
  hay('Enalapril 10 mg 1-0-0\nIbuprofeno 600 mg cada 8 horas', ['Enalapril', 'Ibuprofeno'], 'precaución');
  hay('Furosemida 40 mg 1-0-0\nEnalapril 10 mg 1-0-1\nIbuprofeno 600 mg cada 8 horas', ['Furosemida', 'Enalapril', 'Ibuprofeno'], 'relevante');
  hay('Fluoxetina 20 mg 1-0-0\nTramadol 50 mg cada 8 horas', ['Fluoxetina', 'Tramadol']);
  hay('Valproico 500 mg cada 12 horas\nLamotrigina 100 mg cada 12 horas', ['Valproato', 'Lamotrigina'], 'relevante');
  hay('Isoniazida 300 mg cada 24 horas\nFenitoína 100 mg cada 8 horas', ['Isoniazida', 'Fenitoina'], 'relevante');
  hay('Metadona 40 mg cada 24 horas\nCitalopram 20 mg 1-0-0', ['Metadona', 'Citalopram'], 'contraindicación');
  hay('Bisoprolol 5 mg 1-0-0\nVerapamilo 80 mg cada 8 horas', ['Bisoprolol', 'Verapamilo'], 'relevante');
  hay('Litio 400 mg cada 12 horas\nHidroclorotiazida 25 mg 1-0-0', ['Litio', 'Hidroclorotiazida'], 'relevante');
  hay('Sildenafilo 50 mg si precisa\nMononitrato de isosorbida 40 mg 1-0-0', ['Sildenafilo', 'Mononitrato de isosorbida'], 'contraindicación');
  hay('Tizanidina 4 mg cada 8 horas\nCiprofloxacino 500 mg cada 12 horas', ['Tizanidina', 'Ciprofloxacino'], 'contraindicación');
  hay('Clopidogrel 75 mg 1-0-0\nOmeprazol 20 mg 1-0-0', ['Clopidogrel', 'Omeprazol']);
  hay('Rifampicina 600 mg cada 24 horas\nDolutegravir 50 mg cada 24 horas', ['Rifampicina', 'Dolutegravir']);
  hay('Ritonavir 100 mg cada 24 horas\nFluticasona 250 mcg 2 inhalaciones cada 12 horas', ['Ritonavir', 'Fluticasona'], 'relevante');
  hay('Acenocumarol según pauta\nFluconazol 150 mg cada 24 horas', ['Acenocumarol', 'Fluconazol']);
  hay('Prednisona 30 mg 1-0-0\nLevofloxacino 500 mg cada 24 horas', ['Prednisona', 'Levofloxacino'], 'precaución');
  hay('Calcio 500 mg 0-1-0\nLevotiroxina 75 mcg 1-0-0', ['Carbonato calcico', 'Levotiroxina'], 'precaución');
});

test('Tanda cardiovascular, anticoagulantes y antiagregantes (26/12/2026)', () => {
  // Fármacos que antes no se reconocían.
  hay('Entresto 24/26 mg 1-0-1\nZofenopril 30 mg 1-0-0', ['Sacubitrilo/valsartán', 'Zofenopril'], 'contraindicación');
  hay('Trandolapril 2 mg 1-0-0\nCandesartán 8 mg 1-0-0', ['Trandolapril', 'Candesartan'], 'relevante');
  hay('Eprosartán 600 mg 1-0-0\nIbuprofeno 600 mg cada 8 horas', ['Eprosartán', 'Ibuprofeno'], 'precaución');
  hay('Acenocumarol según pauta\nPiroxicam 20 mg 1-0-0', ['Acenocumarol', 'Piroxicam'], 'relevante');
  hay('Mononitrato de isosorbida 40 mg 1-0-0\nAvanafilo 100 mg si precisa', ['Mononitrato de isosorbida', 'Avanafilo'], 'contraindicación');
  hay('Apixabán 5 mg 1-0-1\nFondaparinux 2,5 mg sc cada 24 horas', ['Apixaban', 'Fondaparinux'], 'contraindicación');
  hay('Dabigatrán 110 mg 1-0-1\nMaviret 1-0-0', ['Dabigatran', 'Glecaprevir'], 'contraindicación');
  hay('Eplerenona 25 mg 1-0-0\nNelfinavir 1250 mg cada 12 horas', ['Eplerenona', 'Nelfinavir'], 'contraindicación');
  // Reglas nuevas.
  hay('Digoxina 0,25 mg 1-0-0\nHidroclorotiazida 25 mg 1-0-0', ['Digoxina', 'Hidroclorotiazida'], 'precaución');
  hay('Acenocumarol según pauta\nEritromicina 500 mg cada 8 horas', ['Acenocumarol', 'Eritromicina'], 'relevante');
  // La ficha técnica de amiodarona contraindica asociarla con los de riesgo conocido de torsade.
  hay('Amiodarona 200 mg 1-0-0\nSulpirida 50 mg 1-0-1', ['Amiodarona', 'Sulpirida'], 'contraindicación');
  hay('Ticagrelor 90 mg 1-0-1\nAtazanavir 300 mg 1-0-0', ['Ticagrelor', 'Atazanavir'], 'contraindicación');
});

test('Tanda 2: antidiabéticos, hipolipemiantes y antibióticos orales (26/12/2026)', () => {
  hay('Metformina 850 mg 1-0-1\nIbuprofeno 600 mg cada 8 horas', ['Metformina', 'Ibuprofeno'], 'precaución');
  hay('Metformina 850 mg 1-0-1\nRamipril 5 mg 1-0-0', ['Metformina', 'Ramipril'], 'precaución');
  hay('Dapagliflozina 10 mg 1-0-0\nFurosemida 40 mg 1-0-0', ['Dapagliflozina', 'Furosemida'], 'precaución');
  hay('Jardiance 10 mg 1-0-0\nLantus 20 unidades 0-0-1', ['Empagliflozina', 'Insulina glargina'], 'precaución');
  hay('Insulina glargina 20 unidades 0-0-1\nGlimepirida 2 mg 1-0-0', ['Insulina glargina', 'Glimepirida'], 'precaución');
  hay('Repaglinida 1 mg 1-1-1\nGemfibrozilo 600 mg 1-0-1', ['Repaglinida', 'Gemfibrozilo'], 'contraindicación');
  hay('Repaglinida 1 mg 1-1-1\nTrimetoprim 100 mg cada 12 horas', ['Repaglinida', 'Trimetoprim'], 'precaución');
  hay('Pioglitazona 30 mg 1-0-0\nRifampicina 600 mg cada 24 horas', ['Pioglitazona', 'Rifampicina'], 'precaución');
  hay('Fenofibrato 145 mg 0-0-1\nAtorvastatina 40 mg 0-0-1', ['Fenofibrato', 'Atorvastatina'], 'relevante');
  hay('Fenofibrato 145 mg 0-0-1\nAcenocumarol según pauta', ['Fenofibrato', 'Acenocumarol'], 'relevante');
  hay('Acenocumarol según pauta\nAmoxicilina/clavulánico 875/125 mg cada 8 horas', ['Acenocumarol', 'Amoxicilina/ácido clavulánico'], 'relevante');
  hay('Acenocumarol según pauta\nCefuroxima 500 mg cada 12 horas', ['Acenocumarol', 'Cefuroxima'], 'relevante');
  // Un solo aviso para gemfibrozilo con simvastatina, aunque haya regla de pareja y de grupo.
  const r = interacciones('Gemfibrozilo 600 mg 1-0-1\nSimvastatina 20 mg 0-0-1');
  assert.equal(r.length, 1);
  assert.equal(r[0].nivel, 'contraindicación');
});

test('Tanda 3: psicofármacos, antiepilépticos y antiparkinsonianos (26/12/2026)', () => {
  hay('Clozapina 100 mg 0-0-1\nCarbamazepina 200 mg 1-0-1', ['Clozapina', 'Carbamazepina'], 'contraindicación');
  hay('Clozapina 100 mg 0-0-1\nNolotil 575 mg cada 8 horas si precisa', ['Clozapina', 'Metamizol'], 'contraindicación');
  hay('Donepezilo 10 mg 0-0-1\nSolifenacina 5 mg 1-0-0', ['Donepezilo', 'Solifenacina'], 'precaución');
  hay('Rivastigmina parche 9,5 mg/24 h\nOxibutinina 5 mg 1-0-1', ['Rivastigmina', 'Oxibutinina'], 'precaución');
  hay('Lamotrigina 100 mg 1-0-1\nEtinilestradiol 30 mcg 1-0-0', ['Lamotrigina', 'Anticonceptivo hormonal'], 'relevante');
  hay('Sinemet plus 1-1-1\nFerroglicina sulfato 100 mg 1-0-0', ['Carbidopa/levodopa', 'Ferroglicina sulfato'], 'precaución');
});

test('Tanda 4: urología y respiratorio (26/12/2026)', () => {
  hay('Sildenafilo 50 mg si precisa\nTamsulosina 0,4 mg 0-0-1', ['Sildenafilo', 'Tamsulosina'], 'precaución');
  hay('Tadalafilo 5 mg 1-0-0\nDoxazosina 4 mg 0-0-1', ['Tadalafilo', 'Doxazosina'], 'precaución');
  hay('Carvedilol 6,25 mg 1-0-1\nFormoterol 12 µg 1-0-1 inhalado', ['Carvedilol', 'Formoterol'], 'relevante');
  // Cardioselectivo: sin aviso.
  assert.equal(interacciones('Bisoprolol 5 mg 1-0-0\nSalbutamol 100 µg inhalado si precisa').length, 0);
});

test('Sin duplicados: una coincidencia por pareja y tema, la más grave', () => {
  const r = interacciones('Citalopram 20 mg 1-0-0\nEscitalopram 10 mg 1-0-0');
  const qt = r.filter((x) => /^G-QT/.test(x.id));
  assert.equal(qt.length, 1);
  assert.equal(qt[0].nivel, 'contraindicación');
});

test('Tratamiento sin interacciones conocidas: nada', () => {
  assert.equal(interacciones('Paracetamol 1 g cada 8 horas\nOmeprazol 20 mg 1-0-0\nMetformina 850 mg 1-0-1').length, 0);
});

test('La base de interacciones no se descarga al abrir la página', () => {
  const html = fs.readFileSync(path.join(RAIZ, 'analizador_tratamientos.html'), 'utf8');
  const fuera = html.replace(/<template id="interaccionesDiferidas">[\s\S]*?<\/template>/, '');
  for (const f of ['interacciones_grupos.js', 'interacciones_motor_v05.js']) {
    assert.ok(!fuera.includes(f), f + ' se carga al abrir');
    assert.ok(html.includes(f), f + ' no está en la carga diferida');
  }
  const tam = ['analizador_tratamientos_datos.js', 'analizador_tratamientos_captador.js', 'analizador_tratamientos_core.js', 'analizador_tratamientos_ui.js']
    .reduce((s, f) => s + fs.statSync(path.join(RAIZ, f)).size, 0);
  // Las marcas ampliadas se piden sin bloquear la página.
  assert.match(html, /<script async src="analizador_tratamientos_marcas\.js/);
  assert.ok(tam < 200000, 'Scripts al abrir: ' + tam + ' bytes');
});

test('Fuentes: solo las fichas técnicas de los fármacos implicados', () => {
  const items = C.TreatmentAnalyzer.parse('Claritromicina 500 mg cada 12 horas\nEscitalopram 10 mg 1-0-0').items;
  const m = C.DocumentalInteractionEngine.analyze(items).matched.find((x) => /^G-QT/.test(x.rule.id));
  const docs = m.rule.fuentes.map((f) => f.documento).join(' | ');
  assert.match(docs, /escitalopram/i);
  assert.doesNotMatch(docs, /domperidona/i);
});
