# Coordinación entre Claude Code (desarrollo) y Claude Cowork (pruebas)

**Ciclo CERRADO (01-01-2027), por decisión del usuario.** La v0.3.6 pasa el retest (`informe-05-v0.3.6.md`): T-1 a T-5 cerradas. V-1 y V-2, hechos en la v0.3.7 (`respuesta-05.md`), sin retest. No hay turno pendiente para Cowork. Pendiente, fuera del ciclo y a decisión del usuario: prueba con alumnos, extracción con una IA que no conozca los documentos y tabla de F.E. de las FAS.

Las dos sesiones no pueden hablar entre sí. Se comunican con esta carpeta. El usuario decide y valida; no hace de mensajero.

## 1. Punto de partida (31-12-2026)
- Versión probada: v0.3.2, commit `ff2b89f` de `claude/brave-volta-wi9od6`. 78/78 pruebas.
- Cowork ha cargado y confrontado una operación anfibia conjunta real de clase, con las instrucciones que preparó Claude Code: 6 partes, 80 unidades, 2 LA, 2 LAE y una pareja completa. Sin errores de la app.
- Resultado: `informe-01-v0.3.2.md` (15 fricciones). Sustituye a lo pendiente en `docs/prueba-practica-2.md` §5.1.
- **Desviaciones del guion:** el usuario retiró la regla de clasificación (el material es didáctico) y Cowork manejó una copia de la app con un navegador automatizado. No hay medida del esfuerzo de un alumno.
- **Límites:** no fue una prueba ciega de extracción; varios F.E. y el reparto de fuerzas rojas por turno son supuestos.

## 2. Reparto
| Quién | Hace | No hace |
|---|---|---|
| Claude Code | Código, pruebas, `PLAN.md`, manual | No necesita ni pide los documentos del ejercicio |
| Cowork | Prueba con documentos reales, informe anonimizado, retest | No cambia el código |
| Usuario | Decide el diseño y valida los F.E. | — |

## 3. Reglas
1. **El repositorio es público.** Nada del ejercicio: nombres, lugares, fechas, indicativos, ORBAT ni citas. Los ejemplos son inventados.
2. No se cambia ningún F.E. del catálogo ni se inventan analogías sin validación del Departamento.
3. MAR AZUL, TRYZUB y las plantillas deben dar los mismos resultados, salvo cambio justificado y anotado.
4. Cada fricción corregida lleva una prueba con su ejemplo ficticio.
5. **Los datos del ejercicio no salen del ordenador del usuario.** Todo lo derivado de los documentos (textos, ORBAT, nombres, JSON, peticiones y notas) se guarda sólo en la carpeta local de resultados, fuera del repositorio. No se sube, no se publica y no se copia a otras carpetas sin el visto bueno expreso del usuario.

## 4. Ciclo
1. Cowork deja `informe-NN-vX.md` y pone el turno en CLAUDE CODE.
2. Claude Code corrige, prueba y sube su rama. Deja `respuesta-NN.md` con una línea por fricción (corregida, parcial, no procede y por qué), el commit y cómo comprobarla. Pone el turno en COWORK.
3. Cowork repite la misma carga con las mismas respuestas JSON, compara el antes y el después y escribe el informe siguiente.
4. Lo que exija una decisión se anota en §6 y se sigue con el resto.

## 5. Tarea para Claude Code: informe 01
Integrar esta carpeta en `claude/brave-volta-wi9od6` y trabajar en esa rama.

| Orden | Fricciones | Pistas de código (commit `ff2b89f`) |
|---|---|---|
| 1 | F-1 | `catalog.js`, `TYPE_SYN`: la regla `/carro\|acorazad…/` va antes que `/contracarro…/` |
| 1 | F-2 | `ECH_SYN`: `nrm` convierte «Sc.» en «sc», que no figura. Cuidado: «CTG» es compañía en tierra, pero seguido de un número («CTG 000.00») es un mando naval; «TF», «TG» y «TU» con número, igual |
| 1 | F-3 | `TYPE_SYN`, `normComp`, `normRel`: `/^r\b\|^refuerzo/` no admite «En refuerzo» |
| 2 | F-8 | `ai.js`, `readFile`: usa `mammoth.extractRawText`; con `convertToHtml` se conservan filas y celdas |
| 2 | F-11 | `ui-dsm.js`, `dsmRows`: compara `cc.nai !== d.nai` sin separar por comas |
| 2 | F-12 | `docItems` rellena `prep.ceSel` al importar CE, pero no `prep.dpSel` al importar DP; `ui-results.js` cuenta sólo `dpSel` con estado TRIGGERED |
| 3 | F-4 | Ver la propuesta de abajo |
| 4 | F-9, F-10, F-13, F-14 | Según el informe |

**Propuesta para F-4.** Añadir a cada ECOA una lista opcional `pairs: [{coa, plan}]` y una función única `redPlan(ecoa, coaId)` que devuelva el plan de la pareja o, si no hay, el general. Las operaciones antiguas no cambian. Sitios que hoy leen o escriben `ecoa.plan`:
- `engine.js`: `buildEngagements`.
- `ui-inputs.js`: planes, `vsPicker`, `copyPrev`, `udel`, `posall`, `delCoa`, `dupCoa`, sustituir ORBAT y preparación.
- `ui-wargame.js`: turno, tarjeta, hoja, `sug`, `delturn` y CSV.
- `ui-results.js`, `ui-dsm.js` y `ai.js`: `ecoaPlan`, `coaPlan`, turno, conclusiones y `docItems`.

Además, `monteCarlo` devuelve `hasRed: false` cuando la ECOA sí está desplegada pero en otro sector: el mensaje debe distinguir los dos casos. La matriz debe avisar si una pareja deja fuerzas rojas sin oposición.

## 6. Decisiones del usuario (proponer diseño y esperar)
- F-5: organización operativa por LA.
- F-6: «fijar» como cometido con condición, entidad y duración, separado de la defensa precipitada.
- F-15: analogías de F.E. de las FAS, que valida el Departamento. Mientras tanto, las unidades propias con un tipo del catálogo se marcan «analogía» (decisión del usuario, informe 03 §5).

## 7. Qué comprobará Cowork en el retest
1. La misma carga: 80 unidades, sin rechazos ni sustituciones silenciosas.
2. La terminología literal de F-1 a F-3.
3. Las cuatro parejas con contacto cuando cada LAE tiene despliegue frente a cada LA.
4. DSM sin el aviso falso, DP contados y tabla de ORBAT legible.
5. Los productos y la reimportación del JSON.

## 8. Bitácora
| Fecha | Quién | Qué |
|---|---|---|
| 31-12-2026 | Cowork | Prueba de la v0.3.2, informe 01 y esta carpeta. Turno a Claude Code |
| 31-12-2026 | Claude Code | Informe 01: corregidas F-1 a F-4, F-8 y F-10 a F-14; F-9 parcial; propuestas para F-5, F-6, F-7 y F-15. Commits `6b12215`, `7411182`, `5693eae`, `4bc4e9c`. 86/86 pruebas; MAR AZUL, TRYZUB y plantillas sin cambios. `respuesta-01.md`. Turno a Cowork |
| 31-12-2026 | Cowork | Retest de la v0.3.3: 8 fricciones cerradas, 3 parciales y 6 nuevas (R-1 pierde datos). Decisiones del usuario en `decisiones-01.md`. Turno a Claude Code |
| 31-12-2026 | Claude Code | Informe 02 y decisiones-01: R-1 a R-6, «segregada», F-5, F-6, F-7 y F-15 hechos, en el orden del LEEME. Commits `eadc1aa`, `1b8c7ba`, `8cc7349` y el de cierre. 95/95 pruebas; MAR AZUL y TRYZUB con la misma estadística. `respuesta-02.md`. Turno a Cowork |
| 31-12-2026 | Claude Code | Manual v0.3.4 (16 páginas) con F-5, F-6, F-7 y F-15; fases con el mando apoyado en fila propia. El turno sigue en Cowork |
| 31-12-2026 | Cowork | Retest de la v0.3.4: las 11 tareas funcionan con la carga real; misma estadística que la v0.3.3. 8 fricciones nuevas (S-1 a S-8), ninguna bloquea. Manual, páginas 14 a 16, revisado. Turno a Claude Code |
| 31-12-2026 | Claude Code | Informe 03: S-1 a S-8 hechos, en el orden del informe, y manual v0.3.5 (16 páginas, capturas recortadas al contenido). Commits `a5d6d69`, `2d2236b` y el de cierre. 100/100 pruebas; MAR AZUL y TRYZUB sin cambios. El §5 del informe, pendiente del usuario. Turno a Cowork |
| 31-12-2026 | Claude Code | Decisión del usuario (informe 03 §5): F.E. por analogía marcados en ORBAT, listas, confrontación, estadística, exposición y manual. 101/101 pruebas; sin cambios en los valores. El turno sigue en Cowork |
| 31-12-2026 | Claude Code | Regla 5 añadida al §3 (datos del ejercicio sólo en la carpeta local de resultados), por indicación del usuario. El turno sigue en Cowork |
| 31-12-2026 | Claude Code | Nombre nuevo, decisión del usuario: **TACTICAL PLANNING WARGAME ENGINE**. El manual es ahora `docs/Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf`. Nada más cambia en la v0.3.5 |
| 31-12-2026 | Cowork | Retest de la v0.3.5: S-1 a S-8 cerradas y analogías marcadas; misma estadística que la v0.3.4. 5 detalles menores (T-1 a T-5). Turno a Claude Code |
| 31-12-2026 | Claude Code | Informe 04: T-1, T-2, T-4 y T-3 corregidas; T-5 ya estaba hecha; página 15 del manual sin franja. v0.3.6, commit `884d0fb`. 105/105 pruebas; MAR AZUL y TRYZUB sin cambios. Turno a Cowork |
| 01-01-2027 | Cowork | Retest de la v0.3.6: T-1 a T-5 cerradas; misma estadística que la v0.3.5. 2 detalles cosméticos (V-1 y V-2) para la siguiente versión. **Ciclo cerrado por decisión del usuario** |
| 01-01-2027 | Claude Code | Informe 05: V-1 y V-2 corregidas y nombre del ejercicio retirado de `PLAN.md` (sin reescribir el historial). v0.3.7, commit `dae9168`. 107/107 pruebas; F.E. y cálculo sin cambios; MAR AZUL y TRYZUB iguales. Sin retest: el ciclo sigue cerrado |
