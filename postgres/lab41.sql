\timing on
SELECT count(*) AS indices_en_ventas FROM pg_indexes WHERE tablename='ventas';
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ventas WHERE idcliente = 101;
SELECT datname, xact_commit, xact_rollback, tup_inserted, tup_updated, tup_deleted FROM pg_stat_database WHERE datname = current_database();
SELECT pid, usename, state, wait_event_type, wait_event, left(query,60) AS query FROM pg_stat_activity WHERE datname = current_database();
SELECT pg_size_pretty(pg_database_size(current_database())) AS tamano_bd;
SELECT count(*) AS conexiones, current_setting('max_connections') AS max_conexiones FROM pg_stat_activity;
SELECT relname, n_live_tup, last_analyze, last_autoanalyze FROM pg_stat_user_tables WHERE relname='ventas';
