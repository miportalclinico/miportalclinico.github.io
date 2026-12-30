/* Dibujo del bloque «Fármacos a evitar o revisar». Va en el módulo que se descarga aparte
 * (desprescripcion.js) y no en la interfaz, que se carga al abrir la página y tiene un
 * límite de tamaño (tests/interacciones.test.js). */
import {DIAGNOSTICOS} from './desprescripcion';

export interface Pintura {
  el: (tag: string, clase?: string, texto?: any) => any;
  boton: (texto: string, pulsar: () => void, clase?: string) => any;
  titulo: (texto: string) => any;        // encabezado de sección de la página
  cambiar: () => void;                   // redibuja la revisión y el texto final
  avisos: any[];
  faltas: any[];
  edad: number | null;
  ponerEdad: (edad: number | null) => void;
  diagnosticos: Set<string>;
  descartados: Set<string>;
  copia: Set<string>;
  cerrados: Set<string>;
}

/** Dibuja el bloque entero en `dest` y devuelve lo que necesita la chapa del plegado. */
export function pintar(dest: any, p: Pintura): {n: number; alarm: boolean; text: string} {
  const fila = p.el('div', 'edadFila');
  const etiqueta = p.el('label', '', 'Edad');
  etiqueta.setAttribute('for', 'edadPaciente');
  const campo = p.el('input');
  campo.type = 'number'; campo.id = 'edadPaciente'; campo.min = '0'; campo.max = '120'; campo.inputMode = 'numeric';
  campo.value = p.edad === null ? '' : String(p.edad);
  campo.addEventListener('change', () => {
    const v = Number(String(campo.value).replace(',', '.'));
    p.ponerEdad(String(campo.value).trim() === '' || !Number.isFinite(v) ? null : Math.max(0, Math.min(120, Math.round(v))));
    p.cambiar();
  });
  fila.append(etiqueta, campo, p.el('span', 'edadUnidad', 'años'), p.el('small', 'hint', 'Sin la edad solo se muestran los avisos que no dependen de ella.'));
  dest.append(fila);

  const casillas = p.el('div', 'dxCasillas');
  casillas.append(p.el('span', 'dxTitulo', '¿Alguno de estos?'));
  for (const d of DIAGNOSTICOS) {
    const puesta = p.diagnosticos.has(d.id);
    const b = p.boton(d.nombre, () => {
      if (p.diagnosticos.has(d.id)) p.diagnosticos.delete(d.id); else p.diagnosticos.add(d.id);
      p.cambiar();
    }, 'dxChip' + (puesta ? ' activa' : ''));
    b.setAttribute('aria-pressed', String(puesta));
    casillas.append(b);
  }
  dest.append(casillas);

  // Una ficha por aviso o por propuesta, con los mismos botones.
  const ficha = (x: any, clase: string, estado: string, fuera: boolean) => {
    const node = p.el('details', 'docInteraction ' + clase + (fuera ? ' despreFuera' : ''));
    node.open = !fuera && !p.cerrados.has(x.id);
    node.addEventListener('toggle', () => { node.open ? p.cerrados.delete(x.id) : p.cerrados.add(x.id); });
    const sum = p.el('summary');
    sum.append(p.el('span', 'docLabel', x.titulo + (x.matiz ? ' · ' + x.matiz : '')), p.el('span', 'docStatus', fuera ? 'Descartado' : estado));
    node.append(sum);
    const body = p.el('div', 'docBody');
    body.append(p.el('p', '', x.que), p.el('p', 'docFoot', x.porque));
    const acciones = p.el('div', 'despreAcciones');
    const enCopia = p.copia.has(x.id);
    const bCopia = p.boton(enCopia ? 'Quitar de la copia' : 'Añadir a la copia', () => {
      if (p.copia.has(x.id)) p.copia.delete(x.id); else p.copia.add(x.id);
      p.cambiar();
    }, 'segBtn');
    bCopia.setAttribute('aria-pressed', String(enCopia));
    const bFuera = p.boton(fuera ? 'Recuperar' : 'Descartar', () => {
      if (p.descartados.has(x.id)) { p.descartados.delete(x.id); } else { p.descartados.add(x.id); p.copia.delete(x.id); }
      p.cambiar();
    }, 'quiet miniAction');
    acciones.append(bCopia, bFuera);
    body.append(acciones);
    node.append(body);
    dest.append(node);
  };

  const vivos = p.avisos.filter((a) => !p.descartados.has(a.id));
  if (!p.avisos.length) {
    dest.append(p.el('p', 'hint', p.edad === null
      ? 'Ningún aviso con las reglas disponibles. Escribe la edad para ver también los que dependen de ella.'
      : 'Ningún aviso con las reglas disponibles.'));
  }
  for (const a of [...vivos, ...p.avisos.filter((x) => p.descartados.has(x.id))]) {
    ficha(a, a.nivel === 'alta' ? 'doc-contra' : 'doc-monitor', a.nivel === 'alta' ? 'Riesgo inmediato' : 'Revisar', p.descartados.has(a.id));
  }
  const faltas = p.faltas.filter((f) => !p.descartados.has(f.id));
  if (faltas.length) {
    dest.append(p.titulo('Podría faltar'));
    for (const f of faltas) ficha(f, 'doc-poli', 'Según lo marcado', false);
  }
  const total = vivos.length + faltas.length;
  return {n: total, alarm: vivos.some((a) => a.nivel === 'alta'), text: total ? String(total) : 'Sin avisos'};
}
