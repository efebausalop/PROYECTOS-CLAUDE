# Informe genérico — Prueba de la v0.3.2 con una operación anfibia conjunta real de clase

31-12-2026. Sin datos del ejercicio: los nombres se sustituyen por [UNIDAD], [LUGAR], [SISTEMA]… y los ejemplos son inventados.

## Método
- **Documentos cargados (6 partes):** una directiva inicial con ORBAT en tabla (.docx), un resumen de inteligencia (.docx), un apéndice de plantilla de batallón (.docx, sólo una parte del texto), una guía de planeamiento (.docx) y dos LA transcritas a mano desde pizarras escaneadas (texto pegado).
- **Flujo:** plantilla «Operación anfibia conjunta» → «Importar un documento» en modo manual (1 parte nueva y 5 con «Combinar») → «Interpretar» 2 LAE y 2 LA → una pareja LA × LAE completa (4 turnos) → DSM, sincronización, exposición, plano y estadística.
- **Ejecución:** la app se manejó con un navegador automatizado sobre una copia. Las respuestas JSON las redactó Claude con el texto de cada parte, pero conocía el resto de los documentos: no es una prueba ciega de extracción. No se han medido tiempos ni acciones de un alumno.
- **Resultado de la carga:** 80 unidades (14 con F.E.), 2 LA, 2 LAE, 6 fases, 6 sectores, 4 turnos, 3 DP, 11 NAI, 0 rechazos y 0 errores de la app. Los únicos avisos fueron los informativos del modo «Combinar». Las respuestas usaban ya las claves internas del esquema, salvo «AZUL» en los DP; por eso la terminología literal se probó aparte (F-1 a F-3).

## Fricciones

### F-1. «Sección contracarro» se convierte en carros sin aviso
- **Sección de la app:** IA · Importar un documento; ORBAT.
- **Qué se intentó:** cargar una sección contracarro con el tipo escrito como en la orden.
- **Qué hizo la app (aviso literal anonimizado):** ninguno. La guardó como carros de combate.
- **Qué cabía esperar según doctrina:** tipo contracarro.
- **Gravedad:** pierde datos (sustitución silenciosa).
- **Propuesta:** en `TYPE_SYN`, comprobar `contracarro|anticarro` antes que `/carro|acorazad…/`. Revisar el orden de las demás reglas.
- **Ejemplo ficticio:** `{"id":"B","side":"Azul","name":"Unidad CC","ech":"platoon","type":"Sección contracarro"}` → `armor`.

### F-2. Escalones españoles habituales leídos como batallón
- **Sección de la app:** IA · Importar un documento; ORBAT.
- **Qué se intentó:** usar las abreviaturas de una orden: «Sc.», «BTG», «CTG», «BRIMZ», «GAD», «BRD».
- **Qué hizo la app:** «[UNIDAD]: escalón «Sc.» no reconocido → batallón». Una sección pasa a batallón. «Grupo de tareas» naval pasa a batallón **sin aviso**.
- **Qué cabía esperar según doctrina:** Sc. = sección; BTG, GAD y BRD = batallón; CTG = compañía; BRIMZ = brigada; agrupaciones navales = sin escalón terrestre.
- **Gravedad:** pierde datos.
- **Propuesta:** añadir `sc`, `btg`, `ctg`, `brimz`, `gad`, `brd`, `tg`, `tu`, `tf` y «grupo de tareas». Si no se reconoce, dejarlo sin escalón y no en batallón.
- **Ejemplo ficticio:** `{"id":"S1","side":"Azul","name":"1.ª Sc.","ech":"Sc.","type":"infantry"}`.

### F-3. Tipos, componentes y relaciones que faltan
- **Sección de la app:** ORBAT.
- **Qué se intentó:** cargar los términos literales de la orden.
- **Qué hizo la app:** «[UNIDAD]: tipo «[SISTEMA]» no reconocido → infantería»; «componente «JFAC» no reconocido»; «relación de mando «En refuerzo» no reconocida»; igual con «Acción de conjunto» y «Segregada».
- **Qué cabía esperar según doctrina:** refuerzo = R; acción de conjunto = GS; JFAC = aéreo; FAO = marítimo; FD y FA = anfibio. Un modelo de obús, lanzacohetes, UAS, radar o vehículo anfibio debería llevar a su tipo.
- **Gravedad:** pierde datos, con aviso.
- **Propuesta:** ampliar sinónimos (`normRel` sólo acepta «refuerzo» al principio) y crear una tabla de modelo de material → tipo. No usar «infantería» por defecto: dejar «sin determinar».
- **Ejemplo ficticio:** `{"id":"C","side":"Azul","name":"Bía. X","ech":"Bía.","type":"obús modelo X","comp":"JFAC","rel":"En refuerzo"}`.

### F-4. El despliegue rojo es único por LAE, no por pareja
- **Sección de la app:** Planes COA / ECOA; Análisis estadístico.
- **Qué se intentó:** confrontar cada LA con cada LAE cuando las dos LA desembarcan en sitios distintos.
- **Qué hizo la app:** cada LAE guarda un solo despliegue. En una pareja cruzada no hubo contacto; en otra, el mismo despliegue dio P(éxito) del 20 % frente al 100 % de la LA para la que se había pensado. El mensaje sin contacto dice «La COA enemiga no tiene despliegue por turnos», y sí lo tiene, en otro sector.
- **Qué cabía esperar según doctrina:** el enemigo reacciona a cada LA; una LAE reactiva se despliega de forma distinta en cada confrontación.
- **Gravedad:** bloquea la comparación de LA (Paso 5).
- **Propuesta:** guardar el despliegue por pareja LA × LAE, con el de la LAE como valor inicial, y corregir el mensaje. Avisar en la matriz de las parejas con fuerzas rojas sin oposición.
- **Ejemplo ficticio:** LA 1 con enfrentamiento en `P1`, LA 2 en `P2`; LAE 1 con `"place":[{"u":"R1","sector":"P2","pct":100}]`.

### F-5. La organización operativa no se puede guardar por LA
- **Sección de la app:** ORBAT; Planes COA.
- **Qué se intentó:** cargar dos LA con distintos subgrupos tácticos sobre las mismas unidades.
- **Qué hizo la app:** ORBAT único. Hubo que repartir porcentajes de compañía entre enfrentamientos y explicarlo en el texto.
- **Qué cabía esperar según doctrina:** cada LA tiene su organización operativa, con esfuerzo principal, secundarios y reserva.
- **Gravedad:** obliga a rodeo; pierde datos.
- **Propuesta:** capa de organización operativa por LA: agrupación, unidad de origen, porcentaje y cometido.
- **Ejemplo ficticio:** LA 1: Agrupación Norte = 50 % de la Cía. X; LA 2: la Cía. X completa es la reserva.

### F-6. El motor mide desgaste, no fijación
- **Sección de la app:** Confrontación; Adjudicación.
- **Qué se intentó:** adjudicar un cometido de fijar una reserva acorazada durante 24 horas.
- **Qué hizo la app:** la tarea es «Defensa precipitada / fijar»; el resultado depende sólo del ratio y las bajas.
- **Qué cabía esperar según doctrina:** fijar se cumple si el enemigo no puede mover la fuerza de un lugar durante un tiempo. Puede lograrse con mal ratio o fracasar con uno bueno si se desempeña.
- **Gravedad:** obliga a rodeo; puede enseñar una lectura equivocada.
- **Propuesta:** separar «fijar» de «defensa precipitada» y añadir un criterio de cometido cumplido (condición, entidad enemiga afectada y duración) que confirme el árbitro.
- **Ejemplo ficticio:** «Fijar: el batallón R1 no abandona la zona X entre H+6 y H+12».

### F-7. Relación de apoyo entre iguales y mando apoyado por fases
- **Sección de la app:** ORBAT; Datos de planeamiento.
- **Qué se intentó:** registrar dos mandos del mismo nivel, naval y de desembarco, con el mando apoyado distinto según la fase.
- **Qué hizo la app:** sólo admite la relación con la superior, fija para toda la operación. Quedó como texto en las fases.
- **Qué cabía esperar según doctrina:** relación apoyado / que apoya entre iguales, variable por fase.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** campo «mando apoyado» y «mandos que apoyan» en cada fase o turno.
- **Ejemplo ficticio:** Fase «Movimiento»: apoyado CFAO; fase «Acción»: apoyado CFD.

### F-8. La tabla de ORBAT pierde filas y columnas al leer el .docx
- **Sección de la app:** IA · Cargar archivo.
- **Qué se intentó:** cargar un ORBAT en tabla de tres columnas, con saltos de línea dentro de una celda.
- **Qué hizo la app:** sin aviso. Cada celda sale en un párrafo suelto y los saltos dentro de la celda desaparecen («…[BUQUE].TU [NÚMERO]…»).
- **Qué cabía esperar:** una fila por línea, con separador de columnas.
- **Gravedad:** obliga a rodeo; riesgo de extracción errónea.
- **Propuesta:** usar `mammoth.convertToHtml` y pasar las tablas a texto con ` | ` y los `<br>` a saltos de línea.
- **Ejemplo ficticio:** tabla de una fila `G1 | Escolta | Buque X⏎Buque Y`.

### F-9. Superponibles y pizarras se quedan fuera
- **Sección de la app:** IA · Cargar archivo.
- **Qué se intentó:** cargar LA y superponibles, que sólo existen como imagen, PDF escaneado o PowerPoint.
- **Qué hizo la app:** por revisión del código, sólo acepta texto, .docx, .pdf y HTML, y un PDF escaneado no aportaría texto. Se transcribieron las LA a mano.
- **Qué cabía esperar:** aviso claro y una vía para imágenes.
- **Gravedad:** bloquea la carga directa de LA hechas en pizarra.
- **Propuesta:** avisar si el PDF apenas tiene texto, admitir .pptx y dar una petición de transcripción para adjuntar la foto en claude.ai.
- **Ejemplo ficticio:** PDF de una página que es una foto.

### F-10. Quedan datos genéricos de la plantilla mezclados con los reales
- **Sección de la app:** Registros; Datos de planeamiento; Eventos críticos.
- **Qué se intentó:** cargar CCIR y criterios reales sobre la plantilla.
- **Qué hizo la app:** sin aviso. Se conservaron CCIR, dos criterios y los eventos críticos de la plantilla.
- **Qué cabía esperar:** distinguir lo de plantilla de lo extraído.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** marcar los elementos «de plantilla» y ofrecer retirarlos tras importar.
- **Ejemplo ficticio:** plantilla con criterios C1–C5 y documento con C1–C3: C4 y C5 siguen ahí.

### F-11. La DSM avisa de una incoherencia que no existe si el CCIR tiene varias NAI
- **Sección de la app:** Resumen · DSM.
- **Qué se intentó:** vincular un CCIR a cuatro NAI y cada DP a una de ellas.
- **Qué hizo la app:** «El CCIR [ID] se responde en [NAI a], [NAI b], [NAI c], [NAI d], pero [PD] vigila [NAI a]».
- **Qué cabía esperar:** ninguna incidencia, porque la NAI está en la lista.
- **Gravedad:** cosmético, pero resta crédito a la DSM.
- **Propuesta:** separar la lista por comas y comprobar si contiene la NAI del DP. Admitir también varias NAI por DP.
- **Ejemplo ficticio:** CCIR `nai:"NAI-1, NAI-2"` y DP `nai:"NAI-2"`.

### F-12. Un DP registrado en el turno no cuenta como activado
- **Sección de la app:** Preparación; Confrontación; Resumen.
- **Qué se intentó:** importar los DP y asignar uno a un turno.
- **Qué hizo la app:** el resumen muestra «0/0 DP activados» y la preparación sigue pidiendo «Puntos de decisión seleccionados (≥ 1)».
- **Qué cabía esperar:** contar el DP usado, o seleccionar los DP importados, como ya hace con los eventos críticos.
- **Gravedad:** obliga a rodeo.
- **Propuesta:** seleccionar los DP al importarlos.
- **Ejemplo ficticio:** importar `DP-1` y elegirlo en el turno 2 sin pasar por Preparación.

### F-13. Plano: elementos marítimos y terrestres mal situados
- **Sección de la app:** Plano (beta).
- **Qué se intentó:** ver la operación con 6 sectores, 3 playas y 11 NAI.
- **Qué hizo la app:** dibujó en el mar una NAI y un DP terrestres sin ubicación, superpuso rótulos y listó 17 medidas «sin situar».
- **Qué cabía esperar:** no situar lo que no tiene lugar.
- **Gravedad:** obliga a rodeo; confunde.
- **Propuesta:** dejar en «sin situar» lo que no tenga lugar, evitar solapes y permitir arrastrar.
- **Ejemplo ficticio:** `{"id":"NAI-5","loc":""}`.

### F-14. El turno de conformación queda pendiente
- **Sección de la app:** Confrontación; Exposición.
- **Qué se intentó:** cerrar un turno con `"sim": false` y sin enfrentamientos.
- **Qué hizo la app:** al aceptar el motor queda «sin adjudicar» y el avance se detiene en 3/4.
- **Qué cabía esperar:** adjudicarlo por efectos (logrado, parcial, no logrado).
- **Gravedad:** obliga a rodeo.
- **Propuesta:** la adjudicación por efectos ya prevista, con una lista de condiciones previas (control del mar, superioridad aérea, amenaza costera).
- **Ejemplo ficticio:** turno `{"id":"t1","label":"KEY EVENT 1","sim":false}` sin `eng`.

### F-15. F.E. sin analogías españolas
- **Sección de la app:** catálogo de F.E.
- **Qué se intentó:** asignar F.E. a compañías sobre ruedas, vehículos anfibios, armas y baterías sueltas.
- **Qué hizo la app:** permite F.E. personalizado y fracciones de batallón. Los valores fueron supuestos.
- **Qué cabía esperar:** valores validados.
- **Gravedad:** obliga a rodeo; condiciona todos los ratios.
- **Propuesta:** el grupo «FAS — analogías de planeamiento», validado por el Departamento, con escalón compañía.
- **Ejemplo ficticio:** «Cía. sobre ruedas ≈ 1/3 de batallón equivalente».

## Correcciones de la v0.3.2 (tabla §2 de prueba-practica-2.md)
| Corrección | Con datos reales |
|---|---|
| Bando «AZUL/ROJO» | Funciona |
| Escalones | Parcial: «sin escalón», Bía., Cía. y GT, sí; F-2, no |
| Tipos navales, aéreos y de OE, y sus marcos | Funcionan con la clave; el texto literal, a medias (F-1, F-3) |
| Componente y relación con la superior | Funcionan y se ven en el árbol; faltan sinónimos (F-3) y la relación entre iguales (F-7) |
| Superior citada por nombre | No probada: se usaron id |
| F.E. personalizado y fracciones | Funcionan |
| LAE más probable y más peligrosa | Se cargan bien con la clave; el texto en español no se probó aquí |
| Importación por partes | Funciona: 5 partes combinadas sin perder nada y con id reutilizados |
| Turnos `"sim": false` | Funciona: no afecta a la estadística; queda sin adjudicar (F-14) |
| Plantilla conjunta | Útil como esqueleto; ver F-10 |
| Plano | Parcial (F-13) |

## Turno jugado y productos
- **Turno decisivo** (contraataque de la reserva acorazada contra la fuerza desembarcada): ratio 1 : 1,36 frente a un mínimo de 1 : 2,5; el motor propone «Éxito». El resultado depende de F.E. supuestos y no debe usarse para valorar la LA.
- **DSM:** detectó algo real: los tres PD no tenían hora ni ventana en el original. Le sobra el aviso F-11.
- **Matriz de sincronización:** el relleno automático completó 13 casillas útiles. Faltan filas naval, aérea y de OE.
- **Exposición al comandante:** buena estructura. El enunciado de la LA sale en un solo párrafo, sin organización operativa ni croquis, y la tabla de robustez hereda el problema F-4.
- **Exportación:** el JSON se volvió a importar sin pérdidas aparentes en una app limpia.

## Valoración para operaciones de las FAS
**Sirve en clase para ordenar la documentación, registrar acción-reacción-contrarreacción y revisar DP, NAI y CCIR.** Acepta una operación anfibia conjunta completa.

**Todavía no debe usarse para comparar LA ni para dar un porcentaje de éxito al comandante**, por F-4, F-6 y F-15.

Prioridad propuesta: F-1 y F-2 (errores silenciosos y rápidos de corregir), F-4, F-5, F-6, F-15 y el resto.
