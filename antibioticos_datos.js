/* Antibióticos · datos de las fichas (Farmacología clínica).
   Para añadir o corregir un antibiótico basta con editar este archivo: leer antes CRITERIOS_ANTIBIOTICOS.md.
   La página (antibioticos.html + antibioticos.js) dibuja la ficha y tests/antibioticos.test.js comprueba los datos. */
window.ANTIBIOTICOS = [
  {
    id: 'amoxiclav',
    nombre: 'Amoxicilina-clavulánico',
    marca: 'Augmentine y EFG',
    vias: 'IV, VO',
    familia: 'Penicilinas',
    grupo: 'Penicilina con inhibidor de betalactamasa',
    eucast: 'Amoxicilina-clavulánico',
    clave: ['Tiempo-dependiente', 'VO: buena absorción', 'Embarazo: puede usarse'],
    actua: 'Betalactámico con inhibidor de betalactamasa: bloquea la síntesis de la pared bacteriana.',
    tramos: [
      { id: 'n', etq: '>30', min: 30, estricto: true },
      { id: 'm', etq: '10–30', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['1 g/200 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Amoxicilina-clavulánico 1 g/200 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['Primera dosis 1 g/200 mg; después 500 mg/100 mg cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Amoxicilina-clavulánico 500 mg/100 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h (primera dosis 1 g/200 mg).'],
          g: ['Primera dosis 1 g/200 mg; después 500 mg/100 mg cada 24 h, en 100 ml SF 0,9 % en 30 min', 'Amoxicilina-clavulánico 500 mg/100 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h (primera dosis 1 g/200 mg).'],
          hd: ['Primera dosis 1 g/200 mg; después 500 mg/100 mg cada 24 h y otra dosis de 500 mg/100 mg al acabar cada sesión', 'Amoxicilina-clavulánico 500 mg/100 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Neumonía grave, infección de foco profundo, sensibilidad «I» en el antibiograma u obesidad.',
        por: {
          n: ['2 g/200 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Amoxicilina-clavulánico 2 g/200 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['No usar 2 g/200 mg: usar la habitual', '', 'aviso'],
          g: ['No usar 2 g/200 mg: usar la habitual', '', 'aviso'],
          hd: ['No usar 2 g/200 mg: usar la habitual', '', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: '875/125 mg cada 8 h si se busca dosis alta.',
        por: {
          n: ['500/125 mg cada 8 h (alta: 875/125 mg cada 8 h)'],
          m: ['500/125 mg cada 12 h. No usar 875/125 mg'],
          g: ['500/125 mg cada 24 h. No usar 875/125 mg'],
          hd: ['500/125 mg cada 24 h y otra dosis al acabar cada sesión']
        }
      }
    ],
    notaDosis: 'Mantener la dosis del tramo hasta reevaluar a las 48–72 h. Clavulánico IV: máximo 200 mg por dosis y 1.200 mg al día.',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.'],
      ['Embarazo', 'Puede usarse, salvo rotura prematura de membranas (enterocolitis necrotizante en el recién nacido): elegir otro.']
    ],
    pasoVO: 'Paso a VO con buena tolerancia oral, estabilidad clínica y 24–48 h sin fiebre: 875/125 mg cada 8 h.',
    presentacion: 'Vial IV 1 g/200 mg y 2 g/200 mg. Comprimidos 500/125 mg y 875/125 mg.',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'No diluir en SG 5 %: la amoxicilina pierde estabilidad. Administrar en cuanto se prepare.',
    administracion: 'Perfusión IV en 30 min. El vial de 1 g/200 mg admite también IV directa lenta en 3–4 min; el de 2 g/200 mg, solo perfusión.',
    cubre: ['Estreptococos y neumococo', 'Enterococcus faecalis', 'S. aureus sensible a meticilina', 'H. influenzae y M. catarrhalis, también productores de betalactamasa', 'E. coli, Klebsiella y Proteus sin BLEE', 'Anaerobios, incluido B. fragilis'],
    noCubre: ['Pseudomonas', 'SARM', 'Enterobacterias con BLEE o AmpC (Enterobacter, C. freundii, Serratia, Morganella)', 'Atípicos (Legionella, Mycoplasma)'],
    espectroNota: 'E. coli: resistencia frecuente; guiarse por el antibiograma local.',
    contra: 'Alergia a penicilinas. Antecedente de ictericia o hepatitis con amoxicilina-clavulánico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Hepatitis colestásica por el clavulánico, a veces semanas después; más en >65 años y tratamientos de más de 14 días.', 'Exantema; más frecuente con alopurinol o en mononucleosis.', 'Convulsiones con dosis altas e insuficiencia renal.'],
    interacciones: ['Acenocumarol o warfarina: puede subir el INR; controlarlo al empezar y al terminar.', 'Alopurinol: más exantema.', 'Metotrexato: menor eliminación y más toxicidad.', 'Micofenolato: baja el nivel previo a la dosis; no suele precisar cambio.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: repartir en 3 dosis al día; no juntar dosis.'],
      ['Vida media', 'Alrededor de 1 h (se alarga mucho con ClCr <30).'],
      ['Vía oral', 'Buena absorción; tomar al inicio de la comida (mejor tolerancia del clavulánico).'],
      ['Difusión', 'Buena en orina, pulmón, oído medio y senos. Escasa en LCR: no sirve en meningitis.'],
      ['Respuesta esperable', 'Mejoría de fiebre y clínica en 48–72 h; si no, revisar foco, germen y antibiograma.']
    ],
    fuentes: ['Ficha técnica de Augmentine IV y comprimidos (CIMA, AEMPS), apartados 4.2–4.5 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar (1 g + 0,2 g) × 3–4 IV; alta (2 g + 0,2 g) × 3 IV; oral (0,5 + 0,125) × 3 y (0,875 + 0,125) × 3.'],
    pendiente: ['Pauta IV con ClCr ≤30: 500 mg/100 mg (¿hay presentación o es medio vial de 1 g/200 mg?) y no usar 2 g/200 mg.', 'Obesidad: dosis alta.']
  },
  {
    id: 'piptazo',
    nombre: 'Piperacilina-tazobactam',
    marca: 'Tazocel y EFG',
    vias: 'IV',
    familia: 'Penicilinas',
    grupo: 'Penicilina antipseudomónica con inhibidor de betalactamasa',
    eucast: 'Piperacilina-tazobactam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Penicilina antipseudomónica con tazobactam: bloquea la síntesis de la pared bacteriana.',
    tramos: [
      { id: 'n', etq: '>40', min: 40, estricto: true },
      { id: 'm', etq: '20–40', min: 20 },
      { id: 'g', etq: '<20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Alternativa: cada 6 h en 30 min. Cada 8 h en 30 min puede bastar en ITU complicada, infección intraabdominal y pie diabético, salvo resistencia a cefalosporinas de 3.ª generación.',
        por: {
          n: ['4 g/0,5 g cada 8 h en perfusión extendida de 4 h, en 100 ml SF 0,9 %', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 4 h cada 8 h (primera dosis en 30 min).'],
          m: ['4 g/0,5 g cada 8 h en perfusión extendida de 4 h (máximo en este tramo)', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 4 h cada 8 h (primera dosis en 30 min).'],
          g: ['4 g/0,5 g cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          hd: ['4 g/0,5 g cada 12 h y 2 g/0,25 g extra al acabar cada sesión', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 30 min cada 12 h; 2 g/0,25 g tras cada hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, neumonía nosocomial, neutropenia febril, shock séptico o sensibilidad «I».',
        por: {
          n: ['4 g/0,5 g cada 6 h en perfusión extendida de 3 h, en 100 ml SF 0,9 %', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 3 h cada 6 h (primera dosis en 30 min).'],
          m: ['4 g/0,5 g cada 8 h en perfusión extendida de 4 h (máximo en este tramo)', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 4 h cada 8 h (primera dosis en 30 min).', 'aviso'],
          g: ['4 g/0,5 g cada 12 h (máximo en este tramo)', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.', 'aviso'],
          hd: ['4 g/0,5 g cada 12 h y 2 g/0,25 g extra al acabar cada sesión', 'Piperacilina-tazobactam 4 g/0,5 g en 100 ml SF 0,9 % IV en 30 min cada 12 h; 2 g/0,25 g tras cada hemodiálisis.', 'aviso']
        }
      }
    ],
    notaDosis: 'Perfusión extendida: primera dosis en 30 min y las siguientes en 3–4 h. Si la vía es compartida y no admite 4 h, usar cada 6 h en 30 min.',
    especiales: [
      ['Obesidad', 'Dosis alta en perfusión extendida.']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma (por ejemplo a amoxicilina-clavulánico o quinolona).',
    presentacion: 'Vial 4 g/0,5 g y 2 g/0,25 g (polvo para solución para perfusión).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'No mezclar en la misma vía con aminoglucósidos (los inactiva).',
    administracion: 'Perfusión IV en 30 min o perfusión extendida en 3–4 h con bomba.',
    cubre: ['Estreptococos', 'Enterococcus faecalis', 'S. aureus sensible a meticilina', 'Enterobacterias sin BLEE ni AmpC', 'Pseudomonas aeruginosa', 'Anaerobios, incluido B. fragilis'],
    noCubre: ['SARM', 'Enterococcus faecium', 'Bacteriemia por enterobacterias con BLEE (no fiable)', 'Enterobacterias con AmpC (Enterobacter, C. freundii, Serratia): no fiable', 'Carbapenemasas y Stenotrophomonas', 'Atípicos'],
    contra: 'Alergia a penicilinas o reacción grave a cualquier betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Neutropenia y trombopenia en tratamientos de más de 10–14 días: hemograma semanal.', 'Hipopotasemia; aporte de sodio relevante en insuficiencia cardiaca.', 'Más nefrotoxicidad junto con vancomicina.'],
    interacciones: ['Vancomicina: más fracaso renal agudo; vigilar creatinina.', 'Aminoglucósidos: no mezclar en la misma vía ni en la misma bolsa.', 'Metotrexato: menor eliminación.', 'Anticoagulantes: más riesgo de sangrado; controlar coagulación.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: por eso la perfusión extendida de 3–4 h en graves o con CIM alta.'],
      ['Vida media', 'Alrededor de 1 h.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en abdomen, bilis, pulmón y partes blandas. Escasa en LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; a las 48–72 h, desescalar con el antibiograma.']
    ],
    fuentes: ['Ficha técnica de Tazocel (CIMA, AEMPS), apartados 4.2, 4.4, 4.5 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar (4 g + 0,5 g) × 4 IV en 30 min o × 3 IV en 4 h; alta (4 g + 0,5 g) × 4 IV en 3 h.'],
    pendiente: ['Dosis habitual: cada 8 h en perfusión de 4 h frente a cada 6 h en 30 min.', 'Obesidad: dosis alta en perfusión extendida.']
  },
  {
    id: 'ceftriaxona',
    nombre: 'Ceftriaxona',
    marca: 'EFG',
    vias: 'IV, IM',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 3.ª generación',
    eucast: 'Ceftriaxona',
    clave: ['Tiempo-dependiente', 'Una dosis al día', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 3.ª generación: bloquea la síntesis de la pared bacteriana.',
    tramos: [
      { id: 'n', etq: '≥10', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: '1 g cada 24 h suele bastar en ITU y neumonía leve o moderada.',
        por: {
          n: ['2 g cada 24 h, en 100 ml SF 0,9 % en 30 min', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['2 g cada 24 h (máximo 2 g al día)', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['2 g cada 24 h (máximo 2 g al día); no se elimina en la sesión, sin dosis extra', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Meningitis, endocarditis, S. aureus o sensibilidad «I».',
        por: {
          n: ['2 g cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['Máximo 2 g al día: 2 g cada 24 h. En meningitis, individualizar y valorar niveles', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.', 'aviso'],
          hd: ['Máximo 2 g al día: 2 g cada 24 h. En meningitis, individualizar', 'Ceftriaxona 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.', 'aviso']
        }
      }
    ],
    notaDosis: 'Sin ajuste renal salvo ClCr <10 (máximo 2 g al día). Insuficiencia renal y hepática graves a la vez: vigilar y no pasar de 2 g al día.',
    especiales: [
      ['Obesidad', 'Con más de 120 kg o infección grave, valorar 2 g cada 12 h.'],
      ['Insuficiencia hepática y renal graves a la vez', 'No pasar de 2 g al día y vigilar.']
    ],
    pasoVO: 'Sin equivalente oral directo: elegir según foco y antibiograma (amoxicilina-clavulánico, cefuroxima o quinolona).',
    presentacion: 'Vial IV 1 g y 2 g. Vial IM 1 g con lidocaína (solo IM).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Nunca con soluciones que lleven calcio (Ringer lactato, Hartmann, nutrición parenteral) en la misma vía: precipita.',
    administracion: 'Perfusión IV en 30 min (obligada con 2 g). 1 g admite IV directa lenta en 5 min.',
    cubre: ['Neumococo, también con sensibilidad disminuida a penicilina', 'Estreptococos', 'H. influenzae y M. catarrhalis', 'N. meningitidis y N. gonorrhoeae', 'Enterobacterias sin BLEE ni AmpC'],
    noCubre: ['Enterococcus (resistencia natural)', 'Listeria', 'Pseudomonas', 'SARM', 'Anaerobios (B. fragilis)', 'Atípicos', 'Enterobacterias con BLEE o AmpC'],
    espectroNota: 'S. aureus sensible a meticilina: actividad limitada; si se usa, dosis alta.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Barro biliar o pseudolitiasis (reversible).', 'Diarrea y colitis por C. difficile.', 'Encefalopatía y convulsiones con dosis altas en insuficiencia renal.', 'Neutropenia en tratamientos largos; anemia hemolítica inmune (rara).'],
    interacciones: ['Calcio IV: precipitados; no en la misma vía (en neonatos, contraindicado).', 'Acenocumarol o warfarina: puede subir el INR.', 'Aminoglucósidos: no mezclar en la misma bolsa.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM, pero con vida media larga: basta una dosis al día (dos en meningitis).'],
      ['Vida media', '6–9 h. Eliminación renal y biliar a partes iguales: casi no precisa ajuste renal.'],
      ['Vía oral', 'No existe; IM posible con el vial específico.'],
      ['Difusión', 'Buena en LCR con meninges inflamadas, pulmón, orina y hueso. Muy alta en bilis (barro biliar).'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; en neumonía, la imagen radiológica tarda semanas y no indica fracaso.']
    ],
    fuentes: ['Ficha técnica de ceftriaxona (CIMA, AEMPS), apartados 4.2, 4.3, 4.4 y 6.2.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 2 g × 1 IV; alta 2 g × 2 IV o 4 g × 1 IV.'],
    pendiente: ['Dosis habitual: 2 g frente a 1 g cada 24 h.', 'Obesidad: 2 g cada 12 h con más de 120 kg.']
  },
  {
    id: 'meropenem',
    nombre: 'Meropenem',
    marca: 'Meronem y EFG',
    vias: 'IV',
    familia: 'Carbapenémicos',
    grupo: 'Carbapenémico',
    eucast: 'Meropenem',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Carbapenémico: bloquea la síntesis de la pared bacteriana y resiste casi todas las betalactamasas salvo carbapenemasas.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '26–50', min: 26 },
      { id: 'l', etq: '10–25', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['1 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Meropenem 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['1 g cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Meropenem 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          l: ['500 mg cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Meropenem 500 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['500 mg cada 24 h, en 100 ml SF 0,9 % en 30 min', 'Meropenem 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['500 mg cada 24 h, después de la sesión los días de hemodiálisis', 'Meropenem 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h, tras la hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Meningitis, Pseudomonas, shock séptico, fibrosis quística o sensibilidad «I».',
        por: {
          n: ['2 g cada 8 h en perfusión extendida de 3 h, en 100 ml SF 0,9 %', 'Meropenem 2 g en 100 ml SF 0,9 % IV en 3 h cada 8 h.'],
          m: ['2 g cada 12 h en perfusión extendida de 3 h', 'Meropenem 2 g en 100 ml SF 0,9 % IV en 3 h cada 12 h.'],
          l: ['1 g cada 12 h en perfusión extendida de 3 h', 'Meropenem 1 g en 100 ml SF 0,9 % IV en 3 h cada 12 h.'],
          g: ['1 g cada 24 h', 'Meropenem 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['1 g cada 24 h, después de la sesión los días de hemodiálisis', 'Meropenem 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h, tras la hemodiálisis.']
        }
      }
    ],
    notaDosis: 'Perfusión extendida: preparar justo antes; en SF 0,9 % es estable unas 3 h a temperatura ambiente. En meningitis, 2 g cada 8 h en 30 min o en 3 h.',
    especiales: [
      ['Obesidad', 'Dosis alta en perfusión extendida.'],
      ['Tratamiento con ácido valproico', 'Evitar meropenem (bajan mucho los niveles de valproico) o cambiar el antiepiléptico.']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma en cuanto se pueda.',
    presentacion: 'Vial 500 mg y 1 g (polvo para solución inyectable o para perfusión).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Preferir SF 0,9 %: en SG 5 % es menos estable (administrar en la primera hora).',
    administracion: 'Perfusión IV en 15–30 min o extendida en 3 h con bomba. IV directa en 5 min (hasta 1 g).',
    cubre: ['Enterobacterias, incluidas con BLEE y AmpC', 'Pseudomonas aeruginosa', 'Anaerobios', 'Estreptococos y S. aureus sensible a meticilina', 'Acinetobacter (variable)'],
    noCubre: ['SARM', 'Enterococcus faecium (E. faecalis, actividad escasa)', 'Stenotrophomonas maltophilia', 'Enterobacterias productoras de carbapenemasa (KPC, OXA-48, metalobetalactamasas)', 'Atípicos y C. difficile'],
    espectroNota: 'Reservar para BLEE, AmpC o pacientes graves con riesgo de resistencias; desescalar con el antibiograma.',
    contra: 'Alergia a carbapenémicos o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Convulsiones (menos que imipenem): más con insuficiencia renal o enfermedad del SNC.', 'Elevación de transaminasas, trombocitosis.', 'Selección de resistencias a carbapenémicos.'],
    interacciones: ['Ácido valproico: baja sus niveles en 1–2 días y puede haber crisis. Evitar la combinación; si no se puede, cambiar de antiepiléptico.', 'Probenecid: aumenta los niveles de meropenem.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: perfusión extendida de 3 h en graves, obesos o con CIM alta.'],
      ['Vida media', 'Alrededor de 1 h.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón, abdomen, orina y LCR con meninges inflamadas.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; desescalar en cuanto haya antibiograma.']
    ],
    fuentes: ['Ficha técnica de Meronem (CIMA, AEMPS), apartados 4.2, 4.5 y 6.3–6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 1 g × 3 IV en 30 min; alta 2 g × 3 IV en 3 h; meningitis 2 g × 3.'],
    pendiente: ['Estabilidad en SF 0,9 % de la perfusión extendida de 3 h.', 'Obesidad: dosis alta en perfusión extendida.']
  },
  {
    id: 'levofloxacino',
    nombre: 'Levofloxacino',
    marca: 'Tavanic y EFG',
    vias: 'IV, VO',
    familia: 'Quinolonas',
    grupo: 'Fluoroquinolona',
    eucast: 'Levofloxacino',
    clave: ['Concentración-dependiente', 'VO = IV', 'Embarazo: evitar'],
    actua: 'Fluoroquinolona: bloquea la ADN girasa y la topoisomerasa IV.',
    usoRestringido: 'Uso restringido: reservar cuando otro antibiótico de los habituales no sea adecuado, por los efectos adversos graves y persistentes.',
    tramos: [
      { id: 'n', etq: '≥50', min: 50 },
      { id: 'm', etq: '20–49', min: 20 },
      { id: 'l', etq: '10–19', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['500 mg cada 24 h (bolsa de 100 ml) en 60 min', 'Levofloxacino 500 mg (100 ml, 5 mg/ml) IV en 60 min cada 24 h.'],
          m: ['Primera dosis 500 mg; después 250 mg cada 24 h (50 ml) en 30 min', 'Levofloxacino 250 mg (50 ml, 5 mg/ml) IV en 30 min cada 24 h (primera dosis 500 mg en 60 min).'],
          l: ['Primera dosis 500 mg; después 125 mg cada 24 h (25 ml) en 15 min', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).'],
          g: ['Primera dosis 500 mg; después 125 mg cada 24 h (25 ml) en 15 min', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).'],
          hd: ['Igual que ClCr <10; no hace falta dosis extra tras la sesión', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Neumonía grave, Pseudomonas o sensibilidad «I».',
        por: {
          n: ['500 mg cada 12 h (bolsa de 100 ml) en 60 min', 'Levofloxacino 500 mg (100 ml, 5 mg/ml) IV en 60 min cada 12 h.'],
          m: ['Primera dosis 500 mg; después 250 mg cada 12 h (50 ml) en 30 min', 'Levofloxacino 250 mg (50 ml, 5 mg/ml) IV en 30 min cada 12 h (primera dosis 500 mg en 60 min).'],
          l: ['Primera dosis 500 mg; después 125 mg cada 12 h (25 ml) en 15 min', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 12 h (primera dosis 500 mg en 60 min).'],
          g: ['Primera dosis 500 mg; después 125 mg cada 24 h (25 ml) en 15 min', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).'],
          hd: ['Igual que ClCr <10; no hace falta dosis extra tras la sesión', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Misma dosis que IV (biodisponibilidad cercana al 100 %).',
        por: {
          n: ['500 mg cada 24 h (alta: 500 mg cada 12 h)'],
          m: ['Primera dosis 500 mg; después 250 mg cada 24 h (alta: cada 12 h)'],
          l: ['Primera dosis 500 mg; después 125 mg cada 24 h (alta: cada 12 h)'],
          g: ['Primera dosis 500 mg; después 125 mg cada 24 h'],
          hd: ['Primera dosis 500 mg; después 125 mg cada 24 h']
        }
      }
    ],
    notaDosis: 'La primera dosis es siempre completa (500 mg), también con insuficiencia renal. Pasar a VO en cuanto tolere: misma dosis.',
    especiales: [
      ['Embarazo y lactancia', 'Evitar: elegir otro antibiótico.'],
      ['Mayores de 60 años o con corticoides', 'Más riesgo de rotura tendinosa: valorar alternativa y avisar de dolor en tendones.']
    ],
    pasoVO: 'Biodisponibilidad oral cercana al 100 %: pasar a VO con la misma dosis en cuanto tolere.',
    presentacion: 'Bolsa para perfusión 500 mg/100 ml (5 mg/ml). Comprimidos 500 mg.',
    diluyentes: ['Sin diluir'],
    diluNota: 'La bolsa viene lista para usar. Compatible en Y con SF 0,9 % y SG 5 %; no con bicarbonato ni heparina.',
    administracion: 'Perfusión IV lenta: 500 mg en al menos 60 min (250 mg en al menos 30 min).',
    cubre: ['Neumococo', 'H. influenzae y M. catarrhalis', 'Atípicos: Legionella, Mycoplasma, Chlamydophila', 'Enterobacterias (resistencia frecuente en E. coli)', 'P. aeruginosa con dosis alta', 'S. aureus sensible a meticilina'],
    noCubre: ['SARM (no fiable)', 'Anaerobios', 'Enterococcus (actividad escasa)', 'Enterobacterias con BLEE (resistencia habitual)'],
    espectroNota: 'No usar de forma empírica en ITU si la resistencia local de E. coli es alta.',
    contra: 'Alergia a quinolonas. Antecedente de tendinopatía por quinolonas. Epilepsia. Embarazo y lactancia.',
    adversos: ['Tendinitis y rotura tendinosa, sobre todo en >60 años, con corticoides o trasplantados.', 'Prolongación del QT.', 'Hipo e hiperglucemia, sobre todo en diabéticos tratados.', 'Confusión y delirium en mayores; neuropatía periférica.', 'Aneurisma o disección aórtica; empeora la miastenia; fotosensibilidad.', 'Diarrea y colitis por C. difficile.'],
    interacciones: ['Calcio, magnesio, aluminio, hierro, zinc, sucralfato y sevelámero por VO: separar al menos 2 h.', 'Fármacos que alargan el QT (amiodarona, macrólidos, antipsicóticos, ondansetrón, metadona): ECG y evitar si es posible.', 'Corticoides sistémicos: más riesgo de rotura tendinosa.', 'Insulina y sulfonilureas: disglucemia; controlar glucemia.', 'Acenocumarol o warfarina: sube el INR.'],
    farma: [
      ['Objetivo', 'Concentración-dependiente (área bajo la curva/CIM): mejor dosis única diaria alta que repartir.'],
      ['Vida media', '6–8 h.'],
      ['Vía oral', 'Biodisponibilidad cercana al 100 %: misma dosis que IV. Separar 2 h de calcio, hierro, magnesio y antiácidos.'],
      ['Difusión', 'Muy buena en pulmón, próstata, hueso y orina.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de Tavanic y levofloxacino EFG (CIMA, AEMPS), apartados 4.2–4.5 y 6.6.', 'Nota de seguridad de la AEMPS sobre quinolonas y fluoroquinolonas (restricción de uso, 2018–2019).', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 0,5 g × 1 VO o IV; alta 0,5 g × 2 VO o IV.'],
    pendiente: ['ClCr <20: 125 mg cada 24 h (ficha técnica) o 250 mg cada 48 h.']
  }
];
