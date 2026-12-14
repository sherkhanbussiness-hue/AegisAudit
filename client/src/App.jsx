import React,{useState,useEffect} from 'react'
import Review from './components/Review.jsx'
import LineEditor from './components/LineEditor.jsx'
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
  const [decisions,setDecisions]=useState({})
  const docs=report?.documents??preview, flags=report?.findings??[]
  const doc=docs.find(d=>d.id===current)??docs[0]
  const local=flags.filter(f=>f.docId===doc?.id)
  const pending=flags.filter(f=>decisions[f.id]!=='fine')
  const total=pending.reduce((sum,f)=>sum+(f.amountAtRisk??0),0)
  const warning=docs.some(d=>d.warnings.length)
  function decide(value){
    if(active&&!busy)setDecisions(prev=>({...prev,[active.id]:prev[active.id]===value?undefined:value}))
  }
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
    document.querySelector('aside')?.scrollTo(0,0)
    setCurrent(id); setActive(flags.find(f=>f.docId===id)); show(false)
  }
  useEffect(()=>{
    function keys(e){
      if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
      if(e.key==='Escape')show(false)
      if(!flags.length)return
      if(e.repeat && ['d','f'].includes(e.key.toLowerCase())) return
      if(e.key.toLowerCase()==='d')decide('dispute')
      if(e.key.toLowerCase()==='f')decide('fine')
      if(['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault()
        const i=flags.indexOf(active)
        select(flags[i<0?(e.key==='ArrowUp'?flags.length-1:0):(i+(e.key==='ArrowUp'?-1:1)+flags.length)%flags.length])
        requestAnimationFrame(()=>document.querySelector('.choices [aria-pressed=true]')?.focus())
      }
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  async function run(edited){
    setBusy(true);setError('')
    try{
      const r=await audit(edited?{documents:docs.map(d=>d.id===edited.id?edited:d)}:{source:'sample:'+batch})
      const id=edited?.id??r.findings[0]?.docId??r.documents[0].id
      setReport(r);setCurrent(id);setActive(r.findings.find(f=>f.docId===id));show(false)
      setDecisions({})
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <>
    <BatchBar batch={batch} busy={busy} change={b=>{change(b);setReport(null);setPreview([]);setDecisions({});setActive(null);setCurrent('INV-1042');show(false);setError('')}} run={()=>run()}/>
    {report?.notice&&<p role="status" className="notice">{report.notice}</p>}
    {report?.batch==='custom'&&<p className="notice">Reviewer copy. Evidence reflects your edits. Run audit restores the sample.</p>}
    {warning&&<p role="alert" className="notice">Some documents could not be audited. Check their source lines.</p>}
    {error&&<p className="notice" role="alert">{error}</p>}
    <main className="layout">
      <nav aria-label="Documents"><h2>Documents <span>{docs.length||''}</span></h2>
        <div className="strip">{docs.map(d=>{
          const first=flags.find(f=>f.docId===d.id)
          return <button key={d.id} aria-current={d===doc} onClick={()=>open(d.id)}>
            <span>{d.id}{first&&<Severity value={first.severity} compact/>}</span>
            <small>{d.vendor}</small>
            {d.warnings.length>0&&<small>Check extraction</small>}
            {first&&flags.some(f=>f.docId===d.id&&decisions[f.id])&&<small>{flags.filter(f=>f.docId===d.id&&decisions[f.id]).length} reviewed</small>}</button>
        })}</div>
        {report&&<p>{report.summary.cleanDocuments} documents with no findings</p>}
      </nav>
      {doc&&<DocumentPage key={(report?.auditedAt||batch)+doc.id} doc={doc} findings={local}
        active={active} select={select} animate={true}/>}
      {report&&<button className="mobileReview" onClick={()=>show(true)}>Review document</button>}
      <aside className={sheet?'open':''}>
        {!report?<section className="intro"><h1>Choose a batch and press Run audit.</h1>
          <p>AegisAudit reads every invoice and contract and checks each line against your rules.</p></section>:<>
          <RiskBlock key={report.auditedAt} amount={total} count={pending.length}
            stagger={Math.max(0,report.findings.filter(f=>f.docId===flags[0]?.docId).length-1)*100}/>
          {!flags.length&&!warning&&<p role="status" className="clean">No problems found in this batch.</p>}
          <FindingPanel active={active} findings={local} select={select} close={()=>show(false)} decisions={decisions} doc={doc}>
            {!!flags.length&&<Review key={JSON.stringify(decisions)} report={report} active={active} decisions={decisions} decide={decide}/>}
            {doc.type==='invoice'&&!doc.warnings.length&&<LineEditor key={doc.id+report.auditedAt} doc={doc} busy={busy} save={run}/>}
          </FindingPanel>
        </>}
      </aside>
    </main>
  </>
}
