import {test} from 'node:test'
import assert from 'node:assert/strict'
import {auditFolder} from '../server/engine/audit.js'
import {parseMoney,formatMoney} from '../server/engine/money.js'
import {extract} from '../server/engine/extract.js'

const report=auditFolder('fixtures/month-end')
const byRule=rule=>report.findings.filter(f=>f.rule===rule)
test('Invoice extraction keeps values and line positions, unreadable text warns',()=>{
  const d=report.documents.find(d=>d.id==='INV-1042')
  const l=d.lines[0]
  assert.deepEqual([d.vendor,l.qty,l.unitPrice,l.lineTotal,l.source.startLine,d.positions.total],
    ['Zenith Office Supplies',12,45000,580000,9,15])
  assert.ok(extract('unknown','test.txt').warnings.length)
})
test('Money round trip',()=>{
  assert.equal(parseMoney('5,400.00'),540000)
  assert.equal(formatMoney(540000),'5,400.00')
})
test('Only the planted arithmetic error is flagged',()=>{
  assert.deepEqual(byRule('arithmetic').map(f=>[f.docId,f.amountAtRisk]),[['INV-1042',40000]])
})
test('Later duplicate cites the original',()=>{
  assert.deepEqual(byRule('duplicate').map(f=>f.docId),['INV-1043'])
  assert.ok(byRule('duplicate')[0].evidence.some(e=>e.doc==='INV-1038.txt'))
})
test('Policy and history findings occur once each, accurate invoice is clean',()=>{
  for(const [rule,id,amount] of [['tax','INV-2210',78000],['price','INV-3307',280000],['vendor','INV-4410',1510400]])
    assert.deepEqual(byRule(rule).map(f=>[f.docId,f.amountAtRisk]),[[id,amount]])
  assert.ok(!report.findings.some(f=>f.docId==='INV-5001'))
})
test('Four contract clauses cite the four matching lines',()=>{
  assert.deepEqual(byRule('clause').map(f=>f.evidence[0].startLine),[8,9,10,11])
  assert.ok(byRule('clause').every(f=>f.docId==='CON-77' && f.amountAtRisk===null))
})
test('Month-end has six rule types and nine findings',()=>{
  assert.equal(new Set(report.findings.map(f=>f.rule)).size,6)
  assert.equal(report.summary.findings,9)
  assert.deepEqual(auditFolder('fixtures/clean-batch').summary,{documents:3,findings:0,amountAtRisk:0,cleanDocuments:3})
  assert.equal(report.summary.amountAtRisk,3324400)
  assert.ok(report.documents.every(d=>!d.warnings.length))
})
