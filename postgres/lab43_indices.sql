CREATE INDEX idx_ventas_cliente ON ventas(idcliente);
CREATE INDEX idx_ventas_estado_fecha ON ventas(estado, fecha_venta);
CREATE INDEX idx_ventas_ciudad ON ventas(ciudad);
CREATE INDEX idx_ventas_importe ON ventas(importe);
ANALYZE ventas;
SELECT indexname, pg_size_pretty(pg_relation_size(indexname::regclass)) AS tamano FROM pg_indexes WHERE tablename='ventas';
