# The map changes. The assignment stays the same.

**0.100 baseline** · [0.101 introduced changing orders](dispatch.md) in the planner. The automatic-helm results expose the remaining limits.

**Give the captain a different reason to leave port.** Across [192 scripted starts](../evidence/core100/briefs.json), Open ocean and Convoy crossing each produced 96 distinct layouts, three weather conditions, one assignment and one named convoy roster. We checked again after three minutes of simulation with no player input. The counts held. A different starting position can still affect a decision, but the briefing rarely requires a new plan.

[Cold Waters](cold-waters.md) sets the stronger example for mission variety. The SUBSIM review describes departures where an encounter may never develop. [Sea Power](sea-power.md) sets the stronger example for following several things at once. The Stormbirds preview shows the chart and scene working together while groups carry on with their own tasks. Keep one boat under player control. Give the world around that boat reasons to change without waiting for a click.

## The next three playable tests

| Priority | What the captain experiences | How to decide whether it works |
|---|---|---|
| 1 · Different orders | Preserve the current crossing as a control. On the same geography add a patrol with a scheduled relief and a transit under a recall order. In the first, leaving early forfeits the handover. In the second, a dated recall authorizes an immediate return and cancels the old task. The debrief records what the captain completed or left unfinished. | Use identical seeds, positions and weather. Replay an early departure and a late departure under all three briefs. For every pair of briefs find at least one plan that succeeds under one and fails under the other. Reject differences caused only by names or countdown length. |
| 2 · Revised orders | The duty officer posts a revised instruction while the player is looking outside. One entry shows what changed, when it arrived and which order it supersedes. The chart, briefing, exterior and log agree. | Save one second before and after each revision. Reload, advance at 1× and 32×, change view and retry from the log. Require the same active order and reason for the outcome, with no duplicate interruptions. |
| 3 · An independent world | Give civilian groups competing schedules. A delayed ship may be left to catch up, or the group may wait and miss its slot. The player can watch the group separate and see the later cost. | Hold initial positions fixed and change only a published schedule. Observe a different group decision and a consequence later in the voyage. Ask unfamiliar players to explain the sequence before showing the debrief. |

These are proposals. The preceding route experiment [failed its waiting criterion](routing.md). The original [Open ocean comparison](current.md) also reproduced the older aggregate results across 3,072 scripted runs. Neither establishes a compelling core loop. Hold campaign expansion until players can describe a decision they would make differently on a second run.

## What this build lets a player do

In a finished single battle, pick any earlier second on the [watch log](../evidence/core100/retry/1280-selection.png). **Retry from** reopens the [paused chart](../evidence/core100/retry/1280-retry.png) before the player orders at that second. **Restart from 00:00** starts over. The existing browser save remains available until explicitly replaced. Retrying leaves the old debrief, so record the original result first if comparing two plans.

At 09:12 in crossing 385 a diversion produced a deadline miss under the scripted orders. Replaying to the instant before the diversion reproduced the independent 09:12 checkpoint. Letting the previous course stand finished at 19:36. This is one verified example of a consequential choice under identical conditions. It leaves the assignment unchanged.

Compare the [old reload](../evidence/core100/baseline/reload.jpg) with the [restored workspace](../evidence/core100/layout/reload.jpg). At 1280 × 720, keeping the sidebar folded and helm compact restores 304 pixels of chart width and saves 44 pixels of helm height. The [wide inset](../evidence/core100/layout/exterior.jpg) stays 512 pixels wide after reload. At 1024 pixels the full helm temporarily returns so the controls remain available.

## What still falls short

| Area | Evidence | Next acceptance test |
|---|---|---|
| Desktop readability | [Interface audit](interface.md). The earlier chart repeated status in several places. Layout preferences now survive reload in single battles. That still leaves first-time players facing a dense default. | Randomize default and compact layouts. Ask ten new players to name the controlled boat, current task, pause reason and next available decision. Proposed minimum is eight correct on each question. Record wrong answers and time separately. |
| Water, motion and scale | Inspect the archived [waterline](../evidence/core89/new/waterline.png) and [group view](../evidence/core83/frame-10.png). Bright wave crests compete with hull contact. A surface streak can make a stopped vessel look underway. | Record matched 15-second beam and quarter views in calm and rough water. Count deck occlusions. Hide labels and ask observers which vessel stops across five crossings, with and without the inset. |
| Camera and sound | The Sea Power preview describes moving details and voice repetition. Still captures cannot establish audio quality or camera comfort. | Compare matched clips containing a routine report and a time-sensitive interruption. Measure whether viewers retain the subject after the camera change, notice the interruption and hear repeated cues. Run silent and audio-on trials. |
| Performance and persistence | A [two-second Linux browser sample](../evidence/core100/smoke.json) averaged 23.8 callbacks per second with a 633 ms stall on software rendering. A deterministic input replay checks game state. Hardware cadence, memory growth and long-session saves remain open. | Run three cold starts per view on the target Mac, 60 seconds warmup and 300 seconds sampled. Require at least 30 frames in each rolling second. Then test two hours with mode changes and save recovery in a fresh browser. Investigate every state mismatch, crash and context loss. |

## Evidence standard

The reference chapters use supplied reviews and imagery. Versions and sources are listed separately. The current study includes internal agent criticism, simulated voyages and Chromium interaction tests. It contains no direct human preference result or fresh play session in either reference game. For a competitive trial, match task, duration, viewport and audio level, remove branding where permitted, randomize order, record recognition and publish losses by task. Do not average away a failed control, a lost save or a missed deadline.

The [historical roadmap](roadmap.md) records the earlier backlog. The three tests above set the current order of work.
