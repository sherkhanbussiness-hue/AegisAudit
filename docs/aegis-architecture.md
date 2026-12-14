# Architecture

**Current web build.** Vite serves the client from `client/dist` in production. The local server and the five Node function entry points in `api/` share `server/app.js`. GET /api/health returns a service status. POST /api/audit also accepts a JSON object with a single `files` key containing one to eight fictional text strings. The parser validates the batch before scoring it. A failed import never falls back to a saved report. The tax check also reconciles printed tax with line rates. The offline build uses the same validation and checks. The review screen exports decisions and source lines as CSV.

**Original scope.** The table and tree below describe the original target. The short build window cut PDF upload and P2. No /api/extract route ships. Development uses Vite middleware inside Express and the design's system font fallbacks. GET /api/samples/:id provides the unaudited preview. POST /api/audit accepts validated, source-backed documents and editable line values. Duplicate numbers receive distinct internal IDs. All seven named invoices and CON-77 are included. The actual month-end summary is eight documents, nine findings, two clean documents and 3,324,400 paisa.

A single-package monolith. An Express server runs the audit engine. A React client renders the report. No database, no auth, no cloud, no AI service.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Runtime | Node.js 20+ | One language across server, engine, and client. |
| Server | Express | Smallest thing that serves a JSON API and the built client. |
| PDF text (P1) | `pdf-parse` (verify license with `npm view`) | Text-based PDFs only. Scanned PDFs are P2. |
| OCR (P2) | `tesseract.js` (Apache-2.0) | Optional, never on the demo path. |
| Client | React + Vite | Fast dev loop, one command. |
| Styling | Plain CSS with custom properties | Full control over the design system. No UI kit, no Tailwind defaults. |
| Fonts | `@fontsource` packages, self-hosted | Works offline on demo day. |
| Tests | Node's built-in `node --test` | Zero extra dependencies. |
| Dev runner | `concurrently` | Starts server and client together. |

No AI service and no AWS service is required.

## Folder tree

```
aegisaudit/
  AGENTS.md  README.md  LICENSE  .env.example  .gitignore  package.json
  docs/
  server/
    index.js                 Express app, /api routes, serves client/dist in production
    data/
      policy.json            approved vendors, tax rates (DEMO VALUES), tolerances
      history.json           past unit prices per vendor and item
    engine/
      audit.js               auditBatch(documents, policy, history) -> Report; also a CLI
      extract.js             document text -> Invoice or Contract, with line positions
      money.js               parse and format integer minor units
      report.js              findings -> summary (money at risk, counts)
      disputeEmail.js        disputed findings -> email text per vendor
      checks/
        arithmetic.js  duplicates.js  tax.js  priceHistory.js  vendor.js  clauses.js
    cache/                   prebuilt reports for the samples (fallback)
  client/
    index.html  vite.config.js
    src/
      main.jsx  App.jsx  api.js
      components/ BatchBar.jsx  DocumentPage.jsx  FindingPanel.jsx  RiskBlock.jsx  LineEditor.jsx
      styles/ tokens.css  app.css
  fixtures/
    month-end/               seven invoices and one contract with known problems
    clean-batch/             three accurate invoices
  test/
    engine.test.js
```

Adding a check means adding one file in `server/engine/checks/` that exports `run(ctx) -> findings[]`, where `ctx` is `{ invoices, contracts, policy, history }`. Register it in the shared list at the top of `core.js`. Say this in the README. It is the contribution path judges look for.

## Money

All amounts are integers in minor units (paisa for PKR). `money.js` parses `"5,400.00"` to `540000` and formats back. Never use floating point for money. Tax is computed as `Math.round(amount * rateBasisPoints / 10000)`, with rates stored as basis points (1800 for 18%).

## Data contracts

**Invoice** (produced by `extract.js`)

```json
{
  "id": "INV-1042",
  "type": "invoice",
  "vendor": "Zenith Office Supplies",
  "date": "2026-11-18",
  "currency": "PKR",
  "lines": [
    { "id": "l1", "description": "A4 paper ream", "qty": 12, "unitPrice": 45000,
      "lineTotal": 580000, "taxBp": 1800, "category": "goods",
      "source": { "doc": "INV-1042.txt", "startLine": 9, "endLine": 9 } }
  ],
  "subtotal": 580000, "taxTotal": 104400, "total": 684400,
  "source": { "doc": "INV-1042.txt", "text": "..." }
}
```

**Contract**

```json
{ "id": "CON-77", "type": "contract", "vendor": "Zenith Office Supplies",
  "source": { "doc": "CON-77.txt", "text": "..." } }
```

**Finding**

```json
{
  "id": "f3",
  "rule": "arithmetic",
  "severity": "high",
  "docId": "INV-1042",
  "title": "Line total does not match quantity times price",
  "reason": "12 x 450.00 = 5,400.00 but the invoice charges 5,800.00.",
  "amountAtRisk": 40000,
  "evidence": [
    { "doc": "INV-1042.txt", "startLine": 9, "endLine": 9, "snippet": "A4 paper ream  12  450.00  5,800.00" }
  ],
  "action": "Ask the vendor to correct the line total to 5,400.00."
}
```

`rule` is one of `arithmetic`, `duplicate`, `tax`, `price`, `vendor`, `clause`. `severity` is `high`, `medium`, or `low`. `amountAtRisk` is an integer, or `null` for findings with no amount (contract clauses).

**Report**

```json
{
  "batch": "month-end",
  "auditedAt": "2026-12-15T06:00:00.000Z",
  "documents": [],
  "findings": [],
  "summary": { "documents": 8, "findings": 9, "amountAtRisk": 3324400, "cleanDocuments": 2 }
}
```

Reviewer decisions (`dispute` or `fine`) live in client state only. They are never stored.

## Checks

| Check | What it reads | Verification | Result |
|---|---|---|---|
| arithmetic | Each invoice line and the totals | `qty * unitPrice` equals `lineTotal`; lines sum to `subtotal`; subtotal plus tax equals `total` | A finding per mismatch. `amountAtRisk` is the overcharge. |
| duplicates | All invoices in the batch | Same invoice number, or same vendor and same total within 7 days | A finding on the later document. `amountAtRisk` is its total. |
| tax | Each line's tax rate and category | Compare `taxBp` with `policy.taxRates[category]` | A finding when different. `amountAtRisk` is the tax difference. |
| price | Each line's unit price | Compare with the latest price in `history.json` for that vendor and item; flag if above `policy.priceJumpPercent` | A finding with the excess times quantity. No history means no finding. |
| vendor | Invoice vendor name | Must appear in `policy.approvedVendors` (case-insensitive, trimmed) | A finding with the full invoice total at risk. |
| clauses | Contract text | Phrase rules: auto-renewal, long notice period (over 60 days), early-termination penalty, unilateral price change, exclusivity, uncapped liability | A finding per clause with the matching lines. `amountAtRisk` is `null`. |

Keep each check under about 80 lines. Heuristics are fine. State the limits in the README: "AegisAudit checks what rules can prove. It does not judge intent, and it does not replace an accountant."

## Extraction

`extract.js` reads plain text in the layout used by the bundled fixtures: labelled header lines (`Vendor:`, `Invoice no:`, `Date:`), then a line-items table with columns for description, quantity, unit price, and line total, followed by subtotal, tax, and total lines. It records the line number of every extracted value so findings can cite and highlight lines. Text that does not match produces an extraction warning shown in the UI, never silent wrong values. Extracted line items are editable in the client; editing re-runs the audit.

## Scoring and summary

There is no abstract score. The summary reports `amountAtRisk` (sum of non-null `amountAtRisk`), the number of findings, and how many documents are clean. With zero findings the UI says "No problems found in this batch."

## API

| Route | Body | Returns |
|---|---|---|
| `GET /api/samples` | none | `[{ "id": "month-end", "label": "Month-end batch" }, ...]` |
| `POST /api/audit` | `{ "source": "sample:month-end" }` | `Report` |
| `POST /api/audit` | `{ "documents": [Invoice or Contract, ...] }` | `Report` (used after the reviewer edits line items) |
| `POST /api/extract` (P1) | raw `application/pdf` body, 5 MB limit | `{ "text": "..." }` |
| `GET /api/cache/:id` | none | Saved `Report` for a sample |

Errors return `{ "error": "plain-language message" }` with a 400 or 504 status.

**Security rules, even for a hackathon:**
- Never accept filesystem paths over HTTP. Only sample ids and document objects.
- PDF upload: check the body starts with `%PDF`, enforce the size limit, never write it to disk, never execute anything from it.
- Validate every posted document object (types, finite numbers, string lengths) before the engine sees it.
- A local folder can be audited only through the CLI: `node server/engine/audit.js <folder>`.

## Fallback and caching

- `npm run cache` runs the engine on both samples and writes `server/cache/<id>.json`.
- The client gives each audit 5 seconds. On timeout or failure it loads `/api/cache/<id>` and shows a plain notice: "Showing a saved report. The live audit took longer than 5 seconds."
- The fallback must never be silent. Judges should know what they are looking at.

## Fixtures

`fixtures/month-end/` contains seven invoices and one contract. All vendors are fictional. All reference numbers look like `DEMO-0001`. Each planted problem must be detected exactly once:

1. **arithmetic:** `INV-1042` (Zenith Office Supplies) charges 5,800.00 for 12 x 450.00.
2. **duplicate:** `INV-1043` repeats `INV-1038`: same vendor, same total, three days apart.
3. **tax:** `INV-2210` (Karim Logistics) applies 5% tax to a service line the policy taxes at 18%.
4. **price:** `INV-3307` (Delta Printworks) charges 620.00 for a ream that history says was 480.00 (a 29% jump, threshold is 15%).
5. **vendor:** `INV-4410` is from Nova Digital Traders, which is not on the approved list.
6. **clause:** `CON-77` has auto-renewal for 12 months, a 90-day notice period, a 25% early-termination penalty, and a vendor right to change prices on 7 days' notice. This yields clause findings for each.

The remaining invoice (`INV-5001`) is accurate and must produce no findings. `fixtures/clean-batch/` contains three accurate invoices and must produce zero findings.

`server/data/policy.json` carries a top-level `"note": "Tax rates are demo values. Verify against official rates before real use."`.

## Targeted tests (`node --test`)

Write only these. Each takes minutes.

1. `extract` returns correct values and line numbers for `INV-1042`, and a warning for text it cannot parse.
2. `money`: `"5,400.00"` round-trips to `540000` and back.
3. arithmetic: the planted mismatch is flagged with `amountAtRisk` of 40000; a correct line is not.
4. duplicates: `INV-1043` is flagged against `INV-1038`; non-duplicates are not.
5. tax, price, vendor: each planted problem is flagged once; the clean invoice is not.
6. clauses: all four planted clauses in `CON-77` are found with correct line numbers.
7. Batch results: `month-end` yields the six expected rules and `clean-batch` yields zero findings.

The manual click-through in `docs/aegis-demo.md` is the main test.
