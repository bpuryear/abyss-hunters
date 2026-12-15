# A reason to give up early relief

**On encounter 70001, leaving immediately missed the North deadline. Waiting for Bergen and taking Outer won with 68 seconds left.** On encounter 70019 the result reversed. The captain makes this decision at 01:00, before the convoy reaches the handover line.

## Play the pair

1. Open **Plan battle → Convoy crossing → Pilot slots**. Enter **70001**, begin the patrol and press **N**. Both choices start from the same Auto North approach. Compare the [two offers](../evidence/core104/outer/70001-outer-offer.jpg). You can close the offer to inspect the chart, then use **Choose pilot** to reopen it.
2. Book **Outer**. The boat [orders a stop](../evidence/core104/outer/70001-outer-chart.jpg). Stay within 900 m of your starting point at 03:00. If Bergen is late, stay until she crosses or shore relief takes over at 04:00. On [release](../evidence/core104/outer/70001-outer-watch.jpg), set 16 kn manually. Complete twelve consecutive seconds inside the passage by 20:15.
3. Try **70019**. The [North pilot](../evidence/core104/north/70019-north-offer.jpg) offers immediate shore relief and [sets 16 kn](../evidence/core104/north/70019-north-chart.jpg). Finish the hold by 16:45. After either voyage use the debrief to retry at 01:00 and change the booking. A retry at 01:01 keeps the signed choice.

Booking clears an intermediate waypoint and fixes one passage. Normal helm controls remain available. The [Bergen exercise](bergen.md) still allows passage changes. The two cutoffs were tuned using automatic sailings. They are fictional game rules.

In a [schedule-only check](../evidence/core104/schedule.json) we copied encounter 70001 at 01:00. Moving the North cutoff two minutes later and the Outer cutoff two minutes earlier reversed the winner. North finished at 18:26 and Outer missed its new 18:15 deadline. This second schedule was a sensitivity test selected after inspecting the results. Only the original schedule is playable.

## Did the new choice defeat the old script?

The [voyage data](../evidence/core104/slots.json) contains 864 runs. For each departure we copied the same simulation at 01:00 and tried three plans. Book North and continue at 16 kn. Book Outer and restart at 16 kn on release. Book Outer and restart at 02:22, before knowing whether Bergen will arrive. The table compares the first two plans.

| Encounters | North alone won | Waiting for Outer alone won | Both won | Both lost |
|---|---:|---:|---:|---:|
| 1–96 used for tuning | 10 | 50 | 36 | 0 |
| 50001–50096 explored during development | 15 | 45 | 34 | 2 |
| 70001–70096 held out for evaluation | 12 | 49 | 35 | 0 |

On the held-out set, restarting early won 89 times. Six boats left the station too soon and one missed the deadline. Even choosing the better Outer result after the fact left six encounters where only North won among tested plans. These are strategy comparisons. Other helm orders remain possible. In three follow-up runs chosen after seeing the losses, two exploratory failures were recoverable, including a finish exactly at 20:15.

**The next weakness is visible in the offer itself.** A [separate audit](../evidence/core104/estimate.json) selected the larger displayed margin at 01:00, then scored the standard plan for that passage. It won 96 of 96 held-out cases and 94 of 96 exploratory cases. The Outer estimate misclassified two held-out deadlines. Both times the margin rule chose North. The forecast assumes departure at 03:00 and flags uncertain Outer traffic. It does not inspect future engine trouble.

## Interface findings

Two internal readers picked the successful standard option on both screens. Only one received neutral filenames. The other read a [35-second margin](../evidence/core104/ambiguous.jpg) as 35 minutes. Both questioned who controls speed. The final offer labels seconds and explicitly describes the manual restart. A chart review also caught a [stale 900 m circle](../evidence/core104/obsolete-ring.jpg) after signing North. It disappears on booking now. The [North browser record](../evidence/core104/north/review.json) covers the signed order and the [Outer record](../evidence/core104/outer/review.json) reaches the watch transfer. Browser checks used 1280 × 720. The full runs used the simulation directly.

## Where to invest next

The [Cold Waters study](cold-waters.md) argues for variation after departure. The [Sea Power study](sea-power.md) shows why the player needs one continuous understanding across the map and exterior. A correct booking forecast can currently replace most observation. Keep the forecast honest. Try a public change in civilian traffic after signing that makes the captain reconsider **when** to leave, with time to respond. Measure whether observers can identify the change from the exterior, return to the same chart framing and explain the consequence. Compare against simply picking the larger margin and waiting.

Keep these navigation trials as a control. They do not demonstrate depth across the full submarine game. Human play, comparable external gameplay, long-session stability and M2 performance still need evidence.
