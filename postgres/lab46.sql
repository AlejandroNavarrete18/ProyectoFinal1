SELECT pg_size_pretty(pg_database_size(current_database())) AS tamano_bd;
SELECT count(*) AS conexiones, current_setting('max_connections') AS max FROM pg_stat_activity;
SELECT xact_commit, xact_rollback, tup_inserted, tup_updated, tup_deleted, deadlocks FROM pg_stat_database WHERE datname=current_database();
SELECT pid, now()-query_start AS duracion, state, wait_event_type, left(query,60) AS query FROM pg_stat_activity WHERE state <> 'idle' ORDER BY duracion DESC;
SELECT relname, pg_size_pretty(pg_total_relation_size(relid)) AS total, pg_size_pretty(pg_indexes_size(relid)) AS indices FROM pg_stat_user_tables;
VACUUM (VERBOSE, ANALYZE) ventas;
