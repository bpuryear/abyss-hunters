# North Line assignment selection

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for a strategic map with one selected assignment and contextual departure. North Line retains its existing turn clock. There is no invented calendar date. Breakwater and regional orders are separate flows.

## Player route

Campaign → North Line starts with the announced push selected. Pick another sector on the chart or use the arrow keys. Home and End reach the two outer sectors. Tab moves directly to Sail and Shift+Tab returns to the selected sector. The rust arrow stays on the threatened sector. The filled label and the departure button identify the selection.

[Before](evidence/north-map/before.jpg), choosing any of five rows immediately launched a patrol. [Now](evidence/north-map/board.jpg), the player can inspect projected results without starting the clock or writing a turn. Comparing relief across all sectors takes additional selections. The former table showed all five at once.

## Replay evidence

- [Baseline](evidence/north-map/before.json) and [candidate](evidence/north-map/report.json) use offline Chromium at 1280 × 720. All five selections matched the duty, relief clock, control and balance calculated by the existing rules. [Hest](evidence/north-map/chosen.jpg) [launched with 05:50 relief](evidence/north-map/sailing.jpg). A second tab's Refit then blocked a stale departure from Sula and [focused Reload board](evidence/north-map/stale.jpg).
- At 1280 × 720 the chart grew from 507 × 183 to 826 × 299 CSS pixels. At [960 × 600 and 120%](evidence/north-map/narrow.jpg), it grew from 416 × 150 to 588 × 212. Sector status grew from about 8.3 to 14.6 px. The first review caught a missing reserve limit, now shown beside Covered refit.
- [First width check](evidence/north-map/widths-first.json) found 31 px of vertical overflow at 1920 × 720 and 120%. Capping width on short displays fixed it. [All 14 final checks](evidence/north-map/widths.json) had zero panel overflow and every button passed its center hit test with Sula selected and campaign rules collapsed.
- On the same turn ten fixture, Refit ended the campaign and Covered refit reached turn eleven. The spent reserve stayed disabled after reload. Automated last-turn checks cover both projected verdicts, terminal screens and the absence of stale departure controls.
- [Two-tab replay](evidence/north-map/boards.json) preserved the newer North Line and Breakwater turns across Escape, Keep, title re-entry and stale Refit. Manual patrol checks passed for both boards.

These checks measure layout, actions and saved state. Unfamiliar players have yet to compare the two ways of finding a suitable assignment. Screen-reader output and Mac performance are still unverified.

## Reproduce

Use the offline artifact from 6aa013f for the baseline and the current offline build for the remaining replays.

```sh
BUILD=/tmp/north-before.html OUT=/tmp/north-old node tools/north-map.mjs --baseline
npm run build && npm run offline
npm test
OUT=/tmp/north-map node tools/north-map.mjs
OUT=/tmp/north-widths node tools/north-widths.mjs
node tools/reserve.js
node tools/standalone.js
node tools/board-manual.mjs
OUT=/tmp/north-dialog node tools/dialog-identity.mjs
```
