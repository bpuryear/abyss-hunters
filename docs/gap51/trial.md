# The Late Crossing · What the trial tests

Choose **Plan battle → Passage trial**. You command Sable. Pick a ship on the chart to inspect it. Follow changes the camera. Previous view restores the prior subject. An order starts as a preview. Escape cancels the preview. Returning to the planner leaves the encounter number and game saves alone.

[Opening](../evidence/core52/opening-1280.png) · [Follow Bergen while inspecting Fjord](../evidence/core52/following-1280.png) · [Outcome](../evidence/core52/result-1280.png)

## A test of one decision

The convoy has fallen behind. One report rules out one of three situations. You have eighteen minutes to reach the exit. Depart now, or wait three minutes for the next report. A boat already under way loses seven minutes to change passage. Retry uses the same report. New case draws independently and can repeat. The clock advances only on decisions. The chart illustrates the events.

| Actual situation | North now | Outer now | Wait then choose faster | North then switch to Outer |
|---|---:|---:|---:|---:|
| Bergen catches up | 12 | 21 | 15 | 28 |
| Group holds | 19 | 16 | 19 | 23 |
| Group splits | 22 | 11 | 14 | 18 |

The opening forecast sometimes supports a firm choice. When the ships will stay together, catching up and holding require opposite departures. Even a good choice can be late. Score the explanation separately from the outcome.

## What failed and what remains

The first layout hid all three route controls at 720p. A side-by-side chart and inspector recovered the controls. The first follow camera clipped the exit. The revised camera bounds its horizontal movement and the browser check now measures the exit label. Independent review also caught a predictable sequence of outcomes. Only Retry intentionally repeats a case now.

Waiting has no unique win over starting North and reconsidering at the update. It can buy a better arrival margin. Inspecting a ship adds no new schedule information. Test how often players use each option and why before investing in more cases. The live encounter still needs a shared history of reports, traffic that changes the actual passage, previewable consequences, save reconstruction and a debrief. The trial contains no continuous traffic simulation, persistent consequences or new 3D assets.

## Reproduce

Run `npm test`, `npm run build`, `npm run offline`, then `node tools/crossing52.mjs` and `node tools/brief52.mjs`. The scripts require Chromium. [Trial results](../evidence/core52/crossing52.json) and [briefing results](../evidence/core52/brief.json) include the package digest. Compare the [old briefing](../evidence/gap51/pilot/orders.png) and [revised briefing](../evidence/core52/orders.png).
