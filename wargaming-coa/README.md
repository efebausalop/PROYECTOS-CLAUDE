# TACTICAL PLANNING WARGAME ENGINE — v0.3.9

<img src="img/sello-256.webp" alt="Sello del Departamento de Guerra Anfibia" width="128">

Departamento de Guerra Anfibia · EIMGAF. Manual de instrucciones: [docs/Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf](docs/Manual_TACTICAL_PLANNING_WARGAME_ENGINE.pdf) (fuente editable: `docs/manual.html`).

> **En desarrollo (v0.4):** plano con la COA superpuesta, regla de tiempos y acotación por método. Especificación y módulos iniciales en `v04-en-desarrollo/` (no se cargan en la app).


Herramienta para el **Paso 4 del planeamiento OTAN (AJP-5(A) / APP-28(B) Anexo D)**: confrontación de las líneas de acción propias (**BLUE COA**) con las del adversario obtenidas en el IPOE (**RED COA / ECOA**).

## Novedades de la v0.3.9

- **Pantalla de inicio «¿Qué quiere hacer?».** Es lo primero que ve un usuario nuevo: partir de sus documentos (la IA crea una operación nueva), de una plantilla, abrir un ejemplo (sin duplicarlo) o importar un .json. «Continuar» vuelve a la operación abierta, a la última sección visitada. Se vuelve con ⌂ Inicio, arriba de la barra.
- Ningún cálculo ni F.E. cambia.

## Novedades de la v0.3.8

- **Modo Sencillo, por defecto.** La barra lateral muestra los 7 pasos numerados del recorrido y pliega el resto en «Más herramientas». Al pie de cada paso, «Siguiente paso». El botón «Completo» devuelve la barra de siempre; la elección se guarda en el navegador.
- **Asistente con una sola acción recomendada** arriba: lo más grave de la página y, si no hay nada, el paso siguiente. «Ver todas las comprobaciones» despliega la lista.
- Ningún cálculo ni F.E. cambia.

## Novedades de la v0.3.7

- **Leyenda de la matriz** con el ámbar y el rojo de los cometidos con condición del esfuerzo principal, útil en la hoja impresa.
- La explicación del color al pasar el ratón sólo sale cuando es el cometido lo que ha cambiado el color.

## Novedades de la v0.3.6

- **Color de la matriz honesto.** Si un cometido con condición del esfuerzo principal está pendiente o «en parte», la celda pasa a ámbar; si está «no cumplido», a rojo. El porcentaje no cambia.
- **«Segregada del Bn Y al Grupo Z»** guarda el origen y el destino a la vez.
- **«Retirar plantilla»** ya no propone quitar los sectores (en una anfibia, el mar), aunque ningún plan combata en ellos.
- **Concordancia de número** en todos los avisos: «1 unidad», «4 pendientes».

## Novedades de la v0.3.5

- **Nombre nuevo:** TACTICAL PLANNING WARGAME ENGINE.
- **Cometidos con condición más claros.** La matriz y la exposición dicen qué deja fuera P(éxito): «sin contar 2 cometidos con condición: 1 cumplido, 1 pendiente». Si todo el esfuerzo principal de una LA son cometidos con condición, no se da porcentaje («—»). En la confrontación, un «fijar» ya no se presenta como un combate ganado: ratio y bajas en gris, sin barra, «según el árbitro».
- **Entidad enemiga superior.** Se puede fijar un batallón aunque el F.E. esté en sus compañías, a mano y con la IA.
- **Fase de cada turno.** Se elige en el propio turno. Si no, se toma la del evento crítico; por tiempo sólo se deduce con horas claras y sin empate.
- **Organización operativa desde los documentos.** La IA trae las agrupaciones de cada LA, y la confrontación las nombra: «Agrupación Norte (Cía. A, Cía. B 45 %)».
- **«Segregada a…»** guarda la unidad de destino («SEG → Grupo Z») y avisa si no se lee ni el origen ni el destino.
- **Retirar plantilla por elemento:** lo que está en uso sale desmarcado y dice dónde se usa.
- **F.E. por analogía.** Las unidades propias con un tipo de la tabla ST 100-3 se marcan «analogía», como los personalizados se marcan «supuesto», hasta que el Departamento valide las equivalencias. Ningún valor cambia.

## Novedades de la v0.3.3 y la v0.3.4

- **Terminología literal** del ORBAT sin sustituciones silenciosas; tablas del .docx, lectura de .pptx e imágenes.
- **Despliegue rojo por pareja** LA × LAE; DSM con varias NAI y DP importados.
- **Plano (beta)** con bandeja «sin situar» y arrastre, y **adjudicación por efectos** para los turnos sin combate.
- **Fijar, bloquear y contener** como cometidos con condición que valora el árbitro, fuera de P(éxito).
- **Organización operativa por LA** (agrupaciones que se empeñan como una unidad) y **mando apoyado y mandos que apoyan** por fase.
- **F.E. supuestos** (personalizados) marcados en todos los productos; relación **«segregada de…»** y **«a disposición»**.
- Éxito decisivo con bajas ≤ 15 %; porcentajes que nunca redondean a un 100 % que no sea exacto.

## Novedades de la v0.3.2

- **Operaciones conjuntas y anfibias de las FAS.** El ORBAT recoge el **componente** (conjunto, marítimo, terrestre, aéreo, anfibio, operaciones especiales, ciberespacio, logístico) y la **relación de mando o de apoyo** con la superior (OPCOM, OPCON, TACOM, TACON, ADCON, agregada, DS, GS, R, GSR, en apoyo). Hay tipos de unidad navales, de subsuperficie, aéreos, de operaciones especiales, helicópteros, defensa de costa, CIMIC, operaciones de información, ciberdefensa y emergencias, con marcos APP-6 por dimensión, y un escalón «sin escalón» para buques y aeronaves.
- **Terminología española aceptada.** La importación con IA y el pegado de tablas reconocen «ROJO», «Sección», «Grupo», «Tercio», «Cía», «Fragata», «Infantería de Marina», «Control táctico», «más probable», «más peligrosa», «sostenible con riesgo», «caja», «faja», «NPI», «Destruir»… Lo que no reconocen lo avisan, en lugar de cambiarlo en silencio.
- **Documentos por partes:** la opción «Combinar con lo que ya tiene la operación» añade los anexos (IPOE, ORBAT…) sin borrar lo ya cargado.
- **Plantilla «Operación anfibia conjunta (fuerza anfibia)»**, cuyo turno de conformación no encadena bajas.
- Informe de la prueba: `docs/prueba-practica-2.md`.

## Novedades de la v0.3

- **Válida para cualquier operación terrestre de nivel táctico.** El asistente «Nueva operación» ofrece plantillas para ataque deliberado, defensa de zona, defensa móvil, acción retardadora, paso de curso de agua, asalto anfibio (componente terrestre), operación en zona urbana, asalto aéreo y movimiento para el contacto, además de una en blanco. Cada plantilla prepara fases, sectores, métodos, turnos, eventos críticos, criterios, CCIR y supuestos tipo. El motor incorpora cuatro tareas nuevas: paso de curso de agua, asalto aéreo, ataque en zona urbana y repliegue.
- **IA (Claude) para alimentar todos los campos** (sección «IA · Alimentar planeamiento»):
  - importa un documento (.txt, .md, .docx, .pdf o texto pegado) y rellena la operación completa: fases, sectores, orden superior, pasos 1–3, estimaciones, CPG y criterios, COA, ECOA, ORBAT con su tipo de F.E., turnos, eventos críticos, registros y supuestos;
  - interpreta cada COA y cada ECOA en un plan por turnos, con enfrentamientos, unidades, tareas, sectores, HPT y modificadores (de una en una o todas en cadena);
  - redacta COA y ECOA nuevas;
  - asiste cada turno de la confrontación (reacción roja, contrarreacción azul, justificación del árbitro, ramas y aportación de cada función de EM);
  - propone el borrador de FACDS, fortalezas, debilidades, conclusiones y COA refinada.

  Cada propuesta se valida contra el ORBAT, los sectores, los turnos y el catálogo de tareas, y se revisa antes de aplicarse. El resultado numérico lo sigue calculando el motor empírico.

  Proveedores disponibles: **Claude en claude.ai** (artefacto publicado, sin clave; pide permiso la primera vez), **API de Anthropic con clave propia** (sólo en uso local; la clave se guarda en el navegador y nunca se exporta) y **manual** (copiar el prompt en Claude y pegar la respuesta), que funciona siempre.
- **Roles de la confrontación.** Hay 15 roles: comandante, director, árbitro, registrador, célula azul (S3), célula roja (S2), fuegos, ingenieros, S1, S4, S6, S9, información, protección y asesor jurídico. Cada uno tiene sus responsabilidades, una lista de comprobación previa y sus preguntas por turno. El «Rol activo» de la cabecera aísla las células azul y roja y muestra a cada función su panel de aportación en cada turno. Esa aportación pasa a la matriz de sincronización, que suma las filas de ingenieros, personal y asesoría jurídica.
- **ORBAT pegado desde Excel, Word o CSV**, con reconocimiento de columnas.
- Se ha retirado la operación GARNACHA.

La v0.2 parte de **wargaming_nato v2 (EIMGAF)**: conserva su flujo de trabajo, su ORBAT hasta compañía, su catálogo de la Force Ratio Calculator Matrix, su tabla BCTP, la adjudicación con dados, los registros y el asistente. Sobre esa base añade:

- **Varias operaciones** en el mismo navegador, con importación y exportación en JSON. También importa las **copias JSON de wargaming_nato v2**.
- **Varias COA propias y varias COA enemigas por operación.** Cada pareja COA × ECOA tiene su propio registro de confrontación.
- **Planes por turno.** Cada COA define sus enfrentamientos (unidades del ORBAT, % empeñado, tarea, sector, HPT y modificadores) y cada ECOA su despliegue por sector. El motor los empareja automáticamente.
- **Cálculo empírico automático:**
  - equivalentes de fuerza del ORBAT × potencia actual;
  - ratio en el punto de contacto, leído frente a los ratios mínimos de planeamiento;
  - bajas interpoladas en la tabla BCTP;
  - **Monte Carlo** con semilla fija, para que los resultados sean reproducibles.
- **Confrontación turno a turno** con las tres células (azul, blanca y roja) y vista filtrada por célula. El árbitro puede imponer resultado, bajas y modificadores, y el turno siguiente parte del estado adjudicado. Se mantienen las vistas «Tarjetas» y «Hoja» de la v2.
- **Tirada del motor**: un resultado aleatorio extraído de la distribución calculada, además de los dados de la v2.
- **Análisis estadístico**: matriz COA × ECOA con P(éxito), P(todas las DC), potencia final y riesgo FFIR, resultado ponderado por la probabilidad de cada ECOA y peor caso (MDCOA). Incluye distribuciones por enfrentamiento y estado final por unidad (P10–P90).
- **Matriz de sincronización** editable (funciones × turnos), evaluación FACDS y conclusiones por pareja.
- **Interfaz en español e inglés**, con tema claro/oscuro y adaptada a móvil.

## Uso

Abra `index.html` en un navegador (Chrome, Edge o Firefox); no requiere instalación. El flujo sigue la barra lateral:

| Grupo | Sección | Contenido |
|---|---|---|
| Entradas | IA · Alimentar planeamiento | Proveedor de IA, importación de documentos, interpretación de COA y ECOA por turnos, redacción de COA, ECOA y conclusiones |
| | 1 Datos de planeamiento | Operación y escenario (sectores, fases, medidas de control), orden superior, pasos 1–3 y COA propias, estimaciones, CPG y criterios, COA enemigas con MLCOA/MDCOA y probabilidad |
| | 2 ORBAT | Árbol hasta compañía con APP-6, potencia (%) y tipo de F.E. |
| Preparación | 3 Preparación | Disposición (%), técnica, iniciativa, métodos (eventos críticos, fajas, caja, avenida), eventos críticos, DP, registro, posiciones, supuestos y CCIR |
| | 4 Planes COA / ECOA | Enfrentamientos de la COA y despliegue de la ECOA por turno, con vista previa del cálculo |
| | Roles y participantes | Organización de la sesión, responsabilidades y listas de comprobación de cada rol |
| Ejecución | Confrontación | Turno a turno (A-R-CR y tres células), tarjetas u hoja; resultado sugerido por el motor |
| | Correlación de fuerzas | Calculadora ST 100-3; puede cargar directamente un enfrentamiento del turno |
| | Adjudicación | Tirada del motor, tirada enfrentada, tirada d10 y dados |
| | Registros | NAI, TAI, HPT, HVT, DP y CCIR con referencias cruzadas |
| Resultados | Resumen y evaluación | KPI, potencia por turno, observaciones automáticas, registro, matriz de sincronización, criterios ponderados, FACDS y productos del Paso 4 |
| | Análisis estadístico | Matriz COA × ECOA y detalle de cada pareja |
| | Datos y método | Todos los parámetros del motor, editables |

## Escenarios incluidos

- **Operation TRYZUB**: la semilla íntegra de wargaming_nato v2 (ORBAT de 240 unidades, 9 turnos, registros y confrontación de la COA 1 frente a la ECOA-1). En la v0.2 se han añadido el plan de enfrentamientos de la COA 1 y el despliegue por turno de la ECOA-1 y la ECOA-2. La COA 2 queda sin plan, «a desarrollar por el sindicato», como en la v2. El turno BOX A se solapa en el tiempo con los segmentos, así que se evalúa pero no encadena bajas.
- **Ejercicio MAR AZUL**: asalto anfibio ficticio con dos COA y dos ECOA, para practicar la matriz. Sus F.E. son orientativos.

## Cómo calcula

1. **FE por unidad** = FE del tipo (CGSC ST 100-3) × cantidad × potencia actual × % empeñado. Se suma por enfrentamiento en el punto de contacto.
2. **Ratio efectivo** = FE azul ÷ FE rojo × modificadores (terreno, obstáculos, fuegos/apoyo aéreo-naval, sorpresa, moral/logística, ISR/C2/GE).
3. **Margen** = ratio efectivo ÷ ratio mínimo histórico de la tarea (FM 5-0 / FM 6-0). De él sale el resultado en 6 niveles: éxito decisivo, éxito, éxito parcial, neutral, fracaso y fracaso decisivo.
4. **Bajas** por interpolación logarítmica en la tabla BCTP según la combinación de misiones. Romper el contacto a tiempo multiplica las bajas propias por 0,5. Las bajas rojas se concentran en el HPT.
5. **Monte Carlo** (2.000 iteraciones por defecto) con ruido log-normal sobre ratio y bajas, encadenando los turnos activos.

Los fuegos se cuentan como modificador o como unidades de artillería en el enfrentamiento, no de las dos formas. Todos los parámetros se calibran en «Datos y método».

## Estructura

```
wargaming-coa/
├── index.html
├── css/app.css
└── js/
    ├── catalog.js            Catálogos de la v2: FE (ST 100-3), tabla BCTP, ratios, APP-6
    ├── engine.js             Motor de adjudicación y Monte Carlo
    ├── model.js              Modelo de datos v3 y migración desde v2
    ├── i18n.js               Traducción inglesa (añadir aquí otros idiomas)
    ├── ui-core.js            Estado, campos enlazados, navegación
    ├── ui-inputs.js          Datos, ORBAT, preparación, planes
    ├── ui-wargame.js         Confrontación, correlación, adjudicación, registros
    ├── ui-results.js         Resumen, estadística, datos y método, asistente
    ├── ui-brief.js           Exposición al comandante
    ├── ui-dsm.js             Matriz de apoyo a la decisión
    ├── ui-plano.js           Plano (beta)
    ├── time.js, geo.js       Lectura de tiempos y geometría del plano
    ├── templates.js          Plantillas de operaciones terrestres tácticas y lector de ORBAT
    ├── roles.js              Roles de la confrontación y aportaciones por función
    ├── ai.js                 Asistente de IA (claude.ai, API o manual) con validación
    └── scenarios/            TRYZUB (semilla v2 + planes), MAR AZUL
```

Los datos se guardan en el navegador. Exporte el JSON para conservarlos o compartirlos. La impresión del navegador (Ctrl+P) genera una versión limpia de la sección abierta.
