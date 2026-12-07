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
const FUERA = /^(vademecum|equivalencias|eucast|analizador_tratamientos|editor_analiticas|editor_ia_local|acceso|invitacion|aviso-legal|condiciones-de-uso|cookies|privacidad|propiedad-intelectual|metadona)/;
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
test('modo oscuro: ninguna página deja fondos claros', async () => {
  const { navegador, base } = navegadorYBase();
  const contexto = await navegador.newContext({ serviceWorkers: 'block', colorScheme: 'dark', viewport: { width: 1280, height: 900 } });
  const fallos = [];
  try {
    for (const p of todas) {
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
