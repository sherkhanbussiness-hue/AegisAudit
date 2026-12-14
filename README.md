# AegisAudit

**Every flag comes with proof.** A web and offline invoice and contract reviewer for AWS × IEEE HACKDAY, NUTECH, 15 December 2026.

[Open AegisAudit](https://aegisaudit.vercel.app/) · [Run the linked example](https://aegisaudit.vercel.app/?demo=linked) · [Check the live example API](https://aegisaudit.vercel.app/api/v2/reconcile)

![Invoice line 9, the arithmetic evidence and the batch total](docs/month-end.png)

## Problem

A shop owner, accounts clerk or student society treasurer has to decide which bills to approve. A repeated bill or a small line error can slip through a rushed month-end review. The reviewer needs to know which line to question and why.

## Solution

Choose **Month-end batch** and press **Run audit**. Select a document and click a circled line. Compare the exact source with the rule, amount and suggested action. Use **Dispute** or **It's fine**. Pressing the same choice again clears it. The arrow keys move between findings. Enter activates the focused control, D disputes and F accepts.

Only **Copy dispute email** creates a draft. If multiple vendors have disputes, select one vendor at a time. Review the text before using it. If clipboard access fails, select the displayed draft manually. The app has no send function. Decisions live in browser memory and reset on a new audit, batch change, edit or refresh.

Use **Edit line items** to correct quantity, unit price, line total or tax rate on a reviewer copy. **Save and recheck** rebuilds the evidence and reruns all checks against unchanged printed totals. **Run audit** restores the original batch. On small screens, scroll wide lines inside the paper and tap a marked row or **Review document**.

### Try a fresh example

Choose **Try an invoice** and press **Audit test batch**. Two boxes at Rs 600 should cost Rs 1,200. The example bills Rs 1,400. Open **Edit test batch**, change the unit price to 700.00, and run it again. The Rs 200 flag disappears. The server also checks the printed tax against the sum of line taxes rounded to the nearest paisa.

You can open up to eight fictional UTF-8 text documents in the [sample layout](fixtures/month-end). Use up to 6,000 characters, 64 lines and 300 characters per line. Each file receives a numbered label in selection order. Unsupported imports are rejected before replacing a review. The web app sends text to the audit API. The offline HTML processes it locally. Use fictional data only.

Compare repeated bills side by side. **Next open** skips decided findings. **Export CSV** downloads every document with decisions and source references. Amounts are the original flagged amounts, including accepted items. Leave unpriced clauses blank when calculating totals.

## Trace an invoice through four tools

From the audit desk choose **Run linked example**. The four records create three text documents, an order with a delivery receipt and three simulated payment entries. Each finding cites its source. These are fictional records and demo rates.

| Tool | What you can test | Export |
|---|---|---|
| Invoice maker | Enter a quantity and price. Use the simulation checkbox to print a different amount and see the arithmetic error. | Invoice TXT |
| Service billing | Issue a monthly bill with an agreement. Check the rate, notice period and renewal language. | Bill and agreement TXT |
| Receiving | Compare the requested item, price and quantity with accepted deliveries. Rejected units are excluded. | Order and receipt JSON |
| Payments | Match entries by vendor and invoice. Only settled transactions count. | Payment ledger JSON |

### A one-minute demonstration

1. Open the [linked example](https://aegisaudit.vercel.app/?demo=linked). Five findings include three priced differences totalling **Rs 2,240**. The two agreement clauses have no price. The first finding shows 20 billed reams and 18 accepted. At Rs 480 each, the difference is Rs 960.
2. Choose **Review queue**, edit **Receiving**, click **Add receipt** and check the two accepted units. Choose **Send and audit**. The finding clears and **Rs 1,280** remains.
3. Edit **Payments** from the queue. Change TX-3 to **Reversed** and recheck. The Rs 500 overpayment clears, leaving **Rs 780** below the demo tax policy.
4. Edit **Service billing**. Enter 18 for the demo tax rate and 30 for notice days. Clear **Renew automatically**, then recheck. The remaining three findings clear. The demo never moves money or sends email.

Changes in the queue take effect on the next audit. The previous revision is available under **Preview sources**. Selecting **Save as new** after changing the identifier keeps both records. Rechecking starts a new set of decisions. Reloading clears the queue and drafts. The linked URL loads a fresh fictional example each time.

Read the [integration notes](docs/linked-audit.md) for a reproducible API request, matching rules and limits.

## Setup

Use Node.js 20.19+ on the 20.x line or 22.12+ and npm. Tested with Node 24.20.0 on Windows. From the directory containing this README, run

```sh
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in Chrome or Edge. The server binds only to the local computer. Installation requires npm access or a populated cache. Once installed, the demo uses only localhost. No account, environment variables or cloud services are required.

For the separately packaged offline demo with the built client and production dependencies, extract the ZIP and run `node server/index.js` from its root. Keep that archive separate from the source repository.

| Command | Purpose |
|---|---|
| `npm test` | Run the engine, API and CSV tests using Node's built-in runner |
| `npm run cache` | Regenerate both saved reports after editing policy, samples or checks |
| `npm run build` then `npm start` | Build and serve the production client on the same port |
| `node server/engine/audit.js fixtures/month-end` | Print a local folder's text audit as JSON |

## Portable demo and Vercel

Run `npm run build:portable` after installation. The result, `portable/index.html`, also opens directly in a browser. This build includes the fictional samples, editable document validation, policy, history the six document checks, all four tools and both reconciliation checks. It runs the audit in the browser without calling Express. The CLI and saved-report API remain available in the original Node version. If the clipboard is blocked, copy the displayed draft manually.

For the full web app, deploy **the project root** with `npx vercel --prod`, or import the branch containing these changes into Vercel. Leave the project root at the repository root. Keep build and output overrides off. The configuration runs the tests and Vite production build, serves `client/dist` and exposes the Express API through Node functions in `api/`. No environment variables or external database are needed. The standalone HTML is only the offline backup.

Check `/api/health` for JSON with status `ok`. Open the public URL in a private window, run both batches and verify **Server audit** appears. Month-end should produce nine findings with Rs 33,244 and the clean batch should produce zero. Try the fresh example to confirm the server accepts new documents. Saved reports are clearly labeled and only available for the bundled batches.

## Demo

The [three-minute walkthrough](docs/aegis-demo.md) starts with seven invoices and one contract. The clean sample has three invoices and zero findings.

| Document | Proof | Amount for review |
|---|---|---:|
| INV-1042 | Line 9 charges 5,800 for 12 × 450 | Rs 400 |
| INV-1043 | Same vendor and total as INV-1038 three days earlier | Rs 14,160 |
| INV-2210 | Service tax of 5% against the 18% demo rate | Rs 780 |
| INV-3307 | Twenty reams at 620 versus 480 previously | Rs 2,800 |
| INV-4410 | Vendor missing from the demo approved list | Rs 15,104 |
| CON-77 | Renewal, notice, termination and price-change language | Unpriced |
| **Nine findings** | **Six rule types** | **Rs 33,244** |

![Four contract phrases flagged for review](docs/contract.png)

The headline adds each priced finding still under review, including disputed items. Accepting INV-1043 lowers it to Rs 19,084. It is potential exposure. The tax difference is an absolute amount, even when undercharged. Multiple rules may overlap. A duplicate match does not prove prior payment. Contract flags carry no invented amount.

## Technology and architecture

One Node package runs Express, React, Vite and plain CSS. Express starts Vite as middleware in development. The production server serves the built client. The browser requests a sample by ID. The server extracts numbered lines and runs six deterministic document checks using integer paisa and basis points. The linked audit also compares order receipts and settled payments. It returns the source text, findings and totals. Edits pass through validation and fresh extraction. After a five-second timeout or failure, the browser requests a labelled saved sample report. Edits never fall back to a different report. When the service is unavailable, open the portable HTML. Linked and imported records never fall back to a sample.

See [architecture](docs/aegis-architecture.md) and [policy](server/data/policy.json). Tax rates are **demo values**. Verify against official rates before real use. All vendors, references, invoices and contracts are fictional.

## Limits

AegisAudit checks what rules can prove. It does not judge intent, and it does not replace an accountant. Only the bundled text layout and PKR are supported. Follow the fixtures for CLI input. Unsupported invoice rows raise a warning and exclude that document from checks. Phrase matching can miss paraphrases or context. Open **Check limits** for missing history, absent demo tax rates or conditional contract phrases that require manual review. There is no PDF upload, OCR, AI inference, database or payment integration. The app does not save posted documents to disk. The payment register simulates entries and never connects to a bank.

## Add a check

Create one file in `server/engine/checks/` exporting `run(ctx)` and register it in the list in `server/engine/core.js`. The context contains invoices, contracts, policy and history. Return an array of findings with a rule, severity, document ID, title, reason, cited evidence, action and integer amount or null. Use `cite` from `extract.js`. Return an empty array for insufficient evidence. Add a readable rule label in the panel if needed. Run tests, refresh caches and repeat the walkthrough.

## Team contributions

**AI-assisted development.** OpenAI Codex generated the implementation from the supplied project specifications, including extraction, checks, fixtures, review UI, tests, documentation and the automated demo walkthrough. See the commit history for attribution. The participants should identify their individual contributions in the submission. Kiro and AWS were not used. The running app makes no AI calls.

## License and acknowledgements

[MIT](LICENSE), copyright 2026 Sher Khan and Abdul Ahad.

- Express 5.2.1, React and React DOM 19.2.8, and Vite 7.3.6 are MIT licensed. Direct dependencies are version-pinned. Offline npm metadata came from cached package manifests.
- Node.js and its built-in test runner power the server and tests. npm handles installation. Vite runs inside Express, so no separate process runner is needed.
- Fontsource packages were unavailable. The UI uses the specified system sans and monospace fallbacks. No font files are distributed.
- Chrome and Playwright were used for external browser verification and capture. Windows speech synthesis provided the backup narration. These tools are outside the application.
