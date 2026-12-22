/* MI Portal Clínico · Cuenta en las páginas principales.
   Botón «Iniciar sesión / Mi cuenta» en la cabecera y recuadro para entrar o salir sin cambiar de página.
   Usa la misma sesión que acceso.html (mismas claves, 15 min de inactividad u opción de mantenerla 7 días).
   La contraseña solo se envía a Supabase y nunca se guarda. Avisa a la página con el evento «pc-sesion». */
(() => {
  'use strict';
  const API = 'https://vgshuxqhvyrogjskucnh.supabase.co', KEY = 'sb_publishable__w3JofN92bZaNwiYB3dW_w_XeEbcTv_';
  const SESION = 'miportal.session.v67', RECORDADA = 'miportal.rememberedSession.v72', INACTIVIDAD = 900000, SIETE_DIAS = 7 * 86400000;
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

  async function pedir(ruta, body, token) {
    let r;
    try {
      r = await fetch(API + ruta, { method: body === undefined ? 'GET' : 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(20000) });
    } catch { throw Error('No se ha podido conectar. Comprueba la conexión.'); }
    if (!r.ok) throw Error(r.status === 429 ? 'Demasiados intentos. Inténtalo más tarde.' : r.status >= 500 ? 'Servicio temporalmente no disponible.' : 'Usuario o contraseña incorrectos.');
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }

  async function iniciar(usuario, clave, mantener) {
    const correo = usuario.includes('@');
    if (!correo && !/^[a-z0-9._-]{3,32}$/i.test(usuario)) throw Error('Usuario o contraseña incorrectos.');
    const x = await (correo ? pedir('/auth/v1/token?grant_type=password', { email: usuario, password: clave }) : pedir('/functions/v1/portal-login', { username: usuario.toLowerCase(), password: clave }));
    if (!x?.access_token) throw Error('No se ha podido iniciar sesión.');
    const d = datos(x.access_token), perfil = await pedir('/rest/v1/profiles?select=id,is_active&id=' + encodeURIComponent('eq.' + d.sub), undefined, x.access_token).catch(() => { throw Error('No se ha podido comprobar la cuenta. Inténtalo de nuevo.'); });
    if (!perfil?.[0]?.is_active) throw Object.assign(Error('Tu cuenta aún no está activa: entra en el área privada para completar el registro.'), { area: true });
    const ahora = Date.now(), s = { token: x.access_token, expiry: Number(d.exp) * 1000 || ahora + Math.min(Number(x.expires_in) || 3600, 3600) * 1000, idle: ahora };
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

  // ---- Botón de la cabecera ----
  let enlace = null, estado = null;
  function pintar() {
    const dentro = !!sesion();
    if (enlace) {
      const t = dentro ? 'Mi cuenta' : 'Iniciar sesión';
      enlace.querySelector('span').textContent = t; enlace.setAttribute('aria-label', dentro ? 'Mi cuenta, sesión iniciada' : t); enlace.title = t; enlace.classList.toggle('dentro', dentro);
    }
    if (estado !== null && estado !== dentro) document.dispatchEvent(new CustomEvent('pc-sesion', { detail: { dentro } }));
    estado = dentro;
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
        e.preventDefault(); if (b.disabled) return; const p = clave.value; clave.value = ''; b.disabled = true; b.textContent = 'Entrando…'; aviso.textContent = '';
        try { await iniciar(usuario.value.trim(), p, mantener.checked); d.close(); }
        catch (err) { aviso.textContent = err.message; if (err.area) { const a = el('a', 'cuentaEnlace', 'Ir al área privada'); a.href = 'acceso.html'; a.target = '_blank'; a.rel = 'noopener'; aviso.append(' ', a); } clave.focus(); }
        b.disabled = false; b.textContent = 'Entrar';
      });
      d.addEventListener('close', () => { cambio(); ok(!!sesion()); });
      d.showModal(); usuario.focus();
    });
  }
  function cuenta() {
    const s = sesion(); if (!s) { cambio(); entrar(); return; }
    const d = recuadro('Mi cuenta'), correo = datos(s.token).email, a = el('a', 'cuentaIr', 'Ir a mi cuenta'), b = el('button', 'cuentaSalir', 'Cerrar sesión');
    d.append(el('p', 'cuentaMotivo', correo ? 'Sesión iniciada como ' + correo + '.' : 'Sesión iniciada.')); a.href = 'acceso.html?vista=cuenta'; b.type = 'button'; b.addEventListener('click', () => { d.close(); cerrar(); });
    d.append(a, b); d.showModal();
  }

  function poner() {
    const portada = document.getElementById('pc-account'), nav = document.querySelector('.pcNav');
    if (portada) enlace = portada;
    else if (nav) {
      enlace = el('a', 'pcCuenta'); enlace.href = 'acceso.html?vista=cuenta'; enlace.innerHTML = ICONO + '<span></span>';
      nav.insertBefore(enlace, nav.querySelector('.pcTema') || nav.querySelector('.pcHomeLink'));
    }
    if (enlace) enlace.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); if (sesion()) cuenta(); else { cambio(); entrar(); } });
    pintar();
    // Usar la página cuenta como actividad, igual que en el área privada.
    for (const t of ['pointerdown', 'keydown']) document.addEventListener(t, () => {
      const s = leer(sessionStorage, SESION), ahora = Date.now();
      if (s && s.expiry > ahora && ahora - s.idle < INACTIVIDAD && ahora - s.idle > 30000) try { sessionStorage.setItem(SESION, JSON.stringify({ ...s, idle: ahora })); } catch { /* seguirá hasta caducar */ }
    }, { passive: true });
    setInterval(pintar, 30000); window.addEventListener('storage', (e) => { if (e.key === RECORDADA || e.key === null) pintar(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pintar(); }); window.addEventListener('pageshow', pintar);
  }
  window.PCCuenta = { entrar, sesion: () => !!sesion() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner, { once: true }); else poner();
})();
