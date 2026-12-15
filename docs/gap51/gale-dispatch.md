# A one-second difference at the helm

Open **Scenario setup → Dispatch**. Compare [Watch relief](../evidence/core133/1280/relief.jpg) with [Early recall](../evidence/core133/1280/recall.jpg). The boat is already moving. The crew has orders to dive after a minute of surface damage in a gale. One dispatch requires Sable within 900 m of the starting point at 03:00. The other requires her beyond it.

Move the order time with the slider or the arrow keys. Each row shows Sable at the check if you leave that order in place. The hull column rounds down to the nearest whole percent. Click the order to take over at the selected time. Press Space to run. The crew pauses play at repair completion. Check the clock before resuming speed.

The [earlier planner](../evidence/core133/old/planner.jpg) offered the crew drill after a breach. The [new planner](../evidence/core133/1280/planner.jpg) also lets you practice before a handover. An agent reading [the first draft](../evidence/core133/first/relief.jpg) could explain the options but hesitated over whether clicking committed an order. We changed the row controls and named the two departures. A second reader understood that clicking issues the order but wondered about undo. Starting repairs spends the kit immediately. To try a different branch, reopen Dispatch from the planner.

## What changed the outcome?

At 01:30, either stopping or repairing leaves Sable 845 m from the start at 03:00. That clears relief and misses recall. Try [waiting until 02:00](../evidence/core133/1920/later.jpg). Stopping then leaves Sable 1,092 m away. The repair restores full hull and costs one kit. Simply stopping leaves both kits and 87.25% hull.

| Exercise | Keep moving | When a stop or repair passes |
|---|---|---|
| Watch relief #45 | Miss | Issue at 01:00 through 01:36 |
| Early recall #60 | Pass | Issue at 01:37 through 02:00 |

[All 366 branch checks](../evidence/core133/timing.json) cover 61 seconds, two departures and three choices. Each journal was restored, its chart prediction compared with the position at 03:00 and its assignment result checked. Every passing branch cleared the return with a 16 kn order at 03:00 and no subsequent intervention. Repairs did not improve the binary result over stopping at the same instant. These are two selected departures with different seeds. They do not isolate a change of orders from all other differences.

## Why crew access matters

In 288 default North Auto starts without intervention, none of the 96 Sealed watches made a support job available before the check. On all 192 standard departures a job became available before assignment completion, between 04:15 and 08:15. Hull damage from the gale can justify a repair without opening a support job. Compare crew allocation on the standard departures separately.

[Cold Waters](cold-waters.md) motivates making the cost of an order apparent before committing. [Sea Power](sea-power.md) motivates keeping context alongside a decision. The remaining design risk is that this lesson teaches a single slider threshold. Test on unfamiliar departures without the comparison, then vary machinery availability independently. Keep assignment, condition, remaining crew time and eventual return separate.

## Reproduce the checks

Run `node tools/timing133.mjs` and `node --test dispatch-desk.test.js`. After building the offline game, run `WIDTH=1280 OUT=/tmp/small node tools/dispatch133.mjs` and repeat with 1920 and a different output directory. The [small run](../evidence/core133/1280/report.json) orders repairs at 01:30 in relief. The [large run](../evidence/core133/1920/report.json) starts at 02:00 in recall. Compare [relief at the check](../evidence/core133/1280/after.jpg) with [recall at the check](../evidence/core133/1920/after.jpg). These are automated tests with a controlled clock. They measure neither human understanding nor rendering performance.
