# Regional orders and departure

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for a chart with one selected assignment and one contextual action. From Reference → Theatres and ships, choose a region and open orders. [Previously](evidence/region-orders/before.jpg) every row had two immediate departures. Now the [numbered markers](evidence/region-orders/0-board.jpg) change the briefing. Arrow keys, Home and End move among available assignments. Tab reaches Quick start or Sail approach. The next Tab reaches the only departure button.

The forecast keeps all five days and three rows visible. Selecting an assignment shows its effect and today's change in return distance. Quick start previews the patrol limit and closure. Sail approach shows when dispatch occurs and both possible patrol limits. The player commits to Direct or Tender at dispatch.

## Replays

- [Before](evidence/region-orders/before.json) and [after](evidence/region-orders/report.json) in offline Chromium. The four boards exposed six launch buttons each before the change. The candidate matched all 60 weather cells and all 12 Quick start briefings against the game functions. Assignment and route changes triggered no storage writes. A [synthetic day-two save](evidence/region-orders/cleared.jpg) skipped the completed middle assignment in both directions.
- At 960 × 600 and 120% text the old board scrolled 366 px after refit. The [new day-two board](evidence/region-orders/refit.jpg) kept the chosen departure mode. [Regional](evidence/region-orders/widths.json) and [base Breakwater](evidence/region-orders/base-widths.json) boards fit at seven widths from 960 to 1920 and two text sizes with disclosures closed.
- In the Norwegian Sea, the keyboard replay reached [dispatch](evidence/region-orders/2-dispatch.jpg) at 08:31 and [arrival](evidence/region-orders/4-arrived.jpg) at 22:45 via Tender. Focus moved from speed to Direct, from Tender to Pause and from speed to Begin patrol. Broken convoy opened with 04:25. Mediterranean Quick start opened the same assignment with 04:40.
- The [Western Pacific two-tab replay](evidence/region-orders/conflict.json) preserved the newer passage through stale Pause, Cancel and Escape. Re-entry restored 02:46. Cancelling from the current tab restored the original board through page exit.

Reading every closure takes more selections than before. At the shortest height dispatch shrinks the map to keep the two route cards visible. Independent first-time player comprehension and Mac performance remain unverified. These replays cover the existing fictional game rules.

## Reproduce

Run with Chromium installed or set CHROME to its executable path. For the baseline use the offline build from 46ae6d4.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/region-before.html OUT=results/region-old node tools/region-orders.mjs --baseline
node tools/region-orders.mjs
node tools/north-widths.mjs --regional
node tools/north-widths.mjs --breakwater
node tools/board-voyage.mjs
```
