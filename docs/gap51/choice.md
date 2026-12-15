# Can I choose a different assignment on the next patrol?

**Use Choose patrol → Open ocean → Assignment.** The title shortcut still starts #1987 live. In older chapters, “Plan battle” refers to the same planner. The planner remembers one encounter number per assignment until you close it.

| Selection | Standard battle | Sealed watch |
|---|---|---|
| First start | Live exterior | Paused chart |
| What changes | Complete the standard assignment, then clear a passage | Orders arrive at 01:00. Your position at 03:00 determines whether you can proceed |
| Calm | #1 | #6 |
| Settled | #197 | #9 |
| Gale | #92 | #15 |
| Another draw | Roll battle | Roll watch |

A weather preset sets a specific encounter number. Rolling again keeps the assignment and draws a different number. It can change the weather and passage conditions. Typing an exact number restores its original assignment, including old numbers shared by other players. Rolling does not guarantee a materially different challenge.

## What the first version got wrong

On [0.115](../evidence/core116/old/battle.jpg), a new player had to notice Watch #15 on the Gale button. The [first revision](../evidence/core116/current/battle.jpg) added two controls above the weather presets. Two separate agents each saw one image and both picked the scenario tabs when asked how to change assignment. A third reader saw the [labeled revision](../evidence/core116/final/battle.jpg) and correctly identified Sealed watch and Roll battle. These are agent readings of stills. Unprompted discovery and human preference remain open.

The [earlier debrief](../evidence/core116/play/result.jpg) also left a reviewer unsure what would carry over. After reading [the next version](../evidence/core116/patrol/result.jpg), a separate agent could identify which launch was live or paused but remained unsure whether the objective changed. The final hint adds the 01:00 orders and 03:00 position check. New departures keep the initial passage, helm setting and repair detail. They discard progress. Restart replays the original departure. Retry from log uses an earlier selected moment.

## Follow the run

From [the title](../evidence/core116/launch/title.jpg), open [the planner](../evidence/core116/launch/battle.jpg). Select [Sealed watch](../evidence/core116/launch/watch.jpg), Gale #15, North and Auto. The [departure](../evidence/core116/complete/plan.jpg) begins on a paused chart. Follow [the recall](../evidence/core116/complete/orders.jpg), [03:00 check](../evidence/core116/complete/handover.jpg), [pilot transfer](../evidence/core116/complete/pilot.jpg) and [result](../evidence/core116/complete/result.jpg). The [next battle](../evidence/core116/complete/next.jpg) and [next watch](../evidence/core116/complete/watch.jpg) are separate starts. The test finishes only the original watch.

The [Cold Waters study](cold-waters.md) distinguishes variety in obligations from variety in conditions. Making the second obligation accessible exposes a gap. The standard battle still repeats its core task. Compare voluntary second starts across both assignments and record whether players change plans, finish and return. Count exact restarts separately.

## Repeat the checks

Run the production and offline builds, then run `node tools/choice116.mjs` and `node tools/play112.mjs`. The [planner trace](../evidence/core116/launch/choices.json) covers keyboard focus, three desktop sizes, random draws and the largest valid number. The [patrol trace](../evidence/core116/complete/play.json) records the game clock and subsequent departures. New numbers will vary. The [older opening](../evidence/core116/old/choices.json) was recorded with the previous build and BASELINE=1.
