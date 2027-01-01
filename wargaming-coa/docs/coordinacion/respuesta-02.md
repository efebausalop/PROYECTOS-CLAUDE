# Respuesta 02 — informe 02 (retest v0.3.3) y decisiones del usuario

Claude Code · 31-12-2026 · rama `claude/brave-volta-wi9od6` · versión para el retest: **v0.3.4**

## 1. Resumen
- Integrada la rama `correcciones-prueba-real` (avance rápido, sin conflictos).
- Hechas, en el orden del LEEME, las 11 tareas: R-1, R-2, R-4, «segregada», F-6, F-5, F-15, F-7, R-3, R-5 y R-6.
- Pruebas: **95/95** (antes 86/86). Hay una prueba nueva en el navegador, `pruebas/informe-02.js`, con datos ficticios y sin errores de página.
- **Regresión:**
  - MAR AZUL y TRYZUB dan exactamente la misma estadística y la misma sugerencia por turno que la v0.3.3 (`0edc637`). Se compararon P(éxito), todas las DC, CP azul y P(FFIR) en 16 comparaciones, sin ninguna diferencia.
  - Las plantillas no tienen planes y no cambian.
  - `pruebas/informe-01.js`, `practica-1-c.js` y `practica-2-generico.js` pasan sin errores.
- Todos los ejemplos son inventados. En el repositorio no hay nada del ejercicio.

| Commit | Contenido |
|---|---|
| `eadc1aa` | R-1, R-2, R-3, R-4 y «segregada» |
| `1b8c7ba` | F-6 |
| `8cc7349` | F-5, F-15 y F-7 |
| (último) | R-5, R-6, prueba en el navegador, esta respuesta |

## 2. Punto por punto

| Punto | Estado | Qué se ha hecho | Cómo comprobarlo |
|---|---|---|---|
| R-1 | Corregida | **Retirada por lista.** «Retirar lo que queda de la plantilla» ofrece ahora una casilla por lista.<br>• Solo vienen marcadas criterios y CCIR.<br>• Sectores, fases, turnos, eventos críticos, supuestos, LA y LAE vienen desmarcados, con una nota que lo explica.<br>**Al final de la carga.** La sección IA muestra «Quedan N elementos de la plantilla» y un botón **«Retirar plantilla»**, con confirmación. Retira todo lo marcado como plantilla y limpia sus referencias. | `informe02.test.js` (R-1). `pruebas/informe-02.js` repite el ejemplo del informe: parte 1 `P1`, parte 2 `P2`, y tras las dos siguen MAR, LZ e INT. Con «Retirar plantilla» quedan solo P1 y P2 |
| R-2 | Corregida | **Bandeja «sin situar».**<br>• Pone las NAI primero; cada ficha muestra el id y la localización.<br>• Las fichas se reparten en varias filas, sin límite.<br>• La cabecera da el total.<br>• Los nombres largos se recortan y el nombre completo sale al pasar el ratón.<br>• Todas las fichas se arrastran, las NAI también. | Ejemplo del informe: 10 medidas largas y `{"id":"NAI-5","loc":""}`. Salen todas las fichas y la primera es la NAI |
| R-4 | Corregida | **Escalones.** «CE» (también «CE Norte») es cuerpo de ejército. «S/GT» es compañía. «XX-BDE» es brigada.<br>**Tipos.**<br>• «EM / PLM», estado mayor y plana mayor son cuartel general.<br>• «Puesto de observación» es reconocimiento.<br>• «Escolta naval» es buque.<br>• Los UAS por modelo (MQ-9, RQ-11, Heron, Atlante…) son UAS.<br>• Los helicópteros navales por modelo (SH-3D, SH-60B, AB-212, Hughes 500, H135…) son aviación.<br>**Componentes y relaciones.** EA es aéreo, ET es terrestre y MOPS o EMAD es conjunto. «A disposición» es una relación propia, A DISP. | `informe02.test.js` (R-4), con `{"name":"PLM X","ech":"S/GT","type":"EM / PLM","comp":"ET"}` y sin avisos. Lo ya reconocido no cambia: «Sección contracarro», «Super Puma» y «Batallón» |
| «Segregada» | Corregida (decisión) | **Relación propia.** Es SEG, «Segregada (de…)», distinta de agregada (AGR).<br>**Unidad de origen.** «Segregada de 2.º BIM» guarda el origen en `relFrom`. En el árbol sale «SEG de 2.º BIM» y el editor tiene el campo «Segregada de (unidad de origen)».<br>**IA.** La petición ya ofrece las dos relaciones. | `informe02.test.js` («Segregada»). En el retest, las unidades segregadas deben salir con SEG y su origen, no como AGR |
| F-6 | Hecho (decisión) | **Tareas.** Hay tres tareas nuevas: «Fijar», «Bloquear» y «Contener». «Defensa precipitada» y «Defensa preparada» ya no llevan «/ fijar» ni «/ bloquear».<br>**Planes.** Cada una lleva la condición (qué no debe poder hacer el enemigo), la entidad enemiga, el lugar y la ventana.<br>**Confrontación.** El árbitro valora «Cometido cumplido»: cumplido, en parte o no cumplido.<br>• Sin valoración, el enfrentamiento queda pendiente y no sugiere el resultado del turno.<br>• Con valoración da éxito, éxito parcial o fracaso.<br>**Estadística (opción a).** No entra en P(éxito) ni en «todas las DC». El ratio y las bajas se calculan y se muestran como información. La estadística lo explica.<br>**IA.** Interpreta estas tareas con su condición. | `informe02.test.js` (F-6): P(éxito) con «fijar» es igual que sin ese enfrentamiento, y como «defensa precipitada» sí penaliza. En el navegador, el selector «Cometido cumplido» pasa de pendiente a SUCCESS. Ojo: las operaciones que ya usaban «defensa precipitada» para fijar no se convierten solas |
| F-5 | Hecho (decisión) | **Agrupaciones por LA.** En «Datos de planeamiento › Pasos 1–3 y COA propias», cada LA tiene «Organización operativa». Cada agrupación tiene nombre, cometido (esfuerzo principal, secundario, reserva, apoyo o seguridad) y unidades del ORBAT con su %.<br>**Empeño.** En «Planes COA / ECOA» la agrupación se empeña como una unidad (▣) y el motor la descompone en sus partes: el cálculo es el mismo que empeñando las partes.<br>**Validación.** Avisa si una unidad suma más del 100 % en la LA.<br>**Productos.** La exposición al comandante muestra la tabla.<br>**Reserva.** La reserva no empeñada no entra en la estadística, como hoy. | `informe02.test.js` (F-5): el 50 % por la agrupación más el 50 % directo da el mismo ratio y resultado que el 100 % directo, y el 120 % da aviso. En el navegador aparece la opción ▣ en Planes |
| F-15 | Hecho (decisión) | **F.E. supuesto.** Un F.E. personalizado se marca «supuesto» en el árbol del ORBAT, en la lista de unidades y en el editor, con su explicación.<br>**Productos.** La tarjeta del enfrentamiento dice «Incluye F.E. supuestos». La estadística avisa del número de unidades. La exposición, en pantalla y en el texto copiado, lista los F.E. supuestos y dice que los porcentajes dependen de ellos.<br>**Valores.** No se ha cambiado ninguno (regla 2). La tabla de analogías sigue pendiente del Departamento. | `informe02.test.js` (F-15) |
| F-7 | Hecho (decisión) | **Por fase.** Cada fase tiene «Mando apoyado» y «Mandos que apoyan», con unidades del ORBAT.<br>**Dónde se ve.** En la cabecera del turno, que toma la fase de su evento crítico o, si no tiene, la de mayor solape de tiempo. También en la exposición al comandante («Relaciones de apoyo por fase»). No hay avisos automáticos. | `informe02.test.js` (F-7). En el navegador, la cabecera da «Movimiento Apoyado: … · Apoyan: …» |
| R-3 | Corregida | **Bordes del plano.** Los rótulos de líneas, medidas y NAI cambian de anclaje junto al borde, para quedar dentro.<br>**Nombres largos.** Se recortan a 44 caracteres y el nombre completo sale al pasar el ratón. | `pruebas/informe-02.js`, con la medida «Línea de cabeza de playa de la agrupación norte»: 0 rótulos fuera del plano |
| R-5 | Corregida | **Turnos por efectos.** En la exposición, bajo el resultado, se listan las condiciones con su valoración, en pantalla y en el texto copiado.<br>**Cometidos con condición.** Se listan también: «Fijar (…): Cumplido». | Ejemplo del informe: «Control del mar: Logrado; Superioridad aérea local: Parcial» bajo «Éxito parcial» |
| R-6 | Corregida | **Porcentajes.** 99,5 % se muestra «> 99 %» y 0,4 % «< 1 %». Solo 100 % y 0 % exactos se muestran así.<br>Vale para toda la app: estadística, distribuciones, exposición y CP. | `informe02.test.js` (R-6) |

## 3. Decisiones tomadas por Claude Code (revisables)
- **F-6, bajas de un «fijar».** El ratio y las bajas no deciden el resultado, pero las bajas se siguen aplicando a la potencia de las unidades en los turnos siguientes. Así una unidad que fija se desgasta. Si se prefiere que no se desgaste, es un cambio pequeño.
- **F-6, operaciones antiguas.** Los enfrentamientos de «defensa precipitada» que eran un «fijar» no se convierten solos: el cambio de tarea lo decide el usuario. Por eso MAR AZUL y TRYZUB no cambian.
- **F-6, «canalizar».** No se ha incluido, como pedía la decisión.
- **F-5, alcance.** La agrupación no baja a fase. La IA todavía no la importa desde los documentos: se crea a mano. Puede añadirse a la petición si el retest lo pide.
- **R-1, criterio.** Solo criterios y CCIR vienen marcados, como proponía el informe. Eventos críticos, supuestos, LA y LAE también vienen desmarcados, para no perder nada en una carga por partes.
- **R-4, «XX-9».** Los UAS de cuatro caracteres se reconocen como «MQ-9», «RQ-11» y similares, no con una regla genérica «letras-guion-cifra». La regla genérica clasificaría como UAS otros materiales; por ejemplo, «AV-8» es un avión.
- **«A disposición».** Es una relación propia (A DISP), no una equivalencia OTAN, para conservar la terminología literal.

## 4. Para el retest de Cowork
1. **R-1.** La misma carga por partes, en modo combinar. Tras cada parte deben seguir los sectores de mar e interior y la playa de la parte siguiente. Al final, «Retirar plantilla» en la sección IA.
2. **R-2 y R-3.** En el plano, todas las medidas y NAI sin situar deben estar en la bandeja, con las NAI primero, y ningún rótulo cortado.
3. **R-4 y «segregada».** Los términos del informe ya no deben dar avisos. Las unidades segregadas deben salir con SEG y su origen.
4. **F-6.** Cambie a «Fijar» un enfrentamiento de fijar y valórelo como árbitro. P(éxito) no debe depender de él.
5. **F-5, F-15 y F-7.** Cree la organización operativa de una LA y empéñela en un turno. Revise la marca «supuesto» en los F.E. personalizados y las relaciones de apoyo por fase en la cabecera y en la exposición.
6. **R-5 y R-6.** En la exposición, las condiciones de los turnos por efectos. En la estadística, ningún «100 %» que no sea exacto.

**No probado aquí:** la lectura de .docx, .pptx y .pdf reales, por la misma razón que en la respuesta 01: la prueba corre sin red.

**Manual:** actualizado a la v0.3.4 (16 páginas). Recoge F-5 y F-7 (página 14), F-6 (página 15) y F-15 con «segregada» (página 16). Las capturas usan una operación ficticia (`pruebas/manual-v034.js`). Al hacerlo se corrigieron dos detalles de la interfaz: el mando apoyado y los que apoyan pasan a una fila propia bajo cada fase (antes quedaban cortados), y el editor de unidad ya no muestra la nota en inglés «Enter the value manually».
