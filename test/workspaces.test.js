import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import app from '../api/v2/reconcile.js'
import {auditBatch} from '../server/engine/audit.js'
import {reportCsv} from '../client/src/reportCsv.js'
import {disputeEmails} from '../server/engine/disputeEmail.js'
import {reconcile} from '../server/engine/reconcile.js'
import {defaults,makeRecord,exampleQueue,requestFor,updateQueue} from '../server/engine/records.js'

const demo=()=>requestFor(exampleQueue())
const run=input=>reconcile(input,auditBatch)
const findings=(x,name)=>run(x).findings.filter(f=>f.rule===name)
const invoice=changes=>makeRecord('invoice',{...defaults().invoice,...changes}).texts[0]
const service=changes=>makeRecord('service',{...defaults().service,...changes}).texts[0]

test('Invoice maker round-trip and revision replacement retain the original',()=>{
  const original=makeRecord('invoice',{...defaults().invoice,override:true})
  let q=updateQueue([],original)
  assert.equal(run(requestFor(q)).summary.amountAtRisk,40000)
  q=updateQueue(q,original)
  assert.equal(q[0].revision,1)
  q=updateQueue(q,makeRecord('invoice',defaults().invoice))
  assert.equal(q.length,1)
  assert.equal(q[0].revision,2)
  assert.equal(q[0].previous.override,true)
  assert.equal(run(requestFor(q)).summary.findings,0)
  assert.throws(()=>requestFor([{...original,enabled:false}]))
})
test('New inputs preserve integer rounding and reject ambiguous quantities',()=>{
  assert.match(invoice({price:'0.05',quantity:'1',rate:'10'}),/Tax: 0.01/)
  assert.throws(()=>invoice({quantity:'1.5'}))
  assert.throws(()=>invoice({rate:'101'}))
})
test('Distinct vendors and different recurring periods avoid spurious matches',()=>{
  assert.equal(findings({files:[invoice({}),service({id:'DEMO-G101'})]},'duplicate').length,0)
  assert.equal(findings({files:[invoice({}),invoice({vendor:'delta  PRINTWORKS'})]},'duplicate').length,1)
  assert.equal(findings({files:[service({}),service({id:'NEXT',period:'2027-01'})]},'duplicate').length,0)
  assert.equal(findings({files:[service({}),service({id:'NEXT'})]},'duplicate').length,1)
})
test('Coverage notes flag missing policy and conditional phrases without guessing',()=>{
  const files=[service({}).replace('5%  service','5%  delivery'),demo().files[2].replace('This agreement','If active, this agreement')]
  const r=run({files})
  assert.match(r.documents[0].coverage.join(' '),/Rate not checked/)
  assert.match(r.documents[1].coverage.join(' '),/conditional/)
  assert.deepEqual(r.findings.map(f=>f.title),['Long notice period'])
})
test('Linked batch has reproducible findings and record citations',()=>{
  const r=run(demo())
  assert.deepEqual(r.findings.map(f=>f.amountAtRisk),[78000,null,null,96000,50000])
  assert.equal(r.summary.amountAtRisk,224000)
  assert.equal(r.findings[0].direction,'below')
  assert.ok(r.findings[3].evidence.some(e=>e.snippet.includes('RCV-1')))
  assert.ok(r.findings[4].evidence.some(e=>e.snippet.includes('TX-3')))
})
test('Only accepted deliveries count and missing receipts do not create a shortage',()=>{
  const x=demo(),receipts=x.orders[0].receipts
  receipts.push({...receipts[0],id:'RCV-2',received:3,rejected:1})
  assert.equal(findings(x,'receiving').length,0)
  receipts[1].rejected=2
  assert.equal(findings(x,'receiving')[0].amountAtRisk,48000)
  receipts.splice(0)
  assert.equal(findings(x,'receiving').length,0)
  assert.equal(run(x).links[0].status,'unchecked')
})
test('Order matching uses the same vendor, reference, unit and item',()=>{
  for(const override of [{vendor:'Other'},{sku:'Other'},{unit:'kilogram'},{id:'Other'}]){
    const x=demo()
    Object.assign(x.orders[0],override)
    assert.equal(findings(x,'receiving').length,0)
    assert.equal(run(x).links[0].status,'unchecked')
  }
})
test('Receipts cannot be consumed twice across split billing',()=>{
  const x=demo()
  x.files=[invoice({quantity:'10'}),invoice({id:'B',quantity:'9'})]
  const f=findings(x,'receiving')[0]
  assert.equal(f.docId,'B')
  assert.equal(f.amountAtRisk,48000)
  assert.ok(f.evidence.some(e=>e.doc==='Document-1.txt'))
})
test('Distinct settlements, partial balances, pending, failed and reversed entries',()=>{
  const x=demo()
  x.payments.push({...x.payments[2]})
  assert.equal(findings(x,'payment')[0].amountAtRisk,50000)
  x.payments.pop()
  for(const status of ['pending','failed','reversed']){
    x.payments[2].status=status
    assert.equal(findings(x,'payment').length,0)
    assert.equal(run(x).links.at(-1).status,'matched')
  }
  x.payments[1].status='reversed'
  assert.match(run(x).links.at(-1).message,/6,328 outstanding/)
})
test('Conflicting references fail and ambiguous payments stay unallocated',()=>{
  const x=demo()
  x.files.push(x.files[0])
  assert.equal(findings(x,'payment').length,0)
  assert.equal(run(x).links.at(-1).status,'unchecked')
  x.payments.push({...x.payments[0],amount:100})
  assert.throws(()=>run(x),/Conflicting/)
})
test('A duplicate by amount needs the same vendor and no more than seven elapsed days',()=>{
  const count=date=>findings({files:[invoice({}),invoice({date,id:'NEW'})]},'duplicate').length
  assert.equal(count('2026-12-11'),1)
  assert.equal(count('2026-12-12'),0)
})
test('The CSV preserves evidence for the reviewer, while the vendor draft omits ledger entries',()=>{
  const report=run(demo())
  const payment=report.findings.find(f=>f.rule==='payment')
  const decisions={[payment.id]:'dispute'}
  const csv=reportCsv(report,decisions)
  assert.ok(csv.includes('TX-3')&&csv.includes('500.00')&&csv.includes('below')&&csv.includes('DEMO-PO-41'))
  const [draft]=disputeEmails(report,decisions)
  assert.ok(draft.text.includes('500 overpaid')&&!draft.text.includes('TX-')&&!draft.text.includes('Karim'))
})
test('Bad documents report a position and never echo rejected text',()=>{
  const input=demo()
  input.files[1]=input.files[1].replace('Currency: PKR','Currency: PRIVATE')
  assert.throws(()=>run(input),e=>e.details.code==='INVALID_DOCUMENT'&&e.details.document===2&&
    e.details.line===5&&!JSON.stringify(e.details).includes('PRIVATE'))
})
test('Order bounds and missing invoices are checked consistently',()=>{
  const large={...defaults().order,quantity:'99999',price:'999999999.99'}
  assert.throws(()=>makeRecord('order',large),/order total/)
  const input=demo()
  input.orders[0].price=99999999999
  assert.throws(()=>run(input),/order value limit/)
  assert.throws(()=>run({files:[input.files[2]]}),/Include an invoice/)
})
test('Hosted reconciliation entry validates the same request as the portable engine',async t=>{
  const server=app.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const post=input=>fetch('http://127.0.0.1:'+server.address().port+'/api/v2/reconcile',
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)})
  const read=await fetch('http://127.0.0.1:'+server.address().port+'/api/v2/reconcile')
  assert.equal(read.headers.get('cache-control'),'no-store')
  const fixture=await read.json()
  assert.equal(fixture.demo,true)
  const r=await (await post(demo())).json()
  assert.deepEqual(fixture.summary,r.summary)
  assert.equal(fixture.summary.amountAtRisk,224000)
  assert.deepEqual(r.findings,run(demo()).findings)
  assert.equal(r.batch,'workspace')
  for(const input of [{},{...demo(),summary:{}},{...demo(),payments:[null]},{...demo(),orders:[{currency:'EUR'}]}])
    assert.equal((await post(input)).status,400)
})
