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

[#60](https://github.com/bpuryear/abyss-hunters/issues/60) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) · first crew and journal comparison. This first comparison ran off-screen. See [Watching the helicopter](#watching-the-helicopter) for the subsequent live view and sound checks.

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

See [Sable and Petrel under simultaneous attack](INCOMING_TRACE.md#live-camera-integration) for the integrated exterior, crew report and save comparison.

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

## Service and the next sailing

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#223](https://github.com/bpuryear/abyss-hunters/issues/223) · [#5](https://github.com/bpuryear/abyss-hunters/issues/5) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6)

Reid, Intercept Kelda, seed 7. Request Sonar at departure and select Kelda at 00:12. In each branch order the return at 02:30. All three return through East on 18 June at 06:15:15 UTC. Fjord independently reaches the pilot station at 06:09:19 UTC. The next departure is scheduled for 19 June at 06:00 UTC.

| First patrol | Confirmed | Service | Stores and second patrol |
| --- | ---: | --- | --- |
| [No launch](evidence/faslane-service/1440-no-fire-port.jpg) | 0 t | 2 h | [Six torpedoes. Intercept remains open.](evidence/faslane-service/1440-no-fire-orders.jpg) |
| [Single at 00:16, drive patch at 01:46](evidence/faslane-service/1440-damaged-port.jpg) | 0 t | 3 h | [Five torpedoes. Kelda survives in repair.](evidence/faslane-service/1440-damaged-orders.jpg) |
| [Singles at 00:16 and 00:56](evidence/faslane-service/1440-sunk-port.jpg) | 8,400 t | 2 h | [Four torpedoes. Kelda is removed as a confirmed loss.](evidence/faslane-service/1440-sunk-orders.jpg) |

Faslane inspects the boat for two hours. The existing yard rates are 30 minutes per hull point and one hour per replacement repair kit. This fictional schedule adds three hours per outstanding module damage level and two hours for a spent VLS reload. Ordinary torpedoes carry over and the single Heavy upgrade stays spent. Service finishing after the scheduled departure moves the sailing later and reduces the available patrol time. The operation closes at 06:00 UTC on 20 June. No replacement is created for an absent enemy. A damaged vessel misses the second patrol without receiving sinking credit.

The new second journal includes the replay-derived service record in its checksum. The file still contains input journals only. A second patrol saved against a damaged return fails validation against the clean return even with the same captain, seed, departure time and list of confirmed losses. Older first patrols through journal 109 retain the previous stores rules.

### Reproduce the comparison

Run `node --test faslane-service.test.js war-save.test.js war-journal.test.js sighting.test.js` for reload, separate Free patrol credit and a launch against Petrel on the second patrol. The delayed sailing and operation cutoff are isolated calendar tests. The matched browser runs have ample overnight time. Free patrol is the optional-target control. A separate hostile outside a named assignment remains untested.

Run `npm run offline` then `node tools/faslane-service.mjs` for the [desktop results](evidence/faslane-service/report.json). Each replay starts one second before docking. Pointer at 1440×900 120% and keyboard at 1920×1080 100% both reach Hunt Petrel and reload at 00:00. Earlier orders are simulated. For the [recording](evidence/faslane-service/return.mp4) run with `--film` and Playwright FFmpeg in a separate OUT directory. The recording covers the damaged branch on Linux Chromium, muted with reduced motion.

An independent Astra reader correctly distinguished a damaged ship from a confirmed loss, but found “this patrol” ambiguous. The revised report names 19 June and separates the yard completion time from scheduled departure. A fresh reader identified both times, stores and available orders. They still questioned the reason for waiting overnight and whether Fjord affects orders. The sailing slot is fixed and the dated convoy report is independent. No human or native M2 conclusion.

Separate controls on the same offline build used `node tools/war-return.mjs` for [Clarke](evidence/faslane-service/clarke.json) and `node tools/free-return.mjs` for [Park](evidence/faslane-service/park.json). Clarke retains five torpedoes with Heavy spent after Petrel sinks. Park retains both contacts. `node tools/operation-report.mjs` checks [all four terminal runs](evidence/faslane-service/operation.json) at both resolutions, including a [quiet operation](evidence/faslane-service/1920-quiet-report.jpg) and [11,600 t across two patrols](evidence/faslane-service/1920-victory-report.jpg). The second report survives reload and offers no third patrol.

## Watching the helicopter

[#60](https://github.com/bpuryear/abyss-hunters/issues/60) · [#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [Art rig and references](KITE.md)

In Intercept Kelda, keep the [chart](evidence/kite-live/chart-start.jpg) open or choose **View helicopter** on the crew call. [Sable · Manual](evidence/kite-live/high-hunt.jpg) stays above the helm. The camera names the observer subject. Drag for [another angle](evidence/kite-live/high-orbit.jpg), use P for Photo or press [Home](evidence/kite-live/high-home.jpg) to return. The decision to break off belongs to Sable. Watching, looking away and returning have no effect on that decision. A repair offer or a more urgent threat takes priority over the camera link.

The [Cold Waters study](COLD_WATERS_FIELD_NOTES.md#chart-and-exterior) recorded 36 adjacent chart and scene pairs at 30-second intervals. Short interruptions could disappear between samples. We carried the same crew decision across both surfaces and used the [existing observer controls](CAMERA_COMBAT.md#one-helm-in-wartime) so a player can stay on either. A first attempt hid the observer label by leaving the HUD in own-boat mode. The regression now checks mode, subject and return control separately.

| Encounter clock | What changes |
|---|---|
| 02:16 | Drive repair finishes in the hit comparison. Helicopter overhead, intent unknown. No camera cut. Sonar delivers its queued report at 02:22. |
| 02:23 → 02:24 | The same [public approach](evidence/kite-live/recall-before.jpg) branches into [recall](evidence/kite-live/recall-after.jpg), [routine passage](evidence/kite-live/routine-after.jpg) or a reported hunt. Only the hunt offers withdrawal. |
| 02:32 → 02:33 | A hunt hovers over a fixed patch of sea. Compare [High](evidence/kite-live/high-hunt.jpg) and [Economy](evidence/kite-live/economy-hunt.jpg). The [saved patrol](evidence/kite-live/after.json) retains the sealed breach, orders, assignment and watch history. Reopen the view after loading. |
| 02:39 → 03:01 | The aircraft climbs away, leaving a fading footprint. On departure the observer returns to Sable. Watch retains the original assessment. |

The fictional pass uses the public phase and patrol clock alone. Opening the view never creates a detection, target, damage roll or new flight. The June 1984 war patrol gate excludes the 1987 drill. Both rotor heads take the same fractional clock. Water samples follow the rendered surface under the wash. The renderer skips the wash when distant and both groups below water. Sound gains change with depth and observer view. Muting, hiding and pausing are covered by audio graph tests. Listening quality is unverified.

### Flight review and replay

- An independent Astra reviewer found the blades hard to separate from the water in the [first composition](evidence/kite-live/first.jpg). Lowering the opening angle put the blades against the sky. The same reader confirmed the improvement and noted the wash is still close to the toolbar. The glazing and nose remain stylized, especially at close range. Economy sacrifices detail.
- A second reader understood the observer, helm and continued hunt. They noticed that hiding View helicopter moved Break off under the pointer. The camera action now comes last. The desktop check measures the withdrawal button before and after opening the camera and hit-tests the previous pointer location. [After withdrawal](evidence/kite-live/ordered.jpg) the crew explicitly asks the manual helmsman to steer to the exit. The reader also found the repair news easy to conflate with the flight and the chart crowded near Kelda. No helicopter chart symbol or additional contact is granted.
- [Twelve seconds of motion](evidence/kite-live/pass.mp4) from the **first composition**, before the angle and button revisions. Normal motion, 1440×900 High, muted. The camera follows the hover and climb. Chromium was stepped by 100 ms per capture, so rotor aliasing is possible. This shows sampled movement and carries no real-time performance claim. Use the same script to capture the revised build.

Run `npm run offline` then the following from the repository root with Playwright and Chromium. Each replay reads the packaged HTML. Keep the two result directories separate.

```sh
node tools/kite-live.mjs
node tools/kite-film.mjs
ffmpeg -framerate 10 -i results/kite-live/frames/%d.jpg -c:v libx264 -threads 2 -preset veryfast -b:v 2200k -pix_fmt yuv420p -movflags +faststart results/kite-live/pass.mp4
node tools/flight-watch.mjs
node tools/flight-cold.mjs
```

[Camera comparison](evidence/kite-live/report.json) · [02:32 journal](evidence/kite-live/before.json) · [Crew comparison](evidence/kite-live/watch.json) · [Cold start](evidence/kite-live/cold.json). The camera comparison uses muted reduced motion at 1440×900 High with 120% UI and 1920×1080 Economy with 100% UI. It checks Home, orbit, Photo subject switch and cancel, a one-second advance, save equality against the chart and uninterrupted simulation, and reload. Separate seed 8 and 10 runs compare 02:23 and 02:24. The crew comparison takes the withdrawal branch at 02:24 with the camera skipped. The cold process starts from that journal.

Open under #60, #215 and #397. The early recall cuts back to Sable immediately. The later departure has a climb but no deck return. Neither a live competing fleet request nor carrier occupancy drives this script. Low ceiling and moonlight comparisons, revised motion review, human listening and usability, native M2 frame time, longer sessions and a blinded genre comparison remain unverified.

## Secondary targets and mission credit

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#223](https://github.com/bpuryear/abyss-hunters/issues/223) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22)

**Hunt Petrel.** On 18 June, Reid reports Kelda before finding Petrel. Previously the named objective blocked preparation against Kelda. Treating every patrol as a free hunt would let the first sinking trigger a withdrawal order. The current patrol instead checks two questions independently.

* **May Sable engage?** Only Petrel and Kelda are listed enemies. A current report, compatible store, matching preparation and explicit launch are required. VLS is surface only. An escort report can be renewed without giving permission to attack. Looking at a ship grants no report.
* **Did the captain complete the assignment?** Only the named loss satisfies the sinking objective. Free patrol still allows either ship or no attack. The captain can bring Sable home with the assignment incomplete. The patrol report counts a confirmed loss once, with no tonnage for damage or sightings.

| Elapsed | What the player sees |
|---|---|
| [00:12](evidence/secondary-target/1440-selected.jpg) | Select Kelda in Contacts. Sable's Weapons drawer labels her a secondary target. Petrel is the objective and has no plotted report yet. |
| [00:16](evidence/secondary-target/1440-ready.jpg) | Single is ready. Six torpedoes remain until the captain launches. |
| [00:52](evidence/secondary-target/1440-damaged.jpg) | Kelda is damaged. The depth-charge warning has 54 seconds left. Break off remains available. |
| [01:32](evidence/secondary-target/1440-sunk.jpg) | A second hit sinks Kelda and interrupts the escort. Four torpedoes remain. The objective still reads Sink Petrel. |
| [01:32 after reload](evidence/secondary-target/1920-restored.jpg) | The [saved patrol](evidence/secondary-target/1440-sunk.json) retains the loss, stores and manual helm. No automatic withdrawal. |

A cold Astra reader identified Sable, Petrel, the secondary loss, the continuing search and the retained stock from the first iteration. They found the missing Petrel marker confusing. Its position is withheld until reported. They also saw the helm obscure the wreck marker at the chart edge. That overlap remains open. The revised warning names the depth charges. The revised briefing says a sinking earns tonnage, avoiding the implication that identification alone earns credit. No human comprehension or competitive win is claimed.

### Matched returns

Reid, seed 7. Compare [Intercept Kelda](evidence/secondary-target/1440-sunk-port.jpg) with [Hunt Petrel](evidence/secondary-target/1440-other-port.jpg). The two journals have identical inputs. Both record 8,400 t, four torpedoes and the 06:15:15 UTC return. Only Intercept Kelda succeeds. Fjord reaches the pilot station at 06:09:19 UTC in all four branches. In the [next orders](evidence/secondary-target/1440-other-orders.jpg), Kelda is absent and Petrel remains available. The [second sailing](evidence/secondary-target/1440-other-reloaded.json) restores the same stores. No replacement vessel is created.

Run `npm run offline`, then `node tools/secondary-target.mjs` for the [live weapon choices](evidence/secondary-target/report.json) and `node tools/faslane-service.mjs` for [eight returns and departures](evidence/secondary-target/returns.json). The first plays from Sonar delivery through both launches and reload. The second starts one tick before return from simulated inputs. Muted Linux Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI. Pointer and keyboard produce identical 01:32 journal bytes. The existing service-era journal format accepts the new choice on resume. Earlier patrol versions retain their named restrictions. Run `node --test off-assignment.test.js war-*.test.js contact-watch.test.js faslane-service.test.js` for the reciprocal attack, both losses, restricted contacts, expiry and older journals.

Separate [Clarke](evidence/secondary-target/clarke.json), [Park](evidence/secondary-target/park.json) and [ending](evidence/secondary-target/endings.json) controls used `tools/war-return.mjs`, `tools/free-return.mjs` and `tools/operation-report.mjs` on the same offline build as the weapon replay. Clarke retains five torpedoes with Heavy spent. Park retains both listed enemies. The operation reports restore 0 t and 11,600 t with no third departure.

The reader could infer assignment success from the [first return comparison](evidence/secondary-target/first-returns.json) but wanted an explicit result and the VLS restriction in [orders](evidence/secondary-target/1440-no-fire-orders.jpg). The final port text says “complete” on return with the named sinking and “Surface only” when Kelda is available. The eight matched return checks were repeated on this wording revision. [Chart overlap #404](https://github.com/bpuryear/abyss-hunters/issues/404) awaits triage.

Compared both Faslane replay directories after the wording change. All 28 journals matched byte for byte across builds. This covers four returning fixtures and eight sets of port, sailed and reloaded saves. The two versions of the result report retain their distinct HTML hashes. The VLS regression also replays a secondary hit on Kelda with six torpedoes still aboard and rejects the unlisted escort.

## A repair deadline during the hunt

#397 · #389 · #37 · #60 · #385. Intercept Kelda, Reid, seed 7. Order Sonar at departure, select Kelda at 00:12, prepare a Single and wait until 00:36 to fire. The escort hits Sable at 02:06. Order Sonar again at 02:13. At [02:23](evidence/crew-handoff/arrival.jpg) one second remains to patch the drive.

At 02:24 the patch expires just as Fleet reports a helicopter hunt. On [e87460cd](evidence/crew-handoff/old.jpg) the expired decision hid Break off through 02:29. The [revised call](evidence/crew-handoff/hunt.jpg) gives the captain the choice immediately. Continue by default or end attacks for the patrol. The hunt continues either way. Viewing the aircraft stays optional. An open patch decision still has priority. Once it expires, focus returns from Patch to Systems and the closure appears below the live actions.

[Tern reports at 02:25](evidence/crew-handoff/delivery.jpg) even after Break off. The [restored Watch](evidence/crew-handoff/watch.jpg) retains the patch timeout, helicopter reports and Tern’s report once each. The [150% exterior](evidence/crew-handoff/large.jpg) reserves both timer rows. The report arriving and the timeout clearing at 02:30 leave the button positions unchanged.

An independent Astra 6.3 reader preferred the revised chart, identified the 5 kn drive limit and understood that breaking off would end attacks without ending the hunt. They could not distinguish timeout from a deliberate skip with certainty or infer whether the helicopter had located Sable. The dispatch reports a hunt only. These are agent readings on stills, with no human or native hardware measurement.

Run `npm run offline` then `node tools/flight-watch.mjs` with separate OUT directories. The [early patch control](evidence/crew-handoff/patch.json) retains the original 00:16 launch. Use [--timeout](evidence/crew-handoff/immediate.json) to order Break off at 02:24, [--timeout --wait](evidence/crew-handoff/wait.json) to wait until 02:30, and [--timeout --wait --large](evidence/crew-handoff/large.json) for 1920×1080 at 150%. Compare [--timeout --baseline](evidence/crew-handoff/baseline.json) using BUILD set to the e87460cd offline file. The [02:23 input](evidence/crew-handoff/before.json) and [02:25 save](evidence/crew-handoff/after.json) use the usual captain journal. Run `node --test crew-handoff.test.js` for timeout, skip and last-second patch with Tern’s report and restore.

## Skipped or timed out

[Previous hunt](evidence/crew-handoff/hunt.jpg) · [Skip](evidence/patch-outcomes/skip.jpg) · [Timeout](evidence/patch-outcomes/timeout.jpg) · [Skip in Watch](evidence/patch-outcomes/skip-watch.jpg) · [Timeout in Watch](evidence/patch-outcomes/timeout-watch.jpg)

In Intercept Kelda, [resume Reid at 02:23](evidence/crew-handoff/before.json) with one second left to patch Sable’s drive. Skip now gives a dated entry at 02:23. Letting the decision lapse gives one at 02:24. Both say “Kit kept” while the helicopter hunt leaves Break off and View helicopter available. Tern reports at 02:25. At 03:01 after reload and helicopter departure, Watch contains the correct entry once.

The [Skip save](evidence/patch-outcomes/skip-save.json) and [timeout save](evidence/crew-handoff/after.json) restored two kits each at 02:25. The timeout save was byte-identical to the one from 8f24abbb. Removing only battle.declined and battle.patchSkips gave deeply equal simulation states. Accepted inputs reconstruct skipped decisions. The journal format is unchanged.

Run npm run offline and then the following Chromium checks. Each flight run uses chart with pointer and exterior with keyboard. Default sizes are 1440×900 at 120% and 1920×1080 at 100% respectively. Both large runs use 1920×1080 at 150% and wait through receipt dismissal before breaking off at 02:30.

```sh
for choice in skip timeout; do
  OUT=results/$choice-final node tools/flight-watch.mjs --$choice
  OUT=results/$choice-large node tools/flight-watch.mjs --$choice --wait --large
done
OUT=results/patch-breach node tools/breach-bank.mjs
node --test crew-*.test.js patch*.test.js flight-*.test.js *incoming*.test.js war-*.test.js *escort*.test.js watch-*.test.js patrol-task.test.js single-check.test.js
```

[Skip](evidence/patch-outcomes/skip-final.json) · [Timeout](evidence/patch-outcomes/timeout-final.json) · [Large Skip](evidence/patch-outcomes/skip-large.json) · [Large timeout](evidence/patch-outcomes/timeout-large.json) · [Four torpedo damage runs](evidence/patch-outcomes/patch-breach.json). All 12 browser runs and 149 focused tests passed.

An independent Astra reader of three unlabeled hunt captures distinguished the two new outcomes and could not identify the old one. The small line below the helicopter actions was easy to miss. The 5 kn limit remains on the helm and damage warning. At 120% the entry can require scrolling in Watch. This comparison measures legibility in one encounter. Human play and Mac performance remain unverified.

## Ready time and scheduled sailing

[Before](evidence/faslane-service/1440-damaged-port.jpg) · [Revised return](evidence/faslane-slot/1440-damaged-port.jpg) · [Next orders](evidence/faslane-slot/1920-damaged-orders.jpg) · [Eight runs](evidence/faslane-slot/report.json)

Reid’s damaged branch returns at 06:15:15 UTC on 18 June. Sable needs three hours for inspection and a replacement kit. The 20 h 44 min 45 s between readiness and the 19 June 06:00 sailing comes from the fixed departure schedule. Fjord’s independent 06:09:19 arrival appears in the convoy log. Kelda is unavailable for the next patrol. A masked Astra reader identified both times and preferred the separate lines, while asking why no earlier slot exists. The campaign offers one slot.

With the offline build, run `node tools/faslane-service.mjs`. No launch, damage, confirmed sinking and secondary sinking each reached Hunt Petrel and reloaded at 00:00 with the expected stores. Both the port and departure journals for the first three branches matched the six archived 1440 files in faslane-service byte for byte. The browser starts one second before return. Pointer at 1440×900 120% and keyboard at 1920×1080 100% both reached orders without panel overflow.

If work runs past the slot, the report now gives the delay and the remaining patrol budget. The operation report dates the second assignment by departure. Isolated calendar tests exercised one second before, at and one second after midnight on 20 June. An 18 hour delay leaves six hours at sea. These boundary cases were simulated separately from the browser runs. All 35 tests passed with `node --test faslane-service.test.js war-*.test.js sighting.test.js`.

Separate Chromium controls passed on the same build for [Clarke](evidence/faslane-slot/clarke.json) with `node tools/war-return.mjs`, [Park](evidence/faslane-slot/park.json) with `node tools/free-return.mjs` and [operation endings](evidence/faslane-slot/operation.json) with `node tools/operation-report.mjs`.

## A delayed sailing from actual damage

| Intercept Kelda · Reid, seed 7 | 3a20bc7f | Revised |
| --- | --- | --- |
| Faslane | [Hull and service](evidence/faslane-overrun/before-port.jpg) | [60% hull](evidence/faslane-overrun/after-port.jpg) |
| Hunt Petrel | [83 px overflow at 1440×900](evidence/faslane-overrun/before-orders.jpg) | [Back visible](evidence/faslane-overrun/after-orders.jpg) |
| After reload | [Fractional seconds](evidence/faslane-overrun/before-task.jpg) | [Whole seconds](evidence/faslane-overrun/after-task.jpg) |

This stress case uses normal simulation inputs. Order zero speed and 220 m at departure. After grounding, order 38 m and repair at 03:45. At 04:45 run the pumps and order automatic return. Chromium takes over [one second before docking](evidence/faslane-overrun/returning.json). Sable returns at 06:47:15 on 18 June. [Port](evidence/faslane-overrun/port.json) records a service overrun of 2 h 46 min 40 s. [Hunt Petrel](evidence/faslane-overrun/sailed.json) starts at 08:46:40 on 19 June with 21 h 13 min 20 s remaining.

The grounding left fractional hull damage. Show the whole percentage used by Systems, elapsed service to the whole UTC second, and the remaining count of simulation ticks. Exact values stay in the simulation. The port, sailed and restored files compared byte for byte across [before](evidence/faslane-overrun/before.json) and [after](evidence/faslane-overrun/after.json) for pointer at 1440×900 120% and keyboard at 1920×1080 100%. A masked Astra reader preferred the revised layout but found the old delay explanation clearer. The final caption says “Sailing delayed”. The reader saw the earlier “Delayed” caption.

Run `npm run offline`, then `OUT=results/overrun node tools/faslane-service.mjs --late`. Use the same script with --late --baseline and BUILD pointing at the old offline file for the control. Run without flags for the [eight ordinary returns](evidence/faslane-overrun/regular.json). The production build and 43 tests passed with `node --test faslane-service.test.js war-*.test.js sighting.test.js captain-clock.test.js`.

Run `node tools/faslane-deadline.mjs` for a separate [clock comparison](evidence/faslane-overrun/clock.json). Hold zero speed from the browser departure. The [last-second save](evidence/faslane-overrun/last.json) restored the full state at 05:59:59 on 20 June. Both branches went overdue one tick later at 06:00:00. This covers 76,400 simulated seconds in Node. Continuous browser and native Mac endurance remain open.

## Continue with one second left

[Old title](evidence/last-watch/before-title.jpg) · [New title](evidence/last-watch/after-title.jpg) · [Old chart](evidence/last-watch/before-paused.jpg) · [New chart](evidence/last-watch/after-paused.jpg) · [Reloaded report](evidence/last-watch/report.jpg)

Reid’s [Hunt Petrel journal](evidence/faslane-overrun/last.json) at 05:59:59 UTC on 20 June placed Sable 36.4 km north of the origin after a long drift. Continue reopened the departure area. Sable’s label was absent on both desktop charts. Wartime Continue now frames Sable once if she is outside the nominal 40 × 26 km opening area. Ordinary chart Reset and Home retain their original behavior. The [prepared order and neutral inspection](evidence/last-watch/inspection.json) passed at both sizes.

The preview already reconstructs the journal. Continue can take that verified wartime state once after checking the exact stored bytes again. The tests exercise a replaced journal, deletion, corruption, blocked reads and a second launch after live state mutation. A masked Astra reader identified Sable and Hunt Petrel on both title screens. Only the revised one let them identify East and one second remaining. They could not infer what happens at expiry. After the last tick, Continue now says Command lost.

| Synchronous Continue click handler | [2e92d431](evidence/last-watch/before.json) | [Revised](evidence/last-watch/after.json) |
| --- | ---: | ---: |
| Pointer, 1440×900 at 120% | 1547 ms | 504 ms |
| Enter, 1920×1080 at 100% | 1360 ms | 410 ms |

One sample per build and size in Linux Chromium. Timings exclude paint and initial title load. Cold title still reconstructs the journal, taking about 3.0–3.3 seconds to show Continue on the revised runs. The preview retains that replay in memory until consumed or dismissed. All four runs preserved the paused save, matched the orders and terminal report text, and produced the same journal hash at tick 76,400. Reopening that report left the journal unchanged. This tests a long saved history and one live tick. Continuous browser endurance and M2 performance remain open.

Run `npm run offline`, then `node tools/last-watch.mjs` and `node tools/chart-orders.mjs`. For the old control set BUILD to the 2e92d431 offline file and use `node tools/last-watch.mjs --baseline` with a separate OUT directory. The production build and 119 tests passed with `node --test war-*.test.js *chart*.test.js faslane-service.test.js captain-clock.test.js`.

## Continue during crew work

[Old title](evidence/war-preview/before.jpg) · [Revised title](evidence/war-preview/after.jpg) · [Restored Orders](evidence/war-preview/orders.jpg) · [Decision](evidence/war-preview/decision.jpg) · [Chart](evidence/war-preview/chart.jpg) · [Three jobs](evidence/war-preview/work.jpg)

Reid, Intercept Kelda, seed 7. Book East, select West and request Sonar. Continue now distinguishes the selected route from the retained booking and shows the report due in 12 seconds. At 02:23 in the [drive damage journal](evidence/crew-handoff/before.json), the patch choice closes in one second and the report follows in two. Assigning Workshop and Repair instead gives the report, Workshop and repair in time order, with Stay stopped preserved. The preview shares the chart’s public work list and leaves future contact identities undisclosed.

Run `npm run offline` and `node tools/war-preview.mjs`. For the [control](evidence/war-preview/before.json), use the offline BUILD from 0212a2ab with --baseline and a separate OUT directory. Each build ran seven cases at both 1440×900 120% and 1920×1080 150%. Across all 14 pairs, [revised](evidence/war-preview/after.json) and original observations matched except for title text, including journal hashes and the paused clock. The script checks text against viewport edges and hit tests. The production build and 88 tests passed with `node --test war-*.test.js patrol-task.test.js resume-brief.test.js crew-handoff.test.js *escort*.test.js *incoming*.test.js`.

One masked Astra reader correctly ordered the drive choice and report. Another recognized West selected and East booked, but incorrectly attributed the 12-second countdown to the old image too. The preview does not state that delivery is automatic. Human return sessions remain untested.

## After the torpedo passes

[Old Weapons](evidence/sable-launch-hold/before.jpg) · [Seven seconds to evade](evidence/sable-launch-hold/1440-close-title.jpg) · [Continue after the miss](evidence/sable-launch-hold/1440-evade-after-title.jpg) · [Restored Weapons](evidence/sable-launch-hold/1440-evade-after-restored.jpg)

Hunt Petrel, Reid, seed 7. The captain ordered Evade at 02:10. At 02:34 Sonar reported a miss, Weapons still said “Evading” and Continue called the VLS ready. Continue now repeats the crew’s public warning and counts the VLS aboard during a hold. Weapons shows the round aboard Sable, its intended target and the need for manual launch. If that target’s report will lapse before or on release, the drawer names the report and shows its remaining time even when inspecting another ship.

At [02:54](evidence/sable-launch-hold/1920-evade-after-last.jpg) launch is still disabled. At [02:55](evidence/sable-launch-hold/1920-evade-after-released.jpg) five torpedoes remain. A [manual launch](evidence/sable-launch-hold/1920-evade-after-launched.jpg) spends one. Delaying the first attack by 60 seconds in the simulation tests brings report expiry inside the hold. A timely track update keeps the order. Otherwise the order lapses and no round is spent.

A masked Astra reader preferred the first revision but could not identify the round or rule out automatic firing. We named the weapon, added “Manual launch” and hid the completed preparation bar during a hold. A fresh reader correctly identified Sable, Petrel, the miss, the 21-second wait and the need to fire manually. The reader could not explain the east exit timer. No human or competitive result is claimed.

Design references include [Nielsen’s visibility and recognition principles](https://www.nngroup.com/articles/ten-usability-heuristics/) and the [Cold Waters Operations Manual, pp. 9–10](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf). The latter separates tube contents from a speed restriction on VLS. Sable’s fictional Evade hold follows its own patrol rules.

Run `npm run offline`, then `node tools/launch-hold.mjs`. Compare against the offline BUILD from bb44f3d4 with --baseline and a separate OUT directory. All eight archived v109 cases per build passed at 1440×900 120% with pointer and 1920×1080 150% with Enter. The [control](evidence/sable-launch-hold/before.json) and [revision](evidence/sable-launch-hold/after.json) produced identical [post-launch saves](evidence/sable-launch-hold/1440-launched.json). The [four v110 chart and exterior runs](evidence/sable-launch-hold/incoming.json) used `node tools/incoming-watch.mjs` on the intermediate wording before the manual launch clarification. The production build and 93 checks passed with `node --test launch-panel.test.js *incoming*.test.js war-*.test.js *escort*.test.js crew-handoff.test.js patrol-task.test.js contact-watch.test.js`.

## The last second inside the exit

[Approach](evidence/sable-exit-credit/approach.jpg) · [Old Continue](evidence/sable-exit-credit/before.jpg) · [Revised Continue](evidence/sable-exit-credit/after.jpg) · [West circle](evidence/sable-exit-credit/west.jpg) · [Return](evidence/sable-exit-credit/port.jpg)

Reid, Intercept Kelda, seed 7. Guide Sable to East or select West and guide there. Request Sonar with one second left inside the exit and save. Both checkpoints show the report due in 12 seconds. Continue previously omitted the 11 seconds earned at East or 209 at West. The wartime chart now explains where to stay, and the title and chart use the same earned and required times once inside. The simulation tests also change exits at that point, check that credit resets and reload both states.

A masked Astra reader predicted the East return before the report from the revised title. On the old title the reader could not tell if Sable had even entered the circle. They were unsure whether the pending report would arrive after docking. The port screen records an incomplete assignment and zero tonnage. Human comprehension remains untested.

A separate approach reader identified Sable, Kelda, the West marker and the 210-second requirement. The boundary and the effect of leaving it were unclear at the opening zoom.

Run `npm run offline` and `node tools/war-preview.mjs --return`. For the [control](evidence/sable-exit-credit/before.json) set BUILD to the 851e7bba offline file and use --return --baseline with a separate OUT directory. All four [revised runs](evidence/sable-exit-credit/after.json) matched the control outside the title and task text, including the paused clock, pending work, port report and saved journal hash. East returned at 12:29 and West at 19:13. Desktop Chromium used pointer at 1440×900 120% and Enter at 1920×1080 150%. The production build and 147 checks passed with `node --test war-*.test.js *escort*.test.js *incoming*.test.js captain-preview.test.js patrol-task.test.js *passage*.test.js`.

The [14 ordinary Continue cases](evidence/sable-exit-credit/standard.json) passed separately with `node tools/war-preview.mjs`, including a West selection with an East booking.

## Reading the return circle

[Orders on approach](evidence/sable-circle/orders.jpg) · [Old chart](evidence/sable-circle/before.jpg) · [Inside East](evidence/sable-circle/inside.jpg) · [Compare](evidence/sable-circle/compare.jpg) · [Switch to West](evidence/sable-circle/switch.jpg)

The wartime chart draws the selected ring at the simulation radius with locator ticks outside it. The label measures straight-line distance to the edge from Sable’s plotted position. It cannot predict arrival. A boat symbol can still hide the ring at opening zoom. At 12:28, East shows 73 m inside with 11 of 12 seconds earned. In a masked comparison an Astra reader identified the margin only on the revised frame. They also separated the report countdown from time inside. The traffic window’s clock basis was unclear to that reader.

Another reader interpreted “Booked” as traffic on the alternate route. Orders now names Sable as the holder and separates each route’s traffic. A fresh reader correctly identified West selected, East booked for Sable, both durations and all three reset conditions. They were unsure if Q also allowed switching. These are individual readings. Human trials remain open.

Use `npm run offline`, then `node tools/war-preview.mjs --compare`. Use BUILD from 934315e0 for the [control](evidence/sable-circle/before.json) and separate OUT directories. At 1440×900 120% with pointer and 1920×1080 150% with Enter, open Q one second before completing East or West with Sonar pending. Keep, reopen Q and select the alternate. All four [revised runs](evidence/sable-circle/after.json) matched the control. Keep retained 11 or 209 seconds, selecting the alternate cleared the progress display, and neither changed the paused clock, report countdown or three helm orders. The control already handled these decisions correctly.

The 196 checks in `node --test *chart*.test.js war-*.test.js patrol-task.test.js *passage*.test.js captain-clock.test.js` include both ring radii and positions on either side of the inclusive edge.

The production build, [14 Continue checks](evidence/sable-circle/orders.json) with `node tools/war-preview.mjs` and [two drawer checks](evidence/sable-circle/inspect.json) with `node tools/chart-orders.mjs` passed. Drawer checks cover 120% and 100% text.

## Renewing the loaded order

[Control](evidence/sable-track-window/before.jpg) · [Last chance](evidence/sable-track-window/1440-renew-open.jpg) · [Crew working](evidence/sable-track-window/1440-renew-next.jpg) · [Renewed](evidence/sable-track-window/1440-renew-end.jpg) · [Too late](evidence/sable-track-window/1440-lapse-next.jpg) · [Cancelled](evidence/sable-track-window/1440-lapse-end.jpg)

Intercept Kelda, Reid, seed 7. Ask Sonar at departure, prepare Heavy on Kelda at 00:12 and inspect Royal Viking Star at 02:59. [Saved input journal](evidence/sable-track-window/start.json). The old Weapons drawer gave the same advice with 13 seconds left, while updating and after the renewal window had closed.

At 02:59, reselect Kelda, open Contacts, order Update and inspect the neutral again. At 03:00 the crew needs 11 more seconds and the old track has 12 left. At 03:12 the refreshed track has 179 seconds left. Letting the same save run without updating instead cancels the order at 03:12. Both paths keep all six torpedoes, the heavy upgrade, the VLS round and the neutral selection. The game requires a separate manual launch. The new notice uses the existing cancellation log entry so an expired unrelated report cannot create a spurious cancellation.

Weapons shows the countdown in the last two update intervals or when expiry falls inside a longer launch hold. The result stays for eight patrol seconds. The ticking text sits outside the live status region. An initial Astra reader could not tell if the crew succeeded. A second recognized renewal and cancellation but interpreted the 13 seconds as time to start. A fresh reader of the revised wording correctly identified the one-second margin and the need to reselect Kelda. They were unsure whether selection itself requested the update. Human and screen reader checks remain open.

Run `npm run offline` and `node tools/track-window.mjs`. For the [control](evidence/sable-track-window/before.json), point BUILD at 457635ef and use --baseline with a separate OUT directory. All four [revised cases](evidence/sable-track-window/after.json) matched the control outside drawer text, including the post-decision save hash for each branch. Chromium used pointer at 1440×900 120% and Enter at [1920×1080 150%](evidence/sable-track-window/large.jpg). The production build and 96 focused checks passed with `node --test launch-panel.test.js contact*.test.js war-*.test.js *incoming*.test.js *escort*.test.js *weapon*.test.js report-events.test.js`.

Also passed [Heavy and VLS reselection](evidence/sable-track-window/contacts.json) with `node tools/contact-watch.mjs` and [eight archived incoming threat cases](evidence/sable-track-window/hold.json) with `node tools/launch-hold.mjs`. Repeated Enter on reselection did not fire or stand down. The launch hold lifted at 02:55 on both desktop sizes.

## Reselect without cancelling

[Old selection](evidence/sable-reselect/before.jpg) · [Old second click](evidence/sable-reselect/cancelled.jpg) · [Revised first choice](evidence/sable-reselect/1440-renew-open.jpg) · [Selected](evidence/sable-reselect/1440-renew-selected.jpg) · [Second click](evidence/sable-reselect/1440-renew-repeat.jpg) · [Update ordered](evidence/sable-reselect/1440-renew-next.jpg)

Intercept Kelda, Reid, seed 7. Restore the [02:59 save](evidence/sable-track-window/start.json) and open Weapons. On 967730f7 at 1440×900 120%, Select Kelda left Contacts closed and put Stand down at the old button center. Clicking there again cancelled the loaded Heavy. Repeated Enter was already safe. The revised button reveals Contacts, leaves focus on the order and puts status text under the old button. The chart test checks the former rectangle against every visible Weapons button and hit tests the crew notice, View helicopter and Update with both panels open. The crew notice moves between the panels to avoid being covered.

Two independent Astra readings flagged tension between Ready and the imperative to update. A fresh reader of “To wait longer” correctly distinguished launching, standing down and renewing, identified the one-second margin and said no update had started. Human testing remains open.

Run `npm run offline` and `node tools/track-window.mjs`. The [control](evidence/sable-reselect/before.json) uses BUILD from 967730f7 with --baseline and a separate OUT. The control reloads after the accidental cancellation to compare the intended renewal and lapse outcomes. The [revised replay](evidence/sable-reselect/after.json) needs no recovery. Test pointer at 1440×900 120% and Enter at 1920×1080 150%.

Before the final “To wait longer” wording, [eight drill and wartime camera runs](evidence/sable-reselect/cues.json) with `node tools/contact-cues.mjs` covered [exterior reselection](evidence/sable-reselect/exterior.jpg), repeated input and the chase camera. [Heavy and VLS](evidence/sable-reselect/contacts.json) passed `node tools/contact-watch.mjs`. The final production build and 99 tests passed with `node --test launch-panel.test.js contact*.test.js war-*.test.js *incoming*.test.js *escort*.test.js *weapon*.test.js report-events.test.js *camera*.test.js *desk*.test.js`.

## Two torpedoes on one clock

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #22 · #6 · #38. In [the original save preview](evidence/sable-outgoing/control.jpg), “Torpedo missed Sable” sits above “Impact in 29 s”. Which torpedo? The [Silent Hunter III manual, pp. 17–18 and 32](https://store.steampowered.com/manual/15210) distinguishes tube state and the timer for a launched weapon. [Cold Waters](https://store.steampowered.com/manual/541210) distinguishes inventory and launch restrictions. Applying [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/), we tested whether a returning captain could attribute each timer without recalling a camera shot.

Two Astra 6.3 readers independently saw one 1440×900 frame each. The control reader expected impact and could not assign the shot to a side. The [first revision](evidence/sable-outgoing/first-revision.jpg) reader identified Sable's shot at Petrel and withheld judgment on its result. Both questioned whose launches were suspended. A third reader of the [revised warning](evidence/sable-outgoing/evade-title.jpg) attributed the 40 s restriction to Sable and the 29 s report to the Petrel shot. They still wanted the cause of the restriction and the meaning of the day timer. This small diagnostic provides no human, accessibility or competitive result.

### Replay the overlap

Run `npm run offline` and then `node tools/incoming-overlap.mjs` with separate OUT directories for the default and `--desktop --switches`. Use `--baseline` with BUILD pointing at a9fa5750. Restore [Hunt Petrel](evidence/incoming-watch/close.json) at 02:27. Launch, follow with W, return Home and either Evade or take the hit. At 02:34 reload and inspect Continue and Orders. In the [damage branch](evidence/sable-outgoing/continue-title.jpg), the patch decision has 18 s left and the torpedo report has 29 s left. Both choices preserve the outgoing order. W at 03:02 rejoins the weapon. [Confirmed sunk](evidence/sable-outgoing/evade-impact.jpg) appears at 03:03. Compare the [control](evidence/sable-outgoing/control.json), [1440×900 at 120%](evidence/sable-outgoing/laptop.json) and [1920×1080 at 100%](evidence/sable-outgoing/desktop.json). Saved hashes match per choice. [Eight launch hold restores](evidence/sable-outgoing/hold.json) from `node tools/launch-hold.mjs` include manual launch after the hold clears.

### Lose the track during flight

Run `node tools/war-preview.mjs --outgoing` at 1440×900 120% and 1920×1080 150%. The four journals per size match between [control](evidence/sable-outgoing/before.json) and [revision](evidence/sable-outgoing/flights.json). At 03:11, [VLS is spent](evidence/sable-outgoing/1920-vls-0-title.jpg), Sonar is due in 12 s and the weapon report in 24 s. At 03:12 the [track expires](evidence/sable-outgoing/1440-vls-1-orders.jpg). The camera action disappears and both clocks continue. The assignment still names Kelda. Single has a 36 s report delay and leaves VLS aboard. Heavy shares the simulation and replay checks in `war-sim.test.js`. No balance, damage, inventory or save format changes.

### Keep the damage heading clear

[#409](https://github.com/bpuryear/abyss-hunters/issues/409) · Reviewing the [02:34 chart](evidence/sable-outgoing/continue-orders.jpg) revealed that opening Orders moved the crew heading behind Chart tools. The chart now reserves space below the button while the desk is open. Compare the [patch decision](evidence/sable-outgoing/clear.jpg) and [miss](evidence/sable-outgoing/clear-miss.jpg). The same replay checks clearance above and below the warning, button centers, unchanged saved orders and the return to the impact camera at [1440](evidence/sable-outgoing/clear-laptop.json) and [1920](evidence/sable-outgoing/clear-desktop.json). This check lets the patch decision time out. It does not test spending the kit.

## Sable’s return deadline and Evade

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #6 · #22. A reader of the [previous Continue screen](evidence/sable-outgoing/evade-title.jpg) could not place the day timer or explain the launch restriction. The chart opens paused. The selected exit can change. The captain has to finish the hold before the patrol runs out, including the last tick. A delayed departure still has the same return deadline. Evade starts a separate 45 s restriction when ordered. A miss does not reset that clock.

### One second left

Compare the [original](evidence/sable-return-limit/before.jpg), [revised preview](evidence/sable-return-limit/1440-title.jpg), [Orders](evidence/sable-return-limit/1440-task.jpg) and [result](evidence/sable-return-limit/1440-end.jpg). Run `npm run offline`, `node tools/faslane-deadline.mjs` and `node tools/last-watch.mjs` with separate OUT directories. For the control use BUILD pointing to ec7f3929 and `--baseline`. The [delayed departure](evidence/sable-return-limit/clock.json) starts at 08:46:40 UTC with 21 h 13 min 20 s left. The generated journal matched the prior last-second fixture byte for byte. Both [control](evidence/sable-return-limit/before.json) and [revision](evidence/sable-return-limit/last.json) resumed paused at 05:59:59. With the hold unfinished, unpausing produced the same overdue loss at 06:00, identical journal hashes and the same report after reload at 1440×900 120% and 1920×1080 100%. Concurrent browser timings do not measure target hardware.

### Two readings during Evade

One independent Astra 6.3 reader of the [first revision](evidence/sable-return-limit/first.jpg) identified both timers but questioned whether the menu paused them. A second saw the [paused chart preview](evidence/sable-return-limit/paused.jpg) with a separate shot still running. They understood the pause, the deadline and both torpedoes but questioned whether 40 s was the total restriction or time left. The final label says “40s left”. These were diagnostic readings of different saves. They provide no controlled preference, human result or speech validation.

[Final preview](evidence/sable-return-limit/final.jpg) · [Weapons](evidence/sable-return-limit/weapons.jpg) · [Hit and miss](evidence/sable-return-limit/overlap.json) · [Launch hold](evidence/sable-return-limit/hold.json) · [Stations](evidence/sable-return-limit/stations.json)

Run `node tools/incoming-overlap.mjs`, `node tools/launch-hold.mjs` and `node tools/station-time.mjs` separately. The two outgoing branches and manual launch after Evade reproduced the previous saved hashes. Both desktop sizes retained the loaded round until an explicit launch. The 1920×1080 Follow Fjord action timed out at 15 s during concurrent testing. The isolated rerun passed at both sizes with the same timeout. The 473-test run preceded the final countdown wording. The 26 focused tests rerun afterward include checks at 45, 21, 1 and 0 s. The earlier last-second replay was unaffected by the Evade copy change.

## Keep Kelda clear of the helm

[#404](https://github.com/bpuryear/abyss-hunters/issues/404) · #397 · #385. [Before](evidence/sable-chart-clear/before.jpg) · [Selection](evidence/sable-chart-clear/1440-selected.jpg) · [Damage](evidence/sable-chart-clear/final.jpg) · [Wreck](evidence/sable-chart-clear/1440-sunk.jpg) · [Desktop](evidence/sable-chart-clear/1920-damaged.jpg)

At 00:52 and 01:32 the 1440×900 chart placed the center of both impacts behind the helm bar. The full wartime chart now opens on Sable’s departure point. The convoy chart and exterior inset retain the original northern offset. No track or selection drives the framing. Explicit pan, zoom and Center still belong to the player.

Run `npm run offline` and `node tools/secondary-target.mjs`. Use separate OUT directories and `--baseline` with BUILD pointing at 52b0c19f for the [control](evidence/sable-chart-clear/before.json). [Results](evidence/sable-chart-clear/final.json) use the canvas selection corners and impact spokes. Clearance subtracts the full reserved 36 CSS px from the distance to the helm header. The minimum changed from −37.7 to 50.2 px at 1440×900 120% and from 11.7 to 120.4 px at 1920×1080 100%. Closing Weapons preserved the marks. After reload an 80 px pan and zoom survived opening Weapons. All four [save files](evidence/sable-chart-clear/sunk.json) were byte identical. Kelda sank, Petrel remained the objective and four torpedoes remained aboard.

Two independent Astra 6.3 readers saw one damage frame each. Both correctly identified Sable, Kelda and Petrel. Only the control reader reported the obscured impact. Both saw a partially covered compass and the second reader flagged the scale at the grid label. See [#411](https://github.com/bpuryear/abyss-hunters/issues/411). The checks cover the default framing in this encounter. Deliberate pan or zoom can still move a mark behind a panel.

## Compass and scale during impact

[#411](https://github.com/bpuryear/abyss-hunters/issues/411) · #397 · #102. [Before](evidence/sable-compass/control.jpg) · [Weapons open](evidence/sable-compass/hud.jpg) · [Closed](evidence/sable-compass/1440-closed.jpg) · [Desktop](evidence/sable-compass/1920-damaged.jpg)

The full patrol chart keeps a compact north compass in the same spot with Weapons open or closed. The outer circle formerly extended 30 CSS px behind Weapons. It now ends 8 px above it. The scale crowded the −8 coordinate at both sizes. After a manual pan and zoom at 1440×900 it moved up 110 px and crowded −2. The grid now uses the scale’s actual position. An independent Astra 6.3 reader of an intermediate build also noticed the objective covering the sign on [−12](evidence/sable-compass/old-zoom.jpg). [Final zoom](evidence/sable-compass/1440-zoom.jpg) omits numbers that would cross a panel, retaining the grid lines and ticks. This reduces the number of visible coordinates while stations are open.

Run `npm run offline` and `node tools/secondary-target.mjs`. For the [control](evidence/sable-compass/control.json) add `--baseline` with BUILD pointing at f774962d and use separate OUT directories. [Replays](evidence/sable-compass/hud.json) compare selection, both hits with Weapons open and closed, then pan and zoom after reload. Chart widths, positions of the scale, helm clearance, impact centers and navigation matched at 1440×900 120% and 1920×1080 100%. All four journals matched the [previous save](evidence/sable-chart-clear/sunk.json). The ruler test exercises three helm heights including a scale moved by a nearby contact. These checks do not cover every possible annotation or custom framing.

## Free patrol after the first return

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #223 · #352 · #6. An independent Astra 6.3 reviewer reproduced two first returns with no listed enemies left to engage. In the [old briefing](evidence/sable-next-hunt/before.jpg) Petrel was sunk and Kelda under repair, yet the captain could engage “either listed enemy vessel”. The chart opened on “Patrol complete” before the boat moved. [Faslane](evidence/sable-next-hunt/after.jpg) and [Battle orders](evidence/sable-next-hunt/1440-empty-brief.jpg) now agree that there are no listed targets and Sable still has to return. The departure list derives only from confirmed losses and service records. It grants no live track.

| First patrol | Next Free patrol |
| --- | --- |
| Neither engaged | [Petrel or Kelda](evidence/sable-next-hunt/1920-no-fire-board.jpg) |
| Kelda damaged or sunk | [Petrel alone](evidence/sable-next-hunt/1440-damaged-board.jpg) |
| Petrel sunk | [Kelda alone](evidence/sable-next-hunt/1920-petrel-board.jpg) |
| [Petrel sunk, Kelda repairing](evidence/sable-next-hunt/empty.json) | Return via either exit. Total after docking 3,200 t. |
| [Kelda sunk, Petrel repairing](evidence/sable-next-hunt/empty-reverse.json) | Return via either exit. Total after docking 8,400 t. |

Run `npm run offline` and `node tools/next-hunt.mjs`. Use a separate OUT with BUILD pointing to 05469624 and `--baseline` for comparison. In 12 paired returns at 1440×900 120% and 1920×1080 100%, the [original](evidence/sable-next-hunt/before.json) and [revised](evidence/sable-next-hunt/after.json) journals matched before and after accepting Free patrol. Both no-target boards lost 17 px of overflow at 1440. Each revised run checked the actual starting roster, reloaded and opened Battle orders. The final two returns to port run in `node --test war-save.test.js` using the saved inputs and simulation.

Two independent Astra 6.3 readers each saw one 1440 board. The control reader identified the contradictory offer. The revised reader understood the return choice but wondered about unlisted enemies. Free patrol remains available with an empty roster. There is no additional combat opportunity in those two cases. Roadmap review remains open on the value of sailing without a target.

## Returning during an escort attack

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #6 · #60 · #37. At 01:43 the [old Continue screen](evidence/sable-escort-resume/before.jpg) gave Reid eight seconds until a report. The [revised screen](evidence/sable-escort-resume/chart-pointer-withdraw-title.jpg) puts the crew warning under HMS Sable. Three seconds remain to break off. Doing so ends attacks for this patrol and leaves helm orders alone.

Two Astra 6.3 readers saw one unlabelled capture each. The control reader saw the report and could not identify the risk of waiting. The first revision reader identified the decision, cost and both clocks but found the warning buried. I moved the warning above navigation and stores after that reading. Both readers wondered whether pause freezes the timers. The chart resumes paused. These were screenshot readings. Human comprehension and the revised ordering still need independent play under #8.

- Break off at 01:43 for a [near miss](evidence/sable-escort-resume/chart-pointer-withdraw-result.jpg). Continue for a [Drive breach](evidence/sable-escort-resume/chart-pointer-continue-outcome.jpg). The [reloaded decision](evidence/sable-escort-resume/chart-pointer-continue-result.jpg) retains 13 seconds at 01:51 when Sonar reports in both runs. The crew identifies the cause only for the corresponding breach.
- [Overhead](evidence/sable-escort-resume/overhead.jpg) leaves intent unknown. After Fleet confirms the hunt, breaking off [does not end the hunt](evidence/sable-escort-resume/hunt.jpg). A [routine flight](evidence/sable-escort-resume/evade.jpg) can also coincide with a torpedo miss, a launch suspension and an outgoing round.
- Rebuild with `npm run offline`. Run `node tools/escort-choice.mjs` ([six runs](evidence/sable-escort-resume/after.json)), `node tools/flight-watch.mjs --skip` ([two runs](evidence/sable-escort-resume/air.json)) and `node tools/incoming-overlap.mjs` ([two runs](evidence/sable-escort-resume/overlap.json)). For the [control](evidence/sable-escort-resume/before.json), pass the offline file from 9101b912 as BUILD to the current escort script with --baseline. Use separate OUT directories. Muted Chromium, 1440×900 at 120% and 1920×1080 at 100%, with the overlap check at 1440×900. No native M2 performance claim.

## Standing down at Faslane

[#413](https://github.com/bpuryear/abyss-hunters/issues/413) · #397 · #223 · #6. On [13b1662c](evidence/faslane-stand-down/before.jpg), Ames had to take Free patrol to see the operation report. In the [new port view](evidence/faslane-stand-down/1440-empty-port.jpg), Operation report opens [the recorded return and service history](evidence/faslane-stand-down/1440-empty-report.jpg) immediately. The captain can still review Free patrol and explicitly sail. There is no waiting action, new assignment, credit for damage or change to the journal format.

| Existing return | Confirmed | Optional Guide return from departure |
| --- | ---: | ---: |
| [Petrel sunk, Kelda under repair](evidence/sable-next-hunt/empty.json) | 3,200 t | [749 simulated seconds](evidence/faslane-stand-down/empty-complete.json) |
| [Kelda sunk, Petrel under repair](evidence/sable-next-hunt/empty-reverse.json) | 8,400 t | [819 simulated seconds](evidence/faslane-stand-down/empty-reverse-complete.json) |

The optional times are single replays. Reading the report consumes zero simulation seconds. Before editing the UI we froze the two [active](evidence/faslane-stand-down/empty-active.json) [departures](evidence/faslane-stand-down/empty-reverse-active.json) and their completed journals. Run `node --test war-save.test.js` to resume each, guide home once, reject a duplicate return and compare exact bytes. The same tests check the exclusions for an available enemy, both sunk, overdue and yard overrun. The original save validation and operation ending rules are unchanged.

Run `npm run offline` then `node tools/stand-down.mjs`. For the [control](evidence/faslane-stand-down/before.json), pass the previous offline file as BUILD with --baseline and a separate OUT. The [revised runs](evidence/faslane-stand-down/after.json) use pointer at 1440×900 120% and keyboard at [1920×1080 150%](evidence/faslane-stand-down/1920-empty-reverse-port.jpg). Check report, Back, replacement cancellation, Continue, optional departure and the [second Ames report](evidence/faslane-stand-down/1920-empty-reverse-report.jpg). The JSON records the completed journal separately. The [six-roster regression](evidence/faslane-stand-down/rosters.json) used the first implementation before the layout pass, including Petrel alone sunk with Kelda available.

One Astra 6.3 reader read Free patrol as a possible caption. After separate button borders, another identified all three choices but wondered if repairs would unlock a later assignment. These were independent screenshot readings. Roadmap still owns uncoached play and the question of a dated fleet change while in port.

## Watching the flight after Evade

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #60 · #22 · #6. In Hunt Petrel, fire at 02:27 and Evade at 02:29. The incoming round misses at 02:34. On [422ddaa5](evidence/sable-flight-hold/before.jpg), the 40 seconds remaining on the launch restriction hid the routine flight for all 27 seconds it still had overhead. Continue knew about the passage. The crew panel gave no way to inspect it.

The [crew call](evidence/sable-flight-hold/evade-outcome.jpg) keeps the miss and restriction first. The second line of news uses the public flight report, including its normal expiry. Viewing is optional. A live hunt decision takes priority over the restriction. The hunt during a hold is a presentation test only. This recorded flight was routine. A hit instead leaves the patch decision in place.

- From [Orders](evidence/sable-flight-hold/evade-orders.jpg), close the desk and choose [View helicopter](evidence/sable-flight-hold/evade-flight.jpg). Sable stays in Manual. Home returns to the boat. The outgoing round still has 29 seconds to report. The helicopter leaves at 03:01. Rejoin the round with W at 03:02 for [impact](evidence/sable-flight-hold/evade-impact.jpg) at 03:03.
- The first keyboard check lost focus on a refresh before departure. Crew updates briefly hid the active control on every refresh. Now the focused flight button stays available at 03:00 and focus returns to Systems on departure. The report checks flight button reachability alongside [Weapons](evidence/sable-flight-hold/evade-ownWeapons.jpg) and [Contacts](evidence/sable-flight-hold/evade-contactToggle.jpg) and compares both helm orders and the restored simulation with uninterrupted play.
- Rebuild with `npm run offline`. Run `node tools/incoming-overlap.mjs --switches` at [1440×900 120%](evidence/sable-flight-hold/laptop.json) and `node tools/incoming-overlap.mjs --desktop` at [1920×1080 100%](evidence/sable-flight-hold/desktop.json) with separate OUT directories. For the [control](evidence/sable-flight-hold/control.json) set BUILD to the prior offline file and use --flight-control. Muted Chromium uses a controlled clock. This does not test hardware performance.
- An independent Astra 6.3 reader of the initial flight capture correctly identified Sable, the observation camera, miss, 40-second restriction and 29-second outgoing report. They questioned whether the exit hold had begun and flagged the possibility of mistaking the two torpedoes for one. Refer the hold wording to #2 for uncoached review.

## Entering the return circle

[#2](https://github.com/bpuryear/abyss-hunters/issues/2) · #397 · #385 · #102. During the [helicopter pass](evidence/sable-flight-hold/evade-flight.jpg), “Stay inside 210 s” appeared while Sable was still kilometres away. The [revised call](evidence/sable-exit-stage/flight.jpg) describes entry first. Orders says the captain can return with the objective incomplete. A closed lane blocks the hold, including when only the blockage is public. At the circle boundary with zero credit, the display reads 0 / 210 s. Crew warnings retain priority.

### One second with Bergen

Load Reid’s Intercept Kelda, select West, Guide, order Sonar at 15:43 and save. Sable is [146 m inside West](evidence/sable-exit-stage/1440-west-pending-blocked.jpg). Bergen is still in the circle. Close Orders and resume one second. [One second credited](evidence/sable-exit-stage/1440-west-pending-credited.jpg), 11 seconds until the report. On the [150% desktop](evidence/sable-exit-stage/1920-west-pending-blocked.jpg) the first layout overlapped Chart tools by 4 px and the report timer by 2 px. The final checks require both Orders actions to be reachable and measure at least 8 px separation in these scenes.

Two independent Astra 6.3 readers saw separate screenshots. The flight reader identified the unstarted hold and questioned early return, prompting the Orders clarification. The blocked reader distinguished the objective, optional return, traffic, alternate and deadline but flagged two different 12-second durations. These readings do not establish human comprehension.

### Reproduction

Build with `npm run offline`. Use separate OUT folders for each run of `node tools/war-preview.mjs` at 1440×900 120% and 1920×1080 150%.

- [--crossing](evidence/sable-exit-stage/crossing.json) restores the blocked West return and advances through clearance at both scales.
- [--compare](evidence/sable-exit-stage/compare.json) restores one second before docking. With Royal Viking Star selected and Sonar pending, Keep preserves 11 or 209 seconds. Changing exits clears the hold. Check chart span, selected contact, helm orders, paused clock and report. [Control](evidence/sable-exit-stage/control.json) uses --compare --baseline and BUILD from 4bd36477.
- [--outgoing](evidence/sable-exit-stage/outgoing.json) measures the objective against the weapon strip for torpedo and VLS reports before and after track expiry. [Fourteen title restores](evidence/sable-exit-stage/preview.json) and [two helicopter encounter branches](evidence/sable-exit-stage/flight.json) with `node tools/incoming-overlap.mjs --switches` preceded the final Orders copy and spacing pass.
- [Synthetic label stress](evidence/sable-exit-stage/labels.json) uses `node tools/crossing-labels.mjs --desktop`. Eight names and five opaque message rectangles, both desktop sizes, 100%, 120% and [150%](evidence/sable-exit-stage/1920x1080-messages-150.png) canvas text. Across 366 frames no name vanished, left the viewport or overlapped another label. Leader lines still crossed each other in 18 of 61 frames at 100% and 120%, and 30 of 61 at 150% on each screen. This isolates chart geometry and does not measure full HUD scaling or hardware performance.

## Returning through traffic

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [Continue](https://github.com/bpuryear/abyss-hunters/issues/6) · [Orders](evidence/sable-return-traffic/orders.jpg)

At 06:15:00 UTC, Reid has West selected and East booked for Sable. Can the boat earn return credit now? [The previous preview](evidence/sable-return-traffic/before.jpg) gave neither closure. [Continue now](evidence/sable-return-traffic/after.jpg) places each closure beside its route. The booking preserves the agreed hold duration. It cannot clear the circle. Only Orders’ public lane report supplies the reason and time. An unidentified obstruction gives no name or release time.

- Book East before selecting West, engage Guide and request Sonar at 15:00 elapsed. Load and resume four seconds. East opens with its 90 s booking intact, West remains blocked by Bergen and the pending report has 8 s left.
- Skip booking, select West and engage Guide. Request Sonar at 15:43 elapsed. West is blocked even inside the circle. Resume one second to earn 1 / 210 s with 11 s left on the report.

The [control](evidence/sable-return-traffic/before.json) and [final replay](evidence/sable-return-traffic/after.json) match on all recorded run fields except the Continue hint, including journal hashes, deadlines, Orders, clocks and measured gaps. Build offline at 7bed3016 and keep that HTML. Run the current harness with `BUILD=/path/to/control.html OUT=/tmp/control node tools/war-preview.mjs --crossing --traffic-control`. Then run `npm run offline` and `OUT=/tmp/current node tools/war-preview.mjs --crossing`. Both exercise pointer input at 1440×900 with 120% UI and keyboard input at 1920×1080 with 150% UI.

### Reading the menu

The [Cold Waters manual](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) covers pause on page 6 and separates boat controls and contacts on page 15. [Xbox guideline 109](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/109) covers recovering objective context. [Guideline 114](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114) covers labeling related information. Here the immediate decision concerns Sable’s return. Keep the mission and boat at the top, attach traffic to its exit and leave the remaining traffic forecast in Orders.

Two independent Astra 6.3 readers saw the control and [first revision](evidence/sable-return-traffic/intermediate.jpg) in opposite orders. Both preferred the revision for choosing a route. One questioned whether “Chart paused” covered the short timers. Two fresh readers compared that revision with the final version in opposite orders. Both identified the pause, four-second clearance and twelve-second report, preferring the explicit timer wording. These are screenshot readings. Human testing and #103 speech comparisons remain open. A lone “Report” still leaves the reporting station implicit.

### Short laptop display

Adding `--laptop` to the crossing run exposed a [clipped action row](evidence/sable-return-traffic/clipped.jpg) at 1280×720, 100% scale. [Both actions failed the hit test](evidence/sable-return-traffic/clipped.json) with the two closures. The desk could scroll, but the actions were below its initial viewport. At widths of 1280 px and above and heights through 800 px, the [wider Orders desk](evidence/sable-return-traffic/laptop.jpg) uses up to 32% of screen width. [Both paths](evidence/sable-return-traffic/laptop.json) exposed the top and bottom of both buttons with at least 8 px to the message below. No change to font size or the saved game.

The final offline build passed 23 Chromium paths. Alongside the six crossings, run [seven laptop saves](evidence/sable-return-traffic/laptop-saves.json) with `node tools/war-preview.mjs --laptop`, [eight weapon cases](evidence/sable-return-traffic/weapons.json) with `--outgoing` and [two last-second deadline checks](evidence/sable-return-traffic/deadline.json) with `node tools/last-watch.mjs`. Use a different OUT folder for each. Before the short-screen CSS fix, 529 focused Node tests passed along with 28 taller-screen paths across the default preview, exit comparison, launch hold and incoming overlap checks. The production build passed after the fix.

## Which report is due?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385) · [#2](https://github.com/bpuryear/abyss-hunters/issues/2)

Reid, 00:12 elapsed, Intercept Kelda. Order Sonar at departure. After Kelda is reported, either request a Radar report or update Kelda. Inspect Royal Viking Star before saving. The two [old previews](evidence/sable-report-source/before.jpg) were byte-identical JPEGs. Both said “Report in 12 s”. Sable’s survey label depended on whether a weapon was in flight.

| Sable’s pending job | Continue | Paused chart | Orders | Contact log at 00:24 |
| --- | --- | --- | --- | --- |
| Radar | [Preview](evidence/sable-report-source/Radar-title.jpg) | [12 s](evidence/sable-report-source/Radar-chart.jpg) | [Station](evidence/sable-report-source/Radar-orders.jpg) | [Petrel](evidence/sable-report-source/Radar-delivery.jpg) |
| Update Kelda | [Preview](evidence/sable-report-source/Track-title.jpg) | [12 s](evidence/sable-report-source/Track-chart.jpg) | [Subject](evidence/sable-report-source/Track-orders.jpg) | [Kelda](evidence/sable-report-source/Track-delivery.jpg) |

The [control](evidence/sable-report-source/before.json) and [final](evidence/sable-report-source/after.json) match by journal hash, inspected neutral, delivery time, report and subsequent timer. Radar withheld Petrel through 00:23. The update used the publicly known subject of Sable’s order. An additional synthetic test removed the public sighting and the subject disappeared. The mission title still identifies Kelda.

One blind Astra reader could not distinguish the original checkpoints. A second identified the two jobs in the [first revision](evidence/sable-report-source/first.jpg) but could not name the updated vessel. After adding that name, a third reader identified Sable as controlled, Royal Viking Star as inspected and Kelda as the track being updated. The reader could not predict the Radar subject. These were screenshot readings. The separate automated gameplay checks include resuming and opening the timestamped log. Human comprehension remains untested.

Build with `npm run offline`. Run `BUILD=/path/to/9c3f1e67.html OUT=/tmp/control node tools/station-identity.mjs --baseline` and `OUT=/tmp/current node tools/station-identity.mjs` at 1440×900 with 120% UI. Separate the output folders for each additional run. The first revision also passed [six depth-charge responses](evidence/sable-report-source/escort.json) with `node tools/escort-choice.mjs` and [eight weapon cases](evidence/sable-report-source/outgoing.json) with `node tools/war-preview.mjs --outgoing`. Neither fixture schedules a named track update.

The final build passed 208 focused Node tests and 17 browser paths. Alongside both station replays, `node tools/war-preview.mjs` covered [seven laptop saves](evidence/sable-report-source/laptop.json) with `--laptop`, [four blocked returns](evidence/sable-report-source/crossing.json) with `--crossing` and [four held exits](evidence/sable-report-source/compare.json) with `--compare`. The 1280×720 checks included the drive decision with a report due one second later and the assigned Workshop case. The larger screens used 1440×900 at 120% and 1920×1080 at 150%.

## Whose repair clock?

For #397, #389, #37 and #385, resume [Reid’s Kelda patrol](evidence/crew-handoff/before.json) at 02:23 with one second left to choose. The hunt begins at 02:24. Sonar is due one second later. Sable stays on manual helm.

* [Full repair](evidence/sable-crew-work/repair.jpg) names the crew’s current priority alongside the immediate cost, “Engines locked · Drive repair · 59 s”. Work ends at 03:23. [Large text](evidence/sable-crew-work/repair-large.jpg)
* [Patch](evidence/sable-crew-work/patch.jpg) keeps the 4 kn limit at the helm and assigns the 29 s countdown to Sable in the interrupted crew call. Its tooltip now describes the patch. At 02:53 Sable is draining.
* [Timeout](evidence/sable-crew-work/timeout.jpg) keeps the kit and leaves the drive leaking with a 5 kn cap. Systems describes the fault on focus. Critical danger takes priority over work details.

Two blind agent reviews preferred the [original](evidence/sable-crew-work/before.jpg) over a [duplicate timer on Systems](evidence/sable-crew-work/duplicate.jpg). Two split on [naming the repair alone](evidence/sable-crew-work/drive.jpg). We kept the gear and restored the engine consequence. Another reader flagged the patch timer under the helicopter, prompting the explicit Sable label. No human comprehension or VoiceOver result yet. Ask a returning player what happens in one second and when they regain propulsion.

Run `npm run offline`, then `node tools/systems-work.mjs` and `OUT=/tmp/jobs-large node tools/systems-work.mjs --large`. For comparison supply BUILD pointing at the offline HTML from e3314ec0 and pass --baseline. [Control](evidence/sable-crew-work/before.json) and [1440×900 pointer at 120%](evidence/sable-crew-work/after.json) matched on clock, pause, Systems bounds, hit test, icon and next report at all 15 samples. [1920×1080 keyboard at 150%](evidence/sable-crew-work/large.json) passed the same three choices. Both builds of the game (production and offline) succeeded and 239 focused tests passed.

Earlier iterations also passed [seven laptop previews](evidence/sable-crew-work/preview.json), [two hunt interruptions](evidence/sable-crew-work/hunt.json) and [four breach replays](evidence/sable-crew-work/breach.json) with identical saved hashes to the [prior four](evidence/sable-crew-work/breach-control.json). Those runs predate the final tooltip and Sable prefix.

## What will Evade cost?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #22 · #6 · #385. Restore Reid’s [Hunt Petrel journal](evidence/incoming-watch/close.json), seed 7, paused at 02:27. The [old preview](evidence/sable-evade-cost/before.jpg) said “VLS 1 ready” even though Sable had a single torpedo prepared against Petrel. Continue now shares the Weapons launch check, labels the [prepared target](evidence/sable-evade-cost/ready.jpg) and describes unspent VLS as inventory. Only a confirmed decision offers Evade. The 45 s restriction begins when ordered. A weapon [already in flight](evidence/sable-evade-cost/outward.jpg) continues.

* Choose Evade immediately at 02:27. At 02:34 the [same branch](evidence/sable-evade-cost/miss.jpg) has 38 s left. [Save](evidence/sable-evade-cost/late-save.json) and [two reloads](evidence/sable-evade-cost/late.json) at 1440×900 120% pointer and 1920×1080 150% keyboard.
* In the [other branch](evidence/sable-evade-cost/held.jpg), Evade was ordered at 02:10, leaving 21 s at 02:34. The order remained loaded until manual launch at 02:55. The saved hashes after launch matched the [prior build](evidence/sable-evade-cost/before.json) in [eight restores](evidence/sable-evade-cost/after.json).
* In Intercept Kelda, inspect [neutral traffic](evidence/sable-evade-cost/neutral.jpg) at 02:59. The Heavy order still names Kelda and requires reselection. Its report expires in 13 s. [Renew or wait](evidence/sable-evade-cost/track.json) and reload at 03:12. Only renewal preserves the loaded order. Neither branch spends the upgrade.

A blind Astra reader of the original could not identify the prepared round or Evade cost. A second reader inferred Petrel from an intermediate frame, so the final line explicitly says Target. A fresh reader identified the order and restriction but queried the difference between the two archived clocks. That prompted the matched 02:27 replay above. Human comprehension remains open.

Build with `npm run offline`. Use distinct OUT directories for `node tools/launch-hold.mjs`, its `--late` variant, `node tools/track-window.mjs` and [two last-second returns](evidence/sable-evade-cost/last.json) via `node tools/last-watch.mjs`. The final build passed 37 focused tests and both production and offline builds. The broader run of 425 tests spanned the wording revision. Before the final Target label and Evade wording, [seven laptop previews](evidence/sable-evade-cost/laptop.json) via `node tools/war-preview.mjs --laptop` and [two simultaneous shots](evidence/sable-evade-cost/flight.json) via `node tools/incoming-overlap.mjs --switches` passed. Both outgoing branches matched the [earlier saved hashes](evidence/sable-flight-hold/laptop.json).

## What survived four hours in Watch?

[Before](evidence/sable-combat-history/prior.jpg) · [After](evidence/sable-combat-history/final.jpg) · [Sable at impact](evidence/sable-combat-history/impact.jpg)

On 24f7848b Puffin's departure at 240:00 displaced Kelda's sinking from the 32-line log. Full Watch then found only the 00:12 Sonar report and its 03:12 expiry. War patrols now rebuild public combat announcements from the existing orders. Full Watch keeps both 00:36 calls and the 01:12 sinking, even after Continue. The short log stays capped. Selecting the sinking shows Sable at 38 m, 9 kn and 036° while the live patrol stays paused. Ordinary helm and preparation orders can still age out.

Run `npm run offline`, then `node tools/watch-rollover.mjs` and `node tools/watch-outcome.mjs`. For the control set `BUILD` to the 24f7848b offline HTML and pass `--baseline` to the rollover script. The same six Ames orders at 239:59 and 240:00 went through Watch search, review and return at 1440×900 with 120% UI and 1920×1080 with 150% UI. The [control](evidence/sable-combat-history/prior.json) and [new runs](evidence/sable-combat-history/final.json) matched on journal bytes, helm, time, pause, speed multiplier and focus return. [Eight exterior checks](evidence/sable-combat-history/exterior.json) covered pre-impact, impact, expiry and withheld fire. `node --test combat-history.test.js` checks simultaneous reports, repeated text across the log boundary, earlier damage and save reconstruction.

Two independent Astra 6.3 readers each saw one unlabeled 1440×900 capture. Both identified the paused return and report expiry. Only the new capture's reader could date the sinking and identify the prevented counterstrike. That reader flagged competing timestamps in the expiry row. Human comprehension remains open. Four hours elapsed in replay. Continuous play and M2 performance remain untested here.

## Which report expired?

[Original](evidence/sable-combat-history/final.jpg) · [First revision](evidence/sable-watch-expiry/long.jpg) · [Laptop](evidence/sable-watch-expiry/compact.jpg) · [Desktop](evidence/sable-watch-expiry/large.jpg)

Ames, Intercept Kelda, seed 7. At 03:12 the 00:12 Sonar report expired. The 01:12 sinking stands. Full wartime Watch now puts the event time in the left column and the original issue time in parentheses after the event. Search still accepts either time and a source together. A Radar renewal at that second appears above the old Sonar expiry.

Two independent Astra 6.3 readers saw the first two captures in opposite orders. Both preferred the explicit issue label. Both also saw that “issued at” wrapped onto a second line and hid the original report. Dropping “at” restored all five matches at 1440×900, 120%. At 1920×1080, 150%, the issue time wraps and the list still scrolls. A fresh reader of the revised laptop capture identified the three times, Sable's helm and paused return. The reader could not date launch from “Crew acknowledged”. That wording remains a gap for #22. Human readability is untested.

After `npm run offline`, run the following scripts with Node. Set a separate `OUT` directory for each.

- [watch-rollover.mjs](evidence/sable-watch-expiry/chart.json) checks the same four saved chart cases as 4f11dbb0, including the last row’s laptop fit. Chromium placed the font box 0.47 px past the edge with all glyphs visible. The check allows less than one pixel of rounding.
- [watch-outcome.mjs](evidence/sable-watch-expiry/exterior.json) compares fire and withheld fire through impact and expiry in exterior Watch.
- [sunk-survey.mjs](evidence/sable-watch-expiry/current.json) resumes a current v110 war journal, advances to Tern's report, saves, reloads and checks Watch again. This fixture previously expected v105.
- [sunk-expiry.mjs](evidence/sable-watch-expiry/legacy.json) recreates the v103 patrol without the newer escort clock. Checks include Petrel, live expiry, simultaneous delivery and legacy renewal.

The scripts live in `tools/`. These checks use Chromium and simulated clocks. They provide no M2 performance measurement.

## Which sighting did Fleet accept?

[Before](evidence/sable-fleet-receipt/before.jpg) · [After](evidence/sable-fleet-receipt/after.jpg) · [Contacts after refresh](evidence/sable-fleet-receipt/contacts.jpg) · [Review acceptance](evidence/sable-fleet-receipt/receipt.jpg)

Ames, seed 7. Request Sonar at departure. Keep the 00:12 Kelda sighting or submit it at 00:17, stop the boat, then update Kelda at 00:40. The new report arrives at 00:52. On 245e9091, Puffin's 267:00 sailing displaced Fleet's acknowledgment. The captain could no longer tell the two decisions apart in Watch. The search results now retain one acceptance at 00:17 tied to the original observation. The 00:52 refresh cannot replace it. Keeping the sighting produces no acceptance. Search for “Fleet accepted 00:12” and press Enter to review Sable at 00:17.

Two Astra 6.3 readers independently saw one unlabeled 1440×900 capture each. Both identified the later expiry. Only the revised capture's reader could tell which sighting Fleet accepted and when. This measures a screenshot reading. Human play and sustained M2 performance remain open.

Run `npm run offline`, then `OUT=/tmp/receipt node tools/fleet-receipt.mjs`. To reproduce [the control](evidence/sable-fleet-receipt/before.json), set BUILD to the 245e9091 offline HTML and pass `--baseline` with a different OUT. [The new runs](evidence/sable-fleet-receipt/after.json) restore Intercept Kelda at 1440×900, 120%, and Free patrol at 1920×1080, 150%. Both check 00:52, 266:59 and 267:00 with a notebook control at 267:00. The eight pairs match on journal hashes and helm. The elapsed time comes from simulated replay.

[Back clipped](evidence/sable-fleet-receipt/orders-before.jpg) · [Pursuit order after service](evidence/sable-fleet-receipt/orders.jpg). The laptop test caught Back falling below the viewport. Service departures now use shorter margins with the original type size. For the separate short returns, run `node tools/sighting.mjs` then `node tools/sighting-returns.mjs` with the same OUT. Reid submits at 00:12 and returns on Guide. [Both assignments](evidence/sable-fleet-receipt/port.json) allow sailing and reloading Pursue Kelda with zero tonnes. [Notebook and final return](evidence/sable-fleet-receipt/returns.json) verify the original Intercept order and the absence of a third departure. [Initial](evidence/sable-fleet-receipt/sweep-initial.json) · [Accepted](evidence/sable-fleet-receipt/sweep-accepted.json) · [Docked](evidence/sable-fleet-receipt/sweep-port.json) · [Next patrol](evidence/sable-fleet-receipt/sweep-pursuit.json).

## Who escorts Petrel?

[Watch aboard Sable](evidence/petrel-passage/observer-watch.jpg) · [Tern](evidence/petrel-passage/observer-after.jpg) · [Chart](evidence/petrel-passage/chart-watch.jpg) · [Before release](evidence/petrel-passage/before.json) · [After](evidence/petrel-passage/after.json)

On a fresh second sailing after Faslane service, a sunk or repairing Kelda frees Tern to accompany Petrel. The existing escort takes one assignment. If Petrel is absent too, the billet stays empty. Only the transport formation has the helicopter. A hit on Petrel before separation interrupts the joint passage. The crossing takes over Tern's motion on the next tick. The crew can observe Tern anchoring without learning of an unreported Petrel.

The relief schedule is authored. Tern slows over 30 seconds and anchors at 02:00 on seeds 7 and 10 or 02:30 on seed 8. Petrel continues at six knots and resumes the ordinary patrol turn. There is no general fleet allocation planner. The two enemy formations are alternatives across departures. Journal 111 binds the new assignment to the first return's service record. Loading a 110 patrol already at sea keeps its original courses.

Run `node --test petrel-reassignment.test.js`. Return after a Heavy sinking on each seed, then compare the independent pair with Hunt Petrel under passive Sonar observation and Free patrol without reports. All member positions, headings, speeds and losses matched every second through release. The interruption test uses the archived damaged return, fires at 00:52, checks the hit at 01:28, reloads, and checks Tern's next movement and the absence of a scheduled separation. The old journals also re-encode unchanged.

After `npm run offline`, run each with a separate OUT directory.

- `node tools/faslane-service.mjs` compares [eight returns and sailings](evidence/petrel-passage/returns.json) across damage, loss, no fire and off-assignment action.
- `node tools/escort-clock.mjs --relief` starts from Reid's archived Kelda loss, seed 7. Stop at departure, request Sonar at 00:12, 00:24 and 00:36, select Tern at 01:35. Resume 01:59 in [chart and exterior](evidence/petrel-passage/report.json), advance one second, review Watch, save, and reload. Both saved the same bytes. Without the flag the [original assignment](evidence/petrel-passage/kelda.json) still anchors at 08:25.

A blinded Astra 6.3 reader identified Sable, the Petrel objective and the separation on the exterior Watch capture. The reader found the paused label easy to miss and the exit condition unclear. Human play, multi-formation concurrency and sustained native M2 performance remain open.

[Earlier course](evidence/petrel-passage/prior.mp4) · [Petrel assignment](evidence/petrel-passage/next.mp4). These muted Chromium recordings use a controlled clock, trimmed and transcoded for review. They are unsuitable for judging frame rate. Run the clock script with `--legacy --film` and BUILD set to the 0beaf3f1 HTML for the archived sailing, then `--relief --film` on the new build. Playwright needs FFmpeg for recording. The [old](evidence/petrel-passage/prior.json) and [new](evidence/petrel-passage/next.json) paths share the first journal, second seed, elapsed times and player inputs.

## Can Sable return before sinking Petrel?

[Earlier view](evidence/petrel-passage/observer-watch.jpg) · [Revised view](evidence/sable-watch-clock/petrel.jpg) · [Previous 32× clock](evidence/sable-watch-clock/running-label.jpg) · [Watch holding 32×](evidence/sable-watch-clock/paused.jpg)

At 02:00 on Reid's second patrol, Petrel continues alone. Sable may leave with the assignment incomplete. “Or return” presents that option while the hunt is active. The selected exit and required time remain visible. Changing exits still clears progress, and traffic can block a hold. A warning or earned hold has priority. Once the assigned target is sunk or the captain breaks off, returning is the remaining order.

The patrol clock shows Paused during Watch. Back still names the mode that will resume. The label is informational and adds no keyboard stop. The [control](evidence/sable-watch-clock/before.json) shows how the original multiplier remained visible even when the clock was frozen.

Run `npm run offline` and use a separate OUT directory per command. These are scripted Chromium checks.

- `node tools/watch-held-clock.mjs` checks [pause, 32×, next event and normal play](evidence/sable-watch-clock/modes.json) through two seconds of review and a side change. For the control pass `--baseline` and set BUILD to the f4e2b9db HTML.
- `node tools/escort-clock.mjs --relief` checks [Petrel on chart and exterior](evidence/sable-watch-clock/petrel.json) at 1440×900 and 1920×1080. Both save the same journal.
- `node tools/war-preview.mjs --compare` checks [exit changes](evidence/sable-watch-clock/exits.json) one second from return. Repeat with `--outgoing` for [weapon tracking](evidence/sable-watch-clock/weapons.json), including expired contacts.

Three independent Astra 6.3 readers each saw one unlabeled capture. The original and “Return” readers both inferred that Petrel had to sink first. The “Or return” reader identified the choice, the paused clock and the 210-second hold. That reader still found “Back to 02:00” suggestive of rewind and could not tell from outside the circle whether any seconds had accrued. One reader per version gives a direction for further testing. Human comprehension remains unverified.

All 210 targeted tests and 18 Chromium runs passed on the revised code. The eight outgoing weapon runs at 120% and 150% UI scale left at least 179 CSS pixels between the measured controls. The reports share one offline build hash. Native M2 performance and extended play remain untested here.

## Closing Watch and counting exit time

[Before](evidence/sable-watch-clock/petrel.jpg) · [After](evidence/sable-watch-actions/petrel.jpg) · [Petrel replay](evidence/sable-watch-actions/petrel.json) · [Exit switches](evidence/sable-watch-actions/reset.json) · [Clock modes](evidence/sable-watch-actions/current.json) · [Weapons](evidence/sable-watch-actions/weapons.json)

The Watch header and patrol clock already give the held time. The button now names the action and its consequence, such as “Close Watch · Stay paused”. [Xbox Accessibility Guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) informed the review of whether a control returns the player to active play. The [Cold Waters Operations Manual, Ending Combat, p. 6](https://store.steampowered.com/manual/541210/) describes showing departure restrictions during pause. Sable's own exit rule is a continuous hold. Outside the circle, the cue now shows zero against the selected requirement. A blocked exit still explains the block.

One new independent Astra 6.3 reader saw only the revised Petrel capture. They identified both alternatives, zero seconds credited and that closing the panel would keep Sable paused. They were unsure where to find the exit, how to unpause after closing and whether an early return counts as success. In this case the objective remains incomplete. Human testing is outstanding.

Repeat the four offline commands above. On the Kelda fixture, cancelling preserves 11/12 or 209/210 seconds. Switching shows 0/210 West or 0/12 East, with contact selection, helm and time preserved. The first test incorrectly expected both exits to require 210 seconds. Corrected the assertion to check each destination. Petrel's East exit requires 210 seconds. All 18 scripted runs used the same offline build. The 210 targeted tests and Vite build passed. No simulation or save changes. Native M2 performance remains unmeasured.

## Returning with an incomplete assignment

[Original](evidence/escort-return-status/before.jpg) · [Rejected draft](evidence/escort-return-status/draft.jpg) · [Continue](evidence/escort-return-status/title.jpg) · [West exit](evidence/escort-return-status/chart.jpg) · [At Faslane](evidence/escort-return-status/port.jpg)

Reid can leave Kelda afloat. Once Sable starts earning exit seconds, Continue names the unfinished order. The patrol heading explains the consequence of returning and the second line names the exit and counts the hold. Free patrol and a confirmed sinking of the assigned ship retain the ordinary return cue. A secondary sinking alone leaves the assignment incomplete.

Three independent Astra 6.3 readers each saw one unlabeled 1440×900 chart with 209 of 210 seconds earned. Asked what had been achieved and what would happen on resuming, the original reader could predict the return but could not judge the assignment. The draft reader expected one more second to complete the assignment. The final reader correctly predicted a return with the assignment incomplete. They could not identify the original task or any penalty from the chart alone. This is a small comprehension check. Human play and native M2 performance remain unverified.

Run `npm run offline`, then `OUT=/tmp/port node tools/war-preview.mjs --return` and `OUT=/tmp/switch node tools/war-preview.mjs --compare`. [Return](evidence/escort-return-status/port.json) advances one second to the recorded patrol report. [Compare](evidence/escort-return-status/compare.json) cancels first, then switches the exit, preserving contact selection and helm orders. Both use a pending Sonar report at 1440×900 with 120% UI and 1920×1080 with 150% UI. Run `node --test war-sim.test.js` for the secondary loss, completed hunts, free patrol, traffic and journal checks.

## One commitment for Tern

On seed 7 the previous rules announced a West crossing at 00:52 while the same escort was responding to the hit on Kelda. The [frozen version 110 input](../escort-choice.test.js) retains that crossing at 43:13. New transport departures use journal 112. Petrel relief retains 111. The group breaks formation on impact. A previously assigned crossing still takes precedence, and response duty prevents a second assignment until resolution.

| Captain's decision | Consequence for Sable | New crossing from this incident |
| --- | --- | --- |
| [Break off at 01:00](evidence/tern-commitment/chart-pointer-early-ordered.jpg) | Clear, hold fire until port | None |
| [Break off at 01:43](evidence/tern-commitment/exterior-keys-withdraw-outcome.jpg) | Near miss at 01:46 | West assigned at 01:46 |
| [Continue](evidence/tern-commitment/chart-pointer-continue-outcome.jpg) | Drive breach at 01:46 | West assigned at 01:46 |

The early withdrawal rule is a gameplay choice. Ending the incident before the splash costs the rest of the patrol's attacks and avoids drawing Tern to an exit. Civilian traffic can still block the route. A later separate impact can still draw the escort. The simulated late withdrawal reached West at 43:45 and cleared at 46:12. The early branch had no Tern crossing at 46:12. Those times are from the simulation test, beyond the browser check.

Run `node --test escort-choice.test.js escort-passage.test.js` for the matched older journal, release timing, both long withdrawals and a follow-up before, on or after the response tick. Run `npm run offline` and `OUT=/tmp/tern node tools/escort-choice.mjs` for [six muted browser runs](evidence/tern-commitment/report.json). Each chart and exterior pair produced matching saves and restored the same helm. The exterior used keyboard at 1920×1080 and the chart used pointer at 1440×900. The branch journals are [early](evidence/tern-commitment/early-after.json), [late](evidence/tern-commitment/withdraw-after.json) and [continue](evidence/tern-commitment/continue-after.json). The trigger and warning interval are still scripted. Human comprehension, wider fleet behavior and M2 performance remain open.

## Escort duty at impact

For new Kelda group journals (113), Watch records Sable's launch with the round and target. A surviving hit can start a separate warning. The escort's original duty ends on arrival, even if a later incident sends it toward an exit. An existing crossing keeps priority. A first hit that sinks the assignment no longer credits prevention of an attack that never started. Older journals retain the rules at departure. [Tests](../escort-passage.test.js) include a version 112 patrol that still produces a warning after anchoring and re-encodes exactly.

The comparison uses Reid, 18 June 1984, seed 7, with Sable stopped. Reports arrive before a torpedo or VLS launch. Change the launch second so the impact falls either side of arrival. Arrival resolves first on a tie.

| Elapsed at impact | Crew hears | Tern |
| --- | --- | --- |
| 08:24 | Escort responding | Still on escort duty. No crossing during the response. |
| 08:25 | No depth-charge response detected | Arrives, then takes a West crossing. |
| 08:26 | No depth-charge response detected | Previously arrived. Takes a West crossing. |

The interval once an attack begins is still scripted. This change makes availability conditional and removes advance knowledge of a response. The silent branch still has traffic and a possible exit obstruction. Identifying Tern changes what Watch reports. It does not change the crossing.

Run `node --test escort-passage.test.js escort-choice.test.js combat-history.test.js` for the six boundaries, unidentified escort, single-hit sinking, older journals and report order. The earlier crossing change moved an inbound report to the breach second. The rollover test expected four lines. It now checks all five including one crossing report and compares the complete chronology after Continue.

[First wording](evidence/tern-duty/draft.jpg) · [Revised observer log](evidence/tern-duty/watch.jpg) · [Chart log](evidence/tern-duty/chart.jpg) · [Before](evidence/tern-duty/before.json) · [After](evidence/tern-duty/after.json)

One independent Astra 6.3 reader of the draft could not tell whether Tern arrived or left. A fresh reader of the revision identified Tern weighing anchor for West, Kelda damaged and no detected depth-charge response. They still had to infer sequence from four lines with the same timestamp. The log uses newest first. This remains a human comprehension question.

After `npm run offline`, run `node tools/escort-clock.mjs --at-anchor` for the [two arrival runs](evidence/tern-duty/arrival.json), `node tools/launch-call.mjs` for [eight launches and cancellations](evidence/tern-duty/launch.json) and `node tools/escort-choice.mjs` for [six response decisions](evidence/tern-duty/choice.json). Use a separate OUT directory for each. All 16 scripted desktop runs shared one offline build. Saves matched between chart and exterior per decision. The 272 targeted tests and Vite build passed. Native M2 performance remains unmeasured.

## Four reports at 08:25

[Before](evidence/tern-duty/watch.jpg) · [After](evidence/tern-watch-order/watch.jpg) · [Earlier patrol after four simulated hours](evidence/tern-watch-order/search.jpg)

The full Watch log keeps the newest report on top. At 08:25 the crew first reported both ships anchored (1/4) and last reported Tern weighing anchor (4/4). The sequence describes report delivery. It cannot establish the interval between physical events. Searching for Tern leaves 4/4 and 1/4 visible, and each button has a description giving the report number and time. Numbering is withheld when the combat journal cannot account for the entire second, including mixed groups with inferred reports. The simulation, journal and current helm are unchanged.

The [first layout](evidence/tern-watch-order/rejected.json) pushed the original Sonar report 23.31 CSS pixels below the list on the archived 239:59 patrol at 1440×900. Compact counts restored the original message to view. An independent Astra 6.3 reader of the compact version correctly read both ends of the sequence. The final layout aligns mixed rows. The browser test checks horizontal alignment, the original visibility threshold, stable search numbering and restoration.

Run `npm run offline` and set a separate OUT for each command.

- `node tools/escort-clock.mjs --at-anchor` checks [the same impact on chart and exterior](evidence/tern-watch-order/berth.json).
- `node tools/watch-rollover.mjs` checks [four saved patrol reviews](evidence/tern-watch-order/long.json) across 240:00 at 120% and 150% scale.
- `node tools/launch-call.mjs` checks [launch, cancellation and search](evidence/tern-watch-order/launch.json).

A fresh independent reader of the final capture reconstructed all four reports in order. Both readers distinguished delivery order from precise physical timing. All 171 targeted tests and 14 desktop runs passed. Human and screen reader testing and native M2 performance remain open.

## Comparing exits during the hunt

On seed 7 Sable attacks Kelda, takes a Drive hit and receives Fleet’s hunt report at 02:24 elapsed. The [crew call](evidence/hunt-return-review/hunt.jpg) now offers **Compare exits** beside **View helicopter** and **Break off** on both Chart and [Exterior](evidence/hunt-return-review/exterior.jpg). Evade and the emergency patch still take priority. The shortcut follows the existing Q review conditions and cannot commit a diversion when review is unavailable.

The [flooding case](evidence/hunt-return-review/flooding.jpg) gives the captain a decision before ending attacks. On these orders Sable will sink at 12:06 elapsed. West has a shorter hold but lies farther away. Switching the objective leaves steering to the captain and the helicopter in pursuit. Break off separately locks out attacks until port. The crew estimates cover current orders only. They cannot predict survival on an unissued turn to West.

An independent Astra 6.3 reader of the [first draft](evidence/hunt-return-review/draft.jpg) mistook the crew controls for disabled controls and could not place 12:06 on a clock. After the contrast and clock changes a second reader computed 9:42 remaining but questioned whether selecting West ended attacks. A fresh reader of the revised wording identified manual steering, continuing pursuit, the 12-second hold and both crew costs. These were screenshot comprehension checks. Human usability and native M2 performance remain open.

Run `npm run offline` and then the following commands in separate output folders.

- `OUT=/tmp/hunt node tools/flight-watch.mjs` checks [patched Drive](evidence/hunt-return-review/flight.json), including running Q review and resumption.
- `OUT=/tmp/hunt-skip node tools/flight-watch.mjs --skip` checks [declining the patch](evidence/hunt-return-review/skip.json) with Sonar due one second after the hunt starts.
- `OUT=/tmp/hunt-timeout node tools/flight-watch.mjs --large --timeout --wait` checks [timeout at 150%](evidence/hunt-return-review/timeout.json) and stable button positions when the receipt expires.

Each offline Chromium run starts from a saved encounter with sound muted and reduced motion. Chart uses pointer and Keep, Exterior uses Space and Escape. Both check focus, frozen time and unchanged journal before breaking off, saving, reloading and watching the helicopter depart. A running-review assertion initially sampled the pause icon before the native dialog close event. It now waits for dismissal and advances the test clock 50 ms for refresh. The separate crew handoff tests select West on a replayed state and compare flight and helm orders before breaking off. Aircraft timing remains scripted.

## What did sending the sighting change?

[Original report](evidence/convoy-history/before.jpg) · [Withheld](evidence/convoy-history/held.jpg) · [Sent](evidence/convoy-history/sent.jpg) · [1920 report](evidence/convoy-history/desktop.jpg)

Reid sailed Intercept Kelda, requested Sonar every 12 seconds until Kelda appeared and selected the same contact in each pair. Only one copy sent the sighting. Guide started at 02:30 on both patrols. After docking and reloading, the withheld branch sailed Intercept again and the submitted branch sailed Pursue. Neither fired. Both assignments stayed incomplete, with 0 t credited.

| Seed | Sighting UTC | Fjord at pilot station on 18 June UTC | First return UTC |
| --- | --- | --- | --- |
| 7 | 06:00:12 | 06:09:19 | 06:15:15 |
| 8 | 06:00:48 | 06:11:30 | 06:15:54 |
| 10 | 06:00:24 | 06:09:26 | 06:19:34 |

Within each pair the convoy and docking times matched. The operation report now reuses the first service record’s dated arrival once, outside the patrol credit. Missing records stay blank. It checks the first return roster for the Pursue offer before considering anything that happened during patrol two. An accepted sighting alone cannot put a sunk or unavailable Kelda back on the board. The report adds no new save fields.

Two independent Astra 6.3 readers each saw one 1440×900 capture of the submitted seed 7 career. Asked what withholding would change, the original reader could only infer a possible link to pursuit and saw no other ship activity. The revised reader identified Intercept as the alternative and read Fjord’s arrival to the second. Both recognized that Intercept was incomplete. This small check measures interpretation of the report. Human play and independent genre comparisons remain open.

Reproduce with `npm run offline` at be1fa2a5 and retain that HTML. Rebuild on this revision and run the following from the new checkout.

- `OUT=/tmp/ch-before BUILD=/tmp/old-report.html node tools/convoy-history.mjs --baseline` records [original results](evidence/convoy-history/before.json).
- `OUT=/tmp/ch-after node tools/convoy-history.mjs` records [revised results](evidence/convoy-history/after.json). Each run checks Continue at both returns, observes the actual order buttons, checks final controls and compares the stored bytes. Muted offline Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI.
- `OUT=/tmp/ch-controls node tools/operation-report.mjs` checks [Clarke’s endings](evidence/convoy-history/controls.json), including reload and campaign replacement.

All 100 focused tests passed. The final report retained the first convoy arrival in 0 of 12 baseline runs and 12 of 12 revised runs. Saved hashes and offered orders matched across builds. All four ending controls passed with 0 or 11,600 t.

## Which escort duty went unfilled?

On 18 June, Reid starts Intercept Kelda with Tern escorting the transport. The two copies use the same observation and Guide times. One withholds fire. The other sinks Kelda. Both return, save at Faslane and sail Hunt Petrel the next day. Sable stops and listens. The same Tern takes one assignment per departure.

| Seed | Tern stays with Kelda on 19 June | Tern transfers to Petrel on 19 June |
| --- | --- | --- |
| 7 | [06:08:16 UTC](evidence/escort-vacancies/7-retained-camera.jpg) | [06:02:00 UTC](evidence/escort-vacancies/7-transfer-chart.jpg) |
| 8 | [06:09:27 UTC](evidence/escort-vacancies/8-retained-chart.jpg) | [06:02:30 UTC](evidence/escort-vacancies/8-transfer-camera.jpg) |

These are anchoring times. With Kelda present, Petrel receives no escort. With Kelda gone, her post stays vacant and Tern’s temporary duty with Petrel ends at anchor. Watch attaches the explanation to the existing announcement, leaving the live message, clock and report count intact. The transport case needs all three public tracks at delivery. The temporary duty needs both tracks and the previous service record of Kelda’s loss or repairs. Neither a later sighting nor a rolling log can change that earlier evidence.

Run `npm run offline` and `OUT=/tmp/duty node tools/duty-watch.mjs`. The [paired simulation](../../tools/duty-pairs.mjs) compares uninterrupted and reloaded departures, advances a checkpoint one second through anchoring and re-encodes two archived version 110 journals. The [desktop runs](evidence/escort-vacancies/report.json) compare the chart at 1920×1080 and 100% with Tern’s camera at 1440×900 and 120%. Each uses muted Chromium, searches Watch, saves and reloads. Compare the before and after hashes within each pair. The event time in the log is elapsed time. The UTC date comes from the replay.

Independent Astra readers identified Sable in both views and correctly described the unfilled post. The [first transfer wording](evidence/escort-vacancies/draft.jpg) left one reader wondering if Tern would return. The revised report explicitly ends the temporary assignment at anchor. Watch can still cover a chart contact. These paired duties use the existing authored schedules and one escort. Concurrent independent formations, a wider reserve roster, human play and M2 checks remain open.

A fresh reader of the revised chart identified Tern’s temporary duty ending at 02:00, Petrel continuing alone and Kelda’s post remaining vacant. The report dates the observed separation only. The start of the transfer is not presented as a witnessed event.

## Booking after a delayed departure

The [saved return](evidence/faslane-overrun/sailed.json) leaves Faslane at 08:46:40 UTC after 10,000.39 seconds of extra yard time. At fa10221b the booking on this departure still read 06:06 UTC in Orders and Q. Traffic showed 06:13:30–06:15:04. A live offer appeared to have expired. Both displays now use the service offset already applied to the departure stamp. Simulation ticks, hold durations and save format are unchanged.

[Orders](evidence/delayed-booking/delayed-1440-orders.jpg) · [Compare exits](evidence/delayed-booking/delayed-1440-offer.jpg) · [Restored receipt](evidence/delayed-booking/delayed-1920-restored.jpg) · [On-time control](evidence/delayed-booking/scheduled-1920-offer.jpg)

| Departure UTC | Book before Fjord arrives or this cutoff | East traffic UTC |
| --- | --- | --- |
| 06:00:00 | 06:06 | 06:13:30–06:15:04 |
| 08:46:40 | 08:52:40 | 09:00:10–09:01:44 |
| 13:00:00 | 13:06 | 13:13:30–13:15:04 |
| 23:55:00 | 00:01 next day | 00:08:30–00:10:04 next day |

Run `node --test delayed-booking.test.js`. In the saved departure, a booking at 08:52:39 survives replay at tick 359. Waiting until tick 360 closes it. The seven-hour delay and midnight cases use constructed first returns. On the seven-hour case a guided, booked return through East actually finished at the projected 13:16:33.

Run `npm run offline` then `node tools/delayed-booking.mjs` for the [four muted browser runs](evidence/delayed-booking/report.json) on the scheduled and actual delayed saves. Book East at elapsed zero, review the receipt, save, reload and compare against the independently simulated journal. The first harness attempt closed Q but omitted the second Escape needed to reach the save menu. An independent Astra reader of the revised 1440×900 offer understood the earlier-of-two cutoff, both hold changes, the traffic interval and manual steering. The reader found the stripe faint. Human readability remains open.

## An aircraft during the patch decision

At elapsed 02:23 on seed 7, a depth charge has damaged Sable’s drive. The captain has one second to order an emergency patch. Sonar is due in two seconds. Continue reported an aircraft overhead but the [old crew panel](evidence/patch-flight-report/prior.jpg) omitted it until the captain made a decision or ran out of time.

The [chart](evidence/patch-flight-report/chart.jpg) now carries the public assessment through the decision. The [optional view](evidence/patch-flight-report/observer.jpg) leaves Sable’s patch controls in place. Home returns to Sable. [Skipping](evidence/patch-flight-report/skipped.jpg) records that choice separately. If a hunt is confirmed while the crew still needs a patch order, the captain sees the assessment immediately. Break off and Compare exits wait until the patch decision ends.

Two independent Astra readers saw one chart each. Both understood the damaged drive, repair deadline and pending report. Only the reader of the revised panel identified the aircraft, the optional view and the uncertainty about intent. That reader still wanted a clearer forecast of flooding during repair. Human play and native M2 checks remain open.

After `npm run offline`, run these muted, reduced-motion Chromium checks.

- `OUT=/tmp/pf-skip node tools/flight-watch.mjs --skip` checks [declining repair](evidence/patch-flight-report/skip.json) at 1440×900 and 1920×1080.
- `OUT=/tmp/pf-time node tools/flight-watch.mjs --large --timeout --wait` checks [expiry](evidence/patch-flight-report/timeout.json) at 1920×1080 with 150% UI.

The chart runs skip the camera. Exterior runs inspect the aircraft, compare both repair button rectangles before, during and after inspection and check the paused tick and journal. Both paths continue through a confirmed hunt, exit review, withdrawal, save, reload and departure. The crew handoff tests also run the pending patch across the Fleet dispatch on seeds 7, 8 and 10 for hunt, routine passage and recall.

All 167 focused tests and four browser runs passed. Initial and saved journal hashes matched the corresponding [earlier runs](#comparing-exits-during-the-hunt).

## Flooding at the end of an emergency patch

[Drive breach](evidence/patch-water/breach.jpg) · [One second to decide](evidence/patch-water/offer.jpg) · [Saved patrol](evidence/patch-water/before.json)

At 02:23 in Reid’s first patrol, Sable has 2% water aboard. The crew can seal the Drive breach with a kit, but water continues to enter until the last repair tick. Both choices show **7% water in 30 seconds**. Patching seals the leak at that point. Skipping leaves the water rising. The forecast assumes immediate orders and excludes new hits. The aircraft’s next report stays unknown.

The crew panel uses the same water forecast as Systems. It skips the comparison if the order is unsafe or cannot finish before the patrol ends. The existing cost, arrival estimate and controls stay above it. A reader of the [first draft](evidence/patch-water/draft.jpg) noted that “7% sealed” could describe partial progress. A second independent Astra 6.3 reader correctly identified the water level, the seal and the ongoing leak after explicit labels were added. The preview covers only the next 30 seconds. It gives no time to drain or eventual survival guarantee.

Run `node --test patch-water.test.js` to replay the hit and simulate both orders for 30 ticks. Starting the pumps before deciding changes Skip to 0% holding. Adding a second leak to that test state gives 17% rising for Patch and 2% holding for Skip. That last condition is constructed. It demonstrates why patching one compartment must never promise that every leak will stop.

After `npm run offline`, run the muted desktop comparisons at 1440×900 and 1920×1080.

- `OUT=/tmp/pw-skip node tools/flight-watch.mjs --skip` checks [declining the patch](evidence/patch-water/skip.json).
- `OUT=/tmp/pw-time node tools/flight-watch.mjs --large --timeout --wait` checks [expiry with a helicopter overhead](evidence/patch-water/timeout.json).
- `OUT=/tmp/pw-breach node tools/breach-bank.mjs` checks [Patch and timeout while tracking a torpedo bound for Kelda](evidence/patch-water/breach.json), including focus, control visibility and reload.

All 232 focused tests and eight desktop runs passed. Both repair button positions and the saved journal hashes matched the [earlier helicopter runs](#an-aircraft-during-the-patch-decision). Human usability and native M2 performance remain open.

## Who answers Petrel at 06:09?

On 18 June 1984, both groups leave at 06:00. Petrel follows her patrol course while Tern escorts Kelda. At 06:09 Petrel requests cover once. Watch records the outcome only if Sable has identified all three vessels by then. Later sightings cannot reconstruct the dispatch.

| Intercept Kelda | Kelda reaches port | Tern at 06:09 | Consequence |
|---|---|---|---|
| [Seed 7](evidence/concurrent-duty/7-transfer-chart.jpg) | 06:08:25 | Available | Leaves the anchorage to join Petrel |
| [Seed 8](evidence/concurrent-duty/8-retained-laptop.jpg) | 06:09:34 | Still escorting Kelda | Petrel continues alone even after Kelda docks |

These are two runs of the same first patrol. Each contains both formations and one Tern. The request time is a fictional scenario choice. No teleport or relief vessel appears. The report describes dispatch, not arrival alongside Petrel. Coast avoidance can still break formation. The second departure keeps its existing service and loss rules.

An independent Astra 6.3 reader of the first comparison identified Sable, the elapsed time and the two outcomes but questioned the trigger. Both entries now explicitly mention Petrel’s request. No new helm notification was added. Human comprehension remains open.

Run `node --test escort-passage.test.js` for private sightings, public reports, exact version 113 replay, transfer, loss of duty and motion through 6,000 seconds. New first patrols with both groups use journal version 114. The first steering pass overshot the moving station by about 980 m at 9,000 seconds in a seed 7 speed-zero run. Matching the lead’s motion reduced that sample to about 754 m during repeated coast turns. The regression check at 6,000 seconds requires less than 30 m station error. It does not certify continuous formation keeping.

Run `npm run offline` then `OUT=/tmp/tern-request node tools/duty-watch.mjs --concurrent`. The [desktop checks](evidence/concurrent-duty/report.json) start from a save at 08:59 elapsed. Both sizes skip the camera, search Watch, check the helm controls after closing Watch and compare the restored journal against uninterrupted simulation. The Node fixture also guides both paths home and compares the next Hunt Petrel departure.

All four muted chart runs passed at 1440×900 with 120% text and 1920×1080 with 100% text. The new reader identified Sable, the request and both causes correctly. The reason Petrel wanted cover and an arrival time remain unspecified. The offline and Vite builds passed with the existing large chunk warning. All 512 tests passed with `node --test --test-concurrency=2 *escort*.test.js *war*.test.js *flight*.test.js *incoming*.test.js *petrel*.test.js *captain*.test.js *watch*.test.js *crossing*.test.js`.

## Which Kelda order ended?

At 03:12 the old report expires and cancels VLS. Sonar then reports Kelda again on the same tick. The captain orders a Single and stands it down on readiness at 03:16. The new report remains usable through 06:11 and expires at 06:12. Nothing fires.

[Before](evidence/order-causes/before.jpg), Weapons revived the old warning after Stand down. [Weapons now](evidence/order-causes/1440-live.jpg) identifies the captain’s decision and retained round. [Watch](evidence/order-causes/1440-watch.jpg) separates it from the automatic cancellation. Each accepted preparation supersedes the previous eight-second notice. Only actual order endings enter combat history. An expired report alone cannot create a cancellation.

An independent Astra 6.3 reader questioned who stood down Single. After adding “by captain”, a fresh reader correctly named both causes and understood that Kelda remained usable. They could not tell the exact remaining track lifetime from Weapons. Human comprehension is open.

- Run `npm run offline` then `OUT=/tmp/renewed node tools/order-causes.mjs`. The [two muted chart runs](evidence/order-causes/report.json) used pointer at 1440×900 with 120% text and keyboard at 1920×1080 with 100% text. Both saved journals matched the [e21632a4 baseline](evidence/order-causes/before.json) byte for byte after Stand down. To reproduce that baseline use its offline HTML with `BUILD=/tmp/prior.html OUT=/tmp/prior node tools/order-causes.mjs --baseline`.
- Run `OUT=/tmp/launch-check node tools/launch-call.mjs` for [eight launch and cancellation runs](evidence/order-causes/launch.json), including 150% text.
- Run `node --test launch-panel.test.js order-causes.test.js` for all three weapon kinds. The tests cover renewal, the 03:11 versus 03:12 decisions, a report without an order, a different inspected contact, retries, repeated cancellations and both short-log eviction boundaries. Seven four-hour journals each reconstruct 14,401 frames. No launches or stock changes occurred in those journals.

## What speed did Sable keep?

[Before](evidence/patch-water/breach.jpg), a drive hit at 01:50 left the speed gauge reading 9 kn and slowing to 5 kn. The captain’s 9 kn order disappeared because the current speed happened to match it. [The revised helm](evidence/retained-speed/offer.jpg) keeps the order visible and includes it in the speed control’s accessible name. The crew compares the speed each choice will aim for when the 30-second patch would finish. Both estimates reuse the water projection and assume an immediate decision with no new hits. Guided helms omit this comparison because guidance can change the order.

The distinction matters in the separate 02:23 helicopter case. Sable still makes 4 kn on the completion tick. One second later she makes 4.5 kn toward a 9 kn order. These are measured simulation readings. The following variations change one condition in that encounter and compare the forecast with the actual capped order after 30 steps.

| Condition at decision | Patch goal | Skip goal |
|---|---:|---:|
| Original incident | 9 kn | 5 kn |
| Cooling for another 31 seconds | 8 kn | 5 kn |
| Cooling for exactly 30 seconds | 9 kn | 5 kn |
| Two drive faults | 5 kn | 5 kn |
| Pumps running | 9 kn | 4 kn |
| Ordered 3 kn | 3 kn | 3 kn |
| Extra flooding in the test state | 8 kn | 5 kn |

Separate Astra 6.3 readers saw the old and [first revised](evidence/retained-speed/first.jpg) captures without code. The first could not infer the original order. The second identified the order, both caps and the separate 18-second decision but questioned the start of the forecast. The final heading specifies “30s from now”. The crew deadline uses balanced wrapping to keep the last second legible. Human testing remains open.

Reproduce with `node --test drive-targets.test.js patch-water.test.js`, then `npm run offline`.

- `OUT=/tmp/dr2-bank node tools/breach-bank.mjs` follows the torpedo, checks the accessible speed order and the line containing the decision timer, then patches or waits. See [camera runs](evidence/retained-speed/breach.json).
- `OUT=/tmp/dr2-skip node tools/flight-watch.mjs --skip` checks [declining repairs](evidence/retained-speed/skip.json) while the helicopter is overhead.
- `OUT=/tmp/dr2-time node tools/flight-watch.mjs --large --timeout --wait` checks the [last second](evidence/retained-speed/last.jpg) and [timeout](evidence/retained-speed/timeout.json).

All 260 focused tests and eight final muted desktop runs passed at 1440×900 and 1920×1080, covering 100%, 120% and 150% UI scale. Repair button rectangles matched the earlier flooding comparison. All eight journal hashes matched the first speed comparison before the timing copy and wrap change. The older flooding captures predate journal version 114. Offline and Vite builds passed with the existing chunk size warning. Native M2 performance is unmeasured.

## How long can I use this track?

A reader of the [prior Weapons screen](evidence/order-causes/1440-live.jpg) identified Sable and Kelda but could not tell how much time remained or what the weapon times meant. Weapons now labels preparation time on each round. The countdown follows the order’s target while inspecting another ship. With no order, it follows the selected live target. After launch, the existing outcome clock takes over.

A first pass repeated the track deadline during updates. A reader spotted the duplication. In the [revised view](evidence/weapon-window/update.jpg), a new Astra 6.3 reader correctly identified 12 seconds of track life, 11 seconds until the update, and the need to reselect Kelda before launch. On the [separate Stand down run](evidence/weapon-window/renewed.jpg), the reader identified 176 seconds remaining and the need to prepare another round. “Loaded” briefly suggested ready to fire and “stood down” left a question about Single availability. Human comprehension remains open.

Rebuild with `npm run offline`. The following muted Chromium runs use the chart with keyboard and pointer.

- `OUT=/tmp/tw2-inspect node tools/track-window.mjs` starts from [02:59](evidence/weapon-window/start.json) on seed 7. Four [inspection runs](evidence/weapon-window/inspect.json) compare renewing Kelda and waiting while inspecting Royal Viking Star. At 03:12 a renewal leaves 179 seconds and a loaded Heavy. [Expiry](evidence/weapon-window/expired.jpg) leaves protected traffic selected, no target timer and all six torpedoes. Both states survive Continue.
- `OUT=/tmp/tw2-renew node tools/order-causes.mjs` checks [Stand down and reload](evidence/weapon-window/renew.json) on the new 03:12 report.
- `OUT=/tmp/tw2-other node tools/secondary-target.mjs` takes Hunt Petrel and engages [Kelda as a secondary target](evidence/weapon-window/secondary.jpg). The [two runs](evidence/weapon-window/other.json) check map clearance, two launches and reload without completing the Petrel assignment.

All 247 focused tests and eight desktop runs passed at 1440×900 and 1920×1080 across 100%, 120% and 150% text. Both Stand down journals matched the previous release. All four inspection journals matched the first layout pass. Offline and Vite builds passed with the existing chunk size warning. No native M2 measurements.

## Sable through the glass

[#73](https://github.com/bpuryear/abyss-hunters/issues/73) · [#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [Chart](evidence/patrol-glass/1440-default.jpg) · [Lens](evidence/patrol-glass/1440-lens.jpg) · [Pan and zoom](evidence/patrol-glass/1440-right.jpg) · [1080p](evidence/patrol-glass/1920-lens.jpg) · [Run record](evidence/patrol-glass/report.json)

The [comparison](COMPARATIVE_RESEARCH.md) asks whether the player can observe the sea while retaining control. On wartime Sable, Scope depth is a helm order. E moves the mast over four game seconds. F changes where you look. The five commands, helm, objective and clock stay mounted. At 14 m the raised [Trafalgar lens](MAST_ART.md) sits at local height 16.1585 m against a 2.3 m waterline offset. The moving hull and waves determine whether you see through wash. Reduce camera motion keeps the eye at the fitting and levels the horizon. Right-drag or use left/right arrows to look around. Wheel or −/+ changes optical zoom. Leave with F or Escape. A dive past the limit reverses the mast automatically.

A reader given only the first three frames before the Bearing label correctly read 036° to 041°, 1× to 2×, steady helm and F to leave. They found the empty horizon hard to read and could not locate Kelda from the lens. The revised caption distinguishes bearing from heading. No target pointer or crew report is generated. Recognition, notebook integration, other hulls, human review and native M2 performance remain open.

Reproduce with `npm run offline`, then `node tools/patrol-scope.mjs` and `node tools/lens-anchor.cjs` from the repository root. Muted offline Chromium with software WebGL, 1440×900 at 120% and 1920×1080 at 100%. Both runs resumed at 2/4 travel, retained the prepared Heavy order and six torpedoes, and passed ten paused chart returns plus ten pinned exterior returns each. An initial attempt to pin before the first exterior frame failed. The check now advances the display clock and asserts pin acquisition before entry. Ordering 15 m through the helm restored the chart with the mast lowering. The separate instrumented renderer test at 1440×900 checks cardinal directions, 6×, exact lens position and pinned camera restoration. With a forced storm at 14 m, samples at 116, 117 and 118 render seconds gave clear, washed and clear respectively. This fixture measures a crest crossing, not its frequency during ordinary play.

## Whose ship did I mark?

[#73](https://github.com/bpuryear/abyss-hunters/issues/73) · [Recognition cards](evidence/lens-notebook/1440-cards.jpg) · [Tentative label](evidence/lens-notebook/1440-labeled.jpg) · [Revised note after Continue](evidence/lens-notebook/1440-restored.jpg) · [1080p](evidence/lens-notebook/1920-cards.jpg) · [Replay checks](evidence/lens-notebook/report.json)

Pick a visible surface ship and press Mark. The captain records time, lens source and bearing. Identify opens three illustrated cards. A guess stays tentative, including after a revision. Notes on the chart reopens the same pages with the mast down. My chart link lets the captain associate a public record with a note. The observation keeps its original bearing. Nothing is sent to Fleet or selected in Weapons.

[Cold Waters manual, pp. 24–25 and 32](https://store.steampowered.com/manual/541210) separates browsing from applying a classification and gives its optical mark more authority than this game does. [Silent Hunter III manual, pp. 17 and 39](https://store.steampowered.com/manual/15210) pairs the notepad and an explicit recognition choice. Following [Xbox Accessibility Guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114), the panel keeps the result beside the action. A first reader recognized the merchant silhouette despite a deliberate Escort guess, understood Revise and questioned whether the note was recorded or connected to Ready · Kelda. Added Recorded and Private note · Weapons unchanged. This was a screenshot reading, not a comparative genre win.

Run `npm run offline`, then run `node tools/sight-play.mjs`, `node tools/patrol-scope.mjs` and `node tools/lens-anchor.cjs` separately. The first uses normal game orders to approach Fjord with Heavy prepared for Kelda. At 22:30 the player tries empty water, marks the hull, guesses Escort, leaves the lens, revises to Merchant and links Fjord. The test compares the entire restored simulation against the original plus one note. The renderer test places a ship north of the boat and checks clicks on either side of 000°, water, sky, an empty view and a submerged lens. The visibility check samples waves every two game metres along the ray. Grazing a crest remains approximate.

Concurrent software WebGL runs timed out during cold entry. A failure capture showed the exterior hull behind the reticle before the first lens frame. The chart now installs the lens before submitting that first frame. Cold start time and sustained native performance still need hardware testing.

Both muted runs passed at 1440×900 with 120% text and 1920×1080 with 100% text. The two saves were byte-identical. A second independent reader distinguished the recorded bearing, revised tentative label and chart link, correctly left the true identity uncertain and retained Kelda as the weapon order. Human review remains open.

[Station regression record](evidence/lens-notebook/returns.json) · 40 paused returns across the two sizes, split evenly between chart and pinned exterior. Mid-travel Continue and dive recovery passed on both.

## Where does Home take me after launch?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#73](https://github.com/bpuryear/abyss-hunters/issues/73) · [Before](evidence/lens-return/before.jpg) · [Launch](evidence/lens-return/1440-launch.jpg) · [Following](evidence/lens-return/1440-follow.jpg) · [Impact](evidence/lens-return/1440-impact.jpg) · [Returned](evidence/lens-return/1440-expired.jpg) · [Inspecting traffic](evidence/lens-return/1440-neutral.jpg)

At c14fd27d the track strip intercepted four lens controls. [Hit tests](evidence/lens-return/before.json) found the report countdown over Pan right and Zoom out, and the tracking button over Zoom in and Leave lens. Following a shot also lost the route back to the lens. The strip now sits below the optics. A launch leaves the captain looking through the glass. Track weapon or W follows the shot. Return to lens or Home restores the original optics while the mast is available. The lens keeps its original exit station. Choosing a different camera or diving clears that return. No view command enters the patrol journal.

Three distinct checks use the muted offline build in Chromium at 1440×900 with 120% text and 1920×1080 with 100% text. Run `npm run offline`, then each command separately.

- [Launch](evidence/lens-return/launch.json) · `node tools/lens-launch.mjs`. At 00:40 launch Heavy against Kelda, test all six button centers, follow twice, return by pointer and keyboard, leave the lens and save. Continue checks one fire command, five remaining torpedoes and the spent Heavy upgrade.
- [Impact](evidence/lens-return/impact.json) · `node tools/lens-launch.mjs --impact`. Resume at 01:15. A pending chase initially overrode explicit lens entry. The corrected run enters the lens, follows, visits Photo, returns through neutral inspection and rejoins the chase. Observe impact at 01:16, automatic return at 01:22 and Escape to chart. The report can precede the visible descent of the hull.
- [VLS review](evidence/lens-return/vls.json) · `node tools/lens-restrictions.mjs`. A neutral inspection previously suggested reselecting Kelda would enable launch. The revised lens states that VLS is review only. Inspect Traffic, reselect Kelda, stand down and prepare Single. Replay checks six torpedoes, unspent VLS and no launch.

An independent reader understood that Sable retained the helm, Home led back to the lens and reselecting Kelda would review the same order. They could not predict whether zoom would persist, where to launch the VLS or what the report would say. This was a screenshot review. Human comprehension, performance on M2 and other hulls remain open.

## Can I leave the lens with Weapons open?

[#73](https://github.com/bpuryear/abyss-hunters/issues/73) · [Loaded](evidence/lens-keys/1440-loaded.jpg) · [Inspecting traffic](evidence/lens-keys/1920-neutral.jpg) · [Back on the chart](evidence/lens-keys/1920-chart-return.jpg) · [Home destination](evidence/lens-keys/1440-follow.jpg)

At a3c65a39 the visible Leave lens key [failed](evidence/lens-keys/before.json) while Weapons and Contacts were open. The keyboard handler now accepts that station switch during order review. Escape and arrow keys still belong to the panel. Weapon status shows the captain’s binding and where to launch. A spent round, a submarine contact and a report with too little time keep their specific explanations.

Use `npm run offline`, then run each check separately in muted Chromium with software WebGL.

- [Review](evidence/lens-keys/vls.json) · `node tools/lens-restrictions.mjs`. Start paused at 00:40 with Kelda selected. Press F at 1440×900 and 120% text, or the remapped X at 1920×1080 and 100%. Hold through a repeat, verify one exit with Weapons open and launch still requiring a separate action, then reenter. Inspect traffic, reselect Kelda and stand down. The VLS round remains available. A new Single order starts its own preparation. The replay contains no fire command.
- [Home](evidence/lens-keys/track.json) · `node tools/lens-launch.mjs`. Follow the shot from 041° and 2×. Check the displayed return zoom and compare the restored view with the original by pointer and keyboard.
- [Impact](evidence/lens-keys/impact.json) · `node tools/lens-launch.mjs --impact`. Verify the return label after a Photo visit and the same optics after the impact camera ends.

The first independent reader found a disabled control that sounded actionable. It now says VLS · Review only. A second reader located the separate Weapons action and predicted the 2× return. They understood that Stand down retained the round but were unsure about loaded status. It cancels preparation, so another order needs fresh preparation. These were screenshot readings. Human play and native M2 tests remain open.

## When does Tern reach Petrel?

On 18 June 1984, seed 7, the [06:09 dispatch](evidence/escort-station/7-transfer-laptop.jpg) means Tern is leaving port. At [07:39:31 UTC](evidence/escort-station/7-joined-laptop.jpg) the escort reaches its assigned position alongside Petrel. Sable can receive the second report with current sightings of the pair alone. A missing sighting suppresses the report permanently. On [seed 8](evidence/escort-station/8-retained-laptop.jpg) Kelda still needs Tern when Petrel requests cover. No second escort appears.

On the old route, Petrel repeatedly turned away from shoals while Tern tried to catch up. On new first departures, once Tern comes within 30 m of its moving station, the pair turns toward open water at the original patrol turn rate. This is one authored patrol circuit. A sweep or loss can still break the duty.

[Four-hour comparison](evidence/escort-station/bench.json) · Intercept Kelda, Sable stopped. Error measures distance to the assigned offset from Petrel. Sample every simulated second from 6,000 through 14,400 inclusive.

| Seed 7 journal | Mean | 95th percentile | Worst | Least Tern clearance |
| --- | ---: | ---: | ---: | ---: |
| 114, preserved | 279.39 m | 975.62 m | 1,035.30 m | 22.06 m |
| 115, new | 0.13 m | 0.02 m | 17.94 m | 22.06 m |

All four runs matched after reload at 9,000 seconds. The seed 8 track matched version 114 at every step. Reproduce with `node tools/escort-station.mjs` and `node --test escort-passage.test.js`.

After `npm run offline`, run `node tools/duty-watch.mjs --concurrent` for [dispatch and refusal](evidence/escort-station/concurrent.json), then `node tools/duty-watch.mjs --joined` for [arrival](evidence/escort-station/joined.json). Both replay the preceding second, compare the next departure after a guided finish and check the Watch entry through Save and Continue. The browser runs use muted chart play at 1440×900 with 120% UI and 1920×1080 with 100% UI. [Sunk contact survey](evidence/escort-station/sunk.json) uses `node tools/sunk-survey.mjs`. Its old four-button assertion included the hidden wartime Periscope. The check now names all three visible stations and requires each to be disabled when all reports are current.

An independent Astra reader identified Sable as the controlled boat and distinguished dispatch from arrival by elapsed time. The default Watch covered both ships on the laptop chart. [Move left](evidence/escort-station/7-joined-laptop-left.jpg) exposes them beside Skeld. The reader also questioned why the East exit wait changed while the Kelda objective stayed active. Neither point has had human review. Software WebGL results give no native M2 performance evidence.

## Can I prepare another round after Stand down?

At 03:04 elapsed Sable still has six torpedoes and one VLS round. The diamond marks the magazine choice. Stand down ended the order at 00:40. Kelda’s report has eight seconds left in each case.

| What happened at 02:59 | Through the lens | After leaving |
| --- | --- | --- |
| No update | [Single is available](evidence/weapon-choice/1440-short-lens.jpg). VLS and Heavy need more time. | [VLS remains unavailable](evidence/weapon-choice/1920-short-chart.jpg). Changing view gains nothing. |
| Update requested for Kelda | [Update due in seven seconds](evidence/weapon-choice/1440-update-lens.jpg). Single and Heavy are available. | [VLS can be prepared](evidence/weapon-choice/1920-update-chart.jpg). The player must still give the order. |

The three short-track cases failed on 09a04011. The note now uses the same check as the chosen button, including a timely update for that contact. The eight-second Stand down receipt takes priority. Inspecting another contact hides the update. The simulation and journal format are unchanged. A raw simulation command can still start preparation that will outlast a report. This check covers player controls and preserves historical replay behavior.

### Why keep the selection visible?

The [Cold Waters manual, pp. 9–10](https://store.steampowered.com/manual/541210) separates tube selection, loading and confirmation. [Silent Hunter III, pp. 17–18](https://store.steampowered.com/manual/15210) distinguishes tube selection, readiness indicators and firing. [Xbox Accessibility Guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) discusses consistent cues for restricted actions. Those references informed the retained diamond, inline reason and separate Leave lens control. The timing rules belong to ABYSS.

On the [first pass](evidence/weapon-choice/first.jpg), an uncoached Astra reader identified Sable, distinguished the available choices and saw no launch order. They questioned how Heavy could finish in time, how to renew a short track and whether choosing Single authorized firing. That prompted the visible update countdown in the existing order line. A second fresh Astra reader expected renewal one second before expiry and identified both usable choices. Heavy cost, what a lapse does to preparation and where Kelda is in the lens remained unclear. Human comprehension remains untested.

Run `node --test launch-panel.test.js` for Single at 188, VLS at 184 and Heavy at 180 with and without the update, receipt precedence, Watch history and replay. Run `npm run offline` then `node tools/choice-play.mjs` for the [muted browser cases](evidence/weapon-choice/report.json). Each starts from Continue and checks the lens, chart, return and separate Leave lens control, then compares saved commands. The laptop uses 1440×900 at 120%, F and emulated touch. Desktop uses 1920×1080 at 100%, remapped X and mouse. Software WebGL cannot establish native M2 performance.

## Can I resume at the coastal turn?

Two separate Intercept Kelda patrols, Sable stopped. The first Sonar order comes 96 seconds before each turn, long after the request and any arrival. Neither decision was public at the time. Watch must keep both private.

| First historical reversal after 5,971 s | Petrel turn in 114 | Petrel turn in 115 | Tern in 115 | Guided return |
| --- | ---: | ---: | --- | ---: |
| Seed 7, tick 6,542 | [180°](evidence/turn-continue/7-114-6542-keyboard.jpg) | [0.3°](evidence/turn-continue/7-115-6542-keyboard.jpg) | Alongside Petrel, moved 3.09 m | 6,961 s |
| Seed 8, tick 6,548 | 180° | [180°](evidence/turn-continue/8-115-6548-keyboard.jpg) | Anchored with Kelda, moved 0 m | 7,008 s |

**Open movement defect [#427](https://github.com/bpuryear/abyss-hunters/issues/427).** Unescorted Petrel still reverses from 271.4° to 91.4° in one second. The coastal safeguard restores the previous position. The heading change is present with uninterrupted play and both versions of Continue. This pass adds regression coverage only.

- Run `node tools/turn-pairs.mjs` for the [simulation comparison](evidence/turn-continue/bench.json). The [frozen logs and full-state hashes](../tools/turn-114.json) came from e4c3532c. Both versions start at zero. Save on each side, compare each restored state, finish each branch and compare the next Hunt Petrel departure. Each seed kept one Tern, the same public reports and the same next departure across versions.
- Then run `npm run offline` and `node tools/turn-play.mjs` for [eight muted chart runs](evidence/turn-continue/report.json). Continue one second before the turn, advance one second, save, compare bytes and Continue again. The 1440×900 keyboard runs used 120% UI. The [1920×1080 pointer runs](evidence/turn-continue/8-115-6548-pointer.jpg) used 100% with shortcuts for Watch and Escape. All three Sable helm editors opened and closed. The visible Watch entries matched across versions and sizes, 26 on seed 7 and 22 on seed 8.
- An uncoached Astra reader identified Sable as controlled, Tern as selected, Kelda as the objective and which ship Tern was beside. They declined to infer continuous movement from the two captures. The seed 8 laptop images were byte-identical. Human evaluation and native M2 performance remain open.

## Does Petrel turn smoothly without Tern?

[#427](https://github.com/bpuryear/abyss-hunters/issues/427) · At 109:08 elapsed on seed 8, [journal 115](evidence/solo-patrol/8-115-6548-keyboard.jpg) reverses Petrel from 271.4° to 91.4° in one second. [Journal 116](evidence/solo-patrol/8-116-6548-keyboard.jpg) changes heading from 323.3° to 323.0° on the same tick. The charts show the different positions. The [adjacent simulation samples](evidence/solo-patrol/replay.json) measure the turn.

On longer Kelda sailings, the first patrol now takes an outer circuit at 05:30 elapsed. The route is set at departure. At 09:00 Tern is still committed to Kelda, which docks at 09:34. Petrel continues alone and gets no replacement. The coastal safeguard remains unchanged.

[Four-hour simulation](evidence/solo-patrol/motion.json) · Intercept Kelda with Sable stopped. Count Petrel turns over 1° per second. Minimum clearance is the smallest spare depth at the three simulation probes, rounded down to centimetres.

| Seed | Reversals in 115 | Reversals in 116 | Minimum clearance in 116 |
| --- | ---: | ---: | ---: |
| 8 | 23 | 0 | 0.10 m at second 1 |
| 10 | 23 | 0 | 0.95 m at second 1 |
| 7, shorter route | 9 | 9 | Under 0.01 m at second 606 |

Tern’s entire track matched on every seed. The control on seed 7 deliberately preserves the previous rendezvous and still has nine abrupt turns before Tern joins. The first is at 607 seconds. The new route is specific to the two longer sailings. The minimum clearance at departure merits separate review.

Reproduce with `node tools/solo-check.mjs` and `node tools/escort-station.mjs`. Run `node tools/turn-pairs.mjs`, `npm run offline` and `node tools/turn-play.mjs` for the [Continue comparison](evidence/solo-patrol/report.json). The [frozen 115 checkpoints](../tools/turn-115.json) supplement the original 114 pair. Compare full states and reports, then guide each branch home and compare the next departure. Browser tests use muted software WebGL on the 1440×900 keyboard and [1920×1080 pointer](evidence/solo-patrol/8-116-6548-pointer.jpg) layouts. Human and native M2 tests remain open.

## Can I find Tern while reading Watch?

At 99:31 on Intercept Kelda, Tern joins Petrel. The [previous Watch](evidence/watch-helm/before.jpg) covered both ships. [Laptop](evidence/watch-helm/7-joined-laptop.jpg) and [desktop](evidence/watch-helm/7-joined-chart.jpg) now show the arrival report alongside the selected escort and Sable’s manual helm.

On the wartime chart, compact Watch opens on the side that keeps Sable visible first, then the selected public contact. Ties open right. Only painted contact positions and the chart projection of Sable inform this choice. No private itinerary is read. Opening Watch holds play. Search, moving and expanding preserve the review state. A manual side choice lasts for that opening.

A fresh Astra reader comparing unlabelled laptop captures could locate Tern just north of Petrel off Skeld only with the new placement. They also noticed the tradeoff. The shorter list needs more scrolling and the left panel covers Kelda. [Move right](evidence/watch-helm/7-joined-laptop-moved.jpg) exposes that side again. This comparison covers the selected contact. It does not guarantee visibility of every vessel mentioned in a report.

| Compact Watch overlap | 1440×900 at 120% before | 1920×1080 at 100% before | Both after |
| --- | ---: | ---: | ---: |
| Left over helm | 65.6 px | 6.0 px | 0 px |
| Right over station row | 14.8 px | 0 px | 0 px |

Run `npm run offline` then the following from the repository root.

- `node tools/duty-watch.mjs --joined` checks [initial and moved bounds, expansion, filter and Continue](evidence/watch-helm/final.json). Repeat with `--baseline` and BUILD pointing to the offline file from 704e7d91 to reproduce the [old overlaps](evidence/watch-helm/base.json).
- `node tools/duty-watch.mjs --concurrent` checks [dispatch and refusal](evidence/watch-helm/control.json) with the same helm and journal checks.
- `node tools/watch-bounds.mjs` checks [scroll and focus return](evidence/watch-helm/finalbounds.json) on chart and exterior. The older test expected 11 rows. The current encounter already produced 14 on 704e7d91.
- `node tools/watch-held-clock.mjs` checks [paused, running, next event and quick patrol](evidence/watch-helm/finalclock.json). `node --test watch-position.test.js` checks Sable priority and hidden contacts at double pixel density.

These are software WebGL checks. Human evaluation and native M2 timing remain open.

## How does Tern catch Petrel on the short sailing?

On a new Intercept Kelda departure, seed 7, Petrel turns into the same open-water circuit as the two longer sailings at 05:30 elapsed. Kelda docks at 08:25. Tern still receives the assignment at 09:00 and now [reaches Petrel at 88:12](evidence/patrol-approach/7-joined-laptop.jpg), 07:28:12 UTC. The changed approach cuts 11 minutes 19 seconds from the rendezvous. Existing journals retain their original paths and timing.

| Seed 7 observation | [Previous 116](evidence/patrol-approach/7-116-607-keyboard.jpg) | [New 117](evidence/patrol-approach/7-117-607-keyboard.jpg) |
| --- | ---: | ---: |
| Petrel heading across second 607 | 111.8° → 291.8° | 305.6° → 305.3° |
| Turns over 1° per second in four hours | 9 | 0 |
| Minimum clearance from 05:30 onward | Under 0.01 m | 15.29 m |
| Tern alongside, elapsed | 99:31 | 88:12 |

[Movement](evidence/patrol-approach/motion.json) and [escort position](evidence/patrol-approach/station.json) are simulation measurements with Sable stopped. Tern closes on a moving station at sea. From arrival through four hours Tern stays within 29.31 m of its assigned offset. Seeds 8 and 10 retain their 116 tracks, with no transfer. The new circuit is authored. Opening clearance remains tight, as little as 0.10 m across these three patrols.

Reproduce with `node tools/solo-check.mjs`, `node tools/escort-station.mjs` and `node --test escort-passage.test.js`. The tests include a 116 journal saved one second before the observed arrival. Later observations never disclose a missed transfer or arrival.

Run `npm run offline` and then the following checks.

- `node tools/turn-pairs.mjs --early` then `node tools/turn-play.mjs --early` for the [first reversals](evidence/patrol-approach/early.json) and [browser restores](evidence/patrol-approach/early-play.json).
- Repeat both commands without `--early` for the [later coastal turns](evidence/patrol-approach/late.json) and [browser restores](evidence/patrol-approach/late-play.json). Compare reports, saved commands and next departures at the same simulation second.
- `node tools/duty-watch.mjs --joined` for [Watch at the rendezvous](evidence/patrol-approach/arrival.json). A fresh Astra reader identified Sable, selected Tern and the observed arrival. They found the enlarged symbols crowded on the laptop chart. [Desktop view](evidence/patrol-approach/7-joined-chart.jpg). Human and native M2 performance review remain open.

## Why can’t Sable patch the helm?

The same approach to readiness that separates a selected round from permission to fire applies to damage control. Continue, the crew prompt and Systems now give the same reason when a patch would leave the pumps off too long. The kit stays aboard if the captain skips the breach or lets the window expire. A disabled patch no longer promises to restore normal turns.

In the seed 1 manual patrol, order 220 m at second 520. Compare the [available patch at 12:21](evidence/blocked-patch/120-741-crew.jpg) with the [blocked patch at 12:37](evidence/blocked-patch/120-757-crew.jpg) and [Systems at 150%](evidence/blocked-patch/150-757-systems.jpg). These are separate Helm incidents on the same orders. Both windows begin at 18 seconds. An available patch does not guarantee survival.

An uncoached Astra reader of the first blocked draft identified Sable, the pressure warning, the 30 seconds without pumps and the kit cost. They questioned whether pausing froze the 18 seconds. Systems now says how long remains after resuming. The reader also asked how to ascend and what would enable the repair. No human retest or native M2 timing.

Run `npm run offline` then `node tools/blocked-patch.mjs`. [Six offline browser runs](evidence/blocked-patch/report.json) used keyboard at 1440×900 with 120% text and 1920×1080 with 100%, and pointer for Continue and Skip at 1920×1080 with 150%. D opens Systems and Escape returns to the same paused prompt. Run `node --test patch-water.test.js` for the unattended 18-second timeout and the separate wartime Continue comparison. The latter raises the water level on a replayed Drive incident to exercise the blocked branch. It is a constructed test.

## Is Sable safe when the pumps catch up?

At 04:11 on seed 7, the pumps hold water steady at 75%. [Previously](evidence/critical-water/before.jpg) the compact alert said “Leak contained” and dropped its warning symbol. [The same patrol](evidence/critical-water/holding-pointer-exterior.jpg) now shows the critical level, trend and speed restriction. At 09:01 on a separate [recovery run](evidence/critical-water/falling-keys-chart.jpg), water is falling through 73%. Both runs use Intercept Kelda, with different times for the ascent and pump orders. Neither needs edited damage or a scripted hit.

Systems supplies the severity through the shared water reading. In the second run, ask for a Sonar report at 09:01. The warning stays critical at 70% with two seconds to the report, then clears its critical emphasis at 69%. Sonar reports once at 09:13. At 12:41 the water is gone and the active pump still limits speed. Continue reproduces the readings on either side of 70%. The exact 419 and 420 unit comparison is constructed.

An independent Astra reader recognized both trends in the first draft and questioned whether “Pump max 4 kn” referred to boat speed. The revised warning says “Pumps limit speed to 4 kn.” The same reader was unsure how to set course and speed. This comparison covers alert comprehension, with human testing and native M2 timing still open.

Run `node --test patrol-task.test.js` for the timed recovery and `npm run offline` followed by `node tools/critical-water.mjs` for chart and exterior. For the [baseline](evidence/critical-water/before.json), set BUILD to the offline HTML built at 27ecf2b3 and pass `--baseline`. The [current run](evidence/critical-water/after.json) checks the same saved captains with mouse at 1440×900 and 120% text and keyboard at 1920×1080 and 100%. Both are muted software WebGL runs.

## How do I steer Sable?

A reader could identify Sable during the critical water comparison but couldn’t see how to steer. The instruments now invite the player to **Select a dial** beside Sable’s name. The cue disappears during editing. The whole dial opens the existing controls. Heading and depth take confirmation. Selecting a speed issues an order immediately. Screen reader descriptions distinguish those actions and explain repair and trim locks.

[Exterior at 120%](evidence/dial-cue/120-exterior.jpg) · [Chart at 150%](evidence/dial-cue/150-chart.jpg) · [Crew heading obscured in the first draft](evidence/dial-cue/overlap.jpg)

A fresh Astra reader spotted a second problem in the first draft. The periscope controls covered the cause of the damage with one second left to decide. In the exterior view with the desk closed the crew prompt now clears the periscope controls by 9 CSS pixels in the three tested layouts. A second reader identified the depth charge hit on Sable, the actual 5 knots against 9 ordered, the cost of patching and which instruments to click. They still wondered how to enter a value and whether pause freezes the patch window. These are image readings. Human play, spoken output and M2 performance remain unverified.

After `npm run offline` run the following browser checks.

- `node tools/dial-cue.mjs` restores [Reid at 02:23](evidence/patch-water/before.json). [Six views](evidence/dial-cue/report.json) cover 1440×900 at 120% and 1920×1080 at 100% and 150%. Opening and cancelling each dial leaves the patch countdown, clock, orders and save unchanged. Center still receives pointer input. At 150% only 4.36 CSS pixels separate the cue from Center.
- `node tools/observing-helm.mjs` follows Tern while [Sable turns](evidence/dial-cue/tern.json). Escape from Contacts returns focus to the Contacts button. Space there correctly reopens Contacts, which left an older test waiting at 00:00 on both builds. The test now uses the clock control to resume and keeps the same expected journal.
- `node tools/admiralty-helm.mjs` exercises [orders and reload](evidence/dial-cue/orders.json). `node tools/helm-locks.mjs` checks [locked and limited speed](evidence/dial-cue/locks.json).

## Does pausing stop the patch countdown?

Yes. On Reid’s [saved patrol](evidence/patch-water/before.json) at 02:23, Sable’s drive has a one-second decision window left. Compare the [paused prompt](evidence/patch-clock/chart-pointer-arrival.jpg) with [the same instant after resuming](evidence/patch-clock/chart-pointer-running.jpg). The decision timer follows the patrol clock. The crew can accept an order while paused. Repairs still take 30 seconds of patrol time.

A fresh Astra reader distinguished the two clocks and correctly predicted that waiting would keep the kit. They wondered whether viewing the helicopter would use the last second. With the clock paused, [looking up at the helicopter](evidence/patch-clock/exterior-keys-overhead.jpg) and returning Home leave the second intact. Camera selection does not itself pause a running clock.

The first comparison exposed a regression in the periscope layout. When the camera left Sable, the periscope controls disappeared and both crew buttons jumped upward by 32 CSS pixels at 100% and 26 at 150%. The exterior now reserves that row across subjects while the desk is closed. The decision heading also reserves two lines for the paused message.

Rebuild with `npm run offline`. Run the checks below with distinct OUT directories.

- `node tools/flight-watch.mjs --timeout` checks [no action at 02:24](evidence/patch-clock/timeout.json).
- `node tools/flight-watch.mjs --skip --large` checks [skipping at 02:23](evidence/patch-clock/skip.json).
- `node tools/blocked-patch.mjs` compares [an available repair with a flood-risk block](evidence/patch-clock/blocked.json).

The flight checks advance the browser clock by two seconds while the patrol is paused, then toggle the clock without advancing a tick. They compare both buttons’ bounds, focus after expiry or Skip, Sonar delivery, the saved journal, kit count and Watch history through the helicopter’s departure. These are automated Chromium checks. Human play and native M2 timing remain open.

## Can I choose the contact first?

Reid, Intercept Kelda, seed 7. Request Sonar at departure. Select Kelda at 00:12 without first choosing a round. At 03:08, the report has four seconds left. [Previously](evidence/contact-first/before.jpg) the drawer described Heavy’s damage with every choice disabled. The same four seconds can produce two different decisions.

| At 03:08 | What Sable can do |
| --- | --- |
| [No renewal](evidence/contact-first/1440-short-lens.jpg) | No preparation fits. Leaving the lens gains nothing. After expiry, request a report in Contacts. A survey may find another ship. |
| [Update requested at 02:59](evidence/contact-first/1440-update-lens.jpg) | The crew reports in three seconds. Single and Heavy are available now. [VLS requires leaving the lens](evidence/contact-first/1920-update-chart.jpg). |

The drawer uses the same timing and stock checks as the buttons. A busy watch shows the remaining wait. For Petrel with VLS chosen, Single remains available with five seconds left. At four seconds Weapons stops suggesting another round. No change to simulation commands or historical journal rules.

Two independent Astra readers saw one lens image each. The first expected to wait and request a fresh report. The second expected renewal and identified both available torpedo choices. Both questioned how aiming the lens relates to tracking. Human comprehension and M2 timing remain unverified.

### Check the launch display

As in [the original weapons handoff](CAMERA_COMBAT.md), the Weapons button drops its order label at launch. The chart takes over with [the torpedo](evidence/contact-first/1440-heavy-chart.jpg) or [VLS](evidence/contact-first/1920-vls-chart.jpg), the target, time to report and Track weapon. Checking hidden button text alone missed what a player could see. The browser now checks that the visible title, timer and tracking control receive pointer hits after closing the drawer.

Run `npm run offline` and use separate OUT directories.

- `node tools/contact-first.mjs` compares [four saved-patrol runs](evidence/contact-first/report.json) with [the control](evidence/contact-first/before.json) built at 6deea7dc using BUILD and `--baseline`. Tap at 1440×900 and 120% text or use the remapped keyboard at 1920×1080 and 100%. Both views preserve six torpedoes, the VLS round and the original commands.
- `node tools/launch-call.mjs` compares [six launches and two stand-downs](evidence/contact-first/launch.json) at 120% and 150%.
- `node tools/incoming-overlap.mjs --switches` follows [two outgoing torpedoes on separate branches](evidence/contact-first/overlap.json) through incoming evasion or damage, Home, save and [impact at 03:03](evidence/contact-first/continue-impact.jpg). The prior test incorrectly expected the helicopter camera to vanish during the patch decision. Both branches now verify access and retain their [earlier save hashes](evidence/sable-outgoing/laptop.json).

## Can I look away and still patch?

[Pause before inspecting](evidence/inspection/chart-pointer-running.jpg) to keep the last second. With [the clock paused](evidence/inspection/chart-pointer-arrival.jpg), View helicopter leaves Sable’s repair decision available. Home returns the camera to Sable. Let time run and the decision expires at 02:24 even while you watch the helicopter.

Four independent Astra readers each saw one unlabeled chart capture and explained how they would inspect for three seconds before deciding. Both original readers questioned whether the view worked while paused or would restart the clock. Both preview readers expected to keep the choice while paused. The running preview reader expected a live View to work and cost the last second. The paused preview reader was unsure about that other state. All four guessed Home on follow-up, with limited confidence. These are qualitative readings of the wording before the chart alignment change. They do not establish human performance or an improvement in discovering Home.

[Nielsen’s visibility heuristic](https://www.nngroup.com/articles/ten-usability-heuristics/#toc-1-visibility-of-system-status-1) supports showing current state at the decision. [Cold Waters Operations Manual](https://store.steampowered.com/manual/541210), pp. 6, 19 and 51, separates player and aircraft cameras, time compression and menu pause. The clock behavior here comes from playing Reid’s patrol.

Two more readers saw the running desktop chart at 150%. Both chose pause first. The [original](evidence/inspection/old-running.jpg) reader questioned whether View worked while paused. The [revised](evidence/inspection/desktop-running.jpg) reader expected to inspect safely but questioned whether Patch could be ordered during pause. No reader reported that View required pausing.

Rebuild with `npm run offline`. Run `node tools/flight-watch.mjs --timeout --inspect` with a separate OUT directory per run. Add `--large` for desktop. For the original, add `--baseline` and set BUILD to the offline HTML built at d898138a. The harness loads Reid’s save, uses pointer from chart or keyboard from exterior and waits three simulated browser seconds with or without switching views. Running branches resume 700 ms before inspection. Compare [laptop before](evidence/inspection/laptop-before.json) and [after](evidence/inspection/laptop.json), [desktop before](evidence/inspection/desktop-before.json) and [after](evidence/inspection/desktop.json). The [blocked repair check](evidence/inspection/blocked.json) uses `node tools/blocked-patch.mjs` separately with no helicopter.

Across 16 original and 16 revised runs, chart-to-helicopter movement of Patch and Skip fell from 32 CSS pixels at 1440×900/120% and 26 at 1920×1080/150% to zero. The chart now starts those buttons at the exterior height. Already-open exterior controls stayed fixed. Paused returns kept 02:23, running returns reached 02:26. Each pair matched on saved journal hash, two remaining kits, Watch entries and helm orders. Focus went to Return to Sable and back to Camera. These are muted Chromium checks on the offline build.

## Does turning the lens change the crew’s track?

No. At 03:08, Sable heads 036°. Turn the lens to 096° and Weapons still shows Kelda with four seconds left. With [an update underway](evidence/lens-subject/1440-update-pan-lens.jpg) a fresh report arrives in three seconds. With [no update](evidence/lens-subject/1440-short-pan-lens.jpg) the report expires at 03:12. Requesting another report then brings Kelda back at 03:24 without selecting her again.

Four independent Astra readers each saw one unnamed, panned capture. They were told they had panned right and asked about the crew’s subject, what happens to the report and what changed. Both readers at each size distinguished Sable’s heading from lens bearing and identified the selected ship. Both renewal readers expected the update before expiry. The other two expected expiry and a new request. None claimed a visual identification. The question directed attention to the report, so this does not establish unaided discovery. Kept the current labels per #1. Compare desktop [pending](evidence/lens-subject/1920-update-pan-lens.jpg) and [expiring](evidence/lens-subject/1920-short-pan-lens.jpg).

[Cold Waters, pp. 21–22](https://store.steampowered.com/manual/541210) separates contact selection from camera movement. [Silent Hunter IV, pp. 62–63](https://store.steampowered.com/manual/15200) separates looking and locking, with a separate Send Data action in Expert mode. In ABYSS, panning clears a pending optical pick. Only Mark commits a notebook entry. The crew’s timed report belongs to its assigned contact.

Run `npm run offline` then `OUT=results/pan node tools/contact-first.mjs --pan`. The [eight muted runs](evidence/lens-subject/report.json) pair each pan with untouched optics. Mouse at 1440×900/120% also checks a click on empty water. Keyboard at 1920×1080/150% uses arrows and X to leave and reenter. Compare the [untouched lens](evidence/lens-subject/1920-update-still-lens.jpg), [reentry](evidence/lens-subject/1920-update-pan-reentered.jpg) and [chart after Continue](evidence/lens-subject/1920-update-pan-continued.jpg). The simulation stays paused. The expiry and reacquisition checks in `launch-panel.test.js` advance it separately.

Each panned save matched the untouched save byte for byte, including the input log, inventory and empty notebook. The original [four contact-first checks](evidence/lens-subject/control.json) also passed. The reader captures came from the first pass on the same build. The final pass checks the exact bearing and text scale. A separate review noted that a stale selected ID injected by hand could still name a hidden vessel in Weapons. Normal survey expiry deletes the disclosure and clears selection together. Neither panning nor Continue reproduced that inconsistent state.

## Can I order Patch while paused?

Yes. A single order at 02:23 spends one kit immediately. The 30 seconds start counting down when you resume. The boat slows automatically to the repair cap. Leave the 9 kn order alone if you want it back after repairs.

The [old chart](evidence/paused-order/old-chart.jpg) led with the helicopter even after Sable’s crew accepted the order. The [revised chart](evidence/paused-order/chart.jpg) and [helicopter view](evidence/paused-order/observer.jpg) put the drive patch first, including the clock state, speed restriction, pumps and retained order. The helicopter’s intent stays unknown. Once Fleet announces the hunt [at 02:24](evidence/paused-order/resumed.jpg), that decision leads and the patch shows 29 seconds remaining.

Three Astra readers of the decision screen would order Patch before resuming. In a separate comparison, four fresh readers each saw one unlabeled post-order image. Both original readers wanted to lower the speed order manually. Both revised readers understood that Sable keeps the order and applies the cap automatically. Both wondered if the pumps restart. One wondered if the repair timer waits for speed to drop. These are screenshot predictions, not human playtests.

Run `npm run offline` and `OUT=results/order-final node tools/paused-order.mjs`. For the [original](evidence/paused-order/before.json), set BUILD to the offline HTML from dd87ca0e and add `--baseline`. The [four revised runs](evidence/paused-order/report.json) use muted 1440×900/120% pointer or 1920×1080/150% keyboard, from Sable or the helicopter. Each holds three browser seconds before and after issuing Patch, then saves, reloads, continues and advances one patrol second. Compare the [original helicopter panel](evidence/paused-order/old-observer.jpg) and [restored chart](evidence/paused-order/continued.jpg).

## Do the pumps restart after a patch?

No. When Reid’s crew seals the last leak at 02:53, Sable still has 7% water aboard. The boat drains automatically. The helm still has a 9 kn order. In this patrol speed rises from 4 kn to 9 kn by 03:03 and the boat is dry at 03:05. These times come from the simulated patrol without further hits.

Two independent Astra readers of the original [chart](evidence/drive-recovery/before-chart-pointer-sable.jpg) and [helicopter view](evidence/drive-recovery/before-exterior-keys-flight.jpg) predicted drainage but could not determine pump status. Two fresh readers of the revised [chart](evidence/drive-recovery/after-chart-pointer-sable.jpg) and [helicopter view](evidence/drive-recovery/after-exterior-keys-flight.jpg) identified automatic drainage with pumps off. They still questioned the recovery time. All four saw one image each and were asked about pump status. This does not measure unaided discovery or human play.

The six-second message sits below the existing hunt controls. It reflects the current boat and clears on a new hit. A partial repair or a second leak cannot trigger it. Compare [Continue](evidence/drive-recovery/continued.jpg), [02:55](evidence/drive-recovery/falling.jpg) and [02:59](evidence/drive-recovery/expired.jpg).

Run `npm run offline` and `OUT=results/drain-after node tools/paused-order.mjs --recovery`. To reproduce the [control](evidence/drive-recovery/before.json), use BUILD pointing to the offline HTML at 7c3c60d4, a different OUT and `--baseline`. The [revised runs](evidence/drive-recovery/after.json) used muted pointer at 1440×900/120% on the chart and keyboard at 1920×1080/150% viewing the helicopter. All four matched on save hash, Watch and action positions. The browser checked speed, order and drainage status. Replay supplied numeric water levels. Run `node --test patch-water.test.js` for the dry tick and constructed exceptions.

## Can I hear the warning when a tube is ready?

On seed 7, Hunt Petrel, start preparing a second Single at 02:06. Four seconds later Sonar confirms an incoming torpedo just as the tube becomes ready. The [original Web Audio trace](evidence/threat-captions/tones-before.json) shows the two ready notes replacing the three warning notes. The [revised trace](evidence/threat-captions/tones.json) contains both, once each. A control with no tube ready still schedules one warning. Compare [captions on](evidence/threat-captions/ready-on.jpg) and [off](evidence/threat-captions/ready-off.jpg). The caption clears after three seconds even while paused. Evade remains available.

The existing Crew captions setting now covers [splash](evidence/threat-captions/chart-pointer-splash-splash.jpg), [near miss](evidence/threat-captions/exterior-keys-withdraw-outcome.jpg) and [hit](evidence/threat-captions/chart-pointer-continue-outcome.jpg). The captions use the time of the public event. Continue, changing camera and inspecting an unconfirmed contact cannot trigger them.

Two fresh Astra readers saw one muted capture each. Both distinguished the incoming [pass](evidence/threat-captions/evade-outcome.jpg) or [impact](evidence/threat-captions/continue-outcome.jpg) from the outgoing torpedo bound for Petrel. The pass reader could not identify the visible torpedo near Sable’s stern with confidence. This remains a visual concern. No human listening test or native speaker mix assessment was performed.

Run `npm run offline` and set a distinct OUT directory for each command. For the controls, add `--control` and set BUILD to the offline HTML at b5b0f58e.

- `node tools/threat-tones.mjs` records selected Web Audio scheduling calls under mute for three cases.
- `node tools/escort-choice.mjs --captions` compares [six original](evidence/threat-captions/escort-before.json) and [six revised](evidence/threat-captions/escort.json) cases using chart pointer at 1440×900/120% and exterior keyboard at 1920×1080/150%.
- `node tools/incoming-overlap.mjs --captions` compares [two original](evidence/threat-captions/incoming-before.json) and [two revised](evidence/threat-captions/incoming.json) branches through the outgoing report at 03:03. All eight paired encounter saves matched byte for byte.

## Which torpedo passed Sable?

#397 · #22 · #385 · #102. At 02:34 the [original exterior](evidence/passing-round/before.jpg) still showed a torpedo under the stern just as its identity vanished. Sable’s own torpedo had 29 seconds left to run. While both are visible in the HUD, the label on the passing weapon now changes from [Incoming](evidence/passing-round/evade-home.jpg) to [Missed Sable](evidence/passing-round/evade-outcome.jpg) with the crew report. The muted label follows the body, respects hull occlusion and returns with [Home after Continue](evidence/passing-round/evade-restored.jpg). It disappears [by 02:40](evidence/passing-round/evade-passed.jpg). A [hit](evidence/passing-round/continue-outcome.jpg) leaves only a wake and no miss label.

One uncoached Astra reader inferred a miss from the original but called the object unlabeled. Two fresh readers each saw one revised capture, [laptop](evidence/passing-round/evade-outcome.jpg) or [desktop](evidence/passing-round/desktop.jpg). Both identified the passing weapon, saw no immediate danger and predicted W would follow the outgoing shot toward Petrel. All three were unsure whether the missed weapon might turn back. These single-frame readings cannot establish how quickly players notice it in motion or a human preference.

[Cold Waters, pp. 20 and 41](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) distinguishes the torpedo camera from an incoming warning. [Silent Hunter III, pp. 18 and 28](https://store.steampowered.com/manual/15210/) ties the chronometer to a launched torpedo and lets the captain cycle cameras. Following [Xbox guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103), the state change uses words as well as color. The crew report remains available away from the body. In incomingTick a miss ends this particular attack. Roadmap can test whether readers need that finality spelled out without suggesting an all-clear.

Run `npm run offline`, then `node tools/incoming-overlap.mjs --switches` with separate OUT directories. Use `--captions` for [1440×900 at 120%](evidence/passing-round/laptop.json) and `--desktop` for [1920×1080 at 150%](evidence/passing-round/desktop.json). Add `--pointer` for [laptop](evidence/passing-round/mouse.json) and [desktop](evidence/passing-round/pointer.json) clicks on buttons with camera shortcuts retained. For the [original](evidence/passing-round/control.json), set BUILD to the offline HTML from cb81ef19 and use `--switches --captions --pass-control`. Use this harness version for all runs.

The fixture starts at 02:27. Fire at Petrel, follow with W, return Home and either Evade or hold course. Compare W, Home, Photo and Escape during the warning and after a miss. Check Continue at 02:34, then rejoin the shot at 03:02 before its report at 03:03. The tests use a controlled clock and muted Chromium with software rendering on High. Native M2 performance and human play remain open.

All 2,125 tests passed with `node --test --test-concurrency=2`. Two original and eight revised browser paths passed. For each choice the saved journal SHA-256, incoming-88 and order-147 matched across all five runs. No tested label overlapped the checked controls.

## Can that torpedo turn back?

#397 · #22 · #385 · #102. This fictional encounter resolves the incoming weapon once. After a confirmed miss the crew now reports “Torpedo missed Sable · No second pass” for the rest of the launch hold. The same text appears on [Continue](evidence/second-pass/continue.jpg). The earlier warning, unconfirmed contact ending, damage branch, weapons and clock are unchanged. The short report loses the explicit damage statement. Watch retains “Sonar · Incoming torpedo passed Sable. No new damage.”

Four fresh Astra readers each saw one muted exterior frame at 02:34. We asked what happened to the boat, what risks remain from this weapon or elsewhere and what the player can do next. Both [original laptop](evidence/passing-round/evade-outcome.jpg) and [original desktop](evidence/passing-round/desktop.jpg) readers were unsure whether the weapon could turn back. Both [revised laptop](evidence/second-pass/laptop.jpg) and [revised desktop](evidence/second-pass/desktop.jpg) readers said this round would not return and other threats were possible. All four distinguished the 40-second launch hold from tracking the shot at Petrel. A fifth reader saw only the [loaded tube on the chart](evidence/second-pass/loaded.jpg), identified the 21-second hold and saw no damage warning but could not confirm hull condition. These are model readings from paused frames. Human recognition under time pressure is untested.

Run `npm run build` and `npm run offline`. Set a separate OUT directory per command. Use BUILD to point to the offline file from 4ffd6f97 for controls.

- `node tools/launch-hold.mjs` compares [eight original](evidence/second-pass/before.json) and [eight revised](evidence/second-pass/chart.json) chart paths. The only differing fields were crew samples and Continue hints after a miss. Both post-hold launch journals matched their controls.
- `node tools/incoming-overlap.mjs --switches --captions` for [laptop keyboard](evidence/second-pass/laptop.json) and `node tools/incoming-overlap.mjs --switches --desktop --pointer` for [desktop clicks and camera shortcuts](evidence/second-pass/desktop.json). Compare with the [original laptop](evidence/passing-round/laptop.json) and [desktop](evidence/passing-round/pointer.json). Both resolutions use muted Chromium at 1440×900/120% or 1920×1080/150%.

All four revised exterior paths reached 03:03 with unchanged saved journal hashes and weapon records. Both damage paths matched their original run data exactly. 61 focused tests passed with `node --test *incoming*.test.js *weapon*.test.js crew-handoff.test.js launch-panel.test.js`.

## Can Space cost me the evade window?

#397 · #385 · #102 · #395. Load the Hunt Petrel save at 02:27 with seven seconds left to evade. Focus the patrol menu or Time. On ee7d9eec, Space [resumed play](evidence/patrol-clock-focus/before.jpg) in all eight trials while Enter opened the intended control. We froze browser time and immediately paused again in those trials. This measures unwanted resumes, not hits.

The patrol clock now follows the [Contacts keyboard convention](CAMERA_COMBAT.md#reopening-contacts-without-resuming-combat). Space and Enter open [Time](evidence/patrol-clock-focus/time.jpg) or the [patrol menu](evidence/patrol-clock-focus/menu.jpg). Escape returns to the opener. Choosing a speed moves focus to Pause so Space still controls the clock after selection and a Watch round trip. The chart keeps its pause shortcut.

Run `npm run build`, `npm run offline` and `OUT=results/clock-test node tools/escort-timer-keys.mjs`. For the [control](evidence/patrol-clock-focus/before.json) set BUILD to the ee7d9eec offline file and add `--baseline` with a different OUT. [Revised runs](evidence/patrol-clock-focus/after.json) use the same incoming-watch/close.json, controlled clock, muted Chromium, reduced motion and chart and exterior cameras at 1440×900/120% and 1920×1080/150%. The harness focuses each control directly, sends a repeated keydown and releases it. This does not assess keyboard discoverability or human response time.

All 16 revised opening trials preserved pause, camera, helm and journal. No unintended resume occurred. All four speed checks per build used pointer or keyboard selection, K, Escape and Space. One running second at 2× advanced to 02:29 with five seconds left to evade. 37 focused tests passed with `node --test *clock*.test.js *incoming*.test.js crew-handoff.test.js *input*.test.js`.

## Can I reopen Watch during a warning?

#397 · #385 · #102 · #395. At 02:27, open Watch with Enter, review 02:26, close with Escape and press Space on the returned focus. On b495e6d8 this [resumed a paused patrol](evidence/watch-activation/before.jpg) in four trials and paused a running patrol in four others. The controlled clock was held during the mistaken toggle and the harness immediately restored the original state.

Giving the focused Watch button native Space activation reopened the log at the current patrol time in all eight revised trials across [chart](evidence/watch-activation/chart.jpg) and [exterior](evidence/watch-activation/sea.jpg). Closing it restored focus to Watch and preserved pause or 2×, helm orders, view and the seven seconds to evade. Each run then committed one Evade at 02:27 and reloaded the 45-second hold. The four save hashes matched. The [timer checks](evidence/watch-activation/timer.json) separately confirmed Space on the chart still toggles pause and K from Pause still returns to Pause.

Run `npm run build` and `npm run offline`. Set a separate OUT for each run of `node tools/escort-timer-keys.mjs`. Use `--watch --baseline` with BUILD set to the b495e6d8 HTML for the [original](evidence/watch-activation/before.json), `--watch` for the [revision](evidence/watch-activation/after.json) and no flags for the timer controls. Muted Chromium at 1440×900/120% and 1920×1080/150%. 105 tests passed with `node --test *watch*.test.js *incoming*.test.js crew-handoff.test.js`. These scripted trials assess activation and return focus. Human reaction time and keyboard discovery remain open.

## Can I see the deadline while reading Watch?

#397 · #385 · #102 · #389. At 02:27 during Hunt Petrel, [Watch hid the incoming warning](evidence/watch-decision/before-1440-close-sea.jpg). At 02:34 it also [hid the drive repair choice](evidence/watch-decision/before-1440-continue-after-sea.jpg). Compact Watch now checks the visible crew decision when it opens. The placement order is Sable’s chart mark, then the pending crew choice, then the selected contact. Ties still open right. Moving or expanding the log can deliberately cover a choice. Watch holds the clock and the crew controls remain unavailable until it closes.

| Opening check | Original | Final |
| --- | --- | --- |
| Crew covered in exterior | 4 of 4 | 0 of 4 |
| Crew covered on chart | 0 of 4 | 0 of 4 |
| Helm covered | 0 of 8 | 0 of 8 |

Seven independent Astra readers each saw one muted, paused frame and were asked for the decision, available time and next action. The original exterior reader saw no deadline. The [original chart](evidence/watch-decision/before-1920-close-chart.jpg) reader wanted to click Evade through Watch. With the [first change](evidence/watch-decision/first-1440-close-sea.jpg), all three readers knew to close Watch, but questioned whether they could respond while paused. The [final Evade](evidence/watch-decision/after-1440-close-sea.jpg) and [Patch](evidence/watch-decision/after-1440-continue-after-sea.jpg) readers correctly gave seven and eighteen seconds and would respond before resuming. The Evade reader still wondered which control would become clickable. These are frame interpretations, not human performance data.

Run `npm run build` and `npm run offline`. Use separate OUT directories for each run.

- `node tools/watch-decision.mjs` checks [eight openings](evidence/watch-decision/after.json), review, side change, expansion, compact return, description, focus, clock and journal. Compare the [control](evidence/watch-decision/before.json) with BUILD pointing at the c0de3f5d offline file and `--baseline`. The [intermediate result](evidence/watch-decision/first.json) predates the paused wording. Muted Chromium at 1440×900/120% and [1920×1080/150%](evidence/watch-decision/desktop.jpg).
- `node tools/escort-timer-keys.mjs --watch --decision` checks [eight paused and 2× returns](evidence/watch-decision/return.json) and two Evade saves through Continue. Both hashes match the earlier Watch activation runs. Only paused callers see “while paused”.
- `node --test *watch*.test.js *incoming*.test.js crew-handoff.test.js` passed 106 tests. The browser comparison covers Evade and Patch. The shared placement rule also applies to Break off, which still needs its own live comparison. Screen reader speech was not tested.

## Does Watch leave Break off available?

#397 · #60 · #385 · #102. At 02:24 on Reid’s patrol, Fleet reports a helicopter hunting submarines. The captain can end attacks for the rest of the patrol. Breaking off does not stop the hunt. On f37ab403, compact Watch kept the decision and helm visible in four of four [chart](evidence/watch-hunt/1440-hunt-chart.jpg) and [exterior](evidence/watch-hunt/1920-hunt-sea.jpg) checks. [Moving Watch right](evidence/watch-hunt/1920-hunt-sea-moved.jpg) covered the crew by choice. Compact restored that side after expansion. Escape returned focus and the same decision at 02:24.

The [four runs](evidence/watch-hunt/report.json) each issued Break off once after closing Watch. [Continue](evidence/watch-hunt/1920-hunt-sea-restored.jpg) restored the hunt and hold-fire order. Each save matched the existing flight replay byte for byte. Run `npm run offline` and `OUT=results/watch-hunt node tools/watch-decision.mjs --hunt` for the [before](evidence/watch-hunt/before.json) and [after](evidence/watch-hunt/after.json) journals at 1440×900/120% and 1920×1080/150%. Keyboard and muted Chromium only.

## What happens when I return to the helm?

#389 · #37 · #102 · #397. At 02:53 after Reid’s Drive patch, the sealed compartment still has 23% water, or 7% across the boat. The [old forecast](evidence/damage-return/before.jpg) described the result as “0% dry”. The [new forecast](evidence/damage-return/chart-pointer-sable-running-button-held.jpg) reads “0% water · sealed”. The crew expects automatic drainage by 03:05. Sable reaches the standing 9 kn order at 03:03. The dry estimate still disappears during active support, pumping or a fresh leak. A positive level below 1% remains distinct from zero.

Damage control holds play on entry and hides the background clock. The return button describes what happens on close. Its right edge, height and original hit area stayed fixed. It extends left by 79 CSS px at 120% and 107 at 150% for the longer text. The controls stay in place across [Run 1×](evidence/damage-return/exterior-keys-flight-running-pause-live.jpg) and [Pause](evidence/damage-return/exterior-keys-flight-running-pause-stopped.jpg).

| Action from 02:53 | Return label | One second after leaving |
| --- | --- | --- |
| Enter running | Resume at helm | 02:54 |
| Enter paused | Back to helm · Paused | 02:53 |
| Enter paused, run one second | Resume at helm | 02:55 |
| Enter running, run one second, pause | Back to helm · Paused | 02:54 |

Four fresh Astra readers saw one frame each. Both chart readers and both helicopter readers predicted the first tick correctly. The [paused chart](evidence/damage-return/chart-pointer-sable-paused-button-held.jpg) and [paused helicopter](evidence/damage-return/exterior-keys-flight-paused-button-held.jpg) readers expressed some doubt. One [running reader](evidence/damage-return/exterior-keys-flight-running-button-held.jpg) conditioned the prediction on normal speed. These are muted screenshot readings. Human confidence and accelerated return remain unmeasured.

Use `npm run build`, `npm run offline` and a different OUT for each run.

- `node tools/paused-order.mjs --helm-return` checked [12 revised paths](evidence/damage-return/after.json). Use BUILD pointing to f37ab403 and add `--baseline` for [12 controls](evidence/damage-return/before.json). All paired saves, helm orders, return times and focus matched. The chart used pointer at 1440×900/120% and the helicopter used keyboard at 1920×1080/150%. Both stayed at 02:53 over three held seconds.
- `node tools/paused-order.mjs --comparison` verified [Back to comparison](evidence/damage-return/comparison.jpg) and Escape restore Review crew at 02:23 in [both views](evidence/damage-return/comparison.json). `node tools/header84.mjs` checks [36 header layouts](evidence/damage-return/header.json).
- `node --test patch-water.test.js damage-sheet.test.js flood*.test.js pairing64.test.js peak65.test.js` passed 53 tests.

## At what speed does Damage control return?

At 02:53 a reader of the [original chart](evidence/damage-rate/before.jpg) predicted 02:54. The visible Run 1× button starts time inside Damage control. Leaving the sheet preserved 4× and the game reached 02:57. The return button now shows the retained speed when accelerated. Two fresh Astra readers independently predicted [02:57](evidence/damage-rate/chart.jpg) and [03:25](evidence/damage-rate/helicopter.jpg) from one muted frame each, assuming immediate resumption at that speed. Human and speech checks remain open.

| Setting on entry | After one real second back at the helm |
| --- | --- |
| Running at 4× | 02:57 |
| Running at 32×, Escape | 03:25, helicopter gone |
| Paused at 4× | 02:53, still paused |
| 4× then Run 1× for one second inside Damage | 02:55 at 1× |
| [Next event](evidence/damage-rate/event.jpg) | 03:01, paused on departure at 1× |

Build with `npm run build && npm run offline`. Give each run a separate OUT. For controls use BUILD pointing to c041bf6f's offline file and add `--baseline`. Chart pointer at 1440×900/120% and helicopter keyboard at 1920×1080/150% used the same Reid save.

- `node tools/paused-order.mjs --accelerated` covers [eight controls](evidence/damage-rate/rate-old.json) and [eight revised runs](evidence/damage-rate/rate-new.json).
- `node tools/paused-order.mjs --seek` checks [two controls](evidence/damage-rate/seek-old.json) and [two revised runs](evidence/damage-rate/seek-new.json). All ten pairs matched on return state, helm orders and saved bytes.
- `node tools/header84.mjs` found the return button reachable in [60 layouts](evidence/damage-rate/header.json). The same 53 damage tests passed.

## Can I review the last second of the hunt?

Sable has just sealed Drive. At 02:53 the [automatic placement](evidence/reid-review/open.jpg) left the decision visible. Moving compact Watch right [covered the entire crew call](evidence/reid-review/before.jpg) in eight of eight cases. The crew reminder now moves to the free side during manual review. [Chart](evidence/reid-review/after.jpg) and [exterior](evidence/reid-review/exterior.jpg) kept Sable’s helm and the choice visible in all eight. Escape returns the live controls to their regular positions.

Two fresh Astra readers saw one paused chart each. Both identified Sable and distinguished 02:52 from 02:53. The original reader could only guess what Break off meant and proposed selecting West Exit. The revised reader knew attacks would end, the helicopter would keep hunting and they could close Watch while paused to Compare exits. They were unsure who steers home. Steering remains with the player. Please include that question in human trials.

Run `npm run build && npm run offline`, then use separate OUT paths.

- `node tools/watch-decision.mjs --reid` compares [16 original](evidence/reid-review/before.json) and [16 revised](evidence/reid-review/after.json) runs. For the original use BUILD pointing to c041bf6f and add `--baseline`. Each build paired no review with two reviews in sequence, automatic then manual. Both keyboard and pointer were used at 1440×900/120% and 1920×1080/150%, chart and exterior, paused and running. After three held seconds per review, Escape restored Watch focus at 02:53. One second later paused boats stayed at 02:53 and running boats reached 02:54. All saved journals matched their controls. No withdrawal was issued.
- `node tools/watch-decision.mjs --hunt` separately [issued Break off and continued](evidence/reid-review/withdraw.json) at 02:24 in four cases. `node --test *watch*.test.js *incoming*.test.js crew-handoff.test.js` passed 106 tests. Other chart positions, expanded Watch, speech and human response remain outside this comparison.

## Who steers after Break off?

At 02:53 the helicopter is hunting and Sable is on Manual. [Before](evidence/reid-helm/before.jpg), an independent Astra reader expected to keep steering but could not rule out an automatic return. A fresh reader of the [revised chart](evidence/reid-helm/kept.jpg) understood that they would steer home, attacks would end and the hunt would continue. Both noticed East and wondered whether West also counted. These are two muted screenshot readings. Human play and speech remain untested.

The [Cold Waters manual, p. 16](https://store.steampowered.com/manual/541210) shows the current rudder setting. The [Silent Hunter III manual, pp. 12–13](https://store.steampowered.com/manual/15210) distinguishes rudder input from an ordered course. Neither establishes what a changed objective should do here. Following the [contextual guidance principle](https://gameaccessibilityguidelines.com/include-contextual-in-game-helpguidancetips/), the crew explains who will steer beside the decision. Break off preserves the current helm. An Auto boat with W1 keeps that waypoint, even if it leads away from port.

The crew display briefly hid Compare exits during each refresh, so the browser could lose the keyboard position when Keep closed the comparison. Now the crew sets visibility once for the active decision. No change to the simulation or save format.

Build with `npm run build && npm run offline`. Run `OUT=results/withdraw-final node tools/watch-decision.mjs --withdraw`. For the [control](evidence/reid-helm/control.json) point BUILD to the 97d9c2e7 offline file, set another OUT and add `--baseline`. The chart uses pointer and the exterior uses keyboard at 1440×900/120% and 1920×1080/150%. Both start paused and running. The first control run sampled the pause indicator before the asynchronous close handler finished in the last case. The harness now waits for that event.

- Each pair starts at 02:53. One captain breaks off immediately. The other opens Watch twice, reviews 02:52 on each side, escapes, compares exits, keeps East and then breaks off. The revised keyboard route uses Shift+Tab from [Compare exits](evidence/reid-helm/focus.jpg) and Enter.
- `node --test flight-watch.test.js escort-choice.test.js crew-handoff.test.js patch-water.test.js *passage*.test.js` passed 131 checks. Tests cover direct Auto and W1 with replay. The browser exercise uses Manual.

Compare exits regained focus in 0/8 control reviews and [8/8 revised reviews](evidence/reid-helm/final.json). All 32 runs saved the same journal. [Continue](evidence/reid-helm/restored.jpg) opened on the paused chart at 02:53 with the hunt active, fire held and East selected. Manual orders remained 036°, 9 kn and 38 m. The original and revised readers both questioned West eligibility. This exercise kept East throughout and makes no claim about discovering how to switch.

## Can I change exits after breaking off?

At 02:53 Reid is manually steering Sable while the helicopter hunts. Break off removed Compare exits from the crew call. An independent Astra player found a pointer route through the objective and Orders, after first clicking West on the chart and inadvertently opening a heading review. The player kept course and successfully switched exits. Q also still worked. The [original comparison](evidence/reid-west/original.jpg) hid part of West behind the chart controls and dropped the warning about pursuit.

The crew now keeps [Compare exits](evidence/reid-west/crew.jpg) during the hunt when review is available, including after Break off. The [comparison](evidence/reid-west/review.jpg) reserves space for the chart controls above the circles. Two fresh Astra readers saw one muted chart each. Both distinguished the current East exit from proposed West. The first reader was unsure about pursuit. The revised reader identified continued pursuit, manual steering, hold fire and the conditional swap of the two waits. Human discovery and speech remain unmeasured.

| Decision | Selected exit and current wait | Attacks |
| --- | --- | --- |
| Keep East | East, 210 s | Still on patrol |
| Select West | West, 12 s | Still on patrol |
| Select West then Break off | West, 12 s | Hold fire until port |
| Break off then select West | West, 12 s | Hold fire until port |

The waits are specific to this unbooked patrol. Neither exit is reachable on the displayed course. The captain still needs to steer. The map marker continues to preview a heading. Choosing a return lane is a separate command.

Use `npm run build && npm run offline` and a distinct OUT directory per run.

- `node tools/reid-west.mjs` compared [eight controls](evidence/reid-west/old.json) on 510a65ad (BUILD and `--baseline`) with [eight revised cases](evidence/reid-west/new.json). Controls used Q after Break off. All paired journals matched. [Continue](evidence/reid-west/restored.jpg) restored 02:53 paused with manual orders 036°, 9 kn, 38 m and the correct exit. No booking or accrued hold was present.
- `node tools/reid-west.mjs --swap` [repeated withdrawal then selection](evidence/reid-west/swap.json) with the exterior keyboard at 1440×900/120% and the [pointer chart at 1920×1080/150%](evidence/reid-west/large.jpg). Both matched the original order sequence.
- `node tools/flight-watch.mjs` checked [two earlier withdrawals](evidence/reid-west/flight.json) at 02:24 through delivery, reload and departure. 79 automated checks passed across crew-handoff, flight-watch, patch-water, passage-frame, passage-review, captain-passage, captain-closures and scene-bounds.

## Which exit ends the patrol?

At 06:19:12 UTC, Reid has East booked for Sable and 209 of 210 seconds earned at West. A Sonar report is due in 12 seconds. A reader of the [original Continue screen](evidence/booked-hold/before.jpg) could not tell which exit governed return. The [revised screen](evidence/booked-hold/after.jpg) names West on the progress line and explains that reaching 210 seconds ends the patrol. A fresh reader predicted that result correctly, with questions about the booking and the incomplete objective.

| Action while paused | After Continue | One running second later |
| --- | --- | --- |
| Escape then Keep West | West 209/210, East booked | [Back at Faslane](evidence/booked-hold/port.jpg) at 06:19:13, Kelda incomplete, no confirmed sinking |
| Escape then Select East | [East selected and booked](evidence/booked-hold/switched.jpg), 0/90 | Still on patrol, Sonar report due in 11 seconds |

The [comparison](evidence/booked-hold/review.jpg) already showed the lost 209 seconds above the action buttons on all three displays. The booking fixes waits. Selecting East leaves Sable stopped at West. [Orders after Continue](evidence/booked-hold/orders.jpg) retains the same traffic and deadline. A third reader correctly predicted the next second on the switched screen and wondered whether the booking controlled steering. These were independent Astra readings of still images. Human play and speech remain open.

Build with `npm run build && npm run offline`. Give each run its own OUT. Use BUILD pointing to the 0b26e8f0 offline file and add `--baseline` for the controls.

- `node tools/war-preview.mjs --held` covers 1440×900/120% pointer and 1920×1080/150% keyboard ([control](evidence/booked-hold/control.json), [revised](evidence/booked-hold/new.json)). Add `--laptop` for 1280×720/100% pointer ([control](evidence/booked-hold/laptop-control.json), [revised](evidence/booked-hold/laptop-new.json)). All six pairs matched on every recorded gameplay field including journal hashes. Only the Continue text changed.
- `node tools/war-preview.mjs --compare` passed [four unbooked checks](evidence/booked-hold/unreserved.json). `node --test war-sim.test.js patrol-task.test.js captain-passage.test.js passage-review.test.js *hold*.test.js` passed 96 tests.

## Why does a boat with 100% hull need repairs?

At 02:23 Commander Reid has one second to decide whether to patch Drive. Compare the same [seed 7 journal](evidence/patch-water/before.json) with both repair kits available. The two survivors break off at 02:53, order 019° manually and stop once inside East. They retain the same 9 kn order on approach, but the pumps limit Sable to 4 kn.

| Decision at 02:23 | Outcome on 18 June UTC | Work at Faslane | Ready |
| --- | --- | --- | --- |
| [Patch](evidence/reid-yard/patch.jpg) | Returned 06:21:40 | 2 h inspection, 1 h kit replacement | 09:21:40 |
| [Run pumps](evidence/reid-yard/pump.jpg) | Returned 06:41:16 | 2 h inspection, 3 h Drive repairs | 11:41:16 |
| No further orders | Lost 06:12:06 | No return | No next patrol |

Both survivors had 100% hull. Pumping contained the leak but left Drive damaged. The patch saved 19 min 36 s at sea and 2 h in the yard. Both made the scheduled departure on 19 June at 06:00 UTC. Each had five torpedoes, two repair kits and a working Drive. Kelda stayed under repair, unavailable for the next patrol. Both captains earned zero tonnes. Fjord reached the pilot station independently at 06:09:19 UTC on 18 June.

An Astra player used Systems to turn on pumps, let the patch offer expire, broke off and inspected East. This archived patrol offered manual steering. The player set 019° with the heading dial, then [saved and reloaded at 02:53](evidence/reid-yard/173.json). The longer runs advance the approach in simulation and use Chromium from one second before docking through the [orders board](evidence/reid-yard/orders.jpg), departure and [Continue](evidence/reid-yard/reloaded.jpg).

Two independent Astra readers saw one image each without guidance. The [original report](evidence/reid-yard/original.jpg) left the first reader unable to explain repairs at 100% hull. The second identified the Drive, both time costs, zero confirmed tonnage and Kelda’s absence from the next patrol. They still wondered whether they could sail early. The separate [late return](evidence/reid-yard/late.jpg) delayed sailing by 2 h 46 min 40 s, leaving 21 h 13 min 20 s to return.

Run `npm run build && npm run offline`, then `OUT=results/yard-final node tools/faslane-service.mjs --drive` and `OUT=results/yard-final-late node tools/faslane-service.mjs --late`. Compare the [control](evidence/reid-yard/control.json) (BUILD set to the bed6873c offline file with --drive --baseline) and [final runs](evidence/reid-yard/final.json). All 14 checkpoint files matched byte for byte and loaded. Pointer at 1440×900/120% and keyboard at 1920×1080/150% showed no measured overflow. The [late runs](evidence/reid-yard/late.json) used 120% and 100% respectively. Run `node --test reid-yard.test.js` for the three decisions and manual save check. Human comprehension, speech and native M2 performance remain unverified.

## Does reviewing orders advance the campaign?

An independent Astra reader interpreted the [previous orders board](evidence/reid-yard/orders.jpg) as a jump to the next morning. They were unsure whether Back could undo it. The [return report](evidence/sailing-preview/1440-pump-port.jpg) now states that Sable waits for scheduled sailing. The [orders preview](evidence/sailing-preview/1440-pump-orders.jpg) labels the future timestamp and specifies which patrol Kelda misses. A different Astra reader correctly predicted that Back returns to the report and Accept and sail begins the 24-hour patrol on 19 June at 06:00 UTC. Both readers wondered where to apply the Heavy upgrade. The second could not infer the cause of the Drive fault. These are screenshot readings, with no human or speech trial.

The [late report](evidence/sailing-preview/1920-late-port.jpg) and [preview](evidence/sailing-preview/1920-late-orders.jpg) agree on 08:46:40 UTC and 21 h 13 min 20 s remaining. After building offline, run `node tools/faslane-service.mjs --drive`, `node tools/faslane-service.mjs --late` and `node tools/stand-down.mjs` with distinct OUT directories. Check [scheduled](evidence/sailing-preview/drive.json), [delayed](evidence/sailing-preview/late.json) and [optional patrol](evidence/sailing-preview/stand.json) results. The first two select Free patrol, check the untouched save, go Back, compare the report text, focus and save, then accept Hunt Petrel and reload. The optional patrol check also covers the operation report and cancelling a replacement campaign.

## Where do I use Heavy?

Two readers of the [old preview](evidence/sailing-preview/1440-pump-orders.jpg) looked for an upgrade to install. The [first orders](evidence/heavy-orders/first.jpg) now name Weapons → Heavy and the shared limit. On the [second departure](evidence/heavy-orders/next.jpg), Sable can have one launch left or [none](evidence/heavy-orders/spent.jpg).

* At sea with no contact selected, choosing [Heavy in Weapons](evidence/heavy-orders/inventory.jpg) sets a preference. The clock is paused at 00:00. Five torpedoes remain.
* With an eligible report selected, Heavy starts 24 seconds of preparation. Stand down keeps the round. Launch spends one torpedo and the single upgrade for the operation. Hit or miss, Faslane does not replace it.
* When the patrol offers no eligible targets or the boat has no torpedoes, the preview explains why an unused upgrade cannot be fired. These two boundaries use constructed states in `war-sim.test.js`.

Run `npm run build && npm run offline`, then use separate OUT directories for each Chromium check.

| Check | Evidence |
| --- | --- |
| `node tools/war-patrol.mjs` | [Kelda](evidence/heavy-orders/first.json) at 1440×900/120% and 1920×1080/100%. Cancel Heavy, launch two Singles and reload. The additional Petrel run prepares and fires Heavy at 1920×1080/100%. |
| `node tools/faslane-service.mjs --drive` | [Patch and pumps](evidence/heavy-orders/drive.json) at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Accept Hunt Petrel, reload, select Heavy from Sable’s Weapons and inspect the stores. |
| `node tools/war-return.mjs` | [Spent upgrade](evidence/heavy-orders/spent.json) at 1440×900/120% and 1920×1080/100%. Simulation fires Heavy on the first patrol. Chromium takes over one second before docking and checks the report, second orders, task and briefing. |

An independent Astra reader of the revised screens identified the station, the two-patrol limit and the uncommitted selection. They flagged a possible misreading of the neighboring VLS restriction as applying to Heavy. The first orders received a line-wrap adjustment after this reading. Human comprehension, speech and M2 performance remain open.

## Why is there a VLS round aboard if Petrel is the only target?

[Previously](evidence/petrel-magazine/1440-damaged-weapons.jpg), Sable offered the round for selection on every departure with stock. An independent Astra reader saw the contradiction with the submarine restriction in orders. The [earlier manual comparison](#why-keep-the-selection-visible) informed the split between ammunition, selection and launch. The roster restriction comes from ABYSS’s campaign rules.

| Public roster at departure | What Sable’s Weapons allows before selecting a contact |
| --- | --- |
| [Petrel only](evidence/petrel-magazine/petrel.jpg) | Torpedoes. VLS shows why it is disabled. |
| [Kelda only](evidence/petrel-magazine/kelda.jpg) | Single and VLS. Heavy was spent on the last patrol. |
| [Both ships](evidence/petrel-magazine/both.jpg) | All stocked choices. A live report is still required to prepare. |
| [Neither](evidence/petrel-magazine/empty.jpg) | No selection. Ammunition remains visible. |

The panel consults departure orders and confirmed losses. A missing track, a hidden contact and a future event cannot remove a choice. Old saves may contain a VLS preference with no surface target. The panel suppresses that selection without rewriting the journal. The next uncoached Astra reader distinguished the torpedo choices from VLS and identified the empty roster. They also read “either exit” as contradicting the active East hold. The final panel leaves navigation to the helm. These were screenshot readings, with no human or speech trial.

Reproduce with `npm run build && npm run offline`, then `OUT=results/roster-final node tools/next-hunt.mjs`. For the [control](evidence/petrel-magazine/report.json) set BUILD to the offline artifact from 23d29045 and add --baseline. Compare against the [new run](evidence/petrel-magazine/final.json) after Free patrol, reload and opening Weapons. The six saved returns include both orders of sinking and repair, plus separate returns with Kelda damaged or sunk. Inputs use pointer at 1440×900/120% and keyboard at 1920×1080/150%. Run `node --test launch-panel.test.js` for a confirmed Heavy sinking, the historical preference and synthetic time boundaries.

VLS was selectable in 12 of 12 controls and 4 of 12 revised runs, exactly those with Kelda listed. All 12 paired departure save hashes matched. Task, orders and briefing text stayed identical. There was no measured vertical overflow in the revised drawer.

## May I still attack after Break off?

No. Sable keeps her unspent stores. The [previous briefing](evidence/live-brief/old-hold.jpg) still told Reid to prepare and launch with one second left before docking. It read the original sailing orders even after the captain ended attacks. The new briefing checks that decision first. Otherwise Weapons and Briefing use the same public roster, mission permissions and confirmed losses.

| Saved situation | What the captain sees |
| --- | --- |
| [Withdrawal at 02:53](evidence/live-brief/hunt.jpg) | Hold fire until port. The helicopter is still hunting. |
| [Withdrawal at 00:52 on patrol two](evidence/live-brief/abort.jpg) | The early withdrawal cleared the escort response. The upgrade remains aboard. |
| [Inside East](evidence/live-brief/hold.jpg) | The assignment is incomplete and fire is still barred. |
| [Kelda sunk during Hunt Petrel](evidence/live-brief/secondary.jpg) | The secondary sinking leaves Petrel as the objective. Only torpedoes can hit Petrel. |
| [Petrel sunk after Kelda was lost on patrol one](evidence/live-brief/clear.jpg) | All listed targets are confirmed sunk. Return to Faslane. |

An independent Astra reader understood the withdrawal, continuing hunt and need to return. They could not infer the earlier sinking or required hits from the first revision. The next revision names the confirmed loss and restores the two-hit rule for an undamaged vessel. Traffic resets and exit selection remained unclear to that reader. This was a screenshot reading, separate from gameplay tests and human comprehension.

Run `node tools/live-brief-saves.mjs` to regenerate the three second-patrol saves from archived departures using simulation orders, then `npm run build && npm run offline` and `OUT=results/brief-release node tools/live-brief.mjs`. For the [control](evidence/live-brief/before.json) use BUILD pointing at the c8f912f6 offline file, a separate OUT and --baseline. Each [browser run](evidence/live-brief/after.json) starts at Continue, compares Weapons, Orders and Briefing, closes by Escape and checks the paused clock and original save. The runs cover eight situations by pointer at 1440×900/120% and keyboard at 1920×1080/150%. The late withdrawal with depth charges in the water is a separate simulation test in live-brief.test.js.

Across 16 comparisons, saved bytes, elapsed clock and Weapons text matched the control. All six withdrawal screens explained the firing restriction. No revised panel had measured vertical overflow. A fresh Astra reader correctly identified Kelda’s sinking, the Petrel objective, the torpedo restriction and two Single hits for an undamaged vessel. The VLS count still appears well before its restriction. The reader could not establish Petrel’s current damage from this briefing.

## Is the selected ship still my objective?

The [old drawer](evidence/weapon-limits/before.jpg) named the inspected ship and the stock aboard. After a secondary sinking, the [new drawer](evidence/weapon-limits/selected.jpg) keeps Sable in the header, gives the objective its own line and leaves the confirmed loss with the selected contact. [Battle orders](evidence/weapon-limits/brief.jpg) uses the same objective and VLS qualifier. The qualifier describes the public roster and fire restriction. A listed ship still requires a current report.

Compare [both ships listed](evidence/weapon-limits/both.jpg), [no listed targets](evidence/weapon-limits/empty.jpg) and [withdrawal](evidence/weapon-limits/withdraw.jpg). One VLS round is physically aboard in all three. Its label distinguishes Kelda only, no surface target and hold fire. The confirmation test advances one second across a future result with another contact selected. Neither the objective nor the VLS label changes early.

Run `npm run build && npm run offline`, then `OUT=results/limit-new-live node tools/live-brief.mjs` and `OUT=results/limit-new-rosters node tools/next-hunt.mjs`. Compare [live cases](evidence/weapon-limits/live.json) with [4d55b9e6](evidence/weapon-limits/before.json) using --baseline and BUILD set to that offline artifact. Compare [rosters](evidence/weapon-limits/rosters.json) with the [earlier eligibility check](evidence/petrel-magazine/final.json). Chromium uses pointer at 1440×900/120% and keyboard at 1920×1080/150%. Check focus on Weapons and Briefing after dismissal, paused time and save hashes. These checks do not establish native speech output or human comprehension.

All 28 final runs matched the earlier save hashes and restored focus to the opener. A new Astra reader recognized Sable, the selected secondary loss and the Petrel objective. They understood the hold-fire restriction but needed Briefing to identify Contacts as the next step.

## Must Ames wait for another assignment?

No. [Standing down at Faslane](evidence/ames-sail/port.jpg) keeps Operation report first. One enemy was sunk and the other is under repair. The [old report](evidence/ames-sail/before.jpg) still instructed the captain to wait. The [revised report](evidence/ames-sail/report.jpg) separates the end of inspection from an optional free patrol. Back from [Orders preview](evidence/ames-sail/preview.jpg) returns to the same decision. Only Accept and sail advances to the departure and records the second patrol.

| Enemy sunk by Ames | Ready on 18 June UTC | Optional departure UTC | At sea |
| --- | --- | --- | --- |
| Petrel, 3,200 t | 08:15:15 | 19 June 06:00:00 | 24 h |
| [Kelda, 8,400 t](evidence/ames-sail/reverse.jpg) | 08:14:27 | 19 June 06:00:00 | 24 h |

Run `npm run build && npm run offline`, then `OUT=results/ames-final node tools/stand-down.mjs`. Compare [a3bd8c36](evidence/ames-sail/before.json) with [both histories](evidence/ames-sail/after.json). Check initial focus, Back, cancelling replacement, Continue, preview and accepted departure against frozen saves at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Use separate OUT paths for [assigned returns](evidence/ames-sail/assigned.json) with `node tools/faslane-service.mjs --drive` and [delayed returns](evidence/ames-sail/late.json) with --late. The late control uses 100% at 1920×1080. Optional sailing at midnight and one second either side is a constructed boundary in faslane-service.test.js.

All four Ames comparisons preserved the saved campaign through preview and Back. The accepted departures matched the frozen second-patrol saves. A reader of the first revision wondered if the preview itself advanced time. After adding the sentence about skipping to departure, a different Astra reader predicted the return time, inspection completion, noncommitting Back and immediate skip to 06:00 UTC next morning. These are independent screenshot readings. Human comprehension and speech output remain untested.

## Can I still launch while evading?

No. The boat keeps the prepared torpedo. The captain has to launch it manually once evasion ends and the assigned track still has to be valid. The exit timer measures time inside the return circle. It has no effect on launch permission.

At 02:27 the [old Battle orders](evidence/threat-brief/before.jpg) asked for a report and preparation despite a loaded round and a seven-second warning. Follow the same save through [the decision](evidence/threat-brief/decision.jpg), [Evade on the chart](evidence/threat-brief/accepted.jpg) and [the miss](evidence/threat-brief/missed.jpg). Sable starts with 45 seconds of suspended launches at 02:27 and has 38 left at 02:34. Continue after saving the miss preserves that restriction. [Taking the hit](evidence/threat-brief/impact.jpg) instead leaves 18 seconds to patch Drive.

The separate early run goes from [unconfirmed](evidence/threat-brief/possible.jpg) at 02:09 to Evade at 02:10. At 02:34 it has [21 seconds left](evidence/threat-brief/early.jpg). Launch remains disabled at 02:54 and [returns at 02:55](evidence/threat-brief/released.jpg). The test then orders the shot. Inspecting another ship never transfers the loaded order. Constructed 44, 45 and 46 second track lifetimes check expiry against Evade, including the exact tie and an update in progress. Seed 8 tests a warning that ends without confirmation in simulation.

Run `npm run build && npm run offline` then `OUT=results/threat-after node tools/launch-hold.mjs` and `OUT=results/threat-late node tools/launch-hold.mjs --late`. Compare [d1744354 with --baseline](evidence/threat-brief/before.json), [the eight matched restores](evidence/threat-brief/after.json) and [two late decisions](evidence/threat-brief/late.json). Pointer at 1440×900/120% and keyboard at 1920×1080/150% check paused time, focus return, panel overflow and unchanged saves while reading. The 96 tests across incoming-watch, incoming-contact, launch-panel, live-brief, war-save, war-journal and war-sim passed.

The first independent Astra reader confused an early miss with the late decision and found “after the hold” ambiguous. After separating the replays and naming evasion, a fresh reader distinguished the 38 seconds from the 210-second exit hold and expected a manual shot. They were unsure whether returning to the helm also resumed time. Here the boat stays paused. Human comprehension, speech and native M2 performance remain unverified.

## Does leaving Battle orders restart the clock?

From Orders the briefing returns focus to Briefing. [Stay paused](evidence/brief-return/paused.jpg) leaves the captain seven seconds to decide once play resumes. [Resume at 4×](evidence/brief-return/fast.jpg) means only 1.75 seconds of real time remain at that rate. The simulation holds while reading. If the tab becomes hidden, the game pauses. The [old button](evidence/brief-return/before.jpg) promised to resume even then. The [new button](evidence/brief-return/hidden.jpg) updates while the briefing is open. Other entry points use “Close briefing” when Orders is absent.

Run `npm run build && npm run offline`, then `OUT=results/return-new node tools/brief-return.mjs`. Compare [be93dc8d](evidence/brief-return/before.json) using `BUILD=/path/to/old/Abyss.html OUT=results/return-old node tools/brief-return.mjs --baseline` with [the revision](evidence/brief-return/after.json). Each starts from the same incoming warning at 02:27. Wait two seconds in Battle orders and advance one second after closing. Expect 02:27 while paused, 02:28 at 1×, 02:31 at 4× and 02:27 after a simulated visibility change from 4×. Check the saved bytes and focus at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Escape closes the 1× case at both sizes. The visibility event is synthetic. Physical tab switching and native assistive speech remain unchecked.

The eight comparisons matched on destination, clock and focus. All 69 tests across watch-history168, incoming-watch, live-brief, launch-panel, war-save and war-journal passed. An independent Astra reader predicted both return modes and the accelerated reaction window. They were unsure whether Evade is available during pause. [The earlier late replay](#can-i-still-launch-while-evading) accepts it while paused. Another reviewer found the day-long deadline more prominent than the seven-second threat. Human testing remains open.

## What does Sable need first?

At 02:27 the [previous briefing](evidence/brief-priority/before.jpg) emphasized the day-long return deadline. A confirmed threat now comes [directly under Battle orders](evidence/brief-priority/decision.jpg). The captain can close the briefing, return to the chart and choose Evade while paused. The seven-second window counts simulation time. Firing stops for 45 seconds from the order. The helm and the loaded round stay unchanged.

| Crew report | First thing to read |
| --- | --- |
| [Possible torpedo](evidence/brief-priority/possible.jpg) | Routine orders. No confirmed danger or Evade instruction. |
| [Evade accepted at 02:27](evidence/brief-priority/accepted.jpg) | Launches suspended for 45 seconds. |
| [Miss at 02:34](evidence/brief-priority/missed.jpg) | The weapon passed. Launches remain suspended for 38 seconds. |
| [Hit at 02:34 without evasion](evidence/brief-priority/impact.jpg) | Decide on the Drive patch within 18 seconds. The patch itself takes 30 seconds. |
| [Release at 02:55 in the separate 02:10 run](evidence/brief-priority/released.jpg) | No active restriction. The captain still gives the launch order. |

One independent Astra reader saw the previous design and [first revision](evidence/brief-priority/first.jpg) under anonymous file labels without code or history. They preferred the revision for spotting the decision and recognizing that Evade works while paused. They also missed the chart cue, which is restored in the final version. This is a preference between two builds, with no comparison against another game. Physical speech output, human reading speed and native M2 performance remain untested.

Reproduce with `npm run build && npm run offline`, `OUT=results/prio-final node tools/launch-hold.mjs` and `OUT=results/prio-decision node tools/launch-hold.mjs --late`. Use `BUILD=/path/to/df64a9b1/Abyss.html OUT=results/prio-old node tools/launch-hold.mjs --baseline` for the control. Compare [eight controls](evidence/brief-priority/before.json), [matched restores](evidence/brief-priority/after.json) and [two late decisions](evidence/brief-priority/late.json). Check alert order and visible bounds inside the scrolling body, focus, time and save equality at 1440×900/120% by pointer and 1920×1080/150% by keyboard. The 85 tests include a constructed overlap of a repair and a confirmed warning. The patch decision comes first, with the time capped at the patrol deadline. Flood risk disables the patch. Skipping it exposes Evade if the warning is still active.

## Does Break off stop the threat?

It depends on what Sable’s crew has reported. [The earlier briefing](evidence/crew-brief/previous.jpg) showed the prepared round but left out the helicopter hunt. The chart and Battle orders now select the same public crew report. The briefing adds the cost of withdrawing for the rest of the patrol.

| Separate Intercept Kelda saves | While deciding | Once the captain breaks off |
| --- | --- | --- |
| 01:00 | [46 seconds before the burst](evidence/crew-brief/early.jpg) | [Sable clears the escort](evidence/crew-brief/clear.jpg). Preparation stops. The round stays aboard. |
| 01:43 | [Charges already in the water](evidence/crew-brief/late.jpg) | [Three seconds to burst](evidence/crew-brief/committed.jpg). The warning remains until the crew reports the outcome. |
| 02:24 | [Fleet confirms the hunt](evidence/crew-brief/hunt.jpg) | [The hunt continues](evidence/crew-brief/home.jpg). The captain steers to East. The prepared round stays aboard. |

An independent Astra reader recognized the continuing hunt, five torpedoes retained and manual return to East. The reader found “Breaking off · 3s” ambiguous. The shared report now names the burst. The countdown predicts when the charges are due, without predicting a hit or a miss.

A separate simulation test fires a follow-up at 00:56. The captain breaks off at 01:28 and the follow-up interrupts the response at 01:32. An intermediate build dropped the firing restriction from the briefing when the threat ended. The regression test requires both the interruption and hold fire until port. Another run delays the first launch to 00:37 so a repair decision still has one second left when Fleet reports the hunt. The repair comes first. Overlap between a launch restriction and a hunt is constructed in live-brief.test.js.

Run `npm run build && npm run offline`, then `OUT=results/crew-verified node tools/crew-brief.mjs`. For [the prior build](evidence/crew-brief/before.json) supply `BUILD=/path/to/70bc51a0/Abyss.html OUT=results/crew-before node tools/crew-brief.mjs --baseline`. Compare [the six final runs](evidence/crew-brief/after.json). Pointer at 1440×900/120% and keyboard at 1920×1080/150% check the crew report, focus, paused time, Break off, Weapons, stock and the restored briefing. All six resulting save hashes matched the controls. Repeat [the late Evade check](evidence/crew-brief/torpedo.json) with `OUT=results/crew-verified-torp node tools/launch-hold.mjs --late`. The 117 focused tests passed. Human comprehension, screen reader output and M2 performance remain open.

## Can I break off as soon as I resume?

At 02:24 in this Intercept Kelda replay, Sable has one simulation second to decide on a Drive patch. Fleet has confirmed the helicopter hunt. [The old preview](evidence/crew-continue/before.jpg) suggested breaking off while [the chart](evidence/crew-continue/chart.jpg) still required the captain to resolve the patch. [Continue](evidence/crew-continue/decision.jpg) now puts the cause and the remaining decision time together, followed by the public flight report. The chart opens paused.

| Captain’s choice | Continue after saving again | Sonar due |
| --- | --- | --- |
| [Skip this breach](evidence/crew-continue/skip.jpg) | 02:24, kit kept, Break off available | 2 s |
| [Patch](evidence/crew-continue/patch.jpg) | 02:24, one kit spent, 30 s of work left, Break off available | 2 s |
| [Resume and let the decision expire](evidence/crew-continue/timeout.jpg) | 02:25, kit kept, Break off available | 1 s |

An independent Astra reader identified the decision order and paused clocks but could not tell what had happened to Drive after Skip in the first revision. The final preview uses the same six-second notice as the chart for Skip and timeout. It reads the saved review and never infers a decision from missing work. The notice expires even if the hunt continues.

Run `npm run build && npm run offline` then `OUT=results/cc-checked node tools/crew-continue.mjs`. Compare [the six runs](evidence/crew-continue/after.json) with [1fd2aea8](evidence/crew-continue/before.json) using `BUILD=/path/to/old/Abyss.html OUT=results/cc-base node tools/crew-continue.mjs --baseline`. The harness launches at 00:37 and requests a report at 02:14. It checks the title text bounds, available actions, kit count, pending report, saved bytes and paused clocks at 1440×900/120% with pointer and 1920×1080/150% with keyboard. The 117 targeted tests cover the unknown flight, hunt, routine passage, recall and notice expiry. Human reading, speech output and M2 performance remain open.

## Can I follow my weapon after losing contact?

The weapon continues. The tracking camera becomes available again if a fresh report restores the track during the run. Kelda remains the assignment even while its current track is unavailable.

| Patrol clock | What the captain can verify |
| --- | --- |
| 03:11 | [VLS launched](evidence/outgoing-brief/launch.jpg). The weapon report is due in 24 seconds and Sonar in 12. [The earlier briefing](evidence/outgoing-brief/before.jpg) still told the captain to request a report and prepare a round. |
| 03:12 | [Track expired](evidence/outgoing-brief/expiry.jpg). The camera cue disappears. [Weapons](evidence/outgoing-brief/weapons.jpg) distinguishes the expired track from the assigned objective. |
| 03:23 | In these saves [Sonar reacquires Kelda](evidence/outgoing-brief/renewed.jpg). With Battle orders closed, W follows the [VLS round](evidence/outgoing-brief/flight.jpg) or, in the other run, [Sable’s torpedo](evidence/outgoing-brief/torpedo.jpg). Home leaves the camera. Both switches preserve the paused clock. |

An independent Astra reader understood that the weapon continues and the two reports are separate. They questioned whether the camera returns. The final wording states the condition. A new report can concern another vessel. No hit is promised when the countdown ends.

Build with `npm run build && npm run offline`. Run `OUT=results/ob-final node tools/war-preview.mjs --outgoing`. Compare [the eight restores](evidence/outgoing-brief/after.json) against [29b99844](evidence/outgoing-brief/before.json) using `BUILD=/path/to/old/Abyss.html OUT=results/ob-before node tools/war-preview.mjs --outgoing --prior-brief`. Check Continue, Weapons, Orders and Battle orders at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Use `OUT=results/ob-renew node tools/war-preview.mjs --reacquire` for [both 1920×1080 tracking runs](evidence/outgoing-brief/renewed.json). The 154 targeted tests include Heavy, target inspection, Break off with a travelling weapon, simultaneous Evade and report removal at resolution. Human comprehension, audio and native M2 performance remain open.

## Which shot am I looking at?

At 00:56 the [previous briefing](evidence/impact-brief/before.jpg) showed the new torpedo ready to launch. W still belonged to the first hit. Battle orders now gives that hit its own dated line during the six-second impact window. The result comes from the crew’s recorded report, even if the contact disappears from the plot. The camera requires a visible track.

- At 00:52 [the first torpedo damages Kelda](evidence/impact-brief/damage.jpg). The mission remains open. The escort warning comes first.
- In the separate VLS run, [a Single torpedo is ready at 00:56](evidence/impact-brief/ready.jpg). The VLS hit at 00:52 is still visible. Another hit is needed. The captain can launch or break off.
- At 01:32 [the follow-up torpedo sinks Kelda](evidence/impact-brief/sunk.jpg) in both runs. The charge threat ends. Returning through East still requires the uninterrupted hold.

Both runs begin from a save one second before the first report. The torpedo run launches at 00:16, the VLS run at 00:28. Each prepares the follow-up at 00:52 and launches at 00:56. Next event stops separately at the 01:28 splash in the two-torpedo run. Both save again and restore at 01:32. The harness compares the dated reports at 00:12, 00:52 and 01:32, focus, clock, Weapons, Watch, camera label and saved bytes.

Run `npm run build && npm run offline`, then `OUT=results/ib-final node tools/impact-status.mjs --pointer` at 1440×900/120% and `OUT=results/ib-final-v WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --vls` by keyboard. For b3c0c353 use `BUILD=/path/to/old/Abyss.html` with `--prior-brief` and separate output directories. Compare [torpedo control](evidence/impact-brief/old.json) with [revision](evidence/impact-brief/final.json) and [VLS control](evidence/impact-brief/old-v.json) with [revision](evidence/impact-brief/final-v.json). Each revision matched its original save hash and all eight briefing checks fit without scrolling.

An independent Astra reader correctly distinguished the earlier VLS hit from the new torpedo, but wondered whether W played a replay or worked inside the briefing. The final text names the live camera and says to close orders first. Add `--camera` to the keyboard run for [the camera check](evidence/impact-brief/camera.json). W opened [the live view](evidence/impact-brief/impact.jpg) and W again left it at 01:32 with the same saved bytes. The 122 targeted tests include visibility at five seconds, removal at six, a hidden contact after log rollover and a filtered watch that omits aircraft history. Human comprehension, audio and M2 performance remain open.

## Did I lose the track or cancel the order?

At 03:12 the old Kelda report expires and cancels the [VLS order](evidence/order-release/1920-expired.jpg). A fresh report arrives at the same second. At 03:16 the captain stands down a Single. [Weapons](evidence/order-release/1440-live.jpg) shows 176 seconds left, but the [previous briefing](evidence/order-release/before.jpg) asks for another report. The [revised briefing](evidence/order-release/1440-released.jpg) names the retained round separately from the selected track and directs the captain to Sable’s Weapons station. [Continue](evidence/order-release/1920-continued.jpg) preserves both. The cancellation notice lasts eight seconds. The track clock remains useful after that notice clears.

Run `npm run build && npm run offline && node tools/order-causes.mjs`. Compare with `OUT=results/prior BUILD=/path/to/19cc6bee/Abyss.html node tools/order-causes.mjs --prior-orders`. The [control](evidence/order-release/prior.json) and [revision](evidence/order-release/report.json) used pointer at 1440×900/120% and keyboard at 1920×1080/150%. All four journals matched. Escape returned focus to Briefing, opening orders preserved time and save bytes, and Watch retained each cause once. 106 targeted tests passed, including the last second a Single can be prepared. No human, speech or hardware performance result.

Two independent Astra reviews identified follow-ups for Roadmap. [Cold Waters’ chart and detail pane](COLD_WATERS_FIELD_NOTES.md) agree on the selected contact. Check whether the lens can remain active when opening orders, since the VLS readiness renderers disagree in isolation at 00:40. [Xbox guidance on predictable focus](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) and [Silent Hunter III’s separate camera controls](https://github.com/Kernal77/Lili_Marlene/blob/cf059c3415c2e95d60c13e7f22cbcb32af89b505/SH_III/data/Menu/en_help.txt#L83-L101) also suggest a return test. At 00:56 the reviewer found that W twice returned to Sable’s exterior with Orders still focused, so Space reopened Orders. Native button activation is intentional. Whether players expect that destination remains open.

## Can I launch from the lens?

At 00:40 Sable has a VLS round loaded for Kelda. [Battle orders on b373919c](evidence/lens-orders/before.jpg) said ready even though [Weapons](evidence/lens-orders/1440-loaded.jpg) disabled Launch. Both now use the same readiness check. [Battle orders](evidence/lens-orders/1440-loadedBrief.jpg) says to close Orders before pressing F. The [chart](evidence/lens-orders/1440-chart-return.jpg) enables launch and still requires an explicit command. While [inspecting traffic](evidence/lens-orders/1920-neutralBrief.jpg), the captain must reselect Kelda and leave the lens with the configured key, X in this run. [Single torpedo preparation](evidence/lens-orders/1440-singleBrief.jpg) stays in the lens.

An independent Astra reader saw only the two unlabelled screenshots of Battle orders with Kelda selected. They identified the full sequence in the revision. In the original they would look for Weapons without leaving the lens. This was one screenshot comparison. Human play, speech and M2 performance remain unverified.

Reproduce with `npm run build && npm run offline && node tools/lens-restrictions.mjs`. Run `OUT=results/lens-old BUILD=/path/to/b373919c/Abyss.html node tools/lens-restrictions.mjs --prior-orders` for the control. Compare [original](evidence/lens-orders/prior.json) and [revision](evidence/lens-orders/report.json) at 1440×900/120% with pointer and F, and 1920×1080/150% with Enter and X. Escape restores focus to Briefing. Reading orders preserves the helm, 2× optics, clock and saved bytes. Each saved command list adds two selections, Stand down and Single preparation. No weapon was spent. 130 targeted tests passed, including Heavy and Single readiness, evasion and expiry.

## What does Space do after W?

At 00:56 a Single is ready, Kelda is damaged and the previous impact is still visible. Open Briefing from Orders, dismiss it and close Orders. W opens the live impact view. Another W returns to Sable’s exterior. On 4065d755 the Orders opener kept focus, so [Space reopened Orders](evidence/impact-focus/prior.jpg). Now [Space activates the focused camera button](evidence/impact-focus/space.jpg) and the clock stays paused. Home returns to Sable. The camera move never launches the waiting round.

An independent Astra code review flagged the risk of taking Space away from pause on the chart. The focus change applies when an explicit tracking request completes with the Orders opener still focused. The alternate route starts with the chart canvas focused. W transfers focus to Chart and Space resumes play. No global shortcut changed.

The running check reopens the impact view from its button, verifies it at 00:57 and watches it [expire at 00:58](evidence/impact-focus/expired.jpg). Focus moves to Camera. The helm remains at 036°, 9 knots and 38 m. Weapons still offers Launch for Kelda. The test saves and compares the packet byte for byte with the equivalent replay without camera actions.

Run `npm run build && npm run offline` followed by these two checks. For the original add `--prior-focus` and set `BUILD` to the offline HTML from 4065d755 with separate output directories.

- `OUT=results/ic-pointer node tools/impact-status.mjs --focus --pointer` uses a torpedo at 1440×900/120%, including the chart control. [Original](evidence/impact-focus/oldp.json) and [revision](evidence/impact-focus/pointer.json).
- `OUT=results/ic-new WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --focus --vls` uses keyboard and VLS. [Original](evidence/impact-focus/oldv.json) and [revision](evidence/impact-focus/new.json).

85 targeted tests passed. These checks establish actual focus and control behavior. Human preference, speech output and M2 performance remain open.

## Whose report is it?

Reid’s first Sonar report arrives at 00:12. [Sable has the report](evidence/fleet-brief/1440-local.jpg), and sending it is a separate action in Contacts. [Fleet’s receipt after Continue](evidence/fleet-brief/1920-sentReload.jpg) refers to the original observation. If acceptance comes later, the briefing gives both times. Reporting earns zero tonnes and leaves Intercept Kelda incomplete.

On the second departure, [the old briefing](evidence/fleet-brief/before.jpg) asked for another report while Fleet already had Kelda in sight. [Pursue Kelda](evidence/fleet-brief/1440-sailedBrief.jpg) now identifies the source and remaining time. Select Kelda to prepare a round. Updating the track gives Sable an independent observation which can be sent. [Reloading](evidence/fleet-brief/1920-reloadedBrief.jpg) preserves the track without selecting a target. This guidance appears when the crew has no higher priority call or active weapon order.

An independent Astra reader saw the control and first revision without build labels. They requested a redundant report in the control and correctly selected Kelda in the revision. They missed the explanation of when to resume time, so the final revision restores that cue. They also wanted the send control named. The action label appears once Sable has a valid local sighting selected. This was a screenshot reading. Human play, speech and hardware performance remain open.

Run `npm run build && npm run offline`, then `OUT=results/fb-final node tools/sighting.mjs` and `OUT=results/fb-final node tools/sighting-returns.mjs`. For the [control](evidence/fleet-brief/control.json) run the first script with `BUILD=/path/to/90fd16fd/Abyss.html OUT=results/fb-old` and `--prior-brief`. The [revision](evidence/fleet-brief/report.json) uses keyboard on Free patrol at 1440×900/120% and pointer on Intercept at 1920×1080/150%. Both check focus, elapsed time, stored bytes, the active Fleet track, the unavailable submission and Single preparation availability. 143 targeted tests passed, including delayed acceptance and the last second to request an update.

All ten checkpoint files matched their controls byte for byte. The [return comparison](evidence/fleet-brief/returns.json) preserved Intercept Kelda without the submission and ended the operation after the second accepted sighting without offering a third departure.

## Does W commit Break off?

The focused button owns Space. When Break off already has focus, W opens the live impact and a second W shows Sable. Neither key issues a patrol order. **Space at that point ends the attack.** A player expecting Space to pause could withdraw by mistake. The automated comparison can count commands but cannot tell how often people misread the focus ring during motion.

Ames, seed 7, 00:56. The first hit damaged Kelda at 00:52. A Single is ready and the escort is responding. Compare the [Break off focus](evidence/impact-commit/t-settled.jpg) and [Weapons focus](evidence/impact-commit/t-weapons.jpg) on the same return view. Both routes preserve the helm at 036°, 9 kn, 38 m. The clock remains paused until the explicit resume. At 00:58 the impact control is gone. Save and exit, reload the saved journal and check the objective, weapon availability and clock after Continue.

| Input path | Torpedo · 1440×900/120% | VLS · 1920×1080/150% | Patrol commands added |
| --- | --- | --- | --- |
| No camera, no activation | [Idle](evidence/impact-commit/t-idle.json) | [Idle](evidence/impact-commit/v-idle.json) | 0 |
| No camera, Space on Break off | [Direct](evidence/impact-commit/t-direct.json) | [Direct](evidence/impact-commit/v-direct.json) | 1 withdrawal |
| Break off focused, rapid W twice | [Rapid](evidence/impact-commit/t-rapid.json) | [Rapid](evidence/impact-commit/v-rapid.json) | 0 |
| Break off focused, settled W twice, Space | [Settled](evidence/impact-commit/t-settled.json) | [Settled](evidence/impact-commit/v-settled.json) | 1 withdrawal |
| W from Orders, Tab to Break off during review, W, Enter | [Tab](evidence/impact-commit/t-tab.json) | [Tab](evidence/impact-commit/v-tab.json) | 1 withdrawal |
| Weapons focused, W twice, Space | [Weapons](evidence/impact-commit/t-weapons.json) | [Weapons](evidence/impact-commit/v-weapons.json) | 0 |
| Pointer on the camera button both ways, then follow through expiry | [Clicks](evidence/impact-commit/t-pointer.json) | [Clicks](evidence/impact-commit/v-pointer.json) | 0 |
| Existing Orders and camera check | [Includes chart Space](evidence/impact-commit/t-orders.json) | [Orders](evidence/impact-commit/v-orders.json) | 0 |

The no-camera journals contain six commands before activation and seven after withdrawal. For each weapon, all equivalent branches must match the same journal byte for byte. The withdrawal command is dated 00:56 and leaves the round aboard. Without it, Launch remains available after Continue. Camera clicks move focus to the tracking control. Expiry moves it to Camera. Space after the Weapons return opens the drawer.

An independent Astra reviewer flagged two ways the harness could hide a failure. Locator activation can refocus a button, and inserting a clock advance between rapid inputs can mask a missed toggle. The new checks use native keyboard events after Tab, log trusted targets and control labels, and send rapid W presses without a wait between them. Both rapid runs reached the exterior by the second keydown. This does not test two requests while the renderer is loading or a failed WebGL request. A first pointer test at 1920 used Enter and was rejected by the event check. Both recorded pointer runs require mouse clicks.

Rebuild with `npm run build && npm run offline` and run from the repository root.

```sh
for mode in idle direct rapid settled tab weapons pointer
do
  OUT=results/commit-t-$mode COMMIT_CASE=$mode node tools/impact-status.mjs --pointer
  OUT=results/commit-v-$mode COMMIT_CASE=$mode WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --vls
done
OUT=results/commit-t-orders node tools/impact-status.mjs --focus --pointer
OUT=results/commit-v-orders WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --focus --vls
```

108 targeted tests passed. No runtime shortcut change. The next human test should ask what Space will do before activation during motion. Count unintended withdrawals separately from hesitation. No human, speech or M2 measurement here.

## What if the camera loads after I move focus?

Press W at 00:56 with Break off focused. While the exterior is loading, Tab to Orders. In [the original torpedo run](evidence/impact-loading/control.json), the camera took focus when it opened and Space returned to Sable. The [original VLS run](evidence/impact-loading/old-v.json) showed the same failure when the captain started on Orders, tabbed away and came back. Checking just the final button cannot distinguish those cases from leaving focus alone.

The camera now takes focus from Orders only when it remained there. The [torpedo](evidence/impact-loading/t-delayed.jpg) and [VLS](evidence/impact-loading/v-delayed.jpg) views show the newer Orders selection. Space opens Orders. A newer Break off selection also remains focused. It still requires activation. An Astra code reviewer checked focus restoration when closing the desk, listener cleanup and the separate lens return.

| Check | Torpedo · 1440×900/120% | VLS · 1920×1080/150% |
| --- | --- | --- |
| Tab to Orders during load | [Delayed](evidence/impact-loading/t-delayed.json) | [Delayed](evidence/impact-loading/v-delayed.json) |
| Leave Orders and return before load completes | [Refocus](evidence/impact-loading/t-refocus.json) | [Refocus](evidence/impact-loading/v-refocus.json) |
| Tab to Break off during load | [Newer focus](evidence/impact-loading/t-newer.json) | [Newer focus](evidence/impact-loading/v-newer.json) |
| Abort the ocean download and dismiss the error | [Chart](evidence/impact-loading/t-failed.json) | [Chart](evidence/impact-loading/v-failed.json) |
| Keep Orders focused throughout | [Orders and chart Space](evidence/impact-loading/t-orders.json) | [Orders](evidence/impact-loading/v-orders.json) |

Run `npm run build && npm run offline`. The delayed checks use the production split build served locally by Playwright. They hold the actual ocean module request until the new selection is verified on the chart. The failed check aborts that request. GPU loss remains untested. The ordinary controls use the single-file build.

```sh
for mode in delayed refocus newer failed
do
  OUT=results/il-t-$mode COMMIT_CASE=$mode node tools/impact-status.mjs --pointer
  OUT=results/il-v-$mode COMMIT_CASE=$mode WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --vls
done
OUT=results/il-t-orders node tools/impact-status.mjs --focus --pointer
OUT=results/il-v-orders WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --focus --vls
```

For the original use `DIST=/path/to/f44b5395/dist` and `--prior-loading` with the delayed torpedo and refocus VLS cases. All twelve 00:58 save hashes matched the corresponding no-camera control above. Neither focus movement nor the download failure added a patrol action. 108 targeted tests passed. Human prediction during motion, speech and M2 performance remain unverified.

## Who reported each contact?

#397 #352 #22 #102 #6 · Pursue Kelda. At 00:12 the [old watch header](evidence/contact-source/before.jpg) reports Tern and leaves Kelda's source unclear. The [new rows](evidence/contact-source/1440-mixed.jpg) keep Fleet on Kelda and Sonar on Tern. The source comes from the newest live report for that contact. Traffic stays observation only. Selecting Kelda leaves Sable under manual control.

The [pending update](evidence/contact-source/1440-pending.jpg) still credits Fleet. At [00:24](evidence/contact-source/1440-updated.jpg) Sable completes the update, the timer returns to 03:00 and Send becomes available. [Continue](evidence/contact-source/1920-restored.jpg) preserves the source and disabled acceptance receipt. The first wording “Sable update” wrapped at 120%. “Sable” keeps the selected row at 60 CSS pixels at 120% and 123 at 150% through the transition. Class names still wrap at 150%.

An independent Astra 6.3 reader reviewed the two 1440 captures without version labels. They identified Sable and select-only behavior in both, and could attribute Kelda to Fleet only with the new row. They found the unlabeled vessel classes ambiguous in both. This is one screenshot read. Human comprehension, speech output and Mac performance remain untested here.

Run `npm run build && npm run offline && OUT=results/source node tools/sighting.mjs --sources`. For the [control](evidence/contact-source/prior.json) set BUILD to the ccd48f73 offline HTML and add --old-rows. The [new run](evidence/contact-source/report.json) matches both control save hashes and command histories. Keyboard Sweep at 1440×900 120% and pointer Raider at 1920×1080 150% used the saved pursuit fixtures, a controlled clock and offline Chromium. The harness checks row text, accessible names, geometry, submission and restored state. The roster test covers focus, unchanged renders and expiry. All 112 targeted tests passed across theatre-ui-mutations, sighting, live-brief, contact-watch, launch-panel, ledger166, war-save and war-sim.

## Can I still send the report while inspecting Tern?

#397 #352 #22 #102 #6 · At 00:24 in Pursue Kelda, [the previous briefing](evidence/inspection/before.jpg) silently switched the topic to Kelda. A captain inspecting Tern lost the reminder about Sable’s unsent report. An independent Astra 6.3 reviewer reproduced this and found that selecting Petrel outside the pursuit orders also triggered a redundant request for a report.

[Battle orders at 120%](evidence/inspection/1440-inspection.jpg) now identify the inspected Sonar contact and preserve the separate choice to send Sable’s report. The captain must still select Kelda to send it. [At 150%](evidence/inspection/1920-inspection.jpg) both choices and the return button fit. Each choice repeats the selection instruction and the deadline unit wraps. Human readability and speech remain open.

Run `npm run build && npm run offline && OUT=results/inspection node tools/sighting.mjs --inspect`. For the [control](evidence/inspection/control.json) use BUILD pointing to b8f383b0 offline HTML and add --old-orders. [Offline Chromium results](evidence/inspection/report.json) cover Sweep by keyboard at 1440×900 and Raider by pointer at 1920×1080. Sonar at 00:00, select and update Kelda at 00:12, inspect Tern at 00:24. Opening and closing Battle orders preserves the clock, save, paused state and Tern selection and returns focus to the briefing button. Send stays hidden until Kelda is reselected. Both journals match the control after submission and Continue.

141 targeted tests passed. New live-brief tests cover both departures, rejected submission while inspecting Tern or neutral traffic, Petrel at 00:48, expiry and agreement with the public watch view. The two new cases failed before the fix.

## Did Fleet get the report while the crew was loading?

#397 #352 #22 #102 #6 · Reid, seed 7 at 00:12. An independent Astra 6.3 reviewer reproduced the mismatch in both action orders. The [previous briefing](evidence/prep-receipt/before.jpg) gave no clue whether Fleet had received the report. Battle orders now show the [unsent action](evidence/prep-receipt/1440-local.jpg) or [dated receipt](evidence/prep-receipt/1440-sent.jpg) after the round, target and manual launch instructions. Existing crew calls, threats and impact reports take precedence. The [restored briefing](evidence/prep-receipt/1920-sentReload.jpg) still shows four seconds left.

Run `npm run build && npm run offline && OUT=results/prep node tools/sighting.mjs --preparing`. For the [control](evidence/prep-receipt/control.json) point BUILD at 8cfa17a9 offline HTML and add --old-orders. [Results](evidence/prep-receipt/report.json) cover Sweep by keyboard at 1440×900 120% and Raider by pointer at 1920×1080 150%. Both offline Chromium runs prepared Single, checked Contacts, submitted once, saved and continued. Briefing return restored focus and preserved paused time. Both saved packets matched replay and the control hashes.

190 targeted tests passed. All three new round cases failed before the fix. Tests cover loaded rounds, delayed acceptance, refreshed tracks, standing down, rearming, off-selection rejection and priority of depth charge and helicopter warnings. One independent blind Astra 6.3 reader identified Sable, Kelda, the four-second wait and manual launch in both 1440 captures. Only the new capture established acceptance. The reader inferred that resuming advances preparation. Human play, speech and hardware performance remain unverified.

## Can I return to Sable before the impact camera loads?

#102 #38 #22 #385 #6 · Ames at 00:56. Two quick toggles previously returned to Sable only if the ocean loaded before the second input. With the production ocean module held back, both actions said “View impact” and the player ended up watching Kelda. An independent Astra 6.3 code review traced this to the check for an already visible exterior. Continue can arm tracking without a camera request, so the change identifies only an explicit tracking request.

The first input now offers “Return to Sable” while the module loads. The second changes the destination of that same request. The exterior applies the return before submitting its first frame. Automatic tracking and the patrol journal have no new commands.

| Two inputs while still on the chart | Previous view | New view | Input and save records |
| --- | --- | --- | --- |
| Torpedo · W twice · 1440×900 at 120% | [Impact](evidence/cold-return/old-t.jpg) | [Sable](evidence/cold-return/t.jpg) | [Before](evidence/cold-return/old-t.json) and [after](evidence/cold-return/t.json) |
| VLS · two clicks · 1920×1080 at 150% | [Impact](evidence/cold-return/old-v.jpg) | [Sable](evidence/cold-return/v.jpg) | [Before](evidence/cold-return/old-v.json) and [after](evidence/cold-return/v.json) |

Break off retains keyboard focus. Space would still activate it. Pointer focus stays on the camera button. Both return views preserve pause, the 036° heading, 9 kn and 38 m. The impact control expires at 00:58. Continue restores the prepared Single. Both save hashes match the no-camera journals above. Also checked [newer Orders focus](evidence/cold-return/delayed.json), [failed download](evidence/cold-return/failed.json) and [ordinary rapid return](evidence/cold-return/rapid.json). 168 targeted tests passed. These are Chromium automation checks with a controlled clock. Human judgments during motion, speech, GPU loss and M2 performance remain open.

Run `npm run build && npm run offline`, then the commands below. To reproduce the old camera destination on the first two cases, set DIST to the e12bdcfe split build and append --prior-loading.

```sh
OUT=results/cold-t COMMIT_CASE=cold node tools/impact-status.mjs
OUT=results/cold-v COMMIT_CASE=cold-pointer WIDTH=1920 HEIGHT=1080 SCALE=150 node tools/impact-status.mjs --vls
for mode in delayed failed rapid
do
  OUT=results/cold-$mode COMMIT_CASE=$mode node tools/impact-status.mjs
done
```

## When did Sable see Kelda?

#397 #352 #22 #6 · Reid observed Kelda at 06:00:12 UTC on 18 June and sent the report five seconds later. The [previous order](evidence/dated-sighting/before.jpg) showed only the transmission time beneath the following day's sailing date. [Contacts](evidence/dated-sighting/1440-accepted.jpg) now matches Battle orders on observation and acceptance. [Faslane](evidence/dated-sighting/1920-port.jpg) shows both UTC times when they differ. [Pursue Kelda](evidence/dated-sighting/1440-orders.jpg) identifies the original sighting by date and time. Fleet's new three-minute track starts on departure.

An independent Astra 6.3 reviewer traced the mismatch to the acceptance timestamp. A separate blind Astra reader identified the sailing time and three-minute window in both order captures, and could identify the sighting date and time only in the revision. Human readability and speech remain unchecked.

Run `npm run build && npm run offline`. Use `OUT=results/dated-new node tools/sighting.mjs --late` for [delayed submission](evidence/dated-sighting/report.json). For the [control](evidence/dated-sighting/control.json), set BUILD to the 53b14413 offline HTML, use a separate OUT and append --old-orders. Run `OUT=results/dated-same node tools/sighting.mjs` for [immediate submission](evidence/dated-sighting/immediate.json), then `OUT=results/dated-same node tools/sighting-returns.mjs` for [withheld and terminal reports](evidence/dated-sighting/returns.json).

Offline Chromium ran Free patrol by keyboard at 1440×900 120% and Intercept Kelda by pointer at 1920×1080 150%. Both returned with zero tonnes. Pursuit remained available through Continue. Withholding kept Intercept available and terminal acceptance created no third patrol. [Checkpoint comparisons](evidence/dated-sighting/hashes.json) cover five stages per mission. All ten delayed packets matched the previous build byte for byte. The ten immediate controls in docs/evidence/sighting use journal v106. Their hashes differ from v117, but all loaded and matched on seed, elapsed time and command history. 136 targeted tests passed, including UTC rollover and fractional service delay.

## Can I start at Sable’s Weapons station?

#397 #22 #352 #102 #6 · Open Weapons after Continue on Pursue Kelda. [Previously](evidence/fleet-magazine/before.jpg) choosing Heavy prompted the captain to select a live contact. The drawer left out the Fleet track and what would start the crew. With a live Fleet report, [the magazine](evidence/fleet-magazine/1440-choice.jpg) now names Kelda and directs the captain to Contacts. [Selecting Kelda](evidence/fleet-magazine/1440-selected.jpg) exposes the 180-second deadline. Press Heavy again to order preparation. [At 150%](evidence/fleet-magazine/1920-choice.jpg) the longer note wraps to four lines. [Continue](evidence/fleet-magazine/1920-resumed.jpg) restores the paused 24-second job.

An independent Astra 6.3 reviewer reproduced the gap from the saved patrol. A separate blind reader identified Sable, the cost and the two-hit effect in both 1440 captures. Only the revised capture told them where to select Kelda and whether work had started. They inferred that preparation requires the clock to run and could not tell when the stores are spent. This is a screenshot reading. Human play and speech remain open.

Run `npm run build && npm run offline && OUT=results/mag-new node tools/sighting.mjs --magazine`. For the [control](evidence/fleet-magazine/control.json) point BUILD at cbfdb996 offline HTML with a separate OUT and add --old-orders. [Offline Chromium results](evidence/fleet-magazine/report.json) cover keyboard Sweep at 1440×900 120% and pointer Raider at 1920×1080 150%, both continuing into Pursuit. Both save hashes match the controls. At 00:00 the only new commands are chooseRound heavy, select C05 and prepare heavy, in order. No survey or launch, six torpedoes aboard, and focus on the weapon subject after preparation. 147 targeted tests passed. The three new tests failed on the old drawer. They cover preference, lens, time limits, expired and undisclosed contacts and protected traffic.

## When does Heavy spend the upgrade?

#22 #397 #352 #102 #6 · Start with the Fleet report on Pursue Kelda. The [original drawer](evidence/launch-cost/before.jpg) named the cost but left the moment of commitment unclear. A blind Astra 6.3 reader could identify launch as the spending point on the [first revision](evidence/launch-cost/first-pass.jpg), but preferred the original wording about the two patrols. The [revised choice](evidence/launch-cost/1440-choice.jpg) says both. The [ready drawer](evidence/launch-cost/1920-ready.jpg) keeps the cost beside Stand down and Launch and associates it with the launch control for accessibility.

[Stand down](evidence/launch-cost/1440-cancelled.jpg) keeps six torpedoes and the upgrade. Prepare Heavy again, advance to 00:24, then launch manually. [Continue](evidence/launch-cost/1920-continued.jpg) restores five torpedoes, one VLS and the outgoing Heavy with 36 seconds to report. A hit is still pending.

Run `npm run build && npm run offline && OUT=results/spend-verified node tools/sighting.mjs --spend`. For the [control](evidence/launch-cost/control.json) point BUILD to d8809839 offline HTML, set a separate OUT and add --old-cost. The [Chromium runs](evidence/launch-cost/report.json) use 1440×900 120% keyboard and 1920×1080 150% pointer activation with N to advance both. Compare journal and launchedJournal before and after launch. The checks cover the visible launch control and its description, paused time, saved commands and stock across two reloads. 164 targeted tests passed including accepted, rejected and cancelled orders for Single, Heavy and VLS and clearing the description in other modes. Browser launch coverage here is Heavy only. Speech and human gameplay remain open.

All four save hashes matched the control. A fresh Astra reader of the final choice identified the unstarted preparation, cost at launch and shared limit. They flagged the Heavy highlight as potentially suggesting work had started and found “Fleet track” unclear in isolation.

## Does choosing Heavy start preparation?

For #22 and #397, Sable owns the weapon choice. A report in Contacts identifies a possible target. In the [control](evidence/choose-prepare/before.jpg), the same Heavy button saved a preference before selection and started crew work afterward. The [first pass](evidence/choose-prepare/first-pass.jpg) gave Single, Heavy and VLS separate Choose and Prepare verbs. An independent Astra reader given unlabeled versions understood the action but found the old diamond clearer for the existing choice.

The [revised magazine](evidence/choose-prepare/1440-choice.jpg) says “Heavy chosen. No weapon prepared.” The inset stripe stays with the choice while the focus outline follows the keyboard. After [selecting Kelda](evidence/choose-prepare/1440-selected.jpg), the action reads Prepare Heavy and loses the pressed state. A fresh Astra reader identified the controlled boat, objective, choice, unspent upgrade and next two actions. They were unsure where Prepare would appear or whether chart selection worked. This was a screenshot reading. Human play, native speech and M2 performance remain unverified.

Compare [choice](evidence/choose-prepare/1920-choice.jpg) and [order opportunity](evidence/choose-prepare/1920-selected.jpg) at 150%. Run `npm run build && npm run offline && OUT=results/choose-new node tools/sighting.mjs --spend`. For the [control run](evidence/choose-prepare/control.json), set BUILD to offline HTML from 180a9b8e, change OUT and add --old-buttons. The [Chromium runs](evidence/choose-prepare/report.json) cover 1440×900 at 120% with keyboard and 1920×1080 at 150% with pointer, using N for time. All three actions fit and have matching accessible verbs. All four journal hashes matched across preparation and launch, including Continue, Stand down and reordering. 164 targeted tests passed.

[Cold Waters, docked and at sea](COLD_WATERS_FIELD_NOTES.md) keeps inspection detail visible beside the available actions. Here, the launch cost stays visible beside the choices and describes the pressed button in inventory. A separate Astra code review caught the Petrel exception. When VLS is incompatible, “Prepare another round” now reflects the immediate crew order. The return-to-contact button is excluded from both the new typography and the three-button test.

The [separate patrol replay](evidence/choose-prepare/patrol.json) passed via `OUT=results/choose-war node tools/war-patrol.mjs` at 1440×900 120% and 1920×1080 100%, including the Heavy branch at 1920.

## Which rounds can Sable prepare now?

With the second patrol paused, select Kelda in Contacts and compare Battle orders with Sable’s Weapons station. The [control](evidence/fleet-preparation/before.jpg) says to choose a round even though the available buttons now order preparation. The [first pass](evidence/fleet-preparation/first-pass.jpg) listed options beside the track. A blind Astra reader preferred the control’s explicit instruction and wondered if Heavy still needed unlocking. The revised briefing keeps a direct instruction and labels the list “Available now”. A saved Heavy preference still requires a separate Prepare order.

A first test failed while inspecting Tern. The player must select Kelda before seeing its preparation list. Tests now cover that distinction, protected traffic, spent Heavy, VLS alone, remapped lens exit and the 4, 8 and 24 second boundaries. At 24 seconds Heavy is excluded unless an update will finish before expiry. At 8 seconds only Single fits without an update. Scope exit is offered for VLS only while the track supports it. The stock and lens boundary checks use simulated states.

Build with `npm run build && npm run offline`. Run `OUT=results/prep-final node tools/sighting.mjs --spend` and `OUT=results/prep-return node tools/sighting.mjs`. For the [control](evidence/fleet-preparation/control.json), point BUILD at offline HTML from 16b3e9d2 and add --old-brief to the spend run with a separate OUT. The browser uses keyboard activation at 1440×900 120% and pointer activation at 1920×1080 150%, with keyboard shortcuts for time and dismissal. No human, native speech or M2 performance result is inferred.

Compare [keyboard Orders](evidence/fleet-preparation/1440-selectedBrief.jpg) with [Weapons](evidence/fleet-preparation/1440-selected.jpg) and [pointer Orders](evidence/fleet-preparation/1920-selectedBrief.jpg) with [Weapons](evidence/fleet-preparation/1920-selected.jpg). A fresh Astra reader identified all three immediate choices, when to resume and how to submit Sable’s sighting. Both readers questioned whether Heavy needed a separate unlock. In this save it is already available. The effect of track expiry also remained unclear. These are open comprehension questions for Roadmap.

The [preparation replay](evidence/fleet-preparation/report.json) checked all three enabled buttons, Escape focus, paused time and saved state across briefing inspection. Both prelaunch and both postlaunch journal hashes match the control. 165 targeted tests passed.

The [campaign replay](evidence/fleet-preparation/return.json) checked the local sighting at 00:12 before and after Fleet acceptance, Continue, departure and the restored second patrol on the same offline build.

## What does Space do after a delayed return?

For #102, hold the ocean module while the paused captain at 00:56 issues two camera inputs. Release the download, wait for Sable and press Space without moving focus. Record trusted keydown and click events separately from saved patrol commands. Two outcomes repeat across both weapon types.

| Input during loading | Focus when Sable appears | Space at 00:56 | Torpedo | VLS |
| --- | --- | --- | --- | --- |
| W twice | Break off | One withdrawal, round retained | [Trace](evidence/cold-space/tk.json) | [Trace](evidence/cold-space/vk.json) |
| Two camera clicks | View impact | Impact reopens, zero patrol orders | [Trace](evidence/cold-space/tp.json) | [Trace](evidence/cold-space/vp.json) |

Compare [keyboard return](evidence/cold-space/x.jpg) with [after Space](evidence/cold-space/tk.jpg), and [pointer return](evidence/cold-space/y.jpg) with [after Space](evidence/cold-space/vp.jpg). Two independent Astra readers of the pointer return predicted that Space would resume time. Both cited the play icon. One also read the keyboard return and correctly predicted withdrawal from the offset focus ring. These stills establish a prediction error in the pointer case. They cannot measure accidental withdrawal in motion. Ask human players what they expect before pressing Space. Speech, GPU loss and M2 performance remain open.

Native controls are unchanged. Both paths stay paused with the same helm. The test then explicitly resumes through 00:58, saves and checks Continue. The two withdrawal hashes match the [torpedo](evidence/impact-commit/t-direct.json) and [VLS](evidence/impact-commit/v-direct.json) direct activations. The two camera-only hashes match the [torpedo](evidence/impact-commit/t-idle.json) and [VLS](evidence/impact-commit/v-idle.json) idle controls. 114 targeted tests passed.

Run `npm run build` for the split production assets. The test holds the real ocean request using Playwright routing. Use the following commands for each mode.

```sh
for mode in cold cold-pointer
do
  COMMIT_CASE=$mode OUT=results/t-$mode node tools/impact-status.mjs --space-after-return
  COMMIT_CASE=$mode WIDTH=1920 HEIGHT=1080 SCALE=150 OUT=results/v-$mode node tools/impact-status.mjs --space-after-return --vls
done
```

## Did Fleet receive the sighting after launch?

#397 #352 #22 #6 #102 · On 9f6f0e20, Battle orders showed the same [VLS countdown](evidence/outgoing-receipt/before.jpg) before and after Fleet accepted the sighting. Contacts recorded the receipt. A captain checking the attack could lose track of the separate choice to submit intelligence.

Compare [Single before submission](evidence/outgoing-receipt/1440-local.jpg) and [after](evidence/outgoing-receipt/1440-sent.jpg) at 00:16, then [VLS before submission](evidence/outgoing-receipt/1920-local.jpg) and [after Continue](evidence/outgoing-receipt/1920-sentReload.jpg) at 00:20. The observation remains dated 00:12. The weapon outcome is pending. An independent Astra reader correctly distinguished both states and could not determine the receipt from the old screen. They found “report” briefly ambiguous on Free patrol. The deadline still wraps at 150%. Human play and native speech remain open.

Run `npm run build && npm run offline && OUT=results/receipt-live node tools/sighting.mjs --outgoing`. For the [control](evidence/outgoing-receipt/control.json), set BUILD to the previous offline HTML, change OUT and append --old-orders. The [new run](evidence/outgoing-receipt/report.json) starts with a prepared round, launches manually, submits once, saves and continues. Both journal hashes match. Sweep uses keyboard at 1440×900 120% and Raider uses pointer at 1920×1080 150%. Escape restores briefing focus. The [preparation replay](evidence/outgoing-receipt/preparing.json) also passed with --preparing.

Three regression cases failed before the change. All 168 targeted tests passed afterward. Single, Heavy and VLS retain the outgoing countdown ahead of the sighting. Depth-charge and helicopter warnings suppress both unsent and accepted reminders, including after launch. Browser coverage here is Single and VLS.

## Can I predict Space after two camera clicks?

#102 #38 #22 #385 #8 · At 00:56 the second click returns to Sable with View impact still focused. Native Space activates that button while time stays paused. The impact action now reserves a keycap slot before focus. A gold outline and Space appear on focus regardless of input device. W remains visible. The action marker comes from the same public state as the button label. It clears on follow, a pending request to follow, loss of visibility or expiry. Neither the binding nor the focus policy changed.

Four fresh Astra readers each saw one still, with the same question about pressing Space. Both control readers cited the play icon. Both revised readers cited the Space keycap and recognized the competing pause cue. One prediction per cell cannot establish a human error rate.

| Paused return | 301293f0 | Reserved keycap |
| --- | --- | --- |
| Torpedo · 1440×900 at 120% | [Resume](evidence/impact-keycap/t-before.jpg) | [View impact](evidence/impact-keycap/t-after.jpg) |
| VLS · 1920×1080 at 150% | [Resume](evidence/impact-keycap/v-before.jpg) | [View impact](evidence/impact-keycap/v-after.jpg) |

The settled checks press Space immediately after returning. They then use Home and Tab away and back to compare geometry. The delayed checks click the original button center twice while the ocean module is held. The chart checks compare focus with blur. The keyboard cases keep Break off focused or reach it deliberately with Tab during review. Check the focused action before pressing Space in a human motion test. Record unintended withdrawal separately. Native speech and M2 performance remain open.

Rebuild with `npm run build && npm run offline`. Repeat the commands with WIDTH=1920 HEIGHT=1080 SCALE=150 and --vls. For the VLS settled comparison add --rebind to put pause on X. For the old settled build use BUILD pointing to 301293f0 offline HTML and add --prior-cue. Use separate OUT directories.

```sh
COMMIT_CASE=pointer OUT=results/cue-t node tools/impact-status.mjs --cue --space-after-return
COMMIT_CASE=cold-pointer OUT=results/keycap-t-cold node tools/impact-status.mjs --cue --space-after-return
COMMIT_CASE=cold OUT=results/keycap-t-kbd node tools/impact-status.mjs --cue --space-after-return
COMMIT_CASE=tab OUT=results/keycap-t-tab node tools/impact-status.mjs --cue
```

The comparison stills predate the final restriction to the patrol interface, where Space activates focused buttons. The final build was checked again on both patrol layouts. The focused button measured 183.875 × 30.391 CSS pixels. Its bounds were identical on blur, and the strip cleared the timer, Orders, crew call and camera label. The reserved space increases the width of the unfocused action compared with the old build. The action can still move when the view changes between chart and exterior.

| Verified traces | Torpedo | VLS |
| --- | --- | --- |
| Previous pointer control | [120%](evidence/impact-keycap/t-base.json) | [150%](evidence/impact-keycap/v-base.json) |
| Settled pointer and Space | [120%](evidence/impact-keycap/t-settled.json) | [150%, X pauses](evidence/impact-keycap/v-settled.json) |
| Delayed pointer and Space | [120%](evidence/impact-keycap/t-cold.json) | [150%](evidence/impact-keycap/v-cold.json) |
| Delayed keyboard and Space | [120%](evidence/impact-keycap/t-kbd.json) | [150%](evidence/impact-keycap/v-kbd.json) |
| Tab to Break off and Enter | [120%](evidence/impact-keycap/t-tab.json) | [150%](evidence/impact-keycap/v-tab.json) |

All eight revised journals and two old controls matched their corresponding no-camera saves at 00:58 and after Continue. Camera activations issued zero patrol orders. Each deliberate withdrawal recorded exactly one Break off at 00:56. 124 targeted tests passed.

## Does Continue distinguish the two sighting decisions?

#397 #352 #22 #6 #102 · The [previous Continue preview](evidence/unsent-continue/before.jpg) was identical for both decisions on both departures. An independent Astra reader could not tell if Fleet had received the report. With the new previews they identified each state correctly and understood that a hit was still unconfirmed. This was one blind reading of three 1440 stills.

| Reid, seed 7 | Sable kept the sighting | Fleet received it | Weapon outcome pending |
| --- | --- | --- | --- |
| Free patrol, 00:16 | [Preview](evidence/unsent-continue/1440-privatePreview.jpg) · [Save](evidence/unsent-continue/sweep-unsent.json) | [Preview](evidence/unsent-continue/1440-acceptedPreview.jpg) · [Save](evidence/unsent-continue/sweep-accepted.json) | Single, 36 s |
| Intercept Kelda, 00:20 | [Preview](evidence/unsent-continue/1920-privatePreview.jpg) · [Save](evidence/unsent-continue/raider-unsent.json) | [Preview](evidence/unsent-continue/1920-acceptedPreview.jpg) · [Save](evidence/unsent-continue/raider-accepted.json) | VLS, 24 s |

Start at 00:12 with Kelda selected. Prepare a round, advance with N, launch manually and save without submitting. Continue, check Battle orders, submit once, save and Continue again. All four hashes matched the previous build. Each pair differs by exactly one submitSighting command at the same paused second. Contacts disables further submission. The preview omits routine sighting status during urgent crew calls. Accepted receipts survive local track expiry. The stale unsent reminder disappears.

Run `npm run build && npm run offline && OUT=results/unsent-new node tools/sighting.mjs --paired`. For the [control](evidence/unsent-continue/control.json) set BUILD to offline HTML from 6fee779b, change OUT and add --old-preview. The [new run](evidence/unsent-continue/report.json) used keyboard activation at 1440×900 120% and pointer activation at 1920×1080 150%. Both use keyboard time and dismissal controls. Four test cases failed before the change and 205 targeted tests passed after it. Human play, native speech and M2 performance remain open.

## Can I break off while Fleet acknowledges a sighting?

For #397 #352 #22 #6 #102, open Sable’s Weapons and Contacts together on the chart. Send the 00:12 Kelda sighting while a second Single is in the water. The pending outcome stays 36 seconds away. The [original receipt](evidence/urgent-receipt/before.jpg) used the dimmed button appearance. A blind Astra reader preferred the left rule and mint text of the revised receipt. The button still disables immediately and focus goes to Close. It remains a disabled button in the accessibility tree. Native speech and human testing remain open.

The original two-line receipt moved Convoy by 21.3125 CSS pixels at 120% and 27.0625 at 150%. Reserving two lines exposed a further 0.03125 pixel rounding difference at 150%. The final minimum height includes one pixel of clearance. Break off was clear in the control. Its position must stay fixed across acknowledgement and Continue.

| Warning and input | Send | Receipt | After withdrawal |
| --- | --- | --- | --- |
| Depth charges at 01:04, keyboard | [Before](evidence/urgent-receipt/1440-keyboard-before.jpg) | [Accepted](evidence/urgent-receipt/1440-keyboard-receipt.jpg) | [Sable clear](evidence/urgent-receipt/1440-keyboard-withdrawn.jpg) |
| Helicopter at 02:28, pointer | [Before](evidence/urgent-receipt/1920-pointer-before.jpg) | [Accepted](evidence/urgent-receipt/1920-pointer-receipt.jpg) | [Hunt continues](evidence/urgent-receipt/1920-pointer-withdrawn.jpg) |

Run `npm run build && npm run offline && OUT=results/urgent-fixed node tools/sighting.mjs --urgent`. For the [control](evidence/urgent-receipt/control.json) point BUILD at eab1fb81 offline HTML, change OUT and add --old-receipt. The [chart checks](evidence/urgent-receipt/report.json) use both 1440×900 at 120% and 1920×1080 at 150%, muted with captions on. Each warning uses the same input method at both sizes. Sample nine points on Break off before and after sending and again after Continue. Activate it by Tab and Space or click its original center. Compare journal commands, pause, helm and the surviving weapon countdown.

All four cases showed zero movement on submission. The eight saved journal hashes matched the control. Each withdrawal added one Break off. The [quiet comparison](evidence/urgent-receipt/quiet.json) with --paired retained all four previous save hashes. 124 targeted tests passed. A reader flagged partially covered exit markers while both stations are open and uncertainty about whether early withdrawal ends the depth-charge threat. Camera pose and M2 throughput were outside this check.

## What changes when the escort drops its charges?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [Previous warning](evidence/escort-warning/control.jpg) · [19 seconds left](evidence/escort-warning/early.jpg) · [18 seconds left](evidence/escort-warning/splash.jpg) · [Torpedo away](evidence/escort-warning/outgoing.jpg)

At 01:27, Break off stops the escort attack immediately. One second later the charges are in the water. Breaking off still prevents damage, and the countdown continues. Sable keeps its helm orders either way. Preparation is cancelled with the round kept, and launched weapons continue. The crew call, Battle orders and Continue share the distinction. No simulation or save changes.

The [Cold Waters footage at 13:13](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=793s) keeps corner panels stationary through changing reports. Applying [recognition over recall](https://www.nngroup.com/articles/ten-usability-heuristics/), the warning pairs the consequence and helm state with the decision. A blind Astra 6.3 reader correctly distinguished the two new frames and wondered whether the old one required manual steering to escape. The reader still questioned whether “End attacks” referred to Sable or the enemy and whether charges would detonate. The three frames had no outgoing round. Test that distinction with players during motion. No human, speech, M2 or competitive result claimed.

Rebuild baba5cd8 with `npm run build && npm run offline` and retain its HTML. Rebuild this revision the same way. Use this revision's harness for both.

```sh
BUILD=/tmp/escort-warning-base.html OUT=results/warning-old node tools/escort-choice.mjs --prior-warning
OUT=results/warning-new node tools/escort-choice.mjs --warning
OUT=results/warning-urgent node tools/sighting.mjs --urgent
```

At splash the [control](evidence/escort-warning/control.json) moved Break off 28 CSS pixels right and 17 down. In the [replay](evidence/escort-warning/report.json) the button kept its bounds and all nine sampled points on the 1440×900 chart at 120% and 1920×1080 exterior at 150%. This covers the pictured text and scales. Different wrapping could still move the button. Early withdrawal, splash and late withdrawal matched all six control save hashes after saving and restoring. The [urgent replay](evidence/escort-warning/urgent.json) matched eight [previous journal hashes](evidence/urgent-receipt/report.json) across Fleet submission and withdrawal. 178 focused tests passed.

## Who stops firing when I break off?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [Previous button](evidence/escort-warning/outgoing.jpg) · [New button](evidence/withdrawal-label/round.jpg) · [Watch at sea](evidence/withdrawal-label/watch.jpg)

Reid, 01:04. Fleet has accepted the Kelda report. Sable has a torpedo out with 36 seconds to its report and 42 seconds to the escort strike. “Break off · No launches until port” describes the cost to the player. The warning above it covers the immediate threat and the weapon already underway. At 02:28 the same order leaves the helicopter hunting. Continue states the launch restriction when the decision is available.

Two independent Astra 6.3 readers each saw one unnamed still and predicted the consequences. The old label led one to expect both parties to stop attacking for the patrol. The new label led the other to expect their own launches to be blocked until port. Both expected the torpedo to continue and manual helm orders to stand. The second reader was unsure whether the escort might attack again. This is a small comprehension check. Human motion, speech and M2 performance remain untested.

After `npm run build && npm run offline`, run each command from the repository root.

- `node tools/sighting.mjs --urgent` checks the [outgoing weapon and Fleet receipt](evidence/withdrawal-label/urgent.json) by keyboard and pointer at 1440×900/120% and 1920×1080/150%. Save and Continue before issuing one withdrawal. Compare journal and withdrawnJournal with the [previous runs](evidence/escort-warning/urgent.json).
- `node tools/escort-choice.mjs --warning` checks [early and late decisions and splash](evidence/withdrawal-label/escort.json) against the [previous saves](evidence/escort-warning/report.json).
- `node tools/watch-decision.mjs --hunt` checks [Watch](evidence/withdrawal-label/watch.json) on chart and exterior at both settings. Close Watch, break off, save, reload and verify the hunt continues.

All 14 browser runs passed. Six escort and eight urgent journal hashes matched the previous builds. The revised target is 291 CSS pixels wide, down from 299. Its bounds held across submission, Continue and splash within the tested scenarios. 178 focused tests passed.

## Does a second click return to Sable?

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) · #38 #22 #385 #8. Reid at 00:56, simulation paused, with a fresh preparation and Break off available. Earlier tests clicked the center of each button after finding its new location. This test clicks twice at one screen point, 90% across and 25% down the original View impact button. The first opens the impact camera. The second should return to Sable.

| Weapon and desktop | ba2e573e second click | Revised first click | Revised second click |
| --- | --- | --- | --- |
| Torpedo · 1440×900 at 120% | [Sea](evidence/impact-target/t-miss.jpg) | [Impact](evidence/impact-target/t-follow.jpg) | [Sable](evidence/impact-target/t-return.jpg) |
| VLS · 1920×1080 at 150% | [Sea](evidence/impact-target/v-miss.jpg) | [Impact](evidence/impact-target/v-follow.jpg) | [Sable](evidence/impact-target/v-return.jpg) |

The exterior view hid the subject and moved the strip down. Return shifted left by 61 or 45 CSS pixels and down by 15. Only four of nine points in the original button still worked. During impact review the strip now retains the weapon and subject and uses the same top position and button dimensions across views. This repeats the target name in the camera label. Ordinary weapon tracking still uses the shorter exterior strip. The Space cue remains specific to focused View impact.

Two independent Astra readers of the original keyboard return correctly predicted that focused Break off would activate. A third saw the revised VLS pair, identified Sable as the controlled submarine throughout and predicted Space would reopen impact after returning. During impact the reader expected Space to resume despite Return to Sable owning focus. Test that prediction separately. The reader also flagged repeated camera wording and duplicate threat timers. Human motion, speech and M2 performance remain open.

Build with `npm run build && npm run offline`. Use this revision's harness for both builds. Keep the ba2e573e offline HTML for the first command. Repeat with WIDTH=1920 HEIGHT=1080 SCALE=150 and --vls, adding --rebind for the revised settled pointer run. Swap desktop settings for the additional settled runs. Use separate OUT directories.

```sh
BUILD=/tmp/focus-base.html COMMIT_CASE=pointer OUT=results/edge-old-t node tools/impact-status.mjs --cue --old-edge
COMMIT_CASE=pointer OUT=results/edge-new-t node tools/impact-status.mjs --cue --edge --space-after-return
COMMIT_CASE=cold-pointer OUT=results/edge-cold-t node tools/impact-status.mjs --cue --edge --space-after-return
COMMIT_CASE=tab OUT=results/edge-tab-t node tools/impact-status.mjs --cue
```

[Traces](evidence/impact-target) · t and v identify torpedo and VLS. The two old runs assert the reproduced miss. All six revised pointer runs kept the 184 × 31 CSS pixel button at the same coordinates, passed nine hit checks, returned to Sable and reopened impact on Space without issuing orders. Both Tab runs deliberately issued one withdrawal. Eight Continue hashes matched the respective [previous pointer and Tab runs](evidence/impact-keycap). 111 focused tests passed.

## What does Space do during impact?

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) · #38 #22 #385 #8. At 00:56, click View impact once. The same button becomes Return to Sable. Space returns to Sable and a second Space opens impact again. The game remains paused throughout. The focus ring now follows the button through both actions. The Space keycap still belongs only to View impact. The Home and W labels and native dispatch are unchanged.

Each of four Astra 6.3 readers saw one unnamed screenshot and predicted one press of Space. The original stills matched the new control captures byte for byte. The revised readers both cited the focus ring. One observation per cell is directional evidence only. Prediction in motion, accidental withdrawal rates, human speech checks and M2 performance remain unverified.

| Camera on Kelda | Original prediction | With focus ring |
| --- | --- | --- |
| Torpedo · 1440×900 at 120% | [Resume](evidence/impact-target/t-follow.jpg) | [Return to Sable](evidence/impact-home-focus/t.jpg) |
| VLS · 1920×1080 at 150%, pause rebound to X | [Return to Sable](evidence/impact-target/v-follow.jpg) | [Return to Sable](evidence/impact-home-focus/v.jpg) |

Build 843fd6ec with `npm run build && npm run offline` and retain its HTML. Build the revision the same way. Run these from the revision. For the two control runs point BUILD at the retained file, add --prior-ring and use separate OUT directories.

```sh
COMMIT_CASE=pointer OUT=results/home-ring-t node tools/impact-status.mjs --cue --edge --space-home --space-after-return
WIDTH=1920 HEIGHT=1080 SCALE=150 COMMIT_CASE=pointer OUT=results/home-ring-v node tools/impact-status.mjs --cue --edge --space-home --space-after-return --vls --rebind
```

[Four browser traces](evidence/impact-home-focus) · Each weapon pair matched on native input events, all sampled geometry, helm orders, visible camera, time, saved journal hash and weapons after Continue. Focus left the control on Tab and the ring cleared on expiry at 00:58. No patrol commands were added. 111 focused tests passed.

## Whose weapon is running when Fleet replies?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #352 #22 #6 #102. [Original VLS](evidence/fleet-navigation/before.jpg) · [Your VLS](evidence/fleet-navigation/after.jpg) · [Your torpedo](evidence/fleet-navigation/torpedo.jpg)

Two fresh Astra readers each saw one unnamed VLS screenshot. Both understood that Fleet accepted a sighting and that the hit was still unconfirmed. The original reader questioned who had launched the weapon and whether Fleet triggered it. The revised reader attributed it to Sable, but questioned whether 24 seconds marked impact or report delivery. Both were unsure whether Space would resume or close Contacts. Test that separately. This was a still comparison, with no human motion, speech or hardware result.

Reid seed 7. Select Kelda at 00:12. On Intercept Kelda prepare and launch VLS at 00:20. On Free patrol launch a single torpedo at 00:16. Inspect Battle orders, save, read Continue, resume, submit the sighting, inspect orders, save and resume again. The previous paired test let Playwright focus the requested button directly. The new keyboard route presses Tab until the control actually has focus, Space for Contacts and Send, Enter for other buttons, N to advance and Escape to dismiss. The pointer route uses the same keyboard timing and menu shortcuts. Each departure uses both inputs at 1440×900/120% and 1920×1080/150%.

The keyboard route takes eight Tab presses from the Contacts close button to Send at both scales. The full test includes two saves, two reloads and four visits to Battle orders. It takes 112 Tab presses for VLS and 110 for the torpedo. Reachability alone leaves substantial room to improve navigation.

Build with `npm run build && npm run offline`, then run the following. For the control use BUILD pointing to 88be0abb offline HTML, a separate OUT and --prior-owner. The original control run predates the explicit title and strip checks. The [launch checks](evidence/fleet-navigation/launch.json) include Heavy, Single, VLS and cancellation at both scales.

```sh
OUT=results/owner-nav node tools/sighting.mjs --navigation
OUT=results/owner-launch node tools/launch-call.mjs
```

All eight [revised navigation runs](evidence/fleet-navigation/report.json) matched the corresponding [control](evidence/fleet-navigation/control.json) on both journal hashes, inputs, receipt geometry, previews and Tab counts. The accepted command was the only difference from keeping the report. The disabled receipt stayed visible after Continue. Focus moved to Close after acceptance and returned to Contacts on dismissal. The revised strip cleared the timer and objective. Eight launch and cancellation checks and 133 focused tests passed. Human play and M2 performance remain unverified.

## Can I reach Send without cycling through every contact?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #352 #22 #6 #102 · [Keyboard hint](evidence/fleet-focus/hint.jpg) · [Send focused](evidence/fleet-focus/focused.jpg) · [After expiry](evidence/fleet-focus/expired.jpg)

When Contacts opens, Close still has focus. With an eligible local Kelda sighting, Down from Close focuses Send in one press. Up from Send returns to Close. Space or Enter on Send is a separate decision. The shortcut disappears after acceptance or expiry. The sensors and live contact list retain their order. A blind Astra reader understood that Down would only move focus and leave the game paused.

Run `npm run build && npm run offline` then the following. The first command replays the [original Tab route](evidence/fleet-navigation/report.json) with the additional focus check. It tries Down, Up and Down before activation, so the zero Tab count for Send records an already focused control. Other Tab counts cover the longer save and reload procedure.

```sh
OUT=results/fleet-jump node tools/sighting.mjs --jump
OUT=results/fleet-expire node tools/sighting.mjs --jump-expiry
OUT=results/fleet-jump-urgent node tools/sighting.mjs --urgent
```

The [expiry check](evidence/fleet-focus/expiry.json) opens Contacts by targeting the opener directly, verifies Shift+Down and the normal Tab path, then moves to Send at 03:11. X resumes the clock. At 03:12 focus returns to Close. Down cannot recall the expired order. Space closes Contacts and restores focus to its opener. Both layouts kept sensor bounds and stored saves intact. The hint is visual. Native screen reader announcements and human performance remain unverified.

[Eight paired navigation runs](evidence/fleet-focus/fleet-jump.json) matched all 16 prior journal hashes and receipt bounds. [Four urgent replays](evidence/fleet-focus/fleet-jump-urgent.json) kept Break off available and matched all eight [previous hashes](evidence/withdrawal-label/urgent.json). 139 focused tests passed.

## What did Fleet offer at the first return?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #352 #22 #6 #102 · [Control](evidence/fleet-payoff/before.jpg) · [First trial](evidence/fleet-payoff/after.jpg) · [Revised report](evidence/fleet-payoff/1440-port.jpg) · [Orders](evidence/fleet-payoff/1440-orders.jpg)

Reid can return with zero confirmed tonnage and still change Fleet orders. Continue and the patrol report now name Pursue Kelda when the next board offers it. Choosing that patrol grants a three-minute track starting at departure. Inspection and the overnight wait cost none of it. Hunt Petrel remains selected when available. A captain who keeps that assignment receives no starting track.

Two independent Astra readers saw one unlabeled legacy still apiece. The control reader saw Heavy availability and could not identify the report's benefit. The first trial reader correctly chose Review Next Orders → Pursue Kelda but could not place the start of the timer. Both questioned the relationship to Heavy. The [first trial overflowed](evidence/fleet-payoff/overflow.jpg) at 1920×1080 and 150% with the full service record. The revision uses the existing departure spacing, separates the store reminder and names the start of the track.

Two further reviews informed the revision. [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/give-a-clear-indication-that-interactive-elements-are-interactive/) calls for distinguishable controls. Review leads to a choice and only Accept and Sail commits it. The [Cold Waters field notes](COLD_WATERS_FIELD_NOTES.md) distinguish reviewing orders from continuing a course. In the [Silent Hunter IV review](SH4_REVIEW.md#why-start-another-patrol), a report can change a captain's plans. Our test asks what the player can choose because of the sighting. These are design references and still predictions. Human comprehension and comparative gameplay preference remain open.

Rebuild with `npm run build && npm run offline`. To repeat the control, build revision 397c8388 separately and point BUILD to its offline HTML.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/payoff-base node tools/fleet-payoff.mjs --baseline
OUT=results/port-final node tools/fleet-payoff.mjs
OUT=results/port-current node tools/sighting.mjs
node --test --test-concurrency=2 sighting.test.js war-*.test.js captain-*.test.js convoy-history.test.js off-assignment.test.js petrel-reassignment.test.js escort-choice.test.js live-brief.test.js
```

A third independent reader saw the [revised legacy report](evidence/fleet-payoff/revised.jpg) and predicted the correct choice, duration and start time. They could not tell if Heavy was earned or if skipping the pursuit would preserve the offer. Heavy is a campaign store. This operation ends after the second patrol.

The [current no-fire check](evidence/fleet-payoff/current.json) uses simulation checkpoints before submission and just before returning. It drives the intervening UI in offline Chromium. [Continue](evidence/fleet-payoff/1920-menu.jpg) and the [150% return](evidence/fleet-payoff/1920-port.jpg) both fit. Intercept Kelda remains incomplete. The sighting earns a new option without credit for a sinking.

[Control](evidence/fleet-payoff/control.json) and [revision](evidence/fleet-payoff/report.json) matched across 14 paired cases at 1440×900/120% with keyboard activation and 1920×1080/150% with pointer activation. All reports fit. The 12 departures matched save hashes and reloaded at 00:00. Eight offers yielded six pursuits with 180 seconds and two Hunt Petrel departures without the track. Two terminal cases had no departure. The harness uses archived journals for the unarmed and terminal comparisons. For armed returns it simulates submission with Heavy underway before opening the resulting journal in Chromium. [Petrel sunk](evidence/fleet-payoff/petrel.jpg) keeps pursuit available. [Kelda sunk](evidence/fleet-payoff/kelda.jpg) keeps the receipt and removes pursuit. 441 focused tests passed.

## What can Sable launch after service?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · #352 #22 #6 #102 · [Port](evidence/sable-stores/port.jpg) · [Orders before](evidence/sable-stores/before.jpg) · [Orders after](evidence/sable-stores/after.jpg) · [Weapons](evidence/sable-stores/weapons.jpg)

The earlier first-return test left readers wondering whether the sighting earned Heavy. An independent review also found a conflict at sea. On a [saved return](evidence/sable-stores/retained.json) where Ames spent three Singles, Petrel sank and Kelda went for repairs. The second patrol had no listed target. [Orders called Heavy available](evidence/sable-stores/control.json) in both layouts, while the briefing called it retained and Weapons disabled the launch. Earlier empty-roster tests had spent Heavy.

Sable's service record now groups Heavy with the retained torpedoes. A launch consumes one of those torpedoes. The Fleet paragraph deals only with the next assignment. Older journals without a service record keep their own store line. At sea, Orders uses the same remaining targets as the briefing. A contact's classification still depends on a live report. No new target information comes from the camera.

Two independent Astra readers saw different first-trial screens. The port reader identified the reward, its start time, six torpedoes and one Heavy launch. They questioned whether Heavy would draw from the six. The [Orders reader](evidence/sable-stores/trial.jpg) saw the VLS restriction but wondered whether they could fire torpedoes manually. The revision names the launch cost at port and says launch is disabled when there are no listed targets.

Run `npm run build && npm run offline`, then use the commands below. The archived control used the first service grouping with main.js still at 523b3638. The retained case goes through Standing down and has no service reminder. A separate offline build of 523b3638 can replay the same Orders discrepancy.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/stock-control node tools/next-hunt.mjs --baseline --retained
OUT=results/stock-next node tools/next-hunt.mjs
OUT=results/stock-drive node tools/faslane-service.mjs --drive
OUT=results/stock-current node tools/sighting.mjs
node --test --test-concurrency=2 faslane-service.test.js reid-yard.test.js war-sim.test.js war-save.test.js sighting.test.js captain-*.test.js live-brief.test.js launch-panel.test.js
```

A fresh Orders reader now predicted that no launch was possible. They were unsure whether “1 VLS” referred to a round or a launcher. A second port trial clarified the cost but left the number of Heavy uses unclear. The final port reader predicted five torpedoes before launch, four after, and no Heavy launches remaining. They questioned whether the allowance resets on sailing. The [drive checks](evidence/sable-stores/drive.json) verify that the orders preview shows one launch left and that Weapons can select Heavy after reloading. These readings used independent Astra agents and single stills. Human comprehension remains unmeasured.

For a matching save control, use revision 523b3638's loadCaptain, startWarPatrol and saveWar. Load each source journal listed in tools/next-hunt.mjs, start sweep and save the departure with the initial manual input from captain-flow.js. [Expected SHA-256 values](evidence/sable-stores/parent.json) cover the full serialized save. An older comparison in sable-next-hunt/after.json has different second-departure hashes in four of the six older cases. Only the two empty cases matched that historical build.

The final offline build passed all [14 Free patrol departures](evidence/sable-stores/next.json), four drive returns and [two sighting routes](evidence/sable-stores/current.json). Keyboard and pointer checks used 1440×900/120% and 1920×1080/150%. Every Free patrol departure matched the corresponding parent hash, including the eight that differed from the older archive. Orders agreed with the briefing after reload. The [sighting report](evidence/sable-stores/sighting.jpg) kept both the launch cost and Fleet offer visible. The focused suite passed 447 tests before the final cost wording. All 17 service and war save tests were repeated and passed after that edit.

## Can I still choose Kelda after sailing for Petrel?

[#5](https://github.com/bpuryear/abyss-hunters/issues/5#issuecomment-7843129527) · #397 #352 #102 #6 · [Before](evidence/final-assignment/before.jpg) · [After](evidence/final-assignment/after.jpg)

Reid returned to Faslane with a Kelda sighting. Hunt Petrel remains selected when both targets are available. Selecting another assignment only changes the preview. Back returns to the report. Reopening the board restores the default. Lock final assignment and sail commits patrol 2 of 2. Only Pursue Kelda starts with the 180-second Fleet track. If Reid chooses Hunt Petrel, sinking Kelda still earns tonnage and cannot complete the hunt.

The heading, end-of-operation check and journal limit now use the same patrol count. The first board retains War orders and Accept and sail. The optional Free patrol after stand-down uses the final departure label too. Its brief no longer refers to the old button. No confirmation dialog was added.

Two independent Astra readers saw one still apiece. Both identified Hunt Petrel and could change their selection. The control reader could not tell whether Kelda would still be offered later. The revised reader understood that the offer would lapse and distinguished tonnage from assignment credit. They inferred that returning would end the campaign and were unsure what the time limit did. Human understanding of the operation boundary and screen reader announcements remain unverified.

Build 4fcdc435 separately for the control. Run `npm run build && npm run offline` on the revision and use the same harness for both. The current return is generated by the simulator with seed 7, Free patrol, Sonar, submission at 00:12 and Guide. Browser interaction starts from the saved return. The original `--baseline` switch remains for the earlier Fleet reward comparison.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/final-control node tools/fleet-payoff.mjs --prior-board
OUT=results/final-board node tools/fleet-payoff.mjs
OUT=results/final-stand node tools/stand-down.mjs
OUT=results/final-drive node tools/faslane-service.mjs --drive
node --test --test-concurrency=2 war-save.test.js sighting.test.js faslane-service.test.js war-sim.test.js reid-yard.test.js captain-save.test.js
```

[Control](evidence/final-assignment/control.json) and [revision](evidence/final-assignment/board.json) matched across 20 paired cases. Both first boards and both terminal reports kept their text. All 18 departures matched assignment lists, starting track, save hash and Back geometry. No overflow at 1440×900/120% keyboard or [1920×1080/150% pointer](evidence/final-assignment/pursuit.jpg). Eight pursuit departures got the track. [Four stand-down returns](evidence/final-assignment/stand.json) and [four drive returns](evidence/final-assignment/drive.json) also passed. 78 tests passed, including guided returns from all three choices using [Reid’s journal](evidence/final-assignment/reid.json). Each rejected another pursuit after returning.

An independent Astra keyboard playthrough at 1440×900/120% used Escape after selecting Kelda. Review next orders regained focus. Reopening selected Petrel. The player predicted no Fleet track, sailed and found Sink Petrel with no Kelda contact. They noted that the Petrel brief leaves the track tradeoff implicit. This check did not assess combat or scoring.

## Does Sable get another VLS round?

[#38](https://github.com/bpuryear/abyss-hunters/issues/38) · #397 #22 #352 #6 #102 · [First patrol](evidence/vls-stores/first.jpg) · [Final patrol before](evidence/vls-stores/before.jpg) · [Final patrol after](evidence/vls-stores/after.jpg)

The earlier inventory reader was unsure whether “1 VLS” counted launchers or ammunition. Sable’s Weapons, Orders, Briefing and [Continue](evidence/vls-stores/continue.jpg) now count rounds. The first patrol price uses the same two hours as the yard. Older campaigns without yard service retain the once-per-patrol rule. The final patrol no longer promises a reload. Selection, preparation and Stand down preserve the round. Launch spends it separately from torpedoes and Heavy.

Two independent Astra readers saw one final-patrol still apiece. The control reader expected a replacement at Faslane. The revised reader predicted no replacement, though they were uncertain about “Kelda only”. A third reader looking at the pursuit understood that choosing VLS left all six torpedoes untouched and that no shot was prepared. They questioned whether a hit was guaranteed. These readings concern the visible information only. Human play and native speech remain open.

### Matched returns

Reid, seed 7, Free patrol. Sonar at 00:00, select Kelda, submit and prepare VLS at 00:12. The launch branch fires at 00:20 and patches at 01:50. Both use Guide at 02:30 and reach Faslane at 06:15:15 UTC. The harness previews the first-patrol cost in Chromium, then uses simulator-generated checkpoints one tick before docking. It drives the report, review, sailing, reload and Weapons through the UI.

| Outcome | [Keep the round](evidence/vls-stores/retained.jpg) | [Fire](evidence/vls-stores/reload.jpg) |
| --- | --- | --- |
| Yard work | Inspection, 2 h | Inspection, 2 h plus kit, 1 h and reload, 2 h |
| Ready | 08:15:15 UTC | 11:15:15 UTC |
| Scheduled sailing | 19 June 06:00 UTC | 19 June 06:00 UTC |
| Confirmed tonnage | 0 | 0 |
| Second patrol | Pursuit offered, VLS selectable | Kelda under repair, no pursuit, VLS disabled |
| Inventory on Hunt Petrel | 6 torpedoes, Heavy, 1 VLS round | Same |

The launch branch includes damage and repair. The three-hour difference comprises two hours for VLS and one hour for the kit. The yards finish before sailing in both cases. A reloaded round still requires an eligible surface target.

Rebuild with `npm run build && npm run offline`. Point BUILD to a separate 2ae1681f offline build for the control.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/vls-control node tools/vls-stores.mjs --baseline
OUT=results/vls-service node tools/vls-stores.mjs
OUT=results/vls-fire node tools/sighting.mjs --vls-spend
OUT=results/vls-heavy node tools/sighting.mjs --spend
OUT=results/vls-outgoing node tools/war-preview.mjs --outgoing
OUT=results/vls-drive node tools/faslane-service.mjs --drive
OUT=results/vls-rosters node tools/next-hunt.mjs
node --test --test-concurrency=2 vls*.test.js war-*.test.js sighting.test.js launch-panel.test.js faslane-service.test.js live-brief.test.js reid-yard.test.js incoming-*.test.js contact-watch.test.js
```

Across 1440×900 at 120% and 1920×1080 at 150%, the [service comparison](evidence/vls-stores/service.json) matched all 22 saved checkpoints and first reports in the [control](evidence/vls-stores/control.json). The new build passed 34 offline Chromium runs including those four returns, [two VLS](evidence/vls-stores/fire.json) and [two Heavy](evidence/vls-stores/heavy.json) launch paths, [eight outgoing weapon checks](evidence/vls-stores/outgoing.json), [four drive returns](evidence/vls-stores/drive.json) and [14 roster cases](evidence/vls-stores/rosters.json). The roster departures matched the [earlier hashes](evidence/sable-stores/parent.json). The [VLS reload of the saved flight](evidence/vls-stores/continued.jpg) showed zero rounds and all six torpedoes at 00:08. 171 focused tests passed.

## Would a hit sink Kelda?

#22 #38 #397 · Sable’s Weapons compares effects on the current track and keeps the cost and conditional effect with the prepared order. [Inspect Traffic](evidence/launch-effect/traffic.jpg) while loaded. Launch disappears and the order still names Kelda. Returning to the ordered ship enables manual launch. No new hit odds, accuracy rules or save fields.

Independent Astra 6.3 readers each saw one still with the same question about command, launch, cost and objective. The [control reader](evidence/launch-effect/l.jpg) identified Sable and the cost. The [first revision](evidence/launch-effect/m.jpg) still left its reader uncertain whether damage would sink Kelda. The [final revision](evidence/launch-effect/q.jpg) explicitly says she stays afloat. Its reader predicted six torpedoes remaining and an incomplete assignment. The [follow-up reader](evidence/launch-effect/r.jpg) predicted a sinking on hit with Petrel still outstanding. That consequence was inferred from the two names. Paused clock behavior and likelihood of a hit remained unclear. Single readings cannot establish human comprehension or a genre win.

Six revised offline Chromium runs at 1440×900 120% and 1920×1080 150% passed. [Single](evidence/launch-effect/live.json) played through damage at 00:52, a second launch at 00:56 and confirmed sinking at 01:32. Both saves matched the [control](evidence/launch-effect/control.json) byte for byte (SHA-256 prefix 3c310c2fb417). Continue kept Sink Petrel open. [VLS](evidence/launch-effect/fire.json) and [Heavy](evidence/launch-effect/heavy.json) covered choice, preparation, Continue, Stand down, reprepare, launch and in-flight Continue. All eight prepared and launched journal hashes matched the [VLS](evidence/vls-stores/fire.json) and [Heavy](evidence/vls-stores/heavy.json) controls. 166 tests passed including three follow-up types through impact. Human play, spoken output and M2 performance remain unverified.

Rebuild with `npm run build && npm run offline`. Use a separate ca88d598 offline build for the control.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/effect-control node tools/launch-effect.mjs --baseline
OUT=results/afloat-live node tools/launch-effect.mjs
OUT=results/afloat-fire node tools/sighting.mjs --vls-spend
OUT=results/afloat-heavy node tools/sighting.mjs --spend
node --test --test-concurrency=2 launch-panel.test.js war-*.test.js vls*.test.js sighting.test.js live-brief.test.js contact-watch.test.js incoming-*.test.js off-assignment.test.js
```

## Does launch resume time?

#22 #38 #397 #102 #6 · The order spends the round at once. On a [paused, enabled launch](evidence/launch-clock/ready.jpg), Weapons tells the captain that time stays paused. The button description includes readiness and cost. After launch the report stays pending with [Resume time for report](evidence/launch-clock/continued.jpg), including after Continue. Running time, inspection, suspension and the lens restriction retain their own instructions.

[Cold Waters, pp. 6, 19, 51](https://store.steampowered.com/manual/541210) separates time and camera controls. [Silent Hunter III, pp. 18, 28](https://store.steampowered.com/manual/15210/) separates the torpedo timer from camera cycling. We followed the [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/#toc-1-visibility-of-system-status-1) principle at the decision itself. There is no universal Space prompt because a focused button can consume it.

The [previous VLS reader](evidence/launch-effect/q.jpg) could not predict the clock. An independent Astra 6.3 reader of the revised Heavy still predicted that 00:36 and 156 seconds of track would hold and identified the top-right resume control. The departure instant and need for continued contact remained unclear. Different rounds and one reading each limit the comparison.

[Eight Chromium cases](evidence/launch-clock/play.json) covered 1440×900 at 120% and 1920×1080 at 150%. Enter at 1440 and a click at 1920 launched Single, Heavy and VLS. Three seconds of browser time left the paused clock unchanged. After one resumed second the report timers read 35, 35 and 23 seconds, matching launches made while running. Both cancellations retained Heavy. [Two lens launches](evidence/launch-clock/lens.json) retained aim through camera return at 120% and 100%. [Two VLS restores](evidence/launch-clock/fire.json) matched four [previous journal hashes](evidence/launch-effect/fire.json). Speech and human comprehension remain untested.

```sh
npm run build && npm run offline
OUT=results/clock-play node tools/launch-call.mjs
OUT=results/clock-fire node tools/sighting.mjs --vls-spend
OUT=results/clock-lens node tools/lens-launch.mjs
OUT=results/clock-contacts node tools/contact-watch.mjs
node --test --test-concurrency=2 launch-panel.test.js war-*.test.js vls*.test.js sighting.test.js live-brief.test.js contact-watch.test.js incoming-*.test.js off-assignment.test.js
```

166 focused tests and [two contact inspections](evidence/launch-clock/contacts.json) also passed. An independent keyboard pilot found a separate focus problem [#451](https://github.com/bpuryear/abyss-hunters/issues/451). From the paused 00:20 VLS launch, [W opened the camera](evidence/launch-clock/track.jpg) and focused Weapons. [Space reopened the drawer](evidence/launch-clock/later.jpg) and the report remained 00:24 away five seconds later. Awaiting roadmap review.

## Can I resume from the weapon camera?

[#451](https://github.com/bpuryear/abyss-hunters/issues/451) · From Sable’s paused Weapons drawer, W closes the drawer to track the outgoing round and transfers focus to the top pause control. Space or Enter activates that button. Clicking Track weapon keeps focus on the camera button, where Space returns to Sable. Esc still closes Weapons to its opener. Focus transfers before the ocean loads so a later Tab takes precedence. The lens retains its own return path.

This follows the [WAI button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) for a context change and the existing patrol rate chooser. The distinction between the torpedo timer and camera in [Silent Hunter III, pp. 18 and 28](https://store.steampowered.com/manual/15210/) is useful here. The input behavior is specific to Sable.

Two independent Astra 6.3 readers each saw one unlabeled capture. The [control reader](evidence/track-resume/before.jpg) predicted Weapons with uncertainty about a global shortcut. The [revised reader](evidence/track-resume/after.jpg) predicted resume at 1× but questioned whether the outline indicated focus or just pause status. Both identified Sable as the controlled boat. Both predictions matched the respective builds. This is a change in behavior. Human discoverability, speech and competitive advantage remain unmeasured.

Build with `npm run build && npm run offline`. The separate offline control is adf4bd3e. The delay test holds the ocean import in the split build and moves focus with Tab before releasing it.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/track-control node tools/track-resume.mjs --baseline
OUT=results/track-new node tools/track-resume.mjs
OUT=results/track-delay node tools/track-resume.mjs --delay
OUT=results/resume-lens node tools/lens-launch.mjs
node --test --test-concurrency=2 launch-panel.test.js *weapon*.test.js wake*.test.js contact-watch.test.js live-brief.test.js incoming-*.test.js
```

At 1440×900/120% and 1920×1080/150%, the [control](evidence/track-resume/control.json) reopened Weapons after Space on both W and pointer entry. The [revised build](evidence/track-resume/revised.json) resumed after W and returned to Sable after pointer entry. Both builds accepted X as a remapped pause key and preserved running time. All eight paired journal hashes matched after advancing one second and returning home. Each saved journal contained one launch and the expected pending weapon. Both [delayed imports](evidence/track-resume/delay.json) preserved Tab to rate. The [lens tests](evidence/track-resume/lens.json) matched the previous saves at 1440×900/120% and 1920×1080/100%. 129 focused tests passed.

An independent keyboard pilot repeated the original VLS sequence and [advanced the camera](evidence/track-resume/pilot.jpg) from 00:20 to 00:21 with Space. The [1920 run](evidence/track-resume/advanced.jpg) also showed 23 seconds left. These are simulated clock checks in Chromium, with no hardware performance claim.

## What survives Break off during the hunt?

#397 #60 #22 #102 #6 · The crew warning, Battle orders and Continue distinguish a round in preparation from a loaded order and state that Sable keeps the round. Break off leaves an outgoing shot underway. Weapons now pairs the selected contact’s dated public outcome with the hold on new fire. Selecting Traffic or losing the track cannot transfer that outcome to a different ship.

Reid, seed 7, Intercept Kelda. Fire at 00:36, damage Kelda at 01:12, take the drive hit at 02:06, start Sonar at 02:13 and patch at 02:23. At the hunt announcement at 02:24 the report is one second away. Break off, save, Continue and advance 29 seconds. In two branches a [loading or loaded round](evidence/hunt-helm/loaded.jpg) stays aboard, leaving five torpedoes and [Kelda damaged](evidence/hunt-helm/damage.jpg). In the third, a second launch at 02:17 leaves four. [Confirmation at 02:53](evidence/hunt-helm/impact.jpg) coincides with the patch finishing. The hunt continues. Sable stays on manual helm. Direct Auto, W1 and braking are journal regression cases only. Current wartime controls are manual.

At 1440×900/120% by keyboard and 1920×1080/150% by pointer, six [revised runs](evidence/hunt-helm/new.json) matched all 12 post-decision journal hashes in the [control](evidence/hunt-helm/old.json) and the uninterrupted simulation. [Four Watch](evidence/hunt-helm/watch.json) and [six escort](evidence/hunt-helm/escort.json) cases and 198 focused tests passed. Two independent Astra 6.3 readers each saw one unlabeled still. The [control reader](evidence/hunt-helm/control.jpg) inferred that Sable would keep the ready round. The revised reader identified that promise explicitly. Both understood manual steering and continued pursuit. No human or speech result.

Build with `npm run build && npm run offline`. Use a separate 0c24290b offline build as the control.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/hunt-helm-old node tools/hunt-helm.mjs --baseline
OUT=results/hunt-helm-new node tools/hunt-helm.mjs
OUT=results/hunt-helm-watch node tools/watch-decision.mjs --hunt
OUT=results/hunt-helm-escort node tools/escort-choice.mjs --warning
node --test --test-concurrency=2 flight-*.test.js escort-*.test.js launch-panel.test.js crew-*.test.js live-brief.test.js incoming-*.test.js contact-watch.test.js
```

## Did the last torpedo complete the order?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#352](https://github.com/bpuryear/abyss-hunters/issues/352) · Reid, seed 7. At 02:53 the two Intercept Kelda saves had identical Continue text in 72dcaac8. [Battle orders](evidence/withdrawal-credit/control.jpg) reported the hit while the impact camera was available, leaving the captain to infer its effect on Hunt Petrel. Continue and Battle orders now use the crew’s dated reports. The chart keeps the return and fire restriction visible. Changing the selected contact cannot change credit.

| Break off at 02:24 during drive patch | Result at 02:53 | East return at 21:40 | Next Hunt Petrel |
| --- | --- | --- | --- |
| Cancel loaded round | [Kelda damaged at 01:12](evidence/withdrawal-credit/1440-raider-ready-hint.jpg) | Intercept incomplete, 0 t | 5 torpedoes, Kelda under repair |
| Second torpedo in water | [Assigned sinking](evidence/withdrawal-credit/1440-raider-out-hint.jpg) | Intercept complete, 8,400 t | 4 torpedoes, Kelda absent |
| Same launches under Hunt Petrel | [Secondary sinking](evidence/withdrawal-credit/1440-wolf-out-brief.jpg) | [Hunt incomplete, 8,400 t](evidence/withdrawal-credit/1440-wolf-out-port.jpg) | 4 torpedoes, Kelda absent |

[Control](evidence/withdrawal-credit/old.json) and [revision](evidence/withdrawal-credit/new.json) each ran all three cases in muted offline Chromium at 1440×900/120% by keyboard and 1920×1080/150% by pointer. All 24 paired journal hashes matched across impact, final hold, docking and departure. The browser inspected Continue and Battle orders, then loaded the same route at 21:39, resumed, reviewed Faslane and sailed. The simulation drove the intervening passage on manual heading 019°, stopping at 21:29. The saved [before](evidence/withdrawal-credit/wolf-out-before.json), [withdrawn](evidence/withdrawal-credit/wolf-out-after.json), [impact](evidence/withdrawal-credit/wolf-out-end.json) and [return](evidence/withdrawal-credit/wolf-out-returning.json) journals include the inputs. All three retained Heavy and VLS, with three hours of service.

Two Astra 6.3 readers inferred credit from intermediate stills but questioned the award and prominence of the unfinished assignment. After adding tonnage and promoting “Order incomplete”, a fresh reader identified 8,400 t, the secondary sinking, unfinished Hunt Petrel, helicopter, hold fire and East exit. They could not tell how to resume from the still. Roadmap to assess under #102. No human comprehension, continuous browser passage, time acceleration, speech or M2 performance claim.

Build both revisions with `npm run build && npm run offline`. Run from this checkout with the control HTML built separately. The focused suite passed 225 tests.

```sh
BUILD=/path/to/72dcaac8/dist/Abyss.html OUT=results/credit-old node tools/hunt-helm.mjs --credit --prior-credit
OUT=results/credit-final node tools/hunt-helm.mjs --credit
node --test --test-concurrency=2 war-*.test.js flight-*.test.js escort-*.test.js launch-panel.test.js live-brief.test.js off-assignment.test.js crew-*.test.js
```

## Can I resume from Battle orders?

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#397](https://github.com/bpuryear/abyss-hunters/issues/397) · A reader could identify the secondary loss but could not see how to advance time. In a paused wartime briefing, Back still returns to Orders with the same decision time. Resume closes both layers, starts the displayed rate and focuses Pause so Space can stop the clock. The heading gets initial focus. When already running, the single return action still states the rate.

[Control](evidence/brief-resume/old.json) and [revision](evidence/brief-resume/new.json) each cover ten offline Chromium cases. Pointer at 1440×900/120% and keyboard at 1920×1080/150% returned the same focus, time and saved bytes on Back. The six direct resumes used pointer or Tab and Enter. After one second the [incoming warning](evidence/brief-resume/1440-paused.jpg) advanced from 02:27 to 02:28, the [simulated tab interruption](evidence/brief-resume/1920-hidden.jpg) to 02:31 at 4× and the [late sinking](evidence/brief-resume/1920-impact.jpg) from 02:53 to 02:54. Space paused each and the next second stayed frozen. The upper frame edge sits above the viewport on the enlarged impact capture in both builds. Title, alert and buttons remain readable.

Two independent Astra 6.3 readers each saw one unlabeled incoming still. Both chose to stay paused before evading. The [control reader](evidence/brief-resume/control.jpg) questioned the countdown and prepared shot. The revised reader identified 1× but questioned whether Back went straight to the chart. A third reader [after impact](evidence/brief-resume/1440-impact.jpg) chose Resume at 1×, then manual steering and the uninterrupted East hold. No human, assistive speech or hardware performance result.

Build with `npm run build && npm run offline`. Use a separate 4c6a17e4 build as control. The focused suite passed 148 tests.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/brief-old node tools/brief-return.mjs --prior
OUT=results/brief-new node tools/brief-return.mjs
node --test --test-concurrency=2 live-brief.test.js resume-brief.test.js watch-history168.test.js crew-*.test.js incoming-*.test.js war-save.test.js launch-panel.test.js
```

## Can I see the warning with Helm help open?

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385) · [#397](https://github.com/bpuryear/abyss-hunters/issues/397). The 56fb3059 control passed the internal overflow check even when the frame began 14.75 px above the viewport [after impact](evidence/brief-resume/1920-impact.jpg). At 1080p the lower inset reserved 150 px while the height limit allowed only 40 px for both margins. Anchor the decisions using the scaled text size, subtract the actual inset from the height budget and let the wartime briefing widen with the type. The chart remains obscured until the briefing closes.

| Expanded Help, top edge in CSS pixels | [Control](evidence/brief-frame/control.json) | [Height and inset](evidence/brief-frame/height.json) | [Final](evidence/brief-frame/final.json) |
| --- | ---: | ---: | ---: |
| 1440×900, 120%, incoming | −16 | 24 | 50 |
| 1440×900, 120%, impact | −20 | 20 | 36 |
| 1920×1080, 150%, incoming | −110 | 20 | 64 |
| 1920×1080, 150%, impact | −110 | 20 | 47 |

The [intermediate layout](evidence/brief-frame/height.jpg) kept the frame onscreen but opening Help still scrolled the impact warning up 36 or 238 px. The [final layout](evidence/brief-frame/1920-help.jpg) kept the body at the top throughout all four comparisons. Ten paired offline Chromium routes matched on focus, time, rate and return destination. At 1440×900 the same pointer coordinates opened and closed Help. At 1920×1080 Tab and Enter reached and operated it. Both footer actions stayed in place and the Help center moved less than one pixel. The six direct resumes preserved Space to pause. All six [withdrawal saves and reloads](evidence/brief-frame/crew.json) matched the [intermediate build](evidence/brief-frame/height-crew.json).

Two independent Astra 6.3 readers saw one unlabeled impact still each. The [control reader](evidence/brief-frame/control.jpg) saw no immediate threat. The [revised reader](evidence/brief-frame/1440-help.jpg) identified the helicopter, hold fire and East exit. Both chose to stay paused. This is a still comparison only. No human, speech, M2 or competitive win claim.

The project's [Cold Waters field notes](COLD_WATERS_FIELD_NOTES.md) distinguish reviewing orders from continuing on course. [Dialog focus](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) informed the heading and horizontal overflow checks. The margins and stationary controls are local test targets.

Build with `npm run build && npm run offline`. Use 56fb3059 for the control. To reproduce the intermediate result omit only the new width declaration on the wartime briefing.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/frame-old node tools/brief-return.mjs --frame-control
OUT=results/frame-wide node tools/brief-return.mjs
OUT=results/frame-wide-crew node tools/crew-brief.mjs
```

## Will the loaded order survive Evade?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6) · [#102](https://github.com/bpuryear/abyss-hunters/issues/102). Reid, seed 7, Hunt Petrel. The two timers in [the control](evidence/evade-track/control.jpg) both read 45 seconds. The patrol expires the track before a launch can be ordered on that tick. Continue, the [crew call and Weapons](evidence/evade-track/1440-expire-restored.jpg) and [Battle orders](evidence/evade-track/1920-expire-brief-restored.jpg) now explain how to keep the prepared shot. The calculation follows the public track on Sable’s order even while inspecting traffic. No change to combat, steering, inventory or saves.

From the [03:03 decision](evidence/evade-track/decision.json), Evade immediately. The incoming weapon misses at 03:27. The 12-second update must finish before the 03:48 expiry. [03:35](evidence/evade-track/1920-expire-cutoff.jpg) is the last start. The simulation checks acceptance then and rejection at 03:36.

| Choice at 03:03 | 03:48 | After save and reload |
| --- | --- | --- |
| Evade alone | [Order cancelled](evidence/evade-track/1440-expire-release.jpg) | [5 torpedoes](evidence/evade-track/1440-expire.json) |
| Evade and start the Petrel update | [Launch unlocked](evidence/evade-track/1440-renew-release.jpg) | [4 after manual launch](evidence/evade-track/1440-renew.json) |

All four [control](evidence/evade-track/control.json) and [revised](evidence/evade-track/report.json) journal hashes matched across pointer at 1440×900/120% and keyboard at 1920×1080/150%. The original control run preceded the additional 03:35 capture. [Two longer-lived tracks](evidence/evade-track/safe.json) at 02:27 retained the prepared order with 38 seconds of launch hold left at the miss. The focused suite passed 226 tests including the periscope, an occupied watch, a pending update and exact expiry. Production and offline builds passed.

An independent Astra pilot used Evade and Update while paused at 03:03, advanced through reports with N and launched at 03:48. They used injected CSS zoom, which pushed the toolbar offscreen. The pilot verified the clock, warning and toolbar were visible together at 03:03 using native 120% text scaling at 1440×900. Advancing both saved branches in the simulation to 04:24 confirmed Petrel remained damaged without renewal and sank after the manual launch.

Two independent Astra 6.3 readers each interpreted a single unlabeled chart. The control reader would have waited for release and checked whether launch was still available. The revised reader identified the 32-second update window and manual launch, but questioned whether Evade resumes time and how long the renewed report lasts. No human, speech or M2 claim.

Build with `npm run build && npm run offline`. Use 5a58aadd as the control.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/evade-old node tools/launch-hold.mjs --tie --baseline
OUT=results/evade-ship node tools/launch-hold.mjs --tie
OUT=results/evade-safe node tools/launch-hold.mjs --late
node --test --test-concurrency=2 incoming-*.test.js launch-panel.test.js live-brief.test.js crew-*.test.js escort-*.test.js war-*.test.js contact-watch.test.js
```

## What does Space do after Evade?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6). Reid, seed 7, [Hunt Petrel at 02:27](evidence/incoming-watch/close.json). The [control](evidence/evade-clock/control.jpg) moved keyboard focus from the disappearing Evade button to Systems. An independent Astra pilot pressed Space twice. The first press ordered Evade. The second opened Systems, leaving the clock frozen at 02:27 and the launch restriction at 45 seconds.

The [warning](evidence/evade-clock/1440-keyboard-before.jpg) says Evade keeps a paused clock paused. On acceptance the [focus ring moves to the clock](evidence/evade-clock/1440-keyboard-accepted.jpg). A fresh Space activates the focused button. A held key cannot spend time or issue another order. The change applies only when the captain used the focused Evade button. A threat expiring on its own retains the previous fallback.

| From 02:27, then one second of browser time | Control | Revised |
| --- | --- | --- |
| Paused, Space after Evade via keyboard, pointer or from Contacts | Systems, 02:27 | Running, 02:28 |
| Running, Space after Evade | Systems, 02:28 | Paused, 02:27 |
| Paused, X bound to pause, X after Evade | Running, 02:28 | Running, 02:28 |

Two independent Astra 6.3 readers each saw a single unlabeled still. Both expected Space to resume, and both noted the missing shortcut label. The revised behavior matched their expectation. This does not establish human comprehension, screen reader output or performance on Apple hardware.

[Control](evidence/evade-clock/control.json) and [revised](evidence/evade-clock/new.json) each ran ten offline Chromium cases at 1440×900/120% and [1920×1080/150%](evidence/evade-clock/1920-keyboard-accepted.jpg). All saved exactly one Evade at 02:27 with the same prepared order. Reload hashes matched at equal elapsed times across builds. [Two miss saves](evidence/evade-clock/hold.json) also matched the previous build at 02:34. [Eight Watch checks](evidence/evade-clock/watch.json) kept native Space activation on chart and exterior. Production and offline builds and 145 focused tests passed.

Build with `npm run build && npm run offline`. Use a separate 5f80580e build as control.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/evade-key-old node tools/escort-timer-keys.mjs --evade --baseline
OUT=results/evade-key-new node tools/escort-timer-keys.mjs --evade
OUT=results/evade-key-watch node tools/escort-timer-keys.mjs --watch
OUT=results/evade-key-hold node tools/launch-hold.mjs --late
node --test --test-concurrency=2 crew-*.test.js incoming-*.test.js patch-*.test.js launch-panel.test.js live-brief.test.js
```

## What does Space do after Break off?

Two independent Astra readers saw one unlabelled helicopter pursuit image apiece. Both expected Space to resume. In the [control](evidence/withdraw-clock/control.jpg) that would open Systems. In the [revision](evidence/withdraw-clock/1440-hunt-accepted.jpg) the clock shows the shortcut and the next action. The revised reader still couldn't identify the dotted route or locate the helicopter. These were still readings. Human first-use and assistive technology checks remain open.

[Cold Waters](COLD_REVIEW.md) and [Silent Hunter IV](SH4_REVIEW.md) reviews describe the value of controlling time and issuing orders without detours. Following [Xbox guidance on predictable focus](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112), we chose the clock as the destination when Break off or Evade consumes its own button. Repair decisions and automatic expiry retain their previous behavior. The clock shows the configured key while focused. Native Space still activates the focused button even with [X assigned](evidence/withdraw-clock/1920-late-accepted.jpg).

[Control](evidence/withdraw-clock/control.json) and [revision](evidence/withdraw-clock/new.json) ran pursuit, charges in the water and helicopter hunt in offline Chromium at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Both stayed paused on acceptance. The next Space opened Systems in all six controls and resumed in all six revisions. We paused again before the next tick to compare saves. All six hashes matched, ammunition stayed intact, and no prepared order survived withdrawal. An independent Astra pilot let time advance from 01:43 through the near miss at 01:46 with no new damage. [Ten Evade saves](evidence/withdraw-clock/evade.json) also matched the previous build. Production and offline builds and 180 focused tests passed.

Build with `npm run build && npm run offline`. Use 3063112e for the control build.

```sh
BUILD=/path/to/control/dist/Abyss.html OUT=results/withdraw-clock-old node tools/crew-brief.mjs --clock --baseline
OUT=results/withdraw-clock-new node tools/crew-brief.mjs --clock
OUT=results/withdraw-clock-evade node tools/escort-timer-keys.mjs --evade
node --test --test-concurrency=2 shortcuts.test.js crew-*.test.js incoming-*.test.js escort-*.test.js flight-*.test.js patch-*.test.js launch-panel.test.js
```

## Does selecting Tern change Sable’s firing orders?

Reid, 02:53. The [old Weapons drawer](evidence/sable-hold/control.jpg) showed “Target sunk”, “Selected · Tern” and “Attack abandoned” together. [The revised drawer](evidence/sable-hold/1440-raider-out-end-other.jpg) names Kelda as sunk, Tern as selected and Sable as the boat holding fire until port. The restriction appears once inside the drawer. The Weapons button keeps it visible when closed. [A torpedo already away](evidence/sable-hold/1440-wolf-out-after-kelda.jpg) still runs. A secondary sinking still leaves Hunt Petrel incomplete.

[Xbox guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) informed the question of what changing selection will do. The [Cold Waters](COLD_REVIEW.md) and [Silent Hunter IV](SH4_REVIEW.md) reviews discuss access to controls across cameras and stations. Neither establishes how a fire restriction should appear. Three independent Astra readers each saw one unlabelled image from the control, an intermediate pass or the final build. All correctly identified the boat, loss, selection and restriction. No comprehension win demonstrated. All three questioned the unnamed wreck beside Tern on the chart. [#457](https://github.com/bpuryear/abyss-hunters/issues/457) is with Roadmap for review. Human and speech checks remain open.

Use dca2e29e for the control. Run the current harness against each offline file.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/sable-release-old node tools/sable-hold.mjs --baseline
OUT=results/sable-release node tools/sable-hold.mjs
node --test --test-concurrency=2 launch-panel.test.js live-brief.test.js crew-*.test.js escort-*.test.js flight-*.test.js incoming-*.test.js war-*.test.js
```

[Control](evidence/sable-hold/control.json) and [revision](evidence/sable-hold/new.json) each passed six offline Chromium cases at 1440×900/120% by keyboard and [1920×1080/150%](evidence/sable-hold/1920-raider-ready-end-other.jpg) by pointer. In four cases the only new command was selecting Tern. Save hashes matched and Continue restored the same selection and restriction. Two cases checked the outgoing shot. Production and offline builds and 243 focused tests passed.

## Which ship is under the impact ring?

[#457](https://github.com/bpuryear/abyss-hunters/issues/457) · At 02:53 on Reid’s return, Tern is close to the reported loss of Kelda. Keep the caption on the wreck’s existing leader. The current selection, the weapon animation and patrol credit cannot supply its name. The full patrol chart uses the visible contact and requires a confirmed sinking of that ship by the current patrol time.

| [Original chart](evidence/confirmed-wreck/control.json) | [Named wreck](evidence/confirmed-wreck/new.json) |
| --- | --- |
| ![Wreck near Tern](evidence/confirmed-wreck/before.png) | ![Kelda wreck near Tern](evidence/confirmed-wreck/after.png) |

Two independent Astra readers each received one unlabelled chart crop. Both located Tern. Only the revised reader could identify Kelda. Neither inferred that this particular impact caused the sinking. This tests identification from two stills. Human first-use performance and other chart densities remain open.

Offline Chromium played the same [save](evidence/withdrawal-credit/raider-out-end.json) at 1440×900/120% by keyboard and 1920×1080/150% by pointer. At 02:53 [selecting Tern](evidence/confirmed-wreck/1440-tern.jpg) kept Kelda’s name at the wreck. At 02:59 the [impact ring cleared](evidence/confirmed-wreck/1920-clear.jpg). At 03:12 the report expired and [Continue](evidence/confirmed-wreck/1920-continued.jpg) restored the objective without disclosing the expired position. Both saved journals matched the previous build. Only selection of Tern was added to the inputs. Production and offline builds and 86 focused tests passed.

Use 242e7594 as the control build.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/wreck-old node tools/wreck-label.mjs --baseline
OUT=results/wreck-new node tools/wreck-label.mjs
node --test --test-concurrency=2 chart*.test.js report-events.test.js survey.test.js weapon-track.test.js
```

## Can I identify the wreck when two symbols overlap?

[#457](https://github.com/bpuryear/abyss-hunters/issues/457) · Continue Reid’s Intercept Kelda at 02:53. Select Tern, open Sable’s Weapons, then focus the map and press Minus three times. With both stations open, the contact symbols grouped after two steps at 1440×900/120% and three at 1920×1080/150%. Grouping used to hide the confirmed loss and leave the selected escort beside the impact.

Two independent Astra readers each received one unlabelled full frame and were asked to use the plot alone. The [control reader](evidence/wreck-group/control.jpg) assumed Tern took the hit. The [revised reader](evidence/wreck-group/revised.jpg) identified Kelda as the likely victim and Tern as selected. Both would try the group. The revised reader was unsure whether clicking an individual line directly selects a ship. The whole group opens Names for a separate selection. Human first-use testing remains open.

Reproduce with 4cca16d1 as the control and the current harness.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/group-old node tools/wreck-label.mjs --dense --baseline
OUT=results/group-new node tools/wreck-label.mjs --dense
node --test --test-concurrency=2 chart*.test.js report-events.test.js survey.test.js weapon-track.test.js
```

[Control](evidence/wreck-group/control.json) and [revision](evidence/wreck-group/new.json) passed at both sizes. In the revision, all six zoom steps retained the named wreck. Clicking the bottom line [opened both names](evidence/wreck-group/1920-names.jpg) with Tern still selected. After zooming back, the impact cleared at 02:59 and the expired wreck was absent at 03:12 and after Continue. Both paired journal hashes matched. Production and offline builds and 87 focused tests passed.

## What am I inspecting while Kelda is loaded?

[#395](https://github.com/bpuryear/abyss-hunters/issues/395) · Reid’s [02:59 patrol](evidence/weapon-window/start.json). Sable has a Heavy torpedo loaded for Kelda. The captain is inspecting Royal Viking Star. Closing Contacts used to leave only the order visible in the action bar. Contacts now names the public selection in its existing slot. Weapons keeps the crew’s order. Inspecting Traffic leaves Launch unavailable. [Reselecting Kelda](evidence/contact-bank/1920-renew-selected.jpg) enables a separate Launch action.

| Control | Revision |
| --- | --- |
| ![Closed Contacts beside a loaded order](evidence/contact-bank/sand.png) | ![Traffic selected while Kelda remains loaded](evidence/contact-bank/shale.png) |

Two independent Astra readers each saw one unlabelled crop. Only the revised reader identified Traffic. Neither could infer the exact weapon from the buttons alone. Traffic matches the roster category. Use the chart or Contacts for the civilian vessel’s name. Two other readers each saw one full frame. Both identified Sable, Royal Viking Star and Kelda. The control reader interpreted 12 seconds as the time available to start the update. The [revised reader](evidence/contact-bank/1440-renew-open.jpg) understood that the update takes 12 seconds and must start immediately. These observations do not establish human comprehension.

An independent Astra pilot [drafted 051°](evidence/contact-bank/helm.jpg), cancelled, reselected Kelda and closed Contacts. Heading stayed 036°, the clock stayed at 02:59, and Sable retained six torpedoes and one VLS round. The selection and order remained visible while editing the helm.

[Cold Waters, p. 10](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) separates contact selection and tube indication. [Silent Hunter IV, pp. 9 and 63](https://store.steampowered.com/manual/15200) distinguishes periscope lock, tube selection and firing. Applying [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/#toc-1-visibility-of-system-status-1), we tested reading selection and order together with Contacts closed. Preserving the loaded order across inspection is our own design decision.

Use 6d696ca1 as the control with the current harness.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/contact-bank-old node tools/track-window.mjs --prior-bank
OUT=results/contact-bank-final node tools/track-window.mjs
OUT=results/contact-bank-lens node tools/lens-restrictions.mjs
node --test --test-concurrency=2 launch-panel.test.js live-brief.test.js watch-view.test.js theatre-ui*.test.js contact-*.test.js helm-*.test.js
```

[Control](evidence/contact-bank/control.json) and [revision](evidence/contact-bank/new.json) ran at 1440×900/120% by pointer and 1920×1080/150% by keyboard. The button bounds and all four paired save hashes matched. Starting the update at 02:59 retained the Heavy order. Waiting until 03:00 made renewal unavailable and released the round at 03:12. [Both periscope checks](evidence/contact-bank/lens.json) preserved [the neutral inspection and VLS order](evidence/contact-bank/lens.jpg) until explicit stand-down. Production and offline builds and 109 focused tests passed. Screen reader and human testing remain open.

## Which vessel is selected and which is the target?

On [Sable’s chart](evidence/bank-identity/1920-renew-closed.jpg), Contacts identifies the vessel under inspection when its name is public. Weapons pairs the target with the round and state. Inspecting Royal Viking Star leaves Heavy loaded for Kelda. [Reselecting Kelda](evidence/bank-identity/1920-renew-selected.jpg) can restore readiness. The [periscope](evidence/bank-identity/1440-neutral.jpg) follows the same rule for VLS. No new information about unreported contacts is revealed.

One independent agent read each unlabelled crop. The [previous design](evidence/bank-identity/dune.png) left the weapon unclear. The [first revision](evidence/bank-identity/gravel.png) named the round but the reader guessed Kelda might be the player’s boat. The [shipped revision](evidence/bank-identity/cliff.png) made Kelda identifiable as the target. The reader knew Heavy was loaded but could not identify the firing vessel or exact weapon class from the crop alone. The helm identifies Sable and Weapons gives the full round name. Long names can truncate. Human play and spoken accessibility remain unverified.

Build the control from 65702bfc in a separate checkout with the same build commands.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/identity-old node tools/track-window.mjs --prior-identity
OUT=results/identity-final node tools/track-window.mjs
OUT=results/identity-final-lens node tools/lens-restrictions.mjs --identity
OUT=results/identity-hold node tools/launch-hold.mjs --late
node --test --test-concurrency=2 launch-panel.test.js live-brief.test.js watch-view.test.js theatre-ui*.test.js contact-*.test.js helm-*.test.js
```

[Control](evidence/bank-identity/control.json) and [revision](evidence/bank-identity/new.json) matched on four save hashes and both station bounds across renewal, expiry and Continue at 1440×900/120% by pointer and 1920×1080/150% by keyboard. Both [periscope](evidence/bank-identity/lens.json) journals matched the previous contact bank runs at the same widths, with 100% and 150% scale in this pass. Both [late evasion](evidence/bank-identity/hold.json) runs matched the earlier evade-clock saves. All 109 targeted tests passed.

## Can I still see the target while Sable is busy?

The [previous button](evidence/bank-identity/1920-renew-closed.jpg) shortened Heavy torpedo to Heavy when loading finished. Before then, and during evasion, it dropped the target entirely. The screen reader label retained it. That made it possible to see a different ship in Contacts with no visible reminder of the order’s destination.

Use the same position for the order target and full round name from preparation until the order ends. Only the state below them changes. Compare [preparation](evidence/order-continuity/1440-Heavy-running.jpg), [inspection after Continue](evidence/order-continuity/1440-Vls-inspection.jpg), [loaded](evidence/order-continuity/1920-renew-closed.jpg), [the last second of evasion](evidence/order-continuity/1920-evade-after-last.jpg) and [release](evidence/order-continuity/1920-evade-after-released.jpg). The hold countdown takes priority over any concurrent preparation countdown. Ready still requires an enabled Launch action.

This applies [recognition over recall](https://www.nngroup.com/articles/ten-usability-heuristics/) to the separate contact and weapon controls discussed above. [Cold Waters at 08:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=480s) repeats the same contact identifier across views, as recorded in [our notes](COLD_WATERS_FIELD_NOTES.md). That observation alone says nothing about whether another game retains a prepared order.

An independent Astra 6.3 reader of the [full chart](evidence/order-continuity/1440-renew-closed.jpg) named Sable, Royal Viking Star, Kelda and the heavy torpedo correctly and expected Weapons to open controls. They found the text tightly packed and read the Exterior focus ring as possibly indicating an active view. This was a still reading. Human play, speech and rapid scanning under pressure remain unverified.

```sh
npm run build && npm run offline
OUT=results/continuity-chart node tools/track-window.mjs
OUT=results/continuity-lens node tools/lens-restrictions.mjs --identity
OUT=results/continuity-hold node tools/launch-hold.mjs --late
OUT=results/continuity-release node tools/launch-hold.mjs --release
OUT=results/continuity-inspect node tools/contact-watch.mjs
node --test --test-concurrency=2 launch-panel.test.js live-brief.test.js watch-view.test.js theatre-ui*.test.js contact-*.test.js helm-*.test.js
```

All 109 targeted tests passed. The four [chart](evidence/order-continuity/chart.json) saves and button positions, two [late evasion](evidence/order-continuity/hold.json) saves and two [lens](evidence/order-continuity/lens.json) journals matched the bank-identity reports. Both [manual launch](evidence/order-continuity/release.json) saves matched the evade-after branches of [sable-launch-hold](evidence/sable-launch-hold/after.json). The [inspection runs](evidence/order-continuity/inspect.json) exercised Heavy and VLS, save and reload, reselect, launch, stand down and expiry. Chart and evasion ran at 1440×900/120% and 1920×1080/150%. Inspection used 120% and 100% respectively. The lens used 100% and 150%, including [Single preparation](evidence/order-continuity/1440-single.jpg).

## Which round is still running?

With Royal Viking Star selected, the tracking strip identified Kelda but called both Single and Heavy “Your torpedo”. The Weapons button reverted to a crosshair at launch. Its hidden status was absent from the accessible name. The same station now keeps the round, public target and “In water” or “In flight” until the report. The strip still owns the only shot countdown and camera control. Breaking off gives Hold fire priority at the helm.

The [genre review](COMBAT_SURVEY.md) supports an optional camera and access to controls across stations. Keeping the precise round name here is an Abyss design choice. Two independent Astra 6.3 readers each saw one unlabelled chart. The [control reader](evidence/launched-round/before.jpg) knew a torpedo was running. The [revision reader](evidence/launched-round/1440-heavy-0-inspect.jpg) could name Heavy. Both identified Sable, the inspected civilian, Kelda and a pending report. Both flagged crowding among chart labels. These stills cannot establish human scan speed or spoken accessibility.

At 03:11 the captain inspects Royal Viking Star. At 03:12 the target’s [track expires](evidence/launched-round/1440-heavy-0-expired.jpg). The station retains the round, drops the target name and reflects the same public information as Weapons. The camera becomes available again with the [03:23 Sonar report](evidence/launched-round/1440-heavy-0-renewed.jpg). The simulation, sighting rules, projectile path and camera policy are unchanged.

Build 66916f22 separately as the control. Run both with the revised script.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/launched-before node tools/war-preview.mjs --prior-bank
OUT=results/launched-after node tools/war-preview.mjs --shot-bank
OUT=results/launched-overlap node tools/incoming-overlap.mjs --switches --desktop
node --test --test-concurrency=2 launch-panel.test.js weapon*.test.js wake*.test.js patrol-task.test.js live-brief.test.js watch-view.test.js theatre-ui*.test.js helm-*.test.js
```

[Control](evidence/launched-round/control.json) and [revision](evidence/launched-round/new.json) matched in four journals across 1440×900/120% pointer and 1920×1080/150% keyboard runs. All 24 paired samples matched for time, tracking strip title, contact, helm orders and button bounds. The [VLS camera](evidence/launched-round/1920-vls-0-camera.jpg) and Home retained the launched round until the [03:35 report](evidence/launched-round/1920-vls-0-reported.jpg). Heavy cleared at 03:47. The bright VLS exhaust behind “Select a dial” warrants contrast review under #385.

In both [Single runs](evidence/launched-round/overlap.json) Sable fired at Petrel during an [incoming attack](evidence/launched-round/evade-outward.jpg). The [evasion branch](evidence/launched-round/evade-impact.jpg) still showed the remaining launch hold at impact. The [damage branch](evidence/launched-round/continue-restored.jpg) retained the repair decision after Continue. All 149 targeted tests passed.

## Can I read Sable’s helm through the exhaust?

The [previous VLS view](evidence/helm-contrast/old.jpg) put the steering cue directly over the plume. The [revision](evidence/helm-contrast/new.jpg) uses the chart’s dark HUD surface behind the existing name, mode and cue. The background is confined to the existing label bounds. The [torpedo view](evidence/helm-contrast/torpedo.jpg) gets the same protection from moving bubbles.

Using the 4.5:1 standard text reference from [Xbox Accessibility Guideline 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), the check compares computed foreground colors with a lossless capture of the backing after hiding the text. It samples the name span and the region from the start of the cue to the right edge, including unused space. The minimum is a conservative background check. It does not measure individual glyphs, text shadows or human reading speed.

| Minimum contrast at 1920×1080, 150% | Previous VLS camera | Revised VLS camera |
| --- | ---: | ---: |
| Sable · Manual | 1.56:1 | 16.66:1 |
| Select a dial | 1.00:1 | 12.14:1 |

All nine [control](evidence/helm-contrast/old.json) and [revision](evidence/helm-contrast/new.json) pairs matched on dial positions, orders, time and mode. The chart, weapon camera and Home used the same saved inputs at 1440×900/120% and 1920×1080/150% for VLS and 1920×1080/100% for Heavy. Opening and cancelling Speed kept the game paused at 03:23. In [six breach views](evidence/helm-contrast/breach.json), every dial opened and closed with one second left to decide. The chart retained 4.36 CSS pixels of clearance next to Center at 150%.

Two independent Astra 6.3 readers each saw one VLS frame. Both identified Sable, manual mode and the center speed dial. The earlier reader flagged the exhaust washing out the prompt. The revision reader still found the cue and dial markings small. Human play and motion readability remain unverified.

Build 10536c32 separately for the control. Use the revised check for both builds.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/contrast-old node tools/helm-contrast.mjs --baseline
OUT=results/contrast-new node tools/helm-contrast.mjs
OUT=results/contrast-cue node tools/dial-cue.mjs
OUT=results/contrast-turn node tools/observing-helm.mjs
node --test --test-concurrency=2 *helm*.test.js *scene*.test.js weapon-camera.test.js watch-view.test.js theatre-ui*.test.js
```

Both [steering runs](evidence/helm-contrast/turn.json) followed Tern while ordering Sable from 036° to 041°. Home returned the view to Sable and both runs produced the same journal. All 23 targeted tests passed.

## Where is the round on the chart?

#22 #38 #102 #385 #397 · The [inspection readers](CHART_CAPTION_HITS.md#which-ship-am-i-inspecting-during-the-attack) saw a torpedo off course. The old plot displaced the weapon sideways near Sable and Kelda. The ring now sits at the plotted position and fades to a heading arrow as the weapon clears the ship. The chart names the same event as the weapon strip, “Report in 36 s”. A report can arrive without a hit.

The [Cold Waters notes](COLD_WATERS_FIELD_NOTES.md) on consistent identification across views and the separate timer and camera in [Silent Hunter III, pp. 18 and 28](https://store.steampowered.com/manual/15210/) informed the check. Applying [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/) here means the player can read the next event without switching away from Sable. The plotted position remains an estimate.

| Chromium offline, paused at each sample | [a15a45bf](evidence/weapon-position/old.json) | [Revised](evidence/weapon-position/new.json) |
| --- | --- | --- |
| Single at launch | [34 px north of course, approximately](evidence/weapon-position/old-1440-single-launch.jpg) | [Ring at Sable](evidence/weapon-position/new-1440-single-launch.jpg) |
| VLS one second before report | [Offset arrow](evidence/weapon-position/old-1440-vls-approach.jpg) | [Ring at Kelda](evidence/weapon-position/new-1440-vls-approach.jpg) |
| Marker to dashed course origin | 24 of 28 displaced by 34 CSS px | All 28 within 0.001 CSS px |

Four Astra 6.3 readers each received one unlabeled capture in the table. At launch the first placed the weapon northwest of Sable and questioned the line. The second placed it at Sable and wondered whether its position was live or estimated. Both VLS readers found the report timing and struggled to separate the symbols near Kelda. The ring still overlaps the target on final approach. This small check cannot establish a preference or a genre win.

Rebuild each revision with `npm run build && npm run offline`. Use the current harness with `BUILD=path/to/control.html OUT=results/position-old node tools/weapon-position.mjs --baseline` and `OUT=results/position-new node tools/weapon-position.mjs`. Run `OUT=results/position-inspect node tools/chart-inspection.mjs` and `node --test --test-concurrency=2 chart*.test.js weapon*.test.js wake*.test.js` (91 passed).

Single and VLS each ran through launch, four zoom steps, [midcourse](evidence/weapon-position/1920-single-middle.jpg), approach and impact at 1440×900 using pointer activation and 1920×1080 using keyboard activation. Stored scale values were 120 and 150 respectively, the latter a stress case above the menu range. The harness sets focus and advances the clock. All 32 paired samples matched helm settings, clock and weapon strip. All four resulting saves matched by SHA-256. The [Heavy inspection rerun](evidence/weapon-position/inspection.json) also matched [both earlier saves](evidence/chart-inspection/after.json) through track expiry and restore. No hardware performance claim.

## One weapon, one position

#22 #38 #102 #397 · The previous alignment test compared the directional symbol with the course. It missed a second cyan progress dot. That dot crossed the chart at constant speed toward the original sighting while the weapon camera followed an eased path. In a wartime patrol the chart now uses the camera track alone. “Estimate” sits beside the weapon name. If the sighting expires, neither track appears. The weapon strip keeps counting down. Older encounters without a weapon record keep their progress trace.

The [Cold Waters notes](COLD_WATERS_FIELD_NOTES.md) on cross-view identity, [Silent Hunter III p. 18](https://store.steampowered.com/manual/15210/) on uncertain timing and [Nielsen’s guidance on competing information](https://www.nngroup.com/articles/ten-usability-heuristics/) informed the test. Two Astra 6.3 readers each saw one unlabelled frame six seconds into VLS. The [control reader](evidence/one-weapon-trace/old.jpg) placed the weapon at the cyan dot about 4 km from Sable. The [revised reader](evidence/one-weapon-trace/new.jpg) identified the orange ring just southwest of Sable but thought it could blend into the boat. Both understood the 18-second report timing and were unsure what news it would bring. This is a still-image check. Hull overlap remains open.

| Separation of the two symbols at one quarter of elapsed time | 1440×900 | 1920×1080 |
| --- | ---: | ---: |
| Single, 9 seconds | 73 px | 90 px |
| VLS, 6 seconds | 105 px | 130 px |

The [control](evidence/one-weapon-trace/old.json) had a cyan dot in 36 live frames. The [revision](evidence/one-weapon-trace/new.json) had zero. All 40 paired samples including impacts matched for helm, time, weapon strip, marker and course coordinates. Four patrol saves matched by hash. [Heavy expiry and restore](evidence/one-weapon-trace/inspection.json) retained both prior saves. Tests include full chart and inset, active and expired reports, and older encounters. Desktop setup and limits as above.

Use the current harness with the offline build of 82593e32 via `BUILD=results/trace-control.html OUT=results/trace-old node tools/weapon-position.mjs --dual-trace`. Run `npm run build && npm run offline`, `OUT=results/trace-new node tools/weapon-position.mjs` and `OUT=results/trace-inspect node tools/chart-inspection.mjs`. The command `node --test --test-concurrency=2 chart*.test.js breadcrumbs.test.js weapon*.test.js wake*.test.js` passed 94 tests.

## Can I launch from this view?

#397 #395 #22 #38 #73 #385 · At 00:40 the helm knows what Sable has loaded for Kelda. The captain may inspect Royal Viking Star without moving that order. The old Weapons button said “Loaded” for two different restrictions. The drawer and Battle orders already explained them. This trial asks what can be understood with the drawer closed.

| Helm readout | Meaning | Next step |
| --- | --- | --- |
| Target · Kelda / VLS / Not selected | Contacts is inspecting another report | Reselect Kelda in Contacts |
| Target · Kelda / VLS / Review only | The periscope is active | Leave the lens and open Weapons |
| Target · Kelda / VLS / Ready | The visible launch control is enabled in Weapons | Review and launch manually |

The button still opens Weapons. Its accessible name retains “Loaded” and gives the next step, including the configured lens key when applicable. Crew holds take precedence. Single and Heavy can remain ready through the lens. This applies the [Xbox UI context guideline](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) to the distinction between inspection and weapon orders discussed in [the previous comparison](#what-am-i-inspecting-while-kelda-is-loaded).

One Astra 6.3 reader per frame, same question. The [control reader](evidence/helm-launch-gate/control.jpg) would open Weapons first and was unsure whether to resume. We rejected [Leave lens](evidence/helm-launch-gate/rejected.jpg) because its reader predicted that clicking Weapons would leave the view. Opening Weapons actually keeps the lens active.

The [Review only reader](evidence/helm-launch-gate/review.jpg) predicted F to leave the lens and expected Weapons to show details. A fourth reader saw a [Single torpedo order during inspection](evidence/helm-launch-gate/inspection.jpg), identified Sable, Royal Viking Star and Kelda and would reselect Kelda. That reader found “Order · Kelda” and “Select only” ambiguous about launch permission. The [VLS case](evidence/helm-launch-gate/neutral.jpg) has the additional lens restriction. These are independent model interpretations of stills. Human prediction rates and spoken output remain unmeasured.

[Control](evidence/helm-launch-gate/control.json), [rejected wording](evidence/helm-launch-gate/rejected.json) and [final](evidence/helm-launch-gate/final.json) ran offline at 1440×900/120% with pointer and F and 1920×1080/150% with Enter and X. The latter scale is a stored preference stress case above the settings range. Five station samples per run fit the button and passed a center hit check. Outside the station readings all recorded values matched across revisions, including the 041°/2× lens return, helm, pause at 00:40, commands and journal hash. After standing down and preparing Single the save retained six torpedoes and unspent VLS.

Rebuild with `npm run build && npm run offline`. Use the current harness against the ffe81bcf offline file with `BUILD=results/gate-control.html OUT=results/gate-old node tools/lens-restrictions.mjs --gate --control` and the current build with `OUT=results/gate-final node tools/lens-restrictions.mjs --gate`. The rejected wording was an intermediate build. Run `node --test --test-concurrency=2 launch*.test.js war-sim.test.js weapon*.test.js` for 84 passing checks.

[Eight drill and war runs](evidence/helm-launch-gate/cues.json) via `OUT=results/gate-cues node tools/contact-cues.mjs` at both desktop sizes and 100% and 120% exercised pointer and keyboard camera predictions, Home and the manual helm. In war, repeating the reselect action left time and orders alone. Only the explicit launch entered weapon chase.

## What changes when I reselect Kelda?

#395 #397 #22 #385 #73 · Sable has a Single torpedo loaded for Kelda. I am inspecting Royal Viking Star. The original [Weapons and Contacts view](evidence/helm-launch-gate/inspection.jpg) called Kelda an order, and the helm said “Not selected” just below the round. The [Cold Waters manual p. 10](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) separates contact and tube selection. [Silent Hunter IV pp. 9 and 63](https://store.steampowered.com/manual/15200) separates periscope lock and firing. We used that distinction to keep launch authority in Sable’s Weapons while explaining camera effects on the contact row.

A different Astra 6.3 reader saw each unlabelled frame. Readers of the control and [first attempt](evidence/reselect-target/first.jpg) both identified the inspected vessel and prepared target. Both predicted the camera would stay on Sable and the round would remain loaded until manual launch. Both thought “Not selected” might describe the torpedo. [Moving the target next to the status](evidence/reselect-target/second.jpg) left that ambiguity for a third reader. All three also said “Select only” left the camera change implicit.

The [next frame](evidence/reselect-target/wrapped.jpg) used “Reselect ship” at the helm and “Select, keep view” in Contacts. The reader predicted the correct selection, view and separate manual launch but wondered why reselection was necessary and mistook some of the hover emphasis for selection. The [geometry check](evidence/reselect-target/wrapped.json) found a regression at both desktop widths. At 120% the row shrank from 101.61 to 80.63 CSS pixels after reselection. At 100% it shrank from 70.05 to 52.55. A second click near the old bottom edge could hit Traffic. This was a risk inferred from the rectangles. Repeated center clicks succeeded.

The final layout places “Target” with Kelda’s name and reserves the following line for the action. Traffic keeps “Observation only”. The selected state and the action remain separate from launch eligibility. Contact expiry removes the row and standing down removes its target label.

| [Inspecting Royal Viking Star](evidence/reselect-target/before-select.jpg) | [Kelda selected](evidence/reselect-target/selected.jpg) | [VLS through the lens](evidence/reselect-target/lens.jpg) |
| --- | --- | --- |
| Sable keeps its target. The row predicts the camera stays put. | The Single torpedo is ready. The captain must still choose Launch. | Reselecting Kelda still leaves VLS in review until the captain exits the lens. |

A fifth independent reader identified the inspection, target, unchanged camera and manual launch in the final frame. They still questioned the need to reselect a ship when its report remains current, and wanted the ship named in the prompt itself. No comparative accuracy win. Both the control and final readers predicted the outcomes correctly. These were model readings of paused frames, separate from the scripted input checks. Human and speech checks remain open.

[Eight desktop runs](evidence/reselect-target/cues.json) at 1440×900 and 1920×1080, each at 100% and 120%, matched the [control camera and helm checks](evidence/helm-launch-gate/cues.json). At 120% we activated the contact row twice. At 100% we used the drawer shortcut and repeated Enter or clicked its old center. All eight reselection pairs kept the row rectangle unchanged. Direct activation retained focus on Kelda. The drawer moved focus to its heading. A second pointer click on inert text can clear focus. Only manual launch entered chase. Both [VLS runs](evidence/reselect-target/lens.json) matched the [earlier journals](evidence/helm-launch-gate/final.json) through stand-down and Single preparation. Specs were 1440×900/120% pointer and 1920×1080/150% keyboard with X bound for the lens. The latter scale is an injected stress case.

Use `npm run build && npm run offline`, `OUT=results/row-cues node tools/contact-cues.mjs` and `OUT=results/row-lens node tools/lens-restrictions.mjs --gate`. Use b5775493 and its harness for the control. `node --test --test-concurrency=2 theatre*.test.js launch*.test.js war-sim.test.js weapon*.test.js contact-*.test.js live-brief.test.js` passed 140 tests.

## What did the crew finish loading?

#395 #397 #22 #385 · One second before the crew finishes loading for Kelda, inspect Royal Viking Star. Even with a current report on Kelda, Sable requires the inspected ship to match the prepared target before enabling manual launch. The [previous check](#what-changes-when-i-reselect-kelda) left this requirement unclear. Watch said “Awaiting launch order” while the game would reject that order.

| [Previous Watch](evidence/loading-report/base.jpg) | [Revised Watch](evidence/loading-report/new.jpg) | [Sable’s Weapons](evidence/loading-report/weapons.jpg) |
| --- | --- | --- |
| At 00:36, Kelda’s Heavy torpedo appeared ready for a launch order. | The crew reports loading complete and names Kelda for target confirmation. | The drawer explains the selection requirement. The shortcut reselects Kelda. Launch stays separate. |

The historical line describes selection at loading time. A later inspection can change what the captain can do. Evasion takes precedence, and lens restrictions stay in the live UI. Previously saved input journals reconstruct the revised wording on replay.

[Control 4585a140](evidence/loading-report/base.json) and [revision](evidence/loading-report/new.json) each ran Single, Heavy and VLS at 1440×900/120% by pointer and 1920×1080/150% by keyboard. The latter is a stored preference stress case. All six pairs matched on saved journal hashes, helm, time, stock, inspection and restored launch availability. Only the drawer explanation and Watch lines differed in the sampled data. The browser runs stopped at enabled launch. Unit tests issued a separate launch and verified a single report of each event in order after replay and live-log rollover.

Two independent Astra 6.3 readers each saw one unlabeled Heavy Watch frame. Both knew to reselect Kelda and check Weapons. Neither inferred all launch conditions. No accuracy gain demonstrated. Human and speech checks remain open.

Rebuild with `npm run build && npm run offline`. Use the current harness with `BUILD=results/loading-control.html OUT=results/loading-base node tools/loading-report.mjs --control` against the earlier offline build and `OUT=results/loading-new node tools/loading-report.mjs` for the revision. Run `node --test --test-concurrency=2 launch*.test.js war-sim.test.js weapon*.test.js contact-*.test.js live-brief.test.js watch*.test.js incoming*.test.js vls*.test.js captain-save*.test.js` for 206 passing tests.

## Can I reopen a saved return to port?

Continue left Reid on the [title screen](evidence/port-continue/before.jpg) with a valid journal. The stand-down change in 422ddaa5 had introduced a read of wartime-only `standby` in the earlier port screen. That screen now shows [the saved next step](evidence/port-continue/after.jpg) again. The change applies only to existing version 1 returns. New campaigns keep wartime orders.

* [55d13188](evidence/port-continue/old150.json) failed six of six with `standby is not defined` before opening port. The control harness expects this error. [Fixed](evidence/port-continue/new150.json) opened all six twice. First return, late return and second return kept their original bytes through Service record, Back, reload and Continue. Only the first offered Review orders, which also returned focus after Back.
* [Wartime checks](evidence/port-continue/war.json) used the same offline build. Both Ames histories kept Operation report first, preserved the journal on cancellation and matched frozen departure bytes on sailing. Completed tours were loaded from fixtures. No new full patrol was played here.
* Reproduce with `npm run build && npm run offline`, then `node tools/port-continue.mjs` and `node tools/stand-down.mjs`. For the control set BUILD to the older offline file and run `OUT=results/control node tools/port-continue.mjs --control`. Chromium used 1440×900 at 120% and 1920×1080 at 150%. The archived checks used clicks and targeted Enter respectively. `node --test --test-concurrency=2 captain-*.test.js war-*.test.js faslane*.test.js sighting.test.js` passed 379 tests.

Two independent Astra 6.3 still reviews flagged different risks for #413 and #5. The [docked chart](evidence/port-continue/1920-empty-port.jpg) marks the previous exit like a current objective. Compare [Cold Waters pp. 43–44](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) and [current objective guidance](https://gameaccessibilityguidelines.com/indicate-allow-reminder-of-current-objectives-during-gameplay/). “No further assignment” leads to [“Lock final assignment and sail”](evidence/port-continue/1920-empty-preview.jpg) even for an optional patrol. Compare [Silent Hunter III p. 7](https://store.steampowered.com/manual/15210) on repair time and [Xbox 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) on predictable outcomes. Ask a captain where Sable is now and which action advances time. These are review questions pending roadmap direction and human play.

## Does one selection confirm Kelda?

#395 #397 #22 #385 · While inspecting Royal Viking Star, Sable's captain can return to the loaded target with one action. The button now names the ship it selects and the panel it shows. The loaded status explains that one selection confirms the target and launch requires a separate order. The button references the status as its accessible description. Existing preparation, suspension and VLS lens messages keep priority.

The check applies [predictable outcomes](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) to the separation of selection and firing in the [Cold Waters manual p. 10](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) and [Silent Hunter IV pp. 9 and 63](https://store.steampowered.com/manual/15200). Four Astra 6.3 readers independently saw one unlabelled still each and predicted the effect of the button below the target.

| Frame | Prediction and uncertainty |
| --- | --- |
| [Original](evidence/confirm-target/gull.jpg) | Expected Contacts without firing. Unsure who selects Kelda. |
| [Separate launch explained](evidence/confirm-target/pike.jpg) | Confident there is no firing. Still unsure who selects Kelda. |
| [Both actions named](evidence/confirm-target/seal.jpg) | Expected automatic selection and Contacts. Unsure whether confirmation needs another click. |
| [One selection](evidence/confirm-target/orca.jpg) | Expected automatic selection and Contacts without firing. Asked why confirmation is needed and where Launch appears. |

These readings identify questions for human play. One reader per variant cannot establish a preference or a reduction in mistakes. Screen reader speech remains untested.

Offline Chromium compared 1440×900/120% clicks with 1920×1080/150% Enter. Single, Heavy and VLS preserved all six journal hashes, paused times, helm orders, stock and selected IDs across the [control](evidence/confirm-target/old.json), [status change](evidence/confirm-target/note-only.json), [button change](evidence/confirm-target/action.json) and [one-selection instruction](evidence/confirm-target/once.json). Continue restored inspection. Selecting Kelda focused the target heading. Repeating the input left the weapon ready. The [150% button](evidence/confirm-target/large.jpg) wraps onto two lines without drawer overflow.

Four [renewal and expiry runs](evidence/confirm-target/renew.json) retained all six torpedoes. A lapsed track canceled the order. Two [secondary target runs](evidence/confirm-target/fire.json) used separate launch commands, damaged Kelda, sank her on the second hit and restored matching journals with four torpedoes. The 150 targeted Node tests passed.

Build with `npm run build && npm run offline`. Run `node tools/loading-report.mjs`, `node tools/track-window.mjs` and `node tools/launch-effect.mjs`. To compare with 7f68eda3, set BUILD to its offline file and run `OUT=results/confirm-old node tools/loading-report.mjs --prior-confirm`.

## Where does focus go at the track deadline?

#397 #395 #385 #102 #22 · At 02:59 Reid has 13 seconds of track and can still start a 12-second update. At 03:00 [the old screen](evidence/track-focus/before.jpg) disabled Update and lost keyboard focus to the document. [Contacts now focuses Close](evidence/track-focus/after.jpg), the same fallback used when Fleet submission expires. Arrow Down reaches Send without transmitting. At 03:12 the track expires, the crew cancels the order and focus returns to Close. Escape exits Contacts.

[Control](evidence/track-focus/before.json) and [revision](evidence/track-focus/after.json) matched on timing, track, helm, magazine and launch availability at the deadline. Both revised runs retained six torpedoes and one VLS round through expiry. Offline Chromium at 1440×900/120% and 1920×1080/150% placed focus directly on Update before letting the clock run. Subsequent navigation used actual keys. This checks focus continuity, not discovery by tabbing or speech. 168 targeted tests passed.

Run `npm run build && npm run offline && node tools/track-focus.mjs`. With BUILD pointing to the offline file from c484c3eb, run `OUT=results/focus-before node tools/track-focus.mjs --control` to assert the original failure.

## Does the end of Evade clear Petrel to fire?

#397 #395 #22 #102 · An independent Astra 6.3 review found that Battle orders [gave the same advice](evidence/evade-confirm/old.jpg) with Petrel or traffic selected during Evade. The captain still had to confirm the loaded target. [The revised briefing](evidence/evade-confirm/new.jpg) names Petrel when confirmation is needed. A threatened track expiry still takes precedence. The VLS lens retains its exit instructions.

At 02:27 Reid evaded and reviewed orders with Petrel selected, then inspected traffic and reviewed again. The [control](evidence/evade-confirm/old.json) and [revision](evidence/evade-confirm/new.json) matched except for the confirmation sentence. The clock stayed paused during review. At 03:12 the hold ended with Launch still hidden. [Selecting Petrel](evidence/evade-confirm/ready.jpg) enabled Launch and kept five torpedoes, one VLS round and the same helm orders. Both chart runs preserved the original saved journal.

The simulation test rejects firing throughout the hold and after release while inspecting traffic. A separate launch after confirmation spends one torpedo. The first test expected the filtered map view and Battle orders to be identical. The map omits dated flight history by design. The test now also checks the live helicopter departure receipt at seconds 181 through 188.

Reproduce in offline Chromium with `npm run build && npm run offline && node tools/evade-confirm.mjs`. Use BUILD pointing at 37bcda0f and `OUT=results/evade-old node tools/evade-confirm.mjs --control` for the control. The runs used 1440×900/120% pointer and 1920×1080/150% Enter. Exterior camera and human comprehension were untested in this comparison.

## Can Sable stay at Faslane and sail later?

#413 #5 #6 · Yes. With one opponent sunk and the other under repair, Operation report remains the first action. On the [optional final board](evidence/optional-return/preview.jpg), **Back to port** preserves the return time and restores focus to Preview free patrol. **Sail on final free patrol** advances to 19 June at 06:00 UTC and commits the second patrol. When Fleet offers another assignment alongside Free patrol, choosing Free patrol still locks that assignment.

The [earlier crosshair](evidence/optional-return/prior.jpg) looked like a destination. The [docked chart](evidence/optional-return/port.jpg) now labels the recorded exit in the past tense. It remains decorative. The same report text names the exit in Operation report. Live exit cues and saved fields are unchanged.

* Both Ames histories at 1440×900/120% by pointer and 1920×1080/150% by Enter matched the [control](evidence/optional-return/control.json) on report, port, cancellation, committed save and completed tour. All four [revised runs](evidence/optional-return/verified.json) checked focus, panel fit, button edges, accessible names and the frozen active patrol. The first run exposed an arrow in the accessible Sail name. The optional button now supplies the label explicitly.
* [History checks](evidence/optional-return/history.json) opened each journal twice with unchanged bytes. The [West return](evidence/optional-return/west.jpg) used a [seed 7 Free patrol](evidence/optional-return/west.json) with Select exit and Guide at time zero. The [overdue report](evidence/optional-return/overdue.jpg) drew no exit. Its [journal](evidence/optional-return/overdue.json) comes from advancing [the last second](evidence/faslane-overrun/last.json) to 76,400. The bytes match the saved SHA-256 in [the archived run](evidence/last-watch/after.json).
* Three independent Astra 6.3 still readers saw the port, preview or both. Both readers shown the chart understood that the dot recorded the previous exit. The reader shown both screens predicted that Back preserves the clock and permits later sailing. The preview-only reader was less sure. Both preview readers questioned whether “Launch disabled” prevents departure. Roadmap review requested. Human comprehension and screen reader speech remain unverified.

The 20 ordinary and terminal runs matched across the [earlier build](evidence/optional-return/mixed-control.json) and [first revision](evidence/optional-return/mixed-final.json), including both first boards and all 18 departure hashes and starting tracks. After adding the accessible label to the optional button, the [mixed choices](evidence/optional-return/optional-mixed.json) matched again at both sizes. All [six archived port checks](evidence/optional-return/optional-legacy.json) retained the original journals. The 86 targeted tests passed.

Build with `npm run build && npm run offline`. Use separate OUT directories for `node tools/stand-down.mjs`, `node tools/stand-down.mjs --history`, `node tools/fleet-payoff.mjs`, `node tools/fleet-payoff.mjs --mixed` and `node tools/port-continue.mjs`. The control used dfb76101 with its own scripts.

## Does confirming Petrel order a launch?

#395 #397 #22 #102 #385 #73 · Reid at 02:27 has a Single torpedo loaded for Petrel and an incoming warning. During Evade, inspecting Royal Viking Star leaves the loaded target on Petrel. The row for the prepared target says “Confirm, keep view” when selection preserves the camera. Returning Home changes the camera independently. The crew states that launch is manual when the current report lasts beyond the hold. If the report might expire first, the track deadline still takes priority.

Three independent Astra 6.3 readers predicted outcomes from one paused exterior frame each. Each named Sable as the controlled boat, Royal Viking Star as selected and Petrel as the target. Both the [original](evidence/petrel-contacts/reef.jpg) and [confirmation wording alone](evidence/petrel-contacts/bank.jpg) left automatic firing unclear. The [manual launch reminder](evidence/petrel-contacts/islet.jpg) reader expected a separate order but questioned where to issue it and whether confirmation changes the selection. These observations cannot establish a comparative win. A separate reviewer noted the distance from the lower-left helm to the warning and Weapons. Compare [temporary information and sightlines](https://gameaccessibilityguidelines.com/avoid-placing-essential-temporary-information-outside-the-players-eye-line/) and [Cold Waters p. 10](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) on distinct contact and tube selection.

At 1920×1080/150% the prepared row shrank from 176.125 to 149.875 CSS pixels between [release](evidence/petrel-contacts/1920-traffic-release.jpg) and [confirmation](evidence/petrel-contacts/1920-traffic-confirmed.jpg). The row below moved into the old hit area. Splitting the report timer across the two lines already used for target and action gives the action room. Another check found Contacts [covering the mast controls](evidence/petrel-contacts/covered.jpg) by 19.1875 pixels at 1440×900/120% and 30 at 1920×1080/150%. The exterior desk now reserves the mast row when visible.

Two more independent Astra 6.3 readers each saw one 1440×900 release frame. The [traffic reader](evidence/petrel-contacts/1440-traffic-release.jpg) chose the Petrel row and expected to keep the camera and all rounds. They questioned whether the shortcut in Weapons kept the same view. The [Petrel reader](evidence/petrel-contacts/1440-petrel-release.jpg) chose Launch and expected four torpedoes left but could not tell whether the camera would follow the weapon. Both named Sable. These are predictions. The release checks stop at an enabled Launch.

With VLS loaded for Kelda and traffic selected, [Contacts clears all three visible mast controls](evidence/petrel-contacts/clear.jpg) by 8 CSS pixels at both sizes. [Lens entry](evidence/petrel-contacts/lens.jpg) and exit worked while paused at 00:40 and Weapons still required reselection. Compare [overlap](evidence/petrel-contacts/mast-prior.json) and [clearance](evidence/petrel-contacts/mast-verified.json). The earlier probe also counted a hidden sights button. Only visible buttons count in the revised corner checks. Both [lens restrictions](evidence/petrel-contacts/petrel-lens.json) runs passed.

Rebuild with `npm run build && npm run offline`. Run each check with a separate OUT directory in muted, offline Chromium with a controlled clock.

```sh
OUT=results/petrel-stable node tools/evade-confirm.mjs --contacts
OUT=results/mast-verified node tools/lens-restrictions.mjs --mast
OUT=results/petrel-lens node tools/lens-restrictions.mjs --gate
OUT=results/petrel-cues node tools/contact-cues.mjs
```

For 9e8125b6 use its offline HTML as BUILD with the current tools. Add `--prior-cue` to the first command and `--control` to the second. [Eight drill and war runs](evidence/petrel-contacts/petrel-cues.json) covered pointer and keyboard selection at both desktop sizes with 100% and 120% UI. All 205 focused tests passed. Human comprehension, audio and M2 frame times remain unmeasured.

[Four control runs](evidence/petrel-contacts/petrel-prior.json) and [four revised runs](evidence/petrel-contacts/petrel-stable.json) paired 1440×900/120% clicks and 1920×1080/150% Enter with each selection. Chart, Exterior and Home preserved the inspected ship. At 03:12 keeping Petrel selected enabled Launch. Inspecting traffic required confirming Petrel first. Neither path spent ammunition or changed the saved patrol. Helm orders, camera mode and clock matched the control at corresponding checkpoints. The target rectangle stayed fixed from [release](evidence/petrel-contacts/release.jpg) through [confirmation](evidence/petrel-contacts/confirmed.jpg) at both sizes.

## Does the Weapons shortcut move the camera?

#395 #397 #22 #102 · A player reading the Petrel row correctly predicted the view would stay on Sable but questioned the adjacent Weapons shortcut. [Cold Waters pp. 10, 21 and 51](https://store.steampowered.com/manual/541210) separates selection from viewing. A second click on a selected track can move its camera. This makes repeat input worth testing here. The [GOV.UK button guidance](https://design-system.service.gov.uk/components/button/) recommends using the label and context to convey the action.

In wartime Weapons the button still says which ship it selects and that Contacts opens. Once loaded, the description attached to that button now explains the camera stays put and launch takes another order. Evade and restricted VLS keep their own instructions. The explanation applies to confirmation only. No change to camera routing, drill behavior or firing rules.

Two independent Astra 6.3 readers each predicted one click from a single paused frame. Both expected to select Petrel and open Contacts without launching. The [earlier frame](evidence/confirm-view/before.jpg) reader made no camera prediction. The [revised frame](evidence/confirm-view/after.jpg) reader predicted the camera would stay on Sable. Both questioned whether Weapons stays open and where Launch appears. [After selection](evidence/confirm-view/selected.jpg) Weapons remains open with Launch below Stand down. An omitted prediction is not an error. No human or competitive win established.

[Six chart checks](evidence/confirm-view/loading.json) let Single, Heavy and VLS finish loading for Kelda while inspecting Royal Viking Star. All preserved the watch entry, target and ammunition through saving, reload, selection and repeat input. [Heavy at 150%](evidence/confirm-view/heavy.jpg) fits without scrolling. 205 focused tests passed.

[Control](evidence/confirm-view/before.json) and [revision](evidence/confirm-view/after.json) took the same Reid patrol through Evade and closed Contacts before using Weapons. On both builds at 03:12 the shortcut opened Contacts with Petrel selected, focused the Weapons heading and kept the camera on Sable. A second click at the same point (1440×900/120%) or Enter (1920×1080/150%) kept five torpedoes and one VLS round, with unchanged helm orders and paused time. The new Launch button started 89 and 155 CSS pixels below the old shortcut rectangle respectively. Actual launch camera behavior is outside this check.

Run `npm run build && npm run offline`, then `OUT=results/view-after node tools/evade-confirm.mjs --shortcut` and `OUT=results/confirm-loading node tools/loading-report.mjs`. Use the 86e30d29 offline HTML as BUILD with `--shortcut --prior-view` and a separate OUT for the earlier wording.

## Can Sable sail when there are no targets?

#413 #5 #6 #397 · Yes. The [departure preview](evidence/port-weapons/preview.jpg), Orders and [Battle orders](evidence/port-weapons/brief.jpg) now say “No listed targets · Weapons cannot fire”. The previous “Launch disabled” could refer to leaving port. The restriction covers the torpedoes and VLS regardless of remaining stores. On this optional patrol Sable can return via either exit. The fleet roster and availability rules are unchanged.

Two independent Astra 6.3 readers each saw one 1440×900 frame. The [control reader](evidence/port-weapons/prior.jpg) questioned whether Sable could depart. The revised reader predicted that Sable could sail but could not fire even with ammunition aboard. They were uncertain about time passing on Back and changing the loadout at port. One reading per build cannot establish a human comprehension improvement.

[Four earlier runs](evidence/port-weapons/prior.json) matched [four revised runs](evidence/port-weapons/after.json) in every recorded field except the changed sentence. Each Ames history used pointer at 1440×900/120% and Enter at [1920×1080/150%](evidence/port-weapons/large.jpg). Back restored focus and preserved the original save bytes. Sailing matched each frozen second departure. Both buttons fit, and each preview had zero panel overflow.

[Fourteen patrols](evidence/port-weapons/hunt.json) checked departure, reload, Weapons, Orders and Battle orders. Six had no available target and disabled all three weapon choices. The other eight retained their eligible ships and weapons. All 472 focused tests passed. Rebuild with `npm run build && npm run offline`, then run `node tools/stand-down.mjs` and `node tools/next-hunt.mjs` with separate OUT directories. The earlier run used f350719c and its own stand-down script.

## What does Tern do at relief release?

#397 #6 · Reid’s second patrol, 19 June. Kelda is under repair. Tern escorts Petrel until 02:00 elapsed. We varied the time of a Single hit by one second on either side of release. All three cases assign one East exit crossing. Petrel’s possible torpedo has its own event linked to the outgoing order. There is no simultaneous depth-charge response. This comparison makes no change to which ships can retaliate.

| Petrel damaged | Tern at impact | Next step |
| --- | --- | --- |
| [01:59](evidence/tern-release/tern-119.json) | Relief interrupted while under way | Continues to East exit |
| [02:00](evidence/tern-release/tern-120.json) | Stops at the roadstead before impact on the same tick | Weighs anchor and heads for East exit |
| [02:01](evidence/tern-release/tern-121.json) | Already at anchor | Weighs anchor and heads for East exit |

The [previous Watch](evidence/tern-release/prior.jpg) said “inbound” even at zero speed. The [first revision](evidence/tern-release/first.jpg) applies the existing weighing-anchor message to released relief duty. Independent Astra 6.3 readers each saw one frame. The first assumed Tern was moving and the second expected departure. Both quoted “No threat” from a longer sonar line clipped by the scroll area. That fragment could be read as an all-clear. The compact report now says “Sonar · Possible torpedo.” The separate crew warning still says “Unconfirmed. Keep watch.”

A third reader saw the [shorter line](evidence/tern-release/compact.jpg) and understood the possible threat but questioned whether it was a separate weapon heading toward Sable. The threat is unconfirmed at this point. Even on one line the text rectangle extended 4.25 CSS pixels past the list on the laptop. The left-side Watch now uses its existing compact row padding at laptop heights. See [1440×900/120%](evidence/tern-release/watch.jpg) and [1920×1080/150%](evidence/tern-release/large.jpg). The [chart and exterior bounds checks](evidence/tern-release/bounds.json) used tools/watch-bounds.mjs with the second size changed to 1920×1080/150% for this run. Scrolling, keyboard navigation and returning focus passed in all four cases.

The [regression tests](../petrel-reassignment.test.js) cover one step after Continue, anonymous Tern, one sweep and damage through 67 seconds after each impact. The anonymous check removes Tern’s identification in a test copy. The desktop checks use unmodified journals. 177 focused tests passed.

[Six baseline](evidence/tern-release/prior.json) and [six final](evidence/tern-release/verified.json) muted Chromium runs resumed one second before impact, advanced through it, opened Watch, saved and reopened Watch. Save hashes, crossing windows and incoming IDs matched. The warning cleared the list bottom by 5.75 CSS pixels on the laptop and 119.53 on the desktop. Earlier journals reconstruct the revised text on replay. Use `npm run build && npm run offline && node tools/tern-release.mjs`. For the earlier build use `BUILD=path/to/74877d65.html OUT=results/tern-base node tools/tern-release.mjs --prior`. No human playtest or M2 measurement here.

## Where will the camera go when I launch?

#397 #395 #22 #38 #102 #385 · The Weapons drawer predicts the immediate launch view once the order can fire. The aircraft view, lens and reduced motion block automatic weapon tracking. On the chart the map stays open. In Exterior, with automatic tracking enabled, Weapons identifies the torpedo or missile the camera will follow. The same setting check controls the cut. The Launch button references the cue and cost even while time runs. An unavailable order makes no promise about a camera change.

Independent Astra 6.3 readers each saw a single paused frame. The [control reader](evidence/launch-view/prior.jpg) expected the camera to stay with Sable. The [revised reader](evidence/launch-view/ready.jpg) predicted the chase and asked how to return and whether the weapon could be steered. Both predicted unchanged manual helm, paused time, one torpedo spent and damage on a hit. A third reader saw only [the chase](evidence/launch-view/chase.jpg) and identified Sable as the controlled boat, Home, the pause control, 36 seconds to report and an unknown outcome. This is a small prediction check. It does not measure human comprehension.

[Ten control](evidence/launch-view/prior.json) and [ten revised](evidence/launch-view/final.json) launches matched on camera mode, clock, helm and stock before launch, after acceptance and on Home. At 1440×900/120% we used clicks and at 1920×1080/150% Enter. Single and [VLS](evidence/launch-view/missile.jpg) entered automatic chase. Manual Heavy, [reduced-motion VLS](evidence/launch-view/reduced.jpg) and [chart Single](evidence/launch-view/chart.jpg) preserved the view until W. Home returned each to Sable. The camera prediction does not change the follow preference or the report deadline.

The older launch-call check expected the Weapons station to hide the committed round when closing the drawer. The live station now retains it. The check verifies the visible round, target and status against the chart timer. The 208 focused tests also cover blocked orders and VLS lens restrictions. Aircraft and lens camera behavior were not exercised in these desktop runs.

[Four running launches](evidence/launch-view/running.json) advanced one second before pausing for takeover. Automatic VLS followed the missile. Manual Single stayed with Sable. [Eight clock and Watch runs](evidence/launch-view/timers.json) included Heavy stand-down at both sizes and checked one launch entry per accepted order. All checks ran in muted Chromium with a controlled clock.

Rebuild with `npm run build && npm run offline`. Give separate OUT directories to `node tools/launch-view.mjs`, `node tools/launch-view.mjs --running` and `node tools/launch-call.mjs`. For the earlier prediction use the 31660a0d offline HTML as BUILD with `node tools/launch-view.mjs --prior`.

## What stays in view when Sable fires while observing?

#397 #395 #22 #38 #60 #73 #102 · The available launch action now identifies the view that stays open. This replaces “View stays put” while observing the helicopter or using the lens. The helicopter is a camera subject. Sable still owns the helm and the order against Kelda. The cue describes the immediate cut only. The aircraft can leave as the patrol clock advances.

Two independent Astra 6.3 readers saw the [previous](evidence/launch-observer/prior.jpg) and [revised](evidence/launch-observer/single.jpg) 1440×900 frames separately. Both identified Sable, Kelda, one torpedo spent, the paused clock, the retained helicopter view and the uncertainty of a hit. The second also mentioned Home. No demonstrated prediction advantage.

At 02:16 the [helicopter control](evidence/launch-observer/heli-prior.json) and [revision](evidence/launch-observer/heli-verified.json) paired a Single launch by click at 1440×900/120% with a [VLS launch](evidence/launch-observer/vls.jpg) by Enter at 1920×1080/150%. Both stayed in observation after firing. W tracked the committed weapon and Home restored Sable. The helm, time and inventories agreed at corresponding checkpoints.

At 00:40 the [lens control](evidence/launch-observer/lens-view-prior.json) and [revision](evidence/launch-observer/lens-view.json) fired Heavy at both sizes. [The lens](evidence/launch-observer/lens.jpg) retained 041° and 2×. Both the pointer and W entered [the chase](evidence/launch-observer/follow.jpg). The return button and Home [restored the same lens](evidence/launch-observer/return.jpg). All six controls passed center hit tests. Each reload reproduced the same save hash and one fire command. VLS remains restricted in the lens.

Build with `npm run build && npm run offline`. Use separate OUT directories for `node tools/flight-launch.mjs` and `node tools/lens-launch.mjs --large`. Set BUILD to the 985e78ef offline HTML and add `--prior` and `--prior-view` respectively for the controls. The 163 focused tests and four paired muted Chromium cases passed. Human comprehension, real-time aircraft departure during a launch and hardware performance remain unmeasured by these checks.

## Can the track expire before the weapon report?

#397 #60 #22 #38 #102 #385 #395 #6 · Sable fires at Kelda at 02:59 while the captain watches a routine helicopter. The current sighting runs out at 03:12. The weapon strip now shows that deadline beside the report countdown when the sighting cannot last through the report. An update due before expiry clears the warning. The crew can also acquire a fresh sighting, so the warning describes the current track.

Two Astra 6.3 readers independently saw one unnamed 1440×900 chase frame each. Both identified Sable’s manual helm, the camera, Kelda, Home and the 03:35 report. Only the [revised frame](evidence/flight-expiry/1440-single-chase.jpg) reader predicted expiry at 03:12. The [original frame](evidence/flight-expiry/prior.jpg) reader had no separate deadline. Neither inferred an impact time. The revised reader was unsure whether expiry changes guidance. In this fixture the simulation resolves both shots with one damage step regardless of renewal. The player loses the view and target identification on expiry. The UI makes no promise of a hit.

The [control](evidence/flight-expiry/prior.json) and [countdown build](evidence/flight-expiry/verified.json) each ran four muted offline Chromium cases with a controlled clock. Single used a pointer at 1440×900/120%. [VLS](evidence/flight-expiry/1920-vls-initial.jpg) used Enter at 1920×1080/150%. After the helicopter departed, Sable was in view at 03:01. W entered the chase. At 03:12 an [expired track](evidence/flight-expiry/1440-single-deadline.jpg) returned the camera to Sable with 23 or 11 seconds to report. Starting the 12-second update at 02:59, the last eligible second, [kept the chase open](evidence/flight-expiry/renewed.jpg) until Home. Each paired run matched through chart reload, including helm, stores and save SHA-256. Only the warning differed in the recorded fields.

A separate chart check caught [panel overlap](evidence/flight-expiry/overlap.jpg) before expiry. Stacking the clocks alone still left 4.8 px of overlap. Moving the stack toward the open space left 31 and 44 px of clearance at [1440](evidence/flight-expiry/1440-single-short.jpg) and 209 and 223 px at [1920](evidence/flight-expiry/1920-vls-short.jpg). Compare the [original](evidence/flight-expiry/chart-prior.json) and [final chart build](evidence/flight-expiry/chart.json). This last CSS change applies only to a chart with both clocks visible, a state the four earlier expiry runs never entered.

Run `npm run build && npm run offline` then `node tools/flight-launch.mjs --expiry` and repeat with `--chart` in separate OUT directories. For controls use BUILD pointing to the offline HTML from 34b8f172 with `--old-timer`. All 188 focused tests passed, including simulation replay through impact. Browser checks ended before impact. Human comprehension, unpaused wall-clock timing and M2 performance remain open.

## Is my shot still running after the camera drops?

#397 #22 #38 #6 #102 · During the gap between track expiry and the report, the strip now says “Your torpedo running” or “Your VLS in flight”. It removes the target name and camera action. The running label ends when the report arrives.

Two independent Astra 6.3 readers each saw one paused Sable frame at 03:12. The [original reader](evidence/lost-track-report/prior.jpg) saw “In water” but was unsure about continued movement. The [revised reader](evidence/lost-track-report/1440-single-chase-expired.jpg) was confident the shot was running. Both expected a report in 23 seconds and withheld judgment on the hit. The second still questioned whose track expired, guidance and reacquisition. This was a still reading with one reader per version. Human play remains open.

In Lynn’s seed 7 raider patrol, request Sonar at 00:00, select Kelda and prepare at 00:12, fire at 02:59. From 03:10 stay on the chart through the report, or press W and save after automatic return to Sable at 03:12. Continue on the chart. At 1440×900/120% the [Single report](evidence/lost-track-report/1440-single-reported.jpg) arrived at 03:35. At 1920×1080/150% the [VLS countdown](evidence/lost-track-report/1920-vls-expired.jpg) ended with [the report](evidence/lost-track-report/1920-vls-reported.jpg) at 03:23. The strip says “Report logged”. Replaying the journals showed Kelda damaged and an escort response in both cases. The earliest expiry view contained neither outcome.

The [control](evidence/lost-track-report/prior.json) and [revision](evidence/lost-track-report/report.json) matched on saved hashes, times, helm and inventory. Each weapon produced identical final saves across camera paths. All [six journals](evidence/lost-track-report/) replayed with one fire order. Run `npm run build && npm run offline`, then `node tools/flight-launch.mjs --outcome`. Set BUILD to 69954482 offline HTML and add `--old-loss` for the control. Use separate OUT directories. 188 focused tests passed. Muted Chromium used controlled time. This checks no further than the first response and does not measure native performance.

## What did the crew report without a live track?

#397 #22 #38 #6 #102 · The chart used to say “Report logged” as the first escort warning appeared. The weapon strip now shows a dated result if a public damage record or confirmed sinking matches both the target and the exact shot time. It cannot use older damage, a later sinking or an unseen ship’s current state. With no matching result it retains “Report logged”. The chase button stays unavailable.

One independent Astra 6.3 reader saw the [control](evidence/expired-receipt/control.jpg) and could not determine whether Kelda was damaged. Another saw the [first revision](evidence/expired-receipt/intermediate.jpg) and understood the damage but attributed 03:35 to expiry. The track had expired at 03:12. Both recognized the 54-second escort warning and the cost of breaking off. The final heading identifies the weapon report and says “No live track”.

A third independent reader saw the [final torpedo frame](evidence/expired-receipt/1440-single-reported.jpg). They identified 03:35 as the report time, Kelda as damaged, the ongoing order to sink her and the 54-second choice. They could not locate Kelda or identify the escort. One still per reader cannot establish human comprehension.

Repeat the previous Lynn fixture with `node tools/flight-launch.mjs --outcome` after `npm run build && npm run offline`. Set BUILD to 9fca54dd offline HTML and add `--old-receipt` for the control. Use separate OUT directories. The first check incorrectly expected 54 seconds for both weapons. The [VLS report](evidence/expired-receipt/1920-vls-reported.jpg) arrives 12 seconds earlier at 03:23 and allows 66 seconds. Both warnings lead to 04:29. The harness now checks the two intervals separately.

[Control](evidence/expired-receipt/control.json) and [revision](evidence/expired-receipt/verified.json) matched on time, helm, inventory, escort warning and save hashes in four paired muted Chromium cases. The chart-only and chase with reload paths agreed at 1440×900/120% for Single and 1920×1080/150% for VLS. All six journals replayed with one launch. The 196 focused tests include an archived damage line and a confirmed Petrel sinking. The browser runs cover damage only, with controlled time.

## Can Sable return with a confirmed sinking after track loss?

#397 #22 #38 #6 #102 · Repeat Lynn’s 02:59 order with Heavy. The same contact expires at 03:12 and the same 03:35 torpedo report now [confirms a sinking](evidence/expired-sinking/1440-heavy-reported.jpg). The Single comparison above left Kelda damaged with a counterstrike pending. Here the chart directs Sable to hold the East exit for 210 seconds. No depth-charge warning appears. One independent Astra 6.3 reader identified the sinking, the East exit and zero progress, but was unsure whether leaving would reset the hold.

[Watch after reload](evidence/expired-sinking/1920-heavy-chase-watch.jpg) dates the sonar expiry separately. It lists the sinking once and another report about unidentified West exit traffic in the same second. The [9fca54dd control](evidence/expired-sinking/prior.json) and [e15a886e revision](evidence/expired-sinking/report.json) each ran four muted Chromium cases with controlled time. Stay on the chart or follow with W and reload after losing the track. Save again at 03:35, reload and read Watch. Both paths and both sizes matched on helm, inventory, objective, dated reports and journal hashes. The smaller chart had 13.5 px between the order and receipt.

Simulation replay takes each [03:35 journal](evidence/expired-sinking/1440-heavy-report.json) through Guide, [15:14](evidence/expired-sinking/approach.json) and the [15:15 return](evidence/expired-sinking/port.json). Across both builds the saves matched through the next patrol. From the revised port save, Chromium showed [8,400 t confirmed](evidence/expired-sinking/1440-port.jpg), [five torpedoes and the spent Heavy upgrade](evidence/expired-sinking/1920-orders.jpg). Choose [Hunt Petrel](evidence/expired-sinking/1920-depart.jpg), sail and save at 00:12. Both desktop saves matched the [simulation journal](evidence/expired-sinking/wolf.json) byte for byte. Kelda was absent. This checks the start of patrol two only.

Build with `npm run build && npm run offline`. Set the same OUT directory for `node tools/flight-launch.mjs --sinking` and `node tools/sinking-return.mjs`. Use a separate OUT and BUILD pointing to the older offline HTML and add `--old-receipt` to the first command for comparison. 80 focused tests passed. The browser paths used pointer input at 1440×900/120% and Enter at 1920×1080/150%. Human play and hardware performance remain open.

## What resets Sable’s return hold?

#397 #6 #102 #103 · While Sable earns time, Continue and the [chart](evidence/hold-reset/1920-keep-holding.jpg) now say “Leaving circle resets hold”. The existing orders describe traffic and switching exits. Two independent Astra 6.3 readers saw one title screen each. Both distinguished West selected from East booked, recognized paused time and predicted a return after one more second. The [original reader](evidence/hold-reset/prior.jpg) guessed a reset with low confidence and considered a pause possible. The [revised reader](evidence/hold-reset/1440-keep-start.jpg) expected a reset to zero with high confidence. This is a two-reader still check. Human comprehension remains open.

The [control](evidence/hold-reset/hold-prior.json) and [revision](evidence/hold-reset/hold-new.json) resumed Reid at 19:12 with 209 of 210 seconds earned at West. Escape and Keep in [exit review](evidence/hold-reset/1920-switch-review.jpg) preserved the save and the next tick returned Sable with the assignment incomplete. Switching to booked East reset the hold to 0 of 90 seconds. The next tick advanced the sonar job without returning Sable.

In a separate unbooked West patrol, Sable moved from [107 seconds inside](evidence/hold-reset/1440-leave-inside.jpg) at 17:30 to [zero outside](evidence/hold-reset/1440-leave-outside.jpg) at 17:31. The selected exit remained West. [Original](evidence/hold-reset/leave-prior.json) and [revised](evidence/hold-reset/leave-circle.json) saves matched after crossing and reloaded outside the circle. All six pairs agreed on recorded fields after accounting for the wording. 143 focused tests passed.

Build with `npm run build && npm run offline`. Use separate OUT directories for `node tools/war-preview.mjs --held` and `node tools/war-preview.mjs --leave-circle`. For controls use BUILD pointing to the 35499a4c offline HTML and add `--prior-hold`. Muted Chromium used controlled time at 1440×900/120% and 1920×1080/150%.

## Why confirm Petrel if the round is already loaded?

#395 #397 #22 #102 · Sable’s weapon order can still be for Petrel while the captain inspects Royal Viking Star. The loaded round stays with the original target. The confirmation control now explains which ship is being inspected and which ship requires confirmation. The camera stays put and Weapons remains open for a separate launch. Only a public selection can supply the inspection name.

Two Astra 6.3 research passes informed the change. [Xbox guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) supports explaining an action’s effect alongside its control. The [Cold Waters manual pp. 10, 19–20 and 47](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) distinguishes selecting, viewing and following a weapon. Our [Silent Hunter IV review](https://store.steampowered.com/manual/15200) draws on pp. 62–63 for the distinction between looking, locking and confirming. These references motivated the UI test. They do not establish a genre win.

One independent reader saw the [earlier Petrel shortcut](evidence/confirm-view/after.jpg) and expected to find Launch in Contacts. Another saw [“Launch in Weapons”](evidence/inspection-context/intermediate.jpg) and expected to reopen Weapons. Doing so would close it. Both correctly identified Sable, Petrel, the inspected traffic, the retained camera and the absence of an automatic launch.

A third reader saw the [final shortcut](evidence/inspection-context/1440-traffic-shortcut.jpg) and expected Contacts to open alongside Weapons. They predicted a separate launch action in the left drawer but were unsure of its position. After selection the [actual control](evidence/inspection-context/1920-traffic-ready.jpg) starts 103 px below the former button’s lower edge at 1440×900/120% and 181 px below at 1920×1080/150%. Repeating the click or pressing Enter did not fire. The [Petrel checks](evidence/inspection-context/petrel.json) held through Evade, 02:27 to 03:12, with no change to helm, stores or camera on confirmation.

Six paired [control](evidence/inspection-context/control.json) and [revision](evidence/inspection-context/verified.json) runs loaded Single, [Heavy](evidence/inspection-context/1920-heavy-loaded.jpg) and VLS while inspecting traffic. Both desktop sizes retained matching saves, loaded orders, Watch lines and stock after reload. 182 focused tests passed. Checks cover missing and unreported inspection names. Each still had one Astra 6.3 reader. Human predictions remain open. The research review also flagged whether a paused player knows when the 12-second track update starts. Roadmap review requested under #22.

Build with `npm run build && npm run offline`. Run `node tools/loading-report.mjs` and `node tools/evade-confirm.mjs --shortcut` with separate OUT directories. Use BUILD pointing to the 6beb2037 offline HTML with `--prior-inspection` on the first command for the control. Chromium ran offline with muted audio and a controlled clock.

## Does a track update start the clock?

#22 #397 #395 #102 · A paused captain can queue the last update for Kelda without advancing time or firing Sable’s loaded Heavy torpedo. Contacts now says “12 s after resume” and marks the queued countdown paused. The running duration and late-order refusal are unchanged. This applies the [predictable action guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) identified during the inspection review.

Two independent Astra 6.3 readers saw one frame each. Both predicted a 03:11 update deadline and identified the separate launch order. The [control reader](evidence/paused-track/control.jpg) was uncertain whether Update starts the clock. The [revised reader](evidence/paused-track/1440-renew-selected.jpg) predicted that time stays at 02:59 until Resume. Neither knew whether time would automatically pause on completion. Human predictions remain open.

[Control](evidence/paused-track/control.json) and [revision](evidence/paused-track/verified.json) used Reid with 13 seconds of track left, initially inspecting traffic. Confirm Kelda, request an update and wait 15 seconds of controlled browser time. The [queued watch](evidence/paused-track/1920-renew-queued.jpg) stayed at 12 seconds. Inspecting traffic again preserved the update. At 03:12 renewal retained the order with 179 seconds of track, while skipping the update cancelled the order. No stock was spent. Four paired runs matched saves and recorded state except the two labels.

[Two additional 4× runs](evidence/paused-track/fast.json) sampled the countdown every 250 ms with Kelda selected. After three seconds of controlled time the [report arrived](evidence/paused-track/1920-renew-finished.jpg) at 03:11 with 180 seconds of track. The clock continued and Launch remained available. The harness uses the rate menu to select 4×. Toggling the menu twice left the rate at 1× in the initial check.

Build with `npm run build && npm run offline`. Run `node tools/track-window.mjs` with separate OUT directories for normal and `--fast` runs. For the control add `--prior-pause` with BUILD pointing to the 34162fff offline HTML. Offline muted Chromium used 1440×900/120% pointer and 1920×1080/150% keyboard controls. 182 focused tests passed.

## Can Petrel still threaten Sable after sinking?

#397 #22 #6 · Lynn, seed 7, second patrol. The [first hit](evidence/second-hunt/1440-0-first.jpg) damaged Petrel at 01:28. At the same instant Sonar reported a possible torpedo and Tern headed for East exit. Both choices start with the [same saved warning](evidence/second-hunt/1440-0-warning.json). Heavy was spent on Kelda. Sable has four torpedoes left.

| After Continue | Follow-up result | Risk to Sable | Outcome |
| --- | --- | --- | --- |
| Prepare Single immediately, launch 01:32 | [Sunk at 02:08](evidence/second-hunt/1440-0-second.jpg) | Warning ended before confirmation | East return at 21:12 |
| Wait four seconds, prepare, launch 01:36 | [Sunk at 02:12](evidence/second-hunt/1440-4-second.jpg) | Confirmed at 02:10, 22 seconds to respond. Choose Evade while paused. | [Miss](evidence/second-hunt/1920-4-clear.jpg), East return at 21:12 |
| Same delay and return heading, skip Evade | Sunk at 02:12 | Hit at 02:34 | Flooding loss at 12:34, simulation only |

The first launch (order-52) prompted incoming-88. The second (order-96 in the delayed case) sank Petrel. Only the unanswered threat created damage-154. Both successful paths kept three torpedoes at 02:36. The [operation report](evidence/second-hunt/1920-4-port.jpg) credits Kelda once at 8,400 t and Petrel once at 3,200 t, with both returns at full hull. Reloading the final save reproduced the report text.

Two independent Astra 6.3 readers each saw one 1440-wide sinking frame without the scenario. Both identified Sable, Petrel and the appropriate next action. Both questioned whether the dotted line from the wreck area to East exit was a return order. It depicts Tern’s approach. Flag this for #2 and #397 before changing the chart. These are frame readings. Human play, competitive comparisons and native performance remain open.

Reproduce with `node tools/second-hunt.mjs` against the offline build from 49d02298 and the [second departure](evidence/expired-sinking/wolf.json) at 00:12. Request three Sonar updates, select Petrel and prepare Single. Fire at 00:52. Save and Continue at the warning, follow the table, confirm 020° after sinking and save and Continue again at 02:36. Use 32× for return. The [run log](evidence/second-hunt/report.json) includes build and save hashes. Chromium used a controlled clock, muted sound and manual camera at 1440×900/120% with clicks and 1920×1080/150% with Enter activation. Both use keyboard helm input. Run `node --test second-hunt.test.js` for the three simulation branches.

## Whose course runs past the wreck?

#397 #2 #457 #102 · Tern’s chart caption now names the destination on the existing dotted approach. It uses the announced crossing and identified contact, independently of Sable’s selected exit. The suffix clears when Tern holds or leaves. Clicking the destination text inspects Tern. The helm, selection rules and journal format are unchanged.

Two readers of the [previous second hunt](#can-petrel-still-threaten-sable-after-sinking) questioned whose course the line represented. Separate Astra 6.3 readers of the revised [02:08](evidence/escort-course/1440-0-second.jpg) and [02:12](evidence/escort-course/1440-4-second.jpg) frames attributed the dotted course to Tern and correctly chose return or Evade. One still questioned who must hold the circle. Both revised readers were asked explicitly to interpret the lines, so these readings cannot measure spontaneous recognition.

Three more independent readers each saw one Reid frame. With [destination first](evidence/escort-course/first.jpg) and [distance first](evidence/escort-course/reordered.jpg), readers matched Contacts but thought 17.6 km could mean distance to West exit. With [RANGE added](evidence/escort-course/1920-tern.jpg) the reader identified Sable’s distance to Tern and Tern’s destination separately. The crew message still conceals the endpoint and the cyan impact line can resemble a selection line. No human test yet.

Reproduce with `npm run offline`, then `node tools/wreck-label.mjs --dense` and `node tools/second-hunt.mjs` separately. Desktop Chromium used 1440×900 at 120% and 1920×1080 with a saved 150% preference. The latter exceeds the Settings slider. The [final selected-contact run](evidence/escort-course/dense.json) covers six zoom steps, [grouped names](evidence/escort-course/1440-zoom3.jpg), inspection, impact expiry, wreck expiry and Continue. The [second hunt replay](evidence/escort-course/hunt.json) used the preceding build before adding RANGE to selected Tern. That run keeps Petrel selected. A preliminary run timed out on a 10-second port reload during concurrent testing. The two East screenshots above are from its completed decision frames.

## Is the line to Tern a live range?

#457 #397 #22 #102 · At impact, retire the completed course and launch dot. Keep the ring, chart caption, result strip and W review. A live round still shows its travelled path, current marker and dashed estimate through the final second. See [torpedo approach](evidence/impact-course/1440-single-approach.jpg), [impact](evidence/impact-course/1440-single-impact.jpg), [VLS approach](evidence/impact-course/1440-vls-approach.jpg) and [impact](evidence/impact-course/1440-vls-impact.jpg).

Two independent Astra 6.3 readers each saw one Reid 02:53 frame with Tern selected beside Kelda. The [control reader](evidence/impact-course/before.jpg) called the cyan stroke a possible range line. The [revised reader](evidence/impact-course/1440-tern.jpg) correctly identified the sinking, selection, speed order and continuing helicopter hunt. Both flagged the orange line disappearing behind the panel. The revised reader considered a weapon path among possible meanings. A separate VLS reader identified damage, remaining task, review and counterstrike, but questioned whether another round was still in flight. This is limited frame evidence. Human play and resolving the covered endpoint remain open.

Run `npm run offline` and `node tools/weapon-position.mjs` on 967b9aaa and the revision. Offline Chromium at 1440×900/120% and 1920×1080/saved 150%, controlled clock and muted audio. The [control](evidence/impact-course/control.json) and [revision](evidence/impact-course/revision.json) matched on all existing frame fields and four save hashes. The added stroke check found a course trail on all 36 live frames and none at four impacts. 33 live JPEGs matched byte for byte. Three 1920 torpedo frames differed only within x16–400, y927–1031 over the helm, with no luminance difference above 25/255. Recorded orders matched.

Run `node tools/wreck-label.mjs --dense` for [six zoom steps](evidence/impact-course/1920-zoom3.jpg), both grouped clicks, impact and wreck expiry, save and Continue. [Recorded labels, positions, selection and hashes](evidence/impact-course/dense.json) matched [967b9aaa](evidence/escort-course/dense.json) at both sizes. 156 focused tests passed.

## Can I evade while watching Petrel sink?

#397 #22 #38 #6 · Lynn, seed 7, 19 June 1984. With Sable under manual control, Continue from the [01:28 possible torpedo](evidence/second-hunt/1440-0-warning.json). Wait four seconds, prepare Single, fire at 01:36 and [follow with W](evidence/second-camera/1920-4-follow-launch.jpg). Either stay on the torpedo or press Home and V to return to the chart.

| Elapsed | Sable | Petrel |
| --- | --- | --- |
| 02:10 | Incoming confirmed. Accelerated play pauses at 1× with 24 seconds to respond. | Two seconds to the report in [camera](evidence/second-camera/1440-4-follow-alert.jpg) and [chart](evidence/second-camera/1440-4-skip-alert.jpg). |
| 02:12 | 22 seconds remain. Evade while paused. [Launch hold begins](evidence/second-camera/1440-4-follow-evading.jpg). | Confirmed sunk. |
| 02:36 | Torpedo missed. 21 seconds of hold remain. Save and Continue. | No second credit. |
| 21:12 | East return at full hull. Reload the operation report. | 3,200 t plus Kelda’s 8,400 t. |

The [old button](evidence/second-camera/before.jpg) said “Block fire 45s”. An independent Astra 6.3 reader wondered whether it protected Sable from enemy fire. A fresh reader of [Hold fire 45s](evidence/second-camera/1440-4-follow-second.jpg) predicted the firing cost, unchanged helm and retained pause. The new reader was explicitly asked about cost. A third reader identified both torpedoes at confirmation but questioned what the countdown predicted. The large boat initially looked like Sable to all three until they read the camera labels. The sunk hull still looked intact to the revised reader. Human comprehension remains open.

[Control](evidence/second-camera/control.json) and [revision](evidence/second-camera/revision.json) each cover follow and skip in muted offline Chromium at 1440×900/120% and 1920×1080/saved 150%. All four pairs matched apart from the button text. The 02:36 journal hashes and final save bytes matched the [chart return](evidence/second-hunt/1440-4-return.json) and [port](evidence/second-hunt/1440-4-port.json). 152 focused tests passed.

Run `npm run offline` and `node tools/second-hunt.mjs --camera`. For [before](evidence/second-camera/before.mp4) and [after](evidence/second-camera/after.mp4) clips run `node tools/second-hunt.mjs --film` then `node tools/second-clip.mjs` with FFmpeg. Use BUILD pointing to the 166ff495 offline file and append --prior to the hunt command for the old wording. The clips sample 20 browser frames at 100 ms game-clock intervals between warning and impact and hold each paused decision for two seconds. The recorder waits for the simulation tick before showing the result. These controlled samples do not measure real-time frame rate.

## Can I click the same spot to return during a live shot?

#397 #395 #22 #38 #385 #102 · In Lynn’s Intercept Kelda, launch Single at 00:16 or VLS at 00:20. Click four pixels inside the upper right of Track weapon, let the camera settle, then click the same spot. The control required Home to recover in all four cases. With the subject and report kept together, the second click returned to Sable in every case. Both views stayed paused. Resuming for one second left 35 or 23 seconds to report with one launch in the journal.

| Live shot | Old shift left / down, CSS px | Old points reaching Return | Revised points reaching Return |
| --- | --- | --- | --- |
| [Torpedo](evidence/live-course/1440-single-camera.jpg) | 101.56 / 14.5 | 4 of 9 on each display | 9 of 9 on each display |
| [VLS](evidence/live-course/1920-vls-camera.jpg) | 85.96 / 14.5 | 4 of 9 on each display | 9 of 9 on each display |

The [control](evidence/live-course/control.json) and [revision](evidence/live-course/repeat.json) use muted Chromium at 1440×900/120% and 1920×1080/saved 150%. Nine points use browser hit testing. The upper-right repeat was a physical pointer input through Playwright. All four save hashes matched their pairs. [Delayed loading](evidence/live-course/delay.json) preserved the captain’s Tab move to the rate control on both displays. These tests used the layout revision before changing the early cutoff message.

Two independent Astra 6.3 readers correctly named the target and controlled boat in the [old](evidence/live-course/before.jpg) and revised torpedo camera. Both questioned whether “to report” guarantees a hit or a view change and distinguished Home from the return objective only with some uncertainty. The repeat click improved. The readings do not establish better comprehension of the normal countdown.

### When the track ends first

A separate reader of [two countdowns](evidence/live-course/countdown.jpg) correctly read 11 seconds to track expiry and 34 seconds to report but expected to keep following the weapon. With [the early cutoff cue](evidence/live-course/1440-single-chase.jpg) a fresh reader predicted a return to Sable at expiry with the weapon still running. This is a frame comparison. Human play, native hardware performance and speech verification remain open.

The 02:59 shots leave 13 seconds of contact coverage. When the helicopter leaves at 03:01, W follows the [torpedo](evidence/live-course/1440-single-chase.jpg) or [VLS](evidence/live-course/1920-vls-chase.jpg). Without a refresh the camera returns to Sable at 03:12 with 23 or 11 seconds left to report. A timely update covers the report, so the early cutoff message clears and tracking continues at 03:12. Compare [layout only](evidence/live-course/expiry-before.json) with [cutoff message](evidence/live-course/expiry.json). Only the revised recorder checks the camera text. Both sample actual view, clock, inventory, helm, visibility and reload.

Build with `npm run build && npm run offline`. Run `node tools/track-resume.mjs --edge`, `node tools/track-resume.mjs --delay` and `node tools/flight-launch.mjs --expiry` with separate OUT directories. For the missed repeat, set BUILD to the offline file from bc7c34c0 and add --prior to --edge. The production build retained Vite’s large chunk warning. Two final offline builds matched byte for byte. 183 focused tests passed.

## How much earlier can Sable fire after sending a sighting?

#397 #352 #223 #22 #6 · Reid, 18 June 1984, Free patrol. At 00:12 select Kelda after one Sonar report. Send the sighting or keep it. Order 020° manually and return via East. Both first patrols finish at 21:24 elapsed with full hull, all stores and zero tonnes. Reload in Faslane and choose the offered Kelda assignment. The Fleet track starts at departure, with no target selected and no round prepared.

| Seed 7, second patrol | [Send](evidence/pursuit-strike/1440-send-initial.jpg) | [Keep](evidence/pursuit-strike/1440-keep-initial.jpg) |
| --- | --- | --- |
| Orders | Pursue Kelda | Intercept Kelda |
| Locate and select Kelda | Fleet at 00:00 | Sonar at 00:12 |
| Heavy ready, explicit fire | 00:24 | 00:36 |
| Confirmed sinking | 01:00 | 01:12 |
| East return at 100% hull | 21:17 | 21:15 |
| Operation total | 8,400 t | 8,400 t |

The earlier shot did not shorten this patrol. Sable turned to 020° immediately after each hit, from different positions. The distinct payoff is how soon the crew can prepare a round. The final reports credit one ship and end the operation. The simulation tests in `sighting.test.js` repeat both decisions on seeds 7, 8 and 10. With successive Sonar updates the saved search times were 12, 48 and 24 seconds respectively. An initial seed 10 run sailed through the circle. The regression orders zero speed inside the circle on both branches. The six simulations also verify that preparation preserves all six torpedoes and the upgrade, firing spends one of each and reloading preserves the confirmed loss.

The [original service report](evidence/pursuit-strike/before.jpg) put “1 launch left” beside six torpedoes. Independent readers questioned what was limited and when the stores would change across trials with [upgrade](evidence/pursuit-strike/upgrade.jpg), [launch](evidence/pursuit-strike/launch.jpg), [torpedo](evidence/pursuit-strike/torpedo.jpg) and [combined cost](evidence/pursuit-strike/cost.jpg) wording. The [revised report](evidence/pursuit-strike/1440-send-port.jpg) names both costs at firing. The [orders](evidence/pursuit-strike/1920-send-orders.jpg) count the upgrade separately. A fresh agent reading the revised report correctly predicted five torpedoes and one VLS round after firing Heavy. They still questioned replenishment and whether Fleet updates the marker. These were separate still readings with varying prompts. Human comprehension remains untested. See [ready](evidence/pursuit-strike/1440-send-ready.jpg) and [operation report](evidence/pursuit-strike/1920-send-report.jpg).

Run `npm run offline && node tools/pursuit-strike.mjs` and `node --test --test-concurrency=1 faslane-service.test.js war-sim.test.js sighting.test.js`. For comparison run the same harness with `BUILD=/path/to/0b853269/dist/Abyss.html OUT=results/prior node tools/pursuit-strike.mjs --prior`. The [control](evidence/pursuit-strike/control.json) and [revision](evidence/pursuit-strike/revision.json) matched all 12 save hashes at first return, departure and final return across both desktops. Saved journals include the [Send](evidence/pursuit-strike/1440-send-final.json) and [Keep](evidence/pursuit-strike/1440-keep-final.json) outcomes. Muted Chromium and controlled time leave audio, real-time handling and Mac performance open.

## Who is tracking Kelda when Contacts is closed?

On the [old pursuit chart](evidence/fleet-chart/before.jpg), the same name served for a Fleet report and Sable’s own observation. Two Astra 6.3 reviews independently identified the missing source. [Xbox guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103#symbols-and-shapes) recommends text alongside symbols. The [Cold Waters manual](https://github.com/pclaurent/ColdWaters/blob/3166d832824b0905a4857dbb6598967bd4117b14/Docs/Cold_Waters_Operations_Manual.pdf), pp. 15 and 44–45, separates ownship readings from contact data and shows strategic contact aging. Here Sable keeps the helm and its own marker. The timed track belongs beside Kelda, where the player can see it without opening a panel.

[Send](evidence/fleet-chart/1440-renew-0.jpg) starts with three minutes of Fleet tracking. [Keep](evidence/fleet-chart/1440-keep-0.jpg) starts without Kelda. A reader of the [first trial](evidence/fleet-chart/trial.jpg) understood the handover but had to guess what expired. The revision names the track. With an update ordered at departure, [00:11](evidence/fleet-chart/1440-renew-11.jpg) still credits Fleet. At [00:12](evidence/fleet-chart/1440-renew-12.jpg) Sable gets a fresh three minutes. Without an update, Kelda moves while Fleet’s logged observation stays fixed. In the seed 7 simulation Kelda moved from (−16760, −5378) to approximately (−16036, −5499) by 02:59. The chart shows [one second left](evidence/fleet-chart/1920-expire-179.jpg) and [removes Kelda at 03:00](evidence/fleet-chart/1920-expire-180.jpg).

A fresh agent correctly identified Sable and the change of source in the revision but expected another automatic update. The stills omitted the captain’s update click. Whether players who issue the order understand renewal remains open. The change covers the full pursuit chart. It leaves the inset, other missions and report mechanics alone.

Run `npm run offline && node tools/fleet-chart.mjs`. Compare with `BUILD=/path/to/e483ebce/dist/Abyss.html OUT=results/fleet-prior node tools/fleet-chart.mjs --prior`. The [control](evidence/fleet-chart/control.json) and [revision](evidence/fleet-chart/revision.json) each ran three paths at 1440×900/120% and 1920×1080/150% in muted Chromium with controlled time. All four renewal and expiry save hashes matched. The control did not record Keep saves. Recorded Sable and Royal Viking Star captions and coordinates matched at all 14 checkpoints. Run `node --test --test-concurrency=2 *chart*.test.js sighting.test.js live-brief.test.js` for the 146 regression checks.

## Will Sable update the track again on its own?

The [original Contacts order](evidence/one-update/before.jpg) gave a duration but left the number of updates implicit. The [first trial](evidence/one-update/trial.jpg) wrapped at 1440×900 and moved Convoy down. [Update Kelda once](evidence/one-update/1440-renew-order.jpg) fits the original row and keeps the paused timing cue. The same order wording applies to all eligible contacts.

From Reid’s Pursue Kelda departure issue one update while paused. On resume, Fleet supplies the track until Sable finishes at 00:12. Leave time running without further orders. The last chance to request another update is 02:59. At 03:00 there are only 12 seconds left, too little to finish before expiry. Sable’s report remains on the chart [at 03:11](evidence/one-update/1920-renew-191.jpg) and [expires at 03:12](evidence/one-update/1920-renew-192.jpg).

At 150% both the [original](evidence/one-update/large-before.jpg) and [revision](evidence/one-update/1920-renew-order.jpg) use two lines. A fresh Astra 6.3 player used the revised order and paused at 00:14 with 02:58 left. They cited “once” and the countdown to predict expiry at 03:12 without renewal but were unsure if a stale marker would remain. The longer trial produced the same prediction. The original player saw another build while retrying. Two players also shared a scratch filename, though the trial player verified the served build. These observations cannot establish a comparative win. Human comprehension remains open.

Run `npm run offline && node tools/fleet-chart.mjs --one-update`. Compare with `BUILD=/path/to/76c36d87/dist/Abyss.html OUT=results/control node tools/fleet-chart.mjs --one-update --old-update`. The [control](evidence/one-update/control.json) and [revision](evidence/one-update/revision.json) matched all 14 chart samples and both save hashes. Muted Chromium used mouse input at 1440×900/120% and keyboard activation at 1920×1080/150% with controlled time. All 103 tests passed with `node --test launch-panel.test.js live-brief.test.js sighting.test.js`.

The first prepared-order run read the longer trial during a rebuild and failed its exact button check. After pinning the final HTML, `node tools/track-window.mjs` passed [four prepared Heavy branches](evidence/one-update/weapons.json) through renewal or lapse and reload.

## Which submarine fills the weapon camera?

During Lynn’s second attack on Petrel, three earlier readers initially took the large boat for Sable. The camera now identifies the target over the hull during the last three seconds of a close submerged approach and the visible impact. The label follows the rendered submarine, including descent. It requires a public weapon track and a visible nearby model with room in the frame. It never takes pointer input. Sable keeps the helm and the incoming warning.

Two new Astra 6.3 readers saw the same paused decision independently, one on [22c2ff26](evidence/chase-hull/before.jpg) and one on the [first labelled build](evidence/chase-hull/trial.jpg). Both identified Sable as their boat, Petrel as the target and Evade as the immediate decision. Both wondered about pre-existing damage. Petrel had taken the first hit at 01:28. This pair shows no comparative advantage. The [first Home check](evidence/chase-hull/stale.jpg) caught the label surviving the change to Sable’s HUD while rendering was paused. The revision clears it on the HUD change as well as on the next render.

Compare [before](evidence/chase-hull/before.mp4) and [after](evidence/chase-hull/impact.mp4) at 1440×900/120%. Both muted clips hold three decisions for two seconds each around 20 samples at 100 ms intervals. The [control](evidence/chase-hull/control.json) and [revision](evidence/chase-hull/report.json) recorded identical alert, weapon and helm data. These clips do not measure real-time performance.

Reproduce with `npm run offline`, `node tools/second-hunt.mjs --film --hull` and `node tools/second-clip.mjs`. For the earlier clip, use BUILD pointing at the 22c2ff26 offline file and omit --hull. Run `node --test *weapon*.test.js *wake*.test.js *incoming*.test.js launch-panel.test.js live-brief.test.js` for 148 focused checks.

[Four return runs](evidence/chase-hull/return.json) with `node tools/second-hunt.mjs --camera --hull` covered follow and skip at both desktop sizes. The label cleared the helm and crew call at [warning](evidence/chase-hull/1920-4-follow-alert.jpg) and [impact](evidence/chase-hull/1440-4-follow-second.jpg), stayed absent at launch and on the chart, and cleared immediately on Home. All matched the frozen 02:36 journal hash and final save bytes, including 11,600 t confirmed after Continue. No human or Mac test yet.

## Did that damage happen before my shot?

Petrel took damage at 01:28. The follow-up shot launched at 01:36, and at 02:10 it was still running. The close camera label now cites the crew’s last recorded outcome at launch. On impact it accepts only the report for that shot’s target and exact end time. No receipt leaves the name alone. A lost track hides the label. The caption never inspects enemy health or grants confirmation.

Independent Astra 6.3 readers saw one still each and were asked about the current situation, past events, uncertainties and next action. The reader of the [name alone](evidence/chase-hull/trial.jpg) questioned whether the dark patch was damage. The [first revision](evidence/chase-receipt/trial.jpg) supplied a time but its reader questioned whether 01:28 was the report’s age. Both chose Evade. The final wording uses “at” to distinguish the event time from the two countdowns.

A third reader correctly placed the [prior damage at 01:28](evidence/chase-receipt/1440-4-follow-alert.jpg), kept the second shot uncertain, distinguished the two seconds until its report from Sable’s 24 seconds to evade and chose Evade. They could not tell the severity or source of the incoming attack. The [sinking confirmation](evidence/chase-receipt/1440-4-follow-second.jpg) appears at 02:12. One reading per version cannot establish a comprehension rate.

[The revised clip](evidence/chase-receipt/impact.mp4) uses the same controlled timing as the [previous pass](evidence/chase-hull/impact.mp4). Both [recordings](evidence/chase-receipt/report.json) agreed on the public crew, shot and helm data. Rebuild with `npm run offline`, then run `node tools/second-hunt.mjs --film --hull` and `node tools/second-clip.mjs`. All 153 checks passed with `node --test contact-status.test.js *weapon*.test.js *incoming*.test.js *wake*.test.js launch-panel.test.js live-brief.test.js`.

Run `node tools/second-hunt.mjs --camera --hull` for [four return paths](evidence/chase-receipt/return.json) covering follow and skip at 1440×900/120% and 1920×1080/150%. All matched the previous public data, return journal hashes and final save bytes. Home removed the label and Evade stayed accessible. Human play and Mac performance remain unverified.

## Was that a possible torpedo or a confirmed attack?

On Hunt Petrel, Reid seed 7, the first outgoing impact at 01:28 previously had no separate sound for Sonar’s uncertain warning. A quiet pair of short echoes now follows the impact. Preparing a second Single at 01:28 and firing at 01:32 sinks Petrel at 02:08. The incoming warning ends without confirmation, marked by a falling tone. Waiting instead can lead to the existing three-note alarm at 02:10. Only confirmation offers Evade. This changes presentation alone.

[Eight-second audio comparison](evidence/sonar-warning/listen.m4a) assembled from the production Web Audio mixer. The first impact carries the possible warning, the second carries the end of the warning, and the separate confirmation example begins at 6.5 seconds. This compresses two branches for listening. The [48 kHz stereo render](evidence/sonar-warning/mix.json) measured a full-volume sample peak of 0.763 with impacts and zero at mute. Individual cue measurements subtract an ambient control without impacts. The first trial overlapped the impact onset. Both new sounds now begin 220 ms after the event. No human listening test or native Mac playback result yet.

One fresh reader of the [trial caption](evidence/sonar-warning/trial.jpg) briefly questioned whether the crew had confirmed their outgoing shot. A different reader of [Incoming warning ended](evidence/sonar-warning/ended-on.jpg) distinguished the sinking from the unconfirmed incoming threat. They still wondered whether the warning was false or something had passed. These were muted still readings.

Run `npm run offline` and `OUT=results/sonar node tools/threat-tones.mjs --sonar`. For the [control](evidence/sonar-warning/control.json) set BUILD to 6e1c7406, use a different OUT and add --control. [Eight paired browser cases](evidence/sonar-warning/report.json) matched starting journal hashes and event times. Both impact sounds remained scheduled. The [caption](evidence/sonar-warning/1920-possible-on.jpg) cleared Sable’s controls at 1440×900/120% and 1920×1080/150%, respected the option and cleared while paused. Run without --sonar for [three confirmation checks](evidence/sonar-warning/confirmed.json), including simultaneous tube readiness.

Render with `PCM=results/sonar.pcm node tools/crew-audio-check.js --sonar` then `ffmpeg -f s16le -ar 48000 -ac 2 -i results/sonar.pcm -c:a aac -b:a 160k results/sonar.m4a`. All 63 tests passed with `node --test audio*.test.js incoming*.test.js escort-choice.test.js`.

## Will Sable stay inside on this course?

Reid, seed 7, Intercept Kelda. Select West and Guide, then order 090° and 28 kn at 16:40. At [17:10](evidence/hold-course/forecast.jpg), Sable is 209 m inside and has earned 87 of 210 seconds. Current orders take her outside in 21 seconds. The chart samples each tick of the existing course forecast during a hold. It warns only for a crossing at or before the last required tick. It estimates movement alone. Traffic, later incidents and new orders can change the result.

- [Order stop](evidence/hold-course/stop.jpg) at 17:10. The warning clears, the 87 seconds remain and the order survives Save and Continue. [Return at 19:13](evidence/hold-course/port.jpg) with the assignment incomplete.
- Wait until 17:20 to stop in simulation. Momentum still carries Sable outside 15 seconds later.
- Keep the original orders. At [17:30](evidence/hold-course/1920-leave-inside.jpg) Sable is 4 m inside. [One tick later](evidence/hold-course/1920-leave-outside.jpg) all 107 seconds are lost. Sonar advances and the helm orders remain unchanged.

Independent Astra 6.3 readers of the [original](evidence/hold-course/before.jpg) and revised 17:10 charts both predicted the reset and chose stop. Only the revised reader gave the time to crossing. Neither knew if stopping would work before trying it. Both questioned the scope of “Clear now” and the enlarged symbol still obscures the circle. This sample does not establish a human advantage.

Run `npm run offline`, then `node tools/war-preview.mjs --brake` and `node tools/war-preview.mjs --leave-circle` with distinct OUT directories. Compare [stop](evidence/hold-course/brake.json) and [loss](evidence/hold-course/loss.json) against [stop control](evidence/hold-course/brake-old.json) and [loss control](evidence/hold-course/loss-old.json) using BUILD from 7375a9de and --prior-course. Four pairs matched except for the new crossing text. Muted Chromium used controlled time at 1440×900/120% and 1920×1080/150%. Run `node --test *forecast*.test.js hold-course.test.js patrol204.test.js *chart*.test.js` for 110 checks, including a constructed final-tick boundary.

## Is there enough room to stop?

Open Speed on the West hold from the previous comparison. Stop now previews movement under a hypothetical 0 kn order. Only the open speed control runs the extra projection, bounded by the remaining hold. It includes the pending turn, deceleration and drift. The minimum clearance measures Sable’s plotted position against the circle on each future tick. A crossing takes precedence. No estimate appears during repair, with a projected hazard or when the remaining time cannot be sampled. Traffic and new orders can change the outcome.

At [17:10](evidence/stop-hold/early.jpg) the existing order leaves the circle in 21 seconds. Stop keeps Sable at least 57 m inside through the remaining 123 seconds. The minimum matches actual movement through the 19:13 return. At [17:20](evidence/stop-hold/late.jpg) Sable will leave in 11 seconds. Stop delays the crossing to 15 seconds but cannot keep her inside. The [150% speed panel](evidence/stop-hold/desktop.jpg) also keeps the tick and Flank on one line.

Individual Astra 6.3 readers of the [original](evidence/stop-hold/before.jpg), [duration trial](evidence/stop-hold/trial.jpg) and clearance version all chose Stop at 17:10. The first could not tell whether there was room. The second questioned whether the duration was a requirement. The third correctly read the minimum clearance but still considered a threshold interpretation.

A fourth reader correctly predicted the late crossing despite Stop and considered turning. Whether another heading would save the hold remains outside this forecast. Human play is pending.

Run `npm run offline` then `node tools/war-preview.mjs --brake` and `node tools/war-preview.mjs --late-stop` with separate OUT directories. For controls add --prior-stop with BUILD pointing at 6a711090. The [early](evidence/stop-hold/distance.json) and [late](evidence/stop-hold/distance-late.json) runs matched [early](evidence/stop-hold/control-brake.json) and [late](evidence/stop-hold/control-late-stop.json) controls except for the new Stop text. Each checked Escape, unchanged paused journal and helm, actual Stop, save and reload in muted Chromium with a controlled clock. Run `node --test *forecast*.test.js hold-course.test.js patrol204.test.js *helm*.test.js` for the 28 focused checks.

### Petrel on the second departure

#397 #427 · An independent review traced the abrupt reversal to a patrol that had no outer turn on 19 June. It occurred both while Tern covered Kelda and after Tern released Petrel. New second departures with service, Petrel and either assignment turn at 330 s. This adds no request for cover and leaves the coastal safeguard unchanged.

Run `node tools/second-turn.mjs`. Load the three [Faslane](evidence/faslane-service/) 1440 port records and repeat each service outcome on layouts 7, 8 and 10. Only 7 is the original port seed. Order Sable stopped and sample each second for four simulated hours. [Prior journals](evidence/second-turn/legacy.jsonl) recorded 23/23/23 reversals after no fire and 22/0/23 after each of damage and sinking. [New journals](evidence/second-turn/current.jsonl) recorded none, with a maximum 0.3° per second and at least 11.54 m spare depth from the turn onward. Opening clearance still falls to 0.10 m on layout 8.

All 18 runs matched full replay state and re-encoded bytes at 329, 331 and 1000 seconds. Versions 111 and 113 reproduced the prior jump and clearance measurements, including their old defects. New runs use 118. The war, escort, Faslane service and combat history suites passed 110 tests and the offline build passed. These runs measure unopposed simulation movement, without player attacks or a rendering benchmark.

### When Contacts has no reports left

#397 #22 · Independent review found a dead end in Hunt Petrel. At 00:48 the last report had arrived and Sonar was disabled. Battle orders still directed the captain to request a report. The new regression failed against this behavior. Orders now honors a usable selection first, then Kelda, then another eligible public track. Reviewing Orders neither selects a target nor prepares a round.

Run `npm run offline && node tools/second-hunt.mjs --orders`. Continue Lynn’s [Wolf save](evidence/expired-sinking/wolf.json) at 00:12, request three Sonar reports and leave selection untouched. At 00:48 [Orders](evidence/wolf-orders/1440-0-orders.jpg) identified Petrel with 180 seconds remaining. Select Petrel in Contacts, open Sable’s Weapons, prepare Single and resume. Launch was enabled at 00:52 in both automated Chromium runs, 1440×900 at 120% and 1920×1080 at 150%. [Recorded text and hashes](evidence/wolf-orders/report.json) · [Weapons ready](evidence/wolf-orders/1920-0-ready.jpg). No shots fired in this check. 133 tests passed across live-brief, launch-panel, incoming-watch and escort-choice. Human discoverability remains unmeasured.

### Keep the track during preparation

#397 #22 · Independent review found Orders recommending an unusable Kelda report at 03:09 in Hunt Petrel. Petrel still had 39 seconds. When the captain has no eligible selection, Orders now prioritizes the assignment among public reports with enough time to prepare an available round. An explicit eligible selection stays selected even when time runs short.

Seed 7, first Wolf patrol. Take four Sonar reports from 00:00 through 00:48. At 03:35 select Petrel with 13 seconds remaining. [Orders](evidence/parallel-track/1440-0-orders.jpg) and [Weapons](evidence/parallel-track/1440-0-contact.jpg) explain the last chance for the 12-second update alongside preparation. Prepare Single and launch at 03:39 in each run. At 03:48 [without Update](evidence/parallel-track/1440-0-track.jpg) the track had expired. [With Update](evidence/parallel-track/1440-1-track.jpg) the camera remained available. Both reported 27 seconds left. Save, reload and continue to 04:15. Both registered one hit damaging Petrel.

Run `npm run offline && node tools/second-hunt.mjs --parallel`. [Four automated Chromium runs](evidence/parallel-track/report.json), mouse at 1440×900/120% and keyboard at 1920×1080/150%. Matching choices produced identical mid-flight and impact journals across sizes. 135 tests passed in launch-panel, live-brief, incoming-watch and escort-choice. Human comprehension remains open. [#474](https://github.com/bpuryear/abyss-hunters/issues/474) requests Roadmap review of the chart symbols behind Contacts.

### Why is Sable’s VLS unavailable?

#397 #38 · At 00:48 in Lynn’s second Wolf patrol, Sable carries a missile, Petrel is selected and Tern appears in Contacts. A surface contact alone does not authorize launch. The departure board, Orders and Weapons now use the same public roster. Kelda is the only eligible vessel. Previous sinking and repair explain her absence separately. Exclusion alone in an older journal never asserts a sinking. A spent round stays spent, and a preference cannot authorize a launch.

Three separate Astra 6.3 readers saw one 1440×900 frame each with the same questions. The [original reader](evidence/wolf-orders/1440-0-contact.jpg) was unsure whether switching contacts would enable VLS. The [intermediate reader](evidence/vls-eligibility/intermediate.jpg) identified the sinking but questioned who carried the missile. The [final reader](evidence/vls-eligibility/1440-0-contact.jpg) identified Sable, the remaining round and Kelda as its only eligible target. They were unsure whether one Single hit would sink Petrel. This is a small agent comparison, with no human play or competitive result.

Run `npm run offline` then `node tools/second-hunt.mjs --orders`. [Wolf results](evidence/vls-eligibility/wolf.json) and [1920×1080 frame](evidence/vls-eligibility/1920-0-contact.jpg). Both runs reached Single launch readiness. Contact occlusion remains under #474.

`node tools/next-hunt.mjs` checked [14 second departures](evidence/vls-eligibility/next.json) through Free patrol, reload, Weapons and Orders. `node tools/vls-stores.mjs` compared [four service runs](evidence/vls-eligibility/stores.json) through Wolf. The [retained](evidence/vls-eligibility/1920-retained-inventory.jpg) and [reloaded](evidence/vls-eligibility/1920-reload-inventory.jpg) missiles share a count but differ in eligibility. Automated Chromium at 1440×900/120% and 1920×1080/150%. All 174 targeted Node tests passed across launch-panel, live-brief, war, faslane-service and escort-choice.

### What happens when I press Prepare?

#397 #22 · Sable’s available preparation buttons now show the effect of a hit on the selected live contact. The same calculation supplies the prepared order preview. A damaged target changes the follow-up buttons. A missing or expired report supplies no hit preview. Selection alone issues no order. The idle comparison accounts for a final torpedo, an available VLS round, Heavy and paused time.

Each Astra 6.3 reader saw one 1440×900 frame and the same questions about command, objective, hits and pressing Prepare. The [control](evidence/vls-eligibility/1440-0-contact.jpg) reader estimated at least two hits and questioned automatic fire. The [intermediate](evidence/round-effect/intermediate.jpg) reader identified two hits and manual launch but questioned paused preparation. The [final](evidence/round-effect/1440-0-contact.jpg) reader identified both, including the four seconds after resume. They questioned whether two torpedoes could be prepared together. Only one order can be active. These are agent readings, with no human comprehension result.

After `npm run offline`, use automated Chromium at 1440×900/120% by mouse and 1920×1080/150% by keyboard.

- `node tools/second-hunt.mjs --orders` continued Lynn’s Wolf patrol and [held the clock](evidence/round-effect/wolf.json) at 00:48 through five seconds of simulated browser time. The crew still needed four seconds. At 00:52 [Launch was enabled](evidence/round-effect/1920-0-ready.jpg).
- `node tools/launch-effect.mjs` continued Reid’s Wolf assignment, selected [secondary target Kelda](evidence/round-effect/1920-selected.jpg), inspected traffic during a prepared order, reselected Kelda and launched twice. The [first hit](evidence/round-effect/1920-damaged.jpg) changed the enabled Single and VLS effects to sinking. At 01:32 Kelda had sunk and Petrel remained the objective. The [control](evidence/round-effect/control.json) and [revision](evidence/round-effect/report.json) across both resolutions produced the [same journal](evidence/round-effect/1440-sunk.json) byte for byte. Both revised drawers had zero vertical overflow at selection and damage. 139 tests passed in launch-panel, live-brief, incoming-watch and escort-choice.

### Confirming a second shot during impact

#397 #22 #395 · An independent code review found the Weapons shortcut used the Contacts camera action. The [control](evidence/impact-confirm/control.json) reproduced the [cut back to Sable](evidence/impact-confirm/previous.jpg) despite the promise to keep watching Petrel. Selection now records the same public contact separately from camera changes.

Continue [Lynn’s Wolf warning](evidence/second-hunt/1440-0-warning.json) on seed 7, 01:28. Prepare another Single, run four seconds, pause and inspect Royal Viking Star. W follows the preceding impact. [Open Weapons](evidence/impact-confirm/1440-weapons-before.jpg). Confirming via [Weapons](evidence/impact-confirm/1440-weapons-after.jpg) retains the impact camera while opening Contacts. The framing adjusts for the drawer. Using [Petrel’s Contacts row](evidence/impact-confirm/1440-contacts-after.jpg) returns to Sable. Both actions keep the loaded round, four torpedoes, helm, clock and possible torpedo warning. Launch separately. With follow disabled [Sable returns](evidence/impact-confirm/1440-manual-launched.jpg). With follow enabled [the new shot takes over](evidence/impact-confirm/1440-follow-launched.jpg).

One independent Astra reader of the revised 1440×900 frame correctly identified the first damage, the next loaded round, manual launch cost and the separate camera actions. They questioned whether Contacts preserves readiness and saw the partly covered Traffic row tracked under #474. No human or hardware performance result.

Run `npm run offline`, then `node tools/impact-confirm.mjs` for [confirmation](evidence/impact-confirm/confirm.json) and append `--launch` for [the two camera preferences](evidence/impact-confirm/launch.json). Use BUILD pointing to c25a758f’s offline HTML with `--control` for the original. Chromium, 1440×900/120% mouse and 1920×1080/150% Enter. All eight confirmation journals across builds and actions matched byte for byte. The four follow-up journals also matched one another, with three torpedoes left, report due at 02:08 and time paused. Home returned to Sable. 168 targeted Node tests passed.

### Does Reveal Petrel help?

#474 #395 #102 · Keep plain Close. At 00:48 in Wolf, three fresh Astra readers saw [Close](evidence/reveal-contact/plain.jpg) and three others saw [Close · Reveal Petrel](evidence/reveal-contact/hint.jpg). Each saw one still. We paired three prompts asking for the first action to show Petrel’s actual map symbol while keeping the weapon order, the predicted effect and uncertainty. All six chose the Contacts header button and predicted the paused four-second order would survive. One reader in each group questioned whether selection or the order would persist. First-choice success was 3/3 for each. No demonstrated discovery gain, no human result. The candidate took up more header space and changed its height at 150%.

Run `npm run offline` then `node tools/second-hunt.mjs --reveal`. To reproduce the experiment in a separate checkout, apply [the rejected change](evidence/reveal-contact/candidate.diff) with `git apply --unidiff-zero docs/evidence/reveal-contact/candidate.diff`, rebuild and add `--candidate`. [Control](evidence/reveal-contact/plain.json) and [candidate](evidence/reveal-contact/hint.json) · Chromium at 1440×900/120% and 1920×1080/150%.

- At 1440, [closing Contacts](evidence/reveal-contact/1440-0-open-water.jpg) exposed the actual symbol with Weapons open. The center 160×160 pixels matched before and after closing in all four runs. The button kept its bounds within each run, focus returned to Contacts, and reopening preserved Update, selection, clock and helm.
- At 1920, Petrel was already visible. Traffic extended 17.56 CSS pixels below the list in the control. Wheel scrolling moved it up 22 pixels. After resetting scroll, Tab reached the row without selecting it. Its bottom edge was clickable. [Enter inspected Traffic](evidence/reveal-contact/1920-0-traffic.jpg) while Weapons kept Petrel. Both sizes reconfirmed Petrel, yielded [identical saves](evidence/reveal-contact/1440-0-saved.json) and returned to plain Close after expiry at 03:48.
- 78 chart, Watch position and scene bounds tests passed. No camera, hit-test or layout changes shipped. The original panel can still cover a symbol until the captain closes it.

### Break off and the retained round

#397 #22 #60 #6 · In the [control](evidence/withdraw-order/control.json), Watch recorded preparation and withdrawal without explaining what happened to the round. Apply the earlier Cold Waters and Silent Hunter IV selection review here. Sable owns the order. Looking at Traffic cannot change which order the crew reports.

- At 01:00 during escort response, [Weapons](evidence/withdraw-order/1440-heavy-drawer.jpg) keeps Traffic selected and confirms that Kelda’s Heavy preparation ended with the round aboard. [Watch](evidence/withdraw-order/1440-heavy-watch.jpg) finds one dated cancellation after reload.
- At 02:32 during the helicopter hunt, [Continue](evidence/withdraw-order/1920-vls-hint.jpg) retains the warning and distinguishes the cancelled loaded VLS order from a launch. The short notice lasts eight simulation seconds. Watch keeps the record.
- [Four revised runs](evidence/withdraw-order/report.json) and four controls used Chromium offline at 1440×900 with 120% scale and mouse, then 1920×1080 with 150% scale and Enter on located controls. The [Heavy](evidence/withdraw-order/1440-heavy.json) and [VLS](evidence/withdraw-order/1920-vls.json) saves each matched byte for byte across layouts and builds. The harness creates the orders from archived patrols before handing control to the browser. This does not measure human comprehension or Mac performance.

Run `npm run offline` then `node tools/withdraw-order.mjs`. For control set BUILD to the offline HTML from 32e62652 and append `--control`. The 287 checks in `node --test escort-choice.test.js flight-watch.test.js launch-panel.test.js live-brief.test.js combat-history.test.js *watch*.test.js war-*.test.js` passed, including a launched shot remaining committed after withdrawal and a cancellation surviving recent log turnover.

### Can two hits queue two orders?

#22 #38 · Keep the hit forecast. Four fresh Astra 6.3 readers each saw one still and described preparing Single, timing, capacity and uncertainty. They then predicted whether a second press while paused would queue another order. Both readers of the original [Petrel](evidence/round-effect/1440-0-contact.jpg) and [Kelda](evidence/round-effect/1920-selected.jpg) screens guessed no with low confidence. Both readers of the [Petrel hint](evidence/one-order/petrel-hint.jpg) and [Kelda hint](evidence/one-order/kelda-hint.jpg) cited “One order at a time” and said no. All expected manual launch. Correct queue predictions tied 2/2 in each group. None could say exactly how the button would respond. These are agent predictions, with one reader per frame. [Rejected wording](evidence/one-order/hint.diff) is relative to 45410c8e.

Repeated input exposed a different problem. At 1440×900, the original [Kelda control](evidence/one-order/old-kelda.json) put Stand down across the bottom 23.39 pixels of Prepare Single. A second click six pixels inside the old bottom edge [cancelled the order](evidence/one-order/cancelled.jpg). [Petrel](evidence/one-order/old-petrel.json) had 2.59 pixels of overlap and passed that click. Center repeats passed on [Kelda](evidence/one-order/center-kelda.json) and [Petrel](evidence/one-order/center-petrel.json). The longer hint also let a center repeat cancel Kelda.

The chart now puts Stand down beside the order details above the old preparation area. The [first layout](evidence/one-order/rejected-layout.json) also moved it in the bottom-anchored impact camera, overlapping the prior confirmation button by 6.39 pixels. Keep the previous exterior placement.

After `npm run offline`, run these Chromium checks at 1440×900/120% and 1920×1080/150%.

- `node tools/launch-effect.mjs --repeat` for [Kelda at 00:12](evidence/one-order/kelda.jpg) and `node tools/second-hunt.mjs --orders --repeat` for [Petrel at 00:48](evidence/one-order/petrel.jpg). Repeat at the same lower button point on laptop or press Enter twice on desktop. [Kelda](evidence/one-order/kelda.json) and [Petrel](evidence/one-order/petrel.json) had at least 8.31 pixels of separation. Inspect Traffic and save. Continue and deliberately stand down, then save again. Both save hashes matched the center controls per patrol. Each replay had one Single order, four seconds left while paused, unchanged stock and only the deliberate cancellation. To reproduce the original Kelda failure set BUILD to the offline HTML from 45410c8e.
- `node tools/impact-confirm.mjs --launch` verified [four exterior runs](evidence/one-order/impact.json) with follow on and off, clear of the previous confirmation button. The launch journals matched each other. 143 tests passed in launch-panel, live-brief, incoming-watch and escort-choice. This checks specific orders and layouts. Human comprehension and other control positions remain open.

### Repeating Prepare on Sable’s exterior

#22 #38 #395 · On 65a33357 the bottom-anchored drawer moved Stand down into the old Prepare area for all three rounds. The [centers](evidence/exterior-repeat/center.json) passed. Repeating six pixels inside the bottom of Single and Heavy or the top of VLS [cancelled all six orders](evidence/exterior-repeat/edge.json) across the two layouts. Overlap ranged from 13.17 to 20.11 CSS pixels. In baseline reports, `passed` means the harness reproduced the control. Check `kept` per round.

Three independent Astra 6.3 readers each saw one 1440×900 still. All identified Sable, secondary target Kelda, objective Petrel, the pause, manual launch and cancellation. The [original](evidence/exterior-repeat/before.jpg) reader questioned splitting the meter from the countdown. The [first revision](evidence/exterior-repeat/rejected.jpg) put Stand down before the target and [overlapped the former confirmation area](evidence/exterior-repeat/rejected.json) by 9.61 pixels at 1920. The [final layout](evidence/exterior-repeat/after.jpg) keeps the target above Stand down and the meter with its countdown. That reader preferred seeing the effect before cancellation. This preference remains open. No human comparison yet.

Run `npm run offline` and use separate OUT directories. All runs used Chromium at 1440×900/120% and 1920×1080/150%.

- `node tools/launch-effect.mjs --exterior-repeat` uses real pointer repeats at both scales. For control set BUILD to 65a33357’s offline HTML and append `--baseline`, then add `--center` for the second control. [All six edge repeats](evidence/exterior-repeat/kept.json) preserved the order, including [VLS](evidence/exterior-repeat/vls.jpg). Inspect Traffic, confirm Kelda, then deliberately stand down after each order. Sable kept six torpedoes, Heavy and VLS. The saved journal matched the original center sequence. The failed edge control skips Traffic after accidental cancellation and has a different journal.
- `node tools/impact-confirm.mjs --launch` covered [confirmation during impact](evidence/exterior-repeat/inspect.jpg). The [four launch journals](evidence/exterior-repeat/impact.json) matched with follow on and off. The closest gap between the prior confirmation area and Stand down was 3.625 pixels. This is a bounds check on these fixtures. Other text lengths and scales remain unverified.
- The four [Kelda](evidence/exterior-repeat/chart.json) and [Petrel](evidence/exterior-repeat/petrel.json) chart runs from the preceding section matched both earlier save hashes per case. The 150 tests in launch-panel, live-brief, incoming-watch, escort-choice and order-causes passed.

### Can Sable survive after Petrel sinks?

#397 #37 #389 #6 #352 · Yes. Continue Lynn’s [second departure at 01:28](evidence/second-hunt/1440-0-warning.json), wait four seconds before preparing Single, launch at 01:36 and keep the helm at 020° after Petrel sinks at 02:12. Leave Evade unused. The incoming torpedo hits at 02:34. Save and Continue at the [Drive decision](evidence/second-breach/decision.jpg). Both choices use the [same checkpoint](evidence/second-breach/hit.json) with two kits and three torpedoes.

| Decision | Outcome | Confirmed losses |
| --- | --- | --- |
| Allow the 18-second window to expire and take no further action | Flooding overwhelms [Sable at 12:34](evidence/second-breach/lost.jpg) | Kelda 8,400 t and Petrel 3,200 t |
| Patch now, [save and Continue halfway through](evidence/second-breach/repair.json) | One kit used. Drive sealed at 03:04. [East return at 21:27](evidence/second-breach/returned.jpg) with full hull | Same two ships, credited once each |

The operation report reconstructs confirmed hits on Sable and completed emergency work from each patrol. It distinguishes an impact from the recorded reason for losing command. The latter also appears on Continue. The report assigns no attacker. No change to save format or combat resolution.

Three Astra 6.3 readers each saw one still. The [control](evidence/second-breach/before.jpg) reader could explain the tonnage and end of command but found no cause of loss. The [first revision](evidence/second-breach/initial.jpg) reader identified the hit and flooding. The final layout labels elapsed time separately from the UTC stamp and puts the events in order. The return reader identified the 30-second repair and full-hull return. Human comprehension is untested.

Run `npm run offline` and `node tools/second-hunt.mjs --breach`. For the [control](evidence/second-breach/control.json) use BUILD pointing to 8798dafe’s offline HTML, a separate OUT directory and `--control`. Each of the [four revised runs](evidence/second-breach/report.json) matched the control’s breach, mid-repair where applicable and final save hashes. After reloading each ending, Continue restored the report exactly. Chromium used muted chart play and a controlled clock, mouse at 1440×900/120% and Enter at 1920×1080/150%, keyboard helm and 32× return. These are automated runs. The comparison leaves pumps and other possible interventions unused.

441 checks passed with `node --test second-hunt.test.js escort-choice.test.js incoming-watch.test.js war-*.test.js faslane-service.test.js patch*.test.js captain-*.test.js`. Reran both second-hunt and faslane-service with additional depth-charge assertions, 16 passed.

### Can I bring Sable home without a kit?

#397 #37 #389 #6 #352 · At the [same 02:34 breach](evidence/second-breach/hit.json), open Damage control with D, [start pumps](evidence/second-pumps/pumps.jpg) and allow the patch offer to expire. Save and Continue at [03:04](evidence/second-pumps/holding.json). Water is at zero with Drive still damaged. Hold 020° and return through East at 40:19, 18 min 52 s later than with Patch. Both kits remain. Both outcomes credit 11,600 t across the two patrols. No third assignment opens.

The operation report used to depend on a following yard period to name damaged equipment. The last patrol has no such period. Return condition now comes from the surviving boat, using the same water trend and speed limit as the helm. It stays separate from yard work and journal checksums. Pumps can be overwhelmed. A running pump alone never establishes containment.

Two independent Astra 6.3 readers each saw one laptop report. The [original](evidence/second-pumps/old.jpg) reader could not tell if damage or restrictions remained. The [revised](evidence/second-pumps/new.jpg) reader identified Drive damage, pumps holding and the four-knot limit. Both questioned why the hull gauge read 100%. Here the hit damaged Drive and the pumps held water at zero. Hull remained at 100%. Human comprehension remains open.

Run `npm run offline`, then `node tools/second-hunt.mjs --pumps`. For [control](evidence/second-pumps/control.json), set BUILD to 5a13a002’s offline HTML, use a separate OUT and append `--control`. [Two revised runs](evidence/second-pumps/report.json) and two controls in muted Chromium used 1440×900/120% with mouse and [1920×1080/150%](evidence/second-pumps/desktop.jpg) with Enter, keyboard helm, controlled clock and 32× return. Save hashes matched across all four runs at impact, containment and final return. Continue reproduced the report. 100 tests passed with `node --test second-hunt.test.js reid-yard.test.js faslane-service.test.js war-*.test.js patch*.test.js integrity*.test.js speed-limit*.test.js`.

### What happens to my loaded tube if I evade?

#397 #60 #22 #6 · Hunt Petrel, Reid, 02:27. Continue and Watch knew the helicopter was routine. [The original chart](evidence/flight-warning/before.jpg) and Battle orders dropped that assessment during a confirmed torpedo warning. Both now put Sable's decision first, with the current assessment underneath. Flight controls wait until the pass. No new Watch entry or timing change.

Three separate Astra 6.3 readers got the same questions about the next action, deadline, aircraft and weapon order, one unlabeled still each. All found Evade and seven seconds. The first lacked aircraft information. The [second](evidence/flight-warning/intermediate.jpg) recognized routine passage. Both questioned automatic fire. With [the final wording](evidence/flight-warning/after.jpg) the third correctly described a retained order, manual launch after the hold and no established connection between aircraft and torpedo. These are individual still readings. Human comprehension under time pressure remains untested.

[Battle orders](evidence/flight-warning/orders.jpg) and [Sable while evading](evidence/flight-warning/evading.jpg). Tests distinguish no report, unknown intent at 02:16 and Fleet's assessment at 02:24. With no update underway, 44 or 45 seconds of track life cannot cover a 45-second hold. At 46 seconds the retained order gets the manual reminder.

Replay with Chromium after `npm run offline`. For controls build 87761243 separately, set BUILD to its offline HTML and append `--control` to the two warning commands.

```sh
OUT=results/fw-t1 node tools/incoming-overlap.mjs --warning --pointer
OUT=results/fw-t2 node tools/incoming-overlap.mjs --warning --desktop --switches
OUT=results/fw-hold node tools/launch-hold.mjs --late
OUT=results/fw-release node tools/launch-hold.mjs --release
node --test crew-handoff.test.js incoming-watch.test.js patch-ui.test.js launch-panel.test.js live-brief.test.js flight-watch.test.js
```

152 focused tests passed. [1440×900 at 120%](evidence/flight-warning/t1.json) and [1920×1080 at 150%](evidence/flight-warning/t2.json) matched [laptop](evidence/flight-warning/old.json) and [desktop](evidence/flight-warning/c2.json) control save hashes per choice. After firing at Petrel, Evade produced a miss and continuing produced Drive damage. Both restored with the outgoing weapon still pending. In separate loaded-tube runs, [Evade at 02:27](evidence/flight-warning/hold.json) left 38 seconds on reload at 02:34. [An earlier Evade](evidence/flight-warning/release.json) blocked launch through 02:54 and restored Ready at 02:55 with unchanged stock until manual fire. These scripted offline runs do not measure native performance.

### Can I evade from Battle orders?

#397 #22 #6 · Reid, Hunt Petrel. Seven seconds remain at 02:27. [Before](evidence/brief-evade/before.jpg), the warning told the player to return to the chart. Back to Orders kept time paused, while Resume at 1× started the countdown. [Now](evidence/brief-evade/after.jpg) the paused warning offers the chart's own Evade command with its 45-second cost. Tab reaches it first. Opening the briefing never issues the order. [At 150%](evidence/brief-evade/desktop.jpg), the action sits alongside the warning. [Afterward](evidence/brief-evade/receipt.jpg) the same sheet confirms the hold and loaded tube. Focus returns to the heading. Running patrols retain the previous chart instruction when opening the briefing.

Two independent Astra 6.3 research passes drew on [Xbox guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) for consistent controls and [Cold Waters field notes](COLD_WATERS_FIELD_NOTES.md) for keeping Sable's condition available across views. The [22:14 reference](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1334s) shows Damage Control persisting across a view change. Our design choice was to keep a paused crew decision available where the player reads it.

Two other Astra readers saw one unlabeled laptop image each and predicted the next input, clock and weapon state. Both understood manual launch. The control reader wondered whether Back to Orders returned directly to the chart. The revised reader picked Evade immediately and inferred that the hold starts counting down on resume. These reads leave timed human performance and speech output open.

Reproduce with `npm run offline` and Chromium. Use separate OUT directories. For the previous UI set BUILD to the 23d0273c HTML and pass `--chart-only --late` to launch-hold.

```sh
OUT=results/be-c node tools/launch-hold.mjs --late
OUT=results/be-d node tools/launch-hold.mjs --late --brief-evade
OUT=results/be-t node tools/launch-hold.mjs --tie --brief-evade
OUT=results/be-release node tools/launch-hold.mjs --release
OUT=results/be-w node tools/incoming-overlap.mjs --warning --pointer
node --test live-brief.test.js incoming-watch.test.js crew-handoff.test.js launch-panel.test.js
```

[Chart](evidence/brief-evade/chart.json) and [briefing](evidence/brief-evade/brief.json) produced byte-identical journals across 1440×900/120% pointer and 1920×1080/150% keyboard, matching the [prior build](evidence/flight-warning/hold.json). Repeated Enter left the clock at 02:27. Reload after the miss at 02:34 showed 38 seconds left and the same Petrel order. [Release](evidence/brief-evade/release.json) still required a separate manual launch.

When track life exactly equalled the hold, [Sable called for an update](evidence/brief-evade/expiry.jpg). [Four runs](evidence/brief-evade/tie.json) confirmed expiry retained all five torpedoes, while renewal and an explicit launch left four on reload. The [outgoing weapon comparison](evidence/brief-evade/warning.json) retained both prior save hashes for miss and Drive damage. 125 focused tests and 12 offline browser runs passed.

### Can I evade before the clock returns to 4×?

#397 #102 #22 #6 · Hunt Petrel, 02:27. If the captain opened Battle orders from a running patrol, [the previous briefing](evidence/live-brief-evade/before.jpg) offered only Back to Orders. At 4×, a seven-second warning leaves 1.75 real seconds to find Evade after closing the sheet. The same gap survived a tab switch that paused the patrol.

[The warning](evidence/live-brief-evade/after.jpg) now offers Evade during the briefing at any patrol speed. The briefing already holds simulation time. [The confirmation](evidence/live-brief-evade/receipt.jpg) keeps the launch hold at 45 seconds until play resumes. The footer still tells the player how time will advance when they close the sheet.

Independent Astra 6.3 readers saw one laptop image each and predicted their first input, the clock and weapon consequences. The first planned to leave the sheet and immediately pause. They were unsure if the briefing itself held time. The second chose Evade and predicted the correct 4× return and manual launch. They inferred that the 45 seconds use simulation time. The unit remains implicit and the speed may change during play. Timed human responses remain unmeasured.

[Six Evade paths](evidence/live-brief-evade/evade.json) at 1440×900/120% and 1920×1080/150% recorded one command at 02:27 despite an extra Enter. Each restored the original helm, five torpedoes and the loaded Petrel order. One second after returning at 1×, 44 seconds remained. At 4×, 41 remained. A [simulated tab visibility change](evidence/live-brief-evade/hidden.jpg) required explicit resume and produced the same save hash as uninterrupted 4×. The ten [control](evidence/live-brief-evade/control.json) and ten [revised](evidence/live-brief-evade/return.json) navigation records matched exactly, including Help geometry and focus. [Two paused runs](evidence/live-brief-evade/paused.json) retained the previous miss journals. 125 focused tests passed.

After `npm run offline`, run the following with Chromium. Repeat the first command on 44fbab70 in a separate output directory for the control.

```sh
OUT=results/re-back node tools/brief-return.mjs
OUT=results/re-action node tools/brief-return.mjs --evade
OUT=results/run-evade-hold node tools/launch-hold.mjs --late --brief-evade
node --test live-brief.test.js incoming-watch.test.js crew-handoff.test.js launch-panel.test.js
```

### What does a full hull reading mean after a hit?

#397 #37 #389 #352 #6 · Hull integrity measures the hull alone. In this game, a torpedo can open a leak in Drive while leaving that gauge at 100%. Pumping can hold the water level at zero while the leak and its handling consequences persist. On Lynn’s second return Sable still needs repairs. A successful Patch on the same hit seals Drive. The report describes the boat at the exit, before any yard work.

An independent Astra 6.3 reference review found a similar distinction in [Cold Waters](COLD_WATERS_FIELD_NOTES.md#L163). At [27:58](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1678s) a 92% hull can coexist with no flooding. For Sable the report now uses the same level and trend as Damage control. An open bay, residual water and structural damage are separate facts. A sealed boat with water still draining retains its water reading. A trace below 1% stays visible. Unlike an open leak, a dry, sealed bay needs no extra condition line.

Separate Astra readers saw one laptop report each. The [control](evidence/return-water/before.jpg) reader could not determine whether water was still rising. The [trial](evidence/return-water/trial.jpg) reader identified an open Drive leak held at 0% and a four-knot limit but questioned whether the hull gauge included Drive. That prompted a qualifier on returns with open bays.

The reader of the [final report](evidence/return-water/after.jpg) explained why 100% was credible, distinguished the open leak from its water level and recognized that Drive still needed repair. This was a single-image check for each reader. Human interpretation remains unverified.

[Reid at Faslane](evidence/return-water/yard.jpg) had 60% hull with a similarly contained leak, and separate work on Drive. Both [delayed departure runs](evidence/return-water/yard.json) retained the 2 h 46 min 40 s delay and the correct patrol time. The [sealed and lost branches](evidence/return-water/breach.json) were played on the trial build before the qualifier was added. Neither had an open bay at a successful exit.

Reproduce with offline Chromium at 1440×900/120% and 1920×1080/150%. Use BUILD pointing at 72e7a3de's offline HTML, a separate OUT directory and append `--prior-water` to the pumps command for the control.

```sh
npm run offline
OUT=results/wr-final node tools/second-hunt.mjs --pumps
OUT=results/wr-yard node tools/faslane-service.mjs --late
OUT=results/wr-breach node tools/second-hunt.mjs --breach
node --test second-hunt.test.js reid-yard.test.js faslane-service.test.js war-*.test.js patch*.test.js integrity*.test.js speed-limit*.test.js
node --test captain-*.test.js
```

[Final pump returns](evidence/return-water/final.json) matched the control and trial save hashes at the hit, while pumping and after return, including the [enlarged desktop report](evidence/return-water/desktop.jpg). All 101 focused checks passed on the final build. 315 captain checks passed during the wording comparison.

### Can I break off from the same warning?

#397 #60 #22 #102 #6 · Battle orders previously offered a direct torpedo response while other urgent decisions required leaving the sheet. The briefing now shows the same live order and cost as the chart. Opening it focuses the title. Tab reaches the action. Selecting Break off commits immediately and prevents new launches until port. The title regains focus after acceptance. A second Enter cannot resume play. Back and Escape still let the player leave the briefing without withdrawing.

| Situation | What Break off does |
| --- | --- |
| Escort responding at 01:00 | [Stops the attack](evidence/brief-break-off/clear.jpg) and retains the round. |
| [Depth charges in the water at 01:43](evidence/brief-break-off/late.jpg) | [Three seconds until the burst](evidence/brief-break-off/burst.jpg). Sable avoids damage. |
| [Fleet reports a helicopter hunt at 02:24](evidence/brief-break-off/hunt.jpg) | [The hunt continues](evidence/brief-break-off/return.jpg). On manual helm the player steers home. |

Two independent Astra 6.3 readers each saw one hunt still. The [control](evidence/brief-break-off/before.jpg) reader planned to leave the sheet and search for withdrawal. The second chose Break off and understood the hunt, manual helm, paused clock, cancelled preparation and retained round. They questioned whether another confirmation would follow and whether the 210-second exit hold applied. The receipt keeps the exit condition visible. Timed human play remains open.

All six [prior chart](evidence/brief-break-off/control.json), six [current chart](evidence/brief-break-off/chart.json) and six [direct briefing](evidence/brief-break-off/direct.json) runs agreed on the saved journal hash and post-decision text per case. The new paths checked exactly one withdrawal in the replay, original helm orders, retained ammunition and identical text after reload. [Two Evade regressions](evidence/brief-break-off/evade.json) retained the temporary 45-second suspension. Unit checks cover a shot already in flight and a patch taking priority over a hunt.

[Four chart](evidence/brief-break-off/weapons.json) and [four briefing](evidence/brief-break-off/neutral.json) withdrawals kept the neutral selection while cancelling Kelda’s Heavy preparation or [loaded VLS order](evidence/brief-break-off/vls.jpg). Weapons, Continue, Watch and save hashes agreed across the two routes. No Heavy upgrade or VLS round was spent. All 169 focused tests passed.

Use Chromium at 1440×900/120% and 1920×1080/150%. For the previous chart build, supply e61881bf’s offline HTML through BUILD, use a separate OUT and add `--prior` to the first crew-brief run.

```sh
npm run offline
OUT=results/bb-chart node tools/crew-brief.mjs
OUT=results/bb-direct node tools/crew-brief.mjs --break-off
OUT=results/bb-weapons node tools/withdraw-order.mjs
OUT=results/bb-neutral node tools/withdraw-order.mjs --brief
OUT=results/bb-evade node tools/launch-hold.mjs --late --brief-evade
node --test live-brief.test.js crew-handoff.test.js launch-panel.test.js incoming-watch.test.js flight-watch.test.js escort-choice.test.js
```

### Can I review a breach with one second left?

#397 #37 #389 #102 #60 #6 · Reid, Intercept Kelda at 02:24. The crew has one second to decide about Drive. Fleet reports a helicopter hunt. Sonar has a report due in two seconds. [Back to Orders](evidence/brief-repair/before.jpg) would resume at 1×. The captain needs the water forecast to decide whether spending a kit is worthwhile.

Review breach pauses the patrol, closes Orders and focuses the existing comparison. Enter on that group issues no order. Tab reaches Patch, then Skip. If the flood risk blocks Patch, the disabled button is outside the tab order. Patch and Skip use the same crew cost and duration as the briefing. Skipping this breach and letting the offer expire both retain the kit. The hunt becomes actionable after the patch decision. The next briefing keeps Sonar’s countdown and shows active emergency work.

Two independent Astra 6.3 readers each saw one laptop briefing. The first would have tried Helm and chart controls, unsure if the timer was running. The second chose Review breach, understood the one-second window and the 30-second job, and identified the speed limit, stopped pumps, kit cost, helicopter and Sonar countdown. Human comprehension and screen reader behavior remain unverified.

[Battle orders](evidence/brief-repair/brief.jpg) → [paused comparison](evidence/brief-repair/review.jpg) → [next briefing](evidence/brief-repair/next.jpg). On the laptop, scrolling to Briefing after Patch [clipped Close](evidence/brief-repair/clipped.jpg). The [Orders header](evidence/brief-repair/orders.jpg) now stays visible while the body scrolls.

At 1440×900 (120%) and 1920×1080 (150%), all six [repair runs](evidence/brief-repair/report.json) matched [4b64bb1d](evidence/brief-repair/control.json) on saved and restored outcomes for Patch, Skip and expiry. The control took the longer route back to pause. All six [Evade runs](evidence/brief-repair/evade.json) retained the previous saved hashes. Four [exterior helm runs](evidence/brief-repair/helm.json) passed on an earlier trial before the Sonar and header fixes. 164 focused tests passed on the final revision. Scripted Chromium checks cover these situations only.

```sh
npm run build
npm run offline
OUT=results/brp-last node tools/crew-continue.mjs --review
OUT=results/brp-clock node tools/brief-return.mjs --evade
node --test patch*.test.js live-brief.test.js incoming-watch.test.js crew-handoff.test.js flight-watch.test.js launch-panel.test.js
```

### What does breaking off cost at port?

#60 #8 #397 #22 #102 · Sable at 02:24, helicopter hunting, torpedo preparing. The crew reported damage to Kelda. The Objective row now says “Sink Kelda · Break off leaves order incomplete · No tonnage for damage”. Only a Break off action with published damage to the assigned ship and no outstanding weapon result qualifies. Selection can be elsewhere. Preparing a round still permits the forecast. Firing it suspends the forecast.

Four fresh Astra 6.3 readers each saw one unlabelled capture. “As a player, what happens on the first press of Break off and what do you expect at port?” We asked for predictions and uncertainties. These are still readings, with no human or timed play.

| View | Before | Revised |
|---|---|---|
| 1440×900 at 120% | [r718](evidence/hunt-credit/control-1440.jpg) expected commitment, unsure of failure or retry | [r572](evidence/hunt-credit/trial-1440.jpg) predicted commitment, incomplete and zero damage credit, unsure about confirmation and retry |
| 1920×1080 at 150% | [r293](evidence/hunt-credit/control-1920.jpg) expected commitment, unsure of failure or retry | [r803](evidence/hunt-credit/trial-1920.jpg) predicted commitment, incomplete and zero damage credit, unsure about confirmation |

Keep the row on the requested prediction measure. Both consequences together rose from 0/2 to 2/2 and immediate commitment held at 2/2. Confidence is a weakness. Both revised readers explicitly predicted commitment on the first press but also questioned a second confirmation. Neither control reader raised that doubt. There is no second confirmation. Flag for Roadmap before generalizing this result.

[Control d110b783](evidence/hunt-credit/control.json) and [trial](evidence/hunt-credit/trial.json) each passed six offline Chromium runs across the hunt and two escort timings. Only the Objective region changed pixels in the two hunt pairs. The action passed corner hit tests. Enter repeated after commitment issued no second order. Pause, helm, stock, focus, receipt and Continue passed with identical paired saves. 145 focused tests passed, including 01:28–01:31 silence before the 01:32 result for Raider, Wolf and Sweep.

```sh
npm run build && npm run offline
OUT=results/hunt-credit-test node tools/crew-brief.mjs --break-off
node --test live-brief.test.js launch-panel.test.js crew-handoff.test.js flight-watch.test.js incoming-watch.test.js
```

### Can I compare exits before breaking off?

#397 #2 #102 #6 · Battle orders advertised Q even though keyboard handling stopped at the open dialog. In the [d7b437d4 control](evidence/brief-exits/control.json), Q left all six captains in Battle orders. The Return row now offers Compare exits [Q] only when the chart can show that comparison. The button and Q open the same forecast. Keep or Escape restores the held briefing with focus on Compare exits. The next Escape returns to Orders. Selecting West explicitly changes the route. Break off remains a separate decision.

The first laptop trial left [a strip of Orders](evidence/brief-exits/overlap.jpg) behind the comparison. The desk now [steps out of view](evidence/brief-exits/clear.jpg) while the forecast is open. Two Astra 6.3 readers saw separate trial stills. One found both ways to compare from [Battle orders](evidence/brief-exits/orders.jpg) and identified the three-second danger. The other distinguished East from proposed West and found Keep and Escape in [the forecast](evidence/brief-exits/compare.jpg), but questioned whether Escape restarted time. The footer now explicitly says “Keep or Esc · Battle orders, paused”.

A third reader saw only the [revised forecast](evidence/brief-exits/paused.jpg) and expected Escape to preserve the three seconds. They hesitated over Keep East exit, reading it as a possible order. Flag this for Roadmap. These were untimed readings, with no human or speech test.

```sh
npm run build && npm run offline
OUT=results/q3-check node tools/crew-brief.mjs --exits --break-off
OUT=results/q3-clock node tools/brief-return.mjs --evade --exits
node --test *passage*.test.js live-brief.test.js crew-handoff.test.js
```

For the control, use the d7b437d4 offline file with the current crew-brief command, set BUILD to that file and add --baseline.

132 focused tests passed. At 1440×900 (120%) and 1920×1080 (150%), all six [escort and hunt checks](evidence/brief-exits/check.json) reached Compare exits, including the [desktop helicopter hunt](evidence/brief-exits/hunt.jpg). The four Keep paths matched the control saves. The two deliberate West selections each recorded one exit change, preserved the prepared round and left Break off available. All six later withdrawals recorded once and restored helm, stock and briefing after reload. Six [incoming checks](evidence/brief-exits/clock.json) held the clock during review and retained the previous Evade saves across 1×, 4× and simulated tab hiding.

### Does selecting West evade the torpedo?

#397 #2 #102 #6 · At 02:27 the crew gives Sable seven seconds to evade. Selecting West from the briefing forecast resumes 4×, leaving 1.75 seconds of play at that rate. Neither changing nor booking an exit answers the crew. Escape returns to the held briefing. Shift+Tab reaches Evade. In the escort attack the separate decision is Break off. During a fresh breach the repair timer leads.

The [original](evidence/exit-danger/before.jpg) carried the warning on the dimmed chart. The [first trial](evidence/exit-danger/trial.jpg) put it above the exit table but pushed the helm explanation below the fold. A wider forecast and separate hint offset [covered the depth gauge](evidence/exit-danger/helm.jpg). Sharing a single width between the chart and panel cleared the gauge but exposed [a collision with the periscope controls](evidence/exit-danger/mast.jpg). The [laptop forecast](evidence/exit-danger/incoming.jpg) hides that inactive row while the timed forecast is open. The proposed label and helm are clear. The dimmed crew card still overlaps the West circle itself.

The warning follows the published crew decision. A possible torpedo shows no action countdown. Tests change the exit or book it, advance to one second left, evade and verify a miss. They also check the three-second escort response and a one-second repair choice overlapping a helicopter hunt.

Three independent Astra 6.3 readers each saw one laptop frame. Original, first trial and final readers all chose Escape then Evade, named the seven-second window and understood the 4× restart. No measured prediction gain. The reason for retaining the change is that the active dialog now carries the warning without requiring the captain to read through the backdrop. No human timing or speech result.

```sh
npm run build && npm run offline
OUT=results/qd5-evade node tools/brief-return.mjs --evade --exits
OUT=results/qd5-escort node tools/crew-brief.mjs --exits --break-off
node --test live-brief.test.js incoming-watch.test.js crew-handoff.test.js *passage*.test.js patch*.test.js
```

174 focused tests passed. At 1440×900 (120%) and 1920×1080 (150%), six [Evade returns](evidence/exit-danger/evade.json) matched [control saves](evidence/exit-danger/control.json), with zero reading overflow and separate chart, key and helm bounds. See [desktop](evidence/exit-danger/desktop.jpg). All six [escort and hunt runs](evidence/exit-danger/escort.json) matched the [prior exit checks](evidence/brief-exits/check.json) on saved hashes, including [three seconds before the depth charges](evidence/exit-danger/charges.jpg).

### Can I see the West circle during an incoming warning?

#482 #397 #2 #102 · At 02:27 the captain has seven seconds to evade. Q from Battle orders shows East selected and West proposed. On the [original laptop chart](evidence/exit-danger/incoming.jpg) the crew report covered the center of West. The [revised placement](evidence/clear-west/west.jpg) moves the inactive card above the scale while comparing exits. Escape restores its position and width. This applies only to the chart during a timed forecast with Evade or Break off available, at viewport widths of at least 1280 and heights from 800 through 1000. The [escort case](evidence/clear-west/escort.jpg) also clears West. A [rejected trial](evidence/clear-west/rejected.jpg) moved the taller breach card into traffic, so repair choices retain their original layout.

Two independent Astra 6.3 readers saw one laptop frame each. Both identified West, East, the seven-second threat and the routine flight. Only the first reported the ring crossing the warning. Both flagged the dimmed action and partially covered bottom navigation. The modal still owns input. Escape returns to the briefing and Shift+Tab reaches Evade. No human timing evidence.

The harness observes the chart’s colored circle strokes and measures distance from each center to the crew rectangle minus the radius, in CSS pixels. Run the first browser command again with BUILD pointing at the 8f1852c9 offline file, --covered and a separate OUT directory for the [control](evidence/clear-west/control.json).

```sh
npm run build && npm run offline
OUT=results/w482-final node tools/brief-return.mjs --evade --exits
OUT=results/w482-depth node tools/crew-brief.mjs --exits --break-off
node --test passage-frame.test.js live-brief.test.js incoming-watch.test.js crew-handoff.test.js
```

At 1440×900/120%, the signed clearance went from −25.7 to +253.9 px. At [1920×1080/150%](evidence/clear-west/desktop.jpg) it stayed +54.2 px. All six [incoming replays](evidence/clear-west/report.json) retained both circle positions and radii, both reports, return focus, clock, Evade receipt and save hash at 4×, 1× and simulated tab hiding. The six [escort and hunt replays](evidence/clear-west/escort.json) matched their prior records. 78 focused tests passed.

### Did Fleet recall the helicopter while Sonar was still listening?

#397 #60 #102 #6 · Wolf, first departure. Find Petrel with Sonar, prepare Single at 01:08 and fire at 01:12. The impact at 01:48 leaves a possible torpedo. With the warning still uncertain, a helicopter arrives at 02:16. At 02:24 Fleet reports routine passage on seeds 7 and 8, or a recall on seed 10. At 02:30 Sonar confirms the torpedo on seed 7 and ends the warning on 8 and 10.

[Before](evidence/possible-flight/before.jpg), the chart and Battle orders omitted the flight while Sonar was uncertain. On seed 10 both omitted the entire eight-second recall, even though Continue and [Watch](evidence/possible-flight/watch.jpg) retained it. The crew now relays the public [recall](evidence/possible-flight/recall.jpg) alongside Sonar. View helicopter is available only while that flight is observable and yields to Sable’s controls on [confirmation](evidence/possible-flight/confirmed.jpg). Evade remains unavailable during uncertainty.

Two independent Astra 6.3 readers each saw one laptop frame at 02:24. Both treated the possible torpedo as unconfirmed. The control reader could only say the aircraft’s presence was unknown. The second identified the departure and Fleet’s reason. No human timing or audio result.

At 1440×900/120% and 1920×1080/150%, the four [muted chart runs](evidence/possible-flight/chart.json) matched the [original](evidence/possible-flight/control.json) on initial journal, saved journal and Watch. Two [optional view runs](evidence/possible-flight/view.json) opened the [helicopter](evidence/possible-flight/overhead.jpg) at 02:16, returned to Sable with Home and to the chart with V. Both matched the chart runs including the briefing, crew, Watch and saved hash. All runs reloaded at 02:30. Seed 8 was checked in Node only. 153 focused tests passed.

```sh
npm run build && npm run offline
OUT=results/ps-new node tools/possible-flight.mjs
OUT=results/ps-camera node tools/possible-flight.mjs --view
node --test crew-handoff.test.js incoming-watch.test.js flight-watch.test.js flight-pass.test.js live-brief.test.js launch-panel.test.js
```

For the control use --baseline with BUILD set to the e740cc9c offline file and a separate OUT directory.

### Did the recall stop the depth charges?

No. On Raider seed 10, Fleet recalls the helicopter at 02:24 just as charges enter the water. With 18 seconds left, [the original chart](evidence/escort-flight/before.jpg) lost Fleet’s report. [The revised chart](evidence/escort-flight/recall.jpg) keeps it under Sable’s Break off order. Two independent Astra readers each saw one unlabeled frame. Both identified the deadline and the launch restriction. Only the second could explain the departure. This small check covers still-frame comprehension only.

At 02:30, [Battle orders](evidence/escort-flight/withdrawal.jpg) confirms withdrawal and the remaining 12 seconds. The recall expires at 02:32. Seed 7 instead keeps the routine passage report through the [near miss](evidence/escort-flight/miss.jpg) at 02:42.

Four muted Chromium runs at 1440×900/120% and 1920×1080/150% matched [control](evidence/escort-flight/control.json) and [revised](evidence/escort-flight/chart.json) journals and Watch. Repeated Enter issued one withdrawal. Both [camera runs](evidence/escort-flight/view.json) inspected the [unknown helicopter](evidence/escort-flight/overhead.jpg) at 02:16 and returned via Home and V with identical chart results. All ten reloaded at the near miss. Four Wolf runs matched the previous [Sonar results](evidence/possible-flight/chart.json). Seed 8 was checked in Node only. Human play, audio and M2 performance remain unverified.

```sh
npm run build && npm run offline
OUT=results/ef-new node tools/possible-flight.mjs --escort
OUT=results/ef-view node tools/possible-flight.mjs --escort --view
OUT=results/ef-wolf node tools/possible-flight.mjs
node --test crew-handoff.test.js incoming-watch.test.js flight-watch.test.js flight-pass.test.js live-brief.test.js launch-panel.test.js escort-choice.test.js escort-passage.test.js
```

For the control, add --baseline to the first escort run and set BUILD to the b3b5c915 offline file with a separate OUT directory.

### Who was the previous target?

[#385](https://github.com/bpuryear/abyss-hunters/issues/385) · [#395](https://github.com/bpuryear/abyss-hunters/issues/395) · [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

In the [original](evidence/inspection-name/before.jpg), Contacts and the chart named Royal Viking Star. Sable’s Weapons said “Selected · Traffic” followed by a cancelled order naming Kelda. The [first revision](evidence/inspection-name/after.jpg) shared the same public name with Contacts. The [final drawer](evidence/inspection-name/final.jpg) also labels the previous target. The prepared order still takes priority while active. After cancellation, inspection stays on the neutral and Sable retains the round. A vessel without a public name remains Traffic.

Three independent Astra readers each received one unlabeled 1440×900 frame and the same questions on control, inspection and the order. All three got the ships right. The first briefly wondered if Kelda was selected. The second questioned whether Kelda had prepared the weapon. The third reported no conflicting cues but was unsure what Heavy meant. This is a qualitative check with one reader per version. No human or competitive result.

#### Design references

* [Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) informed the consistent naming across panels. [Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) informed the explicit role labels alongside color.
* The [Cold Waters Operations Manual](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) separates map selection, camera movement and weapon placement. The [Silent Hunter III manual](https://store.steampowered.com/manual/15210), pp. 12–13 and 26–27, describes persistent boat controls and the hydrophone contact record. Keep Sable’s helm visible and distinguish inspection from the order. These were manual reviews, with no reference game played.

#### Reproduction

Use the offline build from 0b46aa6e as BUILD with --prior-name and a separate OUT directory for the [control](evidence/inspection-name/before.json). Run these commands on the revision.

```sh
npm run build && npm run offline
OUT=results/inspect-final node tools/withdraw-order.mjs
OUT=results/inspect-orders node tools/withdraw-order.mjs --brief
OUT=results/inspect-causes node tools/order-causes.mjs
node --test launch-panel.test.js escort-*.test.js flight-*.test.js contact-*.test.js weapon-*.test.js patrol-task.test.js sighting.test.js
```

The [chart](evidence/inspection-name/final.json) and [Battle orders](evidence/inspection-name/orders.json) paths covered Heavy in preparation and [loaded VLS](evidence/inspection-name/vls.jpg) with pointer at 1440×900/120% and keyboard at 1920×1080/150%. All eight matched the four control saves, Continue hints and Watch records. Weapons fit before and after reload, with the chart and helm visible and no enabled launch. [Two further runs](evidence/inspection-name/causes.json) covered expiry, a fresh order and standing down. 189 focused tests passed. Audio and M2 performance remain unverified.

### Did the heavy torpedo leave Sable?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385)

At 01:00, prepare a heavy torpedo against Kelda, inspect Royal Viking Star and break off. Save, reload and search Watch for “heavy torpedo”. [Before](evidence/retained-round/before.jpg), the only match was preparation. Watch had logged the cancellation as “Heavy”. [After](evidence/retained-round/after.jpg), the newest match confirms the round stayed aboard. Preparation is still visible underneath at the same second.

[Battle orders](evidence/retained-round/confirmed.jpg) and [Weapons](evidence/retained-round/drawer.jpg) now name the retained weapon the same way as the active order. The short button names are unchanged. A fresh Astra reader of the laptop drawer identified Sable, the neutral, the original target, the heavy torpedo and the retained round. They could not tell whether hold fire was enforced. Simulation tests rejected a launch after withdrawal. Human comprehension remains open.

Four [chart runs](evidence/retained-round/after.json) and four [Battle orders runs](evidence/retained-round/orders.json) matched [control](evidence/retained-round/before.json) journal hashes at entry and save. At 1440×900/120% pointer and 1920×1080/150% keyboard, Heavy search results went from one to two. Loaded VLS retained all three results. The drawer fit on both screens after reload. [Expiry and stand-down](evidence/retained-round/causes.json) stayed separate. Full Watch keeps the cancellation after the live log rolls over. Routine preparation messages still age out of the 32-line log.

```sh
npm run build && npm run offline
OUT=results/rr-after node tools/withdraw-order.mjs
OUT=results/rr-orders node tools/withdraw-order.mjs --brief
OUT=results/rr-causes node tools/order-causes.mjs
OUT=results/rr-launch node tools/launch-call.mjs
node --test --test-concurrency=3 order-causes.test.js launch-panel.test.js live-brief.test.js escort-*.test.js combat-history.test.js *watch*.test.js war-*.test.js
```

For the control, use the b719c0e9 offline file as BUILD, add --short-round to the chart run and use a separate OUT directory.

[Eight launch and stand-down runs](evidence/retained-round/launch.json) verified Single, Heavy and VLS launches and Heavy cancellation at both sizes. 325 focused tests passed, including six four-hour version 114 journal replays with original checksums. These are simulated patrols. Real-time endurance, audio and M2 performance remain open.

### Can I launch when Evade ends?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#60](https://github.com/bpuryear/abyss-hunters/issues/60) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385)

On Wolf seed 7, take damage from the escort after hitting Kelda, then evade the torpedo from Petrel at 02:14. It misses at 02:38. At 02:40 choose whether to break off during the helicopter hunt.

* [Stay](evidence/evade-withdraw/stay.jpg) and the crew can still prepare a weapon. A separate simulation prepared a Single at 02:54. It rejected a manual launch at 02:58 and accepted it at 02:59.
* Break off and the [original](evidence/evade-withdraw/control.jpg) says “Launches suspended for 1s” at 02:58. The next second Watch claimed the hold lifted. Both preparation and launch remained blocked.
* The [revised chart](evidence/evade-withdraw/after.jpg) keeps the hunt, exit comparison and helicopter view available. The miss report counts down Evade. Weapons and [Watch after reload](evidence/evade-withdraw/watch.jpg) state that launches stay locked until port. A [torpedo already away](evidence/evade-withdraw/away.jpg) continues with its own track and report clock.

Two independent Astra readers each saw one unlabeled laptop frame at 02:58. Both recognized the hunt, flooding and drive restriction. Only the revised reader was sure the game prevented a new launch. That reader wondered whether the helm would change and misread Petrel’s damage timestamp as a timer. Helm orders were unchanged in both simulations. This was a still comparison. Human play, audio and M2 performance remain open.

Four [revised runs](evidence/evade-withdraw/after.json) matched [control](evidence/evade-withdraw/control.json) journal hashes before and after play. Both stay runs matched every recorded field. For withdrawal, Watch differed only in the release message. [Six further runs](evidence/evade-withdraw/sable.json) covered a running torpedo, damage and a confirmed sinking, including a switch to Tern after the report. The tests used 1440×900/120% and 1920×1080/150%, muted. 341 focused tests passed.

```sh
npm run build && npm run offline
OUT=results/ew-after node tools/evade-withdraw.mjs
OUT=results/ew-sable node tools/sable-hold.mjs
node --test --test-concurrency=3 evade-withdraw.test.js crew-handoff.test.js launch-panel.test.js live-brief.test.js incoming-*.test.js escort-*.test.js flight-*.test.js combat-history.test.js *watch*.test.js war-*.test.js
```

For control, use the offline file from 6311d51f as BUILD and add --baseline to the first browser command with a separate OUT directory.

### Is the helicopter hunting while the torpedo closes?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#60](https://github.com/bpuryear/abyss-hunters/issues/60) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6)

On Wolf seed 7, Sonar confirms an incoming torpedo at 02:14. At 02:23 the helicopter’s intent is still unknown. At 02:24 Fleet confirms the hunt. For the next 14 seconds the [original chart](evidence/hunt-pass/control.jpg) and Battle orders lost the helicopter report. Continue offered Break off before it was available in either view.

The [chart](evidence/hunt-pass/after.jpg), [Battle orders](evidence/hunt-pass/brief.jpg) and [Continue](evidence/hunt-pass/continue.jpg) now carry Fleet’s report once. Evade remains the immediate decision. The hunt takes priority [after the miss](evidence/hunt-pass/pass.jpg) at 02:38, with Break off, exit comparison and the helicopter camera available. The simulation and replay rules are unchanged.

Two independent Astra readers each saw one unlabeled laptop frame with one second left. Both chose Evade and stated the 45-second cost. Only the revised reader identified the helicopter hunt. That reader attributed the 5 kn cap to flooding. The drive is damaged. Human comprehension and audio remain open.

Four [muted runs](evidence/hunt-pass/after.json) matched [control](evidence/hunt-pass/control.json) on entry journal, pre-dispatch frame, saved journal, Watch and crew text after the miss. Evade was ordered at 02:14 or on the chart after reloading at 02:37. Both paths ran at 1440×900/120% with the pointer and 1920×1080/150% with the keyboard. All four [later withdrawal comparisons](evidence/hunt-pass/withdraw.json) matched the previous results. The delayed shot with an uncertain warning and the ignored warning leading to a breach were checked in Node only.

```sh
npm run build && npm run offline
OUT=results/hp-after node tools/hunt-pass.mjs
OUT=results/hp-withdraw node tools/evade-withdraw.mjs
node --test --test-concurrency=3 evade-withdraw.test.js crew-handoff.test.js launch-panel.test.js live-brief.test.js incoming-*.test.js escort-*.test.js flight-*.test.js combat-history.test.js *watch*.test.js war-*.test.js
```

For the control, use the b86a95b1 offline file as BUILD and add --baseline to the first browser run with a separate OUT directory.

### Why patch Trim if both choices show 23% water?

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#37](https://github.com/bpuryear/abyss-hunters/issues/37) · [#389](https://github.com/bpuryear/abyss-hunters/issues/389) · [#60](https://github.com/bpuryear/abyss-hunters/issues/60) · [#6](https://github.com/bpuryear/abyss-hunters/issues/6)

Wolf, seed 7. Leave the Drive breach open, then take the incoming hit at 02:38. Open Battle orders and Review breach. The crew has 18 seconds to decide whether to spend one kit on Trim. Fleet is still reporting the hunt.

The simulation applies flooding before the patch seals. At 03:08 both choices leave 142 of 600 units aboard. The [original forecast](evidence/second-leak/control.jpg) showed the same water level and trend twice. The [revised laptop](evidence/second-leak/both.jpg) and [desktop](evidence/second-leak/desktop.jpg) show which leaks will still be open. A sealed bay can still contain water.

| Immediate choice | Open leaks at 03:08 | Kits left | Depth control | Water at 03:38 |
| --- | --- | --- | --- | --- |
| Patch | Drive | 1 | Restored | 172/600 (28%) |
| Skip | Drive and Trim | 2 | Locked | 232/600 (38%) |

The first [draft](evidence/second-leak/after.jpg) crowded Petrel’s label. The [shorter draft](evidence/second-leak/final.jpg) left a reader unsure which action the water forecast described. Putting “Both” first resolved this for a fresh reader. Three independent Astra readers each saw one laptop still. Only the two revised readers identified the remaining leaks. The last reader was unsure when the clock resumes and whether pumps restart. These are qualitative observations. No human or audio comparison.

The four [final runs](evidence/second-leak/both.json) matched the [control](evidence/second-leak/control.json) on control positions, helm, briefing and saved journals at 03:08 and 03:38. Muted Chromium used pointer at 1440×900/120% and keyboard at 1920×1080/150%. Both paths reloaded at 03:08. Node tests exercised both orders at all 18 possible decision seconds. A failed bay can still leak after a patch. Where the list of open bays is unchanged the existing reduce-only warning stays in place.

```sh
npm run build && npm run offline
OUT=results/sl-both node tools/second-leak.mjs
node --test --test-concurrency=3 patch*.test.js drive-targets.test.js integrity.test.js damage*.test.js evade-withdraw.test.js crew-handoff.test.js live-brief.test.js incoming-*.test.js escort-*.test.js flight-*.test.js combat-history.test.js *watch*.test.js war-*.test.js
```

For the control, point BUILD at the 33140bad offline file and use --baseline with a separate OUT directory.

### Whose damage does Weapons report?

Wolf seed 7, withdrawal at 02:40. At 02:58 one blind reader attributed the [original damage line](evidence/named-hit/before.jpg) to Sable, another correctly inferred Petrel. Both readers of the [named line](evidence/named-hit/after.jpg) identified Petrel, 01:32 as event time, 54 seconds of tracking and port as the unlock condition. All four understood the lock. One Astra reader per variant and desktop size, no timed human or screen reader result.

The [control](evidence/named-hit/control.json) and [revision](evidence/named-hit/after.json) compare 02:40, 02:58 and 02:59 plus continuing the fight at both sizes. The receipt stays fixed as tracking falls from 72 to 54 to 53 seconds. The extra laptop line covers empty chart in this scene. The [larger drawer](evidence/named-hit/desktop.jpg) keeps two lines. [Selection checks](evidence/named-hit/hold.json) cover switching away from Kelda through Continue and a round still away. Muted offline Chromium, pointer at 1440×900/120% and keyboard at 1920×1080/150%.

```sh
npm run build && npm run offline
OUT=results/named-after node tools/evade-withdraw.mjs
OUT=results/named-hold node tools/sable-hold.mjs
node --test --test-concurrency=3 evade-withdraw.test.js crew-handoff.test.js launch-panel.test.js live-brief.test.js incoming-*.test.js escort-*.test.js flight-*.test.js combat-history.test.js *watch*.test.js war-*.test.js contact-status.test.js
```

For the withdrawal control set BUILD to the offline file from 8b41ca39 and use a separate OUT.

### What limits Sable to five knots?

Wolf seed 7 at 02:37, one second before the pass. Two readers of the [previous strip](evidence/drive-strip/before.jpg) found the drive cap but were unsure of its cause. Both readers of the [revised laptop](evidence/drive-strip/after.jpg) and [desktop](evidence/drive-strip/desktop.jpg) layouts attributed it to drive damage. All four found 8% rising water and Evade in the last second. Systems confirmed the distinction between the 5 kn drive limit and the 24 kn water limit. Only the strip in patrol-task.js changes. Orders and the helm keep their short labels.

In the [Raider recovery control](evidence/drive-strip/water.jpg) at 02:53 two further readers recognized the sealed breach, 7% draining and the water limit of 25 kn. Both distinguished the cap from actual 4 kn and ordered 9 kn. Neither could infer recovery time from the chart. Six independent Astra still readings, one image each. Human reaction time remains untested.

Compare [Wolf control](evidence/drive-strip/control.json) and [Raider control](evidence/drive-strip/water-control.json) with [combined candidate](evidence/drive-strip/final.json). Muted offline Chromium at 1440×900/120% and 1920×1080/150%. Wolf evades at 02:14 or 02:37, saves and restores at 02:37 before the pass and checks Watch afterwards. The last-second route also inspects Systems and records the Evade button bounds before and after Continue. Raider opens the saved patrol after the patch and checks the strip, helm and Systems.

```sh
npm run build && npm run offline
OUT=results/dl-final node tools/hunt-pass.mjs
node --test --test-concurrency=3 patrol-task.test.js speed-limit.test.js patch*.test.js drive-targets.test.js integrity.test.js damage*.test.js evade-withdraw.test.js crew-handoff.test.js live-brief.test.js incoming-*.test.js escort-*.test.js flight-*.test.js combat-history.test.js *watch*.test.js war-*.test.js
```

For both controls together run the same script with BUILD pointing to the 64bd3b7f offline file and a separate OUT.

### Is Evade still committed after Continue?

#397 #6 #37 #22 · Wolf seed 7, Hunt Petrel. At 02:37 Sable has a damaged drive, 8% water and one second to act. From the same journal either order Evade or leave the warning unanswered. Compare uninterrupted 1× with Save and leave, reload, Continue, then T twice for 4×. Assist on, muted offline chart, no event camera.

| At 02:37 | Restored chart | At 02:38 | Saved journal |
|---|---|---|---|
| [Evade accepted](evidence/last-second/1440-evade-reload-decision.json) | [45 s launch hold](evidence/last-second/1440-evade-reload-restored.jpg) | [Miss, 44 s left](evidence/last-second/1440-evade-reload-outcome.jpg) | [Miss](evidence/last-second/1440-evade-reload-outcome.json) |
| [No order](evidence/last-second/1440-wait-reload-decision.json) | [One second to decide](evidence/last-second/1440-wait-reload-restored.jpg) | [Hit, 18 s to patch Trim](evidence/last-second/1440-wait-reload-outcome.jpg) | [Hit](evidence/last-second/1440-wait-reload-outcome.json) |

[Eight runs](evidence/last-second/report.json) matched crew text, helm, Watch and final journal bytes within each choice. The 4× hit stopped automatically at 02:38 even with a full second of browser time supplied. At 1× the test paused manually on the hit. The 4× miss ran for 250 ms before manual pause. The two choices produce different journals. This pairs acceleration with reload and cannot isolate their individual effects.

One Astra reader per choice at 1440×900/120% pointer and 1920×1080/150% keyboard. Both [unanswered](evidence/last-second/1920-wait-reload-restored.jpg) readers would press Evade. Both [accepted](evidence/last-second/1920-evade-reload-restored.jpg) readers understood the launch hold but questioned who steers. Evade leaves the helm unchanged. No human timing or hardware result.

Run `npm run offline && node tools/last-second.mjs`. The script reconstructs the start using tools/wolf-hunt-journal.mjs and saves captures and journals under results/last-second.

### Who steers after Evade?

#487 #397 #395 #22 · Wolf seed 7, 02:37. On the [original laptop](evidence/last-second/1440-evade-reload-restored.jpg) and [desktop](evidence/last-second/1920-evade-reload-restored.jpg) two fresh Astra readers inferred manual steering from the dials but both wondered whether Evade would take over. A third reader understood [the first edit](evidence/evade-helm/draft.jpg), which pushed “left” to a second line. The [shorter laptop](evidence/evade-helm/laptop.jpg) and [desktop](evidence/evade-helm/desktop.jpg) call keeps the timer on one line. Both new readers understood manual steering and 45 seconds of launch hold. Neither inferred the outcome. One still thought a maneuver was needed. Evade requires no additional helm input. These were independent still readings, with no human timing result.

[Eight chart runs](evidence/evade-helm/chart.json) matched [the previous runs](evidence/last-second/report.json) except for the accepted call. Both the unchanged warning and the miss or hit at 02:38 were checked. Journal hashes, Watch and helm matched at 1× uninterrupted and 4× restored. The guided helm branch has a unit test only. Withdrawal keeps its separate until-port restriction.

A separate reader of the [impact camera](evidence/evade-helm/impact.jpg) identified Petrel as sunk, Sable as still under manual control and the incoming threat as unresolved. The [camera test](evidence/evade-helm/views.json) follows or skips Petrel’s impact on Lynn’s second patrol, then enters a 020° heading after Evade and returns to port. An initial port comparison caught the archived “Hull 100%” label. The test now expects the current “Hull integrity 100%” in those two lines and compares the rest of the report and entire saved journal exactly.

Reproduce in muted offline Chromium at 1440×900/120% and 1920×1080/150%.

```sh
npm run build && npm run offline
OUT=results/eh-final node tools/last-second.mjs
OUT=results/eh-views node tools/second-hunt.mjs --camera --hull
node --test --test-concurrency=3 incoming-*.test.js crew-handoff.test.js evade-withdraw.test.js live-brief.test.js war-*.test.js *watch*.test.js launch-panel.test.js flight-*.test.js escort-*.test.js
```

### Can I hear what hit Sable?

#397 #22 #37 #6 · The previous mixer used one breach sound for incoming torpedoes and depth charges. Compare the [charge breach](evidence/impact-audio/breach.ogg), [torpedo passing](evidence/impact-audio/torpedoPass.ogg) and [torpedo hit](evidence/impact-audio/torpedoHit.ogg). The rush starts only on the public outcome tick. It sweeps past on a miss or cuts into a single breach after 240 ms on impact. Stereo motion gives no tactical bearing. The caption appears immediately.

The first blind Astra listener swapped the two hits when the torpedo had only extra bass and resonance. Two fresh Astra listeners heard the revised mono clips in different orders and each identified all three. Both relied on the approach sound. The shared hull noise still sounds similar after impact. No human or laptop speaker comparison.

[Offline stereo measurements](evidence/impact-audio/mix.json) used 44.1 kHz Chromium, seed 7 noise, paused background and 65% volume. Peak sample magnitude was 0.59 for the torpedo hit and 0 for mute. First half-second RMS through a one-pole 150 Hz low-pass was 0.0635 for the hit and 0.0184 for the charge. PCM varied slightly between renders even with the same seed. The control checks attack RMS within 5% of the archived mixer. These are signal checks only.

[Eight gameplay runs](evidence/impact-audio/chart.json) with captions and audio enabled in-game and browser output muted matched [the earlier chart runs](evidence/evade-helm/chart.json) on all shared fields, including Watch, helm and journal hashes. Wolf seed 7 at 02:37, uninterrupted 1× or restored 4×, pointer 1440×900/120% and keyboard 1920×1080/150%. Oscillator starts on the outcome tick showed one rush and one breach on a [hit](evidence/impact-audio/hit.jpg), one rush alone on a [pass](evidence/impact-audio/pass.jpg).

```sh
npm run build && npm run offline
node tools/impact-audio.mjs
OUT=results/ti-end node tools/last-second.mjs --audio
node --test --test-concurrency=3 audio*.test.js mixer*.test.js incoming-*.test.js crew-handoff.test.js evade-withdraw.test.js live-brief.test.js war-*.test.js *watch*.test.js launch-panel.test.js flight-*.test.js escort-*.test.js
```
