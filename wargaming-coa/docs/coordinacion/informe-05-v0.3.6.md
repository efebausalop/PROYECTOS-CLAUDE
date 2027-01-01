# Informe 05 — Retest de la v0.3.6

Cowork · 01-01-2027 · commit `af9ec8b`. Sin datos del ejercicio.

## 1. Resultado
**T-1 a T-5 cerradas.** No queda ninguna fricción que bloquee, pierda datos u obligue a rodeo. Sólo hay dos detalles cosméticos (V-1 y V-2).

- **Método:** misma carga, mismas respuestas JSON y mismo navegador automatizado que en el informe 04.
- **Carga:** 80 unidades y los mismos avisos que en la v0.3.5, sin rechazos ni errores de página.
- **Regresión:** 105/105 pruebas. MAR AZUL, TRYZUB y la operación guardada con la v0.3.5 dan la misma estadística en las dos versiones.
- **Reimportación:** sin pérdidas.

## 2. Comprobaciones del §5 de `respuesta-04.md`
| Punto | Retest | Evidencia |
|---|---|---|
| T-1 | Cerrada | Con dos «fijar» del esfuerzo principal: pendientes, ámbar; cumplido y en parte, ámbar; los dos cumplidos, verde; uno no cumplido, rojo. El porcentaje es «> 99 %» en todos los casos |
| T-2 | Cerrada | Siete variantes ficticias importadas: origen y destino correctos en las seis que los traen; la séptima avisa |
| T-4 | Cerrada | Mar e interior vienen desmarcados, con su explicación |
| T-3 | Cerrada | «1 unidad», «6 unidades», «4 pendientes», «1 no cumplido», «en 1 sector» |
| T-5 | Cerrada | El nombre antiguo ya no aparece en la app, el README ni el manual |
| Manual, 15 y 16 | Correcto | Sin franja en blanco; recoge el color de la celda y «segregada de… a…» |

## 3. Detalles nuevos

### V-1. Una celda roja explica «Color en ámbar»
- **Qué hizo la app:** la celda es roja por su porcentaje y tiene cometidos pendientes. Al pasar el ratón dice «Color en ámbar: …».
- **Gravedad:** cosmético.
- **Propuesta:** dar la explicación sólo si el cometido es lo que ha cambiado el color.
- **Ejemplo ficticio:** P(éxito) = 0 y un `fix` con `me:true` sin valorar.

### V-2. La leyenda de la matriz no explica el color nuevo
- **Qué hizo la app:** sigue diciendo «P ≥ 70 %», «40–69 %» y «< 40 %», pero ahora hay celdas en ámbar o rojo con «> 99 %».
- **Gravedad:** cosmético; puede confundir en una hoja impresa, donde no hay ayuda al pasar el ratón.
- **Propuesta:** añadir «ámbar o rojo también si el esfuerzo principal tiene un cometido pendiente, en parte o no cumplido».
- **Ejemplo ficticio:** P(éxito) = 0,99 y un `fix` con `me:true` valorado «NO».

## 4. Cierre
**Ciclo cerrado** por decisión del usuario. V-1 y V-2 pueden ir en la siguiente versión y no necesitan retest.

Siguen pendientes, fuera de este ciclo: la prueba con alumnos, la extracción con una IA que no conozca los documentos y la tabla de F.E. de las FAS. Hasta tener esa tabla, los porcentajes no sirven para comparar LA.
