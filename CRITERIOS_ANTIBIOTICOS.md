# CRITERIOS DE LAS FICHAS DE ANTIBIÓTICOS
## MI Portal Clínico · Farmacología clínica

> Estructura acordada con Javier el 21/12/2026. Se aplica a todas las fichas.
> Página: `antibioticos.html`. Datos: `antibioticos_datos.js`. Motor y dibujo: `antibioticos.js`. Pruebas: `tests/antibioticos.test.js`.

## 1. Reparto y forma de trabajar

- **ChatGPT añade y corrige fichas** editando **solo** `antibioticos_datos.js`. No copiar ni subir versiones propias de `antibioticos.html` ni `antibioticos.js`: borrarían el estilo y las funciones comunes.
- **Claude mantiene** la página, el motor, las pruebas y este documento.
- Partir siempre de `main` actualizado. Una rama y un PR por tanda de fichas.
- Antes de abrir el PR: `cd tests && npm test` (o al menos `node --test antibioticos.test.js`) `node tests/construir.js` (rehace el índice del buscador de la portada, `portal_buscador_datos.js`, cuando hay fichas nuevas) y `node tests/lista_offline.js` si cambia el `?v=` de algún archivo. Subir `?v=` de `antibioticos_datos.js` en `antibioticos.html` en cada cambio de datos.
- Toda ficha nueva o con dosis cambiadas lleva sus dudas en `pendiente` hasta que Javier las valide; anotar la tanda en `ESTADO.md`.

## 2. Estilo

- Sencillo, práctico y reconocible, parecido al vademécum sin copiarlo. Inspirarse en guías y libros de referencia, pero **con texto y estructura propios**: no copiar su estructura ni su redacción ni volcar todo lo que traen.
- **No nombrar guías, sociedades ni libros en el texto visible** (EUCAST, IDSA, AEMPS, Mensa…): solo en `fuentes`. La prueba lo comprueba.
- Adulto hospitalizado. Frases cortas, en español, con «ml», «cada 8 h», «SF 0,9 %», «SG 5 %».
- Fuera: masa molecular, volumen de distribución, área bajo la curva, Cmax, CIM numéricas y demás datos que no cambian la prescripción en planta.
- Por ahora **sin diálisis peritoneal ni hemofiltración**.

## 3. Orden de la ficha (lo pone la app)

1. **Cabecera**: nombre, marca, vías; distintivos (`grupo` y `clave`); una línea `actua`; aviso `usoRestringido` si procede; «Pendiente de validar» si hay `pendiente`.
2. **💊 Dosis** (recuadro verde):
   - arriba, botones pequeños de función renal con los **tramos de la ficha técnica de ese antibiótico** y «Hemodiálisis»;
   - dosis habitual, dosis alta con cuándo usarla, y vía oral si existe; cambian con el tramo;
   - ⧉ para copiar, solo perfusiones IV;
   - `notaDosis`, nota práctica breve;
   - **Situaciones especiales** al final: solo lo que **cambia la pauta** de ese fármaco, y siempre «Paso a vía oral».
3. **Preparación**: presentación, diluyentes (distintivos de color), administración y vía subcutánea si hay datos.
4. **Espectro** (abierto): «Cubre», «Variable» (si hay algo) y «No cubre».
5. **Contraindicaciones** (plegado).
6. **Efectos adversos** (plegado).
7. **Interacciones** (plegado).
8. **Farmacología práctica** (plegado).
9. **Fuentes** (plegado; se abre solo si hay `pendiente`). Debajo, enlaces a «Duración del tratamiento» y «Dosificación EUCAST».

## 4. Función renal

- La barra lateral calcula **CKD-EPI 2021 sin raza** (creatinina, edad, sexo) y marca el tramo en todas las fichas. Si se escribe el peso, marca con **Cockcroft-Gault** (preferible en ancianos frágiles, obesidad, bajo peso, aminoglucósidos y vancomicina).
- Cada ficha usa los cortes de **su** ficha técnica. El tramo de función normal lleva siempre `id: 'n'` (es el que sale marcado al abrir) y va el primero, salvo que haya uno de hiperfiltración (cefiderocol); de mayor a menor; el último llega a 0; «Hemodiálisis» al final.

- El filtrado se redondea a entero antes de elegir el tramo.
- `cuando` y `especiales` se ven en todos los tramos: si `cuando` lleva una dosis que solo vale sin insuficiencia renal, escribir «Con función renal normal: …».
- La pauta para copiar de hemodiálisis lleva lo mismo que la visible: primera dosis y dosis extra tras la sesión.

## 5. Formato de los datos (`antibioticos_datos.js`)

Una entrada por antibiótico dentro de `window.ANTIBIOTICOS = [ … ]`, en este orden de campos:

| Campo | Contenido |
|---|---|
| `id` | minúsculas sin espacios ni tildes (`meropenem`, `amoxiclav`). Se usa en `antibioticos.html?ab=id`. |
| `nombre`, `marca`, `vias` | «Meropenem», «Meronem y EFG», «IV». |
| `familia` | agrupa la lista: Penicilinas, Cefalosporinas, Carbapenémicos, Quinolonas, Aminoglucósidos, Glucopéptidos, Macrólidos… |
| `grupo` | distintivo principal («Carbapenémico»). |
| `eucast` | nombre tal como aparece en `eucast_datos.js` (para el enlace `eucast.html?q=`). Si no está en esa página (antifúngicos, antivirales…), `null` y no sale el enlace. |
| `clave` | 2–3 distintivos: tiempo o concentración-dependiente, vía oral («VO = IV», «Solo IV»), embarazo («Embarazo: puede usarse/evitar») o «Reservar». |
| `actua` | una línea: qué es y cómo actúa. |
| `usoRestringido` | opcional, aviso ámbar. |
| `tramos` | `[{ id: 'n', etq: '>50', min: 50, estricto: true }, { id: 'm', etq: '26–50', min: 26 }, …, { id: 'hd', etq: 'Hemodiálisis', hd: true }]`. `min` = filtrado mínimo del tramo; `estricto: true` si es «>» y no «≥». |
| `pautas` | filas de «Dosis»: `{ id: 'hab' \| 'alta' \| 'vo', etq: 'Dosis habitual' \| 'Dosis alta' \| 'Vía oral', via: 'IV' \| 'VO' \| 'IM', cuando: 'texto opcional', por: { n: [...], m: [...], … } }`. |
| `por.<tramo>` | `[dosis visible, pauta para copiar, marca]`. La pauta solo en perfusiones IV (`''` si no hay). `marca: 'aviso'` pinta la dosis en ámbar (p. ej. «No usar 2 g»). Si falta un tramo, la app repite el anterior. |
| `notaDosis` | nota práctica (primera dosis completa, perfusión extendida, estabilidad…). |
| `especiales` | `[['Obesidad', 'Usar la dosis alta.'], …]`: solo lo que cambia la pauta. |
| `pasoVO` | texto de «Paso a vía oral» (siempre). |
| `presentacion`, `diluyentes`, `diluNota`, `administracion` | como en el vademécum. `diluyentes` con los nombres de los distintivos: `SF 0,9 %`, `SG 5 %`, `SG 10 %`, `Glucosalino`, `Ringer lactato`, `NaCl 0,45 %`, `Agua para inyección`, `Sin diluir`. |
| `subcutanea` | opcional: `{ pauta: 'dosis, dilución y tiempo', nota: 'cuándo sirve y qué vigilar', evitar: true }`. `evitar` pinta la pauta en ámbar. Sin pauta para copiar (fuera de ficha técnica). El aviso común lo pone la app. |
| `cubre`, `noCubre`, `espectroNota` | listas cortas; nota opcional. |
| `variable` | opcional: actividad variable, escasa o solo combinada, con el motivo entre paréntesis. Lo que va aquí no se repite en `cubre` ni `noCubre`, y en la tabla de espectro es un 1. |
| `contra` | texto de contraindicaciones. |
| `adversos`, `interacciones` | listas; cada interacción con qué hacer. |
| `farma` | `[['Objetivo', …], ['Vida media', …], ['Vía oral', …], ['Difusión', …], ['Respuesta esperable', …]]`; añadir `['Niveles', …]` solo si se monitorizan (vancomicina, aminoglucósidos). Empieza siempre por Objetivo y Vida media. |
| `fuentes` | ficha técnica (CIMA, apartados) y tabla de dosis EUCAST vigente; otras referencias. |
| `pendiente` | dudas para Javier. Quitar cuando las valide. |

## 6. Dosis

- **Habitual** = dosis estándar de la tabla de dosis EUCAST vigente, ajustada a la ficha técnica. **Alta** = exposición incrementada («I»).
- El ajuste renal sale de la ficha técnica (apartado 4.2). Si la ficha no ajusta, un solo tramo útil («≥10» o «Todos») y la nota.
- Primera dosis completa cuando corresponda («Primera dosis 1 g; después…»).

## 7. Pauta para copiar

- Solo perfusiones IV (intermitentes o extendidas). **Nunca** orales, IM ni bolos.
- Una línea de 150 caracteres como máximo, en este orden: nombre, dosis, preparación, «IV», tiempo, intervalo. Ejemplos:
  - `Meropenem 2 g en 100 ml SF 0,9 % IV en 3 h cada 8 h.`
  - `Levofloxacino 250 mg (50 ml, 5 mg/ml) IV en 30 min cada 24 h (primera dosis 500 mg en 60 min).`
- Sin «BORRADOR», «verificar», «según», «confirmar» ni «protocolo».

## 8. Lista de comprobación

- [ ] Todos los campos obligatorios; tramos de la ficha técnica; habitual, alta y vía oral si existe.
- [ ] Pautas para copiar solo en perfusiones IV y con tiempo.
- [ ] Ninguna guía o sociedad fuera de `fuentes`.
- [ ] Fila de la tabla de espectro (`espectro_datos.js`) añadida o revisada, coherente con `cubre`, `variable` y `noCubre`.
- [ ] Dudas en `pendiente` y anotadas en ESTADO.md.
- [ ] `node --test tests/antibioticos.test.js` en verde y `?v=` subido.
