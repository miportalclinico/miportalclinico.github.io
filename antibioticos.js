/* Antibióticos · Farmacología clínica.
   Dibuja la ficha de cada antibiótico a partir de antibioticos_datos.js (window.ANTIBIOTICOS).
   Las funciones de cálculo (filtrado, tramos, textos por tramo) se exportan para tests/antibioticos.test.js.
   Estructura y reglas de las fichas: CRITERIOS_ANTIBIOTICOS.md. */
'use strict';
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else { raiz.AntibioticosMotor = M; if (raiz.document) M.iniciar(raiz.ANTIBIOTICOS || []); }
}(typeof self !== 'undefined' ? self : this, () => {
  // Fichas sin fila en la tabla de espectro, además de los antivirales: solo actúan en el intestino.
  const SIN_ESPECTRO = ['fidaxomicina', 'rifaximina'];
  // Texto de una pauta en un tramo: [dosis visible, texto para copiar, marca]. Si el tramo falta, vale el anterior.
  function porTramo(ab, pauta, t) {
    const ids = ab.tramos.map((x) => x.id);
    for (let i = ids.indexOf(t); i >= 0; i--) if (pauta.por[ids[i]]) return pauta.por[ids[i]];
    return pauta.por[ids[0]];
  }
  // Tramo que corresponde a un filtrado o aclaramiento (ml/min). La hemodiálisis solo se elige a mano.
  // Se redondea a entero, como se enseña en pantalla y como van los cortes: 34,6 es 35.
  function tramoDe(ab, v) {
    if (!Number.isFinite(v)) return null;
    v = Math.round(v);
    const t = ab.tramos.find((x) => !x.hd && (x.estricto ? v > x.min : v >= x.min));
    return (t || ab.tramos.filter((x) => !x.hd).pop()).id;
  }
  // Tramo de función renal normal: el que tiene id «n» (cefiderocol lleva delante el de hiperfiltración).
  function tramoNormal(ab) { return (ab.tramos.find((x) => x.id === 'n') || ab.tramos[0]).id; }
  // ¿Cambia alguna dosis respecto a la función renal normal?
  function ajustada(ab, t) {
    const n = tramoNormal(ab);
    if (t === n || ab.tramos[0].etq === 'Todos') return false;
    return ab.pautas.some((p) => { const x = porTramo(ab, p, t)[0]; return x !== porTramo(ab, p, n)[0] && !/sin ajuste/i.test(x); });
  }
  // CKD-EPI 2021 sin raza (ml/min/1,73 m²). sexo: 'm' o 'f'; creatinina en mg/dl.
  function ckdEpi(edad, sexo, creat) {
    if (!(edad >= 18 && edad <= 120 && creat > 0 && creat <= 20 && (sexo === 'm' || sexo === 'f'))) return NaN;
    const f = sexo === 'f', k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
    return 142 * Math.pow(Math.min(creat / k, 1), a) * Math.pow(Math.max(creat / k, 1), -1.2) * Math.pow(0.9938, edad) * (f ? 1.012 : 1);
  }
  // Cockcroft-Gault con peso real (ml/min).
  function cockcroftGault(edad, sexo, peso, creat) {
    if (!(edad >= 18 && edad <= 120 && peso >= 30 && peso <= 250 && creat > 0 && creat <= 20 && (sexo === 'm' || sexo === 'f'))) return NaN;
    return ((140 - edad) * peso / (72 * creat)) * (sexo === 'f' ? 0.85 : 1);
  }

  function iniciar(D) {
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ico = (n) => '<span class="pcIc pcIc-' + n + '" aria-hidden="true"></span>';
    const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const estado = { actual: '', fam: 'Todas', tramo: {}, clcr: NaN, metodo: '', sexo: '' };
    const tramoActual = (ab) => estado.tramo[ab.id] || tramoDe(ab, estado.clcr) || tramoNormal(ab);

    function lista() {
      const fams = ['Todas', ...new Set(D.map((a) => a.familia))];
      $('fam').innerHTML = fams.map((f) => '<button type="button" data-fam="' + esc(f) + '" aria-pressed="' + (f === estado.fam) + '">' + esc(f) + '</button>').join('');
      $('famSel').innerHTML = fams.map((f) => '<option value="' + esc(f) + '"' + (f === estado.fam ? ' selected' : '') + '>' + esc(f === 'Todas' ? 'Todas las familias' : f) + '</option>').join('');
      const q = norm($('q').value.trim());
      const vis = D.filter((a) => (estado.fam === 'Todas' || a.familia === estado.fam) && (!q || norm(a.nombre + ' ' + a.marca + ' ' + a.familia + ' ' + a.grupo).includes(q)));
      let fa = '';
      $('items').innerHTML = vis.map((a) => (a.familia !== fa ? '<li class="grupoL">' + esc(fa = a.familia) + '</li>' : '') +
        '<li><button type="button" data-id="' + esc(a.id) + '" aria-current="' + (a.id === estado.actual) + '"><b>' + esc(a.nombre) + '</b><span>' + esc(a.marca) + ' · ' + esc(a.vias) + '</span></button></li>').join('') ||
        '<li class="vacio">Sin resultados</li>';
    }

    // Pantalla de inicio: se ve hasta elegir un fármaco (o al entrar sin ?ab=).
    function inicio() {
      const tarjeta = (href, t, d) => '<a href="' + href + '"><b>' + t + '</b><span>' + d + '</span></a>';
      $('ficha').innerHTML = '<div class="inicioFichas"><h2>Elige un fármaco de la lista</h2><p>' + D.length + ' fichas con dosis, ajuste renal, espectro y situaciones especiales.</p><h3>También te puede servir</h3><div class="inicioTarjetas">' +
        tarjeta('eucast.html', 'Dosificación EUCAST', 'Dosis estándar (S) y alta (I) por antimicrobiano') +
        tarjeta('shorter_is_better.html', 'Shorter is better', 'Días de tratamiento por infección') +
        tarjeta('espectro.html', 'Espectro de antimicrobianos', 'Qué cubre cada fármaco, en una tabla') +
        '</div></div>';
    }

    // Vía subcutánea: la dosis y la nota son de cada fármaco; lo común a todos va aquí.
    function subcutanea(s) {
      return '<div id="sc"><dt>Vía subcutánea</dt><dd' + (s.evitar ? ' class="scEvitar"' : '') + '><b>' + esc(s.pauta) + '</b><p>' + esc(s.nota) + '</p>' +
        '<p class="scComun">Fuera de ficha técnica. Para paciente estable sin vía venosa ni oral; no en shock ni en infección grave. Mismo ajuste renal que por vía IV. Catéter flexible en abdomen, muslo o brazo, en piel sana y sin edema; perfusión lenta, y cambiar de sitio si duele o se enrojece.</p></dd></div>';
    }

    function ficha() {
      const a = D.find((x) => x.id === estado.actual);
      $('ficha').classList.toggle('enInicio', !a);
      if (!a) { inicio(); return; }
      const t = tramoActual(a);
      const tr = a.tramos.find((x) => x.id === t);
      const cambia = ajustada(a, t);
      const auto = Number.isFinite(estado.clcr) && !estado.tramo[a.id];
      const dil = (d) => '<span class="dil ' + (d.startsWith('SF') ? 'sf' : d.startsWith('SG') ? 'sg' : 'sd') + '">' + esc(d) + '</span>';
      const li = (xs) => '<ul>' + xs.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
      const fold = (cls, titulo, pre, cuerpo, abierto) => '<details class="fold ' + cls + '"' + (abierto ? ' open' : '') + '><summary><b>' + titulo + '</b><span class="pre">' + esc(pre) + '</span></summary><div class="cuerpo">' + cuerpo + '</div></details>';
      const claseClave = (c) => (/evitar|Reservar/i.test(c) ? ' ojo' : /puede usarse|VO = IV/i.test(c) ? ' ok' : '');

      let h = '<h2>' + esc(a.nombre) + '</h2><div class="sub">' + esc(a.marca) + ' · ' + esc(a.vias) + '</div>' +
        '<div class="bdgs"><span class="bdg">' + esc(a.grupo) + '</span>' + (a.clave || []).map((c) => '<span class="bdg clave' + claseClave(c) + '">' + esc(c) + '</span>').join('') +
        (a.pendiente && a.pendiente.length ? '<a class="bdg val" href="#fuentes">Pendiente de validar</a>' : '') + '</div>' +
        '<p class="actua">' + esc(a.actua) + '</p>' +
        (a.usoRestringido ? '<p class="restr">' + ico('aviso') + esc(a.usoRestringido) + '</p>' : '');

      // 1. Dosis, con la función renal arriba y las situaciones especiales al final.
      h += '<section class="dosis" id="dosis"><div class="tit"><b>' + ico('farma') + 'Dosis</b><span class="' + (cambia ? 'aj' : '') + '">' + (tr.hd ? 'Hemodiálisis' : tr.etq === 'Todos' ? 'Cualquier función renal' : 'ClCr ' + esc(tr.etq) + ' ml/min') + (cambia ? ' · ajustada' : ' · sin ajuste') + '</span></div>' +
        '<div class="renal"><div class="renalT">Función renal: filtrado o aclaramiento (ml/min)</div><div class="choices" role="group" aria-label="Función renal">' +
        a.tramos.map((x) => '<label class="choice' + (x.hd ? ' hd' : '') + '"><input type="radio" name="tramo" value="' + esc(x.id) + '"' + (x.id === t ? ' checked' : '') + '><span>' + esc(x.etq) + '</span></label>').join('') + '</div>' +
        '<small>' + (auto ? 'Marcado con ' + estado.metodo + ': ' + Math.round(estado.clcr) + (estado.metodo === 'CKD-EPI' ? ' ml/min/1,73 m².' : ' ml/min.') : 'Tramos de la ficha técnica de este antibiótico.') + '</small></div>';
      a.pautas.forEach((p, i) => {
        const [txt, copia, marca] = porTramo(a, p, t);
        h += '<div class="ind"><h3>' + esc(p.etq) + ' <span class="via">' + esc(p.via) + '</span></h3><p class="d' + (marca ? ' ' + esc(marca) : '') + '">' + esc(txt) +
          (copia ? '<button class="cp" type="button" data-i="' + i + '" title="Copiar esta pauta" aria-label="Copiar pauta: ' + esc(p.etq) + '">⧉</button>' : '') + '</p>' +
          '<div class="linea" id="linea' + i + '" hidden><span></span><button type="button" data-i="' + i + '">⧉ Copiar</button></div>' +
          (p.cuando ? '<p class="cuando">' + esc(p.cuando) + '</p>' : '') + '</div>';
      });
      h += '<p class="nota">' + esc(a.notaDosis) + '</p>' +
        '<div class="sitD"><h3>Situaciones especiales</h3><dl>' + (a.especiales || []).concat([['Paso a vía oral', a.pasoVO]]).map((x) => '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' + (cambia ? '<p class="cuando">Las dosis de este apartado son para función renal normal: adaptarlas al tramo elegido.</p>' : '') + '</div>' +
        '<div class="status" id="status" role="status"></div></section>';

      // 2. Preparación.
      h += '<dl class="kv" id="prep"><div><dt>Presentación</dt><dd>' + esc(a.presentacion) + '</dd></div>' + (a.diluyentes.length || a.diluNota ? '<div><dt>Diluyentes</dt><dd>' + a.diluyentes.map(dil).join('') + (a.diluNota ? '<p>' + esc(a.diluNota) + '</p>' : '') + '</dd></div>' : '') + '<div><dt>Administración</dt><dd>' + esc(a.administracion) + '</dd></div>' + (a.subcutanea ? subcutanea(a.subcutanea) : '') + '</dl>';

      // 3–8. Espectro, contraindicaciones, efectos adversos, interacciones, farmacología práctica y fuentes.
      h += '<div class="folds">' +
        fold('esp', 'Espectro', 'Cubre: ' + a.cubre.slice(0, 3).join(', ') + '…', '<div class="espG">' + [['si', '✓ Cubre', a.cubre], ['va', '± Variable', a.variable], ['no', '✕ No cubre', a.noCubre]].filter((x) => x[2] && x[2].length)
          .map(([c, t, xs]) => '<div class="' + c + '"><h4>' + t + '</h4>' + li(xs) + '</div>').join('') + '</div>' + (a.espectroNota ? '<p class="espN">' + esc(a.espectroNota) + '</p>' : '') + (a.familia === 'Antivirales' || SIN_ESPECTRO.includes(a.id) ? '' : '<a class="espT" href="espectro.html?ab=' + a.id + '">Comparar en la tabla de espectro →</a>'), true) +
        fold('contra', ico('contra') + 'Contraindicaciones', a.contra, '<p>' + esc(a.contra) + '</p>') +
        fold('ady', ico('aviso') + 'Efectos adversos', a.adversos.join(' '), li(a.adversos)) +
        fold('int', ico('inter') + 'Interacciones', a.interacciones.join(' '), li(a.interacciones)) +
        fold('far', 'Farmacología práctica', a.farma[0][1], '<table class="sitT farT"><tbody>' + a.farma.map((x) => '<tr><th scope="row">' + esc(x[0]) + '</th><td>' + esc(x[1]) + '</td></tr>').join('') + '</tbody></table>') +
        '<details class="fold far" id="fuentes"' + (a.pendiente && a.pendiente.length ? ' open' : '') + '><summary><b>Fuentes</b><span class="pre">' + esc(a.fuentes[0]) + '</span></summary><div class="cuerpo">' + li(a.fuentes) +
        (a.pendiente && a.pendiente.length ? '<p class="pendT">Pendiente de validar:</p>' + li(a.pendiente) : '') + '</div></details>' +
        '</div>';
      h += '<nav class="enl" aria-label="Enlaces"><a href="shorter_is_better.html"><b>Duración del tratamiento</b><span>Shorter is better: días por infección</span></a>' + (a.eucast ? '<a href="eucast.html?q=' + encodeURIComponent(a.eucast) + '"><b>Dosificación EUCAST</b><span>Dosis estándar (S) y alta (I) de ' + esc(a.nombre.toLowerCase()) + '</span></a>' : '') + '</nav>';
      $('ficha').innerHTML = h;
    }

    function calcular() {
      const n = (id) => { const v = $(id).value.trim(); return v === '' ? NaN : Number(v.replace(',', '.')); };
      const e = n('edad'), p = n('peso'), c = n('creat');
      const epi = ckdEpi(e, estado.sexo, c);
      const cg = cockcroftGault(e, estado.sexo, p, c);
      estado.clcr = Number.isFinite(cg) ? cg : epi;
      estado.metodo = Number.isFinite(cg) ? 'Cockcroft-Gault' : 'CKD-EPI';
      $('cgRes').innerHTML = !Number.isFinite(epi) ? 'CKD-EPI 2021: al completarlo, cada ficha marca su tramo.' :
        'CKD-EPI <strong>' + Math.round(epi) + '</strong> ml/min/1,73 m²' + (Number.isFinite(cg) ? '<br>Cockcroft-Gault <strong>' + Math.round(cg) + '</strong> ml/min (marca los tramos)' : '') + '.';
      if (Number.isFinite(epi)) estado.tramo = {};
      ficha();
    }

    async function copiar(i) {
      const a = D.find((x) => x.id === estado.actual);
      const texto = porTramo(a, a.pautas[i], tramoActual(a))[1];
      document.querySelectorAll('.linea').forEach((l) => { l.hidden = true; });
      const l = $('linea' + i); l.querySelector('span').innerHTML = ico('farma') + esc(texto); l.hidden = false;
      try { await navigator.clipboard.writeText(texto); $('status').textContent = 'Copiado.'; } catch (_) { $('status').textContent = 'Selecciona el texto para copiarlo.'; }
    }

    document.addEventListener('click', (ev) => {
      const f = ev.target.closest('[data-fam]'); if (f) { estado.fam = f.dataset.fam; lista(); return; }
      const it = ev.target.closest('#items [data-id]');
      if (it) { estado.actual = it.dataset.id; history.replaceState(null, '', '?ab=' + it.dataset.id); lista(); ficha(); if (matchMedia('(max-width:860px)').matches) $('ficha').scrollIntoView({ behavior: 'smooth' }); return; }
      const s = ev.target.closest('[data-sexo]');
      if (s) { estado.sexo = s.dataset.sexo; document.querySelectorAll('[data-sexo]').forEach((b) => b.setAttribute('aria-pressed', b === s)); calcular(); return; }
      const cp = ev.target.closest('.cp, .linea button'); if (cp) copiar(+cp.dataset.i);
    });
    document.addEventListener('change', (ev) => { if (ev.target.id === 'famSel') { estado.fam = ev.target.value; lista(); return; } if (ev.target.name === 'tramo') { estado.tramo[estado.actual] = ev.target.value; ficha(); } });
    $('q').addEventListener('input', lista);
    ['creat', 'edad', 'peso'].forEach((id) => $(id).addEventListener('input', calcular));
    const ini = new URLSearchParams(location.search).get('ab'); if (ini && D.some((a) => a.id === ini)) estado.actual = ini;
    lista(); ficha();
  }

  return { porTramo, tramoDe, tramoNormal, ajustada, ckdEpi, cockcroftGault, iniciar };
}));
