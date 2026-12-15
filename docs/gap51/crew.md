# A dry boat or a third kit?

**At 03:03 the Workshop crew have done three seconds of work. Water in Drive has reached 51%, suspending the job.** They need another 42 seconds. You have 57 seconds of crew time. Which job can you afford while the compartment drains?

Choose [Plan battle → Crew drill · 03:03](../evidence/core108/drill/planner.jpg). This opens the [paused support deck](../evidence/core108/drill/initial.jpg) at a fixed point in coastal encounter 1. The game reconstructs the first three minutes from ordinary orders. The drill ignores the planner selections, leaves your existing save alone and continues as a normal single battle. Start it again from the planner to repeat the situation.

## Play both choices

1. **Try Stores.** Assign Stores, run at 1× and pause after 16 seconds. At [03:19](../evidence/core108/drill/support.jpg), the crew has 41 seconds left. Workshop needs 42. Even if Drive dries out, the crew can no longer finish the kit. Return to the helm and press **K** to see [when the shortfall began](../evidence/core108/drill/log.jpg).
2. **Try Quarters.** Assign Quarters. Return to the helm, press **B** to start pumping and **Shift+D** to return to Support. Run 15 seconds. At [03:18](../evidence/core108/kit/ready.jpg) Quarters has finished and Drive has reopened. Assign Workshop. It keeps its first three seconds of work and finishes [kit three at 04:00](../evidence/core108/kit/kit.jpg). The [crew record](../evidence/core108/kit/log.jpg) shows all 60 seconds spent.

## What the choice actually costs

For a fair comparison, start the pumps in both runs at 03:03. In the [matched incident](../evidence/core108/actual.json), leaving the held assignment alone left 102 of 600 water units aboard at 04:03. Quarters left 57 and Stores left zero. Stores also consumed 30 seconds, leaving Workshop 15 seconds short. All eight combinations of support job and pump state survived that minute. A separate [browser run](../evidence/core108/kit/review.json) and replay test confirmed that resuming Workshop after Quarters produces the extra kit. The [Stores browser run](../evidence/core108/drill/review.json) had pumps off and stopped at the first shortfall.

This tests a resource tradeoff. The outcomes have yet to demonstrate a difference in the player's chances of completing the battle. There is no new flooding model or persistent inventory between voyages.

## Where the interface misled the player

The [old deck](../evidence/core108/short-before/support.jpg) said Workshop was closed. It omitted the permanent shortfall while the room was flooded. The [revised deck](../evidence/core108/short/support.jpg) shows both. The [old watch](../evidence/core108/short-before/log.jpg) reported the suspension but gave no account of the remaining work. The [new watch](../evidence/core108/short/log.jpg) reports progress and the crew budget at the selected second. Use the arrows beside Crew to find changes in assignment, room access and affordability.

The [Cold Waters study](cold-waters.md) highlights the value of linking an incident to a room. The [Sea Power study](sea-power.md) highlights the value of keeping the chart visible while handling a report. In Abyss the [previous held view](../evidence/core108/before/inspect.jpg) left players to infer the crew's earlier condition from a later message. The [revised view](../evidence/core108/held/inspect.jpg) shows Workshop held at 05:55 while the scene remains paused at 06:02. The [live button](../evidence/core108/held/held.jpg) identifies a water hold.

Two independent agents read anonymized stills of the old and intermediate interfaces in opposite orders. Both identified the one-second shortage only in the revision. Both noted the apparent conflict between a later report and an earlier crew reading. The final design repeats the selected time beside Crew and marks later reports with an arrow. A separate [switch test](../evidence/core108/switch/previous.jpg) jumped from completion back to the first sample of a reassignment. At 1280 × 720 the expanded information leaves only about two reports visible at once.

## Challenge the conclusion

A separate agent tested 864 synthetic three-leak cases with no starting kits. One crew tried Workshop first and then Quarters. The other switched to Quarters at the second leak and then tried to resume Workshop. Both used a kit as soon as one existed. A third crew did no support work. No other intervention was allowed.

| Observation time | Only Workshop first survived | Only interruption survived | Both survived | Neither survived |
|---|---:|---:|---:|---:|
| [180 seconds](../evidence/core108/grid.json) | 328 | 8 | 324 | 204 |
| [240 seconds](../evidence/core108/late.json) | 286 | 6 | 210 | 362 |

The idle baseline never survived. The original 432 dry starts produced **zero** unique interruption wins. The agent then added 432 cases with water already in the first bay. All eight early interruption wins came from that exploratory addition. The synthetic test isolates the flood clock. It cannot establish normal play frequency, human preference or the performance of the automatic watch.

## Next test

Keep the current jobs. Follow both resource outcomes to the next incident in an ordinary voyage, recording crew interruptions, water, kits spent, time lost and final outcome. Include the existing automatic watch as a control. Test whether a first-time player can identify the cost of the switch before committing. If the later incident rarely makes the extra kit useful, revisit the timing of consequences before adding another assignment. See the [roadmap](roadmap.md).
