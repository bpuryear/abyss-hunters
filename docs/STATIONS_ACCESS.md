# Stations access · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

In the [previous exterior](evidence/stations-access/sea-before.jpg) the list continued well beyond the panel. At 960×600 and 120% text the bottom of Patrol menu was 184 pixels below the visible edge. The [new exterior](evidence/stations-access/sea.jpg) fits all eleven actions. In the [chart](evidence/stations-access/chart.jpg), Chart tools occupies the row it shares with Camera at sea. This keeps the remaining controls in place when switching views.

## Keyboard and pointer results

Open ocean → pause → Stations → Enter on Close → reopen → Tab to Patrol menu → Enter → Escape twice. Repeat after V. The first Escape returns to Patrol menu, the second returns to Stations. The clock, helm orders and stored data remained unchanged across menu use.

| Open ocean | Previous scroll to reach Patrol menu | Current scroll |
| --- | ---: | ---: |
| 960×600, 120%, exterior | 197 px | 0 px |
| 960×600, 120%, chart | 155 px | 0 px |
| 1280×720, 100%, exterior | 69 px | 0 px |
| 1280×720, 100%, chart | 20 px | 0 px |

[Previous keyboard run](evidence/stations-access/so-old.json) · [Current keyboard run](evidence/stations-access/so-three.json). The first two-column version moved Patrol menu between columns as Camera appeared. The final test checks its full rectangle and the origins of the other shared actions. The route still takes eleven Tabs from Close at sea and ten on the chart.

## Crew decision and resize

New patrol → Training → Crew drill → Escape → Stations. At 03:03 the [previous panel](evidence/stations-access/crew-before.jpg) blocked both timed decisions in all six views tested. The [current panel](evidence/stations-access/crew.jpg) leaves them on the opposite side. Hit tests at both button centers and four inset corners passed. The pointer opened Patrol menu and returned to the same paused state. The replay checked both views at the two sizes above and at 1280×720 with synthetic 150% text. Settings tops out at 120%. At 150% the crew timer wraps to two lines.

[Previous pointer run](evidence/stations-access/sc-old.json) · [Current pointer run](evidence/stations-access/sc-three.json). Independent review found a tradeoff at 960 pixels. The crew choice overlaps part of the compass and shoal area, and the wider Stations panel leaves less chart space near East exit. Escape dismisses Stations. Human search time and screen-reader output remain unmeasured.

A second replay loaded the saved 03:19 Stores job. All nine buttons fit at 960×600 and widths 1150, 1151, 1152, 1280, 1440 and 1920 at height 720, each at 100% and 120%. At [960×480](evidence/stations-access/short.jpg) five fit and Tab scrolls the rest while Close stays visible. [Previous resize](evidence/stations-access/sr-before.json) · [Current resize](evidence/stations-access/sr-three.json). A passing baseline run means the script finished its checks. The individual visibility measurements record the losses.

The production build and offline pack succeeded. The suite passed 1,377 tests. The Camera pointer replay reached Close without a wheel action, and the Crew drill save replay restored Stores at 03:19 on both sizes.

## Reproduce

Use the standalone build from ed6126b as /tmp/stations-old.html. From the candidate checkout with npm dependencies and Chromium installed, run

```sh
npm run build && npm run offline
for test in stations-open stations-crew stations-resize; do
  BUILD=/tmp/stations-old.html OUT=results/$test-before node tools/$test.mjs --baseline
  OUT=results/$test-after node tools/$test.mjs
done
node tools/photo-pointer.mjs
node tools/crew-drill.mjs
npm test
```
