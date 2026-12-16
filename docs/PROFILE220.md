# Inspect the depth forecast on the chart · 0.220

## Live hazard selection · [Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2)

Select the warning in **Y** to track the first hazard on the current forecast. A filled diamond and pressed button show tracking. Select it again to stop. Arrow keys, Home, End and moving across the graph switch back to inspecting a relative time. Hover on the chart for a temporary preview. Clearing the hazard or closing the forecast ends tracking. This changes the display only. If orders change, the first hazard can change too.

The original fixed offset remains useful for comparing the next minute across different orders. It caused a mismatch after selecting a moving hazard. At 00:12 on the same Norwegian Sea patrol the [earlier cursor](evidence/live-cursor/before.jpg) showed +1:13 while the warning said +1:01. The [revised cursor](evidence/live-cursor/after.jpg) showed +1:01 on both the profile and chart. ArrowRight then selected +1:02. Five seconds later the cursor still showed +1:02 and the warning had advanced to +0:56. Heading, speed and depth orders stayed at 036°, 9 kn and 220 m through inspection, zoom, pan and measurement.

Run tools/profile-live220.mjs with Node after building the offline file. Compare the [earlier run](evidence/live-cursor/before.json) on 0865d63 with the [revised run](evidence/live-cursor/after.json). A reviewer mistook the pressed button for keyboard focus. The graph keeps the focus outline and responds to arrows. Distinguishing those states at a glance needs a human check.


A shallow spot in the six-minute profile used to leave the player guessing where it lay. A fixed endpoint only answers that question at six minutes. The new ring follows the selected second on the chart and exterior inset. It uses the same forecast as the profile, including the boat's turn.

Open **Y** and move over the profile or hover over the projected path. With the graph focused, use the arrows, Home or End. Hovering issues no order. Chart clicks retain their normal controls. Measuring hides the ring. Moving off screen never pulls the camera back.

## Checks and review

- [0.219](evidence/core220/before/ahead.jpg) and [0.220](evidence/core220/play/ahead.jpg) at +35 seconds. Six matched 1280 × 720 poses retained 036°, 9 kn and 38 m. Hovering picked the same second. An arrow then selected +36 seconds and leaving the chart preserved it. [Report](evidence/core220/play/report.json)
- Reviewers found the [first inset](evidence/core220/inset-first.jpg) ambiguous. The [revised inset](evidence/core220/play/inset.jpg) labels +6:00 where space permits and keeps the depth unit on one line.
- [Live test](evidence/core220/live/report.json) ordered a dive, inspected [first grounding](evidence/core220/live/ordered.jpg), advanced 12 seconds, zoomed, panned and measured. A focused selection stays at [the chosen offset](evidence/core220/live/focused.jpg). Selecting grounding again moves it from +1:13 to [the current +1:01](evidence/core220/live/later.jpg). The two amber marks can crowd each other. No unrequested helm changes or browser errors.
- At crossings equal distances favor the earlier sample. Near the boat or at coarse scales use the graph. The plotted line samples every five seconds and includes a shorter final segment when needed. Clearance covers the hull. The ring marks its reference point.

Run npm test, npm run build and npm run offline. With the prior artifact beside the checkout run the following.

```
BUILD=../Abyss-0.219.0.html node tools/linked220.mjs
node tools/linked220.mjs
node tools/profile-live220.mjs
node tools/standalone.js
```

All 1,123 tests passed. Standalone ran with zero external requests and no script errors. Internal desktop checks leave native M2 performance and blinded comparisons open.

## Keeping the chart warning visible

When a fixed inspection time moves past the first grounding, two overlapping rings can obscure the warning. Moving the cursor would give a false position. Instead the ring widens within 25 chart pixels and leaves the warning visible through a gap in its outline. The timestamp can switch sides. At the chart edge read the selected time on the graph.

Run `node tools/profile-live220.mjs` against the offline build. Compare the warning at +1:01 with the manual cursor at +1:02, then advance five seconds. The warning should still be readable at +0:56, the cursor should hold +1:02 and orders should stay at 036°, 9 kn and 220 m.

[Before](evidence/patrol-check/previous.jpg) and [after](evidence/patrol-check/offset.jpg) on the same 1280 × 720 chart. One blinded AI reader slightly preferred the wider ring and could still mistake +1:02 for the warning time. The graph lists both readings. At the inset edge the wider ring hides if it cannot fit. The time label also hides if its leader would cross the warning.

[Surfacing during the gale](evidence/patrol-check/storm.jpg) replaces grounding with storm damage. The ring previously showed a safe colour. The [browser test](evidence/patrol-check/report.json) now checks storm tracking at +0:41 and releases it after ordering 38 m. The previous test incorrectly expected surfacing to clear all hazards.

The chart and ruler now include the same final surviving second as the depth graph. In the gale replay the old ruler stopped at +40 s. The forecast now includes +42 s, verified against actual movement before the loss at +43 s. Run `node --test ruler-track.test.js profile-link.test.js` to check the endpoint and cursor geometry.

## Distinguishing two nearby times

[Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) · At 00:17, the first grounding lies 56 seconds ahead and the player is inspecting 62 seconds ahead. [The old chart](evidence/patrol-check/offset.jpg) could make the warning appear six seconds later. [The revised chart](evidence/inspection-time/offset.jpg) says “Cursor +1:02” only when the ring overlaps a chart warning for a different second. Tracking the warning itself keeps the short time. At the right edge the longer label can disappear sooner. The ring and graph retain the selection.

Two independent AI readers saw 245 × 125 crops in opposite orders. Both attributed the longer label to the selected position and found the bare time ambiguous. One could not tell from the crop what starts the clock. The crops cannot establish human comprehension during play.

[Live run](evidence/inspection-time/report.json) · [Chart and inset](evidence/inspection-time/inset.json). Reproduce with `OUT=results/inspection node tools/profile-live220.mjs` and `OUT=results/inset node tools/linked220.mjs`. Compare the chart symbol's own time, since coast stops and the current second can also appear in the depth graph.
