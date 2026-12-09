# Casos de prueba del lector de analíticas

Cada caso es un texto (`X.txt`) y lo que el lector debe sacar de él (`X.esperado.txt`).
Lo comprueba `tests/analiticas.test.js` en cada cambio.

- Casos sin prefijo: inventados.
- Casos `real_*`: analíticas reales del laboratorio, **anonimizadas por Javier** y
  reducidas al texto que extrae la propia web del PDF (`pdf_local_reader.js`), que
  ya quita cabeceras y pies (paciente, CIP, DNI, petición, solicitante, firmas y fechas).
  Los PDF originales no se suben: el repositorio es público.

Antes de añadir un caso real, revisa que el `.txt` no tenga nombres (tampoco de
profesionales), CIP, DNI, NHC, número de petición ni fechas.

Ver qué lee ahora un texto:   `node tests/analiticas/lector.js tests/analiticas/casos/X.txt`
Crear o rehacer su esperado:  `node tests/analiticas.test.js --actualizar X` (revísalo antes de subirlo)
