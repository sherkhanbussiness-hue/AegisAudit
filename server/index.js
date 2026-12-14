import fs from 'node:fs'
import {extract} from './engine/extract.js'
import express from 'express'
import {fileURLToPath} from 'node:url'
import {auditFolder} from './engine/audit.js'

const app=express()
const samples=[{id:'month-end',label:'Month-end batch'}]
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
app.post('/api/audit',(req,res)=>{
  const sample=samples.find(s=>'sample:'+s.id===req.body?.source)
  if (sample) return res.json(auditFolder(local('../fixtures/'+sample.id)))
  res.status(400).json({error:'Choose an available batch.'})
})
app.use('/api',(_,res)=>res.status(400).json({error:'Unknown audit request.'}))
app.use((err,req,res,next)=>res.status(400).json({error:'Check the documents and try again.'}))
if (process.argv.includes('--dev')) {
  const vite=await import('vite')
  const dev=await vite.createServer({root:local('../client'), server:{middlewareMode:true,hmr:false,fs:{allow:[local('../client'),local('../node_modules'),local('./engine/money.js')]}}})
  app.use(dev.middlewares)
} else app.use(express.static(local('../client/dist')))
app.listen(5173,'127.0.0.1',()=>console.log('AegisAudit  http://localhost:5173'))
