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

## Repeat click and tap · [roadmap follow-up](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7765406219)

The first replay found the summary by selector after it moved. The new replay records its initial center, opens help, waits two animation frames and clicks the original point again. It repeats this with emulated touch. Before the fix, the [second input missed 28 times](evidence/orders-help/moving.json). After the fix, [all 28 closed help](evidence/orders-help/fixed.json). Movement was at most 0.55 CSS pixels. Both inputs retained focus on the summary. Both fixtures had zero initial overflow across all seven sizes.

| Save at 960×600, 120% | Previous movement | Current movement | Closed and open views |
| --- | ---: | ---: | --- |
| Broken convoy 08:00 | 195.67 px | 0.02 px | [Closed](evidence/orders-help/convoy-fixed-initial.jpg) · [Open](evidence/orders-help/convoy-fixed-expanded.jpg) |
| Open ocean 02:40 | 216.44 px | 0.55 px | [Closed](evidence/orders-help/ocean-fixed-initial.jpg) · [Open](evidence/orders-help/ocean-fixed-expanded.jpg) |

The dialog grows up from its bottom edge. The explanation and toggle share a shaded background and a left rule. The toggle reads Hide while open. Browsers without support for the details content pseudo-element keep the native disclosure and may still move the toggle. The game’s existing keyboard reveal logic is unchanged.

Enter on the heading leaves the briefing open. Tab to Helm and chart controls, press Enter, Space and Enter again, then Escape. The test checks the expanded bounds, footer hit areas, focus returning to the briefing opener, held clock and unchanged storage. The [03:30 and 05:30 decisions](evidence/orders-help/fixed-decisions.json) separately exercise both choices and their saved journals.

An independent compact replay repeated a tap away from center and retained focus without invoking Withdraw. The explanation can still appear associated with Saving and returning above it. The green keyboard focus outline can blend into the open row. The top of Routes and timing scrolls partly out of view on expansion. For the next human study, ask “How do you pan the chart?” Record unaided discovery and which heading players associate with the explanation. Physical touch, Safari and human comprehension remain open.

To compare, use the replay commands above with the 2ee6b31 standalone as the baseline.
