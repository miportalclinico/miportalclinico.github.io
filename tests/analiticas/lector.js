/* Carga el lector de analíticas (editor_analiticas.js) en Node, sin navegador,
 * y describe lo que ha leído de un texto en un formato fácil de revisar. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', '..');

function cargar() {
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  for (const f of ['laboratorio_catalogo_datos.js', 'editor_analiticas.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename: f});
  }
  return ctx.LabEditor;
}

const ESTADO = {high: 'alto', low: 'bajo', normal: 'normal'};

// Devuelve el texto que se compara con el archivo .esperado.txt de cada caso.
function describir(L, texto) {
  const p = L.parse(texto);
  const f = L.format(p, {...L.defaults});
  const out = ['# Informe'];
  out.push(p.personal ? '(bloqueado: datos identificativos)' : (f.output || '(vacío)'));
  out.push('', '# Valores leídos');
  for (const e of p.items) {
    const partes = [e.key + ' = ' + e.raw];
    if (e.unit) partes.push(e.unit);
    if (e.range) partes.push('[' + e.range.low + '-' + e.range.high + ']');
    else if (e.limit) partes.push('[' + e.limit + ']');
    if (e.abnormal) partes.push('(' + (ESTADO[e.abnormal] || e.abnormal) + ')');
    if (e.review) partes.push('{revisar: ' + e.review + '}');
    out.push(partes.join(' '));
  }
  for (const c of p.cultures) {
    out.push('cultivo ' + c.name + ' = ' + (c.status || '?') + (c.organism ? ' ' + c.organism : ''));
  }
  if (p.unrecognized.length) {
    out.push('', '# No reconocidas');
    for (const u of p.unrecognized) out.push(u.line + '  {' + u.reason + '}');
  }
  return out.join('\n').trim() + '\n';
}

module.exports = {cargar, describir};

// Uso: node tests/analiticas/lector.js tests/analiticas/casos/ejemplo.txt
if (require.main === module) {
  const L = cargar();
  for (const f of process.argv.slice(2)) {
    process.stdout.write((process.argv.length > 3 ? '== ' + f + '\n' : '') + describir(L, fs.readFileSync(f, 'utf8')));
  }
}
