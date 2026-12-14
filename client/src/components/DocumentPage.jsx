import React from 'react'
export default function DocumentPage({doc,findings,select}) {
  return <article aria-label={doc.id}><div className="page">
    {doc.source.text.split('\n').map((s,i)=>{
      const f=findings.find(x=>x.evidence[0].startLine===i+1)
      const Tag=f?'button':'div'
      return <Tag key={i} className="line" onClick={f?()=>select(f):undefined}>
        <small>{i+1}</small><span>{s}
        {f&&<svg viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="300" cy="20" rx="296" ry="18" pathLength="1"/></svg>}</span></Tag>
    })}
  </div></article>
}
