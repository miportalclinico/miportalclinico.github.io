"use strict";
var MI;
(function (MI) {
    MI.legacyDefinitions = [
        {
            "id": "chcm",
            "name": "CHCM",
            "short": "CHCM",
            "section": "hemograma",
            "aliases": [
                "concentracion de hemoglobina corpuscular media",
                "concentracion de hemoglobina corpuscular",
                "chcm",
                "mchc"
            ]
        },
        {
            "id": "tpta",
            "name": "TTPA",
            "short": "TTPA",
            "section": "coagulacion",
            "aliases": [
                "tiempo parcial de tromboplastina activado",
                "tiempo de tromboplastina parcial activada",
                "tt pa",
                "tpta",
                "ttpa",
                "aptt"
            ]
        },
        {
            "id": "sat_trans",
            "name": "Índice de saturación de transferrina",
            "short": "IST",
            "section": "ferrico",
            "aliases": [
                "indice de saturacion de la transferrina",
                "indice de saturacion de transferrina",
                "saturacion de transferrina",
                "saturacion transferrina",
                "ist"
            ]
        },
        {
            "id": "ade",
            "name": "ADE",
            "short": "ADE",
            "section": "hemograma",
            "aliases": [
                "amplitud de distribucion eritrocitaria",
                "ancho de distribucion eritrocitaria",
                "rdw-cv",
                "rdw",
                "ade"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0068",
            "name": "Cadenas ligeras libres lambda en suero",
            "short": "Cadenas ligeras libres lambda en suero",
            "section": "proteinograma",
            "aliases": [
                "cadenas ligeras libres lambda en suero"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0067",
            "name": "Cadenas ligeras libres kappa en suero",
            "short": "Cadenas ligeras libres kappa en suero",
            "section": "proteinograma",
            "aliases": [
                "cadenas ligeras libres kappa en suero"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0112",
            "name": "Proteína C reactiva líquido biológico",
            "short": "Proteína C reactiva líquido biológico",
            "section": "bioquimica",
            "aliases": [
                "proteina c reactiva liquido biologico"
            ]
        },
        {
            "id": "psa_libre",
            "name": "PSA libre",
            "short": "PSA libre",
            "section": "tumorales",
            "aliases": [
                "antigeno prostatico especifico libre",
                "psa libre",
                "free psa"
            ]
        },
        {
            "id": "psa_total",
            "name": "PSA total",
            "short": "PSA total",
            "section": "tumorales",
            "aliases": [
                "antigeno prostatico especifico total",
                "antigeno prostatico especifico",
                "psa total",
                "psa"
            ]
        },
        {
            "id": "vsg",
            "name": "VSG",
            "short": "VSG",
            "section": "vsg",
            "aliases": [
                "velocidad de sedimentacion globular",
                "velocidad de sedimentacion",
                "vsg"
            ]
        },
        {
            "id": "ccp",
            "name": "Anti-CCP",
            "short": "Anti-CCP",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antipeptido citrulinado",
                "anti-ccp",
                "acpa"
            ]
        },
        {
            "id": "retic_abs",
            "name": "Reticulocitos absolutos",
            "short": "Reticulocitos absolutos",
            "section": "hemograma",
            "aliases": [
                "recuento absoluto de reticulocitos",
                "reticulocitos absolutos"
            ]
        },
        {
            "id": "achr",
            "name": "Anti-AChR",
            "short": "Anti-AChR",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos receptor acetilcolina",
                "anti-achr"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0006",
            "name": "11 desoxicortisol tras metopirona",
            "short": "11 desoxicortisol tras metopirona",
            "section": "hormonas",
            "aliases": [
                "11 desoxicortisol tras metopirona"
            ]
        },
        {
            "id": "inr",
            "name": "INR",
            "short": "INR",
            "section": "coagulacion",
            "aliases": [
                "indice internacional normalizado",
                "inr"
            ]
        },
        {
            "id": "ttg",
            "name": "Antitransglutaminasa",
            "short": "Antitransglutaminasa",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antitransglutaminasa",
                "anti-transglutaminasa",
                "antitransglutaminasa"
            ]
        },
        {
            "id": "mpo",
            "name": "Anti-MPO",
            "short": "Anti-MPO",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antimieloperoxidasa",
                "mieloperoxidasa (mpo)",
                "anti-mpo"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0014",
            "name": "17-hidroxiprogesterona neonatal",
            "short": "17-hidroxiprogesterona neonatal",
            "section": "hormonas",
            "aliases": [
                "17-hidroxiprogesterona neonatal"
            ]
        },
        {
            "id": "ama",
            "name": "AMA-M2",
            "short": "AMA-M2",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antimitocondriales",
                "antimitocondriales m2",
                "anti-m2",
                "ama-m2"
            ]
        },
        {
            "id": "hcm",
            "name": "HCM",
            "short": "HCM",
            "section": "hemograma",
            "aliases": [
                "hemoglobina corpuscular media",
                "hcm",
                "mch"
            ]
        },
        {
            "id": "fg",
            "name": "Filtrado glomerular",
            "short": "FGe",
            "section": "bioquimica",
            "aliases": [
                "tasa de filtracion glomerular",
                "filtrado glomerular estimado",
                "fg estimado",
                "ckd-epi",
                "fg-e",
                "egfr",
                "fge"
            ]
        },
        {
            "id": "gbm",
            "name": "Anti-MBG",
            "short": "Anti-MBG",
            "section": "autoinmunidad",
            "aliases": [
                "antimembrana basal glomerular",
                "anti-mbg",
                "anti-gbm"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0050",
            "name": "Albúmina en líquido biológico",
            "short": "Albúmina en líquido biológico",
            "section": "bioquimica",
            "aliases": [
                "albumina en liquido biologico"
            ]
        },
        {
            "id": "uacr",
            "name": "Cociente albúmina/creatinina en orina",
            "short": "cociente albúmina/creatinina",
            "section": "orina_bioq",
            "aliases": [
                "cociente albumina/creatinina",
                "relacion albumina creatinina",
                "albumina/creatinina",
                "uacr",
                "rac"
            ]
        },
        {
            "id": "pr3",
            "name": "Anti-PR3",
            "short": "Anti-PR3",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antiproteinasa 3",
                "proteinasa 3 (pr3)",
                "anti-pr3"
            ]
        },
        {
            "id": "acl",
            "name": "Anticardiolipina",
            "short": "Anticardiolipina",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos anticardiolipina",
                "anti-cardiolipina",
                "anticardiolipina"
            ]
        },
        {
            "id": "asma",
            "name": "ASMA",
            "short": "ASMA",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antimusculo liso",
                "anti-musculo liso",
                "asma"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0049",
            "name": "Albúmina en líquido ascítico",
            "short": "Albúmina en líquido ascítico",
            "section": "bioquimica",
            "aliases": [
                "albumina en liquido ascitico"
            ]
        },
        {
            "id": "cea",
            "name": "Antígeno carcinoembrionario (CEA)",
            "short": "CEA",
            "section": "tumorales",
            "aliases": [
                "ag carcinoembrionario (cea)",
                "antigeno carcinoembrionario",
                "cea"
            ]
        },
        {
            "id": "nse",
            "name": "Enolasa neuronal específica",
            "short": "NSE",
            "section": "tumorales",
            "aliases": [
                "enolasa neuronal especifica",
                "nse"
            ]
        },
        {
            "id": "bun_creat_orina",
            "name": "Nitrógeno ureico/creatinina urinarios",
            "short": "nitrógeno ureico/creatinina",
            "section": "orina_bioq",
            "aliases": [
                "nitrogeno ureico/creatinina"
            ]
        },
        {
            "id": "pct",
            "name": "Procalcitonina",
            "short": "Procalcitonina",
            "section": "pct",
            "aliases": [
                "procalcitonina serica (pct)",
                "procalcitonina serica",
                "procalcitonina (pct)",
                "procalcitonina"
            ]
        },
        {
            "id": "b2gp",
            "name": "Anti-β2-glicoproteína I",
            "short": "Anti-β2-glicoproteína I",
            "section": "autoinmunidad",
            "aliases": [
                "anti beta 2 glicoproteina i",
                "anti-beta-2-glicoproteina i",
                "anti-beta2-glicoproteina i",
                "anti beta2 glicoproteina i",
                "anti-β2-glicoproteina i"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0051",
            "name": "Albúmina en líquido pleural",
            "short": "Albúmina en líquido pleural",
            "section": "bioquimica",
            "aliases": [
                "albumina en liquido pleural"
            ]
        },
        {
            "id": "ast",
            "name": "GOT/AST",
            "short": "GOT",
            "section": "bioquimica",
            "aliases": [
                "aspartato aminotransferasa",
                "transaminasa got",
                "asat",
                "got",
                "ast"
            ]
        },
        {
            "id": "ggt",
            "name": "GGT",
            "short": "GGT",
            "section": "bioquimica",
            "aliases": [
                "gamma glutamil transferasa",
                "gamma gt",
                "gamma-gt",
                "ggt"
            ]
        },
        {
            "id": "centromero",
            "name": "Anticentrómero",
            "short": "Anticentrómero",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos anticentromero",
                "anti-centromero",
                "anticentromero"
            ]
        },
        {
            "id": "vcm",
            "name": "VCM",
            "short": "VCM",
            "section": "hemograma",
            "aliases": [
                "volumen corpuscular medio",
                "vcm",
                "mcv"
            ]
        },
        {
            "id": "vpm",
            "name": "VPM",
            "short": "VPM",
            "section": "hemograma",
            "aliases": [
                "volumen plaquetario medio",
                "volumen plaquetar medio",
                "vpm",
                "mpv"
            ]
        },
        {
            "id": "proteinas",
            "name": "Proteínas totales",
            "short": "proteínas",
            "section": "bioquimica",
            "aliases": [
                "proteinas sericas totales",
                "proteinas totales",
                "proteinas"
            ]
        },
        {
            "id": "troponina",
            "name": "Troponina",
            "short": "troponina",
            "section": "cardiacos",
            "aliases": [
                "troponina t ultrasensible",
                "troponina i ultrasensible",
                "troponina t",
                "troponina i",
                "troponina"
            ]
        },
        {
            "id": "ana",
            "name": "ANA",
            "short": "ANA",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos antinucleares",
                "ana"
            ]
        },
        {
            "id": "uun_orina",
            "name": "Nitrógeno ureico urinario",
            "short": "Nitrógeno ureico urinario",
            "section": "orina_bioq",
            "aliases": [
                "nitrogeno ureico urinario",
                "nitrogeno ureico en orina",
                "bun urinario"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0003",
            "name": "1,25-dihidroxi-vitamina D",
            "short": "1,25-dihidroxi-vitamina D",
            "section": "vitaminas",
            "aliases": [
                "1,25-dihidroxi-vitamina d"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0034",
            "name": "ADA en líquido peritoneal",
            "short": "ADA en líquido peritoneal",
            "section": "bioquimica",
            "aliases": [
                "ada en liquido peritoneal"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0062",
            "name": "Bilirrubina tira de orina",
            "short": "Bilirrubina tira de orina",
            "section": "orina_bioq",
            "aliases": [
                "bilirrubina tira de orina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0081",
            "name": "Colesterol VLDL calculado",
            "short": "Colesterol VLDL calculado",
            "section": "lipidico",
            "aliases": [
                "colesterol vldl calculado"
            ]
        },
        {
            "id": "tp_act",
            "name": "Actividad de protrombina",
            "short": "actividad de protrombina",
            "section": "coagulacion",
            "aliases": [
                "actividad de protrombina"
            ]
        },
        {
            "id": "bili_indirecta",
            "name": "Bilirrubina indirecta",
            "short": "bilirrubina indirecta",
            "section": "bioquimica",
            "aliases": [
                "bilirrubina no conjugada",
                "bilirrubina indirecta"
            ]
        },
        {
            "id": "alt",
            "name": "GPT/ALT",
            "short": "GPT",
            "section": "bioquimica",
            "aliases": [
                "alanina aminotransferasa",
                "transaminasa gpt",
                "alat",
                "gpt",
                "alt"
            ]
        },
        {
            "id": "co2_total",
            "name": "CO₂ total",
            "short": "CO₂ total",
            "section": "gasometria",
            "aliases": [
                "dioxido de carbono total",
                "dioxido carbono total",
                "co2 total"
            ]
        },
        {
            "id": "be_std",
            "name": "Exceso de bases estándar",
            "short": "EB estándar",
            "section": "gasometria",
            "aliases": [
                "exceso de bases estandar"
            ]
        },
        {
            "id": "dsdna",
            "name": "Anti-dsDNA",
            "short": "Anti-dsDNA",
            "section": "autoinmunidad",
            "aliases": [
                "anti-adn de doble cadena",
                "anti dna doble cadena",
                "anti-adn bicatenario",
                "anticuerpos anti-dna",
                "anti-dsdna"
            ]
        },
        {
            "id": "trab",
            "name": "TRAb",
            "short": "TRAb",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos receptor tsh",
                "anti-receptor tsh",
                "trab"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0019",
            "name": "17 OH progesterona basal",
            "short": "17 OH progesterona basal",
            "section": "hormonas",
            "aliases": [
                "17 oh progesterona basal"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0021",
            "name": "18 hidroxicorticosterona",
            "short": "18 hidroxicorticosterona",
            "section": "hormonas",
            "aliases": [
                "18 hidroxicorticosterona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0079",
            "name": "Colesterol LDL calculado",
            "short": "Colesterol LDL calculado",
            "section": "lipidico",
            "aliases": [
                "colesterol ldl calculado"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0082",
            "name": "Complemento C1 inhibidor",
            "short": "Complemento C1 inhibidor",
            "section": "autoinmunidad",
            "aliases": [
                "complemento c1 inhibidor"
            ]
        },
        {
            "id": "hba1c",
            "name": "HbA1c",
            "short": "HbA1c",
            "section": "diabetico",
            "aliases": [
                "hemoglobina glicosilada",
                "hemoglobina glicada",
                "hba1c"
            ]
        },
        {
            "id": "rnapiii",
            "name": "Anti-ARN polimerasa III",
            "short": "Anti-ARN polimerasa III",
            "section": "autoinmunidad",
            "aliases": [
                "anti-arn polimerasa iii",
                "anti-rna polimerasa iii",
                "anti-rna polymerase iii"
            ]
        },
        {
            "id": "tpo",
            "name": "Anti-TPO",
            "short": "Anti-TPO",
            "section": "autoinmunidad",
            "aliases": [
                "antiperoxidasa tiroidea",
                "anti-tpo"
            ]
        },
        {
            "id": "parietal",
            "name": "Anticélulas parietales",
            "short": "Anticélulas parietales",
            "section": "autoinmunidad",
            "aliases": [
                "anti-celulas parietales",
                "anticelulas parietales"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0005",
            "name": "11 desoxicortisol basal",
            "short": "11 desoxicortisol basal",
            "section": "hormonas",
            "aliases": [
                "11 desoxicortisol basal"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0010",
            "name": "11-desoxicorticosterona",
            "short": "11-desoxicorticosterona",
            "section": "hormonas",
            "aliases": [
                "11-desoxicorticosterona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0020",
            "name": "17-hidroxi-progesterona",
            "short": "17-hidroxi-progesterona",
            "section": "hormonas",
            "aliases": [
                "17-hidroxi-progesterona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0032",
            "name": "ADA en líquido sinovial",
            "short": "ADA en líquido sinovial",
            "section": "bioquimica",
            "aliases": [
                "ada en liquido sinovial"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0035",
            "name": "ADA líquido pericárdico",
            "short": "ADA líquido pericárdico",
            "section": "bioquimica",
            "aliases": [
                "ada liquido pericardico"
            ]
        },
        {
            "id": "leucocitos",
            "name": "Leucocitos",
            "short": "Leucocitos",
            "section": "hemograma",
            "aliases": [
                "recuento de leucocitos",
                "globulos blancos",
                "leucocitos",
                "wbc"
            ]
        },
        {
            "id": "ldh",
            "name": "LDH",
            "short": "LDH",
            "section": "bioquimica",
            "aliases": [
                "lactato deshidrogenasa",
                "ldh",
                "ld"
            ]
        },
        {
            "id": "ifab",
            "name": "Antifactor intrínseco",
            "short": "Antifactor intrínseco",
            "section": "autoinmunidad",
            "aliases": [
                "anti-factor intrinseco",
                "antifactor intrinseco"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0013",
            "name": "17 hidroxipregnenolona",
            "short": "17 hidroxipregnenolona",
            "section": "hormonas",
            "aliases": [
                "17 hidroxipregnenolona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0031",
            "name": "ADA en líquido pleural",
            "short": "ADA en líquido pleural",
            "section": "bioquimica",
            "aliases": [
                "ada en liquido pleural"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0046",
            "name": "ACTH tras dexametasona",
            "short": "ACTH tras dexametasona",
            "section": "hormonas",
            "aliases": [
                "acth tras dexametasona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0066",
            "name": "Cadenas ligeras lambda",
            "short": "Cadenas ligeras lambda",
            "section": "proteinograma",
            "aliases": [
                "cadenas ligeras lambda"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0090",
            "name": "Fibrinógeno antigénico",
            "short": "Fibrinógeno antigénico",
            "section": "coagulacion",
            "aliases": [
                "fibrinogeno antigenico"
            ]
        },
        {
            "id": "neutro",
            "name": "Neutrófilos",
            "short": "Neutrófilos",
            "section": "hemograma",
            "aliases": [
                "neutrofilos absolutos",
                "neutrofilos",
                "neutros"
            ]
        },
        {
            "id": "tp",
            "name": "TP",
            "short": "TP",
            "section": "coagulacion",
            "aliases": [
                "tiempo de protrombina",
                "tp"
            ]
        },
        {
            "id": "bili_directa",
            "name": "Bilirrubina directa",
            "short": "bilirrubina directa",
            "section": "bioquimica",
            "aliases": [
                "bilirrubina conjugada",
                "bilirrubina directa"
            ]
        },
        {
            "id": "ft3",
            "name": "T3 libre",
            "short": "T3L",
            "section": "hormonas",
            "aliases": [
                "triyodotironina libre",
                "t3 libre",
                "t3l",
                "ft3"
            ]
        },
        {
            "id": "vitd",
            "name": "25-OH vitamina D",
            "short": "25-OH vitamina D",
            "section": "vitaminas",
            "aliases": [
                "25 hidroxi vitamina d",
                "25-oh vitamina d",
                "vitamina d"
            ]
        },
        {
            "id": "so2",
            "name": "Saturación de oxígeno",
            "short": "SatO₂",
            "section": "gasometria",
            "aliases": [
                "saturacion de oxigeno",
                "saturacion o2",
                "sato2",
                "so2"
            ]
        },
        {
            "id": "la",
            "name": "Anticoagulante lúpico",
            "short": "Anticoagulante lúpico",
            "section": "autoinmunidad",
            "aliases": [
                "anticoagulante lupico"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0025",
            "name": "25-hidroxi-vitamina D",
            "short": "25-hidroxi-vitamina D",
            "section": "vitaminas",
            "aliases": [
                "25-hidroxi-vitamina d"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0030",
            "name": "ADA líquido biológico",
            "short": "ADA líquido biológico",
            "section": "bioquimica",
            "aliases": [
                "ada liquido biologico"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0065",
            "name": "Cadenas ligeras kappa",
            "short": "Cadenas ligeras kappa",
            "section": "proteinograma",
            "aliases": [
                "cadenas ligeras kappa"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0097",
            "name": "Glucosa en orina tira",
            "short": "Glucosa en orina tira",
            "section": "orina_bioq",
            "aliases": [
                "glucosa en orina tira"
            ]
        },
        {
            "id": "linfo",
            "name": "Linfocitos",
            "short": "Linfocitos",
            "section": "hemograma",
            "aliases": [
                "linfocitos absolutos",
                "linfocitos",
                "linfos"
            ]
        },
        {
            "id": "tp_ratio",
            "name": "TP ratio",
            "short": "TP ratio",
            "section": "coagulacion",
            "aliases": [
                "ratio de protrombina",
                "tp ratio",
                "ratio tp"
            ]
        },
        {
            "id": "hco3_std",
            "name": "Bicarbonato estándar",
            "short": "bicarbonato estándar",
            "section": "gasometria",
            "aliases": [
                "bicarbonato estandar",
                "hco3 estandar",
                "hco3 std"
            ]
        },
        {
            "id": "scl70",
            "name": "Anti-Scl-70",
            "short": "Anti-Scl-70",
            "section": "autoinmunidad",
            "aliases": [
                "anti-topoisomerasa i",
                "anti-scl-70",
                "scl-70",
                "scl70"
            ]
        },
        {
            "id": "c1q",
            "name": "Anti-C1q",
            "short": "Anti-C1q",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos anti-c1q",
                "anti-c1q"
            ]
        },
        {
            "id": "osmol_orina",
            "name": "Osmolalidad urinaria",
            "short": "Osmolalidad urinaria",
            "section": "orina_bioq",
            "aliases": [
                "osmolalidad urinaria",
                "osmolalidad en orina",
                "osmolaridad urinaria",
                "osmolaridad en orina",
                "osmolalidad orina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0029",
            "name": "ADA líquido ascítico",
            "short": "ADA líquido ascítico",
            "section": "bioquimica",
            "aliases": [
                "ada liquido ascitico"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0037",
            "name": "Adenosina desaminasa",
            "short": "Adenosina desaminasa",
            "section": "bioquimica",
            "aliases": [
                "adenosina desaminasa"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0047",
            "name": "ACTH tras metopirona",
            "short": "ACTH tras metopirona",
            "section": "hormonas",
            "aliases": [
                "acth tras metopirona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0059",
            "name": "Bicarbonato en orina",
            "short": "Bicarbonato en orina",
            "section": "orina_bioq",
            "aliases": [
                "bicarbonato en orina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0091",
            "name": "Fibrinógeno derivado",
            "short": "Fibrinógeno derivado",
            "section": "coagulacion",
            "aliases": [
                "fibrinogeno derivado"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0122",
            "name": "Troponina I cardíaca",
            "short": "Troponina I cardíaca",
            "section": "cardiacos",
            "aliases": [
                "troponina i cardiaca"
            ]
        },
        {
            "id": "cpk",
            "name": "CPK",
            "short": "CPK",
            "section": "bioquimica",
            "aliases": [
                "creatinfosfoquinasa",
                "creatina quinasa",
                "creatin quinasa",
                "creatinquinasa",
                "ck total",
                "cpk",
                "ck"
            ]
        },
        {
            "id": "leuc_orina",
            "name": "Leucocitos en orina",
            "short": "leucocitos orina",
            "section": "orina",
            "aliases": [
                "leucocitos en orina",
                "leucocituria"
            ]
        },
        {
            "id": "pcr",
            "name": "Proteína C reactiva",
            "short": "PCR",
            "section": "pcr",
            "aliases": [
                "proteina c reactiva",
                "pcr",
                "crp"
            ]
        },
        {
            "id": "sm",
            "name": "Anti-Sm",
            "short": "Anti-Sm",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos anti-sm",
                "anti smith",
                "anti-sm"
            ]
        },
        {
            "id": "canca",
            "name": "C-ANCA",
            "short": "C-ANCA",
            "section": "autoinmunidad",
            "aliases": [
                "anca citoplasmatico",
                "c-anca",
                "anca c"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0045",
            "name": "ACTH a las 20 horas",
            "short": "ACTH a las 20 horas",
            "section": "hormonas",
            "aliases": [
                "acth a las 20 horas"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0087",
            "name": "Creatinina en orina",
            "short": "Creatinina en orina",
            "section": "orina_bioq",
            "aliases": [
                "creatinina en orina"
            ]
        },
        {
            "id": "alp",
            "name": "Fosfatasa alcalina",
            "short": "FA",
            "section": "bioquimica",
            "aliases": [
                "fosfatasa alcalina",
                "alp",
                "fa"
            ]
        },
        {
            "id": "apoa",
            "name": "Apolipoproteína A",
            "short": "Apo-A",
            "section": "lipidico",
            "aliases": [
                "apolipoproteina a1",
                "apolipoproteina a",
                "apo-a1",
                "apo-a"
            ]
        },
        {
            "id": "potasio_creat_orina",
            "name": "Potasio/creatinina urinarios",
            "short": "K/creatinina",
            "section": "orina_bioq",
            "aliases": [
                "potasio/creatinina"
            ]
        },
        {
            "id": "proteinuria",
            "name": "Proteinuria",
            "short": "proteinuria",
            "section": "orina",
            "aliases": [
                "proteinas en orina",
                "proteinuria"
            ]
        },
        {
            "id": "ph",
            "name": "pH",
            "short": "pH",
            "section": "gasometria",
            "aliases": [
                "ph sangre arterial",
                "ph sangre venosa",
                "ph"
            ]
        },
        {
            "id": "hco3",
            "name": "Bicarbonato",
            "short": "HCO₃",
            "section": "gasometria",
            "aliases": [
                "bicarbonato actual",
                "hco3- actual",
                "bicarbonato",
                "hco3-",
                "hco3"
            ]
        },
        {
            "id": "tgab",
            "name": "Antitiroglobulina",
            "short": "Antitiroglobulina",
            "section": "autoinmunidad",
            "aliases": [
                "anti-tiroglobulina",
                "antitiroglobulina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0036",
            "name": "ADAMTS13 actividad",
            "short": "ADAMTS13 actividad",
            "section": "coagulacion",
            "aliases": [
                "adamts13 actividad"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0056",
            "name": "Apolipoproteína C2",
            "short": "Apolipoproteína C2",
            "section": "lipidico",
            "aliases": [
                "apolipoproteina c2"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0057",
            "name": "Apolipoproteína C3",
            "short": "Apolipoproteína C3",
            "section": "lipidico",
            "aliases": [
                "apolipoproteina c3"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0092",
            "name": "Fibrinógeno Klauss",
            "short": "Fibrinógeno Klauss",
            "section": "coagulacion",
            "aliases": [
                "fibrinogeno klauss"
            ]
        },
        {
            "id": "afp",
            "name": "Alfafetoproteína",
            "short": "AFP",
            "section": "tumorales",
            "aliases": [
                "alfa fetoproteina",
                "alfafetoproteina",
                "afp"
            ]
        },
        {
            "id": "bili_total",
            "name": "Bilirrubina total",
            "short": "bilirrubina total",
            "section": "bioquimica",
            "aliases": [
                "bilirrubina total",
                "bilirrubina"
            ]
        },
        {
            "id": "col_non_hdl",
            "name": "Colesterol no-HDL",
            "short": "no-HDL",
            "section": "lipidico",
            "aliases": [
                "colesterol no-hdl",
                "colesterol no hdl",
                "non-hdl",
                "no-hdl"
            ]
        },
        {
            "id": "apob",
            "name": "Apolipoproteína B",
            "short": "Apo-B",
            "section": "lipidico",
            "aliases": [
                "apolipoproteina b",
                "apo-b"
            ]
        },
        {
            "id": "hem_orina",
            "name": "Hematíes en orina",
            "short": "hematíes orina",
            "section": "orina",
            "aliases": [
                "hematies en orina",
                "hematuria"
            ]
        },
        {
            "id": "cetonas_orina",
            "name": "Cetonas",
            "short": "cetonas",
            "section": "orina_sistema",
            "aliases": [
                "cuerpos cetonicos",
                "cetonas"
            ]
        },
        {
            "id": "densidad",
            "name": "Densidad urinaria",
            "short": "densidad",
            "section": "orina",
            "aliases": [
                "densidad urinaria",
                "densidad orina",
                "densidad"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0011",
            "name": "11-desoxicortisol",
            "short": "11-desoxicortisol",
            "section": "hormonas",
            "aliases": [
                "11-desoxicortisol"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0058",
            "name": "Apolipoproteína E",
            "short": "Apolipoproteína E",
            "section": "lipidico",
            "aliases": [
                "apolipoproteina e"
            ]
        },
        {
            "id": "calcio_corr",
            "name": "Calcio corregido",
            "short": "calcio corregido",
            "section": "bioquimica",
            "aliases": [
                "calcio corregido"
            ]
        },
        {
            "id": "col_total",
            "name": "Colesterol total",
            "short": "colesterol total",
            "section": "lipidico",
            "aliases": [
                "colesterol total",
                "colesterol"
            ]
        },
        {
            "id": "lpa",
            "name": "Lipoproteína (a)",
            "short": "Lp(a)",
            "section": "lipidico",
            "aliases": [
                "lipoproteina (a)",
                "lipoproteina a",
                "lp(a)"
            ]
        },
        {
            "id": "anca",
            "name": "ANCA",
            "short": "ANCA",
            "section": "autoinmunidad",
            "aliases": [
                "anticuerpos anca",
                "anca"
            ]
        },
        {
            "id": "sodio_creat_orina",
            "name": "Sodio/creatinina urinarios",
            "short": "Na/creatinina",
            "section": "orina_bioq",
            "aliases": [
                "sodio/creatinina"
            ]
        },
        {
            "id": "panca",
            "name": "P-ANCA",
            "short": "P-ANCA",
            "section": "autoinmunidad",
            "aliases": [
                "anca perinuclear",
                "p-anca",
                "anca p"
            ]
        },
        {
            "id": "potasio_orina",
            "name": "Potasio urinario",
            "short": "Potasio urinario",
            "section": "orina_bioq",
            "aliases": [
                "potasio urinario",
                "potasio en orina",
                "potasio orina"
            ]
        },
        {
            "id": "glucosa_orina",
            "name": "Glucosa urinaria",
            "short": "Glucosa urinaria",
            "section": "orina_bioq",
            "aliases": [
                "glucosa urinaria",
                "glucosa en orina",
                "glucosa orina"
            ]
        },
        {
            "id": "albumina",
            "name": "Albúmina",
            "short": "albúmina",
            "section": "bioquimica",
            "aliases": [
                "albumina serica",
                "albumina"
            ]
        },
        {
            "id": "be",
            "name": "Exceso de bases",
            "short": "EB",
            "section": "gasometria",
            "aliases": [
                "exceso de bases"
            ]
        },
        {
            "id": "u3rnp",
            "name": "Anti-U3-RNP",
            "short": "Anti-U3-RNP",
            "section": "autoinmunidad",
            "aliases": [
                "antifibrilarina",
                "anti-u3-snrnp",
                "anti-u3-rnp"
            ]
        },
        {
            "id": "tif1",
            "name": "Anti-TIF1-γ",
            "short": "Anti-TIF1-γ",
            "section": "autoinmunidad",
            "aliases": [
                "anti-tif1-gamma",
                "anti-tif1-γ",
                "tif1-gamma",
                "anti-tif1"
            ]
        },
        {
            "id": "nucleosoma",
            "name": "Antinucleosoma",
            "short": "Antinucleosoma",
            "section": "autoinmunidad",
            "aliases": [
                "anti-nucleosoma",
                "antinucleosoma",
                "anticromatina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0071",
            "name": "Calcio en orina",
            "short": "Calcio en orina",
            "section": "orina_bioq",
            "aliases": [
                "calcio en orina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0083",
            "name": "Complemento C1q",
            "short": "Complemento C1q",
            "section": "autoinmunidad",
            "aliases": [
                "complemento c1q"
            ]
        },
        {
            "id": "cromogranina_a",
            "name": "Cromogranina A",
            "short": "cromogranina A",
            "section": "tumorales",
            "aliases": [
                "cromogranina a",
                "chromogranin a"
            ]
        },
        {
            "id": "tpta_ratio",
            "name": "Ratio TTPA",
            "short": "ratio TTPA",
            "section": "coagulacion",
            "aliases": [
                "ratio del aptt",
                "ratio ttp a",
                "ratio ttp a",
                "ttpa ratio",
                "ratio tpta"
            ]
        },
        {
            "id": "amilasa",
            "name": "Amilasa",
            "short": "amilasa",
            "section": "bioquimica",
            "aliases": [
                "amilasa serica",
                "amilasa"
            ]
        },
        {
            "id": "col_hdl",
            "name": "Colesterol HDL",
            "short": "HDL",
            "section": "lipidico",
            "aliases": [
                "colesterol hdl",
                "hdl-colesterol",
                "hdl colesterol",
                "hdl"
            ]
        },
        {
            "id": "col_ldl",
            "name": "Colesterol LDL",
            "short": "LDL",
            "section": "lipidico",
            "aliases": [
                "colesterol ldl",
                "ldl-colesterol",
                "ldl colesterol",
                "ldl"
            ]
        },
        {
            "id": "ft4",
            "name": "T4 libre",
            "short": "T4L",
            "section": "hormonas",
            "aliases": [
                "tiroxina libre",
                "t4 libre",
                "t4l",
                "ft4"
            ]
        },
        {
            "id": "c3",
            "name": "C3",
            "short": "C3",
            "section": "autoinmunidad",
            "aliases": [
                "complemento c3",
                "c3"
            ]
        },
        {
            "id": "c4",
            "name": "C4",
            "short": "C4",
            "section": "autoinmunidad",
            "aliases": [
                "complemento c4",
                "c4"
            ]
        },
        {
            "id": "ema",
            "name": "Antiendomisio",
            "short": "Antiendomisio",
            "section": "autoinmunidad",
            "aliases": [
                "anti-endomisio",
                "antiendomisio"
            ]
        },
        {
            "id": "sodio_orina",
            "name": "Sodio urinario",
            "short": "Sodio urinario",
            "section": "orina_bioq",
            "aliases": [
                "sodio urinario",
                "sodio en orina",
                "sodio orina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0038",
            "name": "Adenovirus IgG",
            "short": "Adenovirus IgG",
            "section": "microbiologia",
            "aliases": [
                "adenovirus igg"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0039",
            "name": "Adenovirus IgM",
            "short": "Adenovirus IgM",
            "section": "microbiologia",
            "aliases": [
                "adenovirus igm"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0076",
            "name": "Cloro en orina",
            "short": "Cloro en orina",
            "section": "orina_bioq",
            "aliases": [
                "cloro en orina"
            ]
        },
        {
            "id": "retic",
            "name": "Reticulocitos",
            "short": "Reticulocitos",
            "section": "hemograma",
            "aliases": [
                "reticulocitos",
                "retic"
            ]
        },
        {
            "id": "lipasa",
            "name": "Lipasa",
            "short": "lipasa",
            "section": "bioquimica",
            "aliases": [
                "lipasa serica",
                "lipasa"
            ]
        },
        {
            "id": "hierro",
            "name": "Hierro",
            "short": "hierro",
            "section": "ferrico",
            "aliases": [
                "hierro serico",
                "sideremia",
                "hierro"
            ]
        },
        {
            "id": "tg",
            "name": "Triglicéridos",
            "short": "triglicéridos",
            "section": "lipidico",
            "aliases": [
                "trigliceridos",
                "trigliceridos",
                "tg"
            ]
        },
        {
            "id": "urobilinogeno_orina",
            "name": "Urobilinógeno",
            "short": "urobilinógeno",
            "section": "orina_sistema",
            "aliases": [
                "urobilinogeno"
            ]
        },
        {
            "id": "lactato",
            "name": "Lactato",
            "short": "lactato",
            "section": "gasometria",
            "aliases": [
                "acido lactico",
                "lactato"
            ]
        },
        {
            "id": "u1rnp",
            "name": "Anti-U1-RNP",
            "short": "Anti-U1-RNP",
            "section": "autoinmunidad",
            "aliases": [
                "anti-u1-snrnp",
                "anti-u1-rnp",
                "anti-rnp",
                "u1-rnp"
            ]
        },
        {
            "id": "histona",
            "name": "Antihistonas",
            "short": "Antihistonas",
            "section": "autoinmunidad",
            "aliases": [
                "anti-histonas",
                "antihistonas",
                "anti-histona"
            ]
        },
        {
            "id": "urea_orina",
            "name": "Urea urinaria",
            "short": "Urea urinaria",
            "section": "orina_bioq",
            "aliases": [
                "urea urinaria",
                "urea en orina",
                "urea orina"
            ]
        },
        {
            "id": "scc",
            "name": "Antígeno SCC",
            "short": "SCC",
            "section": "tumorales",
            "aliases": [
                "antigeno scc",
                "scc"
            ]
        },
        {
            "id": "calcio",
            "name": "Calcio",
            "short": "calcio",
            "section": "bioquimica",
            "aliases": [
                "calcio total",
                "calcio"
            ]
        },
        {
            "id": "transferrina",
            "name": "Transferrina",
            "short": "transferrina",
            "section": "ferrico",
            "aliases": [
                "transferrina"
            ]
        },
        {
            "id": "b12",
            "name": "Vitamina B12",
            "short": "vitamina B12",
            "section": "vitaminas",
            "aliases": [
                "vitamina b12",
                "cobalamina",
                "b12"
            ]
        },
        {
            "id": "folato",
            "name": "Folato",
            "short": "folato",
            "section": "vitaminas",
            "aliases": [
                "acido folico",
                "folato",
                "folico"
            ]
        },
        {
            "id": "aqp4",
            "name": "Anti-AQP4",
            "short": "Anti-AQP4",
            "section": "autoinmunidad",
            "aliases": [
                "acuaporina 4",
                "anti-aqp4"
            ]
        },
        {
            "id": "hb",
            "name": "Hemoglobina",
            "short": "Hb",
            "section": "hemograma",
            "aliases": [
                "hemoglobina",
                "hgb",
                "hb"
            ]
        },
        {
            "id": "hematocrito",
            "name": "Hematocrito",
            "short": "Hto",
            "section": "hemograma",
            "aliases": [
                "hematocrito",
                "hct",
                "hto"
            ]
        },
        {
            "id": "hematíes",
            "name": "Hematíes",
            "short": "Hematíes",
            "section": "hemograma",
            "aliases": [
                "eritrocitos",
                "hematies",
                "rbc"
            ]
        },
        {
            "id": "eos",
            "name": "Eosinófilos",
            "short": "Eosinófilos",
            "section": "hemograma",
            "aliases": [
                "eosinofilos"
            ]
        },
        {
            "id": "calcitonina",
            "name": "Calcitonina",
            "short": "calcitonina",
            "section": "tumorales",
            "aliases": [
                "calcitonina"
            ]
        },
        {
            "id": "fibrinogeno",
            "name": "Fibrinógeno",
            "short": "fibrinógeno",
            "section": "coagulacion",
            "aliases": [
                "fibrinogeno"
            ]
        },
        {
            "id": "urato",
            "name": "Urato",
            "short": "urato",
            "section": "bioquimica",
            "aliases": [
                "acido urico",
                "uricemia",
                "urato"
            ]
        },
        {
            "id": "tsh",
            "name": "TSH",
            "short": "TSH",
            "section": "hormonas",
            "aliases": [
                "tirotropina",
                "tsh"
            ]
        },
        {
            "id": "ssa",
            "name": "Anti-SSA/Ro",
            "short": "Anti-SSA/Ro",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ssa/ro",
                "anti-ssa",
                "anti-ro",
                "ssa/ro"
            ]
        },
        {
            "id": "ssb",
            "name": "Anti-SSB/La",
            "short": "Anti-SSB/La",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ssb/la",
                "anti-ssb",
                "anti-la",
                "ssb/la"
            ]
        },
        {
            "id": "pmscl",
            "name": "Anti-PM/Scl",
            "short": "Anti-PM/Scl",
            "section": "autoinmunidad",
            "aliases": [
                "anti-pm/scl",
                "anti-pm-scl",
                "pm/scl-100",
                "pm/scl-75",
                "pm/scl"
            ]
        },
        {
            "id": "sla",
            "name": "Anti-SLA/LP",
            "short": "Anti-SLA/LP",
            "section": "autoinmunidad",
            "aliases": [
                "anti-sla/lp",
                "anti-sla"
            ]
        },
        {
            "id": "thsd7a",
            "name": "Anti-THSD7A",
            "short": "Anti-THSD7A",
            "section": "autoinmunidad",
            "aliases": [
                "anti-thsd7a",
                "thsd7a"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0002",
            "name": "%CK-MB masa",
            "short": "%CK-MB masa",
            "section": "cardiacos",
            "aliases": [
                "%ck-mb masa"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0053",
            "name": "Aldosterona",
            "short": "Aldosterona",
            "section": "hormonas",
            "aliases": [
                "aldosterona"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0110",
            "name": "Prealbúmina",
            "short": "Prealbúmina",
            "section": "bioquimica",
            "aliases": [
                "prealbumina"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0128",
            "name": "Vitamina B1",
            "short": "Vitamina B1",
            "section": "vitaminas",
            "aliases": [
                "vitamina b1"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0129",
            "name": "Vitamina B2",
            "short": "Vitamina B2",
            "section": "vitaminas",
            "aliases": [
                "vitamina b2"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0130",
            "name": "Vitamina B3",
            "short": "Vitamina B3",
            "section": "vitaminas",
            "aliases": [
                "vitamina b3"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0131",
            "name": "Vitamina B6",
            "short": "Vitamina B6",
            "section": "vitaminas",
            "aliases": [
                "vitamina b6"
            ]
        },
        {
            "id": "ca199",
            "name": "CA 19-9",
            "short": "CA 19-9",
            "section": "tumorales",
            "aliases": [
                "ca 19-9 ag",
                "ca 19-9",
                "ca19-9",
                "ca 199"
            ]
        },
        {
            "id": "ca153",
            "name": "CA 15-3",
            "short": "CA 15-3",
            "section": "tumorales",
            "aliases": [
                "ca 15-3 ag",
                "ca 15-3",
                "ca15-3"
            ]
        },
        {
            "id": "cyfra211",
            "name": "CYFRA 21-1",
            "short": "CYFRA 21-1",
            "section": "tumorales",
            "aliases": [
                "cyfra 21-1",
                "cyfra21-1"
            ]
        },
        {
            "id": "creatinina",
            "name": "Creatinina",
            "short": "creatinina",
            "section": "bioquimica",
            "aliases": [
                "creatinina",
                "creat"
            ]
        },
        {
            "id": "ro52",
            "name": "Anti-Ro52",
            "short": "Anti-Ro52",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ro 52",
                "anti-ro52",
                "ro52"
            ]
        },
        {
            "id": "ro60",
            "name": "Anti-Ro60",
            "short": "Anti-Ro60",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ro 60",
                "anti-ro60",
                "ro60"
            ]
        },
        {
            "id": "thto",
            "name": "Anti-Th/To",
            "short": "Anti-Th/To",
            "section": "autoinmunidad",
            "aliases": [
                "anti-th/to",
                "th/to"
            ]
        },
        {
            "id": "hmgcr",
            "name": "Anti-HMGCR",
            "short": "Anti-HMGCR",
            "section": "autoinmunidad",
            "aliases": [
                "anti-hmgcr",
                "hmgcr"
            ]
        },
        {
            "id": "lkm",
            "name": "Anti-LKM-1",
            "short": "Anti-LKM-1",
            "section": "autoinmunidad",
            "aliases": [
                "anti-lkm-1",
                "anti-lkm1",
                "lkm-1"
            ]
        },
        {
            "id": "gp210",
            "name": "Anti-gp210",
            "short": "Anti-gp210",
            "section": "autoinmunidad",
            "aliases": [
                "anti-gp210",
                "gp210"
            ]
        },
        {
            "id": "sp100",
            "name": "Anti-sp100",
            "short": "Anti-sp100",
            "section": "autoinmunidad",
            "aliases": [
                "anti-sp100",
                "sp100"
            ]
        },
        {
            "id": "pla2r",
            "name": "Anti-PLA2R",
            "short": "Anti-PLA2R",
            "section": "autoinmunidad",
            "aliases": [
                "anti-pla2r",
                "pla2r"
            ]
        },
        {
            "id": "pl-12",
            "name": "Anti-PL-12",
            "short": "Anti-PL-12",
            "section": "autoinmunidad",
            "aliases": [
                "anti-pl-12",
                "pl-12"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0033",
            "name": "ADA en LCR",
            "short": "ADA en LCR",
            "section": "bioquimica",
            "aliases": [
                "ada en lcr"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0074",
            "name": "CK-MB masa",
            "short": "CK-MB masa",
            "section": "cardiacos",
            "aliases": [
                "ck-mb masa"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0113",
            "name": "Proteína S",
            "short": "Proteína S",
            "section": "coagulacion",
            "aliases": [
                "proteina s"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0114",
            "name": "Proteína C",
            "short": "Proteína C",
            "section": "coagulacion",
            "aliases": [
                "proteina c"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0132",
            "name": "Vitamina C",
            "short": "Vitamina C",
            "section": "vitaminas",
            "aliases": [
                "vitamina c"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0133",
            "name": "Vitamina E",
            "short": "Vitamina E",
            "section": "vitaminas",
            "aliases": [
                "vitamina e"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0134",
            "name": "Vitamina K",
            "short": "Vitamina K",
            "section": "vitaminas",
            "aliases": [
                "vitamina k"
            ]
        },
        {
            "id": "mono",
            "name": "Monocitos",
            "short": "Monocitos",
            "section": "hemograma",
            "aliases": [
                "monocitos"
            ]
        },
        {
            "id": "baso",
            "name": "Basófilos",
            "short": "Basófilos",
            "section": "hemograma",
            "aliases": [
                "basofilos"
            ]
        },
        {
            "id": "plaquetas",
            "name": "Plaquetas",
            "short": "Plaquetas",
            "section": "hemograma",
            "aliases": [
                "plaquetas",
                "platelets",
                "plt"
            ]
        },
        {
            "id": "ca125",
            "name": "CA 125",
            "short": "CA 125",
            "section": "tumorales",
            "aliases": [
                "ca 125 ag",
                "ca 125",
                "ca125"
            ]
        },
        {
            "id": "ferritina",
            "name": "Ferritina",
            "short": "ferritina",
            "section": "ferrico",
            "aliases": [
                "ferritina"
            ]
        },
        {
            "id": "cpeptido",
            "name": "Péptido C",
            "short": "péptido C",
            "section": "diabetico",
            "aliases": [
                "peptido c"
            ]
        },
        {
            "id": "ntprobnp",
            "name": "NT-proBNP",
            "short": "NT-proBNP",
            "section": "cardiacos",
            "aliases": [
                "nt-probnp",
                "nt probnp"
            ]
        },
        {
            "id": "mda5",
            "name": "Anti-MDA5",
            "short": "Anti-MDA5",
            "section": "autoinmunidad",
            "aliases": [
                "anti-mda5",
                "mda5"
            ]
        },
        {
            "id": "mi2",
            "name": "Anti-Mi-2",
            "short": "Anti-Mi-2",
            "section": "autoinmunidad",
            "aliases": [
                "anti-mi-2",
                "anti-mi2",
                "mi-2"
            ]
        },
        {
            "id": "nxp2",
            "name": "Anti-NXP2",
            "short": "Anti-NXP2",
            "section": "autoinmunidad",
            "aliases": [
                "anti-nxp2",
                "nxp2"
            ]
        },
        {
            "id": "sae",
            "name": "Anti-SAE",
            "short": "Anti-SAE",
            "section": "autoinmunidad",
            "aliases": [
                "anti-sae1",
                "anti-sae"
            ]
        },
        {
            "id": "lc1",
            "name": "Anti-LC1",
            "short": "Anti-LC1",
            "section": "autoinmunidad",
            "aliases": [
                "anti-lc-1",
                "anti-lc1"
            ]
        },
        {
            "id": "musk",
            "name": "Anti-MuSK",
            "short": "Anti-MuSK",
            "section": "autoinmunidad",
            "aliases": [
                "anti-musk"
            ]
        },
        {
            "id": "jo-1",
            "name": "Anti-JO-1",
            "short": "Anti-JO-1",
            "section": "autoinmunidad",
            "aliases": [
                "anti-jo-1",
                "jo-1"
            ]
        },
        {
            "id": "pl-7",
            "name": "Anti-PL-7",
            "short": "Anti-PL-7",
            "section": "autoinmunidad",
            "aliases": [
                "anti-pl-7",
                "pl-7"
            ]
        },
        {
            "id": "bhcg",
            "name": "Beta-hCG",
            "short": "β-hCG",
            "section": "tumorales",
            "aliases": [
                "beta-hcg",
                "beta hcg",
                "β-hcg",
                "bhcg"
            ]
        },
        {
            "id": "dimero_d",
            "name": "Dímero D",
            "short": "dímero D",
            "section": "coagulacion",
            "aliases": [
                "dimero d",
                "d-dimero"
            ]
        },
        {
            "id": "glucosa",
            "name": "Glucosa",
            "short": "glucosa",
            "section": "bioquimica",
            "aliases": [
                "glucemia",
                "glucosa"
            ]
        },
        {
            "id": "magnesio",
            "name": "Magnesio",
            "short": "magnesio",
            "section": "bioquimica",
            "aliases": [
                "magnesio"
            ]
        },
        {
            "id": "cortisol",
            "name": "Cortisol",
            "short": "cortisol",
            "section": "hormonas",
            "aliases": [
                "cortisol"
            ]
        },
        {
            "id": "nitrito_orina",
            "name": "Nitrito",
            "short": "nitritos",
            "section": "orina_sistema",
            "aliases": [
                "nitritos",
                "nitrito"
            ]
        },
        {
            "id": "srp",
            "name": "Anti-SRP",
            "short": "Anti-SRP",
            "section": "autoinmunidad",
            "aliases": [
                "anti-srp",
                "srp"
            ]
        },
        {
            "id": "mog",
            "name": "Anti-MOG",
            "short": "Anti-MOG",
            "section": "autoinmunidad",
            "aliases": [
                "anti-mog"
            ]
        },
        {
            "id": "catalogo_badajoz2016-0052",
            "name": "Aldolasa",
            "short": "Aldolasa",
            "section": "bioquimica",
            "aliases": [
                "aldolasa"
            ]
        },
        {
            "id": "potasio",
            "name": "Potasio",
            "short": "K",
            "section": "bioquimica",
            "aliases": [
                "potasio",
                "k+",
                "k"
            ]
        },
        {
            "id": "cloro",
            "name": "Cloro",
            "short": "Cl",
            "section": "bioquimica",
            "aliases": [
                "cloruro",
                "cloro",
                "cl-"
            ]
        },
        {
            "id": "fosforo",
            "name": "Fosfato",
            "short": "fosfato",
            "section": "bioquimica",
            "aliases": [
                "fosforo",
                "fosfato"
            ]
        },
        {
            "id": "ku",
            "name": "Anti-Ku",
            "short": "Anti-Ku",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ku"
            ]
        },
        {
            "id": "ej",
            "name": "Anti-EJ",
            "short": "Anti-EJ",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ej",
                "ej"
            ]
        },
        {
            "id": "oj",
            "name": "Anti-OJ",
            "short": "Anti-OJ",
            "section": "autoinmunidad",
            "aliases": [
                "anti-oj",
                "oj"
            ]
        },
        {
            "id": "ks",
            "name": "Anti-KS",
            "short": "Anti-KS",
            "section": "autoinmunidad",
            "aliases": [
                "anti-ks",
                "ks"
            ]
        },
        {
            "id": "sodio",
            "name": "Sodio",
            "short": "Na",
            "section": "bioquimica",
            "aliases": [
                "sodio",
                "na+",
                "na"
            ]
        },
        {
            "id": "pco2",
            "name": "pCO₂",
            "short": "pCO₂",
            "section": "gasometria",
            "aliases": [
                "p co2",
                "pco2"
            ]
        },
        {
            "id": "urea",
            "name": "Urea",
            "short": "urea",
            "section": "bioquimica",
            "aliases": [
                "urea"
            ]
        },
        {
            "id": "po2",
            "name": "pO₂",
            "short": "pO₂",
            "section": "gasometria",
            "aliases": [
                "p o2",
                "po2"
            ]
        },
        {
            "id": "fio2",
            "name": "FiO₂",
            "short": "FiO₂",
            "section": "gasometria",
            "aliases": [
                "fio2"
            ]
        },
        {
            "id": "bnp",
            "name": "BNP",
            "short": "BNP",
            "section": "cardiacos",
            "aliases": [
                "bnp"
            ]
        }
    ];
})(MI || (MI = {}));
var MI;
(function (MI) {
    function fold(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[₀₁₂₃₄₅₆₇₈₉]/g, c => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
    MI.fold = fold;
    function unitKey(s) { return s.toLowerCase().replace(/[µμ]/g, 'u').replace(/³/g, '3').replace(/⁹/g, '9').replace(/×/g, 'x').replace(/\s/g, '').replace(/\^/g, '').replace(/^x(?=10)/, '').replace(/mcg/g, 'ug'); }
    const u = (aliases, factor = 1) => ({ aliases, factor });
    const cells = [u(['/mm3', '/mm³', '/µL', 'cels/µL', 'cel/mm3', 'cel/µL', '/uL']), u(['10^3/µL', '10³/µL', 'x10³/µL', '10^9/L', '10⁹/L', 'x10^9/L', 'mil/µL'], 1000)];
    const mgdl = [u(['mg/dL'])], percent = [u(['%'])], fl = [u(['fL'])], pg = [u(['pg'])], ion = [u(['mmol/L', 'mEq/L'])], enzymes = [u(['U/L', 'UI/L', 'IU/L'])];
    function p(id, name, aliases, section, unit, units, contexts, sample) { return { id, name, aliases: [name, ...aliases], section, unit, units, contexts, sample }; }
    MI.dictionary = [
        p('hb', 'Hb', ['hemoglobina', 'HGB', 'hemoglobin', 'hemoglobina en sangre'], 'Hemograma', 'g/dL', [u(['g/dL']), u(['g/L'], 0.1)], ['Hemograma'], 'Sangre total'),
        p('mcv', 'VCM', ['MCV', 'volumen corpuscular medio'], 'Hemograma', 'fL', fl), p('mch', 'HCM', ['MCH', 'hemoglobina corpuscular media'], 'Hemograma', 'pg', pg), p('rdw', 'ADE', ['RDW', 'RDW-CV', 'amplitud de distribucion eritrocitaria'], 'Hemograma', '%', percent),
        p('wbc', 'Leucocitos', ['WBC', 'recuento leucocitario', 'leucocitos totales'], 'Hemograma', '/mm³', cells), p('neut_abs', 'Neutrófilos absolutos', ['neutrofilos', 'NEUT#', 'NEU#', 'neutrofilos (abs)'], 'Hemograma', '/mm³', cells), p('neut_pct', 'Neutrófilos %', ['neutrofilos', 'NEUT%', 'NEU%'], 'Hemograma', '%', percent), p('lymph_abs', 'Linfocitos absolutos', ['linfocitos', 'LYM#', 'LYMPH#'], 'Hemograma', '/mm³', cells), p('lymph_pct', 'Linfocitos %', ['linfocitos', 'LYM%', 'LYMPH%'], 'Hemograma', '%', percent), p('plt', 'Plaquetas', ['PLT', 'recuento plaquetario'], 'Hemograma', '/mm³', cells), p('mpv', 'VPM', ['MPV', 'volumen plaquetario medio'], 'Hemograma', 'fL', fl), p('plateletcrit', 'Plaquetocrito', ['PCT'], 'Hemograma', '%', percent, ['Hemograma']),
        p('glucose', 'Glucosa', ['GLU', 'glucemia', 'glucose'], 'Bioquímica', 'mg/dL', [...mgdl, u(['mmol/L'], 18.0156)]), p('urea', 'Urea', ['urea serica'], 'Bioquímica', 'mg/dL', mgdl),
        p('creat_serum', 'Creatinina', ['CREA', 'Cr', 'creat.', 'creatinina serica', 'creatinina plasmatica'], 'Bioquímica', 'mg/dL', [...mgdl, u(['µmol/L', 'umol/L'], 1 / 88.4)], ['Bioquímica'], 'Sangre'),
        p('creat_urine', 'Creatinina urinaria', ['creatinina', 'CREA', 'Cr', 'creat.', 'creatinina en orina'], 'Orina', 'mg/dL', [...mgdl, u(['µmol/L', 'umol/L'], 1 / 88.4)], ['Orina'], 'Orina'),
        p('egfr', 'FG estimado', ['FG', 'FGe', 'eGFR', 'CKD-EPI', 'filtrado glomerular estimado'], 'Bioquímica', 'mL/min/1,73 m²', [u(['mL/min/1,73 m²', 'mL/min/1.73 m2', 'mL/min/1.73m²', 'mL/min/1,73m2'])]),
        p('na', 'Sodio', ['Na', 'natremia'], 'Bioquímica', 'mmol/L', ion), p('k', 'Potasio', ['K', 'kalemia', 'potasemia'], 'Bioquímica', 'mmol/L', ion), p('cl', 'Cloro', ['Cl', 'cloruro'], 'Bioquímica', 'mmol/L', ion), p('ca', 'Calcio total', ['calcio', 'Ca'], 'Bioquímica', 'mg/dL', [...mgdl, u(['mmol/L'], 4.0078)], ['Bioquímica']), p('cai', 'Calcio ionizado', ['Ca ionizado', 'iCa', 'Ca++'], 'Gasometría', 'mmol/L', [u(['mmol/L']), u(['mg/dL'], 1 / 4.0078)]),
        p('phosphate', 'Fósforo', ['fosfato', 'P inorganico'], 'Bioquímica', 'mg/dL', [...mgdl, u(['mmol/L'], 3.0974)]), p('mg', 'Magnesio', ['Mg'], 'Bioquímica', 'mg/dL', [...mgdl, u(['mmol/L'], 2.4305)]),
        p('crp', 'PCR', ['CRP', 'proteina C reactiva', 'C reactive protein'], 'Bioquímica', 'mg/L', [u(['mg/L']), u(['mg/dL'], 10)], ['Bioquímica']), p('pct', 'Procalcitonina', ['PCT'], 'Bioquímica', 'ng/mL', [u(['ng/mL', 'µg/L'])], ['Bioquímica']), p('ntprobnp', 'NT-proBNP', ['NT PRO BNP', 'NTproBNP', 'NT-pro BNP'], 'Bioquímica', 'pg/mL', [u(['pg/mL', 'ng/L'])]),
        p('ast', 'AST', ['GOT', 'aspartato aminotransferasa'], 'Bioquímica', 'U/L', enzymes), p('alt', 'ALT', ['GPT', 'alanina aminotransferasa'], 'Bioquímica', 'U/L', enzymes), p('ggt', 'GGT', ['gamma GT', 'gamma glutamiltransferasa'], 'Bioquímica', 'U/L', enzymes), p('alp', 'FA', ['ALP', 'fosfatasa alcalina'], 'Bioquímica', 'U/L', enzymes), p('ldh', 'LDH', ['lactato deshidrogenasa'], 'Bioquímica', 'U/L', enzymes), p('ck', 'CK', ['CPK', 'creatina quinasa'], 'Bioquímica', 'U/L', enzymes), p('bili', 'Bilirrubina total', ['BT', 'bilirrubina'], 'Bioquímica', 'mg/dL', [...mgdl, u(['µmol/L'], 1 / 17.104)]), p('bili_direct', 'Bilirrubina directa', ['BD', 'bilirrubina conjugada'], 'Bioquímica', 'mg/dL', [...mgdl, u(['µmol/L'], 1 / 17.104)]), p('albumin', 'Albúmina', ['albumin', 'ALB'], 'Bioquímica', 'g/dL', [u(['g/dL']), u(['g/L'], 0.1)]),
        p('ferritin', 'Ferritina', ['ferritin'], 'Perfil férrico', 'ng/mL', [u(['ng/mL', 'µg/L'])]), p('transferrin', 'Transferrina', ['transferrin'], 'Perfil férrico', 'mg/dL', [...mgdl, u(['g/L'], 100)]), p('tsat', 'IST', ['ISAT', 'saturacion de transferrina', 'indice de saturacion de transferrina'], 'Perfil férrico', '%', percent), p('iron', 'Hierro', ['sideremia', 'Fe'], 'Perfil férrico', 'µg/dL', [u(['µg/dL']), u(['µmol/L'], 5.5845)]),
        p('inr', 'INR', ['ratio INR'], 'Coagulación', '', [u([''])]), p('fibrinogen', 'Fibrinógeno', ['fibrinogen'], 'Coagulación', 'mg/dL', [...mgdl, u(['g/L'], 100)]), p('aptt', 'TTPa', ['aPTT', 'TTPA', 'tiempo de tromboplastina parcial activada'], 'Coagulación', 's', [u(['s', 'seg', 'segundos'])]), p('pt', 'TP', ['tiempo de protrombina'], 'Coagulación', 's', [u(['s', 'seg', 'segundos'])]),
        p('ph', 'pH', [], 'Gasometría', '', [u([''])]), p('pco2', 'pCO2', ['pCO₂'], 'Gasometría', 'mmHg', [u(['mmHg']), u(['kPa'], 7.50062)]), p('po2', 'pO2', ['pO₂'], 'Gasometría', 'mmHg', [u(['mmHg']), u(['kPa'], 7.50062)]), p('hco3', 'HCO3', ['HCO₃', 'bicarbonato'], 'Gasometría', 'mmol/L', ion), p('lactate', 'Lactato', ['lactic acid'], 'Gasometría', 'mmol/L', [u(['mmol/L'])]),
    ];
    MI.dictionary.push(p('hematocrito', 'Hematocrito', ['HCT', 'Hto'], 'Hemograma', '%', percent), p('chcm', 'CHCM', ['MCHC'], 'Hemograma', 'g/dL', [u(['g/dL']), u(['g/L'], 0.1)]), p('vsg', 'VSG', ['ESR'], 'VSG', 'mm/h', [u(['mm/h', 'mm/hora'])]), p('col_total', 'Colesterol total', [], 'Perfil lipídico', 'mg/dL', mgdl), p('col_hdl', 'HDL', [], 'Perfil lipídico', 'mg/dL', mgdl), p('col_ldl', 'LDL', [], 'Perfil lipídico', 'mg/dL', mgdl), p('col_non_hdl', 'No-HDL', [], 'Perfil lipídico', 'mg/dL', mgdl), p('tg', 'Triglicéridos', [], 'Perfil lipídico', 'mg/dL', mgdl), p('hba1c', 'HbA1c', [], 'Perfil diabético', '%', percent), p('tsh', 'TSH', [], 'Hormonas', 'mUI/L', [u(['mUI/L', 'µUI/mL', 'mIU/L', 'µIU/mL'])]), p('b12', 'Vitamina B12', [], 'Vitaminas', 'pg/mL', [u(['pg/mL', 'ng/L'])]), p('folato', 'Folato', [], 'Vitaminas', 'ng/mL', [u(['ng/mL', 'µg/L'])]), p('vitd', '25-OH vitamina D', ['25 hidroxi vitamina D'], 'Vitaminas', 'ng/mL', [u(['ng/mL', 'µg/L'])]));
    const proteinSection = 'Inmunoglobulinas y proteínas especiales';
    const proteinMass = [u(['mg/dL']), u(['g/L'], 100), u(['mg/L'], 0.1)];
    const lightMass = [u(['mg/L', 'µg/mL']), u(['mg/dL'], 10), u(['g/L'], 1000)];
    for (const cls of ['G', 'A', 'M', 'E', 'D', 'G1', 'G2', 'G3', 'G4']) {
        const name = 'Ig' + cls;
        const aliases = ['inmunoglobulina ' + cls, 'immunoglobulin ' + cls];
        if (cls === 'E')
            aliases.push('IgE total');
        const units = cls === 'E' ? [u(['UI/mL', 'IU/mL', 'kU/L'])] : proteinMass;
        MI.dictionary.push(p('ig_' + cls.toLowerCase(), name, aliases, proteinSection, cls === 'E' ? 'UI/mL' : 'mg/dL', units));
    }
    for (const [chain, greek] of [['kappa', 'κ'], ['lambda', 'λ']]) {
        const aliases = ['cadenas ligeras libres ' + chain, 'cadena ligera libre ' + chain, chain + ' libre', 'FLC ' + chain, 'free ' + chain, 'free light chains ' + chain, greek + ' libre'];
        for (const [sample, suffix] of [['suero', 'serum'], ['orina', 'urine']]) {
            const a = aliases.flatMap(v => [v + ' en ' + sample, v + ' ' + sample]);
            if (sample === 'suero')
                a.push('serum free ' + chain);
            else
                a.push('urine free ' + chain);
            MI.dictionary.push(p('flc_' + chain + '_' + suffix, 'Cadenas ligeras libres ' + chain + ' en ' + sample, a, sample === 'orina' ? 'Orina' : proteinSection, 'mg/L', lightMass, undefined, sample));
        }
        MI.dictionary.push(p('flc_' + chain + '_unspecified', 'Cadenas ligeras libres ' + chain, aliases, proteinSection, 'mg/L', lightMass));
        MI.dictionary.push(p('lc_' + chain + '_total', 'Cadenas ligeras totales ' + chain, ['cadenas ligeras ' + chain + ' totales', chain + ' total'], proteinSection, 'mg/L', lightMass));
        MI.dictionary.push({ ...p('lc_' + chain + '_unspecified', 'Cadenas ligeras ' + chain, ['cadena ligera ' + chain, chain, greek], proteinSection, '', []), pendingUnits: true });
    }
    MI.dictionary.push(p('kl_ratio', 'Cociente κ/λ', ['cociente kappa/lambda', 'relación kappa/lambda', 'relación kappa lambda', 'ratio kappa/lambda', 'ratio K/L', 'índice κ/λ', 'cociente kappa lambda', 'kappa/lambda', 'κ/λ', 'cociente cadenas ligeras libres kappa/lambda', 'relación cadenas ligeras libres kappa/lambda'], proteinSection, '', [u(['', 'ratio', 'cociente'])]));
    MI.dictionary.push(p('kl_ratio_serum', 'Cociente κ/λ en suero', ['cociente kappa/lambda en suero', 'relación kappa/lambda en suero', 'ratio kappa/lambda en suero', 'κ/λ en suero'], proteinSection, '', [u(['', 'ratio', 'cociente'])], undefined, 'suero'), p('kl_ratio_urine', 'Cociente κ/λ en orina', ['cociente kappa/lambda en orina', 'relación kappa/lambda en orina', 'ratio kappa/lambda en orina', 'κ/λ en orina'], 'Orina', '', [u(['', 'ratio', 'cociente'])], undefined, 'orina'));
    MI.dictionary.push(p('c3', 'C3', ['complemento C3'], 'Autoinmunidad', 'mg/dL', proteinMass), p('c4', 'C4', ['complemento C4'], 'Autoinmunidad', 'mg/dL', proteinMass), p('ch50', 'CH50', ['complemento hemolítico total'], 'Autoinmunidad', 'U/mL', [u(['U/mL', 'UI/mL'])]), p('b2m', 'Beta-2-microglobulina', ['β2-microglobulina', 'beta 2 microglobulina', 'B2M'], proteinSection, 'mg/L', lightMass), p('criocrito', 'Criocrito', [], proteinSection, '%', percent));
    const legacyMap = { "catalogo_badajoz2016-0067": ["flc_kappa_serum"], "catalogo_badajoz2016-0068": ["flc_lambda_serum"], "catalogo_badajoz2016-0065": ["lc_kappa_unspecified"], "catalogo_badajoz2016-0066": ["lc_lambda_unspecified"], "vcm": ["mcv"], "hcm": ["mch"], "ade": ["rdw"], "leucocitos": ["wbc"], "neutro": ["neut_abs", "neut_pct"], "linfo": ["lymph_abs", "lymph_pct"], "plaquetas": ["plt"], "vpm": ["mpv"], "glucosa": ["glucose"], "creatinina": ["creat_serum", "creat_urine"], "fg": ["egfr"], "sodio": ["na"], "potasio": ["k"], "cloro": ["cl"], "calcio": ["ca"], "magnesio": ["mg"], "fosforo": ["phosphate"], "pcr": ["crp"], "cpk": ["ck"], "bili_total": ["bili"], "bili_directa": ["bili_direct"], "albumina": ["albumin"], "ferritina": ["ferritin"], "transferrina": ["transferrin"], "sat_trans": ["tsat"], "hierro": ["iron"], "fibrinogeno": ["fibrinogen"], "tpta": ["aptt"], "tp": ["pt"], "lactato": ["lactate"] };
    const legacySections = { hemograma: 'Hemograma', vsg: 'VSG', coagulacion: 'Coagulación', bioquimica: 'Bioquímica', tumorales: 'Marcadores tumorales', pcr: 'Bioquímica', pct: 'Bioquímica', cardiacos: 'Marcadores cardíacos', gasometria: 'Gasometría', orina: 'Orina', orina_bioq: 'Orina', orina_sistema: 'Orina', indices_renales: 'Orina', diabetico: 'Perfil diabético', lipidico: 'Perfil lipídico', ferrico: 'Perfil férrico', vitaminas: 'Vitaminas', hormonas: 'Hormonas', proteinograma: 'Proteinograma', autoinmunidad: 'Autoinmunidad', microbiologia: 'Microbiología' };
    for (const old of MI.legacyDefinitions) {
        const ids = legacyMap[old.id] || [old.id];
        const mapped = MI.dictionary.filter(x => ids.includes(x.id));
        if (mapped.length) {
            for (const param of mapped) {
                param.legacyId = old.id;
                const aliases = old.aliases.filter(a => !(old.id === 'creatinina' && param.id === 'creat_urine' && a.includes('seric')) && !(old.id === 'neutro' && param.id === 'neut_pct' && a.includes('absolut')) && !(old.id === 'linfo' && param.id === 'lymph_pct' && a.includes('absolut')));
                param.aliases = Array.from(new Set([...param.aliases, ...aliases]));
            }
        }
        else {
            MI.dictionary.push({ ...p('v80_' + old.id, old.short, old.aliases, legacySections[old.section] || 'Otros', '', []), legacyId: old.id, pendingUnits: true });
        }
    }
    const headings = { 'inmunoglobulinas': proteinSection, 'inmunoquimica': proteinSection, 'proteinas especiales': proteinSection, 'cadenas ligeras libres': proteinSection, 'hemograma': 'Hemograma', 'hematologia': 'Hemograma', 'serie roja': 'Hemograma', 'serie blanca': 'Hemograma', 'bioquimica': 'Bioquímica', 'bioquimica sanguinea': 'Bioquímica', 'bioquimica en sangre': 'Bioquímica', 'hematologia y hemoterapia': 'Hemograma', 'autoinmunidad': 'Autoinmunidad', 'hormonas': 'Hormonas', 'vitaminas': 'Vitaminas', 'perfil lipidico': 'Perfil lipídico', 'perfil diabetico': 'Perfil diabético', 'marcadores cardiacos': 'Marcadores cardíacos', 'marcadores tumorales': 'Marcadores tumorales', 'proteinograma': 'Proteinograma', 'bioquimica en orina': 'Orina', 'sistematico de orina': 'Orina', 'quimica clinica': 'Bioquímica', 'coagulacion': 'Coagulación', 'hemostasia': 'Coagulación', 'gasometria': 'Gasometría', 'gasometria venosa': 'Gasometría', 'gasometria arterial': 'Gasometría', 'perfil ferrico': 'Perfil férrico', 'orina': 'Orina', 'bioquimica de orina': 'Orina', 'urianalisis': 'Orina' };
    const allAliases = MI.dictionary.flatMap(parameter => parameter.aliases.map(alias => ({ alias: fold(alias), parameter }))).sort((a, b) => b.alias.length - a.alias.length);
    function parseNumber(raw) {
        if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(raw))
            return undefined;
        if (/^[+-]?[1-9]\d{0,2}[.,]\d{3}$/.test(raw))
            return undefined;
        const v = Number(raw.replace(',', '.'));
        return Number.isFinite(v) ? v : undefined;
    }
    function matchUnit(parameter, raw) { return parameter.units.find(u => u.aliases.some(a => unitKey(a) === unitKey(raw))); }
    const spell = { hematies: 'hematíes', neutrofilos: 'neutrófilos', eosinofilos: 'eosinófilos', basofilos: 'basófilos', disminucion: 'disminución', albumina: 'albúmina', proteinas: 'proteínas', fraccion: 'fracción', elevacion: 'elevación', extraccion: 'extracción', clinicamente: 'clínicamente', periferica: 'periférica', limites: 'límites', hemolisis: 'hemólisis', normocitica: 'normocítica', normocromia: 'normocromía', hipocromia: 'hipocromía', toxicas: 'tóxicas', atipicos: 'atípicos', atipicas: 'atípicas', homogeneo: 'homogéneo', heterogeneo: 'heterogéneo', celulas: 'células', region: 'región', titulo: 'título', patron: 'patrón', inmunofijacion: 'inmunofijación', interpretacion: 'interpretación', observacion: 'observación', observaciones: 'observaciones', concentracion: 'concentración', distribucion: 'distribución', alteracion: 'alteración', alteraciones: 'alteraciones', proliferacion: 'proliferación', morfologia: 'morfología', hematologica: 'hematológica', hematologico: 'hematológico', eritrocitos: 'eritrocitos', esquistocitoss: 'esquistocitos', gamoglobulinas: 'gammaglobulinas', linfocitoss: 'linfocitos', hipogamaglobulinemia: 'hipogammaglobulinemia', hipergamaglobulinemia: 'hipergammaglobulinemia', policlonal: 'policlonal' };
    const medicalCase = { igg: 'IgG', iga: 'IgA', igm: 'IgM', ige: 'IgE', igd: 'IgD', igg1: 'IgG1', igg2: 'IgG2', igg3: 'IgG3', igg4: 'IgG4', ana: 'ANA', anca: 'ANCA', pcr: 'PCR', adn: 'ADN', dna: 'DNA', blee: 'BLEE', sarm: 'SARM', vih: 'VIH', vhb: 'VHB', vhc: 'VHC', lcr: 'LCR', inr: 'INR', vcm: 'VCM', hcm: 'HCM', ldh: 'LDH', cmi: 'CMI', nt: 'NT', anti: 'anti' };
    function normalizeNarrative(original) {
        const changes = [];
        let text = original.trim().replace(/[\t ]+/g, ' ');
        const upper = /[A-ZÁÉÍÓÚÜÑ]{3}/.test(text) && !/[a-záéíóúüñ]/.test(text);
        text = text.replace(/[\p{L}\p{M}]+\d*(?:[/-][\p{L}\p{M}\d]+)*/gu, (word, offset) => {
            const key = fold(word);
            let next = word;
            if (medicalCase[key])
                next = medicalCase[key];
            else if (spell[key])
                next = spell[key];
            else if (upper && /^(?:AUMENTO|DISMINUCION|DISMINUCIÓN|POLICLONAL|MONOCLONAL|GAMMAGLOBULINAS|OBJETIVA|OBSERVA|OBSERVAN|ESQUISTOCITOS|INMADURAS|INMADUROS|DETECTA|DETECTAN|KAPPA|LAMBDA|ANISOCITOSIS|POIQUILOCITOSIS|PREDOMINIO|MICROCITOS|MACROCITOS|DACRIOCITOS|ACANTOCITOS|HIPOGAMMAGLOBULINEMIA|HIPERGAMMAGLOBULINEMIA|DISERITROPOYESIS|AISLAMIENTO|ESCHERICHIA|PRODUCTORA|BETALACTAMASA|ESPECTRO|EXTENDIDO|POSITIVO|POSITIVOS|POSITIVA|POSITIVAS|NEGATIVO|NEGATIVOS|NEGATIVA|NEGATIVAS|HEMATIES|HEMATÍES|PLAQUETAS|LEUCOCITOS|LINFOCITOS|NEUTROFILOS|NEUTRÓFILOS|MONOCITOS|EOSINOFILOS|EOSINÓFILOS|BASOFILOS|BASÓFILOS|COMPONENTE|COMPATIBLE|SUGESTIVO|SUGESTIVA|PRESENCIA|AUSENCIA|REACTIVO|REACTIVA|ALTERACIONES|ALTERACION|ALTERACIÓN|CONSERVADA|CONSERVADO|NORMOCITOS|NORMOCITICA|NORMOCÍTICA|NORMOCROMIA|NORMOCROMÍA|HIPOCROMIA|HIPOCROMÍA|AGREGADOS|PLAQUETARIOS|POLICROMASIA|GRANULACIONES|TOXICAS|TÓXICAS|VACUOLAS|BLASTOS|ATIPICOS|ATÍPICOS|ATIPICAS|ATÍPICAS|PROTEINOGRAMA|BICLONAL|OLIGOCLONAL|ELEVACION|ELEVACIÓN|SIGNIFICATIVA|SIGNIFICATIVO|FRACCION|FRACCIÓN|ALBUMINA|ALBÚMINA|GLOBULINAS|PROTEINAS|PROTEÍNAS|CANTIDAD|SANGRE|PERIFERICA|PERIFÉRICA|NORMALIDAD|DENTRO|LIMITES|LÍMITES|REFERENCIA|RESULTADO|RESULTADOS|PENDIENTE|PENDIENTES|MUESTRAS|HEMOLISIS|HEMÓLISIS|HEMOLIZADA|REPETIR|EXTRACCION|EXTRACCIÓN|INFORME|COMENTARIO|COMENTARIOS|VALORAR|CLINICAMENTE|CLÍNICAMENTE|PROCEDE)$/.test(word))
                next = word.toLowerCase();
            else if (upper && /^(SE|NO|DE|EN|LA|EL|LOS|LAS|UN|UNA|CON|SIN|POR|NI|QUE|DEL|AL|Y|A|O|TIPO|BANDA|GAMMA|BAJO|ALTO|LEVE|NORMAL|LIBRE|PICO|MUY|MAS|MÁS|ESTA|ESTE|SON|HAY|HACE|TRES|DOS|UNO|OTRA|OTRO|TODOS|SOLO|SÓLO|TIPO|FROTIS|SERIE|ROJA|BLANCA|COLI|PRES|LEVE|GRAVE|RESTO|DATO|DATOS|ORINA|SUERO|MUESTRA|BANDAS|PICOS)$/.test(word))
                next = word.toLowerCase();
            if (word !== next)
                changes.push(word + ' → ' + next);
            return next;
        });
        text = text.replace(/\bescherichia coli\b/gi, 'Escherichia coli').replace(/\banti[ -]dna\b/gi, 'anti-DNA');
        text = text.replace(/(^|[.!?]\s+)([a-záéíóúüñ])/g, (_, a, b) => a + b.toUpperCase());
        if (text !== original && !changes.length)
            changes.push('Normalización de presentación');
        return { text, changes };
    }
    MI.normalizeNarrative = normalizeNarrative;
    function preserveUnknown(clean, context, base) {
        var _a;
        const m = clean.match(/^([\p{L}][\p{L}\p{M}\d ()_.,/κλβ+-]{1,100}?)\s*[:=]?\s+([↑↓*]\s*)?([<>≤≥]=?)?\s*([+-]?\d+(?:[.,]\d+)*)\s*(mg\/dL|mg\/L|g\/dL|g\/L|µg\/L|ug\/L|ng\/mL|pg\/mL|U\/L|UI\/L|IU\/L|U\/mL|UI\/mL|mmol\/L|µmol\/L|%|fL|pg)(?:\s*([\[(].*[\])]))?\s*$/iu);
        if (m && !/^(?:fecha|dni|cip|nhc|paciente|telefono|domicilio|solicitante|referencia|un valor|se considera|esta prueba|la tecnica)\b/i.test(fold(m[1]))) {
            return { ...base, status: 'unknown', label: m[1].trim().replace(/[:=]$/, ''), originalValue: m[4], originalUnit: m[5], comparator: m[3] || '', reference: m[6] || '', flag: (_a = m[2]) === null || _a === void 0 ? void 0 : _a.trim(), section: context, reason: 'Resultado conservado con nombre original; identidad y unidad no validadas.' };
        }
        return { ...base, status: 'unknown', reason: 'Nombre no reconocido o formato no admitido.' };
    }
    function interpret(text) {
        let context;
        let narrativeBlock = false;
        const results = [];
        for (const [index, original] of text.split(/\r?\n/).entries()) {
            if (!original.trim())
                continue;
            const line = index + 1;
            const base = { line, original };
            const clean = original.normalize('NFC').trim().replace(/^[•●]\s*/, '').replace(/\t+/g, ' ').replace(/\s*\|\s*/g, ' ');
            const folded = fold(clean);
            const heading = headings[folded.replace(/:\s*$/, '')];
            if (heading) {
                narrativeBlock = false;
                context = heading;
                results.push({ ...base, status: 'heading', reason: heading });
                continue;
            }
            const narrativeLabel = clean.match(/^(interpretaci[oó]n(?:\s+(?:del\s+)?proteinograma)?|comentario(?:s)?(?:\s+(?:del\s+)?(?:laboratorio|frotis|proteinograma))?|frotis(?: de sangre perif[eé]rica)?|inmunofijaci[oó]n)\s*:\s*(.*)$/i);
            if (narrativeLabel) {
                narrativeBlock = !narrativeLabel[2];
                if (narrativeLabel[2]) {
                    const n = normalizeNarrative(narrativeLabel[2]);
                    results.push({ ...base, status: 'narrative', label: narrativeLabel[1], narrative: n.text, changes: n.changes, section: context, reason: 'Comentario original conservado; corrección formal.' });
                }
                else
                    results.push({ ...base, status: 'heading', reason: narrativeLabel[1] });
                continue;
            }
            if (/^(?:interpretacion del proteinograma|interpretacion|comentarios?|frotis de sangre periferica|frotis|inmunofijacion)$/.test(folded)) {
                narrativeBlock = true;
                results.push({ ...base, status: 'heading', reason: clean });
                continue;
            }
            if (/^[\p{L}\s-]+:\s*$/u.test(clean)) {
                context = undefined;
            }
            const hits = allAliases.filter(x => folded.startsWith(x.alias) && (/^[\s:=\-–—↓↑*]/.test(folded.slice(x.alias.length)) || folded.length === x.alias.length));
            if (!hits.length) {
                const unknown = preserveUnknown(clean, context, base);
                if (narrativeBlock && !unknown.label && /^[\p{L}]/u.test(clean) && !/[\d]/.test(clean) && !/^.{0,30}:/.test(clean)) {
                    const n = normalizeNarrative(clean);
                    results.push({ ...base, status: 'narrative', label: 'Comentario', narrative: n.text, changes: n.changes, section: context, reason: 'Comentario original conservado; corrección formal.' });
                }
                else
                    results.push(unknown);
                continue;
            }
            narrativeBlock = false;
            const longest = hits[0].alias.length;
            const matching = hits.filter(x => x.alias.length === longest);
            const candidates = Array.from(new Map(matching.map(x => [x.parameter.id, x.parameter])).values());
            const normalizedLine = clean.replace(/\s+/g, ' ');
            let rest = normalizedLine.slice(longest).trim().replace(/^[:=]\s*/, '');
            let flag = '';
            const flagMatch = rest.match(/^([↑↓*])\s*/);
            if (flagMatch) {
                flag = flagMatch[1];
                rest = rest.slice(flagMatch[0].length);
            }
            const m = rest.match(/^([<>≤≥]=?)?\s*([+-]?\d+(?:[.,]\d+)*)(?=\s|$|[a-zA-Zµμ%/↑↓*\[(])\s*(.*)$/);
            if (!m) {
                results.push({ ...base, parameter: candidates.length === 1 ? candidates[0] : undefined, status: 'review', reason: 'Parámetro candidato; resultado cualitativo o formato no implementado.' });
                continue;
            }
            const [, comparator = '', rawValue, tail] = m;
            let rawUnit = tail.trim();
            let reference = '';
            const ref = rawUnit.match(/\s*([\[(]\s*[+-]?\d+(?:[.,]\d+)?\s*[-–—]\s*[+-]?\d+(?:[.,]\d+)?\s*[\])])\s*$/);
            if (ref) {
                reference = ref[1];
                rawUnit = rawUnit.slice(0, ref.index).trim();
            }
            const endFlag = rawUnit.match(/\s*([↑↓*])\s*$/);
            if (endFlag) {
                flag = endFlag[1];
                rawUnit = rawUnit.slice(0, endFlag.index).trim();
            }
            const common = { ...base, originalValue: rawValue, originalUnit: rawUnit, comparator, reference, flag };
            const value = parseNumber(rawValue);
            let viable = candidates.filter(x => !!matchUnit(x, rawUnit));
            if (context) {
                const activeContext = context;
                const contextual = viable.filter(x => { var _a; return (_a = x.contexts) === null || _a === void 0 ? void 0 : _a.includes(activeContext); });
                if (contextual.length)
                    viable = contextual;
                else if (candidates.some(x => { var _a; return (_a = x.contexts) === null || _a === void 0 ? void 0 : _a.includes(activeContext); })) {
                    results.push({ ...common, status: 'review', reason: 'Conflicto entre sección y unidad; revisar identidad del parámetro.' });
                    continue;
                }
            }
            if (candidates.some(x => x.id === 'creat_urine') && candidates.some(x => x.id === 'creat_serum') && context !== 'Orina' && context !== 'Bioquímica') {
                results.push({ ...common, status: 'review', reason: 'Creatinina sin tipo de muestra explícito. Indicar sangre u orina.' });
                continue;
            }
            if (context === 'Gasometría' && candidates.some(x => x.id === 'ca') && !viable.some(x => x.id === 'cai')) {
                results.push({ ...common, status: 'review', reason: 'Calcio en gasometría: confirmar total o ionizado.' });
                continue;
            }
            if (context === 'Orina' && !viable.some(x => x.section === 'Orina')) {
                results.push({ ...common, status: 'review', reason: 'Parámetro en orina sin definición específica de muestra.' });
                continue;
            }
            if (viable.length !== 1) {
                results.push({ ...common, parameter: candidates.length === 1 ? candidates[0] : undefined, status: 'review', reason: candidates.every(x => x.pendingUnits) ? 'Concepto recuperado de v80; unidades o interpretación pendientes de migrar.' : viable.length > 1 ? 'Identidad ambigua; revisar contexto.' : rawUnit ? 'Unidad o formato de referencia no reconocido.' : 'Falta la unidad; no se presupone.' });
                continue;
            }
            const parameter = viable[0];
            if (value === undefined) {
                results.push({ ...common, parameter, status: 'review', reason: 'Número ambiguo o no válido; revisar separador decimal/millares.' });
                continue;
            }
            if (value < 0) {
                results.push({ ...common, parameter, status: 'review', reason: 'Resultado negativo; revisar dato original.' });
                continue;
            }
            if (comparator && !['<', '>', '<=', '>=', '≤', '≥'].includes(comparator)) {
                results.push({ ...common, parameter, status: 'review', reason: 'Comparador no admitido.' });
                continue;
            }
            const normalized = value * matchUnit(parameter, rawUnit).factor;
            if (!Number.isFinite(normalized)) {
                results.push({ ...common, parameter, status: 'review', reason: 'Conversión no finita.' });
                continue;
            }
            results.push({ ...common, status: 'recognized', parameter, value, normalized, reason: matchUnit(parameter, rawUnit).factor === 1 ? 'Nombre y unidad compatibles.' : 'Conversión de unidad conocida (aproximada cuando procede).' });
        }
        const counts = new Map();
        for (const r of results)
            if (r.status === 'recognized' && r.parameter)
                counts.set(r.parameter.id, (counts.get(r.parameter.id) || 0) + 1);
        for (const r of results)
            if (r.status === 'recognized' && r.parameter && (counts.get(r.parameter.id) || 0) > 1) {
                r.status = 'review';
                r.reason = 'Parámetro repetido: revisar fecha, muestra o duplicidad; no se fusiona.';
            }
        return results;
    }
    MI.interpret = interpret;
    function formatValue(v) { return new Intl.NumberFormat('es-ES', { maximumSignificantDigits: 6, useGrouping: false }).format(v); }
    MI.formatValue = formatValue;
})(MI || (MI = {}));

// Integración experimental: no modifica LabEditor, índices ni el informe copiable.
(function () {
  'use strict';
  var input = document.getElementById('rawInput');
  var button = document.getElementById('experimentalLabBtn');
  var panel = document.getElementById('experimentalLabPanel');
  var result = document.getElementById('experimentalLabResult');
  if (!input || !button || !panel || !result || !window.LabEditor || typeof MI === 'undefined') return;
  function clear() { result.textContent = ''; panel.hidden = true; button.setAttribute('aria-expanded','false'); }
  function show(message) { result.textContent = message; panel.hidden = false; button.setAttribute('aria-expanded','true'); }
  button.addEventListener('click', function () {
    if (!panel.hidden) { clear(); return; }
    var source = input.value;
    if (!source.trim()) { show('Introduce una analítica anonimizada o importa un PDF primero.'); return; }
    if (source.length > 150000) { show('Texto demasiado largo para esta prueba. Divide el documento por extracciones.'); return; }
    try {
      var stable = window.LabEditor.parse(source);
      if (stable.personal || stable.multipleDates) {
        show('Prueba detenida: posibles datos identificativos o varias fechas. Revisa y anonimiza el documento, y separa las extracciones.'); return;
      }
      var rows = MI.interpret(source), groups = {recognized: [], narrative: [], review: [], unknown: []};
      rows.forEach(function (r) {
        if (r.status === 'recognized') {
          groups.recognized.push(r.parameter.name + ': ' + (r.comparator || '') + r.originalValue + ' ' + r.originalUnit + (r.reference ? ' ' + r.reference : '') + (r.flag ? ' ' + r.flag : '') + ' [' + r.parameter.section + ']');
        } else if (r.status === 'narrative') {
          groups.narrative.push(r.label + ': ' + r.narrative);
        } else if (r.status === 'review' || r.status === 'unknown') {
          // No replicar cabeceras administrativas ni texto libre potencialmente identificativo.
          if (r.parameter || r.label || r.originalValue !== undefined) groups[r.status].push('Línea ' + r.line + ': ' + (r.parameter ? r.parameter.name : (r.label || 'Resultado sin identificación segura')) + ' — ' + r.reason);
          else groups[r.status].push('Línea ' + r.line + ': consultarla en el texto fuente.');
        }
      });
      var parts = [];
      [['recognized','Reconocidos'],['narrative','Comentarios normalizados (contrastar con original)'],['review','Revisión necesaria'],['unknown','No reconocidos (conservados en texto fuente)']].forEach(function (pair) {
        var list = groups[pair[0]];
        parts.push(pair[1] + ' (' + list.length + ')' + (list.length ? '\n' + list.join('\n') : ''));
      });
      show(parts.join('\n\n'));
    } catch (_) { show('No se ha podido completar la prueba experimental. El motor habitual sigue disponible.'); }
  });
  input.addEventListener('input', clear);
  ['clearBtn','retirePdfBtn','processBtn','documentFile','dropZone'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener('click',clear); el.addEventListener('change',clear); el.addEventListener('drop',clear); }
  });
  button.hidden = false;
})();
