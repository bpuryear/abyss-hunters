# Who has the helm?

**The camera shows Fjord, Bergen and Puffin. Sable is off screen. Will your current orders get you home?** Try reading the [old screen](../evidence/core122/old/folded.jpg) and the [revision](../evidence/core122/desk/folded.jpg) before reading the result.

## Why this problem comes first

The [Cold Waters review and manual study](cold-waters.md) describes a player responsible for one boat who can delegate movement and check the conditions for leaving. The [Sea Power preview](sea-power.md) shows an exterior, a resizable picture of the area and information about a selected unit on the same desktop. See the Stormbirds printout, pages 4 and 9. These sources suggest a useful test for Abyss. Can the captain inspect somebody else without losing track of Sable's orders?

Abyss already had the world, the inset and the helm controls. The label “Return” repeated an objective. It said nothing about whether the boat was following it. Adding a permanent fourth panel would reduce the view. Taking the camera back to Sable would interrupt the inspection. We reused that label for the active order and its projected consequence, keeping the report and camera independent.

## Replay the same minute four ways

At 05:32 in Open ocean #63, Sealed orders are complete. Fjord is yielding. North requires 12 seconds inside the circle before 22:00. The current helm is manual, heading 036°, speed set to 9 knots. The following branches start on the same tick.

| Change at 05:32 | What the helm predicts | Observed outcome |
|---|---|---|
| Leave the helm alone | No entry | Lost at 22:00 |
| Increase to 16 knots manually | No entry | Lost at 22:00 |
| Run to North passage | Hold ends at 20:56 | Cleared at 20:56 |
| Divert to Outer | No hold by deadline | Lost with 62 of 210 seconds |

The [automatic order](../evidence/core122/recover/guide.jpg) was issued from the folded view while paused. The [final report](../evidence/core122/recover/result.jpg) confirms the time. The browser run used the chart and time compression after issuing the order. The other three branches ran in the simulation. This test establishes that the distinction matters on one departure. It leaves open whether automatically returning to North usually solves the scenario.

## What the reviewers missed

Two separate internal readers saw one frame each. The baseline reader expected to arrive. The revision reader recognized the miss and chose the successful action. The revision reader also mistook the North traffic interval for a possible arrival time and found “Sable left” ambiguous. One reader per version gives leads for testing. Human comprehension and response time remain unmeasured.

A second test exposed a different gap. [Watching Bergen](../evidence/core122/queueOld/folded.jpg) hid a scheduled restart. Compare [04:59](../evidence/core122/queue/folded.jpg) with [05:00](../evidence/core122/queue/complete.jpg). The boat can still be stationary when the new speed order takes effect.

## Limits and next decisions

1. **Separate the clocks.** Try “Traffic blocks North” and a directional arrow for offscreen Sable. Ask ten unfamiliar players to identify the boat, traffic window and likely completion time while watching a different ship. Require eight correct unaided answers and record unintended orders.
2. **Test the cost of ignoring the world.** Match a policy that always selects North against one that revises its plan on a public schedule change. Preserve losses on both sides. If the same policy wins everywhere, change the competing obligations before adding more alerts.
3. **Expand only after transfer.** Try the same command task with an interrupted repair, a changed pilot and a fresh departure. Record decisions, time spent waiting and voluntary retries. Keep campaign work behind these trials.

The estimate applies after the Sealed watch assignment in Open ocean. It uses the current order and posted terms. It cannot promise future traffic, pilot decisions or damage. It can flag uncertain traffic or a depth conflict. Other modes retain their prior event display. No change to simulation rules or scoring.

## Reproduce

Run `node --test command-watch.test.js` for the four branches and the restart. After building the offline game, use `node tools/desk122.mjs`, `RECOVER=1 node tools/desk122.mjs` and `node tools/queued122.mjs`. Specify separate OUT directories to retain each run. For baseline captures use BASELINE=1 and BUILD pointing at 0.121 without RECOVER.

[Old desk](../evidence/core122/old/live.json) · [Revised desk](../evidence/core122/desk/live.json) · [Recovery](../evidence/core122/recover/live.json) · [Old repair](../evidence/core122/queueOld/queue.json) · [Revised repair](../evidence/core122/queue/queue.json)
