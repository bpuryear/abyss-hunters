# What would you give up for a quicker return?

**0.156 · [Competitive roadmap](brief.md) · [Previous decision study](watch155.md)**

Start **Broken convoy → 8 → North → Auto → Extra stores**. Open Brief at 03:30. Fleet wants confirmation that East Quay can still receive deliveries. Accepting Arrival watch commits 30 seconds of support and gives up credit for a diversion. Before 04:00 the port can also reserve a pilot for the currently selected passage. From 04:00 through 05:59 you can still take the watch at the same cost, with no reservation.

A booked passage requires 12 uninterrupted seconds. The other requires 210. Changing course or abandoning the assignment leaves the reservation where you made it. A solo arrival by Fjord can no longer swap those times. Traffic can still interrupt a hold. On the classic departure with both pilots already present, only the ordinary watch is offered.

[Early offer](../evidence/core156/book/offer.jpg) · [Restored booking](../evidence/core156/book/restored.jpg) · [Watch log](../evidence/core156/book/end.jpg) · [Late offer](../evidence/core156/wait/offer.jpg)

## What changed

In the previous build all strategies returned at the same time on 128 paired departures. We tried restoring 30 support seconds after committing early. With the active return routine, the [64 earlier North starts](../evidence/core156/free-crew.json) produced identical endings and times at all three decision times. We discarded that prototype. The release uses the existing pilot and passage system. It gives the captain a reason to commit before the queue is informative.

The [new comparison](../../tools/booking156.mjs) branches the same departure into four runs. One books at 03:59. A control takes the old unreserved watch at that same second. Another keeps the original assignment. The last waits until 05:59 and accepts unless Kelda is waiting. All use Auto and Extra stores, with the same crew response after cargo resolution. Counts below compare booking against waiting. Credit requires a successful return. Each row uses 64 seeds. The same seeds run on both passages.

| Sample and passage | Returns, book / wait | Credits, book / wait | Credit only by booking | Credit only by waiting |
|---|---:|---:|---:|---:|
| [First set](../evidence/core156/paired.json) · North | 59 / 56 | 33 / 48 | 11 | 26 |
| First set · Outer | 51 / 32 | 27 / 25 | 15 | 13 |
| [Unseen set](../evidence/core156/holdout.json) · North | 59 / 55 | 27 / 51 | 7 | 31 |
| Unseen set · Outer | 44 / 24 | 19 / 24 | 10 | 15 |

**The additional returns all came from beating the deadline.** No boats sank in these comparisons. Waiting never uniquely brought a boat home. Booking did not change Kelda’s route or delivery time. On Outer the overall credit advantage changed sides between sets. On North waiting earned more credits in both sets.

On the same unseen seeds at the [actual assisted pauses](../evidence/core156/assisted.json) of 03:30 and 05:30, return counts were unchanged. Credits were 27 / 41 on North and 19 / 20 on Outer. On Outer try 2474252537 for a run where booking beats the deadline or 2632773513 for a run where waiting earns credit. These are automated examples. Different helm and crew orders can change the result.

## Verification

Chromium exercised [booking](../evidence/core156/book/report.json) and [waiting](../evidence/core156/wait/report.json) at 1280 × 720 with a controlled clock, a save and reload, a completed passage and a retry before commitment. The neutral choice has initial focus. Version 19 stores a distinct order so old watches keep their original behavior. Tests cover changing routes, withdrawal and both ends of the booking window.

```bash
npm run build && npm run offline
BOOK=1 node tools/watch155.mjs
node tools/watch155.mjs
node tools/booking156.mjs
node tools/booking156.mjs --holdout
node tools/booking156.mjs --holdout --assisted
npm test
node tools/standalone.js
```

Next test whether a player can identify the reserved passage after a camera change and a new report. Count wrong passage orders, time to recover and missed report changes. The scripted runs cannot measure that.
