# When does a course change pay off?

**Keep both passages. Keep the choice with the player.** After a civilian update, a route that looks faster can still leave the boat stranded at the deadline. In three sets of matched trials the one-change rule failed the original release criterion every time.

## Which passage finishes first?

The [0.98 comparison](../evidence/core99/baseline/1280-before.png) highlighted the time of entry. On crossing 385 at 09:12 this made North look 1 minute 59 seconds slower. The [0.99 comparison](../evidence/core99/1280-before.png) leads with the estimated end of the required hold. North could finish 1 minute 8 seconds earlier. The same chart, civilian traffic and boat produce both numbers.

| Route at 09:12 | Estimated entry | Estimated completion | Actual result with no further player intervention |
|---|---:|---:|---|
| Stay on Outer reach | 16:18 | 19:36 | Finished at 19:36 |
| Change to North | 18:17 | 18:28 | Missed 22:00 by at least 27 m of travel plus the hold |

A later arrival can win back time when the earlier passage is occupied. We replayed the first comparison in 768 encounters. In [675 comparable pairs](../evidence/core99/delta99.json) the two rankings disagreed 42 times (6.2%). Outer offered earlier entry and North earlier completion 36 times. Six went the other way. In the remaining comparable cases, 631 favored the same route, one tied on entry only and one tied on both. We excluded nine uncertain estimates, one missing entry comparison and 83 cases lacking a pair of completion times.

**What changed at 16:20?** On the North run the projection still showed 18:28 one second earlier. A drive fault then capped speed at 5 kn. The [updated comparison](../evidence/core99/1280-after.png) shows this above both routes. Neither route could finish on the existing orders. The crew preview offered a 19:28 finish with a full repair and a manual restart. We replayed both branches. Repair alone left Sable stopped. Restoring 16 kn at 17:20 finished at 19:28. The original forecast could not account for an incident that had yet to happen.

The figures measure how often two estimates disagree. They do not measure how often a person misunderstands them. The next player test should ask for the expected arrival, the expected completion and the condition that could invalidate the plan before revealing the outcome.

## What we tested

We froze the [protocol](../evidence/core97/protocol.md) in commit 0d37750 before scoring. Each seed gets three independent runs in Convoy crossing. All use the same Standard crew, automatic helm at 16 kn and existing automated assistance. North and Outer keep their original course. The third run starts on Outer and opens the same comparison a player sees when Bergen first comes within 1.8 km of the Outer circle. It changes to North only for an earlier feasible finish, staying on uncertainty or ties. A simultaneous alert may mask the prompt for a human. The script always notices the threshold.

A wait is one second inside the chosen circle while the return is unlocked and the passage closed. This excludes travel, ordinary hold time, a closure while far away and time before the return can count. Hold progress lost to a reset is recorded separately.

## 2,304 full simulation runs

| Set of 256 | North wins | Outer wins | One change allowed | Actual changes | Unique wins North / Outer |
|---|---:|---:|---:|---:|---:|
| [Diagnosis 257–512](../evidence/core97/diagnosis.json) | 247 | 251 | 249 | 46 | 5 / 9 |
| [Comparison 513–768](../evidence/core97/comparison.json) | 252 | 247 | 248 | 50 | 8 / 3 |
| [Replication 310001–310256](../evidence/core97/replication.json) | 251 | 249 | 252 | 49 | 6 / 4 |

Unique wins compare the two fixed policies only. We found the comparison seeds in older passive clearance checks, so we added the separate replication range. No rule changed between sets. Every run ended with one kit and 60 seconds of support time remaining. The script does not test a captain using the support deck.

| Set | Better fixed by wins | Shared wins | Fixed wait total | Adaptive wait total | Median wait for both |
|---|---|---:|---:|---:|---:|
| Diagnosis | Outer | 249 | 8,570 s | 6,386 s | 0 s |
| Comparison | North | 245 | 2,652 s | 7,738 s | 0 s |
| Replication | North | 248 | 3,372 s | 6,188 s | 0 s |

Each total counts exactly the seeds won by both the named fixed route and the adaptive run. The better fixed route always exceeded 90% wins. Our rule therefore required at least as many wins and a 15% lower median wait. A median of zero gives no room to establish that reduction. We kept the failed result and report the totals for diagnosis. Any new criterion needs fresh tests.

## Two different questions

**Should a captain already on Outer consider changing course?** Yes. In replication, against staying on Outer, the change gained three wins and cost none. All 44 changed runs in which both choices succeeded finished earlier with the change. These 44 saved a combined 2,798 seconds of elapsed mission time.

**Is starting on Outer and adapting better than choosing North at departure?** The evidence is mixed. In replication the adaptive rule gained four wins and lost three against fixed North, a net gain of one. On shared wins it accumulated roughly 84% more waiting. The same policy lost four wins against North in the comparison set. A single aggregate win rate hides the tradeoff.

## Inspect a missed deadline

On encounter 385 at 09:12 the comparison projected a finish of 18:28 after switching and 19:36 if staying. The switch missed the 22:00 deadline. Staying succeeded at 19:36, even after 187 seconds inside a closed passage. Starting North from the outset finished at 14:08. A later diversion and a North departure are different journeys.

The [old debrief](../evidence/core97/before/1280-final.png) gave no total for this wait. The [new watch log](../evidence/core97/1280-wait.png) jumps to 16:18. The convoy cleared at 18:00, but Tern continued to hold Outer reach. At [19:25](../evidence/core97/1280-clear.png) the first second counted toward the required twelve. These are observations of the successful Outer run. The switched run is examined separately above.

## Read the passage at the selected second

The 0.97 chart compressed a 290 m radius into about six pixels. In 0.98 the overview stays north up and a second view enlarges the selected passage. The red dot always represents Sable. The square marks the final position. When Sable stays still they can coincide.

| Encounter 385 | What the chart now tells you |
|---|---|
| [16:18](../evidence/core98/1280-wait.png) | Sable is inside the boundary. Bergen blocks the passage. |
| [18:00](../evidence/core98/1280-tern.png) | Tern still blocks access after the convoy leaves. |
| [19:25](../evidence/core98/1280-clear.png) | The first second now counts. |
| [19:36](../evidence/core98/1280-final.png) | The full twelve seconds have counted. |

The chart follows the selected time even if the log shows later events. It omits the inset on short journeys, far from the passage, or when all four placements would cover the track or a return circle. The log and status strip remain available. The name represents the first convoy member inside the circle and can appear alongside Tern. No other vessel positions are drawn in the inset.

**Next test.** Compare players starting on Outer with and without the two-route forecast. Record the estimate they relied on, whether they revised the route and what happened after the choice. Ask them to explain why a convoy clearing does not guarantee immediate access. Track finish time, deadline misses, hold credit and waiting separately. Leave the default start unchanged.
