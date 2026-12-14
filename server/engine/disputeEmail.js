// Pure client-side formatting. No transport or persistence.
export function disputeEmails(report,decisions) {
  const byVendor=new Map()
  for (const f of report.findings) {
    if(decisions[f.id]!=='dispute') continue
    const d=report.documents.find(item=>item.id===f.docId)
    const items=byVendor.get(d.vendor)||[]
    // Internal settlement IDs and receipt details stay in the reviewer's evidence panel.
    const proof=f.evidence.filter(e=>report.documents.some(doc=>doc.source.doc===e.doc)).map(e=>e.doc+' line '+e.startLine+' — '+e.snippet.trim()).join('\n')
    items.push(f.title+' ('+d.number+')\n'+proof+'\n'+f.reason)
    byVendor.set(d.vendor,items)
  }
  return [...byVendor].map(([vendor,items])=>({
    vendor,text:'Subject: Please review the disputed items\n\nHello '+vendor+
    ',\n\nPlease review the following items and confirm any corrections.\n\n'+
    items.join('\n\n')+'\n\nThank you.'
  }))
}
