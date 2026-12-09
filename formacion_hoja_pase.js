// Hoja de pase de planta (Formación).
// Lo que se escribe solo vive en esta pestaña: no se guarda en el navegador ni se envía.
'use strict';
(function () {
  const datos = Object.create(null); // clave de campo → texto
  const estado = { formato: 'tabla', porHoja: 6, hojas: 1 };
  const cont = document.getElementById('hojas');

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const campo = (clave, etiqueta, clase) =>
    '<span class="campo' + (clase ? ' ' + clase : '') + '" contenteditable="true" role="textbox" aria-multiline="true" data-clave="' + clave + '" aria-label="' + esc(etiqueta) + '"></span>';
  const linea = (clave, etiqueta, rotulo) =>
    '<span class="linea"><span class="rotulo">' + rotulo + '</span>' + campo(clave, etiqueta, 'enLinea') + '</span>';
  const tareas = (p, n) => {
    let h = '<span class="tareas">';
    for (let i = 1; i <= n; i++) h += '<span class="tarea"><span class="casilla" aria-hidden="true"></span>' + campo(p + '.plan' + i, 'Paciente ' + p.slice(1) + ', tarea ' + i, 'enLinea') + '</span>';
    return h + '</span>';
  };

  function cabecera(s) {
    const k = 'h' + s;
    return '<div class="hojaCab"><strong class="hojaTit">Pase de planta</strong>' +
      linea(k + '.fecha', 'Fecha', 'Fecha') + linea(k + '.unidad', 'Planta o unidad', 'Planta') +
      linea(k + '.residente', 'Residente o alumno', 'Residente / alumno') + linea(k + '.adjunto', 'Adjunto', 'Adjunto') + '</div>';
  }

  function paciente(p) {
    const n = p.slice(1);
    return linea(p + '.nombre', 'Paciente ' + n + ', nombre', 'Nombre') +
      '<span class="dos">' + linea(p + '.edad', 'Paciente ' + n + ', edad', 'Edad') + linea(p + '.ingreso', 'Paciente ' + n + ', día de ingreso', 'Ingreso') + '</span>' +
      linea(p + '.alergias', 'Paciente ' + n + ', alergias', 'Alergias');
  }

  function hojaTabla(s, desde) {
    let h = '<section class="hoja tabla n' + estado.porHoja + '" aria-label="Hoja ' + (s + 1) + '">' + cabecera(s) +
      '<table><colgroup><col class="cHab"><col class="cPac"><col class="cAnt"><col class="cPro"><col class="cPru"><col class="cPlan"></colgroup>' +
      '<thead><tr><th scope="col">Hab.</th><th scope="col">Paciente</th><th scope="col">Antecedentes</th><th scope="col">Problemas actuales</th><th scope="col">Pruebas complementarias</th><th scope="col">Plan y tareas</th></tr></thead><tbody>';
    for (let i = 0; i < estado.porHoja; i++) {
      const p = 'p' + (desde + i + 1);
      const n = desde + i + 1;
      h += '<tr><td>' + campo(p + '.hab', 'Paciente ' + n + ', habitación', 'hab') + '</td><td>' + paciente(p) + '</td>' +
        '<td>' + campo(p + '.antecedentes', 'Paciente ' + n + ', antecedentes') + '</td>' +
        '<td>' + campo(p + '.problemas', 'Paciente ' + n + ', problemas actuales') + '</td>' +
        '<td>' + campo(p + '.pruebas', 'Paciente ' + n + ', pruebas complementarias') + '</td>' +
        '<td>' + tareas(p, estado.porHoja === 6 ? 4 : 3) + '</td></tr>';
    }
    return h + '</tbody></table></section>';
  }

  function hojaFichas(s, desde) {
    let h = '<section class="hoja fichas" aria-label="Hoja ' + (s + 1) + '">' + cabecera(s);
    for (let i = 0; i < 2; i++) {
      const p = 'p' + (desde + i + 1);
      const n = desde + i + 1;
      h += '<article class="ficha"><div class="fichaCab">' + linea(p + '.hab', 'Paciente ' + n + ', habitación', 'Hab.') + paciente(p) + '</div>' +
        '<div class="fichaCuerpo">' +
        '<div><h3>Antecedentes</h3>' + campo(p + '.antecedentes', 'Paciente ' + n + ', antecedentes') + '</div>' +
        '<div><h3>Problemas actuales</h3>' + campo(p + '.problemas', 'Paciente ' + n + ', problemas actuales') + '</div>' +
        '<div><h3>Pruebas complementarias</h3>' + campo(p + '.pruebas', 'Paciente ' + n + ', pruebas complementarias') + '</div>' +
        '<div><h3>Plan y tareas</h3>' + tareas(p, 6) + '</div></div></article>';
    }
    return h + '</section>';
  }

  function pintar() {
    const porHoja = estado.formato === 'tabla' ? estado.porHoja : 2;
    let h = '';
    for (let s = 0; s < estado.hojas; s++) h += estado.formato === 'tabla' ? hojaTabla(s, s * porHoja) : hojaFichas(s, s * porHoja);
    cont.innerHTML = h;
    cont.querySelectorAll('.campo').forEach((c) => { const t = datos[c.dataset.clave]; if (t) c.textContent = t; });
    document.getElementById('grupoPorHoja').hidden = estado.formato !== 'tabla';
    document.querySelectorAll('[data-opcion]').forEach((b) => {
      const [k, v] = b.dataset.opcion.split(':');
      b.setAttribute('aria-pressed', String(String(estado[k]) === v));
    });
  }

  cont.addEventListener('input', (e) => {
    const c = e.target.closest('.campo');
    if (c) datos[c.dataset.clave] = c.innerText.replace(/\n$/, '');
  });
  // Pegar solo texto (sin formato ni imágenes).
  cont.addEventListener('paste', (e) => {
    if (!e.target.closest('.campo')) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });

  document.querySelectorAll('[data-opcion]').forEach((b) => b.addEventListener('click', () => {
    const [k, v] = b.dataset.opcion.split(':');
    estado[k] = k === 'formato' ? v : Number(v);
    pintar();
  }));

  function imprimir(enBlanco) {
    document.body.classList.toggle('enBlanco', enBlanco);
    window.print();
  }
  window.addEventListener('afterprint', () => document.body.classList.remove('enBlanco'));
  document.getElementById('imprimirBlanco').addEventListener('click', () => imprimir(true));
  document.getElementById('imprimirEscrito').addEventListener('click', () => imprimir(false));
  document.getElementById('vaciar').addEventListener('click', () => {
    for (const k of Object.keys(datos)) delete datos[k];
    pintar();
  });

  pintar();
})();
