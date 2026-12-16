# Convoy crossing · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## At departure

New patrol → Training → Convoy crossing opens the chart paused. The [previous screen](evidence/training-crossing/before.jpg) clipped the 960×600 clock at 120% text. At 1280×720 the clock was legible. Neither size had the shared task and deadline. [Baseline measurements](evidence/training-crossing/before.json) record these separately.

With the same departure, seed 145, the [chart](evidence/training-crossing/960-chart.jpg) and [exterior](evidence/training-crossing/960-exterior.jpg) show 00:00 paused, West ETA 15:18 and patrol end 22:00. Press V twice, I to inspect the convoy and Escape to return. Click the task for [Orders](evidence/training-crossing/960-orders.jpg). Both lane reports fit on entry. The [replay](evidence/training-crossing/training.json) also opens Briefing and Pause, verifies the original three helm orders and compares stored data. Only the random departure draw is fixed in this test.

## What changes underway?

[Two older journals](evidence/training-crossing/restore.json) place Bergen inside West at 14:20 and 14:40. The compact [14:20 view](evidence/training-crossing/960-west.jpg) also has urgent water, a depth restriction and East closed for another 29 seconds. The first layout pushed the route reports below the fold. The revision puts Briefing and Compare exits beside each other, keeps the helm switch full width and combines the drill assignment and ETA.

Both journals saved and restored Manual on West. The player restored Auto and canceled an exit comparison. Confirming the second comparison changed to East. The [next reload](evidence/training-crossing/960-east-restored.jpg) retained Auto and East. Both previous save slots matched the expected bytes and journal versions stayed intact.

The [waypoint replay](evidence/training-crossing/waypoint.json) cancels plot mode and a [course preview](evidence/training-crossing/preview.jpg), confirms a detour, returns to Direct and switches through Manual to Auto. The starting ETA returns. The [Broken convoy control](evidence/training-crossing/kelda.json) also exercises these shared controls and runs through the 10:56 return.

The saved crossings had no active hold. A separate unit test isolates the return phase by marking the assignment complete at 14:55 in seed 562. The task counts up to 5/12 seconds and changes to West exit closed at 15:01. That is a simulated fixture. A live hold reset after earning credit remains unverified. Below 960 pixels the older controls remain. No Mac or human acceptance claim.

## Reproduce

After npm ci, use the standalone from a05ecfe for the baseline. Build the candidate with npm run build and npm run offline.

```sh
BUILD=/tmp/crossing-before.html OUT=results/crossing-old node tools/training-crossing.mjs --baseline
node tools/training-crossing.mjs
node tools/crossing-retry.mjs
node tools/convoy-waypoint.mjs --crossing
node tools/convoy-waypoint.mjs
npm test
```
