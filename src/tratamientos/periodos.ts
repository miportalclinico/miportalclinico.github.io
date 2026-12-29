/* Pautas semanales y mensuales: todas las formas de escribirlas pasan a una sola antes de leer la línea
 * («1 comp a la semana», «1/semana», «una vez por semana» → «semanal»; «al mes», «1 caps/mes» → «mensual»). */
const VEZ = '(?:(?:una|1)\\s+vez\\s+)?';
const ARTICULO = '(?:(?:cada|a|por|en)\\s+(?:la\\s+|una\\s+|1\\s+)?|al\\s+|\\/\\s*)';
const UNA_CIFRA = /(^|\s)(\d+(?:[.,]\d+)?)\s*(?=\/\s*(?:semana|mes)\b)/gi;
const VECES = /\b(dos|tres|cuatro|cinco|[2-6])\s+(?:veces|d[ií]as)\s*(?:(?:a|por|en|cada)\s+(?:la\s+)?|\/\s*)semana\b/gi;
const CIFRA: Record<string, string> = {dos: '2', tres: '3', cuatro: '4', cinco: '5'};
const SEMANA = new RegExp('(^|[\\s,;:(]|[a-z0-9)](?=\\/))' + VEZ + ARTICULO + 'semana\\b(?!\\s+(?:siguiente|pr[oó]xima|que\\s+viene))', 'gi');
const MES = new RegExp('(^|[\\s,;:(]|[a-z0-9)](?=\\/))' + VEZ + ARTICULO + 'mes\\b(?!\\s+(?:siguiente|pr[oó]ximo|que\\s+viene))', 'gi');
const SUELTA = /(^|\S+\s+)semana(?=\s*(?:$|[,.;)]|(?:los|el)\s))/gi;
const DIA_MES = /[\s,(]*\b(?:el|los|cada)\s+d[ií]as?\s+(3[01]|[12]\d|[1-9])\b(?!\s*(?:d[ií]as|[/-]\s*\d|(?:de\s+)?(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)))(\s+(?:de\s+)?(?:cada|del|al)\s+mes\b)?\)?/i;

export function unificarPeriodos(linea: string): { linea: string; diaMes?: number } {
  let diaMes: number | undefined;
  let s = linea;
  const d = DIA_MES.exec(s);
  if (d && (d[2] || /mensual|\bmes(?:es)?\b|trimestral|semestral|anual|\baño/i.test(s))) { diaMes = Number(d[1]); s = s.replace(d[0], d[2] ? ' mensual ' : ' '); }
  s = s.replace(VECES, (_, n) => (CIFRA[n.toLowerCase()] || n) + ' veces por·semana')
    .replace(UNA_CIFRA, '$1$2 comp')
    .replace(SEMANA, '$1 semanal').replace(MES, '$1 mensual')
    .replace(SUELTA, (x, antes) => /^(?:\d+|una|la|esta|primera|segunda|durante|de|pr[oó]xima)\s+$/i.test(antes) ? x : antes + 'semanal')
    .replace(/\bsemanal(?:es|mente)\b/gi, 'semanal').replace(/\bmensual(?:es|mente)\b/gi, 'mensual')
    .replace(/\bquincenal(?:es|mente)?\b/gi, 'cada 15 días').replace(/\bbimensual(?:es|mente)?\b/gi, 'cada 2 meses')
    .replace(/\b(semanal|mensual)(\s+(?:de\s+)?)\1\b/gi, '$1').replace('·', ' ');
  return {linea: s === linea ? linea : s.replace(/ {2,}/g, ' ').trim(), diaMes};
}

/** Formato «VO,1 C/U,FRECUENCIA»: lo mismo, solo en la frecuencia. */
export function unificarEstructurado(linea: string): string {
  return linea.replace(/,\s*(?:C|CADA)?\s*1?\s*SEM(?:ANA)?\b/gi, ',SEMANAL').replace(/,\s*(?:C|CADA)\s*1?\s*MES\b/gi, ',MENSUAL')
    .replace(/,\s*(?:C|CADA)\s*(\d+)\s*MES(?:ES)?\b/gi, ',CADA $1 MESES').replace(/,\s*(?:1|UNA)\s+VEZ\s+(?:A\s+LA|POR)\s+SEMANA\b/gi, ',SEMANAL').replace(/,\s*(?:1|UNA)\s+VEZ\s+AL\s+MES\b/gi, ',MENSUAL');
}

/** Intervalos de más de dos días en palabras: «cada 672 h» es «cada 4 semanas». */
export function intervaloLargo(horas: number, enDias: boolean): string {
  if (horas === 168) return 'semanal';
  if (horas < 168 || horas % 24) return enDias ? 'cada ' + horas / 24 + ' días' : '';
  const d = horas / 24;
  return !enDias && d % 7 === 0 ? 'cada ' + d / 7 + ' semanas' : 'cada ' + d + ' días';
}
