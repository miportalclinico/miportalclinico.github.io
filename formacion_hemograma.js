// Formación · Hemograma paso a paso: casos guiados. Pasos 1-5 = descripción del hemograma; paso 2 = impresión clínica.
'use strict';
(function () {
  const H = window.HEMOGRAMA;
  const CASOS = H.CASOS;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (v, d) => (v == null ? '—' : Number(v).toFixed(d).replace('.', ','));

  const OPC = {
    anemia: [['no', 'No'], ['si', 'Sí']],
    tamano: [['micro', 'Microcítica (VCM <80)'], ['normo', 'Normocítica (80–100)'], ['macro', 'Macrocítica (VCM >100)']],
    regeneracion: [['alta', 'Altos: la médula responde (pérdida o destrucción)'], ['baja', 'No elevados: falla la producción']],
    blanca: [['normal', 'Normal'], ['neutrofilia', 'Neutrofilia'], ['neutropenia', 'Neutropenia'], ['linfocitosis', 'Linfocitosis'], ['linfopenia', 'Linfopenia'], ['eosinofilia', 'Eosinofilia'], ['monocitosis', 'Monocitosis']],
    plaquetas: [['normal', 'Normales'], ['trombopenia', 'Trombopenia'], ['trombocitosis', 'Trombocitosis']],
    series: [['1', 'Una'], ['2', 'Dos'], ['3', 'Las tres']],
  };
  const texto = (k, v) => (OPC[k].find((o) => o[0] === v) || [v, v])[1];
  const corto = (k, v) => texto(k, v).split(' (')[0].split(':')[0];

  /** Filas del informe: [clave, decimales, sangría]. */
  const FILAS = [
    ['Serie roja'], ['hb', 1], ['hties', 2], ['hto', 1], ['vcm', 0], ['hcm', 1], ['chcm', 1], ['ade', 1], ['ret', 0],
    ['Serie blanca'], ['leu', 1], ['neu', 2, 1], ['lin', 2, 1], ['mon', 2, 1], ['eos', 2, 1], ['bas', 2, 1],
    ['Plaquetas'], ['plq', 0],
  ];

  function informe(c) {
    const h = H.completar(c.h);
    let t = '<table class="informe"><caption>Hemograma · ' + (c.sexo === 'M' ? 'mujer' : 'varón') + ', ' + c.edad + ' años</caption><thead><tr><th scope="col">Prueba</th><th scope="col">Resultado</th><th scope="col">Unidades</th><th scope="col">Referencia</th></tr></thead><tbody>';
    for (const [k, d, sangria] of FILAS) {
      if (d == null) { t += '<tr class="grupo"><th scope="rowgroup" colspan="4">' + k + '</th></tr>'; continue; }
      if (h[k] == null) continue;
      const R = H.REF[k], r = H.rango(k, c.sexo);
      const marca = h[k] < r[0] ? 'bajo' : (h[k] > r[1] ? 'alto' : '');
      let extra = '';
      if (sangria) extra = ' <span class="pct">(' + Math.round(h[k] / h.leu * 100) + ' %)</span>';
      if (k === 'ret') extra = ' <span class="pct">(' + num(h.retPct, 1) + ' %)</span>';
      t += '<tr' + (marca ? ' class="' + marca + '"' : '') + '><th scope="row"' + (sangria ? ' class="sub"' : '') + '>' + R.nombre + '</th><td>' + num(h[k], d) + extra +
        (marca ? ' <span class="flecha" aria-label="' + marca + '">' + (marca === 'alto' ? '▲' : '▼') + '</span>' : '') + '</td><td>' + R.u + '</td><td>' + num(r[0], d) + '–' + num(r[1], d) + '</td></tr>';
    }
    return t + '</tbody></table>';
  }

  function pasos(c) {
    const L = H.leer(c), h = L.h, rh = H.rango('hb', c.sexo);
    const lista = [];
    lista.push({ k: ['anemia', 'tamano'], n: '1', titulo: 'Serie roja', pregunta: '¿Hay anemia? ¿Cómo es el tamaño de los hematíes?', rotulos: { anemia: 'Anemia', tamano: 'Tamaño (VCM)' },
      exp: 'Hb ' + num(h.hb, 1) + ' g/dl; en ' + (c.sexo === 'M' ? 'mujeres' : 'varones') + ' es anemia por debajo de ' + num(rh[0], 0) + '. ' + (L.anemia === 'si' ? 'Hay anemia' : 'No hay anemia') +
        '. VCM ' + h.vcm + ' fl: ' + corto('tamano', L.tamano).toLowerCase() + '.' + (c.notaRoja ? ' ' + c.notaRoja : '') });
    if (L.regeneracion) lista.push({ k: ['regeneracion'], n: '2', titulo: 'Reticulocitos', pregunta: '¿Cómo están los reticulocitos? Usa el valor absoluto: por encima de 100 ×10³/µl, la médula está fabricando más hematíes.',
      exp: 'Reticulocitos ' + h.ret + ' ×10³/µl. ' + (L.regeneracion === 'alta' ? 'La médula responde: la anemia es por pérdida (hemorragia) o por destrucción (hemólisis).' : 'La médula no compensa: el problema está en la fabricación (falta de hierro, B12 o fólico, inflamación, riñón o médula).') });
    const vb = ['neu', 'lin', 'mon', 'eos'].map((k) => H.REF[k].nombre + ' ' + num(h[k], 2)).join(' · ');
    lista.push({ k: ['blanca'], n: String(lista.length + 1), titulo: 'Serie blanca', pregunta: '¿Cuál es la alteración principal de los leucocitos? Mira los valores absolutos de cada tipo, no el total ni los porcentajes.', opciones: OPC.blanca,
      exp: vb + ' ×10³/µl. ' + (L.blancos.length ? 'Alterado: ' + L.blancos.join(' y ') + '.' : 'Todos dentro de lo normal.') + (c.notaBlanca ? ' ' + c.notaBlanca : '') });
    lista.push({ k: ['plaquetas'], n: String(lista.length + 1), titulo: 'Plaquetas', pregunta: '¿Cómo están las plaquetas?',
      exp: 'Plaquetas ' + h.plq + ' ×10³/µl (normal 150–450). ' + (c.notaPlq || (L.plaquetas === 'normal' ? 'Normales.' : '')) });
    lista.push({ k: ['series'], n: String(lista.length + 1), titulo: 'Visión de conjunto', pregunta: '¿Cuántas series están alteradas? Cuando fallan dos o tres a la vez, hay que pensar en la médula ósea.',
      exp: (L.series === '1' ? 'Solo una serie alterada.' : (L.series === '2' ? 'Dos series alteradas: buscar una causa común.' : 'Las tres series bajas: pancitopenia. Mirar siempre el frotis.')) });
    lista.push({ k: ['dx'], n: 'Paso 2', titulo: 'Impresión clínica', clinica: true, pregunta: 'Ahora sí, junta el hemograma con la clínica y los demás datos. ¿Cuál es tu impresión?', opciones: barajar(c.dx, c.id).map((d) => [d, d]), exp: c.notaDx });
    return { lista, L };
  }

  function barajar(lista, semilla) {
    const a = lista.slice();
    let s = 0; for (const ch of semilla) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function correcta(c, L, k) { return k === 'dx' ? c.dx[0] : L[k]; }

  /** Frase para la historia clínica. */
  function lectura(c) {
    const L = H.leer(c), h = L.h, partes = [];
    if (L.anemia === 'si') partes.push('Anemia ' + corto('tamano', L.tamano).toLowerCase() + (L.regeneracion ? (L.regeneracion === 'alta' ? ' regenerativa' : ' arregenerativa') : '') + ' (Hb ' + num(h.hb, 1) + ' g/dl, VCM ' + h.vcm + ' fl)');
    else partes.push('Sin anemia (Hb ' + num(h.hb, 1) + ' g/dl)');
    partes.push(L.blancos.length ? L.blancos.join(' y ') + ' (neutrófilos ' + num(h.neu, 2) + ', linfocitos ' + num(h.lin, 2) + ' ×10³/µl)' : 'serie blanca normal');
    partes.push(L.plaquetas === 'normal' ? 'plaquetas normales' : L.plaquetas + ' (' + h.plq + ' ×10³/µl)');
    const dx = c.dx[0].charAt(0).toLowerCase() + c.dx[0].slice(1);
    return partes.join(', ') + '. Impresión: ' + dx + '.';
  }

  let actual = 0, paso = 0, aciertos = 0, total = 0, respuestas = {};
  const hechos = new Set();

  function pintarSelector() {
    $('#casos').innerHTML = CASOS.map((c, i) => '<button type="button" class="caso' + (hechos.has(i) ? ' hecho' : '') + '" data-caso="' + i + '" aria-pressed="' + (i === actual) + '" aria-label="Caso ' + (i + 1) + (hechos.has(i) ? ', hecho' : '') + '">' + (i + 1) + '</button>').join('');
  }

  function abrirCaso(i) {
    actual = (i + CASOS.length) % CASOS.length; paso = 0; aciertos = 0; total = 0; respuestas = {};
    $('#tituloCaso').textContent = 'Caso ' + (actual + 1) + ' de ' + CASOS.length;
    $('#informe').innerHTML = informe(CASOS[actual]);
    pintarSelector();
    pintarPasos();
  }

  function pintarPasos() {
    const c = CASOS[actual];
    const { lista, L } = pasos(c);
    let h = '';
    lista.forEach((p, i) => {
      if (i > paso) return;
      const hecho = i < paso;
      h += '<section class="paso' + (hecho ? ' hecho' : ' activo') + '"><h3><span class="num">' + p.n + '</span>' + p.titulo + '</h3>';
      if (p.clinica) h += '<p class="clinicaPaso">' + esc(c.clinica) + '</p><p class="otros"><strong>Otros datos:</strong> ' + esc(c.otros) + '</p>';
      h += '<p class="pregunta">' + esc(p.pregunta) + '</p>';
      for (const k of p.k) {
        const ops = p.opciones || OPC[k];
        if (p.rotulos) h += '<p class="subrotulo">' + p.rotulos[k] + '</p>';
        h += '<div class="opciones" role="group" aria-label="' + esc(p.rotulos ? p.rotulos[k] : p.titulo) + '">';
        for (const [v, t] of ops) {
          const elegido = respuestas[k] === v;
          let cls = 'opcion';
          if (hecho) cls += v === correcta(c, L, k) ? ' bien' : (elegido ? ' mal' : '');
          h += '<button type="button" class="' + cls + '" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + elegido + '"' + (hecho ? ' disabled' : '') + '>' + esc(t) + '</button>';
        }
        h += '</div>';
      }
      if (hecho) {
        const ok = p.k.every((k) => respuestas[k] === correcta(c, L, k));
        h += '<div class="explica ' + (ok ? 'ok' : 'ko') + '" role="status"><strong>' + (ok ? 'Correcto.' : 'Revisa: ' + p.k.map((k) => (k === 'dx' ? c.dx[0] : corto(k, L[k]).toLowerCase())).join(', ') + '.') + '</strong> ' + esc(p.exp) + '</div>';
      } else {
        const listo = p.k.every((k) => respuestas[k] != null);
        h += '<button type="button" class="comprobar" id="comprobar"' + (listo ? '' : ' disabled') + '>Comprobar</button>';
      }
      h += '</section>';
    });
    if (paso >= lista.length) {
      h += '<section class="final" role="status"><h3>Resultado: ' + aciertos + ' de ' + total + '</h3>' +
        '<p class="rotuloLectura">Así quedaría en la historia clínica:</p><p class="lectura">' + esc(lectura(c)) + '</p>' +
        '<div class="accionesFinal"><button type="button" class="comprobar" id="siguiente">Siguiente caso →</button><button type="button" class="secundario" id="repetir">Repetir este caso</button></div></section>';
    }
    $('#pasos').innerHTML = h;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !b.closest('#casoPanel')) return;
    if (b.dataset.caso != null) { abrirCaso(Number(b.dataset.caso)); return; }
    if (b.id === 'azar') { let n; do { n = Math.floor(Math.random() * CASOS.length); } while (n === actual); abrirCaso(n); return; }
    if (b.classList.contains('opcion') && !b.disabled) { respuestas[b.dataset.k] = b.dataset.v; pintarPasos(); return; }
    if (b.id === 'comprobar') {
      const c = CASOS[actual];
      const { lista, L } = pasos(c);
      for (const k of lista[paso].k) { total++; if (respuestas[k] === correcta(c, L, k)) aciertos++; }
      paso++;
      if (paso >= lista.length) hechos.add(actual);
      pintarPasos(); pintarSelector();
      const sig = document.querySelector('.paso.activo, .final');
      if (sig && sig.scrollIntoView) sig.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (b.id === 'siguiente') { abrirCaso(actual + 1); return; }
    if (b.id === 'repetir') abrirCaso(actual);
  });

  window.FORMACION_HEMOGRAMA = { pasos, lectura, OPC };
  abrirCaso(0);
})();
