// Nutrición clínica (nutricion_clinica.html, en Farmacología clínica).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

const visible = (c, sel) => c.page.locator(sel).isVisible();

test('Farmacología enlaza Nutrición clínica; en Calculadoras solo queda la de desnutrición', async () => {
  await con('vademecum.html', async (c) => assert.equal(await c.page.locator('a.card[href="nutricion_clinica.html"]').count(), 1));
  await con('calculadoras.html#/categoria/nutricion', async (c) => {
    const enlaces = await c.page.locator('#main a.tool').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    assert.ok(enlaces.includes('cribado_desnutricion.html'));
    assert.ok(!enlaces.some((h) => /nutricion_clinica|suplementos_nutricionales|nutricion_sonda|productos_nutricion/.test(h)));
  });
});

for (const [vieja, ancla, pestana] of [['suplementos_nutricionales', 'suplementos', '2'], ['nutricion_sonda', 'sonda', '3'], ['productos_nutricion', 'vademecum', '5']]) {
  test(`${vieja}.html lleva a su pestaña`, () => con(`${vieja}.html`, async (c) => {
    await c.page.waitForURL(new RegExp(`nutricion_clinica\\.html#${ancla}$`));
    await c.page.waitForLoadState('load');
    assert.equal(await c.page.getAttribute(`.tab[data-t="${pestana}"]`, 'aria-selected'), 'true');
    assert.equal(await visible(c, `[data-p="${pestana}"]`), true);
  }));
}

test('GLIM: da el diagnóstico sin haber hecho el cribado', () => con('nutricion_clinica.html', async (c) => {
  await c.opcion('gP', '2'); await c.opcion('gF', 'cronica');
  assert.match(await c.texto('res'), /Sin hacer[\s\S]*Grave/);
  assert.match(await c.page.inputValue('#report'), /desnutrición grave/i);
}));

test('Ficha «Calcular»: solo los campos necesarios y la respuesta marcada', () => con('nutricion_clinica.html#desnutricion', async (c) => {
  await c.page.locator('#glimBox summary').click();
  const [perdida, imc] = [c.page.locator('#glimBox .calc').nth(0), c.page.locator('#glimBox .calc').nth(1)];
  await perdida.click();
  assert.equal(await visible(c, '#talla'), false);
  // 56 → 50 kg en 3 meses: 10,7 % (grave, >10 % en 6 meses).
  await c.page.fill('#peso', '50'); await c.page.fill('#previo', '56'); await c.page.selectOption('#cuando', '3');
  await c.page.locator('#ficha .btn').click();
  assert.equal(await perdida.innerText(), '−10,7 %');
  assert.equal(await c.page.locator('input[name=gP][value="2"]').isChecked(), true);
  // IMC 50 / 1,65² = 18,4; a los 80 años es grave (<20). Sin edad no se marca.
  await imc.click(); await c.page.fill('#talla', '165');
  assert.match(await imc.innerText(), /IMC 18,4 · falta la edad/);
  assert.equal(await c.page.locator('input[name=gI]:checked').count(), 0);
  await c.page.fill('#edad', '80'); await c.page.locator('#ficha .btn').click();
  assert.equal(await c.page.locator('input[name=gI][value="2"]').isChecked(), true);
}));

test('Necesidades: por kilo, con peso ajustado en obesidad y motivo de las proteínas', () => con('nutricion_clinica.html#sonda', async (c) => {
  await c.page.fill('#peso', '60');
  assert.equal(await c.texto('ck'), '30 × 60 kg = 1800 kcal al día');
  assert.equal(await c.texto('ca'), '30 × 60 kg = 1800 ml al día');
  await c.page.locator('#pats input[value=ulceras]').evaluate((e) => e.click());
  assert.equal(await c.texto('cp'), '1,5 × 60 kg = 90 g al día · propuesto por úlceras por presión');
  // 1800 kcal a 1 kcal/ml = 1800 ml en 24 h → 75 ml/h.
  assert.match(await c.texto('res'), /75 ml\/h/);
  // Mujer, 165 cm, 120 kg: ideal 45,5 + 0,9055·12,6 = 56,9; ajustado 56,9 + 0,25·63,1 = 72,7 kg.
  await c.page.fill('#peso', '120'); await c.page.locator('.pesof .calc').click();
  await c.page.fill('#talla', '165'); await c.opcion('sexo', 'M'); await c.page.locator('#ficha .btn').click();
  assert.equal(await c.texto('ck'), '30 × 72,7 kg (peso ajustado) = 2180 kcal al día');
}));

test('Sonda: riesgo extremo de realimentación empieza a 5 kcal/kg; diálisis no da cifra de agua para beber', () => con('nutricion_clinica.html#sonda', async (c) => {
  await c.page.fill('#peso', '60'); await c.opcion('ay', '15');
  assert.match(await c.texto('avisos'), /Riesgo alto de realimentación/);
  assert.match(await c.texto('det'), /300 kcal/); // 5 × 60
  await c.page.locator('#pats input[value=dialisis]').evaluate((e) => e.click());
  assert.match(await c.texto('res'), /añadir solo según diuresis/);
}));

test('Suplementos: resta la comida y los envases del agua para beber', () => con('nutricion_clinica.html#suplementos', async (c) => {
  await c.opcion('deg', 'normal'); await c.opcion('ing', '50'); await c.opcion('die', '1');
  await c.page.locator('.calc.ancho').click(); await c.page.fill('#peso', '60'); await c.page.locator('#ficha .btn').click();
  const t = await c.texto('res');
  assert.match(t, /2 envases al día/);
  const [, beber, total] = t.match(/≈(\d+) ml\/día de (\d+) ml/);
  assert.equal(total, '1800'); assert.ok(+beber < 1800 && +beber > 500, beber);
  await c.opcion('die', '0');
  assert.match(await c.texto('res'), /Primero medidas dietéticas/);
}));

test('Vademécum: vía, dieta y patología combinables; buscador en las dos vías y nombres nuevos', () => con('nutricion_clinica.html#vademecum', async (c) => {
  const b = (t) => c.page.locator('.vb', { hasText: t });
  const n = async () => +(await c.texto('vc')).match(/^\d+/)[0];
  await b('Oncología').click();
  await c.page.locator('.vv[data-w=sonda]').click();
  assert.equal(await b('Oncología').isVisible(), false); // sin productos por sonda
  await b('Diabetes').click();
  const diabetes = await n();
  await b('Hiperproteica e hipercalórica').click();
  assert.ok(await n() < diabetes);
  await c.page.fill('#vq', 'vegenat'); const antes = await n();
  await c.page.fill('#vq', 'nutrisens'); assert.equal(await n(), antes);
  await c.page.fill('#vq', 'glucerna 1.5');
  await c.page.locator('#vl summary').first().click();
  assert.match(await c.page.locator('#vl [data-c]').first().getAttribute('data-c'), /Glucerna 1\.5[\s\S]*CN \d{6}/);
}));
