import React,{useState} from 'react'
import {parseMoney,formatMoney} from '../../../server/engine/money.js'

export default function LineEditor({doc,save,busy}){
  const [error,setError]=useState('')
  function submit(event){
    event.preventDefault()
    const data=new FormData(event.currentTarget)
    try {
      const lines=doc.lines.map(l=>{
        const read=k=>data.get(l.id+k).trim()
        const qty=Number(read('qty')), taxBp=parseMoney(read('rate'))
        const unitPrice=parseMoney(read('price')),lineTotal=parseMoney(read('total'))
        if(!/^[1-9]\d{0,4}$/.test(read('qty')) || taxBp>10000 || unitPrice*qty>99999999999)
          throw Error('Check quantity, unit price and tax rate.')
        return {...l,qty,taxBp,unitPrice,lineTotal}
      })
      setError(''); save({...doc,lines})
    }catch(e){setError(e.message)}
  }
  return <details><summary>Edit line items</summary>
    <p>Saving rechecks the batch and clears decisions. Printed totals stay unchanged.</p>
    <form onSubmit={submit}>
      {doc.lines.map(l=><table key={l.id}>
        <caption>{l.description}</caption><tbody>
        {[['Quantity','qty',String(l.qty)],['Unit price','price',formatMoney(l.unitPrice)],
          ['Line total','total',formatMoney(l.lineTotal)],['Tax %','rate',formatMoney(l.taxBp)]].map(([text,k,value])=>
          <tr key={k}><th><label htmlFor={l.id+k}>{text}</label></th>
            <td><input id={l.id+k} name={l.id+k} required maxLength="16" defaultValue={value} inputMode="decimal"/></td></tr>)}
        </tbody></table>)}
      {error&&<p role="alert">{error}</p>}
      <button disabled={busy}>Save and recheck</button>
    </form>
  </details>
}
