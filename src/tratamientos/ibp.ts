/* Inhibidores de la bomba de protones: motivos de gastroprotección que se ven en el propio
 * tratamiento y pauta corta de retirada para copiar. */
import type {Medicamento} from './polipildoras';

const normal = (s: string) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const GRUPOS: [string, RegExp][] = [
  ['antiagregante', /acetilsalicilico|clopidogrel|prasugrel|ticagrelor|triflusal|cilostazol|dipiridamol/],
  ['anticoagulante', /acenocumarol|warfarina|apixaban|rivaroxaban|dabigatran|edoxaban|enoxaparina|bemiparina|tinzaparina|heparina|fondaparinux/],
  ['aine', /ibuprofeno|naproxeno|dexketoprofeno|ketoprofeno|diclofenaco|aceclofenaco|indometacina|meloxicam|piroxicam|celecoxib|etoricoxib|ketorolaco|lornoxicam/],
  ['corticoide', /prednisona|prednisolona|deflazacort|dexametasona|hidrocortisona/],
];
const LOCAL = /^(?:TOP|TD|OF|OT|NA|IN|INH)$/;

/** Fármacos del tratamiento que justifican gastroprotección: «A + B», o '' si no hay una combinación clara. */
export function gastroproteccion(meds: Medicamento[], nombre: (m: Medicamento) => string): string {
  const g: Record<string, string[]> = {antiagregante: [], anticoagulante: [], aine: [], corticoide: []};
  const quien = new Map<string, string>();
  for (const m of meds) {
    if (m.excluded || LOCAL.test(m.route || '') || /colirio|pomada|crema|\bgel\b|parche/i.test(m.rawName || '')) continue;
    const t = normal([m.drugKey, m.name, ...(m.components || [])].join(' '));
    for (const [k, re] of GRUPOS) for (const x of new Set(t.match(new RegExp(re.source, 'g')) || [])) { g[k].push(x); quien.set(x, nombre(m)); }
  }
  const antitromboticos = [...g.antiagregante, ...g.anticoagulante];
  const lista = g.aine.length ? [...antitromboticos, ...g.aine, ...g.corticoide]
    : antitromboticos.length > 1 || (antitromboticos.length && g.corticoide.length) ? [...antitromboticos, ...g.corticoide] : [];
  return [...new Set(lista.map((x) => quien.get(x)!))].join(' + ');
}

// Dosis comercializadas de mayor a menor (mg).
const DOSIS: Record<string, number[]> = {omeprazol: [40, 20, 10], esomeprazol: [40, 20], pantoprazol: [40, 20], lansoprazol: [30, 15], rabeprazol: [20, 10]};

/** «bajar a 10 mg cada 24 h durante 1–2 semanas y después suspender.» */
export function retirada(m: Medicamento): string {
  const escala = DOSIS[normal(m.drugKey || '')], g = String(m.strength || m.dose || '').match(/^(\d+)\s*mg$/i), h = Number(m.interval);
  const i = escala && g ? escala.indexOf(Number(g[1])) : -1;
  if (i < 0 || (h !== 24 && h !== 12)) return 'bajar a la dosis mínima durante 1–2 semanas y después suspender.';
  const pasos = escala.slice(h === 12 ? i : i + 1).map((d) => d + ' mg cada 24 h durante 1–2 semanas');
  if (!pasos.length) return 'suspender (ya toma la dosis mínima).';
  return 'bajar a ' + pasos.join(', después a ') + ' y suspender.';
}
/** Opciones para el ardor que se pueden añadir a la copia (posología de ficha técnica). */
export const OPCIONES: {id: string; boton: string; texto: string}[] = [
  {id: 'medidas', boton: 'Medidas', texto: 'Para evitar el ardor: comidas poco copiosas, no acostarse hasta 2–3 h después de cenar y elevar el cabecero de la cama.'},
  {id: 'antiacido', boton: 'Antiácido', texto: 'Si tiene ardor: almagato 1 g, 30–60 min después de las comidas (máximo 4 veces al día), separado al menos 2 h de otros medicamentos.'},
  {id: 'alginato', boton: 'Alginato', texto: 'Si tiene ardor: Gaviscon Forte 1–2 sobres después de las comidas y al acostarse (máximo 8 sobres al día).'},
  {id: 'famotidina', boton: 'Famotidina', texto: 'Si el ardor no cede con lo anterior: famotidina 20 mg cada 12 h.'},
];
export const INDICACIONES: [string, string[]][] = [
  ['Tiempo limitado', [
    'Reflujo sintomático: reevaluar a las 4 semanas',
    'Esofagitis por reflujo: 4–8 semanas',
    'Úlcera duodenal: 2–4 semanas',
    'Úlcera gástrica o por AINE: 4–8 semanas',
    'H. pylori: solo durante la pauta erradicadora',
  ]],
  ['Mantenido', [
    'Esofagitis grave (grados C-D), Barrett o esofagitis eosinofílica',
    'Úlcera sangrante previa',
    'Zollinger-Ellison',
    'Gastroprotección: AINE o antiagregante con otro factor de riesgo (> 65 años, úlcera previa, anticoagulante, corticoide, ISRS u otro antiagregante)',
  ]],
  ['No justifican por sí solos', ['Polimedicación', 'AINE en menores de 60 años sin factores de riesgo']],
];

/** Bibliografía del bloque (se carga con él, no al abrir la página). */
export const REFERENCIAS: [string, string][] = [
  ['AGA · Deprescripción de IBP', 'https://gastro.org/clinical-guidance/de-prescribing-proton-pump-inhibitors-ppis/'],
  ['Guía de retirada · deprescribing.com', 'https://deprescribing.com/08-alimentary-tract-and-metabolism/01-proton-pump-inhibitors.html'],
  ['SESCAM · Boletín 1/2023, deprescripción de IBP', 'https://sanidad.castillalamancha.es/sites/sescam.castillalamancha.es/files/documentos/farmacia/bft_2023_1_deprescripcion_ibp_.pdf'],
  ['Ficha técnica de omeprazol (CIMA)', 'https://cima.aemps.es/cima/dochtml/ft/63983/FT_63983.html'],
  ['Ficha técnica de famotidina (CIMA)', 'https://cima.aemps.es/cima/dochtml/ft/63319/FT_63319.html'],
  ['Ficha técnica de almagato (CIMA)', 'https://cima.aemps.es/cima/dochtml/ft/55396/FT_55396.html'],
  ['Ficha técnica de Gaviscon Forte (CIMA)', 'https://cima.aemps.es/cima/dochtml/ft/79018/FT_79018.html'],
];
