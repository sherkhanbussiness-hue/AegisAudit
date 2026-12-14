import React,{useState,useEffect} from 'react'
import {rupees} from '../../../server/engine/money.js'

export default function RiskBlock({amount,count,stagger,priced,accepted,overlap}) {
  const [progress,setProgress]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches?1000:0)
  useEffect(()=>{
    if(progress===1000) return
    let frame
    const start=performance.now()+320+stagger
    function tick(now){
      const elapsed=Math.max(0,now-start)
      setProgress(Math.min(1000,Math.round(elapsed*1000/700)))
      if(elapsed<700) frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[])
  const display=progress===1000 ? amount : Number(BigInt(amount)*BigInt(progress)/100000n)*100
  const digits=rupees(amount).length-3
  return <div className="risk" aria-label={rupees(amount)+' flagged for review'}>
    <strong style={{'--digits':Math.max(digits,6)}}><small>Rs</small>{rupees(display).slice(3)}</strong>
    <div className="riskLine">Flagged for review</div>
    <div className="breakdown">
      <span>{priced} priced</span><span>{count-priced} unpriced</span><span>{accepted} accepted</span>
    </div>
    {overlap&&<p className="caution">Multiple checks cover the same bill. Amounts can overlap.</p>}
  </div>
}
