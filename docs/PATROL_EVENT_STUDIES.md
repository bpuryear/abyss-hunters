# While the crew works, what does the captain do?

**Owner decision · [#22](https://github.com/bpuryear/abyss-hunters/issues/22)** — Retire the torpedo rhythm prompt. Build tension from a continuing patrol, a commitment the player cares about and a report that has yet to arrive. Keep routine crew work automatic. Earlier suggestions for optional pulse practice or an arcade fallback are superseded.

[Open the two studies](examples/patrol-events.html) by saving the HTML file and opening it in a browser. Choose **02 Torpedo report → Run watch** and leave the controls alone. Try it again and choose **Take survey**. Compare the next watch, then save during the weather update and restore after handover. The other study tests a vertical launch and a harbor interruption.

These are original silent storyboards for the sandbox. The HTML steps through authored public reports. It illustrates a decision and its cost, with no simulation of the event itself. The five-second playback interval only sets the reading pace. Nothing depends on dexterity. The game is unchanged by this study.

## What the footage actually shows

In the [Abyss 0.179 capture](evidence/core179/play/departure.mp4), at **00:00** the paused shot includes Sable. By **00:02.5** the hull has left the frame. At **00:03** the top panel reads “Missed” while the camera still shows 33 s. The [UI code](https://github.com/bpuryear/abyss-hunters/blob/7fe4162ca20d6595347757acd9aec305ae5b3efb/wake-ui.js#L70-L90) and [test](https://github.com/bpuryear/abyss-hunters/blob/7fe4162ca20d6595347757acd9aec305ae5b3efb/wake-ui.test.js#L26-L37) tie that word to a beat. A player could mistake it for a final outcome. Renaming the label would leave the extra task intact.

The 4.07 s controlled recording has no audio. It establishes a visual collision. It cannot tell us how often players misread it. An [older automated comparison](evidence/gap51/decision-gap.json#L1-L16) secured the opening objective in 512 of 512 standard runs without beat input, with 498 wins. This is a historical script across two routes, with no measure of fun or current balance.

## What to borrow from submarine games

| Evidence | What it supports | Abyss experiment and tradeoff |
|---|---|---|
| **Cold Waters** · [manual image audit](COLD_VISUALS.md) and [interface notes](REFERENCE179.md). Rechecked the June 2017 manual, pp. 5–6, 15, 43–44. | The briefing and port report reuse an identity and date header. The exit screen groups conditions, and the port screen shows elapsed time. The map legend is a key, with no full map pictured there. | Anchor Sable, location, clock and the active plan across briefing, chart and port. Reserve the center for the scene. On return, put time spent beside what changed. Check whether the captain can name the next commitment without reopening orders. |
| **Cold Waters** · [Stevens review notes](COLD_REVIEW.md) and [Basalt On Fire, pp. 6–8 as summarized](gap51/cold-waters.md#L20) | The reviewers describe freedom to watch outside, control time and remain responsible while waiting. | Acknowledge once. Keep chart, helm and time available. A camera can make an event memorable but can also steal attention from a competing obligation. Measure the lost information. |
| **Silent Hunter IV** · [2007 review, lines 40–58 and 60–92](SH4_REVIEW.md) | Automatic watch rotation, visible crew replies and radio messages that can change plans. The same reviewer reported long log delays. | Give one open report a short status. Let routine entries accumulate quietly. Make the last meaningful change accessible without scanning a whole patrol. Measure time to recover it after a long save. |
| **Silent Hunter V** · [community tutorial](https://github.com/canou69/SH5-TWoS-FR/blob/c4816de673a81bac051cf7b81ca5f402e52fc2fe/translations/manual/global.tsv#L429) and [journal string](https://github.com/canou69/SH5-TWoS-FR/blob/c4816de673a81bac051cf7b81ca5f402e52fc2fe/translations/manual/global.tsv#L999) | The mod describes delayed crew replies and automatic journal snapshots. These strings establish the stated intent only. | Preserve the original acknowledgment, the later outcome and their times in the same story. On resume, show what is still open. Avoid a second announcement for an old result. |
| **UBOAT** · [catalog description, app 494840](https://github.com/win7guru/steam-dataset-2024/tree/4530e75befa1a01da33d77ffaab3d4e76fdaa766) | The listing advertises changing assignments and separate budget and reputation consequences. It also centers individual sailors. | Borrow the competing assignment. Keep crew work automatic and stay outside the hull. Let a survey change the next departure without tying it to a score. |

[Three Cold Waters episodes](COLD_WATERS_PLAYTHROUGH.md) now give us recorded examples of chart transitions, stacked reports, the port decision and uncertainty on return. The player explicitly values a visible contribution to world news. The study separates that reaction from what the game demonstrably records, then tests the return to an Abyss patrol in 0.201 and 0.202.

## Two different jobs for the same log

**Vertical launch · Make one moment memorable without losing the world.** Stay with Sable by default in the study. The optional still uses distant hills, the waterline and a reflection to give a sense of scale. Leave the 18:42 image open through 18:46. The berth closed and reopened, yet Fjord continued alone. A player who remembers only the spectacle has missed the useful part. The harbor change is independent of the event. Do not imply that one caused the other.

Compare a wide still with a tight crop at the same desktop size. Ask what established scale and which time is current. The [existing shot comparison](DEPARTURE179.md) is a useful baseline for continuity. The [fixed camera check](FIXED196.md) covers motion, while [frame clearance](FRAME190.md) does not validate every event angle. [OpenTTD's embedded news view](https://github.com/OpenTTD/OpenTTD/blob/2630900f338edbdf0c17ea8f762d7c4d76f021d5/src/news_gui.cpp#L405-L414) and [separate focus action](https://github.com/OpenTTD/OpenTTD/blob/2630900f338edbdf0c17ea8f762d7c4d76f021d5/src/news_gui.cpp#L578-L608) offer a useful alternative to a camera cut. No direct Cold Waters vertical-launch shot has been verified.

**Torpedo report · Keep uncertainty without making the player wait for permission.** At 21:07 the crew acknowledges the event. At 21:08 the weather clears. The report is still outstanding. The captain can keep an evening berth or accept a bay survey with a berth tomorrow. At 21:12 the crew confirms a miss. At 21:16 the record closes with no change to career totals. The plan can still be changed. A fixed result across both plans lets us isolate whether presentation or timing changes what a player believes.

For the game, replace this authored choice with an opportunity that exists in the world. Only offer it when relevant. A quiet watch with no prompt is a valid outcome. Use the existing [dated log](EVENTS171.md). Reviewing a recorded second leaves the simulation clock alone. The prototype deliberately lets the reader advance the story with a still open to stress the distinction between image time and current time. It does not propose changing the game's pause rules.

## Closest live test · 0.199

Replayed Norwegian Sea manual regional departures in Node at 8bbc300. The identical waits at 02:40 make a useful blind comparison. The [captain study](CAPTAINS199.md) also tests paired priorities on the same departure. Do not treat these different seeds as a controlled measure of preference.

| Start | Public record at 02:40 | Later result |
|---|---|---|
| 5 | Stayed with Bergen at 02:00. East 210 s, West 12 s. | Arrived at 11:04. Waits held. |
| 7 | Left at 01:59. East 210 s, West 12 s. A change is still possible. | Arrived alone at 09:19. East 12 s, West 210 s. |
| 28 | No commitment forced. | Arrived at 12:59. No swap. |

Try both orders with ten new players. The [0.201 change](https://github.com/bpuryear/abyss-hunters/pull/25) removed the rhythm prompt. Compare the current Watch log with one that also states the open order, alternating which version players see first. Include a quiet interval. Ask “What was known then? What was pending? What could you still change?” Record spontaneous attempts to wait for permission, forgotten updates and whether anyone can name a cost. Proposed screening threshold is eight of ten correctly explaining both the change and the unchanged case. If recall improves but no one can explain why their plan matters, revisit the decision itself.

### Resume check · 0.200

Use the [new Continue recap](RESUME200.md) before adding another overlay. In a synthetic damaged-boat check based on the [existing test](../resume-brief.test.js), the recap retained both a 60 s job and a report due in 12 s. [The 0.200 formatter](https://github.com/bpuryear/abyss-hunters/blob/7fe4162ca20d6595347757acd9aec305ae5b3efb/resume-brief.js) capped the summary at two jobs. Verify that a new pending status remains discoverable on the paused chart even when the recap is full. The [0.202 follow-up](https://github.com/bpuryear/abyss-hunters/pull/26) reproduced a three-job case and now shows all three in time order.

## Handoff by roadmap area

- **#2 · Interface.** Show one current status with prior facts in the log. Test muted, keyboard-only and larger text. [Veloren queues captions independently of effects playback](https://github.com/veloren/veloren/blob/6c73f993a366c042ddd48cfd12102bdfbd90fa55/voxygen/src/audio/mod.rs#L724-L744). Preserve speaker and meaning even if sound is muted.
- **#3 · Scale.** Compare an anchored wide view with a close crop. Measure whether players recover their previous view and notice the unrelated change. Keep [travel time](TRAVEL194.md) distinct from a promised arrival.
- **#4 · Autonomous groups.** Test a short delay absorbed by schedule slack and a longer delay that changes an appointment. [OpenTTD's reduced station wait](https://github.com/OpenTTD/OpenTTD/blob/2630900f338edbdf0c17ea8f762d7c4d76f021d5/src/vehicle.cpp#L2456-L2467) is one example. Preserve the control where a captain's priority never needs to surface.
- **#6 · Saves and time.** Reopen before and after the report. Demand zero early results, duplicate entries, repeated credit or changes caused by viewing preferences. Retain old journal semantics. [Pioneer distinguishes requested and actual clock rates](https://github.com/pioneerspacesim/pioneer/blob/f47103a1a87e387786a6238aeb5e5cff99e94e41/data/pigui/modules/time-window.lua#L24-L42). Test whether a player can say why time stopped.
- **#5 and #9 · Later campaign and career.** Compare one three-day advance, three daily advances and a reload on day two. [Endless Sky applies daily events](https://github.com/endless-sky/endless-sky/blob/73355fa8633aa427707724df0207b9e05c282998/source/PlayerInfo.cpp#L926-L962). [Pioneer distinguishes custom and routine log retention](https://github.com/pioneerspacesim/pioneer/blob/f47103a1a87e387786a6238aeb5e5cff99e94e41/data/modules/FlightLog/FlightLog.lua#L91-L113). Let the captain pin a memory without changing official totals.

## Critique and verification

An independent reviewer found that the first log kept headings but lost the actual closure and outcome. The revised entries retain facts, keyboard focus moves when the last update disables a button, and the restore question no longer presumes an answer. A second critique identified a passive waiting room. The revised study adds automatic playback and the optional berth decision. The example still cannot establish the stakes of a multi-hour patrol.

Run `node docs/examples/check-patrol-events.mjs` with Chromium at `/usr/bin/chromium` or set `CHROME`. The checks cover 320, 390, 1152 and 1440 px widths, archive time, keyboard return, saved plan, missing future entries, automatic progression, pause and retained facts. The studies share one browser save slot. Restoring returns to the exterior. Unsaved steps reset on page reload. These are state and layout checks. Human comprehension and the cost of a competing commitment still need a playtest.
