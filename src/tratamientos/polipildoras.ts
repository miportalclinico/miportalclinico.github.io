/* Polipíldoras: propone juntar en una sola presentación varios fármacos que el paciente
 * toma por separado, con las asociaciones a dosis fijas financiadas en España
 * (polipildoras_datos.ts, generado del Nomenclátor de facturación del SNS).
 * - Orales: por principios activos; compara la dosis diaria actual con cada presentación
 *   («misma dosis» si alguna coincide con las tomas al día de su ficha técnica).
 * - Inhalados: por clases (CI, LABA, LAMA): si dos o más inhaladores de mantenimiento suman
 *   clases que existen en un solo dispositivo, lista esos dispositivos. */
import {ASOCIACIONES, NOMBRES, CLASE_INH, FECHA_NOMENCLATOR, ETIQUETAS, type Presentacion} from './polipildoras_datos';

export interface Medicamento {
  id?: string; kind?: string; excluded?: boolean; acute?: boolean; drugKey?: string; name?: string; rawName?: string;
  components?: string[]; strength?: string; route?: string; interval?: string; slotAmounts?: number[];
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
          franjasDistintas: false, sinDosis: true,
        });
      }
    }
  }
  // Si una asociación mayor ya tiene la misma dosis, no se repiten las que caben dentro.
  const conDosis = out.filter((p) => p.coincide);
  return out.filter((p) => !conDosis.some((q) => q !== p && q.pa.length > p.pa.length && p.pa.every((k) => q.pa.includes(k))))
    .sort((x, y) => Number(!!y.coincide) - Number(!!x.coincide) || y.pa.length - x.pa.length);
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
