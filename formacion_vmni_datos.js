/* Textos y escenarios del simulador */
(function (raiz) {
  'use strict';
  const base = { fr: 14, ti: 1, subida: 2 };
  const A = (o) => Object.assign({}, base, o);

  const LIBRES = {
    epoc: {
      nombre: 'EPOC hipercápnico', ajustes: A({ ipap: 10, epap: 4, fio2: 28 }), opciones: {},
      texto: 'Varón de 72 años, 170 cm (peso ideal 66 kg). Agudización con uso de musculatura accesoria. Acaba de empezar con presiones de inicio.',
      objetivo: 'Objetivo: SatO₂ 88–92 %, que baje la FR y que el pH suba en la primera hora.',
      guia: 'Soporte (IPAP − EPAP) 6–12 · EPAP 4–6, algo más si no dispara · Vt unos 6 ml/kg · I:E 1:3 o más larga', ie: 3,
      pista: 'Vía aérea estrecha, espiración lenta y auto-PEEP.'
    },
    eap: {
      nombre: 'Edema agudo de pulmón', ajustes: A({ ipap: 10, epap: 4, fio2: 50 }), opciones: {},
      texto: 'Varón de 78 años, 170 cm (peso ideal 66 kg). Edema agudo de pulmón hipertensivo que además se agota y retiene CO₂, por eso BiPAP y no solo CPAP.',
      objetivo: 'Objetivo: SatO₂ 93–97 %, reclutar con EPAP y aliviar el trabajo. Vigila la TA al subir presiones.',
      guia: 'Soporte (IPAP − EPAP) 6–10 · EPAP 6–10 · Vt unos 6 ml/kg · I:E alrededor de 1:2', ie: 2,
      pista: 'Pulmón rígido y ocupado: respiraciones cortas y rápidas.'
    },
    soh: {
      nombre: 'Obesidad-hipoventilación', ajustes: A({ ipap: 12, epap: 5, fio2: 30 }), opciones: {},
      texto: 'Mujer de 64 años, 160 cm y 118 kg (peso ideal 52 kg). Ronca, tiene apneas y HCO₃ alto de base. Ingresa somnolienta y con edemas.',
      objetivo: 'Objetivo: SatO₂ 88–92 %, mantener abierta la vía aérea alta y bajar la pCO₂ sin prisa.',
      guia: 'Soporte (IPAP − EPAP) 10–14 · EPAP 6–8, más si sigue roncando · Vt unos 6 ml/kg de peso ideal · I:E 1:2 a 1:3', ie: 2,
      pista: 'El tórax pesa: hace falta más soporte para el mismo volumen. Dosifica el Vt por peso ideal, no por el real.'
    }
  };

  // Cada error: cómo se ve, por qué ocurre y qué se ajusta
  const ERRORES = {
    ineficaz: { t: 'Esfuerzos que no disparan', corto: 'Sin respuesta', curva: 'Una muesca en el flujo espiratorio que no va seguida de subida de presión. La FR de la máquina es menor que la que cuentas en el tórax.', causa: 'Auto-PEEP: el paciente tiene que vencer el aire atrapado antes de que la máquina lo note. Empeora con soporte excesivo.', que: 'Sube la <b>EPAP</b> de 1 en 1 (habitual hasta 6–8) y la IPAP lo mismo para no perder soporte. Si el Vt es alto, baja la IPAP.' },
    fuga: { t: 'Fuga excesiva', corto: 'Fuga', curva: 'La curva de volumen no vuelve a cero: entra más aire del que sale y cae de golpe al empezar el siguiente ciclo. El flujo tiembla y la inspiración se alarga.', causa: 'Mascarilla mal colocada, talla inadecuada, boca abierta o presión muy alta.', que: '<b>Recoloca la mascarilla</b> antes de tocar presiones. Si persiste, cambia de talla o de modelo. Apretar más no lo arregla.' },
    tardio: { t: 'Ciclado tardío', corto: 'Ciclado tardío', curva: 'La presión sigue en IPAP cuando el paciente ya quiere espirar. A veces hay un pico de presión al final.', causa: 'El flujo cae despacio (obstrucción) o la fuga lo mantiene alto, y la máquina no detecta el final de la inspiración.', que: '<b>Corrige la fuga</b>, baja la <b>IPAP</b> si sobra soporte y haz la <b>Subida</b> más rápida. El T. Insp. solo lo corrige si la respiración es de rescate.' },
    doble: { t: 'Doble disparo', corto: 'Doble disparo', curva: 'Dos insuflaciones seguidas, casi sin espiración entre ellas, con un solo esfuerzo.', causa: 'La máquina termina antes que el paciente: mucha demanda, pulmón rígido y poco soporte.', que: 'Sube la <b>IPAP</b> 2–4 cmH₂O y prueba una <b>Subida</b> algo más lenta (3). Trata la causa de la demanda. Si es una respiración de rescate, alarga el T. Insp.' },
    autodisparo: { t: 'Autodisparo', corto: 'Autodisparo', curva: 'Ciclos que empiezan sin esfuerzo previo, muy rápidos o irregulares.', causa: 'Fuga grande o agua en la tubuladura.', que: 'Corrige la <b>fuga</b> y vacía el agua del circuito.' },
    obstruccion: { t: 'Vía aérea alta cerrada', corto: 'Obstrucción', curva: 'La presión sube con normalidad, pero apenas entra flujo y el volumen de ese ciclo es mínimo.', causa: 'La faringe se colapsa al dormirse si la EPAP no basta para mantenerla abierta.', que: 'Sube la <b>EPAP</b> de 1 en 1 hasta que desaparezca (habitual 6–8, a veces más) y la IPAP a la par. Cabecero elevado y cuello sin flexionar.' },
    lento: { t: 'Subida demasiado lenta', corto: 'Subida lenta', curva: 'La presión sube en rampa o se hunde en el centro, en vez de hacer una meseta.', causa: 'El paciente pide más flujo del que recibe al principio («hambre de aire»).', que: 'Pon la <b>Subida</b> en 1–2 mientras esté muy disneico.' },
    vtbajo: { t: 'Volumen corriente bajo', corto: 'Vt bajo', curva: 'La curva de volumen se queda por debajo de unos 6 ml/kg de peso ideal y la FR sigue alta.', causa: 'Poco soporte: lo que ventila es la diferencia entre IPAP y EPAP.', que: 'Sube la <b>IPAP</b> de 2 en 2. Si subes la EPAP, sube también la IPAP.' },
    vtalto: { t: 'Volumen corriente excesivo', corto: 'Vt alto', curva: 'La curva de volumen supera con claridad los 9 ml/kg de peso ideal.', causa: 'Soporte excesivo o mucho esfuerzo del paciente. Al inicio puede bajar solo al aliviarse la disnea.', que: 'Si se mantiene, baja la <b>IPAP</b> de 2 en 2.' },
    fralta: { t: 'FR de rescate demasiado alta', corto: 'Rescate alto', curva: 'La mayoría de los ciclos los pone la máquina y empiezan antes de terminar de espirar.', causa: 'La Frecuencia programada está por encima de lo que necesita el paciente.', que: 'Baja la <b>Frecuencia</b> a 12–16, por debajo de la FR espontánea.' },
    frbaja: { t: 'FR de rescate insuficiente', corto: 'Rescate bajo', curva: 'Pausas largas entre ciclos, con volumen por ciclo aceptable pero volumen minuto bajo.', causa: 'Paciente somnoliento por CO₂ que no respira lo suficiente, con una Frecuencia programada que no lo cubre.', que: 'Sube la <b>Frecuencia</b> a 14–16. Si sigue sin despertar, avisa a UCI o revisa el techo terapéutico.' },
    tilargo: { t: 'T. Insp. demasiado largo', corto: 'T. Insp. largo', curva: 'Las respiraciones de rescate dejan poco tiempo para espirar.', causa: 'T. Insp. alto en un paciente que necesita espirar despacio.', que: 'Baja el <b>T. Insp.</b> a 0,8–1,2 s.' },
    ticorto: { t: 'T. Insp. demasiado corto', corto: 'T. Insp. corto', curva: 'Las respiraciones de rescate se cortan antes de llenar.', causa: 'T. Insp. insuficiente.', que: 'Sube el <b>T. Insp.</b> a 0,8–1,2 s.' },
    satbaja: { t: 'SatO₂ por debajo del objetivo', corto: 'SatO₂ baja', curva: '', causa: 'Falta oxígeno o faltan alvéolos abiertos.', que: 'Sube la <b>FiO₂</b> en pasos pequeños. En el edema agudo de pulmón, sube la <b>EPAP</b> (y la IPAP a la par).' },
    satalta: { t: 'SatO₂ por encima del objetivo', corto: 'SatO₂ alta', curva: '', causa: 'FiO₂ mayor de la necesaria. En el retenedor puede empeorar la hipercapnia.', que: 'Baja la <b>FiO₂</b> poco a poco.' },
    sobreventila: { t: 'Se está sobreventilando', corto: 'pH alto', curva: '', causa: 'La pCO₂ baja más que la habitual del paciente, y su HCO₃ sigue alto.', que: 'Baja la <b>IPAP</b> de 2 en 2.' },
    ipapalta: { t: 'IPAP mayor de 25', corto: 'IPAP alta', curva: '', causa: 'Más fuga, intolerancia y riesgo de distensión gástrica.', que: 'Busca la IPAP más baja que consiga el objetivo.' }
  };
  const GALERIA = ['ineficaz', 'tardio', 'fuga', 'doble', 'obstruccion', 'lento', 'vtbajo', 'vtalto', 'fralta', 'frbaja'];

  const SOMNO = { somnolencia: 1, paciente: { colapso: 5, Rin: 10, Rex: 13 } };
  const RIGIDO = { esfuerzo: 1.2, paciente: { C: 0.035, tiN: 1.04, ciclo: 0.73 } };
  // dx: respuesta correcta; otras: distractores; solucion: usada en las pruebas
  const RETOS = [
    { id: 'ineficaz', caso: 'epoc', titulo: 'Respira más de lo que marca la máquina', dx: 'ineficaz', otras: ['doble', 'fuga', 'frbaja'], ajustes: A({ ipap: 16, epap: 4, fio2: 30 }), opciones: { esfuerzo: 0.65 },
      texto: 'EPOC agotado que ya llevaba un rato con VMNI. Cuentas 30 respiraciones en el tórax, pero la pantalla marca bastantes menos.', solucion: { ipap: 18, epap: 7 } },
    { id: 'fuga', caso: 'epoc', titulo: 'No suelta el aire', dx: 'fuga', otras: ['ineficaz', 'lento', 'tilargo'], ajustes: A({ ipap: 18, epap: 6, fio2: 30 }), opciones: { fuga: 1.1 },
      texto: 'EPOC incómodo. Nota aire en los ojos y dice que la máquina le sigue metiendo aire cuando quiere soltarlo.', solucion: { mascarilla: true } },
    { id: 'soporte', caso: 'epoc', titulo: 'La pCO₂ no baja', dx: 'vtbajo', otras: ['satalta', 'tardio', 'fralta'], ajustes: A({ ipap: 10, epap: 8, fio2: 28 }), opciones: {},
      texto: 'EPOC con acidosis. Le subieron la EPAP «para que ventilara mejor» y sigue igual de taquipneico.', solucion: { ipap: 18, epap: 6 } },
    { id: 'somno', caso: 'epoc', titulo: 'Tranquilo, demasiado tranquilo', dx: 'frbaja', otras: ['vtbajo', 'fuga', 'ineficaz'], ajustes: A({ ipap: 14, epap: 5, fr: 6, fio2: 28 }), opciones: SOMNO,
      texto: 'EPOC somnoliento. Ya no usa musculatura accesoria y el turno anterior lo dejó escrito como «mejor adaptado».', solucion: { fr: 16, ipap: 16 } },
    { id: 'o2', caso: 'epoc', titulo: 'Una saturación perfecta', dx: 'satalta', otras: ['vtbajo', 'frbaja', 'doble'], ajustes: A({ ipap: 16, epap: 6, fio2: 60 }), opciones: {},
      texto: 'EPOC con SatO₂ de 98–99 %. El pH apenas mejora pese a unas presiones razonables.', solucion: { fio2: 28 } },
    { id: 'rescate', caso: 'epoc', titulo: 'La máquina manda', dx: 'fralta', otras: ['doble', 'fuga', 'lento'], ajustes: A({ ipap: 16, epap: 6, fr: 30, ti: 1.5, fio2: 28 }), opciones: {},
      texto: 'EPOC que «lucha con la máquina». Alguien subió la Frecuencia y el T. Insp. para lavar más CO₂.', solucion: { fr: 14, ti: 1 } },
    { id: 'eapepap', caso: 'eap', titulo: 'No oxigena', dx: 'satbaja', otras: ['lento', 'tardio', 'fralta'], ajustes: A({ ipap: 12, epap: 4, fio2: 50 }), opciones: {},
      texto: 'Edema agudo de pulmón con crepitantes hasta los vértices. Lleva FiO₂ del 50 % y sigue con SatO₂ baja.', solucion: { ipap: 16, epap: 8 } },
    { id: 'eaprise', caso: 'eap', titulo: 'Le falta el aire al empezar', dx: 'lento', otras: ['fuga', 'vtalto', 'frbaja'], ajustes: A({ ipap: 15, epap: 8, subida: 5, fio2: 45 }), opciones: { esfuerzo: 1.1 },
      texto: 'Edema agudo de pulmón muy disneico. Dice que «la máquina va por detrás». Le pusieron una subida suave para que se adaptara.', solucion: { subida: 1 } },
    { id: 'eapdoble', caso: 'eap', titulo: 'Dos por el precio de uno', dx: 'doble', otras: ['ineficaz', 'fuga', 'tilargo'], ajustes: A({ ipap: 10, epap: 6, subida: 1, fio2: 55 }), opciones: RIGIDO,
      texto: 'Edema agudo de pulmón con mucho trabajo respiratorio. Las insuflaciones llegan de dos en dos.', solucion: { ipap: 20, epap: 8, subida: 3 } },
    { id: 'eapvt', caso: 'eap', titulo: 'Más no es mejor', dx: 'vtalto', otras: ['fuga', 'lento', 'frbaja'], ajustes: A({ ipap: 25, epap: 5, fio2: 50 }), opciones: {},
      texto: 'Edema agudo de pulmón. Subieron la IPAP para mejorar la saturación. Tiene el abdomen distendido.', solucion: { ipap: 15, epap: 8 } },
    { id: 'sohronca', caso: 'soh', titulo: 'Se duerme y deja de ventilar', dx: 'obstruccion', otras: ['ineficaz', 'fuga', 'fralta'], ajustes: A({ ipap: 16, epap: 4, fio2: 32 }), opciones: {},
      texto: 'Obesidad-hipoventilación. Al dormirse ronca y salta la alarma de volumen corriente bajo, aunque la mascarilla está bien puesta.', solucion: { ipap: 20, epap: 8 } },
    { id: 'sohsop', caso: 'soh', titulo: 'Las presiones de siempre', dx: 'vtbajo', otras: ['tardio', 'fuga', 'satalta'], ajustes: A({ ipap: 13, epap: 8, fio2: 32 }), opciones: {},
      texto: 'Obesidad-hipoventilación con las mismas presiones que se pusieron al paciente de al lado. Una hora después la pCO₂ no baja.', solucion: { ipap: 20, epap: 8 } }
  ];
  // Escenario que ilustra cada error de la galería
  const EJEMPLO = {
    ineficaz: 'ineficaz', fuga: 'fuga', doble: 'eapdoble', lento: 'eaprise', obstruccion: 'sohronca', vtbajo: 'soporte', vtalto: 'eapvt', fralta: 'rescate', frbaja: 'somno',
    tardio: { caso: 'epoc', ajustes: A({ ipap: 24, epap: 5, fio2: 30 }), opciones: { fuga: 0.7 } }
  };
  const API = { LIBRES, ERRORES, GALERIA, RETOS, EJEMPLO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.DatosVMNI = API;
})(typeof window !== 'undefined' ? window : globalThis);
