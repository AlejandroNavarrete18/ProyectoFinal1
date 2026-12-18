db = db.getSiblingDB("BDventas");
load("/work/mongo/helper.js");

print("== 16. Indice compuesto + consulta filtrada y ordenada ==");
db.Ventas.createIndex({estado:1, fecha_venta:-1});
resumen(db.Ventas.find({estado:"Pagada"}).sort({fecha_venta:-1}).limit(20).explain("executionStats"));

print("== 17. Pipeline: ventas agrupadas por cliente (top 10) ==");
const p = [
  {$match:{estado:"Pagada"}},
  {$group:{_id:"$idcliente", totalVentas:{$sum:"$importe"}, operaciones:{$sum:1}}},
  {$sort:{totalVentas:-1}},
  {$limit:10}
];
db.Ventas.aggregate(p).forEach(printjson);
const ex = db.Ventas.explain("executionStats").aggregate(p);
const es = ex.executionStats || (ex.stages && ex.stages[0].$cursor.executionStats);
printjson({nReturned:es.nReturned, totalKeysExamined:es.totalKeysExamined, totalDocsExamined:es.totalDocsExamined, ms:es.executionTimeMillis});

print("== 18. Dos disenos: referenciado vs desnormalizado ==");
db.clientes.drop(); db.ventas_ref.drop(); db.ventas_desnorm.drop();
db.clientes.insertMany([
  {_id:101, nombre:"Ana Lopez", ciudad:"Culiacan"},
  {_id:102, nombre:"Luis Perez", ciudad:"Mazatlan"}
]);
db.ventas_ref.insertOne({_id:1, idcliente:101, fecha_venta:new Date(), estado:"Pagada", importe:850,
  items:[{sku:"A1", cant:2, precio:300}, {sku:"B2", cant:1, precio:250}]});
db.ventas_desnorm.insertOne({_id:1, cliente:{id:101, nombre:"Ana Lopez", ciudad:"Culiacan"}, fecha_venta:new Date(), estado:"Pagada", importe:850,
  items:[{sku:"A1", cant:2, precio:300}, {sku:"B2", cant:1, precio:250}]});

print("-- Lectura referenciada (requiere $lookup) --");
db.ventas_ref.aggregate([{$lookup:{from:"clientes", localField:"idcliente", foreignField:"_id", as:"cliente"}}]).forEach(printjson);
print("-- Lectura desnormalizada (un solo find) --");
db.ventas_desnorm.find({_id:1}).forEach(printjson);
print("-- Cambio de nombre: referenciada = 1 update; desnormalizada = updateMany --");
printjson(db.clientes.updateOne({_id:101},{$set:{nombre:"Ana M. Lopez"}}));
printjson(db.ventas_desnorm.updateMany({"cliente.id":101},{$set:{"cliente.nombre":"Ana M. Lopez"}}));
