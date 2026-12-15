# What does Fjord’s delay change for me?

**In Open ocean #63, Fjord waits 92 seconds for traffic. The delay ends at 05:33. The pilot appointment is still open.** Treating these two events as one would give the captain an incorrect return plan.

## Read it in the scene

Open the exterior convoy view and choose **Report → Fjord**. The report follows the ship while the camera stays with the formation. I opens the detailed history and holds the scene. All times refer to the simulation clock.

| Moment | What is known | What it means for Sable |
|---|---|---|
| [05:32](../evidence/core115/final/delay.jpg) | Fjord started yielding at 04:01. It left the group but remains stopped. | North currently needs 12 seconds. If Fjord reaches its pilot alone by 11:00, North will need 210 seconds and Outer 12. |
| [05:34](../evidence/core115/final/resumed.jpg) | Fjord resumed at 05:33. | The same condition still applies. Clearing traffic does not establish an arrival time. |
| [11:00](../evidence/core115/deadline/appointment.jpg) | The appointment still includes this second. | Keep the posted terms until the port issues a decision. |
| [After the deadline](../evidence/core115/deadline/missed.jpg) | Fjord missed its appointment. | North remains 12 seconds and Outer 210. |

A hold already under way is protected from a pilot change. An actual civilian entering Outer can reset a hold there. Yielding elsewhere does not close the passage. The standard departures with different holds have a different rule. A solo arrival can swap the posted holds even when late. The title shortcut #1987 has a team at both passages and no swap.

## Compare the readings

Three independent agents each saw a single still. The [0.114 reader](../evidence/core115/old/delay.jpg) identified elapsed waiting time but could not connect it to North. The [first revision reader](../evidence/core115/small/delay.jpg) explained the two changed durations correctly but could not identify where Fjord was headed, or what would happen if it was late. The release adds the pilot and the late outcome. A third reader looking at the final version identified the 5:28 remaining and both outcomes. The reader could not predict whether Fjord would make it. A stopped vessel has no reliable arrival forecast. The readers were separate, so this is a design clue with no measured preference effect.

The [first layout with both outcomes](../evidence/core115/clipped/delay.jpg) pushed part of the event below the visible area at 720p. The [revised layout](../evidence/core115/final/delay.jpg) fits. Browser checks measure both the panel scroll height and report width at the two sampled sizes.

The [Sea Power preview](sea-power.md) shows multiple views together. The [Cold Waters reviews](cold-waters.md) raise the problem of meaningful decisions during transit. The pilot rule is original to Abyss. Neither source verifies this interaction in a reference game.

## How often did it matter?

The [96 departures](../evidence/core115/outcomes.json) began with North selected and no player input. Stop at Fjord’s arrival, a pilot decision, game end or 20 minutes, whichever happens first.

| Assignment | Holds swapped | Arrival without swap | Missed deadline | No decision observed |
|---|---:|---:|---:|---:|
| Standard | 11 | 51 | 0 | 2 |
| Watch | 2 | 14 | 3 | 13 |

In 13 of 96 starts a change actually took place. The 15 unresolved runs say nothing about a later transfer. A passive sample cannot tell us whether a captain would choose differently. Before adding more alerts, compare whether newcomers notice the conditional change and the eventual decision, then record whether they revisit their plan.

## Reproduce

Use the offline build. The tests load saved patrols immediately before the relevant events and run the clock at 4× between captures. The two excerpts skip the intervening transit. Compare [0.114](../evidence/core115/old/live.json), [1280 × 720](../evidence/core115/final/live.json), [1920 × 1080](../evidence/core115/large/live.json) and [the appointment](../evidence/core115/deadline/live.json). The release checks include framing, rate, helm orders and report width.

- `node tools/outcomes115.mjs`
- `OUT=/tmp/delay-small node tools/delay115.mjs`
- `OUT=/tmp/delay-large WIDTH=1920 HEIGHT=1080 node tools/delay115.mjs`
- `OUT=/tmp/appointment DEADLINE=1 node tools/delay115.mjs`
