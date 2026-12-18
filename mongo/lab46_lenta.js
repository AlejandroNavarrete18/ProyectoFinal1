db = db.getSiblingDB("BDventas");
print("Iniciando consulta lenta simulada...");
db.Ventas.find({$where: "sleep(200) || true"}).limit(100).toArray();
print("fin");
