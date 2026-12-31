/* Lector de texto de analíticas (MI Portal Clínico).
 * Punto de entrada: expone window.LabEditor como siempre, para editor_ui.js,
 * el evolucionador y el motor clínico. Pasos del lector:
 *   texto.ts     números, limpieza de texto y unidades de células
 *   catalogo.ts  determinaciones conocidas, nombres alternativos y orden del informe
 *   filas.ts     limpieza del texto pegado, cabeceras y separación de filas
 *   valor.ts     valor, unidad, intervalo, banderas, miles y valores inverosímiles
 *   micro.ts     cultivos, antibiogramas y serologías
 *   muestra.ts   incidencias de la muestra (hemólisis, coágulo, error de extracción)
 *   columnas.ts  tablas con una columna por fecha: una analítica por fecha y evolución
 *   lector.ts    parse(): de texto a resultados
 *   autoinmunidad.ts  autoanticuerpos: enfermedades asociadas y positivo/negativo
 *   sedimento.ts  cilindros del sedimento urinario: significado y causas
 *   frotis.ts  frotis de sangre periférica: qué sugiere cada alteración de la morfología
 *   monoclonal.ts  componente monoclonal y cadenas ligeras: lectura y orientación (GMSI, mieloma, riesgo)
 *   orientacion.ts  líquidos biológicos: a qué patrón se parecen (Revisión) y LCR corregido por hematíes
 *   tablas_liquidos.ts  tablas de rangos de cada líquido, con los valores del paciente marcados
 *   informe.ts   format(): de resultados al texto del informe */
import {ORDER, TITLES} from './catalogo';
import {parse} from './lector';
import {format, urineGap} from './informe';
import {autoAssociations, autoReview} from './autoinmunidad';
import {castReview} from './sedimento';
import {smearReview} from './frotis';
import {monoclonalReview} from './monoclonal';
import {egfr} from './filtrado';
import {enzymeUnits, fib4Data, fib4Value, rFactor} from './hepatico';
import {calculated} from './calculados';
import {csfCorrection, fluidReview} from './orientacion';
import {dateTable, evolution} from './columnas';
import {clean, numberOf, asCells} from './texto';
import type {FormatOptions} from './tipos';

export const defaults: FormatOptions={profile:'completo',normal:false,inferUnits:true,units:true,omitPending:false,rnl:false,nonhdl:false,retic:false,sodiumCorr:false,ckdEpi:false,fib4:false,redCellWords:false,fena:false,feurea:false,ureaRatio:false,crRatio:false,rfi:false,anionGap:false,deltaRatio:false,tibc:false,cmi:false,microDetail:false,vpm:true,differentialPct:false,gasFormat:'barras',includeStandard:false,hemogramShort:false,gasType:'',light:true,lightMod:true};

const LabEditor = {parse, format, clean, numberOf, defaults, ORDER, TITLES, urineGap, autoAssociations, autoReview, castReview, smearReview, fluidReview, monoclonalReview, csfCorrection, egfr, rFactor, enzymeUnits, fib4Value, fib4Data, calculated, asCells, dateTable, evolution};
(globalThis as any).LabEditor = LabEditor;
export default LabEditor;
