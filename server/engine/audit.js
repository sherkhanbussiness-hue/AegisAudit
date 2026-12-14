import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {extract} from './extract.js'
import {auditBatch as runChecks} from './core.js'
const data=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'))
const defaultPolicy=data('policy'), defaultHistory=data('history')

export function auditBatch(input,policy=defaultPolicy,history=defaultHistory,batch='custom') {
  return runChecks(input,policy,history,batch)
}
export function auditFolder(folder) {
  const names=fs.readdirSync(folder).filter(n=>n.endsWith('.txt')).sort((a,b)=>b[0].localeCompare(a[0])||a.localeCompare(b))
  if (!names.length) throw Error('No text files found.')
  return auditBatch(names.map(n=>extract(fs.readFileSync(path.join(folder,n),'utf8'),n)),undefined,undefined,path.basename(folder))
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Specify a folder of text documents.')
  console.log(JSON.stringify(auditFolder(process.argv[2]),null,2))
}
