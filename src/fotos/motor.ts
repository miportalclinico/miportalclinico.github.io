// Lectura de texto en una foto, siempre en el propio dispositivo (modelos PP-OCRv6 «small»
// aligerados con tests/fotos/aligerar.py, ejecutados con ONNX Runtime Web). Dos pasos:
// 1) detectar dónde hay líneas de texto; 2) enderezar cada línea y leerla.
// Aquí no hay nada del navegador: recibe píxeles y devuelve líneas, para poder probarlo.

export interface Imagen { data: Uint8ClampedArray | Uint8Array; width: number; height: number }
export interface Linea {
  texto: string;
  conf: number;                 // 0–1, media de las letras
  cx: number; cy: number;       // centro, en píxeles de la foto
  ancho: number; alto: number;  // medidas a lo largo y a lo alto del texto
  angulo: number;               // dirección de lectura en radianes (0 = horizontal)
}
/** Ejecuta un modelo: tensor de entrada (NCHW) → datos y dimensiones de salida. */
export type Modelo = (datos: Float32Array, dims: number[]) => Promise<{ datos: Float32Array; dims: readonly number[] }>;
export interface Modelos { deteccion: Modelo; lectura: Modelo; letras: string[] }

interface Rect { cx: number; cy: number; w: number; h: number; ang: number }

const LADO_DETECCION = 1280;
const UMBRAL_PIXEL = 0.3, UMBRAL_CAJA = 0.5, MARGEN = 1.6;
const ALTO_LINEA = 48, ANCHO_MAX = 1600;

/** Reduce la foto y la pasa a tensor BGR normalizado a [-1, 1], con lados múltiplos de 32. */
function entradaDeteccion(img: Imagen) {
  const esc = Math.min(1, LADO_DETECCION / Math.max(img.width, img.height));
  const w = Math.max(32, Math.round(img.width * esc / 32) * 32), h = Math.max(32, Math.round(img.height * esc / 32) * 32);
  const t = new Float32Array(3 * w * h), px = [0, 0, 0];
  const sx = img.width / w, sy = img.height / h, n = Math.max(1, Math.min(4, Math.round(Math.max(sx, sy))));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    px[0] = px[1] = px[2] = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const X = Math.min(img.width - 1, ((x + (i + .5) / n) * sx) | 0), Y = Math.min(img.height - 1, ((y + (j + .5) / n) * sy) | 0);
      const k = (Y * img.width + X) * 4;
      px[0] += img.data[k]; px[1] += img.data[k + 1]; px[2] += img.data[k + 2];
    }
    const p = y * w + x, f = 1 / (n * n * 127.5);
    t[p] = px[2] * f - 1; t[p + w * h] = px[1] * f - 1; t[p + 2 * w * h] = px[0] * f - 1;
  }
  return { t, w, h, sx, sy };
}

function envolvente(p: number[][]): number[][] {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cruz = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = (q: number[][]) => { const r: number[][] = []; for (const x of q) { while (r.length > 1 && cruz(r[r.length - 2], r[r.length - 1], x) <= 0) r.pop(); r.push(x); } r.pop(); return r; };
  return [...media(p), ...media(p.slice().reverse())];
}

/** Rectángulo girado de menor área que contiene los puntos. */
export function rectanguloMinimo(puntos: number[][]): Rect {
  const c = envolvente(puntos.slice());
  if (c.length < 3) { const [a, b = a] = c; return { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, w: Math.hypot(b[0] - a[0], b[1] - a[1]), h: 0, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
  let mejor: Rect | null = null, area = Infinity;
  for (let i = 0; i < c.length; i++) {
    const a = c[i], b = c[(i + 1) % c.length], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), co = Math.cos(ang), se = Math.sin(ang);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of c) { const u = x * co + y * se, v = -x * se + y * co; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    if ((x1 - x0) * (y1 - y0) < area) {
      area = (x1 - x0) * (y1 - y0);
      const u = (x0 + x1) / 2, v = (y0 + y1) / 2;
      mejor = { cx: u * co - v * se, cy: u * se + v * co, w: x1 - x0, h: y1 - y0, ang };
    }
  }
  return mejor!;
}

/** Zonas de texto a partir del mapa de probabilidad (componentes conexas). */
export function zonas(mapa: Float32Array, w: number, h: number): Rect[] {
  const visto = new Uint8Array(w * h), pila = new Int32Array(w * h), out: Rect[] = [];
  for (let s = 0; s < w * h; s++) {
    if (visto[s] || mapa[s] <= UMBRAL_PIXEL) continue;
    let n = 0, total = 0, suma = 0; const borde: number[][] = [];
    pila[n++] = s; visto[s] = 1;
    while (n) {
      const p = pila[--n], x = p % w, y = (p / w) | 0; total++; suma += mapa[p];
      let interior = x > 0 && y > 0 && x < w - 1 && y < h - 1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const q = Y * w + X;
        if (mapa[q] <= UMBRAL_PIXEL) { interior = false; continue; }
        if (!visto[q]) { visto[q] = 1; pila[n++] = q; }
      }
      if (!interior) borde.push([x, y]);
    }
    if (total < 12 || suma / total < UMBRAL_CAJA) continue;
    const r = rectanguloMinimo(borde); r.w += 1; r.h += 1;
    if (Math.min(r.w, r.h) < 3) continue;
    const m = r.w * r.h * MARGEN / (2 * (r.w + r.h));
    r.w += 2 * m; r.h += 2 * m; r.cx += .5; r.cy += .5;
    out.push(r);
  }
  return out;
}

/** Deja el lado largo como dirección de lectura, hacia la derecha si es posible. */
function orientar(r: Rect): Rect {
  let { w, h, ang } = r;
  if (h > w * 1.2 || (h > w && Math.abs(Math.sin(ang)) > .8)) { [w, h] = [h, w]; ang += Math.PI / 2; }
  while (ang > Math.PI / 2 + 1e-3) ang -= Math.PI;
  while (ang <= -Math.PI / 2 + 1e-3) ang += Math.PI;
  return { cx: r.cx, cy: r.cy, w, h, ang };
}

/** Une los trozos de una misma línea que el detector ha partido (reflejos, sombras, letras separadas). */
export function unirTrozos(rs: Rect[]): Rect[] {
  const a = rs.slice().sort((x, y) => y.w - x.w);
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
    const r = a[i], q = a[j], dif = Math.abs(Math.sin(r.ang - q.ang));
    if (dif > (q.w < q.h * 2.5 ? .3 : .12) || Math.min(r.h, q.h) / Math.max(r.h, q.h) < .62) continue;
    const co = Math.cos(r.ang), se = Math.sin(r.ang), u = (q.cx - r.cx) * co + (q.cy - r.cy) * se, v = -(q.cx - r.cx) * se + (q.cy - r.cy) * co;
    if (Math.abs(v) > Math.min(r.h, q.h) * .35 || Math.abs(u) - (r.w + q.w) / 2 > Math.min(r.h, q.h) * .25) continue;
    const u0 = Math.min(-r.w / 2, u - q.w / 2), u1 = Math.max(r.w / 2, u + q.w / 2), m = (u0 + u1) / 2;
    a[i] = { cx: r.cx + m * co, cy: r.cy + m * se, w: u1 - u0, h: Math.max(r.h, Math.min(q.h, r.h * 1.15)), ang: r.ang };
    a.splice(j, 1); j = i; // la línea ha crecido: se vuelve a mirar todo lo demás
  }
  return a;
}

/** Recorta la línea ya enderezada, a 48 px de alto. */
function recorte(img: Imagen, r: Rect): { t: Float32Array; w: number } {
  const H = ALTO_LINEA, W = Math.max(48, Math.min(ANCHO_MAX, Math.round(H * r.w / r.h))), t = new Float32Array(3 * H * W);
  const n = Math.max(1, Math.min(4, Math.round(r.h / H))), co = Math.cos(r.ang), se = Math.sin(r.ang), P = H * W, f = 1 / (n * n * 127.5);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let R = 0, G = 0, B = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = ((x + (i + .5) / n) / W - .5) * r.w, v = ((y + (j + .5) / n) / H - .5) * r.h;
      const X = Math.max(0, Math.min(img.width - 1.001, r.cx + u * co - v * se - .5)), Y = Math.max(0, Math.min(img.height - 1.001, r.cy + u * se + v * co - .5));
      const x0 = X | 0, y0 = Y | 0, a = X - x0, b = Y - y0, k = (y0 * img.width + x0) * 4, l = k + (y0 + 1 < img.height ? img.width * 4 : 0);
      const p00 = (1 - a) * (1 - b), p10 = a * (1 - b), p01 = (1 - a) * b, p11 = a * b, d = img.data;
      R += d[k] * p00 + d[k + 4] * p10 + d[l] * p01 + d[l + 4] * p11;
      G += d[k + 1] * p00 + d[k + 5] * p10 + d[l + 1] * p01 + d[l + 5] * p11;
      B += d[k + 2] * p00 + d[k + 6] * p10 + d[l + 2] * p01 + d[l + 6] * p11;
    }
    const p = y * W + x; t[p] = B * f - 1; t[p + P] = G * f - 1; t[p + 2 * P] = R * f - 1;
  }
  return { t, w: W };
}

/** Letra más probable en cada posición, sin repetidas ni huecos (CTC). */
export function descifrar(d: Float32Array, pasos: number, clases: number, letras: string[]): { texto: string; conf: number } {
  let texto = '', suma = 0, n = 0, previa = 0;
  for (let i = 0; i < pasos; i++) {
    let k = 0, v = -1;
    for (let c = 0; c < clases; c++) { const x = d[i * clases + c]; if (x > v) { v = x; k = c; } }
    if (k && k !== previa) { texto += letras[k]; suma += v; n++; }
    previa = k;
  }
  return { texto: texto.trim(), conf: n ? suma / n : 0 };
}

async function leerRect(m: Modelos, img: Imagen, r: Rect) {
  const { t, w } = recorte(img, r), s = await m.lectura(t, [1, 3, ALTO_LINEA, w]);
  return descifrar(s.datos, s.dims[1], s.dims[2], m.letras);
}

/** Gira la foto un cuarto de vuelta a la izquierda: el texto que baja queda en horizontal. */
function girar(img: Imagen): Imagen {
  const { width: w, height: h } = img, de = new Uint32Array(img.data.buffer, img.data.byteOffset, w * h), a = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[(w - 1 - x) * h + y] = de[y * w + x];
  return { data: new Uint8ClampedArray(a.buffer), width: h, height: w };
}
async function buscarLineas(m: Modelos, img: Imagen): Promise<Rect[]> {
  const e = entradaDeteccion(img), s = await m.deteccion(e.t, [1, 3, e.h, e.w]);
  return unirTrozos(zonas(s.datos, e.w, e.h).map((r) => orientar({ ...r, cx: r.cx * e.sx, cy: r.cy * e.sy, w: r.w * (e.sx + e.sy) / 2, h: r.h * (e.sx + e.sy) / 2 })));
}

export async function leerFoto(m: Modelos, foto: Imagen, avance?: (hechas: number, total: number) => void): Promise<Linea[]> {
  let img = foto, rects = await buscarLineas(m, img);
  // Foto de lado: los modelos encuentran y leen mejor el texto en horizontal, así que se busca otra vez con la foto girada.
  const largo = (l: Rect[]) => l.reduce((t, r) => t + r.w, 0), girada = foto.data.byteOffset % 4 === 0 && largo(rects.filter((r) => Math.abs(r.ang) > Math.PI / 4)) > largo(rects) * .6;
  if (girada) { img = girar(foto); rects = await buscarLineas(m, img); }
  const out: Linea[] = [];
  for (let i = 0; i < rects.length; i++) {
    let r = rects[i], l = await leerRect(m, img, r);
    // Texto en vertical o dudoso: puede estar del revés; se prueba girado y gana la lectura más segura.
    if (l.conf < .9 || Math.abs(r.ang) > Math.PI / 4) {
      const g = { ...r, ang: r.ang > 0 ? r.ang - Math.PI : r.ang + Math.PI }, l2 = await leerRect(m, img, g);
      if (l2.conf > l.conf) { r = g; l = l2; }
    }
    if (l.texto && l.conf >= .5) out.push({ ...l, cx: r.cx, cy: r.cy, ancho: r.w, alto: r.h, angulo: r.ang });
    avance?.(i + 1, rects.length);
  }
  if (!girada) return out;
  return out.map((l) => ({ ...l, cx: foto.width - 1 - l.cy, cy: l.cx, angulo: l.angulo > Math.PI / 2 ? l.angulo - 1.5 * Math.PI : l.angulo + Math.PI / 2 }));
}
