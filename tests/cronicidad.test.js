// Cronicidad y valoración geriátrica.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Rankin modificada: muestra el grado elegido (0–6)', () => con('rankin.html', async (c) => {
  // van Swieten 1988: grado 3 = discapacidad moderada, camina sin ayuda.
  await c.opcion('s', 3);
  assert.equal(await c.texto('metric'), '3 puntos');
  assert.match(await c.texto('meaning'), /Discapacidad moderada/);
  await c.opcion('s', 6);
  assert.match(await c.texto('meaning'), /Fallecido/);
}));

test('ECOG: muestra el grado elegido (0–5)', () => con('ecog.html', async (c) => {
  // Oken 1982: ECOG 2 = deambula y se cuida, no puede trabajar.
  await c.opcion('s', 2);
  assert.match(await c.texto('metric'), /2/);
  assert.match(await c.texto('report'), /ECOG.*2/);
  await c.opcion('s', 5);
  assert.match(await c.texto('metric'), /5/);
}));

test('GDS de Reisberg: muestra el estadio elegido (1–7)', () => con('gds_reisberg.html', async (c) => {
  // Reisberg 1982: GDS 4 = deterioro cognitivo moderado (demencia leve).
  await c.opcion('s', 4);
  assert.match(await c.texto('metric'), /4/);
  assert.match(await c.texto('meaning'), /moderado/i);
}));

test('Pfeiffer (SPMSQ): cuenta errores y aplica el ajuste educativo', () => con('pfeiffer.html', async (c) => {
  // Pfeiffer 1975 / Martínez de la Iglesia 2001: 0–2 normal, 3–4 leve, 5–7 moderado, 8–10 grave;
  // nivel educativo bajo: se permite un error más.
  await c.todas('q', 0);
  for (const q of ['q1', 'q2', 'q3', 'q4']) await c.opcion(q, 1);
  await c.elegir('educ', 0);
  assert.match(await c.texto('metric'), /^4 errores/);
  assert.match(await c.texto('meaning'), /leve/i);
  await c.elegir('educ', -1); // bajo nivel educativo: 4 → 3 errores
  assert.match(await c.texto('metric'), /^3 errores/);
  for (const q of ['q5', 'q6', 'q7', 'q8', 'q9']) await c.opcion(q, 1);
  await c.elegir('educ', 0); // 9 errores
  assert.match(await c.texto('metric'), /^9 errores/);
  assert.match(await c.texto('meaning'), /importante|grave/i);
}));

test('Barthel: suma de las 10 actividades y grado de dependencia', () => con('barthel.html', async (c) => {
  // Mahoney y Barthel 1965 (0–100). Puntos de corte de Cid-Ruzafa y Damián-Moreno 1997:
  // 100 independencia, ≥60 leve, 40–55 moderada, 20–35 grave, <20 total.
  await c.todas('b', 10);
  await c.opcion('b1', 0); await c.opcion('b2', 5); await c.opcion('b7', 15);
  assert.equal(await c.texto('metric'), '90 puntos');
  assert.match(await c.texto('meaning'), /^Dependencia leve/);
  await c.todas('b', 15); await c.opcion('b0', 10); await c.opcion('b1', 5); await c.opcion('b2', 5); await c.opcion('b3', 10);
  await c.opcion('b4', 10); await c.opcion('b5', 10); await c.opcion('b6', 10); await c.opcion('b9', 10);
  assert.equal(await c.texto('metric'), '100 puntos');
  assert.match(await c.texto('meaning'), /^Independencia/);
  // Límites de cada tramo: 60 leve, 55 moderada, 40 moderada, 35 grave, 20 grave, 15 total.
  const tramos = [[60, /^Dependencia leve/], [55, /^Dependencia moderada/], [40, /^Dependencia moderada/],
    [35, /^Dependencia grave/], [20, /^Dependencia grave/], [15, /^Dependencia total/]];
  for (const [total, esperado] of tramos) {
    await c.todas('b', 0);
    // Máximo de cada actividad (b0…b9) según la escala; se reparte el total de mayor a menor.
    const maximos = [10, 5, 5, 10, 10, 10, 10, 15, 15, 10];
    let resto = total;
    for (let i = 0; i < 10 && resto > 0; i++) { const v = Math.min(maximos[i], resto); await c.opcion('b' + i, v); resto -= v; }
    assert.equal(await c.texto('metric'), total + ' puntos');
    assert.match(await c.texto('meaning'), esperado, `con ${total} puntos`);
  }
  await c.todas('b', 0);
  assert.equal(await c.texto('metric'), '0 puntos');
  assert.match(await c.texto('meaning'), /^Dependencia total/);
}));

test('Charlson: comorbilidades ponderadas y ajuste por edad', () => con('charlson.html', async (c) => {
  // Charlson 1987 / 1994: IAM 1, ICC 1, diabetes con lesión 2, tumor metastásico 6 = 10.
  // Ajuste por edad: +1 por década desde los 50 (72 años → +3) = 13.
  await c.casilla('iam'); await c.casilla('icc');
  await c.opcion('diab', 2); await c.opcion('liver', 0); await c.opcion('tumor', 6);
  const sin = await c.texto('report');
  assert.match(sin, /10/);
  await c.escribir('age', 72);
  assert.match(await c.texto('report'), /13/);
}));

test('PROFUND: suma de las 9 variables', () => con('profund.html', async (c) => {
  // Bernabeu-Wittel 2011: edad ≥85 (3) + neoplasia (6) + Barthel <60 (4) + cuidador (2) = 15 → riesgo alto (≥11).
  for (const id of ['edad', 'neo', 'barthel', 'cuidador']) await c.casilla(id);
  assert.match(await c.texto('metric'), /^15/);
  assert.match(await c.texto('meaning'), /alto/i);
}));

test('4AT: suma y punto de corte de delirium', () => con('4AT_delirium_app.html', async (c) => {
  // Bellelli 2014: ≥4 posible delirium; 1–3 posible deterioro cognitivo; 0 improbable.
  await c.page.locator('input[name=q1]').nth(0).check({ force: true });
  await c.opcion('q2', 1); await c.opcion('q3', 1); await c.opcion('q4', 0);
  assert.equal(await c.texto('score'), '2');
  assert.match(await c.texto('resultTitle'), /deterioro cognitivo/i);
  await c.opcion('q4', 4);
  assert.equal(await c.texto('score'), '6');
  assert.match(await c.texto('resultTitle'), /delirium/i);
}));

test('SARC-F: cribado positivo con 4 o más puntos', () => con('sarc_f.html', async (c) => {
  // Malmstrom 2013: 0–10 puntos; ≥4 sugiere sarcopenia.
  await c.todas('q', 0); await c.opcion('q0', 1); await c.opcion('q1', 2);
  assert.match(await c.texto('score'), /^3\b/);
  await c.opcion('q4', 1);
  assert.match(await c.texto('score'), /^4\b/);
  assert.match(await c.texto('resultTitle') + await c.texto('resultDetail'), /positiv|sarcopenia/i);
}));

test('Sarcopenia y fragilidad: EWGSOP2 y escala FRAIL', () => con('sarcopenia_fragilidad.html', async (c) => {
  // EWGSOP2 (Cruz-Jentoft 2019): fuerza baja + masa baja + rendimiento bajo = sarcopenia grave.
  // FRAIL (Morley 2012), puntuación 0–5. La página sigue el algoritmo SEMI (FRAIL ≥1 = valorar fragilidad).
  await c.opcion('sex', 'male'); await c.opcion('grip', 'low'); await c.opcion('chair', 'normal');
  await c.opcion('massMethod', 'calf'); await c.opcion('calf', 'low');
  await c.opcion('fatigue', 1); await c.opcion('stairs', 1); await c.opcion('ambulation', 0);
  await c.opcion('illness', 1); await c.opcion('weight', 0); await c.opcion('gait', 'low');
  assert.match(await c.texto('sarcoTitle'), /sarcopenia grave/i);
  assert.equal(await c.texto('frailScore'), '3');
  assert.match(await c.texto('frailTitle'), /^Fragilidad/);
  await c.opcion('illness', 0); await c.opcion('fatigue', 0); // FRAIL 1
  assert.equal(await c.texto('frailScore'), '1');
}));


test('Valoración geriátrica integral: escalas por esfera y resumen único', () => con('valoracion_geriatrica.html', async (c) => {
  // Barthel: todo independiente salvo deambulación «camina con ayuda» (10) → 95, dependencia leve.
  for (let i = 0; i < 10; i++) {
    const n = await c.page.locator(`input[name="barthel_${i}"]`).count();
    await c.opcion(`barthel_${i}`, n - 1);
  }
  await c.opcion('barthel_8', 2);
  assert.equal(await c.texto('pill-barthel'), '95 · dependencia leve');
  assert.match(await c.texto('report'), /Funcional: Barthel 95\/100 \(dependencia leve\)/);
  assert.match(await c.texto('problemas'), /Dependencia leve para ABVD/);

  // Lawton-Brody: 8 ítems con 5 puntos → dependencia moderada (4–5).
  // Índices: teléfono 0 (1), compras 1 (0), comida 3 (0), casa 1 (1), ropa 2 (0), transporte 0 (1), medicación 0 (1), dinero 0 (1).
  for (const [i, v] of [[0, 0], [1, 1], [2, 3], [3, 1], [4, 2], [5, 0], [6, 0], [7, 0]]) await c.opcion(`lawton_${i}`, v);
  assert.equal(await c.texto('pill-lawton'), '5/8 · dependencia moderada');
  // Con «No aplica» en comida y ropa se puntúa sobre 6, sin grado.
  await c.opcion('lawton_2', 4); await c.opcion('lawton_4', 3);
  assert.equal(await c.texto('pill-lawton'), '5/6');

  // SPPB (Guralnik 1994): equilibrio 3 + marcha 2 + silla 2 = 7 → limitación leve (<10).
  await c.opcion('sppb_0', 3); await c.opcion('sppb_1', 2); await c.opcion('sppb_2', 2);
  assert.equal(await c.texto('pill-sppb'), '7/12 · limitación leve');
  assert.match(await c.texto('report'), /SPPB 7\/12, limitación leve \(equilibrio 3, marcha 2, silla 2\)/);

  // CFS 6 = fragilidad moderada.
  await c.opcion('cfs', 5);
  assert.equal(await c.texto('pill-cfs'), '6 · fragilidad moderada');

  // GDS-15 (Martínez de la Iglesia 2002): ≥5 probable depresión. Respuestas no depresivas a todo y 5 depresivas.
  const depresivaSi = [false, true, true, true, false, true, false, true, true, true, false, true, false, true, true];
  for (let i = 0; i < 15; i++) await c.opcion(`gds_${i}`, depresivaSi[i] ? 1 : 0); // 0 = Sí, 1 = No
  assert.equal(await c.texto('pill-gds'), '0/15 · normal');
  for (const i of [0, 1, 2, 4, 6]) await c.opcion(`gds_${i}`, depresivaSi[i] ? 0 : 1);
  assert.equal(await c.texto('pill-gds'), '5/15 · probable depresión');

  // Pfeiffer: 3 errores con nivel educativo bajo → 2 errores, normal.
  for (let i = 0; i < 10; i++) await c.opcion(`pfeiffer_${i}`, i < 3 ? 1 : 0);
  await c.opcion('pfeiffer_10', 1);
  assert.equal(await c.texto('pill-pfeiffer'), '3 errores · deterioro leve');
  await c.opcion('pfeiffer_10', 0);
  assert.equal(await c.texto('pill-pfeiffer'), '2 errores · normal');

  // Gijón (5–25): 2+3+2+3+2 = 12 → riesgo social (10–14).
  for (const [i, v] of [[0, 1], [1, 2], [2, 1], [3, 2], [4, 1]]) await c.opcion(`gijon_${i}`, v);
  assert.equal(await c.texto('pill-gijon'), '12 · riesgo social');
  assert.match(await c.texto('report'), /Social: Gijón 12 \(riesgo social\)/);

  // Síndromes: «Ninguno» desmarca el resto.
  await c.casilla('sind_0'); await c.casilla('sind_2');
  assert.equal(await c.texto('pill-sind'), '2 síndromes');
  await c.casilla('sind_13');
  assert.equal(await c.texto('pill-sind'), 'Ninguno');
  assert.equal(await c.page.locator('#sind_0').isChecked(), false);
}));

test('Valoración geriátrica integral: ninguna escala es obligatoria', () => con('valoracion_geriatrica.html', async (c) => {
  // Todas las escalas están a la vista y el resumen sale con una sola escala hecha.
  assert.equal(await c.page.locator('[data-escala="tug"]').isVisible(), true);
  assert.equal(await c.page.locator('[data-escala="zarit"]').isVisible(), true);
  assert.equal(await c.page.locator('#copy').isDisabled(), true);
  await c.pulsar('#fila-tug');
  await c.opcion('tug', 2); // 12–19,9 s
  assert.match(await c.texto('pill-tug'), /riesgo de caídas/);
  assert.match(await c.texto('report'), /Funcional: TUG 12–19,9 s \(riesgo de caídas aumentado\)\./);
  assert.doesNotMatch(await c.texto('report'), /Clínica|Mental|Social/);
  assert.equal(await c.page.locator('#copy').isDisabled(), false);
  // FRAIL (Morley 2012): 3 respuestas afirmativas = frágil.
  for (let i = 0; i < 5; i++) await c.opcion(`frail_${i}`, i < 3 ? 0 : 1);
  assert.equal(await c.texto('pill-frail'), '3/5 · frágil');
  // 4AT: alerta normal, 1 error AMT4, atención normal, cambio agudo sí → 5, posible delirium.
  for (const [i, v] of [[0, 0], [1, 1], [2, 0], [3, 0]]) await c.opcion(`cuatroat_${i}`, v);
  assert.equal(await c.texto('pill-cuatroat'), '5 · posible delirium');
  // Una escala a medias no entra en el resumen.
  await c.opcion('gds_0', 0);
  assert.equal(await c.texto('pill-gds'), '1 de 15');
  assert.equal(await c.texto('res-social'), 'No valorada');
}));

test('Valoración geriátrica integral: pluripatológico, PROFUND, Downton y Norton', () => con('valoracion_geriatrica.html', async (c) => {
  // Definición 2018: 2 o más categorías, o 1 categoría + 1 criterio de complejidad.
  await c.casilla('pp_0_1'); // A2 cardiopatía isquémica
  await c.casilla('pp_1_9'); // complejidad: ninguno
  assert.equal(await c.texto('pill-pp'), 'No pluripatológico');
  await c.casilla('pp_0_0'); // A1: misma categoría, sigue siendo 1 categoría
  assert.equal(await c.texto('pill-pp'), 'No pluripatológico');
  await c.casilla('pp_1_3'); // UPP grado ≥ II → 1 categoría + complejidad
  assert.equal(await c.texto('pill-pp'), 'Pluripatológico · A · complejo');
  assert.equal(await c.page.locator('#pp_1_9').isChecked(), false);
  await c.casilla('pp_1_9'); await c.casilla('pp_0_3'); // complejidad «Ninguno» + B2 → categorías A y B
  assert.equal(await c.texto('pill-pp'), 'Pluripatológico · A, B');

  // PROFUND (Bernabeu-Wittel 2011): edad ≥85 (3) + Barthel <60 (4) = 7 → intermedio-alto.
  await c.casilla('profund_0_0'); await c.casilla('profund_0_6');
  assert.equal(await c.texto('pill-profund'), '7 · riesgo intermedio-alto');
  await c.casilla('profund_0_1'); // + neoplasia activa (6) = 13 → alto
  assert.equal(await c.texto('pill-profund'), '13 · riesgo alto');

  // Downton: caídas previas 1 + diuréticos y antidepresivos 2 + ninguno sensorial + orientado + normal = 3 → alto (>2).
  await c.opcion('downton_0', 0);
  await c.casilla('downton_1_1'); await c.casilla('downton_1_4');
  await c.casilla('downton_2_3'); await c.opcion('downton_3', 0); await c.opcion('downton_4', 0);
  assert.equal(await c.texto('pill-downton'), '3 · riesgo alto');
  await c.casilla('downton_1_5'); // «Ninguno de estos» desmarca los fármacos → 1
  assert.equal(await c.texto('pill-downton'), '1 · riesgo bajo');

  // Norton (opcional): 3+3+2+2+2 = 12 → riesgo alto (10–12).
  for (const [i, v] of [[0, 1], [1, 1], [2, 2], [3, 2], [4, 2]]) await c.opcion(`norton_${i}`, v);
  assert.equal(await c.texto('pill-norton'), '12 · riesgo alto');
  assert.match(await c.texto('report'), /Riesgos y pronóstico: paciente pluripatológico \(categorías A, B; sin criterios de complejidad\); PROFUND 13\/30/);
}));
