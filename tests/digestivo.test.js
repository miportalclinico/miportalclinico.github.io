// Digestivo y hepatología, alcohol.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');

test('Child-Pugh: puntuación y clase', () => con('child_pugh.html', async (c) => {
  // Pugh 1973: bilirrubina 2,5 (2) + albúmina 3,0 (2) + INR 1,5 (1) + ascitis leve (2) + sin encefalopatía (1) = 8 → clase B.
  await c.escribir('bil', '2.5'); await c.escribir('alb', '3.0'); await c.escribir('inr', '1.5');
  await c.elegir('asc', 2); await c.elegir('enc', 1);
  assert.equal(await c.texto('result'), '8/15');
  assert.match(await c.texto('meaningBox'), /Child-Pugh B/);
  // Todo normal = 5 → clase A.
  await c.escribir('bil', '1'); await c.escribir('alb', '4'); await c.escribir('inr', '1'); await c.elegir('asc', 1);
  assert.equal(await c.texto('result'), '5/15');
  assert.match(await c.texto('meaningBox'), /Child-Pugh A/);
}));

test('MELD clásico (UNOS)', () => con('meld.html', async (c) => {
  // MELD = 3,78·ln(bil) + 11,2·ln(INR) + 9,57·ln(Cr) + 6,43 (Kamath 2001; UNOS).
  // Bil 2, INR 1,5, Cr 1,2 → 15,3 → 15.
  await c.escribir('bil', 2); await c.escribir('creat', '1.2'); await c.escribir('inr', '1.5');
  assert.equal(await c.texto('result'), '15');
  // Valores <1 se redondean a 1 y diálisis cuenta como Cr 4: bil 1, INR 1, diálisis → 9,57·ln4 + 6,43 = 19,7 → 20.
  await c.escribir('bil', '0.5'); await c.escribir('inr', '0.9'); await c.escribir('creat', '0.8'); await c.casilla('dial');
  assert.equal(await c.texto('result'), '20');
}));

test('MELD-Na clásico (UNOS 2016)', () => con('meld_na.html', async (c) => {
  // MELD-Na = MELD + 1,32·(137−Na) − 0,033·MELD·(137−Na), Na acotado a 125–137 (Kim 2008).
  // Bil 2, INR 1,5, Cr 1,2 (MELD 15,3) y Na 130 → 21.
  await c.escribir('bil', 2); await c.escribir('creat', '1.2'); await c.escribir('inr', '1.5'); await c.escribir('na', 130);
  assert.equal(await c.texto('result'), '21');
  // Na 120 se acota a 125: 15,3 + 15,84 − 6,06 = 25,1 → 25.
  await c.escribir('na', 120);
  assert.equal(await c.texto('result'), '25');
}));

test('Ranson no biliar: criterios al ingreso y a las 48 h', () => con('ranson.html', async (c) => {
  // Ranson 1974: edad >55, leucocitos >16 000, glucosa >200, LDH >350, AST >250;
  // 48 h: Hto ↓>10, BUN ↑>5, Ca <8, PaO₂ <60, déficit de bases >4, secuestro >6 L.
  await c.elegir('etiol', 0);
  const v = { age: 60, wbc: 18, glucose: 150, ldh: 400, ast: 100, hct: 5, bun: 6, calcium: '8.5', pao2: 70, base: 2, fluid: 3 };
  for (const [k, x] of Object.entries(v)) await c.escribir(k, x);
  // Positivos: edad, leucocitos, LDH, BUN = 4.
  assert.match(await c.texto('metric'), /^4\b/);
}));

test('Ranson biliar: umbrales distintos', () => con('ranson.html', async (c) => {
  // Ranson 1979 (biliar): edad >70, leucocitos >18 000, glucosa >220, LDH >400, AST >250;
  // 48 h: Hto ↓>10, BUN ↑>2, Ca <8, déficit de bases >5, secuestro >4 L.
  await c.elegir('etiol', 1);
  const v = { age: 60, wbc: 18, glucose: 150, ldh: 400, ast: 100, hct: 5, bun: 6, calcium: '8.5', base: 2, fluid: 5 };
  for (const [k, x] of Object.entries(v)) await c.escribir(k, x);
  // Mismos valores: solo BUN (>2) y secuestro (>4) → 2.
  assert.match(await c.texto('metric'), /^2\b/);
}));

test('CIWA-Ar: suma de los 10 ítems', () => con('ciwa_ar.html', async (c) => {
  // Sullivan 1989: 0–67; <8–10 leve, 8–15 moderada, >15 grave.
  for (let i = 0; i < 10; i++) await c.elegir('c' + i, 0);
  await c.elegir('c0', 3); await c.elegir('c1', 4); await c.elegir('c3', 4); await c.elegir('c8', 1);
  assert.match(await c.texto('metric'), /^12\b/);
  await c.elegir('c2', 7);
  assert.match(await c.texto('metric'), /^19\b/);
}));

test('AUDIT-C: suma y umbral', () => con('audit_c.html', async (c) => {
  // Bush 1998: 0–12; positivo ≥4 en hombres, ≥3 en mujeres.
  await c.elegir('a0', 2); await c.elegir('a1', 1); await c.elegir('a2', 0);
  await c.elegir('cut', 4);
  assert.match(await c.texto('metric'), /^3\b/);
  assert.match(await c.texto('meaning'), /^Por debajo del umbral/);
  await c.elegir('cut', 3);
  assert.match(await c.texto('meaning'), /^Cribado positivo/);
}));

test('FIB-4', () => con('fib4.html', async (c) => {
  // Sterling 2006: edad × AST / (plaquetas × √ALT). 50 × 40 / (200 × 6) = 1,67.
  await c.escribir('age', 50); await c.escribir('ast', 40); await c.escribir('alt', 36); await c.escribir('plt', 200);
  assert.match(await c.texto('score'), /^1[,.]67\b/);
  // 60 × 80 / (100 × √49=7) = 6,86 → alto riesgo (>2,67).
  await c.escribir('age', 60); await c.escribir('ast', 80); await c.escribir('alt', 49); await c.escribir('plt', 100);
  assert.match(await c.texto('score'), /^6[,.]86\b/);
  assert.match(await c.texto('resultTitle'), /alto|elevad|avanzad/i);
}));
