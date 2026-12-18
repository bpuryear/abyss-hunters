# The Escort · independent passage

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · first clock comparison against d9193fff. Intercept Kelda previously put Tern more than 30 km away on a separate heading. The [old journal test](../escort-passage.test.js) freezes those courses at 02:00. New wartime departures put Tern on a parallel track beside Kelda. The group turns and slows to anchor at a fictional destination. A hit can interrupt that commitment, including a recall caused by a hit on Petrel. Existing crossing logic then controls Tern. No new hull, weapon, hostility or credit rule.

## Can the captain see the arrival?

[Under way](evidence/escort-clock/observer-before.jpg) · [At anchor](evidence/escort-clock/observer-after.jpg) · [Chart](evidence/escort-clock/chart-after.jpg) · [Watch](evidence/escort-clock/chart-watch.jpg)

Reid, 18 June 1984, seed 7. Order zero speed, take four Sonar reports at elapsed 07:00, 07:12, 07:24 and 07:36 and select Tern at 08:00. [Before](evidence/escort-clock/before.json) and [after](evidence/escort-clock/after.json) bracket 06:08:25 UTC. Only live reports contribute names to the arrival. With one current sighting only Kelda is announced. With neither, no announcement. Future waypoints are absent from the watch projection.

Run `npm run offline` then `node tools/escort-clock.mjs`. The [Chromium replay](evidence/escort-clock/report.json) loads the prior second, advances in a muted 1440×900 120% observer view and independently on the muted 1920×1080 100% chart. Both runs recorded one Watch entry, saved the same bytes as uninterrupted simulation and restored at 08:25. The browser exercise covers the arrival second. The full passage runs in simulation.

## Independent clock

Run `node --test escort-passage.test.js war-*.test.js crossing.test.js watch-view.test.js shuttle207.test.js`. For 600 seconds per case, compare every member's position, heading, speed and loss on every tick against a world containing just surface traffic, groups and timetables. The second group is the existing civilian Fjord, Bergen and Puffin convoy. Another hostile formation remains unproven.

| Departure | Seed | Elapsed arrival | Fire | Tonnes |
| --- | --- | --- | --- | --- |
| Intercept Kelda, 18 June | 7 | 08:25 | None | 0 |
| Free patrol, 18 June | 8 | 09:34 | None | 0 |
| Intercept Kelda, 19 June | 10 | 09:27 | None | 0 |

Two regressions surfaced during development. A Petrel hit could advance Tern with both groups on the following tick. The new test compares that step with the crossing alone. The status line also continued to say Under way while stopped. The replay checks both labels. Journal 106 records the new passage even if Kelda was previously sunk and the station is vacant. Versions 103 and 105 retain their movements. The mixed-day fixture checks 103 followed by 106.

The campaign calendar uses 1984. The Norwegian Sea model library uses the 1987 regional set. Independent inspection of seeds 7 and 8 found the existing [Boris Chilikin](ATLANTIC_PAIR.md) and [Krivak I](KRIVAK.md) meshes on C05 and C06. Tern remains outside the listed targets. The class artwork spans refits and exact 1984 fittings remain unverified.

This is a short scheduled passage. It has no weather-dependent speed, persistent multi-day fleet roster or report submission yet. Keep the next-departure comparison, response and recovery, second hostile group, acceleration, clips, aviation, animation audit, live human trials and M2 performance open.

## What did the sighting change?

[#397 · Observe and return](https://github.com/bpuryear/abyss-hunters/issues/397) builds on 10fe7935. The previous return always filtered orders by losses. Keeping the sighting and submitting it now lead to different playable orders.

In Contacts, select a current Kelda report from Sable and choose [Send Kelda sighting to Fleet](evidence/sighting/1440-contacts.jpg). Selection leaves it in the notebook. [Acceptance](evidence/sighting/1440-accepted.jpg) is explicit, costs no time and survives reload. The crew records both the observation time and the submission time. Only the latter appears on the return and affected order. An expired contact, civilian vessel, unrelated selection or unrefreshed Fleet report cannot be submitted. The first accepted sighting stands for the patrol.

Reid, seed 7, 18 June 1984. Order Sonar at departure, select Kelda at 00:12, send or keep, then order Guide at that same second. Each returned via East at 06:12:35 UTC, hull 100%, zero tonnes, no shots. The Heavy upgrade remains available on both branches.

| Choice | Return | Second departure on 19 June at 06:00 UTC |
| --- | --- | --- |
| Keep | [Notebook only](evidence/sighting/notebook.jpg) | [Intercept Kelda](evidence/sighting/notebook-orders.jpg) starts without the track. |
| Send | [Accepted, Intercept incomplete](evidence/sighting/1920-port.jpg) | [Pursue Kelda](evidence/sighting/1920-orders.jpg) replaces Intercept. Fleet supplies a [fresh track](evidence/sighting/1440-sailed.jpg) for 180 seconds. |
| Try again after reload | Rejected, identical saved bytes | Same offer, same conditions and inventory as sending once. |
| Send on the final departure | [Second acceptance](evidence/sighting/terminal.jpg) after an independent track update | Operation over. No further orders. |

Hunt Petrel remains the default when available. Sable starts with no automatic selection. The intelligence changes what the captain knows. The matched controls compare actual ship positions, the civilian convoy and ammunition. The track lapses normally unless updated. A test found that an earlier card's expiry could stop Next Event after an update. Watch retains the historical expiry and the interruption now follows loss of the live track.

### Reproduce the comparison

Run `npm run offline`, `node tools/sighting.mjs` and then `node tools/sighting-returns.mjs` using the same OUT directory. [First replay](evidence/sighting/report.json) covers keyboard on Free patrol at 1440×900 120% and pointer submission on Intercept at 1920×1080 100%. [Control and ending](evidence/sighting/returns.json) use the saved Free patrol branches. The browser plays the submission, save, reload, last second of the hold, review and next departure. The intervening sailing and final return use simulation checkpoints.

[Initial](evidence/sighting/sweep-initial.json) · [Accepted](evidence/sighting/sweep-accepted.json) · [Last second](evidence/sighting/sweep-returning.json) · [In port](evidence/sighting/sweep-port.json) · [Next patrol](evidence/sighting/sweep-pursuit.json) · [Notebook control](evidence/sighting/notebook.json) · [Final return](evidence/sighting/terminal.json)

Run `node --test sighting.test.js report-events.test.js war-*.test.js` for both first assignments, duplicate and stale input, replay, expiry, rejected departures and terminal checks. No extra saved campaign fields are trusted. The journal recreates acceptance and the loader checks that the next assignment was actually offered.

An independent Astra 6.3 reader could not tell whether the first brief's “three-minute report” described age or remaining life. A fresh reader of the revision identified the replaced assignment, expiry, undamaged return and incomplete intercept. They were uncertain about the Heavy upgrade and what happens after expiry. These are internal still readings. Human play, other intelligence requests, repeated campaigns, service delays, active escort responses and native M2 timing remain open.

## Break off or continue

On Intercept Kelda, a surviving transport can draw a response from Tern. Sable's crew offers **Break off · End attacks this patrol** in the same place that later offers damage control. Contacts still identifies traffic. Selecting a contact, moving the camera or steering toward East cannot dismiss the threat. Break off preserves the helm, cancels preparation without spending the round and leaves any shot already away in flight. Review the exit in Orders and steer home manually.

In the recorded journal the hit at 00:52 stops assisted 4× play. The response uses a fictional deadline, independent of distance, heading or the camera.

| Decision | Result |
| --- | --- |
| Break off at 01:00 | Sable clear immediately. No more attacks until port. |
| Break off at 01:43, after the 01:28 splash | Near miss at 01:46. No new damage. |
| Continue without sinking Kelda | One drive breach at 01:46. Decide within 18 seconds whether to spend one kit on a 30-second patch. |
| Sink Kelda by 01:46 | Interrupt the response. A hit one second later cannot undo damage. |
| Tern already committed to the Petrel crossing | No second response. |

[Six replay checks and build digest](evidence/escort-choice/report.json) cover chart and pointer at 1440×900, 120% and exterior and keyboard at 1920×1080, 100%. All six restored. The last two player choices at 01:43 start from byte-identical saves. Both deliver [Tern's pending Sonar report](evidence/escort-choice/exterior-keys-continue-delivery.jpg) at 01:51. Compare the [warning](evidence/escort-choice/chart-pointer-withdraw-warning.jpg), [near miss](evidence/escort-choice/exterior-keys-withdraw-outcome.jpg) and [drive breach](evidence/escort-choice/exterior-keys-continue-outcome.jpg). The interruption and diversion cases are simulation tests.

Run `node --test escort-choice.test.js audio154.test.js`, then `npm run offline`, `node tools/escort-choice.mjs` and `node tools/escort-film.mjs` with Chromium and Playwright FFmpeg installed. The films show the [previous journal rules](evidence/escort-choice/previous.mp4) and [late withdrawal](evidence/escort-choice/withdraw.mp4) on the same current renderer. Both are muted Linux recordings transcoded to H.264. Web Audio tests check scheduling only.

An independent Astra reader understood the deadline and attack restriction but questioned whether East mattered. Removed the empty arrival line from the warning. Kelda near the helm and the competing report countdown still need uncoached review. No human readability result, listening verdict or M2 performance claim. Flight, incoming torpedo, further damage and port consequences remain open under #397, #60 and #37.

## A flight during repairs

[#60](https://github.com/bpuryear/abyss-hunters/issues/60) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) · first crew and journal comparison. The flight runs off-screen. The existing rescue model is parked on Invincible. Art has a request for an independent airborne rig. No flight silhouette, rotor, wash or aircraft audio is claimed here.

In a new Intercept Kelda journal, continue through the drive breach, patch at 01:46 and send Sonar at 02:10. Keep steering Sable.

| Elapsed | Crew evidence |
| --- | --- |
| 02:16 | [The drive breach is sealed and a helicopter arrives](evidence/flight-watch/chart-pointer-arrival.jpg). Intent is unknown. Sonar still has six seconds to work. |
| 02:22 | [Sonar reports Tern](evidence/flight-watch/exterior-keys-delivery.jpg). The aircraft gives no targeting information. |
| 02:24 | [Fleet reports a hunt](evidence/flight-watch/chart-pointer-hunt.jpg). Detection of Sable remains uncertain. Continuing needs no input. Breaking off cancels preparation and ends new attacks for this patrol. [Helm orders stay in force](evidence/flight-watch/exterior-keys-ordered.jpg). |
| 03:01 | [Watch after reload](evidence/flight-watch/chart-pointer-watch.jpg) records one departure. The original uncertain observation survives alongside the assessment. Departure awards nothing. |

The fictional schedule uses seed 10 for an early recall to another group and seed 8 for routine passage. Seed 7 changes to a hunt after a reported escort hit. The recall is scripted. No dynamic allocation of an aircraft between two active formations, new damage event or guaranteed safety from withdrawal is implied. There is no flight without the Kelda group. Journal 107 retains the earlier no-flight comparison. Journal 108 replays the aircraft from the patrol orders.

### Interface review

The [Cold Waters manual](https://store.steampowered.com/manual/541210) distinguishes evidence and age on the plot. [Silent Hunter III help](https://github.com/Kernal77/Lili_Marlene/blob/cf059c3415c2e95d60c13e7f22cbcb32af89b505/SH_III/data/Menu/en_help.txt#L83-L109) describes a dismissible event view. [Xbox guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) covers context. Applying those references here keeps the action in Sable's crew area, avoids a forced camera cut, and withholds the private departure countdown. The urgent repair offer takes precedence. A pending repair shares its progress with the flight caption.

An independent Astra 6.3 reader correctly identified the revised assessment and manual orders but could not tell whether withdrawal would stop the hunt. The revised caption says the hunt continues either way. The reader also flagged Kelda near the gauges. Human comprehension, benefit of breaking off, competitive comparisons and M2 timing remain unverified.

Run `node --test flight-watch.test.js escort-choice.test.js` for the absent-player clock, different assignments, overlapping work, launch continuity, log rollover and save boundaries. Run `npm run offline` then `node tools/flight-watch.mjs` for the [desktop replay](evidence/flight-watch/report.json) with [02:15](evidence/flight-watch/before.json) and [02:24](evidence/flight-watch/after.json) journals. Muted Linux Chromium with reduced motion, chart and pointer at 1440×900 120%, exterior and keyboard at 1920×1080 100%. The browser reloads the page during the hunt and plays to departure. Run `node tools/flight-cold.mjs` afterward for the [separate Chromium process check](evidence/flight-watch/cold.json) at 02:24. It verifies manual control, the crew message, the original log and the absence of a premature departure. Native performance remains untested.

## Incoming torpedo

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#37](https://github.com/bpuryear/abyss-hunters/issues/37)

Reid, Hunt Petrel, seed 7. Select Sonar at 00:00, 00:12, 00:24 and 00:36. Select Petrel and prepare Single at 00:48. Launch at 00:52. At 01:28 the first hit opens an uncertain Sonar warning. Prepare another Single at 02:04 and leave it ready. Start both paths at [02:09](evidence/incoming-watch/evade-before.json).

| Crew evidence | Decision and consequence |
| --- | --- |
| [Possible torpedo](evidence/incoming-watch/chart-pointer-evade-warning.jpg) | No evasive order yet. An early follow-up sinking can end an uncertain warning. Otherwise the seeded game draw confirms one in three warnings. |
| [Incoming at 02:10](evidence/incoming-watch/chart-pointer-evade-confirmed.jpg) | Order Evade or keep the launch available. View Sable is optional. Home keeps the focus on Sable. A confirmed threat survives a later sinking or report expiry. |
| [Miss at 02:34](evidence/incoming-watch/chart-pointer-evade-outcome.jpg) | Evading immediately leaves 21 seconds of launch suspension. The prepared round and helm orders survive. The [saved game](evidence/incoming-watch/evade-after.json) permits launch again at 02:55 with the report still current. |
| [Hit at 02:34](evidence/incoming-watch/chart-pointer-continue-outcome.jpg) | Continuing here opens one drive breach and the existing 18-second patch decision. [Same loaded tube](evidence/incoming-watch/continue-after.json). No additional 90-second retaliation. |

The fictional decision lasts 24 seconds after confirmation. Launch suspension lasts 45 seconds from the order, never redirects an outgoing weapon and never renews a report. A track can still expire during the hold. The warning, outgoing order and breach have separate identities. Journal 109 replays the draw on the simulation clock. Journal 108 keeps the prior counterstrike.

### Reproduction and limits

Run `node --test incoming-watch.test.js war-sim.test.js audio154.test.js` for both sides of confirmation, one-second boundaries, legacy saves, competing shots, Watch rollover and Web Audio scheduling. Run `npm run offline` then `node tools/incoming-watch.mjs` for [four muted desktop replays](evidence/incoming-watch/report.json). Chart uses 1440×900 at 120% by pointer. Exterior uses 1920×1080 at 100% by keyboard. Both use reduced motion. Launch resumption after restoring the browser save is tested in simulation.

Run `node tools/incoming-film.mjs` with Playwright FFmpeg installed for [a later decision at 02:27](evidence/incoming-watch/close.json). These two muted Linux Chromium captures use View Sable and Home before resuming. Evading here costs another 38 seconds of launch time after the miss. The boat-relative pass uses the existing Art torpedo and screw. It conveys no enemy position or bearing. Film timing reflects software rendering.

[Pass clip](evidence/incoming-watch/pass.mp4) · [Damage clip](evidence/incoming-watch/hit.mp4) · [Miss in Watch](evidence/incoming-watch/pass-watch.jpg) · [Impact in Watch](evidence/incoming-watch/hit-watch.jpg). Clips are excerpts transcoded to H.264 at 12 fps, without changing playback speed. The pass can be hard to see against dark water. The effect and damage sites are separate, so exact contact with the damaged compartment remains unverified.

A fresh Astra reader understood both clocks, the manual helm and the missed attack. They questioned whether the order was accepted when comparing the decision and outcome frames. The [immediate acknowledgement](evidence/incoming-watch/chart-pointer-evade-ordered.jpg) replaces the action. They also wanted a direction on the chart. The crew currently has no public bearing. Roadmap review, audible listening, native timing, human comprehension, and the wider service and second departure comparison remain open.
