import {readTextBatch,InvalidDocument} from './validate.js'
import {summarize} from './report.js'
import {matchOrders} from './checks/receiving.js'
import {matchPayments} from './checks/payments.js'

export class InvalidRecord extends Error {}
function requireField(ok,message){
  if(!ok)throw new InvalidRecord(message)
}
const array=(value,max,where)=>{
  requireField(Array.isArray(value)&&value.length<=max,'Check '+where+' (up to '+max+').')
  return value
}
const object=(value,where)=>{
  requireField(value&&typeof value==='object'&&!Array.isArray(value),'Check '+where+'.')
}
const code=(id,where)=>{
  requireField(typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(id),'Check '+where+' ID.')
  return id
}
const label=(s,where)=>{
  requireField(typeof s==='string'&&s.trim().length&&s.length<=100&&!/[\x00-\x1f]/.test(s),'Check '+where+'.')
  return s.trim()
}
const count=(n,where,limit=99999,min=0)=>{
  requireField(Number.isSafeInteger(n)&&n>=min&&n<=limit,'Check '+where+'.')
  return n
}
const date=(s,where)=>{
  requireField(typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&
    new Date(s).toISOString().slice(0,10)===s,'Check '+where+' date.')
  return s
}
function base(r,where){
  object(r,where)
  requireField(r.currency==='PKR',where+' must use PKR.')
  return {id:code(r.id,where),vendor:label(r.vendor,where+' vendor'),currency:'PKR',date:date(r.date,where)}
}

// Replaying identical rows is safe. Conflicting revisions must be resolved by the reviewer.
function distinct(rows,kind){
  const seen=new Map()
  for(const r of rows){
    const previous=seen.get(r.id)
    requireField(!previous||JSON.stringify(previous)===JSON.stringify(r),'Conflicting '+kind+' ID. Use one version per batch.')
    seen.set(r.id,r)
  }
  return [...seen.values()]
}
function order(r,index){
  const where='Order '+(index+1),header=base(r,where)
  const receipts=array(r.receipts,24,'receipts per order').map((row,i)=>{
    const k=where+', receipt '+(i+1)
    object(row,k)
    const acceptedOn=date(row.date,k)
    requireField(acceptedOn>=header.date,k+' predates its order.')
    const received=count(row.received,k+' delivery',99999,1)
    return {id:code(row.id,k),date:acceptedOn,received,rejected:count(row.rejected,k+' rejects',received)}
  })
  const quantity=count(r.quantity,where+' quantity',99999,1)
  const price=count(r.price,where+' price',99999999999,1)
  requireField(quantity*price<=99999999999,where+' exceeds the order value limit.')
  return {...header,sku:code(r.sku,where+' item'),unit:label(r.unit,where+' unit'),
    quantity,price,receipts:distinct(receipts,'receipt')}
}
function payment(r,index){
  const where='Payment '+(index+1),header=base(r,where)
  requireField(['settled','pending','failed','reversed'].includes(r.status),where+' has an unknown status.')
  return {...header,invoice:code(r.invoice,where+' invoice'),
    amount:count(r.amount,where+' amount',99999999999,1),status:r.status}
}
export function reconcile(input,runAudit){
  object(input,'request')
  requireField(Object.keys(input).every(k=>['files','orders','payments'].includes(k)),'Use files, orders and payments only.')
  const files=array(input.files,8,'source documents')
  requireField(files.length>0,'Include an invoice or service bill.')
  let documents
  try{documents=readTextBatch(files)}catch(e){
    if(e instanceof InvalidDocument)throw e
    throw new InvalidRecord('Check the text documents and their layout.')
  }
  requireField(documents.some(d=>d.type==='invoice'),'Include an invoice or service bill.')
  const orders=distinct(array(input.orders??[],8,'orders').map(order),'order')
  const payments=distinct(array(input.payments??[],48,'payments').map(payment),'payment')
  const report=runAudit(documents)
  const invoices=report.documents.filter(d=>d.type==='invoice').sort((a,b)=>a.date.localeCompare(b.date))
  const links=[]
  const ctx={invoices,orders,payments,links}
  const checks=[...matchOrders(ctx),...matchPayments(ctx)]
  for(const finding of checks)report.findings.push({...finding,id:'f'+(report.findings.length+1)})
  return {...report,links,summary:summarize(report.documents,report.findings)}
}
