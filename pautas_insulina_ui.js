/* Insulina · interfaz de pautas_insulina.html. Los cálculos están en pautas_insulina.js (sin DOM). */
(function () {
  'use strict';
  const P = window.PautasInsulina;
  const $ = (id) => document.getElementById(id);
  const f = P.fmt;
  const leer = (n) => { const x = parseFloat(String(n ?? '').replace(',', '.')); return Number.isFinite(x) ? x : undefined; };
  const v = (id) => { const x = leer($(id).value); return x !== undefined && x >= 0 ? x : undefined; };
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value;
  const marcar = (name, valor) => { const el = document.querySelector(`input[name="${name}"][value="${valor}"]`); if (el) el.checked = true; };
  const poner = (id, x) => { $(id).value = x > 0 ? x : ''; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const guion = (a) => a.map((x) => Math.round(x || 0)).join('-');
  const suma = (a) => a.reduce((t, x) => t + (x || 0), 0);
  const TITULOS = { planta: 'Pauta en planta', casa: 'Para casa', cambio: 'Cambio de insulina', iv: 'Insulina IV' };
  const DESTINO = { g100: 'Glargina U100', g300: 'Glargina U300', degludec: 'Degludec', nph1: 'NPH, 1 dosis al día', nph2: 'NPH, 2 dosis al día', plus: 'Basal plus', bolo: 'Basal-bolo', mezcla: 'Mezcla 30/70 o 25/75, 2 dosis', solo: 'Solo basal (simplificar)' };
  let basalCort = 0; // parte de la basal de planta puesta por corticoides
  let avisoNph = 0; // NPH por corticoide que no entra en la hoja para casa
  let actual = null; // pauta que se puede pasar a «Para casa»: {basal, tomas, mezcla}
  let colElegida = null; // escala de corrección elegida a mano; null = la de la dosis total

  function mostrar(o) {
    $('verdict').innerHTML = (o.boxes || []).map((b) => `<div class="resbox"><div class="reslabel">${esc(b[0])}</div><strong>${esc(b[1])}</strong><span>${esc(b[2] || '')}</span></div>`).join('');
    $('resultTitle').textContent = o.titulo || 'Faltan datos';
    $('resultText').innerHTML = (o.texto ? `<p>${esc(o.texto)}</p>` : '') + (o.lineas && o.lineas.length ? '<ul>' + o.lineas.map((l) => `<li>${esc(l)}</li>`).join('') + '</ul>' : '');
    $('tablaZona').innerHTML = o.tabla || '';
    $('ordenZona').hidden = !o.orden;
    $('orden').value = o.orden || '';
    $('ordenPrint').textContent = o.orden || '';
    $('ordenT').textContent = o.ordenT || 'Pauta para copiar';
    actual = o.pauta || null;
    $('pasarCasa').hidden = !actual || radio('modulo') === 'casa';
  }
  const pendiente = (texto, tabla) => mostrar({ texto, tabla });

  const ins = () => ({ basalNombre: $('insBasal').value, rapida: $('insRapida').value });
  const controles = (come) => { const c = $('controles').value; return c === 'auto' ? (come ? 'dcc' : '6h') : c; };
  const opciones = (come) => ({ noche: $('opNoche').checked && come, linea: $('opLinea').checked });
  /** Texto completo: dosis fijas + controles + corrección. */
  function orden({ basal, basalNombre, basalHora, nph, prandial, come = true, col }) {
    const i = ins(), p = prandial || [0, 0, 0], n = nph || [0, 0];
    const l = P.ordenPauta({ basal, basalNombre: basalNombre || i.basalNombre, basalHora, prandial: p, rapida: i.rapida });
    const lineaNph = n[0] && n[1] ? `Insulina NPH ${n[0]} UI s.c. antes del desayuno y ${n[1]} UI al acostarse.` : n[0] ? `Insulina NPH ${n[0]} UI s.c. antes del desayuno.` : n[1] ? `Insulina NPH ${n[1]} UI s.c. al acostarse.` : '';
    if (lineaNph) l.splice(basal ? 1 : 0, 0, lineaNph);
    const dtd = (basal || 0) + suma(p) + suma(n);
    return [...l, ...P.ordenCorreccion(col ?? P.columnaCorreccion(dtd), i.rapida, controles(come), p, opciones(come))].join('\n');
  }
  const signo = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

  /** Escalas de corrección: cada columna se puede elegir. auto = la que corresponde a la dosis total. */
  function pintarEscala(col, auto) {
    let h = '<table class="tablaIns elige"><thead><tr><th scope="col">Glucemia</th>' + P.COLUMNAS.map((c, i) => `<th scope="col" data-col="${i}"${i === col ? ' class="sel"' : ''}><button type="button" aria-pressed="${i === col}">${['Baja', 'Media', 'Alta'][i]}<br><small>${esc(c)}${i === auto ? ' ✓' : ''}</small></button></th>`).join('') + '</tr></thead><tbody>';
    h += '<tr><th scope="row">70–79</th>' + P.COLUMNAS.map((c, i) => `<td data-col="${i}"${i === col ? ' class="sel"' : ''}>½ bolo</td>`).join('') + '</tr>';
    for (const [a, b, u] of P.ESCALA) h += `<tr><th scope="row">${b === Infinity ? '&gt;400' : a + '–' + b}</th>` + u.map((x, i) => `<td data-col="${i}"${i === col ? ' class="sel"' : ''}>${signo(x)}</td>`).join('') + '</tr>';
    const foco = document.activeElement?.closest?.('#corrTabla [data-col]')?.dataset.col;
    $('corrTabla').innerHTML = h + '</tbody></table>';
    if (foco !== undefined) $('corrTabla').querySelector(`th[data-col="${foco}"] button`).focus();
    $('corrAuto').hidden = colElegida === null || auto === null || colElegida === auto;
  }

  /* ---------- Pauta en planta ---------- */
  /** Dosis de partida, antes de ajustar: {basal, nph, tomas, come, titulo, lineas} o {falta}. */
  function pautaBase() {
    if (radio('partida') === 'escribir') {
      const basal = v('esBasal') || 0, nph = v('esNph') || 0, tomas = [v('esD') || 0, v('esC') || 0, v('esCe') || 0];
      if (!(basal + nph + suma(tomas) > 0)) return { falta: 'Escribe las dosis pautadas para tener la pauta completa.' };
      return { basal, nph, tomas, come: true, titulo: 'Pauta + corrección', lineas: [] };
    }
    const peso = v('peso'), ingesta = radio('ingesta'), come = ingesta !== 'absoluta', pauta = radio('pauta'), casa = v('dosisCasa');
    $('campoPauta').hidden = !come;
    $('plTomaZ').hidden = pauta !== 'plus';
    $('campoGlucemia').hidden = (come && pauta !== 'basalbolo') || casa > 0;
    if (!(peso >= 25 && peso <= 300)) return { falta: 'Escribe el peso (25–300 kg) para calcular la pauta completa.' };
    const ct = radio('ctR'), soloCort = !!ct && $('soloCort').checked, fg = leer(radio('fgR'));
    const c = ct ? P.corticoideRango({ peso, fg, perfil: ct[0], dosis: Number(ct.slice(1)) }) : null;
    const b = soloCort ? null : P.planta({ peso, ingesta, pauta: pauta === 'plus' ? 'basal' : pauta, glucemia: radio('glucemia'), riesgo: $('riesgo').checked, fg, dosisCasa: casa });
    let basal = b ? b.basal : 0, nph = 0, cort = 0;
    const p = b ? b.prandial : 0, tomas = [p, p, p], lineas = [], plus = !!b && come && pauta === 'plus';
    if (b) lineas.push(b.calculo);
    if (plus) { const x = Math.max(4, Math.round(basal * 0.1)); tomas[Number(radio('plToma'))] = x; lineas.push(`Bolo en la comida principal: 4 UI o el 10 % de la basal, lo que sea mayor = ${x} UI.`); }
    if (c) {
      if (c.perfil === 'A') { nph = c.basal; lineas.push(`Corticoide por la mañana: ${f(c.ukg, 1)} UI/kg → NPH ${nph} UI antes del desayuno.`); }
      else { basal += c.basal; cort = c.basal; lineas.push(`Corticoide (dexametasona o varias dosis): ${f(c.ukg, 1)} UI/kg → ${c.basal} UI más de basal.`); }
      lineas.push(...c.notas);
      if (soloCort) lineas.push(`Si la glucemia tras las comidas pasa de 200 mg/dl, añadir ${c.pmin}–${c.pmax} UI de bolo en ${c.comidas}.`);
      lineas.push('Bajar esta insulina en la misma proporción que el corticoide.');
    }
    if (b) {
      $('regla').hidden = false;
      const x = Math.min(P.REGLA.max, Math.max(P.REGLA.min, b.ukg));
      $('flecha').style.left = ((x - P.REGLA.min) / (P.REGLA.max - P.REGLA.min) * 100) + '%';
      $('reglaValor').textContent = String(b.ukg).replace('.', ',') + ' UI/kg/día';
      $('reglaMotivos').innerHTML = b.motivos.map((m) => `<li>${esc(m)}</li>`).join('');
    }
    return { basal, nph, cort, tomas, come, lineas, titulo: (b ? (plus ? 'Basal plus' : p ? 'Basal-bolo' : 'Basal') : 'Insulina por corticoides') + (b && c ? ' + corticoides' : '') + ' + corrección' };
  }

  function calcPlanta() {
    const i = ins(), escribir = radio('partida') === 'escribir';
    document.querySelectorAll('[data-partida]').forEach((b) => { b.hidden = b.dataset.partida !== (escribir ? 'escribir' : 'peso'); });
    const b = pautaBase(), hay = !b.falta;
    // Nueva dosis de cada fila de la tabla de ajuste.
    document.querySelectorAll('[data-nueva]').forEach((e) => { const k = e.dataset.nueva; e.textContent = hay && b.basal ? Math.max(0, b.basal + Number(k || 0)) + ' UI' : '–'; });
    const ayunas = leer(radio('gA')), nocturna = $('ajNoct').checked;
    const r = hay ? P.ajustar({ basal: b.basal, tomas: b.tomas, ayunas, nocturna, comida: radio('gC') || undefined, cena: radio('gCe') || undefined, noche: radio('gN') || undefined }) : null;
    const aj = r && !r.sinDatos ? r : null;
    const basal = aj ? aj.basal : b.basal || 0, tomas = aj ? aj.tomas : b.tomas || [0, 0, 0], nph = b.nph || 0;
    const auto = hay ? P.columnaCorreccion(basal + nph + suma(tomas)) : null;
    const col = colElegida ?? auto ?? 0;
    pintarEscala(col, auto);
    const solo = !hay || radio('texto') === 'corr', come = hay ? b.come : radio('ingesta') !== 'absoluta' || escribir;
    const corr = P.ordenCorreccion(col, i.rapida, controles(come), suma(tomas) > 0, opciones(come)).join('\n');
    const boxes = [], lineas = [...(b.lineas || [])];
    if (hay) {
      if (b.basal) boxes.push(['Basal', basal + ' UI', basal !== b.basal ? `antes ${b.basal} UI` : i.basalNombre + ', una vez al día']);
      if (nph) boxes.push(['NPH', nph + ' UI', 'antes del desayuno']);
      if (suma(b.tomas)) boxes.push(['Bolos', guion(tomas) + ' UI', guion(tomas) !== guion(b.tomas) ? `antes ${guion(b.tomas)}` : i.rapida + ', desayuno-comida-cena']);
    }
    boxes.push(['Corrección', ['Baja', 'Media', 'Alta'][col], P.COLUMNAS[col] + (colElegida !== null && col !== auto ? ', elegida a mano' : '')]);
    if (aj) {
      const x = aj.filas.find((y) => y.clave === 'basal');
      if (aj.frenadas.length) lineas.push(`Hay una glucemia baja: primero se resuelve, sin subir ${aj.frenadas.join(' ni ')}.`);
      if (x && x.cambio > 0 && x.cambio / x.antes > 0.3) lineas.push(`La basal sube un ${Math.round(x.cambio / x.antes * 100)} %: con dosis bajas, valorar un cambio menor.`);
      if (aj.sinRapida.length) lineas.push(`Glucemia alta después ${aj.sinRapida.map((c) => (c === 'desayuno' ? 'del desayuno' : 'de la ' + c)).join(' y ')}, sin bolo: valorar añadir 4 UI en esa comida.`);
      if (nph) lineas.push('La NPH del corticoide no cambia con esta tabla: se ajusta un 20 % cada 48–72 h según la glucemia de la tarde.');
    }
    if (hay) lineas.push('Objetivo: ayunas <140 y resto del día 140–180 mg/dl.');
    mostrar({ boxes, titulo: hay ? (aj ? 'Pauta ajustada' : b.titulo) : 'Solo la corrección', texto: b.falta, lineas, orden: solo ? corr : orden({ basal, nph: [nph, 0], prandial: tomas, come, col }), ordenT: solo ? 'Corrección para copiar' : 'Pauta para copiar', pauta: hay ? { basal, nph, cort: b.cort, tomas, planta: true } : null });
    $('textoZ').hidden = !hay;
  }

  /* ---------- Para casa ---------- */
  const IDS_AL = ['alD', 'alC', 'alCe'], IDS_CA = ['caD', 'caC', 'caCe'];
  let claveAlta = ''; // datos con los que se rellenó la pauta de casa: solo se vuelve a rellenar si cambian
  /** Rellena la pauta de casa desde la de planta o con un cálculo nuevo por peso. Lo que se corrija después a mano se respeta. */
  function rellenarAlta() {
    const previo = radio('alPrevio'), hba1c = leer(radio('alA1cR'));
    $('alA1cZ').hidden = previo !== 'ado'; $('alPautaZ').hidden = previo !== 'ado' || !(hba1c > 9);
    const d = { basal: v('alBasal'), tomas: IDS_AL.map((id) => v(id) || 0), de: $('alIns').value, a: $('caIns').value, previo, hba1c, pauta: radio('alPauta'), toma: 1 };
    const desde = radio('caDesde'), nuevo = { peso: v('inPeso'), prudente: $('inPrud').checked, pauta: radio('inPauta'), toma: 1 };
    document.querySelectorAll('[data-desde]').forEach((b) => { b.hidden = b.dataset.desde !== desde; });
    $('caRellena').hidden = desde === 'mano';
    const r = desde === 'planta' ? P.pasoACasa(d) : desde === 'nuevo' ? P.inicioCasa(nuevo) : null, clave = r ? desde + JSON.stringify(desde === 'nuevo' ? nuevo : d) : '';
    if (clave !== claveAlta) {
      claveAlta = clave;
      if (r) {
        poner('caB', r.basal || 0); IDS_CA.forEach((id, k) => poner(id, r.tomas ? r.tomas[k] : 0));
        if (r.tipo) marcar('caTipo', r.tipo);
        if (r.tipo === 'plus') marcar('caToma', r.tomas.findIndex((x) => x > 0));
      }
    }
    return r;
  }
  function calcCasa() {
    const alta = rellenarAlta();
    const tipo = radio('caTipo'), mz = tipo === 'mezcla', toma = Number(radio('caToma')), i = { ...ins(), basalNombre: $('caIns').value };
    $('caBB').hidden = mz; $('caMZ').hidden = !mz; $('caTomaZ').hidden = tipo !== 'plus'; $('caHoraZ').hidden = mz; $('caCorrZ').hidden = mz || tipo === 'basal';
    ['caD', 'caC', 'caCe'].forEach((id, k) => { $(id).closest('.field').hidden = tipo === 'basal' || (tipo === 'plus' && k !== toma); });
    const t = tipo === 'basal' ? [0, 0, 0] : ['caD', 'caC', 'caCe'].map((id, k) => (tipo === 'plus' && k !== toma ? 0 : v(id) || 0));
    const m = [v('caMD') || 0, v('caMC') || 0], basal = v('caB') || 0;
    if (!mz && !(basal > 0) && alta && !alta.tipo) return pendiente(alta.falta || alta.txt);
    if (!mz && !(basal > 0) && radio('caDesde') !== 'mano') return pendiente(radio('caDesde') === 'nuevo' ? 'Escribe el peso para calcular la basal de inicio.' : 'Escribe la basal que lleva en planta, o tráela con «Pasar a casa».');
    if (mz ? !(suma(m) > 0) : !(basal > 0)) return pendiente(mz ? 'Escribe las dosis de la mezcla.' : 'Escribe la dosis de basal. Sale una hoja para el paciente con dosis, controles y cómo ajustarla.');
    if (!mz && tipo !== 'basal' && !(suma(t) > 0)) return pendiente('Escribe la dosis de los bolos.');
    const l = P.hojaCasa({ tipo, basal, basalNombre: i.basalNombre, hora: radio('caHora'), tomas: t, rapida: i.rapida, mezcla: m, mezclaNombre: $('caMN').value, fragil: $('caFragil').checked, correccion: $('caCorr').checked });
    const boxes = mz ? [['Mezcla', `${m[0]}-0-${m[1]} UI`, 'desayuno y cena']] : [['Basal', basal + ' UI', i.basalNombre]];
    if (!mz && suma(t)) boxes.push(['Bolos', guion(t) + ' UI', i.rapida + ', desayuno-comida-cena']);
    const lineas = !mz && alta && alta.lineas ? (basal === alta.basal && guion(t) === guion(alta.tomas) ? [...alta.lineas] : ['Dosis cambiadas a mano respecto a las calculadas.']) : [];
    if (basalCort && alta && radio('caDesde') === 'planta') lineas.push(`La basal de planta incluía ${basalCort} UI por el corticoide: si se va sin él, bajarla más.`);
    if (suma(t) && $('caCorr').checked) lineas.push(`Cada unidad de bolo baja unos ${P.factorSensibilidad(basal + suma(t), i.rapida)} mg/dl: de ahí salen las unidades de más.`);
    if (avisoNph && radio('caDesde') === 'planta') lineas.push(`La NPH por corticoide (${avisoNph} UI) no está en la hoja: si se va con corticoide, añadirla y explicar cómo bajarla.`);
    lineas.push('Revisión en 1–2 semanas. Comprobar que sabe pincharse, medirse y tratar una hipoglucemia.');
    mostrar({ boxes, titulo: 'Hoja lista', lineas, orden: l.join('\n'), ordenT: 'Hoja para el paciente', pauta: mz ? { mezcla: m } : { basal, tomas: t } });
  }

  /* ---------- Cambiar ---------- */
  function prepararDestinos() {
    const o = $('cvOrigen').value, sel = $('cvDestino'), prev = sel.value, ops = P.destinos(o);
    sel.innerHTML = ops.map((k) => `<option value="${k}">${DESTINO[k]}</option>`).join('');
    if (ops.includes(prev)) sel.value = prev;
    const mez = !!P.MEZCLAS[o], bolo = o === 'bolo';
    $('cvDosis').closest('.field').hidden = mez;
    $('cvDosisT').textContent = bolo ? 'Basal (UI)' : 'Total al día (UI)';
    document.querySelectorAll('[data-cv]').forEach((e) => { e.hidden = !mez && !bolo; });
  }
  function calcCambio() {
    const o = $('cvOrigen').value, dst = $('cvDestino').value, i = ins();
    $('cvRepartoZ').hidden = dst !== 'mezcla';
    const fijo = (o === 'g300' && !['mezcla', 'plus', 'bolo'].includes(dst)) || (/2$/.test(o) && !['mezcla', 'plus', 'bolo'].includes(dst)) || (o === 'nph1' && dst === 'nph2') || (o === 'g300' && dst === 'mezcla') || dst === 'plus' || dst === 'bolo' || (o === 'bolo' && dst === 'solo');
    $('cvPrudZ').hidden = fijo;
    const r = P.cambiar({ origen: o, destino: dst, dosis: v('cvDosis'), tomas: [v('cvD'), v('cvC'), v('cvCe')], reparto: radio('cvReparto'), prudente: !fijo && $('cvPrud').checked });
    if (!r) return pendiente(P.MEZCLAS[o] ? 'Escribe las dosis de la mezcla.' : o === 'bolo' ? 'Escribe la basal y los bolos.' : 'Escribe la dosis total al día.');
    const nombre = r.basalId ? P.INSULINAS[r.basalId] : r.mismaBasal ? (P.INSULINAS[o] || '').replace(/ en \d dosis/, '') : i.basalNombre;
    const boxes = [];
    if (r.basal) boxes.push(['Basal', r.basal + ' UI', nombre + (r.mismaBasal ? ', igual que ahora' : r.manana ? ', por la mañana' : ', una vez al día')]);
    if (r.nph) boxes.push(['NPH', r.nph[0] ? `${r.nph[0]} + ${r.nph[1]} UI` : r.nph[1] + ' UI', r.nph[0] ? 'desayuno y al acostarse' : 'al acostarse']);
    if (r.mezcla) boxes.push(['Mezcla', `${r.mezcla[0]}-0-${r.mezcla[1]} UI`, 'desayuno y cena']);
    if (r.prandial && suma(r.prandial)) boxes.push([r.plus ? 'Bolo' : 'Bolos', r.plus ? suma(r.prandial) + ' UI' : guion(r.prandial) + ' UI', r.plus ? 'en la comida principal' : 'desayuno-comida-cena']);
    let txt;
    if (r.mezcla) txt = `Insulina mezcla 30/70 o 25/75: ${r.mezcla[0]}-0-${r.mezcla[1]} UI s.c. antes del desayuno y de la cena.\nGlucemia capilar en ayunas y antes de la cena.`;
    else if (r.mismaBasal && /2$/.test(o)) txt = orden({ basal: r.basal, basalNombre: nombre, basalHora: 'al día, repartidas en 2 dosis como hasta ahora', prandial: r.prandial });
    else txt = orden({ basal: r.basal, basalNombre: nombre, basalHora: r.manana ? 'por la mañana' : undefined, nph: r.nph, prandial: r.prandial });
    const origen = $('cvOrigen').selectedOptions[0].textContent.replace(/ \(.*?\)/, '');
    mostrar({ boxes, titulo: `${origen} → ${DESTINO[dst]}`, lineas: [...r.pasos, ...r.avisos, 'Vigilar más la glucemia las primeras semanas.'], orden: txt, pauta: r.mezcla ? { mezcla: r.mezcla } : (r.nph && r.nph[0]) || (r.mismaBasal && /2$|^detemir/.test(o)) ? null
      : { basal: r.basal || r.nph[1], nombre: r.nph || /^nph/.test(o) && r.mismaBasal ? 'NPH' : nombre, manana: r.manana, tomas: r.prandial || [0, 0, 0] } });
  }

  /* ---------- Insulina IV ---------- */
  function calcIv() {
    const pauta = Number(radio('ivPauta')), dil = radio('ivDil'), sinSuero = radio('ivSuero') !== 'ayunas';
    const d = P.DILUCIONES[dil], k = d.ml / d.ui, come = $('trCome').checked;
    const t = P.transicion({ iv24: v('tr24'), ritmo: v('trRitmo'), metodo: radio('trMetodo'), come });
    const ml = (x) => f(x, x % 1 ? 1 : 0), sel = (n) => (pauta === n || pauta === 0 ? ' class="sel"' : '');
    let h = `<table class="tablaIns"><thead><tr><th scope="col">Glucemia</th><th scope="col"${sel(1)}>Pauta 1 (ml/h)</th><th scope="col"${sel(2)}>Pauta 2 (ml/h)</th>${sinSuero ? '' : '<th scope="col">Glucosado 5 % (ml/h)</th>'}</tr></thead><tbody>`;
    for (const [a, b, p1, p2, sg] of P.PERFUSION) h += `<tr><th scope="row">${b === Infinity ? '&gt;350' : a + '–' + b}</th><td${sel(1)}>${p1 ? ml(p1 * k) : 'Parar'}</td><td${sel(2)}>${p2 ? ml(p2 * k) : 'Parar'}</td>${sinSuero ? '' : `<td>${b > 260 ? '–' : sg}</td>`}</tr>`;
    $('ivTabla').innerHTML = h + '</tbody></table>';
    if (t) {
      const p = [t.prandial, t.prandial, t.prandial], boxes = [['Basal subcutánea', t.basal + ' UI', '2 h antes de parar la perfusión']];
      if (t.prandial) boxes.push(['Bolos', guion(p) + ' UI', 'antes de las comidas']);
      return mostrar({ boxes, titulo: 'Paso a subcutánea', lineas: [`${t.origen[0].toUpperCase() + t.origen.slice(1)}. ${t.txt}`], orden: 'PASO A INSULINA SUBCUTÁNEA\n' + orden({ basal: t.basal, basalHora: 'al menos 2 h antes de parar la perfusión y después cada 24 h', prandial: p, come }), ordenT: 'Paso a subcutánea para copiar', pauta: { basal: t.basal, tomas: p, planta: true } });
    }
    return mostrar({ boxes: [['Concentración', `${f(d.ui / d.ml, d.ui % d.ml ? 1 : 0)} UI/ml`, `${d.ui} UI en ${d.ml} ml`]], titulo: pauta ? `Pauta ${pauta}` : 'Pautas 1 y 2', lineas: ['Glucemia cada hora hasta 140–180 mg/dl; después, cada 2–4 horas.'], orden: P.ordenPerfusion({ dilucion: dil, pauta, suero: sinSuero ? '' : 'ayunas' }).join('\n'), ordenT: 'Orden para copiar' });
  }

  function update() {
    const m = radio('modulo');
    document.querySelectorAll('[data-modulo]').forEach((b) => { b.hidden = b.dataset.modulo !== m; });
    $('campoControles').hidden = $('campoInsBasal').hidden = m === 'casa';
    $('insTxt').textContent = m === 'casa' ? `Insulina de las comidas (${ins().rapida})` : `Insulinas y controles (${ins().basalNombre}, ${ins().rapida})`;
    $('resHead').textContent = TITULOS[m];
    $('regla').hidden = true; $('textoZ').hidden = true;
    ({ planta: calcPlanta, casa: calcCasa, cambio: calcCambio, iv: calcIv })[m]();
  }

  /** Lleva la pauta calculada a «Para casa». */
  function pasarCasa() {
    const p = actual; if (!p) return;
    const nombre = [...$('caIns').options].some((x) => x.value === p.nombre) ? p.nombre : $('insBasal').value;
    avisoNph = p.nph > 0 ? p.nph : 0; basalCort = p.cort || 0;
    $('caIns').value = nombre;
    // Solo la pauta de planta se reduce al alta; la de «Cambiar insulina» pasa tal cual.
    poner('alBasal', p.planta ? p.basal : 0); IDS_AL.forEach((id, k) => poner(id, p.planta ? p.tomas[k] : 0));
    $('alIns').value = nombre; marcar('caDesde', p.planta ? 'planta' : 'mano'); claveAlta = '';
    ['alPrevio', 'alA1cR'].forEach((x) => document.querySelectorAll(`[name=${x}]`).forEach((r) => { r.checked = false; })); marcar('alPauta', 'basal');
    if (p.manana) marcar('caHora', 'desayuno');
    if (p.mezcla) { marcar('caTipo', 'mezcla'); poner('caMD', p.mezcla[0]); poner('caMC', p.mezcla[1]); } else {
      const con = p.tomas.map((x, k) => (x > 0 ? k : -1)).filter((k) => k >= 0);
      marcar('caTipo', con.length === 0 ? 'basal' : con.length === 1 ? 'plus' : 'bolo');
      if (con.length === 1) marcar('caToma', con[0]);
      poner('caB', p.basal); IDS_CA.forEach((id, k) => poner(id, p.tomas[k]));
    }
    marcar('modulo', 'casa'); update();
    window.scrollTo({ top: document.querySelector('main').offsetTop - 10 });
  }

  $('corrTabla').addEventListener('click', (e) => { const c = e.target.closest('[data-col]'); if (c) { colElegida = Number(c.dataset.col); $('status').textContent = ''; update(); } });
  $('corrAuto').addEventListener('click', () => { colElegida = null; update(); });
  $('ajTabla').addEventListener('click', (e) => { const x = e.target.closest('td')?.parentElement.querySelector('input'); if (x) { x.checked = true; x.dispatchEvent(new Event('change')); } });
  $('cvOrigen').addEventListener('change', prepararDestinos);
  document.querySelectorAll('main input,main select').forEach((el) => { ['input', 'change'].forEach((e) => el.addEventListener(e, () => { $('status').textContent = ''; update(); })); });
  $('pasarCasa').addEventListener('click', pasarCasa);
  $('copy').addEventListener('click', async () => {
    const t = $('orden').value; if (!t) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(t);
      else { $('orden').select(); if (!document.execCommand('copy')) throw new Error('copy'); }
      $('status').textContent = 'Texto copiado.';
    } catch (e) { $('orden').focus(); $('orden').select(); $('status').textContent = 'Selecciona el texto y cópialo a mano.'; }
  });
  $('print').addEventListener('click', () => window.print());
  $('reset').addEventListener('click', () => {
    const m = radio('modulo');
    document.querySelectorAll('main input[type=number]').forEach((x) => { x.value = ''; });
    document.querySelectorAll('main input[type=checkbox],main input[type=radio]').forEach((x) => { x.checked = x.defaultChecked; });
    document.querySelectorAll('main select').forEach((s) => { s.selectedIndex = 0; });
    avisoNph = 0; basalCort = 0; claveAlta = ''; colElegida = null; marcar('modulo', m); prepararDestinos(); update();
  });
  prepararDestinos(); update();
}());
