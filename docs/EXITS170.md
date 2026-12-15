# Exit names · 0.170

In Convoy crossing, press Q to compare both exits. The dotted course is the current order and the gold course is the proposed change. Check the destination and arrival time, then switch exits or press Esc. Switching resets the exit timer.

## What was confusing

The old chart called one destination North passage and the other Outer reach. Both are north of departure. An independent reader pointed out that the second can be farther north. North and Outer also sounded like steering instructions when the helm shortened the names. The chart already places the first destination east of the second. Both now use the same East exit and West exit labels as the regional charts. Their coordinates and timing have not changed.

The old departure code issued a route change before the player touched the helm. The log consequently said the boat had changed course, and an older line could still direct the player to the opposite exit. Offshore departures now set the initial destination directly. The original short patrol format still records a tick-zero diversion as an explicit command, which preserves replay compatibility. Only a real switch produces a route change in the log.

The separate route trial has two paths leading to one exit. It labels the top and bottom paths North and South. Campaign titles such as Sound Passage remain proper names.

## Evidence

| Check | Earlier build | Current build |
| --- | --- | --- |
| Opening chart | [0.169](evidence/core170/before/chart.jpg) | [0.170](evidence/core170/play/chart.jpg) |
| Q at 00:00 | [0.169](evidence/core170/before/compare.jpg) | [0.170](evidence/core170/play/compare.jpg) |
| Resume | [0.169](evidence/core170/before/restored.jpg) | [0.170](evidence/core170/play/restored.jpg) |

The comparison uses seed 1987 at 1280 × 720. In both runs West is 18:38 away and East is 15:47 away. The first screen called 15:58 a possible finish before the initial objective was complete. The revised comparison keeps the 2 min 51 s arrival difference and hides that finish estimate. A first revision also suppressed warnings when flooding would end the patrol before the required stay. Regression tests caught this. Those warnings are retained.

The browser test pins only the starting draw, captures visible UI and chart labels, checks the saved journal against the previous release, reloads and confirms the change to East exit. The [switched chart](evidence/core170/play/switched.jpg) shows the updated helm and objective. [Save tests](../legacy-exits.test.js) cover the older full-state format separately.

The full suite passed 889 tests. The first extra quick start check timed out capturing a screenshot. The retry used the same software canvas setting as the paired checks and [passed](evidence/core170/quick/report.json). After an actual route change the confirmation can appear both in the current report and in the log.

## Reproduce

Run npm test, npm run build and npm run offline, followed by these commands.

```sh
BUILD=../Abyss-0.169.0.html OUT=docs/evidence/core170/before node tools/routes170.mjs
node tools/routes170.mjs
WIDTH=1152 OUT=docs/evidence/core170/small node tools/routes170.mjs
OUT=docs/evidence/core170/regional node tools/ahead169.mjs
OUT=docs/evidence/core170/quick node tools/quick96.mjs
node tools/standalone.js
```

Reviewers examined the running game captures, the project's earlier gameplay recording and its [reference studies](REFERENCES.md). No new competitor footage or blinded human preference result was available.
