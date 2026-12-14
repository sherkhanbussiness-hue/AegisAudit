import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {extract} from './extract.js'
import {summarize} from './report.js'
import {run as arithmetic} from './checks/arithmetic.js'
import {run as duplicate} from './checks/duplicates.js'
import {run as tax} from './checks/tax.js'
import {run as price} from './checks/priceHistory.js'
import {run as vendor} from './checks/vendor.js'
import {run as clause} from './checks/clauses.js'
const checks=[arithmetic,duplicate,tax,price,vendor,clause]
const data=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'))
const defaultPolicy=data('policy'), defaultHistory=data('history')

export function auditBatch(input,policy=defaultPolicy,history=defaultHistory,batch='custom') {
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
export function auditFolder(folder) {
  const names=fs.readdirSync(folder).filter(n=>n.endsWith('.txt')).sort((a,b)=>b[0].localeCompare(a[0])||a.localeCompare(b))
  if (!names.length) throw Error('No text files found.')
  return auditBatch(names.map(n=>extract(fs.readFileSync(path.join(folder,n),'utf8'),n)),undefined,undefined,path.basename(folder))
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Specify a folder of text documents.')
  console.log(JSON.stringify(auditFolder(process.argv[2]),null,2))
}
