# Design system

The brief: the frontend must not look generated. It should be attractive, catchy, and clearly designed for this product. This document is the spec. Follow it exactly.

## Concept

AegisAudit is a **red-pen review**. The interface shows each invoice as a real document page, and the audit marks problems the way an auditor would: a hand-drawn red circle around the offending line. The memorable moment is the pen drawing each circle onto the page. Everything else stays quiet and flat so the pen carries the personality.

The wordmark is "AegisAudit" set in Schibsted Grotesk, semi-bold. No shield icon, no logo mark, no illustration. The name does the work.

## Plan review (what was rejected and why)

The usual finance-app look (dark navy sidebar, green "success" accents, soft shadowed cards, a donut chart) was rejected as the most common generated look. A shield-and-padlock security look was rejected for the same reason. The direction below treats the invoice itself as the hero and uses one pen colour for problems.

## Colour

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#16181F` | Text, icons, borders. A blue-black, not pure black. |
| `--ink-soft` | `#4B5060` | Secondary text. Contrast on white is above 7:1. |
| `--desk` | `#E8ECEF` | App background. Cool, slightly green-grey. |
| `--paper` | `#FFFFFF` | The document page and finding panel. |
| `--teal` | `#0B6E75` | Primary action, money block, focus ring. Text on it is white. |
| `--pen` | `#E5391B` | Red pen: circles and high-severity findings. |
| `--amber` | `#F2B705` | Medium severity. Marker fill, ink text on top. |
| `--slate` | `#8A93A6` | Low severity and neutral marks. Ink text on top only where contrast is at least 4.5:1, otherwise use ink outline with no fill. |
| `--cleared` | `#CFEFE0` | Decision "It's fine" tint, ink text on top. |

Rules:
- Severity always carries a word and a glyph, never colour alone. Glyphs are inline SVG (exclamation, warning triangle, dash), not emoji.
- The red pen stroke is the only place `--pen` appears at full strength on the page. Pen text on white must pass 4.5:1; use `--ink` text beside a pen swatch if it does not.
- Surfaces are separated by colour (desk behind paper), not by drop shadows.
- Teal is used for exactly three things: the Run audit button, the money block, and the focus ring.

## Typography

| Role | Family | Package | Notes |
|---|---|---|---|
| Interface and display | Schibsted Grotesk (variable) | `@fontsource-variable/schibsted-grotesk` | Heavy weight for the money total, semi-bold for controls. |
| Documents, code, and numbers | IBM Plex Mono | `@fontsource/ibm-plex-mono` | The invoice page is set in mono with tabular figures so columns align like a ledger. Also used for evidence snippets. |

Both are open fonts under the SIL Open Font License. Credit them in the README. Verify package names with `npm view` before installing. Fallback stacks: `system-ui, sans-serif` for interface, `ui-monospace, monospace` for documents.

Scale (ratio 1.25, base 16px): 13, 15, 16, 20, 25, 31, 39, and 88 for the money total only.

- Document page: fixed `72ch` column, left aligned, `font-variant-numeric: tabular-nums`.
- Interface text: sentence case, left aligned. No all-caps labels, no tracked-out eyebrows.
- The money total is set in Schibsted at its heaviest. The type itself is the graphic. No chart, no donut, no gauge.

## Layout

```
+-----------------------------------------------------------------------+
| AegisAudit        [ Month-end batch  v ]   [ Run audit ]               |
+-------------+---------------------------------+------------------------+
| Documents   |  Invoice page (white, mono)     |  +------------------+  |
|             |                                 |  | Rs 4,12,800      |  |
| INV-1038    |  Zenith Office Supplies         |  | at risk across   |  |
| INV-1042 !  |  A4 paper ream 12 450 (5,800)   |  | 6 findings.      |  |
| INV-1043 !  |  ( red-pen circle on the line ) |  +------------------+  |
| INV-2210 !  |                                 |                        |
| INV-3307 !  |  ...                            |  Where this was found  |
| INV-4410 !  |                                 |  INV-1042.txt line 9   |
| INV-5001    |                                 |  Rule that fired       |
| CON-77   !  |                                 |  [ Dispute ] [ Fine ]  |
+-------------+---------------------------------+  Copy dispute email    |
```

- Three columns on desktop: documents list (narrow), document page (hero, about 50%), findings panel (about 30%). There is no marketing header and no landing page: the app opens on the month-end batch, ready to run.
- The findings panel follows the selected finding and stays pinned while the page scrolls.
- Below 900px the columns stack: money block, document list as a horizontal strip, page, then the finding panel as a sheet that slides up from the bottom when a finding is selected.
- Radius encodes hierarchy: red-pen marks are open strokes with no radius, document page 4px, findings panel 16px, money block 24px, buttons fully round. Not one radius for everything.
- Spacing on a 4px base: 4, 8, 12, 16, 24, 40, 64.
- Extracted line items open in an editable table (P1) inside the findings panel. Editing a value re-runs the audit.
- Do not chop content into rows of identical cards. The document is one page, the findings are one panel.

## Motion

One orchestrated moment, triggered by pressing **Run audit**:

1. Red-pen circles draw onto the page in document order. Each is an SVG ellipse stroke revealed with `stroke-dashoffset` (320ms, ease-out), staggered by about 100ms, slightly irregular (each ellipse is rotated a degree or two so it looks hand-drawn, with a fixed seed so it is identical every time).
2. As the last circle lands, the money total counts up from 0 once over about 700ms.

Everything else is state change only: selecting a finding moves a 2px ink underline and swaps the panel content with a 120ms colour fade. Marking a finding **Dispute** or **It's fine** changes its tint and updates the dispute count instantly. No scroll-triggered fade-ups, no hover lift, no parallax, no looping animation. With `prefers-reduced-motion: reduce`, show the final state instantly.

## Copy

Plain verbs, sentence case, active voice, written for a shop owner or accounts clerk.

| Where | Text |
|---|---|
| Primary button | Run audit |
| Severity chips | High / Medium / Low, each with a glyph |
| Money headline | `Rs 4,12,800` then "at risk across 6 findings." (format with the currency in the report) |
| Evidence heading | Where this was found |
| Rule heading | Rule that fired |
| Action heading | Suggested action |
| Decision buttons | Dispute / It's fine |
| Email button | Copy dispute email, then "Copied" after |
| Empty email state | "Mark at least one finding as Dispute to draft an email." |
| Empty state | "Choose a batch and press Run audit. AegisAudit reads every invoice and contract and checks each line against your rules." |
| Extraction warning | "We couldn't read this line with confidence. Check it before relying on the audit." |
| Timeout fallback | "Showing a saved report. The live audit took longer than 5 seconds." |
| Audit error | "Couldn't audit those documents. Check the files and try again, or choose a sample." |
| No findings | "No problems found in this batch." |

Errors say what happened and what to do. They do not apologise. The tool never says "fraud" or "guilty": findings are "problems to check", because rules prove mismatches, not intent.

## Avoid list

Gradients and gradient washes. Glass blur. Purple. Emoji as icons. Shield and padlock motifs. All-caps eyebrow labels. Numbered markers (01, 02, 03) on content that is not a sequence. Middle-dot meta strings ("A · B · C"). Arrows appended to button text. Identical rounded cards with the same soft shadow. Hover lift on cards. Fade-and-slide-up on scroll. Donut or gauge charts. Lorem ipsum, stock illustrations, mock testimonials, fake logos, fake statistics. A centred hero with a big number and a gradient accent.

## Quality floor

- Text contrast at least 4.5:1 everywhere. Check each marker and tint against the ink text on it.
- Visible keyboard focus: a 3px teal ring with a 2px offset.
- Findings and flagged lines are focusable. Up and Down arrows move between findings, Enter selects, D marks Dispute, F marks It's fine.
- Works down to 360px width.
- No horizontal scroll on the page. Wide invoice lines scroll inside the document container.
- The page `<title>` ("AegisAudit"), `lang`, and landmark regions are set.

## Self-check before calling the UI done

1. Squint at the screenshot. The document page and the red circles should dominate, with teal as the only strong block.
2. Count colours in use. Teal, ink, desk, paper, pen, amber, slate, and the cleared tint only.
3. Search the stylesheet for `gradient`, `box-shadow`, `backdrop-filter`. There should be none, or a documented reason.
4. Run through the avoid list.
5. Remove one decoration you were proud of.
