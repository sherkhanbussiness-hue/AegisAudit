# AGENTS.md

Start here. This file is the entry point for any coding agent working on this repository. (It keeps the standard name `AGENTS.md` so agent tools find it. Every other spec file is prefixed `aegis-` and lives in `docs/`.)

**Status:** specification only. No application code exists yet. Your job is to build what these documents describe, in the order they describe it. The master prompt is in `docs/aegis-master-prompt.md`.

## What you are building

**AegisAudit** audits a batch of invoices and vendor contracts for money problems. It extracts line items, runs deterministic checks, and shows every finding with its evidence: the document, the line, and the rule that fired. A human reviewer disputes or accepts each finding, and the tool drafts a dispute email containing only the disputed items.

Tagline: *Every flag comes with proof.*

Checks: arithmetic errors, duplicate invoices, wrong tax rate, unexplained price jumps, unapproved vendors, risky contract clauses.

It is a submission for the AWS x IEEE HACKDAY (15 December 2026, NUTECH, 10:00). The rulebook is the governing document. See `docs/aegis-rulebook.md`.

## Read in this order

1. `docs/aegis-brief.md`: the problem, the one core feature, scope in and out.
2. `docs/aegis-rulebook.md`: mandatory requirements and disqualifiers. Treat as hard constraints.
3. `docs/aegis-architecture.md`: stack, folder tree, data contracts, the checks, the API.
4. `docs/aegis-design.md`: tokens, type, layout, motion. The frontend must follow it exactly.
5. `docs/aegis-buildplan.md`: milestones, priorities (P0 to P2), git workflow, freeze time.
6. `docs/aegis-demo.md`: the three-minute walkthrough the build must support.
7. `docs/aegis-readme-template.md`: skeleton for the final `README.md`.

## Non-negotiables

- **Vertical slice first.** One path working end to end (sample batch, audit, flagged documents, evidence) before any second check, any polish, any extra feature.
- **Working demo beats clean code.** No abstractions for their own sake, no auth, databases, Docker, Terraform, or CI.
- **Deterministic, evidence-first.** Every finding names a document, lines, and a rule. If a check cannot decide, it reports nothing or says "Can't tell". It never guesses.
- **Human approval.** Nothing is disputed or drafted without the reviewer's explicit action. The tool never sends email.
- **Money is integers.** Store minor units (paisa), never floats.
- **No secrets, ever.** No real keys, tokens, or passwords anywhere in the repo, including fixtures and docs. AegisAudit needs no API keys.
- **No real data.** Fixtures use fictional vendors and fake reference numbers. No real invoices, bank details, or people.
- **Demo tax rates are demo values.** Label them in `server/data/policy.json` and in the README. They must be verified against official rates before real use.
- **Open source.** MIT license, public repository, `LICENSE` file at the root.
- **Honest attribution.** Do not invent team member names or contributions. Leave `{{PLACEHOLDERS}}`. Disclose AI-assisted development in the README.
- **The design is a requirement.** Follow `docs/aegis-design.md`, including its avoid list.
- **Offline-safe.** The demo runs on localhost with no network. Fonts are self-hosted through npm packages. OCR and PDF upload are optional and never on the demo path.

## Working rules

- Single-package monolith: Express server plus React client, one `npm install`, one `npm run dev`.
- Commit at every working milestone. Tag as listed in `docs/aegis-buildplan.md`. `main` must always start with `npm install && npm run dev`.
- Before adding a dependency, check its license is permissive (MIT, BSD, Apache-2.0, ISC) and add it to Acknowledgements.
- Verify npm package names with `npm view <name>` before installing. If a font package is missing, fall back to the system stack named in the design doc and note it.
- After each milestone, do the click-through from `docs/aegis-demo.md`. If it breaks, fix it before starting anything new.
- Adding a check means adding one file in `server/engine/checks/`. Keep that path easy.

## Definition of done for P0

From a fresh clone: `npm install && npm run dev`, open the app, choose the `month-end` batch, press Run audit, watch findings appear on the documents, click a finding, and see its evidence, the rule that fired, and the suggested action. A teammate who has never seen the project can do this in under a minute.

## Assumptions already made

- Team size is unknown. Roles in `docs/aegis-buildplan.md` use placeholders.
- The deadline is 15 December 2026, 10:00 at NUTECH (per the rulebook). If the team has been told 11:00, confirm with the organisers and shift the plan by the same amount.
- Node.js 20 or newer is available. No AI service and no AWS service is required. Both are optional and out of scope for P0 to P1.
- License is MIT. The copyright holder is `{{TEAM_OR_NAME}}`.
