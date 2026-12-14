import {cite} from '../extract.js'

const normalize = name => name.trim().toLowerCase()
export function run({invoices,policy}) {
  const allowed = new Set(policy.approvedVendors.map(normalize))
  return invoices.filter(d=>!allowed.has(normalize(d.vendor))).map(d=>({
    rule:'vendor',severity:'high',docId:d.id,title:'Vendor missing from list',
    reason:d.vendor+' is absent from the approved vendor list in the demo policy.',
    amountAtRisk:d.total,evidence:[cite(d,d.positions.vendor),cite(d,d.positions.total)],
    action:'Confirm vendor approval with the buyer before releasing payment.'}))
}
