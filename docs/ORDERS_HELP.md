# Battle orders help · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## Can I read the assignment and still find the controls?

In both replays, select the chart task and open the briefing in Orders. The heading gets focus and Enter leaves the decision alone. Tab to **Helm and chart controls**. Enter expands the section and scrolls its explanation into view. Space collapses it. Escape dismisses the briefing.

The table measures vertical scroll distance in CSS pixels inside the closed-up briefing at 960×600 with 120% text. The expanded help intentionally scrolls.

| Restored save | [Previous build](evidence/orders-help/before.json) | [Current build](evidence/orders-help/after.json) | Expanded |
| --- | ---: | ---: | --- |
| Broken convoy at 08:00 | [105](evidence/orders-help/convoy-before.jpg) | [0](evidence/orders-help/convoy-initial.jpg) | [Help](evidence/orders-help/convoy-expanded.jpg) |
| Open ocean at 02:40 | [119](evidence/orders-help/ocean-before.jpg) | [0](evidence/orders-help/ocean-initial.jpg) | [Help](evidence/orders-help/ocean-expanded.jpg) |

The other six sizes fit both before and after. The new replay checks keyboard expansion, collapse, pointer reopening and Escape on both saves at every size. The paused clock and stored data survived all 14 cases. [Arrival watch](evidence/orders-help/decisions.json) checks the separate 03:30 and 05:30 decisions, including Tab order and journal replacement.

An independent replay with seed 1987 at 00:00 found the same improvement at 960×600. Emulated touch exposed a cost. The control moved from y=416 to y=232 when opened to reveal the text. To collapse it by touch the player has to move their finger. Keyboard focus remained on the summary. The longer briefing can scroll above the visible area during expansion. First-time discovery, physical touch, screen reader output and other saves remain unverified.

## Replay

Run the baseline against the offline file built at e4c5c52. The JSON records the SHA-256 digest and version of Chromium. The two fixtures come from the stored convoy withdrawal and regional patrol journals. No journal is rewritten by the help test.

```sh
BUILD=/tmp/orders-before.html OUT=results/help-before node tools/orders-help.mjs --baseline
npm test
npm run build && npm run offline
OUT=results/help-after node tools/orders-help.mjs
OUT=results/help-decisions node tools/convoy-orders.mjs
```
