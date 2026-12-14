export function summarize(documents,findings) {
  const flagged = new Set(findings.map(f=>f.docId))
  const amountAtRisk = findings.reduce((sum,f)=>sum+(f.amountAtRisk??0),0)
  if (!Number.isSafeInteger(amountAtRisk)) throw Error('Batch total too large.')
  return {documents:documents.length, findings:findings.length, amountAtRisk,
    cleanDocuments:documents.filter(d=>!d.warnings.length && !flagged.has(d.id)).length}
}
