# 0.185 · Manual helm in regional Open ocean

The player selects an exit and steers the boat independently. Compare exits pauses the clock and shows both exit conditions on the current orders. Select changes the objective and resets any accumulated hold. Keep leaves the selection alone. Neither picks a heading, speed or depth.

## Observed difference

The same paused departure and West selection at 1440 × 900 produced these orders.

| Build | Heading | Speed | Depth | Helm after selection |
| --- | --- | --- | --- | --- |
| [0.183](evidence/core185/before/report.json) | 036° → 341° | 9 → 16 kn | 38 m | Auto |
| [0.185](evidence/core185/play/report.json) | 036° | 9 kn | 38 m | Manual |

[Earlier comparison](evidence/core185/before/exit.jpg) · [Revised comparison](evidence/core185/play/exit.jpg) · [Helm](evidence/core185/play/initial.jpg)

Independent review caught a gold preview line that looked like a new course when the exit changed. The chart now draws one manual course and marks the alternative exit in gold. Each button names the exit it retains or selects.

## Reproduction

Run `npm test`, `npm run build` and `npm run offline`. With Chromium installed, run these scripts separately.

- `node tools/manual185.mjs` checks the compact and full exterior, chart, exit comparison and return. For the earlier comparison use `BUILD=../Abyss-0.183.0.html node tools/manual185.mjs`.
- `node tools/launch185.mjs` starts West from the planner, changes each instrument separately and resumes simulation.
- `node tools/standalone.js` checks offline startup.
- `OUT=/tmp/rail185 node tools/rail178.mjs` checks the desktop toolbar at two interface scales.

## Limits

The old waypoint feature also steered the boat, so it is unavailable in regional Open ocean. A future chart annotation should simply mark a location. Time controls and camera preferences remain available. Other scenarios retain their older controls. Replay preserves earlier automatic orders. Setting a heading releases old steering assistance. Choosing an exit also clears any legacy waypoint and retains the three numeric orders.

The [64 toolbar checks](evidence/core185/rail/rail.json) passed on the first build before the chart color and comparison copy revision. The manual selection, departure and offline checks ran again on the final build.
