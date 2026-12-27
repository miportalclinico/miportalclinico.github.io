// Formación · Gasometría paso a paso: tablas de compensación y casos guiados.
// Orden: anión gap, bicarbonato, pCO₂, pH y, por último, la clínica.
'use strict';
(function () {
  const G = window.GASOMETRIA;
  const CASOS = G.CASOS;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (v, d) => Number(v).toFixed(d || 0).replace('.', ',').replace('-', '−');

  const OPC = {
    ag_: [['normal', 'Normal (12 o menos)'], ['alto', 'Alto (más de 12)']],
    met: [
      ['cl', 'HCO₃ bajo: acidosis con anión gap normal'], ['normal', 'HCO₃ normal: nada metabólico'], ['alc', 'HCO₃ alto: alcalosis metabólica o compensación'],
      ['ag', 'Parecidos: solo acidosis con anión gap alto'], ['ag_cl', 'El HCO₃ ha bajado mucho más: hay además una acidosis con gap normal'], ['ag_alc', 'El HCO₃ ha bajado mucho menos: hay además una alcalosis metabólica'],
    ],
    pco2: [['esperable', 'La que toca'], ['alta', 'Más alta: acidosis respiratoria'], ['baja', 'Más baja: alcalosis respiratoria']],
    ph: [['acidemia', 'Bajo (acidemia)'], ['normal', 'Normal'], ['alcalemia', 'Alto (alcalemia)']],
    tiempo: [['aguda', 'Agudo'], ['cronica', 'Crónico'], ['sobre', 'Crónico agudizado']],
  };
  const MET = {
    cl: 'acidosis metabólica con anión gap normal', normal: 'sin trastorno metabólico', alc: 'alcalosis metabólica',
    ag: 'acidosis metabólica con anión gap alto', ag_cl: 'acidosis metabólica con anión gap alto y otra con anión gap normal', ag_alc: 'acidosis metabólica con anión gap alto y alcalosis metabólica',
  };
  const TIEMPO = { aguda: 'aguda', cronica: 'crónica', sobre: 'crónica agudizada' };
  const texto = (k, v) => OPC[k].find((o) => o[0] === v)[1];
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function informe(c) {
    const g = G.leer(c).g;
    const fila = (k) => {
      const R = G.REF[k], marca = g[k] < R.r[0] ? 'bajo' : (g[k] > R.r[1] ? 'alto' : '');
      return '<tr' + (marca ? ' class="' + marca + '"' : '') + '><th scope="row">' + R.nombre + '</th><td>' + num(g[k], R.d) +
        (marca ? ' <span class="flecha" role="img" aria-label="' + marca + '">' + (marca === 'alto' ? '▲' : '▼') + '</span>' : '') + '</td><td>' + R.u + '</td><td>' + num(R.r[0], R.d) + '–' + num(R.r[1], R.d) + '</td></tr>';
    };
    const grupo = (t) => '<tr class="grupo"><th scope="rowgroup" colspan="4">' + t + '</th></tr>';
    return '<table class="informe"><caption>' + (c.sexo === 'M' ? 'Mujer' : 'Varón') + ', ' + c.edad + ' años</caption><thead><tr><th scope="col">Prueba</th><th scope="col">Resultado</th><th scope="col">Unidades</th><th scope="col">Referencia</th></tr></thead><tbody>' +
      grupo('Bioquímica') + ['na', 'k', 'cl', 'hco3'].map(fila).join('') + grupo('Gasometría arterial') + ['pco2', 'ph'].map(fila).join('') + '</tbody></table>';
  }

  /** Explicación del paso 2, con las cuentas hechas. */
  function expMet(c, L) {
    const g = L.g;
    if (L.ag_ === 'normal') {
      return 'HCO₃ ' + g.hco3 + ' (normal 21–28). ' + ({ cl: 'Está bajo y el gap es normal: se ha perdido bicarbonato o se ha ganado cloro (o compensa una alcalosis respiratoria crónica; el pH lo dirá).',
        normal: 'Está dentro de lo normal: no hay trastorno metabólico.', alc: 'Está alto: alcalosis metabólica o compensación de una hipercapnia crónica. La pCO₂ y el pH lo aclaran.' }[L.met]);
    }
    return 'El gap ha subido ' + L.dAG + ' (' + L.ag + ' − 10) y el HCO₃ ha bajado ' + num(L.dH) + ' (24 − ' + g.hco3 + '). ' +
      ({ ag: 'Se parecen: todo se explica por el ácido nuevo.', ag_cl: 'El HCO₃ ha bajado mucho más de lo que explica el ácido nuevo: hay otra acidosis, con gap normal.', ag_alc: 'El HCO₃ apenas ha bajado pese al ácido nuevo: hay una alcalosis metabólica que lo sube.' }[L.met]) + (c.notaMet ? ' ' + c.notaMet : '');
  }

  function expPco2(c, L) {
    const g = L.g, e = L.esp, normal = g.hco3 >= 21 && g.hco3 <= 28;
    return (normal ? 'Con el HCO₃ normal, la pCO₂ debe estar entre 35 y 48.' : 'Para un HCO₃ de ' + g.hco3 + ' se espera una pCO₂ de unos ' + num(Math.round(e.valor)) + '.') + ' Tiene ' + g.pco2 + ': ' +
      ({ esperable: normal ? 'normal.' : 'los pulmones compensan bien.', alta: 'ventila menos de lo que debería.', baja: 'ventila más de lo que toca.' }[L.pco2]) + (c.notaPco2 ? ' ' + c.notaPco2 : '');
  }

  function expPh(c, L) {
    const v = 'pH ' + num(L.g.ph, 2) + '. ';
    if (c.notaPh) return v + c.notaPh;
    if (L.respiratorio) {
      const alta = L.pco2 === 'alta', hNormal = L.met === 'normal';
      return v + 'Manda el problema respiratorio' + (hNormal ? '.' : ': el HCO₃ ' + (alta ? 'alto' : 'bajo') + ' tira del pH hacia el otro lado, así que es la compensación, no la causa.');
    }
    if (L.pco2 !== 'esperable' && L.ph === 'acidemia') return v + 'Los dos trastornos empujan hacia el mismo lado: por eso es tan bajo.';
    return v + (L.ph === 'normal' ? 'Los trastornos se anulan entre sí.' : 'Manda el trastorno metabólico; la compensación acerca el pH a lo normal, pero no lo iguala.');
  }

  function pasos(c) {
    const L = G.leer(c), g = L.g, lista = [];
    lista.push({ k: 'ag_', n: '1', titulo: 'Anión gap', pregunta: 'Calcula el anión gap: Na − Cl − HCO₃. ¿Cómo está?',
      exp: g.na + ' − ' + g.cl + ' − ' + g.hco3 + ' = ' + L.ag + '. ' + (L.ag_ === 'alto' ? 'Es alto: hay un ácido nuevo en la sangre, sea cual sea el pH.' : 'Es normal: no hay un ácido nuevo.') });
    lista.push({ k: 'met', n: '2', titulo: 'Bicarbonato', opciones: OPC.met.filter((o) => o[0].startsWith('ag') === (L.ag_ === 'alto')), exp: expMet(c, L),
      pregunta: L.ag_ === 'alto' ? 'El gap es alto. Compara cuánto ha subido (gap − 10) con cuánto ha bajado el HCO₃ (24 − HCO₃). Si se llevan menos de 5, son parecidos.' : 'El gap es normal, así que basta con mirar el HCO₃. ¿Cómo está?' });
    lista.push({ k: 'pco2', n: '3', titulo: 'pCO₂', pregunta: '¿La pCO₂ es la que corresponde a ese bicarbonato? Usa la tabla del paso 3.', exp: expPco2(c, L) });
    lista.push({ k: 'ph', n: '4', titulo: 'pH', pregunta: 'Ahora sí, el pH. ¿Hacia dónde se inclina la balanza?', exp: expPh(c, L) });
    if (L.respiratorio) lista.push({ k: 'tiempo', n: '+', titulo: 'Agudo o crónico', pregunta: 'El problema es respiratorio. Según el HCO₃, ¿desde cuándo?',
      exp: 'Con una pCO₂ de ' + g.pco2 + ' se espera un HCO₃ de unos ' + num(Math.round(L.h.aguda)) + ' si es agudo y de unos ' + num(Math.round(L.h.cronica)) + ' si es crónico. Tiene ' + g.hco3 + ': ' +
        ({ aguda: 'el riñón aún no ha tenido tiempo de compensar.', cronica: 'el riñón lleva días compensando.', sobre: 'entre los dos, algo nuevo sobre algo antiguo.' }[L.tiempo]) });
    lista.push({ k: 'dx', n: 'Clínica', titulo: 'Impresión clínica', clinica: true, pregunta: 'Junta la gasometría con el paciente. ¿Cuál es tu impresión?', opciones: barajar(c.dx, c.id).map((d) => [d, d]), exp: c.notaDx });
    return { lista, L };
  }

  function barajar(lista, semilla) {
    const a = lista.slice();
    let s = 0; for (const ch of semilla) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const correcta = (c, L, k) => (k === 'dx' ? c.dx[0] : L[k]);

  /** Frase para la historia clínica. */
  function lectura(c) {
    const L = G.leer(c), g = L.g, cifras = 'pH ' + num(g.ph, 2) + ', pCO₂ ' + g.pco2 + ' mmHg, HCO₃ ' + g.hco3 + ' mEq/L, anión gap ' + L.ag;
    const resp = L.pco2 === 'alta' ? 'acidosis respiratoria' : 'alcalosis respiratoria';
    let t;
    if (L.respiratorio) t = resp + ' ' + TIEMPO[L.tiempo];
    else if (L.met === 'normal') t = 'sin alteraciones del equilibrio ácido-base';
    else if (L.pco2 === 'esperable') t = MET[L.met] + (L.met === 'ag_alc' ? '' : ', con compensación respiratoria adecuada');
    else t = MET[L.met] + ', con ' + resp + ' añadida';
    const dx = c.dx[0].charAt(0).toLowerCase() + c.dx[0].slice(1);
    return mayus(t) + ' (' + cifras + '). Impresión: ' + dx + '.';
  }

  // ── Tablas de compensación, calculadas con las mismas reglas que corrigen los casos ──
  function pintarTablas() {
    const r = Math.round;
    $('#tablaMet').innerHTML = [40, 36, 32, 30, null, 20, 18, 16, 14, 12, 10, 8, 6].map((h) => (h == null
      ? '<tr class="normal"><th scope="row">21–28</th><td>35–48 (normal)</td></tr>'
      : '<tr><th scope="row">' + h + '</th><td>' + r(G.pco2Esperable(h).valor) + '</td></tr>')).join('');
    $('#tablaResp').innerHTML = [90, 80, 70, 60, 50, null, 30, 25, 20].map((p) => {
      if (p == null) return '<tr class="normal"><th scope="row">35–48</th><td>21–28</td><td>21–28</td></tr>';
      const h = G.hco3Esperable(p);
      return '<tr><th scope="row">' + p + '</th><td>' + r(h.aguda) + '</td><td>' + r(h.cronica) + '</td></tr>';
    }).join('');
  }

  // ── Casos ──
  let actual = 0, paso = 0, aciertos = 0, respuestas = {};
  const hechos = new Set();

  function pintarSelector() {
    $('#casos').innerHTML = CASOS.map((c, i) => '<button type="button" class="caso' + (hechos.has(i) ? ' hecho' : '') + '" data-caso="' + i + '" aria-pressed="' + (i === actual) + '" aria-label="Caso ' + (i + 1) + (hechos.has(i) ? ', hecho' : '') + '">' + (i + 1) + '</button>').join('');
  }

  function abrirCaso(i) {
    actual = (i + CASOS.length) % CASOS.length; paso = 0; aciertos = 0; respuestas = {};
    $('#tituloCaso').textContent = 'Caso ' + (actual + 1) + ' de ' + CASOS.length;
    $('#informe').innerHTML = informe(CASOS[actual]);
    pintarSelector();
    pintarPasos();
  }

  function pintarPasos() {
    const c = CASOS[actual], { lista, L } = pasos(c);
    let h = '';
    lista.forEach((p, i) => {
      if (i > paso) return;
      const hecho = i < paso, bien = correcta(c, L, p.k), dada = respuestas[p.k];
      h += '<section class="paso' + (hecho ? ' hecho' : ' activo') + '"><h3><span class="num">' + p.n + '</span>' + p.titulo + '</h3>';
      if (p.clinica) h += '<p class="clinicaPaso">' + esc(c.clinica) + '</p><p class="otros"><strong>Otros datos:</strong> ' + esc(c.otros) + '</p>';
      h += '<p class="pregunta">' + esc(p.pregunta) + '</p><div class="opciones" role="group" aria-label="' + esc(p.titulo) + '">';
      for (const [v, t] of p.opciones || OPC[p.k]) {
        const cls = hecho ? (v === bien ? ' bien' : (dada === v ? ' mal' : '')) : '';
        h += '<button type="button" class="opcion' + cls + '" data-k="' + p.k + '" data-v="' + esc(v) + '" aria-pressed="' + (dada === v) + '"' + (hecho ? ' disabled' : '') + '>' + esc(t) + '</button>';
      }
      h += '</div>';
      if (hecho) {
        const ok = dada === bien;
        h += '<div class="explica ' + (ok ? 'ok' : 'ko') + '" role="status"><strong>' + (ok ? 'Correcto.' : 'La respuesta es «' + esc(p.k === 'dx' ? bien : texto(p.k, bien)) + '».') + '</strong> ' + esc(p.exp) + '</div>';
      } else h += '<button type="button" class="comprobar" id="comprobar"' + (dada != null ? '' : ' disabled') + '>Comprobar</button>';
      h += '</section>';
    });
    if (paso >= lista.length) {
      h += '<section class="final" role="status"><h3>Resultado: ' + aciertos + ' de ' + lista.length + '</h3>' +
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
      const c = CASOS[actual], { lista, L } = pasos(c), k = lista[paso].k;
      if (respuestas[k] === correcta(c, L, k)) aciertos++;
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

  window.FORMACION_GASOMETRIA = { pasos, lectura, OPC };
  pintarTablas();
  abrirCaso(0);
})();
