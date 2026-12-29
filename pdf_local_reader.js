/* Editor de analíticas · lector PDF.js 6.5.438 (Mozilla, licencia Apache 2.0).
 * Dependencias integradas exclusivamente en ./vendor/pdfjs/. Ningún envío de
 * documentos, texto ni resultados. Sin OCR. No almacenar en almacenamiento persistente.
 */
'use strict';
(function (global) {
  const MAX_SIZE = 20 * 1024 * 1024;
  const MAX_PAGES = 80;
  const MAX_TEXT = 350000;
  // PDF.js está empaquetado como scripts clásicos para funcionar también en file://.
  // El manejador de mensajes está cargado localmente (sin Worker de módulo).

  // Load this file BEFORE either PDF.js script. The bundled worker accesses
  // Iterator during evaluation; several other APIs are absent on older Chromium.
  // Only add missing methods; keep native implementations whenever available.
  function install(target, key, value) {
    if (typeof target[key] !== 'function') {
      Object.defineProperty(target, key, {value, configurable: true, writable: true});
    }
  }
  install(Promise, 'withResolvers', function () {
    let resolve, reject;
    const promise = new this((res, rej) => { resolve = res; reject = rej; });
    return {promise, resolve, reject};
  });
  install(Promise, 'try', function (fn, ...args) {
    return new this(resolve => resolve(fn(...args)));
  });
  install(Map.prototype, 'getOrInsert', function (key, value) {
    if (!this.has(key)) this.set(key, value);
    return this.get(key);
  });
  install(Map.prototype, 'getOrInsertComputed', function (key, callback) {
    if (!this.has(key)) this.set(key, callback(key));
    return this.get(key);
  });
  install(Math, 'sumPrecise', values => { let sum = 0; for (const n of values) sum += n; return sum; });
  install(Uint8Array.prototype, 'toHex', function () {
    let out = '';
    for (const n of this) out += n.toString(16).padStart(2, '0');
    return out;
  });
  install(Uint8Array, 'fromBase64', function (s) {
    return Uint8Array.from(atob(s), c => c.charCodeAt(0));
  });
  install(Uint8Array.prototype, 'toBase64', function () {
    let raw = '';
    for (const n of this) raw += String.fromCharCode(n);
    return btoa(raw);
  });
  install(URL, 'parse', function (value, base) {
    try { return base === undefined ? new URL(value) : new URL(value, base); }
    catch (_) { return null; }
  });
  if (typeof global.Iterator !== 'function') {
    const IteratorCompat = function () { throw new TypeError('Iterator no es construible'); };
    IteratorCompat.prototype = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
    install(global, 'Iterator', IteratorCompat);
  }
  const iter = global.Iterator.prototype;
  install(iter, 'join', function (separator) { return Array.from(this).join(separator); });
  install(iter, 'toArray', function () { return Array.from(this); });
  install(iter, 'find', function (fn) {
    let i = 0; for (const v of this) if (fn(v, i++)) return v;
  });
  install(iter, 'some', function (fn) {
    let i = 0; for (const v of this) if (fn(v, i++)) return true;
    return false;
  });
  install(iter, 'filter', function* (fn) {
    let i = 0; for (const v of this) if (fn(v, i++)) yield v;
  });

  // Read bytes locally, never upload; FileReader is a compatibility path only
  // for browsers without Blob.arrayBuffer(), not a way around access policies.
  async function readBytes(file) {
    if (!file) throw Error('No se ha seleccionado ningún archivo.');
    if (file.size > MAX_SIZE) throw Error('Archivo demasiado grande (máximo 20 MB).');
    try {
      if (typeof file.arrayBuffer === 'function') return await file.arrayBuffer();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || Error('Lectura fallida'));
        reader.onabort = () => reject(Error('Lectura cancelada'));
        reader.readAsArrayBuffer(file);
      });
    } catch (err) {
      const failure = Error('El navegador no ha permitido leer el archivo local. Si es una restricción del equipo, consulta a Informática del SES. Puedes pegar texto previamente anonimizado si está permitido.');
      failure.name = 'LocalFileReadError';
      throw failure;
    }
  }

  function errorMessage(err) {
    if (err && err.name === 'LocalFileReadError') return err.message;
    if (err && err.name === 'PdfEngineUnavailable') return err.message;
    if (err && (err.name === 'TypeError' || err.name === 'ReferenceError' || err.name === 'SyntaxError')) return 'El motor PDF local no es compatible con este navegador o no ha podido iniciarse. Actualiza la página; si persiste, consulta a Informática del SES.';
    if (err && /^(?:PDF demasiado|Archivo demasiado|No se ha seleccionado|El archivo no tiene|Número de páginas|El texto extraído|La página \d+|No se ha podido reconstruir|PDF protegido|Solo admite|Analítica no procesable)/.test(err.message || '')) return err.message;
    return 'No se pudo procesar el archivo local. Comprueba que es un PDF con texto seleccionable o un TXT válido.';
  }

  // PDF.js (unos 3 MB) solo se carga la primera vez que se abre un PDF, no al
  // abrir la página. Mismo origen y scripts clásicos: válido con la CSP
  // (script-src 'self') y sin conexión (sw.js guarda ambos archivos).
  const PDFJS_FILES = ['pdf.worker.compat.js', 'pdf.compat.js'];
  let loadingPdfJs = null;
  function engineReady() {
    return !!(global.pdfjsLib?.getDocument && global.pdfjsWorker?.WorkerMessageHandler);
  }
  function engineError() {
    const error = Error('No se ha cargado el motor PDF local. Actualiza la página; si persiste, puede haber una incompatibilidad o restricción del navegador.');
    error.name = 'PdfEngineUnavailable';
    return error;
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const doc = global.document;
      const s = doc.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(engineError());
      (doc.head || doc.documentElement).appendChild(s);
    });
  }
  function getPdfJs() {
    if (engineReady()) return Promise.resolve(global.pdfjsLib);
    if (typeof global.document?.createElement !== 'function') return Promise.reject(engineError());
    if (!loadingPdfJs) {
      // El trabajador va antes que la biblioteca, como en la carga original.
      loadingPdfJs = PDFJS_FILES.reduce((p, f) => p.then(() => loadScript(f)), Promise.resolve())
        .then(() => { if (!engineReady()) throw engineError(); return global.pdfjsLib; })
        .catch(err => { loadingPdfJs = null; throw err; });
    }
    return loadingPdfJs;
  }

  // PDF text items expose their PDF-page coordinates. Reconstruct by baseline,
  // not by raw stream order; value, unit and reference intervals stay in the same row.
  function isAdministrativeLine(line) {
    return /^(?:SERVICIO EXTREMEÑO DE SALUD|(?:SE\s+)?Sexo\s*:|CIP\s*:|Tlf\s*:|Poblaci[oó]n\s*:|F\.Ingr\.?\s*:|Fecha Solicitud\s*:|N[º°o]\.? de petici[oó]n\s*:|Solicitante\s*:|Diagnostico\s*:|Observaciones\s*:|Categ\. prof\s*:|Centro solicitante\s*:|F\. Firma\s*:|Validado por\s*:|HEMATOLOG[IÍ]A$|HEMATIMETR[IÍ]A$|v\d+[.,]\d+\s*$)/i.test(line);
  }
  function normalizePdfRow(line) {
    const v = line.trim();
    if (isAdministrativeLine(v)) return '';
    // Some SES PDFs draw the heading twice with overlapping text objects.
    if (v.length >= 12 && v.length % 2 === 0 && v.slice(0, v.length/2) === v.slice(v.length/2))
      return isAdministrativeLine(v.slice(0, v.length/2)) ? '' : v.slice(0, v.length/2);
    return v;
  }

  function reconstructRows(items, administrative = false) {
    const parts = [];
    for (const t of items) {
      if (typeof t.str !== 'string' || !t.str.trim()) continue;
      const x = Number(t.transform?.[4]);
      const y = Number(t.transform?.[5]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      parts.push({x, y, width: Number(t.width) || 0,
        text: t.str.replace(/[\u00a0\u2007\u202f]/g, ' ').trim()});
    }
    // Rather than rounding to a fixed line grid, place fragments with close
    // baselines together. This also handles partly-overlapping line positions.
    parts.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    for (const p of parts) {
      let r = lines[lines.length - 1];
      if (!r || Math.abs(p.y - r.y) > 3.6) {
        r = {y: p.y, pieces: []};
        lines.push(r);
      }
      r.pieces.push(p);
    }
    const output = [];
    let validatorBlock = false;
    for (const row of lines) {
      row.pieces.sort((a, b) => a.x - b.x);
      let text = '';
      let endX = -Infinity;
      for (const p of row.pieces) {
        const gap = p.x - endX;
        // Separate physical table columns with a TAB; keep adjacent word
        // fragments as words. A huge gap is never swallowed silently.
        const separator = !text ? '' : gap > 16 ? '\t' : (gap > 1 ? ' ' : '');
        text += separator + p.text;
        endX = Math.max(endX, p.x + p.width);
      }
      if (administrative) { output.push(text); continue; }
      if (/^(?:Validado por\s*:|VALIDADORES?\s+(?:CL[IÍ]NICOS?|T[EÉ]CNICOS?)\s*:|DR\.\/DRA\.\s+ANALISTA\s*:)/i.test(text)) {validatorBlock = true; continue;}
      if (validatorBlock) continue;
      const safeLine = normalizePdfRow(text);
      if (safeLine) output.push(safeLine);
    }
    if (administrative) return output;
    // Las cabeceras de los informes SES contienen identificadores y nombres
    // sin etiquetas claras. Solo exportamos las filas de la TABLA (nunca el
    // encabezado del paciente). Se aplica POR PÁGINA para PDFs extensos.
    const colHeader = output.findIndex(row => /(?:determinaci[oó]n\s*resultado|descripci[oó]n\s*valor)/i.test(row.replace(/\s+/g,' ')));
    if(colHeader >= 0) return output.slice(colHeader + 1).filter(row => !isAdministrativeLine(row) && !/\b(?:CIP|DNI|NSS|Domicilio|Fecha Nacimiento|Nombre:|Apellidos:)\s*:/i.test(row));
    // Las páginas sin tabla pueden contener solo validadores y datos personales.
    // Para evitar fugas, no devolvemos su texto (el usuario puede usar TXT
    // anonimizado si el PDF no tiene una tabla accesible).
    return [];
  }

  function metadata(text){
    const s=String(text||'').replace(/[\u00a0\u2007\u202f]/g,' ').replace(/\s+/g,' ');
    // The PDF text stream is not necessarily in reading order. Caller supplies
    // coordinate-reconstructed rows; allow gaps and colon placement in labels.
    const identities={}; for(const label of ['CIP','DNI','NHC','Identificador']){const re=new RegExp('(?:^|\\s)'+label+'\\s*:\\s*([A-Z0-9]{6,24})(?=\\s|$)','gi');const matches=[...s.matchAll(re)].map(m=>m[1].toUpperCase()).filter(v=>/\d/.test(v));if(matches.length)identities[label]=[...new Set(matches)];}
    const sexes=[...new Set([...s.matchAll(/\bSexo\s*:\s*(Hombre|Mujer|Masculino|Femenino|H|M)(?=\s|$)/gi)].map(m=>/^(h|hombre|masculino)$/i.test(m[1])?'male':'female'))];const sex=sexes.length===1?sexes[0]:'';
    const dateRe='(\\d{4}-\\d{2}-\\d{2}|\\d{1,2}\\s*(?:[/.\\-]\\s*(?:\\d{1,2}|[a-záéíóú]+\\.?)\\s*[/.\\-]\\s*|de\\s+[a-záéíóú]+\\s+de\\s+)\\d{2,4})(?!\\d)';
    const kinds=[['extraccion','(?:Fecha\\s*(?:de\\s*)?extracci[oó]n|Toma\\s+de\\s+muestra)'],['realizacion','Fecha\\s*(?:de\\s*)?realizaci[oó]n'],['orden','Fecha\\s*(?:de\\s*)?orden'],['solicitud','Fecha\\s*(?:de\\s*)?solicitud'],['firma','(?:F\\.?\\s*Firma|Fecha\\s*(?:de\\s*)?firma)']];
    const byKind={};for(const [kind,label] of kinds){const re=new RegExp(label+'\\s*:?\\s*'+dateRe+'(?:[ T]+(\\d{1,2}:\\d{2})(?::\\d{2})?(?=\\s|$))?','gi');byKind[kind]=[...s.matchAll(re)].map(m=>({date:toISO(m[1]),time:m[2]||''})).filter(m=>m.date);}
    const dateSource=kinds.find(([k])=>byKind[k].length)?.[0]||'';const chosen=byKind[dateSource]||[];
    const dates=[...new Set(chosen.map(m=>m.date))];
    // Signatures may occur on several pages/days. They are not sample times.
    const date=dates.length===1?dates[0]:'';
    const times=[...new Set(chosen.map(m=>m.time).filter(Boolean).map(x=>x.padStart(5,'0')))];const time=['extraccion','realizacion','orden'].includes(dateSource)&&times.length===1&&/^([01]\d|2[0-3]):[0-5]\d$/.test(times[0])?times[0]:'';
    const births=[...new Set([...s.matchAll(new RegExp('(?:Fecha\\s*(?:de\\s*)?nacimiento|\\bFN)\\s*:\\s*'+dateRe,'gi'))].map(m=>toISO(m[1],true)).filter(Boolean))];const dob=births.length===1?births[0]:'';
    let age=null;if(dob&&date){let d=new Date(date+'T00:00:00Z'),b=new Date(dob+'T00:00:00Z');let years=d.getUTCFullYear()-b.getUTCFullYear();if(d.getUTCMonth()<b.getUTCMonth()||(d.getUTCMonth()===b.getUTCMonth()&&d.getUTCDate()<b.getUTCDate()))years--;if(years>=0&&years<=120)age=years;}
    // Sin fecha de nacimiento, vale la edad escrita («Edad: 72 años»), si es una sola y va en años.
    if(age===null&&!births.length){const ages=[...new Set([...s.matchAll(/(?:^|[^\p{L}])Edad\s*:?\s*(\d{1,3})(?![\d.,\/\-])(?!\s*(?:m(?:es(?:es)?)?|d(?:[ií]as?)?|sem\p{L}*)(?!\p{L}))/giu)].map(m=>Number(m[1])))];if(ages.length===1&&ages[0]>=1&&ages[0]<=120)age=ages[0];}
    // El servicio acaba en su renglón (o en la etiqueta siguiente): en un texto pegado, detrás viene la analítica.
    // Si el renglón solo trae la etiqueta, vale el siguiente cuando es un nombre, sin cifras ni dos puntos.
    const rows=String(text||'').split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
    const rowValue=label=>{for(const [i,row] of rows.entries()){const m=row.match(new RegExp('(?:^|[^\\p{L}])'+label+'\\s*:\\s*(.*)$','iu'));if(!m)continue;const v=m[1].split(/(?:^|\s+)(?:Categ\.?\s*prof|Centro\s+solicitante|Determinaci[oó]n|Descripci[oó]n|Datos\s+de\s+la\s+orden|Fecha\s|N[º°o]\.?\s*(?:de\s*)?petici|N[úu]mero\s+de\s+petici|Hemograma|Bioqu[ií]mica|Gasometr[ií]a|\p{L}+\s*:)/iu)[0].trim();if(v)return v;if(!m[1]&&rows[i+1]&&!/[:\d]/.test(rows[i+1]))return rows[i+1];}return '';};
    const service=rowValue('Servicio')||rowValue('Solicitado\\s+por');
    const petitions=[...new Set([...s.matchAll(/(?:N[º°o]\.?\s*(?:de\s*)?|N[úu]mero\s+de\s+)petici[oó]n\s*:\s*(\d[\d_]*)/gi)].map(m=>m[1]))];const petition=petitions.length===1?petitions[0]:'';
    return {identities,date,dates,dateSource,service,petition,time,dob,sex,demographicConflict:sexes.length>1||births.length>1,petitionConflict:petitions.length>1,age};
  }
  function toISO(x,birth=false){if(!x)return '';let d,m,y;const v=x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();if(/^\d{4}-/.test(v)){[y,m,d]=v.split('-').map(Number);}else{let a=v.replace(/\s+de\s+/g,'-').replace(/\s/g,'').replace(/\.(?=-)/g,'').split(/[-/.]/);if(a.length!==3)return '';d=Number(a[0]);m=Number(a[1])||['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'].indexOf(a[1].slice(0,3))+1;y=Number(a[2]);if(y<100){const current=new Date().getFullYear()%100;y+=(y>current+(birth?0:20)?1900:2000);}}const t=new Date(Date.UTC(y,m-1,d));if(t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return '';return t.toISOString().slice(0,10);}
  async function extractPdf(file, bytes) {
    if (file.size > MAX_SIZE) throw Error('PDF demasiado grande (máximo 20 MB).');
    const arr = new Uint8Array(bytes || await readBytes(file));
    if (new TextDecoder('latin1').decode(arr.slice(0, 5)) !== '%PDF-')
      throw Error('El archivo no tiene una cabecera PDF válida.');

    const pdfjs = await getPdfJs();
    let loadingTask;
    let doc;
    const pages = [], metaParts=[], pageMetadata=[];
    let recognizedChars = 0;
    try {
      loadingTask = pdfjs.getDocument({
        data: arr,
        isEvalSupported: false, // do not evaluate PDF-embedded JavaScript
        enableXfa: false,
        useWasm: false, // Text extraction under the existing restrictive CSP.
        disableWorkerRendering: true, // This tool extracts text, never renders a page.
        isOffscreenCanvasSupported: false,
        isImageDecoderSupported: false,
        useSystemFonts: true,
        disableFontFace: true,
        stopAtErrors: true,
        // All resources are distributed locally. These addresses contain no
        // patient data and are never supplied by the imported document.
        cMapUrl: 'vendor/pdfjs/web/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: 'vendor/pdfjs/web/standard_fonts/',
        wasmUrl: 'vendor/pdfjs/web/wasm/'
      });
      doc = await loadingTask.promise;
      if (doc.numPages < 1 || doc.numPages > MAX_PAGES)
        throw Error('Número de páginas no admitido (máximo 80).');
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent({includeMarkedContent: false});
        const rows = reconstructRows(content.items);const pageMetaText=reconstructRows(content.items,true).join('\n');metaParts.push(pageMetaText);const pm=metadata(pageMetaText);pageMetadata.push({page:i,identities:pm.identities,sex:pm.sex,dob:pm.dob,demographicConflict:pm.demographicConflict});
        const pageText = rows.join('\n');
        recognizedChars += pageText.length;
        if (recognizedChars > MAX_TEXT)
          throw Error('El texto extraído supera el tamaño máximo permitido.');
        if (pageText.trim().length < 12) {
          // Algunas páginas finales contienen únicamente firmas o validadores.
          // No se exportan, pero tampoco deben bloquear una analítica válida.
          const rawPageText = content.items.map(item => item.str || '').join(' ');
          const adminOnly = /(?:validadores?|validado por|datos del paciente|fecha impresi[oó]n|f\.? firma)/i.test(rawPageText)
            && !/(?:mg\/dL|mmol\/L|g\/dL|UI\/L|ng\/mL|x10\^|positivo|negativo|pendiente|hemoglobina|leucocitos|creatinina|glucosa|colesterol|serolog[ií]a)\s+[<>]?\s*\d/i.test(rawPageText);
          if (adminOnly) { page.cleanup(); continue; }
          throw Error('La página ' + i + ' no contiene una tabla analítica reconocible. No se ha generado un informe parcial para evitar omisiones o datos personales.');
        }
        pages.push(pageText);
        page.cleanup();
      }
      const text = pages.join('\n').trim();
      if (text.length < 40 || !/[a-záéíóúñ]{3,}/i.test(text))
        throw Error('No se ha podido reconstruir texto suficiente para analizar el PDF.');
      return {text, metadata:{...metadata(metaParts.join('\n')),pageMetadata}, type: 'pdf', pages: doc.numPages, engine: 'PDF.js 6.5.438'};
    } catch (e) {
      if (/PasswordException|password/i.test(e.name || ''))
        throw Error('PDF protegido con contraseña: no puede procesarse sin desbloquearlo.');
      throw e;
    } finally {
      // Releases the PDF.js document/worker and its references to PDF bytes.
      if (loadingTask) await loadingTask.destroy().catch(() => {});
    }
  }

  async function read(file, bytes) {
    if (!file) throw Error('No se ha seleccionado ningún archivo.');
    if (file.size > MAX_SIZE) throw Error('Archivo demasiado grande (máximo 20 MB).');
    if (/\.(txt|text)$/i.test(file.name) || file.type === 'text/plain')
      {const text=new TextDecoder('utf-8').decode(bytes || await readBytes(file));return {text,metadata:metadata(text),type:'txt'};}
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf')
      return extractPdf(file, bytes);
    throw Error('Solo admite archivos PDF con texto seleccionable o TXT.');
  }
  global.LabFileReader = {read, readBytes, errorMessage, reconstructRows, metadata};
})(window);
