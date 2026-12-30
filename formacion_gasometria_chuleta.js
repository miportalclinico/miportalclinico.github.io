// Formación · Chuleta de gasometría: rellena las tablas de compensación, duplica la tarjeta (dos por A4) e imprime.
'use strict';
(function () {
  const G = window.GASOMETRIA;
  const fila = (rotulo, celdas) => '<tr><th scope="row">' + rotulo + '</th>' + celdas.map((v) => '<td>' + (typeof v === 'number' ? Math.round(v) : v) + '</td>').join('') + '</tr>';
  const met = [6, 8, 10, 12, 14, 16, 18, 20, 30, 34, 38], resp = [20, 25, 30, 50, 60, 70, 80, 90];
  document.getElementById('cMet').innerHTML = fila('HCO₃', met) + fila('pCO₂', met.map((h) => G.pco2Esperable(h).valor));
  document.getElementById('cResp').innerHTML = fila('pCO₂', resp) + fila('Aguda', resp.map((p) => G.hco3Esperable(p).aguda)) + fila('Crónica', resp.map((p) => G.hco3Esperable(p).cronica));
  const tarjeta = document.querySelector('.par');
  const copia = tarjeta.cloneNode(true);
  copia.classList.add('copia');
  copia.setAttribute('aria-hidden', 'true');
  copia.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
  tarjeta.after(copia);
  document.getElementById('imprimir').addEventListener('click', () => window.print());
})();
