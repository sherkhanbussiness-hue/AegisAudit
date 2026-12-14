import React,{useState} from 'react'
import {audit} from './api.js'
import DocumentPage from './components/DocumentPage.jsx'
import FindingPanel from './components/FindingPanel.jsx'
import RiskBlock from './components/RiskBlock.jsx'

export default function App(){
  const [report,setReport]=useState(null), [doc,setDoc]=useState(), [active,select]=useState()
  const [error,setError]=useState(''), [busy,setBusy]=useState(false)
  function open(d,r=report) {
    setDoc(d)
    select(r.findings.find(f=>f.docId===d.id))
  }
  async function run(){
    setBusy(true); setError('')
    try {
      const r=await audit('sample:month-end')
      setReport(r)
      open(r.documents.find(d=>d.id===r.findings[0]?.docId)||r.documents[0],r)
    } catch(e){setError(e.message)} finally {setBusy(false)}
  }
  const local=report?.findings.filter(f=>f.docId===doc.id)||[]
  return <>
    <header><strong>AegisAudit</strong><select aria-label="Batch"><option>Month-end batch</option></select>
      <button className="run" disabled={busy} onClick={run}>Run audit</button></header>
    {error && <p role="alert">{error}</p>}
    {!report ? <main className="intro"><h1>Choose a batch and press Run audit.</h1><p>AegisAudit reads every invoice and contract and checks each line against your rules.</p></main> :
      <main className="layout">
        <nav aria-label="Documents"><h2>Documents</h2>{report.documents.map(d=>
          <button key={d.id} aria-current={d===doc} onClick={()=>open(d)}>{d.id}
          {report.findings.some(f=>f.docId===d.id)&&<b>!</b>}</button>)}</nav>
        <DocumentPage key={report.auditedAt+doc.id} doc={doc} findings={local} select={select}/>
        <aside><RiskBlock summary={report.summary}/>
          <FindingPanel active={active} findings={local} select={select}/></aside>
      </main>}
  </>
}
