import fs from 'node:fs'
import {extract} from './engine/extract.js'
import express from 'express'
import {fileURLToPath} from 'node:url'
import {readDocuments} from './engine/validate.js'
import {auditBatch,auditFolder} from './engine/audit.js'

const app=express()
const samples=[{id:'month-end',label:'Month-end batch'},{id:'clean-batch',label:'Clean batch'}]
const local=p=>fileURLToPath(new URL(p,import.meta.url))
app.disable('x-powered-by')
app.use(express.json({limit:'1mb'}))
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
app.post('/api/audit',(req,res)=>{
  if(req.body?.documents) return res.json(auditBatch(readDocuments(req.body.documents)))
  const sample=samples.find(s=>'sample:'+s.id===req.body?.source)
  if (sample) return res.json(auditFolder(local('../fixtures/'+sample.id)))
  res.status(400).json({error:'Choose an available batch.'})
})
app.use('/api',(_,res)=>res.status(400).json({error:'Unknown audit request.'}))
app.use((err,req,res,next)=>res.status(400).json({error:'Check the documents and try again.'}))
if (process.argv.includes('--dev')) {
  const vite=await import('vite')
  const dev=await vite.createServer({root:local('../client'), server:{middlewareMode:true,hmr:false,fs:{allow:[local('../client'),local('../node_modules'),local('./engine/money.js'),local('./engine/disputeEmail.js')]}}})
  app.use(dev.middlewares)
} else app.use(express.static(local('../client/dist')))
app.listen(5173,'127.0.0.1',()=>console.log('AegisAudit  http://127.0.0.1:5173  (leave this window open)'))
