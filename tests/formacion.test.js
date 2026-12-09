// Formación: portada de la sección y hoja de pase de planta.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Portada: acceso a Formación en «Otros accesos»', () => con('index.html', async (c) => {
  assert.equal(await c.page.locator('.secondaryLinks a[href="formacion.html"]').count(), 1);
}));

test('Formación: cinco apartados y Anamnesis enlazada', () => con('formacion.html', async (c) => {
  const nombres = await c.page.$$eval('.grid .card .name', (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(nombres, ['Anamnesis e historia clínica', 'Exploración física', 'Pruebas complementarias', 'Tratamientos', 'Autoevaluación']);
  assert.equal(await c.page.locator('a.card[href="formacion_anamnesis.html"]').count(), 1);
}));

test('Hoja de pase: formatos, número de pacientes y hojas', () => con('formacion_hoja_pase.html', async (c) => {
  const filas = () => c.page.locator('.hoja tbody tr').count();
  assert.equal(await c.page.locator('.hoja').count(), 1);
  assert.equal(await filas(), 6);
  await c.pulsar('[data-opcion="porHoja:8"]');
  assert.equal(await filas(), 8);
  await c.pulsar('[data-opcion="hojas:3"]');
  assert.equal(await c.page.locator('.hoja').count(), 3);
  assert.equal(await filas(), 24);
  await c.pulsar('[data-opcion="formato:fichas"]');
  assert.equal(await c.page.locator('.ficha').count(), 6);
  assert.ok(await c.page.locator('#grupoPorHoja').isHidden());
}));

test('Hoja de pase: lo escrito se conserva al cambiar de formato, no se guarda y se puede vaciar', () => con('formacion_hoja_pase.html', async (c) => {
  const campo = (k) => c.page.locator(`[data-clave="${k}"]`).first();
  await campo('p1.nombre').fill('Paciente de prueba');
  await campo('p1.problemas').fill('1. Neumonía');
  await c.pulsar('[data-opcion="formato:fichas"]');
  assert.equal((await campo('p1.nombre').innerText()).trim(), 'Paciente de prueba');
  await c.pulsar('[data-opcion="formato:tabla"]');
  assert.equal((await campo('p1.problemas').innerText()).trim(), '1. Neumonía');
  const guardado = await c.page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
  assert.doesNotMatch(guardado, /Paciente de prueba|Neumon/);
  await c.pulsar('#vaciar');
  assert.equal((await campo('p1.nombre').innerText()).trim(), '');
}));

test('Hoja de pase: al imprimir solo sale la hoja, en una página A4 por hoja', () => con('formacion_hoja_pase.html', async (c) => {
  await c.page.emulateMedia({ media: 'print' });
  assert.ok(await c.page.locator('.opciones').isHidden());
  assert.ok(await c.page.locator('body > header').isHidden());
  for (const formato of ['tabla', 'fichas']) {
    await c.page.emulateMedia({ media: 'screen' });
    await c.pulsar(`[data-opcion="formato:${formato}"]`);
    if (formato === 'tabla') await c.pulsar('[data-opcion="porHoja:8"]');
    await c.pulsar('[data-opcion="hojas:2"]');
    await c.page.emulateMedia({ media: 'print' });
    const pdf = await c.page.pdf({ preferCSSPageSize: true });
    const paginas = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    assert.equal(paginas, 2, `${formato}: ${paginas} páginas`);
  }
}));

test('Formación: Pruebas complementarias enlaza el lector de ECG', () => con('formacion.html', async (c) => {
  assert.equal(await c.page.locator('a.card[href="formacion_pruebas.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion.html', 'formacion_pruebas.html'));
  assert.equal(await c.page.locator('a.card[href="formacion_ecg.html"]').count(), 1);
}));

test('ECG: las respuestas de cada caso coinciden con el trazado generado', () => con('formacion_ecg.html', async (c) => {
  const fallos = await c.page.evaluate(() => {
    const mal = [];
    for (const k of window.ECG_CASOS) {
      const m = window.ECG_MOTOR.medir(k.trazo);
      const banda = m.fc < 60 ? '<60' : (m.fc > 100 ? '>100' : '60-100');
      if (banda !== k.r.fc) mal.push(k.id + ': frecuencia ' + m.fc);
      if (m.eje !== k.r.eje) mal.push(k.id + ': eje ' + m.eje);
      if (k.r.hvi !== 'novalorable' && (m.hvi ? 'si' : 'no') !== k.r.hvi) mal.push(k.id + ': HVI ' + m.sokolow.toFixed(0) + '/' + m.rAVL.toFixed(0));
      if ((k.trazo.qrs >= 0.12 ? 'ancho' : 'estrecho') !== k.r.qrs) mal.push(k.id + ': QRS');
      if ((m.qtc > 0.46 ? 'largo' : 'normal') !== k.r.qt) mal.push(k.id + ': QTc ' + m.qtc.toFixed(2));
      if (k.trazo.pr) {
        const pr = k.trazo.pr > 0.2 ? 'largo' : (k.trazo.pr < 0.12 ? 'corto' : 'normal');
        if (pr !== k.r.pr) mal.push(k.id + ': PR');
      }
      if (new Set(k.dx).size !== 4) mal.push(k.id + ': opciones de diagnóstico');
    }
    return mal;
  });
  assert.deepEqual(fallos, []);
  assert.ok(await c.page.locator('#casos button').count() >= 15);
}));

test('ECG: un caso completo, con corrección y lectura final', () => con('formacion_ecg.html', async (c) => {
  const elegir = async (k, v) => { await c.page.click(`button.opcion[data-k="${k}"][data-v="${v}"]`); };
  assert.equal(await c.page.locator('.ecgSvg path').count() > 12, true);
  await elegir('fc', '60-100'); await c.pulsar('#comprobar');
  assert.match(await c.texto('pasos'), /Correcto\. En la tira de ritmo de 10 segundos hay 12 QRS/);
  await elegir('ritmo', 'fa'); await c.pulsar('#comprobar');
  assert.match(await c.texto('pasos'), /Revisa: sinusal/);
  await elegir('pr', 'normal'); await elegir('qrs', 'estrecho'); await elegir('qt', 'normal'); await c.pulsar('#comprobar');
  await elegir('eje', 'normal'); await c.pulsar('#comprobar');
  await elegir('hvi', 'no'); await c.pulsar('#comprobar');
  await elegir('qrst', 'normal'); await c.pulsar('#comprobar');
  assert.match(await c.texto('pasos'), /preoperatorio/); // la clínica aparece solo en el paso 2
  await elegir('dx', 'ECG normal'); await c.pulsar('#comprobar');
  const t = await c.texto('pasos');
  assert.match(t, /Resultado: 8 de 9/);
  assert.match(t, /Ritmo sinusal, a unos 72 lpm.*Impresión: ECG normal\./);
  await c.pulsar('#siguiente');
  assert.equal(await c.texto('tituloCaso'), 'Caso 2 de ' + await c.page.locator('#casos button').count());
}));

test('Chuleta de ECG: enlazada desde el lector, dos tarjetas de doble cara en una sola página A4', () => con('formacion_ecg.html', async (c) => {
  assert.equal(await c.page.locator('a[href="formacion_ecg_chuleta.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion_ecg.html', 'formacion_ecg_chuleta.html'));
  assert.equal(await c.page.locator('.par').count(), 2);
  assert.equal(await c.page.locator('.cara').count(), 4);
  assert.equal(await c.page.locator('.latidoSvg path.traza').count(), 2);
  await c.page.emulateMedia({ media: 'print' });
  assert.ok(await c.page.locator('.noPrint').isHidden());
  const pdf = await c.page.pdf({ preferCSSPageSize: true });
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
}));
