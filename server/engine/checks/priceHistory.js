import {cite} from '../extract.js'
import {formatMoney as money} from '../money.js'

export function run({invoices,history,policy}) {
  const findings=[]
  for (const d of invoices) for (const l of d.lines) {
    const previous=history.filter(h=>h.vendor===d.vendor && h.description===l.description && h.date<d.date)
      .sort((a,b)=>b.date.localeCompare(a.date))[0]
    if (!previous?.unitPrice) continue
    const excess=l.unitPrice-previous.unitPrice
    if (excess*100<=previous.unitPrice*policy.priceJumpPercent) continue
    findings.push({rule:'price',severity:'medium',docId:d.id,title:'Unit price increase',
      reason:'Unit price rose from '+money(previous.unitPrice)+' on '+previous.date+' to '+
        money(l.unitPrice)+' (about '+Math.round(excess*100/previous.unitPrice)+'%). The review threshold is '+
        policy.priceJumpPercent+'%.',
      amountAtRisk:excess*l.qty,evidence:[cite(d,l.source.startLine)],
      action:'Ask for the agreed price or an explanation of the increase.'})
  }
  return findings
}
