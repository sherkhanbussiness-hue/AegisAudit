import {cite} from '../extract.js'
import {formatMoney} from '../money.js'

const rate = bp => formatMoney(bp).replace(/\.00$/,'')+'%'
const tax = (paisa,bp) => Number((BigInt(paisa)*BigInt(bp)+5000n)/10000n)
export function run({invoices,policy}) {
  const findings=[]
  for (const d of invoices) {
    // Reconcile the printed tax against the invoice's own rates. A policy
    // discrepancy is a separate question and may be an undercharge.
    const expected=d.lines.reduce((sum,l)=>sum+tax(l.lineTotal,l.taxBp),0)
    if (expected!==d.taxTotal) findings.push({
      rule:'tax',severity:'high',title:'Printed tax mismatch',docId:d.id,
      amountAtRisk:Math.max(0,d.taxTotal-expected),
      evidence:[cite(d,d.positions.taxTotal),...d.lines.map(l=>cite(d,l.source.startLine))],
      reason:'The printed line rates give '+formatMoney(expected)+' in tax after rounding each line. The invoice shows '+formatMoney(d.taxTotal)+'.',
      action:'Confirm the tax calculation and any rounding adjustment with the vendor.'
    })
  }
  for (const d of invoices) for (const l of d.lines) {
    const bp=policy.taxRates[l.category]
    if (!Number.isInteger(bp) || bp===l.taxBp) continue
    const difference=tax(l.lineTotal,l.taxBp)-tax(l.lineTotal,bp)
    findings.push({rule:'tax',severity:'medium',title:'Tax rate mismatch',docId:d.id,
      direction:difference<0?'below':'above',amountAtRisk:Math.abs(difference),evidence:[cite(d,l.source.startLine)],
      reason:'Demo policy sets '+l.category+' tax at '+rate(bp)+'. This line uses '+rate(l.taxBp)+
        ', a difference of '+formatMoney(Math.abs(difference))+(difference<0?' below':' above')+' the demo amount.',
      action:'Verify the applicable rate with the vendor before approving the invoice.'})
  }
  return findings
}
