import {formatMoney,parseMoney,rupees} from './money.js'
import {vendorKey} from './identity.js'
import {readTextBatch} from './validate.js'

export const tools=[
  {key:'invoice',name:'Invoice maker',summary:'Issue a supplier invoice and check it before payment.'},
  {key:'service',name:'Service billing',summary:'Prepare a monthly bill and its service agreement.'},
  {key:'order',name:'Receiving',summary:'Check quantities ordered, delivered and accepted.'},
  {key:'ledger',name:'Payments',summary:'Reconcile simulated settlements against a bill.'}
]
const vendor='Delta Printworks'
export function defaults(){
  return {
    invoice:{id:'DEMO-G101',vendor,date:'2026-12-04',reference:'DEMO-PO-41',sku:'A4-REAM',unit:'ream',
      item:'A4 paper ream',quantity:'20',price:'480.00',rate:'18',override:false,printed:'10000.00'},
    service:{id:'DEMO-S201',vendor:'Karim Logistics',date:'2026-12-05',reference:'DEMO-PLAN-7',period:'2026-12',
      item:'Local delivery',quantity:'4',price:'1500.00',rate:'5',contract:'DEMO-C301',notice:'90',renew:true},
    order:{id:'DEMO-PO-41',vendor,date:'2026-12-01',sku:'A4-REAM',unit:'ream',quantity:'20',price:'480.00',
      receipts:[{id:'RCV-1',date:'2026-12-03',received:'18',rejected:'0'}]},
    ledger:{id:'DEMO-G101',vendor,payments:[
      {id:'TX-1',date:'2026-12-05',amount:'5000.00',status:'settled'},
      {id:'TX-2',date:'2026-12-06',amount:'6328.00',status:'settled'}
    ]}
  }
}
const check=(valid,message)=>{if(!valid)throw Error(message)}
function id(s){
  check(/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(s),'Use up to 48 letters, digits, dots, dashes or underscores for each ID.')
  return s
}
function label(s){
  check(s.trim().length&&s.length<=100&&!/[\x00-\x1f]/.test(s),'Complete the vendor, item and unit fields.')
  return s.trim()
}
function qty(v,zero=false){
  check(/^\d{1,5}$/.test(v)&&(zero||Number(v)>0),'Enter whole quantities up to 99,999.')
  return Number(v)
}
function price(v){
  const n=parseMoney(v.trim())
  check(n>0,'Enter a positive price or amount.')
  return n
}
function day(s){
  check(/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s,'Enter a valid date.')
  return s
}
function billing(kind,v){
  const service=kind==='service',q=qty(v.quantity),p=price(v.price),bp=parseMoney(v.rate)
  check(bp<=10000,'Enter a rate between 0 and 100%.')
  const expected=p*q,sub=v.override?parseMoney(v.printed):expected
  const tax=Number((BigInt(sub)*BigInt(bp)+5000n)/10000n),total=sub+tax
  check(expected<=99999999999&&total<=99999999999,'Reduce the invoice total to at most Rs 999,999,999.99.')
  const header=['Invoice no: '+id(v.id),'Vendor: '+label(v.vendor),'Date: '+day(v.date),
    'Reference: '+id(v.reference),'Currency: PKR']
  if(service){
    check(/^\d{4}-(0[1-9]|1[012])$/.test(v.period),'Choose a billing month.')
    header.push('Period: '+v.period)
  }else header.push('Item code: '+id(v.sku),'Unit: '+label(v.unit))
  const row=[label(v.item).padEnd(20),String(q).padStart(3),formatMoney(p).padStart(9),
    formatMoney(sub).padStart(10),(formatMoney(bp).replace(/\.00$/,'')+'%').padStart(4),service?'service':'goods'].join('  ')
  const texts=[[...header,'','Description           Qty       Unit        Line   Tax  Category','-'.repeat(64),row,'',
    'Subtotal: '+formatMoney(sub),'Tax: '+formatMoney(tax),'Total: '+formatMoney(total)].join('\n')]
  if(service){
    const n=qty(v.notice,true)
    check(n<=9999,'Use a notice period up to 9,999 days.')
    texts.push(['Contract no: '+id(v.contract),'Vendor: '+label(v.vendor),'Date: '+v.date,
      'Reference: '+v.reference,'','Billing period '+v.period+'.',
      v.renew?'This agreement renews automatically for 12 months.':'This agreement ends after 12 months.',
      "Cancellation requires "+n+" days' written notice."].join('\n'))
  }
  try{readTextBatch(texts)}catch{throw Error('Check document headings and values. Use the sample layout.')}
  return {texts,metrics:[['Calculated line',rupees(expected)],['Printed line',rupees(sub)],['Tax',rupees(tax)],['Invoice total',rupees(total)]]}
}
function receiving(v){
  const order={id:id(v.id),date:day(v.date),vendor:label(v.vendor),currency:'PKR',sku:id(v.sku),unit:label(v.unit),
    quantity:qty(v.quantity),price:price(v.price)}
  check(order.quantity*order.price<=99999999999,'Reduce the order total to at most Rs 999,999,999.99.')
  order.receipts=v.receipts.map(r=>{
    const received=qty(r.received),rejected=qty(r.rejected,true)
    check(day(r.date)>=order.date,'Delivery cannot predate the order.')
    check(rejected<=received,'Rejected units cannot exceed the delivery.')
    return {id:id(r.id),date:r.date,received,rejected}
  })
  check(new Set(order.receipts.map(r=>r.id)).size===order.receipts.length,'Use a unique ID for each receipt.')
  const accepted=order.receipts.reduce((sum,r)=>sum+r.received-r.rejected,0)
  return {order,metrics:[['Ordered',order.quantity],['Accepted',accepted],['Awaiting delivery',Math.max(0,order.quantity-accepted)],
    ['Order before tax',rupees(order.quantity*order.price)]]}
}
function ledger(v){
  const payments=v.payments.map(row=>({id:id(row.id),date:day(row.date),vendor:label(v.vendor),currency:'PKR',
    invoice:id(v.id),amount:price(row.amount),status:row.status}))
  check(payments.length>0,'Add a payment entry.')
  check(new Set(payments.map(p=>p.id)).size===payments.length,'Use a unique transaction ID for each entry.')
  const paid=payments.reduce((sum,r)=>sum+(r.status==='settled'?r.amount:0),0)
  return {payments,metrics:[['Invoice',v.id],['Entries',payments.length],['Settled only',rupees(paid)]]}
}
export function makeRecord(kind,values){
  const data=kind==='order'?receiving(values):kind==='ledger'?ledger(values):billing(kind,values)
  const key=JSON.stringify([kind,vendorKey(label(values.vendor)),id(values.id)])
  return {kind,values,key,...data}
}
export function updateQueue(queue,record,editKey){
  const current=queue.find(r=>r.key===(editKey||record.key))
  check(!queue.some(r=>r!==current&&r.key===record.key),'That record already exists in the queue. Choose a different ID.')
  const changed=current&&JSON.stringify(record.values)!==JSON.stringify(current.values)
  const item={...record,enabled:true,revision:current?current.revision+Number(changed):1,
    previous:changed?current.values:current?.previous}
  if(!current)check(queue.length<24,'The queue is full. Remove a record first.')
  return current?queue.map(r=>r===current?item:r):[...queue,item]
}
export function requestFor(queue){
  const selected=queue.filter(r=>r.enabled)
  const files=selected.flatMap(r=>r.texts??[])
  const orders=selected.flatMap(r=>r.order?[r.order]:[])
  const payments=selected.flatMap(r=>r.payments??[])
  check(files.length>0,'Include at least one invoice or service bill in this audit.')
  check(files.length<=8&&orders.length<=8&&payments.length<=48,'Choose up to 8 documents, 8 orders and 48 payment entries.')
  return {files,orders,payments}
}
export function exampleQueue(){
  const values=defaults()
  values.ledger.payments.push({id:'TX-3',date:'2026-12-07',amount:'500.00',status:'settled'})
  return tools.map(({key})=>({...makeRecord(key,values[key]),enabled:true,revision:1}))
}
