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
  const TITULOS = { planta: 'Pauta en planta', ajustar: 'Pauta ajustada', casa: 'Para casa', cambio: 'Cambio de insulina', iv: 'Insulina IV' };
  const DESTINO = { g100: 'Glargina U100', g300: 'Glargina U300', degludec: 'Degludec', nph1: 'NPH, 1 dosis al día', nph2: 'NPH, 2 dosis al día', plus: 'Basal plus', bolo: 'Basal-bolo', mezcla: 'Mezcla 30/70 o 25/75, 2 dosis', solo: 'Solo basal (simplificar)' };
  let avisoNph = 0; // NPH por corticoide que no entra en la hoja para casa
  let actual = null; // pauta que se puede pasar a «Ajustar» o «Para casa»: {basal, tomas, mezcla}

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
    $('pasarAj').hidden = !actual || radio('modulo') === 'ajustar' || radio('modulo') === 'casa';
    $('pasarCasa').hidden = !actual || radio('modulo') === 'casa';
  }
  const pendiente = (texto, tabla) => mostrar({ texto, tabla });

  const ins = () => ({ basalNombre: $('insBasal').value, rapida: $('insRapida').value });
  const controles = (come) => { const c = $('controles').value; return c === 'auto' ? (come ? 'dcc' : '6h') : c; };
  /** Texto completo: dosis fijas + controles + corrección. */
  function orden({ basal, basalNombre, basalHora, nph, prandial, come = true }) {
    const i = ins(), p = prandial || [0, 0, 0], n = nph || [0, 0];
    const l = P.ordenPauta({ basal, basalNombre: basalNombre || i.basalNombre, basalHora, prandial: p, rapida: i.rapida });
    const lineaNph = n[0] && n[1] ? `Insulina NPH ${n[0]} UI s.c. antes del desayuno y ${n[1]} UI al acostarse.` : n[0] ? `Insulina NPH ${n[0]} UI s.c. antes del desayuno.` : n[1] ? `Insulina NPH ${n[1]} UI s.c. al acostarse.` : '';
    if (lineaNph) l.splice(basal ? 1 : 0, 0, lineaNph);
    const dtd = (basal || 0) + suma(p) + suma(n);
    const op = { noche: $('opNoche').checked && come, linea: $('opLinea').checked };
    return [...l, ...P.ordenCorreccion(P.columnaCorreccion(dtd), i.rapida, controles(come), p, op)].join('\n');
  }
  const signo = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

  function tablaEscala(col) {
    let h = '<table class="tablaIns"><caption>Escalas de corrección (UI)</caption><thead><tr><th scope="col">Glucemia</th>' + P.COLUMNAS.map((c, i) => `<th scope="col"${i === col ? ' class="sel"' : ''}>${esc(c)}</th>`).join('') + '</tr></thead><tbody><tr><th scope="row">70–79</th><td colspan="3">Mitad de el bolo pautado</td></tr>';
    for (const [a, b, u] of P.ESCALA) h += `<tr><th scope="row">${b === Infinity ? '&gt;400' : a + '–' + b}</th>` + u.map((x, i) => `<td${i === col ? ' class="sel"' : ''}>${signo(x)}</td>`).join('') + '</tr>';
    return h + '</tbody></table>';
  }

  /* ---------- Pauta en planta ---------- */
  function calcPlanta() {
    const escribir = radio('partida') === 'escribir';
    document.querySelectorAll('[data-partida]').forEach((b) => { b.hidden = b.dataset.partida !== (escribir ? 'escribir' : 'peso'); });
    const i = ins();
    if (escribir) {
      const basal = v('esBasal') || 0, t = [v('esD') || 0, v('esC') || 0, v('esCe') || 0], n = v('esNph') || 0;
      const dtd = basal + suma(t) + n;
      if (!(dtd > 0)) return pendiente('Escribe las dosis pautadas y sale la corrección lista para copiar.');
      return mostrar({ boxes: [['Dosis total', f(dtd) + ' UI/día', 'escala ' + P.COLUMNAS[P.columnaCorreccion(dtd)]]], titulo: 'Pauta + corrección', orden: orden({ basal, nph: [n, 0], prandial: t }), tabla: tablaEscala(P.columnaCorreccion(dtd)), pauta: { basal, nph: n, tomas: t } });
    }
    const peso = v('peso'), ingesta = radio('ingesta'), come = ingesta !== 'absoluta', pauta = radio('pauta'), casa = v('dosisCasa');
    $('campoPauta').hidden = !come;
    $('campoGlucemia').hidden = (come && pauta === 'basal') || casa > 0;
    if (!(peso >= 25 && peso <= 300)) return pendiente('Escribe el peso (25–300 kg).');
    const ct = radio('ctR'), soloCort = !!ct && $('soloCort').checked, fg = leer(radio('fgR'));
    const c = ct ? P.corticoideRango({ peso, fg, perfil: ct[0], dosis: Number(ct.slice(1)) }) : null;
    const b = soloCort ? null : P.planta({ peso, ingesta, pauta, glucemia: radio('glucemia'), riesgo: $('riesgo').checked, fg, dosisCasa: casa });
    let basal = b ? b.basal : 0, nph = 0;
    const p = b ? b.prandial : 0, lineas = [];
    if (b) lineas.push(b.calculo);
    if (c) {
      if (c.perfil === 'A') { nph = c.basal; lineas.push(`Corticoide por la mañana: ${f(c.ukg, 1)} UI/kg → NPH ${nph} UI antes del desayuno.`); }
      else { basal += c.basal; lineas.push(`Corticoide (dexametasona o varias dosis): ${f(c.ukg, 1)} UI/kg → ${c.basal} UI más de basal.`); }
      lineas.push(...c.notas);
      if (soloCort) lineas.push(`Si la glucemia tras las comidas pasa de 200 mg/dl, añadir ${c.pmin}–${c.pmax} UI de bolo en ${c.comidas}.`);
      lineas.push('Bajar esta insulina en la misma proporción que el corticoide.');
    }
    const boxes = [];
    if (basal) boxes.push(['Basal', basal + ' UI', i.basalNombre + ', una vez al día']);
    if (nph) boxes.push(['NPH por corticoide', nph + ' UI', 'antes del desayuno']);
    boxes.push(p ? ['Bolos', `${p}-${p}-${p} UI`, i.rapida + ', antes de desayuno, comida y cena'] : ['Corrección', 'Según glucemia', i.rapida]);
    if (b) {
      $('regla').hidden = false;
      const x = Math.min(P.REGLA.max, Math.max(P.REGLA.min, b.ukg));
      $('flecha').style.left = ((x - P.REGLA.min) / (P.REGLA.max - P.REGLA.min) * 100) + '%';
      $('reglaValor').textContent = String(b.ukg).replace('.', ',') + ' UI/kg/día';
      $('reglaMotivos').innerHTML = b.motivos.map((m) => `<li>${esc(m)}</li>`).join('');
    }
    const dtd = basal + p * 3 + nph;
    lineas.push('Objetivo: ayunas <140 y resto del día 140–180 mg/dl. Revisar a las 48 h en «Ajustar pauta».');
    mostrar({ boxes, titulo: (b ? (p ? 'Basal-bolo' : 'Basal') : 'Insulina por corticoides') + (b && c ? ' + corticoides' : '') + ' + corrección', lineas, orden: orden({ basal, nph: [nph, 0], prandial: [p, p, p], come }), tabla: tablaEscala(P.columnaCorreccion(dtd)), pauta: { basal, nph, tomas: [p, p, p] } });
  }

  /* ---------- Ajustar ---------- */
  function calcAjustar() {
    const casa = radio('ajLugar') === 'casa', mz = radio('ajTipo') === 'mz', fragil = $('ajFragil').checked;
    $('ajBB').hidden = mz; $('ajMZ').hidden = !mz; $('ajFilas').hidden = mz; $('ajFilasMZ').hidden = !mz;
    $('cNoct').hidden = mz; $('cFrag').hidden = !casa || mz;
    const nph = v('ajN') || 0, basal = v('ajB'), tomas = [v('ajD'), v('ajC'), v('ajCe')];
    $('tr_gA').hidden = casa; $('tr_gH').hidden = !casa;
    const [lo, hi] = fragil ? [90, 150] : [80, 130];
    document.querySelectorAll('[data-lo]').forEach((e) => { const k = e.dataset.lo; e.textContent = k === 'ok' ? `${lo}–${hi}` : k === 'alta' ? `${hi + 1}–180` : `70–${lo - 1}`; });
    // Antes de comer: en planta, 100–180; en casa, el objetivo del paciente. Al acostarse, 100–180 siempre.
    document.querySelectorAll('[data-pre]').forEach((e) => { const [a, b] = casa ? [lo, hi] : [100, 180]; e.textContent = { baja: `70–${a - 1}`, ok: `${a}–${b}`, alta: '>' + b }[e.dataset.pre]; });
    if (mz) {
      const m = [v('ajMD') || 0, v('ajMC') || 0];
      if (!(suma(m) > 0)) return pendiente('Escribe las dosis de la mezcla.');
      const a = leer(radio('mA')), c = leer(radio('mC'));
      if (a === undefined && c === undefined) return pendiente('Marca las glucemias: ayunas para la mezcla de la cena y antes de la cena para la del desayuno.');
      const baja = a < 0 || c < 0, frena = (x) => (baja && x > 0 ? 0 : x || 0);
      const n = [Math.max(0, m[0] + frena(c)), Math.max(0, m[1] + (m[1] > 0 ? frena(a) : 0))];
      const lineas = [`Desayuno: ${m[0]} → ${n[0]} UI, según la glucemia antes de la cena.`, `Cena: ${m[1]} → ${n[1]} UI, según la glucemia en ayunas.`];
      if (baja && (a > 0 || c > 0)) lineas.push('Hay glucemias bajas: primero se corrigen y no se sube la otra dosis.');
      lineas.push('Usar el valor más bajo de los 3 últimos días. Repetir una vez por semana.');
      return mostrar({ boxes: [['Mezcla', `${n[0]}-0-${n[1]} UI`, 'antes: ' + `${m[0]}-0-${m[1]}`]], titulo: 'Ajuste de la mezcla', lineas, orden: `Insulina mezcla ${n[0]}-0-${n[1]} UI s.c. antes del desayuno y de la cena.\nGlucemia capilar en ayunas y antes de la cena. Revisar en 1 semana.`, pauta: { mezcla: n } });
    }
    const r = P.ajustar({ lugar: casa ? 'casa' : 'planta', basal, tomas, ayunas: casa ? radio('gH') || undefined : leer(radio('gA')), nocturna: $('ajNoct').checked, comida: radio('gC') || undefined, cena: radio('gCe') || undefined, noche: radio('gN') || undefined });
    if (!r) return pendiente('Escribe la pauta que lleva ahora.');
    if (r.sinDatos) return pendiente('Marca las glucemias que tengas: cada una dice qué dosis cambiar.');
    const frase = (x) => {
      if (x.frenada) return `${x.txt}: ${x.antes} UI, sin subir todavía. Primero hay que resolver la glucemia baja.`;
      if (x.cambio === null) return `${x.txt}: ${x.antes} UI, sin datos para cambiarla.`;
      if (!x.cambio) return `${x.txt}: ${x.antes} UI, sin cambios (glucemia ${x.mira === 'ayunas' ? 'en ayunas' : x.mira} en objetivo).`;
      return `${x.txt}: ${x.antes} → ${x.despues} UI (${signo(x.despues - x.antes)}), por la glucemia ${x.mira === 'ayunas' ? 'en ayunas' : x.mira === 'madrugada' ? 'de madrugada' : x.mira}.`;
    };
    const lineas = r.filas.map(frase);
    if (r.sinRapida.length) lineas.push(`Glucemia alta después ${r.sinRapida.map((c) => (c === 'desayuno' ? 'del desayuno' : 'de la ' + c)).join(' y ')}, donde no lleva bolo: valorar añadir 4 UI o el 10 % de la basal en esa comida.`);
    const grande = r.filas.find((x) => x.clave === 'basal' && x.cambio > 0 && x.cambio / x.antes > 0.3);
    if (grande) lineas.push(`La basal sube un ${Math.round(grande.cambio / grande.antes * 100)} %: con dosis bajas, valorar un cambio menor.`);
    const antes = (basal || 0) + suma(tomas), sube = Math.round((r.basal + suma(r.tomas) - antes) / antes * 100);
    if (!grande && sube > 20) lineas.push(`En conjunto sube un ${sube} %: valorar empezar solo por la basal.`);
    if (nph) lineas.push(`NPH de la mañana (corticoide): ${nph} UI, sin cambios aquí. Se ajusta un 20 % cada 48–72 h según la glucemia de la tarde y baja con el corticoide.`);
    lineas.push(casa ? 'Repetir cada 3 días.' : 'Repetir cada 48 h.');
    const boxes = [];
    if (basal) boxes.push(['Basal', r.basal + ' UI', r.basal === basal ? 'sin cambios' : `antes ${basal} UI`]);
    if (suma(tomas)) boxes.push(['Bolos', guion(r.tomas) + ' UI', guion(r.tomas) === guion(tomas) ? 'sin cambios' : `antes ${guion(tomas)}`]);
    mostrar({ boxes, titulo: r.hayBaja ? 'Primero, resolver la glucemia baja' : 'Nueva pauta', lineas, orden: casa ? P.ordenPauta({ basal: r.basal, basalNombre: ins().basalNombre, prandial: r.tomas, rapida: ins().rapida }).concat(nph ? [`Insulina NPH ${nph} UI s.c. antes del desayuno.`] : []).join('\n') : orden({ basal: r.basal, nph: [nph, 0], prandial: r.tomas }), pauta: { basal: r.basal, nph, tomas: r.tomas } });
  }

  /* ---------- Para casa ---------- */
  function sugerenciaAlta() {
    const a1c = leer(radio('alA1cR')), previo = radio('alPrevio'), bH = v('alBasal'), pH = v('alPrandial'), tipo = radio('caTipo');
    if (!(bH > 0)) return null;
    const pauta = { plus: 'basalplus', bolo: 'basalbolo' }[tipo] || 'basal';
    return P.alta({ hba1c: a1c, previo, basalHosp: bH, prandialHosp: pH, pauta });
  }
  function calcCasa() {
    const tipo = radio('caTipo'), mz = tipo === 'mezcla', toma = Number(radio('caToma')), i = ins();
    $('caBB').hidden = mz; $('caMZ').hidden = !mz; $('caTomaZ').hidden = tipo !== 'plus'; $('caHoraZ').hidden = mz; $('caCorrZ').hidden = mz || tipo === 'basal';
    ['caD', 'caC', 'caCe'].forEach((id, k) => { $(id).closest('.field').hidden = tipo === 'basal' || (tipo === 'plus' && k !== toma); });
    const a = sugerenciaAlta();
    $('alSal').textContent = a ? a.txt : 'Escribe la basal que lleva en planta.';
    $('alUsar').disabled = !a || a.basal === null;
    const t = tipo === 'basal' ? [0, 0, 0] : ['caD', 'caC', 'caCe'].map((id, k) => (tipo === 'plus' && k !== toma ? 0 : v(id) || 0));
    const m = [v('caMD') || 0, v('caMC') || 0], basal = v('caB') || 0;
    if (mz ? !(suma(m) > 0) : !(basal > 0)) return pendiente(mz ? 'Escribe las dosis de la mezcla.' : 'Escribe la dosis de basal. Sale una hoja para el paciente con dosis, controles y cómo ajustarla.');
    if (!mz && tipo !== 'basal' && !(suma(t) > 0)) return pendiente('Escribe la dosis de los bolos.');
    const l = P.hojaCasa({ tipo, basal, basalNombre: i.basalNombre, hora: radio('caHora'), tomas: t, rapida: i.rapida, mezcla: m, mezclaNombre: $('caMN').value, fragil: $('caFragil').checked, correccion: $('caCorr').checked });
    const boxes = mz ? [['Mezcla', `${m[0]}-0-${m[1]} UI`, 'desayuno y cena']] : [['Basal', basal + ' UI', i.basalNombre]];
    if (!mz && suma(t)) boxes.push(['Bolos', guion(t) + ' UI', i.rapida + ', desayuno-comida-cena']);
    const lineas = [];
    if (suma(t) && $('caCorr').checked) lineas.push(`Cada unidad de bolo baja unos ${P.factorSensibilidad(basal + suma(t), i.rapida)} mg/dl: de ahí sale la tabla de la hoja.`);
    if (avisoNph) lineas.push(`La NPH por corticoide (${avisoNph} UI) no está en la hoja: si se va con corticoide, añadirla y explicar cómo bajarla.`);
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
    const pauta = Number(radio('ivPauta')), dil = radio('ivDil'), sf = Number(radio('ivSf')), sinSuero = radio('ivSuero') === 'no';
    const cSf = document.querySelector('[name=ivSf]').closest('.choices'); cSf.hidden = cSf.previousElementSibling.hidden = sinSuero;
    const d = P.DILUCIONES[dil], k = d.ml / d.ui, g = v('ivGluc');
    const r = P.perfusion({ glucemia: g, pauta, dilucion: dil, previa: v('ivPrevia') });
    const come = $('trCome').checked;
    const t = P.transicion({ iv24: v('tr24'), ritmo: v('trRitmo'), metodo: radio('trMetodo'), come });
    const boxes = [], lineas = [];
    const ml = (x) => f(x, x % 1 ? 1 : 0);
    if (r && r.hipo) { boxes.push(['Glucemia <70', 'Parar', 'protocolo de hipoglucemia']); lineas.push('Tratar la hipoglucemia y repetir la glucemia en 15 minutos.'); }
    else if (r) {
      boxes.push(['Insulina ahora', r.uih ? ml(r.mlh) + ' ml/h' : 'Parada', r.uih ? `${r.uih} UI/h · pauta ${r.pauta}` : 'hasta que pase de 140 mg/dl']);
      const alto = P.PERFUSION[r.fila][1] > 260;
      if (!sinSuero) boxes.push(['Suero', (alto ? sf : r.sg) + ' ml/h', alto ? 'SF 0,9 %' : 'glucosado 5 %']);
      if (r.cambio) lineas.push(r.cambio);
    }
    let txt = P.ordenPerfusion({ dilucion: dil, sf, suero: sinSuero ? 'no' : '' }).join('\n');
    if (t) {
      boxes.push(['Basal subcutánea', t.basal + ' UI', '2 h antes de parar la perfusión']);
      if (t.prandial) boxes.push(['Bolos', guion([t.prandial, t.prandial, t.prandial]) + ' UI', 'antes de las comidas']);
      lineas.push(`Paso a subcutánea (${t.origen}): ${t.txt}`);
      txt = 'PASO A INSULINA SUBCUTÁNEA\n' + orden({ basal: t.basal, basalHora: 'al menos 2 h antes de parar la perfusión y después cada 24 h', prandial: [t.prandial, t.prandial, t.prandial], come });
    }
    let h = `<table class="tablaIns"><caption>Insulina en ml/h</caption><thead><tr><th scope="col">Glucemia</th><th scope="col"${pauta === 1 ? ' class="sel"' : ''}>Pauta 1</th><th scope="col"${pauta === 2 ? ' class="sel"' : ''}>Pauta 2</th>${sinSuero ? '' : '<th scope="col">Suero</th>'}</tr></thead><tbody>`;
    P.PERFUSION.forEach(([a, b, p1, p2, sg], n) => { const s = r && n === r.fila ? ' class="sel"' : ''; h += `<tr><th scope="row"${s}>${b === Infinity ? '&gt;350' : a + '–' + b}</th><td${s}>${ml(p1 * k)}</td><td${s}>${ml(p2 * k)}</td>${sinSuero ? '' : `<td${s}>${b > 260 ? 'SF ' + sf : `SG5 ${sg}`}</td>`}</tr>`; });
    mostrar({ boxes, titulo: t ? 'Paso a subcutánea' : 'Perfusión de insulina', lineas: lineas.length ? lineas : [r ? 'Glucemia cada hora hasta 140–180 mg/dl; después, cada 2–4 horas.' : 'Escribe la glucemia para ver el ritmo de ahora, o copia la orden completa.'], orden: txt, ordenT: t ? 'Paso a subcutánea para copiar' : 'Orden para copiar', tabla: h + '</tbody></table>', pauta: t ? { basal: t.basal, tomas: [t.prandial, t.prandial, t.prandial] } : null });
  }

  function update() {
    const m = radio('modulo');
    document.querySelectorAll('[data-modulo]').forEach((b) => { b.hidden = b.dataset.modulo !== m; });
    $('campoControles').hidden = m === 'casa';
    $('insTxt').textContent = `${m === 'casa' ? 'Insulinas' : 'Insulinas y controles'} (${ins().basalNombre}, ${ins().rapida})`;
    $('resHead').textContent = TITULOS[m];
    $('regla').hidden = true;
    ({ planta: calcPlanta, ajustar: calcAjustar, casa: calcCasa, cambio: calcCambio, iv: calcIv })[m]();
  }

  /** Lleva la pauta calculada a otro apartado. */
  function pasar(a) {
    const p = actual; if (!p) return;
    if (p.nombre && [...$('insBasal').options].some((x) => x.value === p.nombre)) $('insBasal').value = p.nombre;
    avisoNph = a === 'casa' && p.nph > 0 ? p.nph : 0;
    const lugar = a === 'ajustar' && radio('modulo') === 'casa' ? 'casa' : null;
    if (a === 'ajustar') {
      marcar('ajTipo', p.mezcla ? 'mz' : 'bb');
      if (lugar) marcar('ajLugar', lugar);
      if (p.mezcla) { poner('ajMD', p.mezcla[0]); poner('ajMC', p.mezcla[1]); } else { poner('ajB', p.basal); poner('ajN', p.nph); ['ajD', 'ajC', 'ajCe'].forEach((id, k) => poner(id, p.tomas[k])); }
    } else if (p.mezcla) { marcar('caTipo', 'mezcla'); poner('caMD', p.mezcla[0]); poner('caMC', p.mezcla[1]); } else {
      const con = p.tomas.map((x, k) => (x > 0 ? k : -1)).filter((k) => k >= 0);
      marcar('caTipo', con.length === 0 ? 'basal' : con.length === 1 ? 'plus' : 'bolo');
      if (con.length === 1) marcar('caToma', con[0]);
      if (p.manana) marcar('caHora', 'desayuno');
      poner('caB', p.basal); ['caD', 'caC', 'caCe'].forEach((id, k) => poner(id, p.tomas[k]));
      if (radio('modulo') === 'planta') { poner('alBasal', p.basal); poner('alPrandial', suma(p.tomas)); $('caPlanta').open = true; }
    }
    marcar('modulo', a); update();
    window.scrollTo({ top: document.querySelector('main').offsetTop - 10 });
  }

  $('alUsar').addEventListener('click', () => {
    const a = sugerenciaAlta(); if (!a || a.basal === null) return;
    marcar('caTipo', a.plus ? 'plus' : a.prandial ? 'bolo' : 'basal');
    poner('caB', a.basal);
    ['caD', 'caC', 'caCe'].forEach((id) => poner(id, a.prandial || 0));
    update();
  });
  $('cvOrigen').addEventListener('change', prepararDestinos);
  document.querySelectorAll('main input,main select').forEach((el) => { ['input', 'change'].forEach((e) => el.addEventListener(e, () => { $('status').textContent = ''; update(); })); });
  $('pasarAj').addEventListener('click', () => pasar('ajustar'));
  $('pasarCasa').addEventListener('click', () => pasar('casa'));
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
    avisoNph = 0; marcar('modulo', m); prepararDestinos(); update();
  });
  prepararDestinos(); update();
}());
