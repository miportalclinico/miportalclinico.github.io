/* MI Portal Clínico · Cuenta en todas las páginas.
   Botón en la cabecera: «Entrar» (recuadro para iniciar sesión sin cambiar de página) o, con sesión, las
   iniciales y un menú con las partes del área privada a las que da acceso la cuenta.
   Usa la misma sesión que acceso.html (mismas claves, 15 min de inactividad u opción de mantenerla 7 días).
   La contraseña solo se envía a Supabase y nunca se guarda. Avisa a la página con el evento «pc-sesion».
   También guarda en la cuenta los favoritos y las preferencias (window.PCPreferencias, evento «pc-preferencias»). */
(() => {
  'use strict';
  const API = 'https://vgshuxqhvyrogjskucnh.supabase.co', KEY = 'sb_publishable__w3JofN92bZaNwiYB3dW_w_XeEbcTv_';
  const SESION = 'miportal.session.v67', RECORDADA = 'miportal.rememberedSession.v72', INACTIVIDAD = 900000, SIETE_DIAS = 7 * 86400000;
  /** Círculo blanco con las iniciales recortadas: a través de ellas se ve la cabecera de cada página. */
  const DISCO = '<svg class="cuentaDisco" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><mask id="cuentaHueco" maskUnits="userSpaceOnUse" x="0" y="0" width="44" height="44"><rect class="cuentaLleno" width="44" height="44"/><text class="cuentaIniciales" x="22" y="28" text-anchor="middle"></text></mask><circle class="cuentaFondo" cx="22" cy="22" r="22" mask="url(#cuentaHueco)"/></svg>';
  const ICONO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.4"/><path d="M5 21v-1.5a7 7 0 0 1 14 0V21"/></svg>';

  const leer = (a, k) => { try { const x = JSON.parse(a.getItem(k) || 'null'); return typeof x?.token === 'string' ? x : null; } catch { return null; } };
  const datos = (t) => { try { const b = atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))); } catch { return {}; } };
  /** Sesión válida guardada en esta pestaña o, si se eligió mantenerla, en este navegador. */
  function sesion() {
    const s = leer(sessionStorage, SESION);
    if (s && s.expiry > Date.now() && Date.now() - s.idle < INACTIVIDAD) return s;
    const r = leer(localStorage, RECORDADA);
    return r && (r.expiry > Date.now() || (r.refreshToken && navigator.locks)) && (!r.rememberUntil || r.rememberUntil > Date.now()) ? r : null;
  }
  const olvidar = () => { try { sessionStorage.removeItem(SESION); localStorage.removeItem(RECORDADA); } catch { /* sin almacenamiento */ } };

  /** Caducidad según el reloj de este equipo, con la duración del token: da igual que vaya adelantado o atrasado. */
  const caduca = (d, segundos) => (d.iat && d.exp ? Date.now() + (d.exp - d.iat) * 1000 : Number(d.exp) * 1000 || Date.now() + Math.min(Number(segundos) || 3600, 3600) * 1000);

  /** Los fallos sin respuesta válida del servidor (sin conexión, 5xx) llevan `red`: no dicen nada de la sesión ni de la contraseña. */
  async function pedir(ruta, body, token, extra) {
    let r;
    try {
      r = await fetch(API + ruta, { method: body === undefined ? 'GET' : 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...extra }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(20000) });
    } catch { throw Object.assign(Error('No se ha podido conectar. Comprueba la conexión.'), { red: true }); }
    if (!r.ok) throw Object.assign(Error(token && r.status === 401 ? 'La sesión ha caducado.' : r.status === 429 ? 'Demasiados intentos. Inténtalo más tarde.' : r.status >= 500 ? 'Servicio temporalmente no disponible.' : 'Usuario o contraseña incorrectos.'), { red: r.status >= 500 || r.status === 429, espera: r.status === 429, rechazo: [400, 401, 403].includes(r.status) });
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }

  /** Token válido para pedir datos; renueva la sesión mantenida si ha caducado (mismo turno que acceso.js). */
  async function llave() {
    const s = sesion(); if (!s) return '';
    if (s.expiry > Date.now() + (s.refreshToken ? 60000 : 0)) return s.token;
    return navigator.locks.request('miportal-auth-refresh', async () => {
      const x = leer(localStorage, RECORDADA); if (!x) return '';
      if (x.expiry > Date.now() + 60000) return x.token; // ya la ha renovado otra pestaña
      let n;
      try { n = await pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: x.refreshToken }); }
      catch (e) { if (e.rechazo && leer(localStorage, RECORDADA)?.refreshToken === x.refreshToken) { olvidar(); setTimeout(pintar); } return ''; } // solo se borra si el servidor la rechaza
      const y = leer(localStorage, RECORDADA);
      // Si entretanto se ha cerrado o cambiado la sesión, no se vuelve a guardar.
      if (!n?.access_token || !n.refresh_token || !y || datos(y.token).session_id !== datos(n.access_token).session_id) return '';
      localStorage.setItem(RECORDADA, JSON.stringify({ ...y, token: n.access_token, refreshToken: n.refresh_token, expiry: caduca(datos(n.access_token), n.expires_in) }));
      return n.access_token;
    }).catch(() => '');
  }

  /** Repite una vez lo que falle enseguida por la conexión (red recién recuperada, equipo que despierta). */
  const otraVez = async (f) => { const t = Date.now(); try { return await f(); } catch (e) { if (!e.red || e.espera || Date.now() - t > 5000) throw e; return f(); } };
  /** Abre ya la conexión con el servidor mientras se escribe la contraseña. */
  function preparar() { if (document.querySelector('link[data-cuenta]')) return; const l = document.createElement('link'); l.rel = 'preconnect'; l.href = API; l.crossOrigin = 'anonymous'; l.dataset.cuenta = ''; document.head.append(l); }

  async function iniciar(usuario, clave, mantener) {
    const correo = usuario.includes('@');
    if (!correo && !/^[a-z0-9._-]{3,32}$/i.test(usuario)) throw Error('Usuario o contraseña incorrectos.');
    const credenciales = () => (correo ? pedir('/auth/v1/token?grant_type=password', { email: usuario, password: clave }) : pedir('/functions/v1/portal-login', { username: usuario.toLowerCase(), password: clave }));
    const x = await otraVez(credenciales);
    if (!x?.access_token) throw Error('No se ha podido iniciar sesión.');
    const d = datos(x.access_token);
    // La contraseña ya es correcta: si esta comprobación falla por la conexión se entra igual, porque el servidor vuelve a mirarlo en cada petición.
    const perfil = await otraVez(() => pedir('/rest/v1/profiles?select=id,is_active&id=' + encodeURIComponent('eq.' + d.sub), undefined, x.access_token)).catch((e) => { if (e.red) return null; throw Error('No se ha podido comprobar la cuenta. Inténtalo de nuevo.'); });
    if (perfil && !perfil[0]?.is_active) throw Object.assign(Error('Tu cuenta aún no está activa: entra en el área privada para completar el registro.'), { area: true });
    const ahora = Date.now(), s = { token: x.access_token, expiry: caduca(d, x.expires_in), idle: ahora };
    olvidar();
    try {
      if (mantener) localStorage.setItem(RECORDADA, JSON.stringify({ ...s, refreshToken: navigator.locks ? x.refresh_token || null : null, rememberUntil: ahora + SIETE_DIAS }));
      else sessionStorage.setItem(SESION, JSON.stringify(s));
    } catch { throw Error('El navegador no permite guardar la sesión.'); }
  }
  async function cerrar() {
    const s = sesion(); olvidar(); cambio();
    if (s) try { await fetch(API + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.token }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(5000) }); } catch { /* ya no queda sesión en este dispositivo */ }
  }

  // ---- Favoritos y preferencias (tabla portal_preferences, supabase/preferencias_2026-12-22.sql) ----
  // Sin sesión se guardan en este navegador, como siempre. Con sesión se usa una copia de lo de la cuenta, que
  // vive junto a la sesión y se borra con ella: en un ordenador compartido no se mezcla con lo de otra persona.
  // La copia recuerda lo último recibido (b) para enviar los cambios hechos sin conexión sin pisar los de otro dispositivo.
  // Solo nombres de herramientas y opciones de formato: nunca datos de pacientes.
  const COPIA = 'miportal.preferencias.v1', PUBLICAS = 'miportal.publicTools.v1', PASADOS = 'miportal.favoritosPasados';
  const LOCALES = { favoritos: [PUBLICAS, 'favorites'], recientes: [PUBLICAS, 'recent'], analiticas: ['editor_analiticas_prefs_v27'], vademecum: ['vademecum_favoritos_v1'], inhaladores: ['inhFavorites'] };
  const CLAVES = Object.keys(LOCALES), ESTRELLAS = ['favoritos', 'vademecum', 'inhaladores'], TOPE = { recientes: 12, favoritos: 100, vademecum: 300, inhaladores: 300 };
  const json = (a, k) => { try { return JSON.parse(a.getItem(k) || 'null'); } catch { return null; } };
  const firmaDe = (x) => JSON.stringify(x && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x ?? null);
  const valido = (k, x) => (k === 'analiticas' ? !!x && typeof x === 'object' && !Array.isArray(x) : Array.isArray(x));
  const idDe = (s) => (s ? datos(s.token).sub || '' : '');
  const almacen = (s) => (leer(localStorage, RECORDADA)?.token === s.token ? localStorage : sessionStorage);
  function local(k) { const [clave, campo] = LOCALES[k]; let x = json(localStorage, clave); if (campo) x = x?.[campo]; return valido(k, x) ? x : null; }
  function copia() { const s = sesion(), c = s && json(almacen(s), COPIA); return c && c.u === idDe(s) && c.v && c.b ? c : null; }
  function ponerCopia(c) { const s = sesion(); if (!s || idDe(s) !== c.u) return false; try { almacen(s).setItem(COPIA, JSON.stringify(c)); return true; } catch { return false; } }
  function leerPreferencia(k) { const c = copia(); return c ? c.v[k] ?? null : local(k); }
  function guardarPreferencia(k, valor) {
    const c = copia(); let bien;
    if (c) { c.v[k] = valor; bien = ponerCopia(c); if (bien) sincronizar(); }
    else try { const [clave, campo] = LOCALES[k]; localStorage.setItem(clave, JSON.stringify(campo ? { ...json(localStorage, clave), [campo]: valor } : valor)); bien = true; } catch { bien = false; }
    vista = foto(); return bien;
  }
  // Lo que ve la página; si cambia sin que lo haya hecho ella (otro dispositivo, entrar, salir), se le avisa.
  const foto = () => CLAVES.map((k) => firmaDe(leerPreferencia(k))).join('|');
  let vista = '';
  function avisar() { const n = foto(); if (n === vista) return; vista = n; document.dispatchEvent(new CustomEvent('pc-preferencias')); }
  /** Une lo de aquí (v) con lo de la cuenta (r) a partir de lo último común (b). */
  function unir(k, v, b, r) {
    if (r === undefined || firmaDe(r) === firmaDe(b)) return v;
    if (firmaDe(v) === firmaDe(b)) return r;
    if (!Array.isArray(v)) return v;
    const antes = b || [], nuevos = v.filter((x) => !antes.includes(x)), quedan = r.filter((x) => !nuevos.includes(x) && (v.includes(x) || !antes.includes(x)));
    return (k === 'recientes' ? [...nuevos, ...quedan] : [...quedan, ...nuevos]).slice(0, TOPE[k]);
  }
  let enCurso = false, repetir = false, usuario = '';
  async function sincronizar() {
    if (enCurso) { repetir = true; return; }
    enCurso = true;
    try { do { repetir = false; await ronda(); } while (repetir); } catch { /* sin conexión: se enviará la próxima vez */ } finally { enCurso = false; }
  }
  async function ronda() {
    const t = await llave(), id = t && datos(t).sub; if (!id) return;
    const filas = await pedir('/rest/v1/portal_preferences?select=clave,valor', undefined, t); if (!Array.isArray(filas) || idDe(sesion()) !== id) return;
    const r = {}, c = copia() || { u: id, v: {}, b: {} }, enviar = [];
    for (const f of filas) if (CLAVES.includes(f.clave) && valido(f.clave, f.valor)) r[f.clave] = f.valor;
    for (const k of CLAVES) {
      let v = c.v[k];
      if (v === undefined && r[k] === undefined) { // la cuenta aún no tiene nada: empieza con lo de este dispositivo
        v = local(k); if (!v || v.length === 0) continue;
        v = Array.isArray(v) ? v.slice(0, TOPE[k]) : v; if (k === 'favoritos') marcarPasados(id);
      }
      c.v[k] = v === undefined ? r[k] : unir(k, v, c.b[k], r[k]);
      if (r[k] === undefined) delete c.b[k]; else c.b[k] = r[k];
      if (firmaDe(c.v[k]) !== firmaDe(r[k])) enviar.push({ clave: k, valor: c.v[k] });
    }
    if (!ponerCopia(c)) return;
    avisar();
    if (!enviar.length) return;
    await pedir('/rest/v1/portal_preferences?on_conflict=user_id,clave', enviar, t, { Prefer: 'resolution=merge-duplicates,return=minimal' });
    const d = copia(); if (d?.u === id) { for (const e of enviar) d.b[e.clave] = e.valor; ponerCopia(d); }
  }
  const marcarPasados = (id) => { try { localStorage.setItem(PASADOS, id); } catch { /* se volverá a ofrecer */ } };
  /** Favoritos de este navegador que no están en la cuenta, para ofrecer añadirlos. */
  function sueltos() {
    const c = copia(), l = {}; let n = 0; let pasados = null; try { pasados = localStorage.getItem(PASADOS); } catch { /* sin almacenamiento */ }
    if (c && pasados !== c.u) for (const k of ESTRELLAS) { l[k] = (local(k) || []).filter((x) => !(c.v[k] || []).includes(x)); n += l[k].length; }
    return { n, l };
  }
  function pasar() {
    const { n, l } = sueltos(), c = copia(); if (!n || !c) return;
    for (const k of ESTRELLAS) if (l[k].length) c.v[k] = [...(c.v[k] || []), ...l[k]].slice(0, TOPE[k]);
    if (ponerCopia(c)) { marcarPasados(c.u); avisar(); sincronizar(); }
  }
  function revisarUsuario(s) {
    const id = idDe(s); if (id === usuario && id) return;
    if (!id) { try { sessionStorage.removeItem(COPIA); if (!leer(localStorage, RECORDADA)) localStorage.removeItem(COPIA); quitarPermisos(); } catch { /* sin almacenamiento */ } }
    usuario = id; avisar(); if (id) { sincronizar(); if (!permisos()) comprobar().catch(() => { /* se volverá a pedir al abrir el menú */ }); }
  }
  window.PCPreferencias = { leer: leerPreferencia, guardar: guardarPreferencia, enCuenta: () => !!copia(), sueltos: () => sueltos().n, pasar };

  // ---- Botón de la cabecera ----
  let boton = null, estado = null, antes = '';
  /** Iniciales a partir del correo: «ana.perez@…» → AP; si es una sola palabra, sus dos primeras letras. */
  const iniciales = (correo) => { const p = String(correo || '').split('@')[0].split(/[._\-+\d]+/).filter(Boolean); return ((p.length > 1 ? p[0][0] + p[1][0] : (p[0] || '').slice(0, 2)) || '•').toUpperCase(); };
  function pintar() {
    const s = sesion(), dentro = !!s, correo = dentro ? datos(s.token).email || '' : '', firma = dentro + correo;
    if (boton && firma !== antes) {
      boton.classList.toggle('dentro', dentro); boton.setAttribute('aria-label', dentro ? 'Mi cuenta, sesión iniciada' : 'Entrar en mi cuenta'); boton.title = dentro ? 'Mi cuenta' : 'Entrar';
      if (dentro) { boton.setAttribute('aria-expanded', 'false'); boton.innerHTML = DISCO + '<span class="cuentaPunto"></span>'; boton.querySelector('text').textContent = iniciales(correo); }
      else { boton.removeAttribute('aria-expanded'); boton.innerHTML = ICONO + '<span class="cuentaTexto">Entrar</span>'; cerrarMenu(); }
      antes = firma;
    }
    if (estado !== null && estado !== dentro) document.dispatchEvent(new CustomEvent('pc-sesion', { detail: { dentro } }));
    estado = dentro; revisarUsuario(s);
  }
  const cambio = () => pintar();

  // ---- Recuadro ----
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  function campo(texto, tipo, completar) {
    const l = el('label', 'cuentaCampo'), i = el('input'); i.type = tipo; i.required = true; i.autocomplete = completar; i.maxLength = 254; i.autocapitalize = 'none'; i.spellcheck = false;
    l.append(el('span', '', texto), i); return [l, i];
  }
  function recuadro(titulo) {
    const d = el('dialog', 'cuentaVentana'), cab = el('div', 'cuentaCab'), x = el('button', 'cuentaCerrar', '×'), h = el('h2', '', titulo);
    h.id = 'cuentaTitulo'; d.setAttribute('aria-labelledby', h.id); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar'); x.addEventListener('click', () => d.close());
    cab.append(h, x); d.append(cab); d.addEventListener('close', () => d.remove()); document.body.append(d); return d;
  }
  /** Abre el recuadro para entrar. La promesa dice si al cerrarlo hay sesión. */
  function entrar(motivo = '') {
    if (sesion()) return Promise.resolve(true);
    if (window.top !== window.self) { window.open('acceso.html', '_blank', 'noopener'); return Promise.resolve(false); } // nunca pedir la contraseña dentro de un marco ajeno
    return new Promise((ok) => {
      const d = recuadro('Iniciar sesión'), f = el('form', 'cuentaForm'), aviso = el('p', 'cuentaAviso'), b = el('button', 'cuentaEntrar', 'Entrar');
      const [l1, usuario] = campo('Correo electrónico o nombre de usuario', 'text', 'username'), [l2, clave] = campo('Contraseña', 'password', 'current-password');
      const l3 = el('label', 'cuentaMantener'), mantener = el('input'); mantener.type = 'checkbox'; l3.append(mantener, el('span', '', 'Mantener la sesión abierta (7 días; solo en dispositivos personales)'));
      const olvido = el('a', 'cuentaEnlace', '¿Has olvidado tu contraseña?'); olvido.href = 'acceso.html'; olvido.target = '_blank'; olvido.rel = 'noopener';
      aviso.setAttribute('role', 'alert'); b.type = 'submit'; f.append(l1, l2, l3, aviso, b, olvido); if (motivo) d.append(el('p', 'cuentaMotivo', motivo)); d.append(f);
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); if (b.disabled) return; const p = clave.value; b.disabled = true; b.textContent = 'Entrando…'; aviso.textContent = '';
        try { await iniciar(usuario.value.trim(), p, mantener.checked); d.close(); }
        catch (err) { if (!err.red) clave.value = ''; aviso.textContent = err.message; if (err.area) { const a = el('a', 'cuentaEnlace', 'Ir al área privada'); a.href = 'acceso.html'; a.target = '_blank'; a.rel = 'noopener'; aviso.append(' ', a); } clave.focus(); }
        b.disabled = false; b.textContent = 'Entrar';
      });
      d.addEventListener('close', () => { cambio(); ok(!!sesion()); });
      d.showModal(); usuario.focus(); preparar();
    });
  }

  // ---- Menú con sesión ----
  let menu = null;
  function cerrarMenu(foco) { if (!menu) return; menu.remove(); menu = null; if (boton) { boton.setAttribute('aria-expanded', 'false'); if (foco) boton.focus(); } }
  // Últimos permisos conocidos, para pintar el menú al instante. Viven junto a la sesión, como la copia de las
  // preferencias, y se borran con ella. Solo deciden qué enlaces se ven: el servidor comprueba cada acceso.
  const PERMISOS = 'miportal.permisos.v1';
  function permisos() { const s = sesion(), c = s && json(almacen(s), PERMISOS); return c && c.u === idDe(s) ? c : null; }
  function quitarPermisos() { sessionStorage.removeItem(PERMISOS); if (!leer(localStorage, RECORDADA)) localStorage.removeItem(PERMISOS); }
  const partes = (c) => [c.directorio && ['Directorio', 'acceso.html?vista=directorio'], c.servicio && ['Servicio', 'servicio.html'], c.gestion && ['Administración', 'acceso.html?vista=administracion']].filter(Boolean);
  /** Pregunta al servidor qué partes del área privada puede usar la cuenta; las mismas reglas que acceso.js. */
  async function comprobar() {
    const t = await llave(); if (!t) throw Error(sesion() ? 'No se ha podido conectar. Comprueba la conexión.' : 'La sesión ha caducado.');
    const campos = 'is_active,is_admin,can_access_directory,can_edit_directory,can_manage_dictionary,can_manage_users,can_invite_users,can_manage_permissions';
    const [perfil, servicio] = await Promise.all([pedir('/rest/v1/profiles?select=' + campos + '&id=' + encodeURIComponent('eq.' + datos(t).sub), undefined, t), pedir('/rest/v1/rpc/service_role', {}, t).catch(() => permisos()?.servicio || null)]);
    const p = perfil?.[0]?.is_active ? perfil[0] : {};
    const directorio = p.is_admin || p.can_access_directory, gestion = p.is_admin || p.can_manage_users || p.can_manage_permissions || p.can_invite_users || p.can_manage_dictionary || (directorio && p.can_edit_directory);
    const s = sesion(), c = { u: datos(t).sub, directorio: !!directorio, servicio: p.is_active ? servicio : null, gestion: !!gestion };
    if (s && idDe(s) === c.u) try { almacen(s).setItem(PERMISOS, JSON.stringify(c)); } catch { /* se pedirán otra vez */ }
    return c;
  }
  function abrirMenu() {
    const s = sesion(); if (!s) { cambio(); entrar(); return; }
    const m = menu = el('div', 'cuentaMenu'), lista = el('div', 'cuentaPartes'), enlace = ([t, h]) => { const a = el('a', 'cuentaParte', t); a.href = h; return a; };
    const aviso = el('p', 'cuentaAviso'), salir = el('button', 'cuentaSalir', 'Cerrar sesión'), carga = el('p', 'cuentaCarga', 'Cargando…');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Mi cuenta'); aviso.setAttribute('role', 'alert'); salir.type = 'button';
    let puestas = null;
    const poner = (c) => {
      const l = [...partes(c), ['Mi cuenta', 'acceso.html?vista=cuenta']], firma = JSON.stringify(l); if (firma === puestas) return;
      const foco = lista.contains(document.activeElement) && document.activeElement.getAttribute('href'); puestas = firma;
      lista.replaceChildren(...l.map(enlace)); if (foco) ([...lista.children].find((a) => a.getAttribute('href') === foco) || lista.firstChild).focus({ preventScroll: true });
    };
    const sabidos = permisos(); poner(sabidos || {}); m.setAttribute('aria-busy', 'true');
    m.append(el('p', 'cuentaCorreo', datos(s.token).email || 'Sesión iniciada'), ...(sabidos ? [] : [carga]), lista, aviso, salir);
    salir.addEventListener('click', () => {
      // Una página con cambios a medio guardar (Servicio) puede pedir que se espere.
      if (!document.dispatchEvent(new CustomEvent('pc-salir', { cancelable: true }))) { aviso.textContent = 'Se están guardando cambios. Espera unos segundos y vuelve a pulsar.'; return; }
      cerrarMenu(true); cerrar();
    });
    const r = boton.getBoundingClientRect(); document.body.append(m); boton.setAttribute('aria-expanded', 'true');
    m.style.top = r.bottom + scrollY + 8 + 'px'; m.style.left = Math.max(12, Math.min(r.right - m.offsetWidth, document.documentElement.clientWidth - m.offsetWidth - 12)) + scrollX + 'px';
    m.querySelector('a').focus({ preventScroll: true });
    comprobar().then((c) => { if (menu !== m) return; carga.remove(); m.removeAttribute('aria-busy'); poner(c); }).catch((e) => { if (menu !== m) return; carga.remove(); m.removeAttribute('aria-busy'); aviso.textContent = e.message; pintar(); });
  }

  function poner() {
    const nav = document.querySelector('.pcNav');
    if (nav) {
      boton = el('button', 'pcCuenta'); boton.type = 'button'; (nav.querySelector('.pcAcciones') || nav).prepend(boton);
      boton.addEventListener('click', () => { if (menu) cerrarMenu(); else if (sesion()) abrirMenu(); else { cambio(); entrar(); } });
      document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target) && !boton.contains(e.target)) cerrarMenu(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu) cerrarMenu(true); }); window.addEventListener('resize', () => cerrarMenu());
      document.addEventListener('focusin', (e) => { if (menu && !menu.contains(e.target) && e.target !== boton) cerrarMenu(); });
    }
    vista = CLAVES.map((k) => firmaDe(local(k))).join('|'); // lo que han leído las páginas que cargan antes que este archivo
    pintar(); if (document.getElementById('loginForm') && !sesion()) preparar();
    // Usar la página cuenta como actividad, igual que en el área privada.
    for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, () => {
      const s = leer(sessionStorage, SESION), ahora = Date.now();
      if (s && s.expiry > ahora && ahora - s.idle < INACTIVIDAD && ahora - s.idle > 30000) try { sessionStorage.setItem(SESION, JSON.stringify({ ...s, idle: ahora })); } catch { /* seguirá hasta caducar */ }
    }, { passive: true });
    setInterval(pintar, 30000); window.addEventListener('storage', (e) => { if (e.key === RECORDADA || e.key === null) pintar(); if (e.key === COPIA || CLAVES.some((k) => LOCALES[k][0] === e.key)) avisar(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { pintar(); if (sesion()) sincronizar(); } }); window.addEventListener('pageshow', pintar);
    document.addEventListener('pc-cuenta', pintar); // acceso.js avisa al entrar o salir allí
  }
  window.PCCuenta = { entrar, llave, sesion: () => !!sesion(), rolServicio: () => permisos()?.servicio || null };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner, { once: true }); else poner();
})();
