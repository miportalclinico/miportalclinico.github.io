// Iconos propios (css/iconos.css) en lugar de emojis y color de cabecera de cada sección.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { navegadorYBase } = require('./ayudas');

const RAIZ = path.resolve(__dirname, '..');
const leer = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const css = leer('css/iconos.css');
const GRUPOS = {
  'index.html': [],
  'antibioticos.html': ['antibioticos.js'], 'vademecum_clinico.html': ['vademecum_app.js'], 'etv_largo_plazo.html': [],
  'editor_analiticas.html': ['editor_ui.js', 'evolucionador_v76.js'], 'analizador_tratamientos.html': ['analizador_tratamientos_ui.js', 'fotos.js'],
};

test('las páginas con iconos cargan css/iconos.css, usan iconos que existen y no llevan emojis', () => {
  for (const [pagina, guiones] of Object.entries(GRUPOS)) {
    assert.match(leer(pagina), /href="css\/iconos\.css\?v=\d+"/, pagina);
    for (const f of [pagina, ...guiones]) {
      const t = leer(f);
      assert.doesNotMatch(t, /📷|📱|🔒|⇩|⚙|⚖|💊|☀|🔔|⚠|📚|⛔/u, f);
      for (const m of t.matchAll(/pcIc-([a-z]+)|\b(?:con)?[iI]cono?\('([a-z]+)'/g)) assert.ok(css.includes(`.pcIc-${m[1] || m[2]}{`), `${f}: falta el icono ${m[1] || m[2]}`);
    }
  }
});

test('los iconos se dibujan (tamaño y máscara) en Tratamientos y Analíticas', async () => {
  const { navegador, base } = navegadorYBase();
  const page = await navegador.newPage();
  for (const [p, sel] of [['analizador_tratamientos.html', '#photoButton .pcIc'], ['editor_analiticas.html', '.secureInfo .pcIc'], ['editor_analiticas.html', '.filePick .pcIc']]) {
    await page.goto(base + p);
    const r = await page.locator(sel).first().evaluate((e) => { const c = getComputedStyle(e); return { w: e.getBoundingClientRect().width, m: c.maskImage || c.webkitMaskImage }; });
    assert.ok(r.w >= 12, `${p} ${sel}: ${r.w}px`); assert.match(r.m, /data:image\/svg/);
  }
  await page.close();
});

test('cada cabecera lleva el color de su sección', async () => {
  const { navegador, base } = navegadorYBase();
  const page = await navegador.newPage({ colorScheme: 'light' });
  const FARMA = 'rgb(53, 119, 123)', CONSULTAS = 'rgb(148, 96, 79)', PRIVADA = 'rgb(74, 117, 86)';
  for (const [p, color] of [...['hbpm', 'acod', 'nutricion_clinica', 'pautas_insulina', 'antitromboticos', 'eucast', 'espectro', 'antibioticos', 'shorter_is_better', 'terapia_inhalada', 'vademecum_clinico', 'equivalencias'].map((x) => [x, FARMA]), ['etv_largo_plazo', CONSULTAS], ['recursos_clinicos', CONSULTAS], ['acceso', PRIVADA], ['servicio', PRIVADA]]) {
    await page.goto(base + p + '.html');
    const f = await page.locator('body>header').first().evaluate((e) => getComputedStyle(e).backgroundImage);
    assert.ok(f.includes(color), `${p}: ${f}`);
  }
  await page.close();
});

test('icono de pestañas y marcadores: esquinas transparentes y la misma versión en todas las páginas', async () => {
  for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith('.html'))) {
    const iconos = [...leer(f).matchAll(/href="(favicon[^"]*)"/g)].map((m) => m[1]);
    assert.ok(iconos.some((i) => i.startsWith('favicon.ico')), f + ': falta el icono');
    for (const i of iconos) assert.match(i, /\?v=2$/, f);
  }
  const { navegador, base } = navegadorYBase();
  const page = await navegador.newPage();
  await page.goto(base + 'imc.html');
  for (const f of ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png']) {
    const alfas = await page.evaluate(async (src) => {
      const i = new Image(); i.src = src; await i.decode();
      const c = document.createElement('canvas'), n = c.width = c.height = i.naturalWidth, x = c.getContext('2d');
      x.drawImage(i, 0, 0);
      return [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1], [n >> 1, n >> 1]].map(([a, b]) => x.getImageData(a, b, 1, 1).data[3]);
    }, f);
    assert.ok(alfas.slice(0, 4).every((a) => a < 80) && alfas[4] === 255, f + ': ' + alfas);
  }
  await page.close();
});
