/* Punto de entrada: window.PCInteractionGroups, que usa interacciones_motor_v05.js
 * (se carga solo cuando se abre la revisión de interacciones). */
import {FARMACOS, FUENTES, REGLAS} from './datos';
import {analizar, catalogo, cumple} from './motor_grupos';

(globalThis as any).PCInteractionGroups = {FARMACOS, FUENTES, REGLAS, analizar, catalogo, cumple, version: '1.0.0'};
