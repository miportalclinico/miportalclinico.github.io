/* Interacciones por grupos de riesgo · GENERADO desde src/interacciones/ con node tests/construir.js: no editar a mano. */
'use strict';
(() => {
  // ../src/interacciones/datos.ts
  var HOY = "2026-12-09";
  var FUENTES = {
    crediblemeds: { organismo: "CredibleMeds (AZCERT)", documento: "QTdrugs List: riesgo conocido, posible y condicional de TdP", url: "https://www.crediblemeds.org/", consultado: HOY },
    liverpool: { organismo: "University of Liverpool", documento: "HIV Drug Interactions", url: "https://www.hiv-druginteractions.org/checker", consultado: HOY },
    fda_cyp: { organismo: "FDA", documento: "Drug Development and Drug Interactions: tabla de sustratos, inhibidores e inductores", url: "https://www.fda.gov/drugs/drug-interactions-labeling/healthcare-professionals-fdas-examples-drugs-interact-cyp-enzymes-and-transporter-systems", consultado: HOY },
    flockhart: { organismo: "Indiana University", documento: "Flockhart Table: Drug Interactions (CYP450)", url: "https://drug-interactions.medicine.iu.edu/MainTable.aspx", consultado: HOY },
    aemps_opioides: { organismo: "AEMPS", documento: "Boletín de seguridad: opioides con benzodiacepinas u otros depresores del SNC (depresión respiratoria)", url: "https://www.aemps.gob.es/informa/boletines-aemps/boletin-mensual-de-seguridad-de-la-aemps-sobre-medicamentos-de-uso-humano-del-mes-de-octubre-de-2022/", consultado: HOY },
    ft_quetiapina: { organismo: "AEMPS - CIMA", documento: "Quetiapina Cinfa, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/72882/FichaTecnica_72882.html", consultado: HOY },
    ft_escitalopram: { organismo: "AEMPS - CIMA", documento: "Cipralex (escitalopram), ficha técnica (4.3)", url: "https://cima.aemps.es/cima/dochtml/ft/65230/FichaTecnica_65230.html", consultado: HOY },
    ft_domperidona: { organismo: "AEMPS - CIMA", documento: "Motilium (domperidona), ficha técnica (4.3)", url: "https://cima.aemps.es/cima/dochtml/ft/55410/FichaTecnica_55410.html", consultado: HOY },
    ft_simvastatina: { organismo: "AEMPS - CIMA", documento: "Simvastatina Normon, ficha técnica (4.2, 4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/65198/FT_65198.html", consultado: HOY },
    ft_ticagrelor: { organismo: "AEMPS - CIMA", documento: "Brilique (ticagrelor), ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/110655008/FT_110655008.html", consultado: HOY },
    ft_ivabradina: { organismo: "EMA", documento: "Ivabradina Accord, ficha técnica (4.3, 4.5)", url: "https://www.ema.europa.eu/es/documents/product-information/ivabradine-accord-epar-product-information_es.pdf", consultado: HOY },
    ft_claritromicina: { organismo: "AEMPS - CIMA", documento: "Claritromicina Normon 500 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/64825/FT_64825.html", consultado: HOY },
    ft_apixaban: { organismo: "AEMPS - CIMA", documento: "Apixabán Teva 5 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/85788/FT_85788.html", consultado: HOY },
    ft_rivaroxaban: { organismo: "AEMPS - CIMA", documento: "Rivaroxabán APC 20 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/89197/FT_89197.html", consultado: HOY },
    ft_edoxaban: { organismo: "AEMPS - CIMA", documento: "Lixiana (edoxabán), ficha técnica (4.2, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/115993018/FT_115993018.html", consultado: "2026-12-26" },
    ft_dabigatran: { organismo: "AEMPS - CIMA", documento: "Pradaxa 75 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/08442003/FT_08442003.html", consultado: HOY },
    ft_digoxina: { organismo: "AEMPS - CIMA", documento: "Digoxina Teofarma 0,25 mg, ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/23850/FT_23850.html", consultado: HOY },
    ft_tacrolimus: { organismo: "AEMPS - CIMA", documento: "Prograf 1 mg (tacrolimus), ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/61006/FichaTecnica_61006.html", consultado: HOY },
    ft_ciclosporina: { organismo: "AEMPS - CIMA", documento: "Sandimmun Neoral, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/60319/FT_60319.html", consultado: HOY },
    ft_clopidogrel: { organismo: "AEMPS - CIMA", documento: "Clopidogrel Sandoz 75 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/71372/FT_71372.html", consultado: HOY },
    ft_acenocumarol: { organismo: "AEMPS - CIMA", documento: "Sintrom 1 mg, ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/58994/FT_58994.html", consultado: HOY },
    ft_amiodarona: { organismo: "AEMPS - CIMA", documento: "Amiodarona Aurovitas 200 mg, ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/81291/FT_81291.html", consultado: HOY },
    ft_tramadol: { organismo: "AEMPS - CIMA", documento: "Tramadol Kern Pharma 50 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/63920/FT_63920.html", consultado: HOY },
    ft_ibuprofeno: { organismo: "AEMPS - CIMA", documento: "Ibuprofeno Teva 400 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/67900/FT_67900.html", consultado: HOY },
    ft_espironolactona: { organismo: "AEMPS - CIMA", documento: "Espironolactona Accord 25 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/81034/FT_81034.html", consultado: HOY },
    ft_metotrexato: { organismo: "AEMPS - CIMA", documento: "Metotrexato semanal Cipla 2,5 mg, ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/79758/FichaTecnica_79758.htm", consultado: HOY },
    ft_ciprofloxacino: { organismo: "AEMPS - CIMA", documento: "Ciprofloxacino Normon 750 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/62301/FichaTecnica_62301.html", consultado: HOY },
    ft_valproato: { organismo: "AEMPS - CIMA", documento: "Depakine 500 mg, ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/54470/FT_54470.html", consultado: HOY },
    ft_lamotrigina: { organismo: "AEMPS - CIMA", documento: "Lamotrigina Teva, ficha técnica (4.2, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/67352/FT_67352.html", consultado: HOY },
    ft_colchicina: { organismo: "AEMPS - CIMA", documento: "Colchicina Tiofarma 0,5 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/86659/FT_86659.html", consultado: HOY },
    ft_azatioprina: { organismo: "AEMPS - CIMA", documento: "Immufalk 75 mg (azatioprina), ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/78165/FT_78165.html", consultado: HOY },
    ft_odefsey: { organismo: "AEMPS - CIMA", documento: "Odefsey (rilpivirina), ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/1161112001/FT_1161112001.html", consultado: HOY },
    ft_biktarvy: { organismo: "AEMPS - CIMA", documento: "Biktarvy, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/1181289001/FT_1181289001.html", consultado: HOY },
    ft_dovato: { organismo: "AEMPS - CIMA", documento: "Dovato (dolutegravir), ficha técnica (4.2, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/1191370001/FT_1191370001.html", consultado: HOY },
    ft_entresto: { organismo: "AEMPS - CIMA", documento: "Entresto (sacubitrilo/valsartán), ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/1151058001/FT_1151058001.html", consultado: HOY },
    aemps_sra: { organismo: "AEMPS", documento: "Nota informativa MUH (FV) 06/2014: uso combinado de IECA, ARA II y aliskireno", url: "https://www.aemps.gob.es/informa/notasinformativas/medicamentosusohumano-3/seguridad-1/2014/ni-muh_fv_06-renina-angiotensina/", consultado: HOY },
    ft_propranolol: { organismo: "AEMPS - CIMA", documento: "Propranolol Accord 40 mg, ficha técnica (4.3, 4.4)", url: "https://cima.aemps.es/cima/dochtml/ft/77174/FT_77174.html", consultado: "2026-12-26" },
    ft_sildenafilo: { organismo: "AEMPS - CIMA", documento: "Sildenafilo Actavis 50 mg, ficha técnica (4.2, 4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/09595008/FT_09595008.html", consultado: "2026-12-26" },
    ft_clozapina: { organismo: "AEMPS - CIMA", documento: "Clozapina Stada 100 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/88019/FT_88019.html", consultado: "2026-12-26" },
    ft_donepezilo: { organismo: "AEMPS - CIMA", documento: "Donepezilo Cinfa 10 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/73152/FT_73152.html", consultado: "2026-12-26" },
    ft_levodopa: { organismo: "AEMPS - CIMA", documento: "Sinemet Plus 25/100 mg (carbidopa/levodopa), ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/55866/FT_55866.html", consultado: "2026-12-26" },
    ft_metformina: { organismo: "AEMPS - CIMA", documento: "Metformina Cinfa 850 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/68167/FT_68167.html", consultado: "2026-12-26" },
    ft_dapagliflozina: { organismo: "AEMPS - CIMA", documento: "Forxiga 10 mg (dapagliflozina), ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/112795007/FT_112795007.html", consultado: "2026-12-26" },
    ft_fenofibrato: { organismo: "AEMPS - CIMA", documento: "Fenofibrato Aurovitas 145 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/88287/FT_88287.html", consultado: "2026-12-26" },
    ft_repaglinida: { organismo: "AEMPS - CIMA", documento: "Repaglinida Cinfa 2 mg, ficha técnica (4.3, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/73142/FT_73142.html", consultado: "2026-12-26" },
    ft_pioglitazona: { organismo: "AEMPS - CIMA", documento: "Pioglitazona Cinfa 15 mg, ficha técnica (4.4, 4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/76481/FT_76481.html", consultado: "2026-12-26" },
    ft_metamizol: { organismo: "AEMPS - CIMA", documento: "Nolotil (metamizol), ficha técnica (4.5)", url: "https://cima.aemps.es/cima/dochtml/ft/42304/FT_42304.html", consultado: HOY }
  };
  var FARMACOS = {
    // --- Antibióticos y antiinfecciosos
    "claritromicina": { nombre: "claritromicina", familias: ["Antibióticos"], p: ["atbAVK", "qtK", "i3a4P", "ipgp"] },
    "eritromicina": { nombre: "eritromicina", familias: ["Antibióticos"], p: ["ipgpEdox", "atbAVK", "qtK", "i3a4M", "ipgp"] },
    "azitromicina": { nombre: "azitromicina", familias: ["Antibióticos"], p: ["ipgp", "atbAVK", "qtK"] },
    "levofloxacino": { nombre: "levofloxacino", familias: ["Antibióticos"], p: ["atbAVK", "qtK", "quino", "quel"] },
    "moxifloxacino": { nombre: "moxifloxacino", familias: ["Antibióticos"], p: ["atbAVK", "qtK", "quino", "quel"] },
    "ciprofloxacino": { nombre: "ciprofloxacino", familias: ["Antibióticos"], p: ["atbAVK", "qtK", "quino", "quel", "i1a2", "i3a4M"] },
    "norfloxacino": { nombre: "norfloxacino", familias: ["Antibióticos"], p: ["qtP", "quino", "quel", "i1a2"] },
    "doxiciclina": { nombre: "doxiciclina", familias: ["Antibióticos"], p: ["atbAVK", "quel"] },
    "minociclina": { nombre: "minociclina", familias: ["Antibióticos"], p: ["atbAVK", "quel"] },
    "cotrimoxazol": { nombre: "cotrimoxazol", alias: ["trimetoprim/sulfametoxazol", "trimetoprima/sulfametoxazol", "sulfametoxazol/trimetoprim", "sulfametoxazol", "septrin", "sulfametoxazol/trimetoprima"], familias: ["Antibióticos"], p: ["qtP", "nefrotox", "i2c9", "trimet", "hiperK", "mielo"] },
    "trimetoprim": { nombre: "trimetoprim", alias: ["trimetoprima"], familias: ["Antibióticos"], p: ["trimet", "hiperK", "i2c8M"] },
    "metronidazol": { nombre: "metronidazol", familias: ["Antibióticos"], p: ["qtP", "i2c9", "atbAVK"] },
    "amoxicilina": { nombre: "amoxicilina", alias: ["clamoxyl", "amoxaren"], familias: ["Antibióticos"], p: ["atbAVK"] },
    "cefuroxima": { nombre: "cefuroxima", alias: ["zinnat"], familias: ["Antibióticos"], p: ["atbAVK"] },
    "cefditoreno": { nombre: "cefditoreno", alias: ["spectracef", "meiact"], familias: ["Antibióticos"], p: ["atbAVK"] },
    "cefixima": { nombre: "cefixima", alias: ["denvar", "necopen"], familias: ["Antibióticos"], p: ["atbAVK"] },
    "cefalexina": { nombre: "cefalexina", alias: ["kefloridina"], familias: ["Antibióticos"], p: ["atbAVK"] },
    "linezolid": { nombre: "linezolid", familias: ["Antibióticos"], p: ["imao"] },
    "gentamicina": { nombre: "gentamicina", familias: ["Antibióticos"], p: ["nefrotox", "ototox"] },
    "tobramicina": { nombre: "tobramicina", familias: ["Antibióticos"], p: ["nefrotox", "ototox"] },
    "amikacina": { nombre: "amikacina", familias: ["Antibióticos"], p: ["nefrotox", "ototox"] },
    "vancomicina": { nombre: "vancomicina", familias: ["Antibióticos"], p: ["nefrotox", "ototox"] },
    "fluconazol": { nombre: "fluconazol", familias: ["Antifúngicos y antivirales"], p: ["qtK", "i3a4M", "i2c9", "i2c19"] },
    "itraconazol": { nombre: "itraconazol", familias: ["Antifúngicos y antivirales"], p: ["i3a4P", "ipgp", "qtP"] },
    "ketoconazol": { nombre: "ketoconazol", familias: ["Antifúngicos y antivirales"], p: ["ipgpEdox", "i3a4P", "ipgp", "qtP"] },
    "voriconazol": { nombre: "voriconazol", familias: ["Antifúngicos y antivirales"], p: ["i3a4P", "i2c9", "i2c19", "qtP", "vIndX"] },
    "posaconazol": { nombre: "posaconazol", familias: ["Antifúngicos y antivirales"], p: ["i3a4P", "qtP"] },
    "miconazol": { nombre: "miconazol", alias: ["daktarin"], familias: ["Antifúngicos y antivirales"], p: ["i2c9", "i3a4M"] },
    "terbinafina": { nombre: "terbinafina", alias: ["lamisil"], familias: ["Antifúngicos y antivirales"], p: ["i2d6"] },
    "hidroxicloroquina": { nombre: "hidroxicloroquina", familias: ["Inmunosupresores y reumatología"], p: ["qtK"] },
    "cloroquina": { nombre: "cloroquina", familias: ["Reumatología y autoinmunidad"], p: ["qtK"] },
    // --- Antituberculosos
    "rifampicina": { nombre: "rifampicina", familias: ["Antibióticos"], p: ["ind3a4P"] },
    "rifapentina": { nombre: "rifapentina", familias: ["Antituberculosos"], p: ["ind3a4P"] },
    "rifabutina": { nombre: "rifabutina", familias: ["Antituberculosos"], p: ["ind3a4M", "v3a4M"] },
    "isoniazida": { nombre: "isoniazida", alias: ["cemidon"], familias: ["Antituberculosos"], p: ["isoniazida"] },
    "bedaquilina": { nombre: "bedaquilina", alias: ["sirturo"], familias: ["Antituberculosos"], p: ["qtK", "v3a4R", "vIndX"] },
    // --- VIH
    "ritonavir": { nombre: "ritonavir", familias: ["Antifúngicos y antivirales"], p: ["i3a4P", "boost", "ipgp", "vIndX"] },
    "nelfinavir": { nombre: "nelfinavir", alias: ["viracept"], familias: ["Antirretrovirales"], p: ["i3a4P"] },
    "glecaprevir": { nombre: "glecaprevir", alias: ["maviret", "glecaprevir/pibrentasvir", "pibrentasvir"], familias: ["Antifúngicos y antivirales"], p: ["ipgp", "ipgpP"] },
    "cobicistat": { nombre: "cobicistat", familias: ["Potenciadores farmacocinéticos"], p: ["i3a4P", "boost", "ipgp", "vIndX"] },
    "darunavir": { nombre: "darunavir", familias: ["Antirretrovirales"], p: ["vIndX"] },
    "atazanavir": { nombre: "atazanavir", familias: ["Antirretrovirales"], p: ["i3a4P", "vIndX", "ibpV"] },
    "lopinavir": { nombre: "lopinavir", alias: ["kaletra"], familias: ["Antirretrovirales"], p: ["vIndX", "qtP"] },
    "elvitegravir": { nombre: "elvitegravir", familias: ["Antirretrovirales"], p: ["vIndX", "quel"] },
    "bictegravir": { nombre: "bictegravir", familias: ["Antirretrovirales"], p: ["vIndX", "quel"] },
    "dolutegravir": { nombre: "dolutegravir", familias: ["Antirretrovirales"], p: ["vIndR", "quel"] },
    "raltegravir": { nombre: "raltegravir", alias: ["isentress"], familias: ["Antirretrovirales"], p: ["vIndR", "quel"] },
    "rilpivirina": { nombre: "rilpivirina", familias: ["Antirretrovirales"], p: ["vIndX", "qtP", "ibpV"] },
    "doravirina": { nombre: "doravirina", familias: ["Antirretrovirales"], p: ["vIndX"] },
    "efavirenz": { nombre: "efavirenz", familias: ["Antirretrovirales"], p: ["ind3a4M", "qtP"] },
    "etravirina": { nombre: "etravirina", alias: ["intelence"], familias: ["Antirretrovirales"], p: ["ind3a4M"] },
    "nevirapina": { nombre: "nevirapina", familias: ["Antirretrovirales"], p: ["ind3a4M"] },
    // --- Antiepilépticos
    "carbamazepina": { nombre: "carbamazepina", familias: ["Neurología y dolor neuropático"], p: ["ind3a4P", "v3a4M", "mielo"] },
    "fenitoina": { nombre: "fenitoina", familias: ["Neurología y dolor neuropático"], p: ["ind3a4P", "v3a4M"] },
    "fenobarbital": { nombre: "fenobarbital", familias: ["Neurología y dolor neuropático"], p: ["ind3a4P", "sed"] },
    "primidona": { nombre: "primidona", familias: ["Neurología y dolor neuropático"], p: ["ind3a4P", "sed"] },
    "oxcarbazepina": { nombre: "oxcarbazepina", familias: ["Neurología y dolor neuropático"], p: ["ind3a4M"] },
    "eslicarbazepina": { nombre: "eslicarbazepina", alias: ["zebinix"], familias: ["Neurología y dolor neuropático"], p: ["ind3a4M"] },
    "topiramato": { nombre: "topiramato", familias: ["Neurología y dolor neuropático"], p: [] },
    "valproato": { nombre: "valproato", familias: ["Neurología y dolor neuropático"], alias: ["acido valproico", "valproico", "valproato sodico", "depakine"], p: ["vIndR", "valpro"] },
    "lamotrigina": { nombre: "lamotrigina", familias: ["Neurología y dolor neuropático"], p: ["lamo"] },
    "levetiracetam": { nombre: "levetiracetam", familias: ["Neurología y dolor neuropático"], p: [] },
    "lacosamida": { nombre: "lacosamida", alias: ["vimpat"], familias: ["Neurología y dolor neuropático"], p: [] },
    "clobazam": { nombre: "clobazam", alias: ["noiafren"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "gabapentina": { nombre: "gabapentina", familias: ["Neurología y dolor neuropático"], p: ["gaba"] },
    "pregabalina": { nombre: "pregabalina", familias: ["Neurología y dolor neuropático"], p: ["gaba"] },
    // --- Antidepresivos
    "citalopram": { nombre: "citalopram", familias: ["Antidepresivos y ansiolíticos"], p: ["qtK", "qtX", "sero", "isrs"] },
    "escitalopram": { nombre: "escitalopram", familias: ["Antidepresivos y ansiolíticos"], p: ["qtK", "qtX", "sero", "isrs"] },
    "sertralina": { nombre: "sertralina", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "isrs"] },
    "fluoxetina": { nombre: "fluoxetina", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "isrs", "i2d6", "i2c19"] },
    "paroxetina": { nombre: "paroxetina", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "isrs", "i2d6"] },
    "fluvoxamina": { nombre: "fluvoxamina", familias: ["Antidepresivos y ansiolíticos"], p: ["sero", "isrs", "i1a2", "i2c19", "i3a4M"] },
    "venlafaxina": { nombre: "venlafaxina", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "isrs"] },
    "desvenlafaxina": { nombre: "desvenlafaxina", alias: ["pristiq"], familias: ["Antidepresivos y ansiolíticos"], p: ["sero", "isrs"] },
    "duloxetina": { nombre: "duloxetina", familias: ["Antidepresivos y ansiolíticos"], p: ["sero", "isrs", "v1a2X"] },
    "vortioxetina": { nombre: "vortioxetina", familias: ["Antidepresivos y ansiolíticos"], p: ["sero"] },
    "trazodona": { nombre: "trazodona", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "sed"] },
    "mirtazapina": { nombre: "mirtazapina", familias: ["Antidepresivos y ansiolíticos"], p: ["qtP", "sero", "sed"] },
    "amitriptilina": { nombre: "amitriptilina", familias: ["Antidepresivos y ansiolíticos"], p: ["antimusc", "qtP", "sero", "sed"] },
    "clomipramina": { nombre: "clomipramina", familias: ["Antidepresivos y ansiolíticos"], p: ["antimusc", "qtP", "sero", "sed"] },
    "imipramina": { nombre: "imipramina", alias: ["tofranil"], familias: ["Antidepresivos y ansiolíticos"], p: ["antimusc", "qtP", "sero", "sed"] },
    "nortriptilina": { nombre: "nortriptilina", alias: ["paxtibi"], familias: ["Antidepresivos y ansiolíticos"], p: ["antimusc", "qtP", "sero", "sed"] },
    "bupropion": { nombre: "bupropion", familias: ["Psicofármacos y neurología"], p: ["i2d6"] },
    "agomelatina": { nombre: "agomelatina", alias: ["valdoxan"], familias: ["Antidepresivos y ansiolíticos"], p: ["v1a2X"] },
    "moclobemida": { nombre: "moclobemida", alias: ["manerix"], familias: ["Antidepresivos y ansiolíticos"], p: ["imao"] },
    "litio": { nombre: "litio", familias: ["Antidepresivos y ansiolíticos"], p: ["litio", "qtP", "sero"] },
    // --- Antipsicóticos
    "haloperidol": { nombre: "haloperidol", familias: ["Antipsicóticos"], p: ["qtK", "adop", "v3a4M"] },
    "clorpromazina": { nombre: "clorpromazina", familias: ["Psicofármacos y neurología"], p: ["antimusc", "qtK", "adop", "sed"] },
    "levomepromazina": { nombre: "levomepromazina", alias: ["sinogan"], familias: ["Antipsicóticos"], p: ["antimusc", "qtP", "adop", "sed"] },
    "sulpirida": { nombre: "sulpirida", familias: ["Antipsicóticos"], p: ["qtK", "adop"] },
    "tiaprida": { nombre: "tiaprida", alias: ["tiaprizal"], familias: ["Antipsicóticos"], p: ["qtP", "adop"] },
    "amisulprida": { nombre: "amisulprida", alias: ["solian"], familias: ["Antipsicóticos"], p: ["qtK", "adop"] },
    "pimozida": { nombre: "pimozida", familias: ["Antipsicóticos"], p: ["qtK", "adop", "v3a4X"] },
    "quetiapina": { nombre: "quetiapina", familias: ["Antipsicóticos"], p: ["antimusc", "qtP", "sed", "v3a4X", "vIndR"] },
    "olanzapina": { nombre: "olanzapina", familias: ["Antipsicóticos"], p: ["antimusc", "qtP", "adop", "sed", "v1a2R"] },
    "risperidona": { nombre: "risperidona", familias: ["Antipsicóticos"], p: ["qtP", "adop"] },
    "paliperidona": { nombre: "paliperidona", alias: ["invega", "xeplion"], familias: ["Antipsicóticos"], p: ["qtP", "adop"] },
    "aripiprazol": { nombre: "aripiprazol", familias: ["Antipsicóticos"], p: ["qtP", "adop"] },
    "clozapina": { nombre: "clozapina", familias: ["Antipsicóticos"], p: ["antimusc", "qtP", "sed", "v1a2R"] },
    "lurasidona": { nombre: "lurasidona", familias: ["Antipsicóticos"], p: ["qtP", "adop", "v3a4X", "vIndX"] },
    "ziprasidona": { nombre: "ziprasidona", alias: ["zeldox"], familias: ["Antipsicóticos"], p: ["qtK", "adop"] },
    "sertindol": { nombre: "sertindol", familias: ["Antipsicóticos"], p: ["qtK", "adop", "v3a4X"] },
    // --- Hipnóticos y ansiolíticos
    "alprazolam": { nombre: "alprazolam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd", "v3a4R"] },
    "lorazepam": { nombre: "lorazepam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "lormetazepam": { nombre: "lormetazepam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "diazepam": { nombre: "diazepam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "clonazepam": { nombre: "clonazepam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "midazolam": { nombre: "midazolam", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd", "v3a4R"] },
    "clorazepato": { nombre: "clorazepato dipotasico", alias: ["tranxilium", "clorazepato"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "bromazepam": { nombre: "bromazepam", alias: ["lexatin"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "ketazolam": { nombre: "ketazolam", alias: ["sedotime"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "zolpidem": { nombre: "zolpidem", familias: ["Antidepresivos y ansiolíticos"], p: ["bzd", "v3a4R"] },
    "zopiclona": { nombre: "zopiclona", alias: ["limovan"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "clometiazol": { nombre: "clometiazol", alias: ["distraneurine"], familias: ["Antidepresivos y ansiolíticos"], p: ["bzd"] },
    "hidroxizina": { nombre: "hidroxizina", alias: ["atarax"], familias: ["Antidepresivos y ansiolíticos"], p: ["antimusc", "qtP", "sed"] },
    // --- Analgésicos y opioides
    "morfina": { nombre: "morfina", familias: ["Analgésicos, AINE y opioides"], p: ["opi"] },
    "oxicodona": { nombre: "oxicodona", familias: ["Analgésicos, AINE y opioides"], p: ["opi", "v3a4R"] },
    "fentanilo": { nombre: "fentanilo", familias: ["Analgésicos, AINE y opioides"], p: ["opi", "sero", "v3a4R", "vIndR"] },
    "tramadol": { nombre: "tramadol", familias: ["Analgésicos, AINE y opioides"], p: ["opi", "sero", "v2d6"] },
    "tapentadol": { nombre: "tapentadol", familias: ["Analgésicos, AINE y opioides"], p: ["opi", "sero"] },
    "buprenorfina": { nombre: "buprenorfina", familias: ["Analgésicos, AINE y opioides"], p: ["opi", "qtP", "v3a4R"] },
    "metadona": { nombre: "metadona", alias: ["metasedin", "eptadone"], familias: ["Analgésicos, AINE y opioides"], p: ["opi", "qtK", "sero", "v3a4R", "vIndR"] },
    "codeina": { nombre: "codeina", alias: ["codeisan"], familias: ["Analgésicos, AINE y opioides"], p: ["opi", "v2d6"] },
    "hidromorfona": { nombre: "hidromorfona", alias: ["jurnista", "palladone"], familias: ["Analgésicos, AINE y opioides"], p: ["opi"] },
    "ibuprofeno": { nombre: "ibuprofeno", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "naproxeno": { nombre: "naproxeno", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "diclofenaco": { nombre: "diclofenaco", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "dexketoprofeno": { nombre: "dexketoprofeno", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "celecoxib": { nombre: "celecoxib", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "etoricoxib": { nombre: "etoricoxib", familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "ketoprofeno": { nombre: "ketoprofeno", alias: ["orudis", "fastum"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "piroxicam": { nombre: "piroxicam", alias: ["feldene"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "meloxicam": { nombre: "meloxicam", alias: ["movalis"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "aceclofenaco": { nombre: "aceclofenaco", alias: ["airtal"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "ketorolaco": { nombre: "ketorolaco", alias: ["toradol"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "indometacina": { nombre: "indometacina", alias: ["inacid"], familias: ["Analgésicos, AINE y opioides"], p: ["nefrotox", "aine"] },
    "metamizol": { nombre: "metamizol", familias: ["Analgésicos, AINE y opioides"], p: ["ind3a4M", "metamizol", "mielo"] },
    "paracetamol": { nombre: "paracetamol", familias: ["Analgésicos, AINE y opioides"], p: ["paracetamol"] },
    // --- Corticoides
    "prednisona": { nombre: "prednisona", familias: ["Corticoides"], p: ["vIndR", "corti"] },
    "prednisolona": { nombre: "prednisolona", familias: ["Corticoides"], p: ["vIndR", "corti"] },
    "metilprednisolona": { nombre: "metilprednisolona", familias: ["Corticoides"], p: ["corti", "vIndR"] },
    "deflazacort": { nombre: "deflazacort", familias: ["Corticoides"], p: ["vIndR", "corti"] },
    "dexametasona": { nombre: "dexametasona", familias: ["Corticoides"], p: ["ind3a4M", "corti", "vIndR"] },
    "hidrocortisona": { nombre: "hidrocortisona", familias: ["Corticoides"], p: ["vIndR", "corti"] },
    "budesonida": { nombre: "budesonida", familias: ["Corticoides"], p: ["corinh"] },
    "fluticasona": { nombre: "fluticasona", familias: ["Corticoides"], p: ["corinh"] },
    "mometasona": { nombre: "mometasona", familias: ["Corticoides"], p: ["corinh"] },
    // --- Antihipertensivos y cardiovasculares
    "enalapril": { nombre: "enalapril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "ramipril": { nombre: "ramipril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "lisinopril": { nombre: "lisinopril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "perindopril": { nombre: "perindopril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "captopril": { nombre: "captopril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "trandolapril": { nombre: "trandolapril", alias: ["gopten"], familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "fosinopril": { nombre: "fosinopril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "quinapril": { nombre: "quinapril", alias: ["acuprel"], familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "benazepril": { nombre: "benazepril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "cilazapril": { nombre: "cilazapril", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "zofenopril": { nombre: "zofenopril", alias: ["zofenil"], familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ieca"] },
    "losartan": { nombre: "losartan", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "valsartan": { nombre: "valsartán", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "candesartan": { nombre: "candesartan", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "irbesartan": { nombre: "irbesartan", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "olmesartan": { nombre: "olmesartan", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "telmisartan": { nombre: "telmisartan", familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "eprosartan": { nombre: "eprosartán", alias: ["eprosartan", "futuran", "navixen"], familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "ara2"] },
    "sacubitrilo": { nombre: "sacubitrilo", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["ras", "arni"] },
    "aliskiren": { nombre: "aliskiren", alias: ["rasilez", "aliskireno"], familias: ["Cardiovascular / antihipertensivos"], p: ["ras", "alisk"] },
    "espironolactona": { nombre: "espironolactona", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["antiald"] },
    "eplerenona": { nombre: "eplerenona", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["antiald", "v3a4X"] },
    "finerenona": { nombre: "finerenona", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["antiald", "v3a4X"] },
    "amilorida": { nombre: "amilorida", familias: ["Cardiovascular y diuréticos"], p: ["ahorrK"] },
    "triamtereno": { nombre: "triamtereno", familias: ["Cardiovascular y diuréticos"], p: ["ahorrK"] },
    "furosemida": { nombre: "furosemida", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["diur"] },
    "torasemida": { nombre: "torasemida", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["diur"] },
    "bumetanida": { nombre: "bumetanida", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["diur"] },
    "hidroclorotiazida": { nombre: "hidroclorotiazida", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["diur", "tiaz"] },
    "clortalidona": { nombre: "clortalidona", alias: ["hygroton"], familias: ["Cardiovascular / antihipertensivos"], p: ["diur", "tiaz"] },
    "indapamida": { nombre: "indapamida", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["diur", "tiaz", "qtP"] },
    "bisoprolol": { nombre: "bisoprolol", familias: ["Cardiovascular / antihipertensivos"], p: ["bb"] },
    "atenolol": { nombre: "atenolol", familias: ["Cardiovascular / antihipertensivos"], p: ["bb"] },
    "metoprolol": { nombre: "metoprolol", familias: ["Cardiovascular / antihipertensivos"], p: ["bb", "v2d6"] },
    "carvedilol": { nombre: "carvedilol", familias: ["Cardiovascular / antihipertensivos"], p: ["bbNoSel", "bb"] },
    "nebivolol": { nombre: "nebivolol", familias: ["Cardiovascular / antihipertensivos"], p: ["bb", "v2d6"] },
    "propranolol": { nombre: "propranolol", familias: ["Cardiovascular / antihipertensivos"], p: ["bbNoSel", "bb"] },
    "sotalol": { nombre: "sotalol", familias: ["Antiarrítmicos"], p: ["bbNoSel", "bb", "qtK"] },
    "verapamilo": { nombre: "verapamilo", familias: ["Cardiovascular / antihipertensivos"], p: ["nodhp", "i3a4M", "ipgp"] },
    "diltiazem": { nombre: "diltiazem", familias: ["Cardiovascular / antihipertensivos"], p: ["nodhp", "i3a4M"] },
    "amlodipino": { nombre: "amlodipino", familias: ["Cardiovascular / antihipertensivos"], p: ["simva20"] },
    "lercanidipino": { nombre: "lercanidipino", familias: ["Cardiovascular / antihipertensivos"], p: ["v3a4X"] },
    "nifedipino": { nombre: "nifedipino", familias: ["Cardiovascular / antihipertensivos"], p: ["v3a4R", "vIndR"] },
    "digoxina": { nombre: "digoxina", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["bradi", "vpgp", "digox"] },
    "amiodarona": { nombre: "amiodarona", familias: ["Antiarrítmicos"], p: ["i3a4M", "qtK", "qtX", "bradi", "ipgp", "i2c9", "simva20"] },
    "dronedarona": { nombre: "dronedarona", familias: ["Antiarrítmicos"], p: ["ipgpEdox", "qtK", "bradi", "ipgp", "i3a4M", "v3a4X"] },
    "flecainida": { nombre: "flecainida", familias: ["Antiarrítmicos"], p: ["qtK", "v2d6"] },
    "quinidina": { nombre: "quinidina", familias: ["Cardiovascular / antihipertensivos"], p: ["qtK", "ipgp", "i2d6"] },
    "hidroquinidina": { nombre: "hidroquinidina", alias: ["serecor"], familias: ["Cardiovascular / antihipertensivos"], p: ["qtK"] },
    "disopiramida": { nombre: "disopiramida", alias: ["dicorynan"], familias: ["Cardiovascular / antihipertensivos"], p: ["qtK"] },
    "propafenona": { nombre: "propafenona", familias: ["Antiarrítmicos"], p: ["qtP", "v2d6", "ipgp"] },
    "ivabradina": { nombre: "ivabradina", familias: ["Insuficiencia cardiaca / diuréticos"], p: ["bradi", "qtP", "v3a4X", "ivab"] },
    "ranolazina": { nombre: "ranolazina", familias: ["Pendiente de clasificación"], p: ["qtP", "v3a4X", "ipgp"] },
    "cilostazol": { nombre: "cilostazol", familias: ["Anticoagulantes y antiagregantes"], p: ["qtK", "aplaq", "v3a4R"] },
    "nitroglicerina": { nombre: "nitroglicerina", familias: ["Cardiovascular / antihipertensivos"], p: ["nitrato"] },
    "mononitrato de isosorbida": { nombre: "mononitrato de isosorbida", alias: ["isosorbida", "uniket", "cardionil"], familias: ["Cardiovascular / antihipertensivos"], p: ["nitrato"] },
    "dinitrato de isosorbida": { nombre: "dinitrato de isosorbida", alias: ["iso lacer"], familias: ["Cardiovascular / antihipertensivos"], p: ["nitrato"] },
    "sildenafilo": { nombre: "sildenafilo", alias: ["viagra", "revatio", "sildenafil"], familias: ["Nefrourología"], p: ["pde5", "v3a4R"] },
    "tadalafilo": { nombre: "tadalafilo", alias: ["cialis", "tadalafil"], familias: ["Nefrourología"], p: ["pde5", "v3a4R"] },
    "vardenafilo": { nombre: "vardenafilo", alias: ["levitra"], familias: ["Nefrourología"], p: ["pde5", "v3a4X"] },
    "avanafilo": { nombre: "avanafilo", alias: ["spedra"], familias: ["Nefrourología"], p: ["pde5", "v3a4X"] },
    "alfuzosina": { nombre: "alfuzosina", familias: ["Nefrourología"], p: ["alfa", "v3a4X"] },
    "tamsulosina": { nombre: "tamsulosina", familias: ["Digestivo y otros"], p: ["alfa", "v3a4R"] },
    "doxazosina": { nombre: "doxazosina", alias: ["carduran", "progandol"], familias: ["Nefrourología"], p: ["alfa"] },
    "terazosina": { nombre: "terazosina", alias: ["deflox", "magnurol"], familias: ["Nefrourología"], p: ["alfa"] },
    "silodosina": { nombre: "silodosina", alias: ["urorec", "silodyx"], familias: ["Nefrourología"], p: ["alfa", "v3a4R"] },
    "mirabegron": { nombre: "mirabegron", alias: ["betmiga"], familias: ["Nefrourología"], p: ["i2d6"] },
    "oxibutinina": { nombre: "oxibutinina", alias: ["ditropan", "kentera"], familias: ["Nefrourología"], p: ["antimusc"] },
    "tolterodina": { nombre: "tolterodina", alias: ["detrusitol", "urotrol"], familias: ["Nefrourología"], p: ["antimusc", "qtP"] },
    "solifenacina": { nombre: "solifenacina", alias: ["vesicare"], familias: ["Nefrourología"], p: ["antimusc", "qtP"] },
    "fesoterodina": { nombre: "fesoterodina", alias: ["toviaz"], familias: ["Nefrourología"], p: ["antimusc"] },
    "trospio": { nombre: "trospio", alias: ["uraplex", "cloruro de trospio"], familias: ["Nefrourología"], p: ["antimusc"] },
    // --- Hipolipemiantes
    "simvastatina": { nombre: "simvastatina", familias: ["Hipolipemiantes"], p: ["v3a4X", "simva", "estatina"] },
    "lovastatina": { nombre: "lovastatina", familias: ["Cardiovascular / hipolipemiantes"], p: ["v3a4X", "simva", "estatina"] },
    "atorvastatina": { nombre: "atorvastatina", familias: ["Hipolipemiantes"], p: ["v3a4R", "estatina_ciclo", "estatina"] },
    "rosuvastatina": { nombre: "rosuvastatina", familias: ["Hipolipemiantes"], p: ["estatina_ciclo", "estatina"] },
    "pravastatina": { nombre: "pravastatina", familias: ["Hipolipemiantes"], p: ["estatina"] },
    "pitavastatina": { nombre: "pitavastatina", alias: ["livazo"], familias: ["Hipolipemiantes"], p: ["estatina"] },
    "fluvastatina": { nombre: "fluvastatina", alias: ["lescol"], familias: ["Hipolipemiantes"], p: ["estatina"] },
    "fenofibrato": { nombre: "fenofibrato", alias: ["secalip", "supralip"], familias: ["Hipolipemiantes"], p: ["fibrato"] },
    "bezafibrato": { nombre: "bezafibrato", alias: ["difaterol"], familias: ["Hipolipemiantes"], p: ["fibrato"] },
    "gemfibrozilo": { nombre: "gemfibrozilo", familias: ["Hipolipemiantes"], p: ["gemfi", "fibrato", "i2c8"] },
    // --- Anticoagulantes y antiagregantes
    "acenocumarol": { nombre: "acenocumarol", familias: ["Anticoagulantes y antiagregantes"], alias: ["sintrom"], p: ["acoag", "avk"] },
    "warfarina": { nombre: "warfarina", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "avk"] },
    "apixaban": { nombre: "apixabán", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "acod3a4"] },
    "rivaroxaban": { nombre: "rivaroxaban", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "acod3a4"] },
    "edoxaban": { nombre: "edoxaban", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "vpgp"] },
    "dabigatran": { nombre: "dabigatrán", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "vpgp", "dabi"] },
    "enoxaparina": { nombre: "enoxaparina", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "bemiparina": { nombre: "bemiparina", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "heparina": { nombre: "heparina", familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "tinzaparina": { nombre: "tinzaparina", alias: ["innohep"], familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "dalteparina": { nombre: "dalteparina", alias: ["fragmin"], familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "nadroparina": { nombre: "nadroparina", alias: ["fraxiparina"], familias: ["Anticoagulantes y antiagregantes"], p: ["acoag", "hiperK"] },
    "fondaparinux": { nombre: "fondaparinux", alias: ["arixtra"], familias: ["Anticoagulantes y antiagregantes"], p: ["acoag"] },
    "acido acetilsalicilico": { nombre: "acido acetilsalicilico", familias: ["Anticoagulantes y antiagregantes"], alias: ["aas"], p: ["aplaq"] },
    "clopidogrel": { nombre: "clopidogrel", familias: ["Anticoagulantes y antiagregantes"], p: ["aplaq", "clopi", "i2c8M"] },
    "prasugrel": { nombre: "prasugrel", familias: ["Anticoagulantes y antiagregantes"], p: ["aplaq"] },
    "ticagrelor": { nombre: "ticagrelor", familias: ["Anticoagulantes y antiagregantes"], p: ["aplaq", "v3a4X", "vIndR", "simva40"] },
    "dipiridamol": { nombre: "dipiridamol", alias: ["persantin"], familias: ["Anticoagulantes y antiagregantes"], p: ["aplaq"] },
    // --- Inmunosupresores y reumatología
    "tacrolimus": { nombre: "tacrolimus", familias: ["Inmunosupresores y reumatología"], alias: ["prograf"], p: ["calcineu", "v3a4M", "vIndR", "hiperK", "qtP"] },
    "ciclosporina": { nombre: "ciclosporina", familias: ["Inmunosupresores y reumatología"], p: ["ipgpEdox", "calcineu", "nefrotox", "v3a4M", "vIndR", "hiperK", "ipgp", "ciclo"] },
    "everolimus": { nombre: "everolimus", familias: ["Inmunosupresores"], p: ["v3a4M", "vIndR"] },
    "sirolimus": { nombre: "sirolimus", familias: ["Inmunosupresores"], p: ["v3a4M", "vIndR"] },
    "azatioprina": { nombre: "azatioprina", familias: ["Inmunosupresores y reumatología"], p: ["mielo", "tiopur"] },
    "mercaptopurina": { nombre: "mercaptopurina", alias: ["xaluprine"], familias: ["Inmunosupresores y reumatología"], p: ["mielo", "tiopur"] },
    "metotrexato": { nombre: "metotrexato", familias: ["Inmunosupresores y reumatología"], p: ["nefrotox", "mielo", "mtx"] },
    "micofenolato": { nombre: "micofenolato", familias: ["Inmunosupresores y reumatología"], p: [] },
    "alopurinol": { nombre: "alopurinol", familias: ["Inmunosupresores y reumatología"], p: ["xo"] },
    "febuxostat": { nombre: "febuxostat", familias: ["Inmunosupresores y reumatología"], p: ["xo", "febux"] },
    "colchicina": { nombre: "colchicina", familias: ["Inmunosupresores y reumatología"], p: ["mielo", "colch"] },
    // --- Digestivo
    "omeprazol": { nombre: "omeprazol", familias: ["Digestivo y otros"], p: ["ibp", "i2c19", "qtP"] },
    "esomeprazol": { nombre: "esomeprazol", familias: ["Digestivo y otros"], p: ["ibp", "i2c19", "qtP"] },
    "pantoprazol": { nombre: "pantoprazol", familias: ["Digestivo y otros"], p: ["ibp", "qtP"] },
    "lansoprazol": { nombre: "lansoprazol", familias: ["Digestivo y otros"], p: ["ibp", "qtP"] },
    "rabeprazol": { nombre: "rabeprazol", familias: ["Digestivo"], p: ["ibp"] },
    "dexlansoprazol": { nombre: "dexlansoprazol", familias: ["Digestivo"], p: ["ibp"] },
    "famotidina": { nombre: "famotidina", alias: ["famoxal"], familias: ["Digestivo"], p: ["antiH2"] },
    "ranitidina": { nombre: "ranitidina", alias: ["zantac"], familias: ["Digestivo"], p: ["antiH2"] },
    "mesalazina": { nombre: "mesalazina", alias: ["claversal", "pentasa", "lixacol", "salofalk"], familias: ["Digestivo"], p: ["tpmt"] },
    "sulfasalazina": { nombre: "sulfasalazina", alias: ["salazopyrina"], familias: ["Digestivo"], p: ["tpmt"] },
    "domperidona": { nombre: "domperidona", familias: ["Digestivo y otros"], p: ["qtK", "qtX", "v3a4X"] },
    "metoclopramida": { nombre: "metoclopramida", familias: ["Digestivo y otros"], p: ["adop", "qtP"] },
    "ondansetron": { nombre: "ondansetron", familias: ["Digestivo y otros"], p: ["qtK", "sero"] },
    "loperamida": { nombre: "loperamida", familias: ["Digestivo y otros"], p: ["qtP"] },
    "almagato": { nombre: "almagato", alias: ["almax"], familias: ["Digestivo"], p: ["cation"] },
    "magaldrato": { nombre: "magaldrato", alias: ["minoton"], familias: ["Digestivo"], p: ["cation"] },
    "sucralfato": { nombre: "sucralfato", familias: ["Digestivo y otros"], p: ["cation"] },
    "hierro": { nombre: "hierro", alias: ["sulfato ferroso", "lactato ferroso", "tardyferon", "glutaferro", "normoferro", "kilor", "ferbisol"], familias: ["Digestivo y otros"], p: ["cation"] },
    "ferroglicina sulfato": { nombre: "ferroglicina sulfato", alias: ["ferroglicina", "ferplex", "ferrocur"], familias: ["Digestivo y otros"], p: ["cation"] },
    "hierro gluconato": { nombre: "hierro gluconato", alias: ["gluconato ferroso", "losferron"], familias: ["Digestivo y otros"], p: ["cation"] },
    "carbonato calcico": { nombre: "carbonato calcico", alias: ["calcio", "mastical", "caosina", "natecal", "ideos", "calcio/colecalciferol", "carbonato calcico/colecalciferol"], familias: ["Digestivo y otros"], p: ["cation"] },
    "magnesio": { nombre: "magnesio", alias: ["magnesioboi", "lactato de magnesio", "oxido de magnesio"], familias: ["Digestivo y otros"], p: ["cation"] },
    "levotiroxina": { nombre: "levotiroxina", familias: ["Diabetes y endocrinología", "Digestivo y otros"], p: ["quel"] },
    "alendronato": { nombre: "alendronato", familias: ["Digestivo y otros"], p: ["quel"] },
    "risedronato": { nombre: "risedronato", alias: ["actonel"], familias: ["Digestivo y otros"], p: ["quel"] },
    "cloruro potasico": { nombre: "cloruro potasico", alias: ["potasio", "potasion", "boi-k", "boi k"], familias: ["Digestivo y otros"], p: ["supK"] },
    // --- Diabetes
    "gliclazida": { nombre: "gliclazida", familias: ["Diabetes y endocrinología"], p: ["adiab", "su", "hipoglu"] },
    "glimepirida": { nombre: "glimepirida", familias: ["Diabetes y endocrinología"], p: ["adiab", "su", "hipoglu"] },
    "glibenclamida": { nombre: "glibenclamida", alias: ["daonil"], familias: ["Diabetes y endocrinología"], p: ["adiab", "su", "hipoglu"] },
    "repaglinida": { nombre: "repaglinida", familias: ["Diabetes y endocrinología"], p: ["adiab", "v3a4R", "su", "hipoglu", "v2c8", "v2c8X"] },
    "insulina": { nombre: "insulina", alias: ["insulina glargina", "insulina glulisina", "insulina aspart", "insulina lispro", "insulina detemir", "insulina degludec", "insulina nph", "lantus", "toujeo", "abasaglar", "tresiba", "levemir", "humalog", "novorapid", "apidra", "fiasp", "humulina", "insulatard", "actrapid", "ryzodeg", "novomix", "humalog mix"], familias: ["Diabetes y endocrinología"], p: ["adiab", "hipoglu"] },
    "pioglitazona": { nombre: "pioglitazona", alias: ["actos", "glustin"], familias: ["Diabetes y endocrinología"], p: ["adiab", "v2c8"] },
    "metformina": { nombre: "metformina", alias: ["dianben"], familias: ["Diabetes y endocrinología"], p: ["adiab", "metf"] },
    "empagliflozina": { nombre: "empagliflozina", alias: ["jardiance"], familias: ["Diabetes y endocrinología"], p: ["adiab", "isglt2"] },
    "dapagliflozina": { nombre: "dapagliflozina", alias: ["forxiga"], familias: ["Diabetes y endocrinología"], p: ["adiab", "isglt2"] },
    "canagliflozina": { nombre: "canagliflozina", alias: ["invokana"], familias: ["Diabetes y endocrinología"], p: ["adiab", "isglt2"] },
    "ertugliflozina": { nombre: "ertugliflozina", alias: ["steglatro"], familias: ["Diabetes y endocrinología"], p: ["adiab", "isglt2"] },
    // --- Neurología
    "levodopa": { nombre: "levodopa", familias: ["Neurología y dolor neuropático"], p: ["dopa"] },
    "pramipexol": { nombre: "pramipexol", familias: ["Neurología y dolor neuropático"], p: ["dopa"] },
    "ropinirol": { nombre: "ropinirol", familias: ["Neurología y dolor neuropático"], p: ["dopa", "v1a2R"] },
    "rotigotina": { nombre: "rotigotina", alias: ["neupro"], familias: ["Neurología y dolor neuropático"], p: ["dopa"] },
    "rasagilina": { nombre: "rasagilina", alias: ["azilect"], familias: ["Neurología y dolor neuropático"], p: ["imao"] },
    "selegilina": { nombre: "selegilina", alias: ["plurimen"], familias: ["Neurología y dolor neuropático"], p: ["imao"] },
    "safinamida": { nombre: "safinamida", alias: ["xadago"], familias: ["Neurología y dolor neuropático"], p: ["imao"] },
    "donepezilo": { nombre: "donepezilo", alias: ["aricept"], familias: ["Neurología y dolor neuropático"], p: ["acei", "qtK", "bradi"] },
    "rivastigmina": { nombre: "rivastigmina", alias: ["exelon", "prometax"], familias: ["Neurología y dolor neuropático"], p: ["acei", "bradi"] },
    "galantamina": { nombre: "galantamina", alias: ["reminyl"], familias: ["Neurología y dolor neuropático"], p: ["acei", "bradi", "qtP"] },
    "tizanidina": { nombre: "tizanidina", familias: ["Neurología y dolor neuropático"], p: ["v1a2X"] },
    "biperideno": { nombre: "biperideno", alias: ["akineton"], familias: ["Neurología y dolor neuropático"], p: ["antimusc"] },
    "trihexifenidilo": { nombre: "trihexifenidilo", alias: ["artane"], familias: ["Neurología y dolor neuropático"], p: ["antimusc"] },
    "sumatriptan": { nombre: "sumatriptan", alias: ["imigran"], familias: ["Neurología y dolor neuropático"], p: ["sero"] },
    "zolmitriptan": { nombre: "zolmitriptan", alias: ["zomig"], familias: ["Neurología y dolor neuropático"], p: ["sero"] },
    "rizatriptan": { nombre: "rizatriptan", alias: ["maxalt"], familias: ["Neurología y dolor neuropático"], p: ["sero"] },
    // --- Respiratorio
    "teofilina": { nombre: "teofilina", familias: ["Respiratorio"], p: ["teo", "v3a4M", "vIndR", "v1a2R"] },
    "ipratropio": { nombre: "ipratropio", alias: ["atrovent"], familias: ["Respiratorio"], p: ["lama"] },
    "tiotropio": { nombre: "tiotropio", alias: ["spiriva", "braltus"], familias: ["Respiratorio"], p: ["lama"] },
    "aclidinio": { nombre: "aclidinio", alias: ["eklira", "bretaris"], familias: ["Respiratorio"], p: ["lama"] },
    "umeclidinio": { nombre: "umeclidinio", alias: ["incruse"], familias: ["Respiratorio"], p: ["lama"] },
    "glicopirronio": { nombre: "glicopirronio", alias: ["seebri", "tovanor"], familias: ["Respiratorio"], p: ["lama"] },
    "salbutamol": { nombre: "salbutamol", alias: ["ventolin", "ventoaldo"], familias: ["Respiratorio"], p: ["beta2"] },
    "terbutalina": { nombre: "terbutalina", alias: ["terbasmin"], familias: ["Respiratorio"], p: ["beta2"] },
    "formoterol": { nombre: "formoterol", alias: ["oxis", "foradil"], familias: ["Respiratorio"], p: ["beta2"] },
    "indacaterol": { nombre: "indacaterol", alias: ["onbrez", "oslif"], familias: ["Respiratorio"], p: ["beta2"] },
    "olodaterol": { nombre: "olodaterol", alias: ["striverdi"], familias: ["Respiratorio"], p: ["beta2"] },
    "vilanterol": { nombre: "vilanterol", familias: ["Respiratorio"], p: ["beta2"] },
    "salmeterol": { nombre: "salmeterol", familias: ["Respiratorio"], p: ["v3a4R", "beta2"] },
    // --- Otros
    "tamoxifeno": { nombre: "tamoxifeno", alias: ["nolvadex"], familias: ["Pendiente de clasificación"], p: ["v2d6", "qtP"] },
    "anticonceptivo hormonal": { nombre: "anticonceptivo hormonal", alias: ["etinilestradiol", "levonorgestrel", "desogestrel", "drospirenona", "yasmin", "cerazet"], familias: ["Diabetes y endocrinología"], p: ["vIndR", "anticonc"] },
    "hiperico": { nombre: "hiperico", alias: ["hierba de san juan", "hypericum"], familias: ["Pendiente de clasificación"], p: ["ind3a4P", "sero"] },
    "meropenem": { nombre: "meropenem", familias: ["Antibióticos"], p: ["carbapenem"] },
    "ertapenem": { nombre: "ertapenem", familias: ["Antibióticos"], p: ["carbapenem"] },
    "imipenem": { nombre: "imipenem", alias: ["tienam", "imipenem/cilastatina"], familias: ["Antibióticos"], p: ["carbapenem"] },
    // Solo para reconocer el nombre (venían de la base por parejas, retirada el 26/12/2026).
    "abacavir": { nombre: "abacavir", familias: ["Antirretrovirales"], p: [] },
    "aciclovir": { nombre: "aciclovir", familias: ["Antifúngicos y antivirales"], p: [] },
    "acido bempedoico": { nombre: "acido bempedoico", familias: ["Hipolipemiantes"], p: [] },
    "acido clavulanico": { nombre: "acido clavulanico", familias: ["Antibióticos"], p: [] },
    "adenosina": { nombre: "adenosina", familias: ["Antiarrítmicos"], p: [] },
    "beclometasona": { nombre: "beclometasona", familias: ["Corticoides"], p: [] },
    "cefazolina": { nombre: "cefazolina", familias: ["Antibióticos"], p: [] },
    "cefepima": { nombre: "cefepima", familias: ["Antibióticos"], p: [] },
    "cefotaxima": { nombre: "cefotaxima", familias: ["Antibióticos"], p: [] },
    "ceftriaxona": { nombre: "ceftriaxona", familias: ["Antibióticos"], p: [] },
    "clindamicina": { nombre: "clindamicina", familias: ["Antibióticos"], p: [] },
    "colecalciferol": { nombre: "colecalciferol", familias: ["Digestivo y otros"], p: [] },
    "daptomicina": { nombre: "daptomicina", familias: ["Antibióticos"], p: [] },
    "dulaglutida": { nombre: "dulaglutida", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "emtricitabina": { nombre: "emtricitabina", familias: ["Antirretrovirales"], p: [] },
    "ezetimiba": { nombre: "ezetimiba", familias: ["Hipolipemiantes"], p: [] },
    "fosfomicina": { nombre: "fosfomicina", familias: ["Antibióticos"], p: [] },
    "ganciclovir": { nombre: "ganciclovir", familias: ["Antifúngicos y antivirales"], p: [] },
    "hidralazina": { nombre: "hidralazina", familias: ["Cardiovascular / antihipertensivos"], p: [] },
    "lamivudina": { nombre: "lamivudina", familias: ["Antirretrovirales"], p: [] },
    "leflunomida": { nombre: "leflunomida", familias: ["Inmunosupresores y reumatología"], p: [] },
    "linagliptina": { nombre: "linagliptina", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "liraglutida": { nombre: "liraglutida", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "montelukast": { nombre: "montelukast", familias: ["Respiratorio"], p: [] },
    "nimodipino": { nombre: "nimodipino", familias: ["Cardiovascular / antihipertensivos"], p: [] },
    "nitrofurantoina": { nombre: "nitrofurantoina", familias: ["Antibióticos"], p: [] },
    "oseltamivir": { nombre: "oseltamivir", familias: ["Antifúngicos y antivirales"], p: [] },
    "piperacilina": { nombre: "piperacilina", familias: ["Antibióticos"], p: [] },
    "ribavirina": { nombre: "ribavirina", familias: ["Antifúngicos y antivirales"], p: [] },
    "roflumilast": { nombre: "roflumilast", familias: ["Respiratorio"], p: [] },
    "semaglutida": { nombre: "semaglutida", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "sitagliptina": { nombre: "sitagliptina", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "tazobactam": { nombre: "tazobactam", familias: ["Antibióticos"], p: [] },
    "teicoplanina": { nombre: "teicoplanina", familias: ["Antibióticos"], p: [] },
    "tenofovir alafenamida": { nombre: "tenofovir alafenamida", familias: ["Antirretrovirales"], p: [] },
    "tenofovir disoproxilo": { nombre: "tenofovir disoproxilo", familias: ["Antirretrovirales"], p: [] },
    "tirzepatida": { nombre: "tirzepatida", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "urapidilo": { nombre: "urapidilo", familias: ["Cardiovascular / antihipertensivos"], p: [] },
    "valaciclovir": { nombre: "valaciclovir", familias: ["Antifúngicos y antivirales"], p: [] },
    "vildagliptina": { nombre: "vildagliptina", familias: ["Diabetes y endocrinología"], p: ["adiab"] },
    "zidovudina": { nombre: "zidovudina", familias: ["Antifúngicos y antivirales"], p: [] }
  };
  var QT = ["crediblemeds"];
  var CYP = ["fda_cyp", "flockhart"];
  var COMBINACIONES = [
    { id: "biktarvy", marca: "Biktarvy", alias: ["biktarvy"], componentes: ["bictegravir", "emtricitabina", "tenofovir alafenamida"] },
    { id: "dovato", marca: "Dovato", alias: ["dovato"], componentes: ["dolutegravir", "lamivudina"] },
    { id: "triumeq", marca: "Triumeq", alias: ["triumeq"], componentes: ["dolutegravir", "abacavir", "lamivudina"] },
    { id: "symtuza", marca: "Symtuza", alias: ["symtuza"], componentes: ["darunavir", "cobicistat", "emtricitabina", "tenofovir alafenamida"] },
    { id: "genvoya", marca: "Genvoya", alias: ["genvoya"], componentes: ["elvitegravir", "cobicistat", "emtricitabina", "tenofovir alafenamida"] },
    { id: "odefsey", marca: "Odefsey", alias: ["odefsey"], componentes: ["emtricitabina", "rilpivirina", "tenofovir alafenamida"] },
    { id: "juluca", marca: "Juluca", alias: ["juluca"], componentes: ["dolutegravir", "rilpivirina"] },
    { id: "delstrigo", marca: "Delstrigo", alias: ["delstrigo"], componentes: ["doravirina", "lamivudina", "tenofovir disoproxilo"] },
    { id: "eviplera", marca: "Eviplera", alias: ["eviplera"], componentes: ["emtricitabina", "rilpivirina", "tenofovir disoproxilo"] },
    { id: "kivexa", marca: "Kivexa", alias: ["kivexa"], componentes: ["abacavir", "lamivudina"] }
  ];
  var REGLAS = [
    // ---------- QT ----------
    {
      id: "G-QT-01",
      a: "qtX",
      b: "qtK",
      categoria: "contraindicacion",
      consecuencia: "Prolongación aditiva del QT y riesgo de torsade de pointes.",
      actuacion: "Su ficha técnica contraindica el uso con otros fármacos que alargan el QT: elegir una alternativa sin efecto sobre el QT.",
      mecanismo: "Efecto farmacodinámico aditivo sobre la repolarización ventricular.",
      fuentes: ["ft_escitalopram", "ft_domperidona", ...QT]
    },
    {
      id: "G-QT-05",
      a: "=amiodarona",
      b: "=flecainida",
      categoria: "contraindicacion",
      consecuencia: "Prolongación del QT y aumento de las concentraciones de flecainida.",
      actuacion: "No asociar. Si no hay alternativa, la ficha de amiodarona indica reducir la flecainida a la mitad y vigilar de cerca.",
      mecanismo: "Efecto aditivo sobre la repolarización e inhibición de CYP2D6.",
      fuentes: ["ft_amiodarona"]
    },
    {
      id: "G-QT-02",
      a: "qtX",
      b: "qtP",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Posible prolongación aditiva del QT.",
      actuacion: "Su ficha técnica contraindica asociarlo con fármacos que alargan el QT; valorar alternativa o, si se mantiene, ECG basal y control de K y Mg.",
      mecanismo: "Efecto aditivo sobre la repolarización (el segundo fármaco tiene riesgo posible o condicional).",
      fuentes: ["ft_escitalopram", "ft_domperidona", ...QT]
    },
    {
      id: "G-QT-03",
      a: "qtK",
      b: "qtK",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Prolongación aditiva del QT y riesgo de torsade de pointes.",
      actuacion: "Evitar la asociación si hay alternativa. Si se mantiene: ECG basal y tras el inicio, corregir K y Mg, revisar otros factores (bradicardia, cardiopatía, edad, mujer).",
      mecanismo: "Dos fármacos con riesgo conocido de torsade de pointes.",
      fuentes: QT
    },
    {
      id: "G-QT-04",
      a: "qtK",
      b: "qtP",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Posible prolongación aditiva del QT.",
      actuacion: "Vigilar si hay otros factores de riesgo (QT basal largo, hipopotasemia, hipomagnesemia, bradicardia, cardiopatía estructural): ECG si coinciden.",
      mecanismo: "Riesgo conocido más riesgo posible o condicional.",
      fuentes: QT
    },
    // ---------- Serotoninérgicos ----------
    {
      id: "G-SER-01",
      a: "imao",
      b: "sero",
      categoria: "contraindicacion",
      consecuencia: "Síndrome serotoninérgico (agitación, hipertermia, mioclonías, inestabilidad autonómica).",
      actuacion: "No asociar. Respetar los periodos de lavado de la ficha técnica al cambiar entre ellos; linezolid solo con vigilancia estrecha si no hay alternativa.",
      mecanismo: "Inhibición de la MAO más aumento de serotonina sináptica.",
      fuentes: ["ft_escitalopram"]
    },
    {
      id: "G-SER-02",
      a: "sero",
      b: "sero",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Riesgo de síndrome serotoninérgico, sobre todo al iniciar o subir dosis.",
      actuacion: "Revisar si ambos son necesarios; informar de los síntomas de alarma y vigilar al subir dosis.",
      mecanismo: "Efecto serotoninérgico aditivo.",
      fuentes: ["ft_tramadol", "ft_escitalopram"]
    },
    // ---------- Depresión del SNC ----------
    {
      id: "G-SNC-01",
      a: "opi",
      b: "bzd",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Sedación profunda, depresión respiratoria, coma y muerte.",
      actuacion: "Asociar solo si no hay alternativa: dosis mínimas, duración corta, vigilar sedación y respiración, informar al paciente y cuidadores.",
      mecanismo: "Depresión aditiva del SNC.",
      fuentes: ["aemps_opioides", "ft_tramadol"]
    },
    {
      id: "G-SNC-02",
      a: "opi",
      b: "gaba",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Depresión respiratoria y sedación.",
      actuacion: "Dosis bajas de inicio y subida lenta; vigilar sobre todo en mayores, EPOC, insuficiencia renal o dosis altas.",
      mecanismo: "Depresión aditiva del SNC.",
      fuentes: ["aemps_opioides"]
    },
    {
      id: "G-SNC-03",
      a: "opi",
      b: "sed",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Sedación aditiva y riesgo de caídas o depresión respiratoria.",
      actuacion: "Vigilar sedación, especialmente en mayores; usar la menor dosis eficaz.",
      mecanismo: "Depresión aditiva del SNC.",
      fuentes: ["aemps_opioides"]
    },
    {
      id: "G-SNC-04",
      a: "bzd",
      b: "bzd",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Duplicidad de benzodiacepinas o hipnóticos: sedación, caídas y deterioro cognitivo.",
      actuacion: "Revisar la indicación y dejar uno solo; retirada gradual.",
      mecanismo: "Mismo mecanismo (receptor GABA-A).",
      fuentes: ["aemps_opioides"]
    },
    {
      id: "G-SNC-05",
      a: "bzd",
      b: "gaba",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Sedación aditiva, caídas y depresión respiratoria.",
      actuacion: "Vigilar sedación, especialmente en mayores.",
      mecanismo: "Depresión aditiva del SNC.",
      fuentes: ["aemps_opioides"]
    },
    {
      id: "G-SNC-06",
      a: "opi",
      b: "opi",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Duplicidad de opioides: más riesgo de sedación y depresión respiratoria.",
      actuacion: "Comprobar que uno es de rescate y que la dosis total equivalente es adecuada.",
      mecanismo: "Mismo mecanismo (receptor mu).",
      fuentes: ["aemps_opioides"]
    },
    // ---------- Potasio, riñón y SRA ----------
    {
      id: "G-K-01",
      a: "arni",
      b: "ieca",
      categoria: "contraindicacion",
      consecuencia: "Angioedema.",
      actuacion: "No asociar; dejar 36 horas entre la última dosis del IECA y la primera de sacubitrilo/valsartán.",
      mecanismo: "Inhibición de la neprilisina y de la ECA (acumulación de bradicinina).",
      fuentes: ["ft_entresto"]
    },
    {
      id: "G-K-02",
      a: "arni",
      b: "ara2",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Doble bloqueo del sistema renina-angiotensina (sacubitrilo/valsartán ya lleva un ARA II): hipotensión, hiperpotasemia, fracaso renal.",
      actuacion: "No asociar otro ARA II.",
      mecanismo: "Duplicidad de ARA II.",
      fuentes: ["ft_entresto"]
    },
    {
      id: "G-K-03",
      a: "ieca",
      b: "ara2",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Doble bloqueo del sistema renina-angiotensina: hiperpotasemia, hipotensión y fracaso renal agudo.",
      actuacion: "No se recomienda asociarlos; si se considera imprescindible, solo con supervisión especializada y control estrecho de función renal, K y PA.",
      mecanismo: "Doble bloqueo del eje renina-angiotensina-aldosterona.",
      fuentes: ["aemps_sra"]
    },
    {
      id: "G-K-04",
      a: "alisk",
      b: "ras",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Doble bloqueo del sistema renina-angiotensina.",
      actuacion: "Contraindicado en diabetes o con FG <60 mL/min; en el resto, no recomendado.",
      mecanismo: "Doble bloqueo del eje renina-angiotensina-aldosterona.",
      fuentes: ["aemps_sra"]
    },
    {
      id: "G-K-05",
      a: "ras",
      b: "antiald",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hiperpotasemia y deterioro de la función renal.",
      actuacion: "Asociación útil en insuficiencia cardiaca: control de K y creatinina al inicio, a la semana, al mes y periódicamente.",
      mecanismo: "Disminución aditiva de la excreción de potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-06",
      a: "supK",
      b: "antiald",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Hiperpotasemia grave.",
      actuacion: "Evitar el suplemento salvo hipopotasemia documentada; controlar K.",
      mecanismo: "Aporte de potasio con reducción de su excreción.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-07",
      a: "supK",
      b: "ahorrK",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Hiperpotasemia grave.",
      actuacion: "Evitar la asociación salvo hipopotasemia documentada; controlar K.",
      mecanismo: "Aporte de potasio con reducción de su excreción.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-08",
      a: "antiald",
      b: "ahorrK",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Hiperpotasemia grave.",
      actuacion: "Evitar dos ahorradores de potasio; controlar K.",
      mecanismo: "Reducción aditiva de la excreción de potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-09",
      a: "hiperK",
      b: "ras",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hiperpotasemia.",
      actuacion: "Controlar potasio, sobre todo en insuficiencia renal, diabetes o mayores.",
      mecanismo: "Efecto aditivo sobre el potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-10",
      a: "hiperK",
      b: "antiald",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Hiperpotasemia.",
      actuacion: "Controlar potasio a los pocos días y valorar alternativa (p. ej., otro antibiótico en lugar de trimetoprim).",
      mecanismo: "Efecto aditivo sobre el potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-REN-01",
      a: "diur",
      b: "ras",
      c: "aine",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "«Triple whammy»: riesgo alto de fracaso renal agudo.",
      actuacion: "Evitar el AINE; si es imprescindible, el menor tiempo posible, con hidratación y control de creatinina y K.",
      mecanismo: "El AINE bloquea la vasodilatación aferente, el IECA/ARA II la vasoconstricción eferente y el diurético reduce la volemia.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-REN-02",
      a: "ras",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor efecto antihipertensivo, deterioro renal e hiperpotasemia.",
      actuacion: "Usar el AINE el menor tiempo posible; controlar PA, creatinina y K en mayores o con ERC.",
      mecanismo: "Inhibición de prostaglandinas renales.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-REN-03",
      a: "litio",
      b: "diur",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de litemia y toxicidad por litio.",
      actuacion: "Evitar o reducir la dosis de litio con litemias frecuentes al iniciar o cambiar.",
      mecanismo: "Menor excreción renal de litio.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-REN-04",
      a: "litio",
      b: "ras",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de litemia y toxicidad por litio.",
      actuacion: "Litemia y función renal al iniciar o cambiar dosis.",
      mecanismo: "Menor excreción renal de litio.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-REN-05",
      a: "litio",
      b: "aine",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de litemia y toxicidad por litio.",
      actuacion: "Evitar AINE; si se usa, litemia en pocos días. Paracetamol como alternativa.",
      mecanismo: "Menor excreción renal de litio.",
      fuentes: ["ft_ibuprofeno"]
    },
    // ---------- Sangrado ----------
    {
      id: "G-REN-11",
      a: "antiald",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hiperpotasemia y deterioro de la función renal.",
      actuacion: "Evitar el AINE; si es imprescindible, poco tiempo y con control de potasio y creatinina.",
      mecanismo: "El AINE inhibe las prostaglandinas renales y se suma a la retención de potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-REN-06",
      a: "diur",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor efecto diurético y deterioro de la función renal.",
      actuacion: "Vigilar peso, diuresis, creatinina y potasio; evitar el AINE si hay insuficiencia cardiaca o renal.",
      mecanismo: "El AINE inhibe las prostaglandinas renales.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-REN-07",
      a: "calcineu",
      b: "nefrotox",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deterioro de la función renal por nefrotoxicidad aditiva.",
      actuacion: "Evitar la asociación si se puede; si no, controlar creatinina y niveles del inmunosupresor.",
      mecanismo: "Nefrotoxicidad aditiva sobre la que ya tiene el inhibidor de la calcineurina.",
      fuentes: ["ft_ciclosporina", "ft_tacrolimus"]
    },
    {
      id: "G-REN-08",
      a: "diur",
      b: "ototox",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Ototoxicidad: hipoacusia o acúfenos, a veces irreversibles.",
      actuacion: "Evitar la asociación, sobre todo con dosis altas intravenosas y en insuficiencia renal.",
      mecanismo: "Ototoxicidad aditiva del diurético de asa y del antibiótico.",
      fuentes: ["ft_ciclosporina"]
    },
    {
      id: "G-REN-09",
      a: "digox",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de la digoxinemia y toxicidad digitálica.",
      actuacion: "Vigilar la función renal y los síntomas digitálicos; valorar digoxinemia.",
      mecanismo: "El AINE reduce el aclaramiento renal de digoxina.",
      fuentes: ["ft_digoxina"]
    },
    {
      id: "G-REN-10",
      a: "litio",
      b: "antiald",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la litemia y toxicidad por litio.",
      actuacion: "Controlar la litemia al iniciar o cambiar la dosis y vigilar temblor, somnolencia o diarrea.",
      mecanismo: "Menor aclaramiento renal de litio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-K-11",
      a: "antiald",
      b: "antiald",
      categoria: "contraindicacion",
      consecuencia: "Duplicidad de antialdosterónicos: hiperpotasemia grave.",
      actuacion: "Dejar solo uno.",
      mecanismo: "Efecto aditivo de retención de potasio.",
      fuentes: ["ft_espironolactona"]
    },
    {
      id: "G-FC-07",
      a: "digox",
      b: "antiald",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de la digoxinemia; además la espironolactona puede falsear su medición.",
      actuacion: "Interpretar con cuidado la digoxinemia y vigilar los síntomas digitálicos.",
      mecanismo: "Menor aclaramiento de digoxina e interferencia analítica.",
      fuentes: ["ft_digoxina"]
    },
    {
      id: "G-FC-08",
      a: "digox",
      b: "corti",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Toxicidad digitálica si el corticoide baja el potasio.",
      actuacion: "Controlar el potasio en tratamientos prolongados o a dosis altas.",
      mecanismo: "La hipopotasemia aumenta la sensibilidad del miocardio a digoxina.",
      fuentes: ["ft_digoxina"]
    },
    // ---------- Médula ósea e inmunosupresión ----------
    {
      id: "G-MIE-01",
      a: "tiopur",
      b: "mielo",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mielotoxicidad aditiva: leucopenia y trombopenia.",
      actuacion: "Evitar la asociación si se puede (sobre todo con cotrimoxazol); si se mantiene, hemograma de control precoz.",
      mecanismo: "Depresión medular aditiva.",
      fuentes: ["ft_azatioprina"]
    },
    {
      id: "G-MIE-02",
      a: "tiopur",
      b: "tpmt",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Mayor toxicidad hematológica de la tiopurina.",
      actuacion: "Hemograma más frecuente al iniciar; valorar reducir la dosis.",
      mecanismo: "Mesalazina y sulfasalazina inhiben la TPMT.",
      fuentes: ["ft_azatioprina"]
    },
    {
      id: "G-MIE-03",
      a: "tiopur",
      b: "calcineu",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Inmunosupresión aditiva: infecciones y riesgo de linfoma.",
      actuacion: "Asociación válida en trasplante o en enfermedad inflamatoria: controlar hemograma y vigilar infecciones.",
      mecanismo: "Efecto inmunosupresor aditivo.",
      fuentes: ["ft_azatioprina", "ft_ciclosporina"]
    },
    {
      id: "G-MIE-04",
      a: "tiopur",
      b: "ras",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Anemia y leucopenia.",
      actuacion: "Hemograma de control; más riesgo en insuficiencia renal.",
      mecanismo: "Mielotoxicidad descrita con IECA y ARA II.",
      fuentes: ["ft_azatioprina"]
    },
    {
      id: "G-MIE-05",
      a: "tiopur",
      b: "avk",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución del efecto anticoagulante.",
      actuacion: "Controlar el INR al empezar y al retirar la tiopurina; puede hacer falta subir la dosis.",
      mecanismo: "Interacción descrita en la ficha técnica.",
      fuentes: ["ft_azatioprina", "ft_acenocumarol"]
    },
    {
      id: "G-HEM-01",
      a: "acoag",
      b: "acoag",
      categoria: "contraindicacion",
      consecuencia: "Duplicidad de anticoagulantes: riesgo hemorrágico grave.",
      actuacion: "No asociar salvo en el cambio de un anticoagulante a otro (según ficha técnica) o heparina para mantener un catéter.",
      mecanismo: "Efecto anticoagulante aditivo.",
      fuentes: ["ft_apixaban", "ft_rivaroxaban"]
    },
    {
      id: "G-HEM-11",
      a: "aine",
      b: "aine",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Duplicidad de AINE: más riesgo digestivo y renal sin más analgesia.",
      actuacion: "Dejar solo uno; para el dolor añadido, paracetamol o metamizol.",
      mecanismo: "Inhibición aditiva de las prostaglandinas.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-HEM-12",
      a: "corti",
      b: "avk",
      categoria: "precaucion_monitorizacion",
      consecuencia: "El INR puede subir o bajar de forma poco previsible.",
      actuacion: "Controlar el INR al empezar y al retirar el corticoide.",
      mecanismo: "Interacción descrita en la ficha técnica, de efecto variable.",
      fuentes: ["ft_acenocumarol"]
    },
    {
      id: "G-HEM-13",
      a: "valpro",
      b: "avk",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del efecto anticoagulante y del riesgo de sangrado.",
      actuacion: "Controlar el INR al introducir o retirar el valproico.",
      mecanismo: "Desplazamiento de la unión a proteínas y efecto sobre la agregación plaquetaria.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-HEM-14",
      a: "valpro",
      b: "aplaq",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Mayor riesgo de sangrado.",
      actuacion: "Vigilar signos de sangrado; el valproico puede dar trombopenia, revisar el hemograma.",
      mecanismo: "Efecto del valproico sobre las plaquetas, aditivo al del antiagregante.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-HEM-02",
      a: "acoag",
      b: "aplaq",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del riesgo hemorrágico.",
      actuacion: "Comprobar la indicación y la duración prevista del antiagregante; añadir IBP si hay riesgo digestivo.",
      mecanismo: "Efecto antitrombótico aditivo.",
      fuentes: ["ft_apixaban", "ft_rivaroxaban"]
    },
    {
      id: "G-HEM-03",
      a: "acoag",
      b: "aine",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del riesgo hemorrágico, sobre todo digestivo.",
      actuacion: "Evitar el AINE (paracetamol como alternativa); si es imprescindible, corto y con IBP.",
      mecanismo: "Efecto antiagregante y gastrolesivo del AINE.",
      fuentes: ["ft_apixaban", "ft_ibuprofeno"]
    },
    {
      id: "G-HEM-04",
      a: "acoag",
      b: "isrs",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del riesgo hemorrágico.",
      actuacion: "Vigilar signos de sangrado; con AVK, control de INR al iniciar o cambiar.",
      mecanismo: "Los ISRS/IRSN reducen la serotonina plaquetaria.",
      fuentes: ["ft_apixaban", "ft_escitalopram"]
    },
    {
      id: "G-HEM-05",
      a: "aplaq",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del riesgo hemorrágico digestivo; el ibuprofeno puede reducir el efecto antiagregante del AAS.",
      actuacion: "Evitar AINE si es posible; si se usan, con IBP. Tomar el AAS antes que el ibuprofeno.",
      mecanismo: "Efecto aditivo sobre la hemostasia y la mucosa gástrica.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-HEM-06",
      a: "isrs",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del riesgo de hemorragia digestiva.",
      actuacion: "Valorar IBP si se mantienen ambos, sobre todo en mayores.",
      mecanismo: "Efecto aditivo sobre la hemostasia.",
      fuentes: ["ft_escitalopram", "ft_ibuprofeno"]
    },
    {
      id: "G-HEM-07",
      a: "isrs",
      b: "aplaq",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del riesgo hemorrágico.",
      actuacion: "Vigilar sangrado; valorar IBP si hay riesgo digestivo.",
      mecanismo: "Efecto aditivo sobre la función plaquetaria.",
      fuentes: ["ft_escitalopram"]
    },
    {
      id: "G-HEM-08",
      a: "corti",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del riesgo de úlcera y hemorragia digestiva.",
      actuacion: "Evitar la asociación o añadir IBP.",
      mecanismo: "Efecto gastrolesivo aditivo.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-HEM-09",
      a: "avk",
      b: "paracetamol",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Paracetamol a dosis altas y regulares (≥2 g/día varios días) puede subir el INR.",
      actuacion: "Control de INR si se toma de forma continuada.",
      mecanismo: "Mecanismo no aclarado (interferencia con el ciclo de la vitamina K).",
      fuentes: ["ft_acenocumarol"]
    },
    // ---------- Frecuencia cardiaca ----------
    {
      id: "G-FC-01",
      a: "bb",
      b: "nodhp",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Bradicardia, bloqueo AV e insuficiencia cardiaca.",
      actuacion: "Evitar, sobre todo con disfunción ventricular o trastornos de conducción; si se asocian, control de FC y ECG.",
      mecanismo: "Efecto cronotrópico y dromotrópico negativo aditivo.",
      fuentes: ["ft_amiodarona"]
    },
    {
      id: "G-FC-06",
      a: "digox",
      b: "diur",
      categoria: "precaucion_monitorizacion",
      consecuencia: "La hipopotasemia y la hipomagnesemia del diurético aumentan la toxicidad digitálica (arritmias).",
      actuacion: "Controlar potasio, magnesio y función renal, y corregir las alteraciones; valorar digoxinemia si hay síntomas.",
      mecanismo: "Mayor sensibilidad del miocardio a digoxina con potasio bajo.",
      fuentes: ["ft_digoxina"]
    },
    {
      id: "G-FC-02",
      a: "bradi",
      b: "bb",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Bradicardia y bloqueo AV.",
      actuacion: "Control de frecuencia cardiaca y ECG.",
      mecanismo: "Efecto bradicardizante aditivo.",
      fuentes: ["ft_amiodarona", "ft_digoxina"]
    },
    {
      id: "G-FC-03",
      a: "bradi",
      b: "nodhp",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Bradicardia y bloqueo AV.",
      actuacion: "Control de frecuencia cardiaca y ECG.",
      mecanismo: "Efecto bradicardizante aditivo.",
      fuentes: ["ft_amiodarona", "ft_digoxina"]
    },
    {
      id: "G-FC-04",
      a: "bradi",
      b: "bradi",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Bradicardia y bloqueo AV.",
      actuacion: "Control de frecuencia cardiaca y ECG.",
      mecanismo: "Efecto bradicardizante aditivo.",
      fuentes: ["ft_amiodarona", "ft_digoxina"]
    },
    {
      id: "G-FC-05",
      a: "ivab",
      b: "nodhp",
      categoria: "contraindicacion",
      consecuencia: "Aumento de ivabradina y bradicardia excesiva.",
      actuacion: "No asociar ivabradina con verapamilo ni diltiazem.",
      mecanismo: "Inhibición moderada de CYP3A4 más efecto bradicardizante.",
      fuentes: ["ft_ivabradina"]
    },
    // ---------- CYP3A4 ----------
    {
      id: "G-3A4-01",
      a: "i3a4P",
      b: "v3a4X",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de la exposición del segundo fármaco y de su toxicidad.",
      actuacion: "Su ficha técnica contraindica la asociación con inhibidores potentes de CYP3A4: suspender temporalmente uno de los dos o elegir alternativa.",
      mecanismo: "Inhibición potente de CYP3A4.",
      fuentes: ["ft_simvastatina", "ft_quetiapina", "ft_ticagrelor", "ft_domperidona", "ft_ivabradina", ...CYP]
    },
    {
      id: "G-3A4-02",
      a: "i3a4P",
      b: "v3a4R",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición del segundo fármaco (más efectos adversos o toxicidad).",
      actuacion: "Evitar o reducir dosis y vigilar efectos adversos; consultar la ficha técnica para el ajuste.",
      mecanismo: "Inhibición potente de CYP3A4.",
      fuentes: CYP
    },
    {
      id: "G-3A4-03",
      a: "i3a4P",
      b: "v3a4M",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de concentraciones de un fármaco de margen estrecho.",
      actuacion: "Evitar o ajustar dosis con niveles plasmáticos (tacrolimus, ciclosporina, everolimus, sirolimus, carbamazepina, fenitoína) al iniciar y suspender.",
      mecanismo: "Inhibición potente de CYP3A4.",
      fuentes: ["ft_tacrolimus", "ft_ciclosporina", ...CYP]
    },
    {
      id: "G-3A4-04",
      a: "i3a4M",
      b: "v3a4M",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de concentraciones de un fármaco de margen estrecho.",
      actuacion: "Niveles plasmáticos y ajuste de dosis al iniciar o suspender el inhibidor.",
      mecanismo: "Inhibición moderada de CYP3A4.",
      fuentes: ["ft_tacrolimus", "ft_ciclosporina", ...CYP]
    },
    {
      id: "G-3A4-05",
      a: "i3a4M",
      b: "v3a4X",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de la exposición del segundo fármaco.",
      actuacion: "Revisar en su ficha técnica si exige ajuste de dosis con inhibidores moderados de CYP3A4.",
      mecanismo: "Inhibición moderada de CYP3A4.",
      fuentes: CYP
    },
    {
      id: "G-3A4-06",
      a: "simva20",
      b: "simva",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de simvastatina/lovastatina y riesgo de miopatía y rabdomiólisis.",
      actuacion: "No superar 20 mg/día de simvastatina, o cambiar a pravastatina o rosuvastatina.",
      mecanismo: "Inhibición de CYP3A4 (amiodarona, amlodipino).",
      fuentes: ["ft_simvastatina"]
    },
    {
      id: "G-3A4-07",
      a: "nodhp",
      b: "simva",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de simvastatina/lovastatina y riesgo de miopatía y rabdomiólisis.",
      actuacion: "No superar 20 mg/día de simvastatina, o cambiar a pravastatina o rosuvastatina.",
      mecanismo: "Inhibición moderada de CYP3A4 (verapamilo, diltiazem).",
      fuentes: ["ft_simvastatina"]
    },
    {
      id: "G-3A4-08",
      a: "simva40",
      b: "simva",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de simvastatina/lovastatina.",
      actuacion: "No se recomiendan dosis de simvastatina o lovastatina mayores de 40 mg con ticagrelor.",
      mecanismo: "Inhibición débil de CYP3A4 por ticagrelor.",
      fuentes: ["ft_ticagrelor"]
    },
    {
      id: "G-3A4-09",
      a: "ciclo",
      b: "simva",
      categoria: "contraindicacion",
      consecuencia: "Miopatía y rabdomiólisis.",
      actuacion: "No asociar simvastatina ni lovastatina con ciclosporina.",
      mecanismo: "Inhibición de CYP3A4 y OATP1B1.",
      fuentes: ["ft_simvastatina", "ft_ciclosporina"]
    },
    {
      id: "G-3A4-10",
      a: "ciclo",
      b: "estatina_ciclo",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la estatina y riesgo de miopatía.",
      actuacion: "Dosis bajas de estatina según ficha técnica (rosuvastatina está contraindicada con ciclosporina).",
      mecanismo: "Inhibición de OATP1B1 y CYP3A4.",
      fuentes: ["ft_ciclosporina"]
    },
    {
      id: "G-3A4-11",
      a: "gemfi",
      b: "simva",
      categoria: "contraindicacion",
      consecuencia: "Miopatía y rabdomiólisis.",
      actuacion: "No asociar; si se necesita un fibrato, fenofibrato con vigilancia.",
      mecanismo: "Inhibición de la glucuronidación y de OATP1B1.",
      fuentes: ["ft_simvastatina"]
    },
    {
      id: "G-3A4-12",
      a: "boost",
      b: "corinh",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Síndrome de Cushing e insuficiencia suprarrenal por aumento del corticoide inhalado o nasal.",
      actuacion: "Cambiar a beclometasona, que se afecta menos.",
      mecanismo: "Inhibición potente de CYP3A4 por el potenciador.",
      fuentes: ["liverpool"]
    },
    {
      id: "G-3A4-13",
      a: "i3a4P",
      b: "acod3a4",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de apixabán/rivaroxabán y del riesgo hemorrágico.",
      actuacion: "No se recomienda con azoles (itraconazol, ketoconazol, voriconazol, posaconazol) ni inhibidores de la proteasa del VIH; con claritromicina, precaución.",
      mecanismo: "Inhibición potente de CYP3A4 y de P-gp.",
      fuentes: ["ft_apixaban", "ft_rivaroxaban"]
    },
    {
      id: "G-3A4-16",
      a: "=quetiapina",
      b: "=eritromicina",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de quetiapina (sedación, hipotensión, QT).",
      actuacion: "Su ficha técnica contraindica los inhibidores de CYP3A4, incluida la eritromicina: elegir otro antibiótico.",
      mecanismo: "Inhibición de CYP3A4.",
      fuentes: ["ft_quetiapina"]
    },
    {
      id: "G-3A4-17",
      a: "i3a4M",
      b: "=atorvastatina",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de atorvastatina y riesgo de miopatía.",
      actuacion: "Usar la menor dosis eficaz de atorvastatina y vigilar mialgias; valorar rosuvastatina o pravastatina.",
      mecanismo: "Inhibición moderada de CYP3A4.",
      fuentes: CYP
    },
    {
      id: "G-3A4-14",
      a: "=colchicina",
      b: "i3a4P",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Toxicidad por colchicina (diarrea, miopatía, citopenias), a veces mortal.",
      actuacion: "Contraindicado en insuficiencia renal o hepática; en el resto, reducir dosis o suspender la colchicina mientras dure el inhibidor.",
      mecanismo: "Inhibición de CYP3A4 y P-gp.",
      fuentes: ["ft_colchicina", "ft_claritromicina"]
    },
    {
      id: "G-3A4-15",
      a: "=colchicina",
      b: "i3a4M",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento de colchicina.",
      actuacion: "Reducir dosis de colchicina y vigilar toxicidad.",
      mecanismo: "Inhibición moderada de CYP3A4.",
      fuentes: ["ft_colchicina"]
    },
    // Toxicidad muscular de fibrato + estatina. Lleva el prefijo 3A4 a propósito: así comparte
    // «tema» con G-3A4-11 (gemfibrozilo + simvastatina) y no salen dos avisos para la misma pareja.
    {
      id: "G-3A4-18",
      a: "fibrato",
      b: "estatina",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mayor riesgo de miopatía y rabdomiólisis.",
      actuacion: "Asociación válida cuando está indicada: vigilar dolor o debilidad muscular y la CK si aparecen; más riesgo en mayores de 70 años, insuficiencia renal e hipotiroidismo.",
      mecanismo: "Toxicidad muscular aditiva.",
      fuentes: ["ft_fenofibrato"]
    },
    // ---------- Inductores ----------
    {
      id: "G-IND-01",
      a: "ind3a4P",
      b: "vIndX",
      categoria: "contraindicacion",
      consecuencia: "Pérdida de eficacia del segundo fármaco (en VIH, fracaso virológico y resistencias).",
      actuacion: "No asociar; buscar alternativa al inductor o al antirretroviral.",
      mecanismo: "Inducción potente de CYP3A4 (y UGT1A1/P-gp).",
      fuentes: ["liverpool", "ft_biktarvy", "ft_odefsey", ...CYP]
    },
    {
      id: "G-IND-02",
      a: "ind3a4P",
      b: "vIndR",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución importante de concentraciones y pérdida de eficacia.",
      actuacion: "Evitar o ajustar dosis (p. ej., dolutegravir 50 mg cada 12 h con rifampicina; anticoncepción no hormonal); vigilar efecto y niveles. El efecto dura 2-4 semanas tras suspender el inductor.",
      mecanismo: "Inducción potente de CYP3A4.",
      fuentes: ["liverpool", "ft_dovato", ...CYP]
    },
    {
      id: "G-IND-03",
      a: "ind3a4P",
      b: "v3a4M",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución de concentraciones de un fármaco de margen estrecho (rechazo de trasplante, pérdida de control).",
      actuacion: "Evitar o ajustar dosis con niveles plasmáticos al iniciar y al suspender el inductor.",
      mecanismo: "Inducción potente de CYP3A4.",
      fuentes: ["ft_tacrolimus", "ft_ciclosporina", ...CYP]
    },
    {
      id: "G-IND-04",
      a: "ind3a4P",
      b: "acod3a4",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución de apixabán/rivaroxabán y riesgo trombótico.",
      actuacion: "Evitar la asociación; valorar heparina u otra alternativa.",
      mecanismo: "Inducción potente de CYP3A4 y P-gp.",
      fuentes: ["ft_apixaban", "ft_rivaroxaban"]
    },
    {
      id: "G-IND-05",
      a: "ind3a4P",
      b: "vpgp",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución de concentraciones (dabigatrán, edoxabán, digoxina) y pérdida de eficacia.",
      actuacion: "Evitar con ACOD; con digoxina, ajustar con niveles.",
      mecanismo: "Inducción de P-gp.",
      fuentes: ["ft_dabigatran", "ft_digoxina"]
    },
    {
      id: "G-IND-06",
      a: "ind3a4P",
      b: "avk",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución del efecto anticoagulante (INR bajo); al suspender el inductor, subida del INR.",
      actuacion: "Controles de INR frecuentes al iniciar y al retirar el inductor.",
      mecanismo: "Inducción enzimática.",
      fuentes: ["ft_acenocumarol"]
    },
    {
      id: "G-IND-07",
      a: "ind3a4M",
      b: "vIndX",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Disminución de concentraciones del antirretroviral o del fármaco afectado.",
      actuacion: "Comprobar la combinación concreta en Liverpool o en la ficha técnica; puede estar contraindicada o requerir ajuste.",
      mecanismo: "Inducción moderada de CYP3A4.",
      fuentes: ["liverpool"]
    },
    {
      id: "G-IND-08",
      a: "ind3a4M",
      b: "vIndR",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Posible disminución de concentraciones y eficacia.",
      actuacion: "Vigilar la respuesta; valorar ajuste de dosis.",
      mecanismo: "Inducción moderada de CYP3A4.",
      fuentes: ["liverpool", ...CYP]
    },
    {
      id: "G-IND-09",
      a: "ind3a4P",
      b: "v3a4R",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Disminución de concentraciones del segundo fármaco y menor efecto.",
      actuacion: "Vigilar la respuesta; puede necesitar más dosis (y reducirla al suspender el inductor).",
      mecanismo: "Inducción potente de CYP3A4.",
      fuentes: CYP
    },
    // ---------- P-gp ----------
    {
      id: "G-PGP-01",
      a: "dabi",
      b: "=ketoconazol",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de dabigatrán y riesgo hemorrágico.",
      actuacion: "No asociar.",
      mecanismo: "Inhibición potente de P-gp.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-02",
      a: "dabi",
      b: "=itraconazol",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de dabigatrán y riesgo hemorrágico.",
      actuacion: "No asociar.",
      mecanismo: "Inhibición potente de P-gp.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-03",
      a: "dabi",
      b: "=ciclosporina",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de dabigatrán y riesgo hemorrágico.",
      actuacion: "No asociar.",
      mecanismo: "Inhibición potente de P-gp.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-06",
      a: "dabi",
      b: "ipgpP",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de dabigatrán y riesgo hemorrágico.",
      actuacion: "No asociar: la ficha técnica de dabigatrán lo contraindica con los inhibidores potentes de la glicoproteína P.",
      mecanismo: "Inhibición potente de P-gp.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-04",
      a: "dabi",
      b: "=dronedarona",
      categoria: "contraindicacion",
      consecuencia: "Aumento importante de dabigatrán y riesgo hemorrágico.",
      actuacion: "No asociar.",
      mecanismo: "Inhibición potente de P-gp.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-07",
      a: "=dabigatran",
      b: "=verapamilo",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición a dabigatrán y del riesgo hemorrágico.",
      actuacion: "En fibrilación auricular o TVP/TEP, reducir dabigatrán a 110 mg cada 12 horas y tomar los dos a la vez; revisar la función renal.",
      mecanismo: "Inhibición de la glicoproteína P.",
      fuentes: ["ft_dabigatran"]
    },
    {
      id: "G-PGP-08",
      a: "=edoxaban",
      b: "ipgpEdox",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición a edoxabán y del riesgo hemorrágico.",
      actuacion: "Reducir edoxabán a 30 mg cada 24 horas mientras dure la asociación.",
      mecanismo: "Inhibición de la glicoproteína P (ciclosporina, dronedarona, eritromicina y ketoconazol, que su ficha nombra).",
      fuentes: ["ft_edoxaban"]
    },
    {
      id: "G-PGP-05",
      a: "vpgp",
      b: "ipgp",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de concentraciones de un fármaco de margen estrecho (sangrado con ACOD; toxicidad digitálica).",
      actuacion: "Dabigatrán/edoxabán: reducir dosis según ficha técnica y función renal. Digoxina: reducir dosis (p. ej., a la mitad con amiodarona) y controlar niveles.",
      mecanismo: "Inhibición de la glicoproteína P.",
      fuentes: ["ft_dabigatran", "ft_digoxina", "ft_amiodarona"]
    },
    // ---------- CYP2C9 / AVK ----------
    {
      id: "G-2C9-01",
      a: "avk",
      b: "i2c9",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del INR y riesgo hemorrágico (con amiodarona, durante meses).",
      actuacion: "Control de INR a los 3-5 días y ajuste de dosis; valorar alternativa al inhibidor (p. ej., otro antibiótico).",
      mecanismo: "Inhibición de CYP2C9.",
      fuentes: ["ft_acenocumarol", "ft_amiodarona"]
    },
    {
      id: "G-2C9-04",
      a: "avk",
      b: "atbAVK",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del INR y riesgo hemorrágico.",
      actuacion: "Controlar el INR a los 3-5 días de empezar y al terminar el antibiótico; valorar una alternativa.",
      mecanismo: "La ficha técnica recoge que los antibióticos de amplio espectro potencian el efecto anticoagulante (inhibición del metabolismo y cambios en la flora intestinal).",
      fuentes: ["ft_acenocumarol"]
    },
    {
      id: "G-2C9-05",
      a: "avk",
      b: "fibrato",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del INR y riesgo hemorrágico.",
      actuacion: "La ficha técnica del fenofibrato recomienda bajar un tercio la dosis del anticoagulante al empezar y ajustar después por INR.",
      mecanismo: "El fibrato potencia el efecto del anticoagulante oral.",
      fuentes: ["ft_fenofibrato"]
    },
    {
      id: "G-2C9-02",
      a: "avk",
      b: "=miconazol",
      categoria: "contraindicacion",
      consecuencia: "Aumento marcado del INR y hemorragias (también con el gel oral).",
      actuacion: "No asociar.",
      mecanismo: "Inhibición de CYP2C9.",
      fuentes: ["ft_acenocumarol"]
    },
    {
      id: "G-2C9-03",
      a: "su",
      b: "i2c9",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hipoglucemia.",
      actuacion: "Vigilar glucemias o reducir la dosis de la sulfonilurea.",
      mecanismo: "Inhibición de CYP2C9.",
      fuentes: CYP
    },
    // ---------- CYP2C8 (repaglinida, pioglitazona) ----------
    {
      id: "G-2C8-01",
      a: "i2c8",
      b: "v2c8X",
      categoria: "contraindicacion",
      consecuencia: "Aumento muy marcado de repaglinida (AUC ×8) e hipoglucemia prolongada.",
      actuacion: "No asociar: la ficha técnica de repaglinida contraindica el gemfibrozilo.",
      mecanismo: "Inhibición potente de CYP2C8.",
      fuentes: ["ft_repaglinida"]
    },
    {
      id: "G-2C8-02",
      a: "i2c8",
      b: "v2c8",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición al antidiabético (AUC ×3 con pioglitazona) e hipoglucemia.",
      actuacion: "Vigilar glucemias y valorar bajar la dosis del antidiabético; consultar la ficha técnica.",
      mecanismo: "Inhibición potente de CYP2C8.",
      fuentes: ["ft_pioglitazona"]
    },
    {
      id: "G-2C8-03",
      a: "i2c8M",
      b: "v2c8X",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento moderado de repaglinida e hipoglucemia.",
      actuacion: "Vigilar glucemias mientras dure el tratamiento; valorar reducir la dosis.",
      mecanismo: "Inhibición moderada de CYP2C8 (trimetoprim, clopidogrel).",
      fuentes: ["ft_repaglinida"]
    },
    {
      id: "G-2C8-04",
      a: "ind3a4P",
      b: "v2c8",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor exposición al antidiabético y pérdida de control glucémico.",
      actuacion: "Controlar la glucemia de cerca al empezar y al retirar el inductor; puede hacer falta ajustar la dosis.",
      mecanismo: "Inducción de CYP2C8 y CYP3A4 (rifampicina).",
      fuentes: ["ft_pioglitazona", "ft_repaglinida"]
    },
    // ---------- Diabetes ----------
    {
      id: "G-DM-01",
      a: "metf",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deterioro de la función renal con riesgo de acidosis láctica.",
      actuacion: "Vigilar la función renal al empezar el AINE; suspender la metformina si hay deshidratación o fracaso renal.",
      mecanismo: "El AINE puede empeorar la función renal y la metformina se acumula.",
      fuentes: ["ft_metformina"]
    },
    {
      id: "G-DM-02",
      a: "metf",
      b: "ras",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deterioro de la función renal con riesgo de acidosis láctica.",
      actuacion: "Controlar creatinina al iniciar o subir la dosis; suspender la metformina en procesos intercurrentes con deshidratación.",
      mecanismo: "Caída del filtrado glomerular y acumulación de metformina.",
      fuentes: ["ft_metformina"]
    },
    {
      id: "G-DM-03",
      a: "metf",
      b: "diur",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deterioro de la función renal con riesgo de acidosis láctica, sobre todo con diuréticos de asa.",
      actuacion: "Controlar la función renal; suspender la metformina si hay depleción de volumen.",
      mecanismo: "Depleción de volumen y acumulación de metformina.",
      fuentes: ["ft_metformina"]
    },
    {
      id: "G-DM-04",
      a: "isglt2",
      b: "diur",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deshidratación e hipotensión por efecto diurético aditivo.",
      actuacion: "Vigilar presión arterial, función renal y signos de depleción, sobre todo en mayores; valorar bajar el diurético.",
      mecanismo: "La glucosuria potencia el efecto de tiazidas y diuréticos de asa.",
      fuentes: ["ft_dapagliflozina"]
    },
    {
      id: "G-DM-05",
      a: "isglt2",
      b: "hipoglu",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hipoglucemia.",
      actuacion: "Valorar reducir la dosis de insulina o del secretagogo al añadir el iSGLT2.",
      mecanismo: "Efecto hipoglucemiante aditivo.",
      fuentes: ["ft_dapagliflozina"]
    },
    {
      id: "G-DM-06",
      a: "hipoglu",
      b: "hipoglu",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hipoglucemia, sobre todo en mayores y en insuficiencia renal.",
      actuacion: "Comprobar que la asociación es necesaria y revisar las dosis; vigilar glucemias.",
      mecanismo: "Dos fármacos que bajan la glucemia por mecanismos que no dependen de ella.",
      fuentes: ["ft_dapagliflozina", "ft_repaglinida"]
    },
    // ---------- CYP2C19 ----------
    {
      id: "G-2C19-01",
      a: "clopi",
      b: "i2c19",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Menor activación de clopidogrel y menor efecto antiagregante.",
      actuacion: "Desaconsejado: con IBP, usar pantoprazol o rabeprazol en vez de omeprazol o esomeprazol.",
      mecanismo: "Inhibición de CYP2C19 (clopidogrel es un profármaco).",
      fuentes: ["ft_clopidogrel"]
    },
    // ---------- CYP2D6 ----------
    {
      id: "G-2D6-01",
      a: "i2d6",
      b: "v2d6",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Codeína y tramadol: menos analgesia. Tamoxifeno: menos eficacia. Metoprolol, nebivolol, flecainida, propafenona: más concentración (bradicardia, toxicidad).",
      actuacion: "Con tamoxifeno, evitar fluoxetina, paroxetina y bupropión (alternativa: venlafaxina). En los demás, vigilar efecto y ajustar dosis.",
      mecanismo: "Inhibición potente de CYP2D6.",
      fuentes: CYP
    },
    // ---------- CYP1A2 ----------
    {
      id: "G-1A2-01",
      a: "i1a2",
      b: "v1a2X",
      categoria: "contraindicacion",
      consecuencia: "Aumento muy marcado de concentraciones (tizanidina: hipotensión y sedación; agomelatina y duloxetina: toxicidad).",
      actuacion: "Su ficha técnica contraindica la asociación con inhibidores potentes de CYP1A2 (fluvoxamina, ciprofloxacino).",
      mecanismo: "Inhibición potente de CYP1A2.",
      fuentes: ["ft_ciprofloxacino", ...CYP]
    },
    {
      id: "G-1A2-02",
      a: "i1a2",
      b: "v1a2R",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de concentraciones (teofilina, clozapina, olanzapina, ropinirol) y toxicidad.",
      actuacion: "Evitar o reducir dosis; niveles de teofilina o clozapina si se asocian.",
      mecanismo: "Inhibición potente de CYP1A2.",
      fuentes: ["ft_ciprofloxacino", ...CYP]
    },
    // ---------- Absorción (quelación) ----------
    {
      id: "G-ABS-01",
      a: "cation",
      b: "quel",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor absorción (quinolonas, tetraciclinas, levotiroxina, bisfosfonatos, inhibidores de la integrasa).",
      actuacion: "Separar las tomas: el fármaco afectado 2 h antes o 4-6 h después del calcio, hierro, magnesio o antiácido (levotiroxina, al menos 4 h).",
      mecanismo: "Formación de complejos no absorbibles en el tubo digestivo.",
      fuentes: ["ft_ciprofloxacino", "liverpool"]
    },
    {
      id: "G-ABS-04",
      a: "diur",
      b: "=sucralfato",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor absorción del diurético y pérdida de eficacia.",
      actuacion: "Separar las tomas al menos 2 horas.",
      mecanismo: "El sucralfato reduce la absorción digestiva.",
      fuentes: ["ft_ibuprofeno"]
    },
    {
      id: "G-ABS-02",
      a: "ibp",
      b: "ibpV",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Menor absorción de rilpivirina oral o atazanavir y riesgo de fracaso virológico.",
      actuacion: "Rilpivirina oral: IBP contraindicados (anti-H2 separados según ficha). Atazanavir: no recomendado.",
      mecanismo: "Necesitan pH gástrico ácido para absorberse.",
      fuentes: ["ft_odefsey", "liverpool"]
    },
    // ---------- Otros ----------
    {
      id: "G-OTR-01",
      a: "pde5",
      b: "nitrato",
      categoria: "contraindicacion",
      consecuencia: "Hipotensión grave.",
      actuacion: "No asociar; separar según la ficha técnica del inhibidor de la PDE5.",
      mecanismo: "Potenciación del efecto vasodilatador del óxido nítrico.",
      fuentes: CYP
    },
    {
      id: "G-OTR-20",
      a: "pde5",
      b: "alfa",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hipotensión sintomática, sobre todo en las 4 horas siguientes a la toma.",
      actuacion: "Empezar el inhibidor de la PDE5 por la dosis más baja y solo cuando el alfabloqueante ya esté estable; separar las tomas.",
      mecanismo: "Vasodilatación aditiva.",
      fuentes: ["ft_sildenafilo"]
    },
    {
      id: "G-OTR-21",
      a: "bbNoSel",
      b: "beta2",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Broncoespasmo y pérdida de eficacia del broncodilatador.",
      actuacion: "Evitar el betabloqueante no selectivo en asma o EPOC; si hay que mantenerlo, preferir uno cardioselectivo. Puede hacer falta más dosis de beta-2.",
      mecanismo: "Bloqueo de los receptores beta-2 bronquiales (también con el timolol en colirio).",
      fuentes: ["ft_propranolol"]
    },
    {
      id: "G-OTR-02",
      a: "corti",
      b: "quino",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Tendinitis y rotura tendinosa (sobre todo en mayores).",
      actuacion: "Evitar si hay alternativa; suspender la quinolona ante dolor tendinoso.",
      mecanismo: "Efecto aditivo sobre el tendón.",
      fuentes: ["ft_ciprofloxacino"]
    },
    {
      id: "G-OTR-03",
      a: "mtx",
      b: "trimet",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mielotoxicidad grave por metotrexato.",
      actuacion: "Evitar trimetoprim o cotrimoxazol con metotrexato; si es imprescindible, hemograma estrecho.",
      mecanismo: "Efecto antifolato aditivo y menor eliminación renal.",
      fuentes: ["ft_metotrexato"]
    },
    {
      id: "G-OTR-04",
      a: "mtx",
      b: "aine",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor eliminación de metotrexato y más toxicidad.",
      actuacion: "Con dosis bajas semanales, vigilar hemograma y función renal.",
      mecanismo: "Menor excreción renal.",
      fuentes: ["ft_metotrexato"]
    },
    {
      id: "G-OTR-05",
      a: "mtx",
      b: "metamizol",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mayor riesgo de toxicidad hematológica.",
      actuacion: "Evitar la asociación, sobre todo en mayores.",
      mecanismo: "Efecto mielotóxico aditivo.",
      fuentes: ["ft_metamizol"]
    },
    {
      id: "G-OTR-06",
      a: "ciclo",
      b: "metamizol",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Disminución de ciclosporina.",
      actuacion: "Controlar niveles de ciclosporina.",
      mecanismo: "Inducción enzimática por metamizol.",
      fuentes: ["ft_metamizol"]
    },
    {
      id: "G-OTR-14",
      a: "fibrato",
      b: "ciclo",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Deterioro de la función renal, reversible al suspender.",
      actuacion: "Controlar la función renal; suspender el fibrato si empeora.",
      mecanismo: "Nefrotoxicidad aditiva.",
      fuentes: ["ft_fenofibrato"]
    },
    {
      id: "G-OTR-07",
      a: "xo",
      b: "tiopur",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mielotoxicidad grave por acumulación de la tiopurina.",
      actuacion: "Con febuxostat, contraindicado. Con alopurinol, reducir azatioprina o mercaptopurina a la cuarta parte y vigilar hemograma.",
      mecanismo: "Inhibición de la xantina oxidasa.",
      fuentes: ["ft_azatioprina"]
    },
    {
      id: "G-OTR-08",
      a: "valpro",
      b: "lamo",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de lamotrigina y riesgo de exantema grave (Stevens-Johnson).",
      actuacion: "Usar la pauta de inicio y mantenimiento de lamotrigina para pacientes con valproato (dosis aproximadamente a la mitad).",
      mecanismo: "Inhibición de la glucuronidación de lamotrigina.",
      fuentes: ["ft_lamotrigina", "ft_valproato"]
    },
    {
      id: "G-OTR-09",
      a: "valpro",
      b: "carbapenem",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Caída rápida de valproato y riesgo de crisis.",
      actuacion: "No se recomienda; usar otro antibiótico o cubrir con otro antiepiléptico.",
      mecanismo: "Inhibición de la hidrólisis del glucurónido de valproato.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-OTR-10",
      a: "isoniazida",
      b: "=fenitoina",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de fenitoína y toxicidad (sobre todo en acetiladores lentos).",
      actuacion: "Niveles de fenitoína al iniciar y suspender.",
      mecanismo: "Inhibición de CYP2C9/2C19 por isoniazida.",
      fuentes: CYP
    },
    {
      id: "G-OTR-11",
      a: "isoniazida",
      b: "=carbamazepina",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de carbamazepina y toxicidad; posible más hepatotoxicidad de isoniazida.",
      actuacion: "Niveles de carbamazepina y vigilancia hepática.",
      mecanismo: "Inhibición de CYP3A4 por isoniazida.",
      fuentes: CYP
    },
    {
      id: "G-OTR-28",
      a: "mtx",
      b: "quino",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento del metotrexato y de su toxicidad.",
      actuacion: "Vigilar hemograma, función renal y mucositis; valorar otro antibiótico.",
      mecanismo: "La quinolona compite con el transporte tubular renal del metotrexato.",
      fuentes: ["ft_metotrexato", "ft_ciprofloxacino"]
    },
    {
      id: "G-OTR-29",
      a: "valpro",
      b: "=topiramato",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Encefalopatía por hiperamoniemia, con somnolencia y confusión.",
      actuacion: "Ante somnolencia o confusión, pedir amonio; no atribuirlo sin más a la epilepsia.",
      mecanismo: "Efecto aditivo sobre el ciclo de la urea.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-OTR-22",
      a: "teo",
      b: "=alopurinol",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la teofilinemia: náuseas, temblor, taquicardia o convulsiones.",
      actuacion: "Vigilar los síntomas y valorar niveles; puede hacer falta bajar la dosis de teofilina.",
      mecanismo: "Menor eliminación de teofilina.",
      fuentes: ["ft_amiodarona"]
    },
    {
      id: "G-OTR-23",
      a: "colch",
      b: "estatina",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Miopatía y rabdomiólisis.",
      actuacion: "Vigilar dolor o debilidad muscular y la CK si aparecen, sobre todo en insuficiencia renal.",
      mecanismo: "Toxicidad muscular aditiva.",
      fuentes: ["ft_colchicina"]
    },
    {
      id: "G-OTR-24",
      a: "colch",
      b: "ipgp",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición a colchicina y toxicidad (digestiva, muscular, medular).",
      actuacion: "Bajar la dosis de colchicina o suspenderla mientras dure el otro fármaco; contraindicada en insuficiencia renal o hepática.",
      mecanismo: "Inhibición de la glicoproteína P.",
      fuentes: ["ft_colchicina"]
    },
    {
      id: "G-OTR-25",
      a: "colch",
      b: "digox",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Miopatía y rabdomiólisis.",
      actuacion: "Vigilar la clínica muscular; más riesgo en insuficiencia renal.",
      mecanismo: "Toxicidad muscular aditiva.",
      fuentes: ["ft_colchicina"]
    },
    {
      id: "G-OTR-26",
      a: "lama",
      b: "lama",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Duplicidad de anticolinérgicos inhalados, sin más beneficio y con más efectos adversos.",
      actuacion: "Dejar solo uno, salvo que se use ipratropio de rescate con indicación expresa.",
      mecanismo: "Efecto antimuscarínico aditivo.",
      fuentes: ["ft_donepezilo"]
    },
    {
      id: "G-OTR-27",
      a: "mtx",
      b: "ibp",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del metotrexato y de su toxicidad.",
      actuacion: "Con dosis altas, suspender el IBP los días del metotrexato; con dosis semanales bajas, vigilar hemograma y función renal.",
      mecanismo: "Menor aclaramiento renal de metotrexato.",
      fuentes: ["ft_metotrexato"]
    },
    {
      id: "G-HEM-10",
      a: "=metamizol",
      b: "=acido acetilsalicilico",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "El metamizol puede anular el efecto antiagregante del ácido acetilsalicílico.",
      actuacion: "Si el AAS es para prevención cardiovascular, usar otro analgésico o separar las tomas; tomar el AAS antes.",
      mecanismo: "Competencia por la ciclooxigenasa plaquetaria.",
      fuentes: ["ft_metamizol"]
    },
    {
      id: "G-DM-07",
      a: "corti",
      b: "adiab",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Hiperglucemia y pérdida de control de la diabetes.",
      actuacion: "Avisar al paciente de que controle más la glucemia y ajustar el antidiabético mientras dure el corticoide.",
      mecanismo: "Efecto hiperglucemiante del corticoide.",
      fuentes: ["ft_metformina"]
    },
    {
      id: "G-ABS-03",
      a: "antiH2",
      b: "ibpV",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Menor absorción del segundo fármaco y riesgo de fracaso del tratamiento.",
      actuacion: "Seguir lo que indique la ficha técnica: separar las tomas (antiH2 al menos 12 horas antes o 4 después) o cambiar de fármaco.",
      mecanismo: "La subida del pH gástrico reduce la absorción.",
      fuentes: ["ft_odefsey"]
    },
    {
      id: "G-2C19-02",
      a: "clopi",
      b: "ind3a4P",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Mayor efecto antiagregante del clopidogrel y riesgo hemorrágico.",
      actuacion: "Vigilar signos de sangrado mientras dure el inductor.",
      mecanismo: "Inducción de CYP2C19, que forma el metabolito activo.",
      fuentes: ["ft_clopidogrel"]
    },
    {
      id: "G-2C19-03",
      a: "clopi",
      b: "boost",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Menor efecto antiagregante del clopidogrel.",
      actuacion: "Valorar otro antiagregante (prasugrel o ticagrelor, según la indicación).",
      mecanismo: "Los potenciadores reducen la bioactivación del clopidogrel.",
      fuentes: ["ft_clopidogrel"]
    },
    {
      id: "G-3A4-20",
      a: "i3a4M",
      b: "v3a4R",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento moderado de la exposición del segundo fármaco.",
      actuacion: "Vigilar efectos adversos y valorar bajar la dosis si aparecen.",
      mecanismo: "Inhibición moderada de CYP3A4.",
      fuentes: CYP
    },
    {
      id: "G-3A4-21",
      a: "boost",
      b: "estatina",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de la exposición a la estatina y riesgo de miopatía.",
      actuacion: "Empezar la estatina por la dosis más baja y no pasar de la máxima que indique su ficha con el potenciador; pravastatina es la menos afectada.",
      mecanismo: "Inhibición del metabolismo y de los transportadores hepáticos.",
      fuentes: ["ft_simvastatina", ...CYP]
    },
    {
      id: "G-3A4-23",
      a: "calcineu",
      b: "=azitromicina",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Posible aumento de los niveles del inmunosupresor.",
      actuacion: "Controlar niveles y función renal mientras dure el antibiótico.",
      mecanismo: "Alteración del metabolismo y del transporte del inmunosupresor.",
      fuentes: ["ft_ciclosporina"]
    },
    {
      id: "G-3A4-24",
      a: "valpro",
      b: "=eritromicina",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del valproico: somnolencia, temblor o confusión.",
      actuacion: "Vigilar la clínica mientras dure el antibiótico; valorar niveles si aparece.",
      mecanismo: "Inhibición del metabolismo hepático del valproico.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-3A4-25",
      a: "valpro",
      b: "=fluoxetina",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento del valproico: somnolencia, temblor o confusión.",
      actuacion: "Vigilar la clínica al empezar y al retirar la fluoxetina, que tarda semanas en eliminarse.",
      mecanismo: "Inhibición del metabolismo hepático del valproico.",
      fuentes: ["ft_valproato"]
    },
    {
      id: "G-3A4-19",
      a: "i3a4M",
      b: "acod3a4",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Aumento moderado de apixabán o rivaroxabán y del riesgo hemorrágico.",
      actuacion: "Vigilar signos de sangrado, sobre todo si hay insuficiencia renal o bajo peso.",
      mecanismo: "Inhibición moderada de CYP3A4 y de la glicoproteína P.",
      fuentes: ["ft_rivaroxaban"]
    },
    {
      id: "G-IND-10",
      a: "lamo",
      b: "ind3a4P",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Caída de los niveles de lamotrigina y pérdida de control de las crisis.",
      actuacion: "Seguir la pauta de escalada y de mantenimiento con inductores de la ficha técnica; vigilar al retirar el inductor.",
      mecanismo: "Inducción de la glucuronidación de lamotrigina.",
      fuentes: ["ft_lamotrigina"]
    },
    {
      id: "G-IND-11",
      a: "lamo",
      b: "ind3a4M",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Posible caída de los niveles de lamotrigina.",
      actuacion: "Vigilar la eficacia y valorar ajuste de dosis.",
      mecanismo: "Inducción de la glucuronidación de lamotrigina.",
      fuentes: ["ft_lamotrigina"]
    },
    {
      id: "G-OTR-15",
      a: "=clozapina",
      b: "mielo",
      categoria: "contraindicacion",
      consecuencia: "Agranulocitosis y aplasia medular.",
      actuacion: "No asociar: la ficha técnica de clozapina lo desaconseja expresamente con los depresores de la médula ósea (carbamazepina, cotrimoxazol, pirazolonas como el metamizol).",
      mecanismo: "Mielosupresión aditiva.",
      fuentes: ["ft_clozapina"]
    },
    {
      id: "G-OTR-16",
      a: "acei",
      b: "antimusc",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Se anulan entre sí y empeoran la cognición, además de los efectos anticolinérgicos (confusión, retención, estreñimiento, boca seca).",
      actuacion: "Revisar si los dos hacen falta; retirar el anticolinérgico cuando sea posible.",
      mecanismo: "Antagonismo sobre la transmisión colinérgica.",
      fuentes: ["ft_donepezilo"]
    },
    {
      id: "G-OTR-17",
      a: "lamo",
      b: "anticonc",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "El anticonceptivo baja a la mitad los niveles de lamotrigina (y suben en la semana de descanso).",
      actuacion: "Puede hacer falta hasta doblar la dosis de lamotrigina; preferir anticonceptivos sin semana de descanso o no hormonales.",
      mecanismo: "Inducción de la glucuronidación de lamotrigina.",
      fuentes: ["ft_lamotrigina"]
    },
    {
      id: "G-OTR-18",
      a: "=levodopa",
      b: "cation",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Menor absorción de levodopa y peor control de los síntomas.",
      actuacion: "Separar las tomas al menos 2 horas.",
      mecanismo: "El hierro y otros cationes quelan la levodopa y la carbidopa.",
      fuentes: ["ft_levodopa"]
    },
    {
      id: "G-OTR-12",
      a: "dopa",
      b: "adop",
      categoria: "precaucion_monitorizacion",
      consecuencia: "Antagonismo: empeoramiento del parkinsonismo o menor efecto del antipsicótico.",
      actuacion: "En Parkinson, evitar antipsicóticos típicos y metoclopramida (alternativas: quetiapina o clozapina; domperidona como antiemético).",
      mecanismo: "Efecto opuesto sobre receptores dopaminérgicos D2.",
      fuentes: CYP
    },
    {
      id: "G-OTR-13",
      a: "=rifabutina",
      b: "i3a4P",
      categoria: "interaccion_clinicamente_relevante",
      consecuencia: "Aumento de rifabutina (uveítis, neutropenia).",
      actuacion: "Reducir dosis de rifabutina según ficha o Liverpool.",
      mecanismo: "Inhibición potente de CYP3A4.",
      fuentes: ["liverpool", ...CYP]
    }
  ];

  // ../src/interacciones/motor_grupos.ts
  var PRIORIDAD = { contraindicacion: 0, interaccion_clinicamente_relevante: 1, precaucion_monitorizacion: 2 };
  var props = /* @__PURE__ */ new Map();
  for (const [id, f] of Object.entries(FARMACOS)) props.set(id, new Set(f.p));
  function cumple(selector, id) {
    if (selector.startsWith("=")) return id === selector.slice(1);
    return !!props.get(id)?.has(selector);
  }
  function tema(r) {
    return r.id.split("-")[1];
  }
  function concrecion(r) {
    return [r.a, r.b, r.c].filter((x) => x && x.startsWith("=")).length;
  }
  var FT_DE = { odefsey: "rilpivirina", biktarvy: "bictegravir", dovato: "dolutegravir", entresto: "sacubitrilo" };
  function fuentesDe(r, ids) {
    const propias = r.fuentes.filter((k) => {
      if (!k.startsWith("ft_")) return true;
      const f = FT_DE[k.slice(3)] || k.slice(3);
      return !FARMACOS[f] || ids.includes(f);
    });
    return (propias.length ? propias : r.fuentes).map((k) => FUENTES[k]).filter(Boolean);
  }
  function registro(r, meds, ids) {
    return {
      rule: {
        id: r.id,
        principios_activos: ids,
        categoria: r.categoria,
        consecuencia: r.consecuencia,
        actuacion_orientativa: r.actuacion,
        mecanismo: r.mecanismo,
        contexto_y_limitaciones: r.contexto || "",
        fuentes: fuentesDe(r, ids),
        estado: "documentada_pendiente_validacion_clinica",
        grupo: true
      },
      medications: meds,
      ingredients: ids,
      decision: "documented",
      needs: ""
    };
  }
  function analizar(entries, tienePar = () => false) {
    const mejores = /* @__PURE__ */ new Map();
    const pares = REGLAS.filter((r) => !r.c);
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        for (const x of entries[i].ingredientIds) {
          for (const y of entries[j].ingredientIds) {
            if (x === y || tienePar(x, y)) continue;
            for (const r of pares) {
              let a = x, b = y;
              if (cumple(r.a, x) && cumple(r.b, y)) {
                a = x;
                b = y;
              } else if (cumple(r.a, y) && cumple(r.b, x)) {
                a = y;
                b = x;
              } else continue;
              const clave = i + "|" + j + "|" + tema(r);
              const previa = mejores.get(clave);
              const mejor = !previa || PRIORIDAD[r.categoria] < PRIORIDAD[previa.r.categoria] || PRIORIDAD[r.categoria] === PRIORIDAD[previa.r.categoria] && concrecion(r) > concrecion(previa.r);
              if (mejor) mejores.set(clave, { r, i, j, x: a, y: b });
            }
          }
        }
      }
    }
    const out = [];
    const trios = /* @__PURE__ */ new Set();
    for (const r of REGLAS.filter((q) => q.c)) {
      const busca = (sel, usados) => {
        for (let k = 0; k < entries.length; k++) {
          if (usados.includes(k)) continue;
          const id = entries[k].ingredientIds.find((z) => cumple(sel, z));
          if (id) return { k, id };
        }
        return null;
      };
      const A = busca(r.a, []);
      const B = A && busca(r.b, [A.k]);
      const C = B && busca(r.c, [A.k, B.k]);
      if (A && B && C) {
        out.push(registro(r, [entries[A.k].item, entries[B.k].item, entries[C.k].item], [A.id, B.id, C.id]));
        for (const [p, q] of [[A.k, C.k], [B.k, C.k], [A.k, B.k]]) trios.add(Math.min(p, q) + "|" + Math.max(p, q) + "|" + tema(r));
      }
    }
    for (const [clave, m] of mejores) {
      if (trios.has(clave)) continue;
      out.push(registro(m.r, [entries[m.i].item, entries[m.j].item], [m.x, m.y]));
    }
    return out;
  }
  function catalogo() {
    return Object.entries(FARMACOS).map(([id, f]) => ({ id, nombre: f.nombre || id, alias: f.alias || [], familias: f.familias || [], nuevo: !!f.nombre }));
  }

  // ../src/interacciones/index.ts
  globalThis.PCInteractionGroups = { FARMACOS, FUENTES, REGLAS, COMBINACIONES, analizar, catalogo, cumple, version: "1.0.0" };
})();
