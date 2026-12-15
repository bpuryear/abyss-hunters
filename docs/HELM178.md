# Reading the helm and chart

V switches between **Chart** and **Exterior**. O toggles **Sidebar**. H switches helm size on supported desktop widths. **Orders** opens the briefing. The active view now takes keyboard focus when switching from the other view button. Closing a sidebar that contains the focused button returns focus to the toggle.

## Navigation

A regional exit has an area. The sidebar now shows straight-line distance to its edge and switches to metres for the last kilometre. The ETA is the predicted first entry on the battle clock. It can change with orders and conditions. It does not promise that the exit is open or the objective complete.

When stopped against shore, the helm reads **Shore stop** and hides the motion diamond. The current gauge still describes the water. During the first steps back into open water, ground speed excludes any drift the simulation blocked. A moving seabed scrape retains its course.

| Matched check | [0.177](evidence/core178/before/report.json) | [0.178](evidence/core178/play/report.json) |
|---|---|---|
| Opening chart | [8.09 km to centre, No ETA](evidence/core178/before/1152-chart.jpg) | [7.76 km to edge, Won’t reach exit](evidence/core178/play/1152-chart.jpg) |
| After Auto helm | [Previous control](evidence/core178/before/1152-guided.jpg) | [Switch to manual helm](evidence/core178/play/1152-guided.jpg) |
| Keyboard focus after V from a view button | Previous view | Active view |
| Toolbar failures | [22 of 48](evidence/core178/before/rail.json) | [0 of 48](evidence/core178/play/rail.json) |

The toolbar checks cover eight widths from 1152 to 1920 at 720 high, 100% and 120% in-game text scale, exterior and two chart layouts. They test button hit areas, clipping, overlap, required controls and clock wrapping. A separate controlled-clock run checked nine layout states apiece at 1152 × 720 and 1440 × 900, both directions of preference changes across reload, and switching to manual helm without changing heading or speed orders.

## Critique and limits

The independent reviewer found the active tab clearer and flagged that “Won’t reach exit” sounds inevitable. It is conditional on the current orders, as the tooltip explains. The exit still competes visually with the first task. The zoom presets can look like actions. A stress test using artificially long labels found timer overflow below 1152 pixels. Dynamic support combinations and focus after resizing through the 1100-pixel helm breakpoint remain unverified on this build.

All browser measurements used Chromium on Linux. This is an internal comparison. It provides no evidence of Mac frame rate or of player preference over other games.

## Reproduction

Run from the repository root with the previous standalone alongside the checkout.

```sh
npm test
npm run build && npm run offline && node tools/standalone.js
BASELINE=1 BUILD=../Abyss-0.177.0.html OUT=/tmp/old-layout node tools/layout178.mjs
BUILD=../Abyss-0.177.0.html OUT=/tmp/old-layout node tools/rail178.mjs
OUT=/tmp/new-layout node tools/layout178.mjs
OUT=/tmp/new-layout node tools/rail178.mjs
```
