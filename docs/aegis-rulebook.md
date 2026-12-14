# Rulebook compliance

Source: *AWS x IEEE HACKDAY Official Rule Book, v1.0*, organised by AWS SBG NUTECH with IEEE Student Branch NUTECH. Section numbers below refer to that document. If this file and the rulebook ever disagree, the rulebook wins.

## Key dates

| Item | Detail |
|---|---|
| Build period | 13 to 15 December 2026 |
| Submission | Via the form link shared in the participants' group, on 15 December |
| Event-day evaluation | 15 December 2026, NUTECH, 10:00 per the rulebook. If the team was told a different time, confirm with the organisers. |
| Baseline criterion | Something must be built. Projects with nothing built are not judged. |

## Mandatory requirements (section 4)

| Rule | How this repo satisfies it | Check before submitting |
|---|---|---|
| 4.1 Original work | The extraction layer, all six checks, scoring, dispute drafting, and UI are written by the team. Libraries are used only as dependencies. | README lists what the team wrote versus what is third-party. |
| 4.2 Public GitHub repo | One public repository, readable without special permissions. | Open the repo URL in a private browser window. |
| 4.3 Open-source license | MIT `LICENSE` file at the root, recognised by GitHub's license badge. | GitHub shows "MIT license" on the repo page. |
| 4.4 Meaningful functionality | The audit loop works end to end on bundled samples. | Fresh clone, `npm install && npm run dev`, run the demo path. |
| 4.5 Documentation | `README.md` covers project, problem, features, how to run and test, and acknowledges major third-party libraries, fonts, and tools. | Use `docs/aegis-readme-template.md`. |
| 4.6 Responsible development | No secrets, no real business data, licenses respected, contributions described accurately. | Run the secret search and the fixture review below. |

## Disqualifiers (section 11)

Avoid all of these: no public repo, no recognised license, no meaningful original contribution, substantial copying, third-party license violations, **exposed secrets or credentials including AWS keys**, misrepresenting authorship or team contributions.

Secret search to run before every push to `main`:

```
git grep -nEi "(AKIA[0-9A-Z]{16}|secret|token|password|api[_-]?key|BEGIN [A-Z ]*PRIVATE KEY)" -- . ":!docs"
```

Review each hit by hand. `.env` must be in `.gitignore`. Only `.env.example` is committed. AegisAudit needs no environment variables, so `.env.example` may hold only a comment saying so.

**Fixture review (specific to this project).** Invoices tend to carry bank and tax identifiers. Before every push, open each file in `fixtures/` and confirm it contains only fictional vendors, fake reference numbers (for example `DEMO-0001`), and nothing shaped like a real bank account, card number, or tax ID. Do not commit any real invoice, even redacted.

## Submission form fields (section 7)

Prepare these answers in `docs/SUBMISSION_NOTES.md` (create it late in the build, do not leave it for the last hour):

1. Project name and description: AegisAudit, an evidence-first invoice and contract auditor
2. Team details: members and what each one did
3. Public GitHub repository link
4. Problem statement and intended users
5. Solution overview: features, functionality, technical approach
6. Technology stack
7. Open-source license: MIT
8. Setup instructions
9. Demo: live demo plus the backup recording link
10. Kiro or AWS usage, if applicable. Both are optional. If unused, write "Not used".

## README sections the rulebook recommends (section 8)

Project name, problem statement, solution, technology stack, architecture, setup instructions, demo, team contributions, license, acknowledgements. `docs/aegis-readme-template.md` already follows this order.

## Judging weights (section 6)

Technical implementation 30. Creativity and originality 20. Open-source quality and collaboration 20. Social impact and problem relevance 15. User experience and demonstration 15.

The rulebook states that a smaller, well-executed solution can beat a complex project with unreliable functionality, and that functionality and clarity matter more than visual polish alone. Design effort should therefore never cost reliability.

## Final participant checklist (section 12)

- [ ] Meaningful original contributions
- [ ] Clear problem or use case
- [ ] Public GitHub repository
- [ ] Recognised license in the repository
- [ ] README explains the project and how to run it
- [ ] Major third-party dependencies acknowledged
- [ ] No exposed secrets or credentials, including AWS keys
- [ ] Functional feature or demonstrable prototype
- [ ] Team can explain the implementation and who did what
- [ ] Demonstration prepared
- [ ] If Kiro or AWS were used, the team can explain how
