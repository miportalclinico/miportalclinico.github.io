/* Fármacos a evitar o revisar en el mayor (primera tanda).
 * Solo usa lo que ya se sabe del tratamiento y la edad: no pregunta diagnósticos.
 * Niveles (regla acordada con Javier el 26/12/2026):
 *   «alta» (rojo): el fármaco multiplica el riesgo de un evento grave e inmediato
 *                  (sangrado, hipoglucemia grave, caída con fractura, toxicidad por acumulación).
 *   «media» (ámbar): conviene retirarlo o ajustarlo, pero el daño es acumulativo.
 * No se repiten aquí los avisos que ya dan otros bloques del apartado 4
 * (duplicidades, interacciones, carga anticolinérgica).
 * Las fuentes se citan en Bibliografía, no en el texto visible. */
import type {Medicamento} from './polipildoras';

export type Nivel = 'alta' | 'media';
export interface Aviso {
  id: string;
  nivel: Nivel;
  titulo: string;      // fármacos implicados
  matiz?: string;      // condición en la que aplica («si es para dormir»)
  que: string;         // qué hacer
  porque: string;      // por qué
  copia: string;       // línea para el informe
}
export interface Ayudas {
  nombre?: (m: Medicamento) => string;
  prn?: (m: Medicamento) => boolean;
  unidades?: (m: Medicamento) => number | null;
}

export const EDAD_MAYOR = 65;

const normal = (s: string) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const LOCAL = /^(?:TOP|TD|OF|OT|NA|IN|INH)$/;
const TOPICO = /colirio|pomada|crema|\bgel\b|parche|supositorio|nebuliz|nasal|spray|ocular|otic/i;

const GRUPOS: Record<string, RegExp> = {
  aine: /ibuprofeno|naproxeno|dexketoprofeno|ketoprofeno|diclofenaco|aceclofenaco|indometacina|meloxicam|piroxicam|celecoxib|etoricoxib|ketorolaco|lornoxicam/,
  anticoagulante: /acenocumarol|warfarina|apixaban|rivaroxaban|dabigatran|edoxaban|enoxaparina|bemiparina|tinzaparina|heparina|fondaparinux/,
  antiagregante: /acetilsalicilico|adiro|clopidogrel|prasugrel|ticagrelor|triflusal|cilostazol|dipiridamol/,
  corticoide: /prednisona|prednisolona|deflazacort|dexametasona|metilprednisolona|hidrocortisona/,
  benzodiacepina: /lorazepam|orfidal|diazepam|valium|alprazolam|trankimazin|bromazepam|lexatin|clorazepato|tranxilium|lormetazepam|noctamid|loprazolam|somnovit|midazolam|clonazepam|rivotril|flurazepam|ketazolam|bentazepam|clotiazepam|triazolam|halcion/,
  hipnoticoZ: /zolpidem|stilnox|zopiclona|limovan|zaleplon/,
  antipsicotico: /quetiapina|seroquel|olanzapina|zyprexa|risperidona|risperdal|haloperidol|aripiprazol|abilify|paliperidona|clotiapina|etumina|levomepromazina|sinogan|clorpromazina|largactil|amisulprida|clozapina|ziprasidona|asenapina|lurasidona/,
  opioide: /tramadol|adolonta|zaldiar|codeina|morfina|mst|sevredol|oxicodona|targin|oxicontin|tapentadol|palexia|fentanilo|durogesic|hidromorfona|jurnista|buprenorfina|transtec|metadona|petidina|meperidina/,
  laxante: /lactulosa|duphalac|lactitol|emportal|macrogol|movicol|casenlax|plantago|plantaben|metilcelulosa|bisacodilo|dulcolaxo|picosulfato|evacuol|senosidos|puntual|parafina|hodernal|naloxegol|moventig|metilnaltrexona|supositorio de glicerina|micralax/,
  hierroOral: /sulfato ferroso|ferroglicina|ferrogradumet|tardyferon|fero gradumet|gluconato ferroso|lactato ferroso|ferrimanitol|kilor|ferrocur|hierro proteinsuccinilato|ferplex|lactoferrina|glutaferro/,
  teofilina: /teofilina|theo ?dur|elixifilin|eufilina|aminofilina/,
  ibp: /omeprazol|esomeprazol|pantoprazol|lansoprazol|rabeprazol/,
  digoxina: /digoxina|lanacordin|digitoxina/,
  sulfonilureaLarga: /glibenclamida|daonil|euglucon|glimepirida|amaryl|roname|clorpropamida/,
};

// Dosis plena de cada IBP (mg al día); por encima o igual, se considera dosis alta mantenida.
const IBP_PLENA: Record<string, number> = {omeprazol: 40, esomeprazol: 40, pantoprazol: 40, lansoprazol: 30, rabeprazol: 20};

function texto(m: Medicamento): string {
  return normal([m.drugKey, m.name, m.rawName, ...(m.components || [])].join(' '));
}
function sistemico(m: Medicamento): boolean {
  return !LOCAL.test(m.route || '') && !TOPICO.test(String(m.rawName || ''));
}
function es(m: Medicamento, grupo: string): boolean {
  return sistemico(m) && GRUPOS[grupo].test(texto(m));
}
const numero = (s: string) => Number(String(s).replace(',', '.'));

/** Miligramos al día del medicamento, o null si no se puede saber con seguridad. */
export function mgDia(m: Medicamento, ayudas: Ayudas = {}): number | null {
  const horas = Number(m.interval);
  if (!Number.isFinite(horas) || horas <= 0) return null;
  const unidades = (ayudas.unidades && ayudas.unidades(m)) || 1;
  const fuente = String(m.strength || '') || String(m.dose || '');
  const uno = fuente.match(/^\s*(\d+(?:[.,]\d+)?)\s*(mg|µg|mcg|g)?\s*$/i);
  if (!uno) return null;
  let mg = numero(uno[1]);
  const unidad = normal(uno[2] || 'mg');
  if (unidad === 'g') mg *= 1000;
  if (unidad === 'µg' || unidad === 'mcg') mg /= 1000;
  return Math.round(mg * unidades * (24 / horas) * 1000) / 1000;
}

function claveIbp(m: Medicamento): string {
  const t = texto(m);
  return Object.keys(IBP_PLENA).find((k) => t.includes(k)) || '';
}

/** Avisos de la primera tanda. `edad` en años; con null solo salen los que no dependen de ella. */
export function evaluar(meds: Medicamento[], edad: number | null, ayudas: Ayudas = {}): Aviso[] {
  const nombre = (m: Medicamento) => (ayudas.nombre ? ayudas.nombre(m) : m.name || m.drugKey || m.rawName || '');
  const prn = (m: Medicamento) => (ayudas.prn ? ayudas.prn(m) : false);
  const lista = meds.filter((m) => m.kind !== 'nutrition' && !m.excluded);
  const del = (grupo: string) => lista.filter((m) => es(m, grupo));
  const mayor = edad !== null && edad >= EDAD_MAYOR;
  const avisos: Aviso[] = [];
  const une = (ms: Medicamento[]) => [...new Set(ms.map(nombre))].join(' + ');

  const aines = del('aine');
  const anticoagulantes = del('anticoagulante');
  // El AAS a dosis antiagregante no es un AINE aquí; sí cuenta como antiagregante.
  const antiagregantes = del('antiagregante').filter((m) => !aines.includes(m));
  const corticoides = del('corticoide');

  if (aines.length && anticoagulantes.length) {
    avisos.push({
      id: 'aine-anticoagulante', nivel: 'alta', titulo: une([...aines, ...anticoagulantes]),
      que: 'Retirar el antiinflamatorio o, si es imprescindible, usarlo el menor tiempo posible y con protección gástrica.',
      porque: 'El riesgo de hemorragia digestiva se multiplica al sumarse al anticoagulante.',
      copia: 'Retirar ' + une(aines).toLowerCase() + ': riesgo de sangrado con el anticoagulante.',
    });
  }
  if (aines.length && antiagregantes.length) {
    avisos.push({
      id: 'aine-antiagregante', nivel: 'alta', titulo: une([...aines, ...antiagregantes]),
      que: 'Evitar la combinación. Si el antiagregante es por prevención cardiovascular, mantenerlo y retirar el antiinflamatorio.',
      porque: 'Suma el riesgo de sangrado y, con el ácido acetilsalicílico, le resta efecto antiagregante.',
      copia: 'Retirar ' + une(aines).toLowerCase() + ': riesgo de sangrado con el antiagregante.',
    });
  }
  if (aines.length && corticoides.length) {
    avisos.push({
      id: 'aine-corticoide', nivel: 'alta', titulo: une([...aines, ...corticoides]),
      que: 'Evitar los dos a la vez; si no se puede, añadir protección gástrica mientras coincidan.',
      porque: 'Juntos multiplican el riesgo de úlcera y de hemorragia digestiva.',
      copia: 'Evitar ' + une(aines).toLowerCase() + ' junto con el corticoide; si coinciden, con protección gástrica.',
    });
  }
  const ainesFijos = aines.filter((m) => !prn(m));
  if (mayor && ainesFijos.length && !anticoagulantes.length && !antiagregantes.length && !corticoides.length) {
    avisos.push({
      id: 'aine-cronico', nivel: 'media', titulo: une(ainesFijos), matiz: 'pauta fija',
      que: 'Pasar a tomarlo solo si duele, o cambiar a paracetamol de base.',
      porque: 'A diario y de forma mantenida empeora la tensión, la función renal y el riesgo digestivo.',
      copia: une(ainesFijos) + ': tomarlo solo si tiene dolor, no de forma fija.',
    });
  }

  const benzos = [...del('benzodiacepina'), ...del('hipnoticoZ')];
  if (mayor && benzos.length) {
    avisos.push({
      id: 'benzodiacepina', nivel: 'media', titulo: une(benzos), matiz: 'si lleva más de cuatro semanas',
      que: 'Retirada gradual: bajar un 25 % cada una o dos semanas y avisar del insomnio de rebote.',
      porque: 'Sedación, deterioro cognitivo, caídas y fracturas, sin beneficio mantenido como hipnótico.',
      copia: une(benzos) + ': retirada gradual, bajando un 25 % cada 1-2 semanas.',
    });
  }

  // Una sola toma al final del día (cena o al acostarse) y cada 24 h: casi siempre es para dormir.
  const nocturnos = del('antipsicotico').filter((m) => {
    const franjas = (m.slotAmounts || []).map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0);
    return Number(m.interval) === 24 && franjas.length === 1 && franjas[0] >= 3;
  });
  if (mayor && nocturnos.length) {
    avisos.push({
      id: 'antipsicotico-hipnotico', nivel: 'media', titulo: une(nocturnos), matiz: 'una sola toma al final del día',
      que: 'Comprobar la indicación: si es para dormir, retirarlo de forma gradual.',
      porque: 'Como hipnótico da sedación, hipotensión y parkinsonismo, y en la demencia aumenta la mortalidad.',
      copia: une(nocturnos) + ': revisar si es solo para dormir y, en ese caso, retirarlo poco a poco.',
    });
  }

  const opioidesFijos = del('opioide').filter((m) => !prn(m));
  if (opioidesFijos.length && !del('laxante').length) {
    avisos.push({
      id: 'opioide-sin-laxante', nivel: 'media', titulo: une(opioidesFijos), matiz: 'sin laxante',
      que: 'Añadir un laxante mientras tome el opioide.',
      porque: 'El estreñimiento por opioides no mejora con el tiempo, a diferencia de la somnolencia.',
      copia: 'Añadir un laxante mientras tome ' + une(opioidesFijos).toLowerCase() + '.',
    });
  }

  const hierros = del('hierroOral').filter((m) => {
    const horas = Number(m.interval);
    return Number.isFinite(horas) && horas > 0 && horas < 24;
  });
  if (hierros.length) {
    avisos.push({
      id: 'hierro-varias-tomas', nivel: 'media', titulo: une(hierros), matiz: 'más de una toma al día',
      que: 'Pasar a una sola toma al día, o a días alternos.',
      porque: 'Repartirlo no aumenta lo que se absorbe y los efectos digestivos hacen que se abandone.',
      copia: une(hierros) + ': una sola toma al día, o en días alternos.',
    });
  }

  const teofilinas = del('teofilina');
  if (teofilinas.length) {
    avisos.push({
      id: 'teofilina', nivel: 'media', titulo: une(teofilinas),
      que: 'Revisar si sigue haciendo falta: no debería ser el tratamiento de base.',
      porque: 'Margen terapéutico estrecho, muchas interacciones y poco efecto frente a los inhalados.',
      copia: une(teofilinas) + ': revisar la indicación; no debe ser el tratamiento de base.',
    });
  }

  for (const m of del('ibp')) {
    const clave = claveIbp(m);
    const mg = mgDia(m, ayudas);
    if (!clave || mg === null || mg < IBP_PLENA[clave]) continue;
    avisos.push({
      id: 'ibp-dosis-plena-' + (m.id || clave), nivel: 'media',
      titulo: nombre(m), matiz: 'dosis plena mantenida',
      que: 'Si lleva más de ocho semanas y no hay una indicación de mantenimiento, bajar a la mitad de la dosis o suspender.',
      porque: 'La dosis plena prolongada no aporta más y se asocia a hipomagnesemia, fracturas e infección por C. difficile.',
      copia: nombre(m) + ': bajar a la mitad de la dosis o suspender si no hay indicación de mantenerlo.',
    });
  }

  for (const m of del('digoxina')) {
    const mg = mgDia(m, ayudas);
    if (mg === null || mg <= 0.125) continue;
    avisos.push({
      id: 'digoxina-dosis-alta', nivel: 'alta', titulo: nombre(m), matiz: 'más de 0,125 mg al día',
      que: 'Bajar la dosis y comprobar la función renal y el potasio.',
      porque: 'Se acumula al bajar el filtrado y la intoxicación aparece sin aviso.',
      copia: nombre(m) + ': bajar la dosis a 0,125 mg al día y comprobar función renal y potasio.',
    });
  }

  for (const m of antiagregantes) {
    if (!/acetilsalicilico|adiro|aspirina/.test(texto(m))) continue;
    const mg = mgDia(m, ayudas);
    if (mg === null || mg <= 160) continue;
    avisos.push({
      id: 'aas-dosis-alta', nivel: 'media', titulo: nombre(m), matiz: 'más de 160 mg al día',
      que: 'Bajar a 100 mg al día.',
      porque: 'Por encima de esa dosis no protege más y sangra más.',
      copia: nombre(m) + ': bajar a 100 mg al día.',
    });
  }

  const sulfonilureas = del('sulfonilureaLarga');
  if (mayor && sulfonilureas.length) {
    avisos.push({
      id: 'sulfonilurea-larga', nivel: 'media', titulo: une(sulfonilureas),
      que: 'Cambiar a otro antidiabético con menos riesgo de hipoglucemia.',
      porque: 'Su efecto dura mucho y las hipoglucemias en el mayor son prolongadas y graves.',
      copia: une(sulfonilureas) + ': cambiar a un antidiabético con menos riesgo de hipoglucemia.',
    });
  }

  const PRIORIDAD: Record<Nivel, number> = {alta: 0, media: 1};
  return avisos.sort((a, b) => PRIORIDAD[a.nivel] - PRIORIDAD[b.nivel]);
}
