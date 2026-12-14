# Demo script (three minutes)

Rehearse at least three times, timed. Record the backup capture from this exact path.

## Before you start

- Fresh `npm run dev`, browser at the app, `month-end` batch selected, no audit run yet.
- Window at desktop width, zoomed so the invoice lines are readable from the back of the room.
- Backup recording open in another tab, and saved reports present in `server/cache/`.
- The initial total is Rs 33,244 across nine findings. Know your money total. Run the audit once beforehand and write the number on a sticky note.

## Walkthrough

| Time | Say | Do |
|---|---|---|
| 0:00 | "Small businesses pay supplier bills without checking every line. Duplicates, wrong totals, wrong tax, and hidden contract clauses quietly cost them money." | Show the empty state. |
| 0:20 | "AegisAudit checks the whole batch with rules, not guesses." | Press **Run audit**. Let the red circles draw and the money total count up. |
| 0:40 | "This invoice charges 5,800 for twelve items at 450. That is 400 too much." | Click the INV-1042 finding. Point at the evidence line, the rule that fired, and the suggested action. |
| 1:05 | "This bill matches another from three days earlier. We should compare the two orders." | Click the duplicate finding. Show both documents. |
| 1:25 | "A tax rate differs from our demo policy, a price jumped 29 percent, and one vendor is missing from the approved list." | Click each finding quickly. Keep the evidence panel in view. |
| 1:50 | "Contracts too. Auto-renewal, a 90-day notice period, and a 25 percent penalty are all marked." | Open CON-77 and click a clause finding. |
| 2:10 | "I decide. Dispute these, and this one is fine." | Dispute the penalty and notice period. Mark INV-1043 **It's fine**. The total changes from Rs 33,244 to Rs 19,084. Money at risk and dispute count update. |
| 2:25 | "One click drafts the email to the vendor. It only contains what I disputed. Nothing is ever sent for me." | Press **Copy dispute email** and show the text. |
| 2:40 | "A clean batch comes back clean." | Switch to `clean-batch`, run the audit, show "No problems found in this batch." |
| 2:50 | "Every rule is one file. MIT licensed, offline, no AI guessing. Here is how to add a check." | Show `server/engine/checks/`. Describe only verified contributions. |
| 3:00 | Stop. | |

## If something breaks

- Audit hangs: the saved-report notice appears after 5 seconds. Say what it says, then continue.
- Server crashed: switch to the backup recording. Do not debug live.
- A question you cannot answer: say what the rules can prove, and that anything else is not flagged.

## Likely judge questions

- **Why not use AI?** Every flag has to be provable. Rules cite a line and cannot hallucinate. A local model could later explain findings in plain words, but it would not decide them.
- **What does it miss?** Anything the rules cannot prove: intent, fraud, items that look normal but are wrong in ways no rule covers. It does not replace an accountant.
- **Are the tax rates real?** They are demo values in an editable policy file and must be verified against official rates before real use.
- **How does extraction work?** It reads labelled header lines and a line-item table from text, records the line number of every value, and warns when it cannot read a line. Reviewers can edit values and re-run.
- **Who built what?** Answer from `docs/SUBMISSION_NOTES.md`. Be exact.
