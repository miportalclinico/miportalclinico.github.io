// Revisa todas las fichas del vademécum con las reglas de criterios.js.
//
// Uso (desde tests/):
//   node vademecum/revisar.js               → lista lo que falla, ficha a ficha
//   node vademecum/revisar.js --actualizar  → reescribe vademecum/pendientes.json
//
// pendientes.json guarda los fallos que ya existían: la prueba solo se queja de
// los nuevos. Al corregir una ficha, ejecutar con --actualizar para quitarla.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { extraer, revisar } = require('./criterios');

const PENDIENTES = path.join(__dirname, 'pendientes.json');

/** Abre cada ficha en `page` (ya en vademecum_clinico.html) y devuelve {id: [{regla, detalle}]}. */
async function recorrer(page) {
  const fichas = await page.evaluate(() => window.VADE_DRUGS);
  const res = {};
  for (const d of fichas) {
    await page.evaluate((i) => { location.hash = '#' + i; }, d.id);
    await page.waitForFunction((i) => location.hash === '#' + i && document.querySelector('#drugDetail h2'), d.id);
    const r = await page.evaluate(extraer);
    const f = revisar(d, r);
    if (f.length) res[d.id] = f;
  }
  return res;
}

function leerPendientes() { return JSON.parse(fs.readFileSync(PENDIENTES, 'utf8')); }

/** Fallos que no están en pendientes.json, y pendientes que ya no fallan. */
function comparar(res, pend) {
  const nuevos = [];
  const resueltos = [];
  for (const [id, f] of Object.entries(res)) for (const { regla, detalle } of f) if (!(pend[id] || []).includes(regla)) nuevos.push(`${id} · ${regla}: ${detalle}`);
  for (const [id, reglas] of Object.entries(pend)) for (const regla of reglas) if (!(res[id] || []).some((x) => x.regla === regla)) resueltos.push(`${id} · ${regla}`);
  return { nuevos, resueltos };
}

module.exports = { recorrer, comparar, leerPendientes };

if (require.main === module) {
  const http = require('node:http');
  const { chromium } = require('playwright');
  const RAIZ = path.resolve(__dirname, '..', '..');
  (async () => {
    const srv = http.createServer((req, res) => {
      const ruta = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      const archivo = path.join(RAIZ, ruta);
      if (!archivo.startsWith(RAIZ)) { res.writeHead(403); res.end(); return; }
      fs.readFile(archivo, (err, datos) => {
        if (err) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': archivo.endsWith('.html') ? 'text/html; charset=utf-8' : archivo.endsWith('.js') ? 'text/javascript' : archivo.endsWith('.css') ? 'text/css' : 'application/octet-stream' });
        res.end(datos);
      });
    }).listen(0, '127.0.0.1');
    await new Promise((ok) => srv.once('listening', ok));
    const nav = await chromium.launch();
    const page = await nav.newPage();
    await page.route(/^https?:\/\//, (r) => r.request().url().includes('127.0.0.1') ? r.continue() : r.abort());
    await page.goto(`http://127.0.0.1:${srv.address().port}/vademecum_clinico.html`);
    const res = await recorrer(page);
    await nav.close(); srv.close();
    if (process.argv.includes('--actualizar')) {
      const pend = {};
      for (const [id, f] of Object.entries(res)) pend[id] = f.map((x) => x.regla);
      fs.writeFileSync(PENDIENTES, JSON.stringify(pend, null, 1) + '\n');
      console.log(`pendientes.json: ${Object.keys(pend).length} fichas, ${Object.values(pend).flat().length} fallos`);
    } else {
      for (const [id, f] of Object.entries(res)) { console.log('\n' + id); for (const x of f) console.log(`  ${x.regla}: ${x.detalle}`); }
      const cuenta = {};
      for (const f of Object.values(res)) for (const x of f) cuenta[x.regla] = (cuenta[x.regla] || 0) + 1;
      console.log('\nResumen:'); for (const [k, v] of Object.entries(cuenta).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
    }
  })();
}
