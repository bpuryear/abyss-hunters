# Inspecting the first forecast hazard · 0.184

In Open ocean press **Y** and change the depth order. The first forecast grounding, shore stop or hull stress now has a diamond on the projected keel and a matching button above the plot in the corner layout. The full layout places the button beside it. Click the button to move the cursor there, then use the arrow keys to inspect adjacent seconds. Moving the cursor leaves the hazard marked. The prediction follows the existing game simulation and updates when orders change. The button changes only the inspection cursor.

## What changed

The smaller profile compressed the hull limit into a thin dashed line. The three main traces now keep their widths in screen pixels as the graph scales. A fixed marker separates the first hazard from the movable cursor and the moment of least clearance. The first hazard can occur before the lowest clearance.

The former grounding notice labeled the floored predicted depth at contact as a maximum. That figure could be confused with a safe depth. The notice now suggests ordering a shallower depth. The graph still reports the predicted boat depth, rounded to the nearest metre.

## Verification

Compare [0.183](evidence/core183/play/deep-1152.jpg) with [0.184](evidence/core184/play/deep-1152.jpg). Reproduce with Linux Chromium.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/profile183.mjs
OUT=docs/evidence/core184/chart node tools/ahead169.mjs
node tools/standalone.js
```

The [corner run](evidence/core184/play/report.json) uses Home to inspect the present, clicks the hazard to inspect the projected grounding and then changes orders to clear it. The [chart run](evidence/core184/chart/report.json) checks pointer and keyboard input and advances the game clock. The scenario supplies a repeatable test. No encounter rules changed.

Independent internal review favored the new small plot for its matching warning strip and diamond at the intersection. After contact, the projected keel and seabed still overlap. A predicted loss can appear one second beyond the graph because the trace ends on the last surviving sample.
