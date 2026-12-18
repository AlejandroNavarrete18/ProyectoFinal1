# 43_pg_ANTES

```
Timing is on.
 indices_en_ventas 
-------------------
                 1
(1 row)

Time: 1.905 ms
                                              QUERY PLAN                                              
------------------------------------------------------------------------------------------------------
 Seq Scan on ventas  (cost=0.00..1047.00 rows=24 width=36) (actual time=0.258..2.038 rows=23 loops=1)
   Filter: (idcliente = 101)
   Rows Removed by Filter: 49977
   Buffers: shared hit=422
 Planning:
   Buffers: shared hit=39
 Planning Time: 0.077 ms
 Execution Time: 2.050 ms
(8 rows)

Time: 2.451 ms
                                                    QUERY PLAN                                                    
------------------------------------------------------------------------------------------------------------------
 Sort  (cost=1981.30..2011.17 rows=11950 width=36) (actual time=4.495..5.357 rows=11954 loops=1)
   Sort Key: fecha_venta DESC
   Sort Method: quicksort  Memory: 1131kB
   Buffers: shared hit=425
   ->  Seq Scan on ventas  (cost=0.00..1172.00 rows=11950 width=36) (actual time=0.004..3.039 rows=11954 loops=1)
         Filter: ((fecha_venta >= '2026-01-01'::date) AND ((estado)::text = 'Pagada'::text))
         Rows Removed by Filter: 38046
         Buffers: shared hit=422
 Planning:
   Buffers: shared hit=30
 Planning Time: 0.057 ms
 Execution Time: 5.810 ms
(12 rows)

Time: 6.417 ms
BEGIN
Time: 0.078 ms
                                                               QUERY PLAN                                                               
----------------------------------------------------------------------------------------------------------------------------------------
 Insert on ventas  (cost=0.00..1700.00 rows=0 width=0) (actual time=61.103..61.104 rows=0 loops=1)
   ->  Subquery Scan on "*SELECT*"  (cost=0.00..1700.00 rows=20000 width=154) (actual time=1.142..26.547 rows=20000 loops=1)
         ->  Function Scan on generate_series  (cost=0.00..1450.00 rows=20000 width=104) (actual time=1.093..17.729 rows=20000 loops=1)
 Planning Time: 0.064 ms
 Execution Time: 61.304 ms
(5 rows)

Time: 61.886 ms
ROLLBACK
Time: 0.137 ms

```

