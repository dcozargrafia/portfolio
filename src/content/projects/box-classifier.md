---
title: 'BoxClassifier'
summary: 'Aplicación web estática y offline para asignar participantes de una carrera por etapas a cajones de salida mediante reglas configurables.'
order: 2
period: '2026'
status: 'En desarrollo'
role: 'Diseño y desarrollo'
repoVisibility: 'private'
liveUrl: 'https://box-classifier.dcozargrafia.workers.dev'
stack:
  - 'TypeScript'
  - 'React'
  - 'Vite'
  - 'Vitest'
image: '../../assets/projects/box-classifier-stage.png'
imageAlt: 'Pantalla Etapa de BoxClassifier con datos ficticios: resumen por cajones (BOX 1, BOX 2 y BOX 3), tabla de participantes agrupados por equipo y panel de excepciones manuales.'
imageCaption: 'Pantalla Etapa, con datos ficticios.'
demo: 'box-classifier'
---

## Problema

En una carrera por etapas, asignar participantes a cajones de salida a partir de la clasificación general del día anterior suele hacerse con hojas de cálculo manuales y fórmulas difíciles de revisar bajo presión. Además, el lugar de trabajo no siempre tiene conexión a internet.

BoxClassifier sustituye ese proceso por una herramienta que corre íntegramente en el navegador, sin servidor, sin cuentas y sin peticiones de red.

## Decisiones

- **Motor puro en TypeScript, separado de la interfaz.** Toda la lógica (lectura de CSV, mapeo de columnas, evaluación de reglas, orden de listas, avisos y paginación) vive en `src/engine/`, sin depender de React ni del DOM. Esto permite probarla en milisegundos con Vitest y garantiza que la app funcione sin conexión.
- **Un CSV es el estado del día; el mapeo se guarda aparte.** Cada día cambia el prefijo de etapa en la cabecera (por ejemplo, pasar de `Etapa 4.pos` a `Etapa 5.pos`). El mapeador resuelve columnas en un paso explícito y avisa de lo que falta en lugar de adivinar en silencio.
- **Reglas legibles en frases.** Cada criterio se lee como una frase («De Absoluta las posiciones 1 a 20 excepto DUO MIXTO → BOX 1»), sin huecos silenciosos ni rellenos automáticos en solapes: si una persona encaja en dos cajones va al mejor, el último cajón recoge al resto y las excepciones manuales por dorsal siempre mandan.
  ![Pantalla Reglas de BoxClassifier con datos ficticios: criterios en frases legibles agrupados por cajón y validación sin avisos.](../../assets/projects/box-classifier-rules.png)
- **Dos formatos de versión distintos.** El estado del navegador (`localStorage`) valida su versión exacta y puede reiniciarse si cambia la estructura; el archivo JSON exportable de configuración mantiene compatibilidad con versiones anteriores para no romper ediciones guardadas.
- **Paginación A4 calculada en la app.** En vez de dejar que el navegador parta una tabla continua, la vista de impresión mide la altura real de las filas y divide en hojas que repiten cabecera completa (evento, fecha, cajón, etapa y «Hoja n de m»). Si una hoja se pierde en papel, sigue indicando a qué cajón pertenece.

## Resultado

Proyecto **en desarrollo**, todavía sin uso en una carrera real. Cuenta con los tres modos principales (Configuración, Reglas y Etapa), vista de impresión en A4, exportación e importación de configuración en JSON y una suite de pruebas sobre el motor y las pantallas.

## Qué aprendí

- **Aislar el dominio paga enseguida.** Sacar la lógica del framework hizo mucho más fácil iterar sobre casos límite (parejas por equipo, participantes sin posición, solapes y excepciones) sin pelearse con el estado de la interfaz.
- **La validación en el borde evita fallos caros.** Es mejor rechazar un CSV con columnas inesperadas y explicar exactamente qué falta que leerlo a medias.
- **Imprimir bien requiere medir de verdad.** Paginar para papel exige tener en cuenta nombres largos que ocupan dos líneas y comprobar siempre en el diálogo real de impresión del navegador.
