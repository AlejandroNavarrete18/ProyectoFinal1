function pgx { docker exec -i practicaPG psql -U postgres -d bdventas @args }
function mgx { docker exec -i practicaMongo mongosh -u admin -p $env:MONGO_PASS --authenticationDatabase admin --quiet @args }
