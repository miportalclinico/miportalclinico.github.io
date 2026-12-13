'use strict';
// Reglas de CRITERIOS_VADEMECUM.md sobre lo que se ve en cada ficha
// (notas editoriales, fuentes en el texto clínico, formato posológico, «½», copias...).
// Los fallos que ya existían están en vademecum/pendientes.json; la prueba solo falla
// con fallos NUEVOS. Lista completa: `node vademecum/revisar.js`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { con } = require('./ayudas');
const { recorrer, comparar, leerPendientes } = require('./vademecum/revisar');

test('Vademécum: ninguna ficha incumple los criterios más allá de los pendientes conocidos', async (t) => {
  await con('vademecum_clinico.html', async (c) => {
    const res = await recorrer(c.page);
    const { nuevos, resueltos } = comparar(res, leerPendientes());
    if (resueltos.length) t.diagnostic('Ya corregidos (quitar con `node vademecum/revisar.js --actualizar`): ' + resueltos.join(', '));
    assert.deepEqual(nuevos, [], 'Fallos nuevos de criterios:\n' + nuevos.join('\n'));
  });
});
