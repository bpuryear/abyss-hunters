# Breakwater orders and refit

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requests one selected assignment and a separate departure action. Campaign → Breakwater uses the existing five-day schedule. The chart is a schematic of the three assignments. Its markers do not show live vessel positions.

## Review before departure

[Previously](evidence/breakwater-map/before.jpg), clicking any assignment row immediately began a patrol. Now choose Petrel, Kelda or Skeld. Arrow keys skip completed assignments. Home and End reach the first and last available choices. Tab goes to [Sail for the selection](evidence/breakwater-map/sail-focus.jpg). Only activating Sail starts a patrol. The selected briefing shows the time limit, return requirement and effect of completing that assignment.

The [baseline](evidence/breakwater-map/before.json) and [candidate](evidence/breakwater-map/report.json) use offline Chromium. All three choices matched the existing assignments and clocks without changing storage. Broken convoy [started with 04:40](evidence/breakwater-map/sailing.jpg). A synthetic [day-two save](evidence/breakwater-map/cleared.jpg) with Kelda complete verified both directions of keyboard navigation. A Refit in another tab blocked a stale departure and [focused Reload board](evidence/breakwater-map/stale.jpg).

## Cost of a day

The [refit replay](evidence/breakwater-map/refit.json) starts a fresh operation and selects Skeld. Refit keeps that selection on [day two](evidence/breakwater-map/day2.jpg). A second refit leaves [zero spare days](evidence/breakwater-map/day3.jpg). The [next confirmation](evidence/breakwater-map/warningEscape.jpg) defaults to Return to orders. Escape and Enter independently restored the selection and focused Refit without changing the saved bytes. Explicit acceptance [ended the operation](evidence/breakwater-map/loss.jpg) with the reason provided by the game.

## Layout and limits

At 960 × 600 and 120% the [old board](evidence/breakwater-map/old-narrow.png) extended 197 px below its scroll area. The first candidate [lost contrast on hover](evidence/breakwater-map/hover-loss.png) and opening day two clipped the footer. [Selected labels retain their fill](evidence/breakwater-map/hover.jpg) and the [collapsed log shares the footer](evidence/breakwater-map/narrow.jpg). Across 14 width and scale combinations each, [Breakwater on day two](evidence/breakwater-map/widths.json) and [North Line](evidence/breakwater-map/north.json) had zero panel overflow with disclosures closed.

[Two-tab board checks](evidence/breakwater-map/boards.json) and in-game manual patrol replays preserved the newer turn in both campaigns. The [Western Pacific passage](evidence/breakwater-map/voyage.json) reopened at 02:47 after a stale Escape and kept the cancelled state through page exit.

Comparing three effects takes more selections than reading the old rows. Whether unfamiliar players understand spare days or choose better assignments still needs independent player testing. Regional boards retain their five-day forecasts and separate passage choices.

## Reproduction

Use the offline file from 1b3db96 as the baseline. The other commands use the current build.

```sh
BUILD=/tmp/break-before.html OUT=/tmp/break-old node tools/breakwater-map.mjs --baseline
npm run build && npm run offline
npm test
OUT=/tmp/choices node tools/breakwater-map.mjs
OUT=/tmp/refit node tools/breakwater-refit.mjs
OUT=/tmp/operation node tools/north-widths.mjs --breakwater
OUT=/tmp/north node tools/north-widths.mjs
OUT=/tmp/boards node tools/dialog-identity.mjs
node tools/board-manual.mjs
OUT=/tmp/voyage node tools/board-voyage.mjs
```
