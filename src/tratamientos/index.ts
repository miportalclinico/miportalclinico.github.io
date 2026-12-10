/* Punto de entrada: expone el captador como window.TreatmentCapture para
 * analizador_tratamientos_core.js (que lo usa si está cargado) y la carga
 * anticolinérgica como window.TreatmentAnticholinergic para la interfaz. */
import {leer, limpiarNombre} from './captador';
import {evaluar, fichaDe, GRUPOS} from './anticolinergicos';

(globalThis as any).TreatmentCapture = {leer, limpiarNombre, version: '1.0.0'};
(globalThis as any).TreatmentAnticholinergic = {evaluar, fichaDe, GRUPOS};
