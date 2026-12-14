# Linked invoice audit

[Open the worked example](https://aegisaudit.vercel.app/?demo=linked) or select **Run linked example** on an empty audit desk. Use the same button in the standalone HTML when offline.

## Inputs and results

All four forms use [one record builder](../server/engine/records.js). Each produces downloadable source material. Add records to a queue, select the ones to audit, then choose **Audit selected**. Receiving and Payments can copy the identifying fields of a queued bill. An order or ledger needs a matching invoice to support a comparison.

| Request | Purpose |
|---|---|
| `GET /api/health` | Read server status |
| `GET /api/v2/reconcile` | Recompute the built-in fictional example. Return the time, summary, findings and match messages. |
| `POST /api/v2/reconcile` | Submit a JSON object with `files` and optional `orders` and `payments`. Receive the full report including original documents, cited evidence and links. |
| `POST /api/audit` | Keep using the existing sample, text import or reviewer edit workflow. |

All API amounts are integer paisa. TXT documents and the form show rupees. One rupee is 100 paisa. Rate fields use basis points in the engine. Only PKR is supported. The audit takes at most 8 text documents, 8 orders with up to 24 receipts each, and 48 payment entries. Use at least one invoice and limit the JSON request to 256 KB. A service bill and agreement occupy two text slots.

## Run a real POST with the supplied fictional data

Start the app from VS Code with `npm.cmd run dev`. In a second PowerShell terminal from the repository root, run the following. This generates the exact example from source, so a field change in the forms can be tested against the same engine.

```powershell
$base = 'http://127.0.0.1:5173'
$batch = node --input-type=module -e "import {exampleQueue,requestFor} from './server/engine/records.js'; console.log(JSON.stringify(requestFor(exampleQueue())))" | ConvertFrom-Json
function Invoke-LinkedAudit {
    $json = $batch | ConvertTo-Json -Depth 10 -Compress
    Invoke-RestMethod -Method Post -Uri "$base/api/v2/reconcile" -ContentType 'application/json' -Body $json
}
$first = Invoke-LinkedAudit
$first.summary
$first.findings | Select-Object docId, title, amountAtRisk, direction
$batch.orders[0].receipts[0].received = 20
(Invoke-LinkedAudit).summary
$batch.payments[2].status = 'reversed'
(Invoke-LinkedAudit).summary
```

The three summaries should show 224000, 128000 and 78000 paisa. The first and last amounts include 78000 paisa **below** the fictional service rate. The total adds individual findings and can include overlapping amounts. It cannot establish a confirmed loss or savings.

## How matching works

- A purchase order includes `id`, `vendor`, `currency`, `date`, `sku`, `unit`, `quantity`, `price` and `receipts`. Each receipt includes `id`, `date`, `received` and `rejected`. Use ISO calendar dates and whole units. A receipt cannot precede the order. Accepted units equal received less rejected.
- The [receiving check](../server/engine/checks/receiving.js) requires a single-line bill, matching vendor, order reference, item and unit, with the order dated on or before the bill. It uses all supplied receipts, including later deliveries. It allocates the smaller of accepted and ordered units once across invoices in invoice date order, breaking ties by input order. A price difference is flagged separately. Missing receipts cause an evidence warning. They do not establish a shortage.
- Each payment entry includes `id`, `date`, `vendor`, `currency`, `invoice`, `amount` and `status`. The [payment check](../server/engine/checks/payments.js) counts only `settled` rows. Mark a reversed transaction on its original row. Pending, failed and reversed entries do not contribute. A partial payment displays an outstanding balance. Multiple matching invoices prevent allocation.
- Vendor names ignore letter case and extra spacing. Reference numbers, SKUs and units use exact matches. IDs for orders and payments must be unique within their collection. Receipt IDs are scoped to one order. Identical replayed rows count once in one API request. Conflicting rows return HTTP 400. There is no cross-request ledger.
- `links` describe matched, partial, unchecked or review status. Inspect **View records** for supporting rows. Unchecked records appear in the CSV, including those with no matching bill. CSV amounts include accepted findings. The live total excludes accepted findings. Disputed items remain in the total.
- A bad text document returns HTTP 400 with `INVALID_DOCUMENT`, a one-based document index and a line number where available. The queue stays editable after a failed audit. The text import dialog supports TXT files in the sample format. JSON exports are intended for API use.

## Rehearsal and release

Run `npm.cmd test`, `npm.cmd run build` and `npm.cmd run build:portable`. Repeat the [one-minute demonstration](../README.md#a-one-minute-demonstration) in the web app and portable build. Also check the original month-end result of nine findings and Rs 33,244, and the zero-finding clean batch.

Use fictional records only. The online version sends selected documents and records to the server for analysis. The portable build processes the same request locally. Neither workflow maintains accounts, transfers funds or sends messages.
