import {cite} from '../extract.js'
import {rupees} from '../money.js'
import {vendorKey,rowProof} from '../identity.js'

export function matchPayments({payments,invoices,links}){
  const findings=[],groups=new Map()
  for(const row of payments){
    const key=JSON.stringify([vendorKey(row.vendor),row.invoice])
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(row)
  }
  for(const rows of groups.values()){
    const {invoice:id,vendor}=rows[0]
    const candidates=invoices.filter(d=>d.number===id&&vendorKey(d.vendor)===vendorKey(vendor))
    const proof=rows.map((p,i)=>rowProof('Payments for '+id,i+1,
      p.id+' | '+p.date+' | '+vendor+' | '+p.status+' | '+rupees(p.amount)))
    const link={kind:'Payments',id,docId:null,status:'unchecked',evidence:proof}
    if(candidates.length!==1){
      link.message=candidates.length?'Multiple bills match this vendor and number. Resolve the duplicate first.':
        'No matching bill for this vendor and invoice number.'
      links.push(link)
      continue
    }
    const d=candidates[0]
    const paid=rows.reduce((sum,p)=>sum+(p.status==='settled'?p.amount:0),0)
    const excess=paid-d.total
    const evidence=[cite(d,d.positions.total),cite(d,d.positions.id),...proof]
    const message=rupees(paid)+' settled against '+rupees(d.total)+' billed. '+
      (excess>0?rupees(excess)+' overpaid.':excess<0?rupees(-excess)+' outstanding.':'Fully settled.')
    links.push({...link,docId:d.id,status:excess>0?'review':excess<0?'partial':'matched',message,evidence})
    if(excess>0)findings.push({rule:'payment',docId:d.id,severity:'high',title:'Payments exceed bill',
      reason:message,amountAtRisk:excess,evidence,action:'Check the settled entries and request a credit if the excess is confirmed.'})
  }
  return findings
}
