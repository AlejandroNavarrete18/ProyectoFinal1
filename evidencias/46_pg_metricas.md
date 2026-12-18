# 46_pg_metricas

```
 tamano_bd 
-----------
 14 MB
(1 row)

 conexiones | max 
------------+-----
          7 | 100
(1 row)

 xact_commit | xact_rollback | tup_inserted | tup_updated | tup_deleted | deadlocks 
-------------+---------------+--------------+-------------+-------------+-----------
         295 |             5 |        90070 |          20 |           8 |         1
(1 row)

 pid | duracion | state  | wait_event_type |                            query                             
-----+----------+--------+-----------------+--------------------------------------------------------------
 563 | 00:00:00 | active |                 | SELECT pid, now()-query_start AS duracion, state, wait_event
(1 row)

 relname |  total  | indices 
---------+---------+---------
 ventas  | 6936 kB | 3528 kB
(1 row)

VACUUM

```

