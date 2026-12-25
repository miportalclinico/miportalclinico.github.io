/* Añade a fotos_medicamentos.json (campo «otros») los medicamentos comercializados que no están en el
 * Nomenclátor de facturación: sin receta, con receta no financiada y de dispensación hospitalaria
 * (diagnóstico hospitalario). Quedan fuera los de uso hospitalario: sueros, anestésicos, contrastes…
 *
 *   node tests/fotos/no_financiados.js AAAA-MM-DD            (descarga el listado de CIMA, AEMPS; 1–2 min)
 *   node tests/fotos/no_financiados.js AAAA-MM-DD cima.json  (usa uno ya descargado, o lo guarda ahí)
 *
 * Generar antes el catálogo de financiados (catalogo.js): solo se añade lo que falta en él. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { sin, principio, partir, compactar } = require('./nombres');
const [, , fecha, copia] = process.argv;
if (!/^\d{4}-\d\d-\d\d$/.test(fecha || '')) { console.error('Uso: node tests/fotos/no_financiados.js AAAA-MM-DD [cima.json]'); process.exit(1); }

const pagina = (n) => new Promise((ok, mal) => execFile('curl', ['-sS', '--fail', '--retry', '3', '-m', '60', `https://cima.aemps.es/cima/rest/presentaciones?comerc=1&pagina=${n}`], { maxBuffer: 1e8 }, (e, t) => (e ? mal(e) : ok(JSON.parse(t)))));
async function descargar() {
  const primera = await pagina(1), total = Math.ceil(primera.totalFilas / primera.tamanioPagina), todas = [primera]; let sig = 2;
  await Promise.all([1, 2, 3].map(async () => { while (sig <= total) { const n = sig++; todas[n - 1] = await pagina(n); } }));
  const r = todas.flatMap((x) => x.resultados).map((x) => ({ cn: x.cn, n: x.nombre, p: (x.principiosActivos || []).map((y) => y.nombre), r: x.cpresc }));
  if (r.length !== primera.totalFilas) throw new Error(`Faltan presentaciones: ${r.length} de ${primera.totalFilas}`);
  return r;
}
/** Principio activo sin las aclaraciones del registro («HEDERA HELIX L., HOJA, EXTRACTO SECO (…)» → HEDERA HELIX). */
const activo = (p) => principio(sin(p).replace(/^(?:ACEITE ESENCIAL|EXTRACTO(?: \w+)?|ESENCIA) DE /, '').split(/\s*[,(|+]/)[0].replace(/\s+L\.?$|\s+CHAM\.?$|\.$/, ''));
// Fuera también las vacunas (no forman parte del tratamiento) y las pruebas de parche, con decenas de sustancias.
const VACUNA = /VIRUS|VIRICA|ANTIGENO|POLISACARIDO|TOXOIDE|NEISSERIA|HAEMOPH|INFLUENZA|SALMONELLA|STREPTOCOCCUS PNEUMONIAE|SARAMPION|TETANIC|DIFTERI|ARNM|CHIKUNGUNYA|ENCEFALITIS|GLICOPROTEINA|PROTEINA L1/;
const activos = (l) => (l.some((x) => VACUNA.test(sin(x))) ? [] : [...new Set(l.map(activo).filter((a) => a.length > 2))].sort());

(async () => {
  const cima = copia && fs.existsSync(copia) ? JSON.parse(fs.readFileSync(copia, 'utf8')) : await descargar();
  if (copia && !fs.existsSync(copia)) fs.writeFileSync(copia, JSON.stringify(cima));
  const SALIDA = path.resolve(__dirname, '../../fotos_medicamentos.json'), cat = JSON.parse(fs.readFileSync(SALIDA, 'utf8')), financiados = new Set();
  for (const l of cat.productos.split('\n')) { let c = 0; for (const d of l.split('|')[4].split(',')) financiados.add(c += parseInt(d, 36)); }
  // El envase va al final, tras una coma («…, 20 comprimidos»); la coma decimal («3,20 mg») no lleva espacio.
  const todos = cima.map((x) => ({ cn: +x.cn, uso: x.r, ...partir(x.n.replace(/\s*,\s+\d.*$|\s+,\s*\d.*$/, '')), pas: activos(x.p) }));
  const nuevos = todos.filter((p) => !financiados.has(p.cn) && !/^Uso Hospitalario/i.test(p.uso) && p.pas.length < 12);
  const lineas = compactar(nuevos, todos);
  cat.otros = { fuente: 'CIMA, Agencia Española de Medicamentos y Productos Sanitarios', fecha, productos: lineas.join('\n') };
  const out = JSON.stringify(cat); fs.writeFileSync(SALIDA, out);
  console.log(`${lineas.length} productos no financiados, ${nuevos.length} códigos, ${Math.round(out.length / 1024)} KB en total`);
})().catch((e) => { console.error(e.message); process.exit(1); });
