/* Equivalencias entre fármacos de la misma clase para proponer polipíldoras que obligan a
 * cambiar uno de ellos (AAS + atorvastatina no existe; AAS + rosuvastatina, sí).
 * Dosis diarias en mg. Las dosis de una misma fila son comparables; no son equipotencias exactas.
 * - Estatinas: por descenso de cLDL (%), igual que la matriz de equivalencias_v49.js
 *   (tests/polipildoras.test.js comprueba que coinciden).
 * - IECA y ARA-II: tabla de intercambio en hipertensión que envió Javier (22/12/2026; adaptada de Díaz 2014
 *   y Coca 2020), que da la dosis de referencia. El perindopril no está en ella: propuesta de Claude.
 *   El rango de otras dosis sale de la página Equivalencias (HTA).
 * - iSGLT2 e iDPP4: dosis plenas habituales (iDPP4, visto bueno de Javier).
 * - Calcioantagonistas dihidropiridínicos: por dosis mínima, media y máxima (CALCIO).
 * Betabloqueantes, antiagregantes, verapamilo y diltiazem no se cambian. */
export type Fila = Record<string, number>;
export const ESTATINAS: [number, Fila][] = [
  [25, {pravastatina: 20, fluvastatina: 40}],
  [30, {lovastatina: 20, simvastatina: 10}],
  [36, {pravastatina: 40, fluvastatina: 80, lovastatina: 40, simvastatina: 20, pitavastatina: 1, atorvastatina: 10}],
  [41, {simvastatina: 40, pitavastatina: 2, atorvastatina: 20, rosuvastatina: 5}],
  [44, {atorvastatina: 30}],
  [47, {pitavastatina: 4, atorvastatina: 40, rosuvastatina: 10}],
  [50, {atorvastatina: 60}],
  [55, {atorvastatina: 80, rosuvastatina: 20}],
  [60, {rosuvastatina: 40}],
];
// Perindopril: en terbutilamina (4 mg = 5 mg de arginina; 8 = 10).
export const CLASES: Record<string, Fila[]> = {
  estatina: ESTATINAS.map((x) => x[1]),
  isglt2: [{dapagliflozina: 10, empagliflozina: 10, canagliflozina: 100, ertugliflozina: 5}],
  idpp4: [{sitagliptina: 100, vildagliptina: 100, linagliptina: 5, alogliptina: 25}],
  ieca: [
    {enalapril: 10, ramipril: 2.5, captopril: 50, lisinopril: 10, perindopril: 4},
    {enalapril: 20, ramipril: 5, captopril: 100, lisinopril: 20, perindopril: 8},
    {enalapril: 40, ramipril: 10, captopril: 200, lisinopril: 40},
  ],
  ara2: [
    {losartan: 25, valsartan: 40, candesartan: 4, irbesartan: 75, telmisartan: 20, olmesartan: 5},
    {losartan: 50, valsartan: 80, candesartan: 8, irbesartan: 150, telmisartan: 40, olmesartan: 10},
    {losartan: 100, valsartan: 160, candesartan: 16, irbesartan: 300, telmisartan: 80, olmesartan: 20, eprosartan: 600},
  ],
};
// Calcioantagonistas, dosis al día [de, a]: media, mínima y máxima de la tabla que envió Javier (22/12/2026).
// Donde da un rango se ofrecen todas las presentaciones que caen dentro. Sin nicardipino ni nisoldipino.
const CALCIO: Record<string, [number, number]>[] = [
  {amlodipino: [5, 5], barnidipino: [10, 10], felodipino: [5, 10], lacidipino: [2, 4], lercanidipino: [10, 20], manidipino: [10, 20], nifedipino: [30, 40], nitrendipino: [10, 20]},
  {amlodipino: [2.5, 2.5], barnidipino: [5, 5], felodipino: [5, 5], lacidipino: [2, 2], lercanidipino: [10, 10], manidipino: [10, 10], nitrendipino: [10, 10]},
  {amlodipino: [10, 10], barnidipino: [20, 20], felodipino: [20, 20], lacidipino: [6, 6], lercanidipino: [30, 30], manidipino: [20, 20], nitrendipino: [20, 20]},
];
// Rangos: dosis de inicio, habitual y máxima en hipertensión de la página Equivalencias (RAAS y CA de
// equivalencias_v49.js; tests/polipildoras.test.js comprueba que coinciden). Enalapril: inicio desde 10,
// para no equiparar 5 mg con la dosis de inicio de los demás.
export const HTA: Record<string, [number, number][]> = {
  enalapril: [[10, 20], [20, 20], [40, 40]], ramipril: [[2.5, 2.5], [2.5, 5], [10, 10]], lisinopril: [[10, 10], [20, 20], [80, 80]],
  captopril: [[25, 50], [100, 150], [150, 150]], perindopril: [[4, 4], [4, 8], [8, 8]],
  losartan: [[50, 50], [50, 100], [100, 100]], valsartan: [[80, 80], [80, 160], [320, 320]], candesartan: [[8, 8], [8, 16], [32, 32]],
  irbesartan: [[150, 150], [150, 300], [300, 300]], telmisartan: [[40, 40], [40, 80], [80, 80]], olmesartan: [[10, 10], [20, 20], [40, 40]],
  eprosartan: [[600, 600], [600, 600], [600, 600]],
  amlodipino: [[5, 5], [5, 10]], lercanidipino: [[10, 10], [10, 20]], nifedipino: [[30, 30], [30, 120]], felodipino: [[5, 5], [5, 10]], lacidipino: [[2, 2], [2, 4]],
};
// Perindopril arginina en su equivalente de terbutilamina.
const sal = (k: string, d: number) => (k === 'perindopril' ? ({5: 4, 10: 8} as Record<number, number>)[d] || d : d);
/** Mismo escalón (inicio, habitual o máxima) y mismo extremo: losartán 50–100 y candesartán 8–16
 * dan 50 = 8 y 100 = 16. Si uno de los dos tiene una sola dosis, vale todo el rango del otro. */
function rangos(origen: string, dosis: number, destino: string): [number, number][] {
  const o = HTA[origen], d = HTA[destino], out: [number, number][] = [];
  if (o && d) for (let i = 0; i < Math.min(o.length, d.length); i++) {
    const [a, b] = o[i];
    if (dosis < a || dosis > b) continue;
    out.push(a === b || (dosis > a && dosis < b) ? d[i] : dosis === a ? [d[i][0], d[i][0]] : [d[i][1], d[i][1]]);
  }
  return out;
}
// La simvastatina no se propone como destino (muchas interacciones y siempre hay otra opción); el captopril tampoco (varias tomas al día) ni el nifedipino (depende de la formulación).
const NO_DESTINO = ['simvastatina', 'captopril', 'nifedipino'];
export const claseDe = (k: string) => Object.keys(CLASES).find((c) => CLASES[c].some((f) => k in f)) || (k in CALCIO[0] ? 'calcio' : '');

/** Dosis diaria de «destino» comparable a «dosis» mg al día de «origen»: la de referencia y el rango
 * (iguales si solo hay una). null si no hay. */
export function equivalente(origen: string, dosis: number, destino: string): {ref: number; min: number; max: number} | null {
  if (origen === destino || NO_DESTINO.includes(destino)) return null;
  dosis = sal(origen, dosis);
  const r: [number, number][] = [];
  if (claseDe(origen) === 'calcio') for (const f of CALCIO) { if (f[destino] && f[origen] && dosis >= f[origen][0] && dosis <= f[origen][1]) r.push(f[destino]); }
  for (const f of CLASES[claseDe(origen)] || []) if (f[origen] !== undefined && f[destino] !== undefined && Math.abs(f[origen] - dosis) < 1e-6) r.push([f[destino], f[destino]]);
  r.push(...rangos(origen, dosis, destino));
  return r.length ? {ref: r[0][0], min: Math.min(...r.map((x) => x[0])), max: Math.max(...r.map((x) => x[1]))} : null;
}
/** ¿Sirve una presentación con «dosis» mg al día de «destino»? */
export const enRango = (destino: string, dosis: number, e: {min: number; max: number}) =>
  sal(destino, dosis) >= e.min && sal(destino, dosis) <= e.max && (destino !== 'perindopril' || [2, 4, 8].includes(sal(destino, dosis)));
export function descensoLdl(k: string, dosis: number): number | null {
  const f = ESTATINAS.find((x) => x[1][k] === dosis);
  return f ? f[0] : null;
}

/** Avisos propios del fármaco al que se cambia. «otros» = nombres del resto del tratamiento. */
export function avisos(destino: string, otros: string): {alerta: string; notas: string[]} {
  let alerta = ''; const notas: string[] = [];
  if (destino === 'rosuvastatina') {
    if (/ticagrelor/.test(otros)) alerta = 'Toma ticagrelor: aumenta la concentración de rosuvastatina (riesgo de miopatía y rabdomiólisis).';
    if (/ciclosporina/.test(otros)) alerta = 'Toma ciclosporina: contraindicada con rosuvastatina.';
    notas.push('Rosuvastatina: contraindicada con aclaramiento de creatinina < 30 ml/min.');
  }
  if (['olmesartan', 'irbesartan', 'telmisartan'].includes(destino)) notas.push('No cambiar si lo toma por insuficiencia cardiaca.');
  if (['canagliflozina', 'ertugliflozina'].includes(destino)) notas.push('No cambiar si lo toma por insuficiencia cardiaca.');
  if (destino === 'lercanidipino') {
    if (/ciclosporina/.test(otros)) alerta = 'Toma ciclosporina: contraindicada con lercanidipino.';
    notas.push('Lercanidipino: al menos 15 min antes de comer; contraindicado con aclaramiento de creatinina < 30 ml/min.');
  }
  if (destino === 'nitrendipino') notas.push('Nitrendipino: no usar en insuficiencia renal grave.');
  if (destino !== 'amlodipino' && destino in CALCIO[0]) notas.push('Si tiene insuficiencia cardiaca con FE reducida, mejor amlodipino.');
  return {alerta, notas};
}
