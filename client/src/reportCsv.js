import {formatMoney} from '../../server/engine/money.js'

function cell(value){
  const text=String(value??'')
  // Keep document content as text in spreadsheets, even after leading whitespace.
  const safe=/^[\s\uFEFF]*[=+@-]/.test(text)?"'"+text:text
  return '"'+safe.replaceAll('"','""')+'"'
}

export function reportCsv(report,decisions){
  const rows=[['Document','Vendor','Check','Severity','Decision','Flagged PKR','Evidence','Reason','Suggested action','Audited UTC','Source']]
  for (const d of report.documents){
    const matches=report.findings.filter(f=>f.docId===d.id)
    const origin=report.notice?'Saved report':report.batch
    if(!matches.length) rows.push([d.id,d.vendor,d.warnings.length?'Unreadable':'No findings','','','','','','',report.auditedAt,origin])
    for(const f of matches){
      const evidence=f.evidence.map(e=>e.doc+' line '+e.startLine+' - '+e.snippet).join('\n')
      const status={fine:'Accepted',dispute:'Disputed'}[decisions[f.id]]??'Open'
      const amount=f.amountAtRisk===null?'':formatMoney(f.amountAtRisk).replaceAll(',','')
      rows.push([d.id,d.vendor,f.title,f.severity,status,amount,evidence,f.reason,f.action,report.auditedAt,origin])
    }
  }
  return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'
}

export function downloadReport(report,decisions){
  const blob=new Blob([reportCsv(report,decisions)],{type:'text/csv;charset=utf-8'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='AegisAudit-'+report.batch+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
