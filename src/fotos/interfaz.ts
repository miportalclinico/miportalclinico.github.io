// Ventana «Foto»: hacer o elegir fotos de cajas y listas, revisar lo leído junto a su
// recorte y pasarlo al cuadro de texto del tratamiento. Se carga al pulsar el botón.
import type { Linea } from './motor';
import { PERSONAL, type Lectura, type Medicamento } from './farmacos';
import { enviar, vigilar } from './bandeja';

const LADO_MAX = 2600, VERSION = '2';
const el = (t: string, c = '', x?: string): any => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
const boton = (x: string, c: string, f: () => void) => { const b = el('button', c, x); b.type = 'button'; b.addEventListener('click', f); return b; };

/** Recorte de la foto con las líneas de un medicamento, enderezado. */
function recorte(foto: HTMLCanvasElement, ls: Linea[]): HTMLCanvasElement {
  const a = ls[0].angulo, co = Math.cos(a), se = Math.sin(a); let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const l of ls) { const u = l.cx * co + l.cy * se, v = -l.cx * se + l.cy * co; u0 = Math.min(u0, u - l.ancho / 2); u1 = Math.max(u1, u + l.ancho / 2); v0 = Math.min(v0, v - l.alto / 2); v1 = Math.max(v1, v + l.alto / 2); }
  const m = ls[0].alto * .15; u0 -= m; u1 += m; v0 -= m; v1 += m;
  const k = Math.min(1, 640 / (u1 - u0), 300 / (v1 - v0)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round((u1 - u0) * k)); c.height = Math.max(1, Math.round((v1 - v0) * k));
  const x = c.getContext('2d')!; x.scale(k, k); x.translate(-u0, -v0); x.rotate(-a); x.drawImage(foto, 0, 0);
  return c;
}

async function aLienzo(archivo: Blob): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, LADO_MAX / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}

let trabajador: Worker | null = null, turno = 0;
function leer(c: HTMLCanvasElement, avance: (t: string) => void): Promise<{ lineas: Linea[]; lectura: Lectura }> {
  trabajador = trabajador || new Worker('fotos_trabajador.js?v=' + VERSION);
  const w = trabajador, id = ++turno, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
  return new Promise((ok, mal) => {
    const fin = () => { w.removeEventListener('message', oir); w.removeEventListener('error', caer); };
    const caer = () => { fin(); trabajador = null; mal(Error('El lector no ha podido arrancar en este navegador.')); };
    const oir = (e: MessageEvent) => {
      const x = e.data; if (x.id && x.id !== id) return;
      if (x.paso === 'descarga') avance(x.guardado ? 'Preparando el lector…' : 'Descargando el lector (unos 15 MB, solo la primera vez)…');
      else if (x.paso === 'lectura') avance(`Leyendo la foto… ${x.hechas} de ${x.total} líneas`);
      else if (x.paso === 'fin') { fin(); ok(x); } else if (x.paso === 'error') { fin(); mal(Error(x.mensaje)); }
    };
    w.addEventListener('message', oir); w.addEventListener('error', caer);
    w.postMessage({ id, data: d.data.buffer, width: c.width, height: c.height }, [d.data.buffer]);
  });
}

function filaMedicamento(m: Medicamento, foto: HTMLCanvasElement, ls: Linea[], porSeparado = false) {
  const li = el('li', 'fotoMed' + (m.seguro ? '' : ' dudoso')), marca = el('input'), campo = el('input', 'fotoTexto');
  marca.type = 'checkbox'; marca.checked = m.seguro; marca.setAttribute('aria-label', 'Incluir ' + m.texto);
  campo.type = 'text'; campo.value = m.texto; campo.spellcheck = false; campo.setAttribute('aria-label', 'Medicamento leído');
  campo.addEventListener('input', () => { marca.checked = true; li.classList.remove('dudoso'); });
  marca.addEventListener('change', () => li.classList.toggle('dudoso', !marca.checked && !m.seguro));
  // En las listas por tomas el mismo fármaco sale en varias columnas: un recorte por cada una.
  const img = el('div', 'fotoRecortes');
  for (const g of porSeparado ? m.lineas.map((i) => [ls[i]]) : [m.lineas.map((i) => ls[i])]) { const c = recorte(foto, g); c.className = 'fotoRecorte'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Recorte de la foto'); img.append(c); }
  const cuerpo = el('div', 'fotoCuerpo'); cuerpo.append(campo);
  if (!m.seguro && m.opciones?.length) {
    const o = el('div', 'fotoOpciones'); o.append(el('span', '', m.opciones.length > 1 ? '¿Es alguno de estos?' : '¿Es este?'));
    for (const n of m.opciones) o.append(boton(n, 'quiet', () => {
      const yaPuesto = campo.value.toLowerCase().includes(n.toLowerCase());
      if (!yaPuesto) campo.value = n + (campo.value.match(/\s[\d½][\d½,./ mgcuiMGCUI-]*$/)?.[0] || '');
      marca.checked = true; li.classList.remove('dudoso'); o.remove();
    }));
    cuerpo.append(o);
  }
  if (m.dudas.length) { const s = el('small', 'fotoDudas', m.dudas.join(' · ')); s.prepend(el('span', 'pcIc pcIc-aviso')); cuerpo.append(s); }
  li.append(marca, img, cuerpo);
  return { li, texto: () => (marca.checked ? campo.value.trim() : '') };
}

const TITULO: Record<Lectura['modo'], string> = { cajas: 'Cajas', lista: 'Lista con pautas', tomas: 'Lista por tomas (desayuno, comida, cena)' };

export function abrir(usar: (texto: string) => void) {
  const d = el('dialog', 'fotoVentana') as HTMLDialogElement, filas: { texto: () => string }[] = [];
  d.setAttribute('aria-label', 'Leer medicamentos de una foto');
  const cab = el('div', 'fotoCab'), estado = el('p', 'fotoEstado'), zona = el('div', 'fotoLecturas'); estado.setAttribute('role', 'status');
  cab.append(el('h2', '', 'Leer de una foto'), boton('×', 'quiet fotoCerrar', () => d.close())); cab.lastChild.setAttribute('aria-label', 'Cerrar');
  const entrada = (texto: string, camara: boolean) => {
    const l = el('label', 'fotoElegir' + (camara ? ' camara' : ''), texto), i = el('input'); i.type = 'file'; i.accept = 'image/*';
    if (camara) i.setAttribute('capture', 'environment'); else i.multiple = true;
    i.addEventListener('change', () => { const f = [...i.files]; i.value = ''; procesar(f); }); l.append(i); return l;
  };
  const botones = el('div', 'fotoBotones'); botones.append(entrada('Hacer foto', true), entrada('Elegir imagen', false)); botones.firstChild.prepend(el('span', 'pcIc pcIc-camara'));
  const usarBoton = boton('Pasar al tratamiento', 'primary', () => { const t = filas.map((f) => f.texto()).filter(Boolean); if (t.length) { usar(t.join('\n')); d.close(); } }); usarBoton.disabled = true;
  // En el móvil, además, se puede mandar el texto (nunca la foto) al ordenador con la misma cuenta.
  const tactil = matchMedia('(pointer:coarse)').matches;
  const enviarBoton = boton('Enviar al ordenador', 'primary', async () => {
    const t = filas.map((f) => f.texto()).filter(Boolean); if (!t.length) return;
    const aviso = (x: string, mal = false) => { envio.className = 'fotoEstado' + (mal ? ' mal' : ''); envio.textContent = x; };
    if (t.some((x) => PERSONAL.test(x))) { aviso('Hay una línea que parece llevar datos de una persona. Quítala antes de enviar.', true); return; }
    enviarBoton.disabled = true; aviso('Enviando…');
    try { const letra = await enviar(t.join('\n')); enviarBoton.textContent = 'Enviado como ' + letra + ' ✓'; aviso('En el ordenador, abre Revisión de tratamientos con tu cuenta y pulsa «Cargar» en la fila ' + letra + '. Se borra al cargarla o a las 8 horas.'); }
    catch (e: any) { enviarBoton.disabled = false; aviso(e.message, true); }
  });
  const envio = el('p', 'fotoEstado'); envio.setAttribute('role', 'status');
  const contar = () => { const n = filas.filter((f) => f.texto()).length; usarBoton.disabled = !n; usarBoton.textContent = n ? `Pasar ${n} al tratamiento` : 'Pasar al tratamiento'; enviarBoton.disabled = !n; enviarBoton.textContent = n ? `Enviar ${n} al ordenador` : 'Enviar al ordenador'; envio.textContent = ''; };
  const pie = el('div', 'fotoPie'); pie.hidden = true; if (tactil) { usarBoton.className = 'quiet'; pie.append(enviarBoton, envio); } pie.append(usarBoton);
  let cola = Promise.resolve();
  function procesar(archivos: File[]) { for (const a of archivos) cola = cola.then(() => una(a)); }
  async function una(a: File) {
    try {
      estado.className = 'fotoEstado'; estado.textContent = 'Abriendo la foto…';
      const foto = await aLienzo(a), { lineas, lectura } = await leer(foto, (t) => { estado.textContent = t; });
      const caja = el('section', 'fotoLectura'), lista = el('ul', 'fotoLista'), n = lectura.medicamentos.length;
      caja.append(el('h3', '', `${TITULO[lectura.modo]}: ${n} ${n === 1 ? 'medicamento' : 'medicamentos'}`));
      if (lectura.modo === 'tomas') caja.append(el('p', 'fotoNota', 'Letra a mano: compara cada línea con su recorte. Los nombres tachados y las medias pastillas pueden leerse mal.'));
      for (const m of lectura.medicamentos) { const f = filaMedicamento(m, foto, lineas, lectura.modo === 'tomas'); filas.push(f); lista.append(f.li); }
      caja.append(lista);
      if (lectura.sueltas.length) {
        const s = el('details', 'fotoSueltas'); s.open = lectura.modo === 'tomas'; s.append(el('summary', '', `Otras líneas leídas (${lectura.sueltas.length})`));
        for (const x of lectura.sueltas) {
          const p = el('div', 'fotoSuelta'); p.append(el('span', '', x.texto), boton('+ Añadir', 'quiet', () => {
            const f = filaMedicamento({ texto: x.texto, dudas: ['Añadido a mano'], lineas: x.lineas, conf: 1, seguro: true }, foto, lineas); filas.push(f); lista.append(f.li); p.remove(); contar();
          })); s.append(p);
        }
        caja.append(s);
      }
      zona.append(caja); pie.hidden = false; contar();
      estado.textContent = n ? 'Comprueba cada línea con su recorte antes de pasarla. Puedes añadir más fotos.' : 'No se han reconocido medicamentos. Prueba más cerca, con luz y sin reflejos.';
    } catch (e: any) { estado.className = 'fotoEstado mal'; estado.textContent = 'No se ha podido leer la foto. ' + (e?.message || ''); }
  }
  zona.addEventListener('input', contar); zona.addEventListener('change', contar); zona.addEventListener('click', () => setTimeout(contar));
  d.addEventListener('paste', (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files || [])].filter((x) => x.type.startsWith('image/')); if (f.length) { e.preventDefault(); procesar(f); } });
  d.addEventListener('close', () => d.remove());
  d.append(cab, el('p', 'fotoPrivado', 'La foto se lee en este dispositivo: no se envía ni se guarda.' + (tactil ? ' Al ordenador solo va el texto.' : '')), botones, estado, zona, pie);
  document.body.append(d); d.showModal();
}
(globalThis as any).PCFotos = { abrir, vigilar, enviar, esPersonal: (t: string) => t.split('\n').some((x) => PERSONAL.test(x)) };
