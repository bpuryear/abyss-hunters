# Reversing a turn

[Scale and movement #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

At 429cc43 a 90° turn took 45 seconds both at rest and at 16 kn. Reversing the order instantly reversed motion. Varying only the speed limit would leave that abrupt change intact. The current regional patrols (199, 204 and 207) carry signed angular velocity through helm ticks and forecasts. Dial edits set the order without resetting momentum. A compact arrow beside Heading follows actual rotation.

The fictional handling curve keeps some steering at rest so a player can turn away from shore. The boat accelerates into a turn, brakes before reaching a steady order and takes longer to respond with damaged steering. Blocked motion rolls back and cancels rotation. A chosen waypoint brake also clears residual rotation. Other patrol versions retain their previous response.

## Checks

- Seed 1987, Norwegian Sea, 20 seconds at the initial heading with the indicated speed ordered, then 036° to 126°. Measured settling times were 114 seconds at 0 kn, 64 at 9 kn and 49 at 16 kn. The diving distance test now follows 125 seconds to cover the complete turn. The expired return test still uses the original orders. Its arrival shifted from 36:49 to 36:50.
- The independent replay tests exercise four patrols through a reversal, a north crossing and 90 ticks of forecast agreement. Twelve additional cases cover coastal rollback and escape. A separate check matched 2,880 forecast samples across four regions. Journals reconstruct the rate from orders. Old journals can follow a different course.
- Run `npm run build && npm run offline` and `node tools/turn-handling.mjs`. Set BEFORE=1, BUILD to the earlier file and OUT to a separate directory for the baseline. The [earlier gyro](evidence/turn-handling/before/report.json) at steady 16 kn read 056°, 054°, 052° from the reversal. The [revised gyro](evidence/turn-handling/after/report.json) read 052°, 053.6°, 054.8°. These are restored states.
- Run `node tools/turn-live.mjs` for a continuous 1× control test at 1152 × 720. Pressing Home during a right turn orders north. [The trace](evidence/turn-handling/live/report.json) records both the order and actual direction. The independent first playthrough exposed three ticks with the same rounded heading around the reversal. A reviewer found the pending divider insufficient. The arrow now changes direction even while the rounded number holds.
- A separate review found a heading preview could warn beyond the ten-minute live chart window. Confirming the order appeared to dismiss the warning. The heading dialog now explains that window for later hazards.

These are gameplay parameters and internal desktop checks. Human handling preferences, comparative trials and M2 frame rates remain open.
