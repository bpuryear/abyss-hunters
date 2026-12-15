# Should Sable stop now?

**Choose patrol → Repair run · 15:43.** The watch is over and Sable has storm damage. The North circle requires 210 consecutive seconds. Traffic blocks credit until 16:33. You have two kits. Decide whether to repair now, keep moving or wait inside.

The drill loads genuine orders from Sealed watch #60. It does not write to your save slot. [Open the planner](../evidence/core120/play/planner.jpg) or compare the two possible stops before reading the results.

## What changes in one second

| When you begin | Where you stop | At the end of the repair | If you leave the engines off | If you order 16 kn immediately after work |
|---|---|---|---|---|
| [15:43](../evidence/core120/play/outside.jpg) | 1.89 m outside | 16:43 · zero credit | Time expires | Clear at 20:16 |
| [15:44](../evidence/core120/play/inside.jpg) | 6.34 m inside | 16:44 · 12 s credit | Clear at 20:02 | Progress resets at 18:19. Time expires. |
| [16:37](../evidence/core120/live/damage.jpg) | 129.81 m inside | 17:37 · 65 s credit | Clear at 20:02 | Progress resets at 18:57. Time expires. |

**Try the second row.** Use Step +1s in Damage control. The simulation advances a single second and stays paused. The estimate changes from outside to inside. Order Repair hull, resume time and let Sable stop. The [end record](../evidence/core120/play/result.jpg) shows the boat entered at 16:09, the passage reopened at 16:33 and the repair finished at 16:44. Both endpoints count, so those twelve credited seconds include the reopening tick. Return to the helm and set speed if you stop outside.

## What the crew changed

In the [old panel](../evidence/core120/old/damage.jpg) a clean compartment diagram gave little reason to expect hull damage. The [updated panel](../evidence/core120/live/damage.jpg) shows hull condition independently of water and room failures. The Damage screen now accepts a hull repair even when all three rooms are sound. Compare [work underway](../evidence/core120/live/ordered.jpg) with [work complete](../evidence/core120/live/complete.jpg). The counter rises from 5 to 65 during 60 seconds of repair. The hull recovers from 87.25 to 100 and one kit remains.

The [twelve branches](../evidence/core120/fork.json) include a stop without spending a kit. That reproduced the same split between 15:43 and 15:44. Keeping the original helm orders also won at 20:02 with a damaged hull and both kits. **This passage demonstrates the cost of stopping. It gives the captain little reason to repair.** These samples were selected around a known boundary and cannot establish how often it matters.

## How to judge the design

[Cold Waters](cold-waters.md) motivates keeping long-running commitments visible. [Sea Power](sea-power.md) motivates giving a selected vessel enough context to act. The experiment here puts the port restriction, repair timing and braking distance on one screen. Two agents independently read [the earlier outside view](../evidence/core120/drill/outside.jpg) and [inside view](../evidence/core120/drill/inside.jpg). Both correctly located the stop and understood simultaneous credit. Both questioned what “transit” meant. The release names traffic as the cause. Test that revision with new players.

The next depth test should compare completed patrols in which preserving a kit and restoring hull condition have different consequences. Require at least one outcome that a speed order alone cannot reproduce. Avoid adding more one-second timing challenges.

Reproduce with `node --test repair-run.test.js` and `node tools/fork120.mjs`. With the offline build ready, run `STEP=1 OUT=/tmp/approach node tools/launch120.mjs` and `OUT=/tmp/hold node tools/desk120.mjs`. The [playthrough](../evidence/core120/play/launch.json) and [per-second browser record](../evidence/core120/live/desk.json) include the build hashes. The [earlier control](../evidence/core120/old/desk.json) uses 0.119.

## How well does the stop estimate travel?

The [approach sweep](../evidence/core120/brake.json) covers 128 route starts from Sealed watches in departures 1–192. The same weather exposure produced 42 damaged approaches. Starting work at three distances on each approach gave 126 trials. All 93 completed jobs matched the projected circle distance in the simulation. In 33 other trials the 12-second hold finished before the repair, so the forecast describes a stop the player may never reach. Never assume a kit will restore hull condition before a patrol ends. The projection shares the game's movement rules and excludes new incidents. Run `node tools/brake120.mjs` to repeat the check.
