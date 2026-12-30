/* Cruce de interacciones por grupos de riesgo. Recibe las «entradas» que ya calcula
 * interacciones_motor_v05.js (medicamento + principios activos reconocidos) y devuelve
 * coincidencias con la misma forma que las reglas por pareja, para que la interfaz las
 * muestre igual. Si ya hay una regla por pareja para esos dos principios, manda la pareja. */
import {FARMACOS, FUENTES, REGLAS, Regla} from './datos';

export interface Entrada { item: any; ingredientIds: string[] }
const PRIORIDAD: Record<string, number> = {contraindicacion: 0, interaccion_clinicamente_relevante: 1, precaucion_monitorizacion: 2};

const props = new Map<string, Set<string>>();
for (const [id, f] of Object.entries(FARMACOS)) props.set(id, new Set(f.p));

export function cumple(selector: string, id: string): boolean {
  if (selector.startsWith('=')) return id === selector.slice(1);
  return !!props.get(id)?.has(selector);
}

function tema(r: Regla): string { return r.id.split('-')[1]; }
// Cuántos de sus selectores nombran un fármaco concreto («=amiodarona») en vez de un grupo.
function concrecion(r: Regla): number { return [r.a, r.b, r.c].filter((x) => x && x.startsWith('=')).length; }

// Las fichas técnicas citadas son las de los fármacos implicados; las fuentes generales, siempre.
const FT_DE: Record<string, string> = {odefsey: 'rilpivirina', biktarvy: 'bictegravir', dovato: 'dolutegravir', entresto: 'sacubitrilo'};
function fuentesDe(r: Regla, ids: string[]) {
  const propias = r.fuentes.filter((k) => {
    if (!k.startsWith('ft_')) return true;
    const f = FT_DE[k.slice(3)] || k.slice(3);
    return !FARMACOS[f] || ids.includes(f);
  });
  return (propias.length ? propias : r.fuentes).map((k) => FUENTES[k]).filter(Boolean);
}

function registro(r: Regla, meds: any[], ids: string[]) {
  return {
    rule: {
      id: r.id, principios_activos: ids, categoria: r.categoria, consecuencia: r.consecuencia,
      actuacion_orientativa: r.actuacion, mecanismo: r.mecanismo, contexto_y_limitaciones: r.contexto || '',
      fuentes: fuentesDe(r, ids), estado: 'documentada_pendiente_validacion_clinica', grupo: true,
    },
    medications: meds, ingredients: ids, decision: 'documented', needs: '',
  };
}

export function analizar(entries: Entrada[], tienePar: (a: string, b: string) => boolean = () => false) {
  const mejores = new Map<string, {r: Regla; i: number; j: number; x: string; y: string}>();
  const pares = REGLAS.filter((r) => !r.c);
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      for (const x of entries[i].ingredientIds) {
        for (const y of entries[j].ingredientIds) {
          if (x === y || tienePar(x, y)) continue;
          for (const r of pares) {
            let a = x, b = y;
            if (cumple(r.a, x) && cumple(r.b, y)) { a = x; b = y; }
            else if (cumple(r.a, y) && cumple(r.b, x)) { a = y; b = x; }
            else continue;
            // Una sola coincidencia por pareja de medicamentos y tema (QT, 3A4…): la más grave y,
            // a igual gravedad, la más concreta (la escrita para esos dos fármacos, con «=»).
            const clave = i + '|' + j + '|' + tema(r);
            const previa = mejores.get(clave);
            const mejor = !previa || PRIORIDAD[r.categoria] < PRIORIDAD[previa.r.categoria] ||
              (PRIORIDAD[r.categoria] === PRIORIDAD[previa.r.categoria] && concrecion(r) > concrecion(previa.r));
            if (mejor) mejores.set(clave, {r, i, j, x: a, y: b});
          }
        }
      }
    }
  }
  const out: any[] = [];
  // Reglas de tres (p. ej., diurético + IECA/ARA II + AINE).
  const trios = new Set<string>();
  for (const r of REGLAS.filter((q) => q.c)) {
    const busca = (sel: string, usados: number[]) => {
      for (let k = 0; k < entries.length; k++) {
        if (usados.includes(k)) continue;
        const id = entries[k].ingredientIds.find((z) => cumple(sel, z));
        if (id) return {k, id};
      }
      return null;
    };
    const A = busca(r.a, []);
    const B = A && busca(r.b, [A.k]);
    const C = B && busca(r.c as string, [A.k, B.k]);
    if (A && B && C) {
      out.push(registro(r, [entries[A.k].item, entries[B.k].item, entries[C.k].item], [A.id, B.id, C.id]));
      for (const [p, q] of [[A.k, C.k], [B.k, C.k], [A.k, B.k]]) trios.add(Math.min(p, q) + '|' + Math.max(p, q) + '|' + tema(r));
    }
  }
  for (const [clave, m] of mejores) {
    if (trios.has(clave)) continue;
    out.push(registro(m.r, [entries[m.i].item, entries[m.j].item], [m.x, m.y]));
  }
  return out;
}

export function catalogo() {
  return Object.entries(FARMACOS).map(([id, f]) => ({id, nombre: f.nombre || id, alias: f.alias || [], familias: f.familias || [], nuevo: !!f.nombre}));
}
