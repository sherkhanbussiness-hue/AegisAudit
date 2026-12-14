import React,{useState,useEffect} from 'react'
import {audit} from './api.js'
import BatchBar from './components/BatchBar.jsx'
import DocumentPage from './components/DocumentPage.jsx'
import FindingPanel,{Severity} from './components/FindingPanel.jsx'
import RiskBlock from './components/RiskBlock.jsx'

export default function App(){
  const [batch,change]=useState('month-end'), [report,setReport]=useState(null)
  const [preview,setPreview]=useState([]), [current,setCurrent]=useState('INV-1042')
  const [active,setActive]=useState(null), [sheet,show]=useState(false)
  const [error,setError]=useState(''), [busy,setBusy]=useState(false)
  const docs=report?.documents??preview, flags=report?.findings??[]
  const doc=docs.find(d=>d.id===current)??docs[0]
  const local=flags.filter(f=>f.docId===doc?.id)
  useEffect(()=>{
    let valid=true
    fetch('/api/samples/'+batch).then(r=>r.json()).then(d=>{if(valid&&Array.isArray(d)) setPreview(d)})
      .catch(()=>{if(valid)setError('Preview unavailable. Press Run audit to try again.')})
    return ()=>{valid=false}
  },[batch])
  function select(f){
    setActive(f); setCurrent(f.docId); show(matchMedia('(max-width:899px)').matches)
  }
  function open(id){
    setCurrent(id); setActive(flags.find(f=>f.docId===id)); show(false)
  }
  useEffect(()=>{
    function keys(e){
      if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
      if(e.key==='Escape')show(false)
      if(!flags.length)return
      if(['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault()
        const i=flags.indexOf(active)
        select(flags[(i+(e.key==='ArrowUp'?-1:1)+flags.length)%flags.length])
        requestAnimationFrame(()=>document.querySelector('.choices [aria-pressed=true]')?.focus())
      }
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  async function run(){
    setBusy(true);setError('')
    try{
      const r=await audit('sample:'+batch)
      setReport(r);setCurrent(r.findings[0]?.docId??r.documents[0].id);setActive(r.findings[0]);show(false)
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <>
    <BatchBar batch={batch} busy={busy} change={b=>{change(b);setReport(null);setPreview([]);setCurrent('INV-1042');show(false);setError('')}} run={run}/>
    {error&&<p className="notice" role="alert">{error}</p>}
    <main className="layout">
      <nav aria-label="Documents"><h2>Documents <span>{docs.length||''}</span></h2>
        <div className="strip">{docs.map(d=>{
          const first=flags.find(f=>f.docId===d.id)
          return <button key={d.id} aria-current={d===doc} onClick={()=>open(d.id)}>
            <span>{d.id}{first&&<Severity value={first.severity} compact/>}</span>
            <small>{d.vendor}</small></button>
        })}</div>
        {report&&<p>{report.summary.cleanDocuments} documents with no findings</p>}
      </nav>
      {doc&&<DocumentPage key={report?.auditedAt||batch} doc={doc} findings={local}
        active={active} select={select} animate={true}/>}
      <aside className={sheet?'open':''}>
        {!report?<section className="intro"><h1>Choose a batch and press Run audit.</h1>
          <p>AegisAudit reads every invoice and contract and checks each line against your rules.</p></section>:<>
          <RiskBlock key={report.auditedAt} amount={report.summary.amountAtRisk} count={flags.length}
            stagger={Math.max(0,report.findings.filter(f=>f.docId===flags[0]?.docId).length-1)*100}/>
          <FindingPanel active={active} findings={local} select={select} close={()=>show(false)}/>
        </>}
      </aside>
    </main>
  </>
}
