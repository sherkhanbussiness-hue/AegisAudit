import React from 'react'
import {rupees} from '../../../server/engine/money.js'
export default function FindingPanel({active:f,findings,select}) {
  if(!f) return <section>No findings on this document.</section>
  return <section>
    {findings.map(a=><button key={a.id} aria-pressed={a===f} onClick={()=>select(a)}>{a.title}</button>)}
    <h2>{f.amountAtRisk!==null && rupees(f.amountAtRisk)}</h2>
    <h3>Where this was found</h3>
    {f.evidence.map(e=><div key={e.doc+e.startLine}>{e.doc} line {e.startLine}<pre>{e.snippet}</pre></div>)}
    <h3>Rule that fired</h3><p>{f.rule} — {f.reason}</p>
    <h3>Suggested action</h3><p>{f.action}</p>
  </section>
}
