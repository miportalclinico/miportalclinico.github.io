// De las líneas leídas en la foto a medicamentos. Dos casos:
// - lista (hoja o pantalla con pautas): una fila por medicamento, con su pauta;
// - cajas: nombre + dosis de cada caja (o su código nacional), sin pauta.
// Nunca se inventa una dosis: si no se ha leído o no existe esa presentación, se avisa.
import type { Linea } from './motor';

export interface Producto { nombre: string; dosis: string; forma: string; pas: string[] }
export interface Catalogo { porPalabra: Map<string, Producto[]>; porCN: Map<number, Producto>; palabras: Map<number, string[]> }
export interface Medicamento {
  texto: string; dudas: string[]; lineas: number[]; conf: number;
  seguro: boolean;        // false: se enseña sin marcar, para que lo confirme la persona
  opciones?: string[];    // nombres parecidos, cuando no es seguro
}
export interface Lectura { modo: 'lista' | 'cajas' | 'tomas'; medicamentos: Medicamento[]; sueltas: { texto: string; lineas: number[] }[] }

export const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const GENERICAS = new Set(('COMPRIMIDO COMPRIMIDOS CAPSULA CAPSULAS DURAS BLANDAS RECUBIERTOS PELICULA GASTRORRESISTENTES LIBERACION PROLONGADA MODIFICADA ORAL ORALES '
  + 'SOLUCION SUSPENSION INYECTABLE POLVO SOBRES PARCHES SODICA SODICO SODIO CALCICA CALCIO POTASIO POTASICO MAGNESIO CLORURO ACETATO FOSFATO SULFATO CITRATO HIDROCLORURO '
  + 'MEDICAMENTO MEDICAMENTOS TRATAMIENTO HABITUAL DOSIS PAUTA INICIO DESAYUNO COMIDA CENA NOCHE CADA HORAS DOLOR PRECISA PACIENTE NOMBRE FECHA CENTRO MEDICO MEDICINA SALUD HOSPITAL '
  + 'ACIDO AGUA VITAMINA INSULINA EXTRACTO ACCION FORTE PLUS RETARD PHARMA FARMA ADULTOS INFANTIL SABOR LIMON NARANJA MENTA EXCIPIENTES LACTOSA CONTIENE LEER PROSPECTO COMPOSICION '
  + 'CONSERVAR TEMPERATURA NINOS ALCANCE LABORATORIOS LABORATORIO TITULAR ESPANA MADRID BARCELONA RECETA MEDICA COMUNIDAD FACTOR GLUCOSA HIERRO CARDIO SEMANAL DIARIO MASTICABLES BUCODISPERSABLES '
  // Palabras corrientes que también son marcas o componentes de productos sin receta.
  + 'ACEITE ALCOHOL CALMANTE LAXANTE UNGUENTO ENTERO RECTO RADIO RESPIR PASTA CARDO ESPINO ENEMA CASCARA EVACUANTE NUCLEO ULTRA COLA COR SOR NANI DANIELLE MARIONA HIERBA HOJA HOJAS SEMILLA FLOR FLORES ESENCIA CARBON PLATA ROMERO ROBLE NOGAL DIENTE ANGELICA MELISSA LAVANDA GELATINA TOMILLO BALSAMO OXIDO HIDROXIDO').split(' '));

/** Laboratorios que salen impresos en las cajas: nunca son el medicamento. */
const LABS = new Set(('SANDOZ CINFA NORMON TEVA RIMAFAR STADA RATIOPHARM MYLAN VIATRIS KERN APOTEX AUROVITAS AUROBINDO ALTER PENSA QUALIGEN ZENTIVA TARBIS RANBAXY ACCORD CIPLA TECNIGEN COMBIX DAVUR BEXAL '
  + 'PFIZER MERCK SHARP DOHME MSD SANOFI AVENTIS NOVARTIS ROCHE BAYER ASTRAZENECA BOEHRINGER INGELHEIM LILLY GLAXOSMITHKLINE GSK JANSSEN CILAG ABBOTT ABBVIE AMGEN SERVIER MENARINI ESTEVE ALMIRALL FERRER '
  + 'ROVI FAES LACER URIACH ORGANON BRISTOL MYERS SQUIBB TAKEDA DAIICHI SANKYO GRUNENTHAL CHIESI ZAMBON ITALFARMACO JUSTE GEBRO LUNDBECK OPELLA HALEON RECKITT NOVO NORDISK').split(' '));
/** Texto de la presentación y vía, que no dice qué medicamento es. */
const ENVASE = ('COMPRIMIDO COMPRIMIDOS CAPSULA CAPSULAS DURAS BLANDAS RECUBIERTO RECUBIERTOS RECUBIERTAS PELICULA GASTRORRESISTENTE GASTRORRESISTENTES LIBERACION PROLONGADA MODIFICADA BUCODISPERSABLES EFERVESCENTES '
  + 'MASTICABLES RANURADOS SOLUCION SUSPENSION INYECTABLE GRANULADO POLVO SOBRES PARCHES TRANSDERMICOS ORAL CUTANEA RECTAL OFTALMICA MICROGRAMOS MILIGRAMOS HIDROCLORURO CLORHIDRATO').split(' ');
const TOMA_A_MANO = 'MANANA NOCHE MEDIODIA TARDE DESAYUNO COMIDA CENA DORMIR MITAD SOLO'.split(' ');
/** ¿Una palabra es (casi) una de la lista, o un trozo suyo cortado por el borde? */
const esDe = (lista: Iterable<string>, w: string) => { for (const g of lista) if (w === g || (w.length >= 4 && (g.endsWith(w) || g.startsWith(w))) || (g.length >= 6 && w.length >= 5 && distancia(w, g, 2) <= (g.length < 8 ? 1 : 2))) return true; return false; };
/** Línea sin nada del nombre: presentación, vía, laboratorio o la toma escrita a mano. */
export function sobra(t: string): boolean {
  const w = (limpio(t).match(/[A-Z]+/g) || []).filter((x) => x.length >= 4);
  // La cantidad a mano se pega a la toma: «1MANANA» se lee «IMANANA».
  return w.every((x) => esDe(ENVASE, x) || esDe(LABS, x) || LABS.has(x.slice(1)) || esDe(TOMA_A_MANO, x) || esDe(TOMA_A_MANO, x.slice(1)));
}
/** Líneas que solo salen en una caja: «28 comprimidos recubiertos», «Vía oral», «EFG» o el código nacional suelto. */
const deCaja = (t: string) => { const s = limpio(t).trim(); return /^\W*(?:\d+\s*(?:X\s*\d+\s*)?)?(?:COMPRIMIDOS?|CAPSULAS?|SOBRES|PARCHES|RECUBIERTOS|VIA ORAL|CON PELICULA)\b/.test(s) && sobra(s) && !dosisDe(s).length || /^\W*\d{6}[.,]\d\W*(?:TLD)?\W*O?$/.test(s); };

/** Lee el catálogo generado con tests/fotos/catalogo.js; `otros`, los no financiados (tests/fotos/no_financiados.js). */
export function abrirCatalogo(texto: string, otros = ''): Catalogo {
  const porPalabra = new Map<string, Producto[]>(), porCN = new Map<number, Producto>();
  const poner = (w: string, p: Producto) => { const a = porPalabra.get(w); if (!a) porPalabra.set(w, [p]); else if (!a.includes(p)) a.push(p); };
  for (const [t, financiado] of [[texto, true], [otros, false]] as const) for (const l of t ? t.split('\n') : []) {
    const [nombre, dosis, forma, pas, cns] = l.split('|'), p: Producto = { nombre, dosis, forma, pas: pas.split('+') };
    let c = 0; for (const d of cns.split(',')) { c += parseInt(d, 36); porCN.set(c, p); }
    const w = nombre.split(/[\s/]+/), i = w[0] === 'ACIDO' && w[1] ? 1 : 0;
    if (w[i].length > 2) poner(w[i], p);
    if (w[i].includes('-')) for (const x of w[i].split('-')) if (x.length > 4 && !LABS.has(x)) poner(x, p); // «CO-RENITEC» se lee en dos palabras
    // Los componentes de una asociación («OLMESARTAN/AMLODIPINO») y los principios activos también valen de pista.
    // En los no financiados hay plantas y mezclas con descripciones largas: de cada principio solo cuenta la primera palabra.
    for (const a of p.pas) for (const x of financiado ? a.split(/[\s-]+/) : a.replace(/^ACIDO /, '').split(/[\s-]+/, 1)) if (x.length > 4 && !GENERICAS.has(x)) poner(x, p);
  }
  const palabras = new Map<number, string[]>();
  for (const w of porPalabra.keys()) { if (GENERICAS.has(w) || LABS.has(w)) { porPalabra.delete(w); continue; } if (!palabras.has(w.length)) palabras.set(w.length, []); palabras.get(w.length)!.push(w); }
  return { porPalabra, porCN, palabras };
}

/** Distancia de edición, contando como media falta las letras que el lector confunde (O/0, I/l/1, S/5…). */
const PARECIDAS = new Set(['O0', '0O', 'I1', '1I', 'IL', 'LI', 'L1', '1L', 'S5', '5S', 'B8', '8B', 'Z2', '2Z', 'G6', '6G', 'UV', 'VU']);
export function distancia(a: string, b: string, max: number): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const f = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : PARECIDAS.has(a[i - 1] + b[j - 1]) ? .5 : 1;
      f[j] = Math.min(prev[j] + 1, f[j - 1] + 1, prev[j - 1] + c); if (f[j] < min) min = f[j];
    }
    if (min > max) return Infinity;
    prev = f;
  }
  return prev[b.length];
}

interface Hallazgo { palabra: string; leida: string; d: number }
/** Parecidos a una palabra leída, del más al menos parecido (para proponer, no para dar por bueno). */
export function parecidos(cat: Catalogo, w: string, max: number): Hallazgo[] {
  const out: Hallazgo[] = [], m = Math.ceil(max);
  for (let n = Math.max(5, w.length - m); n <= w.length + m; n++) for (const v of cat.palabras.get(n) || []) {
    const d = distancia(w, v, max); if (d <= max) out.push({ palabra: v, leida: w, d });
  }
  return out.sort((a, b) => a.d - b.d);
}
/** Busca una palabra de medicamento; si hay dos igual de parecidas no elige ninguna. */
export function buscar(cat: Catalogo, w: string): Hallazgo | null {
  if (w.length < 3 || GENERICAS.has(w) || LABS.has(w)) return null;
  if (cat.porPalabra.has(w)) return { palabra: w, leida: w, d: 0 };
  if (w.length < 7) return null; // en palabras cortas, una letra cambia de fármaco
  for (const g of GENERICAS) if (g.startsWith(w) || (Math.abs(g.length - w.length) < 2 && distancia(w, g, 1) <= 1)) return null;
  // Nombre abreviado («ATORVAST») o pegado a otra cosa («RAMIPRILHCTZ»): solo si la raíz es única.
  const largas: string[] = [];
  for (const [n, vs] of cat.palabras) for (const v of vs) if (n >= 7 && (v.startsWith(w) || w.startsWith(v))) largas.push(v);
  if (largas.length) { const c = largas.sort((a, b) => a.length - b.length)[0]; if (largas.every((x) => x.startsWith(c))) return { palabra: c, leida: w, d: c.startsWith(w) || /^(?:FORTE|FUERTE|MEDI[AO]\w?)$/.test(w.slice(c.length)) ? .5 : .7 }; }
  const p = parecidos(cat, w, w.length < 8 ? 1 : 2).filter((x) => x.d <= (x.palabra.length < 10 ? 1 : 2));
  return p.length && (p.length === 1 || p[1].d > p[0].d) ? p[0] : null;
}

const NUM = '\\d+(?:[.,]\\d+)?', UD = '(?:MG|G|MCG|UG|µG|MICROGRAMOS?|MILIGRAMOS?|GRAMOS?|U\\.?I\\.?|UNIDADES|%)';
const PARTE = `${NUM}\\s*${UD}?(?:\\s*/\\s*(?:${NUM}\\s*)?(?:ML|G|H)(?![A-Z]))?`;
const DOSIS = new RegExp(`(?:${PARTE}\\s*[/+]\\s*)*${NUM}\\s*${UD}(?:\\s*/\\s*(?:${NUM}\\s*)?(?:ML|G|H))?(?![A-Z])`, 'g');
interface Dosis { texto: string; valores: string }
/** «1 g» y «1.000 mg» son la misma dosis; las asociaciones comparan todos sus números. */
export function dosisDe(t: string): Dosis[] {
  const s = limpio(t).replace(/\b[IL]\s?G\b/g, '1 G').replace(/(\d)[.](\d{3})(?=\s*(?:MG|UI|U\.I|MCG|MICRO))/g, '$1$2').replace(/Μ/g, 'µ');
  return [...s.matchAll(DOSIS)].map((m) => {
    const x = m[0].replace(/,/g, '.').replace(/(?<![A-Z])(?:MICROGRAMOS?|UG)\b|µG/g, 'MCG').replace(/MILIGRAMOS?/g, 'MG').replace(/GRAMOS?/g, 'G').replace(/U\.I\.?|UNIDADES/g, 'UI').replace(/(\d)\s*([A-Z%])/g, '$1 $2').replace(/\s*[/+]\s*/g, '/').trim();
    return { texto: x, valores: valores(x) };
  });
}
function valores(d: string): string {
  const partes = d.split('/').map((p) => { const m = p.match(/^([\d.]+)?\s*([A-Z%µ]*)/)!; return { n: m[1] ? +m[1] : 1, u: m[2] }; });
  const ult = [...partes].reverse().find((p) => p.u)?.u || '';
  return partes.map((p) => { const u = p.u || ult; return u === 'G' ? p.n * 1000 + 'MG' : u === 'MCG' && p.n >= 1000 ? p.n / 1000 + 'MG' : p.n + u; }).join('/');
}
const bonita = (d: string) => d.replace(/\./g, ',').replace(/MCG/g, 'mcg').replace(/MG/g, 'mg').replace(/ML/g, 'ml').replace(/\bG\b/g, 'g');

export const PAUTA = /\b[\d½¼¾](?:[.,]\d|\/\d)?\s*-\s*[\d½¼¾](?:[.,]\d|\/\d)?\s*-\s*[\d½¼¾]|\bC(?:ADA|\/)\s*\d+\s*(?:H|D[IÍ]AS?)|\bC\d+H\b|\b1\s*\/\s*\d+\s*H\b|\bCADA\s+(?:D[IÍ]A|NOCHE|MES|SEMANA)|\bAL\s+(?:D[IÍ]A|MES)\b|\bEN\s+(?:AYUNAS|DESAYUNO|(?:LA\s+)?COMIDA|(?:LA\s+)?CENA)|\bSI\s+(?:PRECISA|DOLOR|FIEBRE)|\b(?:DE|CO|CE|MA[ÑN]ANA|NOCHE|AC|DES)\b.{0,6}$/i;

/** Posición de la línea b vista desde la línea a (a lo largo y a lo alto de su texto). */
function relativa(a: Linea, b: Linea) {
  const co = Math.cos(a.angulo), se = Math.sin(a.angulo), x = b.cx - a.cx, y = b.cy - a.cy;
  return { u: x * co + y * se, v: -x * se + y * co };
}
const giro = (a: Linea, b: Linea) => Math.abs(Math.atan2(Math.sin(a.angulo - b.angulo), Math.cos(a.angulo - b.angulo)));

/** Une trozos de la misma fila (columnas de una tabla), de izquierda a derecha y de arriba abajo. */
function filas(l: Linea[]): number[][] {
  const orden = l.map((_, i) => i).sort((a, b) => l[b].ancho - l[a].ancho), out: number[][] = [];
  for (const i of orden) {
    // Se compara con el trozo más cercano de cada fila, para tolerar fotos torcidas.
    let mejor: number[] | null = null, dist = Infinity;
    for (const f of out) {
      const j = f.reduce((p, q) => (Math.abs(relativa(l[q], l[i]).u) < Math.abs(relativa(l[p], l[i]).u) ? q : p));
      const r = relativa(l[j], l[i]), alto = Math.min(l[i].alto, l[j].alto);
      if (giro(l[i], l[j]) < .2 && Math.abs(r.v) < alto * .5 && Math.abs(r.u) > (l[i].ancho + l[j].ancho) * .4 && Math.abs(r.v) < dist) { mejor = f; dist = Math.abs(r.v); }
    }
    if (mejor) mejor.push(i); else out.push([i]);
  }
  for (const f of out) f.sort((a, b) => relativa(l[f[0]], l[a]).u - relativa(l[f[0]], l[b]).u);
  return out.sort((a, b) => relativa(l[a[0]], l[b[0]]).v > 0 ? -1 : 1);
}

function hallazgos(cat: Catalogo, t: string): Hallazgo[] {
  const w = limpio(t).match(/[A-ZÑ][A-ZÑ0-9]*/g) || [], out: Hallazgo[] = [];
  for (let i = 0; i < w.length; i++) {
    if (/^[A-ZÑ]{4,}\d+$/.test(w[i])) w[i] = w[i].replace(/\d+$/, ''); // «ALOPURINOL1»: la cantidad, pegada
    const h = w[i].length > 2 ? buscar(cat, w[i]) : null;
    if (h) { out.push(h); continue; }
    // Letra a mano separada: «DIGO XINA», «A TOR VAST».
    for (const n of [3, 2]) {
      const trozos = w.slice(i, i + n), j = trozos.join('');
      if (trozos.length < n || j.length < 7 || trozos.some((x) => GENERICAS.has(x))) continue;
      const u = buscar(cat, j); if (u && u.d < 1) { out.push({ ...u, leida: trozos.join(' '), d: .5 }); i += n - 1; break; }
    }
  }
  return out;
}

/** ¿Existe esa dosis para ese nombre? Solo se comprueba con dosis en mg, mcg o g. */
function dosisExiste(cat: Catalogo, palabras: string[], d: Dosis): boolean {
  const ps = palabras.flatMap((p) => cat.porPalabra.get(p) || []);
  return !ps.length || ps.some((p) => valores(p.dosis) === d.valores || valores(p.dosis).split('/').includes(d.valores));
}

const FECHA = /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/g;
const CABECERA = /^(?:TRATAMIENTO|MEDICACI|MEDICAMENTO|F[AÁ]RMACO|PRINCIPIO|DOSIS|PAUTA|V[IÍ]A|INICIO|FIN|POSOLOG|OBSERVACI|MOTIVO|LOTE|DESCRIPCI)/i;
/** Datos de personas: no se proponen nunca, ni como línea suelta. */
export const PERSONAL = /PACIENTE|TEL[EÉ]F|\bTLF|\bDRA?\s*[./]|DOCTOR|N[UÚ]M\b|NOMBRE|APELLIDO|\bDNI\b|\bNHC\b|\bCIP\b|HOJA DE|DOMICILIO|FECHA|\b\d{3}[\s-]?\d{6}\b|FARMACIA|WWW\./i;
const conLetras = (t: string) => /[A-Za-zÁ-ú]{4}/.test(t) && !CABECERA.test(t) && !PERSONAL.test(t);
const titulo = (w: string) => w[0] + w.slice(1).toLowerCase();

/** «OMEPRAZOL 20» → 20 mg, si ese número es una presentación del fármaco en mg o mcg. */
function dosisSinUnidad(cat: Catalogo, palabra: string, t: string): string {
  const s = limpio(t).replace(/,/g, '.'), i = s.indexOf(palabra.slice(0, 5)), ps = cat.porPalabra.get(palabra) || [];
  const m = s.slice(Math.max(0, i)).match(/(?:^|\s)(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)*)(?![\d.]|\s*(?:-|\/|X|COMP|CAPS|SOBRE|ENVASE|H\b|MG|MCG|G\b|ML|UI|%))/);
  if (!m) return '';
  const dosis = [...new Set(ps.map((p) => p.dosis).filter((d) => /MC?G$/.test(d) && d.replace(/ MC?G/g, '') === m[1]))];
  return dosis.length === 1 ? dosis[0] : '';
}

const conTildes = (w: string) => w.split('').map((c) => c + '[\u0300-\u036f]*').join('');
const RE_LAB = new RegExp(`(?<=\\S\\s+|[-/])(?:LABORATORIOS?\\s+)?(?:${[...LABS].map(conTildes).join('|')})(?![\\p{L}\\u0300-\\u036f])[®™]?`, 'giu');
const RE_ENVASE = new RegExp(`(?:\\b\\d{2,3}\\s*)?\\b(?:comprimidos?|c[aá]psulas?)(?:\\s+(?:${['duras?', 'blandas?', 'recubiert[oa]s?', 'gastrorresistentes?', 'bucodispersables?', 'efervescentes?', 'masticables?', 'de liberaci[oó]n (?:prolongada|modificada)', 'con pel[ií]cula'].join('|')}))+|\\b\\d{2,3}\\s*(?:comprimidos|c[aá]psulas|sobres|parches)\\b|\\bEFG\\b`, 'gi');
/** Deja el nombre, la dosis y la pauta: fuera el laboratorio y la presentación. */
function soloNombre(t: string): string {
  return t.normalize('NFD').replace(RE_LAB, ' ').normalize('NFC').replace(RE_ENVASE, ' ').replace(/([/+]\s*)(?:HIDRO|HCTZ?)(?![A-Za-zÁ-ú])/gi, '$1hidroclorotiazida').replace(/\s+/g, ' ').replace(/([A-Za-zÁ-ú])\s*\/\s+(?=[A-Za-zÁ-ú]{4})/g, '$1/').replace(/\s+([,;.])/g, '$1').replace(/[\s\-/]+$/, '').trim();
}

/** Medicamento leído en una fila de una lista. */
function deFila(cat: Catalogo, texto: string, h: Hallazgo[], lineas: number[], conf: number, vistas: Set<string>): Medicamento {
  texto = soloNombre(texto);
  const dudas: string[] = []; let seguro = true, opciones: string[] | undefined;
  let sin = ''; const ds = dosisDe(texto).filter((x) => /MG|MCG/.test(x.valores));
  for (const x of h) {
    if (!ds.length && !sin) { sin = dosisSinUnidad(cat, x.palabra, texto); }
    if (!x.d) continue;
    // Mismas letras, solo abreviado o separado (.5): vale. Lo demás necesita otra pista.
    const apoyo = x.d === .5 || vistas.has(x.palabra) || !!sin || ds.some((d) => dosisExiste(cat, [x.palabra], d));
    if (!apoyo) { seguro = false; opciones = [...(opciones || []), titulo(x.palabra)]; }
    const re = new RegExp(x.leida.split('').map((c) => (c === ' ' ? '\\s*' : c)).join('[\u0300-\u036f]*'), 'i');
    texto = texto.normalize('NFD').replace(re, titulo(x.palabra)).normalize('NFC');
    dudas.push(`Leído «${x.leida.toLowerCase()}»`);
  }
  if (sin) texto = texto.replace(new RegExp('(^|\\s)' + sin.replace(/ MC?G/g, '').replace(/\./g, '[.,]') + '(?=\\s|$)'), (_, a) => a + bonita(sin));
  else if (!dosisDe(texto).length) dudas.push('No se ha leído la dosis');
  else if (ds.length && !ds.some((x) => dosisExiste(cat, h.map((y) => y.palabra), x))) dudas.push(`No consta una presentación de ${bonita(ds[0].texto)}`);
  // «NITRODERM TTS 10 PARCHE 1/24 H»: el 10 es la dosis, no el número de parches.
  const parche = texto.replace(/(NITRO\w*(?:\s+TTS)?)\s+(\d+)\s+PARCHES?\s+1\s*\/\s*24\s*H\b/i, '$1 $2 mg 1 parche cada 24 horas');
  if (parche !== texto) { texto = parche; dudas.splice(0, dudas.length, ...dudas.filter((x) => !/dosis/.test(x))); }
  if (conf < .85) dudas.push('Lectura poco nítida');
  return { texto, dudas, lineas, conf, seguro, opciones };
}

/** Línea que podría ser un medicamento mal leído: se propone sin marcar, con los nombres parecidos. */
function dudoso(cat: Catalogo, l: Linea, i: number): Medicamento | null {
  if (!conLetras(l.texto)) return null;
  const w = (limpio(l.texto).match(/[A-ZÑ]{6,}/g) || []).filter((x) => !GENERICAS.has(x)).sort((a, b) => b.length - a.length)[0];
  if (!w) return null;
  const p = parecidos(cat, w, Math.min(3, Math.max(1, Math.floor(w.length / 4)))).slice(0, 3);
  return p.length ? { texto: l.texto, dudas: ['Nombre no reconocido'], lineas: [i], conf: l.conf, seguro: false, opciones: p.map((x) => titulo(x.palabra)) } : null;
}

function leerLista(cat: Catalogo, l: Linea[], fs: number[][]): Lectura {
  const meds: Medicamento[] = [], sueltas: Lectura['sueltas'] = [], por = l.map((x) => hallazgos(cat, x.texto)), vistas = new Set(por.flat().filter((x) => !x.d).map((x) => x.palabra));
  let ultima: Medicamento | null = null, base: Linea | null = null;
  const unir = (f: number[]) => f.map((i) => l[i].texto).join(' ').replace(FECHA, ' ').replace(/\s+/g, ' ').replace(/^[•·\-*–\s]+/, '').trim();
  // Asociación partida en dos renglones («Valsartán/» · «Hidroclorotiazida 160/25»): es un solo medicamento.
  fs = fs.map((f) => f.slice());
  for (const f of fs) for (let n = 0; n < f.length; n++) {
    const i = f[n]; if (!por[i].length || !/[/+]\s*$/.test(l[i].texto)) continue;
    const sig = fs.find((g) => g !== f && g.length && por[g[0]].length && giro(l[i], l[g[0]]) < .2 && (({ u, v }) => v > 0 && v < l[i].alto * 2.2 && Math.abs(u) < (l[i].ancho + l[g[0]].ancho) / 2)(relativa(l[i], l[g[0]])));
    if (sig) f.splice(n + 1, 0, ...sig.splice(0));
  }
  for (const f of fs) {
    // En tarjetas de farmacia hay dos columnas de medicamentos en la misma fila: se separan
    // cuando el segundo nombre no es el principio activo del primero.
    const partes: number[][] = []; let previo: Set<Producto> | null = null;
    for (const i of f) {
      const ps = new Set(por[i].flatMap((x) => cat.porPalabra.get(x.palabra) || []));
      if (!partes.length || (ps.size && previo && ![...ps].some((p) => previo!.has(p)))) partes.push([i]); else partes[partes.length - 1].push(i);
      if (ps.size) previo = ps;
    }
    for (const g of partes) {
      const texto = unir(g), conf = Math.min(...g.map((i) => l[i].conf)), h = g.flatMap((i) => por[i]), pauta = PAUTA.test(texto);
      if (h.length && !PERSONAL.test(texto)) { ultima = deFila(cat, texto, h, g.slice(), conf, vistas); base = l[g[0]]; meds.push(ultima); }
      else if (ultima && base && pauta && !PAUTA.test(ultima.texto) && relativa(base, l[g[0]]).v < base.alto * 2.2) {
        ultima.texto += ' ' + texto; ultima.lineas.push(...g); ultima.conf = Math.min(ultima.conf, conf);
      } else {
        const d = pauta ? g.map((i) => dudoso(cat, l[i], i)).find(Boolean) : null;
        if (d) { d.texto = texto; d.lineas = g.slice(); meds.push(d); } else if (conLetras(texto)) sueltas.push({ texto, lineas: g });
      }
    }
  }
  for (const m of meds) if (!PAUTA.test(m.texto)) m.dudas.push('No se ha leído la pauta');
  return { modo: 'lista', medicamentos: meds, sueltas };
}

// ---- Listas repartidas por tomas («Desayuno / Comida / Cena» en columnas o como apartados) ----
const TOMAS: [RegExp, number][] = [[/^\W*(?:DESAYUN\w{0,2}|AYUNAS|MA[NÑ]ANA)\W*$/, 0], [/^\W*(?:CO[MNU]I[DO][AO]|ALMUERZO|MEDIOD[IÍ]A)\W*$/, 1], [/^\W*CENA\W*$/, 2], [/^\W*(?:PARA\s+DORMI\w|AL\s+ACOSTARSE|ACOSTARSE|NOCHE)\W*$/, 3]];
const tomaDe = (t: string) => TOMAS.find(([r]) => r.test(limpio(t)))?.[1] ?? -1;
const NOMBRE_TOMA = ['desayuno', 'comida', 'cena', 'antes de dormir'];

function leerTomas(cat: Catalogo, l: Linea[]): Lectura {
  const heads = l.map((x, i) => ({ i, t: tomaDe(x.texto) })).filter((x) => x.t >= 0), ref = l[heads[0].i];
  const pos = l.map((x) => relativa(ref, x)), us = heads.map((h) => pos[h.i].u), vs = heads.map((h) => pos[h.i].v);
  const columnas = Math.max(...us) - Math.min(...us) > Math.max(...vs) - Math.min(...vs);
  const por = l.map((x) => hallazgos(cat, x.texto)), vistas = new Set(por.flat().filter((x) => !x.d).map((x) => x.palabra));
  const filaDe = (i: number) => heads.filter((h) => columnas ? pos[i].v > pos[h.i].v : pos[i].v > pos[h.i].v - l[h.i].alto * .25)
    .sort((a, b) => columnas ? Math.abs(pos[a.i].u - pos[i].u) - Math.abs(pos[b.i].u - pos[i].u) : pos[b.i].v - pos[a.i].v)[0]?.t ?? -1;
  interface Toma { t: number; n: string; raro: string }
  const items = new Map<string, { m: Medicamento; tomas: Toma[] }>(), sueltas: Lectura['sueltas'] = [];
  const orden = l.map((_, i) => i).filter((i) => tomaDe(l[i].texto) < 0).sort((a, b) => pos[a].v - pos[b].v), usados = new Set<number>();
  const nombres = orden.filter((i) => por[i].length || (dudoso(cat, l[i], i) && !/\b(?:LUNES|MARTES|JUEVES|VIERNES|DOMINGO)/i.test(l[i].texto)));
  const cantidad = (i: number): [string, string] => {
    let q = limpio(l[i].texto).match(/(?:[\s.,\-]|[A-Z])((?:\d+\s*\/\s*\d+|\d+|½))\W*$/)?.[1]?.replace(/\s/g, '') || '';
    if (!q) for (const j of orden) if (!usados.has(j) && !por[j].length && /^\W*(?:\d(?:\/\d)?|½|MEDI[OA])\W*$/i.test(l[j].texto)) {
      const r = relativa(l[i], l[j]); if (Math.abs(r.v) < l[i].alto * .5 && Math.abs(r.u) < l[i].ancho / 2 + l[i].alto * 3) { q = limpio(l[j].texto).replace(/[^\d/½A-Z]/g, ''); usados.add(j); break; }
    }
    if (/MEDI[AO]/.test(limpio(l[i].texto))) return ['½', '½'];
    if (/^MEDI|^1\/2$|^½$/.test(q)) return ['½', ''];
    if (/^[1-4]$/.test(q)) return [q, ''];
    if (/^[14I]2$/.test(q)) return ['½', '½']; // «1/2» sin la barra
    return ['1', q || '-'];
  };
  for (const i of nombres) {
    usados.add(i);
    const h = por[i], m = h.length ? deFila(cat, l[i].texto.replace(/[\s.\-]*[\d/½]*\W*$/, ''), h, [i], l[i].conf, vistas) : dudoso(cat, l[i], i)!;
    if (h.length) { const p = h[0].palabra, d = sinDosisLeida(l[i].texto) ? '' : dosisSinUnidad(cat, p, l[i].texto) || dosisDe(l[i].texto)[0]?.texto || ''; m.texto = titulo(p) + (d ? ' ' + bonita(d) : ''); if (d) m.dudas = m.dudas.filter((x) => !/dosis/.test(x)); }
    const [n, raro] = cantidad(i), t = filaDe(i), clave = h.length ? h[0].palabra : 'x' + i, e = items.get(clave);
    if (e && !e.tomas.some((x) => x.t === t)) { e.tomas.push({ t, n, raro }); e.m.lineas.push(i); if (m.seguro) { e.m.seguro = true; e.m.opciones = undefined; } } else if (!e) items.set(clave, { m, tomas: [{ t, n, raro }] });
  }
  const todas = [...items.values()].flatMap((x) => x.tomas), conCantidad = todas.filter((x) => x.raro !== '-').length > todas.length / 2;
  const meds = [...items.values()].map(({ m, tomas }) => {
    const v = ['0', '0', '0', '0'], nota = m.dudas.filter((x) => x !== 'No se ha leído la dosis');
    for (const x of tomas) {
      if (x.t < 0) { nota.push('No se ha leído en qué toma va'); continue; }
      v[x.t] = x.n;
      if (x.raro === '½') nota.push(`¿½ en ${NOMBRE_TOMA[x.t]}?`); else if (x.raro === '-' ? conCantidad : x.raro) nota.push(`Cantidad en ${NOMBRE_TOMA[x.t]} no leída (puesto 1)`);
    }
    if (tomas.some((x) => x.t >= 0)) m.texto += ' ' + (v[3] === '0' ? v.slice(0, 3) : v).join('-');
    if (!dosisDe(m.texto).length) nota.push('Sin dosis');
    m.dudas = [...new Set(nota)]; return m;
  });
  for (const i of orden) if (!usados.has(i) && conLetras(l[i].texto)) sueltas.push({ texto: l[i].texto, lineas: [i] });
  return { modo: 'tomas', medicamentos: meds, sueltas };
}
/** En estas listas el número final suele ser la cantidad («CARDURAN 1»), no la dosis. */
const sinDosisLeida = (t: string) => !dosisDe(t).length && /(?:^|\D)(?:[1-4]|12|42|1\/2)\W*$/.test(t);

/** Código nacional «712345.6»: el último dígito es de control (EAN-13 con prefijo 847000). */
export function codigoNacional(t: string): number[] {
  return [...t.matchAll(/(?<!\d)(\d{6})[.,\s]{0,2}(\d)(?!\d)/g)].filter(([, c, k]) => {
    const e = '847000' + c; let s = 0; for (let i = 0; i < 12; i++) s += +e[i] * (i % 2 ? 3 : 1);
    return (10 - s % 10) % 10 === +k;
  }).map((m) => +m[1]);
}

const minus = (s: string) => s.toLowerCase().replace(/\bacido\b/g, 'ácido').replace(/(^|[\s/])([a-zñ])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Hct|Aas)\b/g, (x) => x.toUpperCase());
/** Principios en el orden en que están escritos en la caja, que es el de las dosis («20 mg/10 mg»). */
function enOrden(pas: string[], leido: string): string[] {
  const t = limpio(leido), sitio = (a: string) => t.indexOf(a.replace(/^ACIDO /, '').split(/[\s-]/)[0].slice(0, 7));
  return pas.every((a) => sitio(a) >= 0) ? [...pas].sort((a, b) => sitio(a) - sitio(b)) : pas;
}
function nombrar(p: Producto, dosis: string, leido = ''): string {
  // Asociación genérica: los principios unidos con «/», en el orden de la caja, para que se lea como un solo medicamento.
  const sitio = (a: string) => p.nombre.indexOf(a.replace(/^ACIDO /, '').split(/[\s-]/)[0].slice(0, 7));
  if (p.pas.length > 1 && p.pas.every((a) => sitio(a) >= 0)) return minus([...p.pas].sort((a, b) => sitio(a) - sitio(b)).join('/')) + (dosis ? ' ' + bonita(dosis) : '');
  const marca = p.pas.length > 1 || !p.pas.some((a) => a.split(' ').some((x) => x.length > 4 && p.nombre.includes(x)));
  const corto = p.nombre.split(' ').map((w, i) => (i ? w.split('-').filter((x) => !LABS.has(x)).join('-') : w)).filter(Boolean).join(' ');
  return minus(corto) + (dosis ? ' ' + bonita(dosis) : '') + (marca ? ` (${enOrden(p.pas, leido).join(' + ').toLowerCase().replace(/\bacido\b/g, 'ácido')})` : '');
}

function leerCajas(cat: Catalogo, l: Linea[]): Lectura {
  interface Grupo { lineas: number[]; h: Hallazgo[]; alto: number; ps: Set<Producto>; cn?: Producto }
  const grupos: Grupo[] = [], usada = new Set<number>();
  const cerca = (g: Grupo, i: number) => {
    let m = Infinity;
    for (const j of g.lineas) {
      if (giro(l[i], l[j]) > .4) continue;
      const r = relativa(l[j], l[i]), du = Math.max(0, Math.abs(r.u) - (l[i].ancho + l[j].ancho) / 2), dv = Math.max(0, Math.abs(r.v) - (l[i].alto + l[j].alto) / 2);
      m = Math.min(m, Math.hypot(du, dv) / Math.max(l[i].alto, g.alto * .7));
    }
    return m;
  };
  const anclas = l.map((x, i) => ({ i, h: hallazgos(cat, x.texto) })).filter((x) => x.h.length).sort((a, b) => l[b.i].alto - l[a.i].alto);
  for (const a of anclas) {
    // El principio activo escrito bajo la marca pertenece a la misma caja.
    const ps = new Set(a.h.flatMap((x) => cat.porPalabra.get(x.palabra)!));
    let mejor: Grupo | null = null, d = 3.5;
    for (const g of grupos) { const c = cerca(g, a.i); if (c < d && (c < 1.2 || !a.h.some((x) => g.h.some((y) => y.palabra === x.palabra))) && [...ps].some((p) => g.ps.has(p))) { mejor = g; d = c; } }
    if (mejor) { mejor.lineas.push(a.i); mejor.h.push(...a.h); const comunes = [...mejor.ps].filter((p) => ps.has(p)); mejor.ps = new Set(comunes); } else grupos.push({ lineas: [a.i], h: a.h, alto: l[a.i].alto, ps });
    usada.add(a.i);
  }
  // El resto de líneas (dosis, código nacional, laboratorio…) van a la caja más cercana.
  const resto = l.map((_, i) => i).filter((i) => !usada.has(i)); let cambio = true;
  while (cambio) {
    cambio = false; let bi = -1, bg: Grupo | null = null, bd = 1.3;
    for (const i of resto) if (!usada.has(i)) for (const g of grupos) { const d = cerca(g, i); if (d < bd) { bd = d; bi = i; bg = g; } }
    if (bg) { bg.lineas.push(bi); usada.add(bi); cambio = true; }
  }
  const meds: Medicamento[] = [], sueltas: Lectura['sueltas'] = [], pasDe = new Map<Medicamento, string>();
  const porCodigo = (is: number[]) => is.flatMap((i) => codigoNacional(l[i].texto)).map((c) => cat.porCN.get(c)).find(Boolean);
  for (const g of grupos) {
    const dudas: string[] = [], conf = Math.min(...g.lineas.filter((i) => hallazgos(cat, l[i].texto).length || dosisDe(l[i].texto).length).map((i) => l[i].conf));
    const cn = porCodigo(g.lineas), texto = g.lineas.map((i) => limpio(l[i].texto)).join(' '), orden0 = g.lineas.slice().sort((a, b) => {
      const ra = relativa(l[g.lineas[0]], l[a]), rb = relativa(l[g.lineas[0]], l[b]), alto = l[g.lineas[0]].alto * .4;
      return Math.abs(ra.v - rb.v) < alto ? ra.u - rb.u : ra.v - rb.v;
    });
    // La dosis puede quedar partida entre dos líneas («Eutirox 75» / «microgramos»).
    let ds = g.lineas.flatMap((i) => dosisDe(l[i].texto)); if (!ds.length) ds = dosisDe(orden0.map((i) => l[i].texto).join(' '));
    let p: Producto, dosis = '', seguro = true, opciones: string[] | undefined;
    if (cn && g.ps.has(cn)) { p = cn; dosis = cn.dosis || ds[0]?.texto || ''; }
    else {
      const w = new Set(texto.match(/[A-Z0-9]+/g) || []);
      for (const x of g.h) w.add(x.palabra);
      const principal = g.h[0].palabra;
      const punt = (q: Producto) => {
        const [marca0, ...mas] = q.nombre.split(/[\s/]+/), n = [...marca0.split('-'), ...mas]; let s = n.includes(principal) ? 6 : 0;
        for (const x of n) s += w.has(x) ? 2 : -2;
        if (ds.some((d) => d.valores === valores(q.dosis))) s += 5; else if (ds.some((d) => valores(q.dosis).split('/').includes(d.valores))) s += 1;
        return s;
      };
      const orden = [...g.ps].map((q) => ({ q, s: punt(q) })).sort((a, b) => b.s - a.s); p = orden[0].q;
      const mismo = orden.filter((x) => x.q.nombre === p.nombre).map((x) => x.q), exacta = ds.find((d) => d.valores === valores(p.dosis));
      const validas = [...new Set(ds.filter((d) => mismo.some((q) => valores(q.dosis) === d.valores)).map((d) => d.texto))];
      if (validas.length > 1) dudas.push(`Se leen varias dosis: ${validas.map(bonita).join(' y ')}`);
      const presentaciones = [...new Set(mismo.map((q) => q.dosis).filter(Boolean))];
      const suelta = exacta ? '' : g.lineas.map((i) => dosisSinUnidad(cat, principal, l[i].texto)).find(Boolean) || '';
      if (exacta) dosis = p.dosis;
      else if (suelta && !ds.length) { p = mismo.find((q) => q.dosis === suelta) || p; dosis = suelta; }
      else if (ds.length) { dosis = ds[0].texto; dudas.push(`No consta una presentación de ${bonita(dosis)}`); }
      else if (presentaciones.length === 1) { dosis = presentaciones[0]; dudas.push(`Dosis no leída: es la única presentación (${bonita(dosis)})`); }
      else dudas.push('No se ha leído la dosis');
      const f = g.h.find((x) => x.d);
      // Un nombre corregido sin otra pista (principio activo o dosis que exista) no se da por bueno.
      if (f && !g.h.some((x) => !x.d)) { dudas.push(`Leído «${f.leida.toLowerCase()}»`); if (!exacta && f.d > .5) { seguro = false; opciones = [titulo(f.palabra)]; } }
      const primera = p.nombre.replace(/^ACIDO /, '').split(/[\s/]+/)[0], generico = p.pas.some((x) => x.includes(primera));
      if (generico || !g.h.some((y) => y.palabra === primera || primera.split('-').includes(y.palabra))) {
        // Solo se ha leído el principio activo: se busca la marca entre las suyas y, si no, no se inventa.
        const pas = enOrden(p.pas, orden0.map((i) => l[i].texto).join(' ')).join('/'), grande = g.lineas.filter((i) => l[i].alto > l[g.lineas[0]].alto * 1.15 && /[A-Za-z]{5}/.test(l[i].texto) && !hallazgos(cat, l[i].texto).length).sort((x, y) => l[y].alto - l[x].alto)[0];
        const leida = grande === undefined ? '' : (limpio(l[grande].texto).match(/[A-Z]{5,}/) || [''])[0];
        const marca = leida && [...g.ps].map((q) => ({ q, d: distancia(leida, q.nombre.split(' ')[0], 3) })).filter((x) => x.d <= Math.min(3, leida.length * (generico ? .3 : .4))).sort((x, y) => x.d - y.d)[0];
        const numero = g.lineas.map((i) => limpio(l[i].texto).trim()).filter((x) => /^\d+([.,]\d+)?$/.test(x));
        if (marca) {
          const ops = [...g.ps].filter((q) => q.nombre === marca.q.nombre), q = ops.find((x) => ds.some((d) => d.valores === valores(x.dosis))) || ops.find((x) => numero.includes(x.dosis.split(' ')[0]));
          p = q || marca.q; dosis = q ? q.dosis : ''; dudas.length = 0; dudas.push(`Marca leída «${leida.toLowerCase()}»`); if (!q) dudas.push('No se ha leído la dosis');
        } else if (!generico) {
          dudas.length = 0; dudas.push(leida ? 'Marca fuera del catálogo' : 'Solo se ha leído el principio activo');
          const txt = leida ? titulo(l[grande!].texto.match(/[A-Za-zÁ-ú]{4,}/)![0].toUpperCase()) : minus(pas), leidos = [...new Set(g.h.map((x) => x.palabra.toLowerCase()))].join(' + ');
          if (!ds.length) dudas.push('No se ha leído la dosis');
          meds.push({ texto: txt + (ds.length ? ' ' + bonita(ds[0].texto) : '') + (leida ? ` (${leidos})` : ''), dudas, lineas: g.lineas, conf, seguro: true }); continue;
        }
      }
    }
    if (conf < .85) dudas.push('Lectura poco nítida');
    const nombre = nombrar(p, dosis, orden0.map((i) => l[i].texto).join(' ')), igual = meds.find((m) => m.texto === nombre);
    if (!igual) { const m = { texto: nombre, dudas, lineas: g.lineas, conf, seguro, opciones }; meds.push(m); pasDe.set(m, p.pas.join('+')); }
  }
  for (const i of resto) if (!usada.has(i)) {
    const p = porCodigo([i]);
    if (p) { const nombre = nombrar(p, p.dosis); if (!meds.some((m) => m.texto === nombre)) meds.push({ texto: nombre, dudas: [], lineas: [i], conf: l[i].conf, seguro: true }); } else if (conLetras(l[i].texto) && !/^C\.?\s*N/i.test(l[i].texto)) sueltas.push({ texto: l[i].texto, lineas: [i] });
  }
  meds.sort((a, b) => l[a.lineas[0]].cy - l[b.lineas[0]].cy);
  // El lateral de la caja repite el nombre: si está al lado y no aporta una dosis, es el mismo medicamento.
  const dosisLeida = (m: Medicamento) => m.lineas.some((i) => dosisDe(l[i].texto).length), activos = (m: Medicamento) => pasDe.get(m) || '';
  const juntas = (a: Medicamento, b: Medicamento) => a.lineas.some((i) => b.lineas.some((j) => Math.hypot(l[i].cx - l[j].cx, l[i].cy - l[j].cy) < (l[i].ancho + l[j].ancho) / 2 + 3 * Math.max(l[i].alto, l[j].alto)));
  const unicos = meds.filter((m) => dosisLeida(m) || !meds.some((x) => x !== m && dosisLeida(x) && activos(x) === activos(m) && juntas(x, m)));
  return { modo: 'cajas', medicamentos: unicos, sueltas: sueltas.filter((x) => l[x.lineas[0]].conf >= .8 && !sobra(x.texto)) };
}

export function interpretar(cat: Catalogo, l: Linea[]): Lectura {
  if (!l.length) return { modo: 'cajas', medicamentos: [], sueltas: [] };
  const fs = filas(l), conPauta = fs.filter((f) => PAUTA.test(f.map((i) => l[i].texto).join(' '))).length;
  // Las tomas escritas a mano en las cajas («1 mañana») no la convierten en una lista de tratamiento.
  const pautaClara = fs.filter((f) => /\d\s*-\s*[\d½]\s*-\s*[\d½]|\bCADA\s*\d|\bC\/?\s*\d+\s*H/i.test(f.map((i) => l[i].texto).join(' '))).length;
  const cajas = l.filter((x) => deCaja(x.texto)).length;
  if (cajas > pautaClara) return leerCajas(cat, l);
  const heads = new Set(l.map((x) => tomaDe(x.texto)).filter((t) => t >= 0));
  const texto = l.filter((x) => tomaDe(x.texto) < 0 && /[A-Za-z]{4}/.test(x.texto)), nombres = texto.filter((x) => hallazgos(cat, x.texto).length).length;
  if (heads.size >= 2 && conPauta < 2 && nombres >= 3 && nombres >= texto.length * .4) return leerTomas(cat, l);
  const conFarmaco = fs.filter((f) => f.some((i) => hallazgos(cat, l[i].texto).length)).length;
  return conPauta >= 2 || (conPauta === 1 && conFarmaco === 1) ? leerLista(cat, l, fs) : leerCajas(cat, l);
}
