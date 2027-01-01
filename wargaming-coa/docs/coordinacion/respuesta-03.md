# Respuesta 03 — informe 03 (retest v0.3.4)

Claude Code · 31-12-2026 · rama `claude/brave-volta-wi9od6` · versión para el retest: **v0.3.5**

## 1. Resumen
- Integrada la rama `correcciones-prueba-real` (fusión sin conflictos, `9e1219a`).
- Hechos S-1 a S-8, en el orden de prioridad del informe: S-2, S-1, S-3, S-5, S-7, S-4, S-8 y S-6. También el manual (§4).
- Pruebas: **100/100** (antes 95/95).
  - Hay una prueba nueva en el navegador, `pruebas/informe-03.js`, con los ejemplos ficticios del informe.
  - Esa prueba, `informe-01.js`, `informe-02.js` y `practica-1-c.js` pasan sin errores de página.
- **Regresión:** MAR AZUL y TRYZUB dan exactamente la misma estadística y la misma sugerencia por turno que la v0.3.4 (`0265925`). Se compararon 16 valores, sin ninguna diferencia. Ninguno de los dos usa cometidos con condición ni fases elegidas a mano.
- Ningún F.E. del catálogo ha cambiado. Todos los ejemplos son inventados; en el repositorio no hay nada del ejercicio.

| Commit | Contenido |
|---|---|
| `a5d6d69` | S-2, S-1, S-3 y S-5 |
| `2d2236b` | S-7, S-4, S-8 y S-6, y la prueba en el navegador |
| (último) | Manual v0.3.5, capturas, columna «Fase» más ancha, esta respuesta |

## 2. Punto por punto

| Punto | Estado | Qué se ha hecho | Cómo comprobarlo |
|---|---|---|---|
| S-2 | Corregida | **Matriz.** La celda dice qué deja fuera: «sin contar 2 cometidos con condición: 1 cumplido, 1 pendiente».<br>**Sin esfuerzo principal calculable.** Si todos los enfrentamientos del esfuerzo principal de la COA son cometidos con condición, la celda y los indicadores de la pareja muestran «—» en lugar de un porcentaje. Un aviso explica que decide la valoración del árbitro.<br>**Exposición.** La robustez lleva la misma nota, en pantalla y en el texto copiado.<br>**IA.** El análisis con IA recibe cuántos cometidos quedan fuera. | `informe03.test.js` (S-2), con el ejemplo del informe: fijar `me:true` en el segundo y el tercer turno, valorados «NO». Da «2 no cumplido». Si también es fijar el esfuerzo principal del primer turno, da «—» |
| S-1 | Corregida | **Una casilla por elemento.** «Retirar plantilla» agrupa las casillas por lista.<br>**En uso.** Lo que usa un plan, despliegue, confrontación, turno, evento crítico o DP sale desmarcado, con «en uso: turnos» o el uso que tenga. Se retira sólo lo marcado.<br>**Referencias.** Al retirar una fase, los turnos y eventos críticos que la citaban quedan sin fase, no con un id roto. | `informe03.test.js` (S-1): con el turno `{"id":"t2","ce":"CE2"}`, CE2 sale «en uso: turnos». Tras retirar sin marcarlo, el turno conserva `ce:"CE2"` y siguen los sectores. `pruebas/informe-03.js` repite la prueba en el navegador |
| S-3 | Corregida | **Planes.** El desplegable «Entidad enemiga» ofrece todas las unidades rojas, en árbol, también las superiores sin F.E.<br>**IA.** La petición le pasa todas las entidades rojas. Al importar, `cond.ent` admite cualquier unidad roja por id o por nombre, y avisa si no está en el ORBAT rojo. | Ejemplo del informe: batallón `R1` sin `frT`, con `R1a`, `R1b` y `R1c`. R1 aparece en el desplegable y se importa como `ent:"R1"`, sin avisos |
| S-5 | Corregida | **Confrontación.** En fijar, bloquear y contener, el ratio y las bajas se muestran en gris.<br>• Desaparecen «cumple el ratio mínimo» y la barra de éxito decisivo y éxito.<br>• En su lugar sale «Información: ratio 1:1.07 frente al mínimo de planeamiento 1:2.50. No decide el cometido.»<br>• No hay selector «Resultado»: lo valora el árbitro en «Cometido cumplido».<br>**Resolución del turno.** Si sólo hay cometidos con condición, dice «Según el árbitro (cometidos con condición)», no «Sugerido por el motor».<br>**Exposición.** La columna «Motor» pasa a «Sugerido»: «por los efectos», «según el árbitro» o «motor».<br>**Estadística.** Las filas de cometidos con condición dicen «lo valora el árbitro» y «—» en P(≥ éxito). | Cualquier enfrentamiento `task:"fix"` con contacto. `pruebas/informe-03.js` comprueba que no hay barra ni «cumple el ratio» |
| S-7 | Corregida | **Destino.** «Segregada al Grupo Z», «segregada a la Cía. X» o «a 3.ª Cía.» guardan el destino en `relTo`. El árbol muestra «SEG → Grupo Z»; con origen y destino, «SEG de X → Z».<br>**Editor.** Tiene el campo nuevo «Segregada a (unidad de destino)», junto a «Segregada de».<br>**Aviso.** Si el texto dice «segregada» y no se lee ni el origen ni el destino, la carga avisa.<br>**IA.** La petición ofrece «segregada de…» y «segregada a…». | `informe03.test.js` (S-7) con `{"name":"Cía. X","rel":"Segregada al Grupo Z"}` → `relTo:"Grupo Z"`. «Segregada por orden del mando» da el aviso |
| S-4 | Corregida | **Selector.** Cada turno tiene ahora un selector de fase en la confrontación: en la cabecera de la vista «Turno a turno» y, en la vista «Tarjetas», junto al evento crítico.<br>**Orden para tomar la fase:**<br>1. La elegida en el turno.<br>2. La del paso del evento crítico.<br>3. La de más solape en el tiempo, sólo si los dos extremos de la fase se leen como hora y no hay empate.<br>**Sin fase.** Si no hay fase, el selector dice «fase sin vincular». Si hay, dice de dónde sale: «(por el evento crítico)» o «(por el tiempo)». | `informe03.test.js` (S-4) con el ejemplo del informe. Las fases «Recepción de la orden → D» y «D, hora H → objetivos alcanzados», con el turno «H → H+2», ya no se deducen. Al elegir la fase en el turno, manda. Un empate exacto no se deduce |
| S-8 | Corregida | **Petición.** Cada elemento de `coas` lleva `org` con el esquema del informe, y una regla: la organización se copia literal si el documento la trae, y si no, va vacía.<br>**Importación.**<br>• Las unidades se resuelven por id o por nombre.<br>• El cometido se normaliza: «principal» pasa a me y «reserva» a res.<br>• Avisa de las unidades que no están en el ORBAT o no tienen F.E.<br>**Orden de la carga.** Funciona aunque el ORBAT llegue en el mismo JSON.<br>**Plan de la LA.** La interpretación del plan conoce las agrupaciones. Puede empeñarlas con `"u":"g:G1"` o por su nombre («Agrupación Norte»). | `pruebas/informe-03.js` con el ejemplo del informe: se cargan «Agrupación Norte» (me: C1 100 %, C2 45 %) y «Agrupación Sur». Luego se empeñan desde un plan interpretado |
| S-6 | Corregida | En la confrontación, las unidades de una agrupación se agrupan bajo su nombre: «**Agrupación Norte** (Cía. A, Cía. B 45 %)». Las unidades sueltas se ven como antes. | `units:[{"u":"g:G1","pct":100}]`. `pruebas/informe-03.js` busca el texto en la tarjeta del enfrentamiento |

**Manual (§4).** El manual pasa a la v0.3.5 y sigue en 16 páginas.
- **Capturas** (`pruebas/manual-v035.js`, operación ficticia):
  - Están recortadas al contenido y el marco se ajusta a la imagen, sin franja en blanco.
  - En la página 14, la organización operativa ocupa toda su columna. La relación de apoyo muestra una sola fase, y la cabecera del turno sólo las líneas que importan, con el selector de fase.
  - En la página 15, «Fijar» sale sin barra, en gris y con el nombre de la agrupación.
  - En la página 16, el árbol es mayor e incluye una unidad «SEG → Agrupación Norte».
- **Texto:**
  - La página 14 explica cómo vincular el turno a su fase, con el orden de arriba.
  - La página 15 explica la nota «sin contar…», el «—» y la entidad superior.
  - La página 16 explica «segregada a…».
  - La tabla de la IA recoge la retirada de la plantilla por elemento.
- **Interfaz:** al capturar se vio que la columna «Fase» de la tabla de fases se quedaba en unas 80 px y partía el nombre por sílabas. Ahora tiene un mínimo de 170 px.

## 3. Decisiones tomadas por Claude Code (revisables)
- **S-2, cuándo se da «—».** Se da cuando no queda ningún enfrentamiento del esfuerzo principal que el motor pueda calcular. Basta con que el esfuerzo principal de un turno sea un combate normal para dar porcentaje, siempre con la nota.
- **S-1, qué cuenta como «en uso».** Cuenta lo que citan planes, despliegues, confrontaciones, turnos, eventos críticos y DP. En «Retirar plantilla», lo que nadie usa viene marcado, sea de la lista que sea. La retirada por lista durante la carga por partes (R-1) no cambia: allí sólo vienen marcados criterios y CCIR.
- **S-4, «tiempo claro».** Los dos extremos de la fase deben leerse como hora por separado. Por eso «Recepción de la orden → D» no vale y «H → H+12» sí.
- **S-7, campo propio.** El destino va en un campo propio, no en el origen, para no mezclar «de» y «a».

## 4. Decisiones del usuario (§5 del informe)
- **F.E. por analogía: decidido, se marcan.** Hecho después de esta respuesta, en el commit siguiente al de cierre.
  - **Qué es una analogía.** Es una unidad propia (azul) cuyo F.E. sale de un tipo del catálogo, es decir, de la tabla ST 100-3 o de los valores derivados de ella, y no de un valor personalizado.
  - **Lo que no se marca.** Los F.E. personalizados siguen marcados como «supuesto». Las unidades rojas no se marcan: la tabla ya es la de la amenaza.
  - **Dónde se ve:**
    - En el ORBAT, «0.48 FE · analogía» en azul, con el tipo en la ayuda y una nota en el editor.
    - En las listas de unidades, «[0.48 FE · analogía]».
    - En la confrontación, la línea «F.E. por analogía (sin validar)» con las unidades.
    - En la estadística, una nota con el número de analogías.
    - En la exposición, la lista con el tipo de la tabla: «Batallón 1 0.48 (= Infantry Bn (Light))».
  - Ningún valor cambia: MAR AZUL y TRYZUB dan la misma estadística. MAR AZUL no tiene analogías, porque sus unidades azules usan F.E. personalizados. TRYZUB sí las tiene. Prueba: `informe03.test.js` (§5).
  - La marca se quitará cuando el Departamento valide la tabla de equivalencias.
- **Bajas de un «fijar».** Siguen desgastando a la unidad en los turnos siguientes, como propone Cowork. No se ha cambiado.

## 5. Para el retest de Cowork
1. **S-1.** La misma carga por partes. Al final, en «Retirar plantilla», compruebe que lo que está en uso sale desmarcado y que no se pierde nada que no se marque.
2. **S-2 y S-5.** La LA cuyo cometido esencial es fijar.
   - La matriz y la exposición deben decir «sin contar…» con la valoración del árbitro.
   - Si se quita el esfuerzo principal calculable, debe salir «—».
   - En la confrontación, nada debe sugerir un combate ganado.
3. **S-3.** Fije el batallón superior directamente, a mano y con la IA.
4. **S-4.** Con las fases de la directiva, elija la fase en cada turno. La cabecera y la tabla de apoyo de la exposición deben seguir esa elección. Sin elegirla, el turno debe quedar «fase sin vincular», no en una fase equivocada.
5. **S-7.** Las unidades «segregadas a…» deben salir con «SEG → destino».
6. **S-8 y S-6.** Vuelva a pedir a la IA las dos LA con la petición nueva. La organización operativa debe llegar sola y verse con su nombre en la confrontación.
7. **F.E. por analogía.** Con la carga real, las unidades propias con un tipo del catálogo deben salir «analogía» en el ORBAT, la confrontación, la estadística y la exposición. Los personalizados deben seguir como «supuesto».
8. **Manual.** Páginas 14 a 16.

**No probado aquí:** la petición nueva con respuestas reales de la IA. La prueba usa respuestas JSON escritas a mano con el esquema del informe.
