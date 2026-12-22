/* Punto de entrada: expone el captador como window.TreatmentCapture para
 * analizador_tratamientos_core.js (que lo usa si está cargado) y la carga
 * anticolinérgica como window.TreatmentAnticholinergic y las polipíldoras como
 * window.TreatmentPolypills para la interfaz. */
import {leer, limpiarNombre} from './captador';
import {evaluar, fichaDe, GRUPOS} from './anticolinergicos';
import * as polipildoras from './polipildoras';

(globalThis as any).TreatmentCapture = {leer, limpiarNombre, version: '1.0.0'};
(globalThis as any).TreatmentAnticholinergic = {evaluar, fichaDe, GRUPOS};
(globalThis as any).TreatmentPolypills = {evaluar: polipildoras.evaluar, equivalentes: polipildoras.evaluarEquivalentes, nombres: {...polipildoras.NOMBRES, ...Object.fromEntries(polipildoras.SIN_ASOCIACION.map((k) => [k, k]))}, clavesDe: polipildoras.clavesDe, marcas: polipildoras.marcas, fecha: polipildoras.FECHA_NOMENCLATOR};
