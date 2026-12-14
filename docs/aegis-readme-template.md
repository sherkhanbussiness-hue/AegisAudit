# AegisAudit

> Every flag comes with proof.

AegisAudit audits a batch of invoices and vendor contracts for money problems. It extracts line items, runs deterministic checks, and shows every finding with its evidence: the document, the line, and the rule that fired. A reviewer disputes or accepts each finding, and the tool drafts a dispute email containing only the disputed items.

Built for AWS x IEEE HACKDAY, 15 December 2026.

## Problem statement

Small businesses, clubs, and NGOs pay invoices and sign contracts without anyone checking them line by line. Duplicate bills, wrong totals, wrong tax, price creep, and hidden contract clauses quietly cost them money.

## Solution

- Extracts invoice lines with the position of every value, and warns when it cannot read a line.
- Runs six independent checks: arithmetic, duplicates, tax rate, price history, approved vendors, and contract clauses.
- Shows each finding with its evidence, the rule that fired, the amount at risk, and a suggested action.
- Lets the reviewer mark each finding Dispute or It's fine. Nothing happens without that choice.
- Drafts a dispute email per vendor with only the disputed items. It never sends anything.
- Deterministic: no AI call and no network.

AegisAudit checks what rules can prove. It does not judge intent and does not replace an accountant. Tax rates in `server/data/policy.json` are demo values and must be verified against official rates before real use.

## Technology stack

Node.js 20+, Express, React, Vite, plain CSS, Node's built-in test runner. {{List pdf-parse or tesseract.js only if actually used.}}

## Architecture

{{Short diagram or paragraph: client, Express API, audit engine, extraction layer, six checks, policy and history data. See docs/aegis-architecture.md.}}

## Setup

```
git clone {{REPO_URL}}
cd aegisaudit
npm install
npm run dev
```

Open the app, choose the Month-end batch, and press **Run audit**.

Run the tests with `npm test`. Audit a local folder with `node server/engine/audit.js <folder>`.

## Demo

{{Screenshots, link to the backup recording, and a pointer to docs/aegis-demo.md.}}

## Add a check

Create one file in `server/engine/checks/` that exports `run(ctx)` and returns an array of findings, then register it at the top of `server/engine/audit.js`. See `docs/aegis-architecture.md` for the finding format.

## Team contributions

| Member | Contribution |
|---|---|
| {{NAME_1}} | {{Engine: money, extraction, checks, tests}} |
| {{NAME_2}} | {{Client: document page, red-pen circles, finding panel, design system}} |
| {{NAME_3}} | {{Fixtures, policy data, cache, dispute email, docs, demo, submission}} |

Written by the team: the extraction layer, all checks, report summary, dispute email drafting, the client, and both sample batches. Third-party: the libraries and fonts listed below.

AI-assisted development: {{Describe honestly which tools were used and for what. If Kiro or AWS were used, say how. Otherwise write "Kiro and AWS: not used".}}

All vendors, invoices, and contracts in `fixtures/` are fictional.

## License

MIT. See `LICENSE`.

## Acknowledgements

- React, Vite, Express, concurrently: MIT licensed.
- Schibsted Grotesk and IBM Plex Mono: SIL Open Font License, via Fontsource.
- {{Add anything else you depend on, with its license.}}
