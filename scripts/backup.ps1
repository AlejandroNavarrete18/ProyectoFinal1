$ts   = Get-Date -Format "yyyyMMdd_HHmmss"
$dest = Join-Path $PSScriptRoot "..\backups"
New-Item -ItemType Directory -Force $dest | Out-Null
$log  = Join-Path $dest "backup_log.csv"
if (!(Test-Path $log)) { "fecha,motor,duracion_s,codigo_salida,tamano_bytes,archivo" | Out-File $log -Encoding ascii }

function Registrar($motor, $sw, $code, $file) {
  $size = 0; if (Test-Path $file) { $size = (Get-Item $file).Length }
  "$(Get-Date -Format s),$motor,$([math]::Round($sw.Elapsed.TotalSeconds,2)),$code,$size,$file" | Out-File $log -Append -Encoding ascii
  if ($code -ne 0 -or $size -eq 0) {
    $msg = "$(Get-Date -Format s) ALERTA: fallo el respaldo de $motor"
    Write-Host $msg -ForegroundColor Red
    $msg | Out-File (Join-Path $dest "alertas.log") -Append -Encoding ascii
  }
}

# PostgreSQL
$sw = [Diagnostics.Stopwatch]::StartNew()
docker exec practicaPG pg_dump -U postgres -Fc -d bdventas -f /tmp/bdventas.dump
$code = $LASTEXITCODE
docker cp practicaPG:/tmp/bdventas.dump "$dest\bdventas_$ts.dump"
$sw.Stop(); Registrar "postgres" $sw $code "$dest\bdventas_$ts.dump"

# MongoDB
$sw = [Diagnostics.Stopwatch]::StartNew()
docker exec practicaMongo mongodump -u admin -p $env:MONGO_PASS --authenticationDatabase admin --db BDventas --archive=/tmp/bdventas.archive --gzip
$code = $LASTEXITCODE
docker cp practicaMongo:/tmp/bdventas.archive "$dest\bdventas_$ts.archive"
$sw.Stop(); Registrar "mongodb" $sw $code "$dest\bdventas_$ts.archive"

# Alerta por espacio libre bajo
$libreGB = [math]::Round((Get-PSDrive C).Free / 1GB, 1)
Write-Host "Espacio libre en C: $libreGB GB"
if ($libreGB -lt 10) { "$(Get-Date -Format s) ALERTA: espacio libre bajo ($libreGB GB)" | Out-File (Join-Path $dest "alertas.log") -Append -Encoding ascii }
