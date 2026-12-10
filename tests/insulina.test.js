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
  // Dieta absoluta: solo la mitad basal de la dosis de basal-bolo (0,5 × 80 / 2 = 20), sin rápida pautada.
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
  // Con rápida pautada se suma o resta; sin ella, por debajo de 141 no se administra.
  let l = P.ordenCorreccion(1, 'aspart', 'dcc', true).join('\n');
  assert.match(l, /80–90 mg\/dl: −1 UI/); assert.match(l, />400 mg\/dl: \+10 UI y avisar/);
  l = P.ordenCorreccion(0, 'aspart', '8h', false).join('\n');
  assert.match(l, /cada 8 horas/); assert.match(l, /70–140 mg\/dl: no administrar/); assert.doesNotMatch(l, /−1 UI/);
});

test('Insulina · instrucciones de alta', () => {
  // DTD 18 + 3·4 = 30 UI → 1800/30 = 60 mg/dl por unidad: 151–210 +1, 211–270 +2…
  let t = P.instruccionesAlta({ basal: 18, prandial: 4, basalNombre: 'glargina U100', rapida: 'aspart', hora: 'noche' }).join('\n');
  assert.match(t, /151–210 mg\/dl: 1 unidad más/); assert.match(t, /211–270 mg\/dl: 2 unidades más/);
  assert.match(t, /por encima de 130 mg\/dl: subir 2 unidades/); assert.match(t, /bajar 2–4 unidades/);
  // Solo basal y frágil: objetivo 90–150, sin apartado de rápida.
  t = P.instruccionesAlta({ basal: 10, basalNombre: 'degludec', rapida: 'aspart', hora: 'desayuno', fragil: true }).join('\n');
  assert.match(t, /90–150 mg\/dl/); assert.match(t, /10 unidades con el desayuno/); assert.doesNotMatch(t, /RÁPIDA/);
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
  r = P.transicion({ ritmo: 2, metodo: '80', come: true });
  assert.equal(r.basal, 19); assert.equal(r.prandial, 6);
});

test('Insulina · cambio entre insulinas y alta', () => {
  // Premezcla 30 + 20 = 50 UI − 20 % = 40: 20 basal + 7-7-7.
  let r = P.convertir({ origen: 'mixta', desayuno: 30, cena: 20 });
  assert.equal(r.basal, 20); assert.equal(r.prandial, 7);
  assert.equal(P.convertir({ origen: 'nph', destino: 'g100', dosis: 40 }).nueva, 32);
  assert.equal(P.convertir({ origen: 'g300', destino: 'g100', dosis: 30 }).nueva, 24);
  assert.equal(P.convertir({ origen: 'g100', destino: 'degludec', dosis: 30 }).nueva, 30);
  assert.equal(P.convertir({ origen: 'g100', destino: 'basalplus', dosis: 30 }).prandial, 4);
  // Umpierrez 2014: HbA1c 8 % → basal al 50 % (20 → 10 UI); >9 % → 80 %; insulina previa → basal-bolo 80 %.
  assert.equal(P.alta({ hba1c: 8, previo: 'ado', basalHosp: 20 }).basal, 10);
  r = P.alta({ hba1c: 10, previo: 'ado', basalHosp: 20, prandialHosp: 15 });
  assert.equal(r.basal, 16); assert.equal(r.prandial, null);
  r = P.alta({ hba1c: 10, previo: 'ado', basalHosp: 20, prandialHosp: 15, pauta: 'basalbolo' });
  assert.equal(r.basal, 16); assert.equal(r.prandial, 4);
  // Basal plus: 80 % de la basal + 4 UI (o 10 % de la basal si es mayor) en la comida principal.
  r = P.alta({ hba1c: 10, previo: 'ado', basalHosp: 60, pauta: 'basalplus' });
  assert.equal(r.basal, 48); assert.equal(r.prandial, 5); assert.equal(r.plus, true);
  let tp = P.instruccionesAlta({ basal: 48, prandial: 5, plus: true, basalNombre: 'glargina U100', rapida: 'aspart', hora: 'noche' }).join('\n');
  assert.match(tp, /5 unidades antes de la comida principal/); assert.doesNotMatch(tp, /antes del desayuno, 5/);
  assert.equal(P.alta({ hba1c: 6.5, previo: 'ado' }).basal, null);
  assert.equal(P.alta({ hba1c: 6.5, previo: 'insulina', basalHosp: 30, prandialHosp: 30 }).basal, 24);
});

test('Pautas de insulina: la página calcula en cada apartado', () => con('pautas_insulina.html', async (c) => {
  // Abre en «Pauta en planta». 80 kg, basal-bolo, glucemias <200: 0,4 UI/kg → basal 16 UI y 5-5-5.
  await c.escribir('peso', 80);
  assert.match(await c.texto('verdict'), /Basal 16 UI/i);
  assert.match(await c.texto('verdict'), /5-5-5 UI/);
  assert.match(await c.texto('reglaValor'), /0,4 UI\/kg\/día/);
  assert.match(await c.texto('objetivo'), /ayunas <140 mg\/dl · a lo largo del día 140–180 mg\/dl/);
  // Pauta para la hoja de tratamiento: dosis fijas + controles + escala de corrección (columna <40 UI/día).
  assert.match(await c.texto('orden'), /Insulina glargina U100 16 UI s\.c\./);
  assert.match(await c.texto('orden'), /Insulina aspart 5-5-5 UI s\.c\. antes de desayuno, comida y cena/);
  assert.match(await c.texto('orden'), /Glucemia capilar antes de desayuno, comida y cena/);
  assert.match(await c.texto('orden'), /251–300 mg\/dl: \+3 UI/);
  await c.page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await c.elegir('controles', '8h'); await c.elegir('insRapida', 'lispro');
  assert.match(await c.texto('orden'), /Glucemia capilar cada 8 horas/);
  assert.match(await c.texto('orden'), /Insulina lispro 5-5-5/);
  await c.elegir('controles', 'auto'); await c.elegir('insRapida', 'aspart');
  // Glucemias >200 y FG 15–30: 0,5 − 25 % → 15 + 5-5-5; la regla lo explica.
  await c.opcion('glucemia', 'alta'); await c.opcion('fgR', '20');
  assert.match(await c.texto('verdict'), /Basal 15 UI/i);
  assert.match(await c.texto('reglaMotivos'), /−25 % por FG <30/);
  await c.opcion('fgR', '');
  // Solo basal con FG 15–30: 0,15 UI/kg → 12 UI, corrección sin rápida pautada.
  await c.opcion('pauta', 'basal'); await c.opcion('fgR', '20');
  assert.match(await c.texto('verdict'), /Basal 12 UI/i);
  assert.match(await c.texto('orden'), /70–140 mg\/dl: no administrar/);
  await c.opcion('fgR', ''); await c.opcion('pauta', 'basalbolo'); await c.opcion('glucemia', 'baja');
  // Titulación a las 48 h: ayunas 180–200 → +4 sobre 16 = 20 UI.
  await c.opcion('ajR', '4');
  assert.match(await c.texto('verdict'), /Basal 20 UI/i);
  assert.match(await c.texto('resultText'), /subir 4 UI \(16 → 20 UI de basal\)/);
  await c.opcion('ajR', '');
  // Corticoides: prednisona 30 mg matutina con 80 kg → NPH 24 UI además de la pauta.
  await c.opcion('ctR', 'A30');
  assert.match(await c.texto('verdict'), /NPH por corticoide 24 UI/i);
  assert.match(await c.texto('orden'), /Insulina NPH 24 UI s\.c\. antes del desayuno/);
  assert.match(await c.texto('verdict'), /Basal 16 UI/i);
  // Solo por corticoides: sin basal-bolo.
  await c.casilla('soloCort', true);
  assert.doesNotMatch(await c.texto('verdict'), /Basal 16/i);
  assert.match(await c.texto('resultText'), /añadir 4–8 UI de rápida/);
  await c.casilla('soloCort', false); await c.opcion('ctR', '');
  // IV: 240 mg/dl, pauta 1, 50 UI en 500 ml → 3 UI/h = 30 ml/h.
  await c.opcion('modulo', 'iv');
  await c.escribir('ivGluc', 240); await c.elegir('ivDil', '50/500');
  assert.match(await c.texto('verdict'), /3 UI\/h 30 ml\/h/i);
  await c.escribir('tr24', 40);
  assert.match(await c.texto('verdict'), /Basal SC 20 UI/i);
  // Cambio: NPH 40 UI → glargina U100 32 UI.
  await c.opcion('modulo', 'conversion');
  await c.elegir('cvOrigen', 'nph'); await c.elegir('cvDestino', 'g100'); await c.escribir('cvDosis', 40);
  assert.match(await c.texto('verdict'), /32 UI/i);
  // Alta: HbA1c 8 % y basal 20 UI → 10 UI.
  await c.opcion('modulo', 'alta');
  await c.escribir('alA1c', 8); await c.escribir('alBasal', 20);
  assert.match(await c.texto('verdict'), /Basal al alta 10 UI/i);
  // Instrucciones para el paciente: dosis y hora, ajuste de la lenta y de la rápida.
  await c.opcion('alPrevio', 'insulina'); await c.escribir('alPrandial', 15);
  const t = await c.texto('report');
  assert.match(t, /Insulina glargina U100 \(lenta\): 16 unidades por la noche/);
  assert.match(t, /\(rápida\): 4 unidades antes del desayuno/);
  assert.match(t, /AJUSTE DE LA INSULINA LENTA/); assert.match(t, /AJUSTE DE LA INSULINA RÁPIDA/);
}));
