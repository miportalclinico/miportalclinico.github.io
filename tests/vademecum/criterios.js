// Reglas automáticas de CRITERIOS_VADEMECUM.md sobre lo que se VE en cada ficha.
// Las usa tests/vademecum_criterios.test.js y el informe tests/vademecum/revisar.js.
// Son aproximadas: señalan dónde mirar. Si una marca es aceptable, se deja en
// pendientes.json con una nota, o se afina la regla aquí.
'use strict';

// Texto de cada apartado de la ficha abierta en pantalla (se ejecuta en el navegador).
function extraer() {
  const e = document.getElementById('drugDetail');
  e.querySelectorAll('details').forEach((d) => { d.open = true; });
  const secs = [];
  const head = e.querySelector('.drugHead');
  secs.push({ t: 'Cabecera', x: head ? head.innerText : '' });
  e.querySelectorAll('.v81PresentCell').forEach((c) => secs.push({ t: (c.querySelector('b') || {}).innerText || '?', x: c.innerText }));
  const note = e.querySelector('.v83Note');
  if (note) secs.push({ t: 'Nota', x: note.innerText });
  const dose = e.querySelector('.dosePanel');
  if (dose) secs.push({ t: 'Dosis de referencia', x: dose.innerText });
  const det = e.querySelector('.detailDose');
  if (det) secs.push({ t: 'Detalle posológico', x: det.innerText });
  const tools = e.querySelector('.v82Prescription');
  if (tools) secs.push({ t: 'Herramientas', x: tools.innerText });
  e.querySelectorAll(':scope > details').forEach((d) => {
    const s = d.querySelector('summary');
    const t = s ? s.innerText : '';
    if (t && t !== 'Detalle posológico' && t !== 'Nota importante') secs.push({ t, x: d.innerText });
  });
  return { secs, all: e.innerText };
}

const EDITORIAL = /(\(pendiente\)|, pendiente\)|a confirmar|confirmar (la |el )?(disponibilidad|formulaci[oó]n|presentaci[oó]n|marca|fabricante|diluyente|concentraci[oó]n|stock)|verificar (la )?(marca|fabricante|formulaci[oó]n|presentaci[oó]n)|confirmad[ao]s? local|(?<!calibrad[oa] )localmente|disponibilidad (local )?(confirmada|pendiente|sin confirmar)|stock (local )?(sin confirmar|pendiente)|pendiente de (validar|comprobar|confirmar|cotejo|validaci)|validar (la )?(preparaci[oó]n|presentaci[oó]n) local|validaci[oó]n (local|farmac[eé]utica)|cotejo pendiente|\bjavier\b|nuestra ficha|nuestro centro|propuesta para|borrador)/i;
const FUENTE = /(c[aá]ceres|toledo|12 de octubre|\bH12\b|emcrit|ibcc|prontuario|\bel manual\b|\bdel manual\b|consenso 20\d\d|\bERC 20\d\d|AHA\/ACC|\bRCEM\b|\bEASL\b|\bAPA\b|PADIS|PRCPEx|EAPC|ADQI|FT (Anectine|Accord|Kern|Bridion|Ultiva|Actilyse|Anexate|AEMPS|Ketolar|Sinogan|Adenocor|B\. Braun)|\bINFUSE\b|Son Espases|\bCHUB\b|CEC NSW|Bui et al)/i;
const PASO = /^(m[aá]ximo|m[aá]x\.?|mantenimiento|carga|dosis inicial|inicio|repetir|repetici[oó]n|duraci[oó]n|nota|si |despu[eé]s|luego|seguido|ajuste|titulaci[oó]n|bolo|perfusi[oó]n|velocidad|ritmo|preparaci[oó]n|dosis m[aá]xima|l[ií]mite)/i;
const ENCABEZADO = /^((?:[^:;.!?(]|\([^)]*\)){2,100}):\s*(.*)$/;

function corta(s, i, n = 60) { return '«' + s.slice(Math.max(0, i - n), i + n).replace(/\s+/g, ' ').trim() + '»'; }

/** Pasos de un texto posológico tal como los pinta posologyText(). */
function pasos(texto) {
  return String(texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean)
    .flatMap((l) => {
      const sub = /^[-•]\s+/.test(l);
      const t = l.replace(/^[-•]\s+/, '');
      const m = sub ? null : t.match(ENCABEZADO);
      const out = [];
      const cuerpo = m ? m[2] : t;
      if (!cuerpo) return out;
      for (const p of cuerpo.split(/;\s+/)) { if (out.length && /^(si|salvo|excepto|en caso)\b/.test(p)) out[out.length - 1] += '; ' + p; else out.push(p); }
      return out;
    });
}
function encabezados(texto) {
  return String(texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean)
    .filter((l) => !/^[-•]\s+/.test(l)).map((l) => (l.match(ENCABEZADO) || [])[1]).filter(Boolean);
}

/**
 * Devuelve [{regla, detalle}] para una ficha.
 * d = datos de la ficha (VADE_DRUGS), r = extraer() de esa ficha.
 */
function revisar(d, r) {
  const out = [];
  const add = (regla, detalle) => { if (!out.some((o) => o.regla === regla)) out.push({ regla, detalle }); };
  const visibles = r.secs.filter((s) => !/Fuentes/i.test(s.t));

  if (!/Fuentes bibliográficas/i.test(r.all)) add('ficha-cortada', 'No llega a «Fuentes bibliográficas».');

  for (const s of visibles) {
    const x = s.t === 'Cabecera' ? s.x.replace(/^⚠ Ficha en revisión\s*/, '').replace(/(✓ Revisada|⚠ En revisión)\s*/, '') : s.x;
    const m = x.match(EDITORIAL);
    if (m) add('nota-editorial', s.t + ': ' + corta(x, m.index));
  }
  for (const s of visibles) if (s.x.includes('½')) add('fraccion-media', 'Usa «½» en ' + s.t + ' (escribir «1/2»).');
  for (const s of visibles) {
    if (s.t === 'Cabecera') continue;
    const m = s.x.match(FUENTE);
    if (m) add('fuente-en-texto', s.t + ': ' + corta(s.x, m.index));
  }

  if (!/\d/.test(d.presentation || '')) add('presentacion-vacia', 'Presentación sin cantidad ni concentración.');
  if (/(reconstitu|reconstitución|\bdiluir\b|cada \d|\/24 ?h|mg\/kg)/i.test(d.presentation || '')) add('presentacion-otro-apartado', '«' + d.presentation + '»');

  const a = d.administration || '';
  const am = a.match(/(dosis de carga|\bcarga (de|inicial|IV)\b|mantenimiento (IV|VO|de)|cada \d+(?:[–-]\d+)? ?(h|horas|min)\b|\/24 ?h|monitoriz|\bECG\b|reflejos|SCASEST)/i);
  if (am) add('administracion-otro-apartado', corta(a, am.index));

  const ref = d.referenceShort || d.dosingBrief || d.dosing || '';
  const refLineas = String(ref).split(/\n+/).filter((l) => l.trim());
  const refPasos = encabezados(ref).filter((h) => PASO.test(h));
  if (refPasos.length) add('referencia-paso-como-indicacion', '«' + refPasos.join('», «') + '»');
  if (refLineas.length > 1 && !ENCABEZADO.test(refLineas[0].trim()) && !/^[-•]\s/.test(refLineas[0].trim())) add('referencia-sin-encabezado', 'Primera línea: «' + refLineas[0].slice(0, 80) + '»');
  if (refLineas.length === 1 && !encabezados(ref).length && ref.length > 140 && !/^[-•]\s/.test(ref.trim())) add('referencia-sin-encabezado', 'Un único bloque sin indicación.');
  const largo = pasos(ref).find((p) => p.length > 230);
  if (largo) add('referencia-parrafo-denso', '«' + largo.slice(0, 80) + '…»');

  const det = d.dosing || '';
  const detLineas = String(det).split(/\n+/).filter((l) => l.trim());
  const detPasos = encabezados(det).filter((h) => PASO.test(h));
  if (detPasos.length) add('detalle-paso-como-indicacion', '«' + detPasos.join('», «') + '»');
  if (detLineas.length > 1 && !ENCABEZADO.test(detLineas[0].trim()) && !/^[-•]\s/.test(detLineas[0].trim())) add('detalle-sin-encabezado', 'Primera línea: «' + detLineas[0].slice(0, 80) + '»');
  const dlargo = pasos(det).find((p) => p.length > 300);
  if (dlargo) add('detalle-parrafo-denso', '«' + dlargo.slice(0, 80) + '…»');

  const dil = r.secs.find((s) => /^DILUYENTES$/i.test(s.t));
  if (dil && d.diluent && d.diluent.length < 120 && !/exclusiv|solo|no (usar|diluir)|preferente|incompatib|evitar|nunca|habitual|prefer|ambos|reconstituci|directa/i.test(d.diluent)) {
    const etiquetas = dil.x.split('\n').slice(1, -1).join(' ').toLowerCase();
    const rep = ['SF 0,9', 'SG 5', 'SG 10', 'Ringer', 'glucosalino', '0,45', 'agua para'].filter((k) => etiquetas.includes(k.toLowerCase()) && d.diluent.toLowerCase().includes(k.toLowerCase()));
    if (rep.length) add('diluyentes-repetidos', 'La nota repite ' + rep.join(', ') + ': «' + d.diluent + '»');
  }

  if (!(d.sources || []).length) add('sin-fuentes', 'Sin fuentes.');
  else if (!(d.sources || []).some((s) => /cima\.aemps/.test(s[1] || ''))) add('sin-ficha-tecnica', 'No enlaza la ficha técnica de CIMA.');

  if (d.reviewed && /(pendiente de valid|validaci[oó]n pendiente|pendientes de validaci|requiere validaci[oó]n local|sin validar)/i.test(visibles.map((s) => s.x).join('\n'))) add('cerrada-con-pendiente', 'Ficha cerrada con texto visible de validación pendiente.');

  const copias = [];
  const mirar = (o, p) => { if (typeof o === 'string') { if (/\.(copy|copyText)$|copyPautas\.\d+\.text$/.test(p)) copias.push(o); } else if (o && typeof o === 'object') for (const k in o) mirar(o[k], p + '.' + k); };
  mirar(d, '');
  const mala = copias.find((s) => /BORRADOR|½|\bFT\b|EMCrit|Toledo|C[aá]ceres|Octubre|confirmar|validar/i.test(s));
  if (mala) add('copia-no-asistencial', '«' + mala.slice(0, 90) + '…»');

  const ml = (r.all.match(/\d ?ml\b/g) || []).length;
  const mL = (r.all.match(/\d ?mL\b/g) || []).length;
  if (ml && mL) add('unidades-ml-mL', 'Mezcla «ml» (' + ml + ') y «mL» (' + mL + ').');
  return out;
}

module.exports = { extraer, revisar };
