# AegisAudit

**Every flag comes with proof.** An offline invoice and contract reviewer for AWS × IEEE HACKDAY, NUTECH, 15 December 2026.

![Invoice line 9, the arithmetic evidence and the batch total](docs/month-end.png)

## Problem

A shop owner, accounts clerk or student society treasurer has to decide which bills to approve. A repeated bill or a small line error can slip through a rushed month-end review. The reviewer needs to know which line to question and why.

## Solution

Choose **Month-end batch** and press **Run audit**. Select a document and click a circled line. Compare the exact source with the rule, amount and suggested action. Use **Dispute** or **It's fine**. Pressing the same choice again clears it. The arrow keys move between findings. Enter activates the focused control, D disputes and F accepts.

Only **Copy dispute email** creates a draft. If multiple vendors have disputes, select one vendor at a time. Review the text before using it. If clipboard access fails, select the displayed draft manually. The app has no send function. Decisions live in browser memory and reset on a new audit, batch change, edit or refresh.

Use **Edit line items** to correct quantity, unit price, line total or tax rate on a reviewer copy. **Save and recheck** rebuilds the evidence and reruns all checks against unchanged printed totals. **Run audit** restores the bundled originals. On small screens, scroll wide lines inside the paper and tap a marked row or **Review document**.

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
| `npm test` | Run seven targeted tests using Node's built-in runner |
| `npm run cache` | Regenerate both saved reports after editing policy, samples or checks |
| `npm run build` then `npm start` | Build and serve the production client on the same port |
| `node server/engine/audit.js fixtures/month-end` | Print a local folder's text audit as JSON |

## Portable demo and Vercel

Run `npm run build:portable` after installation. The result, `portable/index.html`, also opens directly in a browser. This build includes the fictional samples, editable document validation, policy, history and the six shared checks. It runs the audit in the browser without calling Express. The CLI and saved-report API remain available in the original Node version. If the clipboard is blocked, copy the displayed draft manually.

For a one-time deployment, sign in at [Vercel Drop](https://vercel.com/drop), upload the portable folder or a ZIP containing index.html at its root, name the project and select Deploy. Use only fictional demo data. For a Git-connected deployment, import the project root, use the included vercel.json and leave build and output overrides off. The portable output directory is dedicated to the public website. Never place private files there.

Verify the public URL in a private browser window. Month-end should produce nine findings with Rs 33,244. Clean batch should produce zero. Keep a local copy for offline presentation. Publishing a site does not publish the required source repository.

## Demo

The [three-minute walkthrough](docs/aegis-demo.md) starts with seven invoices and one contract. The clean sample has three invoices and zero findings. Backup recording link — {{BACKUP_RECORDING_URL}}.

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

One Node package runs Express, React, Vite and plain CSS. Express starts Vite as middleware in development. The production server serves the built client. The browser requests a sample by ID. The server extracts numbered lines and runs six deterministic checks over integer paisa and basis points. It returns the source text, findings and totals. Edits pass through validation and fresh extraction. After a five-second timeout or failure, the browser requests a labelled saved sample report. Edits never fall back to a different report. If the server is down, use the backup recording.

See [architecture](docs/aegis-architecture.md) and [policy](server/data/policy.json). Tax rates are **demo values**. Verify against official rates before real use. All vendors, references, invoices and contracts are fictional.

## Limits

AegisAudit checks what rules can prove. It does not judge intent, and it does not replace an accountant. Only the bundled text layout and PKR are supported. Follow the fixtures for CLI input. Unsupported invoice rows raise a warning and exclude that document from checks. Phrase matching can miss paraphrases or context. Unknown price histories or tax categories produce no finding for that check. There is no PDF upload, OCR, AI inference, remote storage or payment integration.

## Add a check

Create one file in `server/engine/checks/` exporting `run(ctx)` and register it in the list in `server/engine/core.js`. The context contains invoices, contracts, policy and history. Return an array of findings with a rule, severity, document ID, title, reason, cited evidence, action and integer amount or null. Use `cite` from `extract.js`. Return an empty array for insufficient evidence. Add a readable rule label in the panel if needed. Run tests, refresh caches and repeat the walkthrough.

## Team contributions

| Member | Verified contribution |
|---|---|
| {{NAME_1}} | {{CONTRIBUTION_1}} |
| {{NAME_2}} | {{CONTRIBUTION_2}} |
| {{NAME_3}} | {{CONTRIBUTION_3}} |

**AI-assisted development.** OpenAI Codex generated the implementation from the supplied project specifications, including extraction, checks, fixtures, review UI, tests, documentation and the automated demo walkthrough. The local commits are attributed to Codex. Human contributions remain for the participants to document accurately. Kiro and AWS were not used. The running app makes no AI calls.

## License and acknowledgements

[MIT](LICENSE), copyright 2026 Sher Khan and Abdul Ahad.

- Express 5.2.1, React and React DOM 19.2.8, and Vite 7.3.6 are MIT licensed. Direct dependencies are version-pinned. Offline npm metadata came from cached package manifests.
- Node.js and its built-in test runner power the server and tests. npm handles installation. Vite runs inside Express, so no separate process runner is needed.
- Fontsource packages were unavailable. The UI uses the specified system sans and monospace fallbacks. No font files are distributed.
- Chrome and Playwright were used for external browser verification and capture. Windows speech synthesis provided the backup narration. These tools are outside the application.
