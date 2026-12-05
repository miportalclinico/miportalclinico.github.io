// Lista de archivos que el service worker (sw.js) guarda en el móvil u ordenador
// para que el portal funcione sin conexión.
//
// Uso:  node tests/lista_offline.js      → reescribe la lista dentro de sw.js
//
// La lista se calcula sola: todas las páginas .html de la carpeta principal y
// todo lo que esas páginas cargan (scripts, estilos, imágenes), tal como lo
// enlazan (con su ?v=NN). Quedan fuera los documentos PDF y el lector de PDF
// (muy pesados): se guardan solo cuando se abren con conexión.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..');
const SW = path.join(RAIZ, 'sw.js');
const EXCLUIR = [/^documentos\//, /^vendor\//, /^historial\//, /^tests\//, /^pdf\.(worker\.)?compat\.js$/, /\.pdf$/i, /\.txt$/i, /\.md$/i];
const INICIO = '/*LISTA*/';
const FIN = '/*FIN LISTA*/';

function local(ref) {
  if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) return null;
  const limpio = ref.split('#')[0].replace(/^\.\//, '');
  if (!limpio || limpio.startsWith('/') || limpio.includes('..')) return null;
  const archivo = decodeURIComponent(limpio.split('?')[0]);
  if (!archivo || EXCLUIR.some((r) => r.test(archivo))) return null;
  if (!fs.existsSync(path.join(RAIZ, archivo)) || fs.statSync(path.join(RAIZ, archivo)).isDirectory()) return null;
  // Las páginas se guardan sin parámetros (el service worker las busca así).
  return archivo.endsWith('.html') ? archivo : limpio;
}

function generar() {
  const lista = new Set();
  // Iconos de la aplicación instalada (los pide el sistema, no las páginas).
  for (const i of JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.webmanifest'), 'utf8')).icons || []) {
    const l = local(i.src);
    if (l) lista.add(l);
  }
  const paginas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html') && !EXCLUIR.some((r) => r.test(f))).sort();
  const pendientes = [...paginas];
  const vistos = new Set();
  while (pendientes.length) {
    const f = pendientes.shift();
    if (vistos.has(f)) continue;
    vistos.add(f);
    lista.add(f);
    const archivo = path.join(RAIZ, f.split('?')[0]);
    const texto = fs.readFileSync(archivo, 'utf8');
    const refs = [];
    if (archivo.endsWith('.html')) {
      for (const m of texto.matchAll(/\s(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.push(m[1]);
    }
    if (archivo.endsWith('.html') || archivo.endsWith('.css')) {
      for (const m of texto.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
        // En una hoja de estilos dentro de css/, las rutas son relativas a esa carpeta.
        const base = path.posix.dirname(f.split('?')[0]);
        refs.push(base === '.' || m[1].includes(':') ? m[1] : path.posix.join(base, m[1]));
      }
    }
    for (const r of refs) {
      const l = local(r);
      if (!l) continue;
      if (l.endsWith('.html') || l.split('?')[0].endsWith('.css')) pendientes.push(l);
      else lista.add(l);
    }
  }
  return [...lista].sort();
}

function listaEnSw() {
  const t = fs.readFileSync(SW, 'utf8');
  const i = t.indexOf(INICIO), j = t.indexOf(FIN);
  if (i < 0 || j < 0) throw new Error('sw.js no tiene las marcas de la lista');
  return JSON.parse(t.slice(i + INICIO.length, j));
}

function escribir() {
  const t = fs.readFileSync(SW, 'utf8');
  const i = t.indexOf(INICIO), j = t.indexOf(FIN);
  if (i < 0 || j < 0) throw new Error('sw.js no tiene las marcas de la lista');
  const lista = generar();
  fs.writeFileSync(SW, t.slice(0, i + INICIO.length) + JSON.stringify(lista) + t.slice(j));
  return lista;
}

if (require.main === module) {
  const l = escribir();
  console.log(`sw.js actualizado: ${l.length} archivos para uso sin conexión.`);
}

module.exports = { generar, listaEnSw };
