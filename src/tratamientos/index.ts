/* Punto de entrada: expone el captador como window.TreatmentCapture para
 * analizador_tratamientos_core.js (que lo usa si está cargado). */
import {leer, limpiarNombre} from './captador';

const api = {leer, limpiarNombre, version: '1.0.0'};
(globalThis as any).TreatmentCapture = api;
