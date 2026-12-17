db = db.getSiblingDB("BDventas");
db.Ventas.createIndex({idcliente:1});
db.Ventas.createIndex({estado:1, fecha_venta:-1});
db.Ventas.createIndex({ciudad:1});
db.Ventas.createIndex({importe:1});
printjson(db.Ventas.getIndexes().map(i => i.name));
