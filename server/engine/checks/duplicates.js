import {cite} from '../extract.js'
import {rupees} from '../money.js'

export function run({invoices}) {
  const sorted=[...invoices].sort((a,b)=>a.date.localeCompare(b.date))
  const results=[]
  for (const [i,d] of sorted.entries()) {
    const days = a => (Date.parse(d.date)-Date.parse(a.date))/86400000
    const normal=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
    const earlier=sorted.slice(0,i).reverse().filter(a=>normal(a.vendor)===normal(d.vendor))
    const sameNumber=earlier.find(a=>(a.number??a.id)===(d.number??d.id))
    const match=sameNumber || earlier.find(a=>a.total===d.total && days(a)<=7 &&
      !(a.period&&d.period&&a.period!==d.period))
    if (!match) continue
    const fields=sameNumber ? ['id','vendor'] : ['total','vendor','date']
    results.push({rule:'duplicate',severity:'high',docId:d.id,title:'Possible duplicate',
      reason:sameNumber ? 'Both invoices use number '+(d.number??d.id)+'.' :
        d.vendor+' billed '+rupees(d.total)+' twice, '+days(match)+' days apart (within 7 days).',
      amountAtRisk:d.total,evidence:[d,match].flatMap(a=>fields.map(k=>cite(a,a.positions[k]))),
      action:'Compare both orders and confirm that a second payment is due.'})
  }
  return results
}
