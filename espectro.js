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
  const columnas = (tabla) => tabla.grupos.flatMap((g) => g.cols.map((c, i) => ({ id: c[0], etq: c[1], largo: c[2], especial: c[3] === 'esp', grupo: g.id, primera: i === 0 })));
  const valores = (fila) => [...fila[0].replace(/ /g, '')].map(Number);
  // Extremos de cada barra: tramo seguido de columnas con cobertura dentro del mismo grupo.
  function tramos(cols, vals) {
    return cols.map((c, i) => {
      if (!vals[i]) return { v: 0 };
      const une = (j) => cols[j] && cols[j].grupo === c.grupo && vals[j] === vals[i];
      return { v: vals[i], ini: !une(i - 1), fin: !une(i + 1) };
    });
  }
  // Filas de una tabla, en el orden de `secciones`.
  function filas(tabla, fichas) {
    return tabla.secciones.flatMap(([seccion, ids]) => ids.map((id) => {
      const [, aviso = '', matiz = '', ast = ''] = tabla.filas[id];
      return { ficha: fichas.find((f) => f.id === id), seccion, vals: valores(tabla.filas[id]), aviso, matiz, ast: ast.split(' ').filter(Boolean) };
    })).filter((x) => x.ficha);
  }
  // Reparte columnas o filas según su cobertura: { 2: cubre, 1: variable, 0: no cubre }.
  const reparto = (xs, valor) => ({ 2: xs.filter((x) => valor(x) === 2), 1: xs.filter((x) => valor(x) === 1), 0: xs.filter((x) => !valor(x)) });

  // Cobertura conjunta de varios microorganismos (índices de columna): la peor de todas.
  const conjunta = (vals, ics) => Math.min(...ics.map((i) => vals[i]));

  function iniciar(E, D) {
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ASTERISCO = '* Activo in vitro, con evidencia clínica limitada: confirmar la CMI. No equivale a linezolid o daptomicina.';
    const DICE = ['No cubre', 'Variable', 'Cubre'];
    const estado = { tabla: 'bacterias', cols: [], fila: '' };   // cols: microorganismos elegidos, en el orden en que se eligen
    let cols = [], fs = [];

    // Dibuja la tabla y los dos desplegables. Solo al empezar y al cambiar de pestaña.
    function pintar() {
      const t = E[estado.tabla], n = columnas(t).length + 1;
      cols = columnas(t); fs = filas(t, D);
      const opcion = (v, x) => '<option value="' + v + '">' + esc(x) + '</option>';
      $('micro').innerHTML = opcion('', '') + t.grupos.map((g) => '<optgroup label="' + esc(g.etq) + '">' + g.cols.map((c) => opcion(c[0], c[2])).join('') + '</optgroup>').join('');
      $('farmaco').innerHTML = opcion('', estado.tabla === 'hongos' ? 'Antifúngico…' : 'Antibiótico…') + t.secciones.map(([s]) => '<optgroup label="' + esc(s) + '">' + fs.filter((x) => x.seccion === s).map((x) => opcion(x.ficha.id, x.ficha.nombre)).join('') + '</optgroup>').join('');
      document.querySelectorAll('input[name=tabla]').forEach((r) => { r.checked = r.value === estado.tabla; });

      const g0 = (c) => (c.primera ? ' g0' : '');
      let h = '<caption class="oc">Espectro: ' + esc(t.etq) + '</caption><colgroup><col class="cN">' + cols.map(() => '<col>').join('') + '</colgroup><thead><tr class="gr"><td class="n"></td>' +
        t.grupos.map((g) => '<th scope="colgroup" colspan="' + g.cols.length + '" class="b-' + g.id + '"><span>' + esc(g.etq) + '</span></th>').join('') + '</tr><tr class="mi"><th scope="col" class="n">Antimicrobiano</th>' +
        cols.map((c) => '<th scope="col" class="b-' + c.grupo + g0(c) + (c.especial ? ' esp1' : '') + '" data-c="' + c.id + '" title="' + esc(c.largo) + '"><button type="button" aria-pressed="false" aria-label="' + esc(c.etq + ' (' + c.largo) + '): resaltar"><span>' + esc(c.etq) + '</span></button></th>').join('') + '</tr></thead><tbody>';
      let seccion = '';
      for (const x of fs) {
        if (x.seccion !== seccion) h += '<tr class="fam"><th scope="rowgroup" colspan="' + n + '"><span>' + esc(seccion = x.seccion) + '</span></th></tr>';
        h += '<tr class="f" data-id="' + x.ficha.id + '"><th scope="row" class="n"><button type="button" aria-pressed="false">' + esc(x.ficha.nombre) + (x.aviso ? '<small>' + esc(x.aviso) + '</small>' : '') + '</button></th>' +
          tramos(cols, x.vals).map((c, i) => '<td class="b-' + cols[i].grupo + g0(cols[i]) + '" data-c="' + cols[i].id + '" title="' + esc(x.ficha.nombre + ' · ' + cols[i].largo + ': ' + DICE[c.v].toLowerCase()) + '">' +
            '<i class="v' + c.v + (c.ini ? ' ini' : '') + (c.fin ? ' fin' : '') + '">' + (x.ast.includes(cols[i].id) ? '*' : '') + '</i><span class="oc">' + DICE[c.v] + '</span></td>').join('') + '</tr>';
      }
      $('tabla').className = 'esp t-' + estado.tabla;
      $('tabla').innerHTML = h + '</tbody>';
      $('caja').scrollTo(0, 0);
      marcar();
    }

    // Resalta la fila y las columnas elegidas y apaga lo demás, sin mover la tabla.
    function marcar() {
      const ics = estado.cols.map((id) => cols.findIndex((c) => c.id === id)), hay = ics.length > 0, fila = fs.find((x) => x.ficha.id === estado.fila);
      $('micro').options[0].textContent = hay ? 'Añadir otro…' : 'Microorganismos…'; $('micro').value = ''; $('farmaco').value = estado.fila;
      $('tabla').classList.toggle('conF', !!fila); $('tabla').classList.toggle('conC', hay);
      $('tabla').querySelectorAll('.mi [data-c]').forEach((th, i) => {
        const el = ics.includes(i);
        th.classList.toggle('sel', el);
        th.classList.toggle('ap', !el && (fila ? !fila.vals[i] : hay));
        th.firstChild.setAttribute('aria-pressed', el);
      });
      $('tabla').querySelectorAll('tr.f').forEach((tr, k) => {
        const x = fs[k], el = x === fila;
        tr.classList.toggle('sel', el);
        tr.classList.toggle('ap', !el && (hay ? !conjunta(x.vals, ics) : !!fila));
        tr.querySelector('button').setAttribute('aria-pressed', el);
        tr.querySelectorAll('td').forEach((td, i) => td.classList.toggle('sel', ics.includes(i)));
      });
      panel(fila, ics);
    }

    // Resumen de lo seleccionado, pegado al borde inferior de la pantalla.
    function panel(fila, ics) {
      const caja = $('panel'), cs = ics.map((i) => cols[i]), c = cs[0], varios = cs.length > 1;
      const linea = (v, xs) => (xs.length ? '<div class="pl"><dt><i class="v' + v + ' ini fin"></i>' + DICE[v] + '</dt><dd>' + xs.map((x, i) => '<span>' + x + (i < xs.length - 1 ? ',' : '') + '</span>').join(' ') + '</dd></div>' : '');
      const ficha = fila ? '<a class="abrir" href="antibioticos.html?ab=' + fila.ficha.id + '">Abrir su ficha →</a>' : '';
      const micro = (x) => '<button type="button" data-col="' + x.id + '">' + esc(x.etq) + (fila && fila.ast.includes(x.id) ? '*' : '') + '</button>';
      const farmaco = (x) => '<button type="button" data-fila="' + x.ficha.id + '">' + esc(x.ficha.nombre) + (cs.some((k) => x.ast.includes(k.id)) ? '*' : '') + '</button>' + (x.aviso ? ' (' + esc(x.aviso) + ')' : '');
      const parrafos = (xs) => xs.map(([t, x]) => '<p><b>' + esc(t) + ':</b> ' + esc(x) + '</p>').join('');
      const notas = cs.map((x) => (E[estado.tabla].notas || {})[x.id]).filter(Boolean);
      const nota = (parte) => (notas.length ? '<div class="nota">' + notas.map((n) => parrafos(n[parte])).join('') + '</div>' : '');
      const elegidos = varios ? '<div class="chips">' + cs.map((x) => '<button type="button" data-quita="' + x.id + '" aria-label="Quitar ' + esc(x.etq) + '" class="b-' + x.grupo + '">' + esc(x.etq) + ' ✕</button>').join('') + '</div>' : '';
      const volver = fila && c ? '<button type="button" class="volver" data-fila="">Ver todas las opciones</button>' : '';
      let h = '';
      if (fila && c && !varios) h = '<h2>' + esc(fila.ficha.nombre) + ' y ' + esc(c.largo) + '</h2>' + ficha + volver + '<dl>' + linea(fila.vals[ics[0]], [['Sin actividad útil.', 'Actividad variable, escasa o solo en combinación.', 'Actividad habitual.'][fila.vals[ics[0]]] + (fila.ast.includes(c.id) ? ' *' : '')]) + '</dl>';
      else if (fila) {
        const r = reparto(varios ? cs : cols, (x) => fila.vals[cols.indexOf(x)]);
        h = '<h2>' + esc(fila.ficha.nombre) + '</h2>' + ficha + volver + elegidos + '<dl>' + [2, 1, 0].map((v) => linea(v, r[v].map(varios ? (x) => esc(x.etq) + (fila.ast.includes(x.id) ? '*' : '') : micro))).join('') + '</dl>';
      } else if (c) {
        const r = reparto(fs, (x) => conjunta(x.vals, ics));
        h = '<h2>' + (varios ? 'Opciones que cubren los ' + cs.length + ' microorganismos' : esc(c.largo)) + '</h2>' + elegidos + nota('antes') +
          (r[2].length + r[1].length ? '<dl>' + [2, 1].map((v) => linea(v, r[v].map(farmaco))).join('') + '</dl>' : '');
        // Si ninguno los cubre todos con actividad habitual, los que cubren cada uno.
        if (varios && !r[2].length) h += '<p class="sep">Ningún fármaco cubre ' + (cs.length === 2 ? 'los dos' : 'todos') + ' por sí solo con actividad habitual. Por separado:</p><dl>' +
          cs.map((x, k) => '<div class="pl"><dt>' + esc(x.etq) + '</dt><dd>' + (fs.filter((f) => f.vals[ics[k]] === 2).map(farmaco).join(', ') || 'ninguno con actividad habitual') + '</dd></div>').join('') + '</dl>';
        h += nota('despues') + (varios ? '' : '<p class="pista">Toca otro microorganismo para ver qué cubre los dos.</p>');
      }
      if (h.includes('*')) h += '<p class="matiz">' + ASTERISCO + '</p>';
      if (fila) h += (fila.matiz ? '<p class="matiz">' + esc(fila.matiz) + '</p>' : '');
      caja.hidden = !h;
      caja.innerHTML = h && '<button type="button" class="cerrar" aria-label="Quitar la selección">✕</button>' + h;
      caja.scrollTop = 0;
      // La tabla deslizable del móvil deja libre el alto del resumen.
      $('caja').style.setProperty('--panel', (h ? caja.offsetHeight + 8 : 0) + 'px');
    }

    // Lleva a la vista lo elegido, si no lo está ya. Con un microorganismo, también el primer fármaco que lo cubre.
    function mostrar(que) {
      const z = $('caja'), cab = $('tabla').tHead, ancho = cab.querySelector('.mi .n').offsetWidth;
      const izq = z.getBoundingClientRect().left + ancho, der = z.getBoundingClientRect().right;
      const aLaVista = (el) => { const r = el.getBoundingClientRect(); return r.left >= izq - 1 && r.right <= der + 1; };
      const centrar = (th) => { z.scrollLeft += th.getBoundingClientRect().left - (izq + der - th.offsetWidth) / 2; };
      if (que === 'col' && estado.cols.length) {
        const th = cab.querySelector('.mi [data-c=' + estado.cols[estado.cols.length - 1] + ']');
        if (!aLaVista(th)) centrar(th);
      } else if (que === 'fila' && estado.fila && !estado.cols.length) {
        const activas = [...cab.querySelectorAll('.mi [data-c]:not(.ap)')];
        if (activas.length && !activas.some(aLaVista)) centrar(activas[0]);
      }
      if (que === 'col' ? !estado.cols.length : !estado.fila) return;
      const fila = $('tabla').querySelector('tr.f.sel') || $('tabla').querySelector('tr.f:not(.ap)');
      if (!fila) return;
      const desliza = z.scrollHeight > z.clientHeight + 1 && getComputedStyle(z).overflowY === 'auto';
      const arriba = cab.getBoundingClientRect().bottom, abajo = desliza ? z.getBoundingClientRect().bottom : $('panel').getBoundingClientRect().top;
      const visibles = [...$('tabla').querySelectorAll(estado.fila ? 'tr.f.sel' : 'tr.f:not(.ap)')].some((tr) => { const r = tr.getBoundingClientRect(); return r.top >= arriba - 1 && r.bottom <= abajo + 1; });
      if (visibles) return;
      const salto = fila.getBoundingClientRect().top - arriba - 44;
      if (desliza) z.scrollTop += salto; else window.scrollBy(0, salto);
    }
    function elegirFila(id) { estado.fila = id; marcar(); mostrar('fila'); }
    // Los microorganismos se suman; volver a tocar uno lo quita.
    function alternar(id) {
      const estaba = estado.cols.includes(id);
      estado.cols = estaba ? estado.cols.filter((x) => x !== id) : [...estado.cols, id];
      marcar(); if (!estaba) mostrar('col');
    }

    $('tabla').addEventListener('click', (ev) => {
      const th = ev.target.closest('.mi [data-c]'), tr = ev.target.closest('tr.f');
      if (th) alternar(th.dataset.c);
      else if (tr) elegirFila(estado.fila === tr.dataset.id ? '' : tr.dataset.id);
    });
    $('panel').addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.col || b.dataset.quita) alternar(b.dataset.col || b.dataset.quita);
      else if ('fila' in b.dataset) elegirFila(b.dataset.fila);
      else { estado.cols = []; estado.fila = ''; marcar(); }
    });
    $('micro').addEventListener('change', (ev) => { const id = ev.target.value; if (id && !estado.cols.includes(id)) alternar(id); else marcar(); });
    $('farmaco').addEventListener('change', (ev) => elegirFila(ev.target.value));
    document.querySelectorAll('input[name=tabla]').forEach((r) => r.addEventListener('change', () => { estado.tabla = r.value; estado.cols = []; estado.fila = ''; pintar(); }));

    const ini = new URLSearchParams(location.search).get('ab'), suya = Object.keys(E).find((k) => ini && E[k].filas[ini]);
    if (suya) { estado.tabla = suya; estado.fila = ini; }
    pintar();
    if (suya) { $('caja').scrollIntoView({ block: 'start' }); mostrar('fila'); }
  }

  return { columnas, valores, tramos, filas, reparto, conjunta, iniciar };
}));
