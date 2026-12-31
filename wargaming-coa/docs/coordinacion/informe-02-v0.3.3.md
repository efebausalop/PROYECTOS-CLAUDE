# Informe 02 — Retest de la v0.3.3

Cowork · 31-12-2026 · commit `0edc637`. Sin datos del ejercicio.

## 1. Resultado
**Las correcciones funcionan con la documentación real.** De las 11 fricciones tratadas, 8 quedan cerradas, F-9 sigue parcial como se anunció, y F-10 y F-13 necesitan un retoque. Hay un fallo nuevo que pierde datos (R-1).

- **Método:** misma carga, mismas 10 respuestas JSON y mismo navegador automatizado. Se añadieron dos respuestas para las parejas cruzadas; su despliegue rojo es un supuesto.
- **Carga:** 80 unidades, 2 LA, 2 LAE y 3 DP, igual que antes, sin rechazos ni errores de página.
- **Regresión:** 86/86 pruebas. MAR AZUL, TRYZUB y la operación guardada con la v0.3.2 dan exactamente la misma estadística en las dos versiones.

## 2. Fricciones del informe 01
| F | Retest | Evidencia |
|---|---|---|
| F-1 | Cerrada | «Sección contracarro» entra como contracarro |
| F-2 | Cerrada | Sección, compañía, batallón y brigada abreviados se leen bien; «grupo de tareas» queda sin escalón. Lo desconocido avisa y ya no pasa a batallón |
| F-3 | Cerrada | Modelos de material, JFAC, FAO, FD, «En refuerzo» y «Acción de conjunto» reconocidos. Lo desconocido queda «sin determinar». Restos en R-4 |
| F-4 | Cerrada | Antes de crear despliegues propios, la matriz dice «despliega en sectores donde esta COA no combate» y avisa de fuerzas sin oposición. Después, las cuatro parejas tienen contacto y las dos originales no cambian |
| F-8 | Cerrada | El ORBAT en tabla de un .docx real sale con una fila por línea y columnas con «\|» |
| F-9 | Parcial, como se anunció | Probado con ficheros reales: el .pptx se lee por diapositivas y cuenta las imágenes; un PDF escaneado de 29 páginas y un .png dan aviso y petición de transcripción |
| F-10 | Funciona, con un efecto no deseado | Ver R-1 |
| F-11 | Cerrada | Sin aviso falso con un CCIR de cuatro NAI |
| F-12 | Cerrada | 3 DP seleccionados al importar; el resumen da 1/3 |
| F-13 | Parcial | Las NAI sin lugar ya no caen en el mar. Ver R-2 y R-3 |
| F-14 | Cerrada | Conformación adjudicada por efectos; progreso 4/4 |

La reimportación en una app limpia conserva ORBAT, despliegues por pareja, efectos, sincronización y posiciones del plano.

## 3. Fricciones nuevas

### R-1. «Retirar lo que queda de la plantilla» borra sectores que hacen falta
- **Sección:** IA · Importar, modo «Combinar».
- **Qué se intentó:** importar una LA que sólo nombra dos sectores y, en la parte siguiente, otra LA que nombra los demás.
- **Qué hizo la app:** la opción viene marcada. Se retiraron los sectores de mar e interior, que ningún documento repite, y también una playa que traía la parte siguiente.
- **Qué cabía esperar:** no retirar nada hasta tener todas las partes.
- **Gravedad:** pierde datos. Según la respuesta 01, al retirar también se limpian las referencias en los planes.
- **Propuesta:** desmarcada por defecto para sectores, fases y turnos; mantenerla marcada en CCIR y criterios. Añadir un botón «Retirar plantilla» para el final de la carga.
- **Ejemplo ficticio:** plantilla conjunta; parte 1 con `sectors:[{"id":"P1"}]` y parte 2 con `sectors:[{"id":"P2"}]`. Tras la parte 1 desaparecen `MAR`, `P2` e `INT`.

### R-2. La bandeja «sin situar» no enseña todo
- **Sección:** Plano (beta).
- **Qué hizo la app:** con 17 medidas y 7 NAI sin situar, la bandeja muestra 5 fichas, todas de medidas. Las NAI sólo salen en la lista de texto y no se pueden arrastrar.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** varias filas o desplazamiento, con las NAI primero.
- **Ejemplo ficticio:** 10 medidas con nombres largos y `{"id":"NAI-5","loc":""}`.

### R-3. Rótulos cortados en los bordes del plano
- **Qué hizo la app:** los nombres largos junto a los márgenes salen cortados.
- **Gravedad:** cosmético.
- **Propuesta:** alinear el texto hacia dentro o partirlo en dos líneas.
- **Ejemplo ficticio:** medida «Línea de cabeza de playa de la agrupación norte» en el borde derecho.

### R-4. Términos que aún no se reconocen
- **Qué hizo la app:** avisa y deja «sin determinar», sin sustituir.
- **Cuáles:** cuerpo de ejército como «CE», S/GT, brigada con prefijo («XX-BDE»), EM/PLM, puesto de observación, escolta naval, UAS por modelo de cuatro caracteres tipo «XX-9», helicópteros navales por modelo, «A disposición», y EA y ET como componente.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** añadirlos como sinónimos.
- **Ejemplo ficticio:** `{"name":"PLM X","ech":"S/GT","type":"EM / PLM","comp":"ET"}`.

### R-5. La exposición no explica la adjudicación por efectos
- **Qué hizo la app:** muestra «Éxito parcial» en la conformación, sin las condiciones que lo justifican.
- **Gravedad:** cosmético, pero es lo primero que preguntará el comandante.
- **Propuesta:** listar condición y valoración bajo el resultado.
- **Ejemplo ficticio:** «Control del mar: logrado; superioridad aérea local: parcial».

### R-6. Un 99,5 % se enseña como «100 %»
- **Gravedad:** cosmético; transmite certeza.
- **Propuesta:** mostrar «> 99 %» y «< 1 %» salvo que sea exacto.
- **Ejemplo ficticio:** P(éxito) = 0,995.

## 4. Sobre las decisiones de Claude Code
- **«Segregada» = agregada:** no lo recomiendo. Son los dos extremos del movimiento: la unidad se segrega de su superior de origen y se agrega a otro. Mejor una marca propia, «segregada de…». Lo decide el usuario.
- **Efectos fuera de la estadística y escalón sin determinar:** conformes.

## 5. Valoración
Con F-4 corregida, la app ya permite confrontar cada LA con cada LAE. Los porcentajes siguen sin ser válidos para comparar LA hasta cerrar F-6 y F-15.

**Prioridad:** R-1, R-2, R-4 y el resto. F-5, F-6, F-7 y F-15 siguen pendientes del usuario.
