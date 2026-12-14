import React,{useState} from 'react'
import {disputeEmails} from '../../../server/engine/disputeEmail.js'

export default function Review({report,active,decisions,decide}){
  const [draft,setDraft]=useState(''),[vendor,setVendor]=useState(''),[copied,setCopied]=useState(false)
  const disputes=report.findings.filter(f=>decisions[f.id]==='dispute')
  const vendors=[...new Set(disputes.map(f=>report.documents.find(d=>d.id===f.docId).vendor))]
  async function copy(){
    const emails=disputeEmails(report,decisions)
    const selected=emails.find(e=>e.vendor===vendor)??emails[0]
    setDraft(selected.text)
    try {await navigator.clipboard.writeText(selected.text);setCopied(true)}
    catch {setCopied(false)}
  }
  return <div className="review">
    {active&&<div className="decisions">
      <button aria-pressed={decisions[active.id]==='dispute'} onClick={()=>decide('dispute')} title="D">Dispute</button>
      <button aria-pressed={decisions[active.id]==='fine'} onClick={()=>decide('fine')} title="F">It's fine</button>
    </div>}
    {!disputes.length?<p>Mark at least one finding as Dispute to draft an email.</p>:<>
      <p>{disputes.length} disputed out of {report.findings.length} findings</p>
      {vendors.length>1&&<select aria-label="Draft vendor" value={vendor||vendors[0]} onChange={e=>{
        setVendor(e.target.value);setDraft('');setCopied(false)
      }}>{vendors.map(v=><option key={v}>{v}</option>)}</select>}
      <button className="copy" onClick={copy}>{copied?'Copied':'Copy dispute email'}</button>
      {draft&&<><p role="status">{copied?'Draft only. Nothing was sent.':'Select the text to copy it manually.'}</p>
        <textarea autoFocus aria-label="Dispute draft" readOnly rows="8" value={draft} onFocus={e=>e.target.select()}/></>}
    </>}
  </div>
}
