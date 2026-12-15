# Same message, different decision

**Reading test.** An independent agent given the two route captures chose both viable routes and read both margins correctly. The focused Keep course button looked like a recommendation even when staying would lose. Bergen approaching alongside no expected crossing also caused hesitation. Test equal button weight with a visible keyboard focus ring and distinguish an approach from a projected crossing. Human testing remains open.

Open **Scenario setup → Dispatch → Other drill · Pilot transfer**. [Choose a watch](../evidence/core136/1280/pilot.jpg). At 10:43 Fjord arrives alone. The port moves its pilot to Outer reach. Sable is on Auto toward North at 16 kn in both watches. Her earlier orders and the new hold lengths are identical.

Press **Q** before resuming. Decide whether to keep North or divert to Outer. The clock stays paused until you resume or advance to the next event. Keep orders unchanged after making the decision for a direct comparison. At the debrief use **Retry 10:43** to try another decision or **Other watch** to change conditions. Restart from 00:00 replays the whole departure.

## Test the decision

Compare [Watch A](../evidence/core136/1280/A-routes.jpg) and [Watch B](../evidence/core136/1280/B-routes.jpg). Which passage can be reached with enough time to complete its uninterrupted hold? The short hold can be the wrong choice if it takes too long to get there.

| Watch | Keep North | Divert to Outer |
|---|---|---|
| A · #512345145 | [Cleared 21:44](../evidence/core136/1280/A-stay.jpg) | [Expired](../evidence/core136/1280/A-divert.jpg) |
| B · #512345241 | [Expired](../evidence/core136/1280/B-stay.jpg) | [Cleared 21:57](../evidence/core136/1280/B-divert.jpg) |

The comparison now reports the estimated time left at completion when less than a minute remains. An immediate diversion in B leaves three seconds. Sailing on North for another seven seconds before diverting still finishes at 22:00. Waiting eight seconds loses. Sable keeps moving during the delay. [Every delay from 0 to 60 seconds](../evidence/core136/delay.json) was simulated in both watches.

## What this proves about the game

A player who always chooses North or always follows the pilot will miss one of these assignments. The first proposed pair, #512345115 and #512345145, rewarded choosing North twice. A second comparison using Outer starts at 10:11 and 10:43 allowed the clock to give the exercise away.

This is a deliberately selected pair. Of [96 archived natural departures](../evidence/core132/watch.json), 18 produced a transfer on this opening. Both responses worked in 11. Neither worked in two. Only three rewarded staying alone and two rewarded diverting alone. The [Cold Waters study](cold-waters.md) asks what makes a captain reconsider a commitment. The [Sea Power study](sea-power.md) asks how the world continues around that decision. The current game demonstrates both in a few departures. It still needs a wider range of consequential situations.

Next test a change in civilian schedules on fresh departures. Keep the existing geography and initial orders fixed. Report how often staying, changing course, both or neither succeed. Check whether a simple fixed rule still dominates. Separately ask ten unfamiliar players to predict and explain both outcomes before showing either result. Alternate the order and score the first choice and explanation separately. Eight correct pairs is a proposed threshold.

## Reproduce

The [previous Dispatch desk](../evidence/core136/old/desk.jpg) offered only the 03:00 check. The [new desk](../evidence/core136/1280/desk.jpg) keeps that option and adds a direct path to the pilot decision. Compare the [early route display](../evidence/core136/first.jpg) with the [revised estimate](../evidence/core136/1280/B-routes.jpg).

Run `node --test pilot-drill.test.js` and `node tools/delay136.mjs`. After the offline build run `OUT=/tmp/pilot-small node tools/transfer136.mjs` and `WIDTH=1920 OUT=/tmp/pilot-large node tools/transfer136.mjs`. Compare the [small report](../evidence/core136/1280/report.json) with [the reverse order](../evidence/core136/1920/report.json). These are Chromium runs with a controlled clock. They cannot establish human decision accuracy or hardware performance.
