// Formación · ECG: lector guiado. Paso 1 = descripción en 6 parámetros; paso 2 = impresión clínica.
'use strict';
(function () {
  const M = window.ECG_MOTOR;
  const CASOS = window.ECG_CASOS;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ms = (s) => Math.round(s * 1000);
  const cuadritos = (s) => String(Math.round(s * 25 * 10) / 10).replace('.', ',');

  const OPC = {
    fc: [['<60', 'Menos de 60 lpm'], ['60-100', 'Entre 60 y 100 lpm'], ['>100', 'Más de 100 lpm']],
    ritmo: [['sinusal', 'Sinusal'], ['fa', 'Fibrilación auricular'], ['flutter', 'Flutter auricular'], ['bav2', 'Bloqueo AV de 2.º grado'], ['bav3', 'Bloqueo AV completo'], ['mp', 'Ritmo de marcapasos']],
    pr: [['normal', 'Normal (120–200 ms)'], ['largo', 'Largo (más de 200 ms)'], ['corto', 'Corto (menos de 120 ms)'], ['variable', 'Variable'], ['sinP', 'No hay ondas P']],
    qrs: [['estrecho', 'Estrecho (menos de 120 ms)'], ['ancho', 'Ancho (120 ms o más)']],
    qt: [['normal', 'Normal'], ['largo', 'Largo']],
    eje: [['normal', 'Normal (I + y aVF +)'], ['izquierdo', 'Izquierdo (I + y aVF −)'], ['derecho', 'Derecho (I − y aVF +)'], ['indeterminado', 'Indeterminado (I − y aVF −)']],
    hvi: [['no', 'No'], ['si', 'Sí'], ['novalorable', 'No valorable (QRS ancho)']],
    qrst: [['normal', 'Sin alteraciones agudas'], ['elevacion', 'Elevación del ST'], ['descenso', 'Descenso del ST o T negativas'], ['picudas', 'T altas y picudas'], ['secundarias', 'Cambios secundarios a QRS ancho o preexcitación']],
  };
  const texto = (k, v) => (OPC[k].find((o) => o[0] === v) || [v, v])[1];

  /** Orden estable de las opciones del diagnóstico (no siempre la correcta primero). */
  function barajar(lista, semilla) {
    const a = lista.map((x, i) => [x, i]);
    let s = 0; for (const ch of semilla) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a.map((x) => x[0]);
  }

  function pasos(c, m) {
    const t = c.trazo;
    const regular = t.ritmo === 'sinusal' || t.ritmo === 'flutter' || t.ritmo === 'mp';
    const pr = t.pr ? 'PR ≈ ' + ms(t.pr) + ' ms (' + cuadritos(t.pr) + ' cuadritos). ' : (t.ritmo === 'wenckebach' ? 'El PR cambia de un latido a otro. ' : (t.ritmo === 'bav3' ? 'Las P no guardan relación con los QRS, así que no hay un PR fijo. ' : 'No hay ondas P, así que no hay PR. '));
    const ancho = c.r.qrs === 'ancho';
    return [
      { k: ['fc'], n: '1', titulo: 'Frecuencia', pregunta: '¿A qué frecuencia van los QRS?', opciones: { fc: OPC.fc },
        exp: 'En la tira de ritmo de 10 segundos hay ' + m.nQRS + ' QRS: ' + m.nQRS + ' × 6 ≈ ' + m.fc + ' lpm.' + (regular ? ' Al ser regular, también vale dividir 300 entre los cuadros grandes que hay entre dos R.' : ' Si el ritmo es irregular, este método (contar en 10 s y multiplicar por 6) es el fiable.') },
      { k: ['ritmo'], n: '2', titulo: 'Ritmo', pregunta: '¿Qué ritmo es? Fíjate en la tira de II: ¿hay P?, ¿son positivas en II?, ¿es regular?, ¿cada P va seguida de su QRS?', opciones: { ritmo: OPC.ritmo }, exp: c.notaRitmo },
      { k: ['pr', 'qrs', 'qt'], n: '3', titulo: 'Intervalos', pregunta: 'Mide el PR, el QRS y el QT. Cada cuadro grande son 200 ms.', opciones: { pr: OPC.pr, qrs: OPC.qrs, qt: OPC.qt }, rotulos: { pr: 'PR', qrs: 'QRS', qt: 'QT' },
        exp: pr + 'QRS ≈ ' + ms(t.qrs) + ' ms' + (ancho ? ' (ancho: más de medio cuadro grande). ' : ' (menos de medio cuadro grande). ') +
          'QT ≈ ' + ms(t.qt) + ' ms con un RR de ' + ms(m.rr) + ' ms (QT corregido ≈ ' + ms(m.qtc) + ' ms). ' +
          (c.r.qt === 'largo' ? 'Acaba más allá de la mitad del RR: QT largo.' : 'Regla rápida: el QT no debe pasar de la mitad del RR (vale con frecuencias de 60 a 100).') },
      { k: ['eje'], n: '4', titulo: 'Eje', pregunta: '¿Cómo es el eje? Mira si el QRS es sobre todo positivo o negativo en I y en aVF.', opciones: { eje: OPC.eje },
        exp: 'El QRS es ' + (m.I >= 0 ? 'positivo' : 'negativo') + ' en I y ' + (m.aVF >= 0 ? 'positivo' : 'negativo') + ' en aVF: eje ' + texto('eje', m.eje).split(' (')[0].toLowerCase() + '.' +
          (c.id === 'hai' ? ' Además es negativo en II: el eje pasa de −45°.' : '') },
      { k: ['hvi'], n: '5', titulo: 'Hipertrofia ventricular izquierda', pregunta: '¿Hay criterios de voltaje de HVI? S en V1 o V2 + R en V5 o V6 ≥35 mm, o R en aVL ≥12 mm.', opciones: { hvi: OPC.hvi },
        exp: c.r.hvi === 'novalorable'
          ? 'Con un QRS ancho por bloqueo de rama, escape ventricular o marcapasos, los criterios de voltaje no sirven.'
          : 'S más profunda en V1–V2: ' + Math.round(m.sV) + ' mm; R más alta en V5–V6: ' + Math.round(m.rV) + ' mm; suma ' + Math.round(m.sokolow) + ' mm. R en aVL: ' + Math.round(m.rAVL) + ' mm.' + (c.r.hvi === 'si' ? ' Cumple criterios.' : ' No cumple criterios.') },
      { k: ['qrst'], n: '6', titulo: 'Q, R, ST y T', pregunta: 'Revisa las 11 derivaciones (aVR aparte): ondas Q, progresión de la R de V1 a V6 (la transición suele estar en V2–V4), ST y T. ¿Qué destaca?', opciones: { qrst: OPC.qrst }, exp: c.notaQrst },
      { k: ['dx'], n: 'Paso 2', titulo: 'Impresión clínica', clinica: true, pregunta: 'Ahora sí, junta la descripción con la clínica. ¿Cuál es tu impresión?', opciones: { dx: barajar(c.dx, c.id).map((d) => [d, d]) }, exp: c.notaDx, enlace: c.enlace },
    ];
  }

  function lectura(c, m) {
    const r = c.r;
    const partes = [
      texto('ritmo', r.ritmo) === 'Sinusal' ? 'Ritmo sinusal' : texto('ritmo', r.ritmo),
      'a unos ' + m.fc + ' lpm',
      r.pr === 'sinP' ? 'sin ondas P' : (r.pr === 'variable' ? 'PR variable' : 'PR ' + texto('pr', r.pr).split(' (')[0].toLowerCase()),
      'QRS ' + texto('qrs', r.qrs).split(' (')[0].toLowerCase(),
      'QT ' + texto('qt', r.qt).toLowerCase(),
      'eje ' + texto('eje', r.eje).split(' (')[0].toLowerCase(),
      r.hvi === 'si' ? 'criterios de HVI' : (r.hvi === 'no' ? 'sin criterios de HVI' : null),
      texto('qrst', r.qrst).toLowerCase(),
    ].filter(Boolean);
    const dx = /^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(c.dx[0]) ? c.dx[0].charAt(0).toLowerCase() + c.dx[0].slice(1) : c.dx[0];
    return partes.join(', ') + '. Impresión: ' + dx + '.';
  }

  let actual = 0, paso = 0, aciertos = 0, total = 0;
  const hechos = new Set();
  const correcta = (c, k) => (k === 'dx' ? c.dx[0] : c.r[k]);

  function pintarSelector() {
    $('#casos').innerHTML = CASOS.map((c, i) => '<button type="button" class="caso' + (hechos.has(i) ? ' hecho' : '') + '" data-caso="' + i + '" aria-pressed="' + (i === actual) + '" aria-label="Caso ' + (i + 1) + (hechos.has(i) ? ', hecho' : '') + '">' + (i + 1) + '</button>').join('');
  }

  function abrirCaso(i) {
    actual = (i + CASOS.length) % CASOS.length; paso = 0; aciertos = 0; total = 0;
    const c = CASOS[actual];
    $('#tituloCaso').textContent = 'Caso ' + (actual + 1) + ' de ' + CASOS.length;
    $('#ecg').innerHTML = M.dibujar(c.trazo, 'Electrocardiograma del caso ' + (actual + 1));
    pintarSelector();
    pintarPasos();
  }

  function pintarPasos() {
    const c = CASOS[actual];
    const m = M.medir(c.trazo);
    const lista = pasos(c, m);
    let h = '';
    lista.forEach((p, i) => {
      if (i > paso) return;
      const hecho = i < paso;
      h += '<section class="paso' + (hecho ? ' hecho' : ' activo') + '" data-paso="' + i + '"><h3><span class="num">' + p.n + '</span>' + p.titulo + '</h3>';
      if (p.clinica) h += '<p class="clinicaPaso">' + esc(c.clinica) + '</p>';
      h += '<p class="pregunta">' + esc(p.pregunta) + '</p>';
      for (const k of p.k) {
        if (p.rotulos) h += '<p class="subrotulo" id="rot_' + k + '">' + p.rotulos[k] + '</p>';
        h += '<div class="opciones" role="group" aria-label="' + esc(p.rotulos ? p.rotulos[k] : p.titulo) + '" data-k="' + k + '">';
        for (const [v, t] of p.opciones[k]) {
          const elegido = respuestas[k] === v;
          let cls = 'opcion';
          if (hecho) cls += v === correcta(c, k) ? ' bien' : (elegido ? ' mal' : '');
          else if (elegido) cls += ' elegida';
          h += '<button type="button" class="' + cls + '" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + elegido + '"' + (hecho ? ' disabled' : '') + '>' + esc(t) + '</button>';
        }
        h += '</div>';
      }
      if (hecho) {
        const ok = p.k.every((k) => respuestas[k] === correcta(c, k));
        h += '<div class="explica ' + (ok ? 'ok' : 'ko') + '" role="status"><strong>' + (ok ? 'Correcto.' : 'Revisa: ' + p.k.map((k) => (p.rotulos ? p.rotulos[k] + ' ' : '') + (k === 'dx' ? c.dx[0] : texto(k, c.r[k]).split(' (')[0].toLowerCase())).join(', ') + '.') + '</strong> ' + esc(p.exp) +
          (p.enlace ? ' <a href="' + p.enlace.href + '">' + esc(p.enlace.texto) + ' →</a>' : '') + '</div>';
      } else {
        const listo = p.k.every((k) => respuestas[k] != null);
        h += '<button type="button" class="comprobar" id="comprobar"' + (listo ? '' : ' disabled') + '>Comprobar</button>';
      }
      h += '</section>';
    });
    if (paso >= lista.length) {
      h += '<section class="final" role="status"><h3>Resultado: ' + aciertos + ' de ' + total + '</h3>' +
        '<p class="rotuloLectura">Así quedaría la lectura en la historia clínica:</p><p class="lectura">' + esc(lectura(c, m)) + '</p>' +
        '<div class="accionesFinal"><button type="button" class="comprobar" id="siguiente">Siguiente caso →</button><button type="button" class="secundario" id="repetir">Repetir este caso</button></div></section>';
    }
    $('#pasos').innerHTML = h;
  }

  let respuestas = {};
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.caso != null) { respuestas = {}; abrirCaso(Number(b.dataset.caso)); return; }
    if (b.id === 'azar') { respuestas = {}; let n; do { n = Math.floor(Math.random() * CASOS.length); } while (CASOS.length > 1 && n === actual); abrirCaso(n); return; }
    if (b.classList.contains('opcion') && !b.disabled) { respuestas[b.dataset.k] = b.dataset.v; pintarPasos(); return; }
    if (b.id === 'comprobar') {
      const c = CASOS[actual];
      const p = pasos(c, M.medir(c.trazo))[paso];
      for (const k of p.k) { total++; if (respuestas[k] === correcta(c, k)) aciertos++; }
      paso++;
      if (paso >= 7) hechos.add(actual);
      pintarPasos();
      pintarSelector();
      const sig = document.querySelector('.paso.activo, .final');
      if (sig && sig.scrollIntoView) sig.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (b.id === 'siguiente') { respuestas = {}; abrirCaso(actual + 1); return; }
    if (b.id === 'repetir') { respuestas = {}; abrirCaso(actual); }
  });

  abrirCaso(0);
})();
