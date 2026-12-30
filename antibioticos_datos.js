/* Antibióticos · datos de las fichas (Farmacología clínica).
   Para añadir o corregir un antibiótico basta con editar este archivo: leer antes CRITERIOS_ANTIBIOTICOS.md.
   La página (antibioticos.html + antibioticos.js) dibuja la ficha y tests/antibioticos.test.js comprueba los datos. */
window.ANTIBIOTICOS = [
  {
    id: 'amoxicilina',
    nombre: 'Amoxicilina',
    marca: 'Clamoxyl y EFG',
    vias: 'IV, VO',
    familia: 'Penicilinas',
    grupo: 'Aminopenicilina',
    eucast: 'Amoxicilina',
    clave: ['Tiempo-dependiente', 'VO: buena absorción', 'Embarazo: puede usarse'],
    actua: 'Aminopenicilina: bloquea la síntesis de la pared bacteriana. Sin protección frente a betalactamasas.',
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
          n: [
            '1 g cada 8 h, en 100 ml SF 0,9 % en 30 min',
            'Amoxicilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'
          ],
          m: ['1 g cada 12 h', 'Amoxicilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['1 g cada 24 h', 'Amoxicilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: [
            '1 g cada 24 h y otra dosis al acabar cada sesión',
            'Amoxicilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis.'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Endocarditis o bacteriemia por enterococo o estreptococo, meningitis por Listeria, sensibilidad «I».',
        por: {
          n: [
            '2 g cada 4 h, en 100 ml SF 0,9 % en 30 min',
            'Amoxicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 4 h.'
          ],
          m: ['2 g cada 8 h', 'Amoxicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          g: ['2 g cada 12 h', 'Amoxicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          hd: [
            '2 g cada 12–24 h; una dosis al acabar la sesión',
            'Amoxicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h (una tras la hemodiálisis).'
          ]
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Con función renal normal: 1 g cada 8 h en neumonía o si se busca dosis alta.',
        por: {
          n: ['500 mg cada 8 h (alta: 1 g cada 8 h)'],
          m: ['500 mg cada 12 h'],
          g: ['500 mg cada 24 h'],
          hd: ['500 mg cada 24 h y otra dosis al acabar cada sesión']
        }
      }
    ],
    notaDosis: 'De elección cuando el germen es sensible: neumococo, estreptococo, E. faecalis, Listeria.',
    especiales: [['Obesidad', 'Usar la dosis alta.']],
    pasoVO: 'Misma molécula: 1 g cada 8 h VO en neumonía; 500 mg cada 8 h en el resto.',
    presentacion: 'Vial IV 1 g y 2 g. Cápsulas y comprimidos 500 mg y 1 g. Suspensión.',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'En SG 5 % pierde estabilidad: usar SF. Administrar en cuanto se prepare.',
    administracion: 'Perfusión IV en 30 min; 1 g admite IV directa lenta en 3–4 min. Oral con o sin comida.',
    cubre: ['Estreptococos y neumococo', 'Enterococcus faecalis', 'Listeria monocytogenes', 'Borrelia, Leptospira'],
    variable: ['H. influenzae (solo si no produce betalactamasa)', 'E. coli y P. mirabilis (resistencia frecuente)', 'Anaerobios de la boca'],
    noCubre: ['S. aureus (casi siempre productor de penicilinasa)', 'Productores de betalactamasa (H. influenzae, M. catarrhalis, muchas E. coli)', 'Klebsiella (resistencia natural)', 'Pseudomonas', 'Anaerobios (B. fragilis)', 'Atípicos'],
    espectroNota: 'Si puede haber betalactamasa, usar amoxicilina-clavulánico.',
    contra: 'Alergia a penicilinas.',
    adversos: [
      'Exantema (más con mononucleosis o alopurinol).',
      'Diarrea y colitis por C. difficile.',
      'Convulsiones con dosis altas e insuficiencia renal.',
      'Nefritis intersticial (rara).'
    ],
    interacciones: [
      'Metotrexato: menor eliminación y más toxicidad.',
      'Alopurinol: más exantema.',
      'Acenocumarol o warfarina: puede subir el INR.'
    ],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3 o más dosis al día.'],
      ['Vida media', 'Alrededor de 1 h; eliminación renal.'],
      ['Vía oral', 'Absorción 80–90 %, también con comida.'],
      ['Difusión', 'Buena en pulmón, oído, orina y LCR con meninges inflamadas (dosis alta).'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de amoxicilina (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: IV estándar 1 g × 3–4, alta 2 g × 6; oral 0,5 g × 3, alta 0,75–1 g × 3.'
    ],
    pendiente: ['Presentación IV disponible en el hospital.', 'Dosis por tramo renal.']
  },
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
          hd: ['Primera dosis 1 g/200 mg; después 500 mg/100 mg cada 24 h y otra dosis de 500 mg/100 mg al acabar cada sesión', 'Amoxicilina-clavulánico 500 mg/100 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis (primera dosis 1 g/200 mg).']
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
        cuando: 'Con función renal normal: 875/125 mg cada 8 h si se busca dosis alta.',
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
    noCubre: ['Pseudomonas', 'SARM', 'Enterobacterias con BLEE o AmpC (Enterobacter, K. aerogenes, C. freundii, Serratia, Morganella)', 'Atípicos (Legionella, Mycoplasma)'],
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
    pendiente: ['Clavulánico: la nota pone un máximo de 1.200 mg al día; las fichas técnicas españolas, 600 mg.', 'Pauta IV con ClCr ≤30: 500 mg/100 mg (¿hay presentación o es medio vial de 1 g/200 mg?) y no usar 2 g/200 mg.', 'Obesidad: dosis alta.']
  },
  {
    id: 'ampicilina',
    nombre: 'Ampicilina',
    marca: 'Gobemicina y EFG',
    vias: 'IV, SC',
    familia: 'Penicilinas',
    grupo: 'Aminopenicilina',
    eucast: 'Ampicilina',
    clave: ['Tiempo-dependiente', 'Sin vía oral', 'Embarazo: puede usarse'],
    actua: 'Aminopenicilina: bloquea la síntesis de la pared bacteriana. Mismo espectro que amoxicilina.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '10–50', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: [
            '2 g cada 8 h, en 100 ml SF 0,9 % en 30 min',
            'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'
          ],
          m: ['2 g cada 12 h', 'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['2 g cada 24 h', 'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: [
            '2 g cada 24 h, después de la sesión los días de diálisis',
            'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Meningitis por Listeria, endocarditis por enterococo (con ceftriaxona o gentamicina), sensibilidad «I».',
        por: {
          n: [
            '2 g cada 4 h, en 100 ml SF 0,9 % en 30 min',
            'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 4 h.'
          ],
          m: ['2 g cada 6–8 h', 'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          g: ['2 g cada 12 h', 'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          hd: [
            '2 g cada 12 h; una dosis al acabar la sesión',
            'Ampicilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h (una tras la hemodiálisis).'
          ]
        }
      }
    ],
    notaDosis: 'Preparar justo antes: en solución pierde actividad en pocas horas.',
    especiales: [['Obesidad', 'Usar la dosis alta.']],
    pasoVO: 'Amoxicilina oral (mejor absorción que ampicilina oral): 1 g cada 8 h.',
    presentacion: 'Vial 1 g (polvo).',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'Solo SF: en SG 5 % se degrada. Usar en 4 h como máximo.',
    administracion: 'Perfusión IV en 15–30 min. Admite IV directa lenta en 3–5 min.',
    subcutanea: { pauta: '1 g en 50 ml SF 0,9 % en 20 min.', nota: 'Poco práctica: hacen falta varias dosis al día. No sirve para la dosis alta (meningitis, endocarditis).' },
    cubre: ['Enterococcus faecalis', 'Listeria monocytogenes', 'Estreptococos y neumococo'],
    variable: ['H. influenzae (solo si no produce betalactamasa)', 'E. coli y P. mirabilis (resistencia frecuente)', 'Anaerobios de la boca'],
    noCubre: ['S. aureus productor de penicilinasa', 'Productores de betalactamasa', 'Klebsiella', 'Pseudomonas', 'Anaerobios (B. fragilis)', 'Atípicos'],
    espectroNota: 'En meningitis de riesgo (>50 años, inmunodepresión) se añade a la ceftriaxona para cubrir Listeria.',
    contra: 'Alergia a penicilinas.',
    adversos: [
      'Exantema (frecuente con mononucleosis o alopurinol).',
      'Diarrea y colitis por C. difficile.',
      'Convulsiones con dosis altas e insuficiencia renal.',
      'Nefritis intersticial (rara).'
    ],
    interacciones: [
      'Aminoglucósidos: no mezclar en la misma bolsa (se inactivan).',
      'Metotrexato: más toxicidad.',
      'Alopurinol: más exantema.'
    ],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: dosis frecuentes.'],
      ['Vida media', 'Alrededor de 1 h; eliminación renal.'],
      ['Vía oral', 'La ampicilina oral se absorbe mal: usar amoxicilina.'],
      ['Difusión', 'Buena en LCR con meninges inflamadas, bilis, orina y pulmón.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Gobemicina (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 2 g × 3 IV; alta 2 g × 4 IV; meningitis 2 g × 6 IV.',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Uso de la vía subcutánea en cuidados paliativos (monografía n.º 4, SECPAL).'
    ],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Dosis por tramo renal (la ficha técnica da intervalos amplios).']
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
        cuando: 'Alternativa con función renal normal: cada 6 h en 30 min. Cada 8 h en 30 min puede bastar en ITU complicada, infección intraabdominal y pie diabético, salvo resistencia a cefalosporinas de 3.ª generación.',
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
    notaDosis: 'Perfusión extendida: primera dosis en 30 min y las siguientes en 3–4 h. Si la vía es compartida y no admite 4 h, perfundir en 30 min (cada 6 h con función renal normal).',
    especiales: [
      ['Obesidad', 'Dosis alta en perfusión extendida.']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma (por ejemplo a amoxicilina-clavulánico o quinolona).',
    presentacion: 'Vial 4 g/0,5 g y 2 g/0,25 g (polvo para solución para perfusión).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'No mezclar en la misma vía con aminoglucósidos (los inactiva).',
    administracion: 'Perfusión IV en 30 min o perfusión extendida en 3–4 h con bomba.',
    cubre: ['Estreptococos', 'Enterococcus faecalis', 'S. aureus sensible a meticilina', 'Enterobacterias sin BLEE ni AmpC', 'Pseudomonas aeruginosa', 'Anaerobios, incluido B. fragilis'],
    variable: ['Enterobacterias con BLEE (no fiable en bacteriemia)'],
    noCubre: ['SARM', 'Enterococcus faecium', 'Enterobacterias con AmpC de riesgo alto (Enterobacter, K. aerogenes, C. freundii): no fiable', 'Carbapenemasas y Stenotrophomonas', 'Atípicos'],
    espectroNota: 'Serratia, Morganella y Providencia (AmpC de riesgo bajo): válida si es sensible en el antibiograma. En las de riesgo alto, evitarla en infección invasiva aunque salga sensible: puede aparecer resistencia durante el tratamiento.',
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
    fuentes: ['Ficha técnica de Tazocel (CIMA, AEMPS), apartados 4.2, 4.4, 4.5 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar (4 g + 0,5 g) × 4 IV en 30 min o × 3 IV en 4 h; alta (4 g + 0,5 g) × 4 IV en 3 h.', 'IDSA 2024 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (AmpC).', 'EUCAST Expert Rules v3.2, Enterobacterales (AmpC).'],
    pendiente: ['Dosis habitual: cada 8 h en perfusión de 4 h frente a cada 6 h en 30 min.', 'Obesidad: dosis alta en perfusión extendida.']
  },
  {
    id: 'cloxacilina',
    nombre: 'Cloxacilina',
    marca: 'Orbenin y EFG',
    vias: 'IV, VO',
    familia: 'Penicilinas',
    grupo: 'Penicilina antiestafilocócica',
    eucast: 'Cloxacilina',
    clave: ['Tiempo-dependiente', 'VO: absorción escasa', 'Embarazo: puede usarse'],
    actua: 'Penicilina resistente a la penicilinasa del estafilococo: bloquea la síntesis de la pared bacteriana.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección de piel o partes blandas por S. aureus sensible a meticilina.',
        por: {
          n: ['1 g cada 6 h, en 100 ml SF 0,9 % en 30 min', 'Cloxacilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          hd: ['1 g cada 6 h; sin ajuste ni dosis extra', 'Cloxacilina 1 g en 100 ml SF 0,9 % IV en 30 min cada 6 h.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Bacteriemia, endocarditis, osteomielitis, artritis séptica o meningitis por S. aureus sensible a meticilina.',
        por: {
          n: ['2 g cada 4 h, en 100 ml SF 0,9 % en 30 min', 'Cloxacilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 4 h.'],
          hd: ['2 g cada 4 h; sin ajuste ni dosis extra', 'Cloxacilina 2 g en 100 ml SF 0,9 % IV en 30 min cada 4 h.']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Solo infección leve de piel; en ayunas.',
        por: {
          n: ['500 mg–1 g cada 6 h, 1 h antes o 2 h después de comer']
        }
      }
    ],
    notaDosis: 'Sin ajuste renal. Cada 4 h es incómodo en planta: si no se puede cumplir, valorar cefazolina 2 g cada 8 h.',
    especiales: [
      ['Insuficiencia hepática grave', 'Eliminación sobre todo hepática: vigilar y valorar cefazolina.'],
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'La absorción oral es escasa: para pasar a VO, mejor cefadroxilo o cefalexina, o según antibiograma (cotrimoxazol, clindamicina, levofloxacino con rifampicina).',
    presentacion: 'Vial IV 500 mg y 1 g. Cápsulas 500 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 100 ml.',
    administracion: 'Perfusión IV en 30–60 min. Admite IV directa lenta en 3–4 min. Muy flebítica: rotar la vía.',
    cubre: ['S. aureus sensible a meticilina', 'Estafilococo coagulasa negativo sensible a meticilina'],
    variable: ['Estreptococos (menos activa que penicilina)'],
    noCubre: ['SARM', 'Enterococcus', 'Listeria', 'Gramnegativos', 'Anaerobios'],
    espectroNota: 'En infección mixta con estreptococo y S. aureus sirve sola; en celulitis no purulenta basta con cefazolina o amoxicilina.',
    contra: 'Alergia a penicilinas.',
    adversos: ['Flebitis (frecuente).', 'Hepatitis colestásica, a veces tardía.', 'Nefritis intersticial.', 'Neutropenia en tratamientos de más de 2 semanas: hemograma semanal.', 'Diarrea y colitis por C. difficile.'],
    interacciones: ['Acenocumarol o warfarina: puede bajar el INR; controlarlo.', 'Metotrexato: menor eliminación y más toxicidad.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: con vida media tan corta, 4–6 dosis al día.'],
      ['Vida media', 'Alrededor de 30 min; eliminación hepática y renal.'],
      ['Vía oral', 'Absorción 40–50 %, menor con comida.'],
      ['Difusión', 'Buena en hueso, sinovial, pleura y piel. En LCR solo con meninges inflamadas y dosis alta.'],
      ['Respuesta esperable', 'En bacteriemia, hemocultivos negativos en 48–72 h; si siguen positivos, buscar endocarditis, absceso o catéter.']
    ],
    fuentes: ['Ficha técnica de Orbenin (CIMA, AEMPS), apartados 4.2, 4.4 y 4.8.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 1 g × 4 IV o 0,5 g × 4 VO; meningitis 2 g × 6 IV.'],
    pendiente: ['Dosis alta: 2 g cada 4 h (también 12 g en perfusión continua de 24 h).', 'Dosis habitual 1 g cada 6 h.']
  },
  {
    id: 'penicilinag',
    nombre: 'Penicilina G',
    marca: 'Bencilpenicilina sódica EFG',
    vias: 'IV',
    familia: 'Penicilinas',
    grupo: 'Bencilpenicilina',
    eucast: 'Bencilpenicilina',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Penicilina natural: bloquea la síntesis de la pared bacteriana. Muy activa frente a estreptococo y Treponema.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '10–50', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Dosis en millones de unidades (MUI); 1 MUI = 0,6 g.',
        por: {
          n: [
            '2 MUI cada 6 h, en 100 ml SF 0,9 % en 30 min',
            'Penicilina G 2 MUI en 100 ml SF 0,9 % IV en 30 min cada 6 h.'
          ],
          m: ['2 MUI cada 8 h', 'Penicilina G 2 MUI en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          g: ['1 MUI cada 8 h', 'Penicilina G 1 MUI en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          hd: [
            '1 MUI cada 8 h; una dosis al acabar la sesión',
            'Penicilina G 1 MUI en 100 ml SF 0,9 % IV en 30 min cada 8 h (una tras la hemodiálisis).'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Endocarditis estreptocócica, meningitis, neurosífilis, infección grave: 18–24 MUI al día con función renal normal.',
        por: {
          n: [
            '4 MUI cada 4 h, en 100 ml SF 0,9 % en 30 min',
            'Penicilina G 4 MUI en 100 ml SF 0,9 % IV en 30 min cada 4 h.'
          ],
          m: ['3 MUI cada 4 h (75 %)', 'Penicilina G 3 MUI en 100 ml SF 0,9 % IV en 30 min cada 4 h.'],
          g: [
            '2 MUI cada 6 h (máximo 10 MUI al día)',
            'Penicilina G 2 MUI en 100 ml SF 0,9 % IV en 30 min cada 6 h.',
            'aviso'
          ],
          hd: [
            '2 MUI cada 6 h; una dosis al acabar la sesión',
            'Penicilina G 2 MUI en 100 ml SF 0,9 % IV en 30 min cada 6 h (una tras la hemodiálisis).',
            'aviso'
          ]
        }
      }
    ],
    notaDosis: 'Con dosis altas e insuficiencia renal, riesgo de convulsiones. La sal potásica aporta 1,7 mEq de K por MUI: vigilar potasio.',
    especiales: [
      ['Sífilis precoz', 'Otro preparado: penicilina G benzatina 2,4 MUI IM en dosis única.'],
      [
        'Sífilis o neurosífilis',
        'Primera dosis: avisar de la reacción de Jarisch-Herxheimer (fiebre, mal estado en las primeras horas).'
      ]
    ],
    pasoVO: 'Amoxicilina 1 g cada 8 h si el foco lo permite (no en endocarditis ni meningitis).',
    presentacion: 'Vial 1, 2 y 5 MUI (sal sódica o potásica).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir en 100 ml. Usar en 12 h; también en perfusión continua de 24 h.',
    administracion: 'Perfusión IV en 30–60 min, o perfusión continua (dosis diaria en 24 h).',
    cubre: ['Estreptococos (S. pyogenes, S. agalactiae, viridans)', 'Neumococo sensible a penicilina', 'N. meningitidis', 'Treponema pallidum', 'Clostridium (salvo C. difficile), Actinomyces', 'Leptospira, Pasteurella', 'Enterococcus faecalis (casi siempre sensible; confirmar en el antibiograma)'],
    noCubre: ['S. aureus (productor de penicilinasa en >90 %)', 'Enterobacterias y Pseudomonas', 'H. influenzae y M. catarrhalis', 'B. fragilis', 'Atípicos'],
    espectroNota: 'De elección en sífilis, estreptococo con CIM baja y actinomicosis.',
    contra: 'Alergia a penicilinas.',
    adversos: [
      'Reacciones alérgicas, incluida anafilaxia.',
      'Convulsiones con dosis altas e insuficiencia renal.',
      'Hiperpotasemia (sal potásica) o sobrecarga de sodio (sal sódica).',
      'Reacción de Jarisch-Herxheimer en sífilis.'
    ],
    interacciones: ['Probenecid: sube sus niveles (se usa a propósito en neurosífilis).', 'Metotrexato: más toxicidad.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: dosis cada 4 h o perfusión continua.'],
      ['Vida media', '30–40 min; eliminación renal.'],
      ['Vía oral', 'Se destruye en el estómago; la oral es la penicilina V.'],
      ['Difusión', 'Buena en LCR solo con meninges inflamadas y dosis alta.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de bencilpenicilina sódica (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 0,6 g (1 MUI) × 4 IV; alta 1,2 g (2 MUI) × 6 IV; meningitis 2,4 g (4 MUI) × 6 IV.'
    ],
    pendiente: [
      'Dosis habitual: 2 MUI cada 6 h (la tabla de dosis da 1 MUI cada 6 h).',
      'Dosis por tramo renal.',
      'Presentación (sódica o potásica) disponible.'
    ]
  },
  {
    id: 'penicilinav',
    nombre: 'Penicilina V',
    marca: 'Fenoximetilpenicilina EFG',
    vias: 'VO',
    familia: 'Penicilinas',
    grupo: 'Penicilina oral',
    eucast: 'Fenoximetilpenicilina',
    clave: ['Tiempo-dependiente', 'Solo VO', 'Embarazo: puede usarse'],
    actua: 'Penicilina natural resistente al ácido gástrico: bloquea la síntesis de la pared bacteriana.',
    tramos: [
      { id: 'n', etq: '≥10', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        cuando: 'Faringoamigdalitis estreptocócica: 10 días. Profilaxis tras esplenectomía o fiebre reumática: 250 mg cada 12 h.',
        por: {
          n: ['500 mg (800.000 UI) cada 6–8 h, 1 h antes de comer'],
          g: ['500 mg cada 12 h'],
          hd: ['500 mg cada 12 h; una dosis tras la sesión']
        }
      }
    ],
    notaDosis: 'En ayunas: la comida baja su absorción.',
    especiales: [],
    pasoVO: 'Es oral. En infección grave no basta: amoxicilina oral.',
    presentacion: 'Sobres y comprimidos (dosis en mg o en UI según la presentación).',
    diluyentes: [],
    administracion: 'Oral, 1 h antes o 2 h después de comer.',
    cubre: ['S. pyogenes y otros estreptococos', 'Neumococo sensible a penicilina', 'Anaerobios de la boca'],
    noCubre: ['S. aureus', 'H. influenzae y M. catarrhalis', 'Enterobacterias', 'Atípicos'],
    contra: 'Alergia a penicilinas.',
    adversos: ['Náuseas y diarrea.', 'Exantema y reacciones alérgicas.'],
    interacciones: ['Metotrexato: más toxicidad.', 'Neomicina oral: baja su absorción.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3–4 dosis al día.'],
      ['Vida media', '30–60 min; eliminación renal.'],
      ['Vía oral', 'Absorción 60 % en ayunas.'],
      ['Difusión', 'Buena en amígdala y tejidos blandos. No para infección grave.'],
      ['Respuesta esperable', 'En faringoamigdalitis, mejoría en 24–48 h; completar 10 días.']
    ],
    fuentes: [
      'Ficha técnica de fenoximetilpenicilina (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,5–2 g × 3–4 VO.'
    ],
    pendiente: ['Marca y presentación disponible en España.']
  },
  {
    id: 'cefalexina',
    nombre: 'Cefalexina',
    marca: 'Kefloridina y EFG',
    vias: 'VO',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina oral de 1.ª generación',
    eucast: 'Cefalexina',
    clave: ['Tiempo-dependiente', 'Solo VO', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina oral de 1.ª generación: bloquea la síntesis de la pared bacteriana. Buena para estafilococo y estreptococo.',
    tramos: [
      { id: 'n', etq: '≥30', min: 30 },
      { id: 'm', etq: '15–29', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        por: {
          n: ['500 mg cada 6–8 h'],
          m: ['500 mg cada 12 h'],
          g: ['500 mg cada 24 h'],
          hd: ['500 mg cada 24 h, después de la sesión']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'VO',
        cuando: 'Paso a VO tras cefazolina en infección de piel, hueso o articulación por S. aureus sensible.',
        por: {
          n: ['1 g cada 6–8 h'],
          m: ['1 g cada 12 h'],
          g: ['500 mg cada 12 h', '', 'aviso'],
          hd: ['500 mg cada 12 h; una dosis tras la sesión', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Se puede tomar con o sin comida.',
    especiales: [],
    pasoVO: 'Es oral. Sirve como paso a VO tras cefazolina o cloxacilina.',
    presentacion: 'Cápsulas 500 mg. Suspensión.',
    diluyentes: [],
    administracion: 'Oral, con o sin comida.',
    cubre: ['S. aureus sensible a meticilina', 'Estreptococos'],
    variable: ['E. coli, Klebsiella y P. mirabilis (si son sensibles; ITU baja)'],
    noCubre: ['SARM', 'Enterococcus', 'H. influenzae', 'Pseudomonas', 'Anaerobios', 'Enterobacterias con BLEE o AmpC'],
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y náuseas.', 'Exantema.', 'Colitis por C. difficile.'],
    interacciones: ['Metformina: puede subir su nivel.', 'Probenecid: sube la cefalexina.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3–4 dosis al día.'],
      ['Vida media', 'Alrededor de 1 h; eliminación renal.'],
      ['Vía oral', 'Absorción >90 %.'],
      ['Difusión', 'Buena en piel, hueso, sinovial y orina. No pasa al LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de cefalexina (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,25–1 g × 2–3 VO.'
    ],
    pendiente: ['Dosis alta 1 g cada 6–8 h en infección osteoarticular.']
  },
  {
    id: 'cefazolina',
    nombre: 'Cefazolina',
    marca: 'EFG',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 1.ª generación',
    eucast: 'Cefazolina',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 1.ª generación: bloquea la síntesis de la pared bacteriana; muy activa frente a estafilococo sensible a meticilina.',
    tramos: [
      { id: 'n', etq: '≥55', min: 55 },
      { id: 'm', etq: '35–54', min: 35 },
      { id: 'l', etq: '11–34', min: 11 },
      { id: 'g', etq: '≤10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Profilaxis quirúrgica: 2 g en los 60 min previos a la incisión (3 g con ≥120 kg).',
        por: {
          n: ['1 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefazolina 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['1 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefazolina 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          l: ['Primera dosis 1 g; después 500 mg cada 12 h', 'Cefazolina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h (primera dosis 1 g).'],
          g: ['Primera dosis 1 g; después 500 mg cada 24 h', 'Cefazolina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h (primera dosis 1 g).'],
          hd: ['1 g cada 24 h, después de la sesión los días de diálisis', 'Cefazolina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Bacteriemia o endocarditis por S. aureus sensible a meticilina, osteomielitis, infección grave o sensibilidad «I».',
        por: {
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefazolina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefazolina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          l: ['Primera dosis 2 g; después 1 g cada 12 h', 'Cefazolina 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h (primera dosis 2 g).'],
          g: ['Primera dosis 2 g; después 1 g cada 24 h', 'Cefazolina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (primera dosis 2 g).'],
          hd: ['2 g después de cada sesión (3 g si hay 3 días hasta la siguiente)', 'Cefazolina 2 g en 100 ml SF 0,9 % IV en 30 min tras cada hemodiálisis (3 g antes del intervalo de 3 días).']
        }
      }
    ],
    notaDosis: 'En bacteriemia por S. aureus sensible a meticilina es tan eficaz como cloxacilina y se tolera mejor.',
    especiales: [
      ['Obesidad', 'Tratamiento: dosis alta. Profilaxis quirúrgica: 3 g con ≥120 kg.'],
      ['Profilaxis quirúrgica', 'Repetir la dosis cada 4 h de cirugía o si el sangrado supera 1.500 ml.']
    ],
    pasoVO: 'Cefalexina 500 mg–1 g cada 6–8 h si el foco y el germen lo permiten (no en bacteriemia ni endocarditis sin valorar).',
    presentacion: 'Vial 1 g y 2 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30 min. 1 g admite IV directa lenta en 3–5 min.',
    cubre: ['S. aureus y estafilococo coagulasa negativo sensibles a meticilina', 'Estreptococos (S. pyogenes, S. agalactiae)'],
    variable: ['E. coli, Klebsiella y P. mirabilis comunitarios (si son sensibles)'],
    noCubre: ['Enterococcus', 'SARM', 'Listeria', 'Pseudomonas', 'Enterobacterias con BLEE o AmpC', 'Anaerobios (B. fragilis)', 'H. influenzae (poco fiable)', 'Atípicos'],
    espectroNota: 'No pasa al LCR: no sirve en meningitis ni absceso cerebral.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Exantema y reacciones alérgicas.', 'Diarrea y colitis por C. difficile.', 'Flebitis en el punto de infusión.', 'Neutropenia y trombopenia en tratamientos largos.', 'Convulsiones con dosis altas en insuficiencia renal.'],
    interacciones: ['Acenocumarol o warfarina: puede subir el INR; controlarlo.', 'Probenecid: sube los niveles de cefazolina.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: repartir en 3 dosis al día.'],
      ['Vida media', 'Alrededor de 2 h; eliminación renal casi completa.'],
      ['Vía oral', 'No existe; el equivalente oral es cefalexina o cefadroxilo.'],
      ['Difusión', 'Buena en piel, hueso, sinovial, bilis y orina. No pasa al LCR.'],
      ['Respuesta esperable', 'En bacteriemia por S. aureus, hemocultivos negativos en 48–72 h; si siguen positivos, buscar foco (endocarditis, absceso, catéter).']
    ],
    fuentes: ['Ficha técnica de cefazolina (CIMA, AEMPS), apartados 4.2 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 1 g × 3 IV; alta 2 g × 3 IV; S. aureus solo dosis alta.', 'Profilaxis quirúrgica: recomendaciones conjuntas ASHP/IDSA/SIS/SHEA 2013.'],
    pendiente: ['Hemodiálisis: 1 g cada 24 h (habitual) y 2 g tras cada sesión, 3 g antes del intervalo largo (alta).', 'Paso a VO con cefalexina.']
  },
  {
    id: 'cefuroxima',
    nombre: 'Cefuroxima',
    marca: 'Zinnat y EFG (oral: cefuroxima axetilo)',
    vias: 'IV, VO',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 2.ª generación',
    eucast: 'Cefuroxima',
    clave: ['Tiempo-dependiente', 'VO: absorción moderada', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 2.ª generación: bloquea la síntesis de la pared bacteriana; estable frente a la betalactamasa de H. influenzae.',
    tramos: [
      { id: 'n', etq: '≥30', min: 30 },
      { id: 'm', etq: '20–29', min: 20 },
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
          n: ['750 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['750 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          l: ['750 mg cada 12 h', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['750 mg cada 24 h', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['750 mg cada 24 h y otros 750 mg al acabar cada sesión', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Infección grave, S. aureus o sensibilidad «I».',
        por: {
          n: ['1,5 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefuroxima 1,5 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['1,5 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefuroxima 1,5 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          l: ['750 mg cada 12 h (máximo en este tramo)', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h.', 'aviso'],
          g: ['750 mg cada 24 h (máximo en este tramo)', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h.', 'aviso'],
          hd: ['750 mg cada 24 h y otros 750 mg al acabar cada sesión', 'Cefuroxima 750 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis.', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Con función renal normal: 500 mg cada 12 h en neumonía, pielonefritis o si se busca dosis alta.',
        por: {
          n: ['250–500 mg cada 12 h, con comida'],
          m: ['250–500 mg cada 24 h'],
          l: ['250–500 mg cada 24 h'],
          g: ['250–500 mg cada 48 h'],
          hd: ['250–500 mg cada 24 h y otra dosis al acabar cada sesión']
        }
      }
    ],
    notaDosis: 'Por vía oral se absorbe la mitad o menos: no equivale a la dosis IV. Tomar siempre con comida.',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'Cefuroxima axetilo 500 mg cada 12 h con comida, si el germen es sensible y hay estabilidad clínica.',
    presentacion: 'Vial IV 750 mg y 1,5 g. Comprimidos 250 y 500 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30 min. Admite IV directa lenta en 3–5 min. Comprimidos enteros, después de comer.',
    cubre: ['Estreptococos y neumococo sensible a penicilina', 'S. aureus sensible a meticilina', 'H. influenzae y M. catarrhalis, también productores de betalactamasa', 'E. coli, Klebsiella y P. mirabilis sensibles (comunitarios)', 'Borrelia (enfermedad de Lyme)'],
    noCubre: ['Enterococcus', 'Listeria', 'Pseudomonas', 'SARM', 'Enterobacterias con BLEE o AmpC', 'Anaerobios (B. fragilis)', 'Atípicos'],
    espectroNota: 'Neumococo con sensibilidad disminuida a penicilina: peor que ceftriaxona.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Exantema y reacciones alérgicas.', 'Eosinofilia y elevación transitoria de transaminasas.', 'Neutropenia en tratamientos largos.'],
    interacciones: ['Antiácidos, anti-H2 e IBP: bajan la absorción del comprimido; tomarlo con comida.', 'Acenocumarol o warfarina: puede subir el INR.', 'Probenecid: sube los niveles.', 'Anticonceptivos orales: pueden perder eficacia.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: IV en 3 dosis al día.'],
      ['Vida media', '1–1,5 h; eliminación renal.'],
      ['Vía oral', 'Absorción 35–50 %, mejor con comida. Suficiente en ITU baja, faringitis, sinusitis y Lyme; justa en infección grave.'],
      ['Difusión', 'Buena en pulmón, oído, senos, orina, hueso y piel. LCR solo con meninges inflamadas; no es de elección en meningitis.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, revisar foco, germen y antibiograma.']
    ],
    fuentes: ['Fichas técnicas de Zinnat IV y comprimidos (CIMA, AEMPS), apartado 4.2.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: IV estándar 0,75 g × 3, alta 1,5 g × 3; oral 0,25 g × 2, alta 0,5 g × 2.'],
    pendiente: ['Hemodiálisis, vía oral: la ficha técnica da una sola dosis al acabar cada sesión, sin la dosis diaria.', 'Tramos renales combinados: IV ajusta por debajo de 20 y oral por debajo de 30.', 'Dosis alta con ClCr <20: no pasar de 750 mg.']
  },
  {
    id: 'cefoxitina',
    nombre: 'Cefoxitina',
    marca: 'EFG',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefamicina (cefalosporina de 2.ª generación)',
    eucast: null,
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Cefamicina: bloquea la síntesis de la pared bacteriana; resiste muchas betalactamasas y cubre anaerobios.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '30–50', min: 30 },
      { id: 'l', etq: '10–29', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Profilaxis quirúrgica colorrectal o ginecológica: 2 g antes de la incisión; repetir cada 2 h de cirugía.',
        por: {
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefoxitina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['2 g cada 12 h', 'Cefoxitina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          l: ['1 g cada 12 h', 'Cefoxitina 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['1 g cada 24 h', 'Cefoxitina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['1 g cada 24 h y 1–2 g al acabar cada sesión', 'Cefoxitina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h y tras cada hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Infección grave o intraabdominal complicada.',
        por: {
          n: ['2 g cada 6 h, en 100 ml SF 0,9 % en 30 min (máximo 12 g al día)', 'Cefoxitina 2 g en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          m: ['2 g cada 8 h', 'Cefoxitina 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          l: ['2 g cada 12 h', 'Cefoxitina 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['1 g cada 12 h', 'Cefoxitina 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          hd: ['1 g cada 24 h y 2 g al acabar cada sesión', 'Cefoxitina 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h y 2 g tras cada hemodiálisis.']
        }
      }
    ],
    notaDosis: 'Vida media muy corta: no alargar el intervalo con función renal normal.',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'Sin equivalente oral: según foco y antibiograma (amoxicilina-clavulánico, o quinolona con metronidazol).',
    presentacion: 'Vial 1 g y 2 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30 min. Admite IV directa lenta en 3–5 min.',
    cubre: ['Anaerobios de la boca', 'E. coli, Klebsiella y P. mirabilis', 'N. gonorrhoeae', 'Micobacterias de crecimiento rápido (M. abscessus)'],
    variable: ['B. fragilis (resistencia creciente)', 'Enterobacterias con BLEE (poca experiencia en infección grave)', 'S. aureus sensible a meticilina y estreptococos (menos activa que cefazolina)', 'H. influenzae'],
    noCubre: ['Enterococcus', 'SARM', 'Listeria', 'Pseudomonas y Acinetobacter', 'Enterobacterias con AmpC (Enterobacter, K. aerogenes, C. freundii, Serratia)', 'Atípicos'],
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Flebitis en el punto de infusión.', 'Diarrea y colitis por C. difficile.', 'Exantema y eosinofilia.', 'Falsa elevación de creatinina con el método de Jaffé.'],
    interacciones: ['Probenecid: sube los niveles.', 'Aminoglucósidos: más nefrotoxicidad; no mezclar en la misma bolsa.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: con vida media tan corta, 3–4 dosis al día.'],
      ['Vida media', 'Menos de 1 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en peritoneo, pelvis, bilis, piel y orina. No es útil en meningitis.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, buscar colección no drenada.']
    ],
    fuentes: ['Ficha técnica de cefoxitina (CIMA, AEMPS), apartado 4.2.', 'Sin dosis estándar en la tabla de dosis EUCAST (en el laboratorio se usa para detectar SARM).', 'Profilaxis quirúrgica: recomendaciones conjuntas ASHP/IDSA/SIS/SHEA 2013.'],
    pendiente: ['Comercialización actual en España y presentaciones.', 'Dosis habitual 2 g cada 8 h y tramos renales (tomados de la ficha técnica estadounidense; comprobar con la española).']
  },
  {
    id: 'ceftriaxona',
    nombre: 'Ceftriaxona',
    marca: 'EFG',
    vias: 'IV, IM, SC',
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
    subcutanea: { pauta: '1 g en 50–100 ml SF 0,9 % en 15–30 min; 2 g en 100 ml en 30 min. Cada 24 h.', nota: 'La mejor opción por esta vía: una dosis al día y mucha experiencia en ancianos. Si duele, reconstituir con lidocaína 1 % (entonces, nunca IV).' },
    cubre: ['Neumococo, también con sensibilidad disminuida a penicilina', 'Estreptococos', 'H. influenzae y M. catarrhalis', 'N. meningitidis y N. gonorrhoeae', 'Enterobacterias sin BLEE ni AmpC'],
    variable: ['S. aureus sensible a meticilina (mejor cloxacilina o cefazolina; si se usa, dosis alta)', 'Anaerobios de la boca (cobertura incompleta: no basta sola)'],
    noCubre: ['Enterococcus (resistencia natural)', 'Listeria', 'Pseudomonas', 'SARM', 'Anaerobios (B. fragilis)', 'Atípicos', 'Enterobacterias con BLEE o con AmpC de riesgo alto (Enterobacter, K. aerogenes, C. freundii)'],
    espectroNota: 'Serratia, Morganella y Providencia (AmpC de riesgo bajo): válida si es sensible en el antibiograma. En las de riesgo alto, evitarla en infección invasiva aunque salga sensible: puede aparecer resistencia durante el tratamiento.',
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
    fuentes: ['Ficha técnica de ceftriaxona (CIMA, AEMPS), apartados 4.2, 4.3, 4.4 y 6.2.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 2 g × 1 IV; alta 2 g × 2 IV o 4 g × 1 IV.', 'IDSA 2024 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (AmpC).', 'EUCAST Expert Rules v3.2, Enterobacterales (AmpC).',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Roubaud-Baudron C et al. Tolerance of subcutaneously administered antibiotics. Age Ageing 2017;46(1):151–5.',
      'Uso de la vía subcutánea en cuidados paliativos (monografía n.º 4, SECPAL).'],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Dosis habitual: 2 g frente a 1 g cada 24 h.', 'Obesidad: 2 g cada 12 h con más de 120 kg.']
  },
  {
    id: 'cefotaxima',
    nombre: 'Cefotaxima',
    marca: 'Claforan y EFG',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 3.ª generación',
    eucast: 'Cefotaxima',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 3.ª generación: bloquea la síntesis de la pared bacteriana. Espectro como ceftriaxona, con vida media corta.',
    tramos: [
      { id: 'n', etq: '>20', min: 20, estricto: true },
      { id: 'g', etq: '≤20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['1 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefotaxima 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          g: ['Primera dosis 1 g; después 500 mg cada 8 h (mitad de dosis)', 'Cefotaxima 500 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 1 g).'],
          hd: ['1 g cada 24 h, después de la sesión los días de diálisis', 'Cefotaxima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Neumonía grave, S. aureus o sensibilidad «I». Meningitis con función renal normal: 2 g cada 6 h (máximo 12 g al día).',
        por: {
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Cefotaxima 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          g: ['Primera dosis 2 g; después 1 g cada 8 h (mitad de dosis)', 'Cefotaxima 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 2 g).'],
          hd: ['2 g cada 24 h, después de la sesión los días de diálisis', 'Cefotaxima 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Alternativa a ceftriaxona cuando hay que dar calcio IV por la misma vía o hay barro biliar.',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.'],
      ['Insuficiencia hepática', 'Su metabolito activo se forma en el hígado; sin ajuste salvo insuficiencia hepática y renal graves a la vez.']
    ],
    pasoVO: 'Sin equivalente oral directo: elegir según foco y antibiograma (amoxicilina-clavulánico, cefixima, cefuroxima o quinolona).',
    presentacion: 'Vial 1 g y 2 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 20–60 min. Admite IV directa lenta en 3–5 min (más rápida puede dar arritmias).',
    cubre: ['Neumococo, también con sensibilidad disminuida a penicilina', 'Estreptococos', 'H. influenzae y M. catarrhalis', 'N. meningitidis y N. gonorrhoeae', 'Enterobacterias sin BLEE ni AmpC'],
    variable: ['S. aureus sensible a meticilina (mejor cloxacilina o cefazolina; si se usa, dosis alta)', 'Anaerobios de la boca (cobertura incompleta: no basta sola)'],
    noCubre: ['Enterococcus', 'Listeria', 'Pseudomonas', 'SARM', 'Anaerobios (B. fragilis)', 'Atípicos', 'Enterobacterias con BLEE o con AmpC de riesgo alto (Enterobacter, K. aerogenes, C. freundii)'],
    espectroNota: 'Serratia, Morganella y Providencia (AmpC de riesgo bajo): válida si es sensible en el antibiograma. En las de riesgo alto, evitarla en infección invasiva aunque salga sensible: puede aparecer resistencia durante el tratamiento.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Exantema y reacciones alérgicas.', 'Arritmias si se inyecta en menos de 1 min por vía central.', 'Encefalopatía y convulsiones con dosis altas en insuficiencia renal.', 'Neutropenia en tratamientos largos.'],
    interacciones: ['Aminoglucósidos: más nefrotoxicidad; no mezclar en la misma bolsa.', 'Probenecid: sube los niveles.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: con vida media corta, 3–4 dosis al día.'],
      ['Vida media', 'Alrededor de 1 h (metabolito activo, 1,5 h).'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en LCR con meninges inflamadas, pulmón, orina y hueso. Menos biliar que ceftriaxona.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de cefotaxima (CIMA, AEMPS), apartados 4.2 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 1 g × 3 IV; alta 2 g × 3 IV; meningitis 2 g × 4 IV.', 'IDSA 2024 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (AmpC).', 'EUCAST Expert Rules v3.2, Enterobacterales (AmpC).'],
    pendiente: ['La ficha técnica reduce a la mitad con ClCr <10; aquí, desde ≤20.', 'Hemodiálisis: 1–2 g cada 24 h tras la sesión.']
  },
  {
    id: 'ceftazidima',
    nombre: 'Ceftazidima',
    marca: 'Fortam y EFG',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 3.ª generación antipseudomónica',
    eucast: 'Ceftazidima',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 3.ª generación activa frente a Pseudomonas: bloquea la síntesis de la pared bacteriana. Floja frente a grampositivos.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '31–50', min: 31 },
      { id: 'l', etq: '16–30', min: 16 },
      { id: 'k', etq: '6–15', min: 6 },
      { id: 'g', etq: '<6', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['1 g cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['1 g cada 12 h', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          l: ['1 g cada 24 h', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          k: ['Primera dosis 1 g; después 500 mg cada 24 h', 'Ceftazidima 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h (primera dosis 1 g).'],
          g: ['Primera dosis 1 g; después 500 mg cada 48 h', 'Ceftazidima 500 mg en 100 ml SF 0,9 % IV en 30 min cada 48 h (primera dosis 1 g).'],
          hd: ['Primera dosis 1 g; después 1 g al acabar cada sesión', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min tras cada hemodiálisis.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, neutropenia febril, neumonía nosocomial, infección grave o sensibilidad «I».',
        por: {
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min (o en perfusión extendida de 3 h)', 'Ceftazidima 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['2 g cada 12 h', 'Ceftazidima 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          l: ['2 g cada 24 h', 'Ceftazidima 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          k: ['Primera dosis 2 g; después 1 g cada 24 h', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (primera dosis 2 g).'],
          g: ['Primera dosis 2 g; después 1 g cada 48 h', 'Ceftazidima 1 g en 100 ml SF 0,9 % IV en 30 min cada 48 h (primera dosis 2 g).'],
          hd: ['Primera dosis 2 g; después 1–2 g al acabar cada sesión', 'Ceftazidima 2 g en 100 ml SF 0,9 % IV en 30 min tras cada hemodiálisis.']
        }
      }
    ],
    notaDosis: 'En Pseudomonas grave con función renal normal, perfusión extendida: 2 g en 3 h cada 8 h (primera dosis en 30 min).',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'Sin equivalente oral: en Pseudomonas sensible, ciprofloxacino 750 mg cada 12 h.',
    presentacion: 'Vial 1 g y 2 g (polvo; libera CO₂ al reconstituir).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección, esperar a que salga el gas y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30 min. Admite IV directa lenta en 3–5 min.',
    cubre: ['Pseudomonas aeruginosa', 'Enterobacterias sin BLEE ni AmpC', 'H. influenzae y M. catarrhalis', 'N. meningitidis', 'Burkholderia pseudomallei'],
    variable: ['Acinetobacter (solo si es sensible en el antibiograma)'],
    noCubre: ['S. aureus (actividad pobre)', 'Neumococo y estreptococos (poco fiable)', 'Enterococcus', 'Listeria', 'Anaerobios', 'Enterobacterias con BLEE o con AmpC de riesgo alto (Enterobacter, K. aerogenes, C. freundii)', 'Atípicos'],
    espectroNota: 'En neumonía comunitaria o infección de piel no sirve sola: cubre mal neumococo y S. aureus. Serratia, Morganella y Providencia (AmpC de riesgo bajo): válida si es sensible en el antibiograma. En las de riesgo alto, evitarla en infección invasiva aunque salga sensible: puede aparecer resistencia durante el tratamiento.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico. Alergia a aztreonam: comparten cadena lateral (reacción cruzada).',
    adversos: ['Diarrea y colitis por C. difficile.', 'Encefalopatía, mioclonías y convulsiones si no se ajusta a la función renal.', 'Flebitis y exantema.', 'Selecciona enterobacterias con AmpC o BLEE.'],
    interacciones: ['Aminoglucósidos: más nefrotoxicidad; no mezclar en la misma bolsa.', 'Cloranfenicol: antagonismo; evitar juntos.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3 dosis al día; en Pseudomonas, perfusión extendida.'],
      ['Vida media', 'Alrededor de 2 h; eliminación renal casi completa.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en LCR con meninges inflamadas, pulmón, orina, hueso y peritoneo.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; en neutropenia febril, la fiebre puede tardar 3–5 días en ceder.']
    ],
    fuentes: ['Ficha técnica de Fortam (CIMA, AEMPS), apartados 4.2, 4.3 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 1 g × 3 IV; alta 2 g × 3 IV o 1 g × 6 IV.', 'IDSA 2024 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (AmpC).', 'EUCAST Expert Rules v3.2, Enterobacterales (AmpC).'],
    pendiente: ['Dosis alta con insuficiencia renal: 2 g por dosis con el intervalo de la ficha técnica.', 'Hemodiálisis dosis alta: 1–2 g tras cada sesión.']
  },
  {
    id: 'cefixima',
    nombre: 'Cefixima',
    marca: 'Denvar y EFG',
    vias: 'VO',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina oral de 3.ª generación',
    eucast: 'Cefixima',
    clave: ['Tiempo-dependiente', 'Solo VO', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina oral de 3.ª generación: bloquea la síntesis de la pared bacteriana. Útil frente a enterobacterias sensibles; floja frente a S. aureus.',
    tramos: [
      { id: 'n', etq: '≥20', min: 20 },
      { id: 'g', etq: '<20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        por: {
          n: ['400 mg cada 24 h o 200 mg cada 12 h'],
          g: ['200 mg cada 24 h'],
          hd: ['200 mg cada 24 h, después de la sesión los días de diálisis']
        }
      }
    ],
    notaDosis: 'Se puede tomar con o sin comida.',
    especiales: [
      ['Gonococia no complicada', 'Solo si no se puede usar ceftriaxona: 800 mg en dosis única y prueba de curación.']
    ],
    pasoVO: 'Es oral. Sirve como paso a VO tras ceftriaxona o cefotaxima en ITU o pielonefritis por enterobacteria sensible.',
    presentacion: 'Cápsulas 200 mg y 400 mg; suspensión 100 mg/5 ml.',
    diluyentes: [],
    administracion: 'Oral, con o sin comida.',
    cubre: ['E. coli, Klebsiella y P. mirabilis sensibles', 'H. influenzae y M. catarrhalis', 'S. pyogenes', 'N. gonorrhoeae'],
    variable: ['Neumococo y otros estreptococos (poco fiable)'],
    noCubre: ['S. aureus', 'Enterococcus', 'Listeria', 'Pseudomonas', 'Anaerobios', 'Enterobacterias con BLEE o AmpC', 'Atípicos'],
    espectroNota: 'No usar en infección de piel ni en neumonía si puede haber S. aureus.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea (frecuente) y colitis por C. difficile.', 'Dolor abdominal y náuseas.', 'Exantema.'],
    interacciones: ['Acenocumarol o warfarina: puede subir el INR.', 'Nifedipino: sube la absorción de cefixima (sin relevancia práctica).'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM; la vida media larga permite una dosis al día.'],
      ['Vida media', '3–4 h; eliminación renal y biliar.'],
      ['Vía oral', 'Absorción 40–50 %; concentración en orina alta.'],
      ['Difusión', 'Buena en orina y vía respiratoria alta. No para meningitis ni infección grave.'],
      ['Respuesta esperable', 'En ITU, mejoría en 48–72 h; si no, revisar urocultivo.']
    ],
    fuentes: ['Ficha técnica de cefixima (CIMA, AEMPS), apartado 4.2.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,2–0,4 g × 2 VO; gonococia 0,4 g VO dosis única.', 'Gonococia: CDC Sexually Transmitted Infections Treatment Guidelines 2021 (800 mg dosis única si no hay ceftriaxona).'],
    pendiente: ['Gonococia: 800 mg dosis única (ficha técnica y tabla de dosis dicen 400 mg).', 'Dosis habitual: 400 mg cada 24 h frente a 200–400 mg cada 12 h.']
  },
  {
    id: 'cefditoreno',
    nombre: 'Cefditoreno',
    marca: 'Spectracef, Meiact y EFG',
    vias: 'VO',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina oral de 3.ª generación',
    eucast: null,
    clave: ['Tiempo-dependiente', 'Solo VO', 'Embarazo: evitar'],
    actua: 'Cefalosporina oral de 3.ª generación: bloquea la síntesis de la pared bacteriana. Muy activa frente a neumococo y H. influenzae.',
    tramos: [
      { id: 'n', etq: '≥50', min: 50 },
      { id: 'm', etq: '30–49', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        por: {
          n: ['200 mg cada 12 h, con comida'],
          m: ['200 mg cada 12 h (máximo en este tramo)'],
          g: ['200 mg cada 24 h'],
          hd: ['Sin datos en hemodiálisis: mejor otro antibiótico', '', 'aviso']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'VO',
        cuando: 'Neumonía comunitaria o reagudización de EPOC.',
        por: {
          n: ['400 mg cada 12 h, con comida'],
          m: ['200 mg cada 12 h (máximo en este tramo)', '', 'aviso'],
          g: ['200 mg cada 24 h (máximo en este tramo)', '', 'aviso'],
          hd: ['Sin datos en hemodiálisis: mejor otro antibiótico', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Tratamientos cortos (5–10 días): en tratamientos largos baja la carnitina.',
    especiales: [],
    pasoVO: 'Es oral. Puede servir como paso a VO tras ceftriaxona en infección respiratoria por neumococo o H. influenzae.',
    presentacion: 'Comprimidos 200 mg y 400 mg.',
    diluyentes: [],
    administracion: 'Oral, con comida (se absorbe mejor).',
    cubre: ['Neumococo, también con sensibilidad disminuida a penicilina', 'S. pyogenes', 'H. influenzae y M. catarrhalis, también productores de betalactamasa', 'S. aureus sensible a meticilina'],
    variable: ['Enterobacterias (no usar en ITU)'],
    noCubre: ['Atípicos (Legionella, Mycoplasma, Chlamydophila)', 'Pseudomonas', 'Enterococcus', 'SARM', 'Enterobacterias con BLEE o AmpC', 'Anaerobios'],
    espectroNota: 'Pensado para infección respiratoria; poca eliminación urinaria, no usar en ITU.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico. Déficit de carnitina. Alergia a la proteína de la leche (lleva caseinato).',
    adversos: ['Diarrea y náuseas.', 'Colitis por C. difficile.', 'Descenso de carnitina en tratamientos largos.', 'Exantema.'],
    interacciones: ['Antiácidos, anti-H2 e IBP: bajan la absorción; separar o elegir otro.', 'Probenecid: sube los niveles.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 2 dosis al día.'],
      ['Vida media', 'Alrededor de 1,5 h; la poca parte que se absorbe se elimina por el riñón.'],
      ['Vía oral', 'Absorción baja (15–20 %), mejor con comida grasa.'],
      ['Difusión', 'Buena en vía respiratoria, amígdala y piel. Escasa en orina activa.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, pensar en atípicos o complicación.']
    ],
    fuentes: ['Ficha técnica de Spectracef (CIMA, AEMPS), apartados 4.2, 4.3 y 4.6.', 'Sin dosis en la tabla de dosis EUCAST.'],
    pendiente: ['Hemodiálisis: la ficha técnica no da pauta.', 'Embarazo: la ficha recomienda evitarlo.']
  },
  {
    id: 'cefepima',
    nombre: 'Cefepima',
    marca: 'Maxipime y EFG',
    vias: 'IV, SC',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina de 4.ª generación',
    eucast: 'Cefepima',
    clave: ['Tiempo-dependiente', 'Sin vía oral', 'Embarazo: puede usarse'],
    actua: 'Cefalosporina de 4.ª generación: bloquea la síntesis de la pared bacteriana; activa frente a Pseudomonas y enterobacterias con AmpC.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '30–50', min: 30 },
      { id: 'l', etq: '11–29', min: 11 },
      { id: 'g', etq: '≤10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['2 g cada 12 h, en 100 ml SF 0,9 % en 30 min', 'Cefepima 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          m: ['2 g cada 24 h', 'Cefepima 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          l: ['1 g cada 24 h', 'Cefepima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['500 mg cada 24 h', 'Cefepima 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['1 g el primer día; después 500 mg cada 24 h, tras la sesión los días de diálisis', 'Cefepima 500 mg en 100 ml SF 0,9 % IV en 30 min cada 24 h (primer día 1 g; tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, neutropenia febril, neumonía nosocomial, S. aureus o sensibilidad «I».',
        por: {
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 30 min (o en perfusión extendida de 3–4 h)', 'Cefepima 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          m: ['2 g cada 12 h', 'Cefepima 2 g en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          l: ['2 g cada 24 h', 'Cefepima 2 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['1 g cada 24 h', 'Cefepima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['1 g cada 24 h, tras la sesión los días de diálisis', 'Cefepima 1 g en 100 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Ajustar siempre a la función renal: la acumulación da encefalopatía y estatus no convulsivo, sobre todo en ancianos.',
    especiales: [
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'Sin equivalente oral: según antibiograma (ciprofloxacino en Pseudomonas o enterobacteria sensible).',
    presentacion: 'Vial 1 g y 2 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con agua para inyección y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30 min. Admite IV directa lenta en 3–5 min.',
    subcutanea: { pauta: '1 g en 50 ml SF 0,9 % en 30 min.', nota: 'Poca experiencia. Con 2 g por dosis hay aún menos datos.' },
    cubre: ['Pseudomonas aeruginosa', 'Enterobacterias, también con AmpC (Enterobacter, K. aerogenes, C. freundii, Serratia, Morganella)', 'Neumococo y estreptococos', 'S. aureus sensible a meticilina', 'H. influenzae y M. catarrhalis', 'N. meningitidis'],
    variable: ['Acinetobacter (solo si es sensible en el antibiograma; rara vez si resiste a carbapenémicos)'],
    noCubre: ['Enterococcus', 'Listeria', 'SARM', 'Anaerobios (B. fragilis)', 'Enterobacterias con BLEE (poco fiable) o carbapenemasa', 'Atípicos'],
    espectroNota: 'De elección en infección invasiva por enterobacterias con AmpC de riesgo alto (Enterobacter, K. aerogenes, C. freundii), a dosis alta, si es sensible y no hay BLEE.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Neurotoxicidad: confusión, mioclonías, estatus no convulsivo; más con insuficiencia renal.', 'Diarrea y colitis por C. difficile.', 'Exantema y flebitis.', 'Coombs positivo; neutropenia en tratamientos largos.'],
    interacciones: ['Aminoglucósidos y diuréticos de asa: más nefrotoxicidad.', 'Metronidazol, vancomicina, aminoglucósidos: no mezclar en la misma bolsa.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: en Pseudomonas, 3 dosis al día o perfusión extendida.'],
      ['Vida media', 'Alrededor de 2 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en LCR con meninges inflamadas, pulmón, orina, bilis y peritoneo.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h. Confusión o mioclonías nuevas: pensar en toxicidad antes que en fracaso.']
    ],
    fuentes: ['Ficha técnica de cefepima (CIMA, AEMPS), apartados 4.2 y 4.4.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 1 g × 3 IV o 2 g × 2 IV; alta 2 g × 3 IV.', 'IDSA 2024 Guidance on the Treatment of Antimicrobial-Resistant Gram-Negative Infections (AmpC).', 'EUCAST Expert Rules v3.2, Enterobacterales (AmpC).',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Uso de la vía subcutánea en cuidados paliativos (monografía n.º 4, SECPAL).'],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Dosis habitual: 2 g cada 12 h (también vale 1 g cada 8 h).', 'Hemodiálisis: 500 mg cada 24 h (habitual) y 1 g cada 24 h (alta).']
  },
  {
    id: 'ceftarolina',
    nombre: 'Ceftarolina',
    marca: 'Zinforo',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina activa frente a SARM',
    eucast: 'Ceftarolina',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Cefalosporina con afinidad por la PBP2a: bloquea la síntesis de la pared bacteriana, también en SARM.',
    usoRestringido: 'Uso restringido: infección de piel o neumonía comunitaria con SARM o sin otra opción. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '31–50', min: 30, estricto: true },
      { id: 'l', etq: '15–30', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['600 mg cada 12 h, en 250 ml SF 0,9 % en 60 min', 'Ceftarolina 600 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          m: ['400 mg cada 12 h', 'Ceftarolina 400 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          l: ['300 mg cada 12 h', 'Ceftarolina 300 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          g: ['200 mg cada 12 h', 'Ceftarolina 200 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          hd: ['200 mg cada 12 h; los días de diálisis, después de la sesión', 'Ceftarolina 200 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Infección de piel complicada por S. aureus con CIM de ceftarolina 2–4 mg/l, o infección grave por SARM.',
        por: {
          n: ['600 mg cada 8 h, en 250 ml SF 0,9 % en 2 h', 'Ceftarolina 600 mg en 250 ml SF 0,9 % IV en 2 h cada 8 h.'],
          m: ['400 mg cada 8 h, en 2 h', 'Ceftarolina 400 mg en 250 ml SF 0,9 % IV en 2 h cada 8 h.'],
          l: ['300 mg cada 8 h, en 2 h', 'Ceftarolina 300 mg en 250 ml SF 0,9 % IV en 2 h cada 8 h.'],
          g: ['200 mg cada 8 h, en 2 h', 'Ceftarolina 200 mg en 250 ml SF 0,9 % IV en 2 h cada 8 h.'],
          hd: ['200 mg cada 8 h, en 2 h; tras la sesión los días de diálisis', 'Ceftarolina 200 mg en 250 ml SF 0,9 % IV en 2 h cada 8 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Con el vial de 600 mg se preparan también 400, 300 y 200 mg (concentración 30 mg/ml tras reconstituir).',
    especiales: [],
    pasoVO: 'Sin equivalente oral: en SARM, según antibiograma (linezolid, cotrimoxazol, doxiciclina o clindamicina).',
    presentacion: 'Vial 600 mg (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 20 ml de agua para inyección y diluir en 250 ml (50–100 ml si hay que restringir volumen).',
    administracion: 'Perfusión IV en 60 min (5–60 min admitidos) en la dosis habitual; en 2 h en la dosis alta.',
    cubre: ['S. aureus, también resistente a meticilina (SARM)', 'Estafilococo coagulasa negativo', 'Neumococo, también resistente a penicilina y ceftriaxona', 'Estreptococos', 'H. influenzae y M. catarrhalis', 'Enterobacterias sin BLEE ni AmpC'],
    noCubre: ['Pseudomonas y Acinetobacter', 'Enterobacterias con BLEE, AmpC o carbapenemasa', 'Anaerobios (B. fragilis)', 'Enterococcus faecium', 'Atípicos'],
    espectroNota: 'E. faecalis: actividad escasa, no usar sola.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Coombs positivo (frecuente), anemia hemolítica rara.', 'Neutropenia y agranulocitosis en tratamientos de más de 2 semanas: hemograma semanal.', 'Exantema, diarrea y colitis por C. difficile.', 'Encefalopatía con dosis no ajustadas.'],
    interacciones: ['Sin interacciones relevantes conocidas.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 2–3 dosis al día.'],
      ['Vida media', 'Alrededor de 2,5 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en piel y pulmón. Poca experiencia en hueso, endocardio y LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de Zinforo (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 0,6 g × 2 IV en 1 h; alta 0,6 g × 3 IV en 2 h.'],
    pendiente: ['Volumen de dilución: 250 ml (la ficha técnica admite 50–250 ml).', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'cazavi',
    nombre: 'Ceftazidima-avibactam',
    marca: 'Zavicefta',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina con inhibidor de betalactamasa',
    eucast: 'Ceftazidima-avibactam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Ceftazidima con avibactam, que inhibe BLEE, AmpC y carbapenemasas KPC y OXA-48 (no las metalobetalactamasas).',
    usoRestringido: 'Uso restringido: enterobacterias con carbapenemasa KPC u OXA-48, o Pseudomonas resistente, con antibiograma. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '31–50', min: 31 },
      { id: 'l', etq: '16–30', min: 16 },
      { id: 'k', etq: '6–15', min: 6 },
      { id: 'g', etq: '<6', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['2 g/0,5 g cada 8 h, en 100 ml SF 0,9 % en 2 h', 'Ceftazidima-avibactam 2 g/0,5 g en 100 ml SF 0,9 % IV en 2 h cada 8 h.'],
          m: ['1 g/0,25 g cada 8 h, en 2 h', 'Ceftazidima-avibactam 1 g/0,25 g en 100 ml SF 0,9 % IV en 2 h cada 8 h.'],
          l: ['0,75 g/0,1875 g cada 12 h, en 2 h', 'Ceftazidima-avibactam 0,75 g/0,1875 g en 100 ml SF 0,9 % IV en 2 h cada 12 h.'],
          k: ['0,75 g/0,1875 g cada 24 h, en 2 h', 'Ceftazidima-avibactam 0,75 g/0,1875 g en 100 ml SF 0,9 % IV en 2 h cada 24 h.'],
          g: ['0,75 g/0,1875 g cada 48 h, en 2 h', 'Ceftazidima-avibactam 0,75 g/0,1875 g en 100 ml SF 0,9 % IV en 2 h cada 48 h.'],
          hd: ['0,75 g/0,1875 g cada 48 h; los días de diálisis, después de la sesión', 'Ceftazidima-avibactam 0,75 g/0,1875 g en 100 ml SF 0,9 % IV en 2 h cada 48 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'La función renal cambia rápido en el paciente grave: revisar el tramo cada día. En metalobetalactamasa (NDM, VIM), asociar aztreonam.',
    especiales: [
      ['Infección intraabdominal', 'Añadir metronidazol (no cubre anaerobios).']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma en cuanto sea posible.',
    presentacion: 'Vial 2 g/0,5 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 10 ml de agua para inyección y diluir en 100 ml. Para dosis menores, retirar el volumen que corresponda (vial reconstituido de 12 ml).',
    administracion: 'Perfusión IV en 2 h.',
    cubre: ['Enterobacterias con BLEE o AmpC', 'Enterobacterias con carbapenemasa KPC u OXA-48', 'Pseudomonas aeruginosa, también muchas resistentes a carbapenémicos'],
    noCubre: ['Metalobetalactamasas (NDM, VIM, IMP)', 'Acinetobacter', 'Grampositivos', 'Anaerobios'],
    espectroNota: 'Pedir siempre antibiograma: hay resistencias durante el tratamiento.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Coombs positivo; diarrea y colitis por C. difficile.', 'Encefalopatía y convulsiones si no se ajusta a la función renal.', 'Exantema y elevación de transaminasas.'],
    interacciones: ['Probenecid: no recomendado (sube el avibactam).'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: perfusión de 2 h cada 8 h.'],
      ['Vida media', 'Alrededor de 2 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón, orina y peritoneo. Datos escasos en LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, controlar foco y repetir cultivos con antibiograma.']
    ],
    fuentes: ['Ficha técnica de Zavicefta (CIMA, AEMPS), apartados 4.2 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: (2 g + 0,5 g) × 3 IV en 2 h.'],
    pendiente: ['Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'ceftotazo',
    nombre: 'Ceftolozano-tazobactam',
    marca: 'Zerbaxa',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina con inhibidor de betalactamasa',
    eucast: 'Ceftolozano-tazobactam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Cefalosporina muy activa frente a Pseudomonas, con tazobactam frente a BLEE. No resiste carbapenemasas.',
    usoRestringido: 'Uso restringido: Pseudomonas resistente a otros betalactámicos o BLEE sin otra opción, con antibiograma. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '30–50', min: 30 },
      { id: 'l', etq: '15–29', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'ITU complicada, pielonefritis e infección intraabdominal (con metronidazol).',
        por: {
          n: ['1 g/0,5 g cada 8 h, en 100 ml SF 0,9 % en 1 h', 'Ceftolozano-tazobactam 1 g/0,5 g en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          m: ['500 mg/250 mg cada 8 h', 'Ceftolozano-tazobactam 500 mg/250 mg en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          l: ['250 mg/125 mg cada 8 h', 'Ceftolozano-tazobactam 250 mg/125 mg en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          g: ['Sin datos sin diálisis: usar la pauta de hemodiálisis', '', 'aviso'],
          hd: ['Primera dosis 500 mg/250 mg; después 100 mg/50 mg cada 8 h; tras la sesión los días de diálisis', 'Ceftolozano-tazobactam 100 mg/50 mg en 100 ml SF 0,9 % IV en 1 h cada 8 h (primera dosis 500 mg/250 mg; tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Neumonía nosocomial, también asociada a ventilación mecánica.',
        por: {
          n: ['2 g/1 g cada 8 h, en 100 ml SF 0,9 % en 1 h', 'Ceftolozano-tazobactam 2 g/1 g en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          m: ['1 g/0,5 g cada 8 h', 'Ceftolozano-tazobactam 1 g/0,5 g en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          l: ['500 mg/250 mg cada 8 h', 'Ceftolozano-tazobactam 500 mg/250 mg en 100 ml SF 0,9 % IV en 1 h cada 8 h.'],
          g: ['Sin datos sin diálisis: usar la pauta de hemodiálisis', '', 'aviso'],
          hd: ['Primera dosis 1,5 g/0,75 g; después 300 mg/150 mg cada 8 h; tras la sesión los días de diálisis', 'Ceftolozano-tazobactam 300 mg/150 mg en 100 ml SF 0,9 % IV en 1 h cada 8 h (primera dosis 1,5 g/0,75 g; tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'En Pseudomonas multirresistente algunos centros usan perfusión extendida de 3–4 h.',
    especiales: [
      ['Infección intraabdominal', 'Añadir metronidazol (no cubre bien anaerobios).']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma en cuanto sea posible.',
    presentacion: 'Vial 1 g/0,5 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 10 ml de agua para inyección o SF y diluir en 100 ml. Para dosis menores, retirar el volumen que corresponda (vial reconstituido de 11,4 ml).',
    administracion: 'Perfusión IV en 1 h.',
    cubre: ['Pseudomonas aeruginosa, también multirresistente sin carbapenemasa', 'Enterobacterias con BLEE'],
    variable: ['Estreptococos (algunos)', 'Enterobacterias con AmpC desreprimida (seguir el antibiograma)'],
    noCubre: ['Carbapenemasas (KPC, OXA-48, metalobetalactamasas)', 'Acinetobacter y Stenotrophomonas', 'S. aureus y Enterococcus', 'Anaerobios (B. fragilis)'],
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Náuseas, diarrea y colitis por C. difficile.', 'Cefalea, insomnio.', 'Coombs positivo; elevación de transaminasas.'],
    interacciones: ['Sin interacciones relevantes conocidas.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3 dosis al día.'],
      ['Vida media', 'Alrededor de 2,5–3 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón (líquido epitelial) con la dosis alta, orina y peritoneo.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, controlar foco y repetir cultivos.']
    ],
    fuentes: ['Ficha técnica de Zerbaxa (CIMA, AEMPS), apartados 4.2 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: intraabdominal o ITU (1 g + 0,5 g) × 3 IV en 1 h; neumonía nosocomial (2 g + 1 g) × 3 IV en 1 h.'],
    pendiente: ['ClCr <15 sin diálisis: la ficha técnica no da pauta.', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'cefiderocol',
    nombre: 'Cefiderocol',
    marca: 'Fetcroja',
    vias: 'IV',
    familia: 'Cefalosporinas',
    grupo: 'Cefalosporina sideróforo',
    eucast: 'Cefiderocol',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Cefalosporina que entra en la bacteria unida al hierro y resiste casi todas las carbapenemasas, también metalobetalactamasas.',
    usoRestringido: 'Uso restringido: gramnegativos resistentes a carbapenémicos con pocas alternativas, con antibiograma. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'a', etq: '≥120', min: 120 },
      { id: 'n', etq: '60–119', min: 60 },
      { id: 'm', etq: '30–59', min: 30 },
      { id: 'l', etq: '15–29', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          a: ['2 g cada 6 h, en 100 ml SF 0,9 % en 3 h (hiperfiltración)', 'Cefiderocol 2 g en 100 ml SF 0,9 % IV en 3 h cada 6 h.'],
          n: ['2 g cada 8 h, en 100 ml SF 0,9 % en 3 h', 'Cefiderocol 2 g en 100 ml SF 0,9 % IV en 3 h cada 8 h.'],
          m: ['1,5 g cada 8 h, en 3 h', 'Cefiderocol 1,5 g en 100 ml SF 0,9 % IV en 3 h cada 8 h.'],
          l: ['1 g cada 8 h, en 3 h', 'Cefiderocol 1 g en 100 ml SF 0,9 % IV en 3 h cada 8 h.'],
          g: ['750 mg cada 12 h, en 3 h', 'Cefiderocol 750 mg en 100 ml SF 0,9 % IV en 3 h cada 12 h.'],
          hd: ['750 mg cada 12 h; los días de diálisis, una dosis justo después de la sesión', 'Cefiderocol 750 mg en 100 ml SF 0,9 % IV en 3 h cada 12 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Con ClCr ≥120 (paciente joven, grave o con hiperfiltración), 2 g cada 6 h. Revisar el tramo a menudo en el paciente grave.',
    especiales: [],
    pasoVO: 'Sin equivalente oral.',
    presentacion: 'Vial 1 g (polvo). Conservar en nevera y protegido de la luz.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir cada vial con 10 ml de SF o SG 5 % (11,2 ml, 89 mg/ml) y diluir en 100 ml. Proteger de la luz.',
    administracion: 'Perfusión IV en 3 h.',
    cubre: ['Enterobacterias con BLEE, AmpC o carbapenemasa (KPC, OXA-48, NDM, VIM)', 'Pseudomonas aeruginosa multirresistente', 'Acinetobacter baumannii', 'Stenotrophomonas maltophilia'],
    variable: ['H. influenzae (poca experiencia)'],
    noCubre: ['Grampositivos', 'Anaerobios'],
    espectroNota: 'En Acinetobacter resistente a carbapenémicos hubo más mortalidad en un ensayo: valorar combinación y consultar.',
    contra: 'Alergia a cefalosporinas o reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Elevación de transaminasas.', 'Exantema; flebitis.', 'Falso positivo en tiras de orina (proteínas, cetonas, sangre).'],
    interacciones: ['Sin interacciones relevantes conocidas.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: perfusión de 3 h.'],
      ['Vida media', 'Alrededor de 2–3 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón, orina y tejidos blandos. Datos escasos en LCR y hueso.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, controlar foco y repetir cultivos con antibiograma.']
    ],
    fuentes: ['Ficha técnica de Fetcroja (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 2 g × 3 IV en 3 h.', 'Ensayo CREDIBLE-CR (Lancet Infect Dis 2021).'],
    pendiente: ['Uso restringido: adaptar al circuito del hospital.']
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
    cubre: ['Enterobacterias, incluidas con BLEE y AmpC', 'Pseudomonas aeruginosa', 'Anaerobios', 'Estreptococos y S. aureus sensible a meticilina'],
    variable: ['Acinetobacter (según el antibiograma)', 'E. faecalis (actividad escasa)'],
    noCubre: ['SARM', 'Enterococcus faecium', 'Stenotrophomonas maltophilia', 'Enterobacterias productoras de carbapenemasa (KPC, OXA-48, metalobetalactamasas)', 'Atípicos y C. difficile'],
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
    id: 'imipenem',
    nombre: 'Imipenem-cilastatina',
    marca: 'Tienam y EFG',
    vias: 'IV',
    familia: 'Carbapenémicos',
    grupo: 'Carbapenémico',
    eucast: 'Imipenem',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Carbapenémico: bloquea la síntesis de la pared bacteriana. La cilastatina evita que el riñón lo destruya.',
    tramos: [
      { id: 'n', etq: '≥90', min: 90 },
      { id: 'm', etq: '60–89', min: 60 },
      { id: 'l', etq: '30–59', min: 30 },
      { id: 'k', etq: '15–29', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['500 mg cada 6 h, en 100 ml SF 0,9 % en 30 min', 'Imipenem-cilastatina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          m: ['400 mg cada 6 h', 'Imipenem-cilastatina 400 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          l: ['300 mg cada 6 h', 'Imipenem-cilastatina 300 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          k: ['200 mg cada 6 h', 'Imipenem-cilastatina 200 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          g: ['No usar salvo que vaya a empezar hemodiálisis en 48 h', '', 'aviso'],
          hd: ['200 mg cada 6 h; los días de diálisis, una dosis al acabar la sesión', 'Imipenem-cilastatina 200 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h (una tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, neumonía nosocomial, neutropenia febril, infección grave o sensibilidad «I».',
        por: {
          n: ['1 g cada 6 h, en 250 ml SF 0,9 % en 60 min', 'Imipenem-cilastatina 1 g en 250 ml SF 0,9 % IV en 60 min cada 6 h.'],
          m: ['750 mg cada 8 h, en 60 min', 'Imipenem-cilastatina 750 mg en 250 ml SF 0,9 % IV en 60 min cada 8 h.'],
          l: ['500 mg cada 6 h', 'Imipenem-cilastatina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 6 h.'],
          k: ['500 mg cada 12 h', 'Imipenem-cilastatina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['No usar salvo que vaya a empezar hemodiálisis en 48 h', '', 'aviso'],
          hd: ['500 mg cada 12 h; los días de diálisis, una dosis al acabar la sesión', 'Imipenem-cilastatina 500 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h (una tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Más convulsiones que meropenem, sobre todo con insuficiencia renal, ancianos o lesión cerebral: en esos casos, mejor meropenem. Dosis expresadas como imipenem.',
    especiales: [
      ['Lesión del SNC o epilepsia', 'Preferir meropenem.'],
      ['Obesidad', 'Usar la dosis alta.']
    ],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma.',
    presentacion: 'Vial 500 mg/500 mg (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir cada 500 mg en 100 ml. Usar en 4 h a temperatura ambiente.',
    administracion: 'Perfusión IV: ≤500 mg en 20–30 min; >500 mg en 40–60 min. Si da náuseas, enlentecer.',
    cubre: ['Enterobacterias, también con BLEE o AmpC', 'Pseudomonas aeruginosa (algo menos que meropenem)', 'Anaerobios, incluido B. fragilis', 'Estreptococos, neumococo, S. aureus sensible a meticilina', 'E. faecalis (mejor que meropenem)', 'Nocardia y micobacterias de crecimiento rápido'],
    variable: ['Acinetobacter (según el antibiograma)'],
    noCubre: ['SARM', 'E. faecium', 'Stenotrophomonas', 'Enterobacterias con carbapenemasa', 'Atípicos'],
    espectroNota: 'Proteus, Morganella y Providencia: CIM más altas que con meropenem.',
    contra: 'Alergia a carbapenémicos. Reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Convulsiones y mioclonías.', 'Náuseas y vómitos si se pasa rápido.', 'Diarrea y colitis por C. difficile.', 'Exantema y elevación de transaminasas.'],
    interacciones: ['Ácido valproico: sus niveles caen en 24 h y puede convulsionar; no juntar, cambiar el antiepiléptico.', 'Ganciclovir: convulsiones; evitar juntos.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3–4 dosis al día.'],
      ['Vida media', 'Alrededor de 1 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón, peritoneo, orina, hueso y LCR con meninges inflamadas (no se usa en meningitis por las convulsiones).'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; desescalar en cuanto haya antibiograma.']
    ],
    fuentes: ['Ficha técnica de Tienam (CIMA, AEMPS), apartados 4.2, 4.4 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 0,5 g × 4 IV en 30 min; alta 1 g × 4 IV en 30 min.'],
    pendiente: ['Tramos renales y dosis por tramo de la ficha técnica actual (≥90, 60–89, 30–59, 15–29).', 'Hemodiálisis.']
  },
  {
    id: 'ertapenem',
    nombre: 'Ertapenem',
    marca: 'Invanz y EFG',
    vias: 'IV, SC',
    familia: 'Carbapenémicos',
    grupo: 'Carbapenémico sin actividad antipseudomónica',
    eucast: 'Ertapenem',
    clave: ['Una dosis al día', 'Sin vía oral', 'Embarazo: puede usarse'],
    actua: 'Carbapenémico: bloquea la síntesis de la pared bacteriana. Vida media larga; no cubre Pseudomonas.',
    tramos: [
      { id: 'n', etq: '>30', min: 30, estricto: true },
      { id: 'g', etq: '≤30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['1 g cada 24 h, en 50 ml SF 0,9 % en 30 min', 'Ertapenem 1 g en 50 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['500 mg cada 24 h', 'Ertapenem 500 mg en 50 ml SF 0,9 % IV en 30 min cada 24 h.'],
          hd: ['500 mg cada 24 h, después de la sesión (si se dio en las 6 h previas, 150 mg extra al acabar)', 'Ertapenem 500 mg en 50 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Obesidad mórbida o paciente grave (fuera de ficha técnica).',
        por: {
          n: ['1 g cada 12 h', 'Ertapenem 1 g en 50 ml SF 0,9 % IV en 30 min cada 12 h.'],
          g: ['500 mg cada 24 h (máximo en este tramo)', 'Ertapenem 500 mg en 50 ml SF 0,9 % IV en 30 min cada 24 h.', 'aviso'],
          hd: ['500 mg cada 24 h, después de la sesión', 'Ertapenem 500 mg en 50 ml SF 0,9 % IV en 30 min cada 24 h (tras la hemodiálisis).', 'aviso']
        }
      }
    ],
    notaDosis: 'Útil para acabar el tratamiento de BLEE en domicilio u hospitalización a domicilio. Con albúmina baja hay más fármaco libre y se elimina antes.',
    especiales: [
      ['Hipoalbuminemia grave o paciente crítico', 'Niveles más bajos: valorar otro carbapenémico.']
    ],
    pasoVO: 'Sin equivalente oral: según antibiograma (en BLEE, fosfomicina, cotrimoxazol o quinolona si son sensibles).',
    presentacion: 'Vial 1 g (polvo).',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'Solo SF: en SG 5 % no es estable. Reconstituir con 10 ml y diluir en 50 ml. Usar en 6 h.',
    administracion: 'Perfusión IV en 30 min. Admite IM (con lidocaína).',
    subcutanea: { pauta: '1 g en 50 ml SF 0,9 % en 30 min, cada 24 h.', nota: 'Buena opción en infección por BLEE sin vía venosa: absorción alrededor del 90 % y buena tolerancia.' },
    cubre: ['Enterobacterias, también con BLEE o AmpC', 'Anaerobios, incluido B. fragilis', 'Estreptococos, neumococo y S. aureus sensible a meticilina', 'H. influenzae y M. catarrhalis'],
    noCubre: ['Pseudomonas aeruginosa', 'Acinetobacter', 'Enterococcus', 'SARM', 'Enterobacterias con carbapenemasa', 'Atípicos'],
    espectroNota: 'Ahorra el uso de meropenem cuando no hace falta cubrir Pseudomonas.',
    contra: 'Alergia a carbapenémicos. Reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Diarrea y colitis por C. difficile.', 'Flebitis.', 'Confusión y convulsiones, sobre todo con insuficiencia renal.', 'Exantema y elevación de transaminasas.'],
    interacciones: ['Ácido valproico: sus niveles caen y puede convulsionar; no juntar.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM; la vida media larga permite una dosis al día.'],
      ['Vida media', 'Alrededor de 4 h; muy unido a albúmina; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en peritoneo, piel, pulmón y orina. No es útil en meningitis.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de Invanz (CIMA, AEMPS), apartados 4.2, 4.5 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 1 g × 1 IV en 30 min.',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Roubaud-Baudron C et al. Tolerance of subcutaneously administered antibiotics. Age Ageing 2017;46(1):151–5.',
      'Uso de la vía subcutánea en cuidados paliativos (monografía n.º 4, SECPAL).'],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'ClCr ≤30 y hemodiálisis: la ficha técnica española no recomienda usarlo (sin datos suficientes); los 500 mg al día son de la estadounidense.', 'Dosis alta (1 g cada 12 h, fuera de ficha técnica).']
  },
  {
    id: 'merovabor',
    nombre: 'Meropenem-vaborbactam',
    marca: 'Vaborem',
    vias: 'IV',
    familia: 'Carbapenémicos',
    grupo: 'Carbapenémico con inhibidor de betalactamasa',
    eucast: 'Meropenem-vaborbactam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Meropenem con vaborbactam, que inhibe la carbapenemasa KPC (no OXA-48 ni metalobetalactamasas).',
    usoRestringido: 'Uso restringido: enterobacterias con carbapenemasa KPC, con antibiograma. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '≥40', min: 40 },
      { id: 'm', etq: '20–39', min: 20 },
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
          n: [
            '2 g/2 g cada 8 h, en 250 ml SF 0,9 % en 3 h',
            'Meropenem-vaborbactam 2 g/2 g en 250 ml SF 0,9 % IV en 3 h cada 8 h.'
          ],
          m: [
            '2 g/2 g cada 12 h, en 3 h',
            'Meropenem-vaborbactam 2 g/2 g en 250 ml SF 0,9 % IV en 3 h cada 12 h.'
          ],
          l: [
            '1 g/1 g cada 12 h, en 3 h',
            'Meropenem-vaborbactam 1 g/1 g en 250 ml SF 0,9 % IV en 3 h cada 12 h.'
          ],
          g: [
            '0,5 g/0,5 g cada 12 h, en 3 h',
            'Meropenem-vaborbactam 0,5 g/0,5 g en 250 ml SF 0,9 % IV en 3 h cada 12 h.'
          ],
          hd: [
            '0,5 g/0,5 g cada 12 h; los días de diálisis, una dosis al acabar la sesión',
            'Meropenem-vaborbactam 0,5 g/0,5 g en 250 ml SF 0,9 % IV en 3 h cada 12 h (tras la hemodiálisis).'
          ]
        }
      }
    ],
    notaDosis: 'Revisar el tramo renal cada día en el paciente grave.',
    especiales: [],
    pasoVO: 'Sin equivalente oral: desescalar según antibiograma.',
    presentacion: 'Vial 1 g/1 g (polvo).',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'Reconstituir cada vial con 20 ml de SF y diluir en una bolsa de SF hasta 250 ml. Usar en 4 h a temperatura ambiente.',
    administracion: 'Perfusión IV en 3 h.',
    cubre: ['Enterobacterias con carbapenemasa KPC', 'Enterobacterias con BLEE o AmpC', 'Pseudomonas (como meropenem, sin ganancia)', 'Anaerobios'],
    variable: ['Acinetobacter (solo si es sensible a meropenem)', 'E. faecalis (actividad escasa)'],
    noCubre: ['Carbapenemasas OXA-48 y metalobetalactamasas', 'Acinetobacter y Pseudomonas resistentes a meropenem', 'SARM y E. faecium'],
    contra: 'Alergia a carbapenémicos. Reacción grave (anafilaxia) a otro betalactámico.',
    adversos: ['Cefalea, diarrea, flebitis.', 'Hipopotasemia.', 'Convulsiones (raras).', 'Colitis por C. difficile.'],
    interacciones: ['Ácido valproico: sus niveles caen y puede convulsionar; no juntar.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: perfusión de 3 h.'],
      ['Vida media', 'Alrededor de 2 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Como meropenem: pulmón, orina, peritoneo.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, controlar foco y repetir cultivos.']
    ],
    fuentes: ['Ficha técnica de Vaborem (CIMA, AEMPS), apartados 4.2 y 6.6.'],
    pendiente: ['ClCr 20–39: la ficha técnica da 1 g/1 g cada 8 h; aquí figura 2 g/2 g cada 12 h.', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'aztreonam',
    nombre: 'Aztreonam',
    marca: 'Azactam y EFG',
    vias: 'IV, inhalada',
    familia: 'Monobactámicos',
    grupo: 'Monobactámico',
    eucast: 'Aztreonam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Alergia a penicilina: puede usarse'],
    actua: 'Monobactámico: bloquea la síntesis de la pared de los gramnegativos. Casi sin alergia cruzada con otros betalactámicos (salvo ceftazidima).',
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
          n: [
            '1 g cada 8 h, en 100 ml SF 0,9 % en 30 min',
            'Aztreonam 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'
          ],
          m: [
            'Primera dosis 1 g; después 500 mg cada 8 h',
            'Aztreonam 500 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 1 g).'
          ],
          g: [
            'Primera dosis 1 g; después 250 mg cada 8 h',
            'Aztreonam 250 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 1 g).'
          ],
          hd: [
            'Primera dosis 1 g; después 250 mg cada 8 h y 125 mg extra tras cada sesión',
            'Aztreonam 250 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h y 125 mg tras cada hemodiálisis (primera dosis 1 g).'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, infección grave, sensibilidad «I», o combinado con ceftazidima-avibactam frente a metalobetalactamasa.',
        por: {
          n: [
            '2 g cada 6–8 h, en 100 ml SF 0,9 % en 30 min',
            'Aztreonam 2 g en 100 ml SF 0,9 % IV en 30 min cada 8 h.'
          ],
          m: [
            'Primera dosis 2 g; después 1 g cada 6–8 h',
            'Aztreonam 1 g en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 2 g).'
          ],
          g: [
            'Primera dosis 2 g; después 500 mg cada 6–8 h',
            'Aztreonam 500 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h (primera dosis 2 g).'
          ],
          hd: [
            'Primera dosis 2 g; después 500 mg cada 8 h y 250 mg extra tras cada sesión',
            'Aztreonam 500 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h y 250 mg tras cada hemodiálisis (primera dosis 2 g).'
          ]
        }
      }
    ],
    notaDosis: 'Útil en alergia grave a penicilina con infección por gramnegativos. No cubre grampositivos ni anaerobios: asociar si hace falta.',
    especiales: [
      ['Alergia a ceftazidima', 'Evitar: comparten cadena lateral.'],
      [
        'Inhalada (Pseudomonas en bronquiectasias o fibrosis quística)',
        '75 mg cada 8 h en ciclos de 28 días.'
      ]
    ],
    pasoVO: 'Sin equivalente oral: según antibiograma (ciprofloxacino, cotrimoxazol).',
    presentacion: 'Vial 1 g (polvo). Inhalado 75 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 20–60 min. Admite IV directa lenta en 3–5 min.',
    cubre: [
      'Enterobacterias sin BLEE ni AmpC',
      'Pseudomonas aeruginosa',
      'H. influenzae, N. meningitidis',
      'Estable frente a metalobetalactamasas (no frente a BLEE)'
    ],
    noCubre: ['Grampositivos', 'Anaerobios', 'Acinetobacter', 'Enterobacterias con BLEE, AmpC o KPC'],
    contra: 'Alergia a aztreonam. Alergia grave a ceftazidima.',
    adversos: ['Flebitis y exantema.', 'Diarrea y colitis por C. difficile.', 'Elevación de transaminasas.'],
    interacciones: ['Sin interacciones relevantes conocidas.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: 3–4 dosis al día.'],
      ['Vida media', '1,7 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en pulmón, orina, bilis y LCR con meninges inflamadas.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Azactam (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis.'
    ],
    pendiente: ['Dosis por tramo renal (carga y porcentaje de la ficha técnica).']
  },
  {
    id: 'aztavi',
    nombre: 'Aztreonam-avibactam',
    marca: 'Emblaveo',
    vias: 'IV',
    familia: 'Monobactámicos',
    grupo: 'Monobactámico con inhibidor de betalactamasa',
    eucast: 'Aztreonam-avibactam',
    clave: ['Tiempo-dependiente', 'Solo IV', 'Reservar'],
    actua: 'Aztreonam (estable frente a metalobetalactamasas) con avibactam (frente a BLEE, AmpC, KPC y OXA-48).',
    usoRestringido: 'Uso restringido: gramnegativos con metalobetalactamasa (NDM, VIM) sin otra opción. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '31–50', min: 31 },
      { id: 'l', etq: '16–30', min: 16 },
      { id: 'g', etq: '≤15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Carga en 3 h y después mantenimiento en 3 h.',
        por: {
          n: [
            'Carga 2 g/0,67 g; después 1,5 g/0,5 g cada 6 h',
            'Aztreonam-avibactam 1,5 g/0,5 g en 100 ml SF 0,9 % IV en 3 h cada 6 h (carga 2 g/0,67 g).'
          ],
          m: [
            'Carga 2 g/0,67 g; después 0,75 g/0,25 g cada 6 h',
            'Aztreonam-avibactam 0,75 g/0,25 g en 100 ml SF 0,9 % IV en 3 h cada 6 h (carga 2 g/0,67 g).'
          ],
          l: [
            'Carga 1,35 g/0,45 g; después 0,675 g/0,225 g cada 8 h',
            'Aztreonam-avibactam 0,675 g/0,225 g en 100 ml SF 0,9 % IV en 3 h cada 8 h (carga 1,35 g/0,45 g).'
          ],
          g: [
            'Carga 1 g/0,33 g; después 0,675 g/0,225 g cada 12 h',
            'Aztreonam-avibactam 0,675 g/0,225 g en 100 ml SF 0,9 % IV en 3 h cada 12 h (carga 1 g/0,33 g).'
          ],
          hd: [
            'Carga 1 g/0,33 g; después 0,675 g/0,225 g cada 12 h; los días de diálisis, después de la sesión',
            'Aztreonam-avibactam 0,675 g/0,225 g en 100 ml SF 0,9 % IV en 3 h cada 12 h (carga 1 g/0,33 g; tras la hemodiálisis).'
          ]
        }
      }
    ],
    notaDosis: 'En infección intraabdominal, añadir metronidazol.',
    especiales: [],
    pasoVO: 'Sin equivalente oral.',
    presentacion: 'Vial 1,5 g/0,5 g (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir y diluir en 100 ml; retirar el volumen correspondiente para dosis menores.',
    administracion: 'Perfusión IV en 3 h.',
    cubre: ['Enterobacterias con metalobetalactamasa (NDM, VIM, IMP)', 'Enterobacterias con BLEE, AmpC, KPC u OXA-48', 'Stenotrophomonas maltophilia'],
    variable: ['Pseudomonas aeruginosa (poca ganancia sobre aztreonam)'],
    noCubre: ['Grampositivos', 'Anaerobios', 'Acinetobacter'],
    contra: 'Alergia a aztreonam o avibactam. Alergia grave a ceftazidima.',
    adversos: ['Elevación de transaminasas.', 'Diarrea, anemia.', 'Colitis por C. difficile.'],
    interacciones: ['Probenecid: no recomendado.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM: perfusión de 3 h.'],
      ['Vida media', 'Alrededor de 2–3 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Pulmón, orina y peritoneo.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de Emblaveo (CIMA, AEMPS), apartados 4.2 y 6.6.'],
    pendiente: ['ClCr ≤15 sin hemodiálisis: la ficha técnica indica no usarlo; aquí figura la pauta de hemodiálisis.', 'Dosis por tramo renal y volumen de dilución.', 'Uso restringido: adaptar al circuito del hospital.']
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
          hd: ['Primera dosis 500 mg; después 125 mg cada 24 h; sin dosis extra tras la sesión', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).']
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
          hd: ['Primera dosis 500 mg; después 125 mg cada 24 h; sin dosis extra tras la sesión', 'Levofloxacino 125 mg (25 ml, 5 mg/ml) IV en 15 min cada 24 h (primera dosis 500 mg en 60 min).']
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
    cubre: ['Neumococo', 'H. influenzae y M. catarrhalis', 'Atípicos: Legionella, Mycoplasma, Chlamydophila', 'S. aureus sensible a meticilina'],
    variable: ['Enterobacterias, también con AmpC (resistencia frecuente en E. coli)', 'Pseudomonas aeruginosa (con dosis alta)', 'E. faecalis (actividad escasa)'],
    noCubre: ['SARM (no fiable)', 'Anaerobios', 'Enterococcus faecium', 'Enterobacterias con BLEE (resistencia habitual)'],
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
  },
  {
    id: 'ciprofloxacino',
    nombre: 'Ciprofloxacino',
    marca: 'Baycip y EFG',
    vias: 'IV, VO',
    familia: 'Quinolonas',
    grupo: 'Fluoroquinolona',
    eucast: 'Ciprofloxacino',
    clave: ['Concentración-dependiente', 'VO = IV', 'Embarazo: evitar'],
    actua: 'Fluoroquinolona: bloquea la ADN-girasa y la topoisomerasa IV y frena la replicación bacteriana. Activa frente a Pseudomonas.',
    usoRestringido: 'Efectos adversos graves y duraderos (tendones, nervios, aorta): no usar en infecciones leves si hay alternativa.',
    tramos: [
      { id: 'n', etq: '>60', min: 60, estricto: true },
      { id: 'm', etq: '30–60', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['400 mg cada 12 h en 60 min (bolsa lista para usar)', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 12 h.'],
          m: ['400 mg cada 12 h en 60 min (máximo en este tramo)', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 12 h.'],
          g: ['400 mg cada 24 h en 60 min', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h.'],
          hd: ['400 mg cada 24 h, después de la sesión los días de diálisis', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Pseudomonas, infección grave, osteomielitis o sensibilidad «I».',
        por: {
          n: ['400 mg cada 8 h en 60 min', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 8 h.'],
          m: ['400 mg cada 12 h (máximo en este tramo)', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 12 h.', 'aviso'],
          g: ['400 mg cada 24 h (máximo en este tramo)', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h.', 'aviso'],
          hd: ['400 mg cada 24 h tras la sesión (máximo en este tramo)', 'Ciprofloxacino 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h (tras la hemodiálisis).', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Con función renal normal: 750 mg cada 12 h en Pseudomonas, osteomielitis o dosis alta.',
        por: {
          n: ['500 mg cada 12 h (alta: 750 mg cada 12 h)'],
          m: ['250–500 mg cada 12 h'],
          g: ['250–500 mg cada 24 h'],
          hd: ['250–500 mg cada 24 h, después de la sesión']
        }
      }
    ],
    notaDosis: 'La VO equivale a la IV: pasar a oral en cuanto tolere. 500 mg VO ≈ 400 mg IV; 750 mg VO ≈ 400 mg IV cada 8 h.',
    especiales: [
      ['Ancianos o con corticoides', 'Más tendinopatía y delirio: preferir otra opción si existe.']
    ],
    pasoVO: 'Misma molécula: 500–750 mg cada 12 h, separado de calcio, hierro, magnesio y antiácidos.',
    presentacion: 'Bolsa IV 200 mg/100 ml y 400 mg/200 ml (2 mg/ml). Comprimidos 250, 500 y 750 mg.',
    diluyentes: ['Sin diluir'],
    diluNota: 'Bolsa lista para usar. Proteger de la luz.',
    administracion: 'Perfusión IV en 60 min por vena grande (menos flebitis). VO con agua, separado 2 h antes o 6 h después de calcio, hierro, zinc, magnesio, antiácidos o lácteos.',
    cubre: ['Pseudomonas aeruginosa', 'H. influenzae y M. catarrhalis', 'Salmonella, Shigella, Campylobacter (resistencia creciente)', 'N. meningitidis (profilaxis)'],
    variable: ['Enterobacterias, también con AmpC (resistencia frecuente en E. coli)', 'Atípicos (solo Legionella)'],
    noCubre: ['Neumococo y estreptococos (poco fiable)', 'S. aureus (resistencia rápida)', 'Enterococcus', 'Anaerobios', 'Enterobacterias con BLEE (casi siempre resistentes)'],
    espectroNota: 'No es una quinolona respiratoria: en neumonía comunitaria usar levofloxacino.',
    contra: 'Alergia a quinolonas. Tendinopatía previa con una quinolona. Tizanidina. Embarazo y lactancia (evitar).',
    adversos: ['Tendinitis y rotura tendinosa (Aquiles), también tras acabar.', 'Prolongación del QT y arritmias.', 'Delirio, insomnio, convulsiones; neuropatía periférica.', 'Hipo e hiperglucemia, sobre todo en diabéticos.', 'Aneurisma y disección aórtica.', 'Colitis por C. difficile.'],
    interacciones: ['Tizanidina: contraindicada (hipotensión y sedación).', 'Teofilina, clozapina, olanzapina, ropinirol: suben sus niveles; vigilar o reducir.', 'Calcio, hierro, magnesio, zinc, antiácidos, sevelámero: separar la toma.', 'Fármacos que alargan el QT: evitar o vigilar ECG.', 'Corticoides: más rotura tendinosa.', 'Acenocumarol o warfarina: sube el INR.', 'Sulfonilureas e insulina: hipoglucemia.'],
    farma: [
      ['Objetivo', 'Concentración máxima y área bajo la curva respecto a la CIM: dosis plenas, sin fraccionar.'],
      ['Vida media', '4 h; eliminación renal.'],
      ['Vía oral', 'Absorción 70–80 %: la VO vale lo mismo que la IV si no hay quelantes.'],
      ['Difusión', 'Muy buena en orina, próstata, hueso, intestino y tejidos. Moderada en LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, revisar resistencia (frecuente en E. coli) y foco.']
    ],
    fuentes: ['Ficha técnica de ciprofloxacino (CIMA, AEMPS), apartados 4.2, 4.3, 4.4 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: estándar 0,5 g × 2 VO o 0,4 g × 2 IV; alta 0,75 g × 2 VO o 0,4 g × 3 IV.', 'Nota de seguridad AEMPS 2018 sobre restricciones de uso de quinolonas.'],
    pendiente: ['Dosis alta con ClCr 30–60: no pasar de 400 mg cada 12 h.']
  },
  {
    id: 'moxifloxacino',
    nombre: 'Moxifloxacino',
    marca: 'Actira y EFG',
    vias: 'IV, VO',
    familia: 'Quinolonas',
    grupo: 'Fluoroquinolona respiratoria',
    eucast: 'Moxifloxacino',
    clave: ['Concentración-dependiente', 'VO = IV', 'Embarazo: evitar'],
    actua: 'Fluoroquinolona: bloquea la ADN-girasa y la topoisomerasa IV. Cubre neumococo, atípicos y anaerobios; no Pseudomonas.',
    usoRestringido: 'Efectos adversos graves y duraderos (tendones, nervios, aorta, QT): no usar en infecciones leves si hay alternativa.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: [
            '400 mg cada 24 h en 60 min (bolsa lista para usar)',
            'Moxifloxacino 400 mg (250 ml, 1,6 mg/ml) IV en 60 min cada 24 h.'
          ],
          hd: [
            '400 mg cada 24 h; sin ajuste',
            'Moxifloxacino 400 mg (250 ml, 1,6 mg/ml) IV en 60 min cada 24 h.'
          ]
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        por: { n: ['400 mg cada 24 h'], hd: ['400 mg cada 24 h; sin ajuste'] }
      }
    ],
    notaDosis: 'Sin ajuste renal. ECG antes de empezar si hay riesgo de QT largo. Pasar a VO en cuanto tolere.',
    especiales: [['Insuficiencia hepática grave', 'Evitar.']],
    pasoVO: 'Misma molécula: 400 mg cada 24 h VO, separado de calcio, hierro, magnesio y antiácidos.',
    presentacion: 'Bolsa IV 400 mg/250 ml. Comprimidos 400 mg.',
    diluyentes: ['Sin diluir'],
    diluNota: 'Bolsa lista para usar.',
    administracion: 'Perfusión IV en 60 min. VO separado 4 h antes o 8 h después de calcio, hierro, magnesio o antiácidos.',
    cubre: ['Neumococo, también resistente a penicilina', 'Atípicos: Mycoplasma, Chlamydophila, Legionella', 'H. influenzae y M. catarrhalis', 'Anaerobios de la boca', 'M. tuberculosis (en pautas de segunda línea)'],
    variable: ['Enterobacterias, también con AmpC (si son sensibles)', 'B. fragilis (resistencia frecuente)'],
    noCubre: ['Pseudomonas aeruginosa', 'SARM (poco fiable)', 'Enterococcus', 'Enterobacterias con BLEE'],
    espectroNota: 'Poca eliminación urinaria: no usar en ITU.',
    contra: 'Alergia a quinolonas. Tendinopatía previa con quinolona. QT largo, hipopotasemia no corregida, bradicardia o insuficiencia cardiaca con arritmias. Insuficiencia hepática grave. Embarazo y lactancia.',
    adversos: [
      'Prolongación del QT (más que otras quinolonas).',
      'Tendinitis y rotura tendinosa.',
      'Hepatitis (rara pero grave).',
      'Delirio, convulsiones, neuropatía.',
      'Disglucemia.',
      'Aneurisma y disección aórtica.'
    ],
    interacciones: [
      'Fármacos que alargan el QT (antiarrítmicos, antipsicóticos, macrólidos, ondansetrón): evitar o vigilar ECG.',
      'Calcio, hierro, magnesio, antiácidos: separar la toma.',
      'Corticoides: más rotura tendinosa.',
      'Acenocumarol o warfarina: sube el INR.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: una dosis al día.'],
      ['Vida media', '12 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción 90 %: la VO equivale a la IV.'],
      ['Difusión', 'Muy buena en pulmón, senos y tejidos. Escasa en orina.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Actira (CIMA, AEMPS), apartados 4.2, 4.3 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,4 g × 1 VO o IV.'
    ],
    pendiente: ['Revisión general de la ficha.']
  },
  {
    id: 'norfloxacino',
    nombre: 'Norfloxacino',
    marca: 'EFG',
    vias: 'VO',
    familia: 'Quinolonas',
    grupo: 'Fluoroquinolona',
    eucast: 'Norfloxacino',
    clave: ['Concentración-dependiente', 'Solo VO', 'Embarazo: evitar'],
    actua: 'Fluoroquinolona de espectro limitado, con niveles útiles solo en orina e intestino.',
    usoRestringido: 'Efectos adversos graves y duraderos: hoy se reserva sobre todo para la profilaxis de la peritonitis bacteriana espontánea.',
    tramos: [
      { id: 'n', etq: '>30', min: 30, estricto: true },
      { id: 'g', etq: '≤30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Profilaxis de peritonitis bacteriana',
        via: 'VO',
        cuando: 'Cirrosis con PBE previa (indefinida) o con ascitis y proteínas bajas según riesgo. En hemorragia digestiva se prefiere ceftriaxona.',
        por: {
          n: ['400 mg cada 24 h'],
          g: ['400 mg cada 24 h'],
          hd: ['400 mg cada 24 h, después de la sesión']
        }
      },
      {
        id: 'alta',
        etq: 'ITU por germen sensible',
        via: 'VO',
        por: {
          n: ['400 mg cada 12 h'],
          g: ['400 mg cada 24 h'],
          hd: ['400 mg cada 24 h, después de la sesión']
        }
      }
    ],
    notaDosis: 'Tomar en ayunas, separado de calcio, hierro, magnesio, antiácidos y lácteos.',
    especiales: [],
    pasoVO: 'Es oral.',
    presentacion: 'Comprimidos 400 mg.',
    diluyentes: [],
    administracion: 'Oral, 1 h antes o 2 h después de comer.',
    cubre: ['Enterobacterias sensibles (gramnegativos intestinales)'],
    variable: ['Enterobacterias con AmpC (si son sensibles)', 'Pseudomonas (moderada, solo en orina)'],
    noCubre: ['Neumococo y estreptococos', 'S. aureus', 'Enterococcus', 'Anaerobios', 'Atípicos', 'Infecciones fuera de orina e intestino'],
    contra: 'Alergia a quinolonas. Tendinopatía previa con quinolona. Embarazo, lactancia y menores de 18 años.',
    adversos: ['Tendinitis y rotura tendinosa.', 'Prolongación del QT.', 'Náuseas, mareo.', 'Neuropatía periférica.'],
    interacciones: [
      'Calcio, hierro, magnesio, antiácidos, sucralfato: separar 2 h.',
      'Teofilina, tizanidina: suben sus niveles.',
      'Acenocumarol o warfarina: sube el INR.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', '3–4 h; eliminación renal y fecal.'],
      ['Vía oral', 'Absorción 30–40 %: concentraciones útiles solo en orina e intestino.'],
      ['Difusión', 'Orina e intestino; escasa en el resto.'],
      ['Respuesta esperable', 'En ITU, mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de norfloxacino (CIMA, AEMPS), apartado 4.2.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,4 g × 2 VO (ITU no complicada).',
      'Guía EASL 2018 de cirrosis descompensada.'
    ],
    pendiente: ['Comercialización actual en España.', 'Profilaxis de PBE: indicación y duración.']
  },
  {
    id: 'gentamicina',
    nombre: 'Gentamicina',
    marca: 'EFG',
    vias: 'IV',
    familia: 'Aminoglucósidos',
    grupo: 'Aminoglucósido',
    eucast: 'Gentamicina',
    clave: ['Concentración-dependiente', 'Nefrotóxico y ototóxico', 'Embarazo: evitar'],
    actua: 'Aminoglucósido: se une al ribosoma (30S) y produce proteínas erróneas; bactericida rápido.',
    tramos: [
      { id: 'n', etq: '≥60', min: 60 },
      { id: 'm', etq: '40–59', min: 40 },
      { id: 'l', etq: '20–39', min: 20 },
      { id: 'g', etq: '<20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis única diaria',
        via: 'IV',
        cuando: 'Peso real; en obesidad, peso ajustado. Ajustar después con niveles.',
        por: {
          n: [
            '5–7 mg/kg cada 24 h, en 100 ml SF 0,9 % en 30 min',
            'Gentamicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'
          ],
          m: ['5–7 mg/kg cada 36 h', 'Gentamicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 36 h.'],
          l: ['5–7 mg/kg cada 48 h', 'Gentamicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 48 h.'],
          g: ['Una dosis y repetir solo cuando el valle baje del objetivo', '', 'aviso'],
          hd: ['Carga 2–3 mg/kg; después 1,5–2 mg/kg tras cada sesión según niveles', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Mejor una dosis al día que repartida (más eficaz, menos tóxica). Tratamientos cortos (≤5–7 días) siempre que se pueda. Evitar con otros nefrotóxicos.',
    especiales: [
      ['Obesidad (>120 % del peso ideal)', 'Calcular con peso ajustado = ideal + 0,4 × (real − ideal).'],
      ['Ascitis, quemados, embarazo', 'Volumen de distribución mayor: niveles obligados.'],
      [
        'Endocarditis por enterococo o estreptococo (sinergia)',
        '3 mg/kg cada 24 h, con niveles valle <1 mg/l.'
      ]
    ],
    pasoVO: 'Sin equivalente oral (no se absorbe).',
    presentacion: 'Ampolla 80 mg/2 ml. Envases listos para perfundir: 240 mg/80 ml (3 mg/ml) y otros de 80 y 160 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir en 100 ml.',
    administracion: 'Perfusión IV en 30–60 min.',
    cubre: ['Enterobacterias, también con AmpC', 'Pseudomonas aeruginosa'],
    variable: ['Enterobacterias con BLEE o carbapenemasa (comprobar cada aminoglucósido en el antibiograma)', 'Acinetobacter (resistencia frecuente)', 'S. aureus, también SARM (solo en combinación)', 'Enterococcus (solo sinergia con ampicilina, si no hay resistencia de alto nivel)'],
    noCubre: ['Anaerobios', 'Estreptococos y neumococo (solos)', 'Atípicos', 'Stenotrophomonas, Burkholderia'],
    espectroNota: 'En ITU puede usarse solo; en el resto, combinado con un betalactámico.',
    contra: 'Alergia a aminoglucósidos. Miastenia gravis. Evitar en embarazo (ototoxicidad fetal).',
    adversos: [
      'Nefrotoxicidad (tubular, suele revertir).',
      'Ototoxicidad coclear y vestibular (irreversible).',
      'Bloqueo neuromuscular con relajantes o en miastenia.',
      'Hipomagnesemia e hipopotasemia.'
    ],
    interacciones: [
      'Vancomicina, colistina, anfotericina B, contraste, AINE, ciclosporina: más nefrotoxicidad.',
      'Furosemida a dosis altas: más ototoxicidad.',
      'Relajantes neuromusculares: potencia el bloqueo.',
      'Betalactámicos: no mezclar en la misma bolsa.'
    ],
    farma: [
      [
        'Objetivo',
        'Pico alto respecto a la CIM (pico/CIM ≥8–10) y efecto postantibiótico largo: una dosis al día.'
      ],
      ['Vida media', '2–3 h; eliminación renal (mucho más larga con insuficiencia renal).'],
      ['Vía oral', 'No se absorbe.'],
      [
        'Difusión',
        'Buena en orina y líquido extracelular. Escasa en pulmón, LCR, bilis y abscesos (pH ácido).'
      ],
      ['Respuesta esperable', 'Mejoría en 48–72 h; reevaluar a las 72 h para retirarlo.'],
      [
        'Niveles',
        'Pico 30 min tras acabar la perfusión: 15–20 mg/l con 5–7 mg/kg. Valle antes de la siguiente dosis: <1 mg/l. Con insuficiencia renal o tratamiento >3 días, valle obligado.'
      ]
    ],
    fuentes: [
      'Ficha técnica de gentamicina (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 6–7 mg/kg × 1 IV.',
      'Nomograma de Hartford (dosis única diaria) y guía ESC 2023 de endocarditis.'
    ],
    pendiente: ['Intervalos por tramo renal (dosis única diaria con intervalo ampliado).', 'Objetivo de niveles.']
  },
  {
    id: 'tobramicina',
    nombre: 'Tobramicina',
    marca: 'EFG; inhalada: Tobi, Bramitob',
    vias: 'IV, inhalada',
    familia: 'Aminoglucósidos',
    grupo: 'Aminoglucósido',
    eucast: 'Tobramicina',
    clave: ['Concentración-dependiente', 'Nefrotóxico y ototóxico', 'Embarazo: evitar'],
    actua: 'Aminoglucósido: se une al ribosoma (30S); algo más activa que gentamicina frente a Pseudomonas.',
    tramos: [
      { id: 'n', etq: '≥60', min: 60 },
      { id: 'm', etq: '40–59', min: 40 },
      { id: 'l', etq: '20–39', min: 20 },
      { id: 'g', etq: '<20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis única diaria',
        via: 'IV',
        cuando: 'Peso real; en obesidad, peso ajustado. Ajustar después con niveles.',
        por: {
          n: [
            '5–7 mg/kg cada 24 h, en 100 ml SF 0,9 % en 30 min',
            'Tobramicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'
          ],
          m: ['5–7 mg/kg cada 36 h', 'Tobramicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 36 h.'],
          l: ['5–7 mg/kg cada 48 h', 'Tobramicina 5 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 48 h.'],
          g: ['Una dosis y repetir solo cuando el valle baje del objetivo', '', 'aviso'],
          hd: ['Carga 2–3 mg/kg; después 1,5–2 mg/kg tras cada sesión según niveles', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Mejor una dosis al día que repartida (más eficaz, menos tóxica). Tratamientos cortos (≤5–7 días) siempre que se pueda. Evitar con otros nefrotóxicos.',
    especiales: [
      ['Obesidad (>120 % del peso ideal)', 'Calcular con peso ajustado = ideal + 0,4 × (real − ideal).'],
      ['Ascitis, quemados, embarazo', 'Volumen de distribución mayor: niveles obligados.'],
      [
        'Inhalada (Pseudomonas en bronquiectasias o fibrosis quística)',
        '300 mg cada 12 h en ciclos de 28 días.'
      ]
    ],
    pasoVO: 'Sin equivalente oral (no se absorbe).',
    presentacion: 'Vial 100 mg/2 ml. Inhalada 300 mg/5 ml.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir en 100 ml.',
    administracion: 'Perfusión IV en 30–60 min.',
    subcutanea: { pauta: 'Evitar. Si no hay otra opción: 100 mg en 50–100 ml SF 0,9 % en 20–30 min.', nota: 'Los aminoglucósidos pueden dar necrosis de la piel y por esta vía el pico es más bajo, cuando su efecto depende de él. No usarla sola.', evitar: true },
    cubre: ['Enterobacterias, también con AmpC', 'Pseudomonas aeruginosa'],
    variable: ['Enterobacterias con BLEE o carbapenemasa (comprobar cada aminoglucósido en el antibiograma)', 'Acinetobacter (resistencia frecuente)', 'S. aureus, también SARM (solo en combinación)'],
    noCubre: ['Anaerobios', 'Estreptococos y neumococo (solos)', 'Atípicos', 'Stenotrophomonas, Burkholderia'],
    espectroNota: 'En ITU puede usarse solo; en el resto, combinado con un betalactámico.',
    contra: 'Alergia a aminoglucósidos. Miastenia gravis. Evitar en embarazo (ototoxicidad fetal).',
    adversos: [
      'Nefrotoxicidad (tubular, suele revertir).',
      'Ototoxicidad coclear y vestibular (irreversible).',
      'Bloqueo neuromuscular con relajantes o en miastenia.',
      'Hipomagnesemia e hipopotasemia.'
    ],
    interacciones: [
      'Vancomicina, colistina, anfotericina B, contraste, AINE, ciclosporina: más nefrotoxicidad.',
      'Furosemida a dosis altas: más ototoxicidad.',
      'Relajantes neuromusculares: potencia el bloqueo.',
      'Betalactámicos: no mezclar en la misma bolsa.'
    ],
    farma: [
      [
        'Objetivo',
        'Pico alto respecto a la CIM (pico/CIM ≥8–10) y efecto postantibiótico largo: una dosis al día.'
      ],
      ['Vida media', '2–3 h; eliminación renal (mucho más larga con insuficiencia renal).'],
      ['Vía oral', 'No se absorbe.'],
      [
        'Difusión',
        'Buena en orina y líquido extracelular. Escasa en pulmón, LCR, bilis y abscesos (pH ácido).'
      ],
      ['Respuesta esperable', 'Mejoría en 48–72 h; reevaluar a las 72 h para retirarlo.'],
      [
        'Niveles',
        'Pico 30 min tras acabar la perfusión: 15–20 mg/l con 5–7 mg/kg. Valle antes de la siguiente dosis: <1 mg/l. Con insuficiencia renal o tratamiento >3 días, valle obligado.'
      ]
    ],
    fuentes: [
      'Ficha técnica de tobramicina (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 6–7 mg/kg × 1 IV.',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Antibióticos por vía subcutánea (OMéDIT Grand Est): aminoglucósidos no recomendados.'
    ],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Intervalos por tramo renal (dosis única diaria con intervalo ampliado).', 'Objetivo de niveles.']
  },
  {
    id: 'amikacina',
    nombre: 'Amikacina',
    marca: 'EFG',
    vias: 'IV',
    familia: 'Aminoglucósidos',
    grupo: 'Aminoglucósido',
    eucast: 'Amikacina',
    clave: ['Concentración-dependiente', 'Nefrotóxico y ototóxico', 'Embarazo: evitar'],
    actua: 'Aminoglucósido: se une al ribosoma (30S). Resiste más enzimas que gentamicina: útil frente a gramnegativos resistentes.',
    tramos: [
      { id: 'n', etq: '≥60', min: 60 },
      { id: 'm', etq: '40–59', min: 40 },
      { id: 'l', etq: '20–39', min: 20 },
      { id: 'g', etq: '<20', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis única diaria',
        via: 'IV',
        cuando: 'Peso real; en obesidad, peso ajustado. Ajustar después con niveles.',
        por: {
          n: [
            '15–20 mg/kg cada 24 h, en 100 ml SF 0,9 % en 30 min',
            'Amikacina 20 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 24 h.'
          ],
          m: ['15–20 mg/kg cada 36 h', 'Amikacina 20 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 36 h.'],
          l: ['15–20 mg/kg cada 48 h', 'Amikacina 20 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 48 h.'],
          g: ['Una dosis y repetir solo cuando el valle baje del objetivo', '', 'aviso'],
          hd: ['Carga 7,5–10 mg/kg; después 5–7,5 mg/kg tras cada sesión según niveles', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Mejor una dosis al día que repartida (más eficaz, menos tóxica). Tratamientos cortos (≤5–7 días) siempre que se pueda. Evitar con otros nefrotóxicos.',
    especiales: [
      ['Obesidad (>120 % del peso ideal)', 'Calcular con peso ajustado = ideal + 0,4 × (real − ideal).'],
      ['Ascitis, quemados, embarazo', 'Volumen de distribución mayor: niveles obligados.'],
      ['Sepsis grave o shock', '25–30 mg/kg en la primera dosis.']
    ],
    pasoVO: 'Sin equivalente oral (no se absorbe).',
    presentacion: 'Vial 500 mg/2 ml (y otras).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir en 100 ml.',
    administracion: 'Perfusión IV en 30–60 min.',
    subcutanea: { pauta: 'Evitar. Si no hay otra opción: 500 mg en 100 ml SF 0,9 % en 30 min.', nota: 'Se han descrito úlceras y necrosis de la piel, y por esta vía el pico es más bajo, cuando su efecto depende de él. No usarla sola.', evitar: true },
    cubre: ['Enterobacterias, también con AmpC', 'Pseudomonas aeruginosa', 'Micobacterias atípicas y Nocardia (combinada)'],
    variable: ['Enterobacterias con BLEE o carbapenemasa (comprobar cada aminoglucósido en el antibiograma)', 'Acinetobacter (resistencia frecuente)', 'S. aureus, también SARM (solo en combinación)'],
    noCubre: ['Anaerobios', 'Estreptococos y neumococo (solos)', 'Atípicos', 'Stenotrophomonas, Burkholderia'],
    espectroNota: 'En ITU puede usarse solo; en el resto, combinado con un betalactámico.',
    contra: 'Alergia a aminoglucósidos. Miastenia gravis. Evitar en embarazo (ototoxicidad fetal).',
    adversos: [
      'Nefrotoxicidad (tubular, suele revertir).',
      'Ototoxicidad coclear y vestibular (irreversible).',
      'Bloqueo neuromuscular con relajantes o en miastenia.',
      'Hipomagnesemia e hipopotasemia.'
    ],
    interacciones: [
      'Vancomicina, colistina, anfotericina B, contraste, AINE, ciclosporina: más nefrotoxicidad.',
      'Furosemida a dosis altas: más ototoxicidad.',
      'Relajantes neuromusculares: potencia el bloqueo.',
      'Betalactámicos: no mezclar en la misma bolsa.'
    ],
    farma: [
      [
        'Objetivo',
        'Pico alto respecto a la CIM (pico/CIM ≥8–10) y efecto postantibiótico largo: una dosis al día.'
      ],
      ['Vida media', '2–3 h; eliminación renal (mucho más larga con insuficiencia renal).'],
      ['Vía oral', 'No se absorbe.'],
      [
        'Difusión',
        'Buena en orina y líquido extracelular. Escasa en pulmón, LCR, bilis y abscesos (pH ácido).'
      ],
      ['Respuesta esperable', 'Mejoría en 48–72 h; reevaluar a las 72 h para retirarlo.'],
      [
        'Niveles',
        'Pico 30 min tras acabar la perfusión: 50–64 mg/l con 20 mg/kg. Valle antes de la siguiente dosis: <2,5 mg/l. Con insuficiencia renal o tratamiento >3 días, valle obligado.'
      ]
    ],
    fuentes: [
      'Ficha técnica de amikacina (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 25–30 mg/kg × 1 IV.',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Antibióticos por vía subcutánea (OMéDIT Grand Est): aminoglucósidos no recomendados.'
    ],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Intervalos por tramo renal (dosis única diaria con intervalo ampliado).', 'Objetivo de niveles.']
  },
  {
    id: 'azitromicina',
    nombre: 'Azitromicina',
    marca: 'Zitromax y EFG',
    vias: 'IV, VO',
    familia: 'Macrólidos',
    grupo: 'Macrólido (azálida)',
    eucast: 'Azitromicina',
    clave: ['Una dosis al día', 'Alarga el QT', 'Embarazo: puede usarse'],
    actua: 'Macrólido: frena la síntesis de proteínas (50S). Vida media muy larga y gran concentración en tejidos.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Neumonía que ingresa (con un betalactámico, para cubrir atípicos). Pasar a VO en cuanto se pueda.',
        por: {
          n: [
            '500 mg cada 24 h, en 250 ml SF 0,9 % en 60 min',
            'Azitromicina 500 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h.'
          ],
          hd: ['500 mg cada 24 h; sin ajuste', 'Azitromicina 500 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h.']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Neumonía o reagudización de EPOC: 3 días (5 si se empieza con 500 mg y sigue 250 mg). Uretritis o cervicitis: 1 g dosis única. Diarrea por Campylobacter: 500 mg, 3 días.',
        por: { n: ['500 mg cada 24 h, 3 días'], hd: ['500 mg cada 24 h, 3 días; sin ajuste'] }
      }
    ],
    notaDosis: 'Sin ajuste renal. Profilaxis de reagudizaciones en EPOC o bronquiectasias: 250 mg al día o 500 mg tres días por semana (ECG antes).',
    especiales: [['Insuficiencia hepática grave', 'Evitar.']],
    pasoVO: 'Misma molécula: 500 mg cada 24 h VO hasta completar.',
    presentacion: 'Vial 500 mg (polvo). Comprimidos 250 y 500 mg. Suspensión 200 mg/5 ml.',
    diluyentes: ['SF 0,9 %', 'SG 5 %', 'Ringer lactato'],
    diluNota: 'Reconstituir con 4,8 ml de agua para inyección (100 mg/ml) y diluir a 1–2 mg/ml (500 mg en 250–500 ml).',
    administracion: 'Perfusión IV en 1–3 h según la dilución (2 mg/ml en 60 min). Nunca en bolo ni IM.',
    cubre: ['Atípicos: Mycoplasma, Chlamydophila, Legionella', 'H. influenzae y Moraxella', 'Chlamydia trachomatis', 'Campylobacter, Salmonella typhi, Shigella', 'Bordetella pertussis'],
    variable: ['Neumococo y otros estreptococos (resistencia del 20–30 % en España)'],
    noCubre: ['Enterobacterias (salvo intestinales citadas)', 'Pseudomonas', 'S. aureus (resistencia frecuente)', 'Anaerobios'],
    espectroNota: 'En neumonía por neumococo, no usar sola: combinar con un betalactámico.',
    contra: 'Alergia a macrólidos. Hepatotoxicidad previa por azitromicina.',
    adversos: [
      'Diarrea, náuseas, dolor abdominal.',
      'Prolongación del QT y arritmias (menos que claritromicina).',
      'Hepatotoxicidad colestásica.',
      'Hipoacusia en tratamientos largos.'
    ],
    interacciones: [
      'Fármacos que alargan el QT (quinolonas, antipsicóticos, ondansetrón, amiodarona): vigilar ECG.',
      'Digoxina: puede subir.',
      'Acenocumarol o warfarina: vigilar INR.',
      'Interacción por CYP3A4 escasa (a diferencia de claritromicina).'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', '68 h; eliminación biliar.'],
      ['Vía oral', 'Absorción 37 %, pero con concentración alta en tejidos: la VO sirve.'],
      ['Difusión', 'Muy alta en pulmón, macrófagos y tejidos; baja en sangre y LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Zitromax (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,5 g × 1 VO o IV.'
    ],
    pendiente: ['Duración en neumonía.']
  },
  {
    id: 'claritromicina',
    nombre: 'Claritromicina',
    marca: 'Klacid y EFG',
    vias: 'IV, VO',
    familia: 'Macrólidos',
    grupo: 'Macrólido',
    eucast: 'Claritromicina',
    clave: ['VO: buena absorción', 'Muchas interacciones', 'Embarazo: evitar'],
    actua: 'Macrólido: se une al ribosoma (50S) y frena la síntesis de proteínas; bacteriostático. Cubre atípicos.',
    tramos: [
      { id: 'n', etq: '≥30', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Neumonía comunitaria que ingresa, junto a un betalactámico.',
        por: {
          n: ['500 mg cada 12 h, en 250 ml SF 0,9 % en 60 min', 'Claritromicina 500 mg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          g: ['250 mg cada 12 h o 500 mg cada 24 h (mitad de dosis)', 'Claritromicina 500 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h.'],
          hd: ['500 mg cada 24 h, después de la sesión los días de diálisis', 'Claritromicina 500 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Con función renal normal: 250 mg cada 12 h en infección leve; liberación prolongada, 1 g cada 24 h.',
        por: {
          n: ['500 mg cada 12 h'],
          g: ['250 mg cada 12 h o 500 mg cada 24 h'],
          hd: ['250 mg cada 12 h o 500 mg cada 24 h, tras la sesión']
        }
      }
    ],
    notaDosis: 'Revisar siempre la medicación del paciente antes de empezar: inhibe mucho el CYP3A4.',
    especiales: [
      ['Insuficiencia hepática grave con insuficiencia renal', 'Contraindicada.'],
      ['Neumonía por Legionella', 'Mejor levofloxacino o azitromicina.']
    ],
    pasoVO: 'Misma molécula: 500 mg cada 12 h VO.',
    presentacion: 'Vial IV 500 mg. Comprimidos 250 y 500 mg; liberación prolongada 500 mg. Suspensión.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 10 ml de agua para inyección y diluir en 250 ml (2 mg/ml).',
    administracion: 'Perfusión IV en 60 min por vena grande. Nunca en bolo ni IM. Comprimidos con o sin comida.',
    cubre: ['Atípicos: Mycoplasma, Chlamydophila y Legionella', 'H. pylori (en terapia combinada)', 'Bordetella pertussis', 'M. catarrhalis', 'Micobacterias atípicas (complejo M. avium)'],
    variable: ['Neumococo y otros estreptococos (resistencia del 20–30 %)', 'H. influenzae (actividad moderada)', 'S. aureus sensible a meticilina'],
    noCubre: ['Enterobacterias y Pseudomonas', 'Enterococcus', 'SARM', 'Anaerobios (B. fragilis)'],
    espectroNota: 'En neumonía grave no se usa sola: se asocia a un betalactámico.',
    contra: 'Alergia a macrólidos. QT largo, hipopotasemia o arritmias ventriculares. Con colchicina, simvastatina, lovastatina, ergotamínicos, ticagrelor, domperidona, quetiapina o pimozida. Insuficiencia hepática grave con insuficiencia renal.',
    adversos: ['Náuseas, diarrea, sabor metálico.', 'Prolongación del QT y torsade de pointes.', 'Hepatitis colestásica.', 'Ototoxicidad reversible con dosis altas.', 'Confusión, insomnio en ancianos.', 'Colitis por C. difficile.'],
    interacciones: ['Colchicina: contraindicada (toxicidad grave); suspender la colchicina.', 'Simvastatina, lovastatina: contraindicadas; atorvastatina, máximo 20 mg o suspender.', 'Tacrolimus, ciclosporina, everolimus: suben mucho; niveles o evitar.', 'Apixabán, rivaroxabán, edoxabán: suben; vigilar sangrado o elegir azitromicina.', 'Fármacos que alargan el QT: evitar o vigilar ECG.', 'Calcioantagonistas (amlodipino, verapamilo): hipotensión.', 'Rifampicina, carbamazepina: bajan la claritromicina.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM; tiene efecto postantibiótico.'],
      ['Vida media', '3–7 h (más con dosis altas); metabolismo hepático y eliminación renal.'],
      ['Vía oral', 'Absorción 50 %; la VO es suficiente en casi todas las indicaciones.'],
      ['Difusión', 'Muy alta en pulmón, macrófagos y tejidos. Escasa en LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h. En neumonía atípica la tos puede durar semanas.']
    ],
    fuentes: ['Ficha técnica de Klacid IV y comprimidos (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,25 g × 2 VO; en algunos países 0,5 g × 2 IV en neumonía.'],
    pendiente: ['Hemodiálisis: 500 mg cada 24 h tras la sesión.']
  },
  {
    id: 'fidaxomicina',
    nombre: 'Fidaxomicina',
    marca: 'Dificlir',
    vias: 'VO',
    familia: 'Macrólidos',
    grupo: 'Macrólido intestinal',
    eucast: 'Fidaxomicina',
    clave: ['Solo VO', 'No se absorbe', 'Embarazo: evitar'],
    actua: 'Macrólido que bloquea la ARN polimerasa de C. difficile; actúa en la luz intestinal y respeta más la flora.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        cuando: 'Colitis por C. difficile, primer episodio o recurrencia.',
        por: {
          n: ['200 mg cada 12 h durante 10 días'],
          hd: ['200 mg cada 12 h durante 10 días; sin ajuste']
        }
      },
      {
        id: 'ext',
        etq: 'Pauta extendida',
        via: 'VO',
        cuando: 'Recurrencia o alto riesgo de recurrencia (edad avanzada, inmunodepresión, antibiótico que hay que mantener).',
        por: {
          n: ['200 mg cada 12 h los días 1–5; después 200 mg cada 48 h los días 7–25'],
          hd: ['200 mg cada 12 h los días 1–5; después 200 mg cada 48 h los días 7–25']
        }
      }
    ],
    notaDosis: 'Menos recurrencias que vancomicina oral. En colitis fulminante (íleo, shock) se usa vancomicina oral o rectal con metronidazol IV.',
    especiales: [
      ['Sonda nasogástrica', 'Usar el granulado en suspensión, o triturar el comprimido en agua y lavar la sonda.']
    ],
    pasoVO: 'Es oral. No existe IV: si no hay vía oral, ver la nota sobre colitis fulminante.',
    presentacion: 'Comprimidos 200 mg. Granulado para suspensión 40 mg/ml.',
    diluyentes: [],
    administracion: 'Oral, con o sin comida.',
    cubre: ['Clostridioides difficile'],
    noCubre: ['Infecciones fuera del intestino (no se absorbe)', 'Gramnegativos y casi toda la flora intestinal'],
    espectroNota: 'Solo sirve para C. difficile.',
    contra: 'Alergia a fidaxomicina.',
    adversos: ['Náuseas, vómitos y estreñimiento.', 'Elevación leve de transaminasas.', 'Reacciones alérgicas (raras).'],
    interacciones: ['Ciclosporina, claritromicina, eritromicina, ketoconazol, verapamilo, amiodarona, dronedarona (inhibidores de la glicoproteína P): suben un poco su nivel; no suele cambiar la pauta.'],
    farma: [
      ['Objetivo', 'Concentración alta en la luz intestinal.'],
      ['Vida media', '8–10 h (en plasma casi no hay fármaco).'],
      ['Vía oral', 'Absorción mínima: se queda en el intestino.'],
      ['Difusión', 'Heces muy altas; plasma casi nulo.'],
      ['Respuesta esperable', 'Menos deposiciones en 3–5 días. Si empeora (fiebre, íleo, leucocitosis), pensar en colitis grave.']
    ],
    fuentes: ['Ficha técnica de Dificlir (CIMA, AEMPS), apartados 4.2 y 4.5.', 'Guía ESCMID 2021 de infección por C. difficile.'],
    pendiente: ['Paso por sonda nasogástrica.']
  },
  {
    id: 'clindamicina',
    nombre: 'Clindamicina',
    marca: 'Dalacin y EFG',
    vias: 'IV, VO',
    familia: 'Lincosamidas',
    grupo: 'Lincosamida',
    eucast: 'Clindamicina',
    clave: ['VO = IV', 'Frena toxinas', 'Embarazo: puede usarse'],
    actua: 'Lincosamida: se une al ribosoma (50S) y frena la síntesis de proteínas, también de toxinas bacterianas; bacteriostática.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['600 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Clindamicina 600 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          hd: ['600 mg cada 8 h; sin ajuste ni dosis extra', 'Clindamicina 600 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Fascitis necrotizante o shock tóxico (con betalactámico), infección grave u obesidad.',
        por: {
          n: ['900 mg cada 8 h, en 100 ml SF 0,9 % en 30 min', 'Clindamicina 900 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.'],
          hd: ['900 mg cada 8 h; sin ajuste ni dosis extra', 'Clindamicina 900 mg en 100 ml SF 0,9 % IV en 30 min cada 8 h.']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: '450 mg cada 8 h en infección más grave u obesidad.',
        por: {
          n: ['300 mg cada 8 h, con un vaso de agua']
        }
      }
    ],
    notaDosis: 'Sin ajuste renal. No pasar de 30 mg/min (600 mg en 20 min como mínimo).',
    especiales: [
      ['Insuficiencia hepática grave', 'Alargar el intervalo y vigilar.']
    ],
    pasoVO: 'Misma molécula: 300–450 mg cada 8 h VO.',
    presentacion: 'Ampolla 300 mg/2 ml y 600 mg/4 ml (150 mg/ml). Cápsulas 150 y 300 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir siempre: máximo 18 mg/ml (600–900 mg en 100 ml).',
    administracion: 'Perfusión IV en 20–30 min; 1.200 mg en 45 min. Nunca en bolo (parada cardiaca). Cápsulas con un vaso de agua, sin tumbarse (esofagitis).',
    cubre: ['Estreptococos (S. pyogenes)', 'S. aureus sensible a meticilina', 'Anaerobios de boca y piel (Peptostreptococcus, Fusobacterium, Prevotella)', 'Toxoplasma y Pneumocystis (combinada)', 'Freno de toxinas en fascitis necrotizante y shock tóxico'],
    variable: ['SARM (muchos comunitarios son sensibles)'],
    noCubre: ['Gramnegativos aerobios', 'Enterococcus', 'B. fragilis (resistencia >30 %)', 'C. difficile (lo favorece)'],
    espectroNota: 'S. aureus resistente a eritromicina: puede fallar (resistencia inducible); mirar el antibiograma.',
    contra: 'Alergia a clindamicina o lincomicina. Antecedente de colitis por C. difficile (relativa).',
    adversos: ['Diarrea y colitis por C. difficile (de las más frecuentes).', 'Exantema; muy raro, síndrome de Stevens-Johnson.', 'Elevación de transaminasas.', 'Sabor metálico con la IV.', 'Esofagitis con las cápsulas.'],
    interacciones: ['Relajantes neuromusculares: potencia el bloqueo.', 'Rifampicina: baja sus niveles.', 'Eritromicina: antagonismo; no juntar.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM; 3 dosis al día.'],
      ['Vida media', '2–3 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción 90 %: la VO vale lo mismo que la IV.'],
      ['Difusión', 'Muy buena en hueso, piel, abscesos y pulmón. No pasa al LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; en fascitis necrotizante manda la cirugía.']
    ],
    fuentes: ['Ficha técnica de Dalacin (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,6 g × 3 IV o 0,3 g × 2 VO; alta según indicación.'],
    pendiente: ['Dosis VO habitual: 300 mg cada 8 h (la tabla de dosis da 300 mg cada 12 h).']
  },
  {
    id: 'cotrimoxazol',
    nombre: 'Cotrimoxazol',
    marca: 'Septrin, Soltrim y EFG',
    vias: 'VO, IV',
    familia: 'Sulfamidas',
    grupo: 'Trimetoprim-sulfametoxazol',
    eucast: 'Trimetoprim-sulfametoxazol',
    clave: ['VO = IV', 'Vigilar potasio', 'Embarazo: evitar'],
    actua: 'Trimetoprim y sulfametoxazol bloquean dos pasos de la síntesis del ácido fólico bacteriano.',
    tramos: [
      { id: 'n', etq: '>30', min: 30, estricto: true },
      { id: 'm', etq: '15–30', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        cuando: 'Las dosis se expresan como sulfametoxazol/trimetoprim; comprimido forte = 800/160 mg.',
        por: {
          n: ['800/160 mg (1 forte) cada 12 h'],
          m: ['800/160 mg cada 24 h (mitad de dosis)'],
          g: ['No recomendado; si es imprescindible, 800/160 mg cada 48 h y vigilar', '', 'aviso'],
          hd: ['800/160 mg cada 24–48 h, después de la sesión; vigilar potasio', '', 'aviso']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'VO',
        cuando: 'S. aureus (también SARM), infección profunda, obesidad o sensibilidad «I».',
        por: {
          n: ['1.600/320 mg (2 forte) cada 12 h'],
          m: ['800/160 mg cada 12 h (mitad de dosis)'],
          g: ['No recomendado', '', 'aviso'],
          hd: ['800/160 mg cada 24 h, después de la sesión', '', 'aviso']
        }
      },
      {
        id: 'iv',
        etq: 'Pneumocystis, Stenotrophomonas, Nocardia',
        via: 'IV',
        cuando: '15–20 mg/kg/día de trimetoprim repartido cada 6–8 h; 70 kg ≈ 2 ampollas cada 8 h. Con ClCr <30, reducir.',
        por: {
          n: ['1.600/320 mg (2 ampollas) cada 8 h, en 500 ml SG 5 % en 90 min', 'Cotrimoxazol 1.600/320 mg (2 ampollas) en 500 ml SG 5 % IV en 90 min cada 8 h.'],
          m: ['Mitad de dosis: 800/160 mg cada 8 h', 'Cotrimoxazol 800/160 mg (1 ampolla) en 250 ml SG 5 % IV en 90 min cada 8 h.'],
          g: ['No recomendado; si no hay alternativa, mitad de dosis con niveles', '', 'aviso'],
          hd: ['Mitad de dosis, después de la sesión; vigilar potasio', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Sube la creatinina (bloquea su secreción) sin bajar de verdad el filtrado. Control de potasio y creatinina a las 48–72 h.',
    especiales: [
      ['Ancianos, IECA, ARA II, espironolactona o insuficiencia renal', 'Hiperpotasemia frecuente: potasio a las 48–72 h.'],
      ['Profilaxis de Pneumocystis', '800/160 mg 3 días por semana o 400/80 mg al día.']
    ],
    pasoVO: 'Misma molécula: VO e IV equivalen; misma dosis en comprimidos forte.',
    presentacion: 'Comprimido 400/80 mg y forte 800/160 mg. Ampolla IV 800/160 mg. Suspensión.',
    diluyentes: ['SG 5 %', 'SF 0,9 %'],
    diluNota: 'Cada ampolla en 250 ml (puede precipitar en menos volumen). Usar en 6 h.',
    administracion: 'Perfusión IV en 60–90 min. Comprimidos con agua abundante.',
    cubre: ['S. aureus, también muchos SARM', 'Stenotrophomonas maltophilia', 'Pneumocystis jirovecii', 'Nocardia, Listeria, Toxoplasma', 'H. influenzae'],
    variable: ['Enterobacterias, también con AmpC o BLEE (según el antibiograma; E. coli: resistencia del 25–35 %)'],
    noCubre: ['Pseudomonas aeruginosa', 'Anaerobios', 'Enterococcus (en la práctica)', 'S. pyogenes (poco fiable)', 'Atípicos'],
    espectroNota: 'En ITU empírica, solo si la resistencia local es baja. AmpC y BLEE no lo inactivan, pero en infección invasiva por BLEE no sustituye sin más a un carbapenémico.',
    contra: 'Alergia a sulfamidas. Embarazo (primer trimestre y final). Insuficiencia hepática grave. Discrasias sanguíneas por folato. Con metotrexato o dofetilida.',
    adversos: ['Hiperpotasemia y subida de creatinina.', 'Exantema; raro pero grave: Stevens-Johnson o necrólisis epidérmica.', 'Citopenias (déficit de folato), anemia hemolítica en déficit de G6PD.', 'Hiponatremia, hipoglucemia.', 'Náuseas; hepatitis.'],
    interacciones: ['Metotrexato: pancitopenia grave; no juntar.', 'IECA, ARA II, espironolactona, eplerenona, tacrolimus: hiperpotasemia.', 'Acenocumarol o warfarina: sube mucho el INR; controlar a los 3–5 días.', 'Sulfonilureas: hipoglucemia.', 'Fenitoína: sube sus niveles.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM; 2 dosis al día (3–4 en dosis altas).'],
      ['Vida media', '10–12 h; eliminación renal.'],
      ['Vía oral', 'Absorción >90 %: la VO vale lo mismo que la IV.'],
      ['Difusión', 'Buena en orina, próstata, pulmón, hueso y LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; en Pneumocystis puede empeorar los primeros 3–5 días.']
    ],
    fuentes: ['Fichas técnicas de Septrin y Soltrim (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: (0,16 g + 0,8 g) × 2 VO o IV; alta (0,24 g + 1,2 g) × 2.'],
    pendiente: ['Pneumocystis con 70 kg: 2 ampollas cada 8 h son 14 mg/kg/día de trimetoprim, por debajo de 15–20 (2 cada 6 h serían 18).', 'Ampolla IV: contenido, volumen de dilución y tiempo de perfusión.', 'Dosis alta: 2 forte cada 12 h (la tabla de dosis da 1,5 forte).', 'Hemodiálisis.']
  },
  {
    id: 'colistina',
    nombre: 'Colistina',
    marca: 'Colistimetato de sodio EFG, Promixin',
    vias: 'IV, inhalada',
    familia: 'Polimixinas',
    grupo: 'Polimixina',
    eucast: 'Colistina',
    clave: ['Concentración-dependiente', 'Nefrotóxica', 'Reservar'],
    actua: 'Polimixina: rompe la membrana externa de los gramnegativos. Se da como colistimetato, que se transforma en colistina.',
    usoRestringido: 'Uso restringido: gramnegativos resistentes a carbapenémicos sin mejor alternativa, con antibiograma. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '≥50', min: 50 },
      { id: 'm', etq: '30–49', min: 30 },
      { id: 'l', etq: '10–29', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Dosis en millones de unidades internacionales (MUI). Siempre carga de 9 MUI, también con insuficiencia renal.',
        por: {
          n: ['Carga 9 MUI; a las 12 h, 4,5 MUI cada 12 h', 'Colistina 4,5 MUI en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 9 MUI).'],
          m: ['Carga 9 MUI; a las 12 h, 3,25 MUI cada 12 h (5,5–7,5 MUI al día)', 'Colistina 3,25 MUI en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 9 MUI).'],
          l: ['Carga 9 MUI; a las 12 h, 2,5 MUI cada 12 h (4,5–5,5 MUI al día)', 'Colistina 2,5 MUI en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 9 MUI).'],
          g: ['Carga 9 MUI; a las 12 h, 1,75 MUI cada 12 h (3,5 MUI al día)', 'Colistina 1,75 MUI en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 9 MUI).'],
          hd: ['Carga 9 MUI; días sin diálisis 2,25 MUI al día; días de diálisis 3 MUI, tras la sesión', '', 'aviso']
        }
      }
    ],
    notaDosis: '1 MUI de colistimetato ≈ 33 mg de colistina base. Creatinina cada 48 h: la nefrotoxicidad es frecuente y depende de la dosis.',
    especiales: [
      ['Inhalada (neumonía o colonización por Pseudomonas)', '1–2 MUI cada 8–12 h nebulizada; broncodilatador antes.']
    ],
    pasoVO: 'Sin equivalente oral (la oral no se absorbe).',
    presentacion: 'Vial 1 MUI y 2 MUI (polvo).',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'Reconstituir con agua para inyección o SF y diluir en 50–100 ml.',
    administracion: 'Perfusión IV en 30–60 min.',
    cubre: ['Acinetobacter baumannii', 'Pseudomonas aeruginosa', 'Klebsiella, E. coli y Enterobacter, también con carbapenemasa'],
    noCubre: ['Proteus, Morganella, Providencia y Serratia (resistencia natural)', 'Burkholderia, Neisseria', 'Grampositivos', 'Anaerobios'],
    espectroNota: 'Mejor asociada a otro antibiótico activo; sola, resistencias rápidas.',
    contra: 'Alergia a polimixinas. Miastenia gravis (relativa).',
    adversos: ['Nefrotoxicidad (hasta un tercio de los pacientes).', 'Neurotoxicidad: parestesias, vértigo; bloqueo neuromuscular y apnea.', 'Broncoespasmo con la vía inhalada.'],
    interacciones: ['Otros nefrotóxicos (aminoglucósidos, vancomicina, contraste, AINE): evitar o vigilar creatinina.', 'Relajantes neuromusculares: potencia el bloqueo.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: la dosis de carga alcanza antes el nivel eficaz.'],
      ['Vida media', 'Colistina activa: alrededor de 14 h; eliminación renal del colistimetato.'],
      ['Vía oral', 'No se absorbe.'],
      ['Difusión', 'Escasa en pulmón y LCR por vía IV (de ahí la vía inhalada o intratecal en casos seleccionados).'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, controlar foco y revisar combinación.']
    ],
    fuentes: ['Ficha técnica de colistimetato de sodio (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 4,5 MUI × 2 IV; carga 9 MUI.'],
    pendiente: ['Dosis por tramo: punto medio del intervalo de la ficha técnica.', 'Hemodiálisis.', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'vancomicina',
    nombre: 'Vancomicina',
    marca: 'EFG',
    vias: 'IV, VO',
    familia: 'Glucopéptidos',
    grupo: 'Glucopéptido',
    eucast: 'Vancomicina',
    clave: ['Vigilar niveles', 'Nefrotóxica', 'Embarazo: puede usarse'],
    actua: 'Glucopéptido: bloquea la síntesis de la pared de los grampositivos. Bactericida lento.',
    tramos: [
      { id: 'n', etq: '≥90', min: 90 },
      { id: 'm', etq: '50–89', min: 50 },
      { id: 'l', etq: '30–49', min: 30 },
      { id: 'k', etq: '15–29', min: 15 },
      { id: 'g', etq: '<15', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección grave: carga de 25–30 mg/kg (máximo 3 g) en todos los tramos. Peso real. Ajustar después con niveles.',
        por: {
          n: [
            '15–20 mg/kg cada 12 h (cada 8 h si ClCr >120)',
            'Vancomicina 15 mg/kg en 250 ml SF 0,9 % IV en 2 h cada 12 h.'
          ],
          m: ['15 mg/kg cada 12 h', 'Vancomicina 15 mg/kg en 250 ml SF 0,9 % IV en 2 h cada 12 h.'],
          l: ['15 mg/kg cada 24 h', 'Vancomicina 15 mg/kg en 250 ml SF 0,9 % IV en 2 h cada 24 h.'],
          k: ['15 mg/kg cada 48 h', 'Vancomicina 15 mg/kg en 250 ml SF 0,9 % IV en 2 h cada 48 h.'],
          g: ['Carga y después según niveles', '', 'aviso'],
          hd: ['Carga 25 mg/kg; después 500–1.000 mg tras cada sesión según niveles', '', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral (C. difficile)',
        via: 'VO',
        cuando: 'Colitis fulminante: 500 mg cada 6 h VO o por sonda, con metronidazol IV.',
        por: {
          n: ['125 mg cada 6 h, 10 días'],
          hd: ['125 mg cada 6 h, 10 días; sin ajuste (no se absorbe)']
        }
      }
    ],
    notaDosis: 'Perfundir a ≤10 mg/min (1 g en ≥100 min): más rápido da síndrome del hombre rojo. Niveles antes de la 4.ª dosis.',
    especiales: [['Obesidad', 'Carga con peso real (máximo 3 g); mantenimiento con niveles o área bajo la curva.']],
    pasoVO: 'La vía oral no se absorbe (solo para C. difficile). Para grampositivos sistémicos, según antibiograma: linezolid, cotrimoxazol, amoxicilina.',
    presentacion: 'Vial 500 mg y 1 g (polvo). Cápsulas 125 y 250 mg (C. difficile).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Concentración máxima 5 mg/ml: 1 g en 200–250 ml; más de 1.250 mg, en 500 ml y en más de 2 h.',
    administracion: 'Perfusión IV a 10 mg/min como máximo (1 g en 100–120 min). Nunca en bolo ni IM.',
    cubre: [
      'S. aureus, también SARM',
      'Estafilococo coagulasa negativo',
      'Estreptococos y neumococo',
      'Enterococcus (salvo resistente a vancomicina)',
      'Clostridioides difficile (vía oral)',
      'Corynebacterium, C. acnes, Listeria'
    ],
    noCubre: ['Gramnegativos', 'Enterococcus resistente a vancomicina (VanA, VanB)'],
    espectroNota: 'En S. aureus sensible a meticilina es peor que cloxacilina o cefazolina: cambiar en cuanto se sepa.',
    contra: 'Alergia a vancomicina.',
    adversos: [
      'Nefrotoxicidad (más con niveles altos, piperacilina-tazobactam y otros nefrotóxicos).',
      'Síndrome del hombre rojo si se pasa rápido (no es alergia: enlentecer).',
      'Ototoxicidad (rara).',
      'Neutropenia y trombopenia en tratamientos largos.',
      'DRESS y exantemas graves (raros).'
    ],
    interacciones: [
      'Aminoglucósidos, colistina, anfotericina B, AINE, contraste: más nefrotoxicidad.',
      'Piperacilina-tazobactam: más fracaso renal agudo; vigilar creatinina.',
      'Relajantes neuromusculares: potencia el bloqueo.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM 400–600 (o valle como aproximación).'],
      ['Vida media', '6–8 h (días en insuficiencia renal); eliminación renal.'],
      ['Vía oral', 'No se absorbe: solo actúa en el intestino.'],
      ['Difusión', 'Moderada en pulmón y hueso; LCR solo con meninges inflamadas.'],
      ['Respuesta esperable', 'Lenta: en bacteriemia, hemocultivos negativos en 3–5 días.'],
      [
        'Niveles',
        'Valle 15–20 mg/l en infección grave (10–15 en el resto), o área bajo la curva 400–600 con dos niveles.'
      ]
    ],
    fuentes: [
      'Ficha técnica de vancomicina (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'Consenso ASHP/IDSA/PIDS/SIDP 2020 de monitorización de vancomicina.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis.'
    ],
    pendiente: ['Dosis de mantenimiento por tramo renal.', 'Objetivo: valle o área bajo la curva según el hospital.']
  },
  {
    id: 'teicoplanina',
    nombre: 'Teicoplanina',
    marca: 'Targocid y EFG',
    vias: 'IV, IM, SC',
    familia: 'Glucopéptidos',
    grupo: 'Glucopéptido',
    eucast: 'Teicoplanina',
    clave: ['Una dosis al día', 'Vigilar niveles', 'Embarazo: evitar'],
    actua: 'Glucopéptido: bloquea la síntesis de la pared de los grampositivos. Vida media larga y menos nefrotóxica que vancomicina.',
    tramos: [
      { id: 'n', etq: '>80', min: 80, estricto: true },
      { id: 'm', etq: '30–80', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Carga los 3 primeros días sin ajuste; el ajuste renal empieza el 4.º día.',
        por: {
          n: [
            'Carga 6 mg/kg cada 12 h, 3 dosis; después 6 mg/kg cada 24 h',
            'Teicoplanina 6 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 24 h (carga cada 12 h, 3 dosis).'
          ],
          m: [
            'Carga igual; desde el 4.º día, 6 mg/kg cada 48 h (o mitad cada 24 h)',
            'Teicoplanina 6 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 48 h (tras la carga).'
          ],
          g: [
            'Carga igual; desde el 4.º día, 6 mg/kg cada 72 h (o un tercio cada 24 h)',
            'Teicoplanina 6 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 72 h (tras la carga).'
          ],
          hd: [
            'Carga igual; después 6 mg/kg cada 72 h, tras la sesión',
            'Teicoplanina 6 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 72 h (tras la carga y la hemodiálisis).'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Infección osteoarticular, endocarditis o bacteriemia por S. aureus.',
        por: {
          n: [
            'Carga 12 mg/kg cada 12 h, 3–5 dosis; después 12 mg/kg cada 24 h',
            'Teicoplanina 12 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 24 h (carga cada 12 h, 3–5 dosis).'
          ],
          m: [
            'Carga igual; desde el 4.º día, 12 mg/kg cada 48 h',
            'Teicoplanina 12 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 48 h (tras la carga).'
          ],
          g: [
            'Carga igual; desde el 4.º día, 12 mg/kg cada 72 h',
            'Teicoplanina 12 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 72 h (tras la carga).'
          ],
          hd: [
            'Carga igual; después 12 mg/kg cada 72 h, tras la sesión',
            'Teicoplanina 12 mg/kg en 100 ml SF 0,9 % IV en 30 min cada 72 h (tras la carga y la hemodiálisis).'
          ]
        }
      }
    ],
    notaDosis: 'Peso real. Útil en hospitalización a domicilio: una dosis al día, IV directa o IM.',
    especiales: [],
    pasoVO: 'Sin equivalente oral: según antibiograma (linezolid, cotrimoxazol, amoxicilina).',
    presentacion: 'Vial 200 mg y 400 mg (polvo con disolvente).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir sin agitar (espuma). Puede darse sin diluir en bolo o diluido en 100 ml.',
    administracion: 'IV directa en 3–5 min o perfusión en 30 min. Admite IM (hasta 400 mg).',
    subcutanea: { pauta: 'Dosis de 200–400 mg reconstituida, en 50–100 ml SF 0,9 % en 20–30 min, cada 24 h.', nota: 'Mejor hacer la carga por vía IV y seguir por vía subcutánea, con niveles. Es la que más reacciones locales da: no pasar de 600 mg por dosis (úlceras).' },
    cubre: [
      'S. aureus, también SARM',
      'Estafilococo coagulasa negativo (algunos resistentes)',
      'Estreptococos',
      'Enterococcus (también VanB)',
      'C. difficile (por vía oral, sin absorberse)'
    ],
    noCubre: ['Gramnegativos', 'Enterococcus VanA'],
    contra: 'Alergia a teicoplanina. Precaución si hubo alergia a vancomicina.',
    adversos: [
      'Exantema, fiebre.',
      'Trombopenia con dosis altas.',
      'Nefrotoxicidad y ototoxicidad (menos que vancomicina).',
      'Elevación de transaminasas.'
    ],
    interacciones: ['Aminoglucósidos, colistina, anfotericina B, ciclosporina, furosemida: más nefro y ototoxicidad.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: carga y una dosis al día.'],
      ['Vida media', '80–160 h; eliminación renal.'],
      ['Vía oral', 'No se absorbe.'],
      ['Difusión', 'Buena en hueso, piel y tejidos. No pasa al LCR.'],
      ['Respuesta esperable', 'Lenta: 3–5 días.'],
      [
        'Niveles',
        'Valle ≥15 mg/l (≥20 en infección grave; 30–40 en endocarditis u osteoarticular), al 3.º–5.º día.'
      ]
    ],
    fuentes: [
      'Ficha técnica de Targocid (CIMA, AEMPS), apartados 4.2 y 4.4.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,4 g × 1 IV; alta según indicación.',
      'Antibióticos para uso subcutáneo (infografía, SEMERGEN).',
      'Di Bella S et al. When and How to Use Subcutaneous Antibiotics. Clin Infect Dis 2026;82(4):e662–73.',
      'Roubaud-Baudron C et al. Tolerance of subcutaneously administered antibiotics. Age Ageing 2017;46(1):151–5.',
      'Uso de la vía subcutánea en cuidados paliativos (monografía n.º 4, SECPAL).'
    ],
    pendiente: ['Vía subcutánea (fuera de ficha técnica): dosis y dilución.', 'Objetivo de niveles.', 'Ajuste renal: intervalo frente a dosis reducida.']
  },
  {
    id: 'dalbavancina',
    nombre: 'Dalbavancina',
    marca: 'Xydalba',
    vias: 'IV',
    familia: 'Glucopéptidos',
    grupo: 'Lipoglucopéptido',
    eucast: 'Dalbavancina',
    clave: ['Una o dos dosis', 'Solo IV', 'Reservar'],
    actua: 'Lipoglucopéptido: bloquea la síntesis de la pared de los grampositivos. Vida media de semanas.',
    usoRestringido: 'Uso restringido: infección por grampositivos para alta precoz o sin vía para tratamiento largo. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: '≥30', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección de piel y partes blandas. Alternativa: 1.000 mg el día 1 y 500 mg el día 8.',
        por: {
          n: ['1.500 mg en dosis única, en 500 ml SG 5 % en 30 min', 'Dalbavancina 1.500 mg en 500 ml SG 5 % IV en 30 min (dosis única).'],
          g: ['1.000 mg en dosis única (o 750 mg el día 1 y 375 mg el día 8)', 'Dalbavancina 1.000 mg en 250 ml SG 5 % IV en 30 min (dosis única).'],
          hd: ['1.500 mg en dosis única; sin ajuste (no se elimina en la sesión)', 'Dalbavancina 1.500 mg en 500 ml SG 5 % IV en 30 min (dosis única).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Fuera de ficha técnica: osteomielitis, infección protésica o consolidación de endocarditis o bacteriemia.',
        por: {
          n: ['1.500 mg el día 1 y 1.500 mg el día 8', 'Dalbavancina 1.500 mg en 500 ml SG 5 % IV en 30 min los días 1 y 8.'],
          g: ['1.000 mg el día 1 y 1.000 mg el día 8', 'Dalbavancina 1.000 mg en 250 ml SG 5 % IV en 30 min los días 1 y 8.', 'aviso'],
          hd: ['1.500 mg el día 1 y 1.500 mg el día 8', 'Dalbavancina 1.500 mg en 500 ml SG 5 % IV en 30 min los días 1 y 8.']
        }
      }
    ],
    notaDosis: 'Permite el alta sin vía. Antes, controlar bien el foco: la dosis no se puede retirar.',
    especiales: [],
    pasoVO: 'Sin equivalente oral; una dosis cubre unas 2 semanas.',
    presentacion: 'Vial 500 mg (polvo).',
    diluyentes: ['SG 5 %'],
    diluNota: 'Solo SG 5 %: con SF precipita. Reconstituir cada vial con 25 ml de agua para inyección (20 mg/ml) y diluir a 1–5 mg/ml.',
    administracion: 'Perfusión IV en 30 min. Más rápido, reacción por liberación de histamina (enrojecimiento).',
    cubre: ['S. aureus, también SARM', 'Estafilococo coagulasa negativo', 'Estreptococos', 'E. faecalis sensible a vancomicina'],
    variable: ['E. faecium sensible a vancomicina'],
    noCubre: ['Gramnegativos', 'Enterococcus resistente a vancomicina (VanA)', 'Anaerobios gramnegativos'],
    contra: 'Alergia a glucopéptidos (vancomicina, teicoplanina).',
    adversos: ['Náuseas, diarrea, cefalea.', 'Reacción infusional si se pasa rápido.', 'Elevación de transaminasas.', 'Colitis por C. difficile.'],
    interacciones: ['Sin interacciones relevantes conocidas.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM; la vida media larga sostiene el efecto.'],
      ['Vida media', 'Unas 2 semanas.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en piel, hueso y sinovial. Escasa en LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, buscar colección o foco no controlado.']
    ],
    fuentes: ['Ficha técnica de Xydalba (CIMA, AEMPS), apartados 4.2 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 1 g IV día 1 y 0,5 g día 8 si precisa.', 'Dosis de 1.500 mg días 1 y 8 en osteomielitis: ensayo de Rappo et al., Open Forum Infect Dis 2019.'],
    pendiente: ['Dosis alta (fuera de ficha técnica) y ajuste con ClCr <30.', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'oritavancina',
    nombre: 'Oritavancina',
    marca: 'Tenkasi',
    vias: 'IV',
    familia: 'Glucopéptidos',
    grupo: 'Lipoglucopéptido',
    eucast: 'Oritavancina',
    clave: ['Dosis única', 'Solo IV', 'Reservar'],
    actua: 'Lipoglucopéptido: bloquea la síntesis de la pared y rompe la membrana de los grampositivos. Una sola dosis cubre el tratamiento.',
    usoRestringido: 'Uso restringido: infección de piel por grampositivos para alta precoz. Consultar con el equipo de antimicrobianos.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: [
            '1.200 mg en dosis única, en 1.000 ml SG 5 % en 3 h',
            'Oritavancina 1.200 mg en 1.000 ml SG 5 % IV en 3 h (dosis única).'
          ],
          hd: [
            '1.200 mg en dosis única; sin ajuste (poca experiencia)',
            'Oritavancina 1.200 mg en 1.000 ml SG 5 % IV en 3 h (dosis única).'
          ]
        }
      }
    ],
    notaDosis: 'Falsea las pruebas de coagulación (TTPa hasta 5 días, TP/INR 12–24 h). Heparina sódica IV contraindicada 5 días.',
    especiales: [
      [
        'Anticoagulación',
        'Con acenocumarol o warfarina, vigilar sangrado (sube su efecto). Con heparina IV, usar otra opción.'
      ]
    ],
    pasoVO: 'Sin equivalente oral; una dosis cubre todo el tratamiento.',
    presentacion: 'Vial 400 mg (polvo); 3 viales por dosis.',
    diluyentes: ['SG 5 %'],
    diluNota: 'Solo SG 5 %: con SF precipita. Reconstituir cada vial con 40 ml de agua para inyección y diluir en 1.000 ml.',
    administracion: 'Perfusión IV en 3 h.',
    cubre: ['S. aureus, también SARM', 'Estreptococos', 'E. faecalis', 'E. faecium (activa en el laboratorio; poca experiencia en bacteriemia y endocarditis)'],
    variable: ['Enterococcus resistente a vancomicina (confirmar sensibilidad)'],
    noCubre: ['Gramnegativos', 'Anaerobios gramnegativos'],
    contra: 'Alergia a glucopéptidos. Heparina sódica IV en los 5 días siguientes.',
    adversos: [
      'Náuseas, cefalea, diarrea.',
      'Reacción infusional.',
      'Osteomielitis: más fracasos en ensayos (no usar fuera de piel).',
      'Abscesos en el lugar de infección.'
    ],
    interacciones: ['Acenocumarol o warfarina: sube su efecto.', 'Heparina IV: contraindicada (falsea el TTPa).'],
    farma: [
      ['Objetivo', 'Concentración y área bajo la curva altas con una sola dosis.'],
      ['Vida media', 'Alrededor de 245 h (10 días).'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en piel y tejidos blandos.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Tenkasi (CIMA, AEMPS), apartados 4.2, 4.4 y 4.5.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 1,2 g IV dosis única en 3 h.'
    ],
    pendiente: ['Disponibilidad en el hospital.', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'daptomicina',
    nombre: 'Daptomicina',
    marca: 'Cubicin y EFG',
    vias: 'IV',
    familia: 'Lipopéptidos',
    grupo: 'Lipopéptido',
    eucast: 'Daptomicina',
    clave: ['Concentración-dependiente', 'Solo IV', 'Vigilar CPK'],
    actua: 'Lipopéptido: se inserta en la membrana de los grampositivos y la despolariza; bactericida rápido.',
    tramos: [
      { id: 'n', etq: '≥30', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección de piel sin bacteriemia: 4–6 mg/kg por dosis.',
        por: {
          n: ['6 mg/kg cada 24 h, en 50 ml SF 0,9 % en 30 min', 'Daptomicina 6 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['6 mg/kg cada 48 h', 'Daptomicina 6 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 48 h.'],
          hd: ['6 mg/kg cada 48 h, después de la sesión los días de diálisis', 'Daptomicina 6 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 48 h (tras la hemodiálisis).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Bacteriemia o endocarditis por S. aureus, infección de material protésico, osteomielitis o Enterococcus (10–12 mg/kg).',
        por: {
          n: ['8–10 mg/kg cada 24 h, en 50 ml SF 0,9 % en 30 min', 'Daptomicina 10 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 24 h.'],
          g: ['8–10 mg/kg cada 48 h', 'Daptomicina 10 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 48 h.'],
          hd: ['8–10 mg/kg cada 48 h, después de la sesión', 'Daptomicina 10 mg/kg en 50 ml SF 0,9 % IV en 30 min cada 48 h (tras la hemodiálisis).']
        }
      }
    ],
    notaDosis: 'Peso real. CPK basal y semanal (dos veces por semana si hay insuficiencia renal o estatina). Suspender si CPK >5 veces el límite con síntomas o >10 veces sin síntomas.',
    especiales: [
      ['Estatinas', 'Suspenderlas mientras dure el tratamiento.'],
      ['Obesidad', 'Peso real (algunos centros usan peso ajustado en obesidad mórbida).']
    ],
    pasoVO: 'Sin equivalente oral: en grampositivos, según antibiograma (linezolid, cotrimoxazol, levofloxacino con rifampicina, amoxicilina).',
    presentacion: 'Vial 350 mg y 500 mg (polvo).',
    diluyentes: ['SF 0,9 %', 'Ringer lactato'],
    diluNota: 'No compatible con soluciones glucosadas. Reconstituir sin agitar (espuma) y diluir en 50 ml.',
    administracion: 'Perfusión IV en 30 min o IV directa en 2 min.',
    cubre: ['S. aureus, también SARM', 'Estafilococo coagulasa negativo', 'Estreptococos', 'Enterococcus faecalis y faecium, también resistente a vancomicina'],
    noCubre: ['Gramnegativos', 'Neumonía (el surfactante la inactiva)', 'Anaerobios gramnegativos'],
    espectroNota: 'No usar en neumonía. En bacteriemia persistente, pensar en resistencia y combinar (con betalactámico o fosfomicina).',
    contra: 'Alergia a daptomicina.',
    adversos: ['Miopatía con subida de CPK; rabdomiólisis rara.', 'Neumonía eosinofílica (fiebre, disnea, infiltrados).', 'Falsa prolongación del TP/INR con algunos reactivos.', 'Diarrea; colitis por C. difficile.'],
    interacciones: ['Estatinas y fibratos: más miopatía; suspender la estatina.', 'Anticoagulantes: puede falsear el INR (sacar la muestra justo antes de la dosis).'],
    farma: [
      ['Objetivo', 'Concentración máxima y área bajo la curva: una dosis alta al día.'],
      ['Vida media', '8–9 h; eliminación renal.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en sangre, endocardio, piel y hueso. Mala en pulmón (inactivada) y LCR.'],
      ['Respuesta esperable', 'Hemocultivos negativos en 48–72 h en bacteriemia; si no, buscar foco y comprobar CIM.']
    ],
    fuentes: ['Ficha técnica de Cubicin (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis.', 'Dosis altas en bacteriemia y enterococo: guía IDSA 2011 de SARM y documento de consenso SEIMC.'],
    pendiente: ['Dosis alta 8–10 mg/kg (12 mg/kg en enterococo), por encima de la ficha técnica.', 'Peso en obesidad.']
  },
  {
    id: 'linezolid',
    nombre: 'Linezolid',
    marca: 'Zyvoxid y EFG',
    vias: 'IV, VO',
    familia: 'Oxazolidinonas',
    grupo: 'Oxazolidinona',
    eucast: 'Linezolid',
    clave: ['VO = IV', 'Vigilar hemograma', 'Embarazo: evitar'],
    actua: 'Oxazolidinona: se une al ribosoma (50S) y frena la síntesis de proteínas de los grampositivos; bacteriostático, frena toxinas.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        por: {
          n: ['600 mg cada 12 h en 60 min (bolsa lista para usar)', 'Linezolid 600 mg (300 ml, 2 mg/ml) IV en 60 min cada 12 h.'],
          hd: ['600 mg cada 12 h; los días de diálisis, una dosis al acabar la sesión', 'Linezolid 600 mg (300 ml, 2 mg/ml) IV en 60 min cada 12 h (una tras la hemodiálisis).']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        por: {
          n: ['600 mg cada 12 h, con o sin comida'],
          hd: ['600 mg cada 12 h; una dosis tras la sesión']
        }
      }
    ],
    notaDosis: 'Hemograma semanal: trombopenia y anemia a partir de 10–14 días, antes con insuficiencia renal. Más de 28 días: neuropatía óptica y periférica.',
    especiales: [
      ['Insuficiencia renal grave', 'Sin ajuste, pero se acumulan sus metabolitos: más trombopenia; vigilar.']
    ],
    pasoVO: 'Misma molécula: 600 mg cada 12 h VO (absorción completa).',
    presentacion: 'Bolsa IV 600 mg/300 ml (2 mg/ml). Comprimidos 600 mg. Suspensión 100 mg/5 ml.',
    diluyentes: ['Sin diluir'],
    diluNota: 'Bolsa lista para usar.',
    administracion: 'Perfusión IV en 30–120 min.',
    cubre: ['S. aureus, también SARM', 'Estafilococo coagulasa negativo', 'Enterococcus, también resistente a vancomicina', 'Estreptococos y neumococo', 'Nocardia, Listeria', 'M. tuberculosis multirresistente (en combinación)'],
    noCubre: ['Gramnegativos', 'Anaerobios gramnegativos'],
    espectroNota: 'Buena opción en neumonía por SARM.',
    contra: 'Alergia a linezolid. IMAO o en las 2 semanas siguientes. Hipertensión no controlada, feocromocitoma o tirotoxicosis (salvo vigilancia de la presión arterial).',
    adversos: ['Trombopenia, anemia (tratamientos largos).', 'Neuropatía óptica y periférica (más de 28 días).', 'Síndrome serotoninérgico con antidepresivos.', 'Acidosis láctica, hipoglucemia, hiponatremia.', 'Diarrea, lengua negra, sabor alterado.'],
    interacciones: ['ISRS, IRSN, tricíclicos, tramadol, fentanilo, triptanes: síndrome serotoninérgico; evitar o vigilar.', 'IMAO: contraindicado.', 'Simpaticomiméticos (pseudoefedrina, dopamina, noradrenalina): suben la presión; ajustar.', 'Alimentos con mucha tiramina (quesos curados, embutidos): evitar grandes cantidades.', 'Rifampicina: baja el linezolid.', 'Insulina y antidiabéticos: hipoglucemia.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: 2 dosis al día.'],
      ['Vida media', '5–7 h; metabolismo no hepático por CYP y eliminación renal.'],
      ['Vía oral', 'Absorción 100 %: la VO equivale a la IV.'],
      ['Difusión', 'Muy buena en pulmón, piel, hueso y LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: ['Ficha técnica de Zyvoxid (CIMA, AEMPS), apartados 4.2, 4.3, 4.4 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,6 g × 2 VO o IV.'],
    pendiente: ['Hemodiálisis: dosis tras la sesión.']
  },
  {
    id: 'tedizolid',
    nombre: 'Tedizolid',
    marca: 'Sivextro',
    vias: 'IV, VO',
    familia: 'Oxazolidinonas',
    grupo: 'Oxazolidinona',
    eucast: 'Tedizolid',
    clave: ['VO = IV', 'Una dosis al día', 'Reservar'],
    actua: 'Oxazolidinona: frena la síntesis de proteínas de los grampositivos. Menos mielotóxica que linezolid en tratamientos cortos.',
    usoRestringido: 'Uso restringido: infección de piel por grampositivos (6 días) cuando linezolid no es adecuado. Consultar con el equipo de antimicrobianos.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: '6 días en infección de piel y partes blandas.',
        por: {
          n: [
            '200 mg cada 24 h, en 250 ml SF 0,9 % en 60 min',
            'Tedizolid 200 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h.'
          ],
          hd: ['200 mg cada 24 h; sin ajuste', 'Tedizolid 200 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h.']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        por: { n: ['200 mg cada 24 h, con o sin comida'], hd: ['200 mg cada 24 h'] }
      }
    ],
    notaDosis: 'Sin ajuste renal ni hepático. Menos interacción con antidepresivos que linezolid.',
    especiales: [['Neutropenia', 'Poca experiencia: preferir otra opción.']],
    pasoVO: 'Misma molécula: 200 mg cada 24 h VO.',
    presentacion: 'Vial 200 mg (polvo). Comprimidos 200 mg.',
    diluyentes: ['SF 0,9 %'],
    diluNota: 'Reconstituir con 4 ml de agua para inyección y diluir en 250 ml de SF. No compatible con Ringer lactato.',
    administracion: 'Perfusión IV en 60 min.',
    cubre: ['S. aureus, también SARM', 'Estreptococos', 'E. faecalis', 'E. faecium (activo en el laboratorio; poca experiencia en bacteriemia y endocarditis)'],
    variable: ['Enterococcus resistente a vancomicina (confirmar sensibilidad)'],
    noCubre: ['Gramnegativos', 'Anaerobios gramnegativos'],
    contra: 'Alergia a tedizolid.',
    adversos: ['Náuseas, cefalea, diarrea.', 'Trombopenia y neuropatía en tratamientos largos (menos datos).'],
    interacciones: [
      'Sustratos de BCRP (rosuvastatina, metotrexato): pueden subir con la vía oral.',
      'ISRS e IMAO: menor riesgo serotoninérgico que linezolid, vigilar.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: una dosis al día.'],
      ['Vida media', '12 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción 90 %: la VO equivale a la IV.'],
      ['Difusión', 'Buena en piel, tejidos blandos y pulmón.'],
      ['Respuesta esperable', 'Mejoría de la lesión en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de Sivextro (CIMA, AEMPS), apartados 4.2 y 6.6.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,2 g × 1 VO o IV.'
    ],
    pendiente: ['Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'fosfomicina',
    nombre: 'Fosfomicina',
    marca: 'Fosfocina (IV), Monurol (oral) y EFG',
    vias: 'IV, VO',
    familia: 'Fosfonatos',
    grupo: 'Derivado del ácido fosfónico',
    eucast: 'Fosfomicina',
    clave: ['Tiempo-dependiente', 'Carga de sodio', 'Embarazo: puede usarse'],
    actua: 'Bloquea el primer paso de la síntesis de la pared bacteriana (enzima MurA). Sin resistencia cruzada con otras familias.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '40–50', min: 40 },
      { id: 'l', etq: '30–39', min: 30 },
      { id: 'k', etq: '20–29', min: 20 },
      { id: 'j', etq: '10–19', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'ITU complicada o pielonefritis (12–16 g al día). En tramos reducidos, carga de 8 g.',
        por: {
          n: ['4 g cada 8 h, en 250 ml SG 5 % en 60 min', 'Fosfomicina 4 g en 250 ml SG 5 % IV en 60 min cada 8 h.'],
          m: ['Carga 8 g; después 4 g cada 12 h (70 %)', 'Fosfomicina 4 g en 250 ml SG 5 % IV en 60 min cada 12 h (carga 8 g).'],
          l: ['Carga 8 g; después 3,5 g cada 12 h (60 %)', 'Fosfomicina 3,5 g en 250 ml SG 5 % IV en 60 min cada 12 h (carga 8 g).'],
          k: ['Carga 8 g; después 2,5 g cada 12 h (40 %)', 'Fosfomicina 2,5 g en 250 ml SG 5 % IV en 60 min cada 12 h (carga 8 g).'],
          j: ['Carga 8 g; después 2,5 g cada 24 h (20 %)', 'Fosfomicina 2,5 g en 250 ml SG 5 % IV en 60 min cada 24 h (carga 8 g).'],
          g: ['Carga 8 g; después 1 g cada 24 h (10 %)', 'Fosfomicina 1 g en 100 ml SG 5 % IV en 30 min cada 24 h (carga 8 g).'],
          hd: ['Carga 8 g; después 2 g al acabar cada sesión', 'Fosfomicina 2 g en 100 ml SG 5 % IV en 30 min tras cada hemodiálisis (carga 8 g).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Bacteriemia, osteomielitis, meningitis o tratamiento combinado de multirresistentes (16–24 g al día).',
        por: {
          n: ['8 g cada 8 h, en 500 ml SG 5 % en 2 h', 'Fosfomicina 8 g en 500 ml SG 5 % IV en 2 h cada 8 h.'],
          m: ['Carga 8 g; después 8 g cada 12 h', 'Fosfomicina 8 g en 500 ml SG 5 % IV en 2 h cada 12 h (carga 8 g).'],
          l: ['Carga 8 g; después 5 g cada 8 h', 'Fosfomicina 5 g en 250 ml SG 5 % IV en 60 min cada 8 h (carga 8 g).'],
          k: ['Carga 8 g; después 5 g cada 12 h', 'Fosfomicina 5 g en 250 ml SG 5 % IV en 60 min cada 12 h (carga 8 g).'],
          j: ['Carga 8 g; después 2,5 g cada 12 h', 'Fosfomicina 2,5 g en 250 ml SG 5 % IV en 60 min cada 12 h (carga 8 g).'],
          g: ['Carga 8 g; después 2,5 g cada 24 h', 'Fosfomicina 2,5 g en 250 ml SG 5 % IV en 60 min cada 24 h (carga 8 g).'],
          hd: ['Carga 8 g; después 2 g al acabar cada sesión', 'Fosfomicina 2 g en 100 ml SG 5 % IV en 30 min tras cada hemodiálisis (carga 8 g).']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral (trometamol)',
        via: 'VO',
        cuando: 'Solo ITU baja. En cistitis complicada o por BLEE: 3 g cada 48–72 h, 3 dosis (fuera de ficha técnica).',
        por: {
          n: ['Cistitis: 3 g en dosis única, en ayunas y tras vaciar la vejiga'],
          j: ['3 g en dosis única'],
          g: ['No usar', '', 'aviso'],
          hd: ['No usar', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Cada gramo IV lleva unos 330 mg de sodio (12 g al día ≈ 4 g de sodio): cuidado en insuficiencia cardiaca, cirrosis y HTA. Potasio cada 48–72 h.',
    especiales: [
      ['Insuficiencia cardiaca o cirrosis con ascitis', 'Sobrecarga de sodio: valorar otra opción o vigilar balance y peso.']
    ],
    pasoVO: 'La oral (trometamol) solo sirve en ITU baja. Fuera de ella, según antibiograma.',
    presentacion: 'Vial IV 1 g y 4 g (fosfomicina disódica). Sobres 3 g (trometamol). Cápsulas 500 mg (cálcica).',
    diluyentes: ['SG 5 %', 'Agua para inyección'],
    diluNota: 'Reconstituir y diluir: 4 g en 100–250 ml; 8 g en 200–500 ml.',
    administracion: 'Perfusión IV: 4 g en 30–60 min; 8 g en 60–120 min. Sobre oral disuelto en agua, en ayunas.',
    cubre: ['E. coli, también con BLEE', 'E. faecalis', 'S. aureus, también SARM'],
    variable: ['Klebsiella y Proteus', 'Enterobacterias con AmpC o carbapenemasa (según el antibiograma)', 'Pseudomonas (solo combinada)'],
    noCubre: ['Acinetobacter', 'Anaerobios', 'Atípicos', 'Morganella'],
    espectroNota: 'IV, mejor combinada: la resistencia aparece rápido en monoterapia.',
    contra: 'Alergia a fosfomicina. Oral: ClCr <10.',
    adversos: ['Sobrecarga de sodio y edema.', 'Hipopotasemia (frecuente).', 'Diarrea; colitis por C. difficile.', 'Flebitis.', 'Elevación de transaminasas.'],
    interacciones: ['Metoclopramida y comida: bajan la absorción de la oral.', 'Diuréticos de asa y tiazidas: más hipopotasemia.'],
    farma: [
      ['Objetivo', 'Tiempo por encima de la CIM (en Enterobacterias, también área bajo la curva): 3 dosis al día.'],
      ['Vida media', '2 h; eliminación renal sin metabolizar.'],
      ['Vía oral', 'Trometamol: absorción 35–40 %, pero niveles altos en orina 1–2 días.'],
      ['Difusión', 'Muy buena: orina, hueso, LCR, pulmón, abscesos y biopelículas.'],
      ['Respuesta esperable', 'En cistitis, mejoría en 1–3 días; en infección grave, 48–72 h.']
    ],
    fuentes: ['Fichas técnicas de Fosfocina IV y Monurol (CIMA, AEMPS), apartados 4.2 y 4.4.', 'Recomendaciones de la EMA (2020) sobre fosfomicina IV: dosis y ajuste renal.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis.'],
    pendiente: ['ClCr 40–50: la ficha técnica no ajusta por encima de 40; aquí se reduce al 70 % desde 50.', 'Dosis por tramo renal (redondeo del porcentaje diario de la ficha técnica).', 'Volumen y tiempo de perfusión.', 'Cistitis por BLEE: 3 g cada 48–72 h.']
  },
  {
    id: 'doxiciclina',
    nombre: 'Doxiciclina',
    marca: 'Vibracina, Proderma y EFG',
    vias: 'VO',
    familia: 'Tetraciclinas',
    grupo: 'Tetraciclina',
    eucast: 'Doxiciclina',
    clave: ['VO: buena absorción', 'Fotosensibilidad', 'Embarazo: evitar'],
    actua: 'Tetraciclina: se une al ribosoma (30S) y frena la síntesis de proteínas; bacteriostática.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        cuando: 'Primera dosis 200 mg en infección moderada o grave.',
        por: {
          n: ['100 mg cada 12 h'],
          hd: ['100 mg cada 12 h; sin ajuste']
        }
      }
    ],
    notaDosis: 'Sin ajuste renal. Tomar con un vaso de agua, de pie o sentado, y no tumbarse en 30 min (úlcera esofágica).',
    especiales: [],
    pasoVO: 'Es oral. La absorción es casi completa: sirve como paso a VO en neumonía (atípicos) o infección de piel por SARM sensible.',
    presentacion: 'Comprimidos y cápsulas 100 mg.',
    diluyentes: [],
    administracion: 'Oral con agua; puede tomarse con comida (no con lácteos). Separar 2–3 h de calcio, hierro, magnesio y antiácidos.',
    cubre: ['Atípicos: Mycoplasma, Chlamydophila, Legionella', 'Rickettsia, Coxiella, Borrelia, Leptospira, Brucella (combinada)', 'Chlamydia trachomatis', 'S. aureus sensible a meticilina', 'H. influenzae y M. catarrhalis', 'Vibrio, Treponema (alternativa)'],
    variable: ['SARM (muchos comunitarios son sensibles)', 'Estreptococos y neumococo (resistencia frecuente)'],
    noCubre: ['Pseudomonas y Proteus', 'Enterobacterias (poco fiable)', 'Enterococcus'],
    espectroNota: 'De elección en fiebre botonosa, fiebre Q, enfermedad de Lyme precoz y uretritis por Chlamydia.',
    contra: 'Alergia a tetraciclinas. Embarazo (2.º y 3.er trimestre) y niños menores de 8 años. Con isotretinoína (hipertensión intracraneal).',
    adversos: ['Esofagitis y úlcera esofágica.', 'Fotosensibilidad: evitar el sol.', 'Náuseas, epigastralgia.', 'Hipertensión intracraneal (rara).'],
    interacciones: ['Calcio, hierro, magnesio, zinc, antiácidos, sevelámero: separar 2–3 h.', 'Rifampicina, carbamazepina, fenitoína, barbitúricos: bajan la doxiciclina.', 'Acenocumarol o warfarina: puede subir el INR.', 'Retinoides: hipertensión intracraneal.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: 2 dosis al día.'],
      ['Vida media', '18–22 h; eliminación biliar e intestinal (no se acumula en insuficiencia renal).'],
      ['Vía oral', 'Absorción >90 %.'],
      ['Difusión', 'Muy buena en tejidos, pulmón, próstata y bilis. Escasa en LCR.'],
      ['Respuesta esperable', 'En rickettsiosis, fiebre fuera en 48–72 h (si no, replantear el diagnóstico).']
    ],
    fuentes: ['Ficha técnica de Vibracina (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis.'],
    pendiente: ['Doxiciclina IV: ¿disponible en el hospital?', 'Dosis de 200 mg cada 12 h en infección grave (S. aureus, brucelosis).']
  },
  {
    id: 'tigeciclina',
    nombre: 'Tigeciclina',
    marca: 'Tygacil y EFG',
    vias: 'IV',
    familia: 'Tetraciclinas',
    grupo: 'Glicilciclina',
    eucast: 'Tigeciclina',
    clave: ['Solo IV', 'Niveles bajos en sangre', 'Reservar'],
    actua: 'Derivado de tetraciclina: frena la síntesis de proteínas (30S); escapa a los mecanismos de resistencia de las tetraciclinas.',
    usoRestringido: 'Uso restringido: más mortalidad que otros antibióticos en ensayos. Solo sin alternativa (multirresistentes), y no en bacteriemia ni neumonía. Consultar con el equipo de antimicrobianos.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección intraabdominal o de piel complicadas.',
        por: {
          n: [
            'Carga 100 mg; después 50 mg cada 12 h, en 100 ml SF 0,9 % en 30–60 min',
            'Tigeciclina 50 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 100 mg).'
          ],
          hd: [
            'Sin ajuste: carga 100 mg; después 50 mg cada 12 h',
            'Tigeciclina 50 mg en 100 ml SF 0,9 % IV en 30 min cada 12 h (carga 100 mg).'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Fuera de ficha técnica: multirresistentes graves, en combinación.',
        por: {
          n: [
            'Carga 200 mg; después 100 mg cada 12 h',
            'Tigeciclina 100 mg en 100 ml SF 0,9 % IV en 60 min cada 12 h (carga 200 mg).'
          ],
          hd: [
            'Carga 200 mg; después 100 mg cada 12 h',
            'Tigeciclina 100 mg en 100 ml SF 0,9 % IV en 60 min cada 12 h (carga 200 mg).'
          ]
        }
      }
    ],
    notaDosis: 'Sin ajuste renal. Fibrinógeno y transaminasas al empezar y semanal.',
    especiales: [['Insuficiencia hepática grave (Child-Pugh C)', 'Carga 100 mg; después 25 mg cada 12 h.']],
    pasoVO: 'Sin equivalente oral: según antibiograma (doxiciclina o minociclina si son sensibles).',
    presentacion: 'Vial 50 mg (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 5,3 ml y diluir en 100 ml (máximo 1 mg/ml: la carga de 200 mg, en 250 ml). Se vuelve anaranjada; si es verde o negra, desechar.',
    administracion: 'Perfusión IV en 30–60 min.',
    cubre: [
      'S. aureus, también SARM',
      'Enterococcus, también resistente a vancomicina',
      'Enterobacterias con BLEE o carbapenemasa',
      'Acinetobacter baumannii',
      'Anaerobios',
      'Atípicos, Stenotrophomonas'
    ],
    noCubre: ['Pseudomonas aeruginosa', 'Proteus, Morganella y Providencia'],
    espectroNota: 'Niveles en sangre y orina bajos: mala opción en bacteriemia e ITU.',
    contra: 'Alergia a tetraciclinas. Embarazo y menores de 8 años.',
    adversos: [
      'Náuseas y vómitos (muy frecuentes).',
      'Hipofibrinogenemia y alargamiento del TP (sangrado).',
      'Pancreatitis aguda.',
      'Hepatotoxicidad.',
      'Fotosensibilidad.'
    ],
    interacciones: [
      'Acenocumarol o warfarina: vigilar INR.',
      'Tacrolimus, ciclosporina: pueden subir; niveles.',
      'Anticonceptivos orales: pueden perder eficacia.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', 'Alrededor de 40 h; eliminación biliar.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Muy alta en tejidos y bilis; baja en sangre, orina y LCR.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h; si no, cambiar.']
    ],
    fuentes: [
      'Ficha técnica de Tygacil (CIMA, AEMPS), apartados 4.2, 4.4 y 4.8.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: carga 0,1 g; después 50 mg × 2 IV.'
    ],
    pendiente: ['Dosis alta (fuera de ficha técnica).', 'Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'metronidazol',
    nombre: 'Metronidazol',
    marca: 'Flagyl y EFG',
    vias: 'IV, VO',
    familia: 'Nitroimidazoles',
    grupo: 'Nitroimidazol',
    eucast: 'Metronidazol',
    clave: ['VO = IV', 'Anaerobios', 'Sin alcohol'],
    actua: 'Nitroimidazol: dentro de anaerobios y protozoos forma radicales que rompen el ADN. Bactericida.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Infección intraabdominal, absceso, pie diabético (con otro antibiótico que cubra aerobios).',
        por: {
          n: [
            '500 mg cada 8 h, bolsa lista de 100 ml en 30–60 min',
            'Metronidazol 500 mg en 100 ml (bolsa lista) IV en 30 min cada 8 h.'
          ],
          hd: [
            '500 mg cada 8 h; dar tras la sesión',
            'Metronidazol 500 mg en 100 ml (bolsa lista) IV en 30 min cada 8 h (una tras la hemodiálisis).'
          ]
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'C. difficile leve sin acceso a vancomicina o fidaxomicina: 500 mg cada 8 h, 10 días. Vaginosis o tricomonas: 500 mg cada 12 h, 7 días (tricomonas, 2 g dosis única). Giardia: 500 mg cada 8 h, 5–7 días.',
        por: { n: ['500 mg cada 8 h'], hd: ['500 mg cada 8 h; dar tras la sesión'] }
      }
    ],
    notaDosis: 'Sin ajuste renal. En absceso hepático amebiano: 750 mg cada 8 h, 7–10 días, y después un amebicida intraluminal.',
    especiales: [
      ['Insuficiencia hepática grave (Child-Pugh C)', 'Reducir a la mitad (500 mg cada 12 h).'],
      ['Tratamientos >10 días', 'Vigilar neuropatía y síntomas neurológicos.']
    ],
    pasoVO: 'Misma molécula: 500 mg cada 8 h VO (absorción completa).',
    presentacion: 'Bolsa 500 mg/100 ml (5 mg/ml). Comprimidos 250 mg. Óvulos y gel vaginal.',
    diluyentes: ['Sin diluir'],
    diluNota: 'La bolsa viene lista: no diluir ni refrigerar (precipita).',
    administracion: 'Perfusión IV en 30–60 min (5 ml/min como máximo).',
    cubre: [
      'Anaerobios gramnegativos (Bacteroides, Prevotella, Fusobacterium)',
      'Clostridium y C. difficile',
      'Trichomonas, Giardia, Entamoeba histolytica',
      'Gardnerella (vaginosis)',
      'H. pylori (en combinación)'
    ],
    noCubre: ['Aerobios grampositivos y gramnegativos', 'Cutibacterium acnes, Actinomyces', 'Lactobacillus'],
    espectroNota: 'Innecesario si ya se usa piperacilina-tazobactam, amoxicilina-clavulánico o un carbapenémico (cubren anaerobios).',
    contra: 'Alergia a nitroimidazoles. Primer trimestre del embarazo (evitar si hay alternativa).',
    adversos: [
      'Sabor metálico, náuseas.',
      'Efecto antabús con alcohol (hasta 48 h después).',
      'Neuropatía periférica y encefalopatía (cerebelosa) en tratamientos largos.',
      'Orina oscura.'
    ],
    interacciones: [
      'Acenocumarol o warfarina: sube mucho el INR; vigilar.',
      'Alcohol: reacción tipo disulfiram.',
      'Litio, busulfán, fenitoína: pueden subir.',
      'Fármacos que alargan el QT: vigilar.'
    ],
    farma: [
      ['Objetivo', 'Concentración máxima respecto a la CIM.'],
      ['Vida media', '8 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción casi completa: la VO equivale a la IV.'],
      ['Difusión', 'Excelente: abscesos, cerebro, LCR, hueso, bilis.'],
      ['Respuesta esperable', 'Mejoría en 48–72 h.']
    ],
    fuentes: [
      'Ficha técnica de metronidazol (CIMA, AEMPS), apartados 4.2, 4.4 y 4.5.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,5 g × 3 IV o VO.'
    ],
    pendiente: ['Dosis en insuficiencia hepática grave.']
  },
  {
    id: 'rifampicina',
    nombre: 'Rifampicina',
    marca: 'Rifaldin y EFG',
    vias: 'IV, VO',
    familia: 'Rifamicinas',
    grupo: 'Rifamicina',
    eucast: 'Rifampicina',
    clave: ['Nunca sola', 'Muchas interacciones', 'Orina naranja'],
    actua: 'Rifamicina: bloquea la ARN polimerasa bacteriana. Penetra en biopelículas: útil en infecciones de prótesis.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Infección de prótesis articular o valvular por estafilococo, brucelosis, siempre combinada. En ayunas (1 h antes o 2 h después de comer).',
        por: {
          n: ['600 mg cada 24 h (o 300–450 mg cada 12 h)'],
          hd: ['600 mg cada 24 h; sin ajuste']
        }
      },
      {
        id: 'iv',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Si no puede tomar por boca.',
        por: {
          n: [
            '600 mg cada 24 h, en 500 ml SG 5 % en 3 h',
            'Rifampicina 600 mg en 500 ml SG 5 % IV en 3 h cada 24 h.'
          ],
          hd: ['600 mg cada 24 h; sin ajuste', 'Rifampicina 600 mg en 500 ml SG 5 % IV en 3 h cada 24 h.']
        }
      }
    ],
    notaDosis: 'Nunca en monoterapia (resistencia rápida). En prótesis, empezar cuando la bacteriemia se haya negativizado y el foco esté drenado. Transaminasas y hemograma al inicio y cada 2–4 semanas.',
    especiales: [
      [
        'Insuficiencia hepática',
        'Evitar en la grave; en la leve o moderada, vigilar transaminasas y bilirrubina.'
      ]
    ],
    pasoVO: 'Misma molécula: 600 mg cada 24 h VO.',
    presentacion: 'Vial 600 mg (polvo con disolvente). Cápsulas 300 mg. Suspensión 100 mg/5 ml.',
    diluyentes: ['SG 5 %', 'SF 0,9 %'],
    diluNota: 'Reconstituir con el disolvente (10 ml) y diluir en 500 ml.',
    administracion: 'Perfusión IV en 2–3 h.',
    cubre: ['Brucella', 'Neisseria meningitidis (profilaxis de contactos)', 'Micobacterias'],
    variable: ['S. aureus, también SARM, y estafilococo coagulasa negativo (biopelícula, siempre combinada)', 'Atípicos (solo Legionella)'],
    noCubre: ['Enterobacterias y Pseudomonas', 'Enterococcus (en general)'],
    contra: 'Alergia a rifamicinas. Ictericia. Con inhibidores de la proteasa del VIH, lurasidona, voriconazol y otros sustratos clave.',
    adversos: [
      'Coloración naranja de orina, lágrimas y lentes de contacto.',
      'Hepatotoxicidad (más con isoniazida o alcohol).',
      'Síndrome pseudogripal, trombopenia y fracaso renal con dosis intermitentes.',
      'Náuseas, exantema.'
    ],
    interacciones: [
      'Inductor potente (CYP3A4, 2C9, P-gp): baja muchos fármacos hasta 2 semanas después de retirarla.',
      'ACOD, acenocumarol, tacrolimus, ciclosporina, corticoides, anticonceptivos, azoles, opioides, antirretrovirales: bajan; revisar toda la medicación.',
      'Pedir ayuda a farmacia antes de empezar.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', '2–5 h; metabolismo hepático y eliminación biliar.'],
      ['Vía oral', 'Absorción alta en ayunas.'],
      ['Difusión', 'Excelente: hueso, biopelícula, abscesos, LCR, dentro de las células.'],
      ['Respuesta esperable', 'Contribuye a la curación de la infección protésica a semanas.']
    ],
    fuentes: [
      'Ficha técnica de Rifaldin (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 0,6 g × 1 VO o IV.',
      'Guía IDSA 2013 de infección de prótesis articular.'
    ],
    pendiente: [
      'Dosis en prótesis (600 mg al día frente a 450 mg cada 12 h).',
      'Revisión de contraindicaciones por interacción.'
    ]
  },
  {
    id: 'rifaximina',
    nombre: 'Rifaximina',
    marca: 'Spiraxin, Zaxine',
    vias: 'VO',
    familia: 'Rifamicinas',
    grupo: 'Rifamicina no absorbible',
    eucast: null,
    clave: ['Solo VO', 'No se absorbe', 'Embarazo: evitar'],
    actua: 'Rifamicina que no se absorbe: actúa solo en la luz intestinal y reduce las bacterias productoras de amonio.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Encefalopatía hepática',
        via: 'VO',
        cuando: 'Prevención de recurrencias, añadida a lactulosa.',
        por: { n: ['550 mg cada 12 h, mantenido'], hd: ['550 mg cada 12 h; sin ajuste'] }
      },
      {
        id: 'vo',
        etq: 'Diarrea del viajero',
        via: 'VO',
        cuando: 'Sin fiebre ni sangre en heces.',
        por: { n: ['200 mg cada 8 h, 3 días'], hd: ['200 mg cada 8 h, 3 días'] }
      }
    ],
    notaDosis: 'Sin ajuste renal ni hepático. También usada en sobrecrecimiento bacteriano (400 mg cada 8 h, 10–14 días).',
    especiales: [],
    pasoVO: 'Es oral.',
    presentacion: 'Comprimidos 200 mg (Spiraxin) y 550 mg (Zaxine).',
    diluyentes: [],
    administracion: 'Oral, con o sin comida.',
    cubre: ['Bacterias intestinales productoras de amonio', 'E. coli enterotoxigénica (diarrea del viajero)'],
    noCubre: ['Infecciones sistémicas', 'Campylobacter, Shigella, Salmonella invasivas (diarrea con fiebre o sangre)'],
    contra: 'Alergia a rifamicinas. Obstrucción intestinal.',
    adversos: ['Náuseas, flatulencia.', 'Edema periférico y ascitis en cirróticos (raro).', 'C. difficile (raro).'],
    interacciones: ['Mínimas (no se absorbe). En insuficiencia hepática grave, vigilar ciclosporina y acenocumarol.'],
    farma: [
      ['Objetivo', 'Concentración alta en la luz intestinal.'],
      ['Vida media', 'No relevante (absorción <1 %).'],
      ['Vía oral', 'No se absorbe: actúa solo en el intestino.'],
      ['Difusión', 'Solo luz intestinal.'],
      ['Respuesta esperable', 'Menos ingresos por encefalopatía a meses.']
    ],
    fuentes: [
      'Fichas técnicas de Spiraxin y Zaxine (CIMA, AEMPS), apartados 4.1 y 4.2.',
      'Guía EASL 2022 de encefalopatía hepática.'
    ],
    pendiente: ['Revisión general de la ficha.']
  },
  {
    id: 'nitrofurantoina',
    nombre: 'Nitrofurantoína',
    marca: 'Furantoína',
    vias: 'VO',
    familia: 'Nitrofuranos',
    grupo: 'Nitrofurano',
    eucast: 'Nitrofurantoína',
    clave: ['Solo cistitis', 'Solo VO', 'Evitar con FG <45'],
    actua: 'Nitrofurano: las bacterias lo convierten en compuestos que dañan su ADN y ribosomas. Solo alcanza niveles útiles en orina.',
    tramos: [
      { id: 'n', etq: '≥45', min: 45 },
      { id: 'm', etq: '30–44', min: 30 },
      { id: 'g', etq: '<30', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Cistitis no complicada',
        via: 'VO',
        cuando: 'Con comida (mejor absorción y menos náuseas).',
        por: {
          n: ['50–100 mg cada 6–8 h, 5 días'],
          m: ['Solo tratamiento corto (5 días) si no hay alternativa', '', 'aviso'],
          g: ['Contraindicada (no llega a la orina y es más tóxica)', '', 'aviso'],
          hd: ['Contraindicada', '', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Profilaxis de ITU recurrente',
        via: 'VO',
        cuando: 'Tras descartar causa corregible. Revisar a los 6 meses.',
        por: {
          n: ['50–100 mg al acostarse'],
          m: ['Evitar (tratamiento largo)', '', 'aviso'],
          g: ['Contraindicada', '', 'aviso'],
          hd: ['Contraindicada', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Solo cistitis: no sirve en pielonefritis, prostatitis ni bacteriemia.',
    especiales: [
      ['Tratamientos largos', 'Vigilar tos, disnea (fibrosis pulmonar), transaminasas y neuropatía.'],
      ['Embarazo', 'Evitar a término (hemólisis en el recién nacido).']
    ],
    pasoVO: 'Es oral.',
    presentacion: 'Comprimidos 50 mg.',
    diluyentes: [],
    administracion: 'Oral, con comida.',
    cubre: ['E. coli (resistencia baja)', 'Enterococcus faecalis y faecium (también resistentes a vancomicina)', 'S. saprophyticus'],
    variable: ['Citrobacter, Klebsiella y Enterobacter, también con BLEE o AmpC (algunas)'],
    noCubre: ['Proteus, Morganella, Providencia, Serratia', 'Pseudomonas', 'Infecciones fuera de la vejiga'],
    contra: 'Alergia a nitrofuranos. FG <45 ml/min (salvo curso corto con 30–44). Déficit de G6PD. Embarazo a término.',
    adversos: [
      'Náuseas, cefalea.',
      'Reacción pulmonar aguda (fiebre, disnea, infiltrados) o crónica (fibrosis).',
      'Hepatitis crónica en tratamientos largos.',
      'Neuropatía periférica.',
      'Orina de color pardo.'
    ],
    interacciones: ['Antiácidos con magnesio: bajan la absorción.', 'Probenecid: baja la concentración en orina.'],
    farma: [
      ['Objetivo', 'Concentración alta en orina.'],
      ['Vida media', 'Alrededor de 20 min; eliminación renal.'],
      ['Vía oral', 'Buena absorción, mejor con comida.'],
      ['Difusión', 'Solo orina: niveles en sangre y tejidos insuficientes.'],
      ['Respuesta esperable', 'Menos síntomas en 48 h.']
    ],
    fuentes: [
      'Ficha técnica de Furantoína (CIMA, AEMPS), apartados 4.2 y 4.3.',
      'EUCAST Clinical Breakpoint Tables v16.0, tabla de dosis: 50–100 mg × 3–4 VO.'
    ],
    pendiente: ['Uso con FG 30–44.']
  },
  {
    id: 'fluconazol',
    nombre: 'Fluconazol',
    marca: 'Diflucan y EFG',
    vias: 'IV, VO',
    familia: 'Antifúngicos',
    grupo: 'Azol (triazol)',
    eucast: null,
    clave: ['VO = IV', 'Muchas interacciones', 'Embarazo: evitar'],
    actua: 'Azol: bloquea la síntesis de ergosterol de la membrana del hongo; fungistático frente a Candida.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'g', etq: '≤50', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Candidemia por especie sensible y paciente estable (o tras equinocandina). Carga 800 mg el primer día.',
        por: {
          n: ['Carga 800 mg; después 400 mg cada 24 h', 'Fluconazol 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h (primera dosis 800 mg).'],
          g: ['Carga 800 mg; después 200 mg cada 24 h (mitad)', 'Fluconazol 200 mg (100 ml, 2 mg/ml) IV en 30 min cada 24 h (primera dosis 800 mg).'],
          hd: ['Carga 800 mg; después 400 mg al acabar cada sesión', 'Fluconazol 400 mg (200 ml, 2 mg/ml) IV en 60 min tras cada hemodiálisis (primera dosis 800 mg).']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Criptococosis (tras inducción), C. glabrata sensible dependiente de dosis u obesidad: 12 mg/kg.',
        por: {
          n: ['800 mg cada 24 h', 'Fluconazol 800 mg (400 ml, 2 mg/ml) IV en 2 h cada 24 h.'],
          g: ['400 mg cada 24 h (mitad)', 'Fluconazol 400 mg (200 ml, 2 mg/ml) IV en 60 min cada 24 h.'],
          hd: ['800 mg al acabar cada sesión', 'Fluconazol 800 mg (400 ml, 2 mg/ml) IV en 2 h tras cada hemodiálisis.']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Con función renal normal. Candidiasis orofaríngea: 200 mg el día 1 y después 100 mg cada 24 h, 7–14 días. Esofágica: 200–400 mg cada 24 h, 14–21 días. ITU por Candida: 200–400 mg cada 24 h.',
        por: {
          n: ['Misma dosis que IV'],
          g: ['Mitad de dosis tras la carga'],
          hd: ['Dosis completa tras cada sesión']
        }
      }
    ],
    notaDosis: 'La VO equivale a la IV: pasar a oral en cuanto tolere. Candidemia: retirar catéter, fondo de ojo y hemocultivos hasta negativizar.',
    especiales: [
      ['Obesidad', 'Calcular por peso real: 12 mg/kg de carga y 6 mg/kg de mantenimiento.']
    ],
    pasoVO: 'Misma molécula: misma dosis por VO (absorción >90 %).',
    presentacion: 'Bolsa IV 200 mg/100 ml y 400 mg/200 ml (2 mg/ml). Cápsulas 50, 100, 150 y 200 mg. Suspensión.',
    diluyentes: ['Sin diluir'],
    diluNota: 'Bolsa lista para usar.',
    administracion: 'Perfusión IV a 10 ml/min como máximo (200 mg en 10–30 min); habitual en 30–60 min.',
    cubre: ['Candida albicans, parapsilosis y tropicalis', 'Cryptococcus (mantenimiento)', 'Coccidioides'],
    variable: ['C. glabrata (con frecuencia resistente)', 'Histoplasma y Blastomyces (alternativa)'],
    noCubre: ['Candida krusei (resistencia natural)', 'Candida auris', 'Aspergillus y mucorales'],
    espectroNota: 'Pedir siempre especie y sensibilidad.',
    contra: 'Alergia a azoles. Con fármacos que alargan el QT y se metabolizan por CYP3A4 (pimozida, quinidina, eritromicina) o con terfenadina.',
    adversos: ['Elevación de transaminasas; hepatitis.', 'Prolongación del QT.', 'Náuseas, cefalea, exantema.', 'Alopecia en tratamientos largos.'],
    interacciones: ['Acenocumarol o warfarina: sube mucho el INR.', 'Fenitoína, sulfonilureas: suben sus niveles.', 'Tacrolimus, ciclosporina: suben; niveles.', 'Simvastatina, atorvastatina: más miopatía.', 'Fármacos que alargan el QT: vigilar ECG.', 'Rifampicina: baja el fluconazol.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: una dosis al día con carga inicial.'],
      ['Vida media', '30 h; eliminación renal sin metabolizar.'],
      ['Vía oral', 'Absorción >90 %: la VO equivale a la IV.'],
      ['Difusión', 'Muy buena en orina, LCR, ojo y tejidos.'],
      ['Respuesta esperable', 'En candidemia, hemocultivos negativos en pocos días; mantener 14 días tras el primero negativo.']
    ],
    fuentes: ['Ficha técnica de Diflucan (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'Guía IDSA 2016 de candidiasis.'],
    pendiente: ['Hemodiálisis: dosis completa tras cada sesión.']
  },
  {
    id: 'itraconazol',
    nombre: 'Itraconazol',
    marca: 'Canadiol, Sporanox y EFG',
    vias: 'VO',
    familia: 'Antifúngicos',
    grupo: 'Azol (triazol)',
    eucast: null,
    clave: ['Solo VO', 'Muchas interacciones', 'Embarazo: evitar'],
    actua: 'Azol: bloquea la síntesis de ergosterol de la membrana del hongo. Absorción irregular: vigilar niveles.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'VO',
        cuando: 'Aspergilosis crónica o broncopulmonar alérgica, histoplasmosis, esporotricosis. Carga: 200 mg cada 8 h los 3 primeros días en infección grave.',
        por: {
          n: ['200 mg cada 12 h'],
          hd: ['200 mg cada 12 h; sin ajuste']
        }
      }
    ],
    notaDosis: 'Cápsulas con comida y bebida ácida (no con IBP ni antiácidos); solución oral en ayunas (se absorbe mejor). No intercambiarlas sin ajustar.',
    especiales: [
      ['Insuficiencia cardiaca', 'Evitar: inotropo negativo.'],
      ['Insuficiencia hepática', 'Vigilar transaminasas; evitar si hay hepatopatía activa.']
    ],
    pasoVO: 'Es oral (no hay IV en España). Si hace falta IV, otro azol (voriconazol o isavuconazol).',
    presentacion: 'Cápsulas 100 mg. Solución oral 10 mg/ml.',
    diluyentes: [],
    administracion: 'Cápsulas justo después de comer, con bebida ácida (cola) si toma antiácidos. Solución en ayunas.',
    cubre: ['Aspergillus', 'Histoplasma, Blastomyces, Sporothrix, Coccidioides', 'Candida (incluida parte de las resistentes a fluconazol)', 'Dermatofitos'],
    variable: ['C. krusei y C. glabrata'],
    noCubre: ['Mucorales', 'Fusarium'],
    espectroNota: 'En aspergilosis invasiva no es de primera línea (voriconazol o isavuconazol).',
    contra: 'Alergia a azoles. Insuficiencia cardiaca (salvo riesgo vital). Con simvastatina, lovastatina, colchicina (con insuficiencia renal o hepática), ergotamínicos, ticagrelor, domperidona, quetiapina, ivabradina y otros sustratos del CYP3A4 de riesgo.',
    adversos: ['Insuficiencia cardiaca y edemas.', 'Hepatotoxicidad.', 'Hipopotasemia e hipertensión.', 'Náuseas, diarrea.', 'Neuropatía periférica (tratamientos largos).'],
    interacciones: ['Inhibidor potente del CYP3A4: revisar toda la medicación.', 'Simvastatina, lovastatina: contraindicadas.', 'Tacrolimus, ciclosporina, sirolimus: suben mucho; niveles.', 'Apixabán, rivaroxabán: evitar.', 'IBP, anti-H2, antiácidos: bajan la absorción de las cápsulas.', 'Rifampicina, carbamazepina, fenitoína: lo dejan sin efecto; no juntar.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', '24–40 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción variable (cápsulas 30–55 %, mejor con comida y ácido).'],
      ['Difusión', 'Muy buena en tejidos, piel y uñas. Escasa en LCR y orina.'],
      ['Respuesta esperable', 'Respuesta lenta, en semanas.'],
      ['Niveles', 'Valle a los 7–14 días: objetivo >0,5–1 mg/l (tratamiento).']
    ],
    fuentes: ['Ficha técnica de itraconazol (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'Guías IDSA 2016 de aspergilosis y ESCMID/ECMM de aspergilosis crónica.'],
    pendiente: ['Objetivo de niveles.', 'Presentaciones comercializadas.']
  },
  {
    id: 'voriconazol',
    nombre: 'Voriconazol',
    marca: 'Vfend y EFG',
    vias: 'IV, VO',
    familia: 'Antifúngicos',
    grupo: 'Azol (triazol)',
    eucast: null,
    clave: ['Vigilar niveles', 'Muchas interacciones', 'Embarazo: evitar'],
    actua: 'Azol de amplio espectro: bloquea la síntesis de ergosterol. De elección en aspergilosis invasiva.',
    tramos: [
      { id: 'n', etq: '≥50', min: 50 },
      { id: 'g', etq: '<50', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Carga 6 mg/kg cada 12 h el primer día. Peso real (en obesidad, ajustado).',
        por: {
          n: [
            'Carga 6 mg/kg cada 12 h, 2 dosis; después 4 mg/kg cada 12 h',
            'Voriconazol 4 mg/kg en 100 ml SF 0,9 % IV en 2 h cada 12 h (carga 6 mg/kg cada 12 h, 2 dosis).'
          ],
          g: ['IV no recomendada (se acumula el excipiente): usar la VO', '', 'aviso'],
          hd: ['IV no recomendada: usar la VO', '', 'aviso']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: '<40 kg: carga 200 mg cada 12 h; después 100 mg cada 12 h.',
        por: {
          n: ['Carga 400 mg cada 12 h, 2 dosis; después 200 mg cada 12 h (300 mg si no responde)'],
          g: ['Sin ajuste: carga 400 mg cada 12 h; después 200 mg cada 12 h'],
          hd: ['Sin ajuste']
        }
      }
    ],
    notaDosis: 'Niveles valle al 5.º día. Comprimidos 1 h antes o después de comer.',
    especiales: [['Insuficiencia hepática leve o moderada (Child-Pugh A–B)', 'Carga igual; mantenimiento a la mitad.']],
    pasoVO: 'Misma molécula: 200 mg cada 12 h VO (absorción 96 %).',
    presentacion: 'Vial 200 mg (polvo). Comprimidos 50 y 200 mg. Suspensión 40 mg/ml.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 19 ml de agua para inyección (10 mg/ml) y diluir a 0,5–5 mg/ml (más de 500 mg, en 250 ml).',
    administracion: 'Perfusión IV a 3 mg/kg/h como máximo (1–2 h).',
    cubre: ['Aspergillus', 'Candida, también C. krusei', 'Scedosporium, Fusarium', 'Cryptococcus, hongos dimórficos'],
    variable: ['C. glabrata (muchas sensibles)', 'C. auris (según la sensibilidad)'],
    noCubre: ['Mucorales'],
    espectroNota: 'Si puede haber mucorales (sinusitis en diabético, profilaxis previa con voriconazol), usar anfotericina B o isavuconazol.',
    contra: 'Alergia a azoles. Con rifampicina, rifabutina, carbamazepina, fenobarbital, hipérico, efavirenz a dosis altas, ritonavir a dosis altas, sirolimus, ergotamínicos, pimozida, quinidina, ivabradina, naloxegol o tolvaptán.',
    adversos: [
      'Alteraciones visuales transitorias (30 %).',
      'Alucinaciones y confusión con niveles altos.',
      'Hepatotoxicidad.',
      'Fotosensibilidad y cáncer de piel en tratamientos largos.',
      'Prolongación del QT.',
      'Periostitis por flúor (tratamientos largos).'
    ],
    interacciones: [
      'Inhibe CYP2C19, 2C9 y 3A4: revisar toda la medicación.',
      'Tacrolimus, ciclosporina: bajar la dosis (tacrolimus a un tercio) y niveles.',
      'Acenocumarol, sulfonilureas, estatinas, benzodiacepinas, opioides: suben.',
      'Omeprazol: suben los dos.',
      'Fármacos que alargan el QT: vigilar ECG.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM.'],
      ['Vida media', 'Dosis-dependiente (6 h o más); metabolismo hepático muy variable (CYP2C19).'],
      ['Vía oral', 'Absorción 96 %: la VO equivale a la IV.'],
      ['Difusión', 'Muy buena en pulmón, cerebro, LCR y ojo. Poca en orina.'],
      ['Respuesta esperable', 'Clínica y radiológica en 1–2 semanas.'],
      ['Niveles', 'Valle 1–5,5 mg/l (2–5,5 en infección grave o del SNC).']
    ],
    fuentes: ['Ficha técnica de Vfend (CIMA, AEMPS), apartados 4.2, 4.3 y 4.5.', 'Guía IDSA 2016 de aspergilosis.'],
    pendiente: ['IV con ClCr <50 (excipiente ciclodextrina).', 'Objetivo de niveles.']
  },
  {
    id: 'isavuconazol',
    nombre: 'Isavuconazol',
    marca: 'Cresemba',
    vias: 'IV, VO',
    familia: 'Antifúngicos',
    grupo: 'Azol (triazol)',
    eucast: null,
    clave: ['VO = IV', 'Muchas interacciones', 'Reservar'],
    actua: 'Azol de amplio espectro: bloquea la síntesis de ergosterol. Cubre Aspergillus y mucorales.',
    usoRestringido: 'Uso restringido: aspergilosis invasiva o mucormicosis. Consultar con el equipo de antimicrobianos.',
    tramos: [
      { id: 'n', etq: 'Todos', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Carga: 200 mg cada 8 h, 6 dosis (48 h). Mantenimiento desde 12–24 h después de la última carga.',
        por: {
          n: ['200 mg cada 24 h tras la carga, en 250 ml SF 0,9 % en 60 min', 'Isavuconazol 200 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h (carga 200 mg cada 8 h, 6 dosis).'],
          hd: ['Sin ajuste: 200 mg cada 24 h tras la carga', 'Isavuconazol 200 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h (carga 200 mg cada 8 h, 6 dosis).']
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        por: {
          n: ['Misma pauta: carga 200 mg (2 cápsulas) cada 8 h, 6 dosis; después 200 mg cada 24 h'],
          hd: ['Misma pauta; sin ajuste']
        }
      }
    ],
    notaDosis: 'Dosis en isavuconazol (cada vial o 2 cápsulas = 200 mg; el profármaco es sulfato de isavuconazonio). Sin ajuste renal.',
    especiales: [
      ['Insuficiencia hepática grave', 'Sin datos: solo si el beneficio compensa y con vigilancia.']
    ],
    pasoVO: 'Misma molécula: misma dosis por VO, sin nueva carga.',
    presentacion: 'Vial 200 mg (polvo). Cápsulas 100 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 5 ml de agua para inyección y diluir en 250 ml. Usar filtro en línea (0,2–1,2 µm).',
    administracion: 'Perfusión IV en 60 min como mínimo, con filtro. Cápsulas enteras, con o sin comida.',
    cubre: ['Aspergillus', 'Mucorales (alternativa a anfotericina B)', 'Candida', 'Cryptococcus', 'Hongos dimórficos'],
    variable: ['C. krusei, C. glabrata y C. auris', 'Fusarium y Scedosporium'],
    noCubre: [],
    contra: 'Alergia a azoles. QT corto familiar. Con ketoconazol, ritonavir a dosis altas, rifampicina, carbamazepina, fenitoína, fenobarbital, hipérico o efavirenz.',
    adversos: ['Náuseas, vómitos, diarrea.', 'Elevación de transaminasas.', 'Acorta el QT (no lo alarga).', 'Reacciones a la perfusión.', 'Hipopotasemia.'],
    interacciones: ['Inductores (rifampicina, carbamazepina, fenitoína): contraindicados.', 'Tacrolimus, ciclosporina, sirolimus: suben de forma moderada; niveles.', 'Fármacos que acortan el QT: evitar.', 'Digoxina, micofenolato, metformina: vigilar.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: carga y una dosis al día.'],
      ['Vida media', 'Alrededor de 130 h; metabolismo hepático.'],
      ['Vía oral', 'Absorción 98 %: la VO equivale a la IV.'],
      ['Difusión', 'Buena en pulmón, hígado, riñón y cerebro.'],
      ['Respuesta esperable', 'Respuesta clínica y radiológica en 1–2 semanas; la imagen puede empeorar al principio.']
    ],
    fuentes: ['Ficha técnica de Cresemba (CIMA, AEMPS), apartados 4.2, 4.3, 4.5 y 6.6.', 'Guía ESCMID/ECMM 2019 de mucormicosis y guía IDSA 2016 de aspergilosis.'],
    pendiente: ['Uso restringido: adaptar al circuito del hospital.']
  },
  {
    id: 'caspofungina',
    nombre: 'Caspofungina',
    marca: 'Cancidas y EFG',
    vias: 'IV',
    familia: 'Antifúngicos',
    grupo: 'Equinocandina',
    eucast: null,
    clave: ['Una dosis al día', 'Solo IV', 'Embarazo: evitar'],
    actua: 'Equinocandina: bloquea la síntesis de glucano de la pared del hongo. Fungicida frente a Candida.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Candidemia o candidiasis invasiva, sobre todo en paciente inestable. >80 kg: 70 mg al día.',
        por: {
          n: [
            'Carga 70 mg; después 50 mg cada 24 h, en 250 ml SF 0,9 % en 60 min',
            'Caspofungina 50 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h (primera dosis 70 mg).'
          ],
          hd: [
            'Sin ajuste: carga 70 mg; después 50 mg cada 24 h',
            'Caspofungina 50 mg en 250 ml SF 0,9 % IV en 60 min cada 24 h (primera dosis 70 mg).'
          ]
        }
      }
    ],
    notaDosis: 'Sin ajuste renal. Cuando el paciente esté estable, hemocultivos negativos y Candida sensible, pasar a fluconazol (a los 5–7 días).',
    especiales: [
      ['Insuficiencia hepática moderada (Child-Pugh B)', 'Carga 70 mg; después 35 mg cada 24 h.'],
      ['Con rifampicina, carbamazepina, fenitoína o dexametasona', '70 mg cada 24 h.']
    ],
    pasoVO: 'Sin equivalente oral: fluconazol si la especie es sensible.',
    presentacion: 'Vial 50 mg y 70 mg (polvo). Conservar en nevera.',
    diluyentes: ['SF 0,9 %', 'Ringer lactato'],
    diluNota: 'Solo SF o Ringer lactato: no compatible con soluciones glucosadas. Reconstituir con 10,5 ml y diluir en 250 ml.',
    administracion: 'Perfusión IV en 60 min.',
    cubre: ['Candida, también C. glabrata, C. krusei y C. auris (en C. auris, pedir sensibilidad: hay cepas resistentes)'],
    variable: ['Aspergillus, también A. terreus (solo de rescate)'],
    noCubre: ['Cryptococcus', 'Mucorales', 'Fusarium, Trichosporon'],
    espectroNota: 'C. parapsilosis: CIM más altas, pero suele responder. Mala difusión a ojo, LCR y orina.',
    contra: 'Alergia a caspofungina.',
    adversos: [
      'Flebitis, fiebre.',
      'Elevación de transaminasas.',
      'Hipopotasemia.',
      'Reacción por liberación de histamina (rara).'
    ],
    interacciones: [
      'Ciclosporina: sube la caspofungina y las transaminasas; vigilar.',
      'Tacrolimus: baja su nivel; vigilar.',
      'Inductores (rifampicina y otros): subir a 70 mg.'
    ],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: una dosis al día con carga.'],
      ['Vida media', '9–11 h; degradación hepática.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en sangre, hígado, bazo y pulmón. Escasa en ojo, LCR y orina.'],
      [
        'Respuesta esperable',
        'Hemocultivos negativos en pocos días; mantener 14 días tras el primero negativo.'
      ]
    ],
    fuentes: ['Ficha técnica de Cancidas (CIMA, AEMPS), apartados 4.2, 4.5 y 6.6.', 'Guía IDSA 2016 de candidiasis.'],
    pendiente: ['Revisión general de la ficha.']
  },
  {
    id: 'micafungina',
    nombre: 'Micafungina',
    marca: 'Mycamine y EFG',
    vias: 'IV',
    familia: 'Antifúngicos',
    grupo: 'Equinocandina',
    eucast: null,
    clave: ['Una dosis al día', 'Solo IV', 'Embarazo: evitar'],
    actua: 'Equinocandina: bloquea la síntesis de glucano de la pared del hongo. Sin dosis de carga.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Candidemia o candidiasis invasiva. Esofágica: 150 mg. Profilaxis: 50 mg.',
        por: {
          n: [
            '100 mg cada 24 h, en 100 ml SF 0,9 % en 60 min',
            'Micafungina 100 mg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'
          ],
          hd: ['Sin ajuste: 100 mg cada 24 h', 'Micafungina 100 mg en 100 ml SF 0,9 % IV en 60 min cada 24 h.']
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Respuesta insuficiente u obesidad.',
        por: {
          n: ['200 mg cada 24 h', 'Micafungina 200 mg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          hd: ['200 mg cada 24 h', 'Micafungina 200 mg en 100 ml SF 0,9 % IV en 60 min cada 24 h.']
        }
      }
    ],
    notaDosis: 'Sin ajuste renal ni en insuficiencia hepática leve o moderada. Pasar a fluconazol cuando esté estable y la especie sea sensible.',
    especiales: [],
    pasoVO: 'Sin equivalente oral: fluconazol si la especie es sensible.',
    presentacion: 'Vial 50 mg y 100 mg (polvo).',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir sin agitar y diluir en 100 ml. Proteger la bolsa de la luz.',
    administracion: 'Perfusión IV en 60 min.',
    cubre: ['Candida, también C. glabrata, C. krusei y C. auris (en C. auris, pedir sensibilidad: hay cepas resistentes)'],
    variable: ['Aspergillus, también A. terreus (solo de rescate o combinada)'],
    noCubre: ['Cryptococcus', 'Mucorales', 'Fusarium, Trichosporon'],
    espectroNota: 'C. parapsilosis: CIM más altas. Mala difusión a ojo, LCR y orina.',
    contra: 'Alergia a micafungina u otras equinocandinas.',
    adversos: [
      'Elevación de transaminasas (en animales, tumores hepáticos con uso prolongado).',
      'Hemólisis (rara).',
      'Flebitis, náuseas, hipopotasemia.'
    ],
    interacciones: ['Sirolimus, nifedipino, itraconazol: pueden subir; vigilar.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la CIM: una dosis al día.'],
      ['Vida media', '13–17 h; degradación hepática.'],
      ['Vía oral', 'No existe.'],
      ['Difusión', 'Buena en sangre, hígado, bazo y pulmón. Escasa en ojo, LCR y orina.'],
      [
        'Respuesta esperable',
        'Hemocultivos negativos en pocos días; mantener 14 días tras el primero negativo.'
      ]
    ],
    fuentes: ['Ficha técnica de Mycamine (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.', 'Guía IDSA 2016 de candidiasis.'],
    pendiente: ['Revisión general de la ficha.']
  },
  {
    id: 'anfotericina',
    nombre: 'Anfotericina B liposomal',
    marca: 'AmBisome',
    vias: 'IV',
    familia: 'Antifúngicos',
    grupo: 'Polieno',
    eucast: null,
    clave: ['Concentración-dependiente', 'Nefrotóxica', 'Embarazo: puede usarse'],
    actua: 'Polieno: se une al ergosterol y abre poros en la membrana del hongo. El liposoma reduce la toxicidad renal.',
    tramos: [{ id: 'n', etq: 'Todos', min: 0 }, { id: 'hd', etq: 'Hemodiálisis', hd: true }],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Candidiasis invasiva, aspergilosis, criptococosis (3–4 mg/kg con flucitosina), leishmaniasis visceral.',
        por: {
          n: [
            '3 mg/kg cada 24 h, en 250 ml SG 5 % en 60 min',
            'Anfotericina B liposomal 3 mg/kg en 250 ml SG 5 % IV en 60 min cada 24 h.'
          ],
          hd: [
            '3 mg/kg cada 24 h; sin ajuste',
            'Anfotericina B liposomal 3 mg/kg en 250 ml SG 5 % IV en 60 min cada 24 h.'
          ]
        }
      },
      {
        id: 'alta',
        etq: 'Dosis alta',
        via: 'IV',
        cuando: 'Mucormicosis (5–10 mg/kg) o infección del SNC.',
        por: {
          n: [
            '5 mg/kg cada 24 h (hasta 10 mg/kg en mucormicosis del SNC)',
            'Anfotericina B liposomal 5 mg/kg en 250 ml SG 5 % IV en 2 h cada 24 h.'
          ],
          hd: [
            '5 mg/kg cada 24 h; sin ajuste',
            'Anfotericina B liposomal 5 mg/kg en 250 ml SG 5 % IV en 2 h cada 24 h.'
          ]
        }
      }
    ],
    notaDosis: 'Sin ajuste renal, pero si la creatinina sube, valorar otra opción. Antes de cada dosis, 500 ml de SF ayudan a proteger el riñón. Potasio y magnesio diarios.',
    especiales: [
      [
        'Reacción a la perfusión (fiebre, escalofríos)',
        'Enlentecer a 2 h; paracetamol o antihistamínico antes de la siguiente.'
      ]
    ],
    pasoVO: 'Sin equivalente oral: según especie (fluconazol, voriconazol, isavuconazol o posaconazol).',
    presentacion: 'Vial 50 mg (polvo).',
    diluyentes: ['SG 5 %'],
    diluNota: 'Solo SG 5 % (con SF precipita). Reconstituir con 12 ml de agua para inyección (4 mg/ml) y diluir a 0,2–2 mg/ml con filtro de 5 µm (más de 500 mg, en 500 ml). Lavar la vía con SG 5 %.',
    administracion: 'Perfusión IV en 30–60 min (2 h si hay reacción o dosis >5 mg/kg).',
    cubre: ['Candida (también C. glabrata y C. krusei)', 'Aspergillus', 'Mucorales', 'Cryptococcus', 'Histoplasma y otros dimórficos', 'Leishmania'],
    variable: ['C. auris (resistencia frecuente)', 'Fusarium y Scedosporium'],
    noCubre: ['Aspergillus terreus', 'Candida lusitaniae'],
    contra: 'Alergia a anfotericina B.',
    adversos: [
      'Nefrotoxicidad (menos que la convencional).',
      'Hipopotasemia e hipomagnesemia.',
      'Fiebre y escalofríos con la perfusión.',
      'Dolor torácico o lumbar al inicio de la perfusión.',
      'Anemia.'
    ],
    interacciones: [
      'Aminoglucósidos, vancomicina, ciclosporina, tacrolimus, cisplatino, contraste: más nefrotoxicidad.',
      'Corticoides y diuréticos: más hipopotasemia.',
      'Digoxina: la hipopotasemia aumenta su toxicidad.'
    ],
    farma: [
      ['Objetivo', 'Concentración máxima respecto a la CIM: una dosis al día.'],
      ['Vida media', 'Muy larga (días); eliminación lenta.'],
      ['Vía oral', 'No se absorbe.'],
      ['Difusión', 'Buena en hígado, bazo, pulmón y cerebro (la liposomal). Escasa en orina.'],
      ['Respuesta esperable', 'Clínica en 1–2 semanas.']
    ],
    fuentes: [
      'Ficha técnica de AmBisome (CIMA, AEMPS), apartados 4.2, 4.4 y 6.6.',
      'Guías IDSA 2016 de candidiasis y aspergilosis y guía ECMM/MSG 2019 de mucormicosis.'
    ],
    pendiente: ['Prehidratación con SF y premedicación.']
  },
  {
    id: 'aciclovir',
    nombre: 'Aciclovir',
    marca: 'Zovirax y EFG',
    vias: 'IV, VO',
    familia: 'Antivirales',
    grupo: 'Análogo de la guanosina',
    eucast: null,
    clave: ['Hidratar', 'VO: absorción baja', 'Embarazo: puede usarse'],
    actua: 'Análogo de nucleósido: frena la ADN polimerasa del herpes simple y varicela-zóster tras activarse en la célula infectada.',
    tramos: [
      { id: 'n', etq: '>50', min: 50, estricto: true },
      { id: 'm', etq: '25–50', min: 25 },
      { id: 'l', etq: '10–24', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Dosis habitual',
        via: 'IV',
        cuando: 'Encefalitis herpética, zóster diseminado o en inmunodeprimido: 10 mg/kg. Herpes mucocutáneo grave: 5 mg/kg. Peso ideal o ajustado.',
        por: {
          n: [
            '10 mg/kg cada 8 h, en 250 ml SF 0,9 % en 60 min',
            'Aciclovir 10 mg/kg en 250 ml SF 0,9 % IV en 60 min cada 8 h.'
          ],
          m: ['10 mg/kg cada 12 h', 'Aciclovir 10 mg/kg en 250 ml SF 0,9 % IV en 60 min cada 12 h.'],
          l: ['10 mg/kg cada 24 h', 'Aciclovir 10 mg/kg en 250 ml SF 0,9 % IV en 60 min cada 24 h.'],
          g: ['5 mg/kg cada 24 h', 'Aciclovir 5 mg/kg en 250 ml SF 0,9 % IV en 60 min cada 24 h.'],
          hd: [
            '5 mg/kg cada 24 h, después de la sesión los días de diálisis',
            'Aciclovir 5 mg/kg en 250 ml SF 0,9 % IV en 60 min cada 24 h (tras la hemodiálisis).'
          ]
        }
      },
      {
        id: 'vo',
        etq: 'Vía oral',
        via: 'VO',
        cuando: 'Herpes simple con función renal normal: 400 mg cada 8 h. Mejor valaciclovir (menos tomas).',
        por: {
          n: ['Herpes zóster: 800 mg 5 veces al día, 7 días'],
          m: ['800 mg 5 veces al día'],
          l: ['800 mg cada 8 h'],
          g: ['800 mg cada 12 h'],
          hd: ['800 mg cada 12 h; una dosis tras la sesión']
        }
      }
    ],
    notaDosis: 'Hidratar bien (riesgo de cristales en el riñón) y creatinina cada 48 h. En obesidad, peso ideal o ajustado.',
    especiales: [
      [
        'Insuficiencia renal o anciano',
        'Más neurotoxicidad (confusión, alucinaciones, mioclonías): ajustar bien y vigilar.'
      ]
    ],
    pasoVO: 'Valaciclovir 1 g cada 8 h cuando mejore (en encefalitis, completar 14–21 días, la mayor parte IV).',
    presentacion: 'Vial 250 mg (polvo o solución). Comprimidos 200 y 800 mg.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Diluir a ≤5 mg/ml (hasta 500 mg en 100 ml; más dosis en 250 ml).',
    administracion: 'Perfusión IV en 60 min. Muy irritante si se extravasa.',
    cubre: ['Herpes simple 1 y 2', 'Varicela-zóster'],
    noCubre: ['Citomegalovirus (actividad escasa)', 'Herpes resistente (mutación de timidina cinasa)'],
    contra: 'Alergia a aciclovir o valaciclovir.',
    adversos: [
      'Nefropatía por cristales y fracaso renal (dosis altas, deshidratación).',
      'Neurotoxicidad: confusión, temblor, alucinaciones.',
      'Flebitis.',
      'Náuseas.'
    ],
    interacciones: [
      'Nefrotóxicos (aminoglucósidos, AINE, ciclosporina, tacrolimus): más fracaso renal.',
      'Micofenolato: suben ambos.',
      'Probenecid: sube el aciclovir.'
    ],
    farma: [
      ['Objetivo', 'Tiempo con niveles por encima de la concentración inhibitoria: 3 dosis al día.'],
      ['Vida media', '2–3 h (hasta 20 h en insuficiencia renal grave); eliminación renal.'],
      ['Vía oral', 'Absorción 15–30 %: por eso se usa valaciclovir.'],
      ['Difusión', 'Buena en LCR (50 % del plasma), piel y vesículas.'],
      ['Respuesta esperable', 'Zóster: menos dolor y lesiones nuevas en 3 días. Encefalitis: mejoría lenta.']
    ],
    fuentes: ['Ficha técnica de Zovirax IV y comprimidos (CIMA, AEMPS), apartados 4.2 y 4.4.'],
    pendiente: ['Dosis por tramo renal y peso en obesidad.']
  },
  {
    id: 'valaciclovir',
    nombre: 'Valaciclovir',
    marca: 'Valtrex y EFG',
    vias: 'VO',
    familia: 'Antivirales',
    grupo: 'Profármaco de aciclovir',
    eucast: null,
    clave: ['Solo VO', 'Buena absorción', 'Embarazo: puede usarse'],
    actua: 'Profármaco de aciclovir: tras absorberse se convierte en aciclovir, con niveles mucho más altos que aciclovir oral.',
    tramos: [
      { id: 'n', etq: '≥50', min: 50 },
      { id: 'm', etq: '30–49', min: 30 },
      { id: 'l', etq: '10–29', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Herpes zóster',
        via: 'VO',
        cuando: 'Empezar en las primeras 72 h; 7 días.',
        por: {
          n: ['1 g cada 8 h'],
          m: ['1 g cada 12 h'],
          l: ['1 g cada 24 h'],
          g: ['500 mg cada 24 h'],
          hd: ['500 mg cada 24 h, después de la sesión']
        }
      },
      {
        id: 'vo',
        etq: 'Herpes simple',
        via: 'VO',
        cuando: 'Con función renal normal: primer episodio genital, 1 g cada 12 h, 7–10 días; recurrencia, 500 mg cada 12 h, 3–5 días.',
        por: {
          n: ['500 mg–1 g cada 12 h'],
          m: ['500 mg–1 g cada 12 h'],
          l: ['500 mg–1 g cada 24 h'],
          g: ['500 mg cada 24 h'],
          hd: ['500 mg cada 24 h, después de la sesión']
        }
      }
    ],
    notaDosis: 'Hidratar. En ancianos con insuficiencia renal, ajustar bien: la neurotoxicidad es frecuente.',
    especiales: [],
    pasoVO: 'Es oral. Sirve como paso a VO tras aciclovir IV: 1 g cada 8 h.',
    presentacion: 'Comprimidos 500 mg y 1 g.',
    diluyentes: [],
    administracion: 'Oral, con o sin comida.',
    cubre: ['Herpes simple 1 y 2', 'Varicela-zóster', 'Citomegalovirus (profilaxis a dosis altas en trasplante)'],
    noCubre: ['Herpes resistente a aciclovir'],
    contra: 'Alergia a valaciclovir o aciclovir.',
    adversos: [
      'Neurotoxicidad en ancianos o con insuficiencia renal (confusión, alucinaciones).',
      'Cefalea, náuseas.',
      'Fracaso renal (raro, con deshidratación).'
    ],
    interacciones: ['Nefrotóxicos: más fracaso renal.', 'Micofenolato: suben ambos.'],
    farma: [
      ['Objetivo', 'Tiempo con niveles por encima de la concentración inhibitoria.'],
      ['Vida media', 'Aciclovir: 2–3 h; eliminación renal.'],
      ['Vía oral', 'Biodisponibilidad de aciclovir 55 % (3–5 veces la de aciclovir oral).'],
      ['Difusión', 'Como aciclovir.'],
      ['Respuesta esperable', 'Zóster: menos dolor y lesiones nuevas en 3 días.']
    ],
    fuentes: ['Ficha técnica de Valtrex (CIMA, AEMPS), apartados 4.2 y 4.4.'],
    pendiente: ['Revisión general de la ficha.']
  },
  {
    id: 'oseltamivir',
    nombre: 'Oseltamivir',
    marca: 'Tamiflu y EFG',
    vias: 'VO',
    familia: 'Antivirales',
    grupo: 'Inhibidor de la neuraminidasa',
    eucast: null,
    clave: ['Solo VO', 'Empezar pronto', 'Embarazo: puede usarse'],
    actua: 'Inhibe la neuraminidasa del virus de la gripe A y B e impide que salga de la célula infectada.',
    tramos: [
      { id: 'n', etq: '>60', min: 60, estricto: true },
      { id: 'm', etq: '31–60', min: 31 },
      { id: 'l', etq: '11–30', min: 11 },
      { id: 'g', etq: '≤10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Tratamiento',
        via: 'VO',
        cuando: '5 días. En paciente hospitalizado o de riesgo, empezar aunque hayan pasado más de 48 h.',
        por: {
          n: ['75 mg cada 12 h'],
          m: ['30 mg cada 12 h'],
          l: ['30 mg cada 24 h'],
          g: ['No recomendado sin diálisis', '', 'aviso'],
          hd: ['30 mg tras cada sesión']
        }
      },
      {
        id: 'vo',
        etq: 'Profilaxis tras contacto',
        via: 'VO',
        cuando: '10 días, en las primeras 48 h tras el contacto (brote en planta o residencia).',
        por: {
          n: ['75 mg cada 24 h'],
          m: ['30 mg cada 24 h'],
          l: ['30 mg cada 48 h'],
          g: ['No recomendado sin diálisis', '', 'aviso'],
          hd: ['30 mg tras sesiones alternas']
        }
      }
    ],
    notaDosis: 'Por sonda: abrir la cápsula o usar la suspensión. En gripe grave o inmunodeprimido, valorar alargar más de 5 días.',
    especiales: [],
    pasoVO: 'Es oral.',
    presentacion: 'Cápsulas 30, 45 y 75 mg. Suspensión 6 mg/ml.',
    diluyentes: [],
    administracion: 'Oral, mejor con comida (menos náuseas).',
    cubre: ['Gripe A y B'],
    noCubre: ['Otros virus respiratorios (VRS, SARS-CoV-2)', 'Gripe resistente (rara)'],
    contra: 'Alergia a oseltamivir.',
    adversos: ['Náuseas y vómitos.', 'Cefalea.', 'Alteraciones neuropsiquiátricas (raras, sobre todo en niños).'],
    interacciones: [
      'Vacuna antigripal atenuada (intranasal): no dar en las 2 semanas siguientes; la inactivada no interfiere.'
    ],
    farma: [
      ['Objetivo', 'Niveles por encima de la concentración inhibitoria durante toda la replicación viral.'],
      ['Vida media', '6–10 h (metabolito activo); eliminación renal.'],
      ['Vía oral', 'Absorción 80 %.'],
      ['Difusión', 'Buena en vía respiratoria.'],
      [
        'Respuesta esperable',
        'Acorta la fiebre 1 día en el paciente sano; en hospitalizados, menos complicaciones si se empieza pronto.'
      ]
    ],
    fuentes: ['Ficha técnica de Tamiflu (CIMA, AEMPS), apartados 4.2 y 4.5.', 'Guía IDSA 2018 de gripe estacional.'],
    pendiente: ['Hemodiálisis: 30 mg tras cada sesión.']
  },
  {
    id: 'ganciclovir',
    nombre: 'Ganciclovir',
    marca: 'Cymevene; oral: valganciclovir (Valcyte y EFG)',
    vias: 'IV, VO',
    familia: 'Antivirales',
    grupo: 'Análogo de la guanina',
    eucast: null,
    clave: ['Mielotóxico', 'VO: valganciclovir', 'Embarazo: evitar'],
    actua: 'Análogo de nucleósido: frena la ADN polimerasa del citomegalovirus tras activarse en la célula infectada.',
    tramos: [
      { id: 'n', etq: '≥70', min: 70 },
      { id: 'm', etq: '60–69', min: 60 },
      { id: 'l', etq: '50–59', min: 50 },
      { id: 'k', etq: '40–49', min: 40 },
      { id: 'j', etq: '25–39', min: 25 },
      { id: 'i', etq: '10–24', min: 10 },
      { id: 'g', etq: '<10', min: 0 },
      { id: 'hd', etq: 'Hemodiálisis', hd: true }
    ],
    pautas: [
      {
        id: 'hab',
        etq: 'Inducción',
        via: 'IV',
        cuando: 'Enfermedad por CMV, 2–3 semanas hasta negativizar la carga viral.',
        por: {
          n: ['5 mg/kg cada 12 h, en 100 ml SF 0,9 % en 60 min', 'Ganciclovir 5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 12 h.'],
          m: ['2,5 mg/kg cada 12 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 12 h.'],
          l: ['2,5 mg/kg cada 12 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 12 h.'],
          k: ['2,5 mg/kg cada 24 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          j: ['2,5 mg/kg cada 24 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          i: ['1,25 mg/kg cada 24 h', 'Ganciclovir 1,25 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          g: ['1,25 mg/kg 3 veces por semana', '', 'aviso'],
          hd: ['1,25 mg/kg 3 veces por semana, después de cada sesión', 'Ganciclovir 1,25 mg/kg en 100 ml SF 0,9 % IV en 60 min tras cada hemodiálisis.']
        }
      },
      {
        id: 'mant',
        etq: 'Mantenimiento',
        via: 'IV',
        por: {
          n: ['5 mg/kg cada 24 h', 'Ganciclovir 5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          m: ['2,5 mg/kg cada 24 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          l: ['2,5 mg/kg cada 24 h', 'Ganciclovir 2,5 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          k: ['1,25 mg/kg cada 24 h', 'Ganciclovir 1,25 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          j: ['1,25 mg/kg cada 24 h', 'Ganciclovir 1,25 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          i: ['0,625 mg/kg cada 24 h', 'Ganciclovir 0,625 mg/kg en 100 ml SF 0,9 % IV en 60 min cada 24 h.'],
          g: ['0,625 mg/kg 3 veces por semana', '', 'aviso'],
          hd: ['0,625 mg/kg 3 veces por semana, después de cada sesión', 'Ganciclovir 0,625 mg/kg en 100 ml SF 0,9 % IV en 60 min tras cada hemodiálisis.']
        }
      },
      {
        id: 'vo',
        etq: 'Valganciclovir VO (inducción)',
        via: 'VO',
        cuando: 'Mantenimiento o profilaxis: la mitad de la dosis diaria (900 mg cada 24 h con función normal).',
        por: {
          n: ['900 mg cada 12 h, con comida'],
          m: ['900 mg cada 12 h, con comida'],
          l: ['450 mg cada 12 h'],
          k: ['450 mg cada 12 h'],
          j: ['450 mg cada 24 h'],
          i: ['450 mg cada 48 h'],
          g: ['Comprimidos no recomendados: usar la solución oral o ganciclovir IV', '', 'aviso'],
          hd: ['Comprimidos no recomendados: usar la solución oral o ganciclovir IV', '', 'aviso']
        }
      }
    ],
    notaDosis: 'Hemograma 2–3 veces por semana en inducción: neutropenia y trombopenia frecuentes. Fármaco citotóxico: preparar en farmacia.',
    especiales: [
      ['Obesidad', 'Calcular con peso ajustado o ideal.'],
      ['Neutrófilos <500/µl o plaquetas <25.000/µl', 'No empezar; si aparece, suspender o pasar a foscarnet.']
    ],
    pasoVO: 'Valganciclovir 900 mg cada 12 h (equivale a ganciclovir 5 mg/kg cada 12 h) si tolera VO y no hay enfermedad grave ni malabsorción.',
    presentacion: 'Vial IV 500 mg (polvo). Valganciclovir: comprimidos 450 mg y solución oral 50 mg/ml.',
    diluyentes: ['SF 0,9 %', 'SG 5 %'],
    diluNota: 'Reconstituir con 10 ml de agua para inyección (50 mg/ml) y diluir en 100 ml (≤10 mg/ml). Manejar como citotóxico.',
    administracion: 'Perfusión IV en 60 min. Nunca en bolo ni IM. Comprimidos enteros con comida, sin partir.',
    cubre: ['Citomegalovirus', 'Herpes simple y varicela-zóster', 'Herpesvirus humano 6'],
    noCubre: ['CMV con mutación de resistencia (UL97, UL54)', 'Bacterias y hongos'],
    espectroNota: 'Si la carga viral no baja tras 2 semanas de dosis correctas, pedir estudio de resistencias.',
    contra: 'Alergia a ganciclovir, valganciclovir o aciclovir. Neutrófilos <500/µl o plaquetas <25.000/µl. Embarazo y lactancia.',
    adversos: ['Neutropenia, trombopenia y anemia.', 'Elevación de creatinina.', 'Fiebre, diarrea, náuseas.', 'Convulsiones y confusión (raras).', 'Teratógeno y carcinógeno: anticoncepción durante y después.'],
    interacciones: ['Micofenolato, zidovudina, cotrimoxazol y otros mielotóxicos: más mielotoxicidad.', 'Imipenem: convulsiones; evitar juntos.', 'Probenecid: sube los niveles.', 'Nefrotóxicos: más nefrotoxicidad.'],
    farma: [
      ['Objetivo', 'Área bajo la curva respecto a la concentración inhibitoria.'],
      ['Vida media', '3–4 h; eliminación renal sin metabolizar.'],
      ['Vía oral', 'Valganciclovir: absorción 60 % con comida (ganciclovir oral casi no se absorbe).'],
      ['Difusión', 'Buena en ojo, LCR, pulmón y tubo digestivo.'],
      ['Respuesta esperable', 'Carga viral semanal: mantener inducción hasta negativizar (o <umbral) y mejoría clínica.']
    ],
    fuentes: ['Fichas técnicas de Cymevene y Valcyte (CIMA, AEMPS), apartados 4.2, 4.3 y 4.4.', 'Consenso internacional de CMV en trasplante de órgano sólido (Transplantation 2018).'],
    pendiente: ['Tramos renales combinados de ganciclovir y valganciclovir.', 'Peso en obesidad.']
  }
];
