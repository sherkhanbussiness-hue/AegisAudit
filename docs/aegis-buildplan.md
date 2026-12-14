# Build plan

About one working day remains before the demo on 15 December 2026, so the plan is organised by hours before the demo (T-minus). Adjust the labels to the real clock when work starts. The rulebook says evaluation is at 10:00. If the team was told 11:00, confirm with the organisers and move every T-minus gate by the difference.

## Priorities

| Level | Contents | Rule |
|---|---|---|
| P0 | Vertical slice: `month-end` batch, text extraction, arithmetic and duplicate checks, document viewer with red-pen circles, finding panel with evidence, money-at-risk total | Must work before anything else is started. |
| P1 | tax, price, vendor, clauses checks; Dispute and It's fine decisions; dispute email; `clean-batch`; cached reports; editable line items; text-PDF upload; design polish; tests; docs | The submission is complete with P0 and P1. |
| P2 | OCR for scanned images; CSV export; Hackday readiness self-check | Only if P1 is done and verified. Cut first. |

If fewer than about 14 working hours remain, drop P2 and the PDF upload, and keep P1 minimal: tax, price, vendor, clauses, decisions, dispute email.

## Milestones

| When | Goal | Gate to move on | Tag |
|---|---|---|---|
| T-20h to T-17h | Repo scaffold. `month-end` fixture (all seven documents). `money.js`, `extract.js`, arithmetic and duplicate checks. Client renders one invoice and circles one flagged line with evidence. | Click-through works end to end on `main`. | `v0.1-slice` |
| T-17h to T-12h | tax, price, vendor, clauses checks. Summary and money total. Engine tests. Cache script. | `npm test` passes. All six planted problems are detected and `INV-5001` is clean. | `v0.2-checks` |
| T-12h to T-7h | Full design system applied. Red-pen draw and money count-up. Document list, finding panel, responsive layout, keyboard navigation. Includes a real sleep rotation: someone must be rested for the demo. | Screenshot review against the design self-check. | `v0.3-ui` |
| T-7h to T-4h | Dispute and It's fine decisions. Dispute email. `clean-batch`. Editable line items. PDF upload if safe. | Demo path runs twice in a row without errors. | `v0.4-complete` |
| T-4h to T-3h | `README.md`, `LICENSE`, `.env.example`, `.gitignore`, screenshots, `docs/SUBMISSION_NOTES.md`. Run the fixture review and the secret search. | **Clean-clone test** passes (below). | `v0.5-docs` |
| **T-2h** | **Feature freeze.** Only bug fixes, UI polish, and pitch rehearsal from here. | No new branches except `fix/*`. | |
| T-2h to T-1h | Rehearse the three-minute demo at least three times, timed. Make the repo public if it is not. Test the repo URL in a private window. | Checklist in `docs/aegis-rulebook.md` is fully ticked. | |
| **T-1h** | **Record the backup screen capture** of the full demo path with voiceover. Save a copy locally and online. Submit the form once the repo link works. | Recording plays back cleanly. | `v1.0-submit` |
| T-0 | Demo at NUTECH. | | |

**Clean-clone test.** Clone the public repo into a new empty folder on a machine that has never run the project, then run `npm install && npm run dev` and perform the demo path. Do this once at the T-4h gate and again at freeze. It is the single most valuable test.

## Roles (placeholders)

Fill these in with real names and keep them honest, because the rulebook penalises misrepresented contributions. Each person should own commits that match their role.

| Role | Owner | Branches |
|---|---|---|
| Engine: money, extraction, checks, tests | `{{NAME_1}}` | `feat/engine-*` |
| Client: document page, red-pen circles, finding panel, design system | `{{NAME_2}}` | `feat/ui-*` |
| Fixtures, policy data, cache, dispute email, docs, demo, submission | `{{NAME_3}}` | `feat/fixtures-*`, `docs/*` |

With a smaller team, merge roles. With a larger team, add a second owner for checks (one person per three checks).

## Git workflow

- `main` is protected: no direct pushes, and it must always start with `npm install && npm run dev`.
- Each teammate works on small branches named `feat/<area>-<thing>`, `fix/<thing>`, or `docs/<thing>`.
- Open a pull request for each branch. One teammate glances at it, runs the app, and merges. Target a few minutes per review.
- Prefer squash merges so `main` stays readable, but keep the individual branch history visible in the PR.
- Commit messages: imperative and specific, such as `Add duplicate invoice check`. Each person commits their own work under their own name.
- Tag every working milestone (see the table). To roll back: `git revert <commit>` or check out the last tag.
- Do not rewrite history on `main`. Never force-push.

## Scope cuts, in order

1. OCR, CSV export, readiness self-check (all P2)
2. PDF upload
3. Editable line items
4. Responsive bottom sheet (keep the stacked layout)
5. Keyboard shortcuts D and F (keep Tab focus and arrows)
6. Price-history check

Never cut: the document page with circles, the finding panel with evidence, the money total, the dispute email, both sample batches, the README, the license.

## Daily hygiene

- Pull `main` before starting, push before stopping.
- After every merge, one person runs the demo path.
- Keep `docs/` in sync when a decision changes. A wrong doc is worse than a missing one.
