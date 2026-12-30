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
export interface Falta {
  id: string;
  titulo: string;      // lo que podría faltar
  que: string;
  porque: string;
  copia: string;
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
  // Grupos que solo hacen falta con un diagnóstico marcado.
  alfabloqueante: /doxazosina|carduran|terazosina|alfuzosina|tamsulosina|omnic|silodosina|urorec|prazosin/,
  antimuscarinico: /solifenacina|vesicare|fesoterodina|toviaz|tolterodina|oxibutinina|ditropan|trospio|propiverina|flavoxato|darifenacina|butilescopolamina|buscapina|biperideno|akineton|trihexifenidilo|amitriptilina|tryptizol|clomipramina|nortriptilina|imipramina|hidroxizina|atarax|difenhidramina|dexclorfeniramina|polaramine|doxilamina|dormidina/,
  calcioNoDhp: /verapamilo|manidon|diltiazem|masdil|dinisor/,
  tiazida: /hidroclorotiazida|clortalidona|indapamida|xantersin|altermol|esidrex/,
  betaNoSelectivo: /propranolol|sumial|nadolol|sotalol|sotapor|carteolol|timolol/,
  glitazona: /pioglitazona|actos/,
  estatina: /atorvastatina|simvastatina|rosuvastatina|pravastatina|fluvastatina|pitavastatina|lovastatina|livazo|crestor|zarator/,
  ieca: /enalapril|lisinopril|ramipril|captopril|perindopril|quinapril|fosinopril|trandolapril|zofenopril|benazepril/,
  ara2: /losartan|valsartan|candesartan|irbesartan|telmisartan|olmesartan|eprosartan|azilsartan|sacubitrilo|entresto/,
  betabloqueante: /bisoprolol|emconcor|metoprolol|carvedilol|nebivolol|atenolol|propranolol|sumial|labetalol|nadolol|sotalol/,
  isglt2: /dapagliflozina|forxiga|empagliflozina|jardiance|canagliflozina|invokana|ertugliflozina|steglatro/,
  bifosfonato: /alendronico|alendronato|fosamax|risedronico|risedronato|actonel|ibandronico|ibandronato|bonviva|zoledronico|aclasta|denosumab|prolia|teriparatida|forsteo|raloxifeno|romosozumab/,
  calcioVitD: /colecalciferol|calcifediol|hidroferol|vitamina d|carbonato calcico|calcio\s*\/|mastical|natecal|ideos|calcium|ergocalciferol/,
  alopurinol: /alopurinol|zyloric|febuxostat|adenuric/,
  antidepresivo: /sertralina|besitran|escitalopram|cipralex|citalopram|fluoxetina|prozac|paroxetina|seroxat|fluvoxamina|venlafaxina|vandral|desvenlafaxina|duloxetina|cymbalta|mirtazapina|rexer|trazodona|deprax|vortioxetina|brintellix|bupropion|amitriptilina|nortriptilina|imipramina|clomipramina/,
  metformina: /metformina|dianben|metfor/,
};

/** Casillas de diagnóstico de la segunda tanda, en el orden en que se muestran. */
export const DIAGNOSTICOS: {id: string; nombre: string}[] = [
  {id: 'caidas', nombre: 'Caídas'},
  {id: 'demencia', nombre: 'Demencia'},
  {id: 'fa', nombre: 'Fibrilación auricular'},
  {id: 'ic', nombre: 'Insuficiencia cardiaca'},
  {id: 'isquemica', nombre: 'Cardiopatía isquémica'},
  {id: 'ictus', nombre: 'Ictus o AIT'},
  {id: 'erc', nombre: 'Enfermedad renal crónica'},
  {id: 'ulcera', nombre: 'Úlcera o hemorragia digestiva'},
  {id: 'epoc', nombre: 'EPOC o asma'},
  {id: 'diabetes', nombre: 'Diabetes'},
  {id: 'prostata', nombre: 'Hiperplasia prostática'},
  {id: 'estrenimiento', nombre: 'Estreñimiento'},
  {id: 'glaucoma', nombre: 'Glaucoma de ángulo cerrado'},
  {id: 'osteoporosis', nombre: 'Osteoporosis o fractura'},
  {id: 'depresion', nombre: 'Depresión'},
  {id: 'gota', nombre: 'Gota'},
];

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
export function evaluar(meds: Medicamento[], edad: number | null, ayudas: Ayudas = {}, diagnosticos: string[] = []): Aviso[] {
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

  // ---- Avisos que dependen de un diagnóstico marcado (segunda tanda) ----
  const dx = new Set(diagnosticos);
  const con = (...grupos: string[]) => grupos.flatMap(del);
  const sedantes = [...benzos, ...del('antipsicotico'), ...opioidesFijos];

  if (dx.has('caidas')) {
    const riesgo = [...benzos, ...del('antipsicotico'), ...del('hipnoticoZ'), ...del('alfabloqueante')];
    if (riesgo.length) {
      avisos.push({
        id: 'caidas-sedantes', nivel: 'alta', titulo: une(riesgo), matiz: 'con caídas',
        que: 'Revisar si se puede retirar o cambiar; si se mantiene, a la dosis más baja y por poco tiempo.',
        porque: 'Son los fármacos que más contribuyen a caer otra vez y a la fractura que viene después.',
        copia: une(riesgo) + ': revisar por el riesgo de caídas.',
      });
    }
  }
  if (dx.has('demencia')) {
    const psico = del('antipsicotico');
    if (psico.length) {
      avisos.push({
        id: 'demencia-antipsicotico', nivel: 'alta', titulo: une(psico), matiz: 'con demencia',
        que: 'Mantenerlo solo si hay síntomas graves que no ceden de otro modo, y revisar la retirada cada poco tiempo.',
        porque: 'En la demencia aumenta el riesgo de ictus y la mortalidad.',
        copia: une(psico) + ': revisar la indicación y la retirada, por el riesgo en la demencia.',
      });
    }
  }
  if (dx.has('ic') && aines.length) {
    avisos.push({
      id: 'ic-aine', nivel: 'alta', titulo: une(aines), matiz: 'con insuficiencia cardiaca',
      que: 'Retirarlo.',
      porque: 'Retiene sal y agua y descompensa la insuficiencia cardiaca.',
      copia: 'Retirar ' + une(aines).toLowerCase() + ': empeora la insuficiencia cardiaca.',
    });
  }
  if (dx.has('ic')) {
    const malos = con('glitazona', 'calcioNoDhp');
    if (malos.length) {
      avisos.push({
        id: 'ic-inotropo-negativo', nivel: 'media', titulo: une(malos), matiz: 'con insuficiencia cardiaca',
        que: 'Buscar una alternativa.',
        porque: 'Empeoran la congestión o reducen la fuerza del corazón.',
        copia: une(malos) + ': cambiar por otra opción, por la insuficiencia cardiaca.',
      });
    }
  }
  if (dx.has('erc') && aines.length) {
    avisos.push({
      id: 'erc-aine', nivel: 'alta', titulo: une(aines), matiz: 'con enfermedad renal crónica',
      que: 'Retirarlo y usar paracetamol para el dolor.',
      porque: 'Empeora el filtrado de forma rápida, a veces sin que dé síntomas.',
      copia: 'Retirar ' + une(aines).toLowerCase() + ': empeora la función renal.',
    });
  }
  if (dx.has('ulcera')) {
    const sangrado = [...aines, ...anticoagulantes, ...antiagregantes];
    if (aines.length) {
      avisos.push({
        id: 'ulcera-aine', nivel: 'alta', titulo: une(aines), matiz: 'con antecedente de úlcera o sangrado',
        que: 'Retirarlo; si no se puede, siempre con protección gástrica.',
        porque: 'Con una úlcera o un sangrado previos, vuelve a sangrar con facilidad.',
        copia: 'Retirar ' + une(aines).toLowerCase() + ': antecedente de úlcera o sangrado digestivo.',
      });
    } else if (sangrado.length && !del('ibp').length) {
      avisos.push({
        id: 'ulcera-sin-protector', nivel: 'media', titulo: une(sangrado), matiz: 'sin protección gástrica',
        que: 'Añadir un protector gástrico mientras lo tome.',
        porque: 'Con antecedente de úlcera o sangrado, el riesgo de volver a sangrar es alto.',
        copia: 'Añadir protección gástrica mientras tome ' + une(sangrado).toLowerCase() + '.',
      });
    }
  }
  if (dx.has('epoc')) {
    const peligro = con('betaNoSelectivo');
    if (peligro.length) {
      avisos.push({
        id: 'epoc-betabloqueante', nivel: 'media', titulo: une(peligro), matiz: 'con EPOC o asma',
        que: 'Cambiar a uno cardioselectivo.',
        porque: 'Los no cardioselectivos pueden cerrar el bronquio.',
        copia: une(peligro) + ': cambiar a un betabloqueante cardioselectivo.',
      });
    }
    if (sedantes.length) {
      avisos.push({
        id: 'epoc-sedantes', nivel: 'media', titulo: une(sedantes), matiz: 'con enfermedad respiratoria',
        que: 'Usar la dosis más baja posible y vigilar la somnolencia diurna.',
        porque: 'Deprimen la respiración y empeoran la retención de carbónico.',
        copia: une(sedantes) + ': vigilar la sedación por la enfermedad respiratoria.',
      });
    }
  }
  if (dx.has('prostata')) {
    const anti = con('antimuscarinico');
    if (anti.length) {
      avisos.push({
        id: 'prostata-antimuscarinico', nivel: 'media', titulo: une(anti), matiz: 'con hiperplasia prostática',
        que: 'Valorar retirarlo o cambiarlo.',
        porque: 'Puede provocar retención de orina.',
        copia: une(anti) + ': riesgo de retención urinaria con la próstata.',
      });
    }
  }
  if (dx.has('glaucoma')) {
    const anti = con('antimuscarinico');
    if (anti.length) {
      avisos.push({
        id: 'glaucoma-antimuscarinico', nivel: 'alta', titulo: une(anti), matiz: 'con glaucoma de ángulo cerrado',
        que: 'Evitarlo.',
        porque: 'Puede desencadenar un ataque agudo de glaucoma.',
        copia: 'Evitar ' + une(anti).toLowerCase() + ': glaucoma de ángulo cerrado.',
      });
    }
  }
  if (dx.has('estrenimiento')) {
    const culpables = [...con('antimuscarinico', 'calcioNoDhp'), ...del('opioide')];
    if (culpables.length) {
      avisos.push({
        id: 'estrenimiento-farmacos', nivel: 'media', titulo: une(culpables), matiz: 'con estreñimiento',
        que: 'Revisar si alguno se puede quitar o cambiar antes de añadir más laxantes.',
        porque: 'Son causa frecuente de estreñimiento mantenido.',
        copia: une(culpables) + ': revisar como causa del estreñimiento.',
      });
    }
  }
  if (dx.has('gota')) {
    const tiazidas = con('tiazida');
    if (tiazidas.length) {
      avisos.push({
        id: 'gota-tiazida', nivel: 'media', titulo: une(tiazidas), matiz: 'con gota',
        que: 'Cambiar a otro antihipertensivo.',
        porque: 'Sube el ácido úrico y favorece nuevas crisis.',
        copia: une(tiazidas) + ': cambiar de antihipertensivo por la gota.',
      });
    }
  }
  if (dx.has('osteoporosis')) {
    const cortis = corticoides.filter((m) => Number(m.interval) > 0);
    if (cortis.length) {
      avisos.push({
        id: 'osteoporosis-corticoide', nivel: 'media', titulo: une(cortis), matiz: 'con osteoporosis o fractura',
        que: 'Revisar si sigue haciendo falta y, si se mantiene, asegurar el tratamiento del hueso.',
        porque: 'El corticoide mantenido acelera la pérdida de hueso.',
        copia: une(cortis) + ': revisar la indicación y proteger el hueso.',
      });
    }
  }

  // Si el antiinflamatorio ya tiene un aviso rojo por un diagnóstico, sobra el de «pauta fija».
  const fuerte = avisos.some((a) => ['ic-aine', 'erc-aine', 'ulcera-aine'].includes(a.id));
  const finales = fuerte ? avisos.filter((a) => a.id !== 'aine-cronico') : avisos;

  const PRIORIDAD: Record<Nivel, number> = {alta: 0, media: 1};
  return finales.sort((a, b) => PRIORIDAD[a.nivel] - PRIORIDAD[b.nivel]);
}

/** Tratamientos que podrían faltar según los diagnósticos marcados (segunda tanda). */
export function faltantes(meds: Medicamento[], edad: number | null, diagnosticos: string[], ayudas: Ayudas = {}): Falta[] {
  const dx = new Set(diagnosticos);
  if (!dx.size) return [];
  const lista = meds.filter((m) => m.kind !== 'nutrition' && !m.excluded);
  const hay = (grupo: string) => lista.some((m) => es(m, grupo));
  const inhalado = lista.some((m) => (m.route || '') === 'IN' || /inhal|turbuhaler|ellipta|respimat|handihaler|breezhaler|genuair|accuhaler/.test(texto(m)));
  const faltas: Falta[] = [];
  const pon = (id: string, titulo: string, que: string, porque: string, copia: string) => faltas.push({id, titulo, que, porque, copia});

  if (dx.has('fa') && !hay('anticoagulante')) {
    pon('falta-anticoagulante', 'Anticoagulante',
      'Valorar anticoagular, salvo que haya un motivo claro para no hacerlo.',
      'Es lo que evita el ictus en la fibrilación auricular; el antiagregante no lo sustituye.',
      'Valorar anticoagulación por la fibrilación auricular.');
  }
  if ((dx.has('isquemica') || dx.has('ictus')) && !hay('antiagregante') && !hay('anticoagulante')) {
    pon('falta-antiagregante', 'Antiagregante',
      'Valorar añadir un antiagregante.',
      'Reduce los episodios nuevos tras un infarto o un ictus.',
      'Valorar antiagregante por el antecedente cardiovascular.');
  }
  if ((dx.has('isquemica') || dx.has('ictus') || dx.has('diabetes')) && !hay('estatina')) {
    pon('falta-estatina', 'Estatina',
      'Valorar una estatina si la expectativa de vida y la situación del paciente lo justifican.',
      'Es el tratamiento con más efecto sobre los episodios nuevos en estas situaciones.',
      'Valorar estatina por el riesgo cardiovascular.');
  }
  if (dx.has('ic') && !hay('ieca') && !hay('ara2')) {
    pon('falta-ieca', 'Inhibidor del eje renina-angiotensina',
      'Valorar añadirlo si la tensión y el potasio lo permiten.',
      'Mejora los síntomas y la supervivencia en la insuficiencia cardiaca.',
      'Valorar IECA o ARA-II por la insuficiencia cardiaca.');
  }
  if (dx.has('ic') && !hay('betabloqueante')) {
    pon('falta-betabloqueante', 'Betabloqueante',
      'Valorar añadirlo cuando esté estable.',
      'Reduce los ingresos y la mortalidad en la insuficiencia cardiaca.',
      'Valorar betabloqueante por la insuficiencia cardiaca.');
  }
  if (dx.has('diabetes') && (dx.has('ic') || dx.has('erc')) && !hay('isglt2')) {
    pon('falta-isglt2', 'Inhibidor de SGLT2',
      'Valorar añadirlo.',
      'Protege el riñón y el corazón, además de bajar la glucemia.',
      'Valorar un inhibidor de SGLT2 por el riñón y el corazón.');
  }
  if (dx.has('epoc') && !inhalado) {
    pon('falta-inhalador', 'Broncodilatador inhalado',
      'Valorar un broncodilatador de larga duración.',
      'Es el tratamiento de base de la EPOC y del asma, por delante de lo oral.',
      'Valorar broncodilatador inhalado de larga duración.');
  }
  if (dx.has('osteoporosis') && !hay('bifosfonato')) {
    pon('falta-antirresortivo', 'Tratamiento del hueso',
      'Valorar un tratamiento para el hueso.',
      'Tras una fractura por fragilidad es lo que más reduce la siguiente.',
      'Valorar tratamiento antirresortivo por la osteoporosis.');
  }
  if (dx.has('osteoporosis') && !hay('calcioVitD')) {
    pon('falta-calcio-vitd', 'Calcio y vitamina D',
      'Valorar añadirlos, sobre todo si la ingesta o la exposición al sol son bajas.',
      'Acompañan al tratamiento del hueso; solos no bastan.',
      'Valorar calcio y vitamina D.');
  }
  if (dx.has('depresion') && !hay('antidepresivo')) {
    pon('falta-antidepresivo', 'Antidepresivo',
      'Valorar tratamiento si los síntomas son moderados o graves.',
      'La depresión sin tratar empeora la función y el pronóstico de todo lo demás.',
      'Valorar tratamiento antidepresivo.');
  }
  if (dx.has('gota') && !hay('alopurinol')) {
    pon('falta-hipouricemiante', 'Hipouricemiante',
      'Valorar bajar el ácido úrico si tiene crisis repetidas o tofos.',
      'Evita nuevas crisis; no se empieza durante el ataque agudo sin cubrirlo.',
      'Valorar tratamiento hipouricemiante por las crisis repetidas.');
  }
  return faltas;
}
