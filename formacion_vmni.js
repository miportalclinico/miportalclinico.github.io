/* Formación · Simulador de VMNI: interfaz. Usa formacion_vmni_motor.js (modelo) y formacion_vmni_datos.js (textos y casos). */
(function () {
  'use strict';
  const M = window.MotorVMNI, D = window.DatosVMNI, $ = id => document.getElementById(id);
  const es = (x, d) => x.toLocaleString('es-ES', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0, useGrouping: false });
  const LEVES = ['satalta', 'ipapalta'];
  const MANDOS = [['ipap', 'IPAP', 'Ventila: baja el CO₂', 0], ['epap', 'EPAP', 'Recluta y vence la auto-PEEP', 0], ['fr', 'Frecuencia', 'De rescate (rpm)', 0], ['ti', 'T. Insp.', 'Tiempo inspiratorio de rescate (s)', 1], ['subida', 'Subida', 'Rampa: 1 rápida, 5 lenta', 0], ['fio2', 'O₂', 'FiO₂ (%)', 0]];
  const FUGAS = [['Baja', 0.1], ['Media', 0.6], ['Alta', 1.1]], ESFS = [['Débil', 0.65], ['Normal', 1], ['Intenso', 1.3]];
  let vista = 'libre', esc = null, sim = null, muestras = [], pausado = false, verEsf = true, gases = [], resuelto = true, raton = null, avisoHtml = '';
  const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const hechos = new Set((leer('miportal.vmni_retos') || '').split(',').filter(Boolean));

  /* Colores del lienzo. El resto de la página lo oscurece tema_oscuro.js; el lienzo hay que pintarlo aparte. */
  const CLARO = { mon: '#fff', rej: '#e6ebef', eje: '#9aa7b1', pres: '#d9591f', fluj: '#2a78d6', vol: '#1a9b70', esf: 'rgba(142,53,81,.13)', tx: '#193550', mu: '#5c6b78', rojo: '#b3261e' };
  const OSCURO = { mon: '#1a1f26', rej: '#2b3640', eje: '#61717f', pres: '#e0703a', fluj: '#3987e5', vol: '#199e70', esf: 'rgba(240,170,192,.11)', tx: '#e3e9ee', mu: '#a3b0bb', rojo: '#ff9a90' };
  let col = null;
  function leeColores() {
    const f = (getComputedStyle(document.documentElement).backgroundColor.match(/\d+/g) || [255]).map(Number), c = f[0] < 90 ? OSCURO : CLARO;
    if (c === col) return; col = c; if (vista === 'errores') pintaGaleria();
  }

  /* Simulación */
  function cargar(e) {
    esc = e; esc.opAct = Object.assign({}, e.opciones);
    sim = M.crear(e.caso, e.ajustes, esc.opAct); muestras = [];
    gases = [Object.assign(sim.gasometria(), { fr: null })];
    // deja estabilizar las curvas antes de enseñarlas
    sim.correr(20); graba(12); gases[0].fr = sim.medir().fr;
    resuelto = !e.dx; pausado = false; $('pausa').textContent = 'Congelar';
    verEsf = resuelto; $('veredicto').innerHTML = ''; $('resp').innerHTML = '';
    pintaCaso(); pintaMandos(); pintaGaso(); refresca();
  }
  function graba(seg) {
    const n = Math.round(seg / sim.DT);
    for (let i = 0; i < n; i++) {
      sim.paso();
      if (i % 4 === 0) { const s = sim.s, e = s.esfuerzo; muestras.push([s.t, s.paw, s.flujo * 60, Math.max(-60, s.vol * 1000), e && s.t < e.fin ? 1 : 0]); }
    }
    if (muestras.length > 1200) muestras.splice(0, muestras.length - 1000);
  }

  /* Dibujo: tres carriles con su propio eje. m = muestras, barrido continuo de W segundos */
  function pinta(cv, m, evs, o) {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const x0 = 34, an = w - x0 - 6, W = o.W, t1 = m.length ? m[m.length - 1][0] : 0, hueco = o.barrido ? W * 0.03 : 0;
    const X = t => x0 + (o.barrido ? (t % W) : (t - (t1 - W))) / W * an, desde = t1 - W + hueco;
    const pm = o.ipap > 28 ? 45 : 30, vm = o.vmax || 800;
    const carr = o.lanes.map(k => k === 'p' ? { i: 1, n: 'Presión (cmH₂O)', a: 0, b: pm, c: col.pres, tk: pm > 30 ? [0, 20, 40] : [0, 10, 20, 30] } : k === 'f' ? { i: 2, n: 'Flujo (L/min)', a: -100, b: 100, c: col.fluj, tk: [-60, 0, 60] } : { i: 3, n: 'Volumen (ml)', a: -60, b: vm, c: col.vol, tk: vm > 800 ? [0, 500, 1000] : [0, 400, 800] });
    const cab = o.marcas ? 17 : 2, alto = (h - cab - 4) / carr.length;
    g.font = '11px system-ui,sans-serif'; g.textBaseline = 'middle';
    // franjas de esfuerzo neural
    if (o.esf) { g.fillStyle = col.esf; let ini = null, ant = null; for (const p of m) { if (p[0] < desde) continue; const corta = ant !== null && X(p[0]) < X(ant); if (ini !== null && (!p[4] || corta)) { g.fillRect(X(ini), cab, Math.max(1, X(ant) - X(ini)), h - cab - 4); ini = null; } if (p[4] && ini === null) ini = p[0]; ant = p[0]; } if (ini !== null) g.fillRect(X(ini), cab, X(ant) - X(ini), h - cab - 4); }
    carr.forEach((c, k) => {
      const y0 = cab + k * alto + 15, y1 = cab + (k + 1) * alto - 5, Y = v => y1 - (Math.max(c.a, Math.min(c.b, v)) - c.a) / (c.b - c.a) * (y1 - y0);
      c.Y = Y; g.lineWidth = 1;
      for (const t of c.tk) { g.strokeStyle = t === 0 ? col.eje : col.rej; g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(w - 6, Y(t)); g.stroke(); g.fillStyle = col.mu; g.textAlign = 'right'; g.fillText(String(t).replace('-', '−'), x0 - 5, Y(t)); }
      g.textAlign = 'left'; g.fillStyle = col.tx; g.font = '700 12px system-ui,sans-serif'; g.fillText(c.n, x0 + 3, y0 - 8); g.font = '11px system-ui,sans-serif';
      g.strokeStyle = c.c; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); let ab = false, xa = 0;
      for (const p of m) { if (p[0] < desde) continue; const x = X(p[0]); if (ab && x < xa) ab = false; ab ? g.lineTo(x, Y(p[c.i])) : g.moveTo(x, Y(p[c.i])); ab = true; xa = x; }
      g.stroke();
    });
    // errores: punto sobre la curva de flujo, línea vertical y rótulo si cabe
    if (o.marcas) {
      const lista = evs.filter(e => e.t > desde && e.t <= t1).map(e => ({ x: X(e.t), e })).sort((a, b) => a.x - b.x); let libre = -1; const f = carr.find(c => c.i !== 1);
      g.font = '700 11.5px system-ui,sans-serif';
      for (const q of lista) {
        g.strokeStyle = col.rojo; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(q.x, cab); g.lineTo(q.x, h - 6); g.stroke(); g.setLineDash([]);
        let p = null, d = 1e9; for (const s of m) { const z = Math.abs(s[0] - q.e.t); if (z < d) { d = z; p = s; } }
        g.beginPath(); g.arc(q.x, f.Y(p[f.i]), 4.5, 0, 7); g.fillStyle = col.rojo; g.fill(); g.lineWidth = 2; g.strokeStyle = col.mon; g.stroke();
        const txt = D.ERRORES[q.e.tipo].corto, tw = g.measureText(txt).width, tx = Math.max(x0, Math.min(w - tw - 6, q.x - tw / 2));
        if (tx > libre + 8) { g.fillStyle = col.rojo; g.textAlign = 'left'; g.fillText(txt, tx, 8); libre = tx + tw; }
      }
    }
    if (o.raton != null && o.raton >= x0 && m.length) {
      let p = null, d = 1e9; for (const s of m) { if (s[0] < desde) continue; const z = Math.abs(X(s[0]) - o.raton); if (z < d) { d = z; p = s; } }
      if (p && d < 12) { g.strokeStyle = col.eje; g.lineWidth = 1; g.beginPath(); g.moveTo(X(p[0]), cab); g.lineTo(X(p[0]), h - 4); g.stroke(); return p; }
    }
    return null;
  }
  const ventana = () => ($('curvas').clientWidth < 520 ? 8 : 14);
  function pintaVivo() {
    const alto = sim.s.medidas.vt > 0.66 || $('curvas').dataset.a === '1'; $('curvas').dataset.a = alto && sim.s.medidas.vt > 0.6 ? '1' : '';
    const p = pinta($('curvas'), muestras, sim.s.eventos, { W: ventana(), barrido: true, lanes: ['p', 'f', 'v'], esf: verEsf, marcas: resuelto, ipap: sim.s.aj.ipap, vmax: alto ? 1200 : 800, raton });
    const gl = $('globo'); gl.hidden = !p;
    if (p) { gl.innerHTML = `Presión ${es(p[1], 1)} cmH₂O<br>Flujo ${es(p[2])} L/min<br>Volumen ${es(Math.max(0, p[3]))} ml`; const cw = $('curvas').clientWidth; gl.style.top = '60px'; gl.style.left = (raton > cw / 2 ? raton - 165 : raton + 22) + 'px'; }
  }

  /* Paneles */
  function refresca() {
    const m = sim.medir(), s = sim.s, c = s.c, pr = sim.problemas(), ids = pr.map(p => p.id), hay = (...x) => resuelto && x.some(i => ids.includes(i));
    const datos = [['Vt', es(m.vt * 1000), `ml · ${es(m.vtkg, 1)} ml/kg`, hay('vtbajo', 'vtalto')], ['FR', es(m.fr), verEsf && Math.abs(m.frPac - m.fr) > 4 ? `rpm · paciente ${es(m.frPac)}` : 'rpm', hay('fralta', 'frbaja', 'ineficaz')], ['IPAP', es(m.pip), 'cmH₂O alcanzada', resuelto && m.pip < s.aj.ipap - 1.5], ['I:E', ie(m), 'obj. 1:' + D.LIBRES[s.caso].ie, resuelto && s.caso === 'epoc' && m.fr > 0 && 60 / m.fr / m.ti - 1 < 2], ['Vol. minuto', es(m.vm, 1), 'L/min', false], ['Fuga pac.', es(m.fuga), 'L/min', hay('fuga')], ['Disparo pac.', es(m.espont * 100), '% de los ciclos', false], ['SatO₂', es(s.spo2), `% · obj. ${c.sat[0]}–${c.sat[1]}`, hay('satbaja', 'satalta')]];
    $('datos').innerHTML = datos.map(d => `<div class="dato${d[3] ? ' mal' : ''}"><span>${d[0]}</span><b>${d[1]}</b><small>${d[2]}</small></div>`).join('');
    const x = sim.exploracion();
    $('explora').innerHTML = `<b>Si lo exploras:</b> esternocleidomastoideo ${['relajado', 'algo tenso', 'contraído'][x.ecm]} · abdomen ${x.abdomen ? 'duro al espirar (aire atrapado o insuflación que no termina)' : 'blando'}`;
    let h;
    if (!resuelto) h = '<div class="av leve">Responde primero a la pregunta de arriba. Después verás los errores marcados en la curva.</div>';
    else if (!pr.length) h = '<div class="av bien"><b class="t">✓ Bien adaptado</b><p>Sin asincronías ni alarmas con estos ajustes. Comprueba la gasometría.</p></div>';
    else h = pr.slice(0, 4).map(p => { const e = D.ERRORES[p.id]; return `<div class="av${LEVES.includes(p.id) ? ' leve' : ''}"><b class="t">${e.t}</b><p>${e.causa}</p><p>→ ${e.que}</p></div>`; }).join('');
    if (h !== avisoHtml) { avisoHtml = h; $('avisos').innerHTML = h; }
    const meta = sim.metaPco2(m), d = meta - s.pco2;
    $('tend').textContent = 'Tendencia con estos ajustes: pCO₂ ' + (d < -4 ? '↓ baja' : d > 4 ? '↑ sube' : '→ estable');
    $('reloj').textContent = 'Modo S/T · ' + (s.minutos + ' min simulados');
    marca($('sfuga'), s.op.fuga); marca($('sesf'), s.op.esfuerzo); $('verEsf').setAttribute('aria-pressed', verEsf);
  }
  function ie(m) { const e = m.fr ? 60 / m.fr - m.ti : 0; return e <= 0 ? '–' : e >= m.ti ? '1:' + es(e / m.ti, 1) : es(m.ti / e, 1) + ':1'; }
  function marca(el, v) { for (const b of el.children) b.setAttribute('aria-pressed', Math.abs(+b.dataset.x - v) < 0.06); }
  function pintaCaso() {
    const l = !esc.dx; $('titCaso').textContent = l ? esc.nombre : esc.titulo; $('txtCaso').textContent = esc.texto; $('objCaso').textContent = l ? esc.objetivo + ' ' + esc.pista : D.LIBRES[esc.caso].objetivo;
    $('guia').innerHTML = '<b>Orientativo:</b> ' + D.LIBRES[esc.caso].guia;
    $('casos').innerHTML = l ? Object.keys(D.LIBRES).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === esc.caso}">${D.LIBRES[k].nombre}</button>`).join('') : '<button type="button" data-k="volver">← Todos los retos</button>';
    $('pac').hidden = !l; $('pregunta').hidden = l;
    if (!l) { const op = [esc.dx].concat(esc.otras).sort((a, b) => D.ERRORES[a].t.localeCompare(D.ERRORES[b].t)); $('ops').innerHTML = op.map(i => `<button type="button" data-i="${i}">${D.ERRORES[i].t}</button>`).join(''); }
  }
  function pintaMandos() {
    const a = sim.s.aj;
    $('mandos').innerHTML = MANDOS.map(([k, n, d, dec]) => { const r = M.RANGOS[k]; return `<div class="mando"><span class="nom">${n}</span><span class="des">${d}</span><div class="fila"><button type="button" data-m="${k}" data-d="-1" aria-label="Bajar ${n}"${a[k] <= r.min + 1e-6 ? ' disabled' : ''}>−</button><span class="val">${es(a[k], dec)}</span><button type="button" data-m="${k}" data-d="1" aria-label="Subir ${n}"${a[k] >= r.max - 1e-6 ? ' disabled' : ''}>+</button></div></div>`; }).join('');
  }
  function pintaGaso() { $('gaso').innerHTML = gases.map(g => `<tr><td>${g.min ? g.min + ' min' : 'Inicio'}</td><td>${es(g.ph, 2)}</td><td>${es(g.pco2)}</td><td>${es(g.hco3)}</td><td>${es(g.spo2)} %</td><td>${es(g.fr)}</td><td>${g.aj.ipap}/${g.aj.epap}</td></tr>`).join(''); }
  function valora() {
    const g = gases[gases.length - 1], a = gases[gases.length - 2], pr = sim.problemas().filter(p => !LEVES.includes(p.id)), v = $('veredicto');
    if (!a) return;
    const mejora = g.ph > a.ph + 0.015;
    if (esc.dx && resuelto && !pr.length && !(esc.dx === 'satalta' && sim.problemas().some(p => p.id === 'satalta')) && g.ph >= Math.min(7.3, gases[0].ph + 0.03)) {
      hechos.add(esc.id); guardar('miportal.vmni_retos', [...hechos].join(','));
      v.innerHTML = '<div class="av bien" style="margin-top:10px"><b class="t">✓ Reto superado</b><p>El problema está corregido y la gasometría lo confirma.</p></div>';
    } else if (pr.length) v.innerHTML = `<div class="av leve" style="margin-top:10px">${mejora ? 'El pH mejora, pero queda algo por ajustar' : 'La gasometría no mejora'}: ${resuelto ? D.ERRORES[pr[0].id].t.toLowerCase().replace('sato₂', 'SatO₂').replace('t. insp.', 'T. Insp.').replace('fr de', 'FR de') : 'busca qué le pasa'}.</div>`;
    else v.innerHTML = `<div class="av bien" style="margin-top:10px">${g.ph >= 7.35 ? 'pH corregido y paciente adaptado. Sigue vigilando y plantea descansos.' : mejora ? 'Va por buen camino: el pH sube y no hay asincronías.' : 'Adaptado, pero el pH apenas se mueve. Si sigue igual, repasa el orden de «Si la pCO₂ no baja».'}</div>`;
  }

  /* Vistas */
  function ver(v) {
    vista = v; for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.v === v);
    $('listaRetos').hidden = v !== 'retos'; $('galeria').hidden = v !== 'errores'; $('simulador').hidden = v !== 'libre';
    if (v === 'libre') cargar(Object.assign({ caso: 'epoc' }, D.LIBRES.epoc));
    if (v === 'retos') $('lista').innerHTML = D.RETOS.map((r, i) => `<button type="button" data-r="${i}"><b>${i + 1}. ${r.titulo}</b><span>${D.LIBRES[r.caso].nombre}${hechos.has(r.id) ? ' · <span class="hecho">✓ superado</span>' : ''}</span></button>`).join('');
    if (v === 'errores') pintaGaleria();
  }
  function reto(r) { $('listaRetos').hidden = true; $('galeria').hidden = true; $('simulador').hidden = false; cargar(r); $('simulador').scrollIntoView({ block: 'start' }); }
  function ejemplo(id) { const e = D.EJEMPLO[id]; return typeof e === 'string' ? D.RETOS.find(r => r.id === e) : e; }
  function pintaGaleria() {
    const g = $('galeria');
    if (!g.children.length) g.innerHTML = D.GALERIA.map(id => { const e = D.ERRORES[id]; return `<div class="panel"><h2>${e.t}</h2><canvas data-g="${id}" role="img" aria-label="Ejemplo de curva: ${e.t}"></canvas><p><b>En la curva:</b> ${e.curva}</p><p><b>Por qué:</b> ${e.causa}</p><p><b>Qué ajustar:</b> ${e.que}</p><button type="button" class="btn" data-e="${id}">Probar a corregirlo</button></div>`; }).join('');
    const guarda = [sim, muestras];
    for (const cv of g.querySelectorAll('canvas')) {
      const id = cv.dataset.g;
      if (!cv.datos) { const r = ejemplo(id); sim = M.crear(r.caso, r.ajustes, r.opciones); muestras = []; sim.correr(24); graba(12); cv.datos = [muestras, sim.s.eventos.filter(e => e.tipo === id), r.ajustes.ipap]; }
      const vol = ['vtbajo', 'vtalto', 'frbaja', 'fuga', 'obstruccion'].includes(id);
      pinta(cv, cv.datos[0], cv.datos[1], { W: cv.clientWidth < 420 ? 8 : 10, lanes: ['p', vol ? 'v' : 'f'], esf: true, marcas: !vol || id === 'obstruccion', ipap: cv.datos[2], vmax: id === 'vtalto' ? 1200 : 800 });
    }
    [sim, muestras] = guarda;
  }

  /* Eventos */
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) ver(b.dataset.v); };
  $('lista').onclick = e => { const b = e.target.closest('button'); if (b) reto(D.RETOS[+b.dataset.r]); };
  $('galeria').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; const id = b.dataset.e, r = ejemplo(id); ver('libre'); cargar(Object.assign({}, D.LIBRES[r.caso], { caso: r.caso, nombre: 'Corrige: ' + D.ERRORES[id].t.toLowerCase().replace('fr de', 'FR de'), texto: D.ERRORES[id].curva, ajustes: r.ajustes, opciones: r.opciones })); $('tabs').scrollIntoView(); };
  $('casos').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k === 'volver') ver('retos'); else cargar(Object.assign({ caso: b.dataset.k }, D.LIBRES[b.dataset.k])); };
  $('mandos').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.m, r = M.RANGOS[k], a = sim.s.aj, dir = +b.dataset.d;
    a[k] = Math.max(r.min, Math.min(r.max, Math.round((a[k] + dir * r.paso) * 10) / 10));
    if (a.ipap < a.epap) { if (k === 'epap') a.ipap = a.epap; else a.epap = a.ipap; }
    pintaMandos(); const n = document.querySelector(`[data-m="${k}"][data-d="${dir}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); $('veredicto').innerHTML = '';
  };
  $('ops').onclick = e => {
    const b = e.target.closest('button'); if (!b || resuelto) return; const i = b.dataset.i, er = D.ERRORES[i];
    if (i === esc.dx) { b.classList.add('si'); resuelto = true; verEsf = true; $('resp').innerHTML = `<div class="av bien" style="margin-top:10px"><b class="t">✓ Correcto: ${er.t}</b><p>${er.curva} ${er.causa}</p><p>Ahora corrígelo con los mandos y avanza hasta la gasometría.</p></div>`; }
    else { b.classList.add('no'); $('resp').innerHTML = `<div class="av" style="margin-top:10px"><b class="t">No es lo principal</b><p>${er.curva ? 'Eso se vería así: ' + er.curva : er.causa}</p></div>`; }
    refresca();
  };
  $('avanza').onclick = () => { gases.push(sim.adelantar(30)); muestras = []; graba(ventana()); pintaGaso(); refresca(); valora(); };
  $('mascarilla').onclick = () => { sim.s.op.fuga = 0.1; refresca(); };
  $('reinicia').onclick = () => cargar(esc);
  $('pausa').onclick = () => { pausado = !pausado; $('pausa').textContent = pausado ? 'Continuar' : 'Congelar'; };
  $('verEsf').onclick = () => { verEsf = !verEsf; refresca(); };
  $('sfuga').innerHTML = FUGAS.map(f => `<button type="button" data-x="${f[1]}">${f[0]}</button>`).join(''); $('sesf').innerHTML = ESFS.map(f => `<button type="button" data-x="${f[1]}">${f[0]}</button>`).join('');
  $('sfuga').onclick = e => { if (e.target.dataset.x) { sim.s.op.fuga = +e.target.dataset.x; refresca(); } }; $('sesf').onclick = e => { if (e.target.dataset.x) { sim.s.op.esfuerzo = +e.target.dataset.x; refresca(); } };
  $('curvas').onpointermove = e => { raton = e.clientX - $('curvas').getBoundingClientRect().left; }; $('curvas').onpointerleave = () => { raton = null; };
  window.addEventListener('resize', () => { if (vista === 'errores') pintaGaleria(); });

  leeColores(); ver('libre');
  let ant = performance.now(), refr = 0, tono = 0;
  requestAnimationFrame(function bucle(ah) {
    const dt = Math.max(0, Math.min(0.1, (ah - ant) / 1000)); ant = ah;
    if (ah - tono > 250) { tono = ah; leeColores(); }
    if (!$('simulador').hidden) { if (!pausado) { graba(dt); if (ah - refr > 1000) { refr = ah; refresca(); } } pintaVivo(); }
    requestAnimationFrame(bucle);
  });
})();
