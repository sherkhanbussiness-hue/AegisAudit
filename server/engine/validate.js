import {extract} from './extract.js'
import {formatMoney} from './money.js'

function requireValid(condition){
  if(!condition) throw Error('Invalid document.')
}
function string(s,max){
  requireValid(typeof s==='string' && s.trim().length && s.length<=max)
}
function integer(n,max=99999999999){
  requireValid(Number.isSafeInteger(n) && n>=0 && n<=max)
}
const editable=['qty','unitPrice','lineTotal','taxBp']
export function readDocuments(input){
  requireValid(Array.isArray(input) && input.length>0 && input.length<=32)
  const names=new Set()
  return input.map(d=>{
    const {doc,text}=d.source
    string(doc,100);string(text,40000)
    requireValid(/^[\w-]+\.txt$/.test(doc) && !names.has(doc))
    names.add(doc)
    requireValid(text.split('\n').every(s=>s.length<=300))
    const original=extract(text,doc)
    string(d.id,80);string(d.vendor,120)
    requireValid(d.id===original.id && d.vendor===original.vendor && d.type===original.type)
    if(d.type==='contract') return original
    requireValid(d.date===original.date && d.currency==='PKR' && d.currency===original.currency)
    for(const k of ['subtotal','taxTotal','total']){
      integer(d[k]);requireValid(d[k]===original[k])
    }
    requireValid(Array.isArray(d.lines) && d.lines.length===original.lines.length && d.lines.length<=100)
    const rows=original.source.text.split('\n')
    let edited=false
    d.lines.forEach((l,i)=>{
      const src=original.lines[i]
      requireValid(l.id===src.id && l.description===src.description && l.category===src.category)
      requireValid(l.source.doc===doc && l.source.startLine===src.source.startLine && l.source.endLine===src.source.endLine)
      integer(l.qty,99999);integer(l.unitPrice);integer(l.lineTotal);integer(l.taxBp,10000)
      requireValid(l.qty>0 && l.qty*l.unitPrice<=99999999999)
      if(!editable.some(k=>l[k]!==src[k])) return
      requireValid(!original.warnings.length)
      edited=true
      rows[src.source.startLine-1]=[src.description.padEnd(20),String(l.qty).padStart(3),
        formatMoney(l.unitPrice).padStart(9),formatMoney(l.lineTotal).padStart(10),
        (formatMoney(l.taxBp).replace(/\.00$/,'')+'%').padStart(4),src.category].join('  ')
    })
    return edited ? extract(rows.join('\n'),doc) : original
  })
}
