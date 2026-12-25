// Lee las fotos en segundo plano (Web Worker) para que la página no se quede parada.
// Los modelos se descargan del propio portal la primera vez y sw.js los deja guardados; la foto no se envía a ningún sitio.
import { leerFoto, type Modelo, type Modelos } from './motor';
import { abrirCatalogo, interpretar, type Catalogo } from './farmacos';

declare const ort: any, importScripts: (u: string) => void;
const yo = self as any, base = new URL('./', yo.location.href).href;
let listo: Promise<{ m: Modelos; cat: Catalogo }> | null = null;

async function bajar(ruta: string, sumar: (n: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(base + ruta); if (!r.ok) throw Error('No se ha podido descargar ' + ruta);
  const b = await r.arrayBuffer(); sumar(1); return b;
}
const GRANDES = ['vendor/ort/ort-wasm-simd-threaded.wasm', 'vendor/ocr/deteccion.onnx', 'vendor/ocr/lectura.onnx'];
/** ¿Están ya en este dispositivo los tres archivos que pesan? */
async function guardado(): Promise<boolean> {
  try { return (await Promise.all(GRANDES.map((r) => caches.match(base + r)))).every(Boolean); } catch { return false; }
}
async function preparar() {
  const ya = await guardado(); let n = 0; const avisar = () => yo.postMessage({ paso: 'descarga', guardado: ya, hechas: n, total: 4 }), sumar = () => { n++; avisar(); };
  avisar();
  importScripts(base + 'vendor/ort/ort.wasm.min.js');
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base + 'vendor/ort/';
  const texto = async (r: string) => JSON.parse(new TextDecoder().decode(await bajar(r, sumar)));
  const [det, lec, letras, cat] = await Promise.all([bajar('vendor/ocr/deteccion.onnx', sumar), bajar('vendor/ocr/lectura.onnx', sumar), texto('vendor/ocr/letras.json'), texto('fotos_medicamentos.json')]);
  const modelo = async (b: ArrayBuffer): Promise<Modelo> => {
    const s = await ort.InferenceSession.create(new Uint8Array(b));
    return async (datos, dims) => { const t = Object.values(await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', datos, dims) }))[0] as any; return { datos: t.data, dims: t.dims }; };
  };
  return { m: { deteccion: await modelo(det), lectura: await modelo(lec), letras }, cat: abrirCatalogo(cat.productos, cat.otros?.productos) };
}
yo.onmessage = async (e: MessageEvent) => {
  const { id, data, width, height } = e.data;
  try {
    listo = listo || preparar();
    const { m, cat } = await listo.catch((x) => { listo = null; throw x; });
    const lineas = await leerFoto(m, { data: new Uint8ClampedArray(data), width, height }, (hechas, total) => yo.postMessage({ id, paso: 'lectura', hechas, total }));
    yo.postMessage({ id, paso: 'fin', lineas, lectura: interpretar(cat, lineas) });
  } catch (x: any) { yo.postMessage({ id, paso: 'error', mensaje: String(x?.message || x) }); }
};
