// Genera los .js publicados a partir del código TypeScript de src/.
//   node tests/construir.js            → reescribe editor_analiticas.js y analizador_tratamientos_captador.js
//   node tests/construir.js --comprobar → falla si el .js no coincide con src/
// El .js generado no se edita a mano: se cambia src/ y se vuelve a generar.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const RAIZ = path.resolve(__dirname, '..');
const OBJETIVOS = [
  {entrada: 'src/analiticas/index.ts', salida: 'editor_analiticas.js',
   cabecera: '/* Editor de analíticas · v59 · GENERADO desde src/analiticas/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/interacciones/index.ts', salida: 'interacciones_grupos.js',
   cabecera: '/* Interacciones por grupos de riesgo · GENERADO desde src/interacciones/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/tratamientos/index.ts', salida: 'analizador_tratamientos_captador.js', compacto: true, nombresCortos: true,
   cabecera: '/* Captador de tratamientos · GENERADO desde src/tratamientos/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/tratamientos/nucleo/index.ts', salida: 'analizador_tratamientos_core.js', compacto: true, nombresCortos: true,
   cabecera: '/* Analizador de tratamientos (núcleo, window.TreatmentAnalyzer) · GENERADO desde src/tratamientos/nucleo/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/tratamientos/interfaz/index.ts', salida: 'analizador_tratamientos_ui.js', compacto: true, nombresCortos: true,
   cabecera: '/* Analizador de tratamientos (interfaz) · GENERADO desde src/tratamientos/interfaz/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/tratamientos/desprescripcion_global.ts', salida: 'desprescripcion.js', compacto: true,
   cabecera: '/* Fármacos a evitar o revisar en el mayor · GENERADO desde src/tratamientos/desprescripcion.ts con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/fotos/interfaz.ts', salida: 'fotos.js', compacto: true,
   cabecera: '/* Leer medicamentos de una foto (ventana) · GENERADO desde src/fotos/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/fotos/trabajador.ts', salida: 'fotos_trabajador.js', compacto: true,
   cabecera: '/* Leer medicamentos de una foto (lector en segundo plano) · GENERADO desde src/fotos/ con node tests/construir.js: no editar a mano. */'},
];

function generar(o) {
  const r = esbuild.buildSync({
    entryPoints: [path.join(RAIZ, o.entrada)], bundle: true, write: false,
    format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none',
    // compacto: sin espacios (se cargan al abrir la página); nombres y estructura intactos.
    minifyWhitespace: !!o.compacto,
    // nombresCortos: también acorta los nombres internos (el código legible está en src/).
    minifyIdentifiers: !!o.nombresCortos, minifySyntax: !!o.nombresCortos,
    banner: {js: o.cabecera + "\n'use strict';"}, logLevel: 'silent',
  });
  return r.outputFiles[0].text;
}

// Catálogo ligero de nombres para reconocer medicamentos al abrir la página (sin las
// reglas de interacción, que se cargan solo al revisar). Sale de la base de grupos.
function catalogoLigero() {
  const vm = require('node:vm');
  const ctx = vm.createContext({});
  ctx.window = ctx;
  vm.runInContext(generar(OBJETIVOS.find((o) => o.salida === 'interacciones_grupos.js')), ctx);
  const base = ctx.PCInteractionGroups;
  const meds = base.catalogo().map((g) => ({id: g.id, nombre: g.nombre, familias: g.familias, alias: [...(g.alias || [])]}));
  meds.sort((a, b) => a.id.localeCompare(b.id));
  // Lo que el núcleo ya trae (grupo y otros nombres) no se repite.
  const solo = vm.createContext({console});
  solo.window = solo;
  vm.runInContext(generar(OBJETIVOS.find((o) => o.salida === 'analizador_tratamientos_core.js')), solo);
  const {catalogue, normal} = solo.TreatmentAnalyzer, propios = new Map(catalogue.map((m) => [normal(m.name), new Set(m.aliases.map(normal))]));
  for (const m of meds) { const ya = propios.get(normal(m.nombre)) || propios.get(normal(m.id)); if (ya) { delete m.familias; m.alias = m.alias.filter((a) => !ya.has(normal(a))); } }
  // La familia solo sirve para elegir el grupo (groupFor, en el núcleo): fuera las que no llevan a ninguno.
  const CON_GRUPO = /antirretroviral|antibi|antituberculo|antif[uú]ng|antiviral|antiinfeccio|anticoagulante|antiagregante|heparin|antidepresivo|ansiol|psic|neurol|hipolipemiante|estatina|diabet|inmuno|corticoid|cardio|antiarr|diur[eé]tico|respiratorio|broncodilatador|analges|antiinflamatorio/i;
  for (const m of meds) if (m.familias && !CON_GRUPO.test(m.familias.join(' '))) delete m.familias;
  // Compacto: el nombre solo cuando difiere del id y los alias solo si los hay (se carga al abrir la página).
  for (const m of meds) { if (m.nombre === m.id) delete m.nombre; if (!m.alias || !m.alias.length) delete m.alias; if (!m.familias || !m.familias.length) delete m.familias; }
  const comb = base.COMBINACIONES.map((c) => ({id: c.id, marca: c.marca, alias: c.alias || [], componentes: c.componentes}));
  return '/* Catálogo de nombres para el reconocimiento de tratamientos · GENERADO con node tests/construir.js: no editar a mano. */\n'
    + '(function(root){root.PCTreatmentCatalogue=' + JSON.stringify({medicamentos: meds, combinaciones: comb}) + ';})(typeof window!=="undefined"?window:globalThis);\n';
}
OBJETIVOS.push({salida: 'analizador_tratamientos_datos.js', generar: catalogoLigero});

// Principios menos habituales (tests/tratamientos/catalogo_ampliado.js) y todas las marcas del Nomenclátor y de
// CIMA (fotos_medicamentos.json) cuyos principios activos se reconocen. Se carga sin bloquear la página.
function catalogoMarcas() {
  const vm = require('node:vm');
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  vm.runInContext(catalogoLigero(), ctx);
  for (const salida of ['analizador_tratamientos_captador.js', 'analizador_tratamientos_core.js']) vm.runInContext(generar(OBJETIVOS.find((o) => o.salida === salida)), ctx);
  const A = ctx.TreatmentAnalyzer;
  const base = require('./tratamientos/catalogo_ampliado.js');
  const principios = base.map((x) => [x.n, x.g, x.f, ...x.a]);
  A.ampliar({principios, marcas: []});
  const exacto = new Map();
  for (const m of A.catalogue) for (const a of m.aliases) if (!exacto.has(A.normal(a))) exacto.set(A.normal(a), m.name);
  const fotos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'fotos_medicamentos.json'), 'utf8'));
  // Nombres que también son palabras corrientes de una prescripción: no sirven como marca.
  const {EXCLUIR} = require('./tratamientos/marcas_excluidas.js');
  const LOCAL = {colirio: 'oftalmo', 'tópico': 'topicos', inhalador: 'inhaladores'};
  const porMarca = new Map();
  for (const l of (fotos.productos + '\n' + fotos.otros.productos).split('\n')) {
    const [marca, , forma, pas] = l.split('|');
    if (!pas) continue;
    // «BICARBONATO» a secas no dice de qué sal es (sodio, potasio…): esa marca no se añade.
    const comp = pas.split('+').map((p) => (/^(?:BI)?CARBONATO$/.test(p) ? undefined : exacto.get(A.normal(p))));
    const k = A.normal(marca);
    if (!porMarca.has(k)) porMarca.set(k, {marca, pas: new Set(), formas: new Set()});
    const b = porMarca.get(k);
    b.pas.add(comp.every(Boolean) ? [...new Set(comp)].join('/') : '?');
    b.formas.add(LOCAL[forma] || '');
  }
  const marcas = [];
  for (const [k, b] of [...porMarca].sort((x, y) => x[0].localeCompare(y[0]))) {
    // Fuera las marcas con composiciones distintas o no reconocidas, las muy cortas y lo que ya se reconoce.
    if (b.pas.size !== 1 || b.pas.has('?') || k.length < 4 || EXCLUIR.has(k) || exacto.has(k)) continue;
    const pa = [...b.pas][0], ya = A.lookup(b.marca);
    if (ya && A.normal(ya.drug.name) === A.normal(pa)) continue;
    // «Paracetamol Cinfa», «Amoxicilina/…»: nombres genéricos, los lee el reconocimiento por principio activo.
    if (/\//.test(b.marca) || (ya && pa.split('/').some((p) => k.startsWith(A.normal(p).split(' ')[0])))) continue;
    const local = b.formas.size === 1 ? [...b.formas][0] : '';
    marcas.push(local ? [b.marca, pa, local] : [b.marca, pa]);
  }
  return '/* Principios y marcas ampliados para el reconocimiento de tratamientos · GENERADO con node tests/construir.js: no editar a mano. */\n'
    + '(function(r){r.PCTreatmentBrands=' + JSON.stringify({principios, marcas}) + ';if(r.TreatmentAnalyzer)r.TreatmentAnalyzer.ampliar(r.PCTreatmentBrands);})(typeof window!=="undefined"?window:globalThis);\n';
}
OBJETIVOS.push({salida: 'analizador_tratamientos_marcas.js', generar: catalogoMarcas});

// Índice ligero del vademécum: la lista se pinta con él al abrir la página mientras
// vademecum_datos.js (365 KB) se descarga en paralelo. Solo nombre, marca, grupo y estado.
function indiceVademecum() {
  const vm = require('node:vm');
  const ctx = vm.createContext({});
  ctx.window = ctx;
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'vademecum_datos.js'), 'utf8'), ctx);
  const filas = ctx.VADE_DRUGS.map((d) => ({id: d.id, name: d.name, brand: d.brand, group: d.group, reviewed: !!d.reviewed, ...(d.sigla ? {sigla: d.sigla} : {})}));
  return '/* Índice del vademécum · GENERADO desde vademecum_datos.js con node tests/construir.js: no editar a mano. */\n'
    + 'window.VADE_INDICE=' + JSON.stringify(filas) + ';\n';
}
OBJETIVOS.push({salida: 'vademecum_indice.js', generar: indiceVademecum});

// Datos del buscador de la portada: así cada ficha, antibiótico, documento o sigla nueva se encuentra sola.
function datosBuscador() {
  const vm = require('node:vm');
  const ctx = vm.createContext({});
  ctx.window = ctx;
  const leer = (f, fin = '') => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8') + fin, ctx);
  leer('vademecum_datos.js');
  leer('antibioticos_datos.js');
  leer('documentos_catalogo_v72.js');
  leer('diccionario_datos.js', ';window.SIGLAS=DATA;');
  const marca = (m) => String(m || '').replace(/ y EFG|\bEFG\b/g, '').trim();
  const datos = {
    vademecum: ctx.VADE_DRUGS.map((d) => ({id: d.id, nombre: d.name, marca: marca(d.brand), grupo: d.group, ...(d.sigla ? {sigla: d.sigla} : {})})),
    antibioticos: ctx.ANTIBIOTICOS.map((d) => ({id: d.id, nombre: d.nombre, marca: marca(d.marca), familia: d.familia})),
    documentos: ctx.PC_DOCUMENTS.map((d) => ({id: d.id, titulo: d.title, fuente: d.source, categoria: d.category})),
    siglas: ctx.SIGLAS,
  };
  return '/* Datos del buscador de la portada · GENERADO desde vademecum_datos.js, antibioticos_datos.js, documentos_catalogo_v72.js y diccionario_datos.js con node tests/construir.js: no editar a mano. */\n'
    + 'window.PC_BUSCADOR=' + JSON.stringify(datos) + ';\n';
}
OBJETIVOS.push({salida: 'portal_buscador_datos.js', generar: datosBuscador});

// Solo al ejecutarlo (node tests/construir.js). Al importarlo desde las pruebas (typescript.test.js) no escribe nada:
// antes reescribía los .js generados mientras otras pruebas en paralelo los leían (fallos intermitentes de tratamientos).
if (require.main === module) {
  let distintos = 0;
  for (const o of OBJETIVOS) {
    const texto = o.generar ? o.generar() : generar(o);
    const destino = path.join(RAIZ, o.salida);
    if (process.argv.includes('--comprobar')) {
      if (!fs.existsSync(destino) || fs.readFileSync(destino, 'utf8') !== texto) {
        console.error(o.salida + ' no coincide con ' + (o.entrada ? path.dirname(o.entrada) + '/' : 'sus datos') + '. Ejecuta: node tests/construir.js');
        distintos++;
      }
    } else {
      fs.writeFileSync(destino, texto);
      console.log('Generado ' + o.salida);
    }
  }
  if (distintos) process.exit(1);
}
module.exports = {generar, OBJETIVOS};
