# 42_mongo

```
== 7. ANTES: sin indice ==
{
  plan: 'COLLSCAN',
  nReturned: 20,
  totalKeysExamined: 0,
  totalDocsExamined: 50000,
  ms: 16
}
== funcion sobre campo ($expr/$year) ==
{
  plan: 'COLLSCAN',
  nReturned: 2215,
  totalKeysExamined: 0,
  totalDocsExamined: 50000,
  ms: 22
}
== 8. DESPUES: rango + proyeccion ==
{
  plan: 'COLLSCAN',
  nReturned: 2215,
  totalKeysExamined: 0,
  totalDocsExamined: 50000,
  ms: 15
}
== 9. Estadisticas (MongoDB no tiene ANALYZE; se consulta collStats) ==
{
  count: 50000,
  size: 5394994,
  avgObjSize: 107
}
== Paginacion por clave ==
{
  plan: 'IXSCAN',
  nReturned: 100,
  totalKeysExamined: 100,
  totalDocsExamined: 100,
  ms: 0
}

```

