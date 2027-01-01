# Prueba práctica 1 — ¿Sirve la herramienta para el Paso 4? (Sprint 1)

28-12-2026 (casos A y B) · 31-12-2026 (caso C y correcciones) · **Informe completo.** Las pruebas las ejecuta un guion de Playwright (`pruebas/`), no alumnos: las acciones están contadas, pero los tiempos de un sindicato no se han medido.

## 1. Resultados

### Caso A — MAR AZUL, COA 1 contra ECOA 1 y ECOA 2
| Medida | Resultado |
|---|---|
| Hasta adjudicar el primer turno (operación ya cargada) | 6 clics y 1 lista, 1 cambio de pantalla |
| Las dos confrontaciones completas (6 turnos) y el resumen | 32 clics, 2 listas, **0 textos escritos** |
| Longitud de la pantalla de turno / resumen | 3,1 / 4,1 pantallas de 1440×900 |
| Matriz de sincronización al terminar | **33 de 33 casillas vacías** |
| Errores de la app | Ninguno |

| Turno | ECOA 1 | ECOA 2 |
|---|---|---|
| BOX A | Éxito | Éxito decisivo |
| KEY EVENT 1 | Éxito decisivo | Éxito decisivo (con aviso de fuerza sin oposición) |
| SEGMENT 1 | Éxito parcial | Fracaso |

P(éxito) del análisis estadístico: COA 1, 49 % y 8 %; COA 2, 96 % y 78 %.

### Caso B — TRYZUB, BELT 1 con las tres células
- 10 clics y 1 lista hasta aplicar el resultado. Sin errores.
- Los ratios mínimos y las bajas siguen las reglas declaradas del motor. No se han contrastado con las publicaciones de origen.
- **Incoherencia de lectura:** contra ECOA 1, 8 de los 9 turnos tienen algún enfrentamiento en «éxito decisivo», pero P(éxito) es del 26 %, la potencia media azul acaba en el 48 % y siempre hay alguna unidad bajo FFIR-1.

![Turno](img/prueba-1/a1-turno.jpg) ![Resumen](img/prueba-1/a3-resumen.jpg) ![TRYZUB](img/prueba-1/b1-belt1.jpg)

![DSM de MAR AZUL](img/prueba-1/c4-dsm.jpg)

### Caso C — Operación nueva desde una orden corta (31-12-2026)
Orden ficticia de una página (Operación CORAL: asalto anfibio de un BIM reforzado; `pruebas/caso-c/orden.md`), cargada con la IA en **modo manual**. La app generó la petición (10.418 caracteres); Claude redactó la respuesta JSON, como haría un usuario pegando la petición en claude.ai; la app la validó y la aplicó. Guion: `pruebas/practica-1-c.js`.

| Paso | Acciones |
|---|---|
| Crear la operación con la plantilla «Asalto anfibio» | 5 clics, 1 texto |
| Importar la orden (pegar orden → copiar petición → pegar respuesta → aplicar) | 5 clics, 2 textos · 17 apartados aplicados · **0 avisos de validación** |
| Interpretar la ECOA 1 y la COA 1 por turnos | 8 clics, 2 textos · 0 avisos |
| Confrontar los 3 turnos aceptando el motor | 8 clics, 2 pantallas |
| **Total, de la orden en bruto a la confrontación adjudicada** | **26 clics y 5 textos**, sin errores |

Se cargaron 11 unidades (10 con F.E.), 3 turnos, 2 NAI, 2 DP, 3 CCIR, 2 supuestos y 5 criterios. Disposición para la confrontación: 80 % (faltaban posiciones iniciales y selección de DP).

**Fallo grave encontrado:** las parejas cuya ECOA no tiene despliegue por turnos daban **P(éxito) = 100 %** (todo «sin contacto» contaba como éxito), y el «ponderado por probabilidad» las promediaba. **Corregido** (ver §2).

Cautela: la respuesta de la IA la redactó Claude en esta misma prueba. Mide la fricción del flujo y la validación, no la calidad de la extracción de una IA sobre órdenes reales; eso exige probar con órdenes de clase del usuario.

## 2. Problemas encontrados en la v0.3 y estado
1. **Se puede «jugar» sin confrontar.** Reacción y contrarreacción son texto que el motor no usa; sólo cuentan los modificadores y la decisión del árbitro. Se llega al final sin escribir nada. → **Mitigado:** el Asistente avisa de cada turno adjudicado sin reacción roja o sin contrarreacción azul.
2. **«Éxito decisivo» no mira las bajas.** Sale sólo del margen sobre el ratio mínimo. En tareas defensivas, con mínimos bajos, es casi automático. → **Pendiente de decisión del usuario** (propuesta en §5).
3. **La gráfica de CP rojo engaña.** Promediaba sólo las unidades en contacto en cada turno. → **Corregido:** se promedia siempre el mismo conjunto de unidades rojas empeñadas (MAR AZUL, ECOA 2: 94 → 78 → 67 %).
4. **MAR AZUL, ECOA 2, KEY EVENT 1:** el texto decía que la reserva móvil golpea en VERDE, pero se desplegaba en el interior. → **Corregido** (P(éxito) COA 1 × ECOA 2: 16 %).
5. **MAR AZUL no tenía DP, NAI, CCIR, supuestos ni criterios.** → **Corregido:** 3 eventos críticos, 3 DP, 3 NAI, TAI, HPT, HVT, 5 CCIR, 2 supuestos y 4 criterios.
6. **Una ECOA sin despliegue daba P(éxito) = 100 %** (caso C). → **Corregido:** la celda dice «sin contacto, no se puede valorar» y el ponderado usa sólo las ECOA valoradas.

## 3. Productos del Paso 4
| Producto | ¿Lo produce la app? | ¿Se exporta o se enseña? |
|---|---|---|
| COA refinada | Texto libre | JSON; impresión de la página |
| Matriz de sincronización | A mano, con IA o **rellenando lo deducible del plan** (nuevo) | JSON, impresión y **CSV** (nuevo) |
| DSM / DST (DP y NAI) | **Sí (nuevo):** matriz de apoyo a la decisión con comprobaciones automáticas. En TRYZUB detecta los tres fallos conocidos (DP-B4 sin NAI, NAI-5 se cierra antes de DP-B6, NAI-6 tardía para DP-2). La superposición gráfica (DSO) llegará con el plano | **CSV** e impresión |
| Supuestos y CCIR | Sí, con estado | JSON e impresión |
| Riesgos y ramas | Ramas por turno; riesgo sin apartado propio | Ramas en CSV |
| Estimaciones | Sí, tabla por función | JSON e impresión |
| Exposición al comandante | **No.** Sólo la casilla y el resumen | Imprimir el resumen |

## 4. Comparación con la demo v0.4
La demo abre sus tres modos sin errores. Responde a preguntas que la v0.3 no contesta en una pantalla: dónde está cada unidad a H+x, dónde hay contacto, qué NAI vigila y qué DP está abierto. El problema 4 se vería a simple vista en el plano.

Cautelas: sus datos están dibujados a mano y **no coinciden del todo con la app** (el 3.º BIM es helitransportado en la COA 1 de la demo y reserva a bordo en la app). El recuadro de situación tapa parte del plano.

![Superposición](img/prueba-1/d-sup.jpg)

## 5. Decisión (cerrada el 31-12-2026)
**Seguir con la v0.4 reducida (plano + regla de tiempos)**, con dos ajustes de prioridad:
1. Antes del plano se ha entregado lo que faltaba en los productos del Paso 4 y no lo necesita: **DSM con comprobaciones y matriz de sincronización exportable** (hecho).
2. Cargar un planeamiento nuevo **no es la fricción principal**: 26 clics y 5 textos de la orden a la confrontación. Las fricciones reales son de **juicio y lectura**: resultados demasiado favorables en tareas defensivas, confrontación sin reacción registrada y falta de visión de conjunto en el espacio y el tiempo. El plano ataca la tercera; las otras dos necesitan decisiones de diseño.

Pregunta pendiente para el usuario (problema 2): ¿debe «éxito decisivo» exigir también un límite de bajas propias? Propuesta: éxito decisivo sólo si las bajas propias del enfrentamiento son ≤ 15 %; con más bajas, «éxito». Cambia los resultados de los ejemplos, por eso no se ha aplicado sin su conformidad.

## 6. Repetir las pruebas
`node pruebas/practica-1-ab.js`, `node pruebas/practica-1-c.js` y `node pruebas/demo-v04.js` (necesitan Playwright). Lógica: `node tests/run.js`.
