/* Comentarios del laboratorio que justifican no hacer una prueba: no se transcriben (Javier, 31/12/2026).
 * Textos inventados. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {cargar} = require('./analiticas/lector.js');
const L = cargar();
const leer = (t) => { const p = L.parse(t); return {p, texto: L.format(p, {...L.defaults, profile: 'completo'}).output}; };

const RECHAZOS = [
  'No se realiza proteinograma por no cumplir los criterios de indicación. Se recomienda repetir en 6 meses si persiste la sospecha clínica.',
  'Prueba rechazada: proteinograma previo normal hace menos de 1 año.\nNo se considera indicada la repetición según el protocolo\nde adecuación de la demanda del laboratorio.',
  'No se considera justificada la realización del proteinograma con la información clínica\naportada. Si precisa esta prueba, contacte con el laboratorio.',
  'Petición no adecuada. Proteínas totales y albúmina normales, sin sospecha de gammapatía monoclonal.',
  'Se desestima la solicitud por tener un proteinograma normal en los últimos 12 meses',
  'Existe un resultado previo sin componente monoclonal de fecha 12/03/2026, por lo que no se repite la determinación.',
  'Paciente con proteinograma normal previo. No está indicado repetirlo.',
  'Determinación no realizada por criterios de adecuación\nintervalo mínimo de repetición 1 año',
  'No se considera indicada la prueba.\n\nSi precisa el estudio, contacte con el laboratorio.',
];
const DONDE = {
  'interpretación': 'PROTEINOGRAMA\nInterpretación del proteinograma: ', 'título': 'PROTEINOGRAMA\nProteinograma: ', 'suelto': 'PROTEINOGRAMA\nProteinograma\n',
  'comentario': 'PROTEINOGRAMA\nComentario: ', 'visor': 'PROTEINOGRAMA\n\nInterpretación del proteinograma   \n\n  \n\n',
  'inmunofijación': 'Inmunofijación en suero: ', 'componente': 'Componente monoclonal: ', 'frotis': 'Frotis de sangre periférica: ', 'ANA': 'ANA ', 'hormonas': 'T4 libre: ',
};
const ANTES = 'BIOQUÍMICA\nGlucosa 90 mg/dL (70 - 110)\nPotasio 4,1 mmol/L (3,5 - 5)\n', DETRAS = '\nTSH 2,1 mUI/L (0,4 - 4)';
for (const [donde, delante] of Object.entries(DONDE)) test('Comentario de rechazo fuera del informe: ' + donde, () => {
  for (const r of RECHAZOS) {
    const {p, texto} = leer(ANTES + delante + r + DETRAS);
    assert.deepEqual([...p.items].map((e) => e.key).sort(), ['glucosa', 'potasio', 'tsh'], r);
    assert.equal(Object.values(p.texts).filter(Boolean).join(), '', r);
    assert.equal([...p.unrecognized].map((u) => u.line).join(), '', r);
    assert.doesNotMatch(texto, /proteinograma|frotis|monoclonal|indicad|repe/i, r);
  }
});

test('Rechazo: los hallazgos y valores del mismo comentario se conservan', () => {
  const prot = (t) => leer('PROTEINOGRAMA\nInterpretación del proteinograma: ' + t).texto;
  assert.equal(prot('Hipergammaglobulinemia policlonal. No se realiza inmunofijación.'), '- Proteinograma: Hipergammaglobulinemia policlonal.');
  assert.equal(prot('Componente monoclonal IgG kappa ya conocido, no se considera necesario repetir la inmunofijación.'), '- Proteinograma: Componente monoclonal IgG kappa ya conocido.');
  assert.equal(prot('No se considera indicada la inmunofijación. Se observa hipogammaglobulinemia.'), '- Proteinograma: Se observa hipogammaglobulinemia.');
  assert.equal(prot('Banda monoclonal IgG kappa similar a la previa. No se realiza inmunofijación.'), '- Proteinograma: Banda monoclonal IgG kappa similar a la previa.');
  const {texto} = leer('PROTEINOGRAMA\nProteinograma: No se considera indicada la inmunofijación.\nAlbúmina 52,1 % (55,8 - 66,1)\nGamma globulina 23,0 % (11,1 - 18,8)');
  assert.match(texto, /Proteinograma: albúmina 52,1 %, gamma 23,0 %/);
});

test('Rechazo: lo que no lo es queda igual', () => {
  for (const t of ['No se observa componente monoclonal.', 'Sin alteraciones evidentes', 'Posible componente monoclonal, se recomienda inmunofijación', 'Banda monoclonal IgG kappa similar a la previa. Se recomienda control en 6 meses.'])
    assert.ok(leer('PROTEINOGRAMA\nInterpretación del proteinograma: ' + t).texto.includes(t.replace(/\.$/, '')), t);
});
