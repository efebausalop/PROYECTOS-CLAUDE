# Informe 03 — Retest de la v0.3.4

Cowork · 31-12-2026 · commit `117864c`. Sin datos del ejercicio.

## 1. Resultado
**Las 11 tareas funcionan con la documentación real.** Nada bloquea ni pierde datos en la carga por partes. Quedan ajustes, casi todos en cómo se presenta «fijar» y en la retirada final de la plantilla.

- **Método:** misma carga, mismas 12 respuestas JSON y mismo navegador automatizado que en el informe 02. Las agrupaciones, los cometidos de fijar y bloquear y los mandos apoyados se añadieron a mano, porque la petición a la IA no trae las primeras y las respuestas eran anteriores a los demás.
- **Carga:** 80 unidades, 2 LA, 2 LAE y 3 DP. Sin rechazos ni errores de página.
- **Regresión:** 95/95 pruebas. MAR AZUL, TRYZUB y la operación guardada con la v0.3.3 dan la misma estadística en las dos versiones.
- **Ficheros reales** (no probado por Claude Code): .docx, .pptx, .pdf con texto, .pdf escaneado y .png se comportan como se esperaba.

## 2. Comprobaciones del §4 de `respuesta-02.md`
| Punto | Retest | Evidencia |
|---|---|---|
| R-1 | Cerrada en la carga | Los sectores de mar e interior y la segunda playa siguen tras cada parte. Vienen marcados sólo CCIR y criterios. La retirada final necesita un ajuste (S-1) |
| R-2 | Cerrada | 24 fichas en la bandeja, con las 7 NAI primero |
| R-3 | Cerrada | 0 rótulos fuera del plano |
| R-4 | Cerrada | Todos los términos del informe 02 se reconocen |
| «Segregada» | Cerrada para «segregada de…» | Probada con datos ficticios: la carga real no trae unidades segregadas en la fuerza que combate. Ver S-7 |
| F-6 | Funciona | Pendiente hasta que decide el árbitro. P(éxito) es idéntica con cumplido, en parte y no cumplido. Ver S-2, S-3 y S-5 |
| F-5 | Funciona | 5 agrupaciones por LA. Empeñar agrupaciones o sus partes da el mismo ratio y resultado. Avisa si se pasa del 100 %. Ver S-6 |
| F-15 | Funciona | Marca en ORBAT, turno, estadística y exposición. Ver §4 |
| F-7 | Funciona si se vincula la fase | La exposición muestra la tabla. La cabecera del turno, sólo tras elegir la fase en el evento crítico. Ver S-4 |
| R-5 | Cerrada | La exposición lista cada condición y su valoración |
| R-6 | Cerrada | «> 99 %» donde antes decía «100 %». Los «100 %» que quedan son exactos en la simulación |
| Reimportación | Cerrada | Se conservan agrupaciones, condiciones, valoración del árbitro, mandos apoyados, despliegues por pareja y posiciones |

## 3. Fricciones nuevas

### S-1. «Retirar plantilla» es todo o nada y quita eventos críticos en uso
- **Sección:** IA · Alimentar planeamiento.
- **Qué hizo la app:** propone retirar juntos los sectores y los eventos críticos de la plantilla. Al confirmar, los turnos reales se quedan sin evento crítico, y se pierden los sectores de mar e interior aunque se quieran conservar.
- **Qué cabía esperar:** elegir por lista o por elemento y avisar de lo que está en uso.
- **Gravedad:** pierde datos si se confirma sin leer. Hay confirmación con el detalle.
- **Propuesta:** casillas por elemento, con lo que usa algún turno, plan o registro desmarcado y señalado «en uso».
- **Ejemplo ficticio:** turno `{"id":"t2","ce":"CE2"}` con CE2 de plantilla: tras retirar, `ce:""`.

### S-2. P(éxito) no dice cuánto deja fuera
- **Sección:** Análisis estadístico; Exposición.
- **Qué se intentó:** una LA cuyo cometido esencial es fijar. Su esfuerzo principal en dos de los tres turnos de combate pasa a ser un cometido con condición.
- **Qué hizo la app:** P(éxito) sigue en «> 99 %», también si el árbitro dice «no cumplido». «Todas las DC» sube de 96 % a 99 %. Es lo decidido (opción a), pero la celda no lo advierte: hay que leer el párrafo de arriba.
- **Gravedad:** puede llevar a una conclusión falsa.
- **Propuesta:** en la celda y en la exposición, «sin contar 2 cometidos con condición: 1 cumplido, 1 en parte». Si el esfuerzo principal queda fuera en todos los turnos, no dar porcentaje.
- **Ejemplo ficticio:** tres turnos; `fix` con `me:true` en el segundo y el tercero, valorados «NO».

### S-3. La entidad enemiga sólo puede ser una unidad con F.E.
- **Sección:** Planes COA / ECOA.
- **Qué se intentó:** fijar un batallón cargado como unidad superior, con el F.E. en sus compañías.
- **Qué hizo la app:** el desplegable sólo ofrece las compañías.
- **Qué cabía esperar:** se fija una entidad, no una de sus compañías.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** ofrecer todas las unidades rojas, en árbol. Revisar también `cond.ent` al importar con la IA.
- **Ejemplo ficticio:** `R1` batallón sin `frT`, con `R1a`, `R1b` y `R1c`.

### S-4. La fase de cada turno se deduce mal con tiempos de una orden real
- **Sección:** Confrontación, cabecera.
- **Qué hizo la app:** las fases de una directiva se definen por acontecimientos. Sólo se interpretan las que contienen «D», y todas dan el mismo intervalo. El turno de desembarco se asigna a la fase de conformación y los siguientes, a ninguna.
- **Gravedad:** obliga a rodeo; puede enseñar el mando apoyado equivocado.
- **Propuesta:** selector de fase en el propio turno. Si la fase no tiene un tiempo claro o hay empate, no deducirla.
- **Ejemplo ficticio:** fases «Recepción de la orden → D» y «D, hora H → objetivos alcanzados»; turno «H → H+2».

### S-5. «Fijar» se sigue presentando como un combate ganado
- **Sección:** Confrontación; Exposición.
- **Qué hizo la app:** bajo el cometido salen, en verde, «cumple el ratio mínimo de planeamiento» y una barra de «Éxito decisivo / Éxito». El resultado dice «Sugerido por el motor», aunque lo decide el árbitro, y la exposición lo repite en la columna «Motor».
- **Gravedad:** cosmético, pero contradice el mensaje del manual.
- **Propuesta:** en estos cometidos, ratio y bajas en gris y sin barra; «Según el árbitro» en lugar de «Motor».
- **Ejemplo ficticio:** cualquier enfrentamiento `task:"fix"` con contacto.

### S-6. El nombre de la agrupación se pierde en la confrontación
- **Qué hizo la app:** el turno lista las compañías y sus porcentajes, no «Agrupación Norte».
- **Gravedad:** obliga a rodeo: el alumno piensa en agrupaciones.
- **Propuesta:** «Agrupación Norte (Cía. X, Cía. Y 45 %)».
- **Ejemplo ficticio:** `units:[{"u":"g:G1","pct":100}]`.

### S-7. «Segregada a…» pierde el destino sin avisar
- **Qué hizo la app:** «Segregada de X» guarda el origen. «Segregada al Grupo Z», también habitual, queda como SEG sin origen ni destino y sin aviso.
- **Gravedad:** pierde datos.
- **Propuesta:** guardar el destino o, al menos, avisar.
- **Ejemplo ficticio:** `{"name":"Cía. X","rel":"Segregada al Grupo Z"}`.

### S-8. La organización operativa no llega desde los documentos
- **Qué se intentó:** cargar dos LA que traen su organización operativa.
- **Qué hizo la app:** hay que crearla a mano, como avisaba la respuesta 02.
- **Gravedad:** obliga a rodeo en cada LA.
- **Propuesta:** añadir `org` a cada elemento de `coas` en la petición, con unidades por id y porcentaje.
- **Ejemplo ficticio:** `{"id":"COA-1","org":[{"name":"Agrupación Norte","role":"me","parts":[{"u":"C1","pct":100}]}]}`.

## 4. Manual, páginas 14 a 16
- **Contenido:** correcto y claro. Coincide con lo que hace la app, salvo los matices de S-4 y S-5.
- **Capturas:** las de la página 14 y la mayor de la 16 dejan una franja en blanco a la derecha, y las dos de la página 14 se leen con dificultad. Recortarlas al contenido y ampliarlas.
- **Página 15:** la captura de la derecha enseña la barra «Éxito decisivo 48 %» en un «Fijar» (S-5).
- **Añadir:** en la página 14, cómo vincular la fase a mano (Preparación › evento crítico › fase).
- Sólo se han revisado estas tres páginas.

## 5. Para el usuario
- **F.E. por analogía:** la marca «supuesto» cubre sólo los personalizados, como se decidió. Las unidades españolas con un tipo del catálogo de EE. UU. no se marcan, aunque también son una analogía sin validar. ¿Se marcan como «analogía»?
- **Bajas de un «fijar»:** hoy desgastan a la unidad en los turnos siguientes. Cowork propone mantenerlo.

**Prioridad:** S-2, S-1, S-3, S-5, S-7, S-4, S-8, S-6 y el manual.
