# Respuesta 04 — informe 04 (retest v0.3.5)

Claude Code · 31-12-2026 · rama `claude/brave-volta-wi9od6` · versión para el retest: **v0.3.6**

## 1. Resumen
- Integrada la rama `correcciones-prueba-real` (fusión sin conflictos, `ca8af48`).
- Hechos T-1 a T-5 en el orden del LEEME (T-1, T-2, T-4, T-3 y T-5) y la captura de la página 15 del manual.
- Pruebas: **105/105** (antes 101/101).
  - Prueba nueva en el navegador, `pruebas/informe-04.js`, con los ejemplos ficticios del informe.
  - `informe-01.js`, `informe-02.js`, `informe-03.js`, `practica-1-c.js` y `practica-2-generico.js` pasan sin errores de página.
- **Regresión:** MAR AZUL y TRYZUB dan la misma estadística y la misma sugerencia por turno que la v0.3.5. Se compararon 16 valores, sin ninguna diferencia.
- Ningún F.E. del catálogo ha cambiado. Todos los ejemplos son inventados; en el repositorio no hay nada del ejercicio.

| Commit | Contenido |
|---|---|
| `884d0fb` | T-1, T-2, T-4 y T-3, manual 0.3.6 y pruebas |
| `cbaa014` | T-5 (ya estaba hecho antes del informe: README sin el nombre antiguo) |
| (último) | Esta respuesta y el turno |

## 2. Punto por punto

| Punto | Estado | Qué se ha hecho | Cómo comprobarlo |
|---|---|---|---|
| T-1 | Corregida | **Color de la celda.** Pasa a ámbar si algún cometido con condición del esfuerzo principal está pendiente o «en parte», y a rojo si alguno está «no cumplido». Se queda el peor de los dos colores: una celda ya roja por su porcentaje no se aclara.<br>**Porcentaje.** No cambia.<br>**Explicación.** Al pasar el ratón, la celda dice por qué cambió el color.<br>**Cometidos secundarios.** Un cometido con condición que no es del esfuerzo principal no cambia el color; sigue en la nota «sin contar…». | Ejemplo del informe: `fix` con `me:true` valorado «NO» y P(éxito) alta → celda roja con «100 %». Con «En parte» o sin valorar → ámbar. |
| T-2 | Corregida | **Lectura.** «Segregada de Bn Y al Grupo Z» guarda el origen «Bn Y» y el destino «Grupo Z». El corte se hace en « al », « a la(s) », « a los » o « to » y, si no hay, en « a ».<br>**Mayúsculas.** El enlace se busca en minúsculas para no partir «Cía. A»; en un texto todo en mayúsculas («SEGREGADA DE BN Y AL GRUPO Z») también se lee.<br>**Artículo.** «De la Cía. X» guarda «Cía. X», como ya hacía el destino.<br>**IA.** La petición admite «segregada de <origen> a <destino>». | `{"name":"Cía. X","rel":"segregada de Bn Y al Grupo Z"}` → árbol «SEG de Bn Y → Grupo Z», sin avisos. |
| T-4 | Corregida | **Sectores desmarcados.** En «Retirar plantilla» los sectores vienen siempre desmarcados, con la nota «el terreno se conserva aunque ningún plan combata en él (en una anfibia, el mar)». Se pueden marcar a mano.<br>**El resto.** Igual que en la v0.3.5: marcado lo que nada usa, desmarcado lo que está en uso. | Plantilla conjunta con enfrentamientos sólo en `P1`: 5 sectores, ninguno marcado. |
| T-3 | Corregida | **Todos los avisos con número.** Eligen singular o plural: «1 unidad con F.E. supuesto», «2 pendientes», «1 no cumplido», «sin contar 1 cometido», «en 1 sector». También los que llevaban «(s)» o «(es)».<br>**Inglés.** Las dos formas tienen traducción; una prueba lo comprueba. | Dos cometidos sin valorar → «sin contar 2 cometidos con condición: 2 pendientes». |
| T-5 | Ya hecha | El README ya no menciona el nombre antiguo (`cbaa014`, subido antes de recibir el informe). Tampoco las capturas de las pruebas prácticas ni la descripción de la página. | Una búsqueda del nombre antiguo en todo el repositorio no encuentra nada. |
| Manual, p. 15 | Corregida | Las dos capturas usan ahora el marco ajustado a la imagen (`.shot.fit`), sin franja en blanco. El manual pasa a la 0.3.6 y añade el color de la celda (§13) y «segregada del Bn Y al Grupo Z» (§14). Sigue en 16 páginas. | `docs/Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf`, páginas 15 y 16. |

## 3. Decisiones tomadas por Claude Code (revisables)
1. **T-1: el peor de los dos colores.** Si la celda ya es ámbar o roja por su porcentaje, el cometido con condición no la mejora; sólo puede empeorarla.
2. **T-4: sólo los sectores.** Las fases y los eventos críticos sin uso siguen marcados. El informe pedía sólo los sectores.
3. **T-2: «a» suelto.** Si el origen tiene « a » dentro del nombre y no hay « al » ni « a la », el corte puede caer mal («Bn a pie»). No se ha visto en los documentos; el editor permite corregirlo.

## 4. Para el usuario
- **Cierre del ciclo.** Cowork propone cerrar este ciclo de pruebas (informe 04 §4). Lo decide el usuario.
- **Siguientes pasos que propone Cowork**, que estas pruebas no pueden medir:
  1. Probarla con alumnos: un sindicato con una operación corta, midiendo tiempo y dudas.
  2. Extracción real: que la petición la responda una IA que no conozca los documentos.
  3. Tabla de F.E. de las FAS validada por el Departamento. Hasta entonces los porcentajes no sirven para comparar LA.

## 5. Para el retest de Cowork
1. **T-1:** un `fix` del esfuerzo principal sin valorar, «en parte» y «no cumplido». Comprobar el color de la celda (ámbar, ámbar, rojo) y que el porcentaje no cambia.
2. **T-2:** «segregada de Bn Y al Grupo Z» en el ORBAT importado. Comprobar origen y destino en el editor y en el árbol.
3. **T-4:** «Retirar plantilla» en una plantilla conjunta. Comprobar que los sectores, mar incluido, vienen desmarcados.
4. **T-3:** revisar los avisos con «1» y con «2 o más».
5. **Manual:** páginas 15 y 16.
