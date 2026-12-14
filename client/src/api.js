export const offline=false

export async function reconcileBatch(input){
  const response=await fetch('/api/v2/reconcile',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(input),signal:AbortSignal.timeout(10000)})
  const data=await response.json()
  if(!response.ok)throw Error(data.error||'Check the audit queue.')
  return data
}
export async function previewBatch(batch) {
  const response=await fetch('/api/samples/'+batch,{signal:AbortSignal.timeout(5000)})
  if (!response.ok) throw Error('Preview unavailable.')
  return response.json()
}

const message="Couldn't audit those documents. Check the files and try again, or choose a sample."
export async function audit(request) {
  const signal=AbortSignal.timeout(5000)
  try {
    const r=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal})
    if (!r.ok) throw Error(message)
    return await r.json()
  }catch{
    if(request.source){
      try{
        const id=request.source.slice(7)
        const r=await fetch('/api/cache/'+id,{signal:AbortSignal.timeout(3000)})
        if (r.ok) return {...await r.json(),notice:signal.aborted?
          'Showing a saved report. The live audit took longer than 5 seconds.':
          'Showing a saved report. The live audit failed.'}
      }catch{}
    }
    throw Error(message)
  }
}
