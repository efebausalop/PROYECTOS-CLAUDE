# Prueba práctica 1 — ¿Sirve la herramienta para el Paso 4? (Sprint 1)

28-12-2026 · **Informe parcial: casos A y B hechos; caso C sin ejecutar.** Las pruebas las ejecuta un guion de Playwright (`pruebas/`), no alumnos: las acciones están contadas, pero los tiempos de un sindicato no se han medido.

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

### Caso C — Operación nueva desde una orden corta
**No ejecutado.** Un filtro de seguridad interrumpió la sesión al prepararlo. Falta, por tanto, medir la fricción de cargar un planeamiento nuevo, que es uno de los criterios de decisión.

## 2. Problemas encontrados en la v0.3
1. **Se puede «jugar» sin confrontar.** Reacción y contrarreacción son texto que el motor no usa; sólo cuentan los modificadores y la decisión del árbitro. Se llega al final sin escribir nada.
2. **«Éxito decisivo» no mira las bajas.** Sale sólo del margen sobre el ratio mínimo. En tareas defensivas, con mínimos bajos, es casi automático.
3. **La gráfica de CP rojo engaña.** Promedia sólo las unidades en contacto en cada turno: en A/ECOA 2 «sube» del 39 % al 67 % porque cambian las unidades, no porque se recuperen.
4. **MAR AZUL, ECOA 2, KEY EVENT 1:** el texto dice que la reserva móvil golpea en VERDE, pero su despliegue está en el interior. No entra en el cálculo y el turno sale como éxito decisivo. La app sólo avisa de «fuerza sin oposición».
5. **MAR AZUL no tiene DP, NAI, CCIR, supuestos ni criterios:** no sirve para enseñar esa parte del Paso 4.

## 3. Productos del Paso 4
| Producto | ¿Lo produce la app? | ¿Se exporta o se enseña? |
|---|---|---|
| COA refinada | Texto libre | JSON; impresión de la página |
| Matriz de sincronización | Plantilla vacía, a mano o con IA | JSON e impresión; **no va en el CSV** |
| DSO / DST (DP y NAI) | **No.** Hay registros y una casilla para marcarlo como hecho | No existe el producto |
| Supuestos y CCIR | Sí, con estado | JSON e impresión |
| Riesgos y ramas | Ramas por turno; riesgo sin apartado propio | Ramas en CSV |
| Estimaciones | Sí, tabla por función | JSON e impresión |
| Exposición al comandante | **No.** Sólo la casilla y el resumen | Imprimir el resumen |

## 4. Comparación con la demo v0.4
La demo abre sus tres modos sin errores. Responde a preguntas que la v0.3 no contesta en una pantalla: dónde está cada unidad a H+x, dónde hay contacto, qué NAI vigila y qué DP está abierto. El problema 4 se vería a simple vista en el plano.

Cautelas: sus datos están dibujados a mano y **no coinciden del todo con la app** (el 3.º BIM es helitransportado en la COA 1 de la demo y reserva a bordo en la app). El recuadro de situación tapa parte del plano.

![Superposición](img/prueba-1/d-sup.jpg)

## 5. Decisión (provisional)
**Seguir con la v0.4 reducida**, porque el plano y la regla de tiempos cumplen el primer criterio. La decisión queda abierta hasta hacer el caso C.

Propuesta, aún sin aplicar al plan: adelantar una entrega corta con la **tabla de apoyo a la decisión (DP ↔ NAI ↔ CCIR ↔ ventana) y la matriz de sincronización exportables**. Es el hueco más claro en los productos y no necesita el plano.

## 6. Repetir las pruebas
`node pruebas/practica-1-ab.js` y `node pruebas/demo-v04.js` (necesitan Playwright).
