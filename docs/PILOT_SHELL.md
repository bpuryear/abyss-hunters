# Pilot transfer · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## Does the clock survive the change of view?

[Before](evidence/pilot-shell/before.jpg) at cc15623, the clock text existed in the page. At 960×600 with 120% text the range occupied y = −21 through 67 inside a 48 px toolbar. Only the slash survived. At 1152 and 1280 the baseline clock was readable. The [baseline report](evidence/pilot-shell/before.json) also flags the absence of the shared task control at every size.

[Watch A](evidence/pilot-shell/east.jpg) and [Watch B](evidence/pilot-shell/late.jpg) both begin at 10:43, paused. The elapsed clock stays with the time controls. The task shows the 22:00 limit and required hold. A predicts an East finish at 21:44. B cannot finish on East with its current orders. [Exterior](evidence/pilot-shell/exterior.jpg) keeps that forecast. The Fjord report returns on the chart.

The [view checks](evidence/pilot-shell/views.json) cover chart, exterior and chart again on both watches at 960×600 with 120% text, 1152×720 and 1280×720 with default text. They test the bounds of each non-space character and the element at its center. They also compare Q with opening Orders and clicking Compare exits. Escape must preserve the orders and stored values.

Independent review caught two problems during iteration. The first candidate threw an error restoring focus into the new layout. The third candidate left the West marker partly under the Fjord report at 960×600. The final capture shows the report ending to the left of both the marker and vessel. This is a visual check at the starting position. It does not establish clearance throughout motion.

## Does the player's choice still matter?

The [four route replays](evidence/pilot-shell/routes.json) start at New patrol → Training → Dispatch → Pilot transfer. The two seeded watches share a transfer message and have different sailing conditions. Selecting West releases Auto. It preserves the ordered heading and speed. The [Manual helm reading](evidence/pilot-shell/manual.jpg) makes that handoff explicit. The West cases then use a separate heading edit via the helm. Each replay advances to the result using Next event.

| Watch | Keep East | Select West and steer |
| --- | --- | --- |
| A | Complete 21:44 | Time expired 22:00 |
| B | Time expired 22:00 | Complete 21:59 |

## Can the earlier watch still be resumed?

At 960×600 and 120% text the [old pilot choice](evidence/pilot-shell/boarding-before.json) placed both actions below the fold. In the [new choice](evidence/pilot-shell/choice.jpg) the title receives focus first. Tab reaches Back and then Board pilot. The [save replay](evidence/pilot-shell/boarding.json) uses Custom Sealed watch, checks Orders and W, and reloads at 01:00, 03:00 and just after choosing to board. The three journals can be compared directly against the baseline.

## Repeat

Use the cc15623 offline HTML for the baseline. Run from the repository root with Chromium installed. CHROME can override its executable.

```sh
npm test
npm run build
npm run offline
for test in pilot-shell sealed-restore
do
  BUILD=/tmp/pilot-before.html OUT=results/$test-before node tools/$test.mjs --baseline
  OUT=results/$test node tools/$test.mjs
done
OUT=results/transfer node tools/transfer136.mjs
```

These tests cover Linux Chromium. The shared layout begins at 960 CSS pixels. Other older scenarios, smaller screens, first-time comprehension and target Mac performance remain outside this evidence.
