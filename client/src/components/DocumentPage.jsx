import React from 'react'
import {formatMoney,rupees} from '../../../server/engine/money.js'

function Row({text,doc,n}){
  const key=Object.keys(doc.positions).find(k=>doc.positions[k]===n)
  if(key==='vendor') return <strong className="vendor">{doc.vendor}</strong>
  if(key==='id') return <b>{text}</b>
  if(['subtotal','taxTotal','total'].includes(key) && doc[key]!=null)
    return <span className={'sum '+key}><span>{text.split(':')[0]}</span>{formatMoney(doc[key])}</span>
  if(/^Description\s/.test(text)) return <b>{text}</b>
  if(/^-+$/.test(text)) return <span className="rule"/>
  return text
}
export default function DocumentPage({doc,findings,select,active,animate,links}) {
  return <article aria-label={doc.id}>
    {links?.length>0&&<div className="links">{links.map((l,i)=>
      <div className="match" key={i}>
        <b>{l.kind} / {l.id}</b><span data-state={l.status}>{l.status==='unchecked'?'Needs evidence':l.status}</span>
        <p>{l.message}</p>
        <details><summary>View records</summary>
          {l.evidence.map((e,j)=><p key={j}>{e.doc} line {e.startLine} — {e.snippet}</p>)}
        </details>
      </div>)}</div>}
    <div className="page">
    {doc.source.text.split('\n').map((text,i)=>{
      const idx=active?.evidence[0].startLine===i+1 && findings.includes(active)
        ? findings.indexOf(active) : findings.findIndex(x=>x.evidence[0].startLine===i+1)
      const f=findings[idx], Tag=f?'button':'div'
      const numbers=f?.calculation
      const same=findings.filter(a=>a.evidence[0].startLine===i+1)
      return <React.Fragment key={i}><Tag className="line" aria-pressed={f?active===f:undefined}
        aria-label={f?'Line '+(i+1)+', '+f.title:undefined} onClick={f?()=>select(f):undefined}>
        <small>{i+1}</small><span className="content"><Row doc={doc} text={text} n={i+1}/>
        {f&&<svg viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"
          style={{transform:'rotate('+(i%2?1:-1)+'deg)'}}>
          <ellipse className={animate?'draw':''} style={{animationDelay:idx*100+'ms'}}
            cx="300" cy="20" rx="296" ry="19" pathLength="1"/></svg>}</span></Tag>
      {numbers&&<div className="calculation">
        <span>Expected <b>{rupees(numbers.expected)}</b></span>
        <span>Printed <b>{rupees(numbers.printed)}</b></span>
        <span>{numbers.difference>0?'Over':'Under'} <b>{rupees(Math.abs(numbers.difference))}</b></span>
      </div>}
      {same.length>1&&<div className="lineIssues">{same.map(item=>
        <button key={item.id} aria-pressed={item===active} onClick={()=>select(item)}>{item.title}</button>)}</div>}
      </React.Fragment>
    })}
  </div></article>
}
