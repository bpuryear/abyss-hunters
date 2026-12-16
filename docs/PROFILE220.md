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
- At crossings equal distances favor the earlier sample. Near the boat or at coarse scales use the graph. The plotted line samples every five seconds and can end a few seconds short of the final one-second forecast sample. Clearance covers the hull. The ring marks its reference point.

Run npm test, npm run build and npm run offline. With the prior artifact beside the checkout run the following.

```
BUILD=../Abyss-0.219.0.html node tools/linked220.mjs
node tools/linked220.mjs
node tools/profile-live220.mjs
node tools/standalone.js
```

All 1,123 tests passed. Standalone ran with zero external requests and no script errors. Internal desktop checks leave native M2 performance and blinded comparisons open.
