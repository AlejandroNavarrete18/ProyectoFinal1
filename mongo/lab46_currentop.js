db.getSiblingDB("admin").aggregate([{$currentOp:{allUsers:true}}, {$match:{active:true, ns:/BDventas/}}, {$project:{opid:1, secs_running:1, ns:1, command:1}}]).forEach(printjson);
