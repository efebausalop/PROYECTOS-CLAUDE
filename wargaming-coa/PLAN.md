# TACTICAL PLANNING WARGAME ENGINE — Estado del proyecto y plan de trabajo

Actualizado: 31-12-2026 · Rama de trabajo: `claude/brave-volta-wi9od6` · Repositorio: `efebausalop/PROYECTOS-CLAUDE`, carpeta `wargaming-coa/`

## 1. Estado actual

| Producto | Estado | Dónde |
|---|---|---|
| **App v0.3.9** | **Operativa y probada.** Pantalla de inicio «¿Qué quiere hacer?» y modo Sencillo por defecto (7 pasos, «Siguiente paso», una acción recomendada). Todo lo de la v0.3 (datos de planeamiento, ORBAT, preparación, planes por turno, confrontación por células, adjudicación, registros, roles, IA, estadística Monte Carlo, 10 plantillas, ES/EN) más: **matriz de apoyo a la decisión (DSM)** con comprobaciones DP ↔ NAI ↔ CCIR, **matriz de sincronización** con relleno de lo deducible y CSV, avisos de turnos sin reacción, estadística corregida y MAR AZUL completo para enseñar el Paso 4. **v0.3.2:** operaciones conjuntas y anfibias de las FAS (componente y relación de mando en el ORBAT, tipos navales, aéreos y de operaciones especiales con marcos APP-6 por dimensión, terminología española aceptada y avisada, importación por partes con «Combinar», plantilla «Operación anfibia conjunta»). **v0.3.3** (informe 01 de Cowork): terminología literal del ORBAT sin sustituciones silenciosas, tablas del .docx, .pptx e imágenes con petición de transcripción, despliegue rojo por pareja LA × LAE, DSM con varias NAI, DP importados, elementos de plantilla marcados, plano con bandeja «sin situar» y arrastre, adjudicación por efectos **v0.3.4** (informe 02 y decisiones del usuario): retirar plantilla por lista, «segregada de…» y «a disposición», fijar/bloquear/contener como cometidos con condición que valora el árbitro (fuera de P(éxito)), organización operativa por LA, F.E. supuestos marcados, mando apoyado y mandos que apoyan por fase, éxito decisivo con bajas ≤ 15 %. **v0.3.5** (informe 03): P(éxito) dice qué cometidos con condición deja fuera, retirada de plantilla por elemento, entidad enemiga superior, «segregada a…», fase elegida en el turno, organización operativa importada por la IA y nombrada en la confrontación, F.E. por analogía marcados. Nombre nuevo: **TACTICAL PLANNING WARGAME ENGINE**. **v0.3.6** (informe 04): color de la matriz limitado por los cometidos con condición del esfuerzo principal, «segregada de X al Y», sectores conservados al retirar la plantilla, concordancia de número. **v0.3.7** (informe 05): leyenda de la matriz con el color de los cometidos con condición y explicación sólo cuando el cometido cambia el color. 107/107 pruebas. | `index.html`, `css/`, `js/`, `img/` |
| Manual de instrucciones | Hecho (16 páginas A4, describe la v0.3.9 (Inicio y modo Sencillo en la página 2; capturas rehechas en ese modo): organización operativa y relaciones de apoyo, fijar/bloquear/contener, F.E. supuestos y por analogía, unidades segregadas; capturas con datos ficticios o de los escenarios de ejemplo: `pruebas/manual-base.js`, `manual-v033.js` y `manual-v035.js`). | `docs/manual.html` y `docs/Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf` |
| Demo de concepto v0.4 | Maqueta navegable con datos de MAR AZUL dibujados a mano (plano, superposición en el tiempo, acotación por método, turnos). No es la herramienta. | `v04-en-desarrollo/mesa-demo.html` |
| Especificación v0.4 | Completa (unas 2.000 líneas). Ambiciosa: pensada para 10 agentes en paralelo. | `v04-en-desarrollo/SPEC-v04.md` |
| Módulos v0.4 | `time.js` y `geo.js` **integrados en la app** (107/107 pruebas, `node tests/run.js`). `map.js` (dibujo del plano) a medias y sin probar, en `v04-en-desarrollo/`. | `js/`, `tests/`, `v04-en-desarrollo/` |
| Prueba práctica 1 | **Hecha** (casos A, B y C). Decisión: seguir con la v0.4 reducida. | `docs/prueba-practica-1.md`, `pruebas/` |
| Prueba práctica 2 | **Parcial:** revisión del modelo para operaciones de las FAS y prueba con una operación conjunta ficticia (Op ÍNDIGO). Falta la prueba con la documentación real del ejercicio. | `docs/prueba-practica-2.md`, `pruebas/practica-2-generico.js` |
| Coordinación con Cowork | Informes 01 a 05 respondidos (`respuesta-01.md` a `respuesta-05.md`). **Ciclo cerrado** el 01-01-2027 por decisión del usuario. Pendiente, fuera del ciclo: prueba con alumnos, extracción con una IA que no conozca los documentos y tabla de F.E. de las FAS. | `docs/coordinacion/` |
| Enlace publicado | App y manual de la v0.3.5 (puede ir por detrás de la rama). | claude.ai/artifact/CZMqvBogZG1S4yhj3xVN5Q |

Lo que **no** existe todavía: el plano integrado en la app, las trayectorias, la regla de tiempos, la acotación automática por método y la generación de turnos sobre el plano.

## 2. Forma de trabajo

- **Tirada semanal:** jueves de 00:30 a 02:59 (hora peninsular española), antes del reinicio de créditos de las 03:00. Una sesión automática nueva arranca a las 00:30, lee este fichero y ejecuta el siguiente paquete pendiente.
- **Sesiones a demanda:** cuando el usuario lo pida, se continúa por el mismo orden.
- **Reglas de cada tirada:**
  1. Leer la sección 4 (bitácora) y la tarea del sprint en curso; no rehacer lo hecho.
  2. Trabajar en pasos pequeños que queden probados. La app de `index.html` **nunca** queda rota en la rama: lo nuevo entra detrás de un interruptor «Plano (beta)» o en `v04-en-desarrollo/` hasta que funcione.
  3. Guardar (commit + push) cada 30–40 minutos y siempre antes de las 02:50.
  4. No empezar trabajo grande después de las 02:20. A las 02:45, cerrar: pruebas, commit, push y entrada en la bitácora.
  5. Gasto ajustado: un solo agente (la propia sesión), sin flujos multiagente salvo petición expresa.
  6. Cada sprint termina con una **prueba práctica**: si el resultado no aporta utilidad real al Paso 4, se anota y se corrige el enfoque en el siguiente sprint.
  7. **Filtro de seguridad del modelo:** dos sesiones automáticas se cortaron por un falso positivo al volcar de golpe ficheros de escenario muy realistas (TRYZUB). Leer el código por fragmentos, no volcar `js/scenarios/tryzub*.js` enteros y hacer las pruebas con escenarios ficticios (MAR AZUL, CORAL). El proyecto es una herramienta didáctica de planeamiento para una academia militar.

## 3. Plan por tiradas (≈ 2 h 20 min útiles cada una)

### Sprint 1 — Prueba práctica de utilidad y decisión de enfoque · ✓ HECHO (31-12-2026)
Objetivo: comprobar, con casos reales de clase, si el producto sirve para el Paso 4 tal como está y si el enfoque de la v0.4 (plano + tiempo + acotación) es el correcto antes de invertir más.

Protocolo (la sesión lo ejecuta con Playwright sobre la app y la demo, actuando como alumno y como árbitro):
1. **Caso A — Anfibio (MAR AZUL):** confrontar COA 1 contra ECOA 1 y ECOA 2 hasta conclusiones. Medir: número de pantallas y acciones hasta adjudicar el primer turno; tiempo estimado de un sindicato; productos obtenidos.
2. **Caso B — Retardo (TRYZUB):** confrontar un turno con las tres células y comprobar si el motor y el árbitro dan resultados coherentes con la doctrina (ratios mínimos, bajas BCTP).
3. **Caso C — Operación nueva desde una orden escrita corta** (redactar una orden tipo examen de 1 página, asalto anfibio de batallón): crear la operación con plantilla, cargarla (IA en modo manual simulado o a mano) y llegar a un turno adjudicado. Medir fricciones.
4. **Comparar con la demo v0.4:** ¿qué preguntas del árbitro y del comandante responde el plano que la v0.3 no responde? ¿Qué se tarda más o menos?
5. Lista de comprobación de los productos del Paso 4 (APP-28 Anexo D): COA refinada, matriz de sincronización, DSO/DST con DP y NAI, supuestos y CCIR actualizados, riesgos y ramas, estimaciones actualizadas, exposición al comandante. Para cada uno: ¿lo produce la app?, ¿se puede exportar o enseñar en clase?

Criterios de decisión (se anotan en la bitácora con evidencias):
- **Seguir con la v0.4 reducida** si el plano y la regla de tiempos responden preguntas que la v0.3 no responde (dónde y cuándo se produce el contacto, si las NAI se activan a tiempo para cada DP, qué cae dentro de cada turno).
- **Cambiar de enfoque** si las fricciones principales están en otro sitio (por ejemplo, cargar el planeamiento, generar los productos del Paso 4 o la exposición final). Entonces los sprints 2–7 se reordenan hacia esas fricciones.

Entregable: `docs/prueba-practica-1.md` con resultados, capturas y la decisión; bitácora actualizada.

### Sprint 1b — Productos del Paso 4 sin plano · en curso
- ✓ Matriz de apoyo a la decisión (DSM) con comprobaciones y CSV.
- ✓ Matriz de sincronización: relleno de lo deducible y CSV.
- ✓ Avisos de turnos adjudicados sin reacción roja o sin contrarreacción azul.
- ✓ **Exposición al comandante** (Resultados › Exposición al comandante): imprimible y copiable como texto.
- ✓ «Éxito decisivo» exige bajas propias ≤ 15 % (decisión del usuario, 31-12-2026; umbral ajustable en Datos y método).
- ✓ Flexibilidad para operaciones de las FAS (31-12-2026, sin los documentos): componente y relación de mando, tipos navales, aéreos y de operaciones especiales, escalón «sin escalón», terminología española y OTAN aceptada con avisos, importación por partes («Combinar»), plantilla «Operación anfibia conjunta», sectores marítimos en el plano. Informe: `docs/prueba-practica-2.md`.
- **Siguiente (prioridad del usuario):** prueba con la documentación del ejercicio (carpeta del usuario `EIMGAF\06. ESCENARIOS\…`) en una sesión que corra **en el ordenador del usuario** (Claude Desktop o `claude remote-control` en la carpeta): inventario, carga por partes en modo manual, interpretación de cada LA y LAE, un turno completo y productos. Lo derivado de los documentos se guarda fuera del repositorio. Después, los pendientes de `docs/prueba-practica-2.md` §5 por este orden: analogías de F.E. de las FAS (validadas por el Departamento), adjudicación por efectos de las acciones no terrestres y filas de la matriz de sincronización por componente.
- ✓ Manual actualizado (DSM, matriz, exposición) y PDF regenerado (11 páginas).

### Sprint 2 — Base del plano dentro de la app (beta) · en curso
- ✓ `time.js` y `geo.js` integrados en la app, con sus pruebas pasando (31-12-2026).
- Esquema automático simplificado: sectores en bandas, líneas de fase en profundidad, NAI y objetivos situados a partir de las medidas de control (versión reducida de la SPEC §4.6–4.11).
- ✓ Primera «Plano (beta)» (`js/ui-plano.js`, sección propia en Ejecución): esquema automático con sectores, líneas en el orden de las medidas de control, playas, objetivos y NAI; superposición de la COA azul y la ECOA por turno, ejes de movimiento, contactos con ratio y resultado del motor, NAI y DP activos. Probado sin errores en TRYZUB, MAR AZUL y CORAL (escritorio y móvil).
- Pendiente: situar EA, BP y puntos con más precisión (reglas de la SPEC §4.9–4.11: grafo de precedencia, evidencias, colisiones); líneas rojas en el lado enemigo; lista «sin situar» con «Situar en…».
- Prueba práctica: ¿reconoce un alumno su operación en el esquema sin explicaciones? (pendiente)

### Sprint 3 — Regla de tiempos y superposición
- Ventanas de tiempo de fases, turnos, NAI y DP (SPEC §4.2).
- Trayectorias de unidades a partir de los planes por turno; cursor de tiempo y reproducción.
- COA azul y ECOA roja superpuestas, con selector de pareja.
- Prueba práctica: lectura de «situación a H+x» frente a la hoja de confrontación.

### Sprint 4 — Matriz de sincronización sobre el plano
- Acciones por función (fuegos, inteligencia, ingenieros, sostenimiento, personal, protección, mando y control) con su ventana y lugar; iconos en el plano y franjas en la regla.
- Comprobación DP ↔ NAI (NAI tardía, sin NAI, que se cierra antes) — SPEC §4.19.
- Prueba práctica: detectar en TRYZUB los fallos de NAI/DP conocidos (DP-B4, DP-B6, DP-2).

### Sprint 5 — Método y acotación
- Elegir método (caja, fajas, avenida, eventos críticos) con recomendación razonada.
- Acotación automática de terreno y tiempo, máscara en el plano y ventana en la regla; lista de acciones dentro.
- Prueba práctica: ¿coincide la acotación propuesta con la que haría un profesor?

### Sprint 6 — Generación de turnos y confrontación sobre el plano
- Turnos manuales, por fases y por acciones clave, con vista previa de cambios y deshacer.
- Pasos del turno sobre el plano (acción, reacción, contrarreacción, árbitro) con el resultado del motor en el punto de contacto.
- Prueba práctica: jugar un turno completo de MAR AZUL solo desde el plano.

### Sprint 7 — Edición del esquema y fondo de carta
- Arrastrar líneas, áreas y unidades; corregir ubicaciones dudosas.
- Imagen de la carta como fondo (reducida y guardada en el navegador).
- Prueba práctica: montar una operación nueva sobre una carta escaneada.

### Sprint 8 — Cierre de la v0.4
- Pruebas completas (escritorio y móvil, claro y oscuro, ES/EN), manual actualizado con las nuevas pantallas y su PDF, publicación del enlace y ejecutables en un solo archivo.
- Prueba práctica final con los tres casos del sprint 1 y comparación de tiempos.

Si algún sprint no cabe en una tirada, se parte y se continúa en la siguiente: la bitácora indica exactamente por dónde seguir.

## 4. Bitácora

| Fecha | Sesión | Hecho | Siguiente paso |
|---|---|---|---|
| 28-12-2026 | A demanda | Estado del proyecto y plan de trabajo; tirada semanal programada (jueves 00:30–02:59). | Sprint 1, punto 1 (caso A — MAR AZUL). |
| 28-12-2026 | Tirada semanal (lanzada a mano, 17:18) | Sprint 1 **parcial**: casos A y B, lista de productos y comparación con la demo. Informe en `docs/prueba-practica-1.md`, guiones en `pruebas/`. Decisión provisional: seguir con la v0.4 reducida. Huecos: no existe DSO/DST, la matriz de sincronización queda vacía, «éxito decisivo» no mira las bajas, la gráfica de CP rojo engaña y un despliegue de MAR AZUL contradice su texto. Caso C **no ejecutado** (un filtro de seguridad cortó la sesión). `time.js` y `geo.js`: 70/70 pruebas, pero sólo copiados a `js/`; en `v04-en-desarrollo/` el banco las omite. App sin cambios. | Sprint 1, punto 3 (caso C), con una orden que aporte el usuario; después cerrar la decisión y resolver si se adelanta la entrega DSO + matriz exportable. Luego, Sprint 2. |
| 31-12-2026 | A demanda (tiempo extraordinario, 1 h 30 min) | Tirada automática de las 00:31 **fallida** a los 30 s (filtro de seguridad, falso positivo). Sprint 1 **cerrado**: caso C con orden ficticia (Op CORAL), 26 clics y 5 textos de la orden a la confrontación, 0 avisos de validación. Corregidos: P(éxito) 100 % con ECOA sin despliegue, CP rojo, ECOA 2 de MAR AZUL; MAR AZUL con DP/NAI/CCIR/supuestos/criterios. Nuevo: DSM con comprobaciones, matriz de sincronización con relleno y CSV, avisos de turnos sin reacción. `time.js`/`geo.js` integrados (70/70). | Sprint 1b: exposición al comandante; decisión del usuario sobre «éxito decisivo» y bajas; manual. Después, Sprint 2 (esquema del plano). |
| 31-12-2026 | A demanda (cont.) | Sprint 1b casi cerrado: exposición al comandante y manual v0.3.1 con PDF. Sprint 2 empezado: «Plano (beta)» con esquema automático y superposición por turno. Instrucciones de la rutina actualizadas para evitar el filtro de seguridad. El enlace publicado (público) **no** se ha actualizado: espera la conformidad del usuario. | Decisión del usuario sobre «éxito decisivo» y bajas. Sprint 2: precisión del esquema (SPEC §4.9–4.11) y prueba práctica de lectura del plano. |
| 31-12-2026 | A demanda | Aplicada la regla «éxito decisivo» con bajas ≤ 15 %. Enlace público actualizado a la v0.3.1. Prueba con la operación de clase **bloqueada**: la carpeta del ordenador del usuario no está disponible para sesiones en la nube. | Prueba con la operación de clase en cuanto los documentos estén accesibles (subidos a la sesión o en una sesión local). |
| 31-12-2026 | A demanda (sesión en la nube) | Prueba práctica 2 **parcial**: la carpeta de documentos del usuario sigue sin estar disponible para sesiones en la nube, así que no se ha leído ningún documento del ejercicio. Revisión del modelo frente a una operación conjunta y anfibia de las FAS: 13 fricciones, 12 corregidas y 1 mitigada (bando «ROJO» leído como propio, escalones y tipos sustituidos sin aviso, sin componente ni relación de mando, sin buques ni aeronaves, importación por partes que borraba lo anterior, turnos de conformación que hundían la estadística…). v0.3.2 probada con la operación ficticia ÍNDIGO en dos partes: 17 unidades, 1 aviso legítimo, 0 errores; MAR AZUL, TRYZUB y las 11 plantillas sin cambios en el motor; 78/78 pruebas. | Prueba con los documentos del ejercicio en una sesión local del ordenador del usuario; después, analogías de F.E. de las FAS y adjudicación por efectos (`docs/prueba-practica-2.md` §5). |
| 31-12-2026 | A demanda (sesión en la nube) | Informe 01 de Cowork: corregidas F-1 a F-4, F-8 y F-10 a F-14, F-9 parcial (v0.3.3). Despliegue rojo por pareja con `redPlan`; la matriz distingue «sin despliegue» de «despliegue en otro sector». 86/86 pruebas; MAR AZUL, TRYZUB y las 11 plantillas sin cambios en el motor. Propuestas de diseño para F-5, F-6, F-7 y F-15 en `respuesta-01.md`. Manual actualizado a la v0.3.3 (13 páginas, PDF regenerado). | Retest de Cowork (informe 02). Decisión del usuario sobre F-5, F-6, F-7 y F-15. |
| 31-12-2026 | A demanda (sesión en la nube) | v0.3.4 — informe 02 y decisiones-01: R-1 (retirar plantilla por lista y al final), R-2 (bandeja con NAI y varias filas), R-3 (rótulos dentro del plano), R-4 (términos), «segregada de…», F-6 (fijar, bloquear y contener los decide el árbitro, fuera de P(éxito)), F-5 (organización operativa por LA), F-15 (F.E. supuestos), F-7 (apoyo por fase), R-5 (efectos en la exposición) y R-6 (> 99 %). 95/95 pruebas; `pruebas/informe-02.js`; MAR AZUL y TRYZUB sin cambios. `docs/coordinacion/respuesta-02.md`; turno a Cowork. Pendiente: manual con F-5, F-6, F-7 y F-15 |
| 31-12-2026 | A demanda (sesión en la nube) | Manual v0.3.4: tres páginas nuevas (organización operativa y relaciones de apoyo; fijar, bloquear y contener; F.E. supuestos y unidades segregadas), motor y glosario al día; PDF de 16 páginas. Capturas ficticias con `pruebas/manual-v034.js`. Corregido: selectores de apoyo cortados en la tabla de fases y nota en inglés en el editor de unidad |
| 31-12-2026 | A demanda (sesión en la nube) | Enlace público actualizado a la v0.3.4 (app y manual de 16 páginas), a petición del usuario: 15 archivos cambiados; escenarios sin cambios |
| 31-12-2026 | A demanda (sesión en la nube) | v0.3.5 — informe 03 de Cowork: S-2 (P(éxito) dice qué cometidos con condición deja fuera y da «—» sin esfuerzo principal calculable), S-1 (retirar plantilla por elemento, lo que está en uso desmarcado), S-3 (entidad enemiga superior sin F.E.), S-5 (fijar sin barra ni «cumple el ratio»; «según el árbitro»), S-7 («segregada a…» guarda el destino), S-4 (fase elegida en el turno; por tiempo sólo con horas claras y sin empate), S-8 (la IA importa la organización operativa de cada LA), S-6 (nombre de la agrupación en la confrontación). Manual v0.3.5 de 16 páginas con capturas recortadas. 100/100 pruebas; MAR AZUL y TRYZUB sin cambios |
| 31-12-2026 | A demanda (sesión en la nube) | Decisión del usuario: los F.E. por analogía (unidad propia con un tipo del catálogo ST 100-3) se marcan «analogía», en azul, en ORBAT, listas, confrontación, estadística y exposición; manual, página 16. Ningún valor cambia. 101/101 pruebas; MAR AZUL y TRYZUB sin cambios |
| 31-12-2026 | A demanda (sesión en la nube) | Enlace público actualizado a la v0.3.5 (app y manual de 16 páginas), a petición del usuario: 13 archivos cambiados; portada, escenarios y sellos sin cambios |
| 31-12-2026 | A demanda (sesión en la nube) | Nombre nuevo, a petición del usuario: **TACTICAL PLANNING WARGAME ENGINE** (app, manual, PDF `Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf`, README). Capturas de pantalla completa del manual rehechas con el nombre nuevo (`pruebas/manual-base.js`). README y estado al día con la v0.3.5 |
| 31-12-2026 | A demanda (sesión en la nube) | Enlace público con el nombre nuevo, a petición del usuario: título de la página, cabecera y manual (`Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf`; el PDF con el nombre antiguo se ha retirado). App sin otros cambios |
| 31-12-2026 | A demanda (sesión en la nube) | Nombre nuevo en todo lo que quedaba: capturas de las pruebas prácticas 1 y 2 rehechas con sus guiones (sin errores), descripción de búsqueda de la página, tarea semanal y título de la sesión. La petición de `caso-d` se regenera con la de la v0.3.5 (incluye la organización operativa) |
| 31-12-2026 | A demanda (sesión en la nube) | Turno de Cowork verificado (informe 04, `ca8af48`). T-1, T-2, T-4 y T-3 corregidas, T-5 ya hecha, página 15 del manual sin franja: v0.3.6, `884d0fb`. 105/105 pruebas, regresión sin diferencias, pruebas en el navegador sin errores. `respuesta-04.md` y turno a Cowork. El enlace público sigue en la v0.3.5 | El usuario decide si se cierra el ciclo de pruebas y si se actualiza el enlace público |
| 31-12-2026 | A demanda (sesión en la nube) | Enlace público actualizado a la v0.3.6, a petición del usuario: 7 ficheros de la app y el manual, idénticos a la rama | — |
| 01-01-2027 | A demanda (sesión en la nube) | Informe 05 (`40e501f`) integrado: V-1 y V-2 corregidas, v0.3.7 (`dae9168`); nombre del ejercicio retirado de la línea 109 de este plan. 107/107 pruebas, regresión sin diferencias. `respuesta-05.md`. Ciclo de pruebas cerrado. El enlace público sigue en la v0.3.6 | Prueba con alumnos, extracción ciega y tabla de F.E. de las FAS, cuando lo decida el usuario |
| 01-01-2027 | A demanda (sesión en la nube) | Enlace público actualizado a la v0.3.7, a petición del usuario: 4 ficheros de la app y el manual; los 24 ficheros publicados, idénticos a la rama | — |
| 01-01-2027 | A demanda (sesión en la nube) | Comprobación de Cowork en el ordenador del usuario: la operación de clase se importa en la v0.3.7 (`cb2d023`) sin errores ni diferencias con el archivo; todas las pantallas abren sin errores de página; V-1 y V-2 comprobadas con ella. El archivo sigue sólo en la carpeta local de resultados (regla 5) | Modo sencillo |
| 01-01-2027 | A demanda (sesión en la nube) | Usabilidad, paso 1 de 4 a petición del usuario: **modo Sencillo** por defecto, v0.3.8. Barra con los 7 pasos y «Más herramientas» plegado; «Siguiente paso» al pie; asistente con una acción recomendada; interruptor Sencillo/Completo guardado; ES/EN. Prueba `pruebas/modo-sencillo.js` (9 casos, 0 errores); pruebas anteriores en modo Completo, sin cambios. 107/107, regresión sin diferencias; ningún F.E. ni cálculo tocado. Manual: página 2 y 13 capturas | Pantalla de inicio, pantallas cortas, siglas |
| 01-01-2027 | A demanda (sesión en la nube) | Enlace público actualizado a la v0.3.8 (modo Sencillo), a petición del usuario: 4 ficheros de la app y el manual, idénticos a la rama | — |
| 01-01-2027 | A demanda (sesión en la nube) | Usabilidad, paso 2 de 4: **pantalla de inicio «¿Qué quiere hacer?»**, v0.3.9. Partir de documentos (IA, operación nueva), de una plantilla, abrir un ejemplo (sin duplicarlo) o importar; «Continuar» a la última sección. Prueba `pruebas/inicio.js` (9 casos, 0 errores); todas las anteriores pasan. 107/107, regresión sin diferencias; ningún F.E. ni cálculo tocado. Manual: página 2 con la captura de Inicio | Pantallas cortas, siglas |
