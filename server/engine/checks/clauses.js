import {cite} from '../extract.js'

const rules=[
  [/\b(?:renews? automatically|automatically renews?|auto[- ]renewal)\b/i,
    'Automatic renewal','Check the renewal date and how to opt out.'],
  [/\b(\d{1,4})\s+days[’']?\s+(?:written\s+)?notice\b/i,
    'Long notice period','Check whether you can give notice in time.'],
  [/\bearly[- ]termination\b.{0,40}\b(?:penalty|fee)\b/i,
    'Early termination penalty','Confirm the cost of ending the agreement early.'],
  [/\b(?:vendor|supplier) (?:may|can) (?:change|raise|increase) prices?\b/i,
    'Vendor price changes','Request written approval before price changes.'],
  [/\b(?:exclusive supplier|exclusivity is required|must buy exclusively)\b/i,
    'Exclusivity','Check whether other suppliers are allowed.'],
  [/\b(?:uncapped|unlimited) liability\b/i,
    'Uncapped liability','Request a limit on liability.']
]
const conditional=/\b(no|not|never|without|unless|except|waived|if)\b/i
export function skippedClause(line){
  return conditional.test(line) && rules.some(([pattern])=>pattern.test(line))
}
export function run({contracts}) {
  const findings=[]
  for (const d of contracts) d.source.text.split('\n').forEach((line,i)=>{
    if (conditional.test(line)) return
    for (const [pattern,title,action] of rules) {
      const match=line.match(pattern)
      if (!match || (match[1] && Number(match[1])<=60)) continue
      findings.push({rule:'clause',severity:'medium',docId:d.id,title,action,
        reason:match[1] ? match[1]+' days exceeds the 60-day notice limit.' :
          'The text matches the contract review phrase “'+match[0]+'”.',
        amountAtRisk:null,evidence:[cite(d,i+1)]})
    }
  })
  return findings
}
