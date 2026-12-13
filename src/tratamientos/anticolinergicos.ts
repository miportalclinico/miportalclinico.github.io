/* Carga anticolinérgica del tratamiento.
 * Clasificación alta/baja, comentarios y alternativas: tabla «Fármacos con actividad
 * anticolinérgica disponibles en España» (Bol Ter Andal 2021;36(2)).
 * Puntos para la carga total: escala ACB (alta 3, baja 1; 2 en los fármacos que la ACB
 * puntúa 2: carbamazepina, oxcarbazepina, amantadina, ciproheptadina, loxapina,
 * levomepromazina, meperidina, pimozida). ACB ≥3 = carga alta. Las fuentes se citan en Referencias, no en el texto. */

export type Nivel = 'alta' | 'baja';
interface Ficha { n: string[]; nivel: Nivel; puntos?: number; grupo: string; discrepancia?: boolean }
interface Grupo { titulo: string; comentario: string[]; alternativa?: string }

export const GRUPOS: Record<string, Grupo> = {
  espasmo_gi: {titulo: 'Antiespasmódico gastrointestinal', comentario: ['Eficacia dudosa.', 'Evitar el uso regular salvo cólicos frecuentes.']},
  urinario: {titulo: 'Antiespasmódico urinario', comentario: ['Eficacia limitada: evitar o desprescribir.', 'Comprobar que es eficaz y retirarlo si no; no requiere retirada gradual.', 'Medidas no farmacológicas (suelo pélvico, horario miccional).'], alternativa: 'Vejiga hiperactiva: mirabegrón (puede subir la PA). HBP: doxazosina.'},
  antidepresivo: {titulo: 'Antidepresivo', comentario: ['Revisar si la indicación sigue vigente.', 'Retirada gradual: 25 % cada 4-6 semanas.', 'Tricíclicos: evitar (nortriptilina, menos anticolinérgica). ISRS: evitar paroxetina y fluoxetina.'], alternativa: 'Sertralina o citalopram; trazodona aceptable; venlafaxina o duloxetina (actividad escasa). Dolor neuropático: gabapentina.'},
  antipsicotico: {titulo: 'Antipsicótico', comentario: ['Retirada gradual: 25 % cada 2 semanas.', 'Primera y segunda generación con riesgo similar de caídas.', 'Olanzapina, posiblemente la más anticolinérgica de segunda generación; haloperidol aceptable en tratamiento agudo (<72 h).'], alternativa: 'Aripiprazol (menos anticolinérgico).'},
  antiparkinsoniano: {titulo: 'Antiparkinsoniano', comentario: ['Retirada gradual: 25 % cada 4 semanas.'], alternativa: 'Ropinirol, rasagilina o cabergolina (sin actividad anticolinérgica significativa).'},
  antihistaminico: {titulo: 'Antihistamínico H1', comentario: ['No requiere retirada gradual.', 'Rinitis: valorar tratamiento local; dermatológico: medidas no farmacológicas.'], alternativa: 'Loratadina (aceptable) o ebastina (sin actividad significativa). Insomnio: trazodona.'},
  relajante: {titulo: 'Relajante muscular', comentario: [], alternativa: 'Paracetamol.'},
  opioide: {titulo: 'Analgésico opioide', comentario: ['Evitar si es posible, sobre todo tramadol; revisar dosis altas.', 'Retirada gradual: 10 % cada 1-2 semanas o 5-25 % cada 1-4 semanas.'], alternativa: 'Morfina como opioide preferente; paracetamol o AINE. Dolor neuropático: gabapentina.'},
  benzodiazepina: {titulo: 'Benzodiacepina', comentario: ['Evitar sobre todo las de acción larga y ultracorta.', 'Si se usa: acción corta o intermedia, dosis bajas y duración limitada.', 'Retirada gradual: 10-25 % cada 2-3 semanas.']},
  inhalado: {titulo: 'Broncodilatador inhalado', comentario: ['Efecto principalmente local; evitar el uso excesivo y usar cámara de inhalación.']},
  oftalmico: {titulo: 'Antimuscarínico oftálmico', comentario: ['Efecto local.']},
  gastro: {titulo: 'Digestivo', comentario: ['Antieméticos: el menor tiempo posible; metoclopramida da efectos parkinsonianos y cognitivos.', 'Anti-H2: famotidina preferente; laxante preferente: bisacodilo.'], alternativa: 'Antiemético: domperidona (vigilar QT) u ondansetrón. Los IBP no tienen actividad anticolinérgica.'},
  otros: {titulo: 'Otros', comentario: []},
};

// Nombres normalizados (minúsculas, sin acentos). * = clasificación discrepante entre fuentes.
const FICHAS: Ficha[] = [
  {n: ['atropina', 'butilescopolamina', 'buscapina', 'mebeverina', 'duspatalin'], nivel: 'alta', grupo: 'espasmo_gi'},
  {n: ['fesoterodina', 'toviaz', 'flavoxato', 'oxibutinina', 'ditropan', 'propiverina', 'solifenacina', 'vesicare', 'tolterodina', 'trospio'], nivel: 'alta', grupo: 'urinario'},
  {n: ['amitriptilina', 'tryptizol', 'clomipramina', 'anafranil', 'doxepina', 'imipramina', 'tofranil', 'nortriptilina', 'trimipramina'], nivel: 'alta', grupo: 'antidepresivo'},
  {n: ['paroxetina', 'seroxat'], nivel: 'alta', grupo: 'antidepresivo', discrepancia: true},
  {n: ['citalopram', 'fluoxetina', 'prozac', 'fluvoxamina', 'escitalopram', 'cipralex', 'maprotilina', 'sertralina', 'besitran', 'bupropion', 'desvenlafaxina', 'moclobemida', 'reboxetina'], nivel: 'baja', grupo: 'antidepresivo'},
  {n: ['mirtazapina', 'trazodona', 'deprax'], nivel: 'baja', grupo: 'antidepresivo', discrepancia: true},
  {n: ['clorpromazina', 'largactil', 'flufenazina', 'clozapina', 'leponex'], nivel: 'alta', grupo: 'antipsicotico'},
  {n: ['levomepromazina', 'sinogan', 'loxapina'], nivel: 'alta', puntos: 2, grupo: 'antipsicotico'},
  {n: ['olanzapina', 'zyprexa'], nivel: 'alta', grupo: 'antipsicotico', discrepancia: true},
  {n: ['pimozida'], nivel: 'baja', puntos: 2, grupo: 'antipsicotico'},
  {n: ['perfenazina', 'zuclopentixol', 'risperidona', 'risperdal', 'asenapina', 'lurasidona', 'paliperidona', 'ziprasidona', 'litio', 'plenur'], nivel: 'baja', grupo: 'antipsicotico'},
  {n: ['haloperidol', 'quetiapina', 'seroquel'], nivel: 'baja', grupo: 'antipsicotico', discrepancia: true},
  {n: ['biperideno', 'akineton', 'trihexifenidilo', 'artane', 'prociclidina'], nivel: 'alta', grupo: 'antiparkinsoniano'},
  {n: ['bromocriptina'], nivel: 'baja', grupo: 'antiparkinsoniano'},
  {n: ['amantadina'], nivel: 'baja', puntos: 2, grupo: 'antiparkinsoniano', discrepancia: true},
  {n: ['carbidopa/levodopa', 'levodopa', 'sinemet', 'entacapona', 'selegilina', 'pramipexol', 'mirapexin'], nivel: 'baja', grupo: 'antiparkinsoniano', discrepancia: true},
  {n: ['difenhidramina', 'dimenhidrinato', 'biodramina', 'dexclorfeniramina', 'polaramine', 'doxilamina', 'dormidina', 'hidroxizina', 'atarax', 'meclozina', 'bromfeniramina', 'mepiramina', 'prometazina'], nivel: 'alta', grupo: 'antihistaminico'},
  {n: ['ciproheptadina'], nivel: 'alta', puntos: 2, grupo: 'antihistaminico'},
  {n: ['cetirizina', 'fexofenadina'], nivel: 'alta', grupo: 'antihistaminico', discrepancia: true},
  {n: ['alimemazina', 'desloratadina', 'aerius', 'levocetirizina', 'xazal'], nivel: 'baja', grupo: 'antihistaminico'},
  {n: ['loratadina'], nivel: 'baja', grupo: 'antihistaminico', discrepancia: true},
  {n: ['tizanidina', 'sirdalud'], nivel: 'alta', grupo: 'relajante'},
  {n: ['baclofeno', 'lioresal'], nivel: 'alta', grupo: 'relajante', discrepancia: true},
  {n: ['metocarbamol', 'robaxisal'], nivel: 'baja', grupo: 'relajante'},
  {n: ['meperidina', 'petidina', 'dolantina'], nivel: 'alta', puntos: 2, grupo: 'opioide', discrepancia: true},
  {n: ['tramadol', 'adolonta', 'zaldiar'], nivel: 'alta', grupo: 'opioide', discrepancia: true},
  {n: ['codeina', 'fentanilo', 'durogesic', 'hidromorfona', 'morfina', 'oxicodona', 'tapentadol', 'palexia', 'metadona'], nivel: 'baja', grupo: 'opioide'},
  {n: ['clonazepam', 'rivotril', 'clordiazepoxido', 'diazepam', 'valium', 'triazolam', 'alprazolam', 'trankimazin', 'clorazepato', 'tranxilium', 'flurazepam', 'lorazepam', 'orfidal', 'midazolam'], nivel: 'baja', grupo: 'benzodiazepina'},
  {n: ['aclidinio', 'tiotropio', 'spiriva'], nivel: 'alta', grupo: 'inhalado'},
  {n: ['ipratropio', 'umeclidinio'], nivel: 'alta', grupo: 'inhalado', discrepancia: true},
  {n: ['ciclopentolato'], nivel: 'alta', grupo: 'oftalmico'},
  {n: ['domperidona', 'motilium', 'loperamida', 'fortasec', 'ranitidina', 'famotidina', 'bisacodilo'], nivel: 'baja', grupo: 'gastro'},
  {n: ['metoclopramida', 'primperan'], nivel: 'baja', grupo: 'gastro', discrepancia: true},
  {n: ['colchimax', 'dicicloverina'], nivel: 'alta', grupo: 'otros'},
  {n: ['disopiramida'], nivel: 'alta', grupo: 'otros'},
  {n: ['carbamazepina', 'tegretol', 'oxcarbazepina', 'trileptal'], nivel: 'alta', puntos: 2, grupo: 'otros', discrepancia: true},
  {n: ['colchicina', 'clortalidona', 'hygroton', 'digoxina', 'dipiridamol', 'hidralazina', 'isosorbida', 'mononitrato de isosorbida', 'dinitrato de isosorbida', 'uniket', 'hidroquinidina', 'triamtereno', 'warfarina', 'aldocumar', 'ketorolaco', 'celecoxib', 'teofilina', 'metformina', 'metotrexato', 'ampicilina', 'cefoxitina', 'clindamicina', 'gentamicina', 'piperacilina', 'vancomicina'], nivel: 'baja', grupo: 'otros'},
];

const normal = (s: string) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9/ ]/g, ' ').replace(/\s+/g, ' ').trim();
const INDICE: {clave: string; ficha: Ficha}[] = FICHAS.flatMap((f) => f.n.map((clave) => ({clave, ficha: f}))).sort((a, b) => b.clave.length - a.clave.length);

function empiezaPor(texto: string, clave: string): boolean {
  return texto === clave || (texto.startsWith(clave) && /^[ /0-9(]/.test(texto.slice(clave.length)));
}

export function fichaDe(nombre: string): Ficha | null {
  const t = normal(nombre);
  if (!t) return null;
  for (const {clave, ficha} of INDICE) if (empiezaPor(t, clave)) return ficha;
  return null;
}

export interface Medicamento { drugKey?: string; rawName?: string; name?: string; components?: string[]; kind?: string; excluded?: boolean }
export interface Hallazgo { nombre: string; nivel: Nivel; puntos: number; grupo: string; titulo: string; comentario: string[]; alternativa: string; discrepancia: boolean; local: boolean }
export interface Carga { hallazgos: Hallazgo[]; total: number; altos: number; carga: 'alta' | 'moderada' | 'baja' | 'nula'; locales: number }

export function evaluar(items: Medicamento[]): Carga {
  const hallazgos: Hallazgo[] = [];
  const vistos = new Set<string>();
  for (const m of items) {
    if (m.kind && m.kind !== 'drug') continue;
    if (m.excluded) continue;
    // La marca del texto original manda (p. ej. Colchimax lleva dicicloverina).
    const candidatos = [m.rawName || '', m.drugKey || '', ...(m.components || [])].filter(Boolean);
    let elegida: Ficha | null = null;
    for (const c of candidatos) {
      const f = fichaDe(c);
      if (f && (!elegida || (f.nivel === 'alta' && elegida.nivel === 'baja'))) elegida = f;
    }
    if (!elegida) continue;
    const nombre = m.drugKey || m.name || m.rawName || '';
    const clave = normal(nombre);
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const g = GRUPOS[elegida.grupo];
    hallazgos.push({nombre, nivel: elegida.nivel, puntos: elegida.puntos || (elegida.nivel === 'alta' ? 3 : 1), grupo: elegida.grupo, titulo: g.titulo, comentario: g.comentario, alternativa: g.alternativa || '', discrepancia: !!elegida.discrepancia, local: elegida.grupo === 'inhalado'});
  }
  hallazgos.sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre));
  // Inhalados (ipratropio, tiotropio, umeclidinio…): efecto sobre todo local. Se muestran,
  // pero no suman al total ni cuentan como «alta» (Javier, 13/12/2026): si no, tres
  // inhaladores daban «ACB 9, carga alta» sin ningún fármaco sistémico.
  const sistemicos = hallazgos.filter((h) => !h.local);
  const total = sistemicos.reduce((s, h) => s + h.puntos, 0);
  const altos = sistemicos.filter((h) => h.nivel === 'alta').length;
  const carga = total >= 3 ? 'alta' : total >= 2 ? 'moderada' : total >= 1 ? 'baja' : 'nula';
  return {hallazgos, total, altos, carga, locales: hallazgos.length - sistemicos.length};
}
