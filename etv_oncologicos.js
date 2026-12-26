// Consulta de ETEV · pestaña «Oncológicos»: Khorana, CATS/MICA, COMPASS-CAT, Hokusai y Ottawa.
// Puntos y tasas comprobados con las publicaciones citadas al pie de la pestaña.
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
const puntos = (n) => (n < 0 ? '−' + -n : n) + (Math.abs(n) === 1 ? ' punto' : ' puntos');

const KHORANA = [
  { key: 'plaq', label: 'Plaquetas ≥350 × 10⁹/L', points: 1 },
  { key: 'hb', label: 'Hemoglobina <10 g/dL o uso de eritropoyetina', points: 1 },
  { key: 'leuc', label: 'Leucocitos >11 × 10⁹/L', points: 1 },
  { key: 'imc', label: 'IMC ≥35 kg/m²', points: 1 },
];
const COMPASS = [
  { key: 'mama', label: 'Cáncer de mama con hormonoterapia o antraciclinas', points: 6 },
  { key: 'cv', label: 'Dos o más factores cardiovasculares', points: 5, hint: 'Arteriopatía periférica, ictus isquémico, cardiopatía isquémica, HTA, dislipemia, diabetes, obesidad.' },
  { key: 'ingreso', label: 'Hospitalización reciente por enfermedad médica aguda', points: 5 },
  { key: 'dx', label: 'Diagnóstico del cáncer en los últimos 6 meses', points: 4 },
  { key: 'cvc', label: 'Catéter venoso central', points: 3 },
  { key: 'avanzado', label: 'Estadio avanzado', points: 2 },
  { key: 'plaq', label: 'Plaquetas ≥350 × 10⁹/L', points: 2 },
  { key: 'etv', label: 'ETV previa', points: 1 },
];
const HOKUSAI = [
  { key: 'mujer', label: 'Sexo femenino', points: 1 },
  { key: 'antiag', label: 'Tratamiento antiagregante', points: 1 },
  { key: 'hb', label: 'Hemoglobina ≤10 g/dL', points: 1 },
  { key: 'hta', label: 'Antecedente de hipertensión arterial', points: 1 },
  { key: 'pas', label: 'Presión arterial sistólica >160 mmHg', points: 1 },
];
// Sangrado mayor (%) con edoxabán y con warfarina según 0, 1, 2 y ≥3 puntos.
const HOKUSAI_TASAS = [['0,4', '1,1'], ['1,0', '1,4'], ['2,1', '2,1'], ['5,4', '3,7']];
const OPCIONES = {
  'kho-sitio': [['2', 'Estómago o páncreas'], ['1', 'Pulmón, linfoma, ginecológico, vejiga o testículo'], ['0', 'Otro']],
  'cats-sitio': [['2', 'Estómago o páncreas'], ['1', 'Pulmón, colorrectal, esófago, riñón, vejiga, útero, ovario, linfoma u otro'], ['0', 'Mama o próstata']],
  'cats-unidad': [['ng', 'ng/mL'], ['mg', 'mg/L o µg/mL']],
  'ott-sexo': [['1', 'Mujer'], ['0', 'Varón']],
  'ott-tumor': [['1', 'Pulmón'], ['-1', 'Mama'], ['0', 'Otro']],
  'ott-estadio': [['-2', 'Estadio I'], ['0', 'Estadio II–IV o neoplasia hematológica']],
  'ott-previa': [['1', 'Sí'], ['0', 'No']],
};

function boton(grupo, valor, texto, clase) {
  const l = document.createElement('label'); l.className = clase;
  const i = document.createElement('input');
  i.type = 'radio'; i.name = grupo; i.value = valor; i.autocomplete = 'off';
  i.addEventListener('change', pintar);
  l.append(i, document.createTextNode(texto));
  return l;
}
const elegido = (g) => document.querySelector(`#vistaOnco input[name="${g}"]:checked`)?.value ?? null;

for (const [id, opciones] of Object.entries(OPCIONES)) $(id).append(...opciones.map(([v, t]) => boton(id, v, t, 'answer')));
function unidadInicial() { $('cats-unidad').querySelector('input[value="ng"]').checked = true; }
unidadInicial();

function preguntas(raiz, items, prefijo) {
  items.forEach((q, i) => {
    const fila = document.createElement('div'); fila.className = 'qrow';
    const texto = document.createElement('div'); texto.className = 'question';
    const titulo = document.createElement('strong'); titulo.id = prefijo + '-' + q.key + '-lbl';
    const num = document.createElement('span'); num.className = 'qnum'; num.textContent = String(i + 1).padStart(2, '0');
    titulo.append(num, document.createTextNode(q.label + ' · +' + q.points));
    texto.append(titulo);
    if (q.hint) { const s = document.createElement('small'); s.textContent = q.hint; texto.append(s); }
    const op = document.createElement('div'); op.className = 'opts';
    op.setAttribute('role', 'radiogroup'); op.setAttribute('aria-labelledby', titulo.id);
    op.append(boton(prefijo + '-' + q.key, 'yes', 'Sí', 'opt'), boton(prefijo + '-' + q.key, 'no', 'No', 'opt'));
    fila.append(texto, op); $(raiz).append(fila);
  });
}
preguntas('khorana-rows', KHORANA, 'kho');
preguntas('compass-cat-rows', COMPASS, 'com');
preguntas('hokusai-rows', HOKUSAI, 'hok');

function sumar(items, prefijo) {
  const v = items.map((q) => ({ q, r: elegido(prefijo + '-' + q.key) }));
  return { hechas: v.filter((x) => x.r !== null).length, total: v.reduce((s, x) => s + (x.r === 'yes' ? x.q.points : 0), 0) };
}
const faltan = (hechas, total) => ({ desc: hechas ? `Respondidos ${hechas} de ${total}.` : 'Sin responder.' });

function khorana() {
  const s = sumar(KHORANA, 'kho'), sitio = elegido('kho-sitio');
  const hechas = s.hechas + (sitio !== null);
  if (hechas < 5) return faltan(hechas, 5);
  const n = s.total + Number(sitio);
  const [nivel, tasa, css] = n === 0 ? ['bajo', '0,3–0,8', 'ok'] : n <= 2 ? ['intermedio', '1,8–2,0', 'warn'] : ['alto', '6,7–7,1', 'bad'];
  const consejo = n >= 2
    ? 'Con 2 puntos o más, valorar profilaxis ambulatoria con apixabán 2,5 mg cada 12 h o rivaroxabán 10 mg cada 24 h si el riesgo de sangrado es bajo y no hay interacciones.'
    : 'No se aconseja profilaxis de forma sistemática.';
  return { titulo: `${puntos(n)} · Riesgo ${nivel}`, tag: `${n} · ${nivel}`, desc: `ETV en los primeros 2,5 meses: ${tasa} %. ${consejo}`, css, informe: `Khorana: ${puntos(n)} (riesgo ${nivel}).` };
}

// Riesgo de ETV a 6 meses (%). Grupo tumoral 0, 1 o 2; dímero D en µg/mL.
function riesgoCats(grupo, dd) {
  return 100 * (1 - Math.pow(1 - 0.02137053, Math.exp(0.6709158 * grupo + 0.2793001 * Math.log2(dd + 1))));
}
function cats() {
  const sitio = elegido('cats-sitio'), texto = $('cats-dd').value.trim(), unidad = elegido('cats-unidad');
  if (sitio === null || !texto) return faltan((sitio !== null) + (texto !== ''), 2);
  // Coma o punto decimal. Un punto seguido de tres cifras («1.200») es ambiguo: se pide sin separador.
  if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(texto) && unidad === 'ng') return { desc: 'Escriba el dímero D sin separador de miles (por ejemplo, 1200).' };
  if (!/^\d+([.,]\d+)?$/.test(texto)) return { desc: 'Escriba el dímero D solo con números.' };
  const valor = Number(texto.replace(',', '.'));
  const dd = unidad === 'ng' ? valor / 1000 : valor;
  if (unidad === 'ng' && valor < 50) return { desc: 'Valor muy bajo para ng/mL. Revise las unidades: puede estar en mg/L.' };
  if (dd > 100) return { desc: 'Valor muy alto. Revise las unidades del dímero D.' };
  const r = riesgoCats(Number(sitio), dd);
  const [css, consejo] = r >= 15 ? ['bad', 'Riesgo alto: la profilaxis ambulatoria está justificada si el riesgo de sangrado lo permite.']
    : r >= 10 ? ['warn', 'Valorar profilaxis ambulatoria si el riesgo de sangrado es bajo.']
      : ['ok', 'Por debajo del 10 %, no se aconseja profilaxis de forma sistemática.'];
  return { titulo: `Riesgo de ETV a 6 meses: ${coma(r)} %`, tag: `${coma(r)} %`, desc: consejo, css, informe: `CATS/MICA: riesgo de ETV a 6 meses ${coma(r)} %.` };
}

function compass() {
  const s = sumar(COMPASS, 'com');
  if (s.hechas < 8) return faltan(s.hechas, 8);
  const alto = s.total >= 7, nivel = alto ? 'alto' : 'bajo o intermedio';
  return { titulo: `${puntos(s.total)} · Riesgo ${nivel}`, tag: `${s.total} · ${nivel}`,
    desc: `ETV a 6 meses en la validación externa: ${alto ? '6,3' : '2,3'} %. ${alto ? 'Valorar profilaxis ambulatoria si el riesgo de sangrado es bajo.' : 'No se aconseja profilaxis de forma sistemática.'}`,
    css: alto ? 'bad' : 'ok', informe: `COMPASS-CAT: ${puntos(s.total)} (riesgo ${nivel}).` };
}

function hokusai() {
  const s = sumar(HOKUSAI, 'hok');
  if (s.hechas < 5) return faltan(s.hechas, 5);
  const [edo, war] = HOKUSAI_TASAS[Math.min(s.total, 3)];
  return { titulo: `${puntos(s.total)} · Sangrado mayor ${edo} %`, tag: `${s.total} · ${edo} %`,
    desc: `Sangrado mayor en el ensayo: ${edo} % con edoxabán y ${war} % con warfarina. Corregir lo modificable: antiagregante sin indicación clara, anemia y presión arterial.`,
    css: s.total >= 3 ? 'bad' : s.total === 2 ? 'warn' : 'ok', informe: `Hokusai (sangrado): ${puntos(s.total)} de 5.` };
}

function ottawa() {
  const v = ['ott-sexo', 'ott-tumor', 'ott-estadio', 'ott-previa'].map(elegido);
  const hechas = v.filter((x) => x !== null).length;
  if (hechas < 4) return faltan(hechas, 4);
  const n = v.reduce((a, x) => a + Number(x), 0), alto = n >= 1, nivel = alto ? 'alto' : 'bajo';
  return { titulo: `${puntos(n)} · Riesgo ${nivel}`, tag: `${puntos(n).split(' ')[0]} · ${nivel}`,
    desc: `Recurrencia en 6 meses con anticoagulación: ${alto ? 'alrededor del 19 %. Vigilar más de cerca y asegurar dosis y adherencia. No obliga por sí sola a cambiar de anticoagulante.' : '4,5 % o menos en el estudio original y 7,4 % en la validación conjunta.'}`,
    css: alto ? 'bad' : 'ok', informe: `Ottawa (recurrencia): ${puntos(n)} (riesgo ${nivel}).` };
}

const ESCALAS = [
  ['khorana', 'Khorana', khorana, 'primer'], ['cats-mica', 'CATS/MICA', cats, 'primer'], ['compass-cat', 'COMPASS-CAT', compass, 'primer'],
  ['hokusai', 'Hokusai', hokusai, 'sangrado'], ['ottawa', 'Ottawa', ottawa, 'recurrencia'],
];
function pintar() {
  const informe = [], resumen = { primer: [], sangrado: [], recurrencia: [] };
  for (const [id, nombre, calcular, apartado] of ESCALAS) {
    const r = calcular();
    $(id + '-box').className = 'resultbox' + (r.css ? ' ' + r.css : '');
    $(id + '-title').textContent = r.titulo || 'Pendiente';
    $(id + '-desc').textContent = r.desc;
    $(id + '-tag').textContent = r.tag || '';
    if (r.informe) { informe.push(r.informe); resumen[apartado].push(nombre + ': ' + r.tag); }
  }
  for (const [k, l] of Object.entries(resumen)) {
    $('oncoR-' + k).textContent = l.join(' / ') || 'Pendiente';
    $('preview-onco-' + k).textContent = l.join(' / ');
  }
  $('oncoReport').value = informe.join('\n');
  $('oncoCopy').disabled = !informe.length;
  $('oncoStatus').textContent = '';
}
$('cats-dd').addEventListener('input', pintar);
$('oncoCopy').addEventListener('click', async () => {
  const t = $('oncoReport');
  try {
    if (navigator.clipboard && isSecureContext) await navigator.clipboard.writeText(t.value);
    else { t.select(); if (!document.execCommand('copy')) throw Error('copy'); }
    $('oncoStatus').textContent = 'Resumen copiado.';
  } catch { t.focus(); t.select(); $('oncoStatus').textContent = 'Seleccione y copie el texto manualmente.'; }
});
$('oncoReset').addEventListener('click', () => {
  if (!confirm('¿Borrar las respuestas de la pestaña «Oncológicos»?')) return;
  document.querySelectorAll('#vistaOnco input[type="radio"]').forEach((i) => { i.checked = false; });
  $('cats-dd').value = ''; unidadInicial(); pintar();
  $('oncoStatus').textContent = 'Nueva valoración iniciada.';
});

// Pestañas. #oncologicos abre la segunda; un enlace a un apartado o escala (#khorana) abre su pestaña y lo despliega.
const VISTAS = { general: 'vistaGeneral', onco: 'vistaOnco' };
function mostrar(vista) {
  for (const [k, id] of Object.entries(VISTAS)) {
    $(id).hidden = k !== vista;
    $('tab-' + k).setAttribute('aria-selected', String(k === vista));
    $('tab-' + k).tabIndex = k === vista ? 0 : -1;
  }
  document.querySelectorAll('.hero [data-vista]').forEach((e) => { e.hidden = e.dataset.vista !== vista; });
}
function leerDireccion() {
  const h = location.hash.slice(1), destino = h ? $(h) : null;
  const enOnco = h === 'oncologicos' || !!destino?.closest('#vistaOnco');
  mostrar(enOnco ? 'onco' : 'general');
  if (enOnco && destino) {
    for (let d = destino.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    destino.scrollIntoView();
  }
}
function ir(vista) {
  history.replaceState(history.state, '', vista === 'onco' ? '#oncologicos' : location.pathname + location.search);
  dispatchEvent(new HashChangeEvent('hashchange')); // también avisa a la estrella de favoritos
}
for (const k of Object.keys(VISTAS)) {
  $('tab-' + k).addEventListener('click', () => ir(k));
  $('tab-' + k).addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); const otra = k === 'onco' ? 'general' : 'onco'; ir(otra); $('tab-' + otra).focus();
  });
}
document.querySelectorAll('#vistaOnco .navsteps a').forEach((a) => a.addEventListener('click', () => { const d = $(a.hash.slice(1)); if (d.matches('details')) d.open = true; }));
addEventListener('hashchange', leerDireccion);

// Quien llega desde Calculadoras vuelve a Calculadoras.
try {
  const o = new URL(document.referrer);
  if (o.origin === location.origin && o.pathname.endsWith('/calculadoras.html') && location.hash) {
    const b = document.querySelector('.pcNav a.pcBack'); b.textContent = '← Calculadoras y escalas'; b.href = 'calculadoras.html#/categoria/etev';
  }
} catch { /* sin página anterior */ }

leerDireccion(); pintar();
})();
