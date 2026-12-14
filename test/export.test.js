import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reportCsv} from '../client/src/reportCsv.js'
import {auditFolder} from '../server/engine/audit.js'

test('Export includes clean documents, evidence, decisions and safe spreadsheet text',()=>{
  const report=auditFolder('fixtures/month-end')
  report.documents[0].vendor='=1+2'
  const csv=reportCsv(report,{f1:'dispute',f2:'fine'})
  assert.ok(csv.includes('"Disputed","400.00"'))
  assert.ok(csv.includes('"Accepted","14160.00"'))
  assert.ok(csv.includes('INV-1042.txt line 9'))
  assert.ok(csv.includes('"No findings"'))
  assert.ok(csv.includes('"\'=1+2"'))
})
