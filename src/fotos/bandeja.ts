// Bandeja móvil → ordenador: el móvil envía solo el texto de los fármacos y el ordenador, con la
// misma cuenta, lo carga. Se borra al cargarlo o a las 8 horas (supabase/bandeja_movil_2026-12-22.sql).
// Usa la sesión iniciada en acceso.html; las mismas claves y el mismo turno de renovación que acceso.js.
const API = 'https://vgshuxqhvyrogjskucnh.supabase.co', KEY = 'sb_publishable__w3JofN92bZaNwiYB3dW_w_XeEbcTv_';
const SESION = 'miportal.session.v67', RECORDADA = 'miportal.rememberedSession.v72', INACTIVIDAD = 900000;
export interface Envio { id: string; texto: string; created_at: string }

const leer = (a: Storage, k: string): any => { try { const x = JSON.parse(a.getItem(k) || 'null'); return typeof x?.token === 'string' ? x : null; } catch { return null; } };
const cuerpo = (t: string): any => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; } };

async function llave(): Promise<string> {
  const s = leer(sessionStorage, SESION);
  if (s && s.expiry > Date.now() && Date.now() - s.idle < INACTIVIDAD) return s.token;
  const r = leer(localStorage, RECORDADA);
  if (r && (!r.rememberUntil || r.rememberUntil > Date.now())) {
    if (r.expiry > Date.now() + 60000) return r.token;
    if (r.refreshToken && navigator.locks) {
      const t = await navigator.locks.request('miportal-auth-refresh', async () => {
        const x = leer(localStorage, RECORDADA); if (!x) return '';
        if (x.expiry > Date.now() + 60000) return x.token as string; // ya la ha renovado otra pestaña
        const q = await fetch(API + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: x.refreshToken }), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000) });
        if (!q.ok) return '';
        const n = await q.json(), ahora = leer(localStorage, RECORDADA);
        // Si entretanto se ha cerrado o cambiado la sesión, no se vuelve a guardar.
        if (!n.access_token || !n.refresh_token || !ahora || cuerpo(ahora.token).session_id !== cuerpo(n.access_token).session_id) return '';
        localStorage.setItem(RECORDADA, JSON.stringify({ ...ahora, token: n.access_token, refreshToken: n.refresh_token, expiry: Number(cuerpo(n.access_token).exp) * 1000 || Date.now() + Number(n.expires_in || 3600) * 1000 }));
        return n.access_token as string;
      }).catch(() => '');
      if (t) return t;
    }
  }
  throw Object.assign(Error('La sesión ha caducado: vuelve a entrar en el área privada.'), { sesion: true });
}

async function api(ruta: string, method = 'GET', body?: unknown): Promise<any> {
  const token = await llave(); let r: Response;
  try {
    r = await fetch(API + '/rest/v1/photo_inbox' + ruta, { method, headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(15000) });
  } catch { throw Error('No hay conexión con el servidor.'); }
  if (r.status === 401 || r.status === 403) throw Object.assign(Error('La sesión no es válida: vuelve a entrar en el área privada.'), { sesion: true });
  if (!r.ok) throw Error('El servidor no ha aceptado la lectura (' + r.status + ').');
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
export const pendientes = (): Promise<Envio[]> => api('?select=id,texto,created_at&order=created_at.asc&limit=20');

// Cada envío lleva una letra («#B» en la primera línea) para distinguirlos sin datos del paciente.
// Sigue el orden de envío; tras 8 horas sin enviar vuelve a la A.
const TURNO = 'miportal.envioMovil', LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', OCHO_H = 288e5;
const abrirEnvio = (t: string) => { const m = /^#([A-Z])\n/.exec(t); return { letra: m ? m[1] : '', texto: m ? t.slice(3) : t }; };
/** Envía el texto y devuelve su letra. */
export async function enviar(texto: string): Promise<string> {
  if (texto.length > 5990) throw Error('El tratamiento es demasiado largo para enviarlo.');
  const usadas = new Set((await pendientes()).map((x) => abrirEnvio(x.texto).letra));
  let i = -1; try { const x = JSON.parse(localStorage.getItem(TURNO) || 'null'); if (x && Date.now() - x.t < OCHO_H) i = LETRAS.indexOf(x.l); } catch { /* empieza por la A */ }
  do i = (i + 1) % LETRAS.length; while (usadas.has(LETRAS[i])); // la bandeja guarda 20 como mucho: siempre queda una libre
  await api('', 'POST', { texto: '#' + LETRAS[i] + '\n' + texto });
  try { localStorage.setItem(TURNO, JSON.stringify({ l: LETRAS[i], t: Date.now() })); } catch { /* sin memoria local, vale igual */ }
  return LETRAS[i];
}
/** Número de fármacos y los tres primeros nombres de un envío. */
function resumen(texto: string): { n: number; nombres: string[] } {
  if (texto.startsWith('PC-REVISION-1\n')) { try { const r = JSON.parse(texto.slice(14)); return { n: Number(r.n) || 0, nombres: (Array.isArray(r.f) ? r.f : []).map(String).slice(0, 3) }; } catch { return { n: 0, nombres: [] }; } }
  const l = texto.split('\n').filter((t) => t.trim());
  return { n: l.length, nombres: l.slice(0, 3).map((t) => t.replace(/^[^\p{L}]+/u, '').split(/\s+\d|\s*[(,:]/)[0].slice(0, 24)).filter(Boolean) };
}
export const borrar = (id: string) => api('?id=eq.' + encodeURIComponent(id), 'DELETE');

const hace = (f: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(f)) / 60000)); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : `hace ${Math.floor(m / 60)} h`; };

/** Aviso en el ordenador: mira la bandeja al abrir, al volver a la pestaña y cada 15 s mientras se ve. */
export function vigilar(caja: HTMLElement, usar: (texto: string, letra: string) => boolean | void) {
  let reloj = 0, parado = false, ultima: string | null = null;
  const pintar = (l: Envio[]) => {
    const firma = l.map((x) => x.id + hace(x.created_at)).join(); if (firma === ultima) return; ultima = firma;
    caja.replaceChildren(); caja.hidden = !l.length;
    for (const x of l) {
      const { letra, texto } = abrirEnvio(x.texto), { n, nombres } = resumen(texto), f = document.createElement('div'); f.className = 'bandejaFila';
      const t = document.createElement('span'); if (letra) { const s = document.createElement('strong'); s.className = 'bandejaLetra'; s.textContent = letra; t.append(s); }
      t.append(`📱 ${n} ${n === 1 ? 'fármaco' : 'fármacos'}${nombres.length ? ': ' + nombres.join(', ') + (n > nombres.length ? '…' : '') : ''} (${hace(x.created_at)})`);
      const b = (texto: string, clase: string, hacer: () => boolean | void) => { const e = document.createElement('button'); e.type = 'button'; e.className = clase; e.textContent = texto; e.addEventListener('click', async () => { f.querySelectorAll('button').forEach((q) => { q.disabled = true; }); if (hacer() !== false) try { await borrar(x.id); } catch { /* caduca sola a las 8 h */ } ultima = null; mirar(); }); return e; };
      f.append(t, b('Cargar', 'primary', () => usar(texto, letra)), b('Descartar', 'quiet', () => {})); caja.append(f);
    }
  };
  async function mirar() {
    clearTimeout(reloj); if (parado || document.hidden) return;
    try { pintar(await pendientes()); } catch (e: any) { if (e.sesion) { parado = true; pintar([]); return; } }
    clearTimeout(reloj); reloj = window.setTimeout(mirar, 15000);
  }
  // Al volver a la pestaña o al entrar o salir de la cuenta (cuenta.js), se vuelve a mirar.
  for (const e of ['visibilitychange', 'pc-sesion']) document.addEventListener(e, () => { parado = false; mirar(); });
  mirar();
}
