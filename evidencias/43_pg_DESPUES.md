# 43_pg_DESPUES

```
Timing is on.
 indices_en_ventas 
-------------------
                 5
(1 row)

Time: 1.803 ms
                                                         QUERY PLAN                                                          
-----------------------------------------------------------------------------------------------------------------------------
 Bitmap Heap Scan on ventas  (cost=4.48..83.61 rows=24 width=36) (actual time=0.021..0.073 rows=23 loops=1)
   Recheck Cond: (idcliente = 101)
   Heap Blocks: exact=23
   Buffers: shared hit=23 read=2
   ->  Bitmap Index Scan on idx_ventas_cliente  (cost=0.00..4.47 rows=24 width=0) (actual time=0.013..0.014 rows=23 loops=1)
         Index Cond: (idcliente = 101)
         Buffers: shared read=2
 Planning:
   Buffers: shared hit=110 read=4
 Planning Time: 0.250 ms
 Execution Time: 0.089 ms
(11 rows)

Time: 0.741 ms
                                                                   QUERY PLAN                                                                   
------------------------------------------------------------------------------------------------------------------------------------------------
 Sort  (cost=1600.17..1630.52 rows=12138 width=36) (actual time=3.505..4.284 rows=11954 loops=1)
   Sort Key: fecha_venta DESC
   Sort Method: quicksort  Memory: 1131kB
   Buffers: shared hit=424 read=13
   ->  Bitmap Heap Scan on ventas  (cost=172.70..776.77 rows=12138 width=36) (actual time=0.358..1.908 rows=11954 loops=1)
         Recheck Cond: (((estado)::text = 'Pagada'::text) AND (fecha_venta >= '2026-01-01'::date))
         Heap Blocks: exact=421
         Buffers: shared hit=421 read=13
         ->  Bitmap Index Scan on idx_ventas_estado_fecha  (cost=0.00..169.67 rows=12138 width=0) (actual time=0.327..0.328 rows=11954 loops=1)
               Index Cond: (((estado)::text = 'Pagada'::text) AND (fecha_venta >= '2026-01-01'::date))
               Buffers: shared read=13
 Planning:
   Buffers: shared hit=45
 Planning Time: 0.117 ms
 Execution Time: 4.716 ms
(15 rows)

Time: 5.328 ms
BEGIN
Time: 0.081 ms
                                                               QUERY PLAN                                                               
----------------------------------------------------------------------------------------------------------------------------------------
 Insert on ventas  (cost=0.00..1700.00 rows=0 width=0) (actual time=181.842..181.843 rows=0 loops=1)
   ->  Subquery Scan on "*SELECT*"  (cost=0.00..1700.00 rows=20000 width=154) (actual time=1.556..32.537 rows=20000 loops=1)
         ->  Function Scan on generate_series  (cost=0.00..1450.00 rows=20000 width=104) (actual time=1.509..21.777 rows=20000 loops=1)
 Planning Time: 0.071 ms
 Execution Time: 182.013 ms
(5 rows)

Time: 182.653 ms
ROLLBACK
Time: 0.192 ms

```

