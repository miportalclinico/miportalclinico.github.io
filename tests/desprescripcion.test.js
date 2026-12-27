/* Fármacos a evitar o revisar en el mayor (src/tratamientos/desprescripcion.ts), primera tanda:
 * solo con la lista de fármacos y la edad. Tratamientos inventados, nunca de pacientes.
 * El módulo se compila aquí mismo desde TypeScript; la página lo lleva dentro de
 * analizador_tratamientos_ui.js. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const esbuild = require('esbuild');
const RAIZ = path.join(__dirname, '..');

function cargarAnalizador() {
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  for (const f of ['analizador_tratamientos_datos.js', 'analizador_tratamientos_captador.js', 'analizador_tratamientos_core.js', 'analizador_tratamientos_marcas.js']) {
    vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), ctx, {filename: f});
  }
  return ctx;
}
function cargarModulo() {
  const salida = esbuild.buildSync({
    entryPoints: [path.join(RAIZ, 'src/tratamientos/desprescripcion.ts')],
    bundle: true, write: false, format: 'cjs', target: 'es2020', charset: 'utf8', logLevel: 'silent',
  }).outputFiles[0].text;
  const mod = {exports: {}};
  new Function('module', 'exports', 'require', salida)(mod, mod.exports, require);
  return mod.exports;
}

const C = cargarAnalizador();
const D = cargarModulo();
const A = C.TreatmentAnalyzer;

function avisos(texto, edad) {
  const items = A.parse(texto).items;
  // La interfaz marca las franjas horarias antes de evaluar: aquí se hace igual.
  for (const m of items) if (m.kind === 'drug') m.slotAmounts = A.suggestedSchedule(m) || [0, 0, 0, 0, 0];
  return D.evaluar(items, edad, {
    nombre: (m) => A.displayName(m), prn: (m) => /a demanda|si precisa|\bprn\b/i.test(A.getFrequency(m)),
    unidades: (m) => A.unitsPerDose(m),
  });
}
const ids = (texto, edad) => avisos(texto, edad).map((x) => x.id).sort();
// «ibp-dosis-plena-<id del medicamento>»: basta con que empiece por el nombre de la regla.
const hay = (texto, id, edad = 84) => ids(texto, edad).some((x) => x === id || x.startsWith(id + '-'));

test('Antiinflamatorio con anticoagulante, con antiagregante y con corticoide: aviso rojo', () => {
  assert.ok(hay('Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas', 'aine-anticoagulante'));
  assert.ok(hay('Ácido acetilsalicílico 100 mg 0-1-0\nNaproxeno 500 mg cada 12 horas', 'aine-antiagregante'));
  assert.ok(hay('Prednisona 10 mg 1-0-0\nDiclofenaco 50 mg cada 8 horas', 'aine-corticoide'));
  for (const texto of ['Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas',
    'Ácido acetilsalicílico 100 mg 0-1-0\nNaproxeno 500 mg cada 12 horas']) {
    assert.equal(avisos(texto, 84).find((x) => x.id.startsWith('aine-')).nivel, 'alta');
  }
});

test('El antiinflamatorio crónico solo se avisa si no hay ya un aviso rojo por él', () => {
  assert.ok(hay('Ibuprofeno 600 mg cada 8 horas', 'aine-cronico'));
  assert.ok(!hay('Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas', 'aine-cronico'));
  assert.ok(!hay('Ibuprofeno 600 mg cada 8 horas si precisa por dolor', 'aine-cronico'));
});

test('Los avisos que dependen de la edad no salen en el adulto joven ni sin edad', () => {
  const texto = 'Lorazepam 1 mg 0-0-1\nGlibenclamida 5 mg 1-0-0\nIbuprofeno 600 mg cada 8 horas';
  for (const id of ['benzodiacepina', 'sulfonilurea-larga', 'aine-cronico']) {
    assert.ok(hay(texto, id, 84), id + ' debe salir a los 84 años');
    assert.ok(!hay(texto, id, 40), id + ' no debe salir a los 40 años');
    assert.ok(!hay(texto, id, null), id + ' no debe salir sin edad');
  }
});

test('Un aviso sin relación con la edad sale aunque no se escriba', () => {
  assert.ok(hay('Digoxina 0,25 mg 1-0-0', 'digoxina-dosis-alta', null));
  assert.ok(hay('Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas', 'aine-anticoagulante', null));
});

test('Opioide en pauta fija sin laxante; con laxante no se avisa', () => {
  assert.ok(hay('Tramadol 50 mg cada 8 horas', 'opioide-sin-laxante'));
  assert.ok(!hay('Tramadol 50 mg cada 8 horas\nMacrogol 1 sobre al día', 'opioide-sin-laxante'));
  assert.ok(!hay('Tramadol 50 mg cada 8 horas si precisa por dolor', 'opioide-sin-laxante'));
});

test('Hierro oral repartido en varias tomas', () => {
  assert.ok(hay('Sulfato ferroso 105 mg cada 12 horas', 'hierro-varias-tomas'));
  assert.ok(!hay('Sulfato ferroso 105 mg 1-0-0', 'hierro-varias-tomas'));
});

test('Protector gástrico solo si está a dosis plena', () => {
  assert.ok(hay('Omeprazol 40 mg 1-0-0', 'ibp-dosis-plena'));
  assert.ok(hay('Omeprazol 20 mg cada 12 horas', 'ibp-dosis-plena'));
  assert.ok(!hay('Omeprazol 20 mg 1-0-0', 'ibp-dosis-plena'));
  assert.ok(!hay('Pantoprazol 20 mg 1-0-0', 'ibp-dosis-plena'));
});

test('Digoxina y ácido acetilsalicílico: solo por encima de su dosis', () => {
  assert.ok(hay('Digoxina 0,25 mg 1-0-0', 'digoxina-dosis-alta'));
  assert.ok(!hay('Digoxina 0,125 mg 1-0-0', 'digoxina-dosis-alta'));
  assert.ok(hay('Ácido acetilsalicílico 300 mg 0-1-0', 'aas-dosis-alta'));
  assert.ok(!hay('Ácido acetilsalicílico 100 mg 0-1-0', 'aas-dosis-alta'));
});

test('Antipsicótico en una sola toma al final del día; repartido no', () => {
  assert.ok(hay('Quetiapina 25 mg 0-0-1', 'antipsicotico-hipnotico'));
  assert.ok(!hay('Quetiapina 25 mg 1-1-1', 'antipsicotico-hipnotico'));
});

test('Teofilina siempre se revisa', () => {
  assert.ok(hay('Teofilina 300 mg cada 12 horas', 'teofilina'));
});

test('Un tratamiento sencillo no genera ningún aviso', () => {
  assert.deepEqual(ids('Paracetamol 1 g cada 8 horas\nAtorvastatina 40 mg 0-0-1\nEnalapril 5 mg 1-0-0', 84), []);
});

test('Cada aviso trae nivel, qué hacer, por qué y línea para copiar', () => {
  const lista = avisos('Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas\nLorazepam 1 mg 0-0-1\nTeofilina 300 mg cada 12 horas', 84);
  assert.ok(lista.length >= 3);
  const vistos = new Set();
  for (const a of lista) {
    assert.ok(['alta', 'media'].includes(a.nivel), a.id);
    for (const campo of ['titulo', 'que', 'porque', 'copia']) {
      assert.ok(a[campo] && a[campo].trim().length > 5, a.id + ' · ' + campo);
    }
    assert.ok(!vistos.has(a.id), 'id repetido: ' + a.id);
    vistos.add(a.id);
  }
  // Los rojos van primero.
  const niveles = lista.map((x) => x.nivel);
  assert.deepEqual(niveles, [...niveles].sort((x, y) => (x === 'alta' ? 0 : 1) - (y === 'alta' ? 0 : 1)));
});

test('Lo tópico y lo excluido de la copia no cuentan', () => {
  assert.ok(!hay('Acenocumarol 4 mg según pauta\nDiclofenaco gel 1 aplicación cada 8 horas', 'aine-anticoagulante'));
});

test('Los textos visibles no citan guías ni sociedades', () => {
  const lista = avisos('Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas\nLorazepam 1 mg 0-0-1\nGlibenclamida 5 mg 1-0-0\nDigoxina 0,25 mg 1-0-0\nTeofilina 300 mg cada 12 horas\nOmeprazol 40 mg 1-0-0', 84);
  const texto = lista.map((a) => [a.titulo, a.matiz, a.que, a.porque, a.copia].join(' ')).join(' ');
  for (const palabra of ['STOPP', 'START', 'Beers', 'SEMI', 'guía', 'criterios de']) {
    assert.ok(!new RegExp('\\b' + palabra + '\\b', 'i').test(texto), 'aparece «' + palabra + '» en el texto visible');
  }
});

// En la página: el bloque aparece en el apartado 4 y la edad activa sus avisos.
const {con} = require('./ayudas');

test('El bloque sale en la revisión y la edad añade sus avisos', () => con('analizador_tratamientos.html', async (c) => {
  await c.page.fill('#rawInput', 'Acenocumarol 4 mg según pauta\nIbuprofeno 600 mg cada 8 horas\nLorazepam 1 mg 0-0-1');
  await c.page.click('#parseButton');
  await c.page.waitForSelector('#edadPaciente', {state: 'attached'});   // el apartado está plegado
  const cuenta = () => c.page.evaluate(() => [...document.querySelectorAll('.reviewFold')]
    .find((d) => /evitar o revisar/.test(d.textContent))
    .querySelectorAll('.docInteraction:not(.despreFuera)').length);
  // Los avisos se cargan aparte, después de reconocer el tratamiento: se espera a que lleguen antes de contarlos.
  // En su propio bloque: otros apartados tienen avisos con la misma clase desde antes de esa carga.
  await c.page.waitForFunction(() => [...document.querySelectorAll('.reviewFold')]
    .find((d) => /evitar o revisar/.test(d.textContent))?.querySelector('.docInteraction:not(.despreFuera)'));
  assert.equal(await cuenta(), 1);          // sin edad, solo el antiinflamatorio con el anticoagulante
  await c.page.evaluate(() => {
    const campo = document.getElementById('edadPaciente');
    campo.value = '84';
    campo.dispatchEvent(new Event('change', {bubbles: true}));
  });
  assert.equal(await cuenta(), 2);          // se añade la benzodiacepina
  // Descartar un aviso lo saca de la cuenta; la línea elegida llega al texto final.
  await c.page.evaluate(() => {
    const bloque = [...document.querySelectorAll('.reviewFold')].find((d) => /evitar o revisar/.test(d.textContent));
    [...bloque.querySelectorAll('.despreAcciones button')].find((b) => b.textContent === 'Añadir a la copia').click();
  });
  const texto = await c.page.inputValue('#outputText');
  assert.match(texto, /REVISIÓN DE LA MEDICACIÓN/);
  assert.match(texto, /riesgo de sangrado con el anticoagulante/);
  await c.page.evaluate(() => {
    const bloque = [...document.querySelectorAll('.reviewFold')].find((d) => /evitar o revisar/.test(d.textContent));
    [...bloque.querySelectorAll('.despreAcciones button')].find((b) => b.textContent === 'Descartar').click();
  });
  assert.equal(await cuenta(), 1);
  assert.ok(!(await c.page.inputValue('#outputText')).includes('REVISIÓN DE LA MEDICACIÓN'));
}));
