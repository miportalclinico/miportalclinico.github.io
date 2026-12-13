// Formación · Chuleta de hemograma: duplica la tarjeta (dos por A4) y abre la impresión.
'use strict';
(function () {
  const tarjeta = document.querySelector('.par');
  const copia = tarjeta.cloneNode(true);
  copia.classList.add('copia');
  copia.setAttribute('aria-hidden', 'true');
  tarjeta.after(copia);
  document.getElementById('imprimir').addEventListener('click', () => window.print());
})();
