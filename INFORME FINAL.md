# Informe final · Unidad IV
## Desempeño, optimización y monitoreo de bases de datos: DBA de una tienda (BDventas)

| | |
|---|---|
| **Integrante 1** | Navarrete Diaz Luis Alejandro |
| **Integrante 2** | Jesús Rubén Monzón García |
| **Materia / Grupo** |  Gestion de Seguridad y Fundamentos de Base de Datos/ 4-3 |
| **Profesor(a)** | Fidel Bojórquez Solis |
| **Fecha** | 17 de diciembre de 2026 |
| **Motores** | PostgreSQL 16.16 (Debian, Docker) y MongoDB 7.0.48 (Docker) |
| **Equipo** | PC con Windows, Docker Desktop y PowerShell |

---

## 1. Resumen

Se administró y optimizó una base de ventas de una tienda en dos motores: PostgreSQL (relacional) y MongoDB (documental). Cada motor se cargó con **50 000 ventas** y se trabajaron los laboratorios 4.1 a 4.7 del manual: diagnóstico, optimización de consultas, índices, diseño documental y agregaciones, concurrencia, monitoreo y automatización de respaldos.

Resultados principales:

| Hallazgo | PostgreSQL | MongoDB |
|---|---|---|
| Búsqueda por `idcliente` sin índice → con índice | 2.050 ms → 0.089 ms (**96 % menos**) | 15 ms, 50 000 docs → 0 ms, 20 docs |
| Costo de escribir 20 000 registros con 5 índices (vs. 1 índice) | 61.3 ms → 182.0 ms (**≈3×**) | 142 ms → 259 ms (**+82 %**) |
| Bloqueo / deadlock | Bloqueo de fila observado con `pg_stat_activity`; deadlock detectado y una transacción abortada | `$inc` atómico: contador final **2 000** |
| Respaldo y restauración de prueba | `pg_dump` / `pg_restore`: **50 000** filas | `mongodump` / `mongorestore`: **50 000** documentos |

La conclusión de fondo es que cada decisión de un DBA debe sustentarse en medición (planes de ejecución, documentos examinados, tiempos) y que los índices aceleran las lecturas selectivas a cambio de escrituras más lentas y más almacenamiento.

---

## 2. Entorno y datos de prueba

**Versiones registradas** (`evidencias/00_versiones.md`):
- PostgreSQL 16.16 (Debian 16.16-1.pgdg13+1), x86_64.
- MongoDB 7.0.48.

**Contenedores:** `practicaPG` (postgres:16, puerto 5432) y `practicaMongo` (mongo:7, puerto 27017), con la carpeta del proyecto montada en `/work`.

**Datos:**

| Aspecto | PostgreSQL | MongoDB |
|---|---|---|
| Objeto | Tabla `Ventas` con `CHECK` en `estado` y `ciudad` | Colección `Ventas` con `$jsonSchema` (`validationLevel: strict`) |
| Registros | 50 000 (`INSERT ... generate_series`, valores con `random()`) | 50 000 (`insertMany` en lotes de 5 000, valores determinísticos) |
| Distribución por ciudad | 9 936 a 10 081 por ciudad | Exactamente 10 000 por ciudad |
| Estado | 2 valores: `Pagada` / `Pendiente` | 35 002 `Pagada` y 14 998 `Pendiente` |
| Rango de fechas | 2025-01-01 a 2026-11-30 (699 días) | 2025-01-01 a 2026-11-30 |

Los datos de ambos motores no son idénticos fila a fila (PostgreSQL usa `random()` y MongoDB una fórmula fija), por lo que se comparan **tendencias** y no cifras absolutas. Por ejemplo, la búsqueda por `idcliente = 101` devuelve 23 filas en PostgreSQL y 20 documentos en MongoDB.

**Evidencia:**

![Versiones de PostgreSQL y MongoDB](evidencias/capturas/00_pg_version%26mongo.PNG)
![Conteo en PostgreSQL](evidencias/capturas/01_pg_conteo_50000.png)
![Conteo en MongoDB](evidencias/capturas/02_mongo_conteo_50000..PNG)
![Documentos de MongoDB](evidencias/capturas/02_Mongo%20conteo2.PNG)

---

## 3. Laboratorio 4.1 · Diagnóstico inicial

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop |
| Objetivo de la prueba | Medir una consulta base sin índices y obtener métricas de sesiones, conexiones y tamaño |
| Comando o consulta ejecutada | `EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE idcliente = 101;` y `db.Ventas.find({idcliente:101}).explain("executionStats")` |
| Resultado antes | Seq Scan / COLLSCAN sobre 50 000 filas o documentos para devolver 23 / 20 |
| Cambio aplicado | Ninguno (línea base) |
| Resultado después | No aplica |
| Interpretación y conclusión | Falta de índice en `idcliente`: se revisa casi toda la tabla para obtener menos del 0.05 % |
| Evidencia | `evidencias/41_pg.md`, `evidencias/41_mongo.md` y capturas de esta sección |

### Línea base (sin índices)

| Métrica | PostgreSQL 16 | MongoDB 7.0.48 |
|---|---|---|
| Plan | Seq Scan | COLLSCAN |
| Filas/docs examinados | 50 000 (23 devueltas + 49 977 descartadas) | 50 000 |
| Devueltos | 23 | 20 |
| Tiempo de ejecución | 2.249 ms | 13 ms |
| Lecturas de buffer | 422 (`shared hit`) | no aplica |
| Tamaño de BD | 12 MB | 2.36 MB (`totalSize`) |
| Conexiones | 6 de 100 | 4 actuales, 1 activa, 0 rechazadas |
| Índices existentes | 1 (clave primaria) | 1 (`_id`) |

### Hipótesis de cuello de botella

1. **Falta de índice en `idcliente`: CONFIRMADA.** PostgreSQL leyó 50 000 filas y descartó 49 977; MongoDB examinó 50 000 documentos. El costo crece de forma lineal con el volumen.
2. **Contención por conexiones o bloqueos: DESCARTADA.** PostgreSQL usa 6 de 100 conexiones y no hay sesiones con `wait_event_type = Lock` (la única sesión activa es la propia consulta de diagnóstico). MongoDB tiene 4 conexiones y 0 rechazadas.

**Observación:** `last_analyze` aparece vacío en PostgreSQL pero `last_autoanalyze` tiene fecha: el autovacuum ya había generado estadísticas.

**Evidencia:**

![EXPLAIN en PostgreSQL](evidencias/capturas/41_pg_explain.png)
![explain en MongoDB](evidencias/capturas/41_mongo_explain.PNG)
![Métricas iniciales](evidencias/capturas/41_metricas.PNG)

---

## 4. Laboratorio 4.2 · Optimización de consultas

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop |
| Objetivo de la prueba | Reducir trabajo por consulta sin cambiar el resultado; usar estadísticas y paginación por clave |
| Comando o consulta ejecutada | `EXTRACT(year/month)` / `$expr` con `$year`/`$month` frente a filtro por rango de fechas; `ANALYZE ventas`; `WHERE id > 1000 ORDER BY id LIMIT 100` |
| Resultado antes | `EXTRACT` + `SELECT *`: 7.756 ms (PG), 22 ms (Mongo) |
| Cambio aplicado | Filtro por rango, proyección de 3 columnas, `ANALYZE`, paginación por clave |
| Resultado después | Rango: 2.798 ms (PG), 15 ms (Mongo); paginación: 0.081 ms (PG), 0 ms (Mongo) |
| Interpretación y conclusión | Menos trabajo por fila y consulta preparada para usar índice; el plan sigue siendo escaneo completo hasta crear índices (Lab 4.3) |
| Evidencia | `evidencias/42_pg.md`, `evidencias/42_mongo.md` y capturas de esta sección |

**PostgreSQL**

| Consulta | Plan | Filas devueltas | Filas descartadas | Tiempo |
|---|---|---|---|---|
| `estado + idcliente` (sin índice) | Seq Scan | 10 | 49 990 | 2.944 ms |
| `EXTRACT(year/month)` + `SELECT *` (antes) | Seq Scan | 2 237 | 47 763 | 7.756 ms |
| Rango de fechas + 3 columnas (después) | Seq Scan | 2 237 | 47 763 | 2.798 ms |
| Rango tras `ANALYZE` | Seq Scan | 2 237 | 47 763 | 2.416 ms |
| Paginación por clave (`id > 1000 LIMIT 100`) | Index Scan (`ventas_pkey`) | 100 | 0 | 0.081 ms |

**MongoDB**

| Consulta | Plan | Docs examinados | Devueltos | Tiempo |
|---|---|---|---|---|
| `estado + idcliente` | COLLSCAN | 50 000 | 20 | 16 ms |
| `$expr` con `$year`/`$month` (antes) | COLLSCAN | 50 000 | 2 215 | 22 ms |
| Rango + proyección (después) | COLLSCAN | 50 000 | 2 215 | 15 ms |
| Paginación `_id > 1000` | IXSCAN | 100 | 100 | 0 ms |

### Interpretación

1. **Reescritura por rango.** En PostgreSQL el tiempo bajó de 7.756 ms a 2.798 ms (**64 % menos**) y en MongoDB de 22 ms a 15 ms (**32 % menos**). El rango compara la columna directamente, sin calcular una función por fila, y la proyección transfiere solo las columnas necesarias. Además, aplicar `EXTRACT` sobre la columna impediría usar un índice sobre `fecha_venta`; el rango sí lo permite.
2. **Estadísticas.** Tras `ANALYZE`, la estimación del filtro por rango pasó de `rows=2300` a `rows=2193`, frente a 2 237 filas reales. El plan con `EXTRACT` estimaba `rows=1` contra 2 237 reales, un error que puede llevar al optimizador a elegir un mal plan. La diferencia de tiempo (2.798 a 2.416 ms) está dentro del ruido de medición; el beneficio real es la mejor estimación. MongoDB no tiene `ANALYZE`; sus estadísticas se consultan con `collStats` (50 000 documentos, 5 394 994 bytes, 107 bytes promedio).
3. **Paginación por clave.** Usa el índice de la clave primaria y lee solo 100 filas (0.081 ms frente a ~2.8 ms de un escaneo completo, unas 35 veces menos). Escala mejor que `OFFSET` con volúmenes grandes.
4. **Seq Scan / COLLSCAN no siempre es un error.** Aquí se devuelve el 4.5 % de la tabla y aún no existen índices, por lo que no había alternativa.

**Conclusión.** La reescritura del filtro como rango redujo el tiempo en ambos motores al evitar funciones por fila y proyectar solo lo necesario, pero el plan siguió siendo de escaneo completo porque no hay índice en `fecha_venta`. `ANALYZE` mejoró la estimación del optimizador y la paginación por clave primaria demostró ser la técnica más eficiente.

**Evidencia:**

![PostgreSQL antes](evidencias/capturas/42_pg_antes.PNG)
![PostgreSQL después](evidencias/capturas/42_pg_despues.PNG)
![MongoDB antes](evidencias/capturas/42_mongo_antes..PNG)
![MongoDB después](evidencias/capturas/42_mongo_despues..PNG)

---

## 5. Laboratorio 4.3 · Índices y estructuras de acceso

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop |
| Objetivo de la prueba | Evaluar el beneficio de índices simples y compuestos y su costo de escritura |
| Comando o consulta ejecutada | Búsqueda por `idcliente`; búsqueda por `estado` y `fecha_venta` ordenada; inserción de 20 000 registros (PG con `ROLLBACK`; Mongo con limpieza posterior) |
| Resultado antes | Seq Scan / COLLSCAN; inserción: 61.3 ms (PG), 142 ms (Mongo) |
| Cambio aplicado | Índices en `idcliente`, `(estado, fecha_venta)`, `ciudad` e `importe` |
| Resultado después | Bitmap Index Scan / IXSCAN; inserción: 182.0 ms (PG), 259 ms (Mongo) |
| Interpretación y conclusión | Los índices aceleran las lecturas selectivas pero encarecen las escrituras; se conserva un conjunto mínimo de dos índices útiles |
| Evidencia | `evidencias/43_*.md` y capturas de esta sección |

### Índices creados

| Motor | Índices |
|---|---|
| PostgreSQL | `ventas_pkey` (1552 kB), `idx_ventas_cliente` (392 kB), `idx_ventas_estado_fecha` (392 kB), `idx_ventas_ciudad` (360 kB), `idx_ventas_importe` (1256 kB) |
| MongoDB | `_id_`, `idcliente_1`, `estado_1_fecha_venta_-1`, `ciudad_1`, `importe_1` |

### Resultados antes y después

**PostgreSQL**

| Consulta | Antes (1 índice) | Después (5 índices) |
|---|---|---|
| `WHERE idcliente = 101` | Seq Scan, 50 000 filas leídas, **2.050 ms** | Bitmap Index Scan (`idx_ventas_cliente`), 23 filas, **0.089 ms** (96 % menos) |
| `estado='Pagada' AND fecha_venta >= '2026-01-01' ORDER BY fecha_venta DESC` | Seq Scan + Sort, **5.810 ms** | Bitmap Index Scan (`idx_ventas_estado_fecha`) + Sort, **4.716 ms** (19 % menos) |
| `INSERT` de 20 000 filas | **61.304 ms** | **182.013 ms** (≈3× más lento) |

**MongoDB**

| Consulta | Antes (1 índice) | Después (5 índices) |
|---|---|---|
| `{idcliente:101}` | COLLSCAN, 50 000 docs, 15 ms | IXSCAN, 20 claves y 20 docs, 0 ms |
| `{estado:"Pagada", fecha_venta:{$gte:…}}` ordenada por fecha | COLLSCAN, 50 000 docs, 28 ms | IXSCAN, 16 729 claves y docs, 22 ms |
| `insertMany` de 20 000 docs | **142 ms** | **259 ms** (+82 %) |

### Interpretación

- **Consulta muy selectiva (`idcliente`):** el índice reduce la lectura de 50 000 registros a unas decenas y el tiempo cae un orden de magnitud.
- **Consulta poco selectiva (`estado` + `fecha`):** la mejora es modesta (19 % en PostgreSQL, 21 % en MongoDB) porque la consulta devuelve unas 12 000 a 16 700 filas, cerca de un tercio de la tabla, y el ordenamiento sigue siendo costoso en PostgreSQL. Un índice rinde más cuanto más selectivo es el filtro.
- **Costo de escritura:** con 5 índices, insertar 20 000 registros tardó ≈3× más en PostgreSQL y 82 % más en MongoDB, porque cada inserción debe actualizar todos los índices. Además, `ciudad` e `importe` ocupan 1 616 kB adicionales en PostgreSQL sin aportar a las consultas medidas.

### Conjunto mínimo de índices (paso 15)

| Decisión | Índice | Justificación |
|---|---|---|
| **Se mantiene** | `idcliente` | Filtro y join frecuente, muy selectivo (~2 000 valores distintos); la consulta pasó de 50 000 a 23 filas leídas |
| **Se mantiene** | `(estado, fecha_venta)` | Igualdad más rango y ordenamiento; evita el escaneo completo en consultas de reportes |
| **Se elimina / no se crea** | `ciudad` | Solo 5 valores distintos: muy poca selectividad |
| **Se elimina / no se crea** | `importe` | Casi no se filtra por igualdad y es el segundo índice más grande (1256 kB) |
| **No se crea** | `estado` solo | Solo 2 valores distintos; ya está cubierto como prefijo del índice compuesto |

Los índices `ciudad` e `importe` se eliminaron de ambos motores después de medir.

**Conclusión.** Los índices correctos reducen drásticamente el trabajo en consultas selectivas, pero cada índice adicional cuesta almacenamiento y tiempo de escritura. Se debe indexar según las consultas reales y validar con el plan de ejecución.

**Evidencia:**

![Antes y después en PostgreSQL](evidencias/capturas/43_pg_antes%26despues.png)
![Después en PostgreSQL y MongoDB](evidencias/capturas/43_pg_despues%20y%20mongo.PNG)
![Índices creados](evidencias/capturas/43_indices_creados.PNG)
![Inserción antes y después](evidencias/capturas/43_insercion_antes_despues.PNG)
![Conjunto mínimo](evidencias/capturas/43_conjunto_minimo.png)

---

## 6. Laboratorio 4.4 · Diseño documental y agregaciones (MongoDB)

| Elemento | Registro |
|---|---|
| Motor y versión | MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop |
| Objetivo de la prueba | Índice compuesto con filtro y orden, pipeline de agregación y comparación entre diseño referenciado y desnormalizado |
| Comando o consulta ejecutada | `find({estado:"Pagada"}).sort({fecha_venta:-1}).limit(20)`; pipeline `$match → $group → $sort → $limit`; `$lookup` frente a documento embebido |
| Resultado antes | Sin índice compuesto: COLLSCAN |
| Cambio aplicado | Índice `{estado:1, fecha_venta:-1}` |
| Resultado después | IXSCAN con 20 claves y 20 documentos examinados, 0 ms |
| Interpretación y conclusión | El índice sirve filtro y orden a la vez; el diseño debe elegirse según el patrón de lectura y de actualización |
| Evidencia | `evidencias/44_mongo.md` y capturas de esta sección |

### Índice compuesto
La consulta filtrada y ordenada con `limit(20)` usó **IXSCAN** y examinó solo 20 claves y 20 documentos para devolver 20 (0 ms), sin ordenar en memoria.

### Pipeline de agregación
```javascript
db.Ventas.aggregate([
  {$match:{estado:"Pagada"}},
  {$group:{_id:"$idcliente", totalVentas:{$sum:"$importe"}, operaciones:{$sum:1}}},
  {$sort:{totalVentas:-1}},
  {$limit:10}
]);
```
Top 3 de clientes por total de ventas pagadas:

| Cliente | Total de ventas | Operaciones |
|---|---|---|
| 81 | 164 180 | 20 |
| 2491 | 163 360 | 20 |
| 2051 | 162 960 | 20 |

Estadísticas de ejecución: el `$match` usó el índice sobre `estado` (35 002 claves y documentos examinados, que son todas las ventas pagadas) y la agregación tardó **63 ms**. El filtro temprano reduce los documentos que entran a `$group`; aun así, `$group` y `$sort` deben leer los 35 002 documentos, por lo que un índice no elimina todo el trabajo de una agregación.

### Diseño referenciado frente a desnormalizado

| Aspecto | Referenciado (`ventas_ref` + `clientes`) | Desnormalizado (`ventas_desnorm`) |
|---|---|---|
| Lectura de una venta con cliente | Requiere `$lookup` (o segunda consulta) | Un solo `find` |
| Cambio de nombre del cliente | 1 `updateOne` sobre `clientes` | `updateMany` sobre todas las ventas del cliente |
| Consistencia | Una sola copia del dato | Riesgo de copias desactualizadas |
| Tamaño del documento | Menor | Mayor, por datos duplicados |

**Decisión de diseño.** Para ventas, que se consultan junto con el cliente y cuyo nombre cambia poco, conviene **embeber los datos estables** (nombre y ciudad del cliente) para leer en una sola operación, y **referenciar** lo que cambia con frecuencia. Se acepta el costo de un `updateMany` ocasional a cambio de lecturas más rápidas.

**Evidencia:**

![IXSCAN y pipeline](evidencias/capturas/44_ixscan%26pipeline.PNG)
![Esquemas referenciado y desnormalizado](evidencias/capturas/44_esquemas.PNG)

---

## 7. Laboratorio 4.5 · Concurrencia controlada

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop (3 ventanas de PowerShell) |
| Objetivo de la prueba | Observar bloqueos de fila, deadlock y actualizaciones atómicas |
| Comando o consulta ejecutada | `UPDATE ventas SET importe = importe + 1 WHERE id = 1` en dos sesiones; actualización cruzada de las filas 1 y 2; `$inc` desde dos clientes |
| Resultado antes | Contador de deadlocks en 0; `contador` de Mongo reiniciado a 0 |
| Cambio aplicado | Transacciones abiertas sin confirmar en sesiones concurrentes |
| Resultado después | Espera por bloqueo, un deadlock detectado y `contador = 2000` |
| Interpretación y conclusión | PostgreSQL serializa escrituras sobre la misma fila y aborta una transacción en un ciclo; MongoDB garantiza atomicidad por documento |
| Evidencia | `evidencias/45_pg_bloqueo_deadlock.md`, `evidencias/45_mongo.md` y capturas de esta sección |

### 7.1 Bloqueo en PostgreSQL
1. Una sesión inició una transacción y actualizó la fila `id = 1` sin confirmar.
2. Otra sesión intentó actualizar la misma fila y **quedó esperando**.
3. Desde una tercera ventana, `pg_stat_activity` mostró la sesión bloqueada:

| pid | wait_event_type | wait_event | state | query | bloqueado_por |
|---|---|---|---|---|---|
| 469 | Lock | transactionid | active | `UPDATE ventas SET importe = importe + 1 WHERE id = …` | {460} |

4. Al terminar la transacción de la sesión bloqueadora, el `UPDATE` de la sesión en espera se completó (`UPDATE 1`).

Los lectores no se bloquean gracias a MVCC; lo que espera es otro escritor sobre la misma fila. Una transacción larga mantiene sus bloqueos más tiempo y retrasa a las demás.

### 7.2 Deadlock en PostgreSQL (solo laboratorio)
Dos transacciones actualizaron las filas 1 y 2 en **orden inverso**. El motor detectó el ciclo y abortó una de ellas:

```
ERROR:  deadlock detected
DETAIL:  Process 528 waits for ShareLock on transaction 759; blocked by process 520.
Process 520 waits for ShareLock on transaction 760; blocked by process 528.
CONTEXT:  while updating tuple (421,3) in relation "ventas"
```

La transacción abortada se revirtió con `ROLLBACK` y la otra pudo continuar. El contador `pg_stat_database.deadlocks` quedó en **1** (ver Lab 4.6).

**Prevención:** acceder a las filas en un orden consistente, mantener transacciones cortas y reintentar de forma controlada.

### 7.3 `$inc` atómico en MongoDB
Dos clientes ejecutaron al mismo tiempo 1 000 `updateOne({_id:1}, {$inc:{contador:1}})` cada uno, con `contador` inicial en 0. Resultado final:

```
{ _id: 1, contador: 2000 }
```

No se perdió ninguna actualización: `$inc` es atómico a nivel de documento.

**Conclusión.** PostgreSQL resuelve la concurrencia con bloqueos de fila y MVCC, y resuelve los ciclos abortando una transacción. MongoDB garantiza atomicidad por documento, lo que permite contadores correctos sin transacciones.

**Evidencia:**

![Sesión esperando el bloqueo](evidencias/capturas/45_bloqueo_espera.PNG)
![pg_stat_activity con wait_event_type = Lock](evidencias/capturas/45_pg_stat_activity.PNG)
![Deadlock detectado](evidencias/capturas/45_deadlock.PNG)
![Contador de MongoDB = 2000](evidencias/capturas/45_mongo_inc_2000..PNG)

---

## 8. Laboratorio 4.6 · Monitoreo y diagnóstico

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026, PC con Docker Desktop |
| Objetivo de la prueba | Obtener métricas básicas, validar estructuras, diseñar tablero y alertas, y diagnosticar una consulta lenta |
| Comando o consulta ejecutada | `pg_database_size`, `pg_stat_activity`, `pg_stat_database`, `VACUUM (VERBOSE, ANALYZE)`; `serverStatus()`, `db.stats()`, `$currentOp`, `validate` |
| Resultado antes | Base en reposo, sin sesiones esperando |
| Cambio aplicado | Consulta lenta simulada con `$where: "sleep(200) \|\| true"` en MongoDB |
| Resultado después | Operación visible en `currentOp` con su `opid` y tiempo en ejecución |
| Interpretación y conclusión | Las vistas `pg_stat_*` y los comandos de diagnóstico de MongoDB permiten detectar y diagnosticar el incidente |
| Evidencia | `evidencias/46_pg_metricas.md`, `evidencias/46_mongo_metricas.md` y capturas de esta sección |

### 8.1 Métricas obtenidas

| Métrica | PostgreSQL | MongoDB |
|---|---|---|
| Tamaño de la base | 14 MB (tabla `ventas`: 6 936 kB total; índices: 3 528 kB) | `totalSize` 5.29 MB; `dataSize` 5.40 MB |
| Conexiones | 7 de 100 | 4 actuales, 0 rechazadas |
| Operaciones acumuladas | 295 commits, 5 rollbacks; 90 070 inserciones, 20 actualizaciones, 8 borrados | 90 005 inserciones, 31 consultas, 2 033 actualizaciones, 2 borrados |
| Bloqueos / deadlocks | **1 deadlock** registrado | Ninguno |
| Consultas activas | Solo la propia consulta de diagnóstico | `$currentOp` sin operaciones de usuario largas |
| Objetos | 1 tabla | 5 colecciones, 8 índices |

Los contadores acumulados incluyen las pruebas de los laboratorios anteriores (inserciones de prueba, actualizaciones de concurrencia, etc.).

### 8.2 Utilerías de validación
`DBCC` y las vistas de administración dinámica (DMV) pertenecen a **SQL Server** y no se usan aquí. Sus equivalentes son:

| Tarea | PostgreSQL | MongoDB |
|---|---|---|
| Mantenimiento / validación | `VACUUM (VERBOSE, ANALYZE) ventas;` → completado sin errores | `db.runCommand({validate:"Ventas"})` → `valid: true`, 50 000 registros, 3 índices, sin errores ni advertencias |
| Estadísticas del motor | `pg_stat_activity`, `pg_stat_database`, `pg_stat_user_tables` | `serverStatus()`, `dbStats`, `collStats`, `currentOp` |

### 8.3 Incidente simulado: consulta lenta
Se ejecutó una consulta deliberadamente lenta en MongoDB (`$where` con `sleep(200)`) y, desde otra ventana, se diagnosticó con `$currentOp`:

| Dato | Valor |
|---|---|
| Operación | `find` sobre `BDventas.Ventas` con filtro `$where: 'sleep(200) \|\| true'` |
| `opid` | 102329 |
| Tiempo en ejecución | 4 s (al momento de la captura) |

**Procedimiento de diagnóstico:**
1. Definir impacto, inicio y alcance: una operación de larga duración sobre `BDventas.Ventas`.
2. Comprobar disponibilidad y recursos: motor activo y 4 conexiones.
3. Identificar sesiones o consultas anómalas con `$currentOp` (MongoDB) o `pg_stat_activity` (PostgreSQL).
4. Revisar cambios recientes: ninguno.
5. Reproducir en entorno controlado: se hizo en la base de práctica.
6. Mitigación segura y documentación: `db.killOp(<opid>)` en MongoDB y `SELECT pg_cancel_backend(<pid>)` en PostgreSQL cancelan la operación sin reiniciar el servicio.

**Diagnóstico de la consulta lenta en PostgreSQL.** Mientras `SELECT pg_sleep(120);` estaba en ejecución, se consultó `pg_stat_activity` desde otra ventana:

| pid | duración | state | query |
|---|---|---|---|
| 843 | 00:00:12.645 | active | `SELECT pg_sleep(120);` |

**Mitigación ejecutada en MongoDB.** Con el `opid` obtenido en `$currentOp` se ejecutó:

```
db.getSiblingDB('admin').killOp(102329)
{ info: 'attempting to kill op', ok: 1 }
```

MongoDB confirmó el intento de cancelación (`ok: 1`). Una consulta posterior a `$currentOp` mostró otra operación lenta distinta (`opid 129774`, 5 s en ejecución), de una nueva ejecución de la prueba; esto confirma que `$currentOp` permite localizar cada operación por su `opid` antes de cancelarla.

**Mitigación ejecutada en PostgreSQL.** Se provocó una consulta lenta con `SELECT pg_sleep(120);` en una ventana y, desde otra, se canceló con el `pid` del proceso (`pg_cancel_backend` solo acepta PIDs de PostgreSQL, no el `opid` de MongoDB):

| Paso | Comando | Resultado |
|---|---|---|
| Consulta lenta (ventana A) | `SELECT pg_sleep(120);` | Quedó en ejecución |
| Cancelación (ventana B) | `SELECT pg_cancel_backend(788);` | Devolvió `t` (cancelación enviada) |
| Efecto en la ventana A | — | `ERROR:  canceling statement due to user request` |

El diagnóstico (pid 843) y la cancelación (pid 788) corresponden a dos ejecuciones distintas del mismo procedimiento, por eso los pid difieren. La cancelación terminó solo esa consulta, sin reiniciar el servicio ni afectar otras sesiones, que es lo que se busca en una mitigación segura.

### 8.4 Tablero de monitoreo (maqueta)

| # | Indicador | Unidad | Fuente PostgreSQL | Fuente MongoDB |
|---|---|---|---|---|
| 1 | Disponibilidad | up/down | `pg_isready` | `ping` |
| 2 | Latencia p95 | ms | `pg_stat_statements` | profiler |
| 3 | Throughput | ops/s | `pg_stat_database` | `opcounters` |
| 4 | Conexiones activas | n / máx | `pg_stat_activity` | `connections` |
| 5 | Tamaño de BD | MB | `pg_database_size` | `dbStats` |
| 6 | Espacio libre en disco | % | Sistema operativo | Sistema operativo |
| 7 | Bloqueos / deadlocks | n | `pg_stat_database` | `currentOp` |
| 8 | Éxito del último respaldo | sí/no | `backup_log.csv` | `backup_log.csv` |

### 8.5 Alertas

| Alerta | Umbral | Duración | Severidad | Acción sugerida |
|---|---|---|---|---|
| Servicio no disponible | ping falla | 1 min | Crítica | Revisar contenedor y logs; reiniciar |
| Conexiones cercanas al máximo | > 80 % del máximo | 5 min | Alta | Revisar pool y sesiones ociosas |
| Disco bajo o respaldo fallido | < 15 % libre o código de salida ≠ 0 | Inmediata | Alta | Liberar espacio o repetir el respaldo |

**Conclusión.** Con las vistas del motor se obtienen tamaño, conexiones, throughput, bloqueos y operaciones activas sin herramientas externas. Para operación continua se recomienda recolectar estas métricas con Prometheus y visualizarlas en Grafana, con las alertas anteriores.

**Evidencia:**

![Métricas y validación](evidencias/capturas/46_metricas%26VALIDACION.PNG)
![Consulta lenta detectada con currentOp](evidencias/capturas/46_consulta_lenta.PNG)

---

## 9. Laboratorio 4.7 · Automatización segura (respaldos)

| Elemento | Registro |
|---|---|
| Motor y versión | PostgreSQL 16.16 y MongoDB 7.0.48 |
| Fecha / equipo | 17/12/2026 (respaldo a las 19:10), PC con Windows y Docker Desktop |
| Objetivo de la prueba | Automatizar respaldos, registrar su resultado, restaurarlos en una base de prueba y definir alertas |
| Comando o consulta ejecutada | `scripts/backup.ps1` (`pg_dump -Fc` y `mongodump --gzip`) y `scripts/restore_test.ps1` |
| Resultado antes | Sin respaldos |
| Cambio aplicado | Respaldo manual, restauración de prueba y tarea programada diaria |
| Resultado después | Respaldos con código de salida 0; restauración con 50 000 registros en cada motor |
| Interpretación y conclusión | Un respaldo solo es confiable si se prueba su restauración |
| Evidencia | `evidencias/47_*.md`, `backups/backup_log.csv` y capturas de esta sección |

### 9.1 Respaldo (`backup_log.csv`)

| Motor | Duración | Código de salida | Tamaño | Archivo |
|---|---|---|---|---|
| PostgreSQL | 0.37 s | 0 | 651 663 bytes | `bdventas_20261217_191005.dump` |
| MongoDB | 0.94 s | 0 | 833 977 bytes | `bdventas_20261217_191005.archive` |

Contenido de la carpeta `backups\` (listado con `Get-ChildItem backups`):

| Archivo | Tamaño (bytes) | Fecha de modificación |
|---|---|---|
| `backup_log.csv` | 301 | 17/12/2026 19:10:06 |
| `bdventas_20261217_191005.archive` | 833 977 | 17/12/2026 19:10:06 |
| `bdventas_20261217_191005.dump` | 651 663 | 17/12/2026 19:10:05 |

Los tamaños coinciden con los registrados en `backup_log.csv`. Espacio libre en `C:` tras el respaldo: **68.4 GB**.

### 9.2 Restauración de prueba

| Motor | Destino | Resultado |
|---|---|---|
| PostgreSQL | Base `bdventas_test` (`pg_restore`) | `filas_restauradas = 50000` |
| MongoDB | Base `BDventas_test` (`mongorestore --nsFrom/--nsTo`) | `docs restaurados: 50000` |

### 9.3 Programación
Se registró en el Programador de tareas de Windows la tarea **`BackupBDventas`**, diaria a las **02:00**, con estado **Ready**. La contraseña de MongoDB se lee de la variable de entorno `MONGO_PASS` y no está en el código.

### 9.4 Alerta de respaldo
`backup.ps1` escribe en `backups/alertas.log` cuando ocurre alguna de estas condiciones:
- el código de salida del respaldo es distinto de 0;
- el archivo generado pesa 0 bytes;
- el espacio libre en disco es menor de 10 GB.

En producción esta alerta se conectaría al correo o canal institucional.

**Conclusión.** Los respaldos se generaron en menos de un segundo, se registraron con fecha, duración, código de salida y tamaño, y se restauraron con éxito en bases de prueba, lo que demuestra que son utilizables.

**Evidencia:**

![Registro de respaldos](evidencias/capturas/47_backup_log.PNG)
![Restauración con 50 000 registros](evidencias/capturas/47_restore_50000.PNG)
![Tarea programada](evidencias/capturas/47_tarea_programada.PNG)

---

## 10. Proyecto integrador: cobertura de pasos 41 a 49

| Paso | Requisito | Dónde se cumple |
|---|---|---|
| 41 | Datos de prueba y versiones | Sección 2 y `evidencias/00_*`, `01_*`, `02_*` |
| 42 | Línea base de consultas | Sección 3 (Lab 4.1) |
| 43 | Detectar y optimizar una consulta costosa | Sección 4 (Lab 4.2) |
| 44 | Diseñar índices y explicar el costo de escritura | Sección 5 (Lab 4.3) |
| 45 | Agregación MongoDB y esquema documental | Sección 6 (Lab 4.4) |
| 46 | Situación de concurrencia y su resolución | Sección 7 (Lab 4.5) |
| 47 | Monitoreo, alertas y tablero | Sección 8 (Lab 4.6) |
| 48 | Respaldo automatizado y restauración de prueba | Sección 9 (Lab 4.7) |
| 49 | Informe con comandos, capturas, resultados y conclusiones | Este documento |

---

## 11. Conclusiones generales

1. **Medir antes de optimizar.** `EXPLAIN (ANALYZE, BUFFERS)` y `explain("executionStats")` permitieron justificar cada cambio con evidencia (filas y documentos examinados, tiempos, planes).
2. **Los índices ayudan cuando el filtro es selectivo.** La búsqueda por `idcliente` pasó de 50 000 a 23 filas leídas (2.050 ms a 0.089 ms en PostgreSQL). Con filtros poco selectivos la mejora fue modesta.
3. **Todo índice tiene costo.** Con 5 índices, la inserción de 20 000 registros fue ≈3× más lenta en PostgreSQL y 82 % más lenta en MongoDB; por eso se dejó un conjunto mínimo de dos índices útiles.
4. **Escribir bien la consulta importa.** Evitar funciones sobre la columna filtrada, filtrar por rango, proyectar solo lo necesario y paginar por clave reducen el trabajo del motor.
5. **El modelo de datos define el desempeño en MongoDB.** Embeber acelera las lecturas pero duplica datos; referenciar mantiene consistencia a costa de `$lookup`.
6. **Concurrencia.** PostgreSQL bloquea a nivel de fila y resuelve deadlocks abortando una transacción; mantener transacciones cortas y un orden de acceso consistente los previene. En MongoDB, `$inc` garantizó un resultado exacto (2 000) por atomicidad de documento.
7. **Monitoreo y respaldos.** Las vistas `pg_stat_*` y los comandos de diagnóstico de MongoDB cubren las métricas esenciales, y un respaldo solo es válido si se prueba su restauración (50 000 registros recuperados en ambos motores).
8. **Herramientas.** `DBCC` y las DMV son propias de SQL Server; en PostgreSQL y MongoDB se usan `VACUUM`/`validate` y las vistas estadísticas propias de cada motor.

---

## Referencias

- Documentación oficial de PostgreSQL: https://www.postgresql.org/docs/
- Documentación oficial de MongoDB: https://www.mongodb.com/docs/
- Manual de la Unidad IV, *Desempeño, optimización y monitoreo de bases de datos* (guía práctica PostgreSQL y MongoDB).
