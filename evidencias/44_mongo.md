# 44_mongo

```
== 16. Indice compuesto + consulta filtrada y ordenada ==
{
  plan: 'IXSCAN',
  nReturned: 20,
  totalKeysExamined: 20,
  totalDocsExamined: 20,
  ms: 0
}
== 17. Pipeline: ventas agrupadas por cliente (top 10) ==
{
  _id: 81,
  totalVentas: 164180,
  operaciones: 20
}
{
  _id: 2491,
  totalVentas: 163360,
  operaciones: 20
}
{
  _id: 2051,
  totalVentas: 162960,
  operaciones: 20
}
{
  _id: 341,
  totalVentas: 162940,
  operaciones: 20
}
{
  _id: 2401,
  totalVentas: 162540,
  operaciones: 20
}
{
  _id: 1961,
  totalVentas: 162140,
  operaciones: 20
}
{
  _id: 251,
  totalVentas: 162120,
  operaciones: 20
}
{
  _id: 2311,
  totalVentas: 161720,
  operaciones: 20
}
{
  _id: 601,
  totalVentas: 161700,
  operaciones: 20
}
{
  _id: 1871,
  totalVentas: 161320,
  operaciones: 20
}
{
  nReturned: 35002,
  totalKeysExamined: 35002,
  totalDocsExamined: 35002,
  ms: 63
}
== 18. Dos disenos: referenciado vs desnormalizado ==
-- Lectura referenciada (requiere $lookup) --
{
  _id: 1,
  idcliente: 101,
  fecha_venta: ISODate('2026-12-18T01:31:55.780Z'),
  estado: 'Pagada',
  importe: 850,
  items: [
    {
      sku: 'A1',
      cant: 2,
      precio: 300
    },
    {
      sku: 'B2',
      cant: 1,
      precio: 250
    }
  ],
  cliente: [
    {
      _id: 101,
      nombre: 'Ana Lopez',
      ciudad: 'Culiacan'
    }
  ]
}
-- Lectura desnormalizada (un solo find) --
{
  _id: 1,
  cliente: {
    id: 101,
    nombre: 'Ana Lopez',
    ciudad: 'Culiacan'
  },
  fecha_venta: ISODate('2026-12-18T01:31:55.813Z'),
  estado: 'Pagada',
  importe: 850,
  items: [
    {
      sku: 'A1',
      cant: 2,
      precio: 300
    },
    {
      sku: 'B2',
      cant: 1,
      precio: 250
    }
  ]
}
-- Cambio de nombre: referenciada = 1 update; desnormalizada = updateMany --
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}

```

