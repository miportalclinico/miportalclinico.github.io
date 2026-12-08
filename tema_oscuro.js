/* MI Portal Clínico · modo oscuro.
   Por defecto sigue el ajuste del móvil u ordenador (modo oscuro del sistema). Un botón con
   luna/sol en la fila de navegación (o arriba a la derecha en la portada) permite cambiarlo a
   voluntad; la elección se guarda en localStorage (clave «miportal.tema»: «oscuro» o «claro»)
   y vale para todas las páginas. Si la elección vuelve a coincidir con el sistema, se borra
   y la página sigue de nuevo al sistema.
   Cómo funciona: lee los estilos de la página (hojas propias y bloques <style>) y crea
   una versión oscura de cada color, activa solo cuando toca el modo oscuro:
   - fondos claros → fondos oscuros del mismo tono; fondos ya oscuros o de color se mantienen;
   - textos oscuros → textos claros del mismo tono; textos blancos se mantienen;
   - bordes claros → bordes oscuros; sombras → negras suaves.
   Uso: <script src="tema_oscuro.js?v=3"></script> como ÚLTIMA línea antes de </head>
   (así ya están cargadas todas las hojas de estilo y no hay destello blanco). */
(() => {
  'use strict';
  if (document.getElementById('pc-tema-oscuro')) return;
  // Preferencia guardada: 'oscuro', 'claro' o null (seguir al sistema).
  const CLAVE = 'miportal.tema';
  const leerModo = () => { try { const v = localStorage.getItem(CLAVE); return v === 'oscuro' || v === 'claro' ? v : null; } catch { return null; } };
  const OSCURO = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const sistemaOscuro = () => !!(OSCURO && OSCURO.matches);
  let modo = leerModo();
  const esOscuro = () => (modo ? modo === 'oscuro' : sistemaOscuro());
  // Condición @media de los estilos oscuros según la preferencia.
  const condicion = () => (modo === 'oscuro' ? 'all' : modo === 'claro' ? 'not all' : '(prefers-color-scheme: dark)');

  // Algunas páginas fijan color-scheme "light": se cambia a "light dark" (en claro no cambia nada),
  // o al modo elegido si el usuario lo ha fijado (campos de formulario y barras de desplazamiento).
  let metas = [...document.querySelectorAll('meta[name="color-scheme"]')];
  if (!metas.length) {
    const meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.append(meta);
    metas = [meta];
  }
  const ponerMetas = () => metas.forEach((m) => { m.content = modo === 'oscuro' ? 'dark' : modo === 'claro' ? 'light' : 'light dark'; });
  ponerMetas();

  const NOMBRES = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };

  function aRgb(t) {
    t = t.trim().toLowerCase();
    if (NOMBRES[t]) return NOMBRES[t].slice();
    let m = t.match(/^#([0-9a-f]{3,8})$/);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
      if (h.length !== 6 && h.length !== 8) return null;
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    }
    m = t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
    if (m) {
      let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      return [+m[1], +m[2], +m[3], a];
    }
    return null;
  }
  function aHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }
  function deHsl(h, s, l) {
    if (!s) return [l, l, l].map((v) => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
  }
  // Luminosidad percibida (0–1), más fiable que la L de HSL para decidir claro/oscuro.
  const brillo = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

  function oscurecer(c, papel) {
    const [h, s, l] = aHsl(c), y = brillo(c);
    let s2 = s, l2 = l;
    if (papel === 'fondo') {
      if (y >= 0.55) { l2 = 0.11 + (1 - y) * 0.45; s2 = Math.min(s, 0.45) * 0.6; }
      else if (y >= 0.4) { l2 = Math.min(l, 0.3); }
      else return c; // fondos de color u oscuros (cabeceras, botones): igual
    } else if (papel === 'texto') {
      if (y >= 0.6) return c; // textos claros (sobre fondos de color): igual
      l2 = Math.min(0.95, 0.9 - y * 0.35); s2 = Math.min(s, 0.75);
    } else if (papel === 'borde') {
      if (y >= 0.6) { l2 = 0.22 + (1 - y) * 0.3; s2 = Math.min(s, 0.3); }
      else if (y < 0.35) { l2 = 0.6; }
      else return c;
    } else if (papel === 'sombra') {
      return [0, 0, 0, Math.min(0.5, c[3] * 2)];
    }
    return [...deHsl(h, s2, l2), c[3]];
  }
  const texto = (c) => (c[3] >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${+c[3].toFixed(3)})`);

  const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/g;
  const COLOR_O_VAR = /#[0-9a-fA-F]{3,8}\b|rgba?\(|\b(?:white|black)\b|var\(/;
  function papelDe(prop) {
    if (prop.startsWith('--')) return null;
    if (prop === 'color' || prop === 'fill' || prop === 'caret-color' || prop === 'text-decoration-color' || prop === '-webkit-text-fill-color' || prop === 'accent-color') return 'texto';
    if (prop.startsWith('background')) return 'fondo';
    if (prop.includes('border') || prop.startsWith('outline') || prop === 'column-rule-color' || prop === 'stroke') return 'borde';
    if (prop === 'box-shadow' || prop === 'text-shadow') return 'sombra';
    return null;
  }
  function declaraciones(cssText) {
    const out = [];
    let prof = 0, ini = 0;
    for (let i = 0; i <= cssText.length; i++) {
      const ch = cssText[i];
      if (ch === '(') prof++;
      else if (ch === ')') prof--;
      else if ((ch === ';' || i === cssText.length) && prof === 0) {
        const d = cssText.slice(ini, i), k = d.indexOf(':');
        if (k > 0) out.push([d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()]);
        ini = i + 1;
      }
    }
    return out;
  }
  const PAPELES = ['fondo', 'texto', 'borde', 'sombra'];
  // Cambia los colores de un valor según su papel. Las variables CSS se sustituyen por su
  // versión oscura para ese papel (--x → --x__fondo, --x__texto…), creada donde se define --x.
  function cambiarVars(valor, papel) {
    let out = '', i = 0;
    while (true) {
      const k = valor.indexOf('var(', i);
      if (k < 0) return out + valor.slice(i);
      let prof = 0, j = k + 3;
      for (; j < valor.length; j++) { if (valor[j] === '(') prof++; else if (valor[j] === ')' && --prof === 0) break; }
      const dentro = valor.slice(k + 4, j), m = dentro.match(/^\s*(--[\w-]+)\s*(?:,([\s\S]*))?$/);
      out += valor.slice(i, k);
      out += m ? `var(${m[1]}__${papel},var(${m[1]}${m[2] !== undefined ? ',' + cambiarVars(m[2], papel) : ''}))` : valor.slice(k, j + 1);
      i = j + 1;
    }
  }
  function transformar(valor, papel) {
    // Las imágenes url(...) se dejan tal cual; solo cambian los colores de fuera.
    return valor.split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/i).map((trozo, i) => (i % 2 ? trozo
      : cambiarVars(trozo, papel).replace(COLOR, (t) => { const c = aRgb(t); return c ? texto(oscurecer(c, papel)) : t; }))).join('');
  }
  function declaracionesOscuras(cssText, forzar) {
    const nuevas = [];
    for (let [prop, valor] of declaraciones(cssText)) {
      const imp = forzar || /!important\s*$/i.test(valor) ? ' !important' : '';
      valor = valor.replace(/!important\s*$/i, '').trim();
      if (prop.startsWith('--')) {
        if (!COLOR_O_VAR.test(valor)) continue;
        for (const p of PAPELES) {
          const v2 = transformar(valor, p);
          if (v2 !== valor) nuevas.push(`${prop}__${p}:${v2}`);
        }
        continue;
      }
      const papel = papelDe(prop);
      if (!papel) continue;
      const v2 = transformar(valor, papel);
      if (v2 !== valor) nuevas.push(`${prop}:${v2}${imp}`);
    }
    return nuevas;
  }
  function reglaOscura(regla) {
    const nuevas = declaracionesOscuras(regla.style.cssText, false);
    return nuevas.length ? `${regla.selectorText}{${nuevas.join(';')}}` : '';
  }
  function recorrer(reglas) {
    let css = '';
    for (const r of reglas) {
      if (r.type === 1) css += reglaOscura(r); // CSSStyleRule
      else if (r.type === 4) { // @media: se respeta la condición, salvo impresión
        if (/print/i.test(r.media.mediaText) && !/screen/i.test(r.media.mediaText)) continue;
        const dentro = recorrer(r.cssRules);
        if (dentro) css += `@media ${r.media.mediaText}{${dentro}}`;
      } else if (r.type === 12 && r.cssRules) { // @supports
        const dentro = recorrer(r.cssRules);
        if (dentro) css += `@supports ${r.conditionText}{${dentro}}`;
      }
    }
    return css;
  }

  let css = '';
  for (const hoja of document.styleSheets) {
    if (hoja.media && hoja.media.mediaText && /^print$/i.test(hoja.media.mediaText.trim())) continue;
    let reglas;
    try { reglas = hoja.cssRules; } catch { continue; } // hojas de otros dominios
    if (reglas) css += recorrer(reglas);
  }
  // Base: fondo y texto de la página aunque la página no los fije.
  const base = 'html{color-scheme:dark}html,body{background-color:#12161b;color:#dfe5ec}';
  // Si la CSP de la página no deja usar <style> (acceso.html), se usa una hoja construida.
  function ponerCss(el, textoCss) {
    el.textContent = textoCss;
    if (el.sheet && el.sheet.cssRules.length) return;
    if (!el._hoja && typeof CSSStyleSheet === 'function' && 'adoptedStyleSheets' in document) {
      try { el._hoja = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, el._hoja]; } catch { return; }
    }
    if (el._hoja) el._hoja.replaceSync(textoCss);
  }
  const estilo = document.createElement('style');
  estilo.id = 'pc-tema-oscuro';
  document.head.append(estilo);
  // Si se fija el modo claro en un dispositivo oscuro, los campos de formulario siguen en claro.
  const pintarEstilo = () => ponerCss(estilo, `${modo === 'claro' ? ':root{color-scheme:light!important}' : ''}@media ${condicion()}{${base}${css}${BOTON_OSCURO}}`);

  // Colores puestos con style="..." (en el HTML o desde JavaScript): cada estilo distinto
  // recibe una regla oscura con !important, aplicada con el atributo data-pc-oscuro.
  const enLinea = document.createElement('style');
  enLinea.id = 'pc-tema-oscuro-en-linea';
  const vistos = new Map();
  let reglasEnLinea = '';
  function revisar(el) {
    const st = el.getAttribute('style');
    if (!st || !COLOR_O_VAR.test(st)) { if (el.hasAttribute('data-pc-oscuro')) el.removeAttribute('data-pc-oscuro'); return; }
    let id = vistos.get(st);
    if (id === undefined) {
      const nuevas = declaracionesOscuras(st, true);
      id = nuevas.length ? String(vistos.size + 1) : '';
      vistos.set(st, id);
      if (id) reglasEnLinea += `[data-pc-oscuro="${id}"]{${nuevas.join(';')}}`;
    }
    if (id) { if (el.getAttribute('data-pc-oscuro') !== id) el.setAttribute('data-pc-oscuro', id); }
    else if (el.hasAttribute('data-pc-oscuro')) el.removeAttribute('data-pc-oscuro');
  }
  let pendientes = new Set(), programado = false, activo = false;
  function aplicar() {
    programado = false;
    const antes = reglasEnLinea;
    for (const el of pendientes) {
      if (el.nodeType !== 1) continue;
      if (el.hasAttribute('style')) revisar(el);
      el.querySelectorAll('[style]').forEach(revisar);
    }
    pendientes = new Set();
    if (reglasEnLinea !== antes) pintarEnLinea();
  }
  const pintarEnLinea = () => ponerCss(enLinea, `@media ${condicion()}{${reglasEnLinea}}`);
  function encolar(el) {
    pendientes.add(el);
    if (!programado) { programado = true; (window.requestAnimationFrame || setTimeout)(aplicar); }
  }
  function activar() {
    if (activo) return;
    activo = true;
    document.head.append(enLinea);
    encolar(document.documentElement);
    new MutationObserver((cambios) => {
      for (const c of cambios) {
        if (c.type === 'attributes') { if (c.attributeName === 'style') encolar(c.target); }
        else c.addedNodes.forEach((n) => { if (n.nodeType === 1) encolar(n); });
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
  }

  // ── Botón luna/sol para cambiar el modo a voluntad ──
  const LUNA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z"/></svg>';
  const SOL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  // Estilo del botón. Sobre cabeceras de color: blanco translúcido; sobre fondo claro: gris.
  // !important y «button.pcTema» para que no los pisen los estilos de botones de cada página.
  const BOTON = '.pcNav .pcTema{margin-left:auto!important}.pcNav .pcNavExtra~.pcTema{margin-left:0!important}.pcNav .pcTema+.pcHomeLink{margin-left:0!important}'
    + 'button.pcTema{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;width:44px!important;height:44px!important;min-width:0!important;min-height:0!important;margin:0;padding:0!important;border:1px solid rgba(255,255,255,.55)!important;border-radius:10px!important;background:rgba(255,255,255,.14)!important;color:#fff!important;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .16s ease}'
    + 'button.pcTema:hover{background:rgba(255,255,255,.26)!important}button.pcTema:focus-visible{outline:3px solid #fff!important;outline-offset:2px!important}'
    + '.pcNav--light button.pcTema,button.pcTema.pcTema--claro{background:#f3f6f9!important;border-color:#c3ced8!important;color:#20394A!important}'
    + '.pcNav--light button.pcTema:hover,button.pcTema.pcTema--claro:hover{background:#e4ebf1!important}.pcNav--light button.pcTema:focus-visible,button.pcTema.pcTema--claro:focus-visible{outline-color:#245b8f!important}'
    + 'button.pcTema.pcTema--flota{position:absolute!important;top:12px!important;right:12px!important;z-index:30!important}'
    + '@media(max-width:570px){button.pcTema{width:40px!important;height:40px!important}.pcTema svg{width:20px;height:20px}}'
    + '@media print{button.pcTema{display:none!important}}@media(prefers-reduced-motion:reduce){button.pcTema{transition:none}}';
  // Versión oscura del botón sobre fondo claro (va dentro de los estilos oscuros; «html» le da prioridad).
  const BOTON_OSCURO = 'html .pcNav--light button.pcTema,html button.pcTema.pcTema--claro{background:#1d252e!important;border-color:#3a4754!important;color:#dfe5ec!important}'
    + 'html .pcNav--light button.pcTema:hover,html button.pcTema.pcTema--claro:hover{background:#28323d!important}html .pcNav--light button.pcTema:focus-visible,html button.pcTema.pcTema--claro:focus-visible{outline-color:#8cb8e6!important}';
  const estiloBoton = document.createElement('style');
  estiloBoton.id = 'pc-tema-boton';
  document.head.append(estiloBoton);
  ponerCss(estiloBoton, BOTON);
  pintarEstilo();

  let boton = null;
  function pintarBoton() {
    if (!boton) return;
    const oscuro = esOscuro();
    boton.innerHTML = oscuro ? SOL : LUNA;
    boton.setAttribute('aria-pressed', String(oscuro));
    boton.title = oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
  }
  function aplicarModo() {
    ponerMetas();
    pintarEstilo();
    if (activo) pintarEnLinea();
    if (esOscuro()) activar();
    pintarBoton();
  }
  function cambiar() {
    const nuevo = esOscuro() ? 'claro' : 'oscuro';
    // Si la elección coincide con el sistema, se borra: la página vuelve a seguir al sistema.
    modo = (nuevo === 'oscuro') === sistemaOscuro() ? null : nuevo;
    try { if (modo) localStorage.setItem(CLAVE, modo); else localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento: vale para esta página */ }
    aplicarModo();
  }
  function ponerBoton() {
    if (boton || document.querySelector('.pcTema')) return;
    boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'pcTema';
    boton.setAttribute('aria-label', 'Modo oscuro');
    boton.addEventListener('click', cambiar);
    const nav = document.querySelector('.pcNav');
    const inicio = nav && nav.querySelector('.pcHomeLink');
    if (nav) nav.insertBefore(boton, inicio || null);
    else {
      // Páginas sin fila de navegación (portada, invitación): arriba a la derecha.
      const cabecera = document.querySelector('body > header');
      boton.classList.add('pcTema--flota');
      if (!cabecera || getComputedStyle(cabecera).position === 'static' && !cabecera.matches('.hero')) boton.classList.add('pcTema--claro');
      document.body.prepend(boton);
    }
    pintarBoton();
  }

  function iniciar() {
    if (esOscuro()) activar();
    if (OSCURO && OSCURO.addEventListener) OSCURO.addEventListener('change', () => { if (!modo) aplicarModo(); });
    // Cambio hecho en otra pestaña del portal.
    window.addEventListener('storage', (e) => { if (e.key === CLAVE || e.key === null) { modo = leerModo(); aplicarModo(); } });
    if (document.body) ponerBoton();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  else iniciar();
})();
