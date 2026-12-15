# Five seconds lost, 25 seconds to spare

In **Scenario setup → Open ocean → Sealed watch**, choose 15 and Outer reach. Start on Auto at 16 kn. Continue on recall at 01:00. Confirm 16 kn at 03:00 and stay on the original passage. At 16:50 press Q.

[Before Bergen enters](../evidence/core142/new/before.jpg) · [Previous HUD](../evidence/core142/old/reset.jpg) · [Current HUD](../evidence/core142/new/reset.jpg) · [Compare routes](../evidence/core142/new/routes.jpg) · [Large desktop](../evidence/core142/large/routes.jpg)

The five seconds already earned vanish when Bergen enters. Sable needs 210 consecutive seconds again. The live strip keeps the lost amount next to the current requirement. Q adds the interruption time and cause to the two forecasts. An impossible deadline takes priority in the strip. New progress replaces the loss notice. A route change or exit gets a shorter notice, so an old interruption cannot displace the new order indefinitely.

## Two outcomes from one save

The controlled-clock browser run loaded the same 16:49 journal in each branch. It advanced a second and opened the comparison, then ran at 32×.

| Order at 16:50 | What the player could see | Result |
|---|---|---|
| Keep Outer | Blocked now. Estimated clear at 18:06. | [First fresh second at 18:06](../evidence/core142/new/resumed.jpg). [Clear at 21:35](../evidence/core142/new/end.jpg), 25 seconds spare. |
| Switch to North | Open now. No projected entry by 22:00. | [Time expired](../evidence/core142/divert/end.jpg) with 2,706 m still to cover to reach the circle. |

The [Cold Waters comparison](cold-waters.md) raised the problem of apparent completion followed by an unexplained failure. The [Sea Power study](sea-power.md) emphasizes retaining context while other ships continue their jobs. Here the report updates during play without taking over the camera or stopping time. The captain chooses whether to inspect the forecasts.

Two internal readers saw one unlabeled HUD each. Both understood Bergen and the recovery requirement. Only the revised HUD reader could identify the five seconds lost. Another reader saw the comparison and identified the viable passage and 25-second margin. These are single-image readings by AI reviewers. They do not test recognition at speed, recall or preference among players.

## Challenge the speed conclusion

The [previous sweep](speed.md) held speed orders constant. A [new experiment](../evidence/core142/variable142.json) drew 128 Sealed departures, excluded 66 recalls and ran both immediate departure and boarding on the remaining 62. For each departure time, both policies used the same lane from the earlier 16 kn estimate. A script checked drive heat every five seconds while Auto was steering and alternated 20 and 16 kn.

| Departure | Fixed wins | Variable wins | Explicit orders, fixed | Explicit orders, variable |
|---|---:|---:|---:|---:|
| 03:00 | 47 | 57 | 62 | 1,128 |
| 05:15 with pilot | 57 | 62 | 62 | 1,058 |

No fixed-only wins occurred. The variable policy avoided every cooldown. The pilot and frequent speed changes together solved this entire sample. That is a balance weakness. The test also assumes perfect attention for about 17 to 18 orders per return. Test a few deliberate speed changes against repeated cycling, then ask unfamiliar players which decisions felt worthwhile. Do not reward repetitive input without measuring the cost to the player.

## Reproduce

Run `node tools/variable142.mjs` for the speed comparison. Build with `npm run build` and `npm run offline`. Run `node tools/reset142.mjs` with a separate OUT directory per run. Use DIVERT=1 for North, WIDTH=1920 and HEIGHT=1080 for the large screen, or BASELINE=1 for the previous standalone.

[Baseline](../evidence/core142/old/report.json) · [Keep](../evidence/core142/new/report.json) · [Switch](../evidence/core142/divert/report.json) · [Large desktop](../evidence/core142/large/report.json)
