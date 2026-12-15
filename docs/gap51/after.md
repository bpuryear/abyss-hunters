# Did the extra kit save Sable?

**No crew in this test spent it.** Immediate pumping kept Sable afloat until the assignment expired. Waiting for the next automatic response was fatal. All five crews lost. The comparison isolates damage management and makes no attempt to complete the rest of the mission.

## Follow the same incident to the end

At 03:03, [Crew drill](crew.md) starts with two kits, a suspended Workshop and 57 seconds of support time. The next incident happens at 04:21. The [five runs](../evidence/core109/end.json) share the same starting journal and receive no further player orders after 03:18.

| Orders | Water at end, out of 600 | Kits left | Outcome |
|---|---:|---:|---|
| Pump now, Quarters, resume Workshop at 03:18 | 540 | 3 | Assignment expired at 05:30 |
| Pump now and switch to Stores | 483 | 2 | Assignment expired at 05:30 |
| Pump now and leave Workshop assigned | 585 | 2 | Assignment expired at 05:30 |
| Ask the watch to pump at the next incident | 600 | 2 | Foundered at 04:21 |
| No new orders | 600 | 2 | Foundered at 04:21 |

The automatic watch waits for the next incident. By the time that incident was resolved, the boat was already lost. This single departure tests one timing boundary. It cannot estimate the value of assistance across the game.

## Make the earlier choice visible

A separate browser test follows Stores without the pump order. In [0.108](../evidence/core109/before/short.jpg) the debrief jumps from a Drive breach at 02:57 to Stores finishing at 03:33. In [0.109](../evidence/core109/release/short.jpg) you can see Workshop close, the order to switch and the first second the crew loses the option of finishing Workshop.

- Select **03:19**. Workshop needs 42 seconds and the crew has 41. Switching back at this point cannot recover the missing second.
- Choose **Previous event** to see the [03:03 order](../evidence/core109/release/held.jpg). The table shows conditions immediately before the order. Toggle [Mission record](../evidence/core109/release/mission.jpg) to check the overall result without moving the cursor.
- **Retry before Stores** returns to the [paused boat](../evidence/core109/release/retry.jpg) with Workshop still assigned and 57 crew seconds. Choose 03:04 instead to keep the Stores order. The original save remains intact.

Both internal readers independently found the shortage in the revised layout and missed it in the old one. Both questioned which side of the order the retry would restore. The final label names the order that will be excluded. The [browser record](../evidence/core109/release/review.json) checks that label, restored time, paused crew and unchanged save. The browser starts from an existing journal one tick before loss. The longer comparison uses the simulation directly.

## What remains open

Test the two commitments through ordinary departures where a later incident can consume the third kit. Include cases where neither job is needed. Measure whether players see the cost before they switch. A clearer debrief is useful even when the underlying decision has little influence over mission success.
