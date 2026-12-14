import React from 'react'
export default function BatchBar({batch,change,run,busy,trial,report,decisions,next,offline,download}) {
  const reviewed=report?.findings.filter(f=>decisions[f.id]).length
  const count=report?.findings.length
  return <header className="batchBar">
    <select aria-label="Batch" value={batch} onChange={e=>change(e.target.value)} disabled={busy}>
      <option value="month-end">Month-end batch</option>
      <option value="clean-batch">Clean batch</option>
      {batch==='workspace'&&<option value="workspace">Linked records</option>}
      {batch==='import'&&<option value="import">Test batch</option>}
    </select>
    <button className="run" disabled={busy} onClick={run}>{busy?'Checking...':'Run audit'}</button>
    <button className="try" disabled={busy} onClick={trial}>{batch==='import'?'Edit test batch':'Try an invoice'}</button>
    <div className="progress">
      <div role="status">
        <b>{offline?'Offline demo':report?.notice?'Saved report':report?'Server audit':'Sample preview'}</b>
        {count>0&&<span>{reviewed} of {count} reviewed</span>}
      </div>
      {reviewed<count&&<button disabled={busy} onClick={next}>Next open</button>}
      {report&&<button onClick={download} title="Download findings and decisions" disabled={busy}>Export CSV</button>}
    </div>
  </header>
}
