// Vademécum de nutrición enteral: datos (lista oficial + fichas), filtros y página.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require(path.join(__dirname, '..', 'productos_nutricion.js'));
const D = require(path.join(__dirname, '..', 'productos_nutricion_datos.js'));
const { con } = require('./ayudas');

const buscar = (n) => D.lista.find((p) => p.n === n);

test('Vademécum de nutrición · datos coherentes', () => {
  assert.ok(D.lista.length > 250, 'faltan productos');
  const cns = new Set();
  for (const p of D.lista) {
    assert.ok(P.GRUPOS[p.g], `${p.n}: grupo desconocido ${p.g}`);
    assert.ok(P.VIA[p.via], `${p.n}: vía desconocida`);
    assert.ok(p.p.length > 0, `${p.n}: sin presentaciones`);
    for (const [cn] of p.p) { assert.match(cn, /^\d{6}$/, `${p.n}: código ${cn}`); assert.ok(!cns.has(cn), `código repetido ${cn}`); cns.add(cn); }
    if (p.c && p.c.kcal) {
      assert.ok(p.c.kcal >= 0.5 && p.c.kcal <= 3.5, `${p.n}: kcal/ml ${p.c.kcal}`);
      // Proteínas entre el 4 % y el 40 % de la energía.
      const pct = p.c.p * 4 / (p.c.kcal * 100);
      assert.ok(pct >= 0.04 && pct <= 0.4, `${p.n}: proteínas ${p.c.p} g/100 ml`);
      assert.match(p.c.src, /^https:\/\//, `${p.n}: sin fuente`);
    }
  }
  // Sin fórmulas infantiles ni de metabolopatías.
  assert.ok(!D.lista.some((p) => /Junior|Infatrini|Nutrini|Pediasure|Neocate|Ketocal|Anamix/i.test(p.n)));
});

test('Vademécum de nutrición · composición según ficha del fabricante', () => {
  // Ensure Plus Advance: 1,5 kcal/ml, 9,1 g/100 ml → 220 ml = 330 kcal y 20 g.
  assert.deepEqual(P.aporteEnvase(buscar('Ensure Plus Advance')), { ml: 220, kcal: 330, prot: 20 });
  // Fresubin 2 kcal Drink: 2 kcal/ml y 20 % de proteínas → 10 g/100 ml; 200 ml = 400 kcal y 20 g.
  assert.deepEqual(P.aporteEnvase(buscar('Fresubin 2 kcal Drink')), { ml: 200, kcal: 400, prot: 20 });
  // Fortimel Compact: 125 ml de 2 kcal/ml → 250 kcal.
  assert.equal(P.aporteEnvase(buscar('Fortimel Compact')).kcal, 250);
  const ne = buscar('Nepro HP');
  assert.equal(ne.g, 'renal');
  assert.match(P.resumenComposicion(ne), /1,8 kcal\/ml · 8,1 g de proteína\/100 ml/);
  assert.match(P.resumenComposicion(buscar('Diasip')), /fibra/);
  assert.match(P.resumenComposicion(buscar('Fresubin 2 kcal Drink')), /sin fibra/);
});

test('Vademécum de nutrición · filtros', () => {
  const L = D.lista;
  const diabSonda = P.filtrar(L, { grupo: 'diabetes', via: 'sonda' });
  assert.ok(diabSonda.length > 5 && diabSonda.every((p) => p.g === 'diabetes' && p.via !== 'oral'));
  assert.ok(diabSonda.some((p) => p.n === 'Glucerna 1.5'));
  const hp = P.filtrar(L, { hp: true, hc: true, via: 'oral', fib: false, comp: true });
  assert.ok(hp.some((p) => p.n === 'Fresubin 2 kcal Drink'));
  assert.ok(!hp.some((p) => p.n === 'Fresubin 2 kcal Fibre Drink'));
  // Búsqueda sin tildes, por laboratorio y por código nacional.
  assert.ok(P.filtrar(L, { q: 'nestle peptamen' }).length >= 2);
  const cn = buscar('Ensure Plus Advance').p[0][0];
  assert.deepEqual(P.filtrar(L, { q: cn }).map((p) => p.n), ['Ensure Plus Advance']);
  assert.ok(P.filtrar(L, { grupo: 'espesante' }).every((p) => p.via === 'oral'));
});

test('Vademécum de nutrición · navegación por dieta, patología y vía', () => {
  const L = D.lista;
  const hphc = P.deOpcion(L, 'dieta', 'hphc');
  assert.ok(hphc.length > 30 && hphc.some((p) => p.n === 'Fresubin 2 kcal Drink'));
  assert.ok(P.deOpcion(L, 'dieta', 'hpnc').every((p) => p.hp !== 0));
  const diab = P.deOpcion(L, 'patologia', 'diabetes');
  assert.ok(diab.some((p) => p.n === 'Glucerna 1.5') && diab.every((p) => p.g === 'diabetes'));
  assert.ok(P.deOpcion(L, 'patologia', 'disfagia').some((p) => p.g === 'espesante'));
  assert.ok(P.deOpcion(L, 'via', 'sonda').every((p) => p.via !== 'oral'));
  // Todos tienen código nacional y el texto copiado lo incluye junto con la financiación.
  assert.ok(L.every((p) => p.p.length && p.p.every(([cn]) => /^\d{6}$/.test(cn))));
  const t = P.textoProducto(buscar('Ensure Plus Advance'));
  assert.match(t, /Financiado por el SNS/);
  assert.match(t, /Código nacional: \d{6}/);
});

test('Vademécum de nutrición · página: botones, código nacional y copiar; enlaces desde sonda', async () => {
  await con('productos_nutricion.html', async (c) => {
    const b = (t) => c.page.locator('.navBtn', { hasText: t }).first();
    await b('Patología').click();
    await b('Diabetes').click();
    assert.match(await c.texto('cuenta'), /^\d+ productos$/);
    await c.page.locator('#g-via input[value=sonda]').check();
    const glu = c.page.locator('.prod', { hasText: 'Glucerna 1.5' }).first();
    assert.match(await glu.innerText(), /Financiado SNS[\s\S]*CN \d{6}/);
    await glu.locator('.copiaP').click();
    assert.match(await c.texto('report'), /Glucerna 1\.5[\s\S]*1,5 kcal\/ml[\s\S]*500 ml: 750 kcal y 38 g[\s\S]*Código nacional: \d{6}/);
    await b('Producto').click();
    await c.page.fill('#q', 'glucerna 1.5');
    assert.equal(await c.texto('cuenta'), '1 producto');
  });
  await con('productos_nutricion.html#modo=dieta&op=hphc&via=oral', async (c) => {
    assert.equal(await c.page.getAttribute('.navBtn[aria-pressed=true] >> nth=1', 'aria-pressed'), 'true');
    assert.match(await c.texto('cuenta'), /^\d+ productos$/);
  });
  await con('nutricion_sonda.html', async (c) => {
    await c.opcion('tipo', 'diabetes');
    assert.match(await c.page.getAttribute('#enlaceVademecum', 'href'), /modo=patologia&op=diabetes&via=sonda/);
  });
});
