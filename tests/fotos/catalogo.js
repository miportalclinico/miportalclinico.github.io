/* Genera fotos_medicamentos.json (nombres, dosis, principios activos y códigos nacionales) para
 * reconocer cajas y listas en fotos, a partir del Nomenclátor de facturación del Ministerio de Sanidad.
 *
 *   1) Descargar el CSV completo: https://www.sanidad.gob.es/farmacia/nomenclator.do
 *      (exportar a CSV la búsqueda «%%%»; ~4,5 MB, una fila por presentación).
 *   2) node tests/fotos/catalogo.js ruta/al/nomenclator.csv AAAA-MM-DD
 *
 * Cada producto: «nombre|dosis|forma|principios activos|códigos nacionales». Los genéricos van sin el
 * laboratorio. Se incluyen las bajas: siguen en las casas. Los no financiados los añade no_financiados.js. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { sin, principio, partir, compactar } = require('./nombres');
const [, , csv, fecha] = process.argv;
if (!csv || !/^\d{4}-\d\d-\d\d$/.test(fecha || '')) { console.error('Uso: node tests/fotos/catalogo.js nomenclator.csv AAAA-MM-DD'); process.exit(1); }

function filas(t) {
  const out = []; let f = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true;
    else if (x === ',') { f.push(c); c = ''; }
    else if (x === '\n') { f.push(c.replace(/\r$/, '')); out.push(f); f = []; c = ''; }
    else c += x;
  }
  if (c || f.length) { f.push(c); out.push(f); }
  return out;
}
const [cab, ...datos] = filas(fs.readFileSync(csv, 'utf8').replace(/^﻿/, ''));
const col = (n) => { const i = cab.findIndex((x) => sin(x) === sin(n)); if (i < 0) throw new Error('Falta la columna ' + n); return i; };
const CN = col('Código Nacional'), NOM = col('Nombre del producto farmacéutico'), TIPO = col('Tipo de fármaco'), PA = col('Principio activo o asociación de principios activos');

const productos = datos.filter((f) => f[TIPO] && f[NOM]).map((f) => ({ cn: +f[CN], ...partir(f[NOM]), pas: [...new Set(f[PA].split(/\s*,\s*/).filter(Boolean).map(principio))].sort() }));
const lineas = compactar(productos), SALIDA = path.resolve(__dirname, '../../fotos_medicamentos.json');
// Se conserva la parte de no_financiados.js; después conviene volver a generarla.
const { otros } = fs.existsSync(SALIDA) ? JSON.parse(fs.readFileSync(SALIDA, 'utf8')) : {};
const out = JSON.stringify({ fuente: 'Nomenclátor de facturación, Ministerio de Sanidad', fecha, productos: lineas.join('\n'), otros });
fs.writeFileSync(SALIDA, out);
console.log(lineas.length + ' productos, ' + productos.length + ' códigos, ' + Math.round(out.length / 1024) + ' KB');
