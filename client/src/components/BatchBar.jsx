import React from 'react'
export default function BatchBar({batch,change,run,busy}) {
  return <header>
    <strong>AegisAudit</strong>
    <select aria-label="Batch" value={batch} onChange={e=>change(e.target.value)} disabled={busy}>
      <option value="month-end">Month-end batch</option>
      <option value="clean-batch">Clean batch</option>
    </select>
    <button className="run" disabled={busy} onClick={run}>{busy?'Checking…':'Run audit'}</button>
  </header>
}
