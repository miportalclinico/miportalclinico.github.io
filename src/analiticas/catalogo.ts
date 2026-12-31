import type {Alias} from './tipos';
import {clean} from './texto';
import {AUTO_NAMES} from './autoinmunidad';
import {MONO_DEF} from './monoclonal';
import {FRACTION_ORDER, MAS_DEF} from './mas_pruebas';

// Orden fijo de presentación acordado. Los apartados vacíos no se imprimen.
export const ORDER=['hemograma','vsg','frotis','coagulacion','bioquimica','tumorales','pcr','pct','cardiacos','gasometria','orina','liquidos','diabetico','lipidico','ferrico','vitaminas','hormonas','farmacos','proteinograma','autoinmunidad','cultivos','microbiologia','serologias','genetica','otros'];
export const TITLES={hemograma:'Hemograma',vsg:'VSG',frotis:'Frotis de sangre periférica',coagulacion:'Coagulación',bioquimica:'Bioquímica',tumorales:'CEA, CA 19-9 y otros',pcr:'PCR',pct:'Procalcitonina',cardiacos:'Marcadores cardíacos',gasometria:'Gasometría',orina:'Orina',liquidos:'Líquidos biológicos',orina_bioq:'Orina',orina_sistema:'Orina',indices_renales:'Orina',diabetico:'Perfil diabético',lipidico:'Perfil lipídico',ferrico:'Perfil férrico',vitaminas:'Vitaminas',hormonas:'Hormonas',farmacos:'Niveles de fármacos',proteinograma:'Proteinograma',autoinmunidad:'Autoinmunidad',cultivos:'Cultivos',microbiologia:'Microbiología',serologias:'Serología',genetica:'Genética',otros:'Otros resultados'};
export const DEF: string[][]=[
['calprotectina','Calprotectina fecal','calprotectina fecal','otros','calprotectina en heces|calprotectina fecal|calprotectina'],
['soh','Sangre oculta en heces','SOH','otros','sangre oculta en heces|sangre oculta heces|test de sangre oculta en heces|sangre oculta'],
['hb','Hemoglobina','Hb','hemograma','hemoglobina|hgb|hb'],
['hematocrito','Hematocrito','Hto','hemograma','hematocrito|hct|hto'],
['vcm','VCM','VCM','hemograma','volumen corpuscular medio|vcm|mcv'],
['hcm','HCM','HCM','hemograma','hemoglobina corpuscular media|hcm|mch'],
['chcm','CHCM','CHCM','hemograma','concentracion de hemoglobina corpuscular media|concentracion de hemoglobina corpuscular|chcm|mchc'],
['ade','ADE','ADE','hemograma','amplitud de distribucion eritrocitaria|ancho de distribucion eritrocitaria|rdw-cv|rdw|ade'],
['hematíes','Hematíes','Hematíes','hemograma','hematies|eritrocitos|rbc'],
['leucocitos','Leucocitos','Leucocitos','hemograma','recuento de leucocitos|globulos blancos|leucocitos|leucos|wbc'],
['neutro','Neutrófilos','Neutrófilos','hemograma','neutrofilos absolutos|neutrofilos|neutros'],
['linfo','Linfocitos','Linfocitos','hemograma','linfocitos absolutos|linfocitos|linfos'],
['mono','Monocitos','Monocitos','hemograma','monocitos'],
['eos','Eosinófilos','Eosinófilos','hemograma','eosinofilos'],
['baso','Basófilos','Basófilos','hemograma','basofilos'],
['plaquetas','Plaquetas','Plaquetas','hemograma','plaquetas|platelets|plt'],
['vpm','VPM','VPM','hemograma','volumen plaquetario medio|volumen plaquetar medio|vpm|mpv'],
['retic_abs','Reticulocitos absolutos','Reticulocitos absolutos','hemograma','reticulocitos absolutos|recuento absoluto de reticulocitos'],
['retic','Reticulocitos','Reticulocitos','hemograma','reticulocitos|retic'],
['vsg','VSG','VSG','vsg','velocidad de sedimentacion globular|velocidad de sedimentacion|vsg'],
['tp','TP','TP','coagulacion','tiempo de protrombina|tp'],
    ['tp_ratio','TP ratio','TP ratio','coagulacion','tp ratio|ratio tp|ratio de protrombina'],
    ['cea','Antígeno carcinoembrionario (CEA)','CEA','tumorales','ag carcinoembrionario (cea)|antigeno carcinoembrionario|cea'],
    ['ca199','CA 19-9','CA 19-9','tumorales','ca 19-9 ag|ca 19-9|ca19-9|ca 199'],
    ['ca125','CA 125','CA 125','tumorales','ca 125 ag|ca 125|ca125'],
    ['ca153','CA 15-3','CA 15-3','tumorales','ca 15-3 ag|ca 15-3|ca15-3'],
    ['afp','Alfafetoproteína','AFP','tumorales','alfa fetoproteina|alfafetoproteina|afp'],
    ['psa_libre','PSA libre','PSA libre','tumorales','antigeno prostatico especifico libre|psa libre|free psa'],
    ['psa_total','PSA total','PSA total','tumorales','antigeno prostatico especifico total|antigeno prostatico especifico|psa total|psa'],
    ['bhcg','Beta-hCG','β-hCG','tumorales','beta-hcg|beta hcg|bhcg|β-hcg'],
    ['nse','Enolasa neuronal específica','NSE','tumorales','enolasa neuronal especifica|nse'],
    ['cyfra211','CYFRA 21-1','CYFRA 21-1','tumorales','cyfra 21-1|cyfra21-1'],
    ['cromogranina_a','Cromogranina A','cromogranina A','tumorales','cromogranina a|chromogranin a'],
    ['calcitonina','Calcitonina','calcitonina','tumorales','calcitonina'],
    ['scc','Antígeno SCC','SCC','tumorales','antigeno scc|scc'],
['inr','INR','INR','coagulacion','indice internacional normalizado|inr'],
['tpta','TTPA','TTPA','coagulacion','tiempo parcial de tromboplastina activado|tiempo de tromboplastina parcial activada|tpta|tt pa|ttpa|aptt'],
['tpta_ratio','Ratio TTPA','ratio TTPA','coagulacion','ratio del aptt|ttpa ratio|ratio ttp a|ratio tpta|ratio ttp a'],
['tp_act','Actividad de protrombina','actividad de protrombina','coagulacion','actividad de protrombina'],
['fibrinogeno','Fibrinógeno','fibrinógeno','coagulacion','fibrinogeno'],
['dimero_d','Dímero D','dímero D','coagulacion','dimero d|d-dimero'],
['glucosa','Glucosa','glucosa','bioquimica','glucosa|glucemia|glu'],
['urea','Urea','urea','bioquimica','urea'],
['creatinina','Creatinina','creatinina','bioquimica','creatinina|creat|cr'],
['fg','Filtrado glomerular','FGe','bioquimica','filtrado glomerular estimado|tasa de filtracion glomerular|tasa de filtrado glomerular|filtrado glomerular|fg estimado|fg-e|egfr|ckd-epi|fge|fg'],
['sodio','Sodio','Na','bioquimica','sodio|na+|na'],
['sodio_corr','Sodio corregido','sodio corregido','bioquimica','sodio corregido por glucosa|sodio corregido por glucemia|sodio corregido por la glucemia|sodio corregido|na corregido'],
['potasio','Potasio','K','bioquimica','potasio|k+|k'],
['cloro','Cloro','Cl','bioquimica','cloruro|cloro|cl-|cl'],
['osmol_calc','Osmolalidad calculada','osmolalidad calculada','bioquimica','osmolalidad calculada|osmolaridad calculada|osmolalidad plasmatica calculada|osmolalidad serica calculada'],
['osmol','Osmolalidad','osmolalidad','bioquimica','osmolalidad serica|osmolalidad plasmatica|osmolalidad en suero|osmolalidad|osmolaridad serica|osmolaridad plasmatica|osmolaridad'],
['calcio','Calcio','calcio','bioquimica','calcio total|calcio|ca'],
['calcio_corr','Calcio corregido','calcio corregido','bioquimica','calcio corregido'],
['magnesio','Magnesio','magnesio','bioquimica','magnesio|mg'],
['fosforo','Fosfato','fosfato','bioquimica','fosforo|fosfato|p'],
// «Se» no es alias del selenio: se confundiría con frases como «Se reciben 2 tubos».
['zinc','Zinc','zinc','bioquimica','zinc en suero|zinc serico|zinc plasmatico|zinc|cinc|zn'],
['cobre','Cobre','cobre','bioquimica','cobre en suero|cobre serico|cobre plasmatico|cobre|cu'],
['selenio','Selenio','selenio','bioquimica','selenio en suero|selenio serico|selenio plasmatico|selenio'],
['plomo','Plomo','plomo','bioquimica','plomo en sangre total|plomo en sangre|plomo|pb'],
['proteinas','Proteínas totales','proteínas','bioquimica','proteinas totales|proteinas sericas totales|prot. totales|prot totales|proteinas'],
['albumina','Albúmina','albúmina','bioquimica','albumina serica|albumina'],
['urato','Urato','urato','bioquimica','acido urico|urato|uricemia'],
['bili_total','Bilirrubina total','bilirrubina total','bioquimica','bilirrubina total|bilirrubina t|bili total|bili t|bt|bilirrubina'],
['bili_directa','Bilirrubina directa','bilirrubina directa','bioquimica','bilirrubina directa|bilirrubina conjugada|bilirrubina d|bili directa|bili d'],
['bili_indirecta','Bilirrubina indirecta','bilirrubina indirecta','bioquimica','bilirrubina indirecta|bilirrubina no conjugada|bilirrubina i|bili indirecta|bili i'],
['cpk','CPK','CPK','bioquimica','creatinfosfoquinasa|creatinquinasa|creatin quinasa|creatina quinasa|ck total|cpk|ck'],
['ldh','LDH','LDH','bioquimica','lactato deshidrogenasa|ldh|ld'],
['ast','GOT/AST','GOT','bioquimica','aspartato aminotransferasa|transaminasa got|got|ast|asat'],
['alt','GPT/ALT','GPT','bioquimica','alanina aminotransferasa|transaminasa gpt|gpt|alt|alat'],
['ggt','GGT','GGT','bioquimica','gamma glutamil transferasa|gamma gt|gamma-gt|ggt'],
['amilasa','Amilasa','amilasa','bioquimica','amilasa serica|amilasa'],
['lipasa','Lipasa','lipasa','bioquimica','lipasa serica|lipasa'],
['alp','Fosfatasa alcalina','FA','bioquimica','fosfatasa alcalina|f. alcalina|f alcalina|alp|fa'],
['ferritina','Ferritina','ferritina','ferrico','ferritina'],
['transferrina','Transferrina','transferrina','ferrico','transferrina'],
['sat_trans','Índice de saturación de transferrina','IST','ferrico','indice de saturacion de la transferrina|indice de saturacion de transferrina|saturacion de transferrina|saturacion transferrina|ist'],
['hierro','Hierro','hierro','ferrico','hierro serico|sideremia|hierro'],
['col_total','Colesterol total','colesterol total','lipidico','colesterol total|col. total|col total|colesterol'],
['col_hdl','Colesterol HDL','HDL','lipidico','colesterol hdl|colesterol de hdl|colesterol-hdl|hdl-colesterol|hdl colesterol|c-hdl|chdl|hdl'],
['col_ldl','Colesterol LDL','LDL','lipidico','colesterol ldl calculado|colesterol ldl directo|colesterol ldl|colesterol de ldl|colesterol-ldl|ldl-colesterol|ldl colesterol|ldl calculado|ldl directo|c-ldl|cldl|ldl'],
['col_vldl','Colesterol VLDL','VLDL','lipidico','colesterol vldl calculado|colesterol vldl|colesterol de vldl|vldl-colesterol|vldl colesterol|c-vldl|vldl'],
['col_non_hdl','Colesterol no-HDL','no-HDL','lipidico','colesterol no-hdl|colesterol no hdl|non-hdl|no-hdl'],
['tg','Triglicéridos','triglicéridos','lipidico','trigliceridos|triglicéridos|tg'],
['lpa','Lipoproteína (a)','Lp(a)','lipidico','lipoproteina (a)|lipoproteina a|lp(a)'],
['apoa','Apolipoproteína A','Apo-A','lipidico','apolipoproteina a1|apolipoproteina a|apo-a1|apo-a'],
['apob','Apolipoproteína B','Apo-B','lipidico','apolipoproteina b|apo-b'],
['hba1c','HbA1c','HbA1c','diabetico','hemoglobina glicosilada|hemoglobina glicada|hemoglobina a1c|hb glicosilada|hb glicada|hb a1c|hba1c|a1c'],
['cpeptido','Péptido C','péptido C','diabetico','peptido c'],
['upcr','Cociente proteínas/creatinina en orina','proteínas/creatinina','orina_bioq','cociente proteinas/creatinina|relacion proteinas creatinina|proteinas/creatinina|upcr|rpc'],
['prot_orina','Proteínas totales en orina','proteínas totales','orina_bioq','proteinas totales en orina|proteinas totales orina'],
['uacr','Cociente albúmina/creatinina en orina','cociente albúmina/creatinina','orina_bioq','cociente albumina/creatinina|relacion albumina creatinina|albumina/creatinina|uacr|rac'],
['tsh','TSH','TSH','hormonas','tirotropina|tsh'],
['ft4','T4 libre','T4L','hormonas','tiroxina libre|t4 libre|t4l|ft4'],
['ft3','T3 libre','T3L','hormonas','triyodotironina libre|t3 libre|t3l|ft3'],
['cortisol','Cortisol','cortisol','hormonas','cortisol'],
['vitd','25-OH vitamina D','25-OH vitamina D','vitaminas','25-oh vitamina d|25 hidroxi vitamina d|vit. d|vit d|vitamina d'],
['b12','Vitamina B12','vitamina B12','vitaminas','vitamina b12|vit. b12|vit b12|cobalamina|b12'],
['folato','Folato','folato','vitaminas','acido folico|folato|folico'],
['troponina','Troponina','troponina','cardiacos','troponina t ultrasensible|troponina i ultrasensible|hs-ctnt|hs-ctni|hs-tnt|hs-tni|tnt-hs|tni-hs|ctnt|ctni|tnt|tni|troponina t|troponina i|troponina'],
['ck_mb','CK-MB','CK-MB','cardiacos','creatinquinasa mb|creatinquinasa-mb|creatina quinasa mb|cpk-mb|cpk mb|ck-mb masa|ck-mb|ck mb'],
['mioglobina','Mioglobina','mioglobina','cardiacos','mioglobina'],
['ntprobnp','NT-proBNP','NT-proBNP','cardiacos','nt-probnp|nt probnp'],
['bnp','BNP','BNP','cardiacos','bnp'],
['ana','ANA','ANA','autoinmunidad','anticuerpos antinucleares|ana'],
['anca','ANCA','ANCA','autoinmunidad','anticuerpos anca|anca'],
['rf','Factor reumatoide','Factor reumatoide','autoinmunidad','factor reumatoide'],
['ribp','Anti-P ribosomal','Anti-P ribosomal','autoinmunidad','anti-p ribosomal|anti-proteina p ribosomal|anti-ribosomal p|proteina p ribosomal'],
['cn1a','Anti-cN1A','Anti-cN1A','autoinmunidad','anti-cn1a|anti-cn-1a|anti-nt5c1a'],
['dgp','Antigliadina desamidada','Antigliadina desamidada','autoinmunidad','anti-gliadina desaminada|anti-gliadina desamidada|anti-peptidos desamidados de gliadina|anti-dgp'],
['gad','Anti-GAD','Anti-GAD','autoinmunidad','anti-gad65|anti-gad 65|anti-gad|anti-descarboxilasa del glutamico'],
['dfs70','Anti-DFS70','Anti-DFS70','autoinmunidad','anti-dfs70|dfs70'],
['c3','C3','C3','autoinmunidad','complemento c3|c3'],
['c4','C4','C4','autoinmunidad','complemento c4|c4'],
['sodio_creat_orina','Sodio/creatinina urinarios','Na/creatinina','orina_bioq','sodio/creatinina'],
['potasio_creat_orina','Potasio/creatinina urinarios','K/creatinina','orina_bioq','potasio/creatinina'],
['bun_creat_orina','Nitrógeno ureico/creatinina urinarios','nitrógeno ureico/creatinina','orina_bioq','nitrogeno ureico/creatinina'],
['leuc_orina','Leucocitos en orina','leucocitos orina','orina','leucocitos en orina|leucocituria'],
['hem_orina','Hematíes en orina','hematíes orina','orina','hematies en orina|hematuria'],
['proteinuria','Proteinuria','proteinuria','orina','proteinuria|proteinas en orina'],
['nitrito_orina','Nitrito','nitritos','orina_sistema','nitrito|nitritos'],
['cetonas_orina','Cetonas','cetonas','orina_sistema','cetonas|cuerpos cetonicos'],
['urobilinogeno_orina','Urobilinógeno','urobilinógeno','orina_sistema','urobilinogeno'],
['densidad','Densidad urinaria','densidad','orina','densidad urinaria|densidad orina|densidad'],
['ph','pH','pH','gasometria','ph sangre arterial|ph sangre venosa|ph'],
['pco2','pCO₂','pCO₂','gasometria','pco2|p co2'],
['po2','pO₂','pO₂','gasometria','po2|p o2'],
['hco3_std','Bicarbonato estándar','bicarbonato estándar','gasometria','bicarbonato estandar|hco3 estandar|hco3 std'],
['hco3','Bicarbonato','HCO₃','gasometria','bicarbonato actual|bicarbonato|hco3- actual|hco3-|hco3'],
['so2','Saturación de oxígeno','SatO₂','gasometria','saturacion de oxigeno|saturacion o2|sato2|so2'],
['fio2','FiO₂','FiO₂','gasometria','fio2'],
['lactato','Lactato','lactato','gasometria','acido lactico|lactato'],
['co2_total','CO₂ total','CO₂ total','gasometria','dioxido de carbono total|dioxido carbono total|co2 total'],
['be_std','Exceso de bases estándar','EB estándar','gasometria','exceso de bases estandar'],
['be','Exceso de bases','EB','gasometria','exceso de bases|exceso de base|eb|be'],
['pcr','Proteína C reactiva','PCR','pcr','proteina c reactiva|proteina c-reactiva|pcr|crp'],
['pct','Procalcitonina','Procalcitonina','pct','procalcitonina serica (pct)|procalcitonina (pct)|procalcitonina serica|procalcitonina'],
];
DEF.push(...[["dsdna", "Anti-dsDNA", "Anti-dsDNA", "autoinmunidad", "anti-dsdna|anti-adn de doble cadena|anti-adn bicatenario|anti dna doble cadena|anticuerpos anti-dna|anti-dna doble cadena|anti-adn ds|anti-dna ds|anti-dna nativo|anti-adn nativo|anti-dna|anti-adn|anti-ds-dna"], ["sm", "Anti-Sm", "Anti-Sm", "autoinmunidad", "anti-sm|anti smith|anticuerpos anti-sm"], ["ro52", "Anti-Ro52", "Anti-Ro52", "autoinmunidad", "anti-ro52|ro52|anti-ro 52|anti-ssa/ro52|anti-ro52/trim21|anti-trim21|trim21|ssa/ro52|anti-ssa 52"], ["ro60", "Anti-Ro60", "Anti-Ro60", "autoinmunidad", "anti-ro60|ro60|anti-ro 60|anti-ssa/ro60|anti-ro60/ssa|ssa/ro60|ro60/ssa|anti-ssa 60"], ["ssa", "Anti-SSA/Ro", "Anti-SSA/Ro", "autoinmunidad", "anti-ssa|anti-ro|ssa/ro|anti-ssa/ro|anti-ro/ssa|ro/ssa"], ["ssb", "Anti-SSB/La", "Anti-SSB/La", "autoinmunidad", "anti-ssb|anti-la|ssb/la|anti-ssb/la|anti-la/ssb|la/ssb"], ["scl70", "Anti-Scl-70", "Anti-Scl-70", "autoinmunidad", "anti-scl-70|scl-70|anti-topoisomerasa i|scl70"], ["centromero", "Anticentrómero", "Anticentrómero", "autoinmunidad", "anticentromero|anti-centromero|anticuerpos anticentromero|anti-cenp-b|anti-cenp b|cenp-b"], ["rnapiii", "Anti-ARN polimerasa III", "Anti-ARN polimerasa III", "autoinmunidad", "anti-arn polimerasa iii|anti-rna polimerasa iii|anti-rna polymerase iii|anti-rna polimerasa|anti-arn polimerasa|anti-rna pol iii|anti-rp155|anti-rp11"], ["u1rnp", "Anti-U1-RNP", "Anti-U1-RNP", "autoinmunidad", "anti-u1-rnp|anti-u1-snrnp|anti-rnp|u1-rnp|anti-rnp/sm|anti-sm/rnp|anti-u1rnp|anti-rnp70|anti-rnp a"], ["u3rnp", "Anti-U3-RNP", "Anti-U3-RNP", "autoinmunidad", "anti-u3-rnp|anti-u3-snrnp|antifibrilarina"], ["thto", "Anti-Th/To", "Anti-Th/To", "autoinmunidad", "anti-th/to|th/to"], ["pmscl", "Anti-PM/Scl", "Anti-PM/Scl", "autoinmunidad", "anti-pm/scl|pm/scl|anti-pm-scl|pm/scl-75|pm/scl-100"], ["mda5", "Anti-MDA5", "Anti-MDA5", "autoinmunidad", "anti-mda5|mda5"], ["tif1", "Anti-TIF1-γ", "Anti-TIF1-γ", "autoinmunidad", "anti-tif1-gamma|anti-tif1-γ|anti-tif1|tif1-gamma|anti-p155/140|anti-p155"], ["mi2", "Anti-Mi-2", "Anti-Mi-2", "autoinmunidad", "anti-mi-2|mi-2|anti-mi2"], ["hmgcr", "Anti-HMGCR", "Anti-HMGCR", "autoinmunidad", "anti-hmgcr|hmgcr|anti-hmg-coa reductasa"], ["srp", "Anti-SRP", "Anti-SRP", "autoinmunidad", "anti-srp|srp"], ["nxp2", "Anti-NXP2", "Anti-NXP2", "autoinmunidad", "anti-nxp2|nxp2"], ["sae", "Anti-SAE", "Anti-SAE", "autoinmunidad", "anti-sae|anti-sae1"], ["ku", "Anti-Ku", "Anti-Ku", "autoinmunidad", "anti-ku"], ["mpo", "Anti-MPO", "Anti-MPO", "autoinmunidad", "anti-mpo|anticuerpos antimieloperoxidasa|mieloperoxidasa (mpo)|anti-mieloperoxidasa"], ["pr3", "Anti-PR3", "Anti-PR3", "autoinmunidad", "anti-pr3|anticuerpos antiproteinasa 3|proteinasa 3 (pr3)|anti-proteinasa 3"], ["canca", "C-ANCA", "C-ANCA", "autoinmunidad", "c-anca|anca c|anca citoplasmatico|anca-c"], ["panca", "P-ANCA", "P-ANCA", "autoinmunidad", "p-anca|anca p|anca perinuclear|anca-p"], ["gbm", "Anti-MBG", "Anti-MBG", "autoinmunidad", "anti-mbg|anti-gbm|antimembrana basal glomerular|anti-membrana basal glomerular"], ["ccp", "Anti-CCP", "Anti-CCP", "autoinmunidad", "anti-ccp|anticuerpos antipeptido citrulinado|acpa|anti-peptido citrulinado|anti-peptidos citrulinados|anti-peptido ciclico citrulinado|anti-peptidos ciclicos citrulinados|anti-citrulina|anti-ccp2|anti-ccp3"], ["acl", "Anticardiolipina", "Anticardiolipina", "autoinmunidad", "anticardiolipina|anti-cardiolipina|anticuerpos anticardiolipina|anti-cardiolipinas"], ["b2gp", "Anti-β2-glicoproteína I", "Anti-β2-glicoproteína I", "autoinmunidad", "anti-beta2-glicoproteina i|anti beta 2 glicoproteina i|anti-beta-2-glicoproteina i|anti-β2-glicoproteina i|anti beta2 glicoproteina i|anti-beta2 glicoproteina 1|anti-beta 2 glicoproteina|anti-beta2 glicoproteina|anti-b2 glicoproteina i|anti-b2 glicoproteina|anti-b2gpi|anti-b2gp1|anti-beta2gpi|anti-β2 glicoproteina|anti-β2gpi|anti-β2gp1"], ["la", "Anticoagulante lúpico", "Anticoagulante lúpico", "autoinmunidad", "anticoagulante lupico"], ["c1q", "Anti-C1q", "Anti-C1q", "autoinmunidad", "anti-c1q|anticuerpos anti-c1q"], ["histona", "Antihistonas", "Antihistonas", "autoinmunidad", "antihistonas|anti-histona|anti-histonas|anti-histonas"], ["nucleosoma", "Antinucleosoma", "Antinucleosoma", "autoinmunidad", "antinucleosoma|anti-nucleosoma|anticromatina|anti-nucleosomas|anti-cromatina"], ["ama", "AMA", "AMA", "autoinmunidad", "ama-m2|anti-m2|antimitocondriales m2|anticuerpos antimitocondriales|anti-mitocondriales|anti-mitocondriales m2|ama"], ["asma", "ASMA", "ASMA", "autoinmunidad", "asma|anticuerpos antimusculo liso|anti-musculo liso|anti-musculo liso|sma"], ["lkm", "Anti-LKM-1", "Anti-LKM-1", "autoinmunidad", "anti-lkm-1|anti-lkm1|lkm-1|anti-lkm|anti-lkm1|anti-microsomales higado-riñon|anti-microsoma de higado y riñon"], ["lc1", "Anti-LC1", "Anti-LC1", "autoinmunidad", "anti-lc1|anti-lc-1"], ["sla", "Anti-SLA/LP", "Anti-SLA/LP", "autoinmunidad", "anti-sla/lp|anti-sla"], ["gp210", "Anti-gp210", "Anti-gp210", "autoinmunidad", "anti-gp210|gp210"], ["sp100", "Anti-sp100", "Anti-sp100", "autoinmunidad", "anti-sp100|sp100"], ["pla2r", "Anti-PLA2R", "Anti-PLA2R", "autoinmunidad", "anti-pla2r|pla2r"], ["thsd7a", "Anti-THSD7A", "Anti-THSD7A", "autoinmunidad", "anti-thsd7a|thsd7a"], ["ttg", "Antitransglutaminasa", "Antitransglutaminasa", "autoinmunidad", "antitransglutaminasa|anti-transglutaminasa|anticuerpos antitransglutaminasa|anti-transglutaminasa tisular|anti-ttg|transglutaminasa tisular"], ["ema", "Antiendomisio", "Antiendomisio", "autoinmunidad", "antiendomisio|anti-endomisio|anti-endomisio"], ["tpo", "Anti-TPO", "Anti-TPO", "autoinmunidad", "anti-tpo|antiperoxidasa tiroidea|anti-peroxidasa tiroidea|anti-peroxidasa|anti-microsomales tiroideos"], ["tgab", "Antitiroglobulina", "Antitiroglobulina", "autoinmunidad", "antitiroglobulina|anti-tiroglobulina"], ["trab", "TRAb", "TRAb", "autoinmunidad", "trab|anticuerpos receptor tsh|anti-receptor tsh|anti-receptor de tsh|anti-receptor de la tsh|receptor de tsh|anti-trab|tsi"], ["ifab", "Antifactor intrínseco", "Antifactor intrínseco", "autoinmunidad", "antifactor intrinseco|anti-factor intrinseco|anti-factor intrinseco"], ["parietal", "Anticélulas parietales", "Anticélulas parietales", "autoinmunidad", "anticelulas parietales|anti-celulas parietales|anti-celula parietal|anti-celulas parietales gastricas"], ["achr", "Anti-AChR", "Anti-AChR", "autoinmunidad", "anti-achr|anticuerpos receptor acetilcolina|anti-receptor de acetilcolina|anti-receptor acetilcolina|receptor de acetilcolina|anti-receptores de acetilcolina"], ["musk", "Anti-MuSK", "Anti-MuSK", "autoinmunidad", "anti-musk"], ["aqp4", "Anti-AQP4", "Anti-AQP4", "autoinmunidad", "anti-aqp4|acuaporina 4|anti-acuaporina 4|anti-aquaporina 4"], ["mog", "Anti-MOG", "Anti-MOG", "autoinmunidad", "anti-mog"], ["jo-1", "Anti-Jo-1", "Anti-Jo-1", "autoinmunidad", "anti-jo-1|jo-1"], ["pl-7", "Anti-PL-7", "Anti-PL-7", "autoinmunidad", "anti-pl-7|pl-7"], ["pl-12", "Anti-PL-12", "Anti-PL-12", "autoinmunidad", "anti-pl-12|pl-12"], ["ej", "Anti-EJ", "Anti-EJ", "autoinmunidad", "anti-ej|ej"], ["oj", "Anti-OJ", "Anti-OJ", "autoinmunidad", "anti-oj|oj"], ["ks", "Anti-KS", "Anti-KS", "autoinmunidad", "anti-ks|ks"]]);
DEF.push(...[["osmol_orina", "Osmolalidad urinaria", "Osmolalidad urinaria", "orina_bioq", "osmolalidad urinaria|osmolalidad en orina|osmolalidad orina|osmolaridad urinaria|osmolaridad en orina"], ["sodio_orina", "Sodio urinario", "Sodio urinario", "orina_bioq", "sodio urinario|sodio en orina|sodio orina"], ["potasio_orina", "Potasio urinario", "Potasio urinario", "orina_bioq", "potasio urinario|potasio en orina|potasio orina"], ["urea_orina", "Urea urinaria", "Urea urinaria", "orina_bioq", "urea urinaria|urea en orina|urea orina"], ["uun_orina", "Nitrógeno ureico urinario", "Nitrógeno ureico urinario", "orina_bioq", "nitrogeno ureico urinario|nitrogeno ureico en orina|bun urinario"], ["glucosa_orina", "Glucosa urinaria", "Glucosa urinaria", "orina_bioq", "glucosa urinaria|glucosa en orina|glucosa orina"]]);
DEF.push(...MONO_DEF);
DEF.push(...MAS_DEF);
export const ALIASES: Alias[]=[];
for(const [key,name,short,section,aliasString] of DEF){for(const alias of aliasString.split('|')) ALIASES.push({key,name,short,section,alias:clean(alias)});}
ALIASES.sort((a,b)=>b.alias.length-a.alias.length);
for(const [key,name,,section] of DEF)if(section==='autoinmunidad')AUTO_NAMES[key]=name;
// Los laboratorios escriben el mismo anticuerpo de muchas formas («Anti-Jo1», «Ac. anti Jo-1»,
// «Anticuerpos IgG anti-Jo-1»): se compara ignorando separadores y prefijos.
const AUTO_PREFIX=/^(?:(?:auto)?anticuerpos?|acs?\.?(?=\s)|ig\s?[gam](?=\s)|\s)+/;
const AUTO_RE=ALIASES.filter(a=>a.section==='autoinmunidad'&&a.alias.length>3).map(a=>({a,re:new RegExp('^'+a.alias.replace(/([a-zβγ])(?=\d)/g,'$1 ').split(/[\s\-./()]+/).filter(Boolean).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s\\-./()]*').replace(/^anti(?=[a-zñβ])/,'anti[\\s\\-]*')+'(?![a-zñ0-9])')}));
// Mismo comienzo, otra prueba: ADN de cadena simple, membrana basal epidérmica (penfigoide)…
export const NOT_AUTO=/^[\s\-(,]*(?:simple|monocaten|cadena simple|desnatural|epiderm|tubular|bacterian)/;
/** Anticuerpo al principio de un texto ya normalizado con clean(); alias = lo que ocupa. */
export function matchAuto(norm: string): Alias|null{
 if(!/^(?:auto|anti|acs?[. ]|ig|[a-zβ0-9]{2,6}[-\/ ]?\d)/.test(norm))return null;
 const skip=(norm.match(AUTO_PREFIX)||[''])[0].length,body=norm.slice(skip);let best: Alias|null=null,len=0;
 for(const {a,re} of AUTO_RE){const m=body.match(re);if(m&&m[0].length>len){len=m[0].length;best={...a,alias:norm.slice(0,skip+len)};}}
 return best;
}
// Extra nombres conocidos en el catálogo histórico. No se usan sus códigos como
// equivalentes de determinaciones (riesgo de colisiones). No se importan rangos.
if((globalThis as any).LabCatalog?.entries){
 const known=new Set(DEF.flatMap(x=>x[4].split('|').map(clean)));
 const added=new Set();
 for(const r of (globalThis as any).LabCatalog.entries){
  const name=clean(r.name);
  if(name.length<6||known.has(name)||added.has(name)||/(?:\(|\)|\/|\dª|\d+º)/.test(r.name))continue;
  if(/^(?:coagulacion basica|hemograma \(perfil\)|gasometria \(perfil\)|cultivo bacteriologico|glucosa curva)/.test(name))continue;
  const section=({Hemograma:'hemograma',Coagulación:'coagulacion',Bioquímica:'bioquimica',Lípidos:'lipidico',Hierro:'ferrico',Hormonas:'hormonas',Vitaminas:'vitaminas',Cardíacos:'cardiacos',Orina:'orina_bioq',Gasometría:'gasometria',Autoinmunidad:'autoinmunidad',Proteinograma:'proteinograma',Microbiología:'microbiologia'})[r.area]||'otros';
  if(section==='otros'||r.specimen==='ORINA 24 HORAS')continue;
  const key='catalogo_'+r.id;
  ALIASES.push({key,name:r.name,short:r.name,section,alias:name});added.add(name);
 }
 ALIASES.sort((a,b)=>b.alias.length-a.alias.length);
}

// Mismo comienzo, otra prueba: «CK-MB» no es la CK ni «hemoglobina fetal» la hemoglobina.
const OTHER_TEST: Record<string,RegExp>={
 cpk:/^[\s-]*(?:mb|bb|mm)\b|^\s*isoenzim/,
 hb:/^\s*(?:fetal|libre|plasmatica|a1c?\b|a2\b|[acfs]\b|reticuloc|glic)/,
 albumina:/^\s*(?:glic|modific)/,glucosa:/^\s*(?:media|estimada|postpr|curva|(?:a\s+l[ao]s\s+|tras\s+)?\d+\s*(?:h|horas?|min|minutos|')(?![a-z]))/,
 linfo:/^\s*(?:atip|reactiv|t\b|b\b|nk\b|cd\d)/,plaquetas:/^\s*(?:inmad|gigant|reticul)/,
 amilasa:/^\s*pancrea/,transferrina:/^\s*(?:receptor|soluble|deficiente)/,tsh:/^\s*(?:receptor|recept)/,
 vitd:/^\s*1[.,]25\s*(?:-|\(|oh|dihid)/,bili_total:/^\s*(?:direct|indirect|conjug|no conj|esterif|delta)/,
};
const RATIO_SECTIONS=new Set(['bioquimica','hemograma','gasometria','lipidico','coagulacion','ferrico']);
// Abreviaturas de una a tres letras: solo con la cifra detrás y, si se confunden con unidades o palabras, con sus mayúsculas.
const SHORT_CASE: Record<string,RegExp>={ca:/^Ca/,mg:/^Mg/,p:/^P/,cr:/^Cr/,glu:/^(?:Glu|GLU|glu)/,bt:/^BT/,be:/^BE/,eb:/^EB/,fg:/^FG/,a1c:/^[Aa]1[Cc]/,'bilirrubina i':/^./,'bilirrubina d':/^./,'bilirrubina t':/^./,'bili i':/^./,'bili d':/^./,'bili t':/^./,tnt:/^TnT/i,tni:/^TnI/i};
/** ¿El alias encontrado al principio de la línea nombra de verdad esa prueba? `norm`: línea con clean(); `src`: la misma sin limpiar. */
export function aliasOk(a: Alias,norm: string,src: string): boolean{
 const rest=norm.slice(a.alias.length);
 const same=SHORT_CASE[a.alias];
 if(same&&(!same.test(src)||!/^\s*(?:$|(?:\([^()\d]{1,20}\)|\((?:mmol|m?eq)\/l\))?\s*[:=]?\s*\*{0,3}\s*(?:[<>]?\s*-?\d|pendiente))/.test(rest)))return false;
 // «CA 72-4», «Ca 19.9»: marcadores tumorales, no calcio.
 if(a.alias==='ca'&&/^\s*(?:19|15|72|27|50|125|242)(?![\d]*[.,]?\d*\s*mg)/.test(rest))return false;
 if(OTHER_TEST[a.key]?.test(rest))return false;
 // «Urea/creatinina», «pO2/FiO2», «Colesterol/HDL»: cociente, salvo los dos nombres de una transaminasa.
 if(RATIO_SECTIONS.has(a.section)&&!a.alias.includes('/')&&/^\s*\/\s*[a-z][a-z0-9]/.test(rest)&&!/^\s*\/\s*(?:s?got|s?gpt|ast|alt|asat|alat|tg[op])\b/.test(rest)&&!/^\s*\/\s*(?:mm3|ul|l|dl|ml)\b/.test(rest))return false;
 return true;
}

export const NEVER=new Set(['hematíes']);
export const HEMO=new Set(['hb','vcm','hcm','ade','leucocitos','neutro','linfo','plaquetas','retic','retic_abs']);
export const ENZYMES=new Set(['cpk','ldh','ast','alt','ggt','alp','amilasa','lipasa']);
export const FIELD_ORDER={bioquimica:['glucosa','urea','creatinina','fg','urato','proteinas','albumina','sodio','sodio_corr','potasio','cloro','calcio','calcio_corr','calcio_ionico','calcio_ionico_ph','magnesio','fosforo','zinc','cobre','selenio','plomo','osmol','osmol_calc','cpk','ldh','ast','alt','bili_total','bili_directa','bili_indirecta','ggt','alp','amilasa','lipasa','amonio','haptoglobina','prealbumina','ceruloplasmina','homocisteina','cistatina','alfa1at','eca','il6'],proteinograma:FRACTION_ORDER,ferrico:['hierro','ferritina','transferrina','sat_trans'],lipidico:['col_total','col_hdl','col_ldl','col_non_hdl','col_vldl','tg','lpa','apoa','apob','ratio_ct_hdl','ratio_ldl_hdl'],diabetico:['hba1c','cpeptido'],orina:['densidad','ph_orina','leucocitos_orina','hematíes_orina','nitrito_orina','glucosa','glucosa_orina','proteinas','cetonas_orina','urobilinogeno_orina','bili_orina','creatinina_orina','prot_orina','upcr','urea_orina','albumina_orina','uacr','sodio_orina','sodio_creat_orina','potasio_orina','potasio_creat_orina','cloro_orina','calcio_orina','magnesio_orina','fosforo_orina','zinc_orina','cobre_orina','selenio_orina','plomo_orina','bun_creat_orina'],coagulacion:['tp','tp_ratio','tp_act','inr','tpta','tpta_ratio','fibrinogeno','dimero_d','antitrombina'],hormonas:['tsh','ft4','ft3','tiroglobulina','pth','cortisol','acth','aldosterona','renina','prolactina','fsh','lh','estradiol','progesterona','testo','testo_libre','shbg','dheas','oh17p','gh','igf1','insulina'],vitaminas:['b12','folato','vitd'],cardiacos:['troponina','ntprobnp','bnp'],tumorales:['cea','ca199','ca125','ca153','afp','psa_total','psa_libre','bhcg','nse','cyfra211','cromogranina_a','calcitonina','scc']};
export function sorted(items,section){const order=FIELD_ORDER[section];if(!order)return items;return [...items].sort((a,b)=>{const ai=order.indexOf(a.key),bi=order.indexOf(b.key);return (ai<0?999:ai)-(bi<0?999:bi)});}
