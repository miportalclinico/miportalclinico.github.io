/* Duplicidades del tratamiento: el mismo principio activo repetido o dos fármacos distintos de
 * la misma clase (linagliptina + sitagliptina), también dentro de asociaciones a dosis fijas.
 * La clase se decide por el principio activo, no por la familia del catálogo, que no siempre consta.
 * Fuera a propósito: AAS + P2Y12, ISRS + trazodona o mirtazapina, nitrato en parche + rescate,
 * ipratropio o salbutamol de rescate, antiepilépticos y diuréticos de clases distintas. */

const SIN_TOPICOS = /\b(?:emulgel|gel|crema|pomada|unguento|champu|colirio|topic[oa]|nasal|otic[oa]s?|vaginal)\b/;
const BASAL_Y_RESCATE = ' Correcto si uno es la pauta de base y el otro el rescate.';

/** [clase en plural, principios activos sin tildes, nota]. «inh»: solo cuenta lo inhalado. */
const CLASES: [string, RegExp, string?][] = [
  ['iDPP-4', /gliptina$/],
  ['iSGLT2', /gliflozina$/],
  ['agonistas del GLP-1', /^((sema|dula|lira)glutida|exenatida|lixisenatida|tirzepatida)$/],
  ['sulfonilureas o glinidas', /^(gli(clazida|pizida|benclamida|mepirida)|repaglinida)$/],
  ['insulinas basales', /^basal$/],
  ['insulinas rápidas', /^rapida$/],
  ['estatinas', /vastatina$/],
  ['fibratos', /^((feno|beza)fibrato|gemfibrozilo)$/],
  ['IECA', /pril$/],
  ['ARA II', /sartan$/],
  ['calcioantagonistas', /(dipino|^verapamilo|^diltiazem)$/],
  ['betabloqueantes', /[oai]lol$/],
  ['alfabloqueantes', /(zosina|^tamsulosina|^silodosina|^urapidilo)$/],
  ['diuréticos de asa', /^(furosemida|torasemida|bumetanida)$/],
  ['tiazidas', /^(hidroclorotiazida|clortalidona|indapamida|xipamida)$/],
  ['antialdosterónicos', /^(espironolactona|eplerenona|finerenona)$/],
  ['anticoagulantes', /^(acenocumarol|warfarina|(api|rivaro|edo)xaban|dabigatran|heparina|fondaparinux|.+parina)$/, ' Correcto solo en el cambio de uno a otro.'],
  ['antiagregantes P2Y12', /^(clopidogrel|prasugrel|ticagrelor|ticlopidina)$/],
  ['inhibidores de la bomba de protones', /^((es)?ome|panto|(dex)?lanso|rabe)prazol$/],
  ['AINE', /^((dex)?ibuprofeno|naproxeno|(dex)?ketoprofeno|flurbiprofeno|(di|ace)clofenaco|ketorolaco|indometacina|.+oxicam|nabumetona|.+coxib)$/],
  ['opioides', /^(morfina|fentanilo|tramadol|tapentadol|oxicodona|hidromorfona|buprenorfina|metadona|petidina|codeina)$/, BASAL_Y_RESCATE],
  ['benzodiacepinas o hipnóticos', /(azepam|zolam|^clobazam|^clorazepato dipotasico|^zolpidem|^zopiclona)$/],
  ['ISRS o IRSN', /^(sertralina|(es)?citalopram|fluoxetina|paroxetina|fluvoxamina|duloxetina|(des)?venlafaxina)$/],
  ['antidepresivos tricíclicos', /^((ami|nor)triptilina|(clo|tri|i)mipramina|doxepina)$/],
  ['antipsicóticos', /^((que|clo)tiapina|olanzapina|clozapina|asenapina|(ris|pali)peridona|.+piprazol|haloperidol|(levome|clor)promazina|ziprasidona|lurasidona|amisulprida|zuclopentixol|perfenazina|periciazina|pimozida|sertindol)$/],
  ['gabapentinoides', /^(gabapentina|pregabalina)$/],
  ['anticolinesterásicos', /^(donepezilo|rivastigmina|galantamina)$/],
  ['corticoides sistémicos', /^((metil)?prednisolona|prednisona|deflazacort|dexametasona|hidrocortisona)$/],
  ['inhibidores de la xantina oxidasa', /^(alopurinol|febuxostat)$/],
  ['antirresortivos', /^(.+dronato|acido .+dronico|denosumab|raloxifeno|bazedoxifeno)$/],
  ['formas de vitamina D', /^(colecalciferol|calcifediol)$/],
  ['inhibidores de la 5-alfa-reductasa', /^(fin|dut)asterida$/],
  ['antimuscarínicos urinarios', /^(solifenacina|tolterodina|(des)?fesoterodina|oxibutinina|trospio|propiverina)$/],
  ['inhibidores de la PDE-5', /^(silden|tadal|varden|avan)afilo$/],
  ['anticolinérgicos inhalados', /^inh (tiotropio|umeclidinio|aclidinio|glicopirronio)$/],
  ['beta-2 de acción larga', /^inh (salmeterol|formoterol|vilanterol|olodaterol|indacaterol)$/],
  ['corticoides inhalados', /^inh (fluticasona|budesonida|beclometasona|mometasona|ciclesonida)$/],
];

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function duplicidades(drugs: any[], normal: (s: string) => string, inhalado: (x: any) => boolean): string[] {
  const avisos: string[] = [], vistos = new Set<string>(), porClase = new Map<number, Map<string, [any, string]>>();
  for (const item of drugs) {
    const crudo = normal(item.rawName), ks: string[] = (item.components?.length ? item.components : [item.drugKey]).filter(Boolean);
    const local = ['topicos', 'oftalmo'].includes(item.group) || item.family === 'colirio' || ['TOP', 'OF'].includes(item.route) || SIN_TOPICOS.test(crudo);
    for (const principio of ks) {
      let k = normal(principio);
      // «Insulina» a secas es el nombre común de marcas distintas (Levemir, Apidra…): no es una repetición.
      if (k !== 'insulina') { if (vistos.has(k)) avisos.push(`Se repite ${minuscula(principio)}; revisar si son pautas complementarias.`); vistos.add(k); }
      if (local) continue;
      if (/^insulina/.test(k)) {
        const t = k + ' ' + crudo;
        k = /mix|mezcla|\d\d\/\d\d/.test(t) ? '' : /glargina|degludec|detemir|levemir|insulatard|nph|humulina/.test(t) ? 'basal' : /aspart|lispro|glulisina|apidra|actrapid|regular/.test(t) ? 'rapida' : '';
      } else if (inhalado(item)) k = 'inh ' + k;
      const c = k ? CLASES.findIndex((x) => x[1].test(k)) : -1;
      if (c < 0) continue;
      const nombre = minuscula(principio === 'Insulina' ? item.brand || principio : principio);
      if (!porClase.has(c)) porClase.set(c, new Map());
      const usos = porClase.get(c)!;
      if (!usos.has(nombre)) usos.set(nombre, [item, nombre + (ks.length > 1 ? ` (en ${item.brand || item.name})` : '')]);
    }
  }
  const usos = (c: number) => [...(porClase.get(c)?.values() || [])];
  const avisar = (us: [any, string][], detalle: string) => {
    const t = us.map((u) => u[1]), ultimo = t.pop()!;
    const frase = t.join(', ') + (/^h?i/.test(ultimo) ? ' e ' : ' y ') + ultimo;
    avisos.push(`${frase.charAt(0).toUpperCase() + frase.slice(1)}: ${detalle}`);
  };
  CLASES.forEach(([clase, , nota], c) => {
    const us = usos(c);
    if (new Set(us.map((u) => u[0])).size > 1) avisar(us, `${['dos', 'tres'][us.length - 2] || us.length} ${clase}.${nota || ''}`);
  });
  // iDPP-4 con agonista del GLP-1: clases distintas, misma vía incretínica.
  if (porClase.has(0) && porClase.has(2)) avisar([...usos(0), ...usos(2)], 'iDPP-4 con agonista del GLP-1. Misma vía, sin beneficio añadido.');
  return avisos;
}
