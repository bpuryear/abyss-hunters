# Keep the helm in reach

On the [previous chart](../evidence/core125/old/chart-closed.jpg), a reader correctly identified the action to return to North. The stalled test in the [shore trial](shore.md) had searched for the exterior control. In contrast, the [open exterior report](../evidence/core125/seaOld/open.jpg) actually hid the action. Folding the panel [brought it back](../evidence/core125/seaOld/folded.jpg). The speed-only button stayed visible throughout. In [watch #63](command.md), speed alone still missed the passage.

## A single place to give the order

The [Cold Waters study](cold-waters.md) identifies delegated movement and stable command locations as ways to reduce supervision. The [Sea Power study](sea-power.md) records a world view, chart and detailed report sharing one desktop in Stormbirds’ preview. We tested a smaller question in Abyss. Can you give a helm order while inspecting a civilian ship, then release it without changing what you are watching?

In Open ocean Sealed watches, the control next to the active watch now stays on screen in [Chart](../evidence/core125/play/chart-closed.jpg), [folded Chart](../evidence/core125/play/folded-closed.jpg), [External](../evidence/core125/sea/open.jpg) and [folded External](../evidence/core125/sea/folded.jpg). Click it or use **A**. The action depends on what the boat is doing. The old Event cuts preference remains in Options. Other assignments keep their existing controls.

In #9, [releasing Auto](../evidence/core125/play/chart-auto.jpg) leaves 017° and 16 knots ordered. It does not restore the previous 036° and 9 knots. At a [stopped waypoint](../evidence/core125/orders/waypoint.jpg), resuming follows W1. [Releasing Auto](../evidence/core125/orders/resume.jpg) clears that waypoint and the planned stop, [retaining 142°](../evidence/core125/orders/release.jpg). A straight course on those settings can still miss North.

## Will Auto cost the watch?

In [Relief #6](../evidence/core125/orders/relief.jpg) at 01:00, the current order projects 834 m from the start at 03:00. The requirement is to remain within 900 m. Auto projects 1,234 m. Compare [Recall #3](../evidence/core125/orders/recall.jpg), which requires getting outside the same ring. The two commands trade places.

| Dispatch | Keep manual at 9 knots | Engage Auto at 01:00 |
|---|---:|---:|
| Recall | 0 of 45 passed | 45 of 45 passed |
| Relief | 51 of 51 passed | 0 of 51 passed |

All 192 station checks and 12 additional boundary branches matched the projected result and whole-metre distance. In #6, after a stop on Auto at 01:00, resuming at 02:07 misses by seven metres. At 02:08 the boat stays inside by one metre. [Results](../evidence/core125/auto.json). The forecast assumes unchanged orders and no further damage. This historical sample measures the 03:00 check alone. The scripted distinction between Recall and Relief remains easy to solve.

An independent internal reader correctly interpreted both projections but initially found the six-minute path confusing because it continued outside the ring. Compare [before](../evidence/core125/beforeMark/relief.jpg) and [after](../evidence/core125/orders/relief.jpg). The main chart marks the exact check position where there is room to separate it from Sable. During plotting and route previews the marker yields to the proposed course. The dispatch stays sealed until 01:00.

## Regression checks

* [Old chart](../evidence/core125/old/live.json) and [new chart](../evidence/core125/play/live.json). Confirm that cancelling Compare routes preserves heading and speed. Use the mouse and keyboard, then repeat with the panel folded. [Narrow desktop](../evidence/core125/narrow/live.json).
* [Old exterior](../evidence/core125/seaOld/live.json), [first layout](../evidence/core125/sea/unpinned.json) and [revised exterior](../evidence/core125/sea/live.json). The first design moved 32 pixels vertically when folded. Check the button bounds, camera lock, Fjord report, pause, clock and 4× rate through each change.
* [Station and waypoint checks](../evidence/core125/orders/live.json). Restore journals, check Auto on both dispatches and verify W1 resume and release. Ctrl+A must leave the speed order untouched.

Run `node tools/auto125.mjs`. After the offline build, run `node tools/helm125.mjs`, `node tools/helmsea125.mjs` and `node tools/station125.mjs`. For the earlier desktop captures, set BASELINE=1 and BUILD to the 0.124 HTML for the first two browser tests. Set OUT to a separate directory for each run.

**Next decision.** Take this interaction into matched player trials. Compare time to resume and release, unintended orders and the ability to name the projected position. Check the main encounter separately. Success in Sealed watch gives little evidence about a first-time player's experience of the rest of Abyss.
