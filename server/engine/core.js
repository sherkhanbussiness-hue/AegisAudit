import {summarize} from './report.js'
import {run as arithmetic} from './checks/arithmetic.js'
import {run as duplicate} from './checks/duplicates.js'
import {run as tax} from './checks/tax.js'
import {run as price} from './checks/priceHistory.js'
import {run as vendor} from './checks/vendor.js'
import {run as clause} from './checks/clauses.js'
const checks=[arithmetic,duplicate,tax,price,vendor,clause]

export function auditBatch(input,policy,history,batch='custom') {
  const ids=new Set()
  const documents=input.map(item=>{
    const number=item.number??item.id
    let id=number, n=1
    while(ids.has(id)) id=number+' ('+(++n)+')'
    ids.add(id)
    return {...item,id,number}
  })
  const valid=documents.filter(d=>!d.warnings.length)
  const ctx={invoices:valid.filter(d=>d.type==='invoice'),contracts:valid.filter(d=>d.type==='contract'),policy,history}
  const findings=checks.flatMap(run=>run(ctx)).map((f,i)=>({...f,id:'f'+(i+1)}))
  return {batch,auditedAt:new Date().toISOString(),documents,findings,summary:summarize(documents,findings)}
}
