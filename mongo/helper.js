function resumen(e){
  const s = e.executionStats;
  const plan = JSON.stringify(e.queryPlanner.winningPlan);
  const tipo = plan.includes("IXSCAN") ? "IXSCAN" : (plan.includes("COLLSCAN") ? "COLLSCAN" : "OTRO");
  printjson({plan: tipo, nReturned: s.nReturned, totalKeysExamined: s.totalKeysExamined, totalDocsExamined: s.totalDocsExamined, ms: s.executionTimeMillis});
}
