# ESTADO DEL PROYECTO · MI Portal Clínico

> Archivo compartido entre las dos líneas de trabajo (ChatGPT y Claude).
> Léelo al empezar cada sesión y actualízalo al terminar.
> Última actualización: 11/12/2026 (ChatGPT, fentanilo y revisión de ketamina).
> Última actualización: 10/12/2026 (Claude).
> Última actualización: 09/12/2026 (Claude, revisión de tratamientos).
> Última actualización: 08/12/2026 (Claude).

## Versión publicada

- Rama `main` = web publicada en GitHub Pages (miportalclinico.github.io). No se trabaja directamente en `main`.
- Última versión fusionada en `main`: **v84 Vademécum** (ChatGPT), 05/12/2026. Sobre v1.0 (v80) cambia solo `vademecum_app.js`, `vademecum_clinico.html` y `vademecum_datos.js`.

## Criterio común del vademécum IV

- **Fotoprotección durante la administración (Javier, 11/12/2026):** el distintivo `lightProtection` en «Administración» debe aparecer únicamente cuando haya que proteger el medicamento de la luz mientras se administra al paciente (inyección, perfusión, bolsa/jeringa o sistema si corresponde). No activarlo por conservación de ampollas/viales ni por estabilidad o almacenamiento de preparaciones ya diluidas antes de usarlas. Esas condiciones, si relevantes, se describen exclusivamente en «Conservación y estabilidad», sin distintivo. Revisar la presentación y la concentración concreta en AEMPS y guías de administración; no extrapolar. Aplicar este criterio a todas las fichas, incluida la próxima de midazolam.

## Reparto de zonas

Cada zona tiene un responsable. Fuera de su zona, solo cambios pequeños y avisados aquí.

**ChatGPT** (farmacología y analizadores):
- `vademecum*`, `equivalencias*`, `eucast*`, `terapia_inhalada.html`
- `editor_ui.js`, `evolucionador*`, `bicarbonato_core.js`, `editor_ia_local*`, `motor_clinico_experimental.js`, `interpretacion_clinica*`
- Paso a TypeScript de los analizadores (en curso).

**Claude** (estructura y herramientas nuevas):
- Calculadoras y escalas (`*.html` de calculadoras), estilos comunes, pruebas automáticas, PWA (`sw.js`, iconos, manifest), limpieza, herramientas nuevas.
- **Revisión de tratamientos e interacciones** (desde el 09/12/2026, por encargo de Javier): `analizador_tratamientos*` (captador en `src/tratamientos/`), `interacciones_motor_*`, `portal_interacciones_data.js`, `datos_interacciones_v05/`.
- **Lector de texto de analíticas** (desde el 09/12/2026, por encargo de Javier): `editor_analiticas.js`, `editor_analiticas.html`, `laboratorio_catalogo*`, `pdf_local_reader.js` y su paso a TypeScript. Las pantallas que lo usan (`editor_ui.js`, evolucionador, motor clínico) siguen con ChatGPT.

**Compartidos** (cambios pequeños, de uno en uno, anotados abajo):
- `index.html`, `portal_index_v70.js`, `portal_registry_v70.js`, `portal_preferences_v70.js`, `portal_v70.css`, `sw.js`, `novedades.html`, `README.md`, este archivo.

**No tocar sin acuerdo expreso:** `acceso.*`, `invitacion*`, Supabase, textos legales.

## En curso

| Quién | Qué | Archivos |
|---|---|---|
| ChatGPT | Farmacología clínica (vademécum) | `vademecum*` |
| Claude | Revisión de tratamientos: captador (pruebas, arreglos, TypeScript) y ampliación de interacciones | `analizador_tratamientos*`, `src/tratamientos/`, interacciones |
| Claude | Lector de texto de analíticas: pruebas, arreglos y paso a TypeScript | `editor_analiticas.js`, `pdf_local_reader.js` |

## Normas de trabajo

1. Cada sesión parte de la versión actual de `main` (en GitHub: botón verde **Code → Download ZIP**), no de un ZIP antiguo.
2. Al terminar, entregar **solo los archivos cambiados** y una nota breve de cambios.
3. No volver a añadir archivos que se han eliminado (lista abajo).
4. TypeScript: los `.ts` van en `src/` (primera: `src/analiticas/`); los `.js` se generan con `node tests/construir.js` y no se editan a mano.

## Últimos cambios

### 12/12/2026 · ChatGPT · midazolam: bombas y selección de preparaciones (implementado)
- Regla general acordada: especificar explícitamente «bomba de jeringa» en las preparaciones que la requieren, nunca presentarla como preferente de forma general (no disponible en planta convencional del hospital). Priorizar visualmente opciones volumétricas cuando existan; evitar preparados de gran cantidad de ampollas si no se dispone de las de 50 mg. Esta regla de equipamiento no autoriza perfusión de sedantes en planta sin entorno/protocolo y vigilancia adecuados.
- Midazolam: cuatro referencias, sin preferencia universal: volumétrica 50 mg/250 ml finales (3 amp de 15 mg + 1 de 5 mg + 236 ml de SF; 12 de Octubre, Urgencias) y 75 mg/115 ml (Cáceres); jeringa 50 mg/50 ml y 60 mg/50 ml. No incluir Toledo 300/300 ni 800/400. Mantener separación entre sedación UCI/ventilación mecánica 0,03–0,2 mg/kg/h (FT; 12 de Octubre VM 0,05–0,1 dentro del rango) y estatus refractario 0,05–2 mg/kg/h (ENLS); no agregar indicación de perfusión procedimental ni paliativa. Las concentraciones diluidas pueden ser inadecuadas por carga de volumen en estatus; elección especializada.
- Actualmente tabla estática, no dinámica; propuesta para después de validación farmacéutica local: peso introducido sin valor por defecto, preparación y finalidad seleccionadas, tabla de dosis de esa finalidad en mg/kg/h y conversiones de mg/h y ml/h. No activar calculadora ni orden copiable por ahora. Datos v96, lista offline actualizada.

### 12/12/2026 · ChatGPT · midazolam: cotejo de Toledo y 12 de Octubre
- Javier aporta dos capturas y pregunta si se tuvieron en cuenta. Toledo, guía 3.ª ed. junio 2022 p.38: bomba de jeringa 50 mg/50 ml finales (1 mg/ml), coincide con la opción ya elegida; volumétrica 300 mg + 240 ml SF = 300 ml finales (1 mg/ml), y 800 mg + 240 ml SF = 400 ml finales (2 mg/ml). Ambas volumétricas se basan en ampollas 50 mg/10 ml, no confirmadas/disponibles localmente; no adoptarlas automáticamente ni trasladar el rango de 0,05–0,4 mg/kg/h a todas las indicaciones. Toledo permite SG5.
- H. 12 de Octubre, Servicio de Urgencias, Perfusiones Intravenosas Estandarizadas (2022), p.12 PDF: https://cursomiva.com/wp-content/uploads/2022/07/Perfusiones-estandarizdas-Urgencias-Hospital-12-Octubre-PDF.pdf ; preparación 50 mg/250 ml finales (0,2 mg/ml), con preferencia SF, SG5 o Ringer, distinta de 50 mg/50 ml del manual H12 citado el 11/12. Ventilación mecánica 0,05–0,1 mg/kg/h; anticonvulsivo 0,001–0,015 mg/kg/min = 0,06–0,9 mg/kg/h. Son intervalos del protocolo de urgencias, no sustituyen automáticamente FT/ENLS. La preparación 50/250 no estaba seleccionada; propuesta valorar añadir como opción volumétrica o sustituir una alternativa redundante, conservación de 50/50 preferida. También excede el intervalo FT Accord 0,015–0,15 mg/ml; requiere validación local. No se modifican las pautas ni preparaciones hasta acordar con Javier. Ketamina sigue pendiente de confirmar presentación local.

### 11/12/2026 · ChatGPT · midazolam (implementado en rama, pendiente de validación local)
- Acuerdo confirmado por Javier: en el hospital se dispone de las ampollas de 5 mg/5 ml (1 mg/ml) y 15 mg/3 ml (5 mg/ml). No dar por disponible 50 mg/10 ml.
- Próxima ficha: estatus (distinguir rescate inicial de refractario/UCI), sedación procedimental, sedación en UCI mediante perfusión y sedación paliativa IV/SC. Mantener equivalencias VO independientes.
- Revisión preliminar: FT AEMPS Midazolam Accord 72015/72016, NCS ENLS Status Epilepticus v6 y GPC GuíaSalud de atención paliativa. Accord documenta 0,015–0,15 mg/ml en perfusión; la preparación actual de 150 mg/500 ml (0,3 mg/ml) excede ese intervalo. Pendiente acordar concentración y preparación local validada antes de modificar la ficha o calculadora. Conservación de ampollas protegidas de luz; no se presupone fotoprotección durante infusión.
- Bibliografía aportada por Javier, revisada 11/12: Prontuario Urgencias Cáceres 2019 p. 67, 75 mg añadidos a 100 ml SF (115 ml finales, 0,652 mg/ml); Fármacos y perfusiones Cardio, 100 mg/250 ml finales SF (0,4 mg/ml); Guía Urgencias Hospital San Pedro 2023 p. 74, 60 mg + 38 ml SF (50 ml finales, 1,2 mg/ml); Guía de utilización de medicamentos en Urgencias (Lorena Sánchez Martín), 90 mg/50 ml SF o SG5 (1,8 mg/ml si volumen final); Manual de diagnóstico y terapéutica médicas H. 12 de Octubre 2022, tabla de perfusiones (p. 1527 del PDF), 50 mg/50 ml SF o SG5 (1 mg/ml). Manual SEN Urgencias Neurológicas 2023, tabla 5: perfusión para estatus refractario 0,05–2 mg/kg/h en UCI, sin preparación concreta en esa tabla. Guías paliativas: pautas individualizadas de 12/24 h, diferenciadas de UCI. Candidata a valorar para UCI: 50 mg/50 ml finales (3 ampollas de 15 mg/3 ml + 1 de 5 mg/5 ml + 36 ml SF); alternativa 60 mg/50 ml. Concentraciones hospitalarias superiores al rango de FT Accord: verificar protocolo local/estabilidad por presentación con Farmacia antes de habilitar una orden o calculadora. Sin decisión clínica ni modificación de ficha todavía.
- Acuerdo de Javier: incluir expresamente sedación no paliativa y sedación previa a cardioversión eléctrica u otros procedimientos, en bloque de dosis intermitentes independiente de perfusión UCI y paliativa. Propuesta según FT AEMPS 72015 §4.2 (sedación consciente adulta): <60 años 2–2,5 mg IV inicial, incrementos 1 mg; ≥60 años/frágiles/enfermedad crónica 0,5–1 mg inicial e incrementos 0,5–1 mg; habitualmente no superar 5 y 3,5 mg respectivamente (no máximos absolutos); IV lenta, titular tras valorar efecto (inicio ~2 min, máximo 5–10 min). Preferir presentación 1 mg/ml para titulación. Cardioversión: ESC FA 2024 §7.2.2 admite midazolam, propofol o etomidato; ERC ALS 2025 requiere sedación/anestesia cuidadosa en conscientes, sin demorar descarga vital. Diferenciar profundidad requerida para cardioversión de sedación consciente; no tiene analgesia, precaución con opioides y otros depresores, monitorización y capacidad de rescate de vía aérea, no pauta automática de hipnosis. Prontuario Cáceres 2019 pp. 68 y 148 recoge sedación procedimental y cardioversión (0,1 mg/kg IV inicial en protocolo antiguo); documento Fármacos y perfusiones Cardio incluye combinación con etomidato. No trasladar sin actualizar ni automatizar esas combinaciones. Pendiente acordar redacción y pauta específica de cardioversión antes de implementar.
- EMCrit IBCC aportado por Javier (https://emcrit.org/ibcc/pain/, apartado midazolam dosing; corroborado en https://emcrit.org/ibcc/af/, protocolo de cardioversión): 3–5 mg IV inicial según edad/peso, incrementos de 2 mg cada 2 min según respuesta hasta hipnosis suficiente. Es protocolo específico de cardioversión, no pauta general de sedación consciente; requiere equipo entrenado, monitorización y rescate ventilatorio, individualizar/reducir en frágiles y evitar acumulación por redosificación prematura (FT efecto máximo 5–10 min). No trasladar automáticamente el flumazenilo del protocolo: titular según FT y contraindicaciones, soporte ventilatorio primero. Referencia primaria adicional INSTEAD 2020 DOI 10.1186/s12872-020-01664-1 (estudio pequeño, no prueba de superioridad). EMCrit también advierte acumulación/delirium en perfusiones prolongadas. Pendiente aprobación de propuesta, sin modificar ficha.
- Propuesta adicional de dosis de inicio de sedación en UCI (FT AEMPS 72015 §4.2): carga total titulada 0,03–0,3 mg/kg IV en fracciones de 1–2,5 mg durante 20–30 s separadas al menos 2 min; reducir/omitir en hipovolemia, hipotermia o vasoconstricción, individualizar en fragilidad y depresores concomitantes. Mantenimiento 0,03–0,2 mg/kg/h, reevaluar objetivo de sedación y reducir según situación clínica. No confundir con inducción anestésica, dosis de sedación consciente o carga de estatus refractario. Pendiente cerrar preparación de perfusión y dosis de sedación paliativa.
- Acuerdo de Javier: conservar las tres preparaciones de perfusión continua IV de midazolam solo (preferida 50 mg/50 ml finales = 1 mg/ml; alternativas 60 mg/50 ml finales = 1,2 mg/ml y 75 mg añadidos a 100 ml SF = 115 ml finales, 0,652 mg/ml). Rotular su finalidad: sedación continua en UCI y, si el protocolo de UCI lo permite, perfusión para estatus epiléptico refractario; separar indicaciones, dosis y objetivos, no sugerir perfusión para procedimientos breves ni sedación paliativa. Las concentraciones seleccionadas requieren validación de Farmacia/protocolo de la presentación por exceder el intervalo de dilución de FT Accord. Sedación paliativa IV/SC en bloque independiente, con inducción, rescates y preparación de 24 h individualizada; posibles mezclas con otros fármacos solo si indicados y compatibles según concentración/vía/estabilidad, no mezcla fija por defecto. Selección de preparaciones confirmada, pendiente validación y cierre clínico antes de implementar órdenes/calculadora.
- Decisión final de Javier (prevalece sobre las propuestas previas): separar visualmente perfusión IV de sedación continua UCI y perfusión IV para estatus refractario (cada una con su pauta y las tres preparaciones). No incluir sedación paliativa en la ficha; queda para otro recurso. Procedimientos breves: inyección IV intermitente titulada, no perfusión continua de UCI. Procedimientos prolongados con perfusión anestésica son contexto especializado distinto, no incluido como pauta habitual.\n- Implementación en rama: dosis de inicio y mantenimiento, sedación procedimental/cardioversión, rescate IM y pauta ENLS para estatus refractario, tres preparaciones como referencia documental no operativa. Suprimida preparación antigua 150 mg/500 ml y su calculadora genérica; no activar cálculo ni órdenes de perfusión hasta validar concentraciones con Farmacia. Se mantiene ficha pendiente de validación local, sin distintivo de fotoprotección durante administración. Enlace a flumazenilo y algoritmo. Versionado de datos y app v93; 13 pruebas locales superadas.\n- Aclaración de Javier: sedación moderada procedimental útil para internista, p. ej., gastroscopia/colonoscopia no compleja. Incluida explícitamente en dosis de referencia y detalle, con guía BSG Gut 2024 doi:10.1136/gutjnl-2023-330396 y SEED 2014; titular bolos IV de 1 mg/ml a respuesta intencionada a voz/tacto, evaluar confort y analgesia, personal entrenado, monitorización, oxígeno y recuperación; valorar equipo/protocolo especializado si sedación profunda o procedimientos complejos. No convertir a perfusión de UCI. Datos v94, app v93, 13 pruebas superadas.\n- Nueva fuente aportada por Javier: Hinkelbein et al., ESA/EBA, Eur J Anaesthesiol 2018;35:6–24, doi:10.1097/EJA.0000000000000683 (https://esaic.org/guideline/guidelines-for-procedural-sedation-and-analgesia-in-adults/). Guía de sedoanalgesia procedimental adultos, no UCI/paliativos; apartado 2j (pp.14–15) confirma uso de midazolam en procedimientos breves, ausencia de analgesia, pico tardío (~13 min según guía), dosis reducidas/intervalos más largos en ancianos. No ofrece pauta cuantitativa específica de midazolam ni dilución de perfusión para endoscopia; mantener FT para dosis. Aporta criterios de selección para valoración/manejo por Anestesia (ASA III–IV, cardiovascular grave, SAOS sospechado/confirmado, IMC >40, ERC FG <60 recomendación débil, hepatopatía MELD ≥10, >70 años; pp.10–12); evaluación de vía aérea, profesional dedicado exclusivamente a sedación, entrenamiento y rescate, PA ≥ cada 5 min, ECG/SpO₂/capnografía, recuperación monitorizada ≥30 min y hasta basal. Propuesta: nota breve de seguridad en ficha y, si Javier lo decide, futuro recurso/checklist de sedación procedimental general. Guía no define competencias legales locales; contrastar protocolo del centro/guías por procedimiento (BSG 2024). Sin cambios clínicos automáticos por esta revisión.
- Idea propuesta por Javier: guía breve de sedoanalgesia procedimental para internistas (adulto no intubado, distinta de paliativos y UCI). Borrador de estructura: 1) indicar profundidad (moderada vs profunda/cardioversión) y analgesia; 2) selección y riesgo (ASA, vía aérea, SAOS, comorbilidad, ayuno y urgencia; criterios ESA/EBA y protocolo local); 3) checklist de personal dedicado, equipo de rescate, oxígeno, ECG/SpO₂/PA cada 5 min/capnografía; 4) midazolam IV 1 mg/ml titulado según FT, analgesia local u opioide individualizada con reducción y cautela, otros sedantes como opciones especializadas con enlace a sus fichas (sin pautas automáticas); 5) complicaciones: suspender sedante, soporte ABC/ventilación, ayuda y reversores selectivos; recuperación monitorizada ≥30 min y hasta basal. Fuentes ESA/EBA 2018, BSG 2024, FT AEMPS, ESC 2024 y ACEP 2014 para urgencia/ayuno. Pendiente decidir diseño/ubicación e implementación; no se crea herramienta ahora.
- Javier precisa que la futura guía de sedoanalgesia procedimental debe ser sencilla: chuleta de consulta de una pantalla, no calculadora ni algoritmo exhaustivo. Priorizar pautas habituales por procedimiento (inducción, incrementos, límites orientativos, analgesia si procede), breve recordatorio de seguridad/monitorización y recuperación, y enlaces al vademécum. Distinguir sedación moderada de cardioversión/hipnosis profunda y no incluir UCI ni paliativos. Desarrollar después de validar pautas; sin herramienta nueva todavía.
- Estado: contenido acordado implementado en la rama; pendiente validación de Farmacia y comprobación visual antes de publicación. Registrar acuerdos conforme se tomen, incluso antes de implementar. Leer ESTADO.md al retomar cada conversación.

### 12/12/2026 · ChatGPT · bibliografía de referencia IV y ampliación de ketamina
- Javier recuerda usar sistemáticamente, además de FT AEMPS y los materiales previos, los dos PDF aportados: «PROTOCOLO Perfusiones ACTUALIZADO(1).pdf» (CHU Toledo, Protocolo de Administración de Medicamentos de Alto Riesgo, 3.ª ed. aprobada 10/06/2022, copia no controlada, disponible en Biblioteca) y «Perfusiones-estandarizdas-Urgencias-Hospital-12-Octubre-PDF(1).pdf» (Urgencias H12, 2022). Priorizar cotejo por fármaco, no asumir que figuran todos. Toledo no contiene ficha de ketamina (índice y búsqueda del texto); H12 sí, p.11 PDF (1 mg/ml y dilución IV 10 mg/ml).
- EMCrit IBCC: https://emcrit.org/ibcc/pain/ y https://emcrit.org/ibcc/sz/ (Javier aporta texto de ketamina y midazolam; también «Texto pegado(20261212-162735).txt»). Reafirma analgesia intermitente 0,1–0,3 mg/kg IV 5–15 min (preferir 15 min), continua 0,1–0,3 mg/kg/h; dosis disociativas 1–5 mg/kg/h en UCI ventilado. Posible tercera indicación separada a valorar: estatus epiléptico refractario/superrefractario (uso fuera FT, UCI/Neurología con ventilación mecánica y EEG continuo), EMCrit propone cargas 1–2 mg/kg cada 5 min hasta ~5 mg/kg acumulados y perfusión 1–7,5 mg/kg/h según EEG. No presentarla como primera línea ni sustituir algoritmo ENLS sin consenso; evidencia heterogénea, revisión/metaanálisis 2026 https://pubmed.ncbi.nlm.nih.gov/41550426/. No automatizar mezclas con sedantes, no interpretar «no deprime respiración» como garantía; FT advierte apnea si IV rápida. Valorar reducción en hepatopatía y peso de dosificación según protocolo en obesidad, riesgo de hipertensión, hipersalivación, laringoespasmo y efectos psicomiméticos. No convertir precauciones de EMCrit en contraindicaciones absolutas de FT.
- Sigue pendiente selección final de indicaciones/preparaciones de ketamina por Javier. No se modifica la ficha por este recordatorio.

### 12/12/2026 · ChatGPT · ketamina: presentación local confirmada
- Javier confirma 50 mg/ml en envases de 10 ml = 500 mg. Retomamos ficha nueva. Marca Ketolar de referencia FT, verificar marca concreta antes de extrapolar estabilidad.
- Fuente adicional: Hospital 12 de Octubre, Perfusiones estandarizadas Urgencias 2022 p.11 (https://cursomiva.com/wp-content/uploads/2022/07/Perfusiones-estandarizdas-Urgencias-Hospital-12-Octubre-PDF.pdf), confirma dilución 100 mg (2 ml) + 8 ml de suero = 10 mg/ml para titulación IV, sedación disociativa 0,5–1 mg/kg inicial, inducción 1–2 mg/kg y perfusión 500 mg/500 ml (1 mg/ml). Protocolo cita mantenimiento 1–4 mg/min sin distinguir analgesia de anestesia; no trasladarlo como pauta de analgesia. San Pedro 2023 p.62 IOT 1–2 mg/kg, mantenimiento 1,5–4,5 mg/kg/h; no trasladar afirmación antigua de ausencia de depresión respiratoria.
- Propuesta final a validar con Javier: analgesia aguda 0,1–0,3 mg/kg IV en 15 min; sedación disociativa procedimental 1 mg/kg IV lenta al menos 60 s con incrementos 0,25–0,5 mg/kg cada 5–10 min según respuesta (considerar dosis inicial inferior en fragilidad/según protocolo); inducción IOT 1–2 mg/kg IV por personal experto; perfusión analgésica especializada 0,1–0,3 mg/kg/h y sedación disociativa de rescate en UCI ventilado 1–5 mg/kg/h separadas. Analgesia y perfusión UCI fuera de indicación anestésica de FT. No añadir de momento estatus, broncoespasmo ni paliativa. Vías IV/IM de FT; ficha adulta centrada IV.
- Preparaciones volumétricas propuestas 500 mg/500 ml (1 vial + 490 ml SF/SG5) y 500 mg/250 ml (1 vial + 240 ml SF/SG5) por FT/INGESA/12 de Octubre. Bomba de jeringa, alternativa documental no preferente, 400 mg/50 ml (8 ml Ketolar + 42 ml SF; 8 mg/ml, CEC NSW 2026 fuera del rango FT Ketolar; confirmar Farmacia antes de adoptar). También existe opción volumétrica 800 mg/100 ml 8 mg/ml en misma fuente CEC para críticos; exige dos viales y validación específica, no adoptar automáticamente. A dosis disociativas las diluciones de 1–2 mg/ml pueden implicar volumen excesivo; elección especializada, no calculadora ni orden aún. No hay distintivo de fotoprotección durante perfusión sin evidencia específica. Pendiente acordar preparaciones e indicaciones antes de implementar.

### 11/12/2026 · ChatGPT · ketamina (propuesta en revisión; no implementada)
- No existe ficha de ketamina en el catálogo local comprobado. Presentación de referencia: Ketolar vial 500 mg/10 ml (50 mg/ml), confirmar disponibilidad local con Javier. FT AEMPS 47034 https://cima.aemps.es/cima/dochtml/ft/47034/FichaTecnica_47034.html. Prontuario Cáceres 2019 pág. impresa 59–60 y 108: sedoanalgesia e inducción, pero no seguir recomendaciones antiguas de premedicación sistemática con midazolam/atropina ni afirmar que no puede deprimir la respiración.
- Propuesta adulto: analgesia aguda subdisociativa 0,1–0,3 mg/kg IV en 15 min (ACEP https://www.acepnow.com/article/acep-policy-low-dose-ketamine/); sedación disociativa para procedimientos dolorosos 1 mg/kg IV en al menos 60 s, reevaluar y valorar 0,25–0,5 mg/kg cada 5–10 min según respuesta (NHS https://www.nnuh.nhs.uk/publication/download/safe-use-of-intravenous-conscious-sedation-in-adult-patients-jcg0004-v4/). No equivale a sedación consciente ni a analgesia; reducir en frágiles y disfunción hepática. No proponer como sedante habitual de endoscopia alta (FT advierte de reflejos faríngeos y laríngeos preservados y no usar sola para procedimientos en dichas regiones). Solo personal cualificado en anestésicos y vía aérea, monitorización, equipo de reanimación y protocolo. Analgesia subdisociativa y perfusión UCI son usos de referencia fuera de indicación anestésica de la FT.
- Perfusiones: analgesia UCI 0,1–0,3 mg/kg/h (EMCrit https://emcrit.org/ibcc/pain/; consenso ASRA/AAPM/ASA https://pmc.ncbi.nlm.nih.gov/articles/PMC6023582/); sedación disociativa de rescate en UCI ventilado 1–5 mg/kg/h (EMCrit, no extrapolar a sedación moderada; pendiente decidir si se incluye y contrastar protocolo local). No incorporar aún otras indicaciones de UCI (estatus epiléptico, broncoespasmo).
- FT §6.6 describe concentraciones nominales 1 y 2 mg/ml en SF o SG5; para expresar volumen final exacto, propuestas 500 mg/500 ml (10 ml de Ketolar + 490 ml de diluyente; INGESA 4.ª ed. pág. 95 confirma 490 ml) y 500 mg/250 ml (10 + 240 ml, concentración descrita en FT para restricción de fluidos). Concentración externa especializada 8 mg/ml: 400 mg/50 ml SF o 800 mg/100 ml SF (NSW CEC, https://cec.health.nsw.gov.au/therapeutics-safety/continuous-infusions/adult/ketamine), fuera de las diluciones de Ketolar citadas, no adoptar automáticamente; confirmar con Farmacia si se desea. SEFH GEFP guía 2016 (p.71) sugiere dilución de pequeños bolos a 10 mg/ml (1 ml 50 mg + 4 ml diluyente = 5 ml finales); es guía pediátrica y debe validarse localmente antes de usar como referencia adulto.
- FT indica estabilidad 24 h para 1 mg/ml, pero envase unidosis/uso inmediato por razones microbiológicas; no extrapolar estabilidad a otras concentraciones. No mezclar con barbitúricos ni diazepam. FT protección de luz del envase, no indica protección durante perfusión; INGESA no aclara fase, no activar distintivo por conservación. Contraindicaciones: hipersensibilidad, elevación de PA que sea peligrosa, preeclampsia/eclampsia. Riesgos: hipertensión/taquicardia, apnea, laringoespasmo, hipersalivación, reacciones al despertar. Pendiente presentación local, selección de indicaciones/preparaciones y aprobación de Javier; sin cambios en datos ni en main.

### 11/12/2026 · ChatGPT · fentanilo (implementado en rama; pendiente de validación farmacéutica)
- Javier confirma ampolla local Fentanest 150 µg/3 ml (50 µg/ml). Registrar siempre dosis en µg, no mg, evitar confusiones; naloxona como reversor, soporte respiratorio primero. FT AEMPS 41764 (https://cima.aemps.es/cima/dochtml/ft/41764/FichaTecnica_41764.html) avala analgesia complementaria a anestesia local 0,35–1,4 µg/kg IV lenta 1–2 min; reducir en anciano/frágil y depresores. Analgesia aguda intensa no anestésica y perfusión UCI: pautas de protocolos complementarios, distinguir de indicación FT.
- Propuesta de referencia: analgesia aguda intensa en adulto monitorizado 0,5–1 µg/kg IV en 2 min, reevaluar y considerar redosis a los 15–20 min (Guía Urgencias Hospital San Pedro 2023 p.49); procedimientos (analgesia, no hipnosis): dosis titulada individual, referencia FT 0,35–1,4 µg/kg, reducir si se combina midazolam, preferir inicialmente dosis bajas; no combinación fija. UCI ventilado: H12 Oct 2022 tabla p.1527 PDF carga 25–100 µg, inicio 25–50 µg/h, mantenimiento 50–200 µg/h; EMCrit recomienda evitar si posible acumulación de infusión y usar dosis bajas. No usar la perfusión para sedación procedimental ni planta sin vigilancia.
- Preparaciones encontradas: INGESA 4.ª edición p.69: 600 µg/100 ml finales (4 ampollas + 88 ml SF/SG5, 6 µg/ml); Hospital San Pedro p.49: 900 µg/50 ml finales (6 ampollas + 32 ml SF, 18 µg/ml); Prontuario Cáceres 2019 p.44: 900 µg añadidos a 100 ml SF = 118 ml finales, 7,63 µg/ml. La preparación antigua de repo (750 µg/100 ml finales, 7,5 µg/ml) atribuida a SEMI no recuperada directamente. Guía Lorena Sánchez p.48: 4 ampollas en 50 ml, volumen final ambiguo (no adoptar sin aclaración). H12 Oct: dosis en 100–500 ml SF/SG5, sin concentración única. Vía lenta, bomba y entorno especializado. Dilución para pequeñas dosis si procede, Prontuario p.43: 50 µg (1 ml) + 9 ml SF, 5 µg/ml. INGESA propone también 150 µg/10 ml finales (15 µg/ml). Verificar Farmacia y formulación antes de activar preparaciones/órdenes; FT Fentanest §6.2 y 6.6 no detalla diluciones ni estabilidad de mezcla. Fotoprotección: FT exclusivamente envase original; Hospital San Pedro indica fotosensible sin especificar fase; H12 Oct tabla de perfusiones marca «Sí» sin especificar si durante administración o conservación. Verificar requisito durante uso antes de distintivo. Fuentes BSG 2024, INGESA https://ingesa.sanidad.gob.es/dam/jcr%3A3ac252f9-b538-40b5-a832-f7fdc0f96abc/GuiaFarmacologica_4Edicion.pdf y EMCrit https://emcrit.org/ibcc/pain/ y /g/. Pendiente elegir perfusiones y redacción, no modificado código.

- **Acuerdo final de Javier (11/12/2026):** aprueba la ficha con las preparaciones 600 µg/100 ml finales (6 µg/ml) y 900 µg/50 ml finales (18 µg/ml), separadas de analgesia procedimental y analgesia aguda intensa. Se retira la preparación 750 µg/100 ml y su calculadora. Dilución de pequeñas dosis 5 µg/ml en preparación, no como perfusión. Naloxona enlazada. La aprobación de la selección clínica no confirma la estabilidad/compatibilidad local: mantener sin orden copiable ni calculadora y sin distintivo de fotoprotección hasta verificar si se requiere durante la administración. Se conserva la nota de comprobación farmacéutica. Versiones datos v95 y app v94, lista offline coherente. 14 pruebas locales superadas. Pendiente comprobación visual antes de publicación; no fusionar sin indicación de Javier.

### 11/12/2026 · ChatGPT · siguiente fármaco
- Javier confirma que no disponen de brivaracetam IV 50 mg/5 ml en su hospital. Se aplaza su revisión IV; no asumir disponibilidad ni activar preparación. Siguiente propuesta: fentanilo, para continuar con sedoanalgesia procedimental; confirmar presentación local. No se modifica la ficha de brivaracetam.

### 11/12/2026 · ChatGPT · recuperación de acuerdos de diluciones IV
- Rama consolidada desde PR #46, no fusionar sin indicación de Javier. Conserva los cambios de Claude ya presentes en la base.
- Anticomiciales: actualización de valproato, levetiracetam 500 mg/5 ml, lacosamida 200 mg/20 ml, fenitoína 250 mg/5 ml, fenobarbital 200 mg/ml y diazepam 10 mg/2 ml. Distinguir carga de estatus y mantenimiento, reconstitución fuera de pautas, fuentes SEN/ESETT/AEMPS. Algoritmo compacto de estatus convulsivo adulto con enlaces bidireccionales; refractario reservado a UCI.
- Octreotida: borrador sin preparación ni orden copiable, confirmar presentación hospitalaria. Terlipresina sigue pendiente de identificación del preparado local.
- Equivalencias: midazolam VO 7,5 mg ≈ diazepam VO 5 mg (SEFH); compartido en conversión, suma y tabla; no extrapolar a vías parenterales. La ficha IV de midazolam y brivaracetam quedan para revisión posterior; no se modifican aquí.
- Recuperación a partir de acuerdos del chat anterior, no de su código local original. Pendientes: verificación clínica local de preparaciones y comprobación visual en equipos reales.

### 10/12/2026 · ChatGPT · albúmina humana
- Presentación local de 10 g/50 ml; calculadora y texto copiable en frascos, sin velocidad automática. En SHR-AKI, dosis de 2–4 frascos a lo largo de 24 h, reevaluación diaria. Sin redondear automáticamente. Fotoprotección de almacenamiento y notas de administración según FT.

### 10/12/2026 · ChatGPT · somatostatina
- Presentación local de 3 mg; bolo de 250 µg y única preparación de perfusión de 6 mg/100 ml finales de SF, con pautas de 250 y 500 µg/h, ajuste renal ponderal y preparación de bolo separada. Fuentes AEMPS, Rioja Salud, AGA y Baveno VIII.


### 10/12/2026 · ChatGPT · consolidación de acuerdos del vademécum
- Amiodarona: comprimidos de 200 mg y ampollas de 150 mg. Adenosina: diferenciación de ERC y FT en nota; se mantienen dosis rápidas de referencia. Digoxina: tabla estática de carga IV/VO y mantenimiento, sin calculadora. Diltiazem: exclusivamente oral en el centro, retirada de pauta y calculadora IV. Resto de antiarrítmicos pendientes se dejan aparcados.


### 10/12/2026 · ChatGPT · distintivos de diluyentes y terlipresina
- Distintivos visuales de diluyentes documentados: SF azul, glucosado naranja, glucosalino amarillo, Ringer lactato rosa/morado. Mantener las condiciones y excepciones de cada ficha. Terlipresina: referencias de preparación del Hospital 12 de Octubre e INFUSE; reconstitución en preparación, sin habilitar una orden mientras no se identifique la presentación local.


### 10/12/2026 · ChatGPT · protocolo de descongestión y SSH
- Vademécum: nuevo acceso `#protocolo-diuresis` desde el catálogo y fichas de furosemida/SSH, con cinco escalones y preparación conjunta seleccionable compartida. Base 100 ml SSF, cuatro tramos SEMI (fracciones 2 y 1/2, 1 y 1/2, 3/4 y 1/4), furosemida 125/250/500 mg; pauta copiable tras elegir ambas opciones. Advertencia explícita sobre velocidad/ototoxicidad. Hiponatremia sintomática fuera de este protocolo.
- Scripts de vademécum a v86; lista offline actualizada. No se toca la zona de Claude.

### 10/12/2026 · Claude · valoración geriátrica integral (pedida por Javier)
- `valoracion_geriatrica.html` + `valoracion_geriatrica.js` (Cronicidad): una página con 4 esferas y resumen único copiable con lista de problemas. Ninguna escala es obligatoria (pedido por Javier): todas se ven plegadas y el resumen recoge solo las completadas. Escalas: síndromes geriátricos, nº de fármacos, MNA-SF, Charlson (rango), Barthel, Lawton-Brody, Clinical Frailty Scale, SPPB, TUG, FRAIL, SARC-F, Pfeiffer, MMSE y MoCA (solo rango; sus ítems tienen derechos de autor), GDS-15, 4AT, Gijón y Zarit (solo rango).
- Bloque «Riesgos y pronóstico» (pedido por Javier): criterios de paciente pluripatológico y de complejidad (definición andaluza de 2018), PROFUND, Downton (caídas) y Norton (UPP, opcional).
- Las páginas sueltas de Barthel, Pfeiffer, SARC-F, sarcopenia/fragilidad y 4AT no cambian; la VGI repite sus ítems de forma compacta y enlaza a ellas. Si se cambian los ítems o cortes de esas páginas, revisar también `valoracion_geriatrica.js`.
- Compartidos: alta en `calculadoras.html`, `portal_index_v70.js` y `portal_registry_v70.js`; `sw.js` regenerado. Pruebas en `tests/cronicidad.test.js`.
### 10/12/2026 · Claude · NIHSS y nueva área «Neurología» (pedido por Javier)
- `nihss.html`: escala de ictus del NIH, 15 apartados (1a–11), 0–42 puntos, sobre `css/plantilla.css` (color del área #3f4a9e). Opciones con su puntuación y descripción breve, agrupadas (conciencia, ojos y cara, fuerza, coordinación y sensibilidad, lenguaje y atención). «No valorable» en fuerza, ataxia y disartria: suma 0 y se indica en el informe. Momento de la valoración opcional. Gravedad: 0 sin déficit, 1–4 leve, 5–15 moderado, 16–20 moderado-grave, 21–42 grave; aviso de posible oclusión de gran vaso con ≥6. Informe: total, apartados que puntúan y desglose completo.
- `calculadoras.html`: nueva área «Neurología» (icono de cerebro, color índigo) con NIHSS y accesos compartidos a Rankin y Pfeiffer (`?categoria=neurologia`, el botón de volver regresa a Neurología); ambas siguen también en Cronicidad.
- El área «Insuficiencia cardiaca y fibrilación auricular» pasa a llamarse **«Cardiología»** (mismo id `cardiologia`, enlaces sin cambios; también en el buscador de la portada). GRACE y TIMI pasan de Miscelánea a Cardiología (color y botón de volver del área).
- Registrada en `portal_index_v70.js` y `portal_registry_v70.js`; `sw.js` regenerado; pruebas en `tests/neurologia.test.js`.
### 10/12/2026 · Claude · vademécum de nutrición enteral (pedido por Javier)
- `productos_nutricion.html` (Calculadoras y escalas › Diabetes, obesidad y nutrición; nombre distinto de `vademecum*` para no pisar la zona de ChatGPT). Navegación en dos niveles con botones grandes (Dieta / Patología / Vía de administración / Producto → opciones), después fibra y vía; «Producto» busca por nombre, laboratorio o código nacional. Cada producto: «Financiado SNS», composición por 100 ml, aporte de un envase, todos sus códigos nacionales a la vista, enlace a la ficha y botón «Copiar».
- Datos en `productos_nutricion_datos.js` (generado, no editar a mano): 291 productos de adultos de la lista pública de dietéticos financiados del Gobierno Vasco (01/10/2026; el nomenclátor estatal de dietéticos no es público), sin fórmulas infantiles ni de metabolopatías. Composición de 181 productos: fichas/webs de Fresenius, Nutricia, Abbott, Nestlé (wearenutrition.es, emparejado por código nacional), Adventia y Adubén; Vegenat y otros laboratorios sin fichas públicas, desde las tablas SENDIMAD 2025. El resto, «consultar ficha». Scripts de generación en la carpeta del proyecto (nutricion/generador_vademecum). Lógica sin DOM en `productos_nutricion.js`.
- Enlaces: `suplementos_nutricionales.html` (vía oral) y `nutricion_sonda.html` (según el tipo elegido, por `#modo=…&op=…&via=…`). Pruebas en `tests/productos_nutricion.test.js`.

### 09/12/2026 · Claude · nutrición clínica: cribado, suplementos y sonda (pedido por Javier)
- Tres herramientas nuevas en Diabetes, obesidad y nutrición, a partir de los documentos de nutrición que aportó Javier (guía SEXMI y guías extremeñas de uso racional, hospitalaria y ambulatoria). Cada una tiene su archivo de cálculos sin DOM (lo usan la página y `tests/desnutricion.test.js`).
- `cribado_desnutricion.html` + `desnutricion.js`: MUST (por defecto), NRS-2002 y MNA-SF; criterios GLIM con gravedad y tipo; CONUT opcional. Con peso, talla y peso previo se marcan solos los botones de IMC y pérdida de peso (se pueden corregir).
- `suplementos_nutricionales.html` + `suplementos.js`: indicación (dieta primero, suplemento, nutrición enteral oral, sonda o parenteral), tipo genérico de fórmula según enfermedades (sin marcas), envases (máximo 2, entre comidas) y déficit estimado.
- `nutricion_sonda.html` + `sonda.js`: vía de acceso, fórmula, ml/día y ritmo, inicio y progresión (50-75-100 % o 25 ml/h +10 cada 6–8 h, o bolos), agua libre, riesgo de realimentación (criterios NICE, 10/5 kcal/kg, tiamina), complicaciones y medicación por sonda.
- Los PDF tenían erratas (Harris-Benedict con sexos intercambiados, signos de puntos de corte invertidos): se usaron los valores de las publicaciones originales.
### 09/12/2026 · Claude · Formación: chuleta de ECG para imprimir (pedido por Javier)
- `formacion_ecg_chuleta.html` + `formacion_ecg_chuleta.js`: tarjeta de bolsillo de doble cara (9,5 × 13,5 cm) con la lectura del ECG en dos pasos y seis parámetros. Dos copias en un A4 vertical para recortar y doblar. Los esquemas (regla de la frecuencia y latido con PR, QRS y QT) los dibuja `formacion_ecg_motor.js`; el del eje es un SVG fijo. Enlace desde `formacion_ecg.html`.
- Compartidos: altas en `portal_index_v70.js` y `portal_registry_v70.js`, `sw.js` regenerado. Prueba en `tests/formacion.test.js`.
### 09/12/2026 · Claude · interacciones por grupos de riesgo y carga diferida (pedido por Javier)
- Nueva base `src/interacciones/` → `interacciones_grupos.js` (generado): ~280 fármacos con propiedades (QT conocido/posible, contraindica QT, serotoninérgico, IMAO, opioide, benzodiacepina/Z, gabapentinoide, depresor SNC, IECA/ARA II/ARNI/aliskiren, antialdosterónico, K, AINE, diurético, anticoagulante, antiagregante, ISRS, bradicardizantes, inhibidores/inductores de CYP3A4, P-gp, 2C9, 2C19, 2D6, 1A2, quelación, litio, metotrexato…) y ~80 reglas entre grupos con los mismos 3 niveles. Cubre antibióticos, corticoides, hipnóticos, antipsicóticos, antidepresivos, antiepilépticos, antihipertensivos, cardiológicos, inmunosupresores, antituberculosos, VIH, analgésicos y opioides.
- `interacciones_motor_v05.js` (v0.6) añade estas coincidencias a las de pareja; **si ya hay regla por pareja para esos dos principios, manda la pareja**. Una coincidencia por pareja de medicamentos y tema (QT, 3A4…), la más grave. Regla de tres: diurético + IECA/ARA II + AINE. Fuentes en el detalle de cada interacción: solo las fichas técnicas de los fármacos implicados más las generales (CredibleMeds, Liverpool, FDA/Flockhart, AEMPS). Todo «pendiente de validación clínica», como la base por parejas.
- **Carga diferida:** al abrir la página ya no se descargan los 414 KB de `portal_interacciones_data.js`. El reconocimiento usa `analizador_tratamientos_datos.js` (34 KB, generado: nombres y alias de las dos bases). La base completa (datos + grupos + motor) se carga al mostrar la revisión, desde `<template id="interaccionesDiferidas">` (así `lista_offline.js` la sigue guardando para uso sin conexión).
- Fármacos nuevos reconocidos: metadona, codeína, isoniazida, valproico (alias), calcio, potasio, nitratos, PDE5, triptanes, IMAO-B, anticolinesterásicos, más benzodiacepinas, AINE y antipsicóticos.
- Pruebas: `tests/interacciones.test.js` (coherencia de datos, 23 interacciones frecuentes, sin duplicados, nada en tratamiento sin interacciones, carga diferida, fuentes). Cobertura de 41 parejas frecuentes: antes 15, ahora 41.

### 09/12/2026 · Claude · Ecografía clínica: función diastólica (pedido por Javier)
- `funcion_diastolica.html` (Ecografía clínica, junto a VExUS): grado 0–III y presión de llenado del VI con E/A, e′ (septal, lateral o promedio, con sus cortes), E/e′ e IT ≥ 2,8 m/s, según el algoritmo ASE 2025. Si hacen falta, pide AI indexada, LARS, venas pulmonares o TRIV; sin ellos da «indeterminado». En FA indica que no es aplicable.
- Esquemas Doppler propios en SVG (no se copia la infografía de Pocus101, que solo se cita). Pruebas en `tests/ecografia.test.js`.
### 09/12/2026 · Claude · carga anticolinérgica en la revisión de tratamientos (pedido por Javier)
- `src/tratamientos/anticolinergicos.ts` (en el mismo `analizador_tratamientos_captador.js`, `window.TreatmentAnticholinergic.evaluar(items)`): clasificación alta/baja, comentarios y alternativas de la tabla del Bol Ter Andal 2021;36(2); total con la escala ACB (alta 3, baja 1; 2 en carbamazepina, oxcarbazepina, amantadina, ciproheptadina, loxapina, levomepromazina, meperidina y pimozida). ACB ≥3 = carga alta; aviso si hay ≥2 de actividad alta. Se reconoce también por marca (Colchimax = colchicina + dicicloverina → alta).
- Interfaz: bloque «◐ Carga anticolinérgica» en el paso 4; fuentes solo en «Referencias». Se quita del aviso inicial «aún no se calcula la carga anticolinérgica».

### 09/12/2026 · Claude · captador de tratamientos: no mezcla dosis, lee texto libre y marca dudas (pedido por Javier)
- **Cambio de zona:** la revisión de tratamientos y las interacciones pasan a Claude por encargo de Javier. Ninguna rama de ChatGPT las tocaba.
- Nuevo captador en TypeScript (`src/tratamientos/`) → `analizador_tratamientos_captador.js` (generado con `node tests/construir.js` desde `tests/`; no se edita a mano). `analizador_tratamientos_core.js` lo usa si está cargado; la forma de `window.TreatmentAnalyzer` no cambia.
- Arreglos: una pauta no reconocida (1/2 C/U, DE-CO-CE, varios días…) ya no pega el medicamento al siguiente ni le da su dosis; «CRÓNICO (X (PRINCIPIO))» se reconoce; texto libre («1-0-1», «cada 8 horas si dolor», «en la cena», «c/12h», «/8h», «días alternos», días de la semana, «al mes»); guiones, numeración y laboratorio/EFG; varias pautas en una sola línea o separadas por @0L@; amoxicilina/clavulánico y combinaciones con «875/125 mg».
- Lo dudoso no se adivina: «según pauta», intervalos de dosis («1-2 C/U»), varias medicinas en una línea, «suspender», pauta no reconocida… salen con ⚠ en «Revisar medicamentos».
- Datos del paciente pegados: se quitan esas líneas y se sigue (antes bloqueaba todo), como en analíticas.
- Franjas automáticas (Javier): cada 12 h → desayuno y cena; cada 24 h → desayuno en antihipertensivos, levotiroxina, corticoides, diuréticos e iSGLT2; estatinas en la cena. Lo que diga el texto («en el desayuno») manda.
- Pruebas: `tests/tratamientos.test.js` (casos inventados en `tests/tratamientos/casos/`, 300 listas generadas en 5 formatos, franjas automáticas). Ver lectura: `node tests/tratamientos/lector.js archivo.txt`.

### 09/12/2026 · Claude · Formación: lector guiado de ECG (pedido por Javier)
- `formacion_pruebas.html`: índice de «Pruebas complementarias» (ECG activo; Rx de tórax y abdomen, analítica y ecografía a pie de cama, «Próximamente»). La tarjeta de Pruebas de `formacion.html` ya enlaza aquí.
- `formacion_ecg.html` + `formacion_ecg.js` (lector), `formacion_ecg_motor.js` (genera y dibuja en SVG ECG de 12 derivaciones a partir de parámetros; no son de pacientes) y `formacion_ecg_casos.js` (18 casos). Método en dos pasos: descripción en 6 parámetros (frecuencia, ritmo, intervalos, eje, HVI, Q-R-ST-T) y después impresión clínica. Corrección razonada en cada paso y lectura final redactada como para la historia. No se guarda nada en el navegador.
- Casos nuevos: añadir un objeto a `formacion_ecg_casos.js`; la prueba comprueba que frecuencia, eje, HVI, QRS, QT y PR declarados coinciden con el trazado generado.
- Compartidos: altas en `portal_index_v70.js` y `portal_registry_v70.js`, `sw.js` regenerado. Pruebas en `tests/formacion.test.js`.

### 09/12/2026 · Claude · datos del paciente pegados por descuido: se ignoran, sin error (pedido por Javier)
- El lector ya no detiene la lectura si el texto trae datos del paciente: quita esas líneas (nombre/apellidos, paciente, DNI/NIE, CIP, NHC, NSS, historia clínica, fecha de nacimiento, domicilio, teléfono, cama, solicitante, validado por) antes de leer y sigue con los resultados. Nunca llegan al informe ni a la revisión; en «Otras comprobaciones» solo aparece «Se han ignorado N líneas con datos del paciente», sin su contenido.
- `LabEditor.parse()` devuelve siempre `personal: false`. **Para ChatGPT:** el aviso «Posibles datos identificativos…» de `editor_ui.js` y los bloqueos por `parsed.personal` del evolucionador y del motor clínico ya no se disparan; se pueden quitar cuando toques esos archivos. Los datos de cabecera de los PDF (`metadata.identities`) no cambian.

### 09/12/2026 · Claude · lector de analíticas probado con analíticas reales anonimizadas
- 5 analíticas reales del laboratorio (anonimizadas por Javier) como casos `tests/analiticas/casos/real_*`: solo el texto que extrae la web, sin cabeceras ni nombres. Los PDF no se suben.
- Arreglos (`editor_analiticas.js?v=82`, desde `src/analiticas/`): osmolalidad sérica y calculada ya salen en bioquímica (antes se perdían sin aviso); «Osmolalidad» en orina va a orina; bilirrubina del sistemático sale como «bilirrubina», no «bilirrubina total»; proteínas con asterisco y referencia NEG se marcan alteradas; aviso del laboratorio sobre la muestra de gasometría como frase aparte; orden: TP ratio tras TP, hierro primero en perfil férrico, glucosa de orina en su sitio.

### 09/12/2026 · Claude · el lector de analíticas pasa a TypeScript
- Código fuente en `src/analiticas/*.ts`, separado por pasos: `texto` (números y limpieza), `catalogo` (pruebas y nombres alternativos), `filas` (limpieza del texto pegado y separación de filas), `valor` (valor, unidad, intervalo, banderas, miles, inverosímiles), `micro` (cultivos y serologías), `lector` (`parse`), `informe` (`format`), tipos de datos en `tipos.ts`.
- `editor_analiticas.js` **se genera** con `node tests/construir.js` (esbuild): no editarlo a mano. Las pruebas fallan si no coincide con `src/` o si hay errores de tipos (`tests/typescript.test.js`, TypeScript 7 en `tests/package.json`).
- Mismo comportamiento: comparado con la versión anterior en 4.000 textos mezclados con todas las opciones del informe, sin ninguna diferencia. `window.LabEditor` igual para `editor_ui.js`, evolucionador y motor clínico.
- **Para ChatGPT:** si pasas otros analizadores a TypeScript, puedes usar la misma carpeta `src/` y añadir tu archivo a `OBJETIVOS` en `tests/construir.js`.

### 09/12/2026 · Claude · el lector de analíticas pasa a la zona de Claude (pedido por Javier)
- **Para ChatGPT:** no cambiar `editor_analiticas.js`, `editor_analiticas.html`, `laboratorio_catalogo*` ni `pdf_local_reader.js`; lo que haga falta en el lector, anotarlo aquí. Lo que devuelve `LabEditor.parse()` y `format()` no cambia de forma: `editor_ui.js`, el evolucionador y el motor clínico siguen funcionando igual. La rama `desarrollo/chatgpt-analiticas` solo toca `editor_ui.js` y la página; si se fusiona, conservar `pdf_local_reader.js?v=86` y no volver a poner `pdf.compat.js` en el HTML.
- Pruebas del lector: `tests/analiticas.test.js` con casos inventados en `tests/analiticas/casos/` (texto + `.esperado.txt`). Las analíticas reales que aporte Javier entran ahí **solo anonimizadas por él** (sin nombre, NHC, DNI ni fechas reales); el repositorio es público.
- Arreglos de lectura (`editor_analiticas.js?v=80`, mismo formato de salida): varias pruebas en una línea («Urea 68, creatinina 1,45, Na 131»), punto de miles según prueba e intervalo («D-dímero 2.350» = 2350), intervalos sin paréntesis, antes del valor o con «< x», banderas H/L/*, resultado anterior detrás del intervalo (se omite), puntos de relleno, cruces en orina y tablas con una celda por línea. Nuevo: filas con varias columnas de fechas, cifras ambiguas en x10³ y valores imposibles para la prueba (p. ej. sodio 13,5) **no entran en el informe** y aparecen en «Otras comprobaciones».
- PDF.js (unos 3 MB) ya no se carga al abrir el editor: `pdf_local_reader.js` lo carga la primera vez que se abre un PDF (mismo origen, misma CSP).
### 09/12/2026 · Claude · sección Formación y hoja de pase de planta (pedido por Javier)
- `formacion.html`: nueva sección para estudiantes y residentes rotantes, con acceso en la portada dentro de «Otros accesos» (debajo de Herramientas de IA). Cinco apartados: Anamnesis e historia clínica, Exploración física, Pruebas complementarias, Tratamientos y Autoevaluación (los cuatro últimos, «Próximamente»). Color de sección frambuesa (`#8E3551`, cabecera `#7D2E47`→`#9B3D5A`).
- `formacion_anamnesis.html` y `formacion_hoja_pase.html` + `formacion_hoja_pase.js`: hoja A4 apaisada para el pase (tabla de 6 u 8 pacientes o fichas de 2 por hoja, 1–4 hojas). Se imprime en blanco o rellenada en pantalla; lo escrito no se guarda ni se envía.
- Compartidos: enlace en `index.html`, altas en `portal_index_v70.js` y `portal_registry_v70.js`, `sw.js` regenerado. Pruebas en `tests/formacion.test.js`.
- Imágenes de la sección (ECG, Rx…): solo con licencia libre o generadas; fuentes solo en Referencias.
### 09/12/2026 · Claude · pautas de insulina simplificadas (pedido por Javier)
- Cuatro pestañas: «Pauta en planta» (une la antigua pauta rápida y la detallada), «Insulina IV», «Cambio de insulina» y «Pauta al alta». Se quitan el algoritmo del iDPP4 y sus exclusiones, la HbA1c, la edad y la glucemia al ingreso como datos y el selector de esquema.
- Pauta en planta: solo el peso es un número; lo demás por botones (come/dieta absoluta, basal-bolo/solo basal, glucemias <200/>200, ≥70 años o frágil, FG ≥30/15–30/<15). Regla 0,1–0,6 UI/kg/día con flecha (idea de Javier). Dosis según la SEMI (Javier, 09/12): basal-bolo 0,4 (<200) o 0,5 (>200), sin reducción por edad; solo basal 0,2, 0,15 con ≥70 años, fragilidad o FG <30; dosis por peso −25 % con FG <30 y −50 % con FG <15; dieta absoluta, la mitad basal; insulina en casa, su dosis total.
- Plegados: insulina en casa, corticoides por rangos (NPH matutina que se suma, o más basal con dexametasona/varias dosis; opción «solo por corticoides»), titulación de la basal a las 48 h e «Insulinas y controles» (glargina U100 y aspart por defecto).
### 08/12/2026 · Claude · pautas de insulina en planta (herramienta nueva, pedida por Javier)
- `pautas_insulina.html` (Diabetes, obesidad y nutrición) + `pautas_insulina.js` (solo cálculos, sin DOM; lo usan la página y las pruebas). Seis apartados: inicio en planta, corrección y ajuste de la basal, corticoides, insulina IV (perfusión y paso a subcutánea), cambio entre insulinas (premezcla a basal-bolo, NPH y basales entre sí, basal plus) y pauta al alta.
- Fuente principal: consenso SEMI 2023 de hiperglucemia en el paciente no crítico e infografías SEMI de corticoides y alta; ADA 2026 (secciones 9 y 16), EMCrit IBCC y Umpierrez 2014 como apoyo.
- Decisiones de Javier: reducción renal −25 % con FG <30 y −50 % con FG <15 (solo en dosis calculadas por peso); paso a subcutánea con basal al 50 % (SEMI) o dosis total al 80 % (opción), basal 2 h antes de parar la bomba; basal-bolo sin reducción por edad o fragilidad (SEMI); perfusión con 100 UI/100 ml, 50 UI/500 ml o 50 UI/50 ml. Fuera de esta versión: DM1, paciente crítico, cetoacidosis/hiperosmolar, embarazo, nutrición enteral/parenteral.
- «Pauta rápida» (pestaña por defecto): peso, alimentación, FG y basal-bolo o solo basal → pauta copiable. Después, cuatro apartados (Javier): «Pauta detallada» (antes «Inicio en planta») incluye corticoides (al marcar «Toma corticoides») y el seguimiento (corrección puntual y ajuste de la basal); «Insulina IV»; «Cambio de insulina»; «Pauta al alta». Solo el peso es imprescindible (asterisco); edad, FG, glucemia y HbA1c por rangos («No consta» por defecto); contraindicaciones del iDPP4 una a una; objetivo de glucemia en planta visible arriba; titulación de la basal a las 48 h en un desplegable por rangos de ayunas; glucemias con corticoides por rangos y plegadas (sin «intraarticular»); al alta, con HbA1c >9 %: orales + basal, orales + basal plus o basal-bolo. Sin IMC. Las guías solo se citan en «Referencias», no en los textos de la calculadora (Javier).
- Cuadro «Pauta para la hoja de tratamiento» con botón de copiar (dosis fijas, controles de glucemia capilar y escala de corrección). Al alta, el texto para la historia da instrucciones al paciente: dosis y hora de cada insulina, ajuste de la lenta cada 3 días (ADA) y de la rápida con la regla de 1800/1500, e hipoglucemia.
- Registrada en `calculadoras.html`, `portal_index_v70.js` y `portal_registry_v70.js`; `sw.js` regenerado; pruebas en `tests/insulina.test.js`.
### 08/12/2026 · Claude · seguridad y rendimiento (pedido por Javier)
- `sw.js`: los archivos con versión (`?v=`) ya guardados se sirven sin volver a descargarlos en cada visita.
- Iconos (`icon-512`, `icon-maskable-512`, `icon-192`, `apple-touch-icon`) comprimidos: 415 KB → 211 KB, mismo aspecto.
- `anti_marco.js` en `acceso.html` y `servicio.html`: si otra web las mete en un marco, se ocultan (clickjacking).
- Supabase (aplicado, copia en `supabase/mejoras_2026-12-08.sql`): sin permiso de ejecución por API en 3 funciones internas; 11 reglas RLS con `(select auth.uid())`; 8 índices nuevos.
- Pendiente para ChatGPT (propuesto, no hecho): CSP en 5 páginas; `editor_analiticas` carga PDF.js (3 MB) al abrir; `analizador_tratamientos` carga 405 KB de interacciones al abrir.

### 08/12/2026 · ChatGPT · Terapia inhalada (rama desarrollo/chatgpt-terapia-inhalada)
- Integración de la versión v0.20 acordada con Javier (189 presentaciones; catálogo, fichas, filtros, favoritos de inhaladores, instrucciones y evaluación inicial de EPOC). No se modifica la lógica clínica ni el catálogo aprobado.
- `terapia_inhalada.html` y tarjeta en `vademecum.html`. Navegación, plantilla de farmacología y modo oscuro comunes. CSP permite únicamente imágenes de CIMA como recurso externo; sin envío de datos clínicos.
- Cambios compartidos mínimos: alta en `portal_index_v70.js`, `portal_registry_v70.js` y lista de `sw.js` para disponer del módulo sin conexión (las fotos CIMA requieren internet). Sin tocar Supabase, textos legales ni otras herramientas.
- Pendiente de fusión/revisión en GitHub. La parte de asma queda como referencia visual, según lo acordado; disponibilidad comercial sujeta a CIMA.

### 08/12/2026 · Claude · botón para cambiar el modo oscuro a voluntad (pedido por Javier)
- `tema_oscuro.js` (v3) añade un botón luna/sol en todas las páginas: en la fila de navegación, junto al logotipo; en la portada y en `invitacion.html`, arriba a la derecha. No hay que tocar el HTML de cada página: lo crea el propio script.
- Por defecto sigue al sistema. Al pulsarlo se guarda la elección en `localStorage` (clave `miportal.tema`: `oscuro` o `claro`) y vale para todo el portal, también en otras pestañas abiertas. Si la elección vuelve a coincidir con el sistema, se borra y se sigue de nuevo al sistema. Se aplica antes de pintar la página (sin destello).
- Todas las páginas pasan a `<script src="tema_oscuro.js?v=3"></script>` (solo cambia el número, también en la zona ChatGPT). **Para ChatGPT:** mantener esa línea como última antes de `</head>`; no poner un botón con clase `pcTema` propio.
- `privacidad.html`: la tabla de almacenamiento menciona la elección de modo claro/oscuro (antes decía que el modo oscuro no guardaba nada).
- Pruebas: el botón existe y cambia el modo en todas las páginas (sistema claro y oscuro), la elección se recuerda entre páginas y vuelve al sistema, y ninguna página deja fondos claros con el modo oscuro elegido con el botón.

### 07/12/2026 · Claude · plantilla única en la zona ChatGPT y colores de sección (con permiso de Javier)
- Nueva `css/plantilla_consulta.css`, enlazada justo antes de `css/navegacion.css` en `vademecum.html`, `vademecum_clinico.html`, `equivalencias.html`, `eucast.html`, `analizador_tratamientos.html`, `editor_analiticas.html` y `editor_ia_local.html`. Iguala con las calculadoras la cabecera, el ancho (1180 px), el fondo y las tarjetas. **No se ha tocado ningún `.js` ni la lógica.**
- **Color de cabecera = color de la sección en la portada** (pedido por Javier). Cada página fija `<style>:root{--sec:#...;--sec-dark:#...}</style>` antes del CSS: farmacología `#35777b` (también «Shorter is better»), revisión de tratamientos `#6E5A80`, editor de analíticas `#426B98`; calculadoras `#27465B` y recursos `#94604F` ya coincidían.
- Portada: el botón del directorio pasa de ocre a verde suave (`#4A7556`, fondo `#EFF5F0`).
- Revisión de tratamientos pasa de gris azulado a ciruela (`#6E5A80`), en la portada y en su cabecera. El verde de la cabecera de la portada (`#016d14`, el del icono) se mantiene: es el color de marca.
- **Nombres nuevos de sección** (Javier): «Calculadoras clínicas» → «Calculadoras y escalas», «Editor de analíticas» → «Analíticas», «Analizador de tratamientos» → «Revisión de tratamientos». Cambiados en portada, títulos, cabeceras, botones de volver, buscador (`portal_index_v70.js`) y registro (`portal_registry_v70.js`). **No** se cambian los nombres de archivo ni la clave interna `editor:'Editor de analíticas'` de `editor_ui.js` (la usan las preferencias exportadas).
- **Para ChatGPT:** al rehacer estas páginas (p. ej. con TypeScript), conservar esas dos líneas antes de `css/navegacion.css`.

### 07/12/2026 · Claude · navegación y encabezados iguales en todas las páginas (pedido por Javier)
- Botón de volver siempre igual (`.pcNav` de `css/navegacion.css?v=86`): «← Inicio» en páginas que cuelgan de la portada, «← Calculadoras clínicas» en todas las calculadoras (el enlace sigue llevando a su categoría), «← Farmacología clínica», «← Recursos clínicos» o «← Editor de analíticas» en sus subpáginas. Logotipo (inicio) siempre a la derecha.
- Rótulo superior sin «Medicina interna»: en las calculadoras pone «CALCULADORAS CLÍNICAS»; en subpáginas de farmacología, «FARMACOLOGÍA CLÍNICA»; en páginas de sección (calculadoras, recursos, IA, farmacología, editor) se quita porque repetía el título.
- **Zona ChatGPT, solo cabecera:** `vademecum.html`, `vademecum_clinico.html`, `equivalencias.html`, `eucast.html`, `analizador_tratamientos.html`, `editor_analiticas.html` (Copilot sigue en la fila, clase `pcNavExtra`) y `editor_ia_local.html` usan ya la fila común y enlazan `css/navegacion.css?v=86`. Si se regeneran esas páginas, conservar la `<nav class="pcNav">`.
- Pies de página y títulos de pestaña: «Medicina Interna» sustituido por «MI Portal Clínico» o eliminado.
- Área privada (`acceso.html`), `servicio.html` y `privacidad.html`: misma fila de navegación (después de fusionar el PR del servicio).
- **Calculadoras nuevas:** `<a class="pcBack" href="calculadoras.html#/categoria/ID">← Calculadoras clínicas</a>` y rótulo `CALCULADORAS CLÍNICAS`.

### 07/12/2026 · Claude · organización del servicio en el área privada (acordado con Javier)
- **Javier lo pidió expresamente** (toca `acceso.*` y Supabase, zona "no tocar sin acuerdo").
- `servicio.html` + `servicio.css` + `servicio_app.js`: organizador del servicio v1.0.14 de Javier, sin la lista de profesionales (vacía en el código) y sin el selector de perfiles de prueba. `servicio_portal.js` usa la sesión de `acceso.html`, lee el rol con `rpc/service_role` y carga/guarda todo el estado en la tabla `service_state` (una fila, control de versión para no pisar cambios). Nada del servicio se guarda en el navegador.
- `supabase/servicio.sql`: tablas `service_members` (rol manager/coordinator/reader) y `service_state`, función `service_role()` y reglas RLS. **Hay que ejecutarlo en Supabase antes de usarlo.**
- `acceso.html/js/css`: pestaña "Servicio" visible solo si el usuario tiene rol en el servicio.
- Motivos de ausencia sin datos de salud ni sindicales (quitados BL, Médico y LS). `privacidad.html` actualizado.
- **Nunca** subir al repositorio copias del organizador con nombres: el repositorio es público.

### 08/12/2026 · Claude · perfiles del organizador del servicio (acordado con Javier)
- **Javier lo pidió expresamente.** Perfiles: **Jefe de servicio** (`manager`, todo), **Coordinador HTB** (`coordinator`, ve todo y edita planificación y camas del HTB, también Reparto de preferencias y Sorteador), **Internista** (`reader`, solo lo publicado, su calendario, Sorteador con historial personal y Reparto de preferencias para responder las suyas). Sin Configuración para el internista.
- El jefe asigna **correo + perfil** en Profesionales (`servicio_perfiles.js`); un disparador en Supabase rellena `service_members` (con `person_id`) a partir de esos correos. Solo el jefe puede cambiar correos y perfiles (lo comprueba el servidor).
- `service_state` (con borradores) ya solo la leen jefe y coordinador. El internista lee `service_published` (copia sin borradores, sin correos, sin preferencias ni calendarios de otros, que escribe la app del jefe/coordinador al guardar), su fila de `service_personal` (sorteos y calendario propios) y sus convocatorias con `rpc/service_my_preferences`; guarda sus preferencias con `rpc/service_save_preference`. `rpc/service_me` devuelve rol y profesional vinculado.
- SQL en `supabase/servicio.sql` (apartado 6), **ya aplicado** en Supabase (migración `servicio_perfiles`). `privacidad.html`: fila del organizador ampliada.

### 07/12/2026 · Claude · textos legales en 2 páginas (acordado con Javier)
- **Javier lo pidió expresamente** (los textos legales están en "No tocar sin acuerdo expreso").
- `aviso-legal.html` pasa a ser **Aviso legal y condiciones de uso**: titular, finalidad prevista (material de consulta, no producto sanitario), condiciones, responsabilidad, propiedad intelectual y fuentes. `privacidad.html` pasa a ser **Privacidad y cookies**: datos, bases jurídicas, plazos, proveedores (Supabase en Irlanda), derechos y almacenamiento en el navegador. Incluye ya el organizador de turnos del área privada.
- `cookies.html`, `condiciones-de-uso.html` y `propiedad-intelectual.html` quedan como redirecciones a la sección correspondiente (no borrarlas: hay enlaces antiguos).
- Pie común: los 5 enlaces legales pasan a 2 en todas las páginas (también en la zona ChatGPT, solo esa línea del pie). **Para ChatGPT:** en páginas nuevas, copiar el pie actual.
- Titular sin nombre por ahora (decisión de Javier); cuando quiera, se añade en "Titular" y en "Responsable".
### 07/12/2026 · Claude · plantilla única en las herramientas complejas
- Nueva `css/plantilla_complejas.css`: iguala con la plantilla (ancho, fondo, tarjetas, títulos de apartado, cabecera de color del resultado, puntuación grande centrada, texto para la historia clínica y botones) las herramientas con diseño propio, sin rehacerlas. Cada página fija antes su color (`--cat`, `--cat-pale`) y la enlaza justo antes de `css/navegacion.css`.
- Aplicada a: índice cintura-altura, 4AT, Villalta, sarcopenia y fragilidad, VExUS, escalas de TEP, ETV a largo plazo y «Shorter is better» (esta última, tabla de consulta: misma cabecera y contenido dentro de una tarjeta).
- Títulos de apartado en mayúsculas pasados a minúscula normal; 4AT con cabecera de resultado de color; sarcopenia y fragilidad con la línea de área «Cronicidad y pluripatología».
- H₂FPEF pasa a `css/plantilla.css` como CHA₂DS₂-VASc: botones No/Sí en lugar de desplegables (su prueba usa ahora `c.opcion`).
- Con esto todas las calculadoras y escalas de la zona Claude usan la plantilla única. Quedan fuera las páginas de la zona ChatGPT (vademécum, equivalencias, EUCAST, analizador, editores).
- `sw.js`: lista sin conexión rehecha (`node tests/lista_offline.js`).

### 07/12/2026 · Claude · STOP-Bang y nutrición clínica (herramientas nuevas)
- `stop_bang.html` (Miscelánea): cuestionario STOP-Bang de apnea obstructiva del sueño, 0–8 puntos. Riesgo bajo 0–2, intermedio 3–4, alto 5–8; con 3–4 también alto si hay ≥2 ítems STOP y además varón, IMC >35 o cuello >40 cm (Chung 2016).
- `nutricion_clinica.html` (Diabetes, obesidad y nutrición): requerimientos diarios en adultos. Energía con Harris-Benedict × factor de actividad × factor de estrés; proteínas en g/kg según situación clínica (ESPEN, KDOQI); líquidos 30–35 ml/kg, 25–30 ml/kg (NICE), Holliday-Segar o 1 ml/kcal. Peso de cálculo real, ideal (Devine) o ajustado (ideal + 0,25 × exceso); en automático, ajustado si IMC ≥30.
- Ambas usan `css/plantilla.css` (sin cambios en CSS compartido) y cargan `tema_oscuro.js`. Registradas en `calculadoras.html`, `portal_index_v70.js` y `portal_registry_v70.js`; `sw.js` regenerado con `node tests/lista_offline.js`; pruebas en `tests/miscelanea.test.js` y `tests/nutricion.test.js`.

### 07/12/2026 · Claude · modo oscuro en todas las páginas (acordado con Javier)
- **Javier pidió activarlo en todas las páginas, también en la zona ChatGPT.** Única línea añadida en cada una, justo antes de `</head>`: `<script src="tema_oscuro.js?v=2"></script>`. Archivos de la zona ChatGPT tocados solo en esa línea: `vademecum.html`, `vademecum_clinico.html`, `equivalencias.html`, `eucast.html`, `analizador_tratamientos.html`, `editor_analiticas.html`, `editor_ia_local.html`. También `acceso.html`, `invitacion.html` y los 5 textos legales (misma línea, nada más).
- **Para ChatGPT:** al editar esos archivos, mantener esa línea como última antes de `</head>`. Páginas nuevas: añadirla también (una prueba lo exige en todas las páginas). En modo oscuro el contraste de esas páginas pasa la revisión WCAG AA; en modo claro siguen pendientes los pies y notas con poco contraste (ver 05/12).
- `tema_oscuro.js` (v2) ahora también convierte: colores puestos con `style="..."` en el HTML o desde JavaScript (p. ej. `equivalencias_v49.js`, `editor_ui.js`), fondos con imagen `url(...)` (buscador de calculadoras), páginas con `<meta name="color-scheme" content="light">` o `color-scheme:light` (campos de formulario que seguían en blanco) y páginas cuya CSP no permite `<style>` (acceso).
- `ia.html`: su CSP bloqueaba todos los scripts, también el del modo oscuro; ahora permite los del propio portal (`script-src 'self'`).
- Nueva prueba: en modo oscuro ninguna página deja bloques con fondo claro. Modo claro sin cambios (capturas píxel a píxel de todas las páginas, móvil y escritorio).

### 05/12/2026 · Claude · modo oscuro automático
- Nuevo `tema_oscuro.js`: si el móvil u ordenador está en modo oscuro, la página se ve en oscuro. Lee los estilos de la página y crea la versión oscura de cada color (fondos claros → oscuros del mismo tono, textos oscuros → claros; cabeceras y botones de color se mantienen). Sin cambios en modo claro.
- Cargado en las 57 páginas de la zona Claude como **última línea antes de `</head>`**: `<script src="tema_oscuro.js?v=1"></script>`. **Calculadoras nuevas: copiar esa línea.** Una prueba lo comprueba.
- Colores puestos con `style="..."` en el HTML no se convierten: mejor usar clases (se pasó a clase el recuadro de confirmación de Caprini).
- `tests/accesibilidad.test.js` revisa contraste también en modo oscuro.
- ~~Zona ChatGPT pendiente~~: hecho el 07/12/2026 (ver arriba).

### 05/12/2026 · Claude · accesibilidad (contraste y tamaño de letra)
- Colores de texto con poco contraste oscurecidos lo justo para llegar a 4,5:1 (norma WCAG AA): grises de pies de página, notas y ayudas, botón «Limpiar» verde y ocre, verde del IMC, turquesa de sarcopenia. Mismo tono, algo más oscuro. 36 páginas y hojas de `css/`.
- Tamaño mínimo de letra 12 px (antes había textos de 9–11 px).
- Buscador de la portada con rol ARIA correcto; desplegable de bebidas de UBE con nombre; tablas desplazables de ETV a largo plazo y «Shorter is better» accesibles con teclado.
- Nueva prueba `tests/accesibilidad.test.js` (axe-core, la misma revisión que Lighthouse) sobre todas las páginas de la zona Claude: falla si aparece texto con poco contraste u otros fallos WCAG AA.
- Zona ChatGPT sin tocar. Pendiente allí: pies de página y notas con poco contraste en vademécum, analizador y editor; el editor bloquea su propio manifest en su CSP (falta `manifest-src 'self'`).

### 05/12/2026 · Claude · uso sin conexión (service worker)
- `sw.js` reescrito: al instalarse guarda **todas las páginas** del portal y lo que cargan (≈120 archivos, 2,5 MB). Antes solo guardaba estilos e iconos y las páginas necesitaban conexión.
- Páginas: se piden a internet; si no responde en 3 s o no hay conexión, se abre la copia guardada. Estilos, scripts e imágenes: copia guardada al momento y se actualiza en segundo plano.
- Quedan fuera los PDF de `documentos/` y el lector de PDF (pesados): se guardan solo al abrirlos con conexión.
- El service worker se registra ya desde todas las páginas (antes solo desde la portada): cambio pequeño en `portal_preferences_v70.js`.
- **Ya no hace falta subir el número de caché de `sw.js` en cada cambio.** Lo que sí hay que hacer al añadir o quitar páginas, scripts o estilos: ejecutar `node tests/lista_offline.js`, que rehace la lista de `sw.js`. Si se olvida, la prueba `tests/offline.test.js` falla y lo avisa.
- Zona ChatGPT: no se ha tocado ningún archivo; sus páginas (vademécum, equivalencias, EUCAST, analizador, editor) también quedan guardadas para uso sin conexión. Si un archivo `.ts` genera `.js` nuevos, ejecutar la orden de arriba.

### 05/12/2026 · Claude · plantilla única, grupo 5
- `css/familia_imc.css` añade la sección «Plantilla única» (IMC, EOSS y ahora SARC-F, que deja su copia de estilos y conserva solo su tema de cronicidad). Arreglado el texto partido letra a letra en las opciones de SARC-F en móvil.
- FIB-4 y Herzig dejan su copia de estilos y enlazan `css/familia_caprini.css` con el color de su área.
- Sin adaptar (herramientas complejas con diseño propio, ya con la misma cabecera, navegación y tarjeta de resultado): índice cintura-altura, 4AT, sarcopenia y fragilidad, Villalta, escalas de TEP, ETV a largo plazo, VExUS, H₂FPEF.
- `sw.js`: caché v86 (sustituido después por la versión sin conexión, sin número de caché).

### 05/12/2026 · Claude · plantilla única, grupo 4 (miscelánea y afines)
- Nueva `css/plantilla_familias.css`: la plantilla para calculadoras con estructura `.panel/.panelhead/.big/.meaning/.btnrow`. Cada página fija antes su color (`--cat`).
- Aplicada a: sodio corregido, ACR TI-RADS, paquetes-año, UBE, función renal, GRACE, TIMI, déficit de agua libre, déficit de bicarbonato, PAM (miscelánea), Duke-ISCVID (infecciosas) y factor de sensibilidad a la insulina (nutrición).
- Limpieza futura: `familia_barthel.css` y `familia_audit.css` llevan la misma sección de plantilla copiada; podrían enlazar `plantilla_familias.css`.
- `sw.js`: caché v85 (sustituido después por la versión sin conexión, que ya no lleva número de caché).

### 05/12/2026 · Claude · plantilla única, grupo 3 (digestivo)
- `css/familia_audit.css` (AUDIT-C, CIWA-Ar, Ranson) y `css/familia_child_pugh.css` (Child-Pugh, MELD, MELD-Na) añaden al final la sección «Plantilla única» con el color del área (`--cat:#8a5a12`).
- `sw.js`: caché v84.

### 05/12/2026 · Claude · plantilla única, grupo 2 (cronicidad)
- `css/familia_barthel.css` adopta la plantilla (sección final «Plantilla única»): color del área `--cat`, puntuación centrada, opciones, resultado y botones como `css/plantilla.css`.
- ECOG, Pfeiffer, PROFUND y Charlson dejan su copia de estilos y enlazan `css/familia_barthel.css` (solo conservan sus reglas propias).
- `barthel.html` no se toca; recibe el nuevo aspecto a través de la hoja común.
- Pendiente en cronicidad: 4AT, SARC-F y sarcopenia/fragilidad (diseño distinto, siguiente grupo).

### 05/12/2026 · Claude · rama `claude/project-thread-5ncx46` (pruebas automáticas)
- Nueva carpeta `tests/` con pruebas automáticas de las 45 páginas de calculadoras (98 pruebas, casos de referencia publicados). No forma parte de la web: ninguna página la enlaza y `sw.js` no cambia.
- `.github/workflows/pruebas.yml`: GitHub ejecuta las pruebas en cada pull request y en cada cambio que llega a `main`.
- **Calculadoras nuevas:** añadir su prueba en el archivo de su área (`tests/*.test.js`). Si se cambian textos de resultado de una calculadora, revisar su prueba.
- `barthel.html`: puntos de corte cambiados a los de Cid-Ruzafa y Damián-Moreno 1997 (100 independencia, ≥60 leve, 40–55 moderada, 20–35 grave, <20 total), a petición de Javier; antes usaba los de Shah 1989. Referencia añadida en la página. Es el único cambio en páginas de esta rama.

### 05/12/2026 · Claude · plantilla única, grupo 1 (cardiología y ETV)
- Nueva `css/plantilla.css`: base común de calculadoras (colores, tarjetas, opciones, recuadro de resultado, botones). Cada página fija el color de su área con `<style>:root{--cat:#...;--cat-pale:#...}</style>`.
- CHA₂DS₂-VASc, CHA₂DS₂-VA, HAS-BLED y EVEREST usan ya `css/plantilla.css` (sustituye a `familia_cha2ds2.css` y `resultado_puntuacion.css` en esas páginas).
- Caprini, Padua y Wells: `css/familia_caprini.css` adaptada a los colores y el resultado de la plantilla.
- Siguientes grupos: uno por PR, con capturas. `sw.js`: caché v83.

### 05/12/2026 · Claude · navegación común
- Todas las páginas (salvo portada y zona ChatGPT) usan la misma fila de navegación arriba: botón blanco «← Volver a …» a la izquierda y logotipo (inicio) a la derecha. Estilos en `css/navegacion.css`; sustituye a `css/boton_inicio.css` y `css/boton_volver.css` (eliminados).
- Nombres de categoría unificados en el botón (p. ej. «Volver a Cronicidad y pluripatología»).
- **Calculadoras nuevas:** primera línea dentro de `<header>`: `<nav class="pcNav" aria-label="Navegación"><a class="pcBack" href="calculadoras.html#/categoria/ID">← Calculadoras clínicas</a><a class="pcHomeLink" href="index.html" ...><img alt="" src="logo_sin_mi.png?v=71"></a></nav>` y enlazar `css/navegacion.css?v=86` al final del `<head>`.
- `ia.html`: su CSP bloqueaba sus propias hojas de estilo; ahora las permite.
- `sw.js`: caché v82.

### 05/12/2026 · Claude · protección CSP y icono maskable
- Añadida política de seguridad de contenido (CSP) a 63 páginas. Solo permite cargar scripts, estilos, imágenes y conexiones del propio portal. Excepciones: `diccionario_siglas.html` (Supabase y Cloudflare Turnstile) e `invitacion.html` (Supabase).
- **Calculadoras nuevas:** copiar también la línea `<meta http-equiv="Content-Security-Policy" ...>` de cualquier calculadora.
- Pendiente en zona ChatGPT (sin CSP): `vademecum.html`, `vademecum_clinico.html`, `equivalencias.html`, `eucast.html`, `analizador_tratamientos.html`. La misma línea de las calculadoras debería valer; comprobar antes.
- `icon-maskable-512.png` rehecho: fondo a sangre y logotipo dentro de la zona segura, para que Android no lo recorte.

### 05/12/2026 · Claude · rama `claude/project-thread-rdkqqf` (estilos comunes, fase 1)
- Nueva carpeta `css/` con los estilos que se repetían copiados dentro de cada página. Las páginas ahora los enlazan en el mismo sitio donde estaban, así que el aspecto es idéntico (comprobado con capturas píxel a píxel de 54 páginas, móvil y escritorio).
  - `css/boton_inicio.css` (botón de inicio, 43 páginas), `css/boton_volver.css` («Volver a…», 19), `css/resultado_puntuacion.css` (tarjeta de interpretación, 16).
  - `css/familia_*.css`: estilos completos compartidos por grupos de calculadoras con el mismo diseño (cha2ds2, caprini, imc, barthel, audit, deficit, child_pugh).
- `sw.js`: caché `miportal-assets-v81`, añade los nuevos CSS (`?v=81`).
- **Calculadoras nuevas:** copiar el `<head>` de una calculadora de la misma familia (enlaces a `css/...`) en lugar de pegar el bloque `<style>`.
- No se ha tocado la zona ChatGPT, `novedades.html`, `index.html` ni textos legales.

### 05/12/2026 · Claude · rama `claude/estado-y-limpieza`
- Nuevo `ESTADO.md` (este archivo).
- Notas de versiones antiguas (`REVISION_*`, `VALIDACION_*`, `SEGURIDAD_*`, `LEEME.txt`, `INSTALACION_ICONOS.txt`) movidas a `historial/`. Ninguna página las enlazaba.
- **Eliminados** (sin referencias en ninguna página ni script):
  - `vendor/pdfjs/build/` (copia duplicada de PDF.js, 6 MB). El portal usa `pdf.compat.js` y `pdf.worker.compat.js` de la raíz; `vendor/pdfjs/web/` (cmaps, fuentes, wasm) **se mantiene** porque lo usa `pdf_local_reader.js`.
  - `icons/`: copias idénticas de iconos que ya están en la raíz. Se conservan `icons/logo-pc-1024.png`, `icons/favicon-48x48.png` y `icons/favicon.ico` porque no tienen copia.
  - Capturas de prueba `test_hestia_*.png`, `test_spesi_desktop.png` e `icono_cronicidad_pictograma.png`.

## Candidatos a limpiar en zona ChatGPT (decidir allí)

- `equivalencias_v48.js`: sin uso (la página usa `equivalencias_v49.js`).
- `laboratorio_catalogo.json`: sin uso directo (se usa `laboratorio_catalogo_datos.js`). ¿Es la fuente?
- `datos_interacciones_v05/*.json`: sin uso directo (se usa `portal_interacciones_data.js`). ¿Son la fuente?
- `expediente-widget.js`, `expedientes.*`, `perfiles.html`: función aparcada desde v14; se conserva a propósito.

## Pendientes conocidos

- CSP pendiente solo en 5 páginas de la zona ChatGPT (ver arriba).
- Estilos comunes, fase 1 hecha (ver arriba). Fase 2 pendiente: unificar las ~6 familias de diseño en una sola plantilla (implica pequeños cambios visuales).
- Textos legales: falta el nombre del titular (pendiente de Javier).

