// Pautas de insulina en planta: cálculos (sin navegador) y página.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require(path.join(__dirname, '..', 'pautas_insulina.js'));
const { con } = require('./ayudas');

test('Insulina · inicio en planta según SEMI 2023', () => {
  // ≥2 antidiabéticos, 65 años, glucemia 220, HbA1c 8 → escalón 2: iDPP4 + basal 0,2 UI/kg (80 kg → 16 UI).
  let r = P.inicio({ peso: 80, edad: 65, fg: 60, glucemia: 220, hba1c: 8, previo: 'ado2', ingesta: 'oral' });
  assert.equal(r.esquema, 'dpp4basal'); assert.equal(r.basal, 16); assert.equal(r.prandial, 0);
  assert.match(r.dpp4, /sitagliptina 100 mg/);
  // Edad >70: 0,15 UI/kg (nota ** de SEMI) → 12 UI; FG 40 → sitagliptina 50 mg.
  r = P.inicio({ peso: 80, edad: 72, fg: 40, glucemia: 220, hba1c: 8, previo: 'ado2', ingesta: 'oral' });
  assert.equal(r.basal, 12); assert.match(r.dpp4, /sitagliptina 50 mg/);
  // Glucemia >250 excluye iDPP4 → basal-bolo 0,4 UI/kg × 80 = 32 UI: 16 basal + 5-5-5.
  r = P.inicio({ peso: 80, edad: 60, glucemia: 300, previo: 'ado1', ingesta: 'oral' });
  assert.equal(r.esquema, 'basalbolo'); assert.equal(r.basal, 16); assert.equal(r.prandial, 5);
  // FG <30: −25 % (acordado con Javier) → 24 UI: 12 basal + 4-4-4.
  r = P.inicio({ peso: 80, edad: 60, fg: 25, glucemia: 300, previo: 'ado1', ingesta: 'oral' });
  assert.equal(r.basal, 12); assert.equal(r.prandial, 4);
  // Insulina previa >0,6 UI/kg/día (60 UI en 80 kg): su dosis habitual, 30 basal + 10-10-10, sin reducción.
  r = P.inicio({ peso: 80, previo: 'insulina', dosisPrevia: 60, glucemia: 200, ingesta: 'oral' });
  assert.equal(r.basal, 30); assert.equal(r.prandial, 10);
  // Dieta absoluta en basal-bolo: solo la basal (50 %).
  r = P.inicio({ peso: 80, glucemia: 300, previo: 'ado1', ingesta: 'absoluta' });
  assert.equal(r.basal, 16); assert.equal(r.prandial, 0);
  // Frágil con 1 antidiabético y glucemia <180 → escalón 1: iDPP4 + corrección, sin insulina.
  r = P.inicio({ peso: 60, edad: 80, glucemia: 160, hba1c: 6.8, previo: 'ado1', fragil: true, ingesta: 'oral' });
  assert.equal(r.esquema, 'dpp4'); assert.equal(r.dtd, 0);
  // Con corticoides el iDPP4 no está indicado: basal sola.
  r = P.inicio({ peso: 60, edad: 80, glucemia: 160, hba1c: 6.8, previo: 'ado1', fragil: true, ingesta: 'oral', corticoides: true });
  assert.equal(r.esquema, 'basal');
  // Cirrosis (contraindicación de iDPP4) → basal sola; DM1 → basal-bolo.
  r = P.inicio({ peso: 60, glucemia: 160, previo: 'ado1', ingesta: 'oral', contraDpp4: 'cirrosis hepática' });
  assert.equal(r.esquema, 'basal'); assert.match(r.notas.join(' '), /cirrosis hepática/);
  r = P.inicio({ peso: 60, glucemia: 160, previo: 'ado1', ingesta: 'oral', dm1: true });
  assert.equal(r.esquema, 'basalbolo');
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
  // Inicio: glucemia 300 → basal-bolo 0,4 UI/kg × 80 kg: basal 16 UI y 5 UI por comida.
  await c.opcion('modulo', 'inicio');
  await c.escribir('peso', 80); await c.opcion('edadR', '60'); await c.opcion('glucR', '300');
  assert.match(await c.texto('report'), /edad <70 años, glucemia al ingreso >250 mg\/dl/);
  assert.match(await c.texto('verdict'), /Insulina basal 16 UI/i);
  assert.match(await c.texto('objetivo'), /ayunas <140 mg\/dl · a lo largo del día 140–180 mg\/dl/);
  assert.match(await c.texto('verdict'), /Prandial 5 UI/i);
  assert.match(await c.texto('report'), /Insulina basal 16 UI una vez al día/);
  // Pauta para la hoja de tratamiento: dosis fijas + controles + escala de corrección (columna <40 UI/día).
  assert.match(await c.texto('orden'), /Insulina glargina U100 16 UI s\.c\./);
  assert.match(await c.texto('orden'), /Insulina aspart 5-5-5 UI s\.c\. antes de desayuno, comida y cena/);
  assert.match(await c.texto('orden'), /Glucemia capilar antes de desayuno, comida y cena/);
  assert.match(await c.texto('orden'), /251–300 mg\/dl: \+3 UI/);
  await c.elegir('controles', '8h'); await c.elegir('insRapida', 'lispro');
  assert.match(await c.texto('orden'), /Glucemia capilar cada 8 horas/);
  assert.match(await c.texto('orden'), /Pauta de corrección con insulina lispro/);
  // Contraindicación marcada una a una: aparece en el detalle.
  await c.opcion('glucR', '130'); await c.casilla('exCirrosis', true);
  assert.match(await c.texto('resultText'), /iDPP4 no indicado: cirrosis hepática/);
  await c.casilla('exCirrosis', false); await c.opcion('glucR', '300');
  // Titulación de la basal a las 48 h: ayunas 180–200 → +4 sobre 16 = 20 UI.
  await c.opcion('ajR', '4');
  assert.match(await c.texto('verdict'), /Basal a las 48 h 20 UI/i);
  await c.opcion('ajR', '-6');
  assert.match(await c.texto('verdict'), /Basal a las 48 h 10 UI/i);
  await c.opcion('ajR', '');
  // Corticoides, al marcar «Toma corticoides»: prednisona 30 mg con 80 kg → NPH 24 UI.
  await c.casilla('corticoides', true);
  await c.escribir('ctDosis', 30);
  assert.match(await c.texto('verdict'), /NPH\/NPL 24 UI/i);
  // Ayunas <140 con posprandial ≥200 → solo prandial (0,05–0,1 UI/kg = 4–8 UI en 80 kg).
  await c.opcion('gbR', '120'); await c.opcion('gppR', '250');
  assert.match(await c.texto('verdict'), /Prandial 4–8 UI/i);
  assert.match(await c.texto('report'), /Glucemia en ayunas <140 y posprandial ≥200 mg\/dl/);
  await c.opcion('gbR', ''); await c.opcion('gppR', '');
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

test('Pautas de insulina: pauta rápida', () => con('pautas_insulina.html', async (c) => {
  // Abre en «Pauta rápida». 70 kg, basal-bolo 0,4 UI/kg = 28 UI: 14 basal + 5-5-5.
  await c.escribir('rPeso', 70);
  assert.match(await c.texto('verdict'), /Insulina basal 14 UI/i);
  assert.match(await c.texto('verdict'), /5-5-5 UI/);
  assert.match(await c.texto('orden'), /Insulina aspart 5-5-5 UI s\.c\./);
  // Solo basal y mayor de 70: 0,15 UI/kg = 11 UI; FG 15–29: −25 % → 8 UI.
  await c.opcion('rPauta', 'basal'); await c.casilla('rMayor', true);
  assert.match(await c.texto('verdict'), /Insulina basal 11 UI/i);
  await c.opcion('rFg', '20');
  assert.match(await c.texto('verdict'), /Insulina basal 8 UI/i);
  assert.match(await c.texto('orden'), /70–140 mg\/dl: no administrar/);
}));
