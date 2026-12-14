import React from 'react'
import {formatMoney} from '../../../server/engine/money.js'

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
export default function DocumentPage({doc,findings,select,active,animate}) {
  return <article aria-label={doc.id}><div className="page">
    {doc.source.text.split('\n').map((text,i)=>{
      const idx=active?.evidence[0].startLine===i+1 && findings.includes(active)
        ? findings.indexOf(active) : findings.findIndex(x=>x.evidence[0].startLine===i+1)
      const f=findings[idx], Tag=f?'button':'div'
      return <Tag key={i} className="line" aria-pressed={f?active===f:undefined}
        aria-label={f?'Line '+(i+1)+', '+f.title:undefined} onClick={f?()=>select(f):undefined}>
        <small>{i+1}</small><span className="content"><Row doc={doc} text={text} n={i+1}/>
        {f&&<svg viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"
          style={{transform:'rotate('+(i%2?1:-1)+'deg)'}}>
          <ellipse className={animate?'draw':''} style={{animationDelay:idx*100+'ms'}}
            cx="300" cy="20" rx="296" ry="19" pathLength="1"/></svg>}</span></Tag>
    })}
  </div></article>
}
