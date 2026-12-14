import {cite} from '../extract.js'
import {formatMoney as money} from '../money.js'

export function run({invoices}) {
  const findings=[]
  for (const d of invoices) {
    function check(title, formula, expected, actual, n, proof=[]) {
      if (actual===expected) return
      findings.push({rule:'arithmetic',severity:'high',docId:d.id,title,
        calculation:{expected,printed:actual,difference:actual-expected},
        reason:formula+' = '+money(expected)+' but the invoice shows '+money(actual)+'.',
        amountAtRisk:Math.max(0,actual-expected),
        evidence:[n,...proof].map(i=>cite(d,i)),
        action:'Ask the vendor to correct the '+title.toLowerCase()+' to '+money(expected)+'.'})
    }
    let sum=0
    for (const l of d.lines) {
      check('Line total',l.qty+' × '+money(l.unitPrice),l.qty*l.unitPrice,l.lineTotal,l.source.startLine)
      sum+=l.lineTotal
    }
    check('Subtotal','Sum of line totals',sum,d.subtotal,d.positions.subtotal,d.lines.map(l=>l.source.startLine))
    check('Invoice total',money(d.subtotal)+' + '+money(d.taxTotal),d.subtotal+d.taxTotal,d.total,
      d.positions.total,[d.positions.subtotal,d.positions.taxTotal])
  }
  return findings
}
