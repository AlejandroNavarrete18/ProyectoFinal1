db = db.getSiblingDB("BDventas");
db.Ventas.drop();

db.createCollection("Ventas", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id","idcliente","fecha_venta","importe","estado","ciudad"],
    properties: {
      _id: { bsonType: ["int","long","double"], description: "Identificador unico de la venta" },
      idcliente: { bsonType: ["int","long","double"], minimum: 0, exclusiveMinimum: true },
      fecha_venta: { bsonType: "date", description: "Entre 2025-01-01 y 2026-11-30" },
      importe: { bsonType: ["double","int","long","decimal"], minimum: 0, exclusiveMinimum: true },
      estado: { enum: ["Pagada","Pendiente"] },
      ciudad: { enum: ["Culiacan","Los Mochis","Guasave","Guamuchil","Mazatlan"] }
    }
  }},
  validationLevel: "strict"
});

const ciudades = ["Culiacan","Los Mochis","Guasave","Guamuchil","Mazatlan"];
const fechaInicio = new Date("2025-01-01T00:00:00Z");
const msPorDia = 24 * 60 * 60 * 1000;
const totalRegistros = 50000;
const tamanoLote = 5000;
let lote = [];

for (let n = 1; n <= totalRegistros; n++) {
  const idcliente = ((n * 73) % 2500) + 1;
  const offsetDias = (n * 397 + (n % 17) * 29) % 699;
  const fechaVenta = new Date(fechaInicio.getTime() + offsetDias * msPorDia);
  const importe = Number((120.0 + (((n * 7919) % 148800) / 10.0)).toFixed(2));
  const estado = ((n * 13 + (n % 7)) % 10) < 7 ? "Pagada" : "Pendiente";
  const ciudad = ciudades[(n * 11 + (n % 5)) % ciudades.length];
  lote.push({ _id: n, idcliente: idcliente, fecha_venta: fechaVenta, importe: importe, estado: estado, ciudad: ciudad });
  if (lote.length === tamanoLote) { db.Ventas.insertMany(lote, { ordered: false }); lote = []; }
}
if (lote.length > 0) { db.Ventas.insertMany(lote, { ordered: false }); }

print("Total de registros insertados:", db.Ventas.countDocuments());
printjson(db.Ventas.aggregate([{ $group: { _id: null, fecha_minima: { $min: "$fecha_venta" }, fecha_maxima: { $max: "$fecha_venta" } } }]).toArray());
printjson(db.Ventas.aggregate([{ $group: { _id: "$estado", cantidad: { $sum: 1 }, total_importe: { $sum: "$importe" } } }]).toArray());
printjson(db.Ventas.aggregate([{ $group: { _id: "$ciudad", total_ventas: { $sum: 1 } } }, { $sort: { total_ventas: -1 } }]).toArray());
print("--- primeros 5 ---");
db.Ventas.find().limit(5).forEach(printjson);
