export async function audit(source) {
  const r=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source})})
  if (!r.ok) throw Error("Couldn't audit those documents. Check the files and try again, or choose a sample.")
  return r.json()
}
