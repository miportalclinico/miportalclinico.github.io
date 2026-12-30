/* Espectro de antimicrobianos · datos (window.ESPECTRO). Los dibuja espectro.js.
   Resumen por grupos de microorganismos de «cubre», «variable» y «noCubre» de cada ficha de antibioticos_datos.js.
   Un dígito por columna, en el orden de `cols`; los espacios separan los grupos y no cuentan:
     2 = cubre · 1 = variable, escasa o solo combinado · 0 = no cubre.
   `secciones`: orden de la tabla, [título, fichas de menor a mayor espectro].
   Columna: [id, nombre corto, nombre largo, 'esp' si es resistente o especial y se destaca (opcional)].
   No van en esta tabla los antivirales, C. difficile, fidaxomicina ni rifaximina (decisión de Javier, 24/12/2026).
   Cada fila: id de la ficha: [cobertura, aviso corto junto al nombre (opcional), matiz que se ve al seleccionar el fármaco (opcional)].
   Regla: si la ficha pone algo en «No cubre» sin matices, aquí va 0; lo comprueba tests/espectro.test.js.
   Al cambiar el espectro de una ficha o añadir una, revisar también su fila. */
'use strict';
window.ESPECTRO = {
  bacterias: {
    etq: 'Bacterias',
    grupos: [
      { id: 'gp', etq: 'Grampositivos', cols: [
        ['sarm', 'SARM', 'S. aureus resistente a meticilina', 'esp'],
        ['sasm', 'SASM', 'S. aureus sensible a meticilina'],
        ['erv', 'ERV', 'Enterococo resistente a vancomicina', 'esp'],
        ['faecium', 'E. faecium', 'Enterococcus faecium', 'esp'],
        ['faecalis', 'E. faecalis', 'Enterococcus faecalis'],
        ['strep', 'Estreptococos', 'Estreptococos y neumococo']] },
      { id: 'gn', etq: 'Gramnegativos', cols: [
        ['hi', 'H. influenzae', 'H. influenzae y M. catarrhalis'],
        ['entero', 'Enterobacterias', 'Enterobacterias sin BLEE ni AmpC (E. coli, Klebsiella, Proteus)'],
        ['ampc', 'AmpC', 'Enterobacterias con AmpC inducible', 'esp'],
        ['blee', 'BLEE', 'Enterobacterias con BLEE', 'esp'],
        ['carba', 'Carbapenemasa', 'Enterobacterias con carbapenemasa (KPC, OXA-48, NDM, VIM)', 'esp'],
        ['pseudo', 'Pseudomonas', 'Pseudomonas aeruginosa', 'esp'],
        ['acine', 'Acinetobacter', 'Acinetobacter baumannii', 'esp']] },
      { id: 'an', etq: 'Anaerobios', cols: [
        ['boca', 'An. de la boca', 'Anaerobios de la boca'],
        ['frag', 'B. fragilis', 'Bacteroides fragilis']] },
      { id: 'at', etq: 'Atípicos', cols: [
        ['atip', 'Atípicos', 'Atípicos (Legionella, Mycoplasma, Chlamydophila)']] }
    ],
    secciones: [
      ['Penicilinas', ['penicilinav', 'penicilinag', 'cloxacilina', 'ampicilina', 'amoxicilina', 'amoxiclav', 'piptazo']],
      ['Cefalosporinas', ['cefalexina', 'cefazolina', 'cefuroxima', 'cefoxitina', 'cefixima', 'cefditoreno', 'cefotaxima', 'ceftriaxona', 'ceftazidima', 'cefepima', 'ceftarolina', 'ceftotazo', 'cazavi', 'cefiderocol']],
      ['Carbapenémicos y aztreonam', ['ertapenem', 'imipenem', 'meropenem', 'merovabor', 'aztreonam', 'aztavi']],
      ['Grampositivos resistentes', ['vancomicina', 'teicoplanina', 'dalbavancina', 'oritavancina', 'daptomicina', 'linezolid', 'tedizolid']],
      ['Aminoglucósidos y colistina', ['gentamicina', 'tobramicina', 'amikacina', 'colistina']],
      ['Quinolonas', ['norfloxacino', 'ciprofloxacino', 'levofloxacino', 'moxifloxacino']],
      ['Macrólidos, clindamicina y tetraciclinas', ['azitromicina', 'claritromicina', 'clindamicina', 'doxiciclina', 'tigeciclina']],
      ['Otros', ['cotrimoxazol', 'fosfomicina', 'nitrofurantoina', 'rifampicina', 'metronidazol']]
    ],
    // Nota de una columna: se lee en el resumen al elegirla. `antes` va sobre la lista de fármacos y `despues`, debajo.
    notas: {
      ampc: {
        antes: [
          ['Riesgo alto', 'Enterobacter cloacae, Klebsiella (antes Enterobacter) aerogenes y Citrobacter freundii. Hafnia alvei, según la fuente.'],
          ['Riesgo bajo (< 5 %)', 'Serratia, Morganella y Providencia.'],
          ['Riesgo alto, infección invasiva', 'evitar ceftriaxona, cefotaxima, ceftazidima y piperacilina-tazobactam aunque el antibiograma las dé sensibles: pueden seleccionar resistencia durante el tratamiento. De elección, cefepima a dosis alta; si no es posible o hay además BLEE, un carbapenémico (ertapenem si es sensible).']
        ],
        despues: [
          ['Paso a vía oral', 'ciprofloxacino, levofloxacino o cotrimoxazol, si son sensibles.'],
          ['Cistitis no complicada', 'puede bastar un fármaco sensible, incluida ceftriaxona.'],
          ['Riesgo bajo', 'tratar según el antibiograma; ceftriaxona o cefotaxima son válidas si son sensibles.']
        ]
      }
    },
    filas: {
      amoxicilina: ['000022 1100000 10 0'],
      amoxiclav: ['020022 2200000 22 0'],
      ampicilina: ['000022 1100000 10 0'],
      piptazo: ['020022 2201020 22 0', '', 'BLEE: no fiable en bacteriemia.'],
      cloxacilina: ['020001 0000000 00 0'],
      penicilinag: ['000022 0000000 20 0', '', 'E. faecalis: casi siempre sensible; confirmar en el antibiograma.'],
      penicilinav: ['000002 0000000 20 0'],
      cefalexina: ['020002 0100000 00 0'],
      cefazolina: ['020002 0100000 00 0'],
      cefuroxima: ['020002 2200000 00 0'],
      cefoxitina: ['010001 1201000 21 0'],
      ceftriaxona: ['010002 2200000 10 0', '', 'S. aureus sensible a meticilina: menos activa que cefazolina o cloxacilina. Anaerobios de la boca: cobertura incompleta, no basta sola.'],
      cefotaxima: ['010002 2200000 10 0', '', 'S. aureus sensible a meticilina: menos activa que cefazolina o cloxacilina. Anaerobios de la boca: cobertura incompleta, no basta sola.'],
      ceftazidima: ['000000 2200021 00 0'],
      cefixima: ['000001 2200000 00 0', '', 'S. pyogenes sí; neumococo, poco fiable.'],
      cefditoreno: ['020002 2100000 00 0'],
      cefepima: ['020002 2220021 00 0', '', 'Acinetobacter: solo si es sensible en el antibiograma; rara vez si resiste a carbapenémicos.'],
      ceftarolina: ['220002 2200000 00 0'],
      cazavi: ['000000 2222120 00 0', '', 'Carbapenemasas: KPC y OXA-48 sí; NDM, VIM e IMP no.'],
      ceftotazo: ['000001 2212020 00 0'],
      cefiderocol: ['000000 1222222 00 0'],
      meropenem: ['020012 2222021 22 0'],
      imipenem: ['020022 2222021 22 0'],
      ertapenem: ['020002 2222000 22 0'],
      merovabor: ['020012 2222121 22 0', '', 'Carbapenemasas: solo KPC; OXA-48, NDM, VIM e IMP no.'],
      aztreonam: ['000000 2200020 00 0', '', 'Resiste a las metalobetalactamasas, pero esas cepas suelen llevar además una BLEE que lo inactiva: no usar solo.'],
      aztavi: ['000000 2222210 00 0'],
      levofloxacino: ['020012 2110010 00 2', '', 'Pseudomonas: con dosis alta.'],
      ciprofloxacino: ['000000 2110020 00 1', '', 'Atípicos: Legionella.'],
      moxifloxacino: ['020002 2110000 21 2'],
      norfloxacino: ['000000 0110010 00 0', 'solo orina e intestino'],
      gentamicina: ['110110 0221121 00 0', '', 'Grampositivos: solo combinada. Carbapenemasas y Acinetobacter: comprobar cada aminoglucósido en el antibiograma.'],
      tobramicina: ['110000 0221121 00 0', '', 'S. aureus: solo combinada. Carbapenemasas y Acinetobacter: comprobar cada aminoglucósido en el antibiograma.'],
      amikacina: ['110000 0221121 00 0', '', 'S. aureus: solo combinada. Carbapenemasas y Acinetobacter: comprobar cada aminoglucósido en el antibiograma.'],
      azitromicina: ['000001 2000000 00 2', '', 'Entre las enterobacterias, solo las intestinales (Salmonella, Shigella).'],
      claritromicina: ['010001 1000000 00 2'],
      clindamicina: ['120002 0000000 20 0'],
      cotrimoxazol: ['220000 2111000 00 0', '', 'AmpC y BLEE no lo inactivan: depende del antibiograma. En infección invasiva por BLEE no sustituye sin más a un carbapenémico.'],
      colistina: ['000000 0112222 00 0', '', 'Proteus, Morganella, Providencia y Serratia son resistentes.'],
      vancomicina: ['220222 0000000 00 0'],
      teicoplanina: ['221222 0000000 00 0', '', 'Enterococo resistente a vancomicina: VanB sí, VanA no.'],
      dalbavancina: ['220122 0000000 00 0'],
      oritavancina: ['221222 0000000 00 0', '', 'E. faecium: activa en el laboratorio; poca experiencia en bacteriemia y endocarditis. No equivale a linezolid o daptomicina.'],
      daptomicina: ['222222 0000000 00 0', 'no en neumonía'],
      linezolid: ['222222 0000000 00 0'],
      tedizolid: ['221222 0000000 00 0', '', 'E. faecium: activo en el laboratorio; poca experiencia en bacteriemia y endocarditis. No equivale a linezolid o daptomicina.'],
      fosfomicina: ['220020 0212110 00 0', '', 'E. coli sí; Klebsiella y Proteus, variable. Pseudomonas: solo combinada.'],
      doxiciclina: ['120001 2000000 00 2'],
      tigeciclina: ['222222 2112202 22 2', '', 'Proteus, Morganella y Providencia son resistentes.'],
      metronidazol: ['000000 0000000 22 0'],
      rifampicina: ['110000 0000000 00 1', 'siempre combinada', 'Atípicos: Legionella.'],
      nitrofurantoina: ['002220 0111000 00 0', 'solo cistitis', 'E. coli sí; Proteus, Morganella, Providencia y Serratia son resistentes.']
    }
  },
  hongos: {
    etq: 'Hongos',
    grupos: [
      { id: 'lev', etq: 'Levaduras', cols: [
        ['albicans', 'C. albicans', 'Candida albicans'],
        ['tropicalis', 'C. tropicalis', 'Candida tropicalis'],
        ['parapsilosis', 'C. parapsilosis', 'Candida parapsilosis'],
        ['krusei', 'C. krusei', 'Candida krusei'],
        ['glabrata', 'C. glabrata', 'Candida glabrata'],
        ['auris', 'C. auris', 'Candida auris'],
        ['crypto', 'Cryptococcus', 'Cryptococcus neoformans']] },
      { id: 'fil', etq: 'Filamentosos', cols: [
        ['fumigatus', 'A. fumigatus', 'Aspergillus fumigatus'],
        ['terreus', 'A. terreus', 'Aspergillus terreus'],
        ['muco', 'Mucorales', 'Mucorales'],
        ['fusa', 'Fusarium', 'Fusarium']] },
      { id: 'dim', etq: 'Dimórficos', cols: [
        ['histo', 'Histoplasma', 'Histoplasma capsulatum'],
        ['blasto', 'Blastomyces', 'Blastomyces dermatitidis'],
        ['cocci', 'Coccidioides', 'Coccidioides immitis']] }
    ],
    secciones: [
      ['Polieno', ['anfotericina']],
      ['Azoles', ['fluconazol', 'itraconazol', 'voriconazol', 'isavuconazol']],
      ['Equinocandinas', ['caspofungina', 'micafungina']]
    ],
    filas: {
      anfotericina: ['2222212 2021 222'],
      fluconazol: ['2220102 0000 112'],
      itraconazol: ['2221102 2200 222'],
      voriconazol: ['2222112 2202 222'],
      isavuconazol: ['2221112 2221 222'],
      caspofungina: ['2222220 1100 000', '', 'Aspergillus: solo de rescate. C. parapsilosis: algo menos activa que en el resto de Candida. C. auris: de primera elección, pero hay cepas resistentes; pedir sensibilidad.'],
      micafungina: ['2222220 1100 000', '', 'Aspergillus: solo de rescate o combinada. C. parapsilosis: algo menos activa que en el resto de Candida. C. auris: de primera elección, pero hay cepas resistentes; pedir sensibilidad.']
    }
  }
};
