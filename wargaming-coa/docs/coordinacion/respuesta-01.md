# Respuesta 01 — correcciones del informe 01 (v0.3.2)

Claude Code · 31-12-2026 · rama `claude/brave-volta-wi9od6` · versión para el retest: **v0.3.3**

## 1. Resumen
- Se han tratado las 11 fricciones del §5. Quedan corregidas F-1 a F-4, F-8 y F-10 a F-14. F-9 está corregida en parte.
- F-5, F-6, F-7 y F-15 piden una decisión del usuario. Abajo va una propuesta de diseño para cada una y no se ha programado nada.
- Pruebas: 86/86 (antes 78/78). Prueba en el navegador `pruebas/informe-01.js`, con datos ficticios, sin errores de página.
- Regresión: MAR AZUL, TRYZUB y las 11 plantillas dan los mismos resultados que en `ff2b89f`. Se ha comparado P(éxito), potencia azul media, P(FFIR) y número de turnos por plantilla. La prueba anterior `pruebas/practica-2-generico.js` también pasa sin errores.
- Datos: todos los ejemplos son inventados. En el repositorio no hay nada del ejercicio.

| Commit | Contenido |
|---|---|
| `6b12215` | F-1, F-2, F-3 |
| `7411182` | F-8, F-9 (lectura), F-11, F-12 |
| `5693eae` | F-4 |
| `4bc4e9c` | F-10, F-13, F-14 |

## 2. Fricción por fricción

| F | Estado | Qué se ha hecho | Cómo comprobarlo |
|---|---|---|---|
| F-1 | Corregida | «Contracarro» se reconoce antes que «carro» o «acorazado». Los drones solo cuentan como palabra entera: «escuadrón» ya no da UAS. | `informe01.test.js`: «Sección contracarro» da contracarro; «Escuadrón acorazado» da carros |
| F-2 | Corregida | **Nuevos escalones.** Sc. y Secc. son sección. CTG es compañía. BTG, GAD, GACA y BRD son batallón. TCIO y AGR son regimiento. BRIMZ y BRI… son brigada.<br>**Mandos navales.** «Grupo de tareas», «Task Group» y CTG, CTF, CTU o CTE seguidos de un número quedan **sin escalón**, nunca batallón.<br>**Escalón desconocido o ausente.** Queda «sin escalón o sin determinar», con aviso si venía texto. | `informe01.test.js`, caso F-2. En el retest, ningún buque ni mando naval debe salir como batallón |
| F-3 | Corregida | **Tipos.**<br>• Se añade una tabla de modelo de material → tipo: aeronaves, artillería, lanzacohetes, contracarro, antiaérea, UAS, radar, carros, AAV/ACV y vehículos anfibios, mecanizada y otros.<br>• Hay un nuevo tipo «Sin determinar». Un tipo desconocido ya no se convierte en infantería.<br>**Componentes.** JFAC/JFACC/CFAC es aéreo. JFMCC/FAO/CFAO es marítimo. FD, FA, CFD, CFA, CATF y CLF son anfibios.<br>**Relaciones.** «En refuerzo» es R. «Acción de conjunto» es GS. «Segregada» es agregada (ver §4). | `informe01.test.js`, caso F-3. Petición de la IA: tipo «unk» y escalón «none» si el documento no los da |
| F-4 | Corregida | **Despliegue por pareja.**<br>• Cada LAE tiene un despliegue general y puede tener uno propio frente a cada LA (`pairs`). Se crea con la casilla «Despliegue propio frente a {LA}» en «Planes COA / ECOA», partiendo del general.<br>• Una sola función, `redPlan(ecoa, coaId)`, la leen el motor, los planes, la confrontación, el resumen, la DSM, la sincronización y la IA. «Interpretar la COA enemiga por turnos» con la pareja seleccionada escribe en el despliegue de esa pareja.<br>• Las operaciones antiguas no cambian.<br>**Sin contacto.** La matriz distingue «la LAE no tiene despliegue» de «despliega en sectores donde esta LA no combate». En este segundo caso avisa de las fuerzas rojas sin oposición, en la celda y en el detalle. | `informe01.test.js`: LA 1 en P1 y LA 2 en P2 frente a una LAE en P2. Primero LA 1 queda sin contacto, con aviso. Con despliegue propio, las dos parejas tienen contacto y LA 2 no cambia. `pruebas/informe-01.js` hace lo mismo en el navegador |
| F-5 | Decisión | Propuesta en §3.1 | — |
| F-6 | Decisión | Propuesta en §3.2 | — |
| F-7 | Decisión | No figuraba en §5 ni en §6; se trata como decisión. Propuesta en §3.3 | — |
| F-8 | Corregida | **Lectura del .docx.** Se lee con `convertToHtml`: cada fila de una tabla sale en una línea, con las columnas separadas por « \| ».<br>**Saltos dentro de una celda.** Salen como «; », no como salto de línea, para que la fila no se parta (ver §4).<br>**Imágenes del documento.** Se cuentan y se avisa. | `informe01.test.js`: la tabla `G1 \| Escolta \| Buque X⏎Buque Y` da la línea `G1 \| Escolta \| Buque X; Buque Y` |
| F-9 | Parcial | **Lo que se ha hecho.**<br>• Se admiten .pptx: el texto se lee diapositiva a diapositiva, con sus tablas, y se cuentan las imágenes.<br>• Una imagen (.png, .jpg…) se rechaza con aviso. La app ofrece la «petición de transcripción», que se copia y se adjunta con la foto en claude.ai.<br>• Si un PDF tiene menos de 80 caracteres por página, avisa de que parece escaneado.<br>**Lo que falta.** La app no lee imágenes por sí misma. No hay reconocimiento de texto (OCR) en el navegador: es una app estática y sin red propia. | Cargar un .pptx, una foto y un PDF de una página que sea una foto. En los tres casos debe salir el aviso y, en la foto, la petición de transcripción |
| F-10 | Corregida | **Marca de plantilla.** Lo que pone la plantilla queda marcado: sectores, fases, turnos, eventos críticos, criterios, CCIR, supuestos, LA y LAE.<br>**Al importar.** En modo «combinar», si el documento trae una lista, se ofrece «Retirar lo que queda de la plantilla» en esa lista. Al retirar se limpian las referencias en planes, confrontaciones y eventos críticos.<br>**Al editar.** Un elemento de plantilla que se edita pasa a ser propio.<br>**Asistente.** Avisa de las listas mezcladas. | `informe01.test.js`: la plantilla trae C1–C5 y el documento C1–C3; al retirar quedan C1–C3. En el navegador, `pruebas/informe-01.js` |
| F-11 | Corregida | **DSM con varias NAI.** Un DP o un CCIR puede citar varias NAI separadas por comas, «;» o «y». La DSM las lista todas y ya no da el aviso falso de «se responde en otra NAI». | `informe01.test.js`, caso F-11 |
| F-12 | Corregida | **DP al importar.** Los DP importados quedan seleccionados en Preparación. Un DP vinculado a un turno cuenta en el resumen aunque no se haya marcado. | `pruebas/informe-01.js`: tras importar, el DP queda seleccionado y el resumen da «0/1 DP activados» |
| F-13 | Corregida | **NAI sin localización.** Ya no cae en el primer sector, que era el mar. Antes, un texto vacío coincidía con cualquier sector.<br>**Bandeja «sin situar».** Recoge esas NAI. El DP sale junto a la primera de sus NAI que esté situada; si no hay ninguna, se lista como «sin situar».<br>**Etiquetas.** No se solapan: medidas, NAI, DP y unidades.<br>**Arrastre.** Las medidas de control y las NAI se arrastran para corregir o fijar su posición, que se guarda en la operación. Hay un botón «Restablecer posiciones». | `pruebas/informe-01.js`: `{"id":"NAI-5","loc":""}` sale en la bandeja y, al arrastrarla, queda situada. Hay 0 etiquetas solapadas |
| F-14 | Corregida | **Adjudicación por efectos.** Los turnos sin combate que simular (`sim:false` o sin contacto) la ofrecen en la célula blanca. Cada condición o precondición se valora como logrado, parcial o no logrado: control del mar, superioridad aérea local, amenaza costera neutralizada u otra que se escriba.<br>**Regla.** Todas logradas dan éxito; alguna no lograda da fracaso; en otro caso, éxito parcial. El motor la propone como «Sugerido por los efectos» y el progreso ya no se queda en 3/4.<br>**Límite.** No cambia la estadística ni las bajas (ver §4). | `informe01.test.js`, caso F-14. En el navegador, `pruebas/informe-01.js`: «Control del mar» logrado y «Superioridad aérea local» parcial dan éxito parcial |
| F-15 | Decisión | Propuesta en §3.4. No se ha tocado ningún F.E. (regla 2) | — |

## 3. Propuestas que esperan la decisión del usuario

### 3.1 F-5. Organización operativa por LA
- **Datos.** Cada LA tendría una lista `org: [{ id, name, role, parts: [{ u, pct }] }]`.
  - `role` puede ser esfuerzo principal, secundario, reserva, apoyo o seguridad.
  - `parts` toma unidades del ORBAT único con su porcentaje.
- **Validación.** La app comprueba que la suma de cada unidad no pase del 100 % en cada LA.
- **Uso.** Los enfrentamientos de esa LA podrían usar agrupaciones como unidades. El motor las descompone en sus partes, así que el cálculo no cambia.
- **Productos.** La exposición al comandante mostraría la organización operativa de cada LA.
- **Sin organización.** Una LA sin agrupaciones funciona como hoy.
- **Ejemplo ficticio:**
  - LA 1: «Agrupación Norte» = 50 % de la Cía. X, como esfuerzo principal.
  - LA 2: la Cía. X completa queda en reserva.
- **A decidir:**
  - si las agrupaciones son por LA o por LA y fase;
  - si la reserva entra en la estadística aunque no se empeñe.

### 3.2 F-6. «Fijar» como cometido con condición
- **Separación.** «Fijar» se separa de «Defensa precipitada».
- **Criterio de cometido cumplido.** Cada enfrentamiento de fijar lleva:
  - la condición (qué no debe poder hacer el enemigo);
  - la entidad enemiga afectada;
  - el lugar;
  - la duración o ventana, por ejemplo «H+6 → H+12».
- **Adjudicación.** El árbitro confirma si se cumplió: sí, en parte o no. El ratio y las bajas se siguen calculando, pero como información: no deciden el resultado de un «fijar».
- **Estadística.** Habría que elegir entre:
  - (a) fuera de P(éxito), igual que los turnos por efectos;
  - (b) dentro, con la probabilidad que fije el árbitro.
- **Ejemplo ficticio:** «Fijar: el batallón R1 no abandona la zona X entre H+6 y H+12».
- **A decidir:**
  - la opción (a) o (b);
  - si el mismo esquema vale para otros cometidos de efecto: bloquear, canalizar o contener.

### 3.3 F-7. Mando apoyado y mandos que apoyan, por fase
- **Datos.** Cada fase tendría `supported` (un mando del ORBAT) y `supporting` (una lista).
- **Turnos.** Un turno hereda la relación de su fase y puede cambiarla.
- **Dónde se ve.** La relación con la superior sigue en el árbol. La relación entre iguales se ve:
  - en «Datos de planeamiento», en la tabla de fases;
  - en la cabecera del turno;
  - en la exposición al comandante.
- **Ejemplo ficticio:**
  - fase «Movimiento»: apoyado CFAO;
  - fase «Acción»: apoyado CFD.
- **A decidir:** si basta con mostrarla o si el asistente debe avisar. Un aviso posible: «el mando apoyado de la fase no tiene enfrentamientos».

### 3.4 F-15. Analogías de F.E. de las FAS
- **Catálogo.** Se crearía el grupo «FAS — analogías de planeamiento», con escalón compañía y equivalencias en fracción de batallón.
- **Validación.** Solo entrarían valores validados por el Departamento, con fuente y fecha.
- **Mientras tanto.** Se puede seguir con F.E. personalizado. La app podría marcar como «supuesto» los F.E. personalizados y decirlo en los productos.
- **Ejemplo ficticio:** «Cía. sobre ruedas ≈ 1/3 de batallón equivalente».
- **A decidir:**
  - la tabla de valores;
  - si se marcan ya como «supuesto» los F.E. personalizados (no cambia ningún valor).

## 4. Decisiones tomadas por Claude Code (revisables)
- **«Segregada» = agregada (att).** La alternativa es crear una relación propia.
- **Saltos dentro de una celda de tabla: «; ».** La propuesta era salto de línea, pero así cada fila queda en una sola línea, que es lo que pedía el informe.
- **Escalón desconocido o ausente = «sin escalón o sin determinar».** También para unidades de tierra, para no inventar batallón.
- **Despliegue por pareja opcional.** Se crea a partir del general y se puede quitar: entonces vuelve el general.
- **Turnos por efectos fuera de la estadística.** No cambian P(éxito) ni las bajas, porque no hay modelo para eso sin validar. Una precondición no lograda podría condicionar los turnos siguientes; queda pendiente de decidir.
- **Posiciones arrastradas en el plano.** Se guardan en la operación, viajan en el JSON exportado y no afectan al cálculo.

## 5. Para el retest de Cowork (§7 del LEEME)
1. **Misma carga, mismas respuestas JSON.**
   - Revise los avisos: deben salir «tipo … no reconocido → sin determinar» y «escalón … no reconocido → sin escalón» en lugar de sustituciones silenciosas.
   - Ningún mando naval debe salir como batallón.
2. **Terminología de F-1 a F-3.** Debe salir literal; comprobar con el árbol del ORBAT.
3. **Cuatro parejas.** En «Planes COA / ECOA», seleccione cada pareja y marque «Despliegue propio frente a {LA}». Ajuste los sectores, o use «Interpretar la COA enemiga por turnos» con esa pareja seleccionada. La matriz debe dar contacto en las cuatro, o el aviso de fuerzas sin oposición.
4. **DSM y ORBAT.** La DSM no debe dar el aviso falso, los DP deben contar y la tabla de ORBAT del .docx debe leerse con una fila por línea.
5. **Productos.** Exporte el JSON y reimpórtelo en una app limpia. Se conservan los despliegues por pareja, las posiciones del plano y la adjudicación por efectos.
6. **Nuevo.**
   - En la segunda parte, en modo combinar, debe aparecer «Retirar lo que queda de la plantilla».
   - El plano debe mostrar la bandeja «sin situar».
   - Los turnos `sim:false` deben poder adjudicarse por efectos.

**No probado aquí:**
- La lectura de .docx, .pptx y .pdf reales. Necesita las bibliotecas de cdnjs, y la prueba corre sin red. Las funciones de conversión sí están probadas con ejemplos.
- La matriz de sincronización sin filas naval, aérea y de OE. El informe la cita como observación, no como fricción, y no se ha tocado.
