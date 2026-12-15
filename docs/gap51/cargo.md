# Broken convoy · Kelda has a delivery to make

Choose **Scenario setup → Broken convoy → 6 → Auto**. Keep North passage and Standard repair detail. Select Begin battle. For the tested view, switch to Chart and use 32× with Pause on events enabled. After an interruption, select 32× and press Space to continue.

## What changes the assignment?

Kelda has an East Quay delivery window ending at 11:00. Bergen takes port priority during engine trouble. Kelda slows when it reaches the queue, resumes if the port clears and turns toward South Harbour when it can no longer make the delivery. Its decision uses its own progress and the public port situation. Sable can withdraw without changing it. When we removed Bergen’s interruption in a matched simulation of scenario 6, Kelda delivered instead.

The destination is an abstract transfer line. There is no rendered terminal, unloading sequence or coordinated opposing group yet. The cast and original quick start are unchanged. New Broken convoy starts use journal version 17. A version 16 replay retains its original behavior.

## Two endings from the same decision

In the [0.146 control](../evidence/core147/old/brief.jpg) the supply ship had no delivery record. In [the new opening](../evidence/core147/new/opening.jpg) Kelda [waited at 04:16](../evidence/core147/new/waiting.jpg). Sable took damage at 06:30. At [06:35](../evidence/core147/new/decision.jpg) Kelda diverted. Open [Brief](../evidence/core147/new/brief.jpg) or press W when the cargo report is displayed.

- **File diversion** spends 30 seconds of the support crew budget immediately. The clock and helm stay unchanged. Filing secures the assignment. The boat must still get home. Sable [cleared North at 12:19](../evidence/core147/new/win.jpg) with mission credit.
- Select the filing entry and **Retry before orders**. Withdraw instead and resume. Sable [returned at 12:19](../evidence/core147/new/returned.jpg) without credit. Both branches record the diversion independently.

This was a full automated playthrough from the setup menu at [1280 × 720](../evidence/core147/new/report.json) and [1920 × 1080](../evidence/core147/large/report.json). A reviewer spotted footer overlap in the [first draft](../evidence/core147/first.jpg). Brief now scrolls separately from its footer. Both runs focused and expanded each section with the keyboard. The reviewer found the revised layout clear but wanted a more obvious scrolling cue.

## When did crew time matter?

We used Auto, North and Extra stores, which leaves 30 seconds of support. On diversion we cloned the same state, filed in one branch and withdrew in the other. Both branches requested Stores at the first opportunity with water aboard. No other orders followed. These deliberately limited policies do not represent an attentive human crew.

In the [initial 128 starts](../evidence/core147/paired.json), 31 ships diverted. Waiting until [20% water](../evidence/core147/reserve.json) to request Stores produced the same ending counts. The [fresh 512 starts](../evidence/core147/fresh.json) yielded 243 direct deliveries, 123 after waiting, 108 diversions after waiting and 38 diversions after resuming.

| Paired outcome after diversion | Initial | Fresh |
|---|---:|---:|
| Both boats lost | 27 | 131 |
| Filing earns credit, withdrawal brings the boat home | 4 | 14 |
| Filing loses the boat, withdrawal preserves it | 0 | 1 |

**The exception was scenario 1278452648.** At 06:50, filing spent the remaining support time. Sable flooded at 12:15. Withdrawing and leaving the support team idle also lost Sable at 12:15. Withdrawing and assigning Stores at 06:50 brought Sable home at 12:42. The [three-way regression](../../crew-choice147.test.js) replays the orders from journals.

The [roadmap](brief.md) asks for repeated reversals across fresh starts. One reversal in 146 diversions falls short. Studying how crews respond to simultaneous demands takes priority over adding another timed event. The trial gives no evidence of human preference, current retail parity, extended stability or target Mac performance.

## Reproduction

Run `npm test`, `npm run build`, `npm run offline`, `node tools/standalone.js` and `node tools/kelda145.mjs` for [planner, save and restart](../evidence/core147/planner/report.json). Run `node tools/cargo147.mjs` at default size, then with `WIDTH=1920 HEIGHT=1080 OUT=/tmp/cargo147wide`. Use `BASELINE=1` for the 0.146 control. Run `node tools/cargo-policy147.mjs` with no arguments, with `--reserve` and with `--fresh` for the three simulation samples. Both initial samples reproduced identical runs and summaries on replay.
