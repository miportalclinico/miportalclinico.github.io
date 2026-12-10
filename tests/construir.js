// Genera los .js publicados a partir del código TypeScript de src/.
//   node tests/construir.js            → reescribe editor_analiticas.js y analizador_tratamientos_captador.js
//   node tests/construir.js --comprobar → falla si el .js no coincide con src/
// El .js generado no se edita a mano: se cambia src/ y se vuelve a generar.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const RAIZ = path.resolve(__dirname, '..');
const OBJETIVOS = [
  {entrada: 'src/analiticas/index.ts', salida: 'editor_analiticas.js',
   cabecera: '/* Editor de analíticas · v59 · GENERADO desde src/analiticas/ con node tests/construir.js: no editar a mano. */'},
  {entrada: 'src/tratamientos/index.ts', salida: 'analizador_tratamientos_captador.js',
   cabecera: '/* Captador de tratamientos · GENERADO desde src/tratamientos/ con node tests/construir.js: no editar a mano. */'},
];

function generar(o) {
  const r = esbuild.buildSync({
    entryPoints: [path.join(RAIZ, o.entrada)], bundle: true, write: false,
    format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none',
    banner: {js: o.cabecera + "\n'use strict';"}, logLevel: 'silent',
  });
  return r.outputFiles[0].text;
}

let distintos = 0;
for (const o of OBJETIVOS) {
  const texto = generar(o);
  const destino = path.join(RAIZ, o.salida);
  if (process.argv.includes('--comprobar')) {
    if (!fs.existsSync(destino) || fs.readFileSync(destino, 'utf8') !== texto) {
      console.error(o.salida + ' no coincide con ' + path.dirname(o.entrada) + '/. Ejecuta: node tests/construir.js');
      distintos++;
    }
  } else {
    fs.writeFileSync(destino, texto);
    console.log('Generado ' + o.salida);
  }
}
module.exports = {generar, OBJETIVOS};
if (distintos) process.exit(1);
