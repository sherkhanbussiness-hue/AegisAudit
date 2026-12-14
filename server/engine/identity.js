export const vendorKey=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
export const rowProof=(doc,n,snippet)=>({doc,startLine:n,endLine:n,snippet})
