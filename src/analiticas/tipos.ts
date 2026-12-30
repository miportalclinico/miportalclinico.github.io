/* Forma de los datos que devuelve el lector. editor_ui.js, el evolucionador y el
 * motor clínico dependen de estos nombres: no cambiarlos sin avisar en ESTADO.md. */

export type Abnormal = 'high' | 'low' | 'normal' | null;

/** Valor leído de una línea, antes de saber a qué prueba pertenece. */
export interface Value {
  num: number;            // NaN si es cualitativo
  raw: string;            // tal como viene («2.350», «<0,5», «Positivo»)
  unit: string;
  range: {low: number; high: number} | null;
  abnormal: Abnormal;
  critical?: boolean;
  qualitative?: boolean;
  limit?: string;         // «< 5» cuando el laboratorio da un solo límite
  flag?: string;          // H, L, *
  previous?: string;      // resultado anterior impreso detrás del intervalo
  columns?: string;       // otras columnas de la misma fila (varias fechas)
  rest?: string;          // texto detrás de «valor, …» que no es de este resultado
  unitInferred?: boolean;
  rangeInferred?: boolean;
}

/** Determinación reconocida. */
export interface Item extends Value {
  key: string;
  name: string;
  short: string;
  section: string;
  line: string;
  historical?: boolean;
  historicalDate?: string;
  titer?: number;         // título 1/N de un anticuerpo
  titerLimit?: number;    // corte del laboratorio («< 1/80»)
  fluid?: string;         // líquido biológico (pleural, ascitico, lcr…): apartado «liquidos»
}

export interface Alias {key: string; name: string; short: string; section: string; alias: string}

export interface Culture {
  name: string;
  date: string;
  status: string;
  organism: string;
  ambiguous: boolean;
  sens: {S: string[]; I: string[]; R: string[]};
  comments: string[];
  raw: string[];
  count?: string;
}

export interface Note {line: string; reason: string}

/** Incidencia de la muestra avisada por el laboratorio y apartados a los que afecta. */
export interface SampleIssue {kind: string; sections: string[]}

export interface Parsed {
  items: Item[];
  cultures: Culture[];
  unrecognized: Note[];
  skipped: Note[];
  dates: string[];
  multipleDates: boolean;
  gas: {sourceType: string; suppliedType: boolean; comment: string};
  seenGas: boolean;
  texts: Record<string, string>;
  personal: boolean;
  issues: SampleIssue[];
}

export interface FormatOptions {
  profile: string;
  normal: boolean;
  inferUnits: boolean;
  units: boolean;
  omitPending: boolean;
  gasFormat: string;
  gasType: string;
  [option: string]: unknown;
}

export interface FormatResult {
  output: string;
  sections: Record<string, string>;
  pending: Note[];
  ignored: Note[];
  inferred?: Note[];
  processedItems?: Item[];
  blocked: string;
}
