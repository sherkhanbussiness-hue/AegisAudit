import React,{useState,useEffect} from 'react'
import Review from './components/Review.jsx'
import LineEditor from './components/LineEditor.jsx'
import Trial from './components/Trial.jsx'
import {downloadReport} from './reportCsv.js'
import Workspace from './tools/Workspace.jsx'
import {requestFor,exampleQueue} from '../../server/engine/records.js'
import {audit,previewBatch,offline,reconcileBatch} from './api.js'
import BatchBar from './components/BatchBar.jsx'
import DocumentPage from './components/DocumentPage.jsx'
import FindingPanel,{Severity} from './components/FindingPanel.jsx'
import RiskBlock from './components/RiskBlock.jsx'

const launchExample=new URLSearchParams(location.search).get('demo')==='linked'
export default function App(){
  const [returnTo,setReturnTo]=useState(null)
  const [page,setPage]=useState('review'),[queue,setQueue]=useState([])
  const [lastQueue,setLastQueue]=useState(null)
  const [trial,setTrial]=useState(false), [original,setOriginal]=useState(null)
  const [batch,change]=useState('month-end'), [report,setReport]=useState(null)
  const [preview,setPreview]=useState([]), [current,setCurrent]=useState('INV-1042')
  const [active,setActive]=useState(null), [sheet,show]=useState(false)
  const [error,setError]=useState(''), [busy,setBusy]=useState(launchExample)
  const [decisions,setDecisions]=useState({})
  const docs=report?.documents??preview, flags=report?.findings??[]
  const doc=docs.find(d=>d.id===current)??docs[0]
  const local=flags.filter(f=>f.docId===doc?.id)
  const pending=flags.filter(f=>decisions[f.id]!=='fine')
  const total=pending.reduce((sum,f)=>sum+(f.amountAtRisk??0),0)
  const linked=batch==='workspace'
  const missing=report?.links?.filter(l=>l.status==='unchecked')??[]
  const bills=pending.filter(f=>f.amountAtRisk!==null)
  const overlap=new Set(bills.map(f=>f.docId)).size<bills.length
  const warning=docs.some(d=>d.warnings.length)
  function decide(value){
    if(active&&!busy)setDecisions(prev=>({...prev,[active.id]:prev[active.id]===value?undefined:value}))
  }
  useEffect(()=>{
    if(batch==='import'||linked||report||busy||error)return
    let valid=true
    previewBatch(batch).then(d=>{if(valid&&Array.isArray(d)) setPreview(d)})
      .catch(()=>{if(valid)setError('Preview unavailable. Press Run audit to try again.')})
    return ()=>{valid=false}
  },[batch,report,busy,error])
  useEffect(()=>{if(launchExample)example()},[])
  function select(f){
    setReturnTo(null)
    document.querySelector('aside')?.scrollTo(0,0)
    document.querySelector('.panel')?.scrollTo(0,0)
    setActive(f); setCurrent(f.docId); show(matchMedia('(max-width:899px)').matches)
  }
  function open(id,from=null){
    setReturnTo(from)
    document.querySelector('aside')?.scrollTo(0,0)
    setCurrent(id); setActive(flags.find(f=>f.docId===id)); show(false)
  }
  useEffect(()=>{
    function keys(e){
      if(page!=='review'||trial||busy||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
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
  function next(){
    const start=flags.indexOf(active)+1
    const target=[...flags.slice(start),...flags.slice(0,start)].find(f=>!decisions[f.id])
    if(target) select(target)
  }
  function go(nextPage){
    setPage(nextPage);show(false);setError('')
    window.scrollTo(0,0)
  }
  useEffect(()=>{
    if(!sheet)return
    const previous=document.activeElement
    document.querySelector('.panel .close')?.focus()
    return ()=>previous?.focus?.({preventScroll:true})
  },[sheet])
  function example(){
    if(queue.length){go('queue');return}
    const preset=exampleQueue()
    setQueue(preset)
    run(null,null,preset)
  }
  async function run(edited,files,collection){
    setBusy(true);setError('')
    try{
      const request=files?{files}:batch==='import'?{files:original}:{source:'sample:'+batch}
      const processQueue=collection||(linked&&!files?queue:null)
      const r=processQueue?await reconcileBatch(requestFor(processQueue)):
        await audit(edited?{documents:docs.map(d=>d.id===edited.id?edited:d)}:request)
      if(!Array.isArray(r.findings)||!r.documents?.length||!r.summary)throw Error('Invalid audit response. Please try again.')
      if(processQueue){
        change('workspace');setOriginal(null);setLastQueue(processQueue);go('review')
      }
      if(files){change('import');setOriginal(files);setTrial(false)}
      document.querySelector('aside')?.scrollTo(0,0)
      const lead=processQueue?r.findings.find(f=>f.rule==='receiving'||f.rule==='payment'):null
      const id=edited?.id??lead?.docId??r.findings[0]?.docId??r.documents[0].id
      setReturnTo(null);setReport(r);setCurrent(id);setActive(lead??r.findings.find(f=>f.docId===id));show(false)
      setDecisions({})
      return true
    }catch(e){
      if(!files)window.scrollTo(0,0)
      if(!files)setError(e.name==='TimeoutError'?'The audit timed out. Your queue is unchanged.':e.message)
      return false
    }finally{setBusy(false)}
  }
  return <>
    <Workspace {...{page,go,queue,setQueue,example,offline,busy,error}} start={records=>run(null,null,records)}/>
    {page==='review'&&<>
    {trial&&<Trial original={original} submit={files=>run(null,files)} close={()=>setTrial(false)} offline={offline} busy={busy}/>}
    <BatchBar batch={batch} busy={busy} report={report} offline={offline} decisions={decisions}
      trial={()=>setTrial(true)} next={next} download={()=>downloadReport(report,decisions)}
      change={b=>{setReturnTo(null);change(b);setOriginal(null);setReport(null);setPreview([]);setDecisions({});setActive(null);setCurrent('INV-1042');show(false);setError('')}} run={()=>run()}/>
    {linked&&<div className="linkedNote"><b>Linked audit</b>
      <span>{queue!==lastQueue?'Queue changed. Run the audit again to refresh this report.':
        'Reviewing '+lastQueue.filter(r=>r.enabled).length+' selected records. Edit the source to recheck.'}</span>
      <button onClick={()=>go('queue')}>Review queue</button></div>}
    {returnTo&&<div className="linkedNote"><span>Viewing a cited document</span><button onClick={()=>select(returnTo)}>Back to {returnTo.docId}</button></div>}
    {missing.map((m,i)=><p className="notice" key={i}>{m.id} — {m.message}</p>)}
    {report?.notice&&<p role="status" className="notice">{report.notice}</p>}
    {report?.batch==='custom'&&<p className="notice">Reviewer copy. Evidence reflects your edits. Run audit restores the original batch.</p>}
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
        {report&&<p>{report.summary.cleanDocuments} {report.summary.cleanDocuments===1?'document':'documents'} with no findings</p>}
      </nav>
      {doc&&<div className="sourceColumn"><DocumentPage key={(report?.auditedAt||batch)+doc.id} doc={doc} findings={local}
        active={active} select={select} animate={true} links={report?.links?.filter(l=>l.docId===doc.id)}/>
      </div>}
      {report&&<button className="mobileReview" onClick={()=>show(true)}>Review document</button>}
      <aside className={sheet?'open':''}>
        {!report?<section className="intro"><h1>Choose a batch and press Run audit.</h1>
          <p>Check totals, repeated bills, tax, price changes, vendors and contract terms. Select a marked line to see the evidence.</p>
          <div className="introActions">
            <h2>Trace a payment</h2>
            <p>Compare a supplier bill with an order, a delivery receipt and simulated payments.</p>
            <button className="solid" disabled={busy} onClick={example}>{queue.length?'Review queue':'Run linked example'}</button>
            <button onClick={()=>go('invoice')}>Create invoice</button>
          </div>
          <p className="hint">Use fictional data only. Tax rates follow a demo policy.</p></section>:<>
          <RiskBlock key={report.auditedAt} amount={total} count={pending.length} priced={bills.length} overlap={overlap}
            accepted={flags.length-pending.length}
            stagger={Math.max(0,report.findings.filter(f=>f.docId===flags[0]?.docId).length-1)*100}/>
          {!flags.length&&!warning&&!missing.length&&<p role="status" className="clean">No problems found in this batch.
            {docs.some(d=>d.coverage?.length>0)&&<small>Some checks lack evidence. Open Check limits on each document.</small>}</p>}
          <FindingPanel documents={docs} open={id=>open(id,active)} active={active} findings={local} select={select} close={()=>show(false)} decisions={decisions} doc={doc}>
            {!!flags.length&&<Review key={JSON.stringify(decisions)} report={report} active={active} decisions={decisions} decide={decide}/>}
            {!linked&&doc.type==='invoice'&&!doc.warnings.length&&<LineEditor key={doc.id+report.auditedAt} doc={doc} busy={busy} save={run}/>}
          </FindingPanel>
        </>}
      </aside>
    </main>
    </>}
  </>
}
