# 45_pg_bloqueo_deadlock

```
VENTANA A
Windows PowerShell
Copyright (C) Microsoft Corporation. Todos los derechos reservados.

Prueba la nueva tecnologÃ­a PowerShell multiplataforma https://aka.ms/pscore6

PS C:\Users\alexd> C:\Users\alexd\unidad4-dba
C:\Users\alexd\unidad4-dba : El tÃ©rmino 'C:\Users\alexd\unidad4-dba' no se reconoce como nombre de un cmdlet, funciÃ³n,
archivo de script o programa ejecutable. Compruebe si escribiÃ³ correctamente el nombre o, si incluyÃ³ una ruta de
acceso, compruebe que dicha ruta es correcta e intÃ©ntelo de nuevo.
En lÃ­nea: 1 CarÃ¡cter: 1
+ C:\Users\alexd\unidad4-dba
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\alexd\unidad4-dba:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException

PS C:\Users\alexd> cd C:\Users\alexd\unidad4-dba
PS C:\Users\alexd\unidad4-dba> . .\scripts\env.ps1
>> $env:MONGO_PASS = "admin123"
PS C:\Users\alexd\unidad4-dba> @'
>> db = db.getSiblingDB("BDventas");
>> for (let i = 0; i < 1000; i++) { db.Ventas.updateOne({_id:1}, {$inc:{contador:1}}); }
>> print("terminado");
>> '@ | Set-Content mongo\lab45_inc.js -Encoding ascii
PS C:\Users\alexd\unidad4-dba> UPDATE ventas SET importe = importe + 1 WHERE id = 1;
UPDATE : El tÃ©rmino 'UPDATE' no se reconoce como nombre de un cmdlet, funciÃ³n, archivo de script o programa
ejecutable. Compruebe si escribiÃ³ correctamente el nombre o, si incluyÃ³ una ruta de acceso, compruebe que dicha ruta
es correcta e intÃ©ntelo de nuevo.
En lÃ­nea: 1 CarÃ¡cter: 1
+ UPDATE ventas SET importe = importe + 1 WHERE id = 1;
+ ~~~~~~
    + CategoryInfo          : ObjectNotFound: (UPDATE:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException

PS C:\Users\alexd\unidad4-dba> docker exec -it practicaPG psql -U postgres -d bdventas
psql (16.16 (Debian 16.16-1.pgdg13+1))
Type "help" for help.

bdventas=# UPDATE ventas SET importe = importe + 1 WHERE id = 1;



UPDATE 1
bdventas=#
bdventas=#
bdventas=#
bdventas=# exit

What's next:
    Try Docker Debug for seamless, persistent debugging tools in any container or image â†’ docker debug practicaPG
    Learn more at https://docs.docker.com/go/debug-cli/
PS C:\Users\alexd\unidad4-dba> git add .; git commit -m "feat(lab4.5):sesion b terminada"
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean
PS C:\Users\alexd\unidad4-dba> git push -u origin main
branch 'main' set up to track 'origin/main'.
Everything up-to-date
PS C:\Users\alexd\unidad4-dba> docker exec -it practicaPG psql -U postgres -d bdventas
psql (16.16 (Debian 16.16-1.pgdg13+1))
Type "help" for help.

bdventas=# BEGIN; UPDATE ventas SET importe = importe + 1 WHERE id = 1;
BEGIN
UPDATE 1
bdventas=*# UPDATE ventas SET importe = importe + 1 WHERE id = 2;
UPDATE 1
bdventas=*# ROLLBACK;
ROLLBACK
bdventas=# exit

What's next:
    Try Docker Debug for seamless, persistent debugging tools in any container or image â†’ docker debug practicaPG
    Learn more at https://docs.docker.com/go/debug-cli/
PS C:\Users\alexd\unidad4-dba> mgx /work/mongo/lab45_inc.js
terminado
PS C:\Users\alexd\unidad4-dba> mgx --eval "db=db.getSiblingDB('BDventas'); printjson(db.Ventas.findOne({_id:1},{contador:1}))" | Tee-Object evidencias\45_mongo.txt
{
  _id: 1,
  contador: 2000
}
PS C:\Users\alexd\unidad4-dba>

ventana B:
Windows PowerShell
Copyright (C) Microsoft Corporation. Todos los derechos reservados.

Prueba la nueva tecnologÃ­a PowerShell multiplataforma https://aka.ms/pscore6

PS C:\Users\alexd> cd ruta\a\unidad4-dba
>> $env:MONGO_PASS = "admin123"
>> . .\scripts\env.ps1
cd : No se encuentra la ruta de acceso 'C:\Users\alexd\ruta\a\unidad4-dba' porque no existe.
En lÃ­nea: 1 CarÃ¡cter: 1
+ cd ruta\a\unidad4-dba
+ ~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\alexd\ruta\a\unidad4-dba:String) [Set-Location], ItemNotFoundE
   xception
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.SetLocationCommand

. : El tÃ©rmino '.\scripts\env.ps1' no se reconoce como nombre de un cmdlet, funciÃ³n, archivo de script o programa
ejecutable. Compruebe si escribiÃ³ correctamente el nombre o, si incluyÃ³ una ruta de acceso, compruebe que dicha ruta
es correcta e intÃ©ntelo de nuevo.
En lÃ­nea: 3 CarÃ¡cter: 3
+ . .\scripts\env.ps1
+   ~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (.\scripts\env.ps1:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException

PS C:\Users\alexd> cd C:\Users\alexd\unidad4-dba
PS C:\Users\alexd\unidad4-dba> . .\scripts\env.ps1
>> $env:MONGO_PASS = "admin123"
PS C:\Users\alexd\unidad4-dba> @'
>> db = db.getSiblingDB("BDventas");
>> for (let i = 0; i < 1000; i++) { db.Ventas.updateOne({_id:1}, {$inc:{contador:1}}); }
>> print("terminado");
>> '@ | Set-Content mongo\lab45_inc.js -Encoding ascii
PS C:\Users\alexd\unidad4-dba> docker exec -it practicaPG psql -U postgres -d bdventas
psql (16.16 (Debian 16.16-1.pgdg13+1))
Type "help" for help.

bdventas=# BEGIN;
BEGIN
bdventas=*# UPDATE ventas SET importe = importe + 1 WHERE id = 1;
UPDATE 1
bdventas=*# q
bdventas-*# /q
bdventas-*# exit
Use \q to quit.
bdventas-*# \q

What's next:
    Try Docker Debug for seamless, persistent debugging tools in any container or image â†’ docker debug practicaPG
    Learn more at https://docs.docker.com/go/debug-cli/
PS C:\Users\alexd\unidad4-dba> git add .; git commit -m "feat(lab4.5):La sesion B termina su update "                   warning: in the working copy of 'mongo/lab45_inc.js', LF will be replaced by CRLF the next time Git touches it
[main 0fc379c] feat(lab4.5):La sesion B termina su update
 3 files changed, 3 insertions(+)
 create mode 100644 evidencias/capturas/45_bloqueo_espera.PNG
 create mode 100644 evidencias/capturas/45_pg_stat_activity.PNG
 create mode 100644 mongo/lab45_inc.js
PS C:\Users\alexd\unidad4-dba> git push -u origin main
Enumerating objects: 12, done.
Counting objects: 100% (12/12), done.
Delta compression using up to 16 threads
Compressing objects: 100% (8/8), done.
Writing objects: 100% (8/8), 178.25 KiB | 29.71 MiB/s, done.
Total 8 (delta 3), reused 0 (delta 0), pack-reused 0 (from 0)
remote: Resolving deltas: 100% (3/3), completed with 3 local objects.
To https://github.com/AlejandroNavarrete18/ProyectoFinal1.git
   33b3b22..0fc379c  main -> main
branch 'main' set up to track 'origin/main'.
PS C:\Users\alexd\unidad4-dba> docker exec -it practicaPG psql -U postgres -d bdventas
psql (16.16 (Debian 16.16-1.pgdg13+1))
Type "help" for help.

bdventas=# BEGIN; UPDATE ventas SET importe = importe + 1 WHERE id = 2;
BEGIN
UPDATE 1
bdventas=*# UPDATE ventas SET importe = importe + 1 WHERE id = 1;
ERROR:  deadlock detected
DETAIL:  Process 528 waits for ShareLock on transaction 759; blocked by process 520.
Process 520 waits for ShareLock on transaction 760; blocked by process 528.
HINT:  See server log for query details.
CONTEXT:  while updating tuple (421,3) in relation "ventas"
bdventas=!# ROLLBACK;
ROLLBACK
bdventas=# exit

What's next:
    Try Docker Debug for seamless, persistent debugging tools in any container or image â†’ docker debug practicaPG
    Learn more at https://docs.docker.com/go/debug-cli/
PS C:\Users\alexd\unidad4-dba> mgx /work/mongo/lab45_inc.js
terminado
PS C:\Users\alexd\unidad4-dba>

VENTANA C
Windows PowerShell
Copyright (C) Microsoft Corporation. Todos los derechos reservados.

Prueba la nueva tecnologÃ­a PowerShell multiplataforma https://aka.ms/pscore6

PS C:\Users\alexd> cd C:\Users\alexd\unidad4-dba
PS C:\Users\alexd\unidad4-dba> . .\scripts\env.ps1
>> $env:MONGO_PASS = "admin123"
PS C:\Users\alexd\unidad4-dba> mgx --eval "db=db.getSiblingDB('BDventas'); db.Ventas.updateOne({_id:1},{`$set:{contador:0}})"
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
PS C:\Users\alexd\unidad4-dba>



```

