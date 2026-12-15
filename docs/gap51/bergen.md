# The ship was 35 metres short

At 03:00, Bergen was still struggling with engine trouble. The [chart](../evidence/core103/late/1280-berth-delayed.jpg) put her 35 m short of the line and Sable 580 m from station centre. The earlier Watch relief exercise would have awarded the handover. In the new Bergen assignment the captain had to stay. At 04:00 [shore watch took over](../evidence/core103/late/1280-berth-return.jpg).

## Try it on the desktop

1. Open **Plan battle → Convoy crossing**. Pick **Bergen**, **Auto**, **Outer reach**. Enter **159** and begin patrol. Press **N** to advance between reports.
2. At 01:00 set speed to zero. Watch Bergen’s distance to the dashed line. Her engine trouble starts at 01:33. Stay within the circle until released. Restore 16 kn and complete the passage. Retry at 03:00 and leave then to see what changes.
3. Try **0** for a late transfer at 03:50. On **1987**, compare [Bergen under way](../evidence/core103/paired/1280-berth-dispatch.jpg) with [Bergen held](../evidence/core103/paired/1280-queue-dispatch.jpg). For the held sailing, keep going so Sable is beyond 900 m at 03:00. The old [clock exercise](dispatch.md) remains available.

This is a remote watch transfer. The ships start kilometres apart. Bergen has to cross a line 500 m north of her own departure. Sable's station stays at Sable's start. A port hold changes Bergen's actual motion and cancels the watch. An ordinary delay keeps the watch active until arrival or 04:00. The transfer, cancellation and shore relief have distinct log entries.

## Did it change a decision?

[666 complete scripted voyages](../evidence/core103/paired103.json) used automatic helm and Outer reach. In 96 pairs the opening positions, weather and passages matched. Only the port schedule differed. On every pair, continuing at the starting speed won the held sailing and lost the ordinary one. Stopping at 01:00 and resuming at 03:00 reversed both outcomes.

| Nine ordinary sailings with late arrivals | Wins | Seconds stopped across all nine |
|---|---:|---:|
| Stop at 01:00 and resume at 03:00 | 4 | 801 |
| Stop at 01:00 and resume on release | 9 | 1,257 |

We selected the nine delays from encounters 0–511 after inspecting arrival times. Five ended with a late transfer and four with shore relief when waiting for release. These cases demonstrate consequences. They cannot estimate success rates for unfamiliar players.

**The simple rule still wins.** Read the dispatch, stop if instructed, leave on release. That won all 192 main trials for this rule. A player can still ignore the ship. The [previous roadmap](next.md) asked for a reason to look outside. This test only partly satisfies it.

## Next experiment

Take the [Cold Waters](cold-waters.md) lesson about varied obligations and the [Sea Power](sea-power.md) example of following several jobs across views. Give the captain a choice between requesting an early replacement at a visible cost and risking a missed passage while waiting. Keep the present rule as a control. Require an example where each choice wins on the same initial orders. Reject an option if it always pays to wait.

Test the stopped helm action too. The [late chart](../evidence/core103/late/1280-berth-delayed.jpg) offers “Head early” beside an order to stay. Ask players whether they understand the risk before they press it. Inspect view switches and real-time interruptions with fresh players before adding further assignments.

The [paired Chromium runs](../evidence/core103/paired/review.json) cover both variants to 03:00 at 1280 × 720 and 1920 × 1080 on the first candidate. After a missing-duty guard, planner copy and review distance correction, the [release check](../evidence/core103/late/review.json) covers encounter 159 to 04:00 at 1280 × 720. Full voyages above used the simulation directly. No human or external competitive test took place.

The new captures are embedded in this edition. For older screenshots, keep Abyss-Study-0.102.html in the same directory.
