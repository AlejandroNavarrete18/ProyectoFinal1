# Unidad IV · Desempeño, optimización y monitoreo de bases de datos

Proyecto integrador **"DBA de una tienda"**: administración, optimización y monitoreo de una base de datos de ventas en **PostgreSQL 16.16** y **MongoDB 7.0.48**, ejecutados en contenedores Docker.

## Integrantes

| # | Nombre completo | 
|---|---|
| 1 | Luis Alejandro Navarrete Diaz | 
| 2 | Jesús Rubén Monzón García |  

**Materia:** Gestion de Seguridad y Fundamentos de Base de Datos **Grupo:** 4-3 **Profesor(a):** Fidel Bojórquez Solis
**Fecha de entrega:** 17 de diciembre de 2026

## Entregables

| Archivo | Contenido |
|---|---|
| [`INFORME.md`](INFORME.md) | Informe final con resultados, interpretación y conclusiones de los laboratorios 4.1 a 4.7 |
| [`evidencias/`](evidencias/) | Salida de consola de cada laboratorio en Markdown |
| [`evidencias/capturas/`](evidencias/capturas/) | Capturas de pantalla de la ejecución |

## Estructura del repositorio

```
unidad4-dba/
├── postgres/            Scripts SQL (creación y laboratorios)
├── mongo/               Scripts JavaScript para mongosh
├── scripts/             Atajos de sesión, respaldo y restauración de prueba (PowerShell)
├── evidencias/          Salidas de cada laboratorio (.md)
│   └── capturas/        Capturas de pantalla
├── backups/             Respaldos (excluidos de Git por .gitignore)
├── README.md
└── INFORME.md
```

## Requisitos

- Docker Desktop
- PowerShell (Windows)
- Git

## Puesta en marcha

Desde la carpeta del proyecto:

```powershell
docker run -d --name practicaPG -e POSTGRES_PASSWORD=admin123 -p 5432:5432 -v "${PWD}:/work" postgres:16
docker run -d --name practicaMongo -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=admin123 -p 27017:27017 -v "${PWD}:/work" mongo:7

$env:MONGO_PASS = "admin123"
. .\scripts\env.ps1

docker exec -i practicaPG psql -U postgres -c "CREATE DATABASE bdventas;"
pgx -f /work/postgres/01_crea_bdventas.sql
mgx /work/mongo/crea_BDventas.js
```

`scripts/env.ps1` define dos atajos: `pgx` (psql sobre `bdventas`) y `mgx` (mongosh autenticado).

## Escenario de datos

Tabla `Ventas` (PostgreSQL) y colección `Ventas` (MongoDB) con **50 000 registros** cada una:

| Campo | Descripción |
|---|---|
| `id` / `_id` | Identificador de la venta |
| `idcliente` | Cliente (aprox. 2 000 a 2 500 valores distintos) |
| `fecha_venta` | Entre 2025-01-01 y 2026-11-30 |
| `importe` | Monto positivo de la venta |
| `estado` | `Pagada` o `Pendiente` |
| `ciudad` | Culiacan, Los Mochis, Guasave, Guamuchil, Mazatlan |

La colección de MongoDB se crea con validación de esquema (`$jsonSchema`, `validationLevel: strict`) y la tabla de PostgreSQL con restricciones `CHECK`.

## Laboratorios, scripts y evidencias

| Lab | Tema | Scripts | Evidencia |
|---|---|---|---|
| Creación | Bases de datos y 50 000 registros | `postgres/01_crea_bdventas.sql`, `mongo/crea_BDventas.js` | `evidencias/00_*`, `01_*`, `02_*` |
| 4.1 | Diagnóstico inicial | `postgres/lab41.sql`, `mongo/lab41.js` | `evidencias/41_*` |
| 4.2 | Optimización de consultas | `postgres/lab42.sql`, `mongo/lab42.js` | `evidencias/42_*` |
| 4.3 | Índices y costo de escritura | `postgres/lab43_consultas.sql`, `postgres/lab43_indices.sql`, `mongo/lab43_consultas.js`, `mongo/lab43_indices.js` | `evidencias/43_*` |
| 4.4 | Diseño documental y agregaciones | `mongo/lab44.js` | `evidencias/44_*` |
| 4.5 | Concurrencia (bloqueo, deadlock, `$inc`) | `mongo/lab45_inc.js` y sesiones `psql` manuales | `evidencias/45_*` |
| 4.6 | Monitoreo y diagnóstico | `postgres/lab46.sql`, `mongo/lab46.js`, `mongo/lab46_lenta.js`, `mongo/lab46_currentop.js` | `evidencias/46_*` |
| 4.7 | Automatización y respaldos | `scripts/backup.ps1`, `scripts/restore_test.ps1` | `evidencias/47_*`, `backups/backup_log.csv` |

El archivo `mongo/helper.js` define la función `resumen()` que reduce la salida de `explain("executionStats")` a plan, documentos devueltos, claves y documentos examinados y tiempo.

## Reproducir los laboratorios

Ejecutar en este orden (los índices se crean hasta el Lab 4.3 para que el "antes" sea válido):

```powershell
pgx -f /work/postgres/lab41.sql ; mgx /work/mongo/lab41.js
pgx -f /work/postgres/lab42.sql ; mgx /work/mongo/lab42.js
pgx -f /work/postgres/lab43_consultas.sql ; mgx /work/mongo/lab43_consultas.js   # ANTES
pgx -f /work/postgres/lab43_indices.sql   ; mgx /work/mongo/lab43_indices.js     # crea índices
pgx -f /work/postgres/lab43_consultas.sql ; mgx /work/mongo/lab43_consultas.js   # DESPUÉS
mgx /work/mongo/lab44.js
pgx -f /work/postgres/lab46.sql ; mgx /work/mongo/lab46.js
powershell -ExecutionPolicy Bypass -File .\scripts\backup.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\restore_test.ps1
```

El Lab 4.5 requiere varias ventanas de PowerShell abiertas al mismo tiempo; los pasos están descritos en la sección correspondiente de [`INFORME.md`](INFORME.md).

## Notas de seguridad

- Las credenciales (`admin123`) son **solo de laboratorio**. Los scripts las leen de la variable de entorno `MONGO_PASS` y no se almacenan contraseñas en los archivos del repositorio.
- Los respaldos (`*.dump`, `*.archive`) están excluidos por `.gitignore`.
- Todos los comandos se ejecutaron en bases de práctica, nunca en producción.
- Las pruebas de deadlock y de inserción masiva se hicieron únicamente en laboratorio.
