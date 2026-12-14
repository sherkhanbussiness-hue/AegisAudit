import fs from 'node:fs'
import express from 'express'
import {fileURLToPath} from 'node:url'
import {reconcile,InvalidRecord} from './engine/reconcile.js'
import {extract} from './engine/extract.js'
import {requestFor,exampleQueue} from './engine/records.js'
import {readDocuments,readTextBatch,InvalidDocument} from './engine/validate.js'
import {auditBatch,auditFolder} from './engine/audit.js'

// Both Node and Vercel serve this app. Only the local launcher opens a port.
const app=express()
const samples=[{id:'month-end',label:'Month-end batch'},{id:'clean-batch',label:'Clean batch'}]
const local=p=>fileURLToPath(new URL(p,import.meta.url))
app.disable('x-powered-by')
app.use('/api',(_,res,next)=>{
  res.set('Cache-Control','no-store')
  next()
})
app.get('/api/health',(_,res)=>res.json({service:'AegisAudit',status:'ok'}))
app.get('/api/samples',(_,res)=>res.json(samples))
app.get('/api/samples/:id',(req,res)=>{
  const sample=samples.find(s=>s.id===req.params.id)
  if (!sample) return res.status(400).json({error:'Choose an available batch.'})
  const folder=local('../fixtures/'+sample.id+'/')
  const files=fs.readdirSync(folder).filter(s=>s.endsWith('.txt')).sort((a,b)=>b[0].localeCompare(a[0])||a.localeCompare(b))
  res.json(files.map(n=>extract(fs.readFileSync(folder+n,'utf8'),n)))
})
app.get('/api/cache/:id',(req,res)=>{
  const sample=samples.find(s=>s.id===req.params.id)
  if (!sample) return res.status(400).json({error:'Choose an available batch.'})
  res.json(JSON.parse(fs.readFileSync(local('./cache/'+sample.id+'.json'),'utf8')))
})
app.post('/api/audit',express.json({limit:'256kb',inflate:false}),(req,res)=>{
  if (!req.is('application/json')) return res.status(415).json({error:'Use a JSON request.'})
  const input=req.body
  if(!input || Object.keys(input).length!==1) return res.status(400).json({error:'Choose one audit source.'})
  const sample=samples.find(s=>'sample:'+s.id===input.source)
  if (sample) return res.json(auditFolder(local('../fixtures/'+sample.id)))
  let documents
  try {
    documents=input.files ? readTextBatch(input.files) : readDocuments(input.documents)
  } catch (e){
    if(e instanceof InvalidDocument)return res.status(400).json(e.details)
    return res.status(400).json({error:'Check the document layout, size and values.'})
  }
  res.json(auditBatch(documents,undefined,undefined,input.files?'import':'custom'))
})
const compare=input=>reconcile(input,docs=>auditBatch(docs,undefined,undefined,'workspace'))
// A read-only, reproducible demonstration of the same checks used for submitted batches.
app.get('/api/v2/reconcile',(_,res)=>{
  const {auditedAt,summary,findings,links}=compare(requestFor(exampleQueue()))
  res.json({demo:true,auditedAt,currency:'PKR',unit:'paisa',summary,
    findings:findings.map(({docId,rule,title,amountAtRisk,direction})=>({docId,rule,title,amountAtRisk,direction})),
    matches:links.map(({kind,id,status,message})=>({kind,id,status,message}))})
})
app.post('/api/v2/reconcile',express.json({limit:'256kb',inflate:false}),(req,res)=>{
  if(!req.is('application/json'))return res.status(415).json({error:'Use a JSON request.'})
  try{
    res.json(compare(req.body))
  }catch(err){
    if(err instanceof InvalidDocument)return res.status(400).json(err.details)
    if(err instanceof InvalidRecord)return res.status(400).json({error:err.message,code:'INVALID_RECORD'})
    throw err
  }
})
app.use('/api',(_,res)=>res.status(404).json({error:'Unknown audit request.'}))
app.use((err,req,res,next)=>{
  if(res.headersSent) return next(err)
  const status=[400,413,415].includes(err.status)?err.status:500
  res.status(status).json({error:status===500?'Audit service unavailable.':'Check the request size and format.'})
})
export default app
