\timing on
-- 7. ANTES: busqueda sin indice
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE estado='Pagada' AND idcliente=101;
-- Funcion aplicada sobre la columna (menos favorable)
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE EXTRACT(YEAR FROM fecha_venta)=2025 AND EXTRACT(MONTH FROM fecha_venta)=3;
-- 8. DESPUES: rango + proyeccion limitada
EXPLAIN (ANALYZE, BUFFERS) SELECT id, idcliente, importe FROM ventas WHERE fecha_venta >= DATE '2025-03-01' AND fecha_venta < DATE '2025-04-01';
-- 9. Estadisticas del optimizador
ANALYZE ventas;
SELECT relname, n_live_tup, last_analyze FROM pg_stat_user_tables WHERE relname='ventas';
EXPLAIN (ANALYZE, BUFFERS) SELECT id, idcliente, importe FROM ventas WHERE fecha_venta >= DATE '2025-03-01' AND fecha_venta < DATE '2025-04-01';
-- Paginacion por clave
EXPLAIN (ANALYZE, BUFFERS) SELECT id, fecha_venta, importe FROM ventas WHERE id > 1000 ORDER BY id LIMIT 100;
