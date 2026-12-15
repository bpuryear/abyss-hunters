# Did the ferry timetable help the captain?

**0.154 · [Roadmap](brief.md) · [Earlier queue study](ferry151.md)**

Keep the exact timetable available for inspection. Give the next prominent interruption to a decision that can change the outcome. In these runs the ferry’s current status led to the same orders as the detailed schedule. Reserving the crew until cargo resolution matched or beat every other policy on both mission credit and safe return.

| Crew rule | Early assignments | Mission credit | Home without credit | Timed out |
|---|---:|---:|---:|---:|
| Reserve | 0 | 57 | 55 | 16 |
| Watch the queue | 49 | 55 | 57 | 16 |
| Queue and ferry status | 46 | 56 | 56 | 16 |
| Queue and timetable | 46 | 56 | 56 | 16 |

At the first opportunity to assign Stores while taking water, the queue rule orders work unless Kelda is waiting. The status rule also holds the crew until Aster clears or leaves. The timetable rule permits work if the posted berth misses 05:00–07:00, using the actual release time once berthed. That window is a design assumption. It never separated the two rules here.

In the [first 64 starts](../evidence/core154/decisions.json), adding status changed three orders and restored one credit on seed 782983164. All three spending rules lost credit on 3527838418. We added the timetable rule after reviewing those first status results. On the [64 unseen starts](../evidence/core154/holdout.json), the three spending rules agreed on every order. All four rules earned 30 credits, returned another 26 boats and timed out on eight. No policy uniquely brought a boat home in either set.

## What the test covers

The [runner](../../tools/schedule154.mjs) uses Broken convoy, North, Auto and Extra stores. Each departure branches once and shares identical actions across matching policies. At cargo resolution the captain files if possible and otherwise withdraws. Every branch then uses the [same active crew routine](../../tools/return-crew.mjs). Extracting that routine preserved the earlier 128-seed route comparison byte for byte.

Run `node tools/schedule154.mjs` and `node tools/schedule154.mjs --holdout`. Each record contains the decision and both relevant outcomes. A null assignment branch means all rules reserved. The simulation never gets player feedback. Other departure routes, later orders, other time windows and the value of knowing why a ship stopped remain open questions.

The next experiment should change the assignment itself while the captain still has time to respond. Compare continuing, accepting revised orders and returning home. Report the group's outcome separately from the boat's condition and mission credit.
