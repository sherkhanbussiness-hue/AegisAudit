import app from './app.js'
import express from 'express'
import {fileURLToPath} from 'node:url'

const local=p=>fileURLToPath(new URL(p,import.meta.url))
if (process.argv.includes('--dev')) {
  const vite=await import('vite')
  const dev=await vite.createServer({root:local('../client'), server:{middlewareMode:true,hmr:false,fs:{allow:[local('../client'),local('../node_modules'),local('./engine/records.js'),local('./engine/identity.js'),local('./engine/money.js'),local('./engine/disputeEmail.js'),local('./engine/validate.js'),local('./engine/extract.js')]}}})
  app.use(dev.middlewares)
} else app.use(express.static(local('../client/dist')))
app.listen(5173,'127.0.0.1',()=>console.log('AegisAudit  http://127.0.0.1:5173  (leave this window open)'))
