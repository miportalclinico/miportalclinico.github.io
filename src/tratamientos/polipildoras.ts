/* Polipíldoras: propone juntar en una sola presentación varios fármacos que el paciente
 * toma por separado, con las asociaciones a dosis fijas financiadas en España
 * (polipildoras_datos.ts, generado del Nomenclátor de facturación del SNS).
 * - Orales: por principios activos; compara la dosis diaria actual con cada presentación
 *   («misma dosis» si alguna coincide con las tomas al día de su ficha técnica).
 * - Inhalados: por clases (CI, LABA, LAMA): si dos o más inhaladores de mantenimiento suman
 *   clases que existen en un solo dispositivo, lista esos dispositivos.
 * - Con equivalentes (evaluarEquivalentes): cambiando un fármaco por otro de su clase a dosis
 *   comparable (equivalentes.ts), con los comprimidos al día antes y después. */
import {ASOCIACIONES, NOMBRES, CLASE_INH, FECHA_NOMENCLATOR, ETIQUETAS, type Asociacion, type Presentacion} from './polipildoras_datos';
import type * as Equivalencias from './equivalentes';

export interface Medicamento {
  id?: string; kind?: string; excluded?: boolean; acute?: boolean; drugKey?: string; name?: string; rawName?: string;
  components?: string[]; strength?: string; route?: string; interval?: string; dose?: string; irregular?: {days?: number[]}; slotAmounts?: number[];
}
export interface Ayudas { unitsPerDose?: (m: Medicamento) => number | null; isInhaler?: (m: Medicamento) => boolean; displayName?: (m: Medicamento) => string }
export interface Propuesta {
  tipo: 'oral' | 'inhalado';
  pa: string[];                 // claves en el orden de la asociación
  nombres: string[];            // nombres visibles de los principios
  medicamentos: string[];       // nombres de los medicamentos actuales que se juntarían
  ids: string[];
  grupo: string;
  coincide: (Presentacion & {tomas: number}) | null;   // presentación con la misma dosis
  dosisActual: (number | null)[] | null;               // dosis diaria (o por toma) actual por principio
  porToma: boolean;
  presentaciones: Presentacion[];
  clases?: string[];
  franjasDistintas: boolean;
  sinDosis: boolean;
  tomas: number | null;         // tomas al día para ponerla en el tratamiento (null si no se sabe)
}

const normal = (s: string) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Palabras con que se reconoce cada principio en el nombre del medicamento.
const EXTRA: Record<string, string[]> = {
  aas: ['acetilsalicilico', 'aas', 'adiro'], hctz: ['hidroclorotiazida', 'hctz'], calcio: ['calcio', 'calcico'],
  colecalciferol: ['colecalciferol', 'vitamina d3'], alendronico: ['alendronico', 'alendronato'], bempedoico: ['bempedoico'],
};
const ALIAS: [string, RegExp][] = Object.keys(NOMBRES).map((k) => {
  const palabras = EXTRA[k] || [normal(NOMBRES[k]).replace(/^acido\s+/, '').replace(/\s*\(.*\)$/, '')];
  return [k, new RegExp('(?:^|[^a-z])(?:' + palabras.join('|') + ')(?![a-z])')];
});
// Sin asociación propia: solo se reconocen para cambiarlos por un equivalente.
export const SIN_ASOCIACION = ['fluvastatina', 'lovastatina', 'barnidipino', 'lacidipino', 'nifedipino'];
for (const k of SIN_ASOCIACION) ALIAS.push([k, new RegExp('(?:^|[^a-z])' + k + '(?![a-z])')]);
// Marcas de asociaciones (p. ej. «Olmetec Plus» = olmesartán + hidroclorotiazida).
const MARCAS: [RegExp, string[]][] = [];
for (const a of ASOCIACIONES) for (const p of a.pres) for (const m of p.m) {
  const n = normal(m).replace(/[^a-z0-9 ]/g, ' ').trim();
  if (n.length >= 4) MARCAS.push([new RegExp('(?:^|[^a-z])' + n.replace(/\s+/g, '\\s+') + '(?![a-z])'), a.pa]);
}
MARCAS.sort((a, b) => b[0].source.length - a[0].source.length);

export function clavesDe(m: Medicamento): string[] {
  const texto = normal([m.rawName, m.drugKey, m.name, ...(m.components || [])].filter(Boolean).join(' / '));
  const ks = new Set<string>();
  for (const [k, re] of ALIAS) if (re.test(texto)) ks.add(k);
  for (const [re, pa] of MARCAS) if (re.test(texto)) { pa.forEach((k) => ks.add(k)); break; }
  // Con algún principio que no conocemos (sacubitrilo/valsartán) no es intercambiable por el que sí.
  if (/sacubitril/.test(texto) || (m.components || []).length > ks.size) return [];
  return [...ks];
}

const numero = (s: string) => Number(String(s).replace(',', '.'));
function numerosDosis(m: Medicamento): number[] {
  const t = String(m.strength || '') || String(m.rawName || '');
  const g = t.match(/\d+(?:[.,]\d+)?(?:\s*(?:mg|µg|mcg|ui|g)?\s*\/\s*\d+(?:[.,]\d+)?)*/i);
  return g ? g[0].split('/').map((x) => numero(x.replace(/[^\d.,]/g, ''))).filter((x) => x > 0) : [];
}
function tomasAlDia(m: Medicamento): number | null {
  const h = Number(m.interval);
  return Number.isFinite(h) && h > 0 ? 24 / h : null;
}
function franjas(m: Medicamento) { return (m.slotAmounts || []).map((x) => (x ? 1 : 0)).join(''); }

/** Dosis por toma de cada principio del medicamento (null si no se puede saber). */
function dosisPorToma(m: Medicamento, ks: string[], ayudas: Ayudas): Map<string, number | null> {
  const r = new Map<string, number | null>(ks.map((k) => [k, null]));
  // «(PITAVASTATINA) VO,2 MG,C24H»: sin concentración, la dosis por toma es la escrita.
  const sola = !m.strength && ks.length === 1 && String(m.dose || '').match(/^(\d+(?:[.,]\d+)?)\s*mg$/i);
  if (sola) { r.set(ks[0], numero(sola[1]) * ((ayudas.unitsPerDose && ayudas.unitsPerDose(m)) || 1)); return r; }
  const nums = numerosDosis(m);
  const u = ayudas.unitsPerDose ? ayudas.unitsPerDose(m) : 1;
  if (!u || !nums.length) return r;
  if (ks.length === 1) { if (nums.length === 1) r.set(ks[0], nums[0] * u); return r; }
  // Asociación ya tomada (p. ej. Olmetec Plus 20/12,5): se reparte con una presentación que tenga esos números.
  if (nums.length !== ks.length) return r;
  const clave = [...nums].sort((a, b) => a - b).join();
  // También sirve una asociación mayor que la contenga (Sinemet 25/100 dentro de Stalevo 100/25/200).
  for (const a of [...ASOCIACIONES].sort((x, y) => x.pa.length - y.pa.length)) {
    if (!ks.every((k) => a.pa.includes(k))) continue;
    const idx = ks.map((k) => a.pa.indexOf(k));
    const p = a.pres.find((x) => x.d && idx.map((i) => x.d![i]).sort((a2, b2) => a2 - b2).join() === clave);
    if (p && p.d) { ks.forEach((k, j) => r.set(k, p.d![idx[j]] * u)); return r; }
  }
  return r;
}

function elegibles(items: Medicamento[]) {
  return items.filter((m) => (!m.kind || m.kind === 'drug') && !m.excluded && !m.acute && m.interval !== 'other');
}

export function evaluar(items: Medicamento[], ayudas: Ayudas = {}): Propuesta[] {
  const meds = elegibles(items).map((m) => ({m, ks: clavesDe(m)})).filter((x) => x.ks.length);
  const inh = (x: {m: Medicamento; ks: string[]}) => (ayudas.isInhaler ? ayudas.isInhaler(x.m) : x.ks.every((k) => CLASE_INH[k]));
  const nombre = (m: Medicamento) => (ayudas.displayName ? ayudas.displayName(m) : '') || m.name || m.drugKey || m.rawName || '';
  const out: Propuesta[] = [];
  // Orales
  const orales = meds.filter((x) => !inh(x));
  for (const a of ASOCIACIONES) {
    if (a.grupo === 'inh') continue;
    const cubren = orales.filter((x) => x.ks.every((k) => a.pa.includes(k)));
    if (cubren.length < 2) continue;
    const vistos = new Set<string>(); let repetido = false;
    for (const x of cubren) for (const k of x.ks) { if (vistos.has(k)) repetido = true; vistos.add(k); }
    if (repetido || vistos.size !== a.pa.length) continue;
    // Dosis actual de cada principio: diaria (o por toma si la asociación se compara por toma).
    const tomas = cubren.map((x) => tomasAlDia(x.m));
    const mismasTomas = tomas.every((t) => t !== null && t === tomas[0]);
    const actual = a.pa.map((k) => {
      const x = cubren.find((y) => y.ks.includes(k))!;
      const d = dosisPorToma(x.m, x.ks, ayudas).get(k);
      const t = tomasAlDia(x.m);
      if (d == null || t == null) return null;
      return a.porToma ? (mismasTomas ? d : null) : d * t;
    });
    let coincide: Propuesta['coincide'] = null;
    if (actual.every((v) => v != null)) {
      for (const p of a.pres) {
        if (!p.d) continue;
        const opciones = a.porToma ? [tomas[0] as number] : (a.tomas || [1]);
        const t = opciones.find((t2) => p.d!.every((v, i) => Math.abs(v * (a.porToma ? 1 : t2) - (actual[i] as number)) < 1e-6));
        if (t !== undefined) { coincide = {...p, tomas: t}; break; }
      }
    }
    out.push({
      tipo: 'oral', pa: a.pa, nombres: a.pa.map((k) => NOMBRES[k]), medicamentos: cubren.map((x) => nombre(x.m)), ids: cubren.map((x) => x.m.id || ''),
      grupo: a.grupo, coincide, dosisActual: actual, porToma: !!a.porToma, presentaciones: a.pres,
      franjasDistintas: new Set(cubren.map((x) => franjas(x.m))).size > 1, sinDosis: a.pres.every((p) => !p.d),
      tomas: coincide ? coincide.tomas : a.porToma ? (mismasTomas ? tomas[0] : null) : (a.tomas || [1])[0],
    });
  }
  // Inhalados de mantenimiento: por clases.
  const inhalados = meds.filter((x) => inh(x) && x.ks.every((k) => CLASE_INH[k]));
  if (inhalados.length >= 2) {
    const clases = new Set<string>(); let repetida = false;
    for (const x of inhalados) for (const c of new Set(x.ks.map((k) => CLASE_INH[k]))) { if (clases.has(c)) repetida = true; clases.add(c); }
    const objetivo = [...clases].sort().join('+');
    if (!repetida && clases.size >= 2) {
      const actuales = new Set(inhalados.flatMap((x) => x.ks));
      const candidatas = ASOCIACIONES.filter((a) => a.grupo === 'inh' && [...new Set(a.pa.map((k) => CLASE_INH[k]))].sort().join('+') === objetivo)
        .map((a) => ({a, comunes: a.pa.filter((k) => actuales.has(k)).length}))
        .sort((x, y) => y.comunes - x.comunes || x.a.pa.join().localeCompare(y.a.pa.join()));
      for (const {a} of candidatas) {
        out.push({
          tipo: 'inhalado', pa: a.pa, nombres: a.pa.map((k) => NOMBRES[k]), medicamentos: inhalados.map((x) => nombre(x.m)), ids: inhalados.map((x) => x.m.id || ''),
          grupo: 'inh', coincide: null, dosisActual: null, porToma: false, presentaciones: a.pres, clases: [...clases].sort(),
          franjasDistintas: false, sinDosis: true, tomas: null,
        });
      }
    }
  }
  // Si una asociación mayor ya tiene la misma dosis, no se repiten las que caben dentro.
  const conDosis = out.filter((p) => p.coincide);
  return out.filter((p) => !conDosis.some((q) => q !== p && q.pa.length > p.pa.length && p.pa.every((k) => q.pa.includes(k))))
    .sort((x, y) => Number(!!y.coincide) - Number(!!x.coincide) || y.pa.length - x.pa.length);
}

export interface PropuestaEquivalente {
  pa: string[]; nombres: string[]; ids: string[]; grupo: string;
  presentacion: Presentacion & {tomas: number};
  ahora: {nombre: string; concentracion: string; pa: string[]; dosis: number[]; tomas: number}[];
  cambios: {de: string; dosisDe: number; a: string; dosisA: number; ldl: number | null; rango: number[]}[];   // rango: [mín, máx] si la tabla da un rango
  otras: (Presentacion & {tomas: number})[];   // la misma combinación con otra dosis del rango
  aparte: string[];              // principios que siguen en comprimido suelto (metformina)
  antes: number; despues: number; // comprimidos al día
  alerta: string; notas: string[]; franjasDistintas: boolean;
}
const CON_COMIDA = ['aas', 'metformina'];

/** Polipíldoras cambiando un fármaco por otro de su clase. Un solo cambio; dos solo en la
 * asociación de iSGLT2 + iDPP4. La metformina de una asociación puede quedar aparte. */
export function evaluarEquivalentes(items: Medicamento[], ayudas: Ayudas = {}): PropuestaEquivalente[] {
  // Las tablas llegan con desprescripcion.js, al abrir el apartado 4 (no al abrir la página).
  const E = (globalThis as any).TreatmentEquivalencias as typeof Equivalencias | undefined;
  if (!E) return [];
  const {avisos, claseDe, descensoLdl, enRango, equivalente} = E;
  const nombre = (m: Medicamento) => (ayudas.displayName ? ayudas.displayName(m) : '') || m.name || m.rawName || '';
  const texto = normal(items.filter((m) => !m.excluded).map((m) => [m.rawName, m.name, m.drugKey].join(' ')).join(' / '));
  const directas = evaluar(items, ayudas).filter((p) => p.coincide);
  const meds = elegibles(items).filter((m) => !(ayudas.isInhaler && ayudas.isInhaler(m)) && (m.irregular?.days || [0, 1, 2, 3, 4, 5, 6]).length === 7).map((m) => {
    const ks = clavesDe(m), t = tomasAlDia(m), d = dosisPorToma(m, ks, ayudas);
    const u = (ayudas.unitsPerDose ? ayudas.unitsPerDose(m) : 1) || 1;
    return {m, ks, t: t || 0, u, dia: new Map(ks.map((k) => [k, (d.get(k) || 0) * (t || 0)]))};
  }).filter((x) => x.ks.length && x.t >= 1 && x.ks.every((k) => x.dia.get(k)));
  const out: PropuestaEquivalente[] = [];
  const probar = (a: Asociacion, p: Presentacion, tomas: number) => {
    const usados = new Set<(typeof meds)[number]>(), cubiertos = new Set<string>();
    const cambios: PropuestaEquivalente['cambios'] = [];
    let deReferencia = true;
    for (let i = 0; i < a.pa.length; i++) {
      const k = a.pa[i], dosis = p.d![i] * tomas, clase = claseDe(k);
      // El fármaco de esa clase (o el mismo principio) tiene que ser uno solo: si hay dos, es una duplicidad.
      const c = meds.flatMap((x) => x.ks.filter((q) => q === k || (clase && claseDe(q) === clase)).map((q) => ({x, q})));
      if (c.length !== 1) return;
      const {x, q} = c[0], actual = x.dia.get(q)!;
      if (q === k) { if (Math.abs(actual - dosis) > 1e-6) return; }
      else {
        const eq = equivalente(q, actual, k);
        if (!eq || !enRango(k, dosis, eq)) return;
        if (!enRango(k, dosis, {min: eq.ref, max: eq.ref})) deReferencia = false;
        cambios.push({rango: eq.max > eq.min ? [eq.min, eq.max] : [], de: q, dosisDe: actual, a: k, dosisA: dosis, ldl: clase === 'estatina' ? descensoLdl(q, actual) : null});
      }
      usados.add(x); cubiertos.add(q);
    }
    const dobleDm = a.pa.every((k) => ['isglt2', 'idpp4'].includes(claseDe(k)));
    if (!cambios.length || cambios.length > (dobleDm ? 2 : 1) || usados.size < 2) return;
    // Un IECA nunca con sacubitrilo/valsartán.
    if (/sacubitril/.test(texto) && a.pa.some((k) => claseDe(k) === 'ieca')) return;
    const lista = [...usados];
    const aparte = lista.flatMap((x) => x.ks.filter((k) => !cubiertos.has(k)).map((k) => ({k, n: x.t * x.u})));
    if (aparte.some((x) => x.k !== 'metformina')) return;
    const av = cambios.map((c) => avisos(c.a, texto));
    const nueva: PropuestaEquivalente = {
      otras: [], pa: a.pa, nombres: a.pa.map((k) => NOMBRES[k]), ids: lista.map((x) => x.m.id || ''), grupo: a.grupo, presentacion: {...p, tomas},
      ahora: lista.map((x) => ({nombre: nombre(x.m), concentracion: x.m.strength || '', pa: x.ks, dosis: x.ks.map((k) => x.dia.get(k)! / x.t), tomas: x.t})),
      cambios, aparte: aparte.map((x) => x.k), antes: lista.reduce((s, x) => s + x.t * x.u, 0), despues: tomas + aparte.reduce((s, x) => s + x.n, 0),
      alerta: av.map((x) => x.alerta).filter(Boolean).join(' '),
      notas: [...new Set([...(a.pa.some((k) => CON_COMIDA.includes(k)) ? ['Tomar con alimentos.'] : []), ...av.flatMap((x) => x.notas)])],
      franjasDistintas: new Set(lista.map((x) => franjas(x.m))).size > 1,
    };
    // La misma combinación con otra dosis del rango va en la misma propuesta, con la de referencia delante.
    const i = out.findIndex((q) => q.pa === a.pa && q.presentacion.tomas === tomas && q.cambios.some((c) => c.rango.length));
    if (i < 0) { out.push(nueva); return; }
    const [primera, segunda] = deReferencia ? [nueva, out[i]] : [out[i], nueva];
    out[i] = {...primera, otras: [...segunda.otras, segunda.presentacion, ...primera.otras]};
  };
  for (const a of ASOCIACIONES) {
    if (a.grupo === 'inh' || a.porToma) continue;
    for (const p of a.pres) if (p.d) for (const t of a.tomas || [1]) if (t >= 1) probar(a, p, t);
  }
  const contiene = (ids: string[], otros: string[]) => otros.every((x) => ids.includes(x));
  const ahorro = (p: PropuestaEquivalente) => p.antes - p.despues;
  // Sobran las que ya resuelve una asociación directa a la misma dosis y las que caben en otra mayor que ahorra más.
  return out.filter((p) => !directas.some((d) => contiene(d.ids, p.ids)) && !out.some((q) => q.ids.length > p.ids.length && contiene(q.ids, p.ids) && ahorro(q) > ahorro(p)))
    .sort((x, y) => ahorro(y) - ahorro(x) || Number(!!x.alerta) - Number(!!y.alerta) || x.cambios.length - y.cambios.length);
}

/** Marcas de asociaciones con sus principios en el orden de la etiqueta, para que el
 * analizador reconozca «Olmetec Plus 20/12,5» como olmesartán + hidroclorotiazida. */
export function marcas(): {marca: string; componentes: string[]}[] {
  const visible = (k: string) => (k === 'calcio' ? 'carbonato cálcico' : NOMBRES[k]);
  const out = Object.entries(ETIQUETAS).map(([marca, pa]) => ({marca, componentes: pa.map(visible)}));
  // Marcas sin orden de dosis en la etiqueta (inhaladores como Yanimo/Spiolto Respimat, Trimbow…):
  // se reconocen igual, con los principios en el orden de la asociación.
  const vistas = new Set(out.map((x) => x.marca));
  for (const a of ASOCIACIONES) for (const p of a.pres) for (const m of p.m) if (!vistas.has(m)) { vistas.add(m); out.push({marca: m, componentes: a.pa.map(visible)}); }
  return out;
}

export {FECHA_NOMENCLATOR, NOMBRES};
