import React from 'react'
import {rupees} from '../../../server/engine/money.js'
export default function RiskBlock({summary:s}){
  return <div className="risk"><strong>{rupees(s.amountAtRisk)}</strong>at risk across {s.findings} findings.</div>
}
