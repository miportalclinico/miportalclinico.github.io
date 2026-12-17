/* Genera src/tratamientos/polipildoras_datos.ts a partir del Nomenclátor de facturación
 * del Ministerio de Sanidad (medicamentos financiados por el SNS).
 *
 *   1) Descargar el CSV completo: https://www.sanidad.gob.es/farmacia/nomenclator.do
 *      (botón de exportar la búsqueda «%%%»; ~4,5 MB, una fila por presentación).
 *   2) node tests/polipildoras_nomenclator.js ruta/al/nomenclator.csv AAAA-MM-DD
 *      (la fecha es la de descarga; se muestra en la página como «Nomenclátor de …»).
 *   3) node tests/construir.js
 *
 * Solo entran las asociaciones de la lista FAMILIAS (tratamientos crónicos que se suelen
 * tomar por separado), en estado ALTA y en comprimidos, cápsulas o inhaladores.
 * El orden de las dosis de cada presentación se deduce probando qué reparto encaja con
 * las dosis de los fármacos sueltos del mismo Nomenclátor; si no se puede, se usa el orden
 * de los nombres del producto y, si tampoco, ORDEN_MANUAL. Las dudas se listan al final. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Principios activos: clave → nombre visible y palabras con que aparece en el Nomenclátor.
const PA = {
  aas: ['ácido acetilsalicílico', /acetilsalicilico/],
  alendronico: ['ácido alendrónico', /alendron/],
  alogliptina: ['alogliptina', /alogliptina/],
  amilorida: ['amilorida', /amilorida/],
  amlodipino: ['amlodipino', /amlodipino/],
  atenolol: ['atenolol', /atenolol/],
  atorvastatina: ['atorvastatina', /atorvastatina/],
  bempedoico: ['ácido bempedoico', /bempedoico/],
  bisoprolol: ['bisoprolol', /bisoprolol/],
  calcio: ['calcio (carbonato)', /calcio carbonato|carbonato calcico/],
  canagliflozina: ['canagliflozina', /canagliflozina/],
  candesartan: ['candesartán', /candesartan/],
  captopril: ['captopril', /captopril/],
  carbidopa: ['carbidopa', /carbidopa/],
  cilazapril: ['cilazapril', /cilazapril/],
  clopidogrel: ['clopidogrel', /clopidogrel/],
  colecalciferol: ['colecalciferol', /colecalciferol/],
  clortalidona: ['clortalidona', /clortalidona/],
  dapagliflozina: ['dapagliflozina', /dapagliflozina/],
  delapril: ['delapril', /delapril/],
  donepezilo: ['donepezilo', /donepezilo/],
  dutasterida: ['dutasterida', /dutasterida/],
  empagliflozina: ['empagliflozina', /empagliflozina/],
  enalapril: ['enalapril', /enalapril/],
  entacapona: ['entacapona', /entacapona/],
  eprosartan: ['eprosartán', /eprosartan/],
  ertugliflozina: ['ertugliflozina', /ertugliflozina/],
  esomeprazol: ['esomeprazol', /esomeprazol/],
  ezetimiba: ['ezetimiba', /ezetimiba/],
  felodipino: ['felodipino', /felodipino/],
  fenofibrato: ['fenofibrato', /fenofibrato/],
  fosinopril: ['fosinopril', /fosinopril/],
  glimepirida: ['glimepirida', /glimepirida/],
  hctz: ['hidroclorotiazida', /^hidroclorotiazida|dihidroclorotiazida/],
  indapamida: ['indapamida', /indapamida/],
  irbesartan: ['irbesartán', /irbesartan/],
  lercanidipino: ['lercanidipino', /lercanidipino/],
  levodopa: ['levodopa', /levodopa/],
  linagliptina: ['linagliptina', /linagliptina/],
  lisinopril: ['lisinopril', /lisinopril/],
  losartan: ['losartán', /losartan/],
  manidipino: ['manidipino', /manidipino/],
  memantina: ['memantina', /memantina/],
  metformina: ['metformina', /metformina/],
  metoprolol: ['metoprolol', /metoprolol/],
  naproxeno: ['naproxeno', /naproxeno/],
  nebivolol: ['nebivolol', /nebivolol/],
  nitrendipino: ['nitrendipino', /nitrendipino/],
  olmesartan: ['olmesartán', /olmesartan/],
  perindopril: ['perindopril', /perindopril/],
  pioglitazona: ['pioglitazona', /pioglitazona/],
  pitavastatina: ['pitavastatina', /pitavastatina/],
  pravastatina: ['pravastatina', /pravastatina/],
  quinapril: ['quinapril', /quinapril/],
  ramipril: ['ramipril', /ramipril/],
  rosuvastatina: ['rosuvastatina', /rosuvastatina/],
  simvastatina: ['simvastatina', /simvastatina/],
  sitagliptina: ['sitagliptina', /sitagliptina/],
  solifenacina: ['solifenacina', /solifenacina/],
  tamsulosina: ['tamsulosina', /tamsulosina/],
  telmisartan: ['telmisartán', /telmisartan/],
  trandolapril: ['trandolapril', /trandolapril/],
  valsartan: ['valsartán', /valsartan/],
  verapamilo: ['verapamilo', /verapamilo/],
  vildagliptina: ['vildagliptina', /vildagliptina/],
  // Inhalados
  aclidinio: ['aclidinio', /aclidinio/],
  beclometasona: ['beclometasona', /beclometasona/],
  budesonida: ['budesonida', /budesonida/],
  fluticasona: ['fluticasona', /fluticasona/],
  formoterol: ['formoterol', /formoterol/],
  glicopirronio: ['glicopirronio', /glicopirronio/],
  indacaterol: ['indacaterol', /indacaterol/],
  mometasona: ['mometasona', /mometasona/],
  olodaterol: ['olodaterol', /olodaterol/],
  salmeterol: ['salmeterol', /salmeterol/],
  tiotropio: ['tiotropio', /tiotropio/],
  umeclidinio: ['umeclidinio', /umeclidinio/],
  vilanterol: ['vilanterol', /vilanterol/],
};
// Clase de los inhalados: en ellos se sugiere por clases (CI, LABA, LAMA), no por principio.
const CLASE_INH = {beclometasona: 'CI', budesonida: 'CI', fluticasona: 'CI', mometasona: 'CI',
  formoterol: 'LABA', indacaterol: 'LABA', olodaterol: 'LABA', salmeterol: 'LABA', vilanterol: 'LABA',
  aclidinio: 'LAMA', glicopirronio: 'LAMA', tiotropio: 'LAMA', umeclidinio: 'LAMA'};

// Asociaciones que entran. tomas = tomas al día en ficha técnica (metformina: 2;
// alendronato: semanal = 1/7; calcio + vitamina D: 1 o 2). grupo = título en la página.
const FAMILIAS = [
  // Hipertensión
  ...['enalapril', 'lisinopril', 'ramipril', 'captopril', 'quinapril', 'fosinopril', 'cilazapril', 'losartan', 'valsartan', 'irbesartan', 'candesartan', 'telmisartan', 'olmesartan', 'eprosartan', 'bisoprolol', 'nebivolol', 'amilorida'].map((x) => ({pa: [x, 'hctz'], grupo: 'hta'})),
  {pa: ['perindopril', 'indapamida'], grupo: 'hta'}, {pa: ['ramipril', 'indapamida'], grupo: 'hta'},
  {pa: ['atenolol', 'clortalidona'], grupo: 'hta'},
  ...['olmesartan', 'valsartan', 'telmisartan', 'irbesartan', 'perindopril', 'ramipril'].map((x) => ({pa: [x, 'amlodipino'], grupo: 'hta'})),
  {pa: ['enalapril', 'lercanidipino'], grupo: 'hta'}, {pa: ['enalapril', 'nitrendipino'], grupo: 'hta'},
  {pa: ['delapril', 'manidipino'], grupo: 'hta'}, {pa: ['ramipril', 'felodipino'], grupo: 'hta'},
  {pa: ['metoprolol', 'felodipino'], grupo: 'hta'}, {pa: ['trandolapril', 'verapamilo'], grupo: 'hta'},
  // Rabidux y Tarlodix Plus no traen agrupación homogénea y sus dosis admiten dos lecturas:
  // se listan sin dosis («comprobar en ficha técnica»).
  {pa: ['bisoprolol', 'ramipril'], grupo: 'hta', sinDosis: true},
  {pa: ['olmesartan', 'amlodipino', 'hctz'], grupo: 'hta'}, {pa: ['valsartan', 'amlodipino', 'hctz'], grupo: 'hta'},
  {pa: ['candesartan', 'amlodipino', 'hctz'], grupo: 'hta'}, {pa: ['ramipril', 'amlodipino', 'hctz'], grupo: 'hta', sinDosis: true},
  {pa: ['perindopril', 'amlodipino', 'indapamida'], grupo: 'hta'},
  // Lípidos y prevención cardiovascular
  ...['atorvastatina', 'rosuvastatina', 'simvastatina', 'pitavastatina'].map((x) => ({pa: [x, 'ezetimiba'], grupo: 'cv'})),
  {pa: ['bempedoico', 'ezetimiba'], grupo: 'cv'},
  {pa: ['rosuvastatina', 'fenofibrato'], grupo: 'cv'}, {pa: ['pravastatina', 'fenofibrato'], grupo: 'cv'},
  {pa: ['atorvastatina', 'amlodipino'], grupo: 'cv'}, {pa: ['rosuvastatina', 'aas'], grupo: 'cv'},
  {pa: ['aas', 'atorvastatina', 'ramipril'], grupo: 'cv'},
  {pa: ['clopidogrel', 'aas'], grupo: 'cv'},
  // Diabetes
  ...['sitagliptina', 'vildagliptina', 'linagliptina', 'alogliptina', 'dapagliflozina', 'empagliflozina', 'canagliflozina', 'ertugliflozina', 'pioglitazona'].map((x) => ({pa: [x, 'metformina'], grupo: 'dm', tomas: [2]})),
  {pa: ['empagliflozina', 'linagliptina'], grupo: 'dm'}, {pa: ['alogliptina', 'pioglitazona'], grupo: 'dm'},
  {pa: ['pioglitazona', 'glimepirida'], grupo: 'dm'},
  // Otros crónicos
  {pa: ['dutasterida', 'tamsulosina'], grupo: 'otros'}, {pa: ['solifenacina', 'tamsulosina'], grupo: 'otros'},
  {pa: ['levodopa', 'carbidopa', 'entacapona'], grupo: 'otros', porToma: true},
  {pa: ['donepezilo', 'memantina'], grupo: 'otros'},
  {pa: ['alendronico', 'colecalciferol'], grupo: 'otros', tomas: [1 / 7]},
  {pa: ['calcio', 'colecalciferol'], grupo: 'otros', tomas: [1, 2]},
  {pa: ['naproxeno', 'esomeprazol'], grupo: 'otros', tomas: [2]},
  // Inhalados (se comparan por clases; se guardan todas las asociaciones de CI, LABA y LAMA)
  ...[['salmeterol', 'fluticasona'], ['formoterol', 'budesonida'], ['formoterol', 'beclometasona'], ['formoterol', 'fluticasona'],
    ['vilanterol', 'fluticasona'], ['indacaterol', 'mometasona'], ['umeclidinio', 'vilanterol'], ['tiotropio', 'olodaterol'],
    ['glicopirronio', 'indacaterol'], ['aclidinio', 'formoterol'], ['fluticasona', 'umeclidinio', 'vilanterol'],
    ['beclometasona', 'formoterol', 'glicopirronio'], ['budesonida', 'formoterol', 'glicopirronio'],
    ['mometasona', 'indacaterol', 'glicopirronio']].map((pa) => ({pa, grupo: 'inh'})),
];
// Marcas con el orden de dosis que no se puede deducir (clave ordenada → orden en el nombre).
// Solo asociaciones en que todas las marcas escriben las dosis en el mismo orden.
const ORDEN_MANUAL = {
  'carbidopa+entacapona+levodopa': ['levodopa', 'carbidopa', 'entacapona'],
  'enalapril+hctz': ['enalapril', 'hctz'],
  'calcio+colecalciferol': ['calcio', 'colecalciferol'],
};

function csv(texto) {
  const filas = []; let fila = [], campo = '', q = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (q) { if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else q = false; } else campo += c; }
    else if (c === '"') q = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n') { fila.push(campo.replace(/\r$/, '')); filas.push(fila); fila = []; campo = ''; }
    else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const cab = filas.shift();
  return filas.filter((f) => f.length > 3).map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i] || ''])));
}
function claveDe(p) {
  const n = norm(p).trim();
  for (const [k, [, re]] of Object.entries(PA)) if (re.test(n)) return k;
  return null;
}
const FORMA = /compr|caps|inhal|polvo|pulsac|aerosol|grag/i;
const NO_FORMA = /nebuliz|nasal|sobre|solucion oral|suspension oral|granulado|efervesc|inyect/i;
function numero(s) {
  // «5.600 UI» = 5600; «0.5» = 0,5.
  if (/^[1-9]\d{0,2}\.\d{3}$/.test(s)) return Number(s.replace('.', ''));
  return Number(s.replace(',', '.'));
}
function dosisDelNombre(nombre, n) {
  const t = norm(nombre).replace(/(\d+(?:[.,]\d+)?)\s*g\b/g, (m, x) => String(numero(x) * 1000))
    .replace(/(\d)\s*(?:mg|microgramos|mcg|µg|u\.?i\.?)(?![a-z])/g, '$1');
  const re = /(\d+(?:[.,]\d+)?)(?:\s*(?:\/|\+|y)\s*(\d+(?:[.,]\d+)?))+/g;
  let m;
  while ((m = re.exec(t))) {
    const nums = m[0].split(/\s*(?:\/|\+|y)\s*/).map(numero);
    if (nums.length === n) return nums;
  }
  return null;
}
function dispositivo(nombre) {
  const n = norm(nombre);
  for (const [re, d] of [[/accuhaler/, 'Accuhaler'], [/ellipta/, 'Ellipta'], [/turbuhaler/, 'Turbuhaler'], [/spiromax/, 'Spiromax'], [/genuair/, 'Genuair'],
    [/breezhaler/, 'Breezhaler'], [/respimat/, 'Respimat'], [/nexthaler/, 'NEXThaler'], [/forspiro/, 'Forspiro'], [/easyhaler/, 'Easyhaler'], [/aerosphere/, 'Aerosphere'],
    [/k-haler|khaler/, 'K-haler'], [/envase a presion|presion|inhalador presurizado|evohaler/, 'Cartucho presurizado'], [/polvo para inhalacion/, 'Polvo seco']]) if (re.test(n)) return d;
  return '';
}

function principal(archivoCsv, fecha) {
  const filas = csv(fs.readFileSync(archivoCsv, 'utf8'));
  const altas = filas.filter((f) => f['Estado'] === 'ALTA');
  // Dosis de cada principio en monofármaco (para deducir el orden en las asociaciones).
  const sueltas = {};
  for (const f of altas) {
    const pas = f['Principio activo o asociación de principios activos'].split(',').map((x) => x.trim()).filter(Boolean);
    if (pas.length !== 1) continue;
    const k = claveDe(pas[0]); if (!k) continue;
    const m = norm(f['Nombre del producto farmacéutico']).match(/(\d+(?:[.,]\d+)?)\s*(?:mg|microgramos|mcg|µg|ui)/);
    if (m) (sueltas[k] = sueltas[k] || new Set()).add(numero(m[1]));
  }
  sueltas.hctz = new Set([...(sueltas.hctz || []), 12.5, 25]);
  const clavesFamilia = new Map(FAMILIAS.map((f) => [[...f.pa].sort().join('+'), f]));
  const salida = new Map(); const dudas = []; const etiquetas = {};
  for (const f of altas) {
    const nombre = f['Nombre del producto farmacéutico'];
    if (!FORMA.test(nombre) || NO_FORMA.test(norm(nombre))) continue;
    const pas = f['Principio activo o asociación de principios activos'].split(',').map((x) => x.trim()).filter(Boolean);
    if (pas.length < 2) continue;
    const ks = pas.map(claveDe);
    if (ks.includes(null) || new Set(ks).size !== ks.length) continue;
    const clave = [...ks].sort().join('+');
    const fam = clavesFamilia.get(clave); if (!fam) continue;
    // 1) La agrupación homogénea trae los principios y las dosis en el mismo orden
    //    («RAMIPRIL/AMLODIPINO 10MG/5MG»), aunque la marca los escriba al revés.
    let orden = null, nums = null;
    const agr = f['Nombre de la agrupación homogénea del producto sanitario'];
    if (agr) {
      const t = norm(agr).replace(/\d+(?:[.,]\d+)?\s*(?:mg|ui)?\s*\((\d+(?:[.,]\d+)?)\s*(?:mg)?\)/g, '$1');
      const cab = t.split(/\s\d/)[0];
      const o = cab.split('/').map((x) => claveDe(x.trim()));
      const n = dosisDelNombre(t, ks.length);
      if (n && o.length === ks.length && o.every((k) => k && fam.pa.includes(k)) && new Set(o).size === o.length) { orden = o; nums = n; }
    }
    if (!orden) {
      nums = dosisDelNombre(nombre, ks.length);
      if (nums) {
        const n = norm(nombre), primerNumero = n.search(/\d/);
        const posiciones = fam.pa.map((k) => n.search(PA[k][1].source.replace(/^\^/, '')));
        const perms = permutaciones([...fam.pa]).filter((p) => p.every((k, i) => !sueltas[k] || sueltas[k].has(nums[i])));
        const mismoReparto = (a, b) => a.map((k, i) => k + nums[i]).sort().join() === b.map((k, i) => k + nums[i]).sort().join();
        // 2) Nombre genérico con los principios escritos antes de las dosis.
        if (posiciones.every((x) => x >= 0 && x < primerNumero)) orden = [...fam.pa].sort((a, b) => posiciones[fam.pa.indexOf(a)] - posiciones[fam.pa.indexOf(b)]);
        // 3) Un único reparto compatible con las dosis de los fármacos sueltos (o todos equivalentes).
        else if (perms.length && perms.every((p) => mismoReparto(p, perms[0]))) orden = perms[0];
        else if (ORDEN_MANUAL[clave]) orden = ORDEN_MANUAL[clave];
        else {
          // 4) Un único reparto con cada dosis dentro del rango de las sueltas (¼ de la menor a la mayor).
          const enRango = permutaciones([...fam.pa]).filter((p) => p.every((k, i) => !sueltas[k] || (nums[i] >= Math.min(...sueltas[k]) / 4 && nums[i] <= Math.max(...sueltas[k]))));
          if (enRango.length && enRango.every((p) => mismoReparto(p, enRango[0]))) orden = enRango[0];
        }
      }
    }
    // Orden en que la marca escribe las dosis (Exforge 5/160 = amlodipino/valsartán), para
    // que el analizador muestre «20/12,5 mg» junto a los principios en ese mismo orden.
    if (orden && nums) {
      const enEtiqueta = dosisDelNombre(nombre, ks.length);
      const porClave = Object.fromEntries(orden.map((k, i) => [k, nums[i]]));
      const lecturas = enEtiqueta ? permutaciones([...fam.pa]).filter((p) => p.every((k, i) => porClave[k] === enEtiqueta[i])) : [];
      const generico0 = /\befg\b/i.test(nombre) || fam.pa.some((k) => PA[k][1].test(norm(nombre).split(/\d/)[0]));
      if (lecturas.length === 1 && !generico0) {
        const m = tituloMarca(nombre.split(/\s+\d/)[0].replace(/\s+(comprimidos?|capsulas?|polvo|solucion|suspension)\b.*$/i, '').replace(/\s+sabor\b.*$/i, '').replace(/[\s,.;]+$/, '').trim());
        (etiquetas[m] = etiquetas[m] || new Set()).add(lecturas[0].join('+'));
      }
    }
    const inhalado = fam.grupo === 'inh';
    if (!inhalado && !fam.sinDosis && !orden) dudas.push(nombre);
    // Inhalados: se sugieren por clases y dispositivo; la dosis se elige en la ficha técnica.
    const dosis = orden && !inhalado && !fam.sinDosis ? fam.pa.map((k) => nums[orden.indexOf(k)]) : null;
    const generico = /\befg\b/i.test(nombre) || fam.pa.some((k) => PA[k][1].test(norm(nombre).split(/\d/)[0]));
    const marca = generico ? '' : nombre.split(/\s+\d/)[0].replace(/\s+(comprimidos?|capsulas?|polvo|solucion|suspension)\b.*$/i, '').replace(/\s+sabor\b.*$/i, '').replace(/[\s,.;]+$/, '').trim();
    const reg = salida.get(clave) || {fam, pres: new Map()};
    const dkey = (dosis ? dosis.join('/') : '?') + '|' + (fam.grupo === 'inh' ? dispositivo(nombre) : '');
    const p = reg.pres.get(dkey) || {dosis, dispositivo: fam.grupo === 'inh' ? dispositivo(nombre) : undefined, marcas: new Set(), efg: false};
    if (marca) p.marcas.add(tituloMarca(marca)); else p.efg = true;
    reg.pres.set(dkey, p); salida.set(clave, reg);
  }
  const datos = [...salida.values()].map(({fam, pres}) => ({
    pa: fam.pa, grupo: fam.grupo, ...(fam.tomas ? {tomas: fam.tomas} : {}), ...(fam.porToma ? {porToma: true} : {}),
    pres: [...pres.values()].sort((a, b) => (a.dosis || []).join().localeCompare((b.dosis || []).join(), 'es', {numeric: true}))
      .map((p) => ({...(p.dosis ? {d: p.dosis} : {}), ...(p.dispositivo ? {disp: p.dispositivo} : {}), m: [...p.marcas].sort().slice(0, 4), ...(p.efg ? {efg: true} : {})}))
      .filter((p) => p.m.length || p.efg),
  })).sort((a, b) => a.grupo.localeCompare(b.grupo) || a.pa.join().localeCompare(b.pa.join()));
  const nombres = Object.fromEntries(Object.entries(PA).map(([k, [n]]) => [k, n]));
  const ts = '/* Asociaciones a dosis fijas (polipíldoras) financiadas en España · GENERADO con\n'
    + ' * node tests/polipildoras_nomenclator.js desde el Nomenclátor de facturación del Ministerio\n'
    + ' * de Sanidad (' + fecha + '): no editar a mano. d = dosis en el orden de pa (mg; UI la vitamina D;\n'
    + ' * µg por inhalación los inhalados), m = marcas, efg = hay genérico. */\n'
    + 'export const FECHA_NOMENCLATOR = ' + JSON.stringify(fecha) + ';\n'
    + 'export const NOMBRES: Record<string, string> = ' + JSON.stringify(nombres) + ';\n'
    + 'export const CLASE_INH: Record<string, string> = ' + JSON.stringify(CLASE_INH) + ';\n'
    + 'export interface Presentacion { d?: number[]; disp?: string; m: string[]; efg?: boolean }\n'
    + 'export interface Asociacion { pa: string[]; grupo: string; tomas?: number[]; porToma?: boolean; pres: Presentacion[] }\n'
    + 'export const ASOCIACIONES: Asociacion[] = [\n' + datos.map((d) => ' ' + JSON.stringify(d)).join(',\n') + '\n];\n'
    + '// Marca → principios en el orden en que la marca escribe las dosis (solo marcas con un único orden).\n'
    + 'export const ETIQUETAS: Record<string, string[]> = ' + JSON.stringify(Object.fromEntries(Object.entries(etiquetas)
      .filter(([m, o]) => o.size === 1 && m.length >= 4).sort(([a], [b]) => a.localeCompare(b)).map(([m, o]) => [m, [...o][0].split('+')]))) + ';\n';
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'tratamientos', 'polipildoras_datos.ts'), ts);
  console.log(datos.length + ' asociaciones, ' + datos.reduce((s, d) => s + d.pres.length, 0) + ' presentaciones.');
  const sinDatos = FAMILIAS.filter((f) => !salida.has([...f.pa].sort().join('+'))).map((f) => f.pa.join('+'));
  if (sinDatos.length) console.log('Sin presentaciones en ALTA: ' + sinDatos.join(', '));
  if (dudas.length) console.log('Sin orden de dosis claro (no incluidas):\n  ' + dudas.join('\n  '));
}
function permutaciones(a) {
  if (a.length < 2) return [a];
  return a.flatMap((x, i) => permutaciones([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}
function tituloMarca(s) {
  return s.toLowerCase().replace(/(^|[\s\-/])([a-záéíóúñ])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\bHct\b/, 'HCT').replace(/\bD\b/, 'D').replace(/\s+/g, ' ');
}

if (require.main === module) {
  const [archivo, fecha] = process.argv.slice(2);
  if (!archivo || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) { console.error('Uso: node tests/polipildoras_nomenclator.js nomenclator.csv AAAA-MM-DD'); process.exit(1); }
  principal(archivo, fecha);
}
