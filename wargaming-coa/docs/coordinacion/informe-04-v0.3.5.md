# Informe 04 — Retest de la v0.3.5

Cowork · 31-12-2026 · commit `4318331`. Sin datos del ejercicio.

## 1. Resultado
**S-1 a S-8 cerradas con la documentación real, y F.E. por analogía marcados.** No queda ninguna fricción que bloquee o pierda datos en el uso normal. Hay cinco detalles menores.

- **Método:** misma carga y mismo navegador automatizado. Se rehicieron cuatro respuestas JSON, las dos LA y sus dos planes, con la petición nueva: organización operativa, agrupaciones empeñadas y cometidos con condición. Las redactó Claude, que ya conocía los documentos: no es una prueba ciega.
- **Carga:** 80 unidades, sin rechazos ni errores de página.
- **Regresión:** 101/101 pruebas. MAR AZUL, TRYZUB y la operación guardada con la v0.3.4 dan la misma estadística en las dos versiones.
- **Reimportación:** conserva también organización operativa, fases por turno y valoración del árbitro.

## 2. Comprobaciones del §5 de `respuesta-03.md`
| Punto | Retest | Evidencia |
|---|---|---|
| S-1 | Cerrada | Los cuatro eventos críticos salen «en uso: turnos» y desmarcados. Tras retirar un sector, los turnos conservan los suyos |
| S-2 | Cerrada | La matriz y la exposición dicen «sin contar 2 cometidos con condición: 1 en parte, 1 no cumplido». Sin esfuerzo principal calculable, «—» con su explicación. Ver T-1 |
| S-3 | Cerrada | El batallón superior sin F.E. se importa como entidad en los seis cometidos que lo citan |
| S-4 | Cerrada | Con las fases de una directiva real, los cuatro turnos salen «fase sin vincular». Al elegirla, la cabecera da el mando apoyado correcto |
| S-5 | Cerrada | Sin barra ni veredicto verde. «Según el árbitro» en el turno y en la exposición |
| S-6 | Cerrada | Cada agrupación se lee con su nombre y sus unidades |
| S-7 | Cerrada | Probada con datos ficticios. Ver T-2 |
| S-8 | Cerrada | 5 agrupaciones por LA llegan con la importación. Los planes las empeñan por id y por nombre. Avisa de las unidades sin F.E. |
| Analogía | Cerrada | 6 unidades propias «analogía» y 1 «supuesto»; las rojas, sin marca. Se ve en ORBAT, turno, estadística y exposición |
| Manual, 14 a 16 | Correcto | Capturas legibles y texto acorde con la app. En la 15 queda una franja en blanco a la derecha |
| Nombre nuevo | Correcto en la app y el manual | Ver T-5 |

## 3. Detalles nuevos

### T-1. La celda sigue en verde con el cometido esencial «no cumplido»
- **Qué hizo la app:** «> 99 %» sobre fondo verde, con la nota «1 no cumplido» debajo.
- **Gravedad:** cosmético, pero el color se lee antes que la nota.
- **Propuesta:** celda en ámbar si algún cometido con condición del esfuerzo principal está pendiente o «en parte», y en rojo si está «no cumplido». El porcentaje no cambia.
- **Ejemplo ficticio:** `fix` con `me:true` valorado «NO» y P(éxito) = 0,99.

### T-2. «Segregada de X al Y» guarda mal los dos datos
- **Qué hizo la app:** origen «X al Y» y destino vacío, sin aviso.
- **Gravedad:** pierde un dato.
- **Propuesta:** cortar el origen en « a », « al » o « a la ».
- **Ejemplo ficticio:** `{"name":"Cía. X","rel":"segregada de Bn Y al Grupo Z"}`.

### T-3. Concordancia de número
- **Qué hizo la app:** «4 pendiente», «1 unidades con F.E. supuesto».
- **Gravedad:** cosmético.
- **Ejemplo ficticio:** dos cometidos sin valorar.

### T-4. «Retirar plantilla» propone quitar el sector de mar
- **Qué hizo la app:** viene marcado porque ningún plan lo usa. En una operación anfibia interesa conservarlo, aunque el combate sea en tierra.
- **Gravedad:** cosmético: se puede desmarcar.
- **Propuesta:** sectores desmarcados por defecto también aquí.
- **Ejemplo ficticio:** plantilla conjunta con enfrentamientos sólo en `P1`.

### T-5. Queda el nombre antiguo en `README.md`
- **Gravedad:** cosmético.

## 4. Valoración y siguiente paso
La herramienta está lista para probarla en clase como apoyo a la confrontación. Cowork propone **cerrar este ciclo** tras T-1 y T-2 y pasar a lo que estas pruebas no pueden medir:
1. **Alumnos:** un sindicato con una operación corta, midiendo tiempo y dudas.
2. **Extracción real:** la petición respondida por una IA que no conozca los documentos.
3. **Tabla de F.E. de las FAS**, que valida el Departamento. Hasta entonces los porcentajes no sirven para comparar LA.
