// Accesibilidad (WCAG 2.1 AA) con axe-core, la misma revisión que usa Lighthouse:
// contraste de colores, nombres de botones y campos, roles ARIA, etc.
// Se revisan las páginas de la zona de Claude (no las de farmacología y analizadores).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { navegadorYBase } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const FUERA = /^(vademecum|equivalencias|analizador_tratamientos|editor_analiticas|editor_ia_local|acceso|invitacion|aviso-legal|condiciones-de-uso|cookies|privacidad|propiedad-intelectual|metadona|cha2ds2_vasc|cha2ds2_va|has_bled|suplementos_nutricionales|nutricion_sonda|productos_nutricion)/;
const paginas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html') && !FUERA.test(f)).sort();

for (const tema of ['light', 'dark']) {
  test(`accesibilidad sin fallos (${tema === 'light' ? 'modo claro' : 'modo oscuro'})`, async () => {
    const { navegador, base } = navegadorYBase();
    const contexto = await navegador.newContext({ serviceWorkers: 'block', bypassCSP: true, colorScheme: tema, viewport: { width: 412, height: 900 } });
    const fallos = [];
    try {
      for (const p of paginas) {
        const page = await contexto.newPage();
        await page.route(/^https?:\/\//, (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
        await page.goto(base + p);
        await page.addScriptTag({ content: AXE });
        const v = await page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations
          .map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`));
        for (const x of v) fallos.push(`${p} → ${x}`);
        await page.close();
      }
    } finally {
      await contexto.close();
    }
    assert.deepEqual(fallos, []);
  });
}

const todas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')).sort();

test('modo oscuro: cada página carga tema_oscuro.js justo antes de </head>', () => {
  for (const p of todas) {
    const t = fs.readFileSync(path.join(RAIZ, p), 'utf8');
    if (!t.includes('</head>')) continue; // redirecciones sin cabecera
    assert.match(t, /<script src="tema_oscuro\.js\?v=\d+"><\/script><\/head>/, `${p}: falta tema_oscuro.js al final de <head>`);
  }
});

// Todas las páginas (también farmacología, analizadores, acceso y textos legales):
// en modo oscuro no debe quedar ningún bloque con fondo claro, incluidos los colores
// puestos con style="..." y los campos de formulario.
// Se comprueba con el sistema en oscuro y con el sistema en claro y el modo oscuro elegido con el botón.
for (const [nombre, sistema, eleccion] of [['sistema oscuro', 'dark', null], ['elegido con el botón', 'light', 'oscuro']]) test(`modo oscuro (${nombre}): ninguna página deja fondos claros`, async () => {
  const { navegador, base } = navegadorYBase();
  const contexto = await navegador.newContext({ serviceWorkers: 'block', colorScheme: sistema, viewport: { width: 1280, height: 900 } });
  if (eleccion) await contexto.addInitScript((v) => localStorage.setItem('miportal.tema', v), eleccion);
  const fallos = [];
  try {
    for (const p of todas) {
      // Páginas que solo redirigen: la redirección podía saltar a mitad de la medida. Se revisa la página de destino.
      if (/http-equiv="refresh"/.test(fs.readFileSync(path.join(RAIZ, p), 'utf8'))) continue;
      const page = await contexto.newPage();
      await page.route(/^https?:\/\//, (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
      await page.goto(base + p);
      if (page.url().endsWith(p)) {
        await page.waitForTimeout(150);
        const claros = await page.evaluate(() => {
          const out = [];
          const brillo = (c) => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < 0.5)) return 0; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
          for (const el of [document.body, ...document.querySelectorAll('body *')]) {
            const cs = getComputedStyle(el), r = el.getBoundingClientRect();
            if (r.width * r.height < 2000 || cs.display === 'none' || cs.visibility === 'hidden') continue;
            if (brillo(cs.backgroundColor) >= 0.6) out.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`);
          }
          return out.slice(0, 3);
        });
        if (claros.length) fallos.push(`${p} → ${claros.join(', ')}`);
      }
      await page.close();
    }
  } finally {
    await contexto.close();
  }
  assert.deepEqual(fallos, []);
});

// Botón luna/sol: cambia el modo a voluntad, se recuerda entre páginas y,
// si la elección vuelve a coincidir con el sistema, la página sigue de nuevo al sistema.
test('modo oscuro: el botón luna/sol está en todas las páginas y cambia el modo', async () => {
  const { navegador, base } = navegadorYBase();
  const fondo = (page) => page.evaluate(() => { const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; });
  const fallos = [];
  for (const tema of ['light', 'dark']) {
    const contexto = await navegador.newContext({ serviceWorkers: 'block', colorScheme: tema, viewport: { width: 412, height: 900 } });
    try {
      for (const p of todas) {
        const t = fs.readFileSync(path.join(RAIZ, p), 'utf8');
        if (!t.includes('</head>') || /http-equiv="refresh"/.test(t)) continue;
        const page = await contexto.newPage();
        await page.route(/^https?:\/\//, (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
        await page.goto(base + p);
        const boton = page.locator('button.pcTema');
        if ((await boton.count()) !== 1 || !(await boton.isVisible())) { fallos.push(`${p} (${tema}): sin botón visible`); await page.close(); continue; }
        const oscuroAntes = (await boton.getAttribute('aria-pressed')) === 'true';
        if (oscuroAntes !== (tema === 'dark')) fallos.push(`${p} (${tema}): estado inicial distinto del sistema`);
        await boton.click();
        await page.waitForTimeout(50);
        if ((await boton.getAttribute('aria-pressed')) === String(oscuroAntes)) fallos.push(`${p} (${tema}): no cambia`);
        await boton.click(); // vuelve al modo del sistema para la página siguiente
        if (await page.evaluate(() => localStorage.getItem('miportal.tema')) !== null) fallos.push(`${p} (${tema}): no vuelve al sistema`);
        await page.close();
      }
      // Recordado entre páginas y vuelta al sistema.
      const page = await contexto.newPage();
      await page.route(/^https?:\/\//, (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
      await page.goto(base + 'imc.html');
      await page.evaluate(() => localStorage.removeItem('miportal.tema'));
      await page.reload();
      const inicial = await fondo(page);
      await page.click('button.pcTema');
      await page.goto(base + 'index.html');
      const otra = await fondo(page);
      if (tema === 'light' ? otra > 0.3 : otra < 0.6) fallos.push(`${tema}: la elección no se recuerda en otra página (brillo ${otra.toFixed(2)})`);
      await page.click('button.pcTema');
      if (await page.evaluate(() => localStorage.getItem('miportal.tema')) !== null) fallos.push(`${tema}: al volver al modo del sistema no se borra la elección`);
      if (Math.abs((await fondo(page)) - inicial) > 0.5) fallos.push(`${tema}: no vuelve al modo del sistema`);
      await page.close();
    } finally {
      await contexto.close();
    }
  }
  assert.deepEqual(fallos, []);
});
