# Prueba práctica 2 — ¿Admite la app cualquier operación de las FAS? (Sprint 1b)

31-12-2026 · **Informe parcial.** La prueba con la documentación real del ejercicio está **pendiente**: la sesión corrió en la nube y la carpeta del ordenador del usuario no estaba disponible para sesiones en la nube. Este informe recoge lo que sí se hizo: una revisión del modelo de datos, de la interfaz y de la petición a la IA frente a lo que exige una operación conjunta o anfibia de las FAS, las correcciones resultantes y una prueba completa del flujo real con una operación **ficticia** redactada para la ocasión. No contiene datos del ejercicio.

## 1. Qué se probó y cómo
- **Flujo real del usuario**, con Playwright y en modo manual: plantilla de nueva operación → «IA · Alimentar planeamiento» → «Importar un documento» → copiar la petición → pegar la respuesta JSON → «Interpretar» la LAE 1 y la LA 1 → confrontar los turnos aceptando el motor → registros, resumen, plano, exposición al comandante y estadística.
- **Operación ficticia ÍNDIGO** (`pruebas/caso-d/`): una fuerza anfibia con grupo naval, fragata, guerra de minas, unidad aérea embarcada, operaciones especiales y fuerza de desembarco (dos batallones, carros, vehículos anfibios y artillería en apoyo directo) frente a un batallón de defensa de costa, una reserva mecanizada y una batería antibuque. Las respuestas usan a propósito la terminología española de una orden de las FAS: «ROJO», «Enemigo», «Sección», «Grupo», «Cía», «buque», «Fragata», «Infantería de Marina», «OPCON», «TACON», «Apoyo directo», «más probable», «Más peligrosa», «Sostenible con riesgo», «caja», «evento crítico», «AZUL», «NPI», «Destruir».
- **Importación por partes:** la orden (fuerzas propias) y, después, un anexo de inteligencia (ORBAT enemigo, LAE y registros) en modo «combinar».
- **Regresión:** MAR AZUL, TRYZUB y las 11 plantillas recorren todas las secciones sin errores, y el motor da **exactamente** los mismos resultados que antes de los cambios. El caso C de la prueba 1 (Op CORAL) se carga igual: 17 apartados y 0 avisos.

Cautela: las respuestas JSON las redactó Claude en esta misma prueba. La prueba mide si el modelo de datos y la validación aceptan la terminología y la organización de una operación de las FAS. No mide cómo extrae una IA los datos de una orden real.

## 2. Qué no encajaba
| Área | Qué pasaba antes | Gravedad | Estado |
|---|---|---|---|
| Bando | La importación con IA sólo reconocía `R`: «ROJO», «RED» o «Enemigo» se convertían **en silencio en fuerzas propias** | Grave | Corregido |
| Escalones | Un escalón desconocido pasaba a batallón sin aviso. En el pegado de tablas, «Grupo» se leía como regimiento y «escuadra» como pelotón. «Sección» en español (●●●) podía confundirse con la *section* OTAN (●●). No había escalón para buques ni aeronaves | Media | Corregido |
| Tipos de unidad | Sólo había tipos terrestres. Buques, submarinos, guerra de minas, aeronaves, helicópteros, operaciones especiales, defensa de costa, CIMIC, operaciones de información, ciberdefensa e intervención en emergencias pasaban a «infantería» sin aviso. Los marcos APP-6 eran sólo terrestres | Grave | Corregido |
| Operación conjunta | No existían ni el **componente** (conjunto, marítimo, terrestre, aéreo, anfibio, operaciones especiales, ciberespacio, logístico) ni la **relación de mando o de apoyo** con la superior (OPCOM, OPCON, TACOM, TACON, ADCON, agregada, DS, GS, R, GSR, en apoyo) | Grave | Corregido |
| Jerarquía | Una superior citada por su nombre, y no por su id, se perdía y la unidad subía al nivel superior | Media | Corregido |
| F.E. | Un tipo fuera de catálogo dejaba la unidad **sin F.E.** aunque la IA diera el valor, y la unidad no combatía. «MARFOR Infantry Bn» (el nombre del grupo delante) no se reconocía | Media | Corregido |
| Terminología en pantalla | Con la interfaz en español, tipos, escalones y estados de las estimaciones salían en inglés | Leve | Corregido |
| Enumeraciones | «Más probable» y «más peligrosa», «sostenible con riesgo», «caja», «faja», «evento crítico», «AZUL» y «ROJO» en los DP, «NPI» en los CCIR y «Destruir» en los HPT se sustituían en silencio por el primer valor | Media | Corregido, con aviso cuando no se reconoce |
| Petición a la IA | Se presentaba como «planeamiento táctico terrestre», sin pautas para unidades de otros componentes ni equivalencias LA = COA, LAE = ECOA, PD = DP | Media | Corregido |
| Documentos por partes | Cada importación **sustituía** las listas: un anexo con el ORBAT enemigo borraba el propio, los planes por turno y las confrontaciones | Grave | Corregido: opción «Combinar» |
| Plantillas | Sólo «Asalto anfibio (componente terrestre)» | Media | Añadida «Operación anfibia conjunta» |
| Plano (beta) | Un sector marítimo (área de transporte) se dibujaba como franja de tierra entre las playas | Leve | Corregido |
| Turnos que no son combate terrestre | Una incursión de operaciones especiales o una acción naval se adjudica por correlación de fuerzas terrestre. En la prueba, el turno de conformación hundía P(éxito) al **3 %**; marcado como «no encadena», P(éxito) es del **98 %** | Grave para la lectura | Mitigado (ver §3); la adjudicación por efectos queda pendiente |

## 3. Cambios hechos (genéricos, válidos para cualquier operación)
- **Catálogo** (`js/catalog.js`): 16 tipos nuevos (naval, subsuperficie, aéreo, operaciones especiales, helicópteros, defensa de costa, CIMIC, operaciones de información, ciberdefensa, emergencias); marcos APP-6 por dimensión (superficie, aire, subsuperficie); escalón «sin escalón»; listas de componentes y de relaciones de mando; normalizadores que aceptan la clave interna, la etiqueta o la terminología española y OTAN.
- **Una sola validación del ORBAT** para la IA y para el pegado de tablas (`WGTemplates.normOrbat`). Avisa de todo lo que sustituye; resuelve la superior por id o por nombre, también contra la operación ya cargada; usa el F.E. indicado cuando el tipo no está en el catálogo.
- **ORBAT:** campos «Componente» y «Relación con la superior» en el editor; distintivo OPCON, TACON, DS… en el árbol; columnas «componente» y «relación» al pegar tablas; etiquetas en español con su traducción inglesa.
- **Importación con IA:** petición conjunta y anfibia, con equivalencias de escalones y de terminología y pautas para buques y aeronaves (sin F.E. salvo que combatan en el punto de contacto terrestre); sinónimos españoles en LAE, estimaciones, métodos, DP, CCIR y HPT; modo **«Combinar con lo que ya tiene la operación»**: las listas se amplían, lo que tiene el mismo id se actualiza y se conservan los planes. En ese modo la petición incluye los id existentes, para que la IA los reutilice.
- **Turnos que no se miden por correlación de fuerzas:** la IA puede marcarlos con `"sim": false`. Se confrontan igual, pero no encadenan bajas ni cuentan en la estadística (casilla «Encadena» ya existente).
- **Plantilla «Operación anfibia conjunta (fuerza anfibia)»:** conformación del área objetivo (no encadena), movimiento buque-costa y asalto, contraataque contra la cabeza de playa y establecimiento en tierra, con sectores de mar, playas, zonas de aterrizaje e interior.
- **Plano (beta):** los sectores y medidas marítimas se dibujan en la franja de mar.
- **Pruebas:** `tests/orbat.test.js` (8 pruebas; 78/78 en total con `node tests/run.js`) y el guion `pruebas/practica-2-generico.js`.

## 4. Resultado de la prueba ficticia
| Paso | Acciones | Resultado |
|---|---|---|
| Crear la operación con la plantilla conjunta | 5 clics, 1 texto | 4 turnos, 5 sectores |
| Importar en dos partes (orden + anexo, «combinar») | 10 clics, 4 textos | 17 unidades con su componente y su relación de mando; LAE 1 = MLCOA y LAE 2 = MDCOA; estimaciones, métodos, DP, CCIR y HPT bien leídos. **1 aviso legítimo** (F.E. fuera de catálogo con valor) |
| Interpretar la LAE 1 y la LA 1 | 8 clics, 2 textos | 0 avisos |
| Confrontar los 3 turnos aceptando el motor | — | Fracaso (conformación, no encadena), éxito y éxito decisivo |
| Errores de la app | — | Ninguno (escritorio; el ORBAT también comprobado en móvil) |

![Revisión de la importación](img/prueba-2/a-revision.jpg) ![ORBAT conjunto](img/prueba-2/b-orbat.jpg)

![Plano con el sector marítimo](img/prueba-2/c-plano.jpg) ![Exposición al comandante](img/prueba-2/d-exposicion.jpg)

**Productos del Paso 4.** La DSM y la matriz de sincronización (en «Resumen y evaluación») y la exposición al comandante se generan sin cambios. La exposición es útil en clase, con dos salvedades para una operación conjunta. Primera: sus riesgos señalan el turno de conformación como «fracaso» por un ratio terrestre que no tiene sentido para una incursión de operaciones especiales; el profesor debe explicarlo o marcar ese turno para que no encadene. Segunda: la matriz de sincronización sólo tiene filas de funciones terrestres, de modo que las acciones navales, aéreas y de operaciones especiales van en «Fuegos» o «Maniobra».

## 5. Pendiente
1. **Prueba con la documentación real del ejercicio** (inventario, carga por partes, interpretación de cada LA y LAE, un turno completo y productos), en una sesión que corra en el ordenador del usuario. Los documentos y todo lo derivado de ellos se quedan fuera del repositorio.
2. **Catálogo de F.E.:** sólo tiene valores de la ST 100-3 (EE. UU., MARFOR y soviético/ruso). Las unidades españolas se cargan por analogía o con F.E. personalizado. Propuesta: un grupo «FAS — analogías de planeamiento», con la base de cada valor, validado por el Departamento.
3. **Adjudicación de acciones no terrestres** (conformación, guerra de minas, defensa antibuque, operaciones especiales, apoyo aéreo y naval): hoy el motor sólo calcula combate terrestre por correlación de fuerzas. Habría que adjudicarlas por efecto conseguido (neutralizado, degradado, sin efecto), a juicio del árbitro y con tabla de probabilidades.
4. **Matriz de sincronización:** filas por componente (marítimo, aéreo, operaciones especiales) o filas personalizables.
5. **Uso del componente y de la relación de mando:** filtro del ORBAT por componente, y avisos como «unidad en apoyo directo sin unidad apoyada» o «unidad con dos relaciones de mando».
6. **Terceros:** población, fuerzas neutrales o aliadas no integradas. Hoy sólo existen el bando azul y el rojo.
7. **Tiempos:** la regla de tiempos reconoce D y H; no reconoce la Hora L ni otras referencias.
8. **Terminología OTAN que queda en inglés en la interfaz española:** etiquetas de turno de las plantillas (KEY EVENT, BOX, BELT, SEGMENT) y estados de los registros (WATCH, OPEN, PLANNED…). Son términos OTAN, pero chocan con el resto de la interfaz.
9. **Escuadrón y escuadrilla** son ambiguos: en caballería equivalen a compañía y en el Ejército del Aire siguen otra escala. Hoy se leen como compañía.
10. **Medidas de control:** son texto libre. El plano sitúa líneas, playas, objetivos y el área de transporte, pero no la FSCL ni las áreas aéreas.
11. **Fases no vinculadas a turnos**, y manual de instrucciones sin actualizar con los campos nuevos.

## 6. ¿Sirve la app para operaciones de las FAS?
**Sí, para confrontar en clase la parte terrestre y anfibia de una operación de las FAS, de batallón a brigada, dentro de su contexto conjunto.** Después de los cambios, la organización operativa de una fuerza conjunta (componentes, relaciones de mando, buques y aeronaves) se carga con su terminología y se ve en el ORBAT. Lo que la app no reconoce se avisa, en vez de cambiarse en silencio, y una orden con anexos se puede cargar por partes.

**No sirve todavía para confrontar las acciones propias de los componentes naval y aéreo.** Las acciones navales, aéreas y de operaciones especiales se registran y se sincronizan, pero el motor no las calcula. Su resultado lo decide el árbitro, y hay que marcar esos turnos para que no distorsionen la estadística.

Falta además la validación decisiva: cargar una orden real de clase y comprobar si la extracción de la IA y la lectura del alumno reconocen la operación.

## 7. Repetir la prueba
`node pruebas/practica-2-generico.js` (necesita Playwright; regenera las capturas de `docs/img/prueba-2/` y la petición de `pruebas/caso-d/peticion-doc.txt`). Lógica: `node tests/run.js`.
