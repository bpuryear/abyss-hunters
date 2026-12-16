# Archived dispatches · #102

Continue a version 6–10 journal at 00:59. At widths from 900 px the task now shows the next decision and the distance from departure. Orders keeps the route and both exits together. An independent review flagged that these journals still use waypoint controls. They retain Auto, W1 and Direct.

| Recall at 960×540, 120% text | What the player sees |
| --- | --- |
| [923ce21](evidence/dispatch-history/before.jpg) | Previous layout |
| [First pass](evidence/dispatch-history/contradiction.jpg) | The task waits but the chart says Inside 03:00, even before a recall. |
| [Revised at 00:59](evidence/dispatch-history/recall-restore.jpg) | Both surfaces wait for 01:00. The replay now checks the canvas text too. |
| [N to 01:00](evidence/dispatch-history/recall-dispatch.jpg) | Beyond 900 m at 03:00. Relief gives the opposite order. |
| [V after handover](evidence/dispatch-history/recall-exterior.jpg) | West exit with a 12 s hold. |

## Bergen and sealed orders

At 1152×720, 100% text, open [Orders](evidence/dispatch-history/berth-orders.jpg) with Enter at 01:00. Bergen has 253 m to go. Sable is 39 m from departure. Escape, then N through events to [03:00](evidence/dispatch-history/berth-late.jpg). Seed 159 still needs a watch. Stay stopped to [04:00](evidence/dispatch-history/berth-return.jpg) for shore relief. Queue instead reports Bergen held. Sealed seeds 1 and 2 cover both decisions.

The independent play agent authored and exercised the first two scenarios. Build added the other four and reran the set. The baseline checks flag the missing compact layout. The candidate checks task and clock hit points, pause, speed, depth, storage and helm continuity through V twice. These are controlled-clock Linux Chromium runs. They do not measure real-time performance, speech or human comprehension. Pilot slots and Exchange are outside these fixtures.

- [Relief and Recall before](evidence/dispatch-history/before.json) · [after](evidence/dispatch-history/after.json)
- [Berth, Queue and Sealed before](evidence/dispatch-history/extended-before.json) · [after](evidence/dispatch-history/extended-after.json)

## Replay

Build 923ce21 separately and copy its offline file to /tmp/dispatch180.html. From the revised checkout run

```sh
npm run build
npm run offline
BUILD=/tmp/dispatch180.html OUT=results/dispatch-old node tools/dispatch-return.mjs --baseline
BUILD=/tmp/dispatch180.html OUT=results/extended-old node tools/dispatch-return.mjs --extended --baseline
OUT=results/dispatch-new node tools/dispatch-return.mjs
OUT=results/extended-new node tools/dispatch-return.mjs --extended
```
