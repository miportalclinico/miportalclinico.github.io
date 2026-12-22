/* Equivalencias entre fármacos de la misma clase para proponer polipíldoras que obligan a
 * cambiar uno de ellos (AAS + atorvastatina no existe; AAS + rosuvastatina, sí).
 * Dosis diarias en mg. Las dosis de una misma fila son comparables; no son equipotencias exactas.
 * - Estatinas: por descenso de cLDL (%), igual que la matriz de equivalencias_v49.js
 *   (tests/polipildoras.test.js comprueba que coinciden).
 * - IECA y ARA-II: tabla de intercambio en hipertensión que envió Javier (22/12/2026; adaptada de Díaz 2014
 *   y Coca 2020). El perindopril no está en ella: dosis propuestas por Claude.
 * - iSGLT2 e iDPP4: dosis plenas habituales (iDPP4, visto bueno de Javier).
 * Betabloqueantes, antiagregantes y calcioantagonistas no se cambian. */
export type Fila = Record<string, number | number[]>;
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
// Perindopril: terbutilamina y arginina (4 = 5 mg; 8 = 10 mg).
export const CLASES: Record<string, Fila[]> = {
  estatina: ESTATINAS.map((x) => x[1]),
  isglt2: [{dapagliflozina: 10, empagliflozina: 10, canagliflozina: 100, ertugliflozina: 5}],
  idpp4: [{sitagliptina: 100, vildagliptina: 100, linagliptina: 5, alogliptina: 25}],
  ieca: [
    {enalapril: 10, ramipril: 2.5, captopril: 50, lisinopril: 10, perindopril: [4, 5]},
    {enalapril: 20, ramipril: 5, captopril: 100, lisinopril: 20, perindopril: [8, 10]},
    {enalapril: 40, ramipril: 10, captopril: 200, lisinopril: 40},
  ],
  ara2: [
    {losartan: 25, valsartan: 40, candesartan: 4, irbesartan: 75, telmisartan: 20, olmesartan: 5},
    {losartan: 50, valsartan: 80, candesartan: 8, irbesartan: 150, telmisartan: 40, olmesartan: 10},
    {losartan: 100, valsartan: 160, candesartan: 16, irbesartan: 300, telmisartan: 80, olmesartan: 20, eprosartan: 600},
  ],
};
// Otras tablas ponen candesartán y olmesartán un escalón por encima (olmesartán 20 = losartán 50):
// donde no coinciden se ofrece el rango, con la dosis de la tabla de Javier primero.
const OTRA_TABLA: Record<string, Fila[]> = {
  ara2: [
    {losartan: 25, valsartan: 40, candesartan: 8, irbesartan: 75, telmisartan: 20, olmesartan: 10},
    {losartan: 50, valsartan: 80, candesartan: 16, irbesartan: 150, telmisartan: 40, olmesartan: 20},
    {losartan: 100, valsartan: 160, candesartan: 32, irbesartan: 300, telmisartan: 80, olmesartan: 40},
  ],
};
// La simvastatina no se propone como destino (muchas interacciones y siempre hay otra opción); el captopril tampoco (varias tomas al día).
const NO_DESTINO = ['simvastatina', 'captopril'];
export const claseDe = (k: string) => Object.keys(CLASES).find((c) => CLASES[c].some((f) => k in f)) || '';

const buscar = (filas: Fila[], origen: string, dosis: number, destino: string): number | null => {
  for (const f of filas) {
    const o = f[origen];
    if (o !== undefined && f[destino] !== undefined && ([] as number[]).concat(o).some((v) => Math.abs(v - dosis) < 1e-6)) return ([] as number[]).concat(f[destino])[0];
  }
  return null;
};
/** Dosis diarias de «destino» comparables a «dosis» mg al día de «origen»: primero la de referencia y
 * después la de la otra tabla, si es distinta. Vacío si no hay. */
export function equivalentesDe(origen: string, dosis: number, destino: string): number[] {
  if (origen === destino || NO_DESTINO.includes(destino)) return [];
  const c = claseDe(origen);
  return [...new Set([CLASES[c], OTRA_TABLA[c]].map((t) => buscar(t || [], origen, dosis, destino)).filter((x): x is number => x !== null))];
}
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
  return {alerta, notas};
}
