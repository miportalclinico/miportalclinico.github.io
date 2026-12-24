/* Espectro de antimicrobianos · Farmacología clínica.
   Dibuja la tabla antimicrobiano × microorganismo con espectro_datos.js (window.ESPECTRO) y toma
   nombre, familia y «cubre / no cubre» de las fichas (antibioticos_datos.js, window.ANTIBIOTICOS).
   Las funciones puras se exportan para tests/espectro.test.js. */
'use strict';
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else { raiz.EspectroMotor = M; if (raiz.document) M.iniciar(raiz.ESPECTRO, raiz.ANTIBIOTICOS || []); }
}(typeof self !== 'undefined' ? self : this, () => {
  const columnas = (tabla) => tabla.grupos.flatMap((g) => g.cols.map((c, i) => ({ id: c[0], etq: c[1], largo: c[2], grupo: g.id, primera: i === 0 })));
  const valores = (fila) => [...fila[0].replace(/ /g, '')].map(Number);
  // Extremos de cada barra: tramo seguido de columnas con cobertura dentro del mismo grupo.
  function tramos(cols, vals) {
    return cols.map((c, i) => {
      if (!vals[i]) return { v: 0 };
      const une = (j) => cols[j] && cols[j].grupo === c.grupo && vals[j] === vals[i];
      return { v: vals[i], ini: !une(i - 1), fin: !une(i + 1) };
    });
  }
  // Filas de una tabla, en el orden de `secciones`. Con microorganismo: solo las activas, primero las que cubren.
  function filas(tabla, fichas, { col = '', texto = '' } = {}) {
    const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const cols = columnas(tabla), i = cols.findIndex((c) => c.id === col), q = norm(texto.trim());
    const r = tabla.secciones.flatMap(([seccion, color, ids]) => ids.map((id) => ({ seccion, color, f: fichas.find((f) => f.id === id) }))).filter((x) => x.f)
      .map(({ seccion, color, f }) => ({ ficha: f, seccion, color, vals: valores(tabla.filas[f.id]), aviso: tabla.filas[f.id][1] || '', matiz: tabla.filas[f.id][2] || '' }))
      .filter((x) => !q || norm(x.ficha.nombre + ' ' + x.ficha.marca + ' ' + x.ficha.familia + ' ' + x.ficha.grupo + ' ' + x.seccion).includes(q));
    return i < 0 ? r : r.filter((x) => x.vals[i]).sort((a, b) => b.vals[i] - a.vals[i]);
  }

  function iniciar(E, D) {
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const DICE = ['No cubre', 'Variable', 'Cubre'];
    const estado = { tabla: 'bacterias', col: '', abierta: '' };
    const tablaDe = (id) => Object.keys(E).find((k) => E[k].filas[id]);

    function selector() {
      const t = E[estado.tabla];
      $('micro').innerHTML = '<option value="">¿Qué cubre a…?</option>' + t.grupos.map((g) => '<optgroup label="' + esc(g.etq) + '">' +
        g.cols.map((c) => '<option value="' + c[0] + '"' + (c[0] === estado.col ? ' selected' : '') + '>' + esc(c[2]) + '</option>').join('') + '</optgroup>').join('');
      document.querySelectorAll('input[name=tabla]').forEach((r) => { r.checked = r.value === estado.tabla; });
    }

    function detalle(x, n) {
      const a = x.ficha, li = (xs) => '<ul>' + xs.map((y) => '<li>' + esc(y) + '</li>').join('') + '</ul>';
      return '<tr class="det" id="det-' + a.id + '"><td colspan="' + n + '"><div class="detC">' + (x.matiz ? '<p class="matiz">' + esc(x.matiz) + '</p>' : '') +
        '<div class="espG"><div class="si"><h2>✓ Cubre</h2>' + li(a.cubre) + '</div><div class="no"><h2>✕ No cubre</h2>' + li(a.noCubre) + '</div></div>' +
        '<a class="abrir" href="antibioticos.html?ab=' + a.id + '">Abrir la ficha de ' + esc(a.nombre) + ' →</a></div></td></tr>';
    }

    function pintar() {
      const t = E[estado.tabla], cols = columnas(t), n = cols.length + 1;
      const fs = filas(t, D, { col: estado.col, texto: $('q').value });
      const marca = (c) => (c.primera ? ' g0' : '') + (c.id === estado.col ? ' sel' : '');
      let h = '<colgroup><col class="cN">' + cols.map(() => '<col>').join('') + '</colgroup><thead><tr class="gr"><td></td>' +
        t.grupos.map((g) => '<th scope="colgroup" colspan="' + g.cols.length + '"><span class="lg">' + esc(g.etq) + '</span><span class="ct" aria-hidden="true">' + esc(g.corto) + '</span></th>').join('') + '</tr><tr class="mi"><th scope="col" class="n">Antimicrobiano</th>' +
        cols.map((c) => '<th scope="col" class="' + marca(c).trim() + '" title="' + esc(c.largo) + '"><button type="button" data-col="' + c.id + '" aria-pressed="' + (c.id === estado.col) + '" aria-label="' + esc(c.etq + ' (' + c.largo) + '): ver qué lo cubre"><span>' + esc(c.etq) + '</span></button></th>').join('') + '</tr></thead><tbody>';
      let corte = '';
      const isel = cols.findIndex((c) => c.id === estado.col);
      for (const x of fs) {
        const a = x.ficha, ab = estado.abierta === a.id;
        const titulo = isel < 0 ? x.seccion : x.vals[isel] === 2 ? 'Lo cubren' : 'Cobertura variable';
        if (titulo !== corte) h += '<tr class="fam' + (isel < 0 ? ' s-' + x.color : '') + '"><th scope="rowgroup" colspan="' + n + '">' + esc(corte = titulo) + '</th></tr>';
        h += '<tr class="f s-' + x.color + (ab ? ' ab' : '') + '" data-id="' + a.id + '"><th scope="row" class="n"><button type="button" aria-expanded="' + ab + '">' + esc(a.nombre) + (x.aviso ? '<small>' + esc(x.aviso) + '</small>' : '') + '</button></th>' +
          tramos(cols, x.vals).map((c, i) => '<td class="' + marca(cols[i]).trim() + '" title="' + esc(cols[i].largo + ': ' + DICE[c.v].toLowerCase()) + '">' +
            '<i class="v' + c.v + (c.ini ? ' ini' : '') + (c.fin ? ' fin' : '') + '"></i><span class="oc">' + DICE[c.v] + '</span></td>').join('') + '</tr>' + (ab ? detalle(x, n) : '');
      }
      $('tabla').className = 'esp t-' + estado.tabla;
      $('tabla').innerHTML = '<caption class="oc">Espectro: ' + esc(t.etq) + '</caption>' + h + (fs.length ? '' : '<tr><td class="vacio" colspan="' + n + '">Sin resultados.</td></tr>') + '</tbody>';
    }

    function elegir(col) { estado.col = col; $('micro').value = col; pintar(); }
    $('tabla').addEventListener('click', (ev) => {
      const c = ev.target.closest('[data-col]');
      if (c) { elegir(estado.col === c.dataset.col ? '' : c.dataset.col); const b = $('tabla').querySelector('[data-col="' + c.dataset.col + '"]'); if (b) b.focus({ preventScroll: true }); return; }
      const f = ev.target.closest('tr.f'); if (!f) return;
      estado.abierta = estado.abierta === f.dataset.id ? '' : f.dataset.id; pintar();
      $('tabla').querySelector('tr[data-id="' + f.dataset.id + '"] button').focus({ preventScroll: true });
    });
    $('micro').addEventListener('change', (ev) => elegir(ev.target.value));
    $('q').addEventListener('input', () => {
      // Al buscar un antifúngico desde «Bacterias», se pasa solo a su tabla.
      const op = { texto: $('q').value };
      if (op.texto.trim() && !filas(E[estado.tabla], D, op).length) {
        const otra = Object.keys(E).find((k) => filas(E[k], D, op).length);
        if (otra) { estado.tabla = otra; estado.col = ''; selector(); }
      }
      pintar();
    });
    document.querySelectorAll('input[name=tabla]').forEach((r) => r.addEventListener('change', () => { estado.tabla = r.value; estado.col = ''; estado.abierta = ''; selector(); pintar(); }));

    const ini = new URLSearchParams(location.search).get('ab');
    if (ini && tablaDe(ini)) { estado.tabla = tablaDe(ini); estado.abierta = ini; }
    selector(); pintar();
    if (estado.abierta) $('tabla').querySelector('tr.ab').scrollIntoView({ block: 'center' });
  }

  return { columnas, valores, tramos, filas, iniciar };
}));
