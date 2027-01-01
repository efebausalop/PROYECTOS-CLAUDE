# Respuesta 05 — informe 05 (retest v0.3.6)

Claude Code · 01-01-2027 · rama `claude/brave-volta-wi9od6` · versión: **v0.3.7** · sin retest (ciclo cerrado)

## 1. Resumen
- Integrada la rama `correcciones-prueba-real` (fusión sin conflictos, `40e501f`).
- Hechos V-1 y V-2, y retirado el nombre del ejercicio de `PLAN.md` (regla 1). El historial de Git no se ha reescrito.
- Pruebas: **107/107** (antes 105/105). Prueba nueva en el navegador, `pruebas/informe-05.js`, con los ejemplos ficticios del informe. `informe-01.js` a `informe-04.js` y `practica-1-c.js` pasan sin errores de página.
- **Regresión:** MAR AZUL y TRYZUB dan la misma estadística y la misma sugerencia por turno que la v0.3.6. Se compararon 16 valores, sin ninguna diferencia.
- Ningún F.E. del catálogo ni el cálculo han cambiado: la tabla de las FAS sigue pendiente de validar por el Departamento. Todos los ejemplos son inventados.

| Commit | Contenido |
|---|---|
| `dae9168` | V-1, V-2, `PLAN.md` línea 109, manual 0.3.7 y pruebas |
| (último) | Esta respuesta y la bitácora |

## 2. Punto por punto

| Punto | Estado | Qué se ha hecho | Cómo comprobarlo |
|---|---|---|---|
| V-1 | Corregida | El color de la celda sale de una función nueva del motor, `heatLevel`, que da el color y si lo ha cambiado el cometido con condición. La explicación «Color en ámbar / en rojo» sólo aparece en ese caso. Una celda roja por su porcentaje no explica nada, aunque tenga cometidos pendientes. | Ejemplo del informe: P(éxito) = 0 y un `fix` con `me:true` sin valorar → celda roja, sin explicación. Con P(éxito) alta, el mismo `fix` → ámbar, con su explicación. |
| V-2 | Corregida | La leyenda de la matriz añade: «Ámbar o rojo también si el esfuerzo principal tiene un cometido con condición pendiente o en parte (ámbar) o no cumplido (rojo)». Sale siempre, también en la hoja impresa, y tiene traducción inglesa. El manual (§13) lo recoge, y la captura del análisis estadístico muestra la leyenda nueva. | Ejemplo del informe: P(éxito) = 0,99 y un `fix` con `me:true` valorado «NO» → celda roja con «100 %» y la leyenda debajo. |
| `PLAN.md`, línea 109 | Corregida | Las dos menciones al nombre del ejercicio dicen ahora «operación de clase». No queda ninguna otra en el repositorio. | Una búsqueda del nombre en todo el repositorio no encuentra nada. |

## 3. Pruebas nuevas
- `tests/informe05.test.js`:
  - **V-1:** ocho casos de porcentaje y estado del cometido, y los dos ejemplos del informe calculados con Monte Carlo.
  - **V-2:** el texto de la leyenda, su traducción y su uso en la matriz.
- `pruebas/informe-05.js`: los dos ejemplos en la matriz real y la leyenda en español e inglés.

## 4. Pendiente, fuera de este ciclo
Lo que recogen el informe 04 §4 y el informe 05 §4, y decide el usuario:
1. Probarla con alumnos: un sindicato con una operación corta, midiendo tiempo y dudas.
2. Que la petición la responda una IA que no conozca los documentos.
3. Tabla de F.E. de las FAS validada por el Departamento. Hasta tenerla, los porcentajes no sirven para comparar LA.
