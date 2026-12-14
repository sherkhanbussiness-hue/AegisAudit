import {cite} from '../extract.js'
import {rupees} from '../money.js'
import {vendorKey,rowProof} from '../identity.js'

// One order line. Allocate accepted units once, in invoice date then input order.
export function matchOrders({orders,invoices,links}){
  const findings=[]
  for(const order of orders){
    const {id,vendor,sku,unit,quantity,price,receipts}=order
    const proof=[rowProof(id,1,vendor+' | '+sku+' | '+quantity+' '+unit+' at '+rupees(price)+' | '+order.date),
      ...receipts.map((r,i)=>rowProof(id,i+2,r.id+' | '+r.date+' | '+r.received+' received, '+r.rejected+' rejected'))]
    const accepted=receipts.reduce((s,r)=>s+r.received-r.rejected,0)
    const candidates=invoices.filter(d=>d.reference===id&&vendorKey(d.vendor)===vendorKey(vendor))
    const linked=candidates.filter(d=>d.lines.length===1&&d.sku===sku&&d.unit===unit&&d.date>=order.date)
    const note=(docId,status,message,evidence=proof)=>links.push({kind:'Receiving',id,docId,status,message,evidence})
    if(!linked.length)note(candidates[0]?.id??null,'unchecked','No matching invoice. Check the vendor, order, date, item code and unit.')
    let used=0
    const previous=[]
    for(const d of linked){
      const l=d.lines[0]
      const line=cite(d,l.source.startLine)
      const evidence=[line,cite(d,d.positions.reference),cite(d,d.positions.sku),cite(d,d.positions.unit),...proof,...previous]
      const add=(title,reason,amountAtRisk,action)=>findings.push({
        rule:'receiving',severity:'high',docId:d.id,title,reason,amountAtRisk,evidence,action
      })
      if(l.unitPrice!==price)add('Order price mismatch','The order agrees '+rupees(price)+' per '+unit+
        '. The bill uses '+rupees(l.unitPrice)+'.',Math.max(0,l.unitPrice-price)*l.qty,'Check the agreed unit price with the supplier.')
      if(!receipts.length){
        note(d.id,'unchecked','Awaiting delivery evidence. No shortage calculated.',evidence)
      }else{
        const available=Math.max(0,Math.min(accepted,quantity)-used)
        const excess=Math.max(0,l.qty-available)
        const message=quantity+' ordered, '+accepted+' accepted, '+used+' previously billed, '+l.qty+' on this bill.'
        note(d.id,excess||l.unitPrice!==price?'review':'matched',message,evidence)
        if(excess)add('Quantity exceeds supporting records',message+' Check '+excess+' excess units at '+
          rupees(l.unitPrice)+' each before tax.',excess*l.unitPrice,'Compare the signed receipts and order before approving these units.')
      }
      used+=l.qty
      previous.push(line)
    }
    for(const d of candidates)if(linked.length&&!linked.includes(d))note(d.id,'unchecked','Item code, unit, date or line count does not match this order.')
  }
  return findings
}
