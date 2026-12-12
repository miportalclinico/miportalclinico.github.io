// Formación · Pauta de insulina paso a paso. Usa los mismos cálculos que la calculadora (pautas_insulina.js).
'use strict';
(function () {
  const P = window.PautasInsulina;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coma = (n) => String(n).replace('.', ',');

  /* ---------- Regla de 0,1 a 0,6 UI/kg/día ---------- */
  function regla(ukg) {
    const x = (v) => 6 + (v - P.REGLA.min) / (P.REGLA.max - P.REGLA.min) * 188;
    let h = '<svg class="regla" viewBox="0 0 200 34" role="img" aria-label="Regla de 0,1 a 0,6 UI/kg/día con la dosis marcada en ' + coma(ukg) + '">';
    h += '<defs><linearGradient id="gReg" x1="0" x2="1"><stop offset="0" stop-color="#e9f3ea"/><stop offset="1" stop-color="#f6dfe6"/></linearGradient></defs>';
    h += '<rect x="6" y="16" width="188" height="7" rx="3.5" fill="url(#gReg)" stroke="#c9a9b4" stroke-width=".5"/>';
    for (let v = 0.1; v <= 0.6001; v += 0.05) {
      const mayor = Math.round(v * 100) % 10 === 0;
      h += '<path d="M' + x(v).toFixed(1) + ' ' + (mayor ? 23 : 23) + 'v' + (mayor ? 4 : 2) + '" stroke="#7a6a70" stroke-width=".5"/>';
      if (mayor) h += '<text x="' + x(v).toFixed(1) + '" y="33" class="rTxt">' + coma(Math.round(v * 10) / 10) + '</text>';
    }
    if (ukg != null) {
      const xv = x(Math.min(P.REGLA.max, Math.max(P.REGLA.min, ukg)));
      h += '<path d="M' + xv.toFixed(1) + ' 15l-3.6-6h7.2z" fill="#8E3551"/><text x="' + xv.toFixed(1) + '" y="7" class="rFlecha">' + coma(ukg) + '</text>';
    }
    return h + '</svg>';
  }

  /* ---------- Pauta en texto ---------- */
  const pautaTexto = (r) => r.prandial > 0
    ? 'Glargina ' + r.basal + ' UI por la noche + aspart ' + r.prandial + '-' + r.prandial + '-' + r.prandial + ' UI antes de las comidas'
    : 'Glargina ' + r.basal + ' UI por la noche (sin rápida pautada)';

  /* ---------- Calculadora explicada ---------- */
  const est = { ingesta: 'oral', pauta: 'basalbolo', glucemia: 'baja', riesgo: 'no', fg: '60' };
  function calcular() {
    const peso = parseFloat(String($('#peso').value).replace(',', '.'));
    document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(est[b.dataset.c] === b.dataset.v)));
    const soloBasal = est.pauta === 'basal' && est.ingesta === 'oral';
    $('#grupoGlucemia').hidden = soloBasal;
    $('#grupoRiesgo').hidden = !soloBasal;
    $('#grupoPauta').hidden = est.ingesta === 'absoluta';
    const r = P.planta({ peso, ingesta: est.ingesta, pauta: est.pauta, glucemia: est.glucemia, riesgo: est.riesgo === 'si', fg: Number(est.fg) });
    if (!r) { $('#explicacion').innerHTML = '<p class="vacio">Escribe el peso para ver el cálculo paso a paso.</p>'; return; }
    const esquema = est.ingesta === 'absoluta' ? 'Dieta absoluta: solo la parte basal (la mitad de la dosis total).' : (r.esquema === 'basalbolo' ? 'Come: basal-bolo (basal + rápida en las comidas).' : 'Solo basal.');
    const total = est.pauta === 'basal' && est.ingesta !== 'absoluta' ? r.basal : null;
    $('#explicacion').innerHTML =
      '<ol class="pasosCalc">' +
      '<li><b>Esquema.</b> ' + esc(esquema) + '</li>' +
      '<li><b>Dosis por kg.</b> ' + esc(r.motivos.join(' · ')) + '.' + regla(r.ukg) + '<span class="nota">La flecha marca las UI/kg/día que se ponen en total' + (est.ingesta === 'absoluta' ? ' (solo la basal)' : '') + '.</span></li>' +
      '<li><b>Dosis total.</b> ' + esc(r.calculo) + '</li>' +
      '<li><b>Reparto.</b> ' + (r.prandial > 0 ? 'Basal ' + r.basal + ' UI (la mitad). La otra mitad, rápida, se divide entre 3 comidas y se redondea: ' + r.prandial + '-' + r.prandial + '-' + r.prandial + ' UI.' : 'Basal ' + r.basal + ' UI una vez al día' + (total ? '.' : ', sin rápida pautada.')) + '</li>' +
      '<li><b>Corrección.</b> Dosis total ' + r.dtd + ' UI/día → columna ' + esc(P.COLUMNAS[r.columna]) + ' de la escala. Glucemia capilar antes de cada comida y al acostarse' + (est.ingesta === 'absoluta' ? ' (cada 4–6 h en dieta absoluta)' : '') + '.</li>' +
      '</ol><p class="pautaFinal"><b>Pauta:</b> ' + esc(pautaTexto(r)) + ' + corrección según la escala.</p>';
  }

  /* ---------- Casos ---------- */
  const CASOS = [
    { id: 'neumonia', texto: 'Varón de 62 años, 80 kg, diabetes tipo 2 con metformina. Ingresa por neumonía y come. Glucemias capilares de 210 a 260 mg/dl.',
      d: { peso: 80, ingesta: 'oral', pauta: 'basalbolo', glucemia: 'alta', riesgo: false, fg: 75 }, ayunas: 190 },
    { id: 'fragil', texto: 'Mujer de 86 años, frágil, 60 kg. Come poco. Glucemias de 180 a 220 mg/dl. Se decide una pauta solo con basal.',
      d: { peso: 60, ingesta: 'oral', pauta: 'basal', glucemia: 'alta', riesgo: true, fg: 55 }, ayunas: 92 },
    { id: 'renal', texto: 'Varón de 74 años, 72 kg, enfermedad renal crónica con FG de 25 ml/min. Come. Glucemias de 160 a 190 mg/dl.',
      d: { peso: 72, ingesta: 'oral', pauta: 'basalbolo', glucemia: 'baja', riesgo: false, fg: 25 }, ayunas: 150 },
    { id: 'ayunas', texto: 'Mujer de 58 años, 90 kg, en dieta absoluta por pancreatitis. Glucemias de 220 a 280 mg/dl.',
      d: { peso: 90, ingesta: 'absoluta', pauta: 'basalbolo', glucemia: 'alta', riesgo: false, fg: 80 }, ayunas: 215 },
    { id: 'casa', texto: 'Varón de 67 años que en casa se pone 24 UI de glargina y 4-4-4 UI de rápida (36 UI/día). Ingresa por celulitis y come.',
      d: { peso: 85, ingesta: 'oral', pauta: 'basalbolo', glucemia: 'baja', riesgo: false, fg: 70, dosisCasa: 36 }, ayunas: 120 },
    { id: 'dialisis', texto: 'Mujer de 71 años en hemodiálisis (FG <15), 65 kg. Come. Glucemias de 200 a 250 mg/dl.',
      d: { peso: 65, ingesta: 'oral', pauta: 'basalbolo', glucemia: 'alta', riesgo: false, fg: 10 }, ayunas: 75 },
  ];

  function baraja(a, semilla) {
    let s = 0; for (const ch of semilla) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  function preguntas(c) {
    const r = P.planta(c.d);
    const casa = c.d.dosisCasa > 0;
    const esquema = c.d.ingesta === 'absoluta' ? 'absoluta' : r.esquema;
    const kPeso = casa ? null : Math.round(r.ukg * (c.d.ingesta === 'absoluta' ? 2 : 1) * 100) / 100;
    const qEsquema = { k: 'esquema', titulo: 'Esquema', pregunta: '¿Qué esquema eliges?', correcta: esquema,
      opciones: [['basalbolo', 'Basal-bolo'], ['basal', 'Solo basal'], ['absoluta', 'Solo la mitad basal (dieta absoluta)'], ['correccion', 'Solo corrección']],
      exp: esquema === 'absoluta' ? 'En dieta absoluta no se pone rápida de comidas: se calcula la dosis total y se pone solo la mitad, como basal.'
        : esquema === 'basal' ? 'En una persona mayor frágil que come poco, una pauta solo con basal es más segura. La corrección sola no basta: no es una pauta, solo corrige tarde.'
          : 'Si come y la glucemia está alta, basal-bolo: basal para el ayuno y rápida para las comidas. La corrección sola no basta.' };
    const qDosis = casa
      ? { k: 'dosis', titulo: 'Dosis de partida', pregunta: '¿De dónde partes para calcular la dosis?', correcta: 'casa',
        opciones: [['peso', 'Calcular por peso'], ['casa', 'De su dosis total en casa (36 UI/día)']],
        exp: 'Si ya se pinchaba insulina y tenía buen control, se parte de su dosis total de casa y se reparte en basal-bolo.' }
      : { k: 'dosis', titulo: 'UI/kg/día', pregunta: '¿Cuántas UI/kg/día le corresponden?', correcta: coma(kPeso),
        opciones: baraja([...new Set([kPeso, 0.15, 0.2, 0.3, 0.4, 0.5].map((v) => Math.round(v * 100) / 100))].slice(0, 5), c.id).map((v) => [coma(v), coma(v) + ' UI/kg/día']),
        exp: r.motivos.filter((m) => !/Dieta absoluta/.test(m)).join(' · ') + '.' };
    const buena = pautaTexto(r);
    const alt = [
      pautaTexto({ basal: Math.round(r.basal * 1.5), prandial: Math.round(r.prandial * 1.5) }),
      r.prandial > 0 ? pautaTexto({ basal: r.dtd, prandial: 0 }) : pautaTexto({ basal: Math.round(r.basal / 2), prandial: Math.round(r.basal / 6) }),
      pautaTexto({ basal: Math.max(2, Math.round(r.basal * 0.6)), prandial: r.prandial > 0 ? Math.max(1, Math.round(r.prandial * 0.6)) : 0 }),
    ];
    const qPauta = { k: 'pauta', titulo: 'Dosis total y reparto', pregunta: 'Calcula la dosis total y repártela. ¿Qué pauta escribes?', correcta: buena,
      opciones: baraja([...new Set([buena, ...alt])], c.id + 'p').map((t) => [t, t]), exp: r.calculo + (r.prandial > 0 ? ' La rápida se reparte a partes iguales: ' + r.prandial * 3 + ' ÷ 3 = ' + r.prandial + ' UI por comida.' : '') };
    const qCol = { k: 'columna', titulo: 'Corrección', pregunta: 'Dosis total: ' + r.dtd + ' UI/día. ¿Qué columna de la escala de corrección usas?', correcta: String(r.columna),
      opciones: P.COLUMNAS.map((t, i) => [String(i), t]), exp: 'La columna depende de la dosis total diaria: con más insulina, más resistencia y más corrección por cada tramo de glucemia.' };
    const aj = P.ajusteBasal(c.ayunas);
    const qAjuste = { k: 'ajuste', titulo: 'Ajuste a las 48 h', pregunta: 'A las 48 h, la glucemia en ayunas está en ' + c.ayunas + ' mg/dl. ¿Qué haces con la basal?', correcta: String(aj.ui),
      opciones: [['6', 'Subir 6 UI'], ['4', 'Subir 4 UI'], ['2', 'Subir 2 UI'], ['0', 'No tocarla'], ['-4', 'Bajar 4 UI'], ['-6', 'Bajar 6 UI']], exp: aj.txt + ' La basal se ajusta con la glucemia en ayunas; la rápida, con la de antes de la comida siguiente.' };
    return [qEsquema, qDosis, qPauta, qCol, qAjuste];
  }

  let actual = 0, paso = 0, resp = {}, aciertos = 0;
  function pintarCaso() {
    const c = CASOS[actual];
    $('#tituloCaso').textContent = 'Caso ' + (actual + 1) + ' de ' + CASOS.length;
    $('#casos').innerHTML = CASOS.map((x, i) => '<button type="button" class="caso" data-caso="' + i + '" aria-pressed="' + (i === actual) + '">' + (i + 1) + '</button>').join('');
    const qs = preguntas(c);
    let h = '<p class="clinica">' + esc(c.texto) + '</p>';
    qs.forEach((q, i) => {
      if (i > paso) return;
      const hecho = i < paso;
      h += '<section class="paso' + (hecho ? ' hecho' : ' activo') + '"><h3><span class="num">' + (i + 1) + '</span>' + q.titulo + '</h3><p class="pregunta">' + esc(q.pregunta) + '</p><div class="opciones" role="group" aria-label="' + esc(q.titulo) + '">';
      for (const [v, t] of q.opciones) {
        const elegida = resp[q.k] === v;
        let cls = 'opcion';
        if (hecho) cls += v === q.correcta ? ' bien' : (elegida ? ' mal' : '');
        h += '<button type="button" class="' + cls + '" data-k="' + q.k + '" data-v="' + esc(v) + '" aria-pressed="' + elegida + '"' + (hecho ? ' disabled' : '') + '>' + esc(t) + '</button>';
      }
      h += '</div>';
      if (hecho) {
        const ok = resp[q.k] === q.correcta;
        h += '<div class="explica ' + (ok ? 'ok' : 'ko') + '" role="status"><strong>' + (ok ? 'Correcto.' : 'Revisa: ' + esc((q.opciones.find((o) => o[0] === q.correcta) || [0, q.correcta])[1]) + '.') + '</strong> ' + esc(q.exp) + '</div>';
      } else h += '<button type="button" class="comprobar" id="comprobar"' + (resp[q.k] != null ? '' : ' disabled') + '>Comprobar</button>';
      h += '</section>';
    });
    if (paso >= qs.length) {
      h += '<section class="final" role="status"><h3>Resultado: ' + aciertos + ' de ' + qs.length + '</h3><p class="pautaFinal"><b>Pauta:</b> ' + esc(pautaTexto(P.planta(c.d))) + ' + corrección según la escala.</p>' +
        '<div class="accionesFinal"><button type="button" class="comprobar" id="siguiente">Siguiente caso →</button><button type="button" class="secundario" id="repetir">Repetir este caso</button></div></section>';
    }
    $('#pasos').innerHTML = h;
  }
  function abrir(i) { actual = (i + CASOS.length) % CASOS.length; paso = 0; resp = {}; aciertos = 0; pintarCaso(); }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c) { est[b.dataset.c] = b.dataset.v; calcular(); return; }
    if (b.dataset.caso != null) { abrir(Number(b.dataset.caso)); return; }
    if (b.classList.contains('opcion') && b.dataset.k && !b.disabled) { resp[b.dataset.k] = b.dataset.v; pintarCaso(); return; }
    if (b.id === 'comprobar') {
      const q = preguntas(CASOS[actual])[paso];
      if (resp[q.k] === q.correcta) aciertos++;
      paso++; pintarCaso();
      const sig = document.querySelector('#pasos .paso.activo, #pasos .final');
      if (sig && sig.scrollIntoView) sig.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (b.id === 'siguiente') abrir(actual + 1);
    if (b.id === 'repetir') abrir(actual);
  });
  $('#peso').addEventListener('input', calcular);

  // Tabla de corrección y de ajuste, sacadas de la calculadora para que coincidan siempre.
  const rango = (a, b) => (b === Infinity ? '>' + (a - 1) : a + '–' + b);
  $('#tablaCorreccion').innerHTML = '<thead><tr><th scope="col">Glucemia (mg/dl)</th>' + P.COLUMNAS.map((c) => '<th scope="col">' + c + '</th>').join('') + '</tr></thead><tbody>' +
    P.ESCALA.map(([a, b, u]) => '<tr><td>' + rango(a, b) + '</td>' + u.map((x) => '<td>' + (x > 0 ? '+' + x : x) + '</td>').join('') + '</tr>').join('') + '</tbody>';
  $('#tablaAjuste').innerHTML = '<tbody>' + [220, 190, 160, 120, 90, 70].map((g) => { const a = P.ajusteBasal(g); return '<tr><td>' + esc(a.txt.split(':')[0]) + '</td><td>' + esc(a.txt.split(':')[1].trim()) + '</td></tr>'; }).join('') + '</tbody>';
  $('#reglaGuia').innerHTML = regla(null);

  window.FORMACION_INSULINA = { CASOS, preguntas, pautaTexto };
  calcular();
  abrir(0);
})();
