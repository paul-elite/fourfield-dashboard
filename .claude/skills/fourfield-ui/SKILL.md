---
name: fourfield-ui
description: Paul's interface rules from the Fourfield client dashboard — motion, type, layout grid, alignment, colour, buttons, icons and shipping. Apply whenever building or editing UI for the Fourfield dashboard (~/fourfield-dashboard) or any interface Paul asks to be "in the Fourfield style"; check existing UI against these rules when touching it.
---

# Fourfield UI rules

Rules the user set while shipping the Fourfield client dashboard. They override generic defaults. When a later rule conflicts with an earlier one, the later one (listed here) wins.

## Shipping
- Every change is published and live: check it in a headless browser (no console errors, screenshots of what changed), then deploy (`npx wrangler deploy`), commit and `git push` in the same turn. Don't ask.
- Live: https://fourfield-dashboard.elitethedev.workers.dev · Repo: github.com/paul-elite/fourfield-dashboard.

## Shape
- **No rounded corners. Ever.** No `border-radius` on cards, buttons, inputs, tooltips, badges, bubbles, modals. Only the loading spinner is round. Effects that round as a side effect (goo filters) must rest square.

## Motion
- **User actions** (press, click, submit): scale between 0.95 and 1.05 (small controls dip further: <48px 0.95, <120px 0.97, else 0.98) and reduce saturation and brightness by up to 15% (`saturate(.85) brightness(.85)`).
- **User interactions** (hover, focus): no scale; colour change only, saturation and brightness down up to 5%.
- **Anything wider or taller than 200px never moves**, except modals. (User-requested exceptions: the side-nav highlight and chat squares.)
- **Loading and rotation turn clockwise.**
- **Every transition eases in** (`ease-in`, GSAP `power1.in`).
- **Duration is inversely proportional to width**, kept between 200ms and 850ms: `t = 192.7 + 10516 / width`. Micro-interactions cap at 333ms. Page transitions may run past 500ms (600ms).
- Modals open and close in **250ms** (scale 0.95 → 1 plus backdrop fade).
- Honour `prefers-reduced-motion`.
- Side-nav selected highlight travels on `translateY` and morphs between items with the SVG goo filter (blur + colour-matrix threshold) and two GSAP blobs at different speeds; it rests as a sharp square.
- Chat message squares rise on `translateY` from beneath the composer (composer sits on top).
- Charts animate in with GSAP (bars grow from the left, counters count up). The timeline follows the mouse: cursor line with date, highlighted row, tooltip with status and the nearest step.

## Layout grid
- **8 columns, 12 rows on an 8px module.** Rows are 48px with 24px gutters (72px pitch; 12 rows = one 864px screen). Every block spans whole rows; card bottoms land on row lines. Keep a `G` key / `?grid` overlay.
- **All spacing, sizes and line heights are multiples of 8.** (Explicit exception: 4px between the greeting heading and its intro.)
- Main pane runs **edge to edge** (no max-width).
- **Top nav spans the full viewport**, is white, and **does not scroll** (sticky). Logo sits at its left end above the side nav; the side nav starts below it and is also fixed.
- Search in the top nav is **small** (384px wide, 40px tall); the primary message button and avatar sit **top right**.
- Side nav: the selected item's band **fills the sidebar width**; icons sit **flush with the logo's left edge**.
- Cards with a heading get a **header band on light grey**, full card width, divided from the content by a hairline.

## Type
- Three sizes: **16 / 21 / 36**. Newsreader **Medium** for headings and display; IBM Plex Sans for everything else. Line heights: 16/24, 21/24, 36/40.
- **Balance every line** (`text-wrap: balance`), except code.
- Intro text under a heading: max ~336px.
- **Two text colours only** (besides accents): dark `#161A17` for headings, light grey `#6A6E68` for everything else. Both must pass WCAG AA on every surface. **Use more light grey than dark.**
- Greeting is small (21px), 4px above its intro; ~24px below it to the next block.
- Nav type weight: top nav search 300, button/initials 400; side nav links 400, details 300. Their 16px icons use a 1.5px line to match.

## Alignment
- **Text aligns left, numbers align right.** In a row with text and a number, put them at opposite edges with the gap in the middle.
- Tables crop text from the right (`text-overflow: ellipsis`).
- Exception: **documents on record** aligns everything left.

## Buttons
- Use **primary (blue fill) buttons generously** for real actions.
- **Secondary buttons sit on grey** (`#EEF1F4`) with **no forward/arrow icons** unless they truly need one.
- Hover follows the interaction rule (5%); if asked for a more visible hover, ask how strong.

## Icons
- Lucide (ISC) redrawn: sharp corners, square caps, slanted 5.36° to match the brand cell.
- **Two tiers:** 16px beside text under 18px; 24px beside larger text. Info-tab icons are 36px with a 1.5px line.

## Named parts (shared vocabulary)
- **info-tab** — the four-stat bar. Vertical: icon (36px), 48px gap, figure, description. Padding top 16, bottom 24. Hugs its content.
- **user card** — the partner panel at the foot of the side nav.
- **documents on record** — the documents table card.
- **send us a document** — the upload card.
- **needs you** — the overview's action list (things only the client can do), in date order, each with a primary button.
- **ad-div / ad-card** — the objection notice; it was made a banner, then **removed** at the user's request. Don't bring it back unless asked.

## References
- When asked to improve the design, look at real products on Mobbin first and only adopt patterns that fit these rules (e.g. clickable stat cards, an action list, a shaded today column).

## Product behaviour (mock)
- Sign-up lets anyone in, with staged loading steps; the server simulates latency (0.7–1.2s) so loading states are real.
- Every side-nav option is a working page (Overview, Matters, Hearings & deadlines, Documents, Messages, Fees, Account).
