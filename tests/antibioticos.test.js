'use strict';
// Antibióticos (antibioticos.html + antibioticos.js + antibioticos_datos.js).
// Comprueba los datos de todas las fichas con las reglas de CRITERIOS_ANTIBIOTICOS.md, el cálculo
// del filtrado (CKD-EPI 2021 y Cockcroft-Gault), los tramos y la página.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../antibioticos.js');
const { con } = require('./ayudas');

global.window = global.window || {};
require(path.join(__dirname, '..', 'antibioticos_datos.js'));
const D = global.window.ANTIBIOTICOS;

const OBLIGATORIOS = ['id', 'nombre', 'marca', 'vias', 'familia', 'grupo', 'eucast', 'clave', 'actua', 'tramos', 'pautas', 'notaDosis', 'especiales', 'pasoVO',
  'presentacion', 'diluyentes', 'administracion', 'cubre', 'noCubre', 'contra', 'adversos', 'interacciones', 'farma', 'fuentes'];
const DILUYENTES = ['SF 0,9 %', 'SG 5 %', 'SG 10 %', 'Glucosalino', 'Ringer lactato', 'NaCl 0,45 %', 'Agua para inyección', 'Sin diluir'];
const PROHIBIDAS = /BORRADOR|verificar|según|confirmar|protocolo/i;
// Guías y sociedades solo en «fuentes» (preferencia de Javier).
const ENTIDADES = /\b(EUCAST|IDSA|ESCMID|SEIMC|SEMI|AEMPS|CIMA|Mensa|Sanford|NICE|CDC|OMS|WHO)\b/;

test('Antibióticos: cada ficha tiene todos los apartados', () => {
  assert.ok(D.length >= 5);
  const ids = new Set();
  for (const a of D) {
    for (const k of OBLIGATORIOS) assert.ok(a[k] !== undefined && a[k] !== '', a.id + ': falta ' + k);
    assert.ok(!ids.has(a.id), 'id repetido: ' + a.id); ids.add(a.id);
    assert.match(a.id, /^[a-z0-9]+$/, a.id + ': id en minúsculas sin espacios');
    for (const d of a.diluyentes) assert.ok(DILUYENTES.includes(d), a.id + ': diluyente desconocido ' + d);
    for (const x of a.especiales) assert.equal(x.length, 2, a.id + ': situación especial = [situación, texto]');
    for (const x of a.farma) assert.equal(x.length, 2, a.id + ': farmacología = [apartado, texto]');
    assert.deepEqual(a.farma.slice(0, 2).map((x) => x[0]), ['Objetivo', 'Vida media'], a.id + ': farmacología empieza por Objetivo y Vida media');
  }
});

test('Antibióticos: tramos renales y textos por tramo', () => {
  for (const a of D) {
    const sin = a.tramos.filter((t) => !t.hd);
    assert.ok(sin.length >= 1 && !a.tramos[0].hd, a.id + ': el primer tramo es la función normal');
    for (let i = 1; i < sin.length; i++) assert.ok(sin[i].min < sin[i - 1].min, a.id + ': tramos de mayor a menor');
    assert.equal(sin[sin.length - 1].min, 0, a.id + ': el último tramo llega a 0');
    assert.ok(a.pautas.some((p) => p.id === 'hab'), a.id + ': falta la dosis habitual');
    for (const p of a.pautas) {
      assert.ok(['IV', 'VO', 'IM'].includes(p.via), a.id + ': vía ' + p.via);
      assert.ok(p.por[a.tramos[0].id], a.id + '/' + p.id + ': falta el texto del primer tramo');
      for (const k of Object.keys(p.por)) assert.ok(a.tramos.some((t) => t.id === k), a.id + '/' + p.id + ': tramo inexistente ' + k);
      for (const t of a.tramos) {
        const [txt, copia = '', marca = ''] = M.porTramo(a, p, t.id);
        assert.ok(txt, a.id + '/' + p.id + '/' + t.id + ': sin dosis');
        assert.ok(['', 'aviso'].includes(marca), a.id + ': marca desconocida ' + marca);
        if (!copia) continue;
        // Pauta para copiar: solo perfusiones IV, una línea, con tiempo, sin palabras prohibidas.
        assert.equal(p.via, 'IV', a.id + '/' + p.id + ': solo se copian perfusiones IV');
        assert.ok(copia.length <= 150, a.id + '/' + t.id + ': pauta de más de 150 caracteres');
        assert.ok(copia.startsWith(a.nombre), a.id + '/' + t.id + ': la pauta empieza por el nombre');
        assert.match(copia, / IV /, a.id + '/' + t.id + ': falta la vía');
        assert.match(copia, /en \d+(?:[–-]\d+)? (?:min|h)\b/, a.id + '/' + t.id + ': falta el tiempo de perfusión');
        assert.doesNotMatch(copia, PROHIBIDAS, a.id + '/' + t.id + ': palabra prohibida');
      }
    }
  }
});

test('Antibióticos: sin guías ni sociedades fuera de las fuentes', () => {
  for (const a of D) {
    const { fuentes, eucast, pendiente, ...resto } = a;
    const texto = JSON.stringify(resto);
    assert.doesNotMatch(texto, ENTIDADES, a.id + ': nombra una guía o sociedad fuera de «fuentes»');
  }
});

test('Antibióticos: CKD-EPI 2021, Cockcroft-Gault y tramos', () => {
  assert.equal(Math.round(M.ckdEpi(82, 'f', 1.4)), 38);
  assert.equal(Math.round(M.ckdEpi(50, 'm', 1)), 92);
  assert.equal(Math.round(M.cockcroftGault(82, 'f', 60, 1.4)), 29);
  assert.ok(Number.isNaN(M.ckdEpi(82, '', 1.4)));
  const ab = (id) => D.find((a) => a.id === id);
  assert.equal(M.tramoDe(ab('meropenem'), 60), 'n');
  assert.equal(M.tramoDe(ab('meropenem'), 50), 'm');     // «>50» es estricto
  assert.equal(M.tramoDe(ab('meropenem'), 26), 'm');
  assert.equal(M.tramoDe(ab('meropenem'), 25), 'l');
  assert.equal(M.tramoDe(ab('meropenem'), 5), 'g');
  assert.equal(M.tramoDe(ab('amoxiclav'), 30), 'm');     // «>30»
  assert.equal(M.tramoDe(ab('levofloxacino'), 50), 'n'); // «≥50»
  assert.equal(M.porTramo(ab('meropenem'), ab('meropenem').pautas[1], 'm')[1], 'Meropenem 2 g en 100 ml SF 0,9 % IV en 3 h cada 12 h.');
  assert.match(M.porTramo(ab('ceftriaxona'), ab('ceftriaxona').pautas[0], 'g')[0], /máximo 2 g/);
});

test('Antibióticos: tramo por defecto, redondeo y aviso de ajuste', () => {
  const ab = (id) => D.find((a) => a.id === id);
  for (const a of D) assert.ok(a.tramos.some((t) => t.id === 'n'), a.id + ': falta el tramo de función normal «n»');
  // Sin calcular nada sale la dosis de función normal, no la de hiperfiltración.
  assert.equal(M.tramoNormal(ab('cefiderocol')), 'n');
  assert.match(M.porTramo(ab('cefiderocol'), ab('cefiderocol').pautas[0], 'n')[0], /cada 8 h/);
  // El tramo coincide con el número entero que se ve en pantalla.
  assert.equal(M.tramoDe(ab('cefazolina'), 34.6), 'm');
  assert.equal(M.tramoDe(ab('cefazolina'), 10.6), 'l');
  assert.equal(M.tramoDe(ab('meropenem'), 50.4), 'm');
  // «Ajustada» solo si alguna dosis cambia.
  assert.equal(M.ajustada(ab('linezolid'), 'hd'), false);
  assert.equal(M.ajustada(ab('cefazolina'), 'm'), false);
  assert.equal(M.ajustada(ab('cefazolina'), 'l'), true);
  assert.equal(M.ajustada(ab('meropenem'), 'hd'), true);
});

test('Antibióticos: la pauta copiada no pierde la primera dosis ni la dosis tras la sesión', () => {
  for (const a of D) for (const p of a.pautas) for (const t of a.tramos) {
    const [txt, copia = ''] = M.porTramo(a, p, t.id);
    if (!copia) continue;
    const donde = a.id + '/' + p.id + '/' + t.id;
    if (/^Primera dosis/.test(txt)) assert.match(copia, /primer|tras cada hemodiálisis/i, donde + ': falta la primera dosis');
    if (/^Carga/.test(txt)) assert.match(copia, /carga|primera dosis/i, donde + ': falta la carga');
    if (t.hd && /sesión/.test(txt) && !/sin dosis extra|no se elimina/.test(txt)) assert.match(copia, /hemodiálisis/, donde + ': falta la dosis tras la sesión');
  }
});

test('Antibióticos: el enlace a EUCAST encuentra el fármaco (null si no está)', () => {
  const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const DATA = new Function(fs.readFileSync(path.join(__dirname, '..', 'eucast_datos.js'), 'utf8') + ';return DATA;')();
  for (const a of D) if (a.eucast) assert.ok(DATA.some((r) => norm(r[1]).includes(norm(a.eucast))), a.id + ': «' + a.eucast + '» no está en eucast_datos.js');
});

test('Antibióticos: vía subcutánea', async () => {
  const con7 = D.filter((a) => a.subcutanea);
  assert.deepEqual(con7.map((a) => a.id).sort(), ['amikacina', 'ampicilina', 'cefepima', 'ceftriaxona', 'ertapenem', 'teicoplanina', 'tobramicina']);
  for (const a of con7) {
    assert.match(a.subcutanea.pauta, /\d ml SF 0,9 % en \d+(?:–\d+)? min/, a.id + ': dilución y tiempo');
    assert.ok(a.subcutanea.nota, a.id + ': falta la nota');
    // Aminoglucósidos: riesgo de necrosis de la piel, no se ofrecen como vía normal.
    assert.equal(!!a.subcutanea.evitar, a.familia === 'Aminoglucósidos', a.id);
    assert.equal(/SC/.test(a.vias), !a.subcutanea.evitar, a.id + ': SC en las vías');
  }
  await con('antibioticos.html', async (c) => {
    await c.page.click('#items [data-id=ertapenem]');
    assert.match(await c.page.locator('#sc').innerText(), /1 g en 50 ml[\s\S]*Fuera de ficha técnica/);
    await c.page.click('#items [data-id=amikacina]');
    assert.equal(await c.page.locator('#sc .scEvitar').count(), 1);
    await c.page.click('#items [data-id=meropenem]');
    assert.equal(await c.page.locator('#sc').count(), 0);
    assert.deepEqual(c.errores, []);
  });
});

test('Antibióticos: página, tramo por filtrado y copia', async () => {
  await con('antibioticos.html', async (c) => {
    const p = c.page;
    assert.equal(await p.locator('#items [data-id]').count(), D.length);
    await p.click('#items [data-id=meropenem]');
    assert.match(await p.locator('#ficha h2').innerText(), /Meropenem/);
    await p.click('#cgBox>summary'); await p.fill('#creat', '1.4'); await p.fill('#edad', '82'); await p.click('[data-sexo=f]');
    assert.match(await p.locator('.renal small').innerText(), /CKD-EPI: 38/);
    assert.equal(await p.locator('input[name=tramo]:checked').inputValue(), 'm');
    await p.click('#cgAlt summary'); await p.fill('#peso', '60');
    assert.match(await p.locator('.renal small').innerText(), /Cockcroft-Gault: 29/);
    await p.click('.cp[data-i="1"]');
    assert.equal(await p.locator('#linea1>span').innerText(), 'Meropenem 2 g en 100 ml SF 0,9 % IV en 3 h cada 12 h.');
    await p.click('#items [data-id=levofloxacino]');
    await p.click('label:has(input[name=tramo][value=hd])');
    assert.match(await p.locator('#dosis').innerText(), /Hemodiálisis/);
    assert.equal(await p.locator('.sitD dt').last().innerText(), 'Paso a vía oral');
    assert.deepEqual(await p.locator('.fold summary b').allInnerTexts(), ['Espectro', 'Contraindicaciones', 'Efectos adversos', 'Interacciones', 'Farmacología práctica', 'Fuentes']);
    assert.deepEqual(c.errores, []);
  });
});

test('Antimicrobianos: pantalla de inicio con enlaces, y familias en desplegable', async () => {
  await con('antibioticos.html', async (c) => {
    const p = c.page;
    assert.deepEqual(await p.$$eval('.inicioTarjetas a', (l) => l.map((a) => a.getAttribute('href'))), ['eucast.html', 'shorter_is_better.html', 'espectro.html']);
    assert.equal(await p.locator('#cgBox').evaluate((d) => d.open), false);
    // Calcular el filtrado sin ficha abierta no rompe el inicio.
    await p.click('#cgBox>summary'); await p.fill('#creat', '1.4'); await p.fill('#edad', '82'); await p.click('[data-sexo=f]');
    assert.equal(await p.locator('.inicioTarjetas').count(), 1);
    await p.selectOption('#famSel', 'Carbapenémicos');
    assert.deepEqual(await p.$$eval('#items [data-id]', (l) => l.map((x) => x.dataset.id).sort()), D.filter((a) => a.familia === 'Carbapenémicos').map((a) => a.id).sort());
    await p.click('#items [data-id=meropenem]');
    assert.match(await p.locator('.renal small').innerText(), /CKD-EPI: 38/);
    assert.equal(await p.locator('.inicioTarjetas').count(), 0);
    assert.deepEqual(c.errores, []);
  });
});
