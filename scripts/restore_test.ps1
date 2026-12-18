$dest = Join-Path $PSScriptRoot "..\backups"
$pg = Get-ChildItem "$dest\*.dump"    | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$mg = Get-ChildItem "$dest\*.archive" | Sort-Object LastWriteTime -Descending | Select-Object -First 1

docker cp $pg.FullName practicaPG:/tmp/restore.dump
docker exec practicaPG psql -U postgres -c "DROP DATABASE IF EXISTS bdventas_test;"
docker exec practicaPG psql -U postgres -c "CREATE DATABASE bdventas_test;"
docker exec practicaPG pg_restore -U postgres -d bdventas_test /tmp/restore.dump
docker exec practicaPG psql -U postgres -d bdventas_test -c "SELECT count(*) AS filas_restauradas FROM ventas;"

docker cp $mg.FullName practicaMongo:/tmp/restore.archive
docker exec practicaMongo mongorestore -u admin -p $env:MONGO_PASS --authenticationDatabase admin --gzip --archive=/tmp/restore.archive --nsFrom "BDventas.*" --nsTo "BDventas_test.*" --drop
docker exec practicaMongo mongosh -u admin -p $env:MONGO_PASS --authenticationDatabase admin --quiet --eval "print('docs restaurados:', db.getSiblingDB('BDventas_test').Ventas.countDocuments())"
