# 41_mongo

```
Version: 7.0.48
{
  plan: 'COLLSCAN',
  nReturned: 20,
  totalKeysExamined: 0,
  totalDocsExamined: 50000,
  ms: 13
}
--- opcounters ---
{
  insert: Long('50000'),
  query: Long('5'),
  update: Long('5'),
  delete: Long('0'),
  getmore: Long('0'),
  command: Long('57')
}
--- connections ---
{
  current: 4,
  available: 100284,
  totalCreated: 13,
  rejected: 0,
  active: 1,
  queuedForEstablishment: Long('0'),
  establishmentRateLimit: {
    rejected: Long('0'),
    exempted: Long('0'),
    interruptedDueToClientDisconnect: Long('0')
  },
  threaded: 4,
  exhaustIsMaster: 0,
  exhaustHello: 0,
  awaitingTopologyChanges: 0
}
--- mem ---
{
  bits: 64,
  resident: 188,
  virtual: 611,
  supported: true
}
--- dbStats ---
{
  db: 'BDventas',
  collections: Long('1'),
  views: Long('0'),
  objects: Long('50000'),
  avgObjSize: 107.89988,
  dataSize: 5394994,
  storageSize: 1826816,
  indexes: Long('1'),
  indexSize: 536576,
  totalSize: 2363392,
  scaleFactor: Long('1'),
  fsUsedSize: 59731935232,
  fsTotalSize: 1081101176832,
  ok: 1
}
{
  count: 50000,
  size: 5394994,
  avgObjSize: 107,
  totalIndexSize: 536576
}

```

