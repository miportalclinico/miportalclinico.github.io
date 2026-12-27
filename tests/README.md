# Pruebas automáticas de las calculadoras

Esta carpeta **no forma parte de la web**: ninguna página la enlaza y el service worker no la descarga.
Sirve para comprobar que cada calculadora da el resultado correcto.

## Qué hacen

Cada prueba abre una calculadora en un navegador sin ventana (Chromium), marca las opciones o escribe
los valores de un **caso publicado** (artículo original o guía) y comprueba que el resultado y la
interpretación que muestra la página son los esperados. También comprueban que ninguna página
da errores de JavaScript al abrirse.

| Archivo | Calculadoras |
|---|---|
| `cronicidad.test.js` | Rankin, ECOG, GDS, Pfeiffer, Barthel, Charlson, PROFUND, 4AT, SARC-F, sarcopenia y fragilidad |
| `cardiologia.test.js` | CHA₂DS₂-VA, HAS-BLED, H₂FPEF, EVEREST, GRACE, TIMI |
| `etev.test.js` | Wells, Padua, Caprini, PESI, sPESI, Hestia, Villalta, ETV a largo plazo |
| `digestivo.test.js` | Child-Pugh, MELD, MELD-Na, Ranson, CIWA-Ar, AUDIT-C, FIB-4 |
| `nutricion.test.js` | IMC, índice cintura-altura, EOSS, factor de sensibilidad a la insulina |
| `desnutricion.test.js` | Cribado de desnutrición (MUST, NRS-2002, MNA-SF), GLIM, CONUT; cálculos de suplementos orales y nutrición por sonda |
| `productos_nutricion.test.js` | Vademécum de nutrición enteral: datos (códigos, composición) y filtros |
| `nutricion_clinica.test.js` | Nutrición clínica (Farmacología): GLIM con y sin cribado, ficha «Calcular», suplementos, necesidades y sonda, vademécum y redirecciones |
| `miscelanea.test.js` | PAM, sodio corregido, déficit de agua libre y de bicarbonato, función renal, paquetes-año, UBE, Duke-ISCVID, Herzig |
| `neurologia.test.js` | NIHSS, área de Neurología, accesos compartidos a Rankin y Pfeiffer, nombre del área de Cardiología |
| `ecografia.test.js` | ACR TI-RADS, VExUS |
| `formacion.test.js` | Formación: acceso desde la portada, apartados, hoja de pase de planta (formatos, nada guardado, una página A4 por hoja) lector de ECG (respuestas coherentes con cada trazado, caso completo) chuleta imprimible, insulina paso a paso (mismas cuentas que la calculadora) y hemograma paso a paso (respuestas coherentes con cada hemograma, caso completo, chuleta en un A4) y simulador de gasometría (respuestas de cada caso, caso completo y chuleta), VMNI (cada reto muestra su error y su solución lo corrige) |
| `offline.test.js` | Uso sin conexión: la lista de `sw.js` está al día y, sin internet, abren la portada y todas las calculadoras |
| `accesibilidad.test.js` | Contraste y demás criterios WCAG 2.1 AA (axe-core) en las páginas de la zona Claude; modo oscuro cargado y sin fondos claros en todas las páginas |
| `buscador.test.js` | Buscador de la portada: encuentra todas las fichas, documentos y calculadoras; siglas, marcas, erratas y orden |
| `general.test.js` | Todas las páginas del índice de calculadoras abren sin errores |

## Cuándo se ejecutan

GitHub las ejecuta solas en cada propuesta de cambio (pull request) y en cada cambio que llega a `main`
(pestaña **Actions** del repositorio). Si alguna falla, el cambio aparece con una cruz roja.

## Ejecutarlas en un ordenador

Requiere Node.js 22 o posterior.

```
cd tests
npm ci
npx playwright install chromium
npm test
```

## Añadir pruebas de una calculadora nueva

Copiar una prueba parecida del archivo de su área y cambiar la página, los valores y el resultado
esperado. Anotar en un comentario de dónde sale el caso (autor y año o guía).

## Lista de archivos para uso sin conexión

`sw.js` lleva dentro la lista de archivos que se guardan en el dispositivo. Al añadir o quitar páginas,
scripts o estilos (o cambiar su `?v=`), rehacerla con:

```
node tests/lista_offline.js
```
