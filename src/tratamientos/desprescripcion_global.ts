/* Punto de entrada de «Fármacos a evitar o revisar»: se descarga junto con la base de
 * interacciones, la primera vez que se abre el apartado 4, y no al abrir la página. */
import * as anticolinergicos from './anticolinergicos';
import * as equivalentes from './equivalentes';
import * as ibp from './ibp';
import {evaluar, faltantes, mgDia, DIAGNOSTICOS, EDAD_MAYOR} from './desprescripcion';
import {pintar} from './desprescripcion_ui';

(globalThis as any).TreatmentDeprescribing = {evaluar, faltantes, pintar, mgDia, DIAGNOSTICOS, EDAD_MAYOR};
// La carga anticolinérgica solo se usa en el apartado 4: se descarga aquí y no al abrir la página.
(globalThis as any).TreatmentAnticholinergic = {evaluar: anticolinergicos.evaluar, fichaDe: anticolinergicos.fichaDe, GRUPOS: anticolinergicos.GRUPOS};
// Igual con las equivalencias de las polipíldoras y los textos del protector gástrico.
(globalThis as any).TreatmentEquivalencias = equivalentes;
(globalThis as any).TreatmentIbp = ibp;
