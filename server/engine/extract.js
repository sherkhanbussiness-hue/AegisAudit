import {parseMoney} from './money.js'

export const warning = "We couldn't read this line with confidence. Check it before relying on the audit."
export function extract(text, doc) {
  text = text.replace(/\r\n?/g, '\n').trimEnd()
  const rows = text.split('\n'), warnings = [], positions = {}, lines = []
  const warn = n => warnings.push({line:n, message:warning})
  const source = {doc, text}
  const field = (label, key, convert = s => s) => {
    const matches = rows.flatMap((s,i) => s.startsWith(label+':') ? [i] : [])
    const i = matches[0]
    if (matches.length === 1) {
      positions[key] = i+1
      const raw = rows[i].slice(label.length+1).trim()
      try { if (raw) return convert(raw) } catch {}
    }
    warn(i === undefined ? 1 : i+1)
    return null
  }
  const type = rows[0].startsWith('Contract no:') ? 'contract' : 'invoice'
  const id = field(type==='invoice' ? 'Invoice no' : 'Contract no','id')
  const vendor = field('Vendor','vendor')
  const date = field('Date','date')
  if (date && (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date)) warn(positions.date)
  const result = {type, id:id || doc, vendor, date, source, positions, warnings}
  // Optional headers carry the matching keys as visible, citable source lines.
  for(const [label,key] of [['Reference','reference'],['Item code','sku'],['Unit','unit'],['Period','period']]){
    if(rows.some(row=>row.startsWith(label+':')))result[key]=field(label,key)
  }
  if(result.period&&!/^\d{4}-(0[1-9]|1[012])$/.test(result.period))warn(positions.period)
  if (type==='contract') return result
  const currency = field('Currency','currency')
  if (currency && currency!=='PKR') warn(positions.currency)
  const subtotal = field('Subtotal','subtotal',parseMoney)
  const taxTotal = field('Tax','taxTotal',parseMoney)
  const total = field('Total','total',parseMoney)
  const start = rows.findIndex(s=>/^Description\s+Qty\s+Unit\s+Line\s+Tax\s+Category\s*$/.test(s))
  if (start<0 || !(positions.id<start+1 && positions.vendor<start+1 && positions.date<start+1 &&
    positions.currency<start+1 && start+1<positions.subtotal && positions.subtotal<positions.taxTotal &&
    positions.taxTotal<positions.total)) warn(1)
  rows.forEach((s,i)=>{
    if (!s.trim() || (i>=start && i<positions.subtotal-1)) return
    if (!Object.values(positions).includes(i+1) && !/^Reference:\s+\S+/.test(s)) warn(i+1)
  })
  if (start>=0) for (let i=start+1;i<positions.subtotal-1;i++) {
    const raw = rows[i].trim()
    if (!raw || /^-+$/.test(raw)) continue
    const m = /^(.+?)\s+(\d{1,5})\s+([\d,.]+)\s+([\d,.]+)\s+(\d{1,3}(?:\.\d{1,2})?)%\s+([a-z]+)$/.exec(raw)
    try {
      if (!m || !Number(m[2]) || m[1].length>100) throw Error()
      const unitPrice=parseMoney(m[3]), taxBp=parseMoney(m[5])
      if (unitPrice*Number(m[2])>99999999999 || taxBp>10000) throw Error()
      lines.push({id:'l'+(lines.length+1),description:m[1],qty:Number(m[2]),unitPrice,
        lineTotal:parseMoney(m[4]),taxBp,category:m[6],source:{doc,startLine:i+1,endLine:i+1}})
    } catch { warn(i+1) }
  }
  if (!lines.length) warn(Math.max(1,start+1))
  return {...result,currency,subtotal,taxTotal,total,lines}
}

export function cite(d, line) {
  return {doc:d.source.doc,startLine:line,endLine:line,snippet:d.source.text.split('\n')[line-1]}
}
