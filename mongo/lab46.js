db = db.getSiblingDB("BDventas");
printjson(db.serverStatus().connections);
printjson(db.serverStatus().opcounters);
printjson(db.stats());
db.getSiblingDB("admin").aggregate([{$currentOp:{allUsers:true}}, {$match:{active:true}}, {$project:{opid:1, secs_running:1, ns:1, op:1}}]).forEach(printjson);
const v = db.runCommand({validate:"Ventas"});
printjson({valid:v.valid, nrecords:v.nrecords, nIndexes:v.nIndexes, errors:v.errors, warnings:v.warnings});
