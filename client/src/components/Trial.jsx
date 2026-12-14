import React,{useEffect,useRef,useState} from 'react'
import {readTextBatch} from '../../../server/engine/validate.js'

const example=`Invoice no: INV-8001
Vendor: Zenith Office Supplies
Date: 2026-11-14
Reference: DEMO-8001
Currency: PKR

Description           Qty       Unit        Line   Tax  Category
----------------------------------------------------------------
Archive box             2     600.00     1400.00   18%  goods

Subtotal: 1400.00
Tax: 252.00
Total: 1652.00`

export default function Trial({original,submit,close,busy,offline}){
  const dialog=useRef(null)
  const [texts,setTexts]=useState(original??[example])
  const [index,setIndex]=useState(0)
  const [error,setError]=useState('')
  const [reading,setReading]=useState(false)
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  async function load(event){
    const files=[...event.target.files]
    event.target.value=''
    if(!files.length)return
    if(files.length>8 || files.some(f=>!f.name.toLowerCase().endsWith('.txt')||f.size>18000)){
      setError('Choose up to eight small .txt files in the sample format.')
      return
    }
    setReading(true)
    try{
      const data=await Promise.all(files.map(f=>f.text()))
      if(data.some(s=>s.length>6000))throw Error()
      setTexts(data);setIndex(0);setError('')
    } catch {setError('Use UTF-8 text files up to 6,000 characters each.')}
    finally{setReading(false)}
  }
  async function run(){
    for(const [i,s] of texts.entries()){
      try {readTextBatch([s])} catch (e){
        const line=e.details?.line
        setIndex(i)
        setError('Check document '+(i+1)+(line?', line '+line:'')+'. Follow the sample headings, PKR amounts and dates. Use up to 64 lines of 300 characters each.')
        return
      }
    }
    setError('')
    if(!await submit(texts))setError('The audit failed. Check your connection and try again. Your previous review is unchanged.')
  }
  return <dialog ref={dialog} className="trial" aria-labelledby="trialTitle"
    onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <h2 id="trialTitle">Try a test invoice</h2>
    <p>Change a number in this example, or open up to eight .txt invoices and contracts in the same format. Use UTF-8 and up to 6,000 characters per file, 64 lines and 300 characters per line.</p>
    <p className="privacy"><b>Fictional data only.</b> {offline?'This copy runs in your browser.':'Running the audit sends the text to the audit server.'} A new audit clears previous decisions.</p>
    <fieldset disabled={busy||reading}>
      <div className="trialActions">
        <label className="fileButton">Open .txt files<input type="file" accept=".txt" multiple onChange={load}/></label>
        <button onClick={()=>{setTexts([example]);setIndex(0);setError('')}}>Reset example</button>
        {texts.length>1&&<select aria-label="Document to edit" value={index} onChange={e=>setIndex(Number(e.target.value))}>
          {texts.map((s,i)=><option key={i} value={i}>Document {i+1}</option>)}
        </select>}
      </div>
      <textarea aria-label="Test document" value={texts[index]} maxLength={6000} spellCheck="false" wrap="off"
        onChange={e=>{setError('');setTexts(texts.map((s,i)=>i===index?e.target.value:s))}}/>
    </fieldset>
    {error&&<p role="alert">{error}</p>}
    <div className="trialActions">
      <button onClick={close} disabled={busy}>Cancel</button>
      <button className="primary" onClick={run} disabled={busy||reading}>{busy?'Checking...':'Audit test batch'}</button>
    </div>
  </dialog>
}
