import React from 'react'
import {rupees} from '../../../server/engine/money.js'
const names={receiving:'Purchase order and receipt',payment:'Payment reconciliation',arithmetic:'Arithmetic',duplicate:'Duplicate invoices',tax:'Tax rate',price:'Price history',vendor:'Approved vendors',clause:'Contract clauses'}

export function Severity({value,compact=false}){
  const label=value[0].toUpperCase()+value.slice(1)
  return <span title={label} className={'severity '+value}>
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {value==='high'?<><circle cx="10" cy="10" r="9" fill="var(--pen)"/><path d="M10 5v6m0 2v2" stroke="white" strokeWidth="2"/></>:
      value==='medium'?<><path d="M10 1L20 18H0Z" fill="var(--amber)"/><path d="M10 7v5m0 1v2" stroke="currentColor" strokeWidth="2"/></>:
      <path d="M3 10h14" stroke="currentColor" strokeWidth="2"/>}
    </svg>{!compact&&label}
  </span>
}

function DuplicatePair({documents,groups}){
  const pair=[...groups.keys()].map(name=>documents.find(d=>d.source.doc===name)).reverse()
  if(pair.length!==2||pair.some(d=>!d))return null
  return <div className="pair">{pair.map((d,i)=>
    <div key={d.id}><small>{i?'Current bill':'Earlier bill'}</small>
      <b>{d.id}</b><span>{d.date}</span><b>{rupees(d.total)}</b></div>)}</div>
}

export default function FindingPanel({documents,active:f,findings,select,close,children,decisions,doc,open}) {
  const groups=new Map()
  for(const e of f?.evidence||[]) groups.set(e.doc,[...(groups.get(e.doc)||[]),e])
  return <section className="panel">
    <button className="close" onClick={close}>Close</button>
    {doc.warnings.length?<p role="alert">Line {doc.warnings[0].line}. {doc.warnings[0].message}</p>:!f?<h2>No findings on this document.</h2>:<>
      <div className="choices">{findings.map(a=>
        <button data-choice={decisions[a.id]} title={decisions[a.id]==='dispute'?'Disputed':decisions[a.id]==='fine'?"It's fine":a.title} key={a.id} aria-pressed={a===f} onClick={()=>select(a)}>{a.title}</button>)}</div>
      <div className="impact"><Severity value={f.severity}/>{f.amountAtRisk!==null&&<b>{rupees(f.amountAtRisk)}{f.direction&&<small> {f.direction} policy</small>}</b>}</div>
      {f.rule==='duplicate'&&<DuplicatePair documents={documents} groups={groups}/>}
      <h3>Where this was found</h3>
      {[...groups].map(([name,rows])=><div className="citation" key={name}>
        {documents.some(d=>d.source.doc===name&&d!==doc)?
          <button className="sourceLink" onClick={()=>open(documents.find(d=>d.source.doc===name).id)}>{name} line {rows[0].startLine}</button>:
          <div>{name} line {rows[0].startLine}</div>}
        <pre>{rows[0].snippet}</pre>
        {rows.slice(1).map(r=><div key={r.startLine}>Line {r.startLine} &nbsp; {r.snippet}</div>)}
      </div>)}
      <h3>Rule that fired</h3><p><b>{names[f.rule]}. </b>{f.reason}</p>
      <h3>Suggested action</h3><p>{f.action}</p>
    </>}
    {children}
    {doc.coverage?.length>0&&<details><summary>Check limits ({doc.coverage.length})</summary>
      {doc.coverage.map((note,i)=><p key={i}>{note}</p>)}</details>}
  </section>
}
