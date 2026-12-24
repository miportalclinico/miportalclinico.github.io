/* Espectro de antimicrobianos · datos (window.ESPECTRO). Los dibuja espectro.js.
   Resumen por grupos de microorganismos de «cubre» y «noCubre» de cada ficha de antibioticos_datos.js.
   Un dígito por columna, en el orden de `cols`; los espacios separan los grupos y no cuentan:
     2 = cubre · 1 = variable, escasa o solo combinado · 0 = no cubre.
   `secciones`: orden de la tabla, [título, color de sus barras (clase en espectro.html), fichas de menor a mayor espectro].
   Los antivirales no van en esta tabla (decisión de Javier, 24/12/2026).
   Cada fila: id de la ficha: [cobertura, aviso corto junto al nombre (opcional), matiz que se ve al abrir la fila (opcional)].
   Regla: si la ficha pone algo en «No cubre» sin matices, aquí va 0; lo comprueba tests/espectro.test.js.
   Al cambiar el espectro de una ficha o añadir una, revisar también su fila. */
'use strict';
window.ESPECTRO = {
  bacterias: {
    etq: 'Bacterias',
    grupos: [
      { id: 'gp', etq: 'Grampositivos', corto: 'Gram +', cols: [
        ['erv', 'ERV', 'Enterococo resistente a vancomicina'],
        ['faecium', 'E. faecium', 'Enterococcus faecium'],
        ['sarm', 'SARM', 'S. aureus resistente a meticilina'],
        ['sasm', 'SASM', 'S. aureus sensible a meticilina'],
        ['strep', 'Estreptococos', 'Estreptococos y neumococo'],
        ['faecalis', 'E. faecalis', 'Enterococcus faecalis']] },
      { id: 'gn', etq: 'Gramnegativos', corto: 'Gram −', cols: [
        ['hi', 'H. influenzae', 'H. influenzae y M. catarrhalis'],
        ['entero', 'Enterobacterias', 'Enterobacterias sin BLEE ni AmpC (E. coli, Klebsiella, Proteus)'],
        ['ampc', 'AmpC', 'Enterobacterias con AmpC (Enterobacter, C. freundii, Serratia, Morganella)'],
        ['blee', 'BLEE', 'Enterobacterias con BLEE'],
        ['carba', 'Carbapenemasa', 'Enterobacterias con carbapenemasa (KPC, OXA-48, NDM, VIM)'],
        ['pseudo', 'Pseudomonas', 'Pseudomonas aeruginosa'],
        ['acine', 'Acinetobacter', 'Acinetobacter baumannii']] },
      { id: 'an', etq: 'Anaerobios', corto: 'Anaer.', cols: [
        ['boca', 'An. de la boca', 'Anaerobios de la boca'],
        ['frag', 'B. fragilis', 'Bacteroides fragilis'],
        ['cdiff', 'C. difficile', 'Clostridioides difficile']] },
      { id: 'at', etq: 'Atípicos', corto: '', cols: [
        ['atip', 'Atípicos', 'Atípicos (Legionella, Mycoplasma, Chlamydophila)']] }
    ],
    secciones: [
      ['Penicilinas', 'azul', ['penicilinav', 'penicilinag', 'cloxacilina', 'ampicilina', 'amoxicilina', 'amoxiclav', 'piptazo']],
      ['Cefalosporinas', 'turquesa', ['cefalexina', 'cefazolina', 'cefuroxima', 'cefoxitina', 'cefixima', 'cefditoreno', 'cefotaxima', 'ceftriaxona', 'ceftazidima', 'cefepima', 'ceftarolina', 'ceftotazo', 'cazavi', 'cefiderocol']],
      ['Carbapenémicos y aztreonam', 'indigo', ['ertapenem', 'imipenem', 'meropenem', 'merovabor', 'aztreonam', 'aztavi']],
      ['Grampositivos resistentes', 'violeta', ['vancomicina', 'teicoplanina', 'dalbavancina', 'oritavancina', 'daptomicina', 'linezolid', 'tedizolid']],
      ['Aminoglucósidos y colistina', 'rosa', ['gentamicina', 'tobramicina', 'amikacina', 'colistina']],
      ['Quinolonas', 'ocre', ['norfloxacino', 'ciprofloxacino', 'levofloxacino', 'moxifloxacino']],
      ['Macrólidos, clindamicina y tetraciclinas', 'verde', ['azitromicina', 'claritromicina', 'clindamicina', 'doxiciclina', 'tigeciclina']],
      ['Otros', 'gris', ['cotrimoxazol', 'fosfomicina', 'nitrofurantoina', 'rifampicina', 'metronidazol']],
      ['Solo en el intestino', 'marron', ['fidaxomicina', 'rifaximina']]
    ],
    filas: {
      amoxicilina: ['000022 1100000 100 0'],
      amoxiclav: ['000222 2200000 220 0'],
      ampicilina: ['000022 1100000 100 0'],
      piptazo: ['000222 2201020 220 0', '', 'BLEE: no fiable en bacteriemia.'],
      cloxacilina: ['000210 0000000 000 0'],
      penicilinag: ['000021 0000000 200 0'],
      penicilinav: ['000020 0000000 200 0'],
      cefalexina: ['000220 0100000 000 0'],
      cefazolina: ['000220 0100000 000 0'],
      cefuroxima: ['000220 2200000 000 0'],
      cefoxitina: ['000110 1201000 210 0'],
      ceftriaxona: ['000120 2200000 100 0', '', 'S. aureus sensible a meticilina: menos activa que cefazolina o cloxacilina.'],
      cefotaxima: ['000120 2200000 100 0', '', 'S. aureus sensible a meticilina: menos activa que cefazolina o cloxacilina.'],
      ceftazidima: ['000000 2200021 000 0'],
      cefixima: ['000010 2200000 000 0', '', 'S. pyogenes sí; neumococo, poco fiable.'],
      cefditoreno: ['000220 2100000 000 0'],
      cefepima: ['000220 2220021 000 0'],
      ceftarolina: ['002220 2200000 000 0'],
      cazavi: ['000000 2222120 000 0', '', 'Carbapenemasas: KPC y OXA-48 sí; NDM, VIM e IMP no.'],
      ceftotazo: ['000010 2212020 000 0'],
      cefiderocol: ['000000 1222222 000 0'],
      meropenem: ['000221 2222021 220 0'],
      imipenem: ['000222 2222021 220 0'],
      ertapenem: ['000220 2222000 220 0'],
      merovabor: ['000221 2222121 220 0', '', 'Carbapenemasas: solo KPC; OXA-48, NDM, VIM e IMP no.'],
      aztreonam: ['000000 2200020 000 0', '', 'Resiste a las metalobetalactamasas, pero esas cepas suelen llevar además una BLEE que lo inactiva: no usar solo.'],
      aztavi: ['000000 2222210 000 0'],
      levofloxacino: ['000221 2110010 000 2', '', 'Pseudomonas: con dosis alta.'],
      ciprofloxacino: ['000000 2110020 000 1', '', 'Atípicos: Legionella.'],
      moxifloxacino: ['000220 2110000 210 2'],
      norfloxacino: ['000000 0110010 000 0', 'solo orina e intestino'],
      gentamicina: ['011101 0221121 000 0', '', 'Grampositivos: solo combinada.'],
      tobramicina: ['001100 0221121 000 0', '', 'S. aureus: solo combinada.'],
      amikacina: ['001100 0221121 000 0', '', 'S. aureus: solo combinada.'],
      azitromicina: ['000010 2000000 000 2', '', 'Entre las enterobacterias, solo las intestinales (Salmonella, Shigella).'],
      claritromicina: ['000110 1000000 000 2'],
      fidaxomicina: ['000000 0000000 002 0'],
      clindamicina: ['001220 0000000 200 0'],
      cotrimoxazol: ['002200 2111000 000 0'],
      colistina: ['000000 0112222 000 0', '', 'Proteus, Morganella, Providencia y Serratia son resistentes.'],
      vancomicina: ['022222 0000000 002 0', '', 'C. difficile: solo por vía oral.'],
      teicoplanina: ['122222 0000000 002 0', '', 'Enterococo resistente a vancomicina: VanB sí, VanA no. C. difficile: solo por vía oral.'],
      dalbavancina: ['012222 0000000 000 0'],
      oritavancina: ['112222 0000000 000 0'],
      daptomicina: ['222222 0000000 000 0', 'no en neumonía'],
      linezolid: ['222222 0000000 000 0'],
      tedizolid: ['112222 0000000 000 0'],
      fosfomicina: ['002202 0212110 000 0', '', 'E. coli sí; Klebsiella y Proteus, variable. Pseudomonas: solo combinada.'],
      doxiciclina: ['001210 2000000 000 2'],
      tigeciclina: ['222222 2112202 221 2', '', 'Proteus, Morganella y Providencia son resistentes.'],
      metronidazol: ['000000 0000000 222 0'],
      rifampicina: ['001100 0000000 000 1', 'siempre combinada', 'Atípicos: Legionella.'],
      rifaximina: ['000000 0100000 000 0', '', 'Solo E. coli enterotoxigénica, dentro del intestino.'],
      nitrofurantoina: ['220002 0111000 000 0', 'solo cistitis', 'E. coli sí; Proteus, Morganella, Providencia y Serratia son resistentes.']
    }
  },
  hongos: {
    etq: 'Hongos',
    grupos: [
      { id: 'lev', etq: 'Levaduras', corto: 'Levaduras', cols: [
        ['albicans', 'C. albicans', 'Candida albicans'],
        ['tropicalis', 'C. tropicalis', 'Candida tropicalis'],
        ['parapsilosis', 'C. parapsilosis', 'Candida parapsilosis'],
        ['krusei', 'C. krusei', 'Candida krusei'],
        ['glabrata', 'C. glabrata', 'Candida glabrata'],
        ['auris', 'C. auris', 'Candida auris'],
        ['crypto', 'Cryptococcus', 'Cryptococcus neoformans']] },
      { id: 'fil', etq: 'Filamentosos', corto: 'Filament.', cols: [
        ['fumigatus', 'A. fumigatus', 'Aspergillus fumigatus'],
        ['terreus', 'A. terreus', 'Aspergillus terreus'],
        ['muco', 'Mucorales', 'Mucorales'],
        ['fusa', 'Fusarium', 'Fusarium']] },
      { id: 'dim', etq: 'Dimórficos', corto: 'Dimórf.', cols: [
        ['histo', 'Histoplasma', 'Histoplasma capsulatum'],
        ['blasto', 'Blastomyces', 'Blastomyces dermatitidis'],
        ['cocci', 'Coccidioides', 'Coccidioides immitis']] }
    ],
    secciones: [
      ['Polieno', 'azul', ['anfotericina']],
      ['Azoles', 'azul', ['fluconazol', 'itraconazol', 'voriconazol', 'isavuconazol']],
      ['Equinocandinas', 'azul', ['caspofungina', 'micafungina']]
    ],
    filas: {
      anfotericina: ['2222212 2021 222'],
      fluconazol: ['2220102 0000 112'],
      itraconazol: ['2221102 2200 222'],
      voriconazol: ['2222112 2202 222'],
      isavuconazol: ['2221112 2221 222'],
      caspofungina: ['2222220 1100 000', '', 'Aspergillus: solo de rescate. C. parapsilosis: algo menos activa que en el resto de Candida.'],
      micafungina: ['2222220 1100 000', '', 'Aspergillus: solo de rescate o combinada. C. parapsilosis: algo menos activa que en el resto de Candida.']
    }
  }
};
