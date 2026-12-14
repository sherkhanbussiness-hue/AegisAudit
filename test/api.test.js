import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import app from '../api/audit.js'

const invoice=readFileSync('fixtures/clean-batch/INV-7001.txt','utf8')
let server,url
before(async()=>{
  server=app.listen(0,'127.0.0.1')
  await once(server,'listening')
  url='http://127.0.0.1:'+server.address().port+'/api/'
})
after(()=>server.close())
const get=path=>fetch(url+path)
const post=body=>fetch(url+'audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})

test('Every function uses the same Express API and health is uncached',async()=>{
  for(const path of ['health','samples','samples/[id]','cache/[id]']){
    assert.equal((await import('../api/'+path+'.js')).default,app)
  }
  const response=await get('health')
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.equal((await response.json()).status,'ok')
})
test('Both live samples match their saved reports, including all citations',async()=>{
  const samples=await (await get('samples')).json()
  assert.equal(samples.length,2)
  for(const {id} of samples){
    const preview=await (await get('samples/'+id)).json()
    const live=await (await post({source:'sample:'+id})).json()
    const saved=await (await get('cache/'+id)).json()
    assert.equal(preview.length,live.documents.length)
    assert.deepEqual({...live,auditedAt:null},{...saved,auditedAt:null})
  }
})
test('Printed tax is checked separately from the demo policy rate',async()=>{
  const files=[invoice.replace('252.00','352.00').replace('1652.00','1752.00')]
  const result=await (await post({files})).json()
  assert.equal(result.batch,'import')
  assert.deepEqual(result.findings.map(f=>[f.title,f.amountAtRisk,f.evidence[0].startLine]),
    [['Printed tax mismatch',10000,12]])
})
test('Two copies of the same number retain individual evidence after a reviewer edit',async()=>{
  const {documents}=await (await post({files:[invoice,invoice]})).json()
  documents[1].lines[0].qty=1
  const {findings}=await (await post({documents})).json()
  assert.equal(findings[0].amountAtRisk,70000)
  assert.equal(findings[0].docId,'INV-7001 (2)')
  assert.deepEqual([...new Set(findings[1].evidence.map(e=>e.doc))],['Document-2.txt','Document-1.txt'])
  assert.equal(findings[1].evidence.length,4)
})
test('Reject malformed, oversized, ambiguous and unsupported input without echoing text',async()=>{
  for(const input of [{files:['no invoice']},{files:[]},{files:Array(9).fill(invoice)},
    {files:[invoice+'x'.repeat(6001)]},{files:[invoice],source:'sample:month-end'},
    {documents:[null]},{source:'../fixtures'},{files:[invoice.replace('PKR','USD')]}]){
    const response=await post(input)
    assert.equal(response.status,400)
    assert.ok(!(await response.text()).includes('Zenith'))
  }
  assert.equal((await post({files:['x'.repeat(270000)]})).status,413)
  assert.equal((await get('cache/missing')).status,400)
})
