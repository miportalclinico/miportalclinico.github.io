/* Principios activos añadidos al reconocimiento de tratamientos (26/12/2026). Una línea por
 * principio: nombre | grupo | familia | otros nombres. Las marcas NO se escriben aquí: salen solas
 * de fotos_medicamentos.json (Nomenclátor y CIMA) al ejecutar node tests/construir.js.
 * Añadir como «otros nombres» la forma en que lo escribe el Nomenclátor si es distinta. */
'use strict';
module.exports = `
Quinapril|hta|ieca|
Fosinopril|hta|ieca|
Imidapril|hta|ieca|
Cilazapril|hta|ieca|
Benazepril|hta|ieca|
Trandolapril|hta|ieca|
Delapril|hta|ieca|
Eprosartán|hta|ara2|
Barnidipino|hta|calcioantagonista|
Felodipino|hta|calcioantagonista|
Lacidipino|hta|calcioantagonista|
Nicardipino|hta|calcioantagonista|
Nitrendipino|hta|calcioantagonista|
Terazosina|hta|alfa_bloqueante|
Prazosina|hta|alfa_bloqueante|
Moxonidina|hta|antihipertensivo|
Clonidina|hta|antihipertensivo|
Metildopa|hta|antihipertensivo|
Minoxidil|hta|antihipertensivo|
Labetalol|cardio|beta_bloqueante|
Xipamida|hta|tiazida|
Acetazolamida|nefro||
Trimetazidina|cardio||
Vericiguat|cardio||
Mavacamten|cardio||
Hidroquinidina|cardio|antiarritmico|
Disopiramida|cardio|antiarritmico|
Pentoxifilina|cardio||
Diosmina|cardio||
Hidrosmina|cardio||
Dobesilato cálcico|cardio||dobesilato de,dobesilato de calcio
Sulodexida|cardio||
Bezafibrato|dlp|hipolipemiante|
Colesevelam|dlp|hipolipemiante|
Colestiramina|dlp|hipolipemiante|
Colestipol|dlp|hipolipemiante|
Ácidos omega 3|dlp|hipolipemiante|acidos omega 3 esteres etilicos,omega 3
Icosapento de etilo|dlp|hipolipemiante|icosapento
Alirocumab|dlp|hipolipemiante|
Evolocumab|dlp|hipolipemiante|
Inclisirán|dlp|hipolipemiante|
Pioglitazona|dm||
Saxagliptina|dm|idpp4|
Alogliptina|dm|idpp4|
Canagliflozina|dm|isglt2|
Ertugliflozina|dm|isglt2|ertugliflozina acido l-piroglutamico
Exenatida|dm|ar_glp1|
Lixisenatida|dm|ar_glp1|
Glipizida|dm|sulfonilurea|
Acarbosa|dm||
Orlistat|dm||
Triflusal|hema|antiagregante|
Ticlopidina|hema|antiagregante|
Tinzaparina|hema|heparina|
Nadroparina|hema|heparina|
Ácido tranexámico|hema||
Anagrelida|hema||
Hidroxicarbamida|hema||hidroxiurea
Deferasirox|hema||
Epoetina alfa|hema|eritropoyetina|
Epoetina beta|hema|eritropoyetina|
Roxadustat|hema||
Eltrombopag|hema||
Ruxolitinib|hema||
Ferrimanitol ovoalbúmina|hema|suplemento_hierro|
Lactato de hierro|hema|suplemento_hierro|lactato hierro
Proteinsuccinilato de hierro|hema|suplemento_hierro|proteinsuccinilato hierro
Memantina|neuro|anti_demencia|
Zonisamida|neuro|antiepileptico|
Brivaracetam|neuro|antiepileptico|
Perampanel|neuro|antiepileptico|perampanel hidrato (4:3)
Cenobamato|neuro|antiepileptico|
Rufinamida|neuro|antiepileptico|
Tiagabina|neuro|antiepileptico|
Vigabatrina|neuro|antiepileptico|
Etosuximida|neuro|antiepileptico|
Estiripentol|neuro|antiepileptico|
Entacapona|neuro|antiparkinsoniano|
Opicapona|neuro|antiparkinsoniano|
Tolcapona|neuro|antiparkinsoniano|
Carbidopa|neuro|antiparkinsoniano|
Benserazida|neuro|antiparkinsoniano|
Apomorfina|neuro|antiparkinsoniano|
Amantadina|neuro|antiparkinsoniano|
Biperideno|neuro|antiparkinsoniano|
Trihexifenidilo|neuro|antiparkinsoniano|trihexifenidil
Prociclidina|neuro|antiparkinsoniano|
Bromocriptina|neuro||
Betahistina|neuro||
Flunarizina|neuro||
Cinarizina|neuro||
Citicolina|neuro||
Piracetam|neuro||
Tetrabenazina|neuro||
Riluzol|neuro||
Fampridina|neuro||
Piridostigmina|neuro||
Baclofeno|neuro|relajante|
Metocarbamol|neuro|relajante|
Ciclobenzaprina|neuro|relajante|
Almotriptán|neuro|triptan|
Eletriptán|neuro|triptan|
Frovatriptán|neuro|triptan|
Naratriptán|neuro|triptan|
Lasmiditán|neuro||
Rimegepant|neuro||
Erenumab|neuro||
Galcanezumab|neuro||
Fremanezumab|neuro||
Ergotamina|neuro||
Metilfenidato|psiq||
Lisdexanfetamina|psiq||lisdexanfetamina dimesilato
Atomoxetina|psiq||
Guanfacina|psiq||
Modafinilo|psiq||
Melatonina|psiq||
Maprotilina|psiq|antidepresivo|
Mianserina|psiq|antidepresivo|
Reboxetina|psiq|antidepresivo|reboxetina metanosulfonato
Tianeptina|psiq|antidepresivo|
Doxepina|psiq|triciclico|
Trimipramina|psiq|triciclico|
Flurazepam|psiq|benzodiazepina|
Triazolam|psiq|benzodiazepina|
Brotizolam|psiq|benzodiazepina|
Loprazolam|psiq|benzodiazepina|
Pinazepam|psiq|benzodiazepina|
Doxilamina|psiq||
Brexpiprazol|psiq|antipsicotico|
Cariprazina|psiq|antipsicotico|
Asenapina|psiq|antipsicotico|
Clotiapina|psiq|antipsicotico|
Perfenazina|psiq|antipsicotico|
Periciazina|psiq|antipsicotico|
Zuclopentixol|psiq|antipsicotico|
Levosulpirida|digestivo||
Vareniclina|psiq||
Citisina|psiq||citisiniclina
Nicotina|psiq||
Naltrexona|psiq||
Nalmefeno|psiq||
Acamprosato|psiq||
Disulfiram|psiq||
Naloxona|analgesia||
Dexibuprofeno|analgesia|aine|
Ketoprofeno|analgesia|aine|
Lornoxicam|analgesia|aine|
Piroxicam|analgesia|aine|
Tenoxicam|analgesia|aine|
Nabumetona|analgesia|aine|
Flurbiprofeno|analgesia|aine|
Petidina|analgesia|opioide|meperidina
Capsaicina|topicos||
Lidocaína|topicos||
Glucosamina|reuma||
Condroitín sulfato|reuma||condroitina
Raloxifeno|reuma|antirresortivo|
Bazedoxifeno|reuma|antirresortivo|
Romosozumab|reuma||
Abaloparatida|reuma|osteoformador|
Calcitonina|reuma||calcitonina salmon sintetica
Benzbromarona|reuma|antigotoso|
Penicilamina|reuma||
Adalimumab|inmuno||
Etanercept|inmuno||
Golimumab|inmuno||
Secukinumab|inmuno||
Ustekinumab|inmuno||
Guselkumab|inmuno||
Risankizumab|inmuno||
Tocilizumab|inmuno||
Abatacept|inmuno||
Anakinra|inmuno||
Tofacitinib|inmuno||
Baricitinib|inmuno||
Upadacitinib|inmuno||
Apremilast|inmuno||
Ciclofosfamida|inmuno|inmunosupresor|
Fludrocortisona|hormonal||
Betametasona|topicos||betametasona 17-
Clobetasol|topicos||
Prednicarbato|topicos||
Triamcinolona|topicos||triamcinolona acetonido
Calcipotriol|topicos||
Mupirocina|topicos||
Ácido fusídico|topicos||fusidato
Clotrimazol|topicos||
Sertaconazol|topicos||
Ciclopirox|topicos||ciclopirox olamina
Isotretinoína|otros||
Acitretina|otros||
Tiamazol|hormonal|antitiroideo|metimazol
Carbimazol|hormonal|antitiroideo|
Yoduro potásico|hormonal||ioduro
Cabergolina|hormonal||
Desmopresina|hormonal||
Octreotida|hormonal||
Lanreotida|hormonal||
Testosterona|hormonal||testosterona undecanoato,testosterona cipionato
Estradiol|hormonal||
Estriol|hormonal||
Promestrieno|hormonal||
Tibolona|hormonal||
Progesterona|hormonal|progestageno|
Medroxiprogesterona|hormonal|progestageno|
Noretisterona|hormonal|progestageno|
Dienogest|hormonal|progestageno|
Etonogestrel|hormonal|progestageno|
Ciproterona|hormonal||
Letrozol|hormonal|inhibidor_aromatasa|
Anastrozol|hormonal|inhibidor_aromatasa|
Exemestano|hormonal|inhibidor_aromatasa|
Fulvestrant|hormonal||
Bicalutamida|hormonal||
Flutamida|hormonal||
Abiraterona|hormonal||
Enzalutamida|hormonal||
Apalutamida|hormonal||
Leuprorelina|hormonal||
Triptorelina|hormonal||triptorelina embonato
Goserelina|hormonal||
Cinacalcet|hormonal||
Paricalcitol|vitaminas|vitamina|
Calcitriol|vitaminas|vitamina|
Alfacalcidol|vitaminas|vitamina|
Tiamina|vitaminas|vitamina|
Piridoxina|vitaminas|vitamina|
Hidroxocobalamina|vitaminas|vitamina|
Tocoferol|vitaminas|vitamina|todo-alfa-tocoferol,todo-rac-alfa-tocoferilo de
Levofolinato|vitaminas|vitamina|
Folinato cálcico|vitaminas|vitamina|folinato
Bilastina|resp|antihistaminico|
Ebastina|resp|antihistaminico|
Loratadina|resp|antihistaminico|
Desloratadina|resp|antihistaminico|
Levocetirizina|resp|antihistaminico|
Rupatadina|resp|antihistaminico|
Fexofenadina|resp|antihistaminico|
Mizolastina|resp|antihistaminico|
Dexclorfeniramina|resp|antihistaminico|
Ketotifeno|resp|antihistaminico|
Dimenhidrinato|digestivo|antihistaminico|
Difenhidramina|resp|antihistaminico|
Ambroxol|resp||
Bromhexina|resp||
Carbocisteína|resp||
Dextrometorfano|resp||
Cloperastina|resp||cloperastina fendizoato
Ciclesonida|inhaladores|inhalador|
Vilanterol|inhaladores|inhalador|
Olodaterol|inhaladores|inhalador|
Omalizumab|resp||
Mepolizumab|resp||
Benralizumab|resp||
Dupilumab|resp||
Nintedanib|resp||
Pirfenidona|resp||
Ranitidina|digestivo||
Misoprostol|digestivo||
Cinitaprida|digestivo||cinitaprida hidrogeno,acido cinitaprida
Cleboprida|digestivo||cleboprida malato
Granisetrón|digestivo|antiemetico|
Butilescopolamina|digestivo||
Otilonio|digestivo||otilonio bromuro
Pinaverio|digestivo||
Mebeverina|digestivo||
Trimebutina|digestivo||
Simeticona|digestivo||
Racecadotrilo|digestivo||
Rifaximina|digestivo||
Ácido ursodesoxicólico|digestivo||acido ursodeoxicolico
Pancreatina|digestivo||
Bisacodilo|digestivo|laxante|
Picosulfato sódico|digestivo|laxante|picosulfato
Lactitol|digestivo|laxante|
Plantago ovata|digestivo|laxante|plantago ovata forskk. semilla cuticula
Linaclotida|digestivo|laxante|
Prucaloprida|digestivo|laxante|
Naloxegol|digestivo|laxante|
Naldemedina|digestivo|laxante|
Glicerol|digestivo|laxante|glicerina
Tolterodina|nefro|urologico|
Fesoterodina|nefro|urologico|
Desfesoterodina|nefro|urologico|
Trospio|nefro|urologico|
Propiverina|nefro|urologico|
Vibegrón|nefro|urologico|
Serenoa repens|nefro|urologico|serenoa repens extracto lipido esterolico
Avanafilo|nefro||
Alprostadilo|nefro||alprostadil
Acetato cálcico|nefro|quelante_fosforo|acetato calcio
Carbonato de lantano|nefro|quelante_fosforo|lantano carbonato,lantano
Oxihidróxido sucroférrico|nefro|quelante_fosforo|oxihidroxido sucroferrico
Poliestireno sulfonato|nefro||poliestirenosulfonato
Patirómero|nefro||patiromero
Ciclosilicato de sodio y zirconio|nefro||ciclosilicato de y zirconio
Citrato potásico|nefro||citrato potasio
Tolvaptán|nefro||
Urea|nefro||
Ampicilina|antimicro|penicilina|
Cloxacilina|antimicro|penicilina|
Fenoximetilpenicilina|antimicro|penicilina|
Bencilpenicilina|antimicro|penicilina|bencilpenicilina-benzatina,bencilpenicilina procaina
Cefadroxilo|antimicro|cefalosporina|
Cefalexina|antimicro|cefalosporina|
Cefaclor|antimicro|cefalosporina|
Ofloxacino|antimicro|quinolona|
Ozenoxacino|topicos||
Josamicina|antimicro|macrolido|
Roxitromicina|antimicro|macrolido|
Tobramicina|antimicro||
Famciclovir|antimicro||
Brivudina|antimicro||
Valganciclovir|antimicro||
Atovacuona|antimicro||
Ivermectina|antimicro||
Albendazol|antimicro||
Mebendazol|antimicro||
Pirazinamida|antimicro||
Etambutol|antimicro||
Sulfadiazina|antimicro||
Nistatina|antimicro||
Fidaxomicina|antimicro||
Sofosbuvir|antimicro||
Latanoprost|oftalmo|colirio|
Bimatoprost|oftalmo|colirio|
Travoprost|oftalmo|colirio|
Tafluprost|oftalmo|colirio|
Dorzolamida|oftalmo|colirio|
Brimonidina|oftalmo|colirio|
Betaxolol|oftalmo|colirio|
Carteolol|oftalmo|colirio|
Pilocarpina|oftalmo|colirio|
Azelastina|oftalmo|colirio|
Olopatadina|oftalmo|colirio|
Fluorometolona|oftalmo|colirio|
Carmelosa|oftalmo|colirio|
Hipromelosa|oftalmo|colirio|
Carbómero|oftalmo|colirio|carbomero
Imatinib|otros|antineoplasico|
Capecitabina|otros|antineoplasico|
Ibrutinib|otros|antineoplasico|
Palbociclib|otros|antineoplasico|
Abemaciclib|otros|antineoplasico|
Erlotinib|otros|antineoplasico|
Osimertinib|otros|antineoplasico|
Sunitinib|otros|antineoplasico|sunitinib malato
Pazopanib|otros|antineoplasico|
Dasatinib|otros|antineoplasico|
Nilotinib|otros|antineoplasico|
Venetoclax|otros|antineoplasico|
Olaparib|otros|antineoplasico|
Lenalidomida|otros|antineoplasico|
Temozolomida|otros|antineoplasico|
Fezolinetant|hormonal||
Ácido clavulánico|antimicro||clavulanato
Trimetoprim|antimicro||trimetoprima
Adrenalina|inyectables||epinefrina,epinefrina bitartrato
Glucagón|dm||glucagon
Buserelina|hormonal||
Danazol|hormonal||
Didrogesterona|hormonal|progestageno|
Fluocinolona|topicos||fluocinolona acetonido
Clobetasona|topicos||clobetasona butirato
Fenticonazol|topicos||
Amorolfina|topicos||
Imiquimod|topicos||
Prilocaína|topicos||
Neomicina|topicos||
Polimixina B|topicos||
Levocarnitina|otros||l-carnitina
Clorfenamina|resp|antihistaminico|
Pseudoefedrina|resp||
Fenilefrina|resp||fenilefrina bitartrato
Guaifenesina|resp||
Cafeína|otros||
`.trim().split('\n').map((l) => { const [n, g, f, a] = l.split('|'); return { n, g, f, a: a ? a.split(',') : [] }; });
