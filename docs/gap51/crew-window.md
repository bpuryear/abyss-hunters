# The last second to change jobs

In **Scenario setup → Crew drill**, the support crew has 57 seconds of work left. Workshop needs 42 of them to build a kit. It is closed because Drive is flooded. You can spend 15 seconds elsewhere and still afford the kit if Drive reopens.

In [the previous build](../evidence/core134/old/initial.jpg), the Stores row told you the cost of finishing. [The revision](../evidence/core134/1280/initial.jpg) tells you when to interrupt it and shows how much water Drive will have when the proposed job finishes. Those are different moments. The room can reopen after you lose the time needed to work there.

## Try it at the helm

1. Assign Stores and return to the helm. Choose Next event. If another event occurs first, advance again. Sable pauses at 03:18 with exactly 42 crew seconds left.
2. Press **Shift+D** to see [the last chance to pause Stores](../evidence/core134/1280/last.jpg). Pause assignment to keep the crew time. This does not drain Drive. [One more second](../evidence/core134/old/support.jpg) leaves Workshop one second short.
3. Restart the drill. Assign Quarters and start the pumps on Support. Run at 1×. At [03:18](../evidence/core134/kit/ready.jpg) pause the clock and assign Workshop. Compare [the kit delivery](../evidence/core134/kit/kit.jpg) with the [crew record](../evidence/core134/kit/log.jpg).

The countdown uses the smaller of remaining crew time and mission time. A flood suspends work. The mission deadline keeps approaching. Next event stops when a choice is about to disappear. Normal play leaves the crew under your orders.

## Check what the forecast means

[Current orders](../evidence/core134/1280/pumping.jpg) keep Workshop assigned. The Quarters and Stores rows model a different order. Quarters alone leaves Drive 51% flooded at 03:18. With pumps it falls to 28%, reopening Workshop. Without pumps, Stores reopens Workshop at 03:33, but only 27 crew seconds remain.

The [Cold Waters study](cold-waters.md) connects a local failure to the crew working there. In our [first attempt](../evidence/core134/first/pumping.jpg), Auto showed Workshop closed while a proposed job showed it open. An internal reader correctly counted 15 seconds but wanted to know if Drive would be accessible then. The revised panel identifies the active forecast, ties future access to the proposed order and keeps the pump control in place.

## What this changes in play

[Simulation results](../evidence/core134/trials.json) compare two replays starting a main repair at 03:03. Pausing Stores at 03:18 allowed Workshop to start at 04:03 and finish at 04:45. Waiting until 03:19 ruled out the kit. Both runs expired at 05:30 with the same water level and one kit separating them.

The same test compared eight opening responses on 192 standard North Auto departures. At the first incident it selected one support job or none, with pumps on or off. The script then issued no more orders.

| Support choice | Mean water after 60 s with pumps off | With pumps on |
|---|---:|---:|
| Idle | 60 / 600 | 0 / 600 |
| Workshop | 60 / 600 | 0 / 600 |
| Quarters | 45 / 600 | 0 / 600 |
| Stores | 30 / 600 | 0 / 600 |

Workshop delivered a kit in every tested start. No branch won. These runs show why measuring water alone can make the support choice look trivial. They cannot tell us whether a player who uses the kit later can save the assignment. Compare subsequent decisions with unchanged helm orders next. Keep campaign expansion on hold.

Run `node tools/crew134.mjs` for both comparisons and `node --test crew-margin.test.js` for the boundaries. After building the offline game, run `PUMPS=1 OUT=/tmp/crew-small node tools/drill108.mjs`, repeat with `WIDTH=1920` and a new output directory, then run `KIT=1 DECK_PUMP=1 OUT=/tmp/crew-kit node tools/drill108.mjs`. See [1280](../evidence/core134/1280/review.json), [1920](../evidence/core134/1920/review.json) and [delivery](../evidence/core134/kit/review.json). The browser clock is controlled. Human comprehension and hardware performance remain open.
