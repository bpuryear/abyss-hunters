# What happened while I was looking outside?

**At 03:00 the captain can inspect 01:00 without leaving the patrol.** Sable is stopped at 25 m. Two minutes ago she was making 16 kn at 70 m. Bergen reported engine trouble at 02:12 and crossed the handover line at 02:14. The new [watch log](../evidence/core105/release/minute.jpg) shows those events against Sable’s depth record.

## Try it

In a single battle, press **K** on the chart or in Exterior. Choose a report, click the depth trace or move the slider. Arrow keys move the focused slider by one second. **Latest** returns to the current second. Closing the log resumes a running patrol or leaves a paused one on hold. Selecting a time only changes what you inspect. Use the debrief after a voyage to retry a decision.

The trace covers the full elapsed voyage. The text list retains the latest 32 reports. Several reports can share a timestamp. They use the same hull readings, sampled before any orders at that second. Other modes keep their original log.

## What went wrong

The [0.104 log](../evidence/core105/before/log.jpg) put an unrelated departure order beneath the Bergen assignment. The captain was returning via Outer reach and the old entry pointed to North passage. The log offered no way to distinguish reports two seconds apart from reports two minutes apart. The button also moved into a hidden side panel in Exterior.

The [earlier chart](../evidence/core105/before/chart.jpg) left a gap beneath the roster at 1280 × 720. The [new chart](../evidence/core105/release/chart.jpg) uses that space for the latest timestamped entry. The hull remains pinned below. **Log [K]** appears in the top bar when the side panel is folded or the camera moves outside. The [larger desktop view](../evidence/core105/wide/minute.jpg) uses the same reading scale.

## Evidence and limits

- On [1280 × 720](../evidence/core105/release/review.json) and [1920 × 1080](../evidence/core105/wide/review.json) Chromium changed the selected second by graph, slider and report. Five seconds of browser time passed with the clock still at 03:00. The underlying chart and helm matched after close.
- The [Open ocean check](../evidence/core105/desk.json) follows the same boat through the [folded chart](../evidence/core105/folded.png), [Exterior](../evidence/core105/external.png) and an inspection of the hull. It checks access by button and shortcut, a paused departure and the running clock after closing.
- One internal reader correctly separated the current clock from the selected time. The reader interpreted “6 of 32” as 26 hidden messages. The release says “Keeps last 32”. A single agent reading a still cannot establish human usability.
- Journal tests cover 40 identical messages, rollover, same-second reports, preview isolation and retrying the other pilot choice. Timestamps reconstruct from existing inputs. Long-session stability on the target Mac remains unverified.

## What still feels thin

The [Sea Power study](sea-power.md) describes a scene that remains useful beside the map. Opening this log still covers most of the immediate scene. The [Cold Waters study](cold-waters.md) raises a second question. Can the captain tell when the assignment is complete and what still prevents departure? An event list can tell you that something happened and still leave its consequence unclear.

| Next comparison | What to measure | What would count as failure |
|---|---|---|
| A narrow watch panel beside the exterior against the current held dialog | Time to find a report, camera changes, and whether readers correctly distinguish the two clocks | Faster answers accompanied by more mistaken orders or less awareness of current depth |
| A recorded helm order alongside the resulting depth trace | Ask where the boat first reached the requested depth and whether the order changed before it got there | Players confuse a requested value with achieved depth, or replay implies knowledge the player lacked |
| A crew task interrupted by a new incident in Open ocean | Time to identify which task stopped, why and what remains, then compare with an uninterrupted replay | Players need to search several panels for the same explanation |

Keep [Pilot slots](slots.md) as a control for repeated decision tests. More authored navigation exercises cannot establish whether the core encounter holds attention.
