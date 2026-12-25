// Partes comunes de los dos catálogos del lector de fotos (catalogo.js y no_financiados.js):
// separar nombre, dosis y forma, quitar las sales y el laboratorio de los genéricos.
'use strict';
const sin = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
const SALES = /\b(?:HIDROCLORURO|DIHIDROCLORURO|CLORHIDRATO|FUMARATO|HEMIFUMARATO|SODIC[OA]|SODIO|DISODICO|POTASIC[OA]|POTASIO|CALCIC[OA]|CALCIO|MAGNESIC[OA]|MAGNESIO|TRIHIDRATO|DIHIDRATO|MONOHIDRATO|HEMIHIDRATO|HEXAHIDRATO|SESQUIHIDRATO|PENTAHIDRATO|BESILATO|MESILATO|MALEATO|TARTRATO|HEMITARTRATO|SUCCINATO|ACETATO|FOSFATO|SULFATO|HIDROGENOSULFATO|HIDROGENOFUMARATO|BROMURO|HIDROBROMURO|MEDOXOMILO|CILEXETILO|OXALATO|XINAFOATO|DIPROPIONATO|PROPIONATO|FUROATO|TRIFENATATO|PALMITATO|DECANOATO|VALERATO|CITRATO|NITRATO|TOSILATO|LISINA|ARGININA|ERBUMINA|TERBUTILAMINA|HEMICALCICA|CLORURO|AXETILO|PIVOXILO|ETEXILATO|PROPANODIOL|ANHIDR[OA])\b/g;
const principio = (p) => { let x = sin(p).replace(/\s+/g, ' '); const y = x.replace(SALES, ' ').replace(/\s+/g, ' ').trim(); x = y.length > 3 ? y : x; const a = x.match(/^(.+) ACIDO$/); return a ? 'ACIDO ' + a[1] : x; };

const U = '(?:MG|G|MCG|UG|µG|MICROGRAMOS?|MILIGRAMOS?|GRAMOS?|U\\.?I\\.?|UNIDADES|MUI|U|MEQ|MMOL|ML|%)';
const N = '\\d+(?:[.,]\\d+)*';
const DOSIS = new RegExp(`${N}\\s*${U}?(?:\\s*(?:/|\\+)\\s*(?:${N}\\s*)?${U}?(?![A-Z]))*(?![A-Z])`);
const FORMAS = [[/COMPRIMIDO|\bCOMP?\b|GRAGEA/, 'comprimidos'], [/CAPSULA|\bCAPS?\b/, 'cápsulas'], [/SOBRE/, 'sobres'], [/PARCHE/, 'parches'], [/COLIRIO|OFTALM/, 'colirio'], [/INHAL|AEROSOL/, 'inhalador'], [/NASAL/, 'nasal'], [/CREMA|POMADA|GEL\b|UNGUENTO|CUTANE/, 'tópico'], [/PLUMA|JERINGA|INYECT|VIAL|AMPOLLA|PERFUSION/, 'inyectable'], [/GOTAS/, 'gotas'], [/JARABE|SOLUCION ORAL|SUSPENSION ORAL|SUSP ORAL|SOL ORAL/, 'solución oral'], [/SUPOSITORIO/, 'supositorios']];
const PALABRA_FORMA = /\b(?:COMPRIMIDOS?|COMP|CAPSULAS?|CAPS|SOLUCION|SUSPENSION|POLVO|COLIRIO|CREMA|POMADA|GEL|PARCHES?|SOBRES?|JARABE|INYECTABLE|GRANULADO|SUPOSITORIOS?|AMPOLLAS?|VIAL(?:ES)?|GOTAS|EFG|AEROSOL)\b.*$/;

/** Nombre del registro → nombre sin dosis ni forma, dosis y forma. */
function partir(nombreCompleto) {
  const nom = sin(nombreCompleto), d = nom.match(DOSIS), antes = d && d.index > 2 ? nom.slice(0, d.index) : nom.replace(PALABRA_FORMA, '');
  const nombre = antes.replace(PALABRA_FORMA, '').replace(/[,.\-(]+\s*$/, '').trim();
  const dosis = d && /[A-Z%]/.test(d[0]) ? d[0].replace(/,/g, '.').replace(/\b(\d+)\.(\d{3})\.(\d{3})\b/, '$1$2$3').replace(/MICROGRAMOS?|\bUG\b|µG/g, 'MCG').replace(/MILIGRAMOS?/g, 'MG').replace(/GRAMOS?/g, 'G').replace(/U\.I\.?|UNIDADES/g, 'UI').replace(/\s*([/+])\s*/g, '/').replace(/(\d)\s*([A-Z%])/g, '$1 $2').replace(/[/\s]+$/, '').trim() : '';
  const forma = (FORMAS.find(([r]) => r.test(nom.slice(antes.length))) || FORMAS.find(([r]) => r.test(nom)) || [0, ''])[1];
  return { nombre, dosis, forma };
}

const NO_LAB = /^(?:PLUS|FORTE|RETARD|FLAS|FLASH|DUO|COMP|INFANTIL|ADULTOS|PEDIATRICO|NASAL|ORAL|RAPID|ACIDO|CARDIO|SEMANAL|DIARIO|MENSUAL|CRONO|DEPOT|MITE|COMPLEX|B12|HCTZ|HIDROCLOROTIAZIDA|AMLODIPINO|TOPICO|DE|Y|CON|LA|IV|IM|SC)$/;
/** Une las presentaciones iguales y devuelve las líneas «nombre|dosis|forma|principios|códigos» (códigos en diferencias, base 36).
 *  `todos`: productos con los que se decide qué palabras son laboratorios (acompañan a muchos principios activos distintos). */
function compactar(productos, todos = productos) {
  const conPA = new Map();
  for (const p of todos) for (const w of p.nombre.split(/[\s/]+/)) { if (!conPA.has(w)) conPA.set(w, new Set()); conPA.get(w).add(p.pas.join('+')); }
  const esLab = (w) => conPA.get(w)?.size >= 8 && !NO_LAB.test(w);
  const paTexto = new Set(todos.flatMap((p) => p.pas).flatMap((x) => x.split(/[\s-]+/)).filter((w) => w.length > 4));
  const mapa = new Map();
  for (const p of productos) {
    const w = p.nombre.split(' '), generico = w[0].split('/').some((x) => paTexto.has(x)) || (w[0] === 'ACIDO' && paTexto.has(w[1]));
    let nombre = p.nombre;
    if (generico) { const q = w.filter((x, i) => i === 0 || !esLab(x)); nombre = q.join(' '); }
    if (!nombre || /^\d/.test(nombre) || !p.pas.length || /EXTRACTO ALERG/.test(p.pas[0])) continue;
    const k = [nombre, p.dosis, p.forma, p.pas.join('+')].join('|');
    if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(p.cn);
  }
  return [...mapa].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, c]) => {
    let q = 0; const cn = [...new Set(c)].sort((a, b) => a - b).map((x) => { const d = (x - q).toString(36); q = x; return d; }).join(',');
    return k + '|' + cn;
  });
}

module.exports = { sin, principio, partir, compactar };
