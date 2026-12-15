# A good booking goes bad

**The captain now has a reason to change course. The table still makes the decision too easy.** In 14 of 96 playable departures, North had the better initial margin and later failed at 16 kn. Switching saved all 14. Taking the larger displayed margin at every offer won all 96.

## Play the two departures

Open [Plan battle → Convoy crossing → Exchange](../evidence/core107/outer/70019-outer-plan.jpg). Enter **70019**. Press N to advance to [01:00](../evidence/core107/outer/70019-outer-offer.jpg), book North and advance to 02:00. Try the same orders in **70018**. The two encounters illustrate the decision. They have different world conditions.

| Encounter | Port control report | Keep North at 16 kn | Switch to Outer at 16 kn |
|---|---|---|---|
| [70019](../evidence/core107/outer/70019-outer-exchange.jpg) | North moves from 16:45 to 14:45 | Time expires at 14:45 | Finish at 19:02 with 73 s spare |
| [70018](../evidence/core107/north/70018-north-exchange.jpg) | Outer moves from 20:15 to 18:15 | Finish at 16:10 with 35 s spare | Time expires at 18:15 |

**Inspect scene** closes the offer with the clock held. Reopen it with **Review pilot** on the chart. Both final choices clear the waypoint and set direct Auto helm at 16 kn. Shore retains the watch. Finish the 12-second hold by the deadline. K shows the [booking and revision](../evidence/core107/outer/70019-outer-log.jpg). Retry from the debrief at 02:00 to decide again. At 02:01 the decision stands.

Booking Outer at 01:00 instead keeps the original Bergen watch and requires a manual restart after relief. That booking is final. The existing [Pilot slots](slots.md) assignment still uses the original schedules.

## Does the change matter on identical departures?

An independent critic proposed a minimum of ten strict reversals in 96 fresh pairs before the run. Each departure took North at 01:00. The test copied its state at 02:00 before the second choice, applied each possible schedule and sailed each route to completion. A strict reversal means one plan alone succeeds on the first schedule and only the other succeeds on the second.

**18 of 96 pairs reversed.** All 18 belonged to the 38 departures where North initially looked better. The two-minute recall is a seeded port event. No independent ship simulation caused it. Each encounter number has one playable schedule. The paired probe overrides it to isolate cause and effect.

| Rule after booking North | [16 kn](../evidence/core107/pairs.json) | [Order 28 kn once](../evidence/core107/fast.json) |
|---|---:|---:|
| Stay with North | 62 / 192 | 34 / 192 |
| Always switch | 173 / 192 | 109 / 192 |
| Switch only if North closes earlier | 146 / 192 | 109 / 192 |
| Choose larger displayed margin | 191 / 192 | 122 / 192 |
| Either plan wins, judged afterward | 191 / 192 | 130 / 192 |

These are scripted outcomes. The faster order leaves the displayed forecast at 16 kn and machinery limits still apply. The best of two plans is a narrow benchmark. A loss here leaves other helm orders untested.

The [playable schedule check](../evidence/core107/opening.json) restored the first choice. Always booking Outer and restarting on relief won 80 of 96. Always signing North and taking the better revised margin won 95. Following both offers won 96. That perfect result is the strongest argument for ending this series of navigation variants.

## Where the interface failed

The [first pass](../evidence/core107/contrast.jpg) placed dark text on a dark dialog. Both routes could pass automated click checks with unreadable instructions. The paper background is now explicit. A second review caught a stale order to wait for Bergen after switching. The brief now confirms shore relief and names the passage and deadline. Chromium checked [keeping North](../evidence/core107/north/review.json) and [switching to Outer](../evidence/core107/outer/review.json) at 1280 × 720.

Two independent agents viewed anonymized intermediate screens in opposite orders. Both selected the successful routes and identified who kept the watch. Both wanted to understand the cost of missing the deadline. One also questioned how to return to the chart. The final wording explains both. The dialog still blurs the chart and the traffic warning gives no delay range. These were screen readings by agents, with no human comparison against another game.

## Roadmap decision

The [Cold Waters study](cold-waters.md) points to sustained involvement between major events. The [Sea Power study](sea-power.md) shows why a changing situation must stay legible alongside the map. A mandatory pause with a table of answers meets neither goal. Keep this exercise for regression testing.

1. **Return to the existing crew and flooding loop.** Replay the same incident with a second room flooding during an active assignment. Compare finishing the job, interrupting it and leaving assignments to automation. Track time lost, water by room, completed work and the boat’s eventual condition. Require a case where each fixed policy loses before adding more jobs.
2. **Keep the scene available.** Use the [side log](depth.md) to explain a changed priority. Test whether players can name the affected room, the interrupted job and the cost of resuming without opening a second dialog.
3. **Check the cost of longer play.** Repeat across saved games and a sustained high-detail session on the target Mac. Keep human comparison, late-game variety and campaign consequences open on the [roadmap](roadmap.md).
