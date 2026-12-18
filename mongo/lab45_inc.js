db = db.getSiblingDB("BDventas");
for (let i = 0; i < 1000; i++) { db.Ventas.updateOne({_id:1}, {$inc:{contador:1}}); }
print("terminado");
