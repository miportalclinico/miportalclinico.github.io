// Formación · Chuleta de ECG: dibuja los esquemas con el mismo motor del lector y duplica la tarjeta.
'use strict';
(function () {
  const M = window.ECG_MOTOR;
  const NS = 'http://www.w3.org/2000/svg';

  function rejilla(w, h) {
    let d = '';
    for (let x = 0; x <= w + 0.01; x += 1) d += '<path d="M' + x + ' 0V' + h + '" class="' + (Math.round(x) % 5 ? 'gMen' : 'gMay') + '"/>';
    for (let y = 0; y <= h + 0.01; y += 1) d += '<path d="M0 ' + y + 'H' + w + '" class="' + (Math.round(y) % 5 ? 'gMen' : 'gMay') + '"/>';
    return d;
  }

  /** Un latido de II con PR, QRS y QT señalados (escala real ×1,5 para que se lea). */
  function latido() {
    const caso = { ritmo: 'sinusal', fc: 60, pr: 0.16, qrs: 0.09, qt: 0.38, eje: 55 };
    const s = M.crearSenal(caso);
    const tQ = M.latidos(caso).q[1].t;
    const t0 = tQ - 0.32, t1 = tQ + 0.62, W = (t1 - t0) * 25, H = 23, base = 15;
    const x = (t) => (t - t0) * 25;
    let d = '';
    for (let t = t0; t <= t1; t += 0.004) d += (d ? 'L' : 'M') + x(t).toFixed(2) + ' ' + (base - s('II', t) * 10).toFixed(2);
    const ini = tQ - 0.045, pIni = tQ - 0.16 - 0.05, tFin = ini + 0.38;
    const tramo = (a, b, y, txt) => '<path class="cota" d="M' + x(a) + ' ' + y + 'H' + x(b) + 'M' + x(a) + ' ' + (y - 1) + 'v2M' + x(b) + ' ' + (y - 1) + 'v2"/><text x="' + ((x(a) + x(b)) / 2) + '" y="' + (y - 1.4) + '" class="cotaTxt">' + txt + '</text>';
    return '<svg viewBox="0 0 ' + W.toFixed(1) + ' ' + H + '" class="mini latidoSvg" role="img" aria-label="Latido con PR, QRS y QT señalados">' + rejilla(W, H) +
      '<path class="traza" d="' + d + '"/>' + tramo(pIni, ini, 19.5, 'PR') + tramo(ini, ini + 0.09, 3, 'QRS') + tramo(ini, tFin, 21.6, 'QT') + '</svg>';
  }

  /** Regla de la frecuencia: 300 entre cuadros grandes. */
  function regla() {
    const W = 33, H = 13, marcas = [[5, '300'], [10, '150'], [15, '100'], [20, '75'], [25, '60'], [30, '50']];
    let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="mini" role="img" aria-label="Frecuencia según los cuadros grandes entre dos R">' + rejilla(W, H);
    h += '<path class="traza" d="M0 10H1.2L1.8 2.5L2.4 10.8L3 10H' + W + '"/>';
    for (const [mm, t] of marcas) h += '<path class="cota" d="M' + (mm + 1.8) + ' 7.6v3"/><text x="' + (mm + 1.8) + '" y="6.4" class="cotaTxt">' + t + '</text>';
    return h + '</svg>';
  }

  const tarjeta = document.querySelector('.par');
  tarjeta.querySelector('[data-dibujo="latido"]').innerHTML = latido();
  tarjeta.querySelector('[data-dibujo="regla"]').innerHTML = regla();
  const copia = tarjeta.cloneNode(true);
  copia.classList.add('copia');
  copia.setAttribute('aria-hidden', 'true');
  tarjeta.after(copia);
  document.getElementById('imprimir').addEventListener('click', () => window.print());
})();
