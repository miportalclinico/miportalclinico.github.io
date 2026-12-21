# CRITERIOS DE ELABORACIÓN Y ESTILO DEL VADEMÉCUM
## MI Portal Clínico

Documento común para Javier y todas las líneas de trabajo (ChatGPT, Claude y otras IA).
**Fecha de consolidación: 13/12/2026. Criterio de disponibilidad actualizado: 14/12/2026.**

Este archivo define las reglas estables de contenido, interfaz, seguridad y trabajo del vademécum. Debe leerse antes de crear, revisar o modificar cualquier ficha. Se complementa con [ESTADO.md](ESTADO.md), que contiene el historial, decisiones específicas por fármaco, presentaciones locales, discrepancias bibliográficas y asuntos pendientes. Las instrucciones expresas posteriores de Javier prevalecen; si un criterio cambia, actualizar ambos documentos en lo que corresponda. No confundir un criterio editorial con una autorización para cambiar una pauta, activar una orden o publicar una modificación.

## 1. Objetivo general

- Vademécum práctico, útil en el entorno hospitalario, especialmente Medicina Interna y Urgencias.
- Facilitar consulta, preparación, administración y prescripción sin convertir cada ficha en una monografía exhaustiva.
- Priorizar las presentaciones realmente disponibles y las preparaciones verificadas del hospital cuando se trate de fármacos IV, ampollas/viales y otras formulaciones de preparación o uso hospitalario. En HBPM, medicamentos orales y otros tratamientos susceptibles de receta ambulatoria, no excluir dosis o presentaciones comercializadas y clínicamente pertinentes por no figurar en el catálogo hospitalario.
- Mantener una estructura visual, terminología y funcionamiento homogéneos en todas las fichas, existentes y futuras.
- Reutilizar componentes comunes; no crear una interfaz diferente para cada fármaco.

## 2. Fuentes bibliográficas y validación

Consultar sistemáticamente para cada fármaco:

1. AEMPS–CIMA, ficha técnica vigente de la presentación concreta.
2. Prontuario de Fármacos de Uso en Urgencias del Complejo Hospitalario Universitario de Cáceres (2019).
3. Protocolo de Administración de Medicamentos de Alto Riesgo del Complejo Hospitalario Universitario de Toledo (3.ª edición, junio 2022).
4. Perfusiones Intravenosas Estandarizadas del Hospital Universitario 12 de Octubre (preferir v2.0, 2023, frente a la edición 2022 cuando esté disponible).

Complementar con EMCrit/IBCC (Javier suele aportar extractos), guías de sociedades científicas, publicaciones originales, revisiones y protocolos hospitalarios o del SES. **Prioridad explícita de Javier (14/12/2026):** preferir las fichas técnicas españolas/europeas (AEMPS-CIMA/EMA) y guías europeas o españolas para posologías, indicaciones, ajustes, contraindicaciones e interacciones. Las fuentes estadounidenses (incluido EMCrit) complementan y ayudan a detectar discrepancias; no importar automáticamente pautas, reducciones, umbrales o indicaciones autorizadas en EE. UU. que difieran del marco europeo. Identificar y justificar cualquier excepción clínica con fuentes y revisión expresa.

- Priorizar la ficha técnica para identidad, concentración, compatibilidad, vía, contraindicación y seguridad de la formulación; contrastar el uso clínico con guías y protocolo aplicable. La disponibilidad local por sí sola no valida una pauta.
- Cotejar dosis, unidades, límites, vías, reconstitución, preparación, estabilidad, conservación, fotoprotección y contextos clínicos. No reproducir automáticamente dosis antiguas, erratas o cálculos de un prontuario.
- Diferenciar indicaciones autorizadas, usos fuera de ficha técnica y poblaciones especiales cuando sea clínicamente relevante.
- No inventar información ni asumir equivalencia de formulaciones, productos o protocolos. Si una fuente no contiene el fármaco o no es accesible, registrar qué se ha podido comprobar.
- Conservar bibliografía por ficha, con enlaces y referencias identificables. Documentar discrepancias y motivos de elección en el registro de revisión, no en la redacción asistencial. No eliminar referencias existentes al reformatear.
- Proponer una pauta coherente, contrastada y ajustada al entorno local; una pauta o preparación dudosa no se convierte en orden automática.

## 3. Estructura común y contenido estricto de cada apartado

Respetar los apartados, orden, nombres y componentes del renderizador existente. No cambiar el orden de la interfaz ni añadir apartados redundantes sin autorización. El siguiente inventario define la función de cada sección, no un nuevo orden de navegación:

| Apartado | Función |
|---|---|
| Cabecera | Principio activo y datos identificativos, grupo y vías cuando proceda; estado de revisión únicamente si la ficha no está cerrada. |
| Presentación | Forma farmacéutica, cantidad, volumen y concentración. |
| Administración | Vía, técnica/modalidad y requisitos indispensables de administración. |
| Diluyentes | Distintivos de compatibilidad y notas complementarias no redundantes. |
| Dosis de referencia | Pautas habituales resumidas, separadas por indicación. |
| Detalle posológico | Desarrollo de pautas, ajustes, excepciones y situaciones especiales. |
| Preparación | Reconstitución, dilución y concentración, condiciones técnicas. |
| Tablas/calculadoras y pautas de administración | Herramientas prácticas específicas del fármaco, cuando aporten valor. |
| Indicaciones, contraindicaciones y precauciones | Usos y límites clínicos relevantes. |
| Monitorización y cuidados | Controles clínicos, analíticos y de enfermería. |
| Reacciones adversas e interacciones | Información clínicamente importante. |
| Conservación y estabilidad / incompatibilidades | Condiciones según presentación, preparación, tiempo, temperatura, luz y mezclas. |
| Farmacología | Mecanismo y farmacocinética de interés clínico, sin relleno. |
| Bibliografía | Fuentes y referencias. |

### 3.1 Presentación

- Incluir solo presentaciones pertinentes. Medicación IV, ampollas/viales y similares de uso hospitalario: priorizar las presentaciones disponibles en el centro. HBPM, medicamentos orales y otros tratamientos prescribibles mediante receta ambulatoria: incluir las presentaciones comercializadas que aporten utilidad clínica, aunque no figuren en el catálogo del hospital; verificar formulación, concentración y técnica en fuentes vigentes.
- Especificar unidades, cantidad total, volumen y concentración; distinguir formas de liberación, sales y formulaciones cuando no sean intercambiables.
- No agregar dosis, administración, referencias bibliográficas ni comentarios de revisión en este apartado.
- No afirmar disponibilidad o stock local si no se ha confirmado. La ausencia del catálogo hospitalario no bloquea por sí sola una pauta ambulatoria válida de HBPM/oral. Registrar incertidumbres en ESTADO.md; si afectan a la seguridad, formulación, preparación o administrabilidad, explicitar la limitación clínica y no activar órdenes dependientes de ella.

Ejemplo de formato: «Ampolla de 50 mg/5 ml (10 mg/ml)». No usar: «presentación confirmada localmente, pendiente de verificar fabricante».

### 3.2 Administración

- Exclusivamente vía (VO, IV, IM, SC, etc.), bolo/inyección lenta/perfusión, bomba y requisitos técnicos de administración (vía, velocidad máxima de seguridad, fotoprotección durante administración, etc.).
- No incluir dosis de carga o mantenimiento, frecuencias, ajustes posológicos, monitorización ni referencias bibliográficas.
- Trasladar la información a su apartado correspondiente sin perder alertas necesarias.

### 3.3 Diluyentes

Usar los distintivos de color existentes: SF 0,9 %, SG 5 %, SG 10 %, glucosalino, Ringer lactato, NaCl 0,45 %, agua para inyección y sin diluir, cuando correspondan a la formulación concreta.

- No repetir en texto los diluyentes ya representados por los distintivos.
- Conservar únicamente notas útiles: compatibilidad restrictiva, diluyente exclusivo/preferente, condiciones de concentración, diferencias por vía o preparación, reconstitución e incompatibilidades.
- No ampliar compatibilidades sin revisión. No ocultar una restricción clínicamente importante para eliminar redundancia.
- Preservar la trazabilidad del texto original en el registro cuando se reformule.

## 4. Dosis de referencia y Detalle posológico: formato obligatorio

Aplicar **la misma norma a ambos apartados**, de forma retrospectiva y en todas las fichas nuevas:

- Mantener el recuadro verde suave de dosis de referencia y los estilos existentes.
- Cada indicación distinta debe tener un encabezado claramente identificable.
- Cada paso de una misma indicación debe estar en su propio renglón con viñeta (•); ordenar carga, inicio, repetición, mantenimiento y duración según corresponda.
- Separar visualmente indicaciones distintas mediante una línea horizontal fina. **No** colocar una línea separadora entre cada paso de una misma indicación.
- No fusionar todas las indicaciones bajo el encabezado de la primera, ni convertirlas en un párrafo denso.
- Conservar saltos de línea y estructura en los datos: una limpieza de texto no puede aplanar los bloques.
- No partir una condición clínica inseparable de su dosis ni descontextualizar excepciones.
- **Cómo se escribe en los datos** (`referenceShort`, `dosingBrief`, `dosing`): una línea `Indicación: texto` abre una indicación (encabezado y línea fina encima); una línea `Indicación:` sola abre la indicación y sus pasos van debajo; una línea que empieza por `- ` es un paso más de la indicación en curso, sin línea separadora (si empieza por `- Carga: …`, «Carga» va en negrita dentro de la viñeta). Pasos como Carga, Inicio, Mantenimiento, Bolo, Perfusión o Máximo van siempre con `- `. Un `; ` separa viñetas, salvo si lo siguiente empieza por «si», «salvo», «excepto» o «en caso», que se queda con su dosis. La prueba `tests/vademecum_criterios.test.js` lo comprueba.

Ejemplo puramente estructural (sin dosis clínicas):

**Indicación A**
- Dosis de carga.
- Dosis de mantenimiento.
- Duración o límite.

---

**Indicación B**
- Dosis inicial.
- Repetición si precisa.
- Dosis máxima.

### 4.1 Recuadro «Dosis» = chuleta corta (decisión de Javier, 21/12/2026)

El recuadro «Dosis» está en **todas** las fichas y responde en segundos a «¿cuánto le pongo?». Por eso, en `referenceShort` (y `dosingBrief`/`dosing` cuando hagan de recuadro):

- **Solo cifras**: por indicación, dosis, vía, frecuencia y, si hace falta, duración o máximo. Como mucho dos viñetas por indicación (tres si hay carga + mantenimiento + máximo).
- **Fuera del recuadro** (van al Detalle posológico, Precauciones o Nota importante): notas sueltas, condiciones largas, preparaciones y diluciones, «ver detalle», «consultar», «según protocolo», comentarios de uso fuera de ficha técnica que no sean una dosis. No dejar líneas sin encabezado al final.
- **Fichas con calculadora o tabla** (perfusiones): una sola línea con inicio y objetivo; el resto lo da la calculadora.
- **Orden**: la indicación más habitual en planta/urgencias va **primero**, porque es la que se ve al abrir la ficha.
- **Con 3 o más indicaciones** la página muestra una fila de botones (uno por indicación) y solo la indicación elegida; la primera está elegida al abrir. El texto del botón es el encabezado sin lo que va entre paréntesis, así que el encabezado debe ser **corto** (idealmente ≤35 caracteres antes del paréntesis) y sin paréntesis vacíos. Ej.: `TVP/TEP:`, `Sedación continua en UCI:`, `Cardioversión eléctrica:`.
- No cambiar dosis al acortar: lo que sale del recuadro se conserva en el Detalle posológico.
- Pasos como Inicio, Mantenimiento, Carga, Bolo, Perfusión o Máximo van con `- ` (no como indicación), como en §4.
- Ritmos en ml/h: **un decimal** en tablas, texto y pautas copiadas (ej.: 8,3 ml/h, no 8,33).
- Las tablas de perfusión resaltan **inicio** y **rango habitual** con los valores de `MARCAS_DOSIS` en `vademecum_app.js`; si cambian esas dosis en el recuadro, anotarlo en ESTADO.md para que Claude actualice `MARCAS_DOSIS`.

El recuadro de **Dosis de referencia** es breve, práctico y sin tablas extensas. El **Detalle posológico** añade ajustes renales/hepáticos, edad, obesidad, peso de dosificación, máximos, intervalos, transición IV–VO, situaciones especiales y excepciones cuando aporten valor. No repetir todo el contenido por sistema ni suprimir información previamente acordada. Al mover una tabla del recuadro de referencia a detalle, conservar sus datos y carácter informativo o prescriptivo original.

## 5. Preparaciones y diluciones

- Priorizar preparaciones hospitalarias frecuentes y verificadas; no obligar al usuario a inventar su propia dilución para una pauta habitual.
- Indicar, cuando aplique, fármaco y cantidad, número de envases, volumen de medicamento, reconstitución, diluyente, volumen final, concentración final, duración/ritmo y tipo de bomba.
- Distinguir siempre volumen de diluyente añadido de volumen final. No modificar uno sin recalcular la concentración y el ritmo.
- Adaptar a los medios disponibles en planta convencional; no asumir disponibilidad de bomba de jeringa ni extrapolar preparaciones o pautas reservadas a críticos.
- No confundir una preparación propuesta por un manual con una preparación validada para la presentación y protocolo concretos.
- Mantener requisitos de compatibilidad, estabilidad, vía, monitorización, uso de equipo adecuado y eliminación de sobrantes cuando proceda.

## 6. Elegir entre pauta, tabla o calculadora

No todos los medicamentos necesitan calculadora.

| Situación | Solución preferida |
|---|---|
| Dosis fija y pauta validada | Pauta directa y copiable. |
| Perfusión independiente del peso | Tabla estática con concentración definida. |
| Perfusión dependiente del peso | Tabla dinámica por peso de dosificación y preparación concreta. |
| Bolo/carga dependiente del peso | Calculadora sencilla por peso, si aporta utilidad. |
| Dosis por otro parámetro clínico | Calculadora específica solo si está justificada. |
| Tabla de equivalencia, consulta o monitorización | Tabla informativa, sin forzar selección prescriptiva. |
| Pauta/preparación compleja no validada | Referencia clínica o conversión identificada como tal, sin orden automática. |

- Reutilizar los componentes de cálculo existentes; evitar calculadoras genéricas que obliguen al médico a introducir una dilución habitual ya conocida.
- No solicitar campos innecesarios. No automatizar una decisión que corresponde al médico.
- Mostrar los límites y el contexto clínico de las opciones.

## 7. Tablas de dosis y perfusión

- Mostrar dosis, unidades (por kg, por hora/minuto cuando proceda), dosis total por unidad de tiempo y ritmo en ml/h según concentración seleccionada.
- Identificar claramente **Carga**, **Inicio** y **Mantenimiento** cuando realmente se distingan en la pauta. Si el inicio o mantenimiento es un intervalo, indicar las filas pertinentes; no imponer una dosis arbitraria u obligatoria.
- Diferenciar bolo, perfusión de carga con duración definida y perfusión de mantenimiento; no mezclar unidades o modalidades.
- Las tablas posológicas que representan pautas seleccionables, estáticas o dinámicas, deben permitir seleccionar una dosis, fila o celda concreta mediante un control visible.
- Mostrar la pauta de tratamiento correspondiente a esa selección y permitir copiarla si está validada y completa.
- No preseleccionar una dosis clínica si requiere decisión del médico. Una selección no equivale por sí sola a prescripción automática.
- No convertir las tablas meramente informativas o de monitorización en órdenes.
- Si se cambia peso, concentración, preparación, dilución o indicación, limpiar o recalcular la selección; nunca dejar una orden anterior copiable por error.

## 8. Bolos/cargas por peso y equivalencias prácticas

- Utilizar el componente común cuando presentación y pauta son concretas y el cálculo aporta utilidad.
- Solicitar peso de dosificación explícito. Desde el 14/12/2026 el peso se introduce una sola vez en el campo «⚖ kg» de la ficha (apartado 18); no añadir campos de peso propios.
- Especificar peso real, ideal, ajustado o masa magra conforme a la pauta concreta y la situación clínica; no extrapolar.
- Calcular dosis o rango exacto, volumen correspondiente y respetar los máximos.
- Cuando sea útil, mostrar equivalencias de envases en incrementos de **0,5** (utilizar `1/2` en la escritura de fracciones, no el carácter `½`).
- Mostrar todas las opciones de medios envases dentro del rango y sus máximos; no redondear fuera del intervalo ni una dosis fija arbitrariamente.
- No confundir cantidad administrada con el número de envases que deben abrirse; respetar uso único y descarte cuando proceda.
- Si no encaja una equivalencia práctica, priorizar la dosis/volumen exactos; evitar una columna redundante si no aporta valor (etomidato es el ejemplo acordado).
- No extrapolar a concentraciones sin verificar, pautas tituladas complejas o perfusiones. No calcular redosis automática.

## 9. Resultado visible y texto copiable

**Son dos elementos distintos.**

El resultado visible puede explicar cálculos, déficit, equivalencias, interpretación, límites y advertencias.

El botón **Copiar pauta** copia exclusivamente la pauta de tratamiento lista para pegar, cuando esté validada:

- Medicamento, dosis, vía.
- Diluyente, volumen y concentración cuando proceda.
- Duración, ritmo y frecuencia/intervalo cuando proceda.
- Condiciones de administración imprescindibles para que la orden sea correcta.

No copiar cálculos intermedios, explicación matemática, fuentes, narración de revisión o recomendaciones generales. Mantener advertencias clínicas necesarias visibles fuera del texto copiable; no eliminar condiciones imprescindibles de la orden.

Si faltan datos, la selección no es válida o la preparación/pauta no está verificada, bloquear el copiado como tratamiento. No convertir una referencia aritmética en una orden.

Formato y funcionamiento concretos del texto copiable desde el 14/12/2026: ver apartado 18.

## 10. Fotoprotección y estabilidad

- El distintivo de fotoprotección en Administración se utiliza **únicamente** cuando el medicamento requiere protección de la luz durante su administración al paciente (inyección, perfusión, bolsa/jeringa o sistema si corresponde).
- No activarlo por conservación de ampollas/viales o por estabilidad/almacenamiento de preparaciones diluidas antes del uso.
- Estas condiciones pertenecen a Conservación y estabilidad.
- Cotejar presentación, concentración y técnica concretas; no extrapolar entre formulaciones.

## 11. Redacción clínica, bibliografía y asuntos pendientes

La ficha debe parecer un documento asistencial, no una conversación de trabajo.

No escribir en el contenido clínico, por ejemplo:
- «Según el prontuario de Cáceres…», «Toledo recomienda…», «el 12 de Octubre propone…» o «EMCrit recoge…».
- «Presentación/concentración local confirmada», «a confirmar», «verificar marca», «confirmar disponibilidad con Farmacia».
- «Javier ha confirmado…», «propuesta para nuestra ficha» o comentarios internos similares.

La bibliografía pertenece a Fuentes bibliográficas. Las discrepancias, confirmaciones, disponibilidad pendiente y tareas de revisión pertenecen a ESTADO.md y, cuando corresponda, a metadatos de validación no visibles. Mantener las condiciones clínicas de seguridad y las limitaciones materialmente relevantes para el usuario; no confundir una advertencia de seguridad con una nota editorial.

### Fichas no cerradas

- Un único distintivo discreto en cabecera, accesible, de triángulo ámbar y texto «Ficha en revisión».
- No repetir comentarios de revisión en cada campo. No mostrar un distintivo de ficha revisada si ya está cerrada.
- Registrar en ESTADO.md qué falta por resolver (fabricante, presentación, protocolo, estabilidad, etc.).
- No inventar datos ni declarar disponibilidad o validación no confirmadas.
- Bloquear órdenes que dependan de una pauta, producto o preparación no verificados; si es indispensable, mostrar una limitación clínica específica sin narrar el proceso interno.

## 12. Homogeneidad visual y experiencia de uso

- Conservar colores, tipografía, tamaños, jerarquía, tarjetas, controles, botones, desplegables y distintivos existentes. Farmacología clínica utiliza el verde esmeralda corporativo.
- Mantener recuadros de dosis de referencia y separación por indicaciones. No introducir diseños independientes innecesarios.
- Evitar adornos, iconos, textos largos o duplicados que no aportan utilidad.
- Mantener una presentación compacta, legible y coherente tanto en móvil como en ordenador.
- Reutilizar componentes compartidos en vez de implementar variantes de la misma funcionalidad; cambios de estilo general requieren revisión global.

## 13. Seguridad clínica y técnica

- Verificar unidades mg, µg, g, UI, mmol, mEq y conversiones; distinguir por kg, minuto, hora, día y por dosis.
- Distinguir volumen final de volumen de diluyente; comprobar concentración y ritmos con casos de prueba.
- Respetar máximos, límites acumulados, duración, intervalos, vía, técnica y ajuste individual.
- No extrapolar pautas entre indicaciones ni productos/sales/formulaciones.
- Diferenciar carga inmediata, perfusión de carga y mantenimiento.
- Evitar automatizar decisiones que requieren valoración individual, así como pautas fuera del alcance clínico acordado.
- Conservar contraindicaciones, precauciones, interacciones, ajustes, monitorización y advertencias esenciales.
- **Un cambio estético, de limpieza textual o de interfaz jamás debe cambiar inadvertidamente dosis, contexto, unidades, concentración, compatibilidad o significado clínico.** Si se propone un cambio clínico, diferenciarlo del cambio de formato, justificarlo con fuentes y consultar a Javier.
- No afirmar que una ficha, cálculo o protocolo está validado si no se ha completado la revisión necesaria.

## 14. Metodología para revisar cada fármaco

1. Leer este archivo y ESTADO.md; comprobar la ficha actual y acuerdos específicos previos. No rehacer fármacos acordados sin motivo.
2. Consultar las fuentes obligatorias y complementarias pertinentes.
3. Identificar las presentaciones locales y las formulaciones realmente aplicables. Distinguir las que dependen del stock/preparación del hospital de las HBPM, orales y otras prescribibles de forma ambulatoria; para estas últimas, el catálogo local no es un filtro excluyente.
4. Contrastar discrepancias y seguridad; proponer pautas y preparaciones útiles.
5. Consultar a Javier las decisiones pendientes, novedades de dosis, presentaciones o alcance. No inventar datos.
6. Elegir pauta copiable, tabla estática, tabla dinámica o calculadora solo si aporta valor.
7. Aplicar los componentes comunes y las reglas de separación por indicación.
8. Comprobar matemáticas, unidades, límites, equivalencias, selección y copiado; comprobar la visualización.
9. Actualizar código y datos cuando haya autorización. Registrar decisiones, fuentes, estado y pendientes en ESTADO.md.
10. Preparar una rama y PR para revisión, sin publicar ni fusionar directamente en main sin autorización de Javier.

## 15. Ejemplos específicos de acuerdos

Estos ejemplos ilustran las reglas generales; consultar ESTADO.md para pautas clínicas completas, fuentes y estado actual de validación.

| Fármaco | Decisión de presentación o funcionamiento |
|---|---|
| Albúmina humana | Separar paracentesis, PBE y SHR-AKI en dosis de referencia y detalle. Paracentesis: regla práctica local de 1 frasco por 1,5 L y redondeo al alza a envases enteros respetando límites; PBE: una opción con ambas dosis, días 1 y 3; no introducir velocidad automática. |
| Amiodarona | Diferenciar indicaciones y fases de administración. |
| Bicarbonato | Retirar selector de fracción del déficit, sin sustituirlo por el 100 % ni variar pauta inicial previamente acordada. Separar resultado y pauta copiable. |
| Clopidogrel | Administración solo vía oral, dosis en posología. |
| Dexmedetomidina | Carga procedimental antes del mantenimiento; perfusión de carga con duración explícita, no bolo directo; no trasladar a UCI/VMNI. |
| Digoxina | Referencia concisa; tablas de desarrollo en detalle, sin calculadora innecesaria. |
| Etomidato | Selección de dosis por peso sin columna práctica redundante. |
| Fenitoína | Bolos/cargas por peso con equivalencias útiles, selección y requisitos de seguridad. |
| Valproato | Priorizar diluciones habituales y tablas frente a una calculadora genérica. |
| Haloperidol | No incluir perfusión continua habitual salvo el contexto paliativo específicamente acordado. |
| Naloxona | No incluir pautas orales en nuestra ficha. |

## 16. Normas técnicas del repositorio

- Leer ESTADO.md y CRITERIOS_VADEMECUM.md al iniciar el trabajo.
- Basar los cambios en la versión vigente de main, comprobar PR pendientes para evitar solapamientos y trabajar en una rama de desarrollo.
- Reutilizar `vademecum_datos.js`, `vademecum_app.js`, `vademecum_clinico.html` y `vademecum_calculos_v75.js`, así como los demás componentes compartidos que correspondan.
- Conservar IDs, rutas, fuentes y contratos de datos existentes salvo cambio expresamente acordado.
- No sustituir el código por una implementación genérica que pierda funciones existentes.
- Actualizar versionado de recursos y service worker cuando corresponda. No cambiar versiones de código si solo es documentación.
- Ejecutar pruebas existentes y añadir regresiones cuando se modifica un componente común. Comprobar casos normales, límites, peso o datos ausentes, cambio de selección, unidades y texto copiable; verificar que no se habilitan órdenes no validadas.
- Para cambios de formato globales, comprobar que no se aplanen saltos de línea, que cada grupo mantenga su encabezado e indicación y que el contenido clínico no cambie. Evaluar ambas secciones posológicas, no solo el recuadro verde. Comparar fichas renderizadas, móvil y escritorio.
- Documentar qué se ha probado y qué queda pendiente. No afirmar haber inspeccionado visualmente o validado clínicamente lo que no se ha comprobado.
- Actualizar ESTADO.md. Preparar PR, revisar conflictos y no fusionar sin autorización de Javier.

## 17. Lista de comprobación antes de cerrar una ficha

- [ ] Presentación correcta; sin comentarios editoriales.
- [ ] Administración solo vía/técnica, con las limitaciones de seguridad necesarias.
- [ ] Distintivos de diluyentes sin texto redundante; restricciones conservadas.
- [ ] Dosis de referencia breve, indicaciones separadas.
- [ ] Detalle posológico con encabezados, viñetas y líneas finas entre indicaciones.
- [ ] Preparaciones adaptadas al centro y contrastadas (cantidad, diluyente, volumen final, concentración).
- [ ] Tablas seleccionables si son prescribibles; información no prescriptiva diferenciada.
- [ ] Carga, inicio y mantenimiento identificados cuando proceda.
- [ ] Calculadora sencilla y justificada; peso y demás datos clínicos explícitos.
- [ ] Equivalencias y redondeo dentro de límites, sin confundir envases abiertos y dosis administrada.
- [ ] Texto copiable únicamente asistencial y en el formato de una línea del apartado 18; solo perfusiones y administraciones complejas; copia bloqueada ante falta de validación o datos.
- [ ] Antiepilépticos con su `sigla` (apartado 18).
- [ ] Fotoprotección correctamente clasificada; conservación y estabilidad revisadas.
- [ ] Indicaciones, ajustes, contraindicaciones, precauciones, interacciones y monitorización revisados.
- [ ] Fuentes bibliográficas verificadas y conservadas; discrepancias documentadas.
- [ ] Sin comentarios internos de revisión; estado de ficha correcto y limitaciones clínicas visibles.
- [ ] Diseño homogéneo; legibilidad en móvil y escritorio.
- [ ] Pruebas matemáticas, funcionales y visuales superadas o pendientes explícitamente registrados.
- [ ] ESTADO.md actualizado y validación de Javier solicitada cuando corresponda.

**No cerrar una ficha ni habilitar una orden solo porque el formato esté completo.** La revisión clínica, la validación de la preparación cuando proceda y la comprobación técnica son tareas distintas.

## 18. Pautas para copiar, peso único y siglas (acordado con Javier el 14/12/2026)

El aspecto de la ficha lo genera `vademecum_app.js` a partir de los datos. **Para crear o corregir fichas basta con editar `vademecum_datos.js`**: no copiar ni subir versiones propias de `vademecum_app.js`, `vademecum_clinico.html` o `vademecum_calculos_v75.js` (borrarían el estilo y las funciones comunes). Partir siempre de main actualizado.

**Una sola línea «💊 … ⧉ Copiar» por ficha (cambio del 17/12/2026).** Solo aparece al elegir algo y la app la coloca junto a lo elegido: debajo de la tabla o calculadora, o dentro de «Dosis». La rellenan las celdas, las calculadoras y las pautas fijas (`copy` de `doseRows`, `copyPautas`, tarjetas); en estas la app pone un ⧉ detrás de la propia perfusión en «Dosis», así que el texto de «Dosis» debe contener la cantidad y el tiempo (o el ritmo) igual que la pauta copiable (por ejemplo «600 mg/250 ml en 12 h»). No crear recuadros ni botones de copiar propios.

**«Dosis» sin preparaciones repetidas (17/12/2026).** Si la ficha tiene selector o calculadora de preparación, `referenceShort` lleva solo la dosis (inicio, rango, objetivo, límites); las diluciones se ven en la calculadora.

**Anticoagulantes no IV (criterio específico de Javier, 14/12/2026).** Para HBPM, fondaparinux y ACOD/AVK por vía oral o SC, priorizar una ficha de consulta posológica de lectura directa: dosis según indicación y fase (inicio, mantenimiento, prevención extendida y duración cuando relevante); tablas de peso y ajuste renal visibles, compactas, con unidades y límites explícitos, diferenciando ajuste obligatorio, precaución/no recomendado y contraindicación. Utilizar ClCr cuando así lo establezca la FT y no mezclar criterios de diferentes indicaciones. No incorporar por defecto calculadoras de dosis ni botones de copia para pautas simples; conservar fórmulas si son útiles como referencia y tablas de bandas ya acordadas. La futura calculadora integral de anticoagulantes queda aparcada como idea separada. Este criterio no elimina las herramientas de perfusión IV (por ejemplo, heparina sódica) ni las instrucciones de seguridad de las preparaciones IV.

**Qué se copia.** Solo perfusiones, continuas (ml/h) o intermitentes (dilución con tiempo: cargas en 100 ml, Mg, fosfato, hierro IV…). **No** bolos directos ni orales simples (por ejemplo, verapamilo IV en bolo, adenosina o un comprimido cada 24 h): se leen, no se seleccionan. La app lo decide sola: un texto copiable sin «ml/h» ni «en N ml … min/h» no se puede seleccionar.

**Formato: una sola línea**, como máximo unos 150 caracteres, en este orden: fármaco, dosis, preparación, vía y ritmo o tiempo, con el peso al final si la dosis es por kg. Ejemplos:
- `Noradrenalina 10 mg en 100 ml SG 5 % IV a 2,1 ml/h (0,05 µg/kg/min, 70 kg).`
- `Fosfato 1 M 30 mmol (30 ml) en 500 ml SF 0,9 % IV en 6–8 h.`
- `Levetiracetam 4200 mg (42 ml) en 100 ml SF 0,9 % IV en 15 min.`

Sin «BORRADOR», «verificar», «según», «confirmar» ni «protocolo» dentro del texto, y sin «finales de» ni «Perfusión IV continua a». Las advertencias (vidrio, fotoproteger, vía exclusiva, monitorizar…) van en frase aparte: la app las muestra debajo del recuadro y no las copia. Un añadido de 1–2 palabras («Fotoproteger.») sí se copia. Ritmos con dos decimales como máximo.

**Peso único.** El peso se escribe una vez en el botón «⚖ kg» de la fila fija de la ficha (70 kg por defecto) y lo usan todas sus tablas y calculadoras. No añadir campos de peso propios: si una calculadora nueva pide peso, su campo debe tener «Peso» en la etiqueta o en el placeholder para que la app lo enlace y lo oculte.

**Ajuste renal y hepático.** Toda ficha lleva el campo `ajuste: {renal, hepatico}` con una línea para cada uno («Sin ajuste.» si la ficha técnica no lo requiere). La app lo muestra como apartado fijo «Ajuste renal y hepático» al final de «Detalle posológico», que no se quita nunca. No repetir el ajuste en `dosing`, `precautions` ni `clinicalKinetics`: solo se mantiene en contraindicaciones y en tablas de dosis por ClCr. Una ficha sin ese campo hace fallar la prueba automática.

**Siglas de neurología.** En los antiepilépticos, rellenar el campo `sigla` (LEV, VPA, PHT, LCM, PB; BRV para brivaracetam, etc.). La app la muestra tras el nombre («Levetiracetam – LEV») y en la lista; añadir también la sigla en `vademecum_sinonimos.js` para que el buscador la encuentre.

**Orden de la ficha** (lo pone la app): cabecera con distintivos, nota importante, «💊 Dosis», calculadoras y pauta, presentación, indicaciones/precauciones/contraindicaciones plegadas, detalle posológico. Los avisos genéricos de cálculo van plegados en «ⓘ Notas de cálculo».

**Comprobación automática.** `tests/vademecum_pautas.test.js` marca cada elemento seleccionable de todas las fichas y falla si no rellena la línea para copiar o no se ve, si el texto pasa de 150 caracteres, si le falta la vía o el ritmo/tiempo, o si lleva palabras prohibidas. Ejecutar `cd tests && npm test` antes de abrir el PR.
