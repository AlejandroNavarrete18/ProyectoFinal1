db = db.getSiblingDB("BDventas");
load("/work/mongo/helper.js");
print("Indices en Ventas:", db.Ventas.getIndexes().length);
resumen(db.Ventas.find({idcliente:101}).explain("executionStats"));
resumen(db.Ventas.find({estado:"Pagada", fecha_venta:{$gte:ISODate("2026-01-01T00:00:00Z")}}).sort({fecha_venta:-1}).explain("executionStats"));
const n0 = 100000, docs = [];
for (let i = 1; i <= 20000; i++) {
  docs.push({_id:n0+i, idcliente:(i%2500)+1, fecha_venta:new Date("2025-06-01T00:00:00Z"), importe:100+(i%1000), estado:"Pagada", ciudad:"Culiacan"});
}
const t = Date.now();
db.Ventas.insertMany(docs, {ordered:false});
print("Insercion de 20000 docs con", db.Ventas.getIndexes().length, "indices (incl. _id): ms =", Date.now()-t);
db.Ventas.deleteMany({_id:{$gt:n0}});
print("Total tras limpiar:", db.Ventas.countDocuments());
