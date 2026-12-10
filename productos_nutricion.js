/* Lógica del vademécum de nutrición enteral (sin DOM, probada desde Node). */
(function (g) {
  'use strict';

  const GRUPOS = {
    polimerica: 'Completas poliméricas',
    peptidica: 'Peptídicas y elementales',
    diabetes: 'Diabetes',
    renal: 'Enfermedad renal',
    hepatica: 'Hepatopatía',
    otras: 'Otras especiales',
    espesante: 'Espesantes',
    modulo: 'Módulos'
  };

  const VIA = { oral: 'Oral', sonda: 'Sonda', ambas: 'Oral y sonda' };

  /* Navegación por botones: primer nivel (modo) y segundo nivel (opción). */
  const MODOS = [
    ['dieta', 'Dieta'],
    ['patologia', 'Patología'],
    ['via', 'Vía de administración'],
    ['producto', 'Producto']
  ];
  const OPCIONES = {
    dieta: [['hphc', 'Hiperproteica - Hipercalórica'], ['hpnc', 'Hiperproteica - Normocalórica'], ['nphc', 'Normoproteica - Hipercalórica'], ['npnc', 'Normoproteica - Normocalórica'], ['hipo', 'Hipocalórica'], ['peptidica', 'Peptídica o elemental'], ['espesante', 'Espesantes'], ['modulo', 'Módulos']],
    patologia: [['diabetes', 'Diabetes o hiperglucemia'], ['renal', 'Enfermedad renal'], ['hepatica', 'Hepatopatía'], ['disfagia', 'Disfagia'], ['malabsorcion', 'Malabsorción'], ['ulceras', 'Úlceras y cicatrización'], ['oncologia', 'Oncología'], ['inmuno', 'Cirugía e inmunonutrición'], ['respiratoria', 'Enfermedad respiratoria']],
    via: [['oral', 'Oral'], ['sonda', 'Sonda']]
  };

  /* Productos de una opción de la navegación. */
  function deOpcion(lista, modo, op) {
    if (modo === 'dieta') {
      if (op === 'peptidica' || op === 'espesante' || op === 'modulo') return lista.filter(p => p.g === op);
      return lista.filter(p => p.dieta === op);
    }
    if (modo === 'patologia') return lista.filter(p => (p.pat || []).includes(op));
    if (modo === 'via') return filtrar(lista, { via: op }).filter(p => p.g !== 'modulo' && p.g !== 'espesante');
    return lista;
  }

  const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const fmt = (n, d = 0) => (n == null || !Number.isFinite(n)) ? '—'
    : n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: d });

  /* Texto en el que se busca: nombre, nombre anterior, laboratorio, categoría y códigos nacionales. */
  function textoBusqueda(p) {
    return sinTildes([p.n, p.antes, p.lab, p.cat].concat(p.p.map(x => x[0] + ' ' + x[1])).join(' '));
  }

  /* Criterios: q (texto), grupo, via ('oral' | 'sonda'), hp, hc, fib (true = con fibra, false = sin fibra), comp (solo con composición). */
  function filtrar(lista, c) {
    c = c || {};
    const palabras = sinTildes(c.q).split(/\s+/).filter(Boolean);
    return lista.filter(p => {
      if (c.grupo && p.g !== c.grupo) return false;
      if (c.via === 'oral' && p.via === 'sonda') return false;
      if (c.via === 'sonda' && p.via === 'oral') return false;
      if (c.hp && p.hp !== 1) return false;
      if (c.hc && p.hc !== 1) return false;
      if (c.fib === true && p.fib !== 1) return false;
      if (c.fib === false && p.fib !== 0) return false;
      if (c.comp && !(p.c && p.c.kcal)) return false;
      if (palabras.length) {
        const t = p._t || (p._t = textoBusqueda(p));
        if (!palabras.every(w => t.includes(w))) return false;
      }
      return true;
    });
  }

  /* Envase líquido más pequeño (ml) entre las presentaciones. */
  function envaseMenor(p) {
    let min = null;
    for (const f of p.f || []) {
      const m = /([\d,]+) ml$/.exec(f);
      if (m) { const v = parseFloat(m[1].replace(',', '.')); if (v >= 100 && (min == null || v < min)) min = v; }
    }
    return min;
  }

  /* Aporte de un envase: kcal y g de proteína. Solo si hay composición por ml. */
  function aporteEnvase(p, ml) {
    if (!p.c || !p.c.kcal || p.c.p == null) return null;
    ml = ml || envaseMenor(p);
    if (!ml) return null;
    return { ml, kcal: Math.round(p.c.kcal * ml), prot: Math.round(p.c.p * ml / 100) };
  }

  function resumenComposicion(p) {
    const c = p.c;
    if (!c || !c.kcal) return c && c.nota ? c.nota : 'Composición: consultar la ficha del fabricante';
    const partes = [fmt(c.kcal, 2) + ' kcal/ml', fmt(c.p, 1) + ' g de proteína/100 ml'];
    if (c.fib != null) partes.push(c.fib > 0 ? 'fibra ' + fmt(c.fib, 1) + ' g/100 ml' : 'sin fibra');
    if (c.osm) partes.push(fmt(c.osm) + ' mOsm/l');
    return partes.join(' · ');
  }

  function textoProducto(p) {
    const l = [p.n + ' (' + p.lab + ') · Financiado por el SNS (visado)', p.cat + ' · ' + VIA[p.via], resumenComposicion(p)];
    const a = aporteEnvase(p);
    if (a) l.push('Cada envase de ' + fmt(a.ml) + ' ml: ' + fmt(a.kcal) + ' kcal y ' + fmt(a.prot) + ' g de proteína');
    l.push('Código nacional: ' + p.p.map(x => x[0] + ' (' + x[1] + ')').join('; '));
    return l.join('\n');
  }

  const API = { GRUPOS, VIA, MODOS, OPCIONES, deOpcion, sinTildes, fmt, filtrar, envaseMenor, aporteEnvase, resumenComposicion, textoProducto };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.ProductosNutricion = API;
})(this);
