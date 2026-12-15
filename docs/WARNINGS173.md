# Keeping depth warnings visible · 0.173

The old interface treated an active grounding as part of the control hint. Selecting Add waypoint then replaced the instruction to ascend. The same space also served pause reasons and Next event. The revised interface reserves the top of the chart for the active hazard and puts the controls below. This avoids repeating a safety message in every tool. A normal pause now uses neutral text.

## Matched check

On a Norwegian Sea departure at 1280 × 720, order 220 m depth. Check each elapsed second. Pause at first contact and open Add waypoint without advancing the clock.

| State | [Previous run](evidence/core173/before/report.json) | [Revised run](evidence/core173/play/report.json) |
| --- | --- | --- |
| Order issued | Seabed in 01:13 | Grounding in 01:13 |
| Grounded at 01:13 | Warning shared the pause hint | Warning above the chart |
| Add waypoint | [Only the plotting hint remained](evidence/core173/before/plot.jpg) | [Grounding and plotting both visible](evidence/core173/play/plot.jpg) |

The profile now lists the hull limit at helm depth. The keel sits 5 m deeper, labelled beside the keel reading. Both the plotted boat and the dashed pressure threshold use keel depth. The right column refers to the selected second, which can differ from the current helm. The pressure threshold can fall as the boat takes damage. The maximum depth in a grounding forecast is the deepest whole metre at the predicted bottom, independent of pressure.

## Navigation labels

A reviewer sampled four frames from [the earlier patrol recording](evidence/core166/patrol.mp4). “Transit” with a distance looked like a second waypoint. Regional charts now label the public crossing vessel by the same name shown in the roster. The roster calls its role “Traffic”. The roster and camera use the existing public record. No additional units become visible.

In the Norway departure the previous map label, map key and exit strip all repeated “Step 2” while the orders said “Step 1 of 2”. The chart now gives the exit name and the key calls the symbol “Exit”. The objective panel retains the sequence. The recenter control reads “Center on Sable”. The [reference review](REFERENCES.md) informed the decision to keep the scale and recenter controls visible. No fresh competitor gameplay was available for this comparison.

## Reproduction

Build the single file with npm run build and npm run offline. Run npm test and the following from the project root.

```sh
AUDIT=1 BUILD=../Abyss-0.172.0.html OUT=docs/evidence/core173/before node tools/ground172.mjs
AUDIT=1 OUT=docs/evidence/core173/play node tools/ground172.mjs
AUDIT=1 EXTERIOR=1 WIDTH=1152 OUT=docs/evidence/core173/exterior node tools/ground172.mjs
CHECK_LABELS=1 CHECK_HELM=1 OUT=docs/evidence/core173/watch node tools/watch164.mjs
node tools/standalone.js
```

## Camera check and remaining issues

The [chart](evidence/core173/watch/traffic.jpg) and [observer view](evidence/core173/watch/crossing.jpg) identify Royal Viking Star. Selecting a chart row leaves the camera on Sable. In External, choose Traffic to observe the ship and Home to return. The [browser run](evidence/core173/watch/report.json) exercised both actions. The helm stayed assigned to Sable.

Independent review at 1152 and 1280 px found the chart labels legible. At 1152 px the pause hint wraps its last word. The bottom edge of the exterior contact button can clip with the profile open. The [exterior test](evidence/core173/exterior/report.json) measured horizontal overflow only for the depth readouts and warning.
