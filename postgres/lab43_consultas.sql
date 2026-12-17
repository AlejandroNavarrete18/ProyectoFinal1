\timing on
SELECT count(*) AS indices_en_ventas FROM pg_indexes WHERE tablename='ventas';
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE idcliente = 101;
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE estado='Pagada' AND fecha_venta >= DATE '2026-01-01' ORDER BY fecha_venta DESC;
BEGIN;
EXPLAIN (ANALYZE) INSERT INTO ventas (idcliente, fecha_venta, importe, estado, ciudad)
SELECT floor(random()*2000+1)::INT, DATE '2025-01-01' + floor(random()*699)::INT, round((random()*14950+50)::NUMERIC,2),
 (ARRAY['Pagada','Pendiente'])[floor(random()*2+1)::INT],
 (ARRAY['Culiacan','Los Mochis','Guasave','Guamuchil','Mazatlan'])[floor(random()*5+1)::INT]
FROM generate_series(1,20000);
ROLLBACK;
