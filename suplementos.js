/* Suplementos nutricionales orales · qué tipo elegir · cálculos (MI Portal Clínico)
   Sin acceso al DOM: lo usa suplementos_nutricionales.html y se puede probar desde Node.
   Solo tipos genéricos de fórmula (sin marcas). Aporte por envase orientativo.
   Fuentes: guías de uso racional del soporte nutricional (Extremadura 2019, ámbito hospitalario
   y ambulatorio); guía práctica de nutrición en el paciente de Medicina Interna (SEXMI);
   ESPEN: paciente polimórbido (Gomes 2018), geriatría (Volkert 2022), hepatopatía (Bischoff 2020),
   ERC (Fiaccadori 2021), cáncer (Muscaritoli 2021), diabetes y fórmulas específicas. */
(function (raiz) {
  'use strict';
  const fin = (x) => typeof x === 'number' && Number.isFinite(x);
  const R10 = (x) => Math.round(x / 10) * 10;

  /* Ingesta respecto a lo que necesita: fracción media del rango. */
  const INGESTA = {
    '75': { f: 0.85, txt: '≥75 % de lo que necesita' },
    '50': { f: 0.625, txt: '50–75 % de lo que necesita' },
    '25': { f: 0.375, txt: '25–50 % de lo que necesita' },
    '0': { f: 0.15, txt: '<25 % de lo que necesita' },
  };

  /* Aporte orientativo por envase de 200 ml (o equivalente en crema o pudin). */
  function aporteEnvase(hipercal, hiperprot) {
    if (hipercal && hiperprot) return { kcal: 300, prot: 18, txt: '≈300–400 kcal y 18–20 g de proteínas' };
    if (hipercal) return { kcal: 300, prot: 12, txt: '≈300 kcal y 11–12 g de proteínas' };
    if (hiperprot) return { kcal: 250, prot: 18, txt: '≈200–250 kcal y 18–20 g de proteínas' };
    return { kcal: 200, prot: 8, txt: '≈200 kcal y 7–9 g de proteínas' };
  }

  /**
   * @param {object} d
   *  deglucion: 'normal' | 'liquidos' (disfagia orofaríngea a líquidos) | 'soloLiquidos' (disfagia a sólidos) | 'no'
   *  intestino: boolean (funcionante)
   *  ingesta: clave de INGESTA
   *  dieta: boolean (medidas dietéticas ya probadas)
   *  tipo: 'calorica' | 'proteica' | 'mixta'
   *  peso, kcal, prot: números (kcal y prot opcionales: si faltan, 30 kcal/kg y 1,2 g/kg)
   *  pat: Set o array de: diabetes, ercSin, dialisis, cirrosis, encefalopatia, epoc, cancer, ulceras, volumen, malabsorcion, estrenimiento
   */
  function recomendar(d) {
    const pat = new Set(d.pat || []);
    const res = { avisos: [], formula: null, pauta: null, notas: [], indicacion: '', dieta: [], deficit: null };
    if (!d.deglucion || d.intestino == null || !d.ingesta) return null;
    if (!d.intestino) {
      res.indicacion = 'parenteral';
      res.titulo = 'Intestino no funcionante';
      res.avisos.push('Sin intestino funcionante no están indicados suplementos ni nutrición enteral: valorar nutrición parenteral con la unidad de nutrición.');
      return res;
    }
    if (d.deglucion === 'no') {
      res.indicacion = 'sonda';
      res.titulo = 'No puede tragar con seguridad';
      res.avisos.push('Si no puede tragar o el riesgo de aspiración es alto, está indicada la nutrición enteral por sonda (SNG si <4–6 semanas; gastrostomía si más).');
      return res;
    }

    // Necesidades y déficit.
    const peso = fin(d.peso) && d.peso > 0 ? d.peso : NaN;
    const kcal = fin(d.kcal) && d.kcal > 0 ? d.kcal : (fin(peso) ? 30 * peso : NaN);
    const prot = fin(d.prot) && d.prot > 0 ? d.prot : (fin(peso) ? 1.2 * peso : NaN);
    const f = INGESTA[d.ingesta].f;
    if (fin(kcal)) res.deficit = { kcal: R10(kcal * (1 - f)), prot: fin(prot) ? Math.round(prot * (1 - f)) : NaN, kcalNec: R10(kcal), protNec: fin(prot) ? Math.round(prot) : NaN, estimado: !(fin(d.kcal) && d.kcal > 0) };

    // Medidas dietéticas (siempre).
    if (d.tipo !== 'calorica') res.dieta.push('Más proteínas: empezar por el segundo plato; enriquecer leche con 2 cucharadas de leche en polvo por vaso, añadir queso, huevo o clara a purés y tortillas.');
    if (d.tipo !== 'proteica') res.dieta.push('Más energía: 5–6 tomas al día con media mañana y merienda completas; añadir aceite de oliva, nata, mantequilla, salsas, galletas o cacao.');
    if (d.deglucion === 'liquidos') res.dieta.push('Disfagia a líquidos: textura homogénea (purés espesos, pudines, cremas), líquidos espesados con espesante de goma (estable con la saliva) o agua gelificada; barbilla al pecho y tragar dos veces cada bocado; medicación triturada en el puré salvo cubierta entérica o liberación retardada.');

    if (d.deglucion === 'soloLiquidos') {
      res.indicacion = 'enteralOral';
      res.titulo = 'Nutrición enteral oral completa';
      res.avisos.push('Solo tolera líquidos: la dieta líquida no cubre necesidades, así que la fórmula pasa a ser la base de la alimentación (más de 1.000 kcal/día), repartida en las comidas.');
    } else if (d.ingesta === '75') {
      res.indicacion = 'dieta';
      res.titulo = 'Bastan las medidas dietéticas';
      res.avisos.push('Con ingesta ≥75 % de lo que necesita los suplementos no suelen estar indicados: medidas dietéticas y reevaluar peso e ingesta.');
      return res;
    } else if (!d.dieta) {
      res.indicacion = 'dietaPrimero';
      res.titulo = 'Primero medidas dietéticas';
      res.avisos.push('Antes de pautar suplementos hay que documentar la desnutrición (o su riesgo) y comprobar que las medidas dietéticas no bastan. Si la ingesta es muy baja o hay desnutrición grave, se pueden iniciar a la vez.');
    } else {
      res.indicacion = 'suplementos';
      res.titulo = 'Suplemento oral indicado';
    }

    // Fórmula.
    let base = 'polimérica';
    let especial = '';
    let hipercal = d.tipo !== 'proteica';
    let hiperprot = d.tipo !== 'calorica';
    let fibra = true;
    if (pat.has('ulceras')) { hiperprot = true; res.notas.push('Úlceras por presión: hiperproteica; existen fórmulas enriquecidas en arginina, zinc y vitamina C para la cicatrización.'); }
    if (pat.has('cancer')) { hipercal = true; hiperprot = true; res.notas.push('Cáncer: hipercalórica e hiperproteica; en caquexia o pérdida de peso con quimioterapia se puede usar una enriquecida en omega-3 (EPA).'); }
    if (pat.has('volumen')) { hipercal = true; res.notas.push('Restricción de líquidos: fórmula concentrada (1,5–2,4 kcal/ml) en envases pequeños; contar su agua (≈70–80 % del volumen) en el balance.'); }
    if (pat.has('epoc')) { hipercal = true; res.notas.push('EPOC o insuficiencia respiratoria: hipercalórica en tomas pequeñas y frecuentes para evitar disnea y saciedad; las fórmulas específicas ricas en grasa no aportan ventajas claras.'); }
    if (pat.has('diabetes')) { especial = 'específica para diabetes (hidratos de carbono de absorción lenta, más grasa monoinsaturada y fibra soluble)'; res.notas.push('Diabetes o hiperglucemia: fórmula específica para diabetes; vigilar glucemias y ajustar el tratamiento.'); }
    if (pat.has('dialisis')) { especial = 'específica para diálisis (hipercalórica e hiperproteica, baja en potasio, fósforo y volumen)'; hipercal = true; hiperprot = true; res.notas.push('Diálisis: necesita más proteínas (1,0–1,2 g/kg); fórmula para diálisis o estándar hiperproteica concentrada.'); }
    else if (pat.has('ercSin')) {
      if (d.tipo === 'calorica' && !pat.has('ulceras') && !pat.has('cancer')) { especial = 'específica para ERC sin diálisis (hipercalórica, baja en proteínas y electrolitos)'; hiperprot = false; hipercal = true; res.notas.push('ERC sin diálisis y sin hipercatabolismo: fórmula renal prediálisis, baja en proteínas, potasio y fósforo.'); }
      else res.notas.push('ERC sin diálisis con hipercatabolismo (infección, úlceras, cirugía): fórmula estándar; vigilar urea, potasio y fósforo.');
    }
    if (pat.has('encefalopatia')) { especial = especial || 'enriquecida en aminoácidos ramificados'; res.notas.push('Encefalopatía hepática: no restringir proteínas; si no tolera la proteína estándar, fórmula enriquecida en aminoácidos ramificados.'); }
    else if (pat.has('cirrosis')) res.notas.push('Cirrosis: fórmula estándar hipercalórica, baja en sodio si hay ascitis; añadir una toma nocturna (resopón) para acortar el ayuno.');
    if (pat.has('malabsorcion')) { base = 'oligomérica (peptídica)'; fibra = false; res.notas.push('Función digestiva muy alterada (pancreatitis, intestino corto, Crohn activo): fórmula oligomérica o peptídica, sin fibra al inicio.'); }
    if (pat.has('estrenimiento') && !pat.has('malabsorcion')) res.notas.push('Estreñimiento o uso prolongado: con fibra (mezcla soluble e insoluble).');
    if (d.deglucion === 'liquidos') res.notas.push('Disfagia a líquidos: suplemento en textura crema o pudin, o espesar el líquido hasta la textura indicada.');

    const partes = [base];
    partes.push(hipercal ? 'hipercalórica' : 'normocalórica');
    partes.push(hiperprot ? 'hiperproteica' : 'normoproteica');
    partes.push(fibra ? 'con fibra' : 'sin fibra');
    res.formula = { texto: 'Fórmula ' + partes.join(', ') + (especial ? '; ' + especial : ''), hipercal, hiperprot, fibra, especial, base, envase: aporteEnvase(hipercal, hiperprot) };
    if (d.deglucion === 'liquidos') res.formula.texto += '; textura crema o pudin';

    // Pauta.
    const env = res.formula.envase;
    if (res.indicacion === 'enteralOral') {
      const n = fin(kcal) ? Math.ceil(kcal / env.kcal) : null;
      res.pauta = { envases: n, texto: n ? n + ' envases al día repartidos en desayuno, media mañana, comida, merienda y cena (≈' + R10(n * env.kcal) + ' kcal y ' + n * env.prot + ' g de proteínas)' : 'Cubrir todas las necesidades con la fórmula, repartida en 5–6 tomas' };
    } else {
      let n = 2;
      if (res.deficit) n = Math.min(2, Math.max(1, Math.round(res.deficit.kcal / env.kcal)));
      const cuando = n === 1 ? 'a media mañana (al menos 2,5 h antes de la comida) o al acostarse' : 'a media mañana (al menos 2,5 h antes de la comida) y al acostarse';
      res.pauta = { envases: n, texto: n + (n === 1 ? ' envase' : ' envases') + ' al día, ' + cuando + ', fuera de las comidas para no quitar apetito (≈' + n * env.kcal + ' kcal y ' + n * env.prot + ' g de proteínas)' };
      if (res.deficit && res.deficit.kcal > 1.25 * 2 * env.kcal) res.avisos.push('El déficit estimado (' + fmt(res.deficit.kcal) + ' kcal) es mayor que lo que aportan 2 envases. Más de 2 al día suele quitar apetito: si en 5–7 días no mejora la ingesta, valorar nutrición enteral (completa por boca si tolera líquidos, o por sonda).');
    }
    return res;
  }

  function fmt(n, dec = 0) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }

  const API = { INGESTA, aporteEnvase, recomendar, fmt };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else raiz.Suplementos = API;
})(typeof window !== 'undefined' ? window : globalThis);
