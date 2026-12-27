// Formación: portada de la sección y hoja de pase de planta.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Portada: acceso a Formación en «Otros accesos»', () => con('index.html', async (c) => {
  assert.equal(await c.page.locator('.mas a[href="formacion.html"]').count(), 1);
}));

test('Formación: cinco apartados y Anamnesis enlazada', () => con('formacion.html', async (c) => {
  const nombres = await c.page.$$eval('.grid .card .name', (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(nombres, ['Anamnesis e historia clínica', 'Pruebas complementarias', 'Tratamientos', 'Exploración física', 'Autoevaluación']);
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

test('Insulina: Tratamientos enlaza la ficha y la calculadora explicada coincide con la calculadora', () => con('formacion.html', async (c) => {
  assert.equal(await c.page.locator('a.card[href="formacion_tratamientos.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion.html', 'formacion_tratamientos.html'));
  assert.equal(await c.page.locator('a.card[href="formacion_insulina.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion_tratamientos.html', 'formacion_insulina.html'));
  // 80 kg, come, glucemias >200: 0,5 × 80 = 40 UI → glargina 20 + aspart 7-7-7.
  await c.pulsar('[data-c="glucemia"][data-v="alta"]');
  assert.match(await c.texto('explicacion'), /0,5 UI\/kg\/día × 80 kg = 40 UI\/día.*Glargina 20 UI por la noche \+ aspart 7-7-7/);
  assert.ok(await c.page.locator('#grupoRiesgo').isHidden());
  // Solo basal, ≥70 años: 0,15 × 80 = 12 UI.
  await c.pulsar('[data-c="pauta"][data-v="basal"]'); await c.pulsar('[data-c="riesgo"][data-v="si"]');
  assert.match(await c.texto('explicacion'), /Glargina 12 UI por la noche/);
  // FG <15 en basal-bolo: la mitad (0,25 × 80 = 20 UI).
  await c.pulsar('[data-c="pauta"][data-v="basalbolo"]'); await c.pulsar('[data-c="fg"][data-v="10"]');
  assert.match(await c.texto('explicacion'), /0,25 UI\/kg\/día × 80 kg = 20 UI\/día/);
  // Las respuestas de los casos salen de la calculadora y son una de las opciones ofrecidas.
  const mal = await c.page.evaluate(() => {
    const F = window.FORMACION_INSULINA, out = [];
    for (const k of F.CASOS) for (const q of F.preguntas(k)) if (!q.opciones.some((o) => o[0] === q.correcta)) out.push(k.id + ':' + q.k);
    return out;
  });
  assert.deepEqual(mal, []);
}));

test('Insulina: un caso completo con ajuste a las 48 h', () => con('formacion_insulina.html', async (c) => {
  const elegir = async (k, v) => { await c.page.click(`#pasos button.opcion[data-k="${k}"][data-v="${v}"]`); await c.pulsar('#comprobar'); };
  await elegir('esquema', 'basalbolo');
  await elegir('dosis', '0,5');
  await elegir('pauta', 'Glargina 20 UI por la noche + aspart 7-7-7 UI antes de las comidas');
  await elegir('columna', '1');
  await elegir('ajuste', '4');
  assert.match(await c.texto('pasos'), /Resultado: 5 de 5/);
}));

test('Hemograma: Pruebas enlaza la ficha; las respuestas de cada caso cuadran con su hemograma', () => con('formacion_pruebas.html', async (c) => {
  assert.equal(await c.page.locator('a.card[href="formacion_hemograma.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion_pruebas.html', 'formacion_hemograma.html'));
  assert.equal(await c.page.locator('a[href="formacion_hemograma_chuleta.html"]').count(), 1);
  const mal = await c.page.evaluate(() => {
    const H = window.HEMOGRAMA, F = window.FORMACION_HEMOGRAMA, out = [];
    for (const k of H.CASOS) {
      const L = H.leer(k);
      // La alteración principal de la serie blanca que marca el caso debe estar en el hemograma.
      if (L.blanca !== 'normal' && !L.blancos.includes(L.blanca)) out.push(k.id + ': blanca');
      if (L.blanca === 'normal' && L.blancos.length) out.push(k.id + ': blanca sin marcar');
      // Leucocitos = suma de la fórmula.
      if (Math.abs(k.h.leu - (k.h.neu + k.h.lin + k.h.mon + k.h.eos + k.h.bas)) > 0.05) out.push(k.id + ': fórmula');
      // Toda respuesta correcta es una de las opciones ofrecidas.
      for (const p of F.pasos(k).lista) for (const q of p.k) {
        const ops = (p.opciones || F.OPC[q]).map((o) => o[0]);
        if (!ops.includes(q === 'dx' ? k.dx[0] : L[q])) out.push(k.id + ':' + q);
      }
      if (k.dx.length < 3 || new Set(k.dx).size !== k.dx.length) out.push(k.id + ': dx');
    }
    return out;
  });
  assert.deepEqual(mal, []);
  assert.ok(await c.page.locator('#casos button').count() >= 8);
}));

test('Hemograma: un caso completo (ferropenia) con la lectura para la historia', () => con('formacion_hemograma.html', async (c) => {
  assert.match(await c.texto('informe'), /Hemoglobina\s*9,1/);
  const elegir = async (k, v) => c.page.click(`#pasos button.opcion[data-k="${k}"][data-v="${v}"]`);
  await elegir('anemia', 'si'); await elegir('tamano', 'micro'); await c.pulsar('#comprobar');
  assert.doesNotMatch(await c.texto('pasos'), /reglas abundantes/); // la clínica no aparece hasta el final
  await elegir('regeneracion', 'baja'); await c.pulsar('#comprobar');
  await elegir('blanca', 'normal'); await c.pulsar('#comprobar');
  await elegir('plaquetas', 'trombopenia'); await c.pulsar('#comprobar'); // error a propósito
  await elegir('series', '2'); await c.pulsar('#comprobar');
  assert.match(await c.texto('pasos'), /reglas abundantes/);
  await elegir('dx', 'Anemia ferropénica por pérdidas ginecológicas'); await c.pulsar('#comprobar');
  const t = await c.texto('pasos');
  assert.match(t, /Resultado: 6 de 7/);
  assert.match(t, /Anemia microcítica arregenerativa \(Hb 9,1 g\/dl, VCM 71 fl\), serie blanca normal, trombocitosis \(520.*Impresión: anemia ferropénica/);
  await c.pulsar('#siguiente');
  assert.match(await c.texto('tituloCaso'), /^Caso 2 de/);
}));

test('Chuleta de hemograma: dos tarjetas de doble cara en una sola página A4, sin desbordarse', () => con('formacion_hemograma_chuleta.html', async (c) => {
  assert.equal(await c.page.locator('.cara').count(), 4);
  const desborda = await c.page.evaluate(() => [...document.querySelectorAll('.cara')].some((x) => x.scrollHeight > x.clientHeight + 1));
  assert.equal(desborda, false);
  await c.page.emulateMedia({ media: 'print' });
  assert.ok(await c.page.locator('.noPrint').isHidden());
  const pdf = await c.page.pdf({ preferCSSPageSize: true });
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
}));

test('Gasometría: las respuestas de cada caso son las previstas y las tablas siguen las reglas', () => con('formacion_pruebas.html', async (c) => {
  assert.equal(await c.page.locator('a.card[href="formacion_gasometria.html"]').count(), 1);
  await c.page.goto(c.page.url().replace('formacion_pruebas.html', 'formacion_gasometria.html'));
  const r = await c.page.evaluate(() => {
    const G = window.GASOMETRIA, F = window.FORMACION_GASOMETRIA, out = {}, mal = [];
    for (const k of G.CASOS) {
      const L = G.leer(k);
      out[k.id] = [L.ph, L.prim, L.pco2, L.tiempo || '-', L.ag, L.met].join(' ');
      for (const p of F.pasos(k).lista) if (!(p.opciones || F.OPC[p.k]).some((o) => o[0] === (p.k === 'dx' ? k.dx[0] : L[p.k]))) mal.push(k.id + ':' + p.k);
      if (new Set(k.dx).size !== 4) mal.push(k.id + ': dx');
    }
    return { out, mal };
  });
  assert.deepEqual(r.mal, []);
  assert.deepEqual(r.out, {
    cad: 'acidemia ac_met esperable - 26 ag', diarrea: 'acidemia ac_met esperable - 10 cl', vomitos: 'alcalemia alc_met esperable - 10 alc',
    opioide: 'acidemia ac_resp alta aguda 10 normal', epoc: 'acidemia ac_resp alta sobre 10 alc', tep: 'alcalemia alc_resp baja aguda 11 normal',
    sepsis: 'normal mixto baja - 22 ag', tipo4: 'acidemia ac_met esperable - 9 cl', alcoholica: 'normal ninguno esperable - 25 ag_alc',
    mixta: 'acidemia ac_met esperable - 18 ag_cl', agotamiento: 'acidemia ac_met alta - 21 ag', obesidad: 'acidemia ac_resp alta cronica 10 alc',
  });
  assert.match(await c.texto('tablaMet'), /10\s*23/);
  assert.match(await c.texto('tablaResp'), /60\s*26\s*31/);
}));

test('Gasometría: un caso completo (sepsis con pH normal)', () => con('formacion_gasometria.html', async (c) => {
  await c.pulsar('#casos [data-caso="6"]');
  const elegir = async (k, v) => { await c.page.click(`#pasos button.opcion[data-k="${k}"][data-v="${v}"]`); await c.pulsar('#comprobar'); };
  await elegir('ph', 'normal'); await elegir('prim', 'mixto');
  assert.match(await c.texto('informe'), /Cloro\s*Pendiente/); // el cloro no se necesita hasta el paso 4
  await elegir('pco2', 'esperable'); // error a propósito
  assert.match(await c.texto('informe'), /Cloro\s*102/);
  await elegir('ag_', 'alto');
  assert.doesNotMatch(await c.texto('pasos'), /tiritona/); // la clínica no aparece hasta el final
  await elegir('met', 'ag');
  assert.match(await c.texto('pasos'), /tiritona/);
  await elegir('dx', 'Sepsis con acidosis láctica y alcalosis respiratoria');
  const t = await c.texto('pasos');
  assert.match(t, /Resultado: 5 de 6/);
  assert.match(t, /Acidosis metabólica con anión gap alto, con alcalosis respiratoria añadida \(pH 7,42, pCO₂ 22/);
}));

test('Chuleta de gasometría: dos tarjetas de doble cara en una sola página A4, sin desbordarse', () => con('formacion_gasometria_chuleta.html', async (c) => {
  assert.equal(await c.page.locator('.cara').count(), 4);
  assert.equal(await c.page.evaluate(() => [...document.querySelectorAll('.cara')].some((x) => x.scrollHeight > x.clientHeight + 1)), false);
  await c.page.emulateMedia({ media: 'print' });
  const pdf = await c.page.pdf({ preferCSSPageSize: true });
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
}));

// ── Simulador de VMNI ──
const VMNI = require('../formacion_vmni_motor.js');
const VMNI_DATOS = require('../formacion_vmni_datos.js');

test('VMNI: cada reto muestra su error y la solución propuesta lo corrige', () => {
  const LEVES = ['satalta', 'ipapalta'];
  const crear = (r, aj, op) => VMNI.crear(r.caso, { ...r.ajustes, ...aj }, { ...r.opciones, ...op });
  for (const r of VMNI_DATOS.RETOS) {
    const x = crear(r); let visto = 0;
    for (let i = 0; i < 8; i++) { x.correr(i ? 5 : 25); if (x.problemas().some((p) => p.id === r.dx)) visto++; }
    assert.ok(visto >= 7, `${r.id}: se ve «${r.dx}» ${visto}/8`);
    const { mascarilla, ...ajustes } = r.solucion;
    // Como en la página: se corrige sobre la marcha, en cualquier momento, y se avanza dos veces 30 min.
    for (let i = 0; i < 12; i++) {
      const y = crear(r); y.correr(25 + i * 3.7);
      Object.assign(y.s.aj, ajustes); if (mascarilla) y.s.op.fuga = 0.1;
      y.correr(3); y.adelantar(30); y.correr(2); y.adelantar(30);
      const quedan = y.problemas().map((p) => p.id);
      assert.ok(!quedan.includes(r.dx) && quedan.every((q) => LEVES.includes(q)), `${r.id}: tras corregir queda ${quedan}`);
    }
    for (const id of [r.dx, ...r.otras]) assert.ok(VMNI_DATOS.ERRORES[id], `${r.id}: ${id} sin texto`);
  }
});

test('VMNI: los mandos en sus extremos no rompen el modelo', () => {
  for (const caso of Object.keys(VMNI.CASOS)) for (const [mando, r] of Object.entries(VMNI.RANGOS)) for (const v of [r.min, r.max]) {
    const x = VMNI.crear(caso, { ...VMNI_DATOS.LIBRES[caso].ajustes, [mando]: v }), g = x.adelantar(60);
    assert.ok([g.ph, g.pco2, g.spo2, x.medir().vm].every(Number.isFinite), `${caso} ${mando}=${v}`);
  }
});

test('VMNI: acceso desde Tratamientos y un reto completo', () => con('formacion_tratamientos.html', async (c) => {
  await c.pulsar('a.card[href="formacion_vmni.html"]');
  await c.page.waitForURL(/formacion_vmni\.html/);
  await c.pulsar('#tabs [data-v="retos"]');
  const n = VMNI_DATOS.RETOS.findIndex((r) => !r.solucion.mascarilla), r = VMNI_DATOS.RETOS[n];
  await c.pulsar(`#lista [data-r="${n}"]`);
  assert.match(await c.texto('avisos'), /Responde primero/);
  await c.pulsar(`#ops [data-i="${r.otras[0]}"]`);
  assert.match(await c.texto('resp'), /No es lo principal/);
  await c.pulsar(`#ops [data-i="${r.dx}"]`);
  assert.match(await c.texto('resp'), /Correcto/);
  for (const [k, v] of Object.entries(r.solucion)) {
    const pasos = Math.round((v - r.ajustes[k]) / VMNI.RANGOS[k].paso);
    for (let i = 0; i < Math.abs(pasos); i++) await c.pulsar(`#mandos [data-m="${k}"][data-d="${Math.sign(pasos)}"]`);
  }
  await c.pulsar('#avanza'); await c.pulsar('#avanza');
  assert.match(await c.texto('veredicto'), /Reto superado/);
  await c.pulsar('#tabs [data-v="retos"]');
  assert.match(await c.page.locator(`#lista [data-r="${n}"]`).innerText(), /superado/);
}));

for (const width of [320, 390]) test(`VMNI: sin desplazamiento horizontal a ${width} px`, () => con('formacion_vmni.html', async (c) => {
  for (const v of ['libre', 'retos', 'errores']) {
    await c.pulsar(`#tabs [data-v="${v}"]`);
    assert.ok(await c.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), v);
  }
}, { viewport: { width, height: 700 } }));

test('VMNI: las curvas cambian de color con el modo oscuro', () => con('formacion_vmni.html', async (c) => {
  const hay = (r, g, b) => c.page.waitForFunction(([r, g, b]) => {
    const cv = document.getElementById('curvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i] === r && d[i + 1] === g && d[i + 2] === b) return true;
    return false;
  }, [r, g, b], { timeout: 5000 });
  await hay(0xd9, 0x59, 0x1f); await c.pulsar('.pcTema'); await hay(0xe0, 0x70, 0x3a);
}, { colorScheme: 'light' }));
