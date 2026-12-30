// Pautas de insulina en planta: cálculos (sin navegador) y página.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require(path.join(__dirname, '..', 'pautas_insulina.js'));
const { con } = require('./ayudas');

test('Insulina · pauta en planta (RABBIT 2, Basal Plus y SEMI)', () => {
  // Basal-bolo, glucemias <200: 0,4 UI/kg × 80 kg = 32 UI → 16 basal + 5-5-5.
  let r = P.planta({ peso: 80, ingesta: 'oral', pauta: 'basalbolo', glucemia: 'baja' });
  assert.equal(r.esquema, 'basalbolo'); assert.equal(r.basal, 16); assert.equal(r.prandial, 5);
  // Glucemias >200: 0,5 UI/kg → 20 basal + 7-7-7.
  r = P.planta({ peso: 80, pauta: 'basalbolo', glucemia: 'alta' });
  assert.equal(r.basal, 20); assert.equal(r.prandial, 7);
  // ≥70 años o frágil: el basal-bolo no cambia; FG <30: −25 % (0,375 × 80 = 30 → 15 + 5-5-5).
  r = P.planta({ peso: 80, pauta: 'basalbolo', glucemia: 'alta', riesgo: true });
  assert.equal(r.basal, 20); assert.equal(r.prandial, 7);
  r = P.planta({ peso: 80, pauta: 'basalbolo', glucemia: 'alta', fg: 20 });
  assert.equal(r.basal, 15); assert.equal(r.prandial, 5); assert.match(r.motivos.join(' '), /−25 % por FG <30/);
  // FG <15: la mitad (0,2 UI/kg) → 8 + 3-3-3.
  r = P.planta({ peso: 80, pauta: 'basalbolo', glucemia: 'baja', fg: 10 });
  assert.equal(r.basal, 8); assert.equal(r.prandial, 3);
  // Solo basal: 0,2 → 16; 0,15 con riesgo → 12; 0,1 con FG <15 → 8.
  assert.equal(P.planta({ peso: 80, pauta: 'basal' }).basal, 16);
  assert.equal(P.planta({ peso: 80, pauta: 'basal', riesgo: true }).basal, 12);
  assert.equal(P.planta({ peso: 80, pauta: 'basal', fg: 10 }).basal, 8);
  // Dieta absoluta: solo la mitad basal de la dosis de basal-bolo (0,5 × 80 / 2 = 20), sin bolo pautado.
  r = P.planta({ peso: 80, ingesta: 'absoluta', pauta: 'basalbolo', glucemia: 'alta' });
  assert.equal(r.esquema, 'basal'); assert.equal(r.basal, 20); assert.equal(r.prandial, 0);
  // Insulina en casa 50 UI/día: su dosis total → 25 + 8-8-8.
  r = P.planta({ peso: 80, pauta: 'basalbolo', dosisCasa: 50 });
  assert.equal(r.basal, 25); assert.equal(r.prandial, 8);
  // Corticoides por rangos: prednisona 30 mg matutina con 70 kg → NPH 21 UI; dexametasona 4 mg → 14 UI.
  assert.equal(P.corticoideRango({ peso: 70, perfil: 'A', dosis: 30 }).basal, 21);
  assert.equal(P.corticoideRango({ peso: 70, perfil: 'B', dosis: 4 }).perfil, 'B');
  assert.equal(P.corticoideRango({ peso: 70, perfil: 'B', dosis: 4 }).basal, 14);
  assert.equal(P.planta({ peso: 0 }), null);
});

test('Insulina · escala de corrección y ajuste de la basal (SEMI 2023)', () => {
  assert.equal(P.correccion(260, 50).ui, 5); // 251–300, 40–80 UI/día
  assert.equal(P.correccion(260, 20).ui, 3); // <40 UI/día
  assert.equal(P.correccion(420, 90).ui, 14);
  assert.equal(P.correccion(85, 90).ui, -2);
  assert.equal(P.correccion(120, 50).ui, 0);
  assert.equal(P.correccion(75, 50).ui, null);
  assert.equal(P.ajusteBasal(210).ui, 6);
  assert.equal(P.ajusteBasal(190).ui, 4);
  assert.equal(P.ajusteBasal(150).ui, 2);
  assert.equal(P.ajusteBasal(120).ui, 0);
  assert.equal(P.ajusteBasal(90).ui, -4);
  assert.equal(P.ajusteBasal(70).ui, -6);
});

test('Insulina · texto de la pauta de corrección para la hoja de tratamiento', () => {
  // Con bolo pautado se suma o resta; sin ella, por debajo de 141 no se administra.
  let l = P.ordenCorreccion(1, 'aspart', 'dcc', true).join('\n');
  assert.match(l, /80–90 mg\/dl: −1 UI/); assert.match(l, />400 mg\/dl: \+10 UI y avisar/);
  l = P.ordenCorreccion(0, 'aspart', '8h', false).join('\n');
  assert.match(l, /cada 8 horas/); assert.match(l, /70–140 mg\/dl: no administrar/); assert.doesNotMatch(l, /−1 UI/);
});

test('Insulina · corrección con la dosis ya sumada, al acostarse y en una línea', () => {
  const l = P.ordenCorreccion(1, 'aspart', 'dcc', [6, 8, 6], { noche: true }).join('\n');
  assert.match(l, /70–79 mg\/dl: mitad de la dosis pautada \(3-4-3\)/);
  assert.match(l, /80–90 mg\/dl: −1 UI \(5-7-5\)/); assert.match(l, /201–250 mg\/dl: \+3 UI \(9-11-9\)/);
  assert.match(l, /Al acostarse, solo la mitad.*201–250: 1 UI \| 251–300: 2 UI/);
  // Una comida sin bolo pautado: solo la corrección, y nunca negativa.
  assert.match(P.ordenCorreccion(0, 'aspart', 'dcc', [0, 4, 0]).join('\n'), /80–90 mg\/dl: −1 UI \(0-3-0\)/);
  assert.equal(P.ordenCorreccion(0, 'aspart', 'dcc', [4, 4, 4], { linea: true }).length, 3);
});

test('Insulina · hoja para casa', () => {
  // DTD 18 + 14 = 32 UI → 1800/32 = 56 → 60 mg/dl por unidad.
  let t = P.hojaCasa({ tipo: 'bolo', basal: 18, basalNombre: 'glargina U100', hora: 'noche', tomas: [4, 12, 4], rapida: 'aspart', correccion: true }).join('\n');
  assert.match(t, /Más de 130 los 3 días: suba 2 unidades/); assert.match(t, /Menos de 80 algún día: baje 2 unidades/); assert.match(t, /Menos de 70: baje 4 unidades ese mismo día/);
  assert.match(t, /Desayuno: mire el azúcar antes de la comida\. Si pasa de 130 los 3 días, suba 1 unidad\. Si baja de 80 algún día, baje 1 unidad\./);
  assert.match(t, /Comida: mire el azúcar antes de la cena.*suba 2 unidades/); assert.match(t, /Cena: mire el azúcar al acostarse\. Si pasa de 180.*Si baja de 100/);
  assert.match(t, /De 151 a 200: 1 unidad más/); assert.doesNotMatch(t, /lenta|rápida/);
  t = P.hojaCasa({ tipo: 'basal', basal: 10, basalNombre: 'degludec', hora: 'desayuno', fragil: true, tomas: [9, 9, 9] }).join('\n');
  assert.match(t, /Entre 90 y 150/); assert.doesNotMatch(t, /DE LAS COMIDAS/); assert.doesNotMatch(t, /ANTES DE COMER/);
  // Basal de 60 UI: si baja de 70, un 10 %.
  assert.match(P.hojaCasa({ tipo: 'basal', basal: 60, basalNombre: 'degludec' }).join('\n'), /Menos de 70: baje 6 unidades/);
  t = P.hojaCasa({ tipo: 'mezcla', mezcla: [20, 10], mezclaNombre: '30/70' }).join('\n');
  assert.match(t, /20 unidades antes del desayuno y 10 unidades antes de la cena/); assert.match(t, /Cena: mire el azúcar en ayunas/); assert.doesNotMatch(t, /INSULINA BASAL/);
  assert.equal(P.hojaCasa({ tipo: 'basal' }), null);
});

test('Insulina · ajuste de basal y bolos en planta', () => {
  // La tabla por tramos coincide con la función por glucemia.
  assert.deepEqual([210, 190, 150, 120, 90, 70].map((g) => P.ajusteBasal(g).ui), P.AJUSTE_BASAL.map((x) => x[1]));
  let r = P.ajustar({ basal: 16, tomas: [5, 5, 5], ayunas: 4, comida: 'alta', cena: 'ok', noche: 'alta' });
  assert.equal(r.basal, 20); assert.deepEqual(r.tomas, [6, 5, 6]);
  // Escalones de Bergenstal: ≤10 UI, 1; 11–19, 2; ≥20, 3.
  assert.deepEqual([10, 11, 19, 20].map((x) => P.ajusteRapida(x, 'alta')), [1, 2, 2, 3]);
  assert.deepEqual([10, 11, 19, 20].map((x) => P.ajusteRapida(x, 'baja')), [-1, -2, -2, -3]);
  // Con una baja no se sube nada.
  r = P.ajustar({ basal: 20, tomas: [6, 6, 6], ayunas: 4, comida: 'alta', cena: 'hipo', noche: 'ok' });
  assert.equal(r.basal, 20); assert.deepEqual(r.tomas, [6, 5, 6]);
  // Hipoglucemia de madrugada con ayunas altas: baja la basal.
  assert.equal(P.ajustar({ basal: 20, ayunas: 6, nocturna: true }).basal, 14);
  assert.deepEqual(P.ajustar({ basal: 20, tomas: [0, 0, 0], ayunas: 0, cena: 'alta' }).sinRapida, ['comida']);
});

test('Insulina · orden de la perfusión IV', () => {
  // Por defecto, sin suero: es para quien come o recibe nutrición. En ayunas se añade glucosado.
  let l = P.ordenPerfusion({ dilucion: '100/100' }).join('\n');
  assert.match(l, /Sin suero añadido mientras coma/); assert.match(l, /- 181–220: 2 \/ 4 ml\/h\.\n/); assert.doesNotMatch(l, /glucosado 5 %|SF 0,9 % \d+ ml\/h/);
  l = P.ordenPerfusion({ dilucion: '50/500', suero: 'ayunas' }).join('\n');
  assert.match(l, /181–220: 20 \/ 40 ml\/h; glucosado 5 % 175 ml\/h/); assert.match(l, />350: 80 \/ 160 ml\/h; sin glucosado/);
  // Una sola pauta en el texto.
  l = P.ordenPerfusion({ dilucion: '100/100', pauta: 2 }).join('\n');
  assert.match(l, /221–260: 6 ml\/h\./); assert.doesNotMatch(l, /pauta 1/);
});

test('Insulina · corticoides (infografía SEMI)', () => {
  // Prednisona 30 mg dosis única → perfil A, NPH 0,3 UI/kg × 70 = 21 UI.
  let r = P.corticoides({ peso: 70, tipo: 'prednisona', dosis: 30, pauta: 'unica' });
  assert.equal(r.perfil, 'A'); assert.equal(r.basal, 21); assert.match(r.insulina, /NPH/);
  // ≥40 mg: tope 0,4 UI/kg.
  assert.equal(P.ukgCorticoide('prednisona', 60), 0.4);
  // Dexametasona 4 mg → perfil B, glargina 0,2 UI/kg × 70 = 14 UI.
  r = P.corticoides({ peso: 70, tipo: 'dexametasona', dosis: 4, pauta: 'unica' });
  assert.equal(r.perfil, 'B'); assert.equal(r.basal, 14); assert.match(r.insulina, /glargina/);
  // Hidrocortisona 80 mg = 20 mg de prednisona → 0,2 UI/kg.
  assert.equal(P.ukgCorticoide('hidrocortisona', 80), 0.2);
  // GB <140 y GPP >200 → solo prandial 0,05–0,1 UI/kg (4–7 UI en 70 kg).
  r = P.corticoides({ peso: 70, tipo: 'prednisona', dosis: 30, pauta: 'unica', gb: 120, gpp: 250 });
  assert.equal(r.patron, 'prandial'); assert.equal(r.pmin, 4); assert.equal(r.pmax, 7);
});

test('Insulina · perfusión IV y paso a subcutánea', () => {
  // 240 mg/dl, pauta 1 → 3 UI/h; con 50 UI en 500 ml (0,1 UI/ml) = 30 ml/h; SG 5 % 150 ml/h.
  let r = P.perfusion({ glucemia: 240, pauta: 1, dilucion: '50/500' });
  assert.equal(r.uih, 3); assert.equal(r.mlh, 30); assert.equal(r.sg, 150);
  r = P.perfusion({ glucemia: 240, pauta: 2, dilucion: '100/100' });
  assert.equal(r.uih, 6); assert.equal(r.mlh, 6);
  // No baja 60 mg/dl en 1 h → pasar a pauta 2.
  assert.match(P.perfusion({ glucemia: 240, pauta: 1, previa: 280 }).cambio, /pauta 2/);
  assert.equal(P.perfusion({ glucemia: 60, pauta: 1 }).hipo, true);
  // SEMI: basal = 50 % de 40 UI = 20 UI.
  assert.equal(P.transicion({ iv24: 40 }).basal, 20);
  // 80 %: 2 UI/h × 24 = 48 → 38 UI; en ayunas toda basal; si come, 19 + 6-6-6.
  assert.equal(P.transicion({ ritmo: 2, metodo: '80' }).basal, 38);
  r = P.transicion({ ritmo: 2, metodo: '60', come: true }); assert.equal(r.basal, 14); assert.equal(r.prandial, 5); assert.match(r.txt, /60 % de 48 UI = 29/);
  r = P.transicion({ ritmo: 2, metodo: '80', come: true });
  assert.equal(r.basal, 19); assert.equal(r.prandial, 6);
});

test('Insulina · cambio entre insulinas', () => {
  let r = P.cambiar({ origen: 'mezcla30', destino: 'bolo', tomas: [30, 0, 20] });
  // 35 NPH × 0,8 + 15 = 43 UI → 21,5 basal y 6,5-8,6-6,5 en bolos.
  assert.equal(r.basal, 22); assert.deepEqual(r.prandial, [6, 9, 6]);
  // 100 UI: totales que da GlucosApp (86, 85 y 90 UI/día).
  const mz = (origen) => P.cambiar({ origen, destino: 'bolo', tomas: [60, 0, 40] });
  assert.equal(mz('mezcla30').basal, 43); assert.deepEqual(mz('mezcla30').prandial, [13, 17, 13]);
  assert.match(mz('mezcla25').pasos.join(' '), /Total: 85 UI/); assert.equal(mz('mezcla50').basal, 45);
  const b = (origen, destino, dosis, prudente) => P.cambiar({ origen, destino, dosis, prudente });
  assert.equal(b('nph1', 'g300', 40).basal, 40); assert.equal(b('nph1', 'g100', 40, true).basal, 32); assert.equal(b('nph2', 'g300', 40).basal, 32);
  assert.equal(b('g300', 'g100', 30).basal, 24); assert.equal(b('g100', 'degludec', 30).basal, 30);
  assert.equal(b('g100', 'degludec', 30, true).basal, 24); assert.equal(b('detemir2', 'g100', 30).basal, 24);
  assert.deepEqual(b('nph1', 'nph2', 30).nph, [16, 8]);
  assert.deepEqual(b('g100', 'plus', 30).prandial, [0, 4, 0]); assert.deepEqual(b('g100', 'bolo', 60).prandial, [6, 6, 6]);
  assert.deepEqual(b('g100', 'mezcla', 30).mezcla, [20, 10]); assert.deepEqual(b('g300', 'mezcla', 30).mezcla, [16, 8]);
  assert.equal(P.cambiar({ origen: 'mezcla30', destino: 'solo', tomas: [20, 0, 10] }).basal, 21);
  assert.deepEqual(P.cambiar({ origen: 'bolo', destino: 'solo', dosis: 20, tomas: [6, 14, 8] }).prandial, [0, 7, 0]);
  assert.deepEqual(P.cambiar({ origen: 'bolo', destino: 'mezcla', dosis: 20, tomas: [5, 5, 6], reparto: '1/2' }).mezcla, [18, 18]);
});

test('Insulina · de planta a casa (Umpierrez 2014 y cambio de basal)', () => {
  const p = (x) => P.pasoACasa({ basal: 20, tomas: [5, 5, 5], de: 'glargina U100', a: 'glargina U100', ...x });
  assert.ok(p({}).falta); assert.ok(p({ previo: 'ado' }).falta);
  assert.equal(p({ previo: 'ado', hba1c: 6.5 }).sinInsulina, true);
  let r = p({ previo: 'ado', hba1c: 8 }); assert.equal(r.basal, 10); assert.equal(r.tipo, 'basal');
  r = p({ previo: 'ado', hba1c: 10, pauta: 'bolo' }); assert.equal(r.basal, 16); assert.deepEqual(r.tomas, [4, 4, 4]);
  r = p({ previo: 'ado', hba1c: 10, pauta: 'plus' }); assert.deepEqual(r.tomas, [0, 4, 0]); assert.equal(r.tipo, 'plus');
  r = p({ previo: 'insulina' }); assert.equal(r.basal, 16); assert.deepEqual(r.tomas, [4, 4, 4]);
  r = p({ previo: 'misma' }); assert.equal(r.basal, 20); assert.deepEqual(r.tomas, [5, 5, 5]);
  // Otra basal en casa: −20 % solo al dejar la glargina U300.
  assert.equal(p({ previo: 'misma', a: 'degludec' }).basal, 20); assert.equal(p({ previo: 'misma', a: 'glargina U300' }).basal, 20);
  assert.equal(p({ previo: 'misma', de: 'glargina U300', a: 'degludec' }).basal, 16);
  assert.equal(p({ previo: 'insulina', de: 'glargina U300' }).basal, 13);
});

test('Insulina · inicio en casa por peso (ADA 2027)', () => {
  assert.equal(P.inicioCasa({ peso: 80 }).basal, 16); assert.equal(P.inicioCasa({ peso: 80, riesgo: 'medio' }).basal, 12); assert.equal(P.inicioCasa({ peso: 80, riesgo: 'alto' }).basal, 8);
  const r = P.inicioCasa({ peso: 80, pauta: 'plus' }); assert.deepEqual(r.tomas, [0, 4, 0]); assert.equal(r.tipo, 'plus');
  assert.equal(P.inicioCasa({}), null); assert.ok(P.inicioCasa({ peso: 8 }).falta);
});

test('Insulina: la página calcula en cada apartado', () => con('pautas_insulina.html', async (c) => {
  const orden = () => c.page.inputValue('#orden');
  // Sin peso ya se puede elegir y copiar una escala de corrección.
  assert.match(await orden(), /251–300 mg\/dl: \+3 UI/); assert.doesNotMatch(await orden(), /glargina/);
  await c.page.click('#corrTabla th[data-col="2"] button');
  assert.match(await orden(), /251–300 mg\/dl: \+7 UI/);
  await c.escribir('peso', 80);
  assert.match(await c.texto('verdict'), /Basal 16 UI/i); assert.match(await c.texto('verdict'), /5-5-5 UI/); assert.match(await orden(), /\+7 UI \(12-12-12\)/);
  await c.page.click('#corrAuto');
  assert.match(await orden(), /glargina U100 16 UI s\.c\./); assert.match(await orden(), /251–300 mg\/dl: \+3 UI \(8-8-8\)/);
  // Solo la corrección, con la pauta ya calculada.
  await c.opcion('texto', 'corr'); assert.doesNotMatch(await orden(), /glargina/); assert.match(await orden(), /sumar o restar a la dosis pautada/);
  await c.opcion('texto', 'todo');
  // Al marcar una fila de la tabla cambia la basal del texto; al desmarcarla, vuelve.
  assert.match(await c.texto('ajTabla'), /180–200 \+4 UI 20 UI/);
  await c.page.click('#ajTabla td[data-nueva="4"]');
  assert.match(await orden(), /glargina U100 20 UI/); assert.match(await c.texto('verdict'), /antes 16 UI/);
  await c.page.click('#ajTabla td[data-nueva="-6"]'); assert.match(await orden(), /glargina U100 10 UI/);
  await c.page.click('#ajTabla td[data-nueva=""]'); assert.match(await orden(), /glargina U100 16 UI/);
  await c.page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await c.opcion('gN', 'alta'); assert.match(await orden(), /aspart 5-5-6 UI/); await c.opcion('gN', '');
  // Basal plus: 0,2 UI/kg y un bolo en la comida principal.
  await c.opcion('pauta', 'plus'); assert.match(await orden(), /aspart 4 UI s\.c\. antes de la comida/); await c.opcion('pauta', 'basalbolo');
  // Corticoide: la NPH avisa en «Para casa».
  await c.opcion('ctR', 'A30');
  assert.match(await orden(), /NPH 24 UI s\.c\. antes del desayuno/);
  await c.page.click('#pasarCasa');
  assert.match(await c.texto('resultText'), /qué usaba antes del ingreso/); assert.equal(await orden(), '');
  await c.opcion('alPrevio', 'ado'); await c.opcion('alA1cR', '8');
  assert.equal(await c.page.inputValue('#caB'), '8');
  assert.match(await c.texto('resultText'), /NPH por corticoide \(24 UI\) no está en la hoja/);
  await c.opcion('alA1cR', '10');
  assert.equal(await c.page.inputValue('#caB'), '13'); assert.match(await orden(), /13 unidades por la noche/);
  // Otra basal en casa y dosis corregida a mano.
  await c.elegir('alIns', 'glargina U300'); assert.match(await orden(), /glargina U100\): 10 unidades/);
  await c.escribir('caB', 12); assert.match(await orden(), /12 unidades/); assert.match(await c.texto('resultText'), /cambiadas a mano/);
  // Cálculo nuevo por peso y vuelta a la pauta de planta.
  await c.opcion('caDesde', 'nuevo'); await c.escribir('inPeso', 70); assert.match(await orden(), /: 14 unidades por la noche/);
  assert.doesNotMatch(await c.texto('resultText'), /NPH/);
  await c.opcion('inRiesgo', 'medio'); assert.match(await orden(), /: 11 unidades/); await c.opcion('inRiesgo', 'alto'); assert.match(await orden(), /: 7 unidades/);
  await c.opcion('caDesde', 'planta'); assert.match(await orden(), /: 10 unidades/);
  // Dosis escritas a mano: escala por la dosis total (50 UI → columna media).
  await c.opcion('modulo', 'planta'); await c.opcion('partida', 'escribir');
  await c.escribir('esBasal', 26); await c.escribir('esD', 8); await c.escribir('esC', 8); await c.escribir('esCe', 8);
  assert.match(await orden(), /251–300 mg\/dl: \+5 UI \(13-13-13\)/);
  // Cambio: NPH en 2 dosis no se pasa como una sola basal.
  await c.opcion('modulo', 'cambio'); await c.elegir('cvOrigen', 'g300'); await c.elegir('cvDestino', 'nph2'); await c.escribir('cvDosis', 30);
  assert.match(await c.texto('verdict'), /16 \+ 8 UI/); assert.equal(await c.page.isVisible('#pasarCasa'), false);
  await c.elegir('cvDestino', 'degludec'); await c.page.click('#pasarCasa');
  assert.match(await orden(), /basal \(degludec\): 24 unidades/);
  // IV: 50 UI en 500 ml, pauta 1 y pauta 2; paso a SC.
  await c.opcion('modulo', 'iv'); await c.opcion('ivDil', '50/500');
  assert.match(await orden(), /221–260: 30 ml\/h/); await c.opcion('ivPauta', '2'); assert.match(await orden(), /221–260: 60 ml\/h/);
  await c.escribir('tr24', 40);
  assert.match(await orden(), /PASO A INSULINA SUBCUTÁNEA/); assert.match(await c.texto('verdict'), /subcutánea 20 UI/i);
}));

test('Insulina: está en Farmacología clínica y ya no en Calculadoras', async () => {
  await con('vademecum.html', async (c) => assert.equal(await c.page.locator('a.card[href="pautas_insulina.html"]').count(), 1));
  await con('calculadoras.html#/categoria/nutricion', async (c) => assert.equal(await c.page.locator('a[href^="pautas_insulina"]').count(), 0));
});
