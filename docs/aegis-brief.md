# Project brief: AegisAudit

**Tagline:** Every flag comes with proof.

**Name:** An aegis is a shield. AegisAudit shields a small business from paying more than it owes.

## Problem (one sentence)

Small businesses pay invoices and sign contracts without anyone checking them line by line, so duplicate bills, wrong totals, wrong tax, price creep, and hidden contract clauses quietly cost them money.

## Who feels it

- **Shop owners and small-business managers** who approve supplier bills between other jobs.
- **Accounts clerks** who check invoices by eye at month end.
- **Student societies, NGOs, and clubs** that pay vendors from a shared budget and must account for every rupee.

## The single core feature

**Audit a batch of invoices and contracts and see every problem with its proof.**

1. The user picks a batch (or uploads documents) and presses **Run audit**.
2. Each document is shown as a page. Problem lines are circled in red pen.
3. Clicking a finding opens its **evidence**: the document, the lines, the rule that fired, and the amount at risk.
4. The reviewer chooses **Dispute** or **It's fine** for each finding. Nothing happens without that choice.
5. **Copy dispute email** drafts a message to each vendor with only the disputed items.
6. A **money at risk** total summarises the batch.

Everything else exists to support this loop. If a feature does not make this loop clearer or more reliable, it is cut.

## Why judges will find it original

- Most invoice tools extract data or send it to an AI that gives an opinion. AegisAudit separates extraction from judgement: extraction is shown and editable, and judgement comes only from deterministic rules that cite their evidence. To our knowledge a small, offline, open-source tool that works this way is uncommon. Run a quick search before the pitch and soften this sentence if a close match turns up.
- The output is evidence, not an opinion. Every flag points at a line and a rule.
- Human-in-the-loop by design. The reviewer decides, and the tool never sends anything.
- It is deterministic and offline, so the demo cannot fail on a slow API.
- Every rule is a single file, so anyone can add a check for their own country or business.

## Why it is relevant

- Productivity and Business Solutions is a suggested track ("applications that reduce repetitive work or improve decision-making", "tools for small businesses").
- The money-at-risk number makes impact concrete in one glance.
- Every judge has paid a bill they did not fully check.

## Scope

**In (P0 to P1):** text extraction from bundled sample invoices and contracts; six checks (arithmetic, duplicates, tax rate, price history, approved vendors, contract clauses); document viewer with flagged lines; evidence panel; Dispute and It's fine decisions; money-at-risk total; dispute email draft; two bundled batches; text-PDF upload; editable extracted line items that re-run the audit.

**In if time allows (P2):** OCR for scanned images; CSV export of findings; a "Hackday readiness" self-check.

**Out:** accounts, history, databases, AI features, sending email, payment, real accounting integrations, multi-currency conversion, deployment.

## Rubric map

| Criterion (marks) | What the judge sees |
|---|---|
| Technical implementation (30) | Extraction layer, six independent checks over integer money, evidence with line positions, safe PDF upload, targeted tests. |
| Creativity and originality (20) | Evidence-gated verdicts instead of AI opinions. Red-pen review interface. Reviewer approval before any email is drafted. |
| Open-source quality and collaboration (20) | Clean repo, complete README, MIT license, attribution, "add a check by adding one file" contribution path, visible commits from each teammate. |
| Social impact and problem relevance (15) | Small businesses and clubs losing money to unchecked paperwork. A concrete rupee total in the demo. |
| User experience and demonstration (15) | One screen, one loop, three minutes. Distinct visual identity. |

## Alternates considered (not being built)

- **FloodGuard.** Multi-agent flood advisories. Strong social impact, but needs live APIs and keys that can fail on stage.
- **KisanVision.** Offline crop disease triage. Strong impact, but needs a trained vision model that one day cannot cover.
- **Chat-to-Tasks, Fair Share, Cited Notes, Greenlight.** Solid, narrower options discussed earlier.
