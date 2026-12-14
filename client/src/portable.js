// Vite includes only fictional text fixtures and the two demo policy files.
import {reconcile} from '../../server/engine/reconcile.js'
import {auditBatch} from '../../server/engine/core.js'
import {extract} from '../../server/engine/extract.js'
import {readDocuments,readTextBatch} from '../../server/engine/validate.js'
import policy from '../../server/data/policy.json'
import history from '../../server/data/history.json'

export const offline=true
export async function reconcileBatch(input){
  return reconcile(input,docs=>auditBatch(docs,policy,history,'workspace'))
}
const samples=import.meta.glob('../../fixtures/*/*.txt',{eager:true,query:'?raw',import:'default'})
export async function previewBatch(batch){
  const entries=Object.entries(samples)
    .filter(([path])=>path.split('/').at(-2)===batch)
    .map(([path,text])=>[path.split('/').pop(),text])
    .sort(([a],[b])=>b[0].localeCompare(a[0])||a.localeCompare(b))
  if (!entries.length) throw Error('Choose an available batch.')
  return entries.map(([name,text])=>extract(text,name))
}
export async function audit(request){
  if(request.files) return auditBatch(readTextBatch(request.files),policy,history,'import')
  const batch=request.source?.slice(7)??'custom'
  const documents=request.documents?readDocuments(request.documents):await previewBatch(batch)
  return auditBatch(documents,policy,history,batch)
}
