import fs from 'node:fs'
import {auditFolder} from './engine/audit.js'

fs.mkdirSync('server/cache',{recursive:true})
for (const batch of ['month-end','clean-batch']) {
  const report=auditFolder('fixtures/'+batch)
  fs.writeFileSync('server/cache/'+batch+'.json',JSON.stringify(report,null,2)+'\n')
  console.log(batch,report.summary)
}
