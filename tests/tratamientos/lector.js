/* Carga el captador de tratamientos (analizador_tratamientos_core.js) en Node,
 * sin navegador, y describe lo que ha leído de un texto en un formato fácil de revisar. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', '..');
// Igual que la página: catálogo ligero, captador y núcleo (la base de interacciones se carga aparte).
const ARCHIVOS = ['analizador_tratamientos_datos.js', 'analizador_tratamientos_captador.js', 'analizador_tratamientos_core.js', 'analizador_tratamientos_marcas.js', 'desprescripcion.js'];

function contexto() {
  const ctx = vm.createContext({console});
  ctx.window = ctx;
  for (const f of ARCHIVOS) {
    if (!fs.existsSync(path.join(root, f))) continue;
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename: f});
  }
  return ctx;
}
function cargar() { return contexto().TreatmentAnalyzer; }
cargar.contexto = contexto;

const FRANJAS = ['de', 'co', 'me', 'ce', 'no'];

// Devuelve el texto que se compara con el archivo .esperado.txt de cada caso.
function describir(A, texto) {
  const p = A.parse(texto);
  const out = [];
  if (p.blocked) return '(bloqueado: datos identificativos)\n';
  if (p.ignored) out.push('(ignoradas ' + p.ignored + ' líneas con datos del paciente)');
  for (const i of p.items) {
    const partes = [i.kind === 'drug' ? (i.drugKey || '¿' + i.name + '?') : '[' + i.kind + '] ' + i.name];
    if (i.components && i.components.length > 1) partes[0] += ' (' + i.components.join(' + ') + ')';
    partes.push(i.strength || '-', i.dose || '-', i.route || '-', A.getFrequency(i) || '-');
    const f = (i.slotAmounts || []).map((n, k) => n ? FRANJAS[k] + ' ' + n : '').filter(Boolean);
    if (f.length) partes.push('franjas: ' + f.join(', '));
    const d = i.irregular && i.irregular.days;
    if (d && d.length && d.length < 7) partes.push('días: ' + d.map((k) => A.DAYS[k]).join(', '));
    if (i.acute) partes.push('agudo');
    let linea = partes.join(' | ');
    const w = A.warnings(i);
    if (w.length) linea += '\n    {revisar: ' + w.join(' / ') + '}';
    out.push(linea);
  }
  return (out.join('\n') || '(vacío)') + '\n';
}

module.exports = {cargar, describir};

// Uso: node tests/tratamientos/lector.js tests/tratamientos/casos/ejemplo.txt
if (require.main === module) {
  const A = cargar();
  for (const f of process.argv.slice(2)) {
    process.stdout.write('== ' + path.basename(f) + '\n' + describir(A, fs.readFileSync(f, 'utf8')));
  }
}
