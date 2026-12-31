/* Estudios genéticos: solo el resultado; sin guías, interpretación ni metodología (Javier, 31/12/2026). Textos inventados. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {cargar} = require('./analiticas/lector.js');
const L = cargar();
const leer = (t, profile = 'completo') => { const p = L.parse(t); return {p, texto: L.format(p, {...L.defaults, profile}).output}; };
const gen = (t) => [...leer(t).p.items].filter((e) => e.section === 'genetica').map((e) => e.raw ? e.short + ': ' + e.raw : e.short);

const HFE = `GENÉTICA MOLECULAR
Estudio de hemocromatosis hereditaria (gen HFE)
Mutación C282Y: Heterocigoto
Mutación H63D: No detectada
Interpretación: El genotipo encontrado no se asocia a hemocromatosis. Los portadores tienen un riesgo bajo
de sobrecarga férrica y la mutación C282Y en heterocigosis
no requiere seguimiento.
Según las guías EASL 2022 se recomienda determinar ferritina e índice de saturación de transferrina.
Metodología: PCR a tiempo real con sondas TaqMan. Sensibilidad analítica del 99 %.
Se recomienda consejo genético a los familiares de primer grado.`;
const HFE_OK = ['Mutación C282Y: heterocigoto', 'Mutación H63D: no detectada'];

test('Genética: solo el resultado, vaya detrás del apartado que vaya', () => {
  for (const antes of ['', 'PROTEINOGRAMA\nInterpretación del proteinograma: Sin alteraciones evidentes\n', 'Frotis de sangre periférica: Serie roja normal\n', 'SEROLOGÍA\nVIH: Negativo\n', 'MICROBIOLOGÍA\nUrocultivo: Negativo\n', 'BIOQUÍMICA\nPotasio 4,1 mmol/L (3,5 - 5)\n']) {
    const {p, texto} = leer(antes + HFE + '\nHORMONAS\nTSH 2,1 mUI/L (0,4 - 4)');
    assert.deepEqual(gen(antes + HFE), HFE_OK, antes);
    assert.doesNotMatch(texto, /gu[ií]as|riesgo|TaqMan|consejo|ferritina|interpretaci/i, antes);
    assert.match(texto, /TSH 2,1 mUI\/L/, antes);
    assert.equal(p.unrecognized.length, 0, antes);
  }
  assert.match(leer(HFE, 'alterados').texto, /- Genética:\n {4}• Mutación C282Y: heterocigoto\n {4}• Mutación H63D: no detectada$/);
});

test('Genética: trombofilia, JAK2, HLA y panel', () => {
  assert.deepEqual(gen('ESTUDIO DE TROMBOFILIA\nFactor V Leiden (G1691A)   Heterocigoto\nProtrombina G20210A   No mutado\nComentario: La presencia de factor V Leiden aumenta 3-5 veces el riesgo de trombosis venosa.\nLas guías de la ACMG no recomiendan el estudio de MTHFR.'),
    ['Factor V Leiden (G1691A): heterocigoto', 'Protrombina G20210A: no mutado']);
  assert.deepEqual(gen('BIOLOGÍA MOLECULAR\nJAK2 V617F: Positivo\nCarga alélica 23,5 %\nLa mutación V617F de JAK2 se detecta en el 95 % de las policitemias vera según la OMS 2022.'), ['JAK2 V617F: positivo', 'Carga alélica 23,5 %']);
  assert.deepEqual(gen('HLA-B27: Positivo\nLa presencia de HLA-B27 se asocia a espondilitis anquilosante.'), ['HLA-B27: positivo']);
  const panel = 'ESTUDIO GENÉTICO\nGen MYBPC3\nVariante c.1504C>T (p.Arg502Trp), heterocigosis\nClasificación: Patogénica\nInterpretación de resultados\nLas variantes se clasifican según los criterios de la ACMG.\nUna variante patogénica explica la enfermedad del paciente.\nResultado: Se detecta una variante patogénica en MYBPC3. Se recomienda estudio familiar.\nBibliografía: Richards S, et al. Genet Med 2015;17:405-24.';
  assert.deepEqual(gen(panel), ['Gen MYBPC3', 'Variante c.1504C>T (p.Arg502Trp): heterocigosis', 'Clasificación: patogénica', 'Resultado: se detecta una variante patogénica en MYBPC3']);
});

test('Genética: copia del visor, con nombre y resultado en líneas distintas', () => {
  assert.deepEqual(gen('GENÉTICA\n\nFactor V Leiden   \n\n  \n\nHeterocigoto \n\n \n\nMutación G20210A de la protrombina\n\n* \n\nNo mutado\n\nSegún las guías, se recomienda valorar el riesgo trombótico.\n'),
    ['Factor V Leiden: heterocigoto', 'Mutación G20210A de la protrombina: no mutado']);
});

test('Genética: si no se encuentra el resultado, se avisa', () => {
  const {p, texto} = leer('ESTUDIO GENÉTICO\nInterpretación: consulte las guías de la ACMG para valorar el hallazgo.');
  assert.equal(p.unrecognized[0].line, 'Estudio genético');
  assert.doesNotMatch(texto, /ACMG/);
});

test('Genética: no se lleva otras pruebas ni los genes de microbiología', () => {
  const {p} = leer('COAGULACIÓN\nFactor V Leiden: No mutado\nTiempo de protrombina 12,1 s (9 - 13)\nAntitrombina 95 % (80 - 120)\nSEROLOGÍA\nVIH: Negativo\nVHC: Negativo');
  const claves = [...p.items].map((e) => e.section);
  assert.equal(claves.filter((s) => s === 'genetica').length, 1);
  assert.equal(claves.filter((s) => s === 'serologias').length, 2);
  assert.ok([...p.items].some((e) => e.key === 'tp'));
  for (const t of ['BIOLOGÍA MOLECULAR\nPCR SARS-CoV-2: Negativo', 'MICROBIOLOGÍA\nGen mecA: Detectado', 'Mycobacterium tuberculosis: Detectado\nMutación rpoB: No detectada', 'Factor V 85 % (70 - 120)', 'Actividad de protrombina 85 % (70 - 120)'])
    assert.deepEqual(gen(t), [], t);
});
