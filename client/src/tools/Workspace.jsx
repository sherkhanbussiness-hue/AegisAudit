import React,{useState} from 'react'
import {defaults,makeRecord,tools,updateQueue} from '../../../server/engine/records.js'

const paths={
  review:'M4 3h12v8M4 3v18h9M7 7h6M7 11h3M20 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 19l3 3',
  invoice:'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6M9 12h6M9 16h3',
  service:'M4 5h16v15H4ZM4 10h16M8 3v4M16 3v4M9 15h6',
  order:'M3 7l9-4 9 4v10l-9 4-9-4ZM3 7l9 4 9-4M12 11v10M8 5l9 4',
  ledger:'M3 5h18v14H3ZM3 9h18M6 15h4',
  queue:'M3 14l3-10h12l3 10v6H3ZM3 14h5l2 3h4l2-3h5'
}
export function Icon({name}){
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

function Field({label,value,set,type='text',...props}){
  return <label className="field">{label}<input type={type} value={value} maxLength={100}
    onChange={e=>set(e.target.value)} {...props}/></label>
}

function Entries({v,change,order}){
  const key=order?'receipts':'payments',rows=v[key],title=order?'receipt':'payment'
  function add(){
    let i=1
    const prefix=order?'RCV-':'TX-'
    while(rows.some(row=>row.id===prefix+i))i++
    const date=rows.at(-1)?.date??v.date??'2026-12-07'
    const entry=order?{received:'2',rejected:'0'}:{amount:'500.00',status:'settled'}
    change(key,[...rows,{id:prefix+i,date,...entry}])
  }
  return <>
    <h2>{order?'Delivery receipts':'Payment entries'}</h2>
    <p>{order?'Only accepted units count toward delivery.':'Only settled entries count. Mark a reversed entry on its original row.'}</p>
    {rows.map((r,i)=>{
      const patch=(name,value)=>change(key,rows.map((x,n)=>i===n?{...x,[name]:value}:x))
      const field=(name,label,type='text')=><Field label={label} value={r[name]} type={type} set={value=>patch(name,value)}/>
      return <div className="subrow" key={i}>
        {field('id',order?'Receipt ID':'Payment ID')}{field('date','Date','date')}
        {order?<>{field('received','Received')}{field('rejected','Rejected')}</>:
          <>{field('amount','Amount (Rs)')}
            <label className="field">Status<select value={r.status} onChange={e=>patch('status',e.target.value)}>
              {['settled','pending','failed','reversed'].map(s=><option value={s} key={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}
            </select></label></>}
        <button type="button" aria-label={'Remove '+title+' '+(i+1)} onClick={()=>change(key,rows.filter((_,n)=>n!==i))}>×</button>
      </div>
    })}
    <button type="button" disabled={rows.length>=(order?24:48)} onClick={add}>Add {title}</button>
  </>
}

function FormFields({kind,v,change,queue,connect}){
  const service=kind==='service',ledger=kind==='ledger',order=kind==='order'
  const bills=queue.filter(r=>r.texts&&(!order||r.kind==='invoice'))
  const field=(name,label,type='text')=><Field label={label} value={v[name]} type={type} set={value=>change(name,value)}/>
  const toggle=(name,text)=><label className="toggle"><input type="checkbox" checked={v[name]} onChange={e=>change(name,e.target.checked)}/>{text}</label>
  return <>
    {(order||ledger)&&bills.length>0&&<label className="field prefill">Copy matching details from
      <select value="" onChange={e=>{if(e.target.value)connect(bills[Number(e.target.value)].values)}}>
        <option value="">Choose a queued invoice</option>
        {bills.map((b,i)=><option key={b.key} value={i}>{b.values.id} / {b.values.vendor}</option>)}
      </select></label>}
    <div className="formGrid">
      {field('vendor','Vendor')}{field('id',order?'Order ID':ledger?'Invoice reference':'Invoice number')}
      {!ledger&&field('date',order?'Order date':'Invoice date','date')}
      {!order&&!ledger&&field('reference',service?'Plan reference':'Order reference')}
      {service&&<>{field('period','Billing month','month')}{field('contract','Agreement number')}</>}
      {!service&&!ledger&&<>{field('sku','Item code')}{field('unit','Unit')}</>}
    </div>
    {!ledger&&<>
      <h2>{order?'Purchase terms':service?'Monthly charge':'Line item'}</h2>
      {!order&&field('item',service?'Service description':'Description')}
      <div className="formGrid amounts">
        {field('quantity',order?'Units ordered':'Quantity')}{field('price','Unit price (Rs)')}
        {!order&&field('rate','Tax (%)')}
      </div>
    </>}
    {kind==='invoice'&&<div className="simulation">
      {toggle('override','Simulate a different printed line total')}
      {v.override&&field('printed','Printed line total (Rs)')}
    </div>}
    {service&&<><h2>Agreement terms</h2>
      <div className="formGrid">{field('notice','Notice (days)')}{toggle('renew','Renew automatically')}</div></>}
    {(order||ledger)&&<Entries v={v} change={change} order={order}/>}
  </>
}

function save(filename,content){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
  a.download=filename
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function output(r){
  if(r.texts)return r.texts.map((text,i)=>({label:i?'Agreement':'Invoice',filename:(i?r.values.contract:r.values.id)+'.txt',text}))
  return [{label:r.order?'Order':'Ledger',filename:r.kind+'-'+r.values.id+'.json',text:JSON.stringify(r.order||r.payments,null,2)}]
}
function Preview({record,error}){
  return <div className="preview">
    <h2>Record preview</h2>
    {error?<p role="alert" className="problem">{error}</p>:<>
      <dl>{record.metrics.map(([k,n])=><div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>
      {output(record).map(({label,filename,text})=><div key={label}>
        <div className="previewTitle"><b>{label}</b><button onClick={()=>save(filename,text)}>Download {filename.endsWith('.txt')?'TXT':'JSON'}</button></div>
        <pre tabIndex="0">{text}</pre>
      </div>)}
    </>}
  </div>
}

function Queue({queue,setQueue,start,edit,go,offline,busy,example}){
  const selected=queue.filter(r=>r.enabled)
  const n=selected.flatMap(r=>r.texts??[]).length
  return <main className="desk">
    <div className="workspaceTitle"><div><h1>Audit queue</h1><p>Select the records to compare in a single audit.</p></div>
      <button className="run" disabled={busy||!n} onClick={()=>start(queue)}>{busy?'Checking...':'Audit selected'}</button>
    </div>
    <div className="queueSheet">
      {!queue.length?<><h2>No records yet</h2><p>Start with a supplier invoice or load four linked sample records.</p>
        <div className="formActions"><button onClick={()=>go('invoice')}>Create invoice</button><button disabled={busy} onClick={example}>Run linked example</button></div></>:
        <>
        <p className="summaryLine">{n} of 8 text documents selected &nbsp; / &nbsp; {selected.filter(r=>r.order).length} orders &nbsp; / &nbsp; {selected.flatMap(r=>r.payments??[]).length} payment entries</p>
        {queue.map(r=><div className="queueRow" key={r.key}>
          <label className="toggle"><input type="checkbox" checked={r.enabled} disabled={busy}
            onChange={()=>setQueue(queue.map(x=>x===r?{...r,enabled:!r.enabled}:x))}/>
            <Icon name={r.kind}/><span>{tools.find(t=>t.key===r.kind).name}<small>Revision {r.revision}</small></span></label>
          <span><b>{r.values.id}</b><small>{r.values.vendor}</small></span>
          <span>{r.metrics.at(-1)[1]}<small>{r.metrics.at(-1)[0]}</small></span>
          <div className="formActions">
            <button disabled={busy} onClick={()=>edit(r)}>Edit</button>
            <button disabled={busy} onClick={()=>setQueue(queue.filter(x=>x!==r))}>Remove</button>
          </div>
          <details><summary>Preview sources</summary>
            {output(r).map(o=><pre key={o.label}>{o.text}</pre>)}
            {r.previous&&<><b>Previous revision</b>{output(makeRecord(r.kind,r.previous)).map(o=><pre key={o.label}>{o.text}</pre>)}</>}
          </details>
        </div>)}
        {!n&&<p role="status">Add an invoice or service bill to check these records against.</p>}
        </>}
    </div>
    <p className="privacy">Fictional data only. {offline?'Checks run locally.':'The selected records go to the audit API when you run the audit.'} Refreshing clears this queue.</p>
  </main>
}

export default function Workspace({page,go,queue,setQueue,start,example,offline,busy,error:auditError}){
  const [drafts,setDrafts]=useState({})
  const [editing,setEditing]=useState({})
  const [error,setError]=useState('')
  const navigate=p=>{setError('');go(p)}
  const edit=r=>{
    setDrafts({...drafts,[r.kind]:r.values})
    setEditing({...editing,[r.kind]:r.key})
    navigate(r.kind)
  }
  const def=tools.find(t=>t.key===page)
  let record,problem
  const v=drafts[page]??queue.find(r=>r.kind===page)?.values??defaults()[page]
  if(def)try{record=makeRecord(page,v)}catch(e){problem=e.message}
  const change=(k,n)=>{setDrafts({...drafts,[page]:{...v,[k]:n}});setError('')}
  const connect=b=>{
    const match=page==='ledger'?{id:b.id,vendor:b.vendor}:
      {id:b.reference,vendor:b.vendor,sku:b.sku,unit:b.unit,quantity:b.quantity,price:b.price}
    setDrafts({...drafts,[page]:{...v,...match}})
  }
  const prior=record&&queue.find(r=>r.key===(editing[page]||record.key))
  const canCopy=prior&&prior.key!==record.key&&!queue.some(r=>r.key===record.key)
  function stage(audit,copy=false){
    try{
      const next=updateQueue(queue,record,copy?null:prior?.key)
      setQueue(next)
      setEditing({...editing,[page]:record.key})
      setError('')
      if(audit)start(next)
      else navigate('queue')
    }catch(e){setError(e.message)}
  }
  const tabs=[{key:'review',name:'Audit desk'},...tools,{key:'queue',name:'Queue'}]
  return <>
    <div className="mast">
      <strong>AegisAudit</strong>
      <div className="workTabs" role="navigation" aria-label="Workspaces">
        {tabs.map(({key,name})=><button key={key} aria-current={key===page?'page':undefined}
          disabled={busy} onClick={()=>navigate(key)}><Icon name={key}/>{name}{key==='queue'&&<span>{queue.length}</span>}</button>)}
      </div>
      <small className="mode">{offline?'Offline demo':'Demo data only'}</small>
    </div>
    {page!=='review'&&auditError&&<p role="alert" className="notice">{auditError}</p>}
    {def&&<main className="desk">
      <div className="workspaceTitle"><div><h1>{def.name}</h1><p>{def.summary}</p></div>
        <button disabled={busy} onClick={()=>{
          setDrafts({...drafts,[page]:defaults()[page]});setEditing({...editing,[page]:null});setError('')
        }}>Reset example</button></div>
      <div className="workGrid">
        <div className="editor">
          <fieldset disabled={busy}><FormFields kind={page} v={v} change={change} connect={connect} queue={queue}/></fieldset>
          {error&&<p className="problem" role="alert">{error}</p>}
          <div className="formActions">
            <button disabled={busy||!record} className="solid" onClick={()=>stage(false)}>{prior?'Update queue':'Add to queue'}</button>
            {canCopy&&<button disabled={busy} onClick={()=>stage(false,true)}>Save as new</button>}
            {(record?.texts||queue.some(r=>r.texts&&r.enabled))&&<button className="run" disabled={busy||!record}
              onClick={()=>stage(true)}>{busy?'Checking...':'Send and audit'}</button>}
          </div>
          <p className="privacy">{prior?'Updating replaces '+prior.values.id+' in the queue. ':''}
            Fictional records only. {offline?'This copy runs locally.':'An audit sends the selected records to the server.'} Rates are demo values.</p>
        </div>
        <Preview record={record} error={problem}/>
      </div>
    </main>}
    {page==='queue'&&<Queue {...{queue,setQueue,start,edit,go:navigate,offline,busy,example}}/>}
  </>
}
