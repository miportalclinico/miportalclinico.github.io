/* Punto de entrada de «Fármacos a evitar o revisar»: se descarga junto con la base de
 * interacciones, la primera vez que se abre el apartado 4, y no al abrir la página. */
import {evaluar, mgDia, EDAD_MAYOR} from './desprescripcion';

(globalThis as any).TreatmentDeprescribing = {evaluar, mgDia, EDAD_MAYOR};
