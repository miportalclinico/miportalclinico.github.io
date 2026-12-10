// Formación · ECG: generador de trazados de 12 derivaciones con fines docentes.
// Los trazados NO son de pacientes: se calculan a partir de unos pocos parámetros
// (frecuencia, ritmo, intervalos, eje, voltajes, ST y T) proyectando los vectores
// cardiacos sobre los ejes de cada derivación.
'use strict';
(function (global) {
  const rad = (g) => g * Math.PI / 180;
  // Las precordiales están más cerca del corazón: más voltaje que las de los miembros.
  const precordial = (phi) => [1.7 * Math.cos(rad(phi)), 0.25, 1.7 * Math.sin(rad(phi))];
  // x = izquierda, y = inferior, z = anterior
  const DERIVACIONES = {
    I: [1, 0, 0], II: [0.5, 0.866, 0], III: [-0.5, 0.866, 0],
    aVR: [-0.866, -0.5, 0], aVL: [0.866, -0.5, 0], aVF: [0, 1, 0],
    V1: precordial(118), V2: precordial(97), V3: precordial(80), V4: precordial(62), V5: precordial(36), V6: precordial(10),
  };
  const ORDEN = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
  const DURACION = 10; // s

  const g = (t, mu, s) => { const d = (t - mu) / s; return d > 6 || d < -6 ? 0 : Math.exp(-0.5 * d * d); };
  const ag = (t, mu, s1, s2) => g(t, mu, t < mu ? s1 : s2);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const esc = (v, k) => [v[0] * k, v[1] * k, v[2] * k];

  function azar(semilla) { let s = semilla >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  /** Latidos del caso: QRS (tiempo del centro del QRS) y ondas P (con o sin QRS). */
  function latidos(c) {
    const q = [], p = [];
    const t0 = 0.45;
    const rnd = azar(c.semilla || 7);
    if (c.ritmo === 'sinusal' || c.ritmo === 'mp') {
      const rr = 60 / c.fc;
      for (let t = t0; t < DURACION - 0.1; t += rr) { q.push({ t, pr: c.ritmo === 'mp' ? null : c.pr }); if (c.ritmo !== 'mp') p.push(t - c.pr); }
    } else if (c.ritmo === 'fa') {
      for (let t = t0; t < DURACION - 0.1; t += c.rrMin + rnd() * (c.rrMax - c.rrMin)) q.push({ t, pr: null });
    } else if (c.ritmo === 'flutter') {
      const rr = 60 / c.fc;
      for (let t = t0; t < DURACION - 0.1; t += rr) q.push({ t, pr: null });
    } else if (c.ritmo === 'wenckebach') {
      const pp = 60 / c.fa;
      let i = 0;
      for (let tp = 0.2; tp < DURACION - 0.3; tp += pp, i++) {
        p.push(tp);
        const k = i % c.ciclo.length;
        if (c.ciclo[k] !== null) q.push({ t: tp + c.ciclo[k], pr: c.ciclo[k] });
      }
    } else if (c.ritmo === 'bav3') {
      for (let tp = 0.15; tp < DURACION - 0.1; tp += 60 / c.fa) p.push(tp);
      for (let t = t0 + 0.35; t < DURACION - 0.1; t += 60 / c.fc) q.push({ t, pr: null });
    }
    return { q, p };
  }

  /** Componentes vectoriales del QRS, ST y T de un caso (relativos al centro del QRS). */
  function componentes(c) {
    const w = c.qrs / 0.09;
    const A = c.ampR || 1.3;
    const eje = rad(c.eje == null ? 50 : c.eje);
    const R = [A * Math.cos(eje), A * Math.sin(eje), c.zR == null ? -0.45 : c.zR];
    let qrs = [
      { t: -0.022, s: 0.008, v: [-0.22, 0.04, 0.32] },
      { t: 0, s: 0.0115, v: R },
      { t: 0.022, s: 0.009, v: [-0.22, -0.3, -0.28] },
    ];
    if (c.bloqueo === 'brd') {
      qrs = [
        { t: -0.04, s: 0.008, v: [-0.22, 0.04, 0.32] },
        { t: -0.018, s: 0.0115, v: R },
        { t: 0.018, s: 0.012, v: [-0.22, -0.05, 0.35] },
        { t: 0.042, s: 0.011, v: [-0.4, 0.05, 0.75] },
      ];
    } else if (c.bloqueo === 'bri') {
      qrs = [
        { t: -0.03, s: 0.022, v: [A * 0.75 * Math.cos(eje), A * 0.75 * Math.sin(eje), -1.1] },
        { t: 0.03, s: 0.022, v: [A * 0.85 * Math.cos(eje), A * 0.85 * Math.sin(eje), -1.0] },
      ];
    } else if (c.bloqueo === 'escape') {
      qrs = [
        { t: -0.03, s: 0.024, v: [A * 0.6 * Math.cos(eje), A * 0.6 * Math.sin(eje), -0.9] },
        { t: 0.035, s: 0.024, v: [A * 0.7 * Math.cos(eje), A * 0.7 * Math.sin(eje), -0.8] },
      ];
    }
    if (c.bloqueo !== 'brd' && c.bloqueo !== 'bri' && c.bloqueo !== 'escape' && w !== 1) qrs = qrs.map((k) => ({ t: k.t * w, s: k.s * w, v: k.v }));
    if (c.delta) qrs.unshift({ t: -0.045, s: 0.017, v: esc(R, 0.42) });
    const inicio = -0.045 * w - (c.delta ? 0.035 : 0);
    const fin = 0.045 * w;
    const tPico = inicio + c.qt - 0.075;
    const T = {
      t: tPico, s1: c.hiperK ? 0.03 : 0.055, s2: c.hiperK ? 0.026 : 0.032,
      v: c.T || [0.2, 0.2, 0.14],
    };
    return { qrs, T, st: c.st || null, fin, inicio, P: c.P || [0.08, 0.12, 0.03] };
  }

  /** Voltaje (mV) de una derivación en el instante t. */
  function crearSenal(c) {
    const { q, p } = latidos(c);
    const k = componentes(c);
    const lineaBase = (t) => {
      if (c.ritmo === 'fa') {
        const a = 0.032 * (Math.sin(2 * Math.PI * 5.7 * t) + 0.7 * Math.sin(2 * Math.PI * 7.3 * t + 1) + 0.5 * Math.sin(2 * Math.PI * 9.1 * t + 2));
        return esc([0.25, 0.45, 0.85], a);
      }
      if (c.ritmo === 'flutter') {
        const f = (t / 0.2) % 1;
        const onda = f < 0.72 ? -(f / 0.72) : -(1 - (f - 0.72) / 0.28);
        return esc([0, 1, 0.35], 0.22 * (onda + 0.5));
      }
      return null;
    };
    return function (der, t) {
      const L = DERIVACIONES[der];
      let v = 0;
      for (const tp of p) { const d = t - tp; if (d > -0.12 && d < 0.12) v += g(d, 0, 0.022) * dot(L, k.P) * (c.pAmp == null ? 1 : c.pAmp); }
      for (const b of q) {
        const d = t - b.t;
        if (d < -0.25 || d > 0.75) continue;
        for (const comp of k.qrs) v += g(d, comp.t, comp.s) * dot(L, comp.v);
        if (c.ritmo === 'mp') v += g(d, k.inicio - 0.012, 0.0018) * dot(L, [0.4, 0.6, 0.9]) * 1.6;
        v += ag(d, k.T.t, k.T.s1, k.T.s2) * dot(L, k.T.v) * (c.tAmp || 1);
        if (k.st) {
          const sube = 1 / (1 + Math.exp(-(d - k.fin + 0.005) / 0.006));
          const forma = d < k.T.t ? sube : g(d, k.T.t, 0.05);
          v += forma * dot(L, k.st);
        }
      }
      const b = lineaBase(t);
      if (b) v += dot(L, b);
      return v;
    };
  }

  /** Medidas del trazado generado (las mismas que haría el alumno). */
  function medir(c) {
    const s = crearSenal(c);
    const { q } = latidos(c);
    const b = q[1] || q[0];
    const area = (der) => { let a = 0; for (let t = b.t - 0.09; t <= b.t + 0.09; t += 0.002) a += s(der, t); return a; };
    const extremo = (der, signo) => { let m = 0; for (let t = b.t - 0.09; t <= b.t + 0.09; t += 0.002) m = Math.max(m, signo * s(der, t)); return m; };
    const I = area('I'), aVF = area('aVF');
    const eje = I >= 0 ? (aVF >= 0 ? 'normal' : 'izquierdo') : (aVF >= 0 ? 'derecho' : 'indeterminado');
    const sV = Math.max(extremo('V1', -1), extremo('V2', -1)) * 10;
    const rV = Math.max(extremo('V5', 1), extremo('V6', 1)) * 10;
    const rAVL = extremo('aVL', 1) * 10;
    const rrs = q.slice(1).map((x, i) => x.t - q[i].t);
    const rr = rrs.reduce((a, x) => a + x, 0) / rrs.length;
    return {
      nQRS: q.length, fc: Math.round(q.length * 6), fcMedia: Math.round(60 / rr), rr,
      eje, I, aVF, sV, rV, rAVL, sokolow: sV + rV,
      hvi: sV + rV >= 35 || rAVL >= 12,
      qtc: c.qt / Math.sqrt(rr),
    };
  }

  /** SVG del ECG: 3 filas × 4 columnas de 2,5 s y tira de ritmo de II de 10 s. 25 mm/s, 10 mm/mV. */
  function dibujar(c, titulo) {
    const s = crearSenal(c);
    const ML = 12, CW = 62.5, RH = 34, TOP = 3;
    const W = ML + 4 * CW + 4, H = TOP + 4 * RH + 4;
    const linea = (der, t0, t1, x0, y0) => {
      let d = '';
      for (let t = t0; t <= t1 + 1e-9; t += 0.004) {
        const x = x0 + (t - t0) * 25, y = y0 - s(der, t) * 10;
        d += (d ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
      }
      return '<path d="' + d + '"/>';
    };
    const cal = (y0) => '<path class="cal" d="M2 ' + y0 + 'h2v-10h5v10h2"/>';
    let trazos = '', rotulos = '';
    ORDEN.forEach((fila, r) => {
      const y0 = TOP + RH * r + RH * 0.62;
      trazos += cal(y0);
      fila.forEach((der, k) => {
        const x0 = ML + CW * k;
        trazos += linea(der, k * 2.5, (k + 1) * 2.5, x0, y0);
        if (k) trazos += '<path class="sep" d="M' + x0 + ' ' + (y0 - 4) + 'v8"/>';
        rotulos += '<text x="' + (x0 + 1.5) + '" y="' + (TOP + RH * r + 5) + '">' + der + '</text>';
      });
    });
    const y4 = TOP + RH * 3 + RH * 0.6;
    trazos += cal(y4) + linea('II', 0, DURACION, ML, y4);
    rotulos += '<text x="' + (ML + 1.5) + '" y="' + (TOP + RH * 3 + 5) + '">II</text>';
    return '<svg class="ecgSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (titulo || 'Electrocardiograma de 12 derivaciones') + '">' +
      '<defs><pattern id="ecgMenor" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0V1H0" fill="none" stroke="#f3c4cb" stroke-width="0.08"/></pattern>' +
      '<pattern id="ecgMayor" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="url(#ecgMenor)"/><path d="M5 0V5H0" fill="none" stroke="#e48d9b" stroke-width="0.2"/></pattern></defs>' +
      '<rect class="papel" width="' + W + '" height="' + H + '" fill="#fff8f8"/><rect width="' + W + '" height="' + H + '" fill="url(#ecgMayor)"/>' +
      '<g class="trazo" fill="none" stroke="#151515" stroke-width="0.3" stroke-linejoin="round" stroke-linecap="round">' + trazos + '</g>' +
      '<g class="rotulo" font-size="3.2" font-weight="700" fill="#151515" font-family="system-ui,Arial,sans-serif">' + rotulos + '</g></svg>';
  }

  global.ECG_MOTOR = { DERIVACIONES, latidos, crearSenal, medir, dibujar };
})(typeof window !== 'undefined' ? window : globalThis);
