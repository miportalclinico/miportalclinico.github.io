// Herramientas comunes para las pruebas de las calculadoras.
// Levanta un pequeño servidor web con la carpeta del portal, abre cada página
// en un navegador sin ventana (Chromium) y permite rellenarla como lo haría un usuario.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { before, after } = require('node:test');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

let servidor, navegador, base;

function arrancarServidor() {
  return new Promise((ok) => {
    servidor = http.createServer((req, res) => {
      let ruta = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (ruta === '/') ruta = '/index.html';
      const archivo = path.join(RAIZ, ruta);
      if (!archivo.startsWith(RAIZ)) { res.writeHead(403); res.end(); return; }
      fs.readFile(archivo, (err, datos) => {
        if (err) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
        res.end(datos);
      });
    }).listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${servidor.address().port}/`; ok(); });
  });
}

before(async () => {
  await arrancarServidor();
  navegador = await chromium.launch();
});

after(async () => {
  if (navegador) await navegador.close();
  if (servidor) servidor.close();
});

/**
 * Marca o desmarca una casilla u opción como lo haría un clic del usuario.
 * Se usa el clic del propio elemento porque muchas páginas ocultan el círculo o la
 * casilla original y muestran una tarjeta en su lugar.
 */
async function pinchar(el, marcada) {
  if (await el.isChecked() !== marcada) await el.evaluate((e) => e.click());
  if (await el.isChecked() !== marcada) throw new Error('No se pudo cambiar la casilla/opción');
}

/** Texto visible de un elemento, con espacios normalizados. */
function limpio(t) { return String(t ?? '').replace(/\s+/g, ' ').trim(); }

/**
 * Abre una calculadora y devuelve un objeto con acciones sencillas.
 * Cualquier error de JavaScript de la página hace fallar la prueba.
 * `opciones`: las de newContext de Playwright (p. ej. pantalla y tacto de un móvil).
 */
async function abrir(pagina, opciones = {}) {
  const contexto = await navegador.newContext({ serviceWorkers: 'block', locale: 'es-ES', ...opciones });
  const page = await contexto.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  // Evita salir a internet (fuentes, analítica…): solo se sirve el propio portal.
  await page.route(/^https?:\/\//, (route) => route.request().url().startsWith(base) ? route.continue() : route.abort());
  await page.goto(base + pagina);
  await page.waitForLoadState('load');

  const calc = {
    page,
    errores,
    /** Marca la opción `valor` del grupo de botones de opción `nombre`. */
    async opcion(nombre, valor) {
      const el = page.locator(`input[type=radio][name="${nombre}"][value="${valor}"]`);
      if (await el.count() !== 1) throw new Error(`${pagina}: no encuentro la opción ${nombre}=${valor} (hay ${await el.count()})`);
      await pinchar(el, true);
    },
    /** Marca la opción `valor` en TODOS los grupos de opciones cuyo nombre empieza por `prefijo` (para responder "No" a todo). */
    async todas(prefijo, valor) {
      const nombres = await page.$$eval('input[type=radio]', (els) => [...new Set(els.map((e) => e.name))]);
      for (const n of nombres.filter((n) => n.startsWith(prefijo))) {
        const el = page.locator(`input[type=radio][name="${n}"][value="${valor}"]`);
        if (await el.count() === 1) await pinchar(el, true);
      }
    },
    /** Marca (o desmarca) una casilla por su id. */
    async casilla(id, marcada = true) {
      await pinchar(page.locator('#' + id), marcada);
    },
    /** Escribe un número o texto en un campo por su id. */
    async escribir(id, valor) {
      await page.locator('#' + id).fill(String(valor));
    },
    /** Elige una opción de un desplegable por su id. */
    async elegir(id, valor) {
      await page.locator('#' + id).selectOption(String(valor));
    },
    async pulsar(selector) { await page.locator(selector).click(); },
    /** Texto de un elemento (por id). Para cuadros de texto devuelve su contenido; si está plegado, su texto interno. */
    async texto(id) {
      const el = page.locator('#' + id);
      return limpio(await el.evaluate((e) => ('value' in e && e.tagName !== 'BUTTON' && e.tagName !== 'LI') ? e.value : (e.innerText || e.textContent)));
    },
    /** Todo el texto visible de la página. */
    async todo() { return limpio(await page.locator('body').innerText()); },
    async cerrar() { await contexto.close(); },
  };
  return calc;
}

/**
 * Atajo para una prueba: abre la página, ejecuta los pasos y cierra.
 * Comprueba también que la página no ha dado errores de JavaScript.
 */
async function con(pagina, pasos, opciones = {}) {
  const c = await abrir(pagina, opciones);
  try {
    await pasos(c);
    if (c.errores.length) throw new Error(`${pagina}: errores de JavaScript: ${c.errores.join(' | ')}`);
  } finally {
    await c.cerrar();
  }
}

/** Navegador y dirección del servidor de pruebas, para pruebas que crean su propio contexto. */
function navegadorYBase() { return { navegador, base }; }

module.exports = { abrir, con, limpio, navegadorYBase };
