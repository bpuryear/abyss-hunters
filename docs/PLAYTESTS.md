# Test log · 14 December 2026

**0.220 · [Depth forecast cursor](PROFILE220.md)** · Six paired desktop views and a live dive checked linked inspection, zoom, pan and measurement. All 1,123 tests passed. Native M2 performance remains open.

**[0.219 · Northern kelp](KELP219.md)** · Matched five exterior frames, sampled a waterline crossing, isolated a complete swell cycle and replayed the deep patrol controls.

**[0.218 · Coast](COAST218.md)** · Compared the full exterior at a reproducible shallow Norwegian camera position. Tested a near clip volume, distant shore and a separate above-water camera.

**[0.217 · Shelf](SHELF217.md)** · Compared two revisions against the same three paused Norwegian Sea camera views. The first revision lost five of six votes. Both reviewers preferred the second in all three views.

**[0.216 · Convoy](CONVOY216.md)** · Compare three civilian Follow views at 1440 × 900 against 0.215, then return to live play and check orders.

**[0.215 · Patrol wildlife](WILDLIFE215.md)** · Compared first-watch orbits against 0.214 and sampled live motion followed by a pause. Tested steep shorelines and clearance around a lifted hull.

**[0.214 · Containment](CONTAINMENT214.md)** · Compared four phases in the exterior, checked sidebar and helm labels during repairs, and measured deformation on all four player models.

**[0.213 · Grounding](GROUNDING213.md)** · Compared Norway before and after at 02:05 and repeated the exterior view after reload. Reviewed ten isolated model comparisons.

**[0.212 · Terminal service](TERMINAL212.md)** · Compared crew demand with a zero-service control, restored a queue and a sailing, and checked an older cargo notice after log rollover.

**[0.211 · Exterior repairs](REPAIR211.md)** · Checked corner and full views, wide-screen controls, repair completion, same-build reload and manual restart.

**[0.210 · Chart review](QUIET210.md)** · Matched nine views against 0.209, verified the repair lock in both chart layouts and tested keyboard access to a long comparison.

**[0.209 · Forecast timing](FORECAST209.md)** · Compared results at 22 and 60 minutes. Checked repeated gate closures, delays and input preservation.

**[0.208 · Exit comparison](COMPARE208.md)** · Matched desktop captures cover a normal offer and an active repair. Checked heading focus, keyboard dismissal, explicit booking and reload.

**[0.207 · Puffin](SHUTTLE207.md)** · Compared 12 paired starts, a matched removal of pending cargo, independent movement, delayed departure, and restoration while under way.

**[0.206 · Keyboard booking](FOCUS206.md)** · Reproduced accidental booking on 0.205 with both Enter and Space. Verified neutral focus in both dialogs and explicit booking after dismissal.

**[0.205 · Late checkpoint](REPLAY205.md)** · Restored a patrol one second before the limit, changed a helm order, replaced the save and verified the new order and backup.

**[0.204 · Long patrol](LONG204.md)** · Browser checks cover setup, assignment expiry, save and restore, and the busy booking hint reported on #27.

## Initial patrol

Ran the ten Node cases, production build and scripted Chromium inputs. The [initial chart](evidence/before.png) at 1440×900 required players to infer how long it would take to reach the 35 s survey. A separate agent played to approach at 32× and flagged misleading early deceleration, hidden pause controls, labels crossing East Bank and a clipped narrow layout. No human blind trial occurred.

The first 12 s external-view wait timed out. Increasing the wait allowed observation of both scenes. This changed test tolerance only. The software-rendering problem remains. A browser flow switched to orbit, returned to chart, saved, reloaded, continued and surfaced. A separate run using only the rendered controls at 1280×800 won at 32:28. The sound contributor reported offline stereo waveform checks at 44.1 kHz including zero output when muted. No listening verdict.

## Revised patrol

Compared briefing-only instructions with stage-specific orders. Chose the latter to keep the decision visible during time compression. Required a visible transit estimate, an explicit deceleration point and a resume cue at the 09:05 pause. The [revised chart](evidence/patrol.png) and [handoff](evidence/survey.png) show the changed text. Shifted hazard labels near traffic and made narrow secondary panels swipe horizontally. Narrow-device retest still needed.

Served dist/Abyss.html via HTTP to Chromium. Direct file URLs were blocked by browser administration. Repeated tools/capture.js and tools/patrol.js. The patrol started at 18 kn, ran at 32×, and paused for the survey at 09:05, [approach](evidence/approach.png) at 16:32 and [pickup](evidence/recovery.png) at 19:45. Ordered course at each pause, 6 kn at approach, then 20 m and 22 kn for the return. [Success](evidence/end.png) at 32:28 matches the first run. [Underwater](evidence/deep.png) and [surface](evidence/surface.png) images show real-time rendering. The [title](evidence/title.png) is an illustration.

The Node batch produced 167 successful deliveries, 167 rival claims and 166 grounding losses by construction. There is no demonstrated need to replan around traffic during a good run. Compare a future diversion option with this baseline and measure decisions before adding campaign content.

## 0.2 • A reason to change course

The first build had one dominant direct path. Compared a scripted obstacle with an optional rescue. Chose the second because it gives players two defensible outcomes. Acceptance required both branches to be winnable at the default seed, a delay-sensitive case, a readable handoff and an independent browser attempt.

The independent reviewer piloted the standalone build over HTTP at 1280×720 and 32× using visible controls. [First-attempt result](evidence/v2/independent.jpg) at 31:55, six returned, full hull. They flagged ambiguous tug clearance, crowded labels and an irrelevant ridge warning after diverting. Added a 150 m ring, station distance and a proximity warning, moved labels and changed the watch report. [Revised rescue approach](evidence/v2/raft.png). A second reviewer of the revised UI and human novices remain outstanding.

Run node tools/return-risk.js for the [matched simulation trials](evidence/v2/return-risk.txt). Duplicate 12 seeds at pickup and compare direct and rescue at five transit speeds with 0, 8, 16 or 32 simulated seconds of delay per leg. Direct return won 240/240. Diversions won 193/240. Every rescue miss was a deadline loss after transfer. At 15 kn for seed 1987 the 8 s delay brought everyone home at 44:42, but the 16 s delay missed by 7 m. At 18 and 20 kn every diversion succeeded. The deadline is meaningful at lower speeds. Finding a reason to avoid top speed remains open. Trials measure scripted policies only.

Run node tools/continuity.js for 256 seed comparisons using an in-memory Storage substitute. Every 47 ticks save and load the second copy. [All 9,902 reloads](evidence/v2/continuity.json) produced final states identical to uninterrupted controls over 471,456 simulated seconds. This is an accelerated logic test. The distinct [browser fallback test](evidence/v2/backup.png) saved two different states through the menu, deliberately damaged the latest JSON in the disposable browser context and recovered the first through Continue. No real-time soak has been completed.

The packaged 0.2 standalone file played through both paths via HTTP after the clearance changes. [Direct](evidence/v2/direct-run.txt) finished at 32:28. [Rescue](evidence/v2/rescue-run.txt) finished at 37:38. These scripted inputs use 32× with event assistance. The developer has no target hardware access.

## 0.3 • Interface review

The user's criticism of the first visual language is recorded in ART_DIRECTION.md. Reviewers looked independently at the title art, font hierarchy, helm and public references. A second review of integrated stills called out the briefing hierarchy and a displaced label in the exterior inset. Reduced the small plot to symbols, relief and routes. The main plot retains depths. The revised orders separate the rescue instructions and emphasize Begin patrol. These were unblinded design critiques.

The [browser rescue](evidence/v3/rescue.txt) completed in 37:42 with six returned. Piloted through the controls at 1280×800 on Chromium, 32× with event pauses. See the [choice](evidence/v3/recovery.png), [transfer approach](evidence/v3/raft.png) and [return report](evidence/v3/end.png). Allow a few seconds of simulation variance in this script because it uses a real-time wait during the turn. The desktop run exercised chart and helm controls. The capture flow switched to the exterior, saved, resumed and surfaced.

The first responsive run attempted to click the hidden gyro at 960 px. The alternate tape stays visible at that width, so the repeat test exercises the tape there and the gyro at wider sizes. A separate isolated standalone test caught a missing mobile title image caused by a CSS asset reference. Moving the image to a single background and separating the tint layer eliminated the failure. The packaging correction affected the title only. The file runs with all secondary network requests denied using a test HTTP origin. Direct file URLs remain unverified in managed Chrome.

No user acceptance, full competitive play comparison or Mac performance result is implied. The small screen requires swiping from orders to see contacts and log. Test with real touch input.

## North Line · 0.4

The first prototype resolved simultaneous orders at one-minute boundaries. Independent play found an unclear tie and too little opportunity to change the outcome. The player rejected forced turns and damage arithmetic. That prototype is retired. Its archived evidence lives in evidence/v4. The civil ferry patrol remained optional. A browser test of the refit branch finished it at 22:09 with a reload. An independent immediate departure finished at 21:20, and a deliberate late arrival failed at 11:25.

The replacement runs continuously. Browser verification used Chromium against the self-contained file served over HTTP. A scripted run started seed 1987, saved during a pending event, reloaded, continued, refitted between patrols and secured three sectors on deployment seven. See the [log](evidence/realtime/campaign.txt), [chart during flooding](evidence/realtime/rt-damage.png), [external camera](evidence/realtime/rt-breach.png) and [campaign result](evidence/realtime/rt-end.png). The exterior test switched subjects, saw both boats take damage, started repairs and returned to the chart. The early automation clicked a speed control under an already-open result dialog. The test now waits for the debrief after the sinking starts.

An independent player observed continuous movement under time compression, partial recovery and eventual loss at 08:06. The tester flagged a green emergency reading, contradictory all-clear message and repeated loss explanation. Changed the hull text color, clarified the message and removed the repetition. The roster still requires scrolling on shorter displays. A synthetic sound test reported a combined 0.728 peak and silent output when muted. No listening evaluation.

The [continuity run](evidence/realtime/continuity.txt) covers 128 campaigns, 555 patrols, 118,690 ticks, 8,103 reloads and identical final states. The [balance run](evidence/realtime/balance.txt) found an immediate repeated order winning 99.6% of individual encounters and only 33.6% of campaigns. Adding repairs yielded 99.9% and 34.4%. A [different sector selection](evidence/realtime/flex.txt) changed the campaign result. These are simple deterministic scripts. The tactical challenge remains weak and the repeated front-line contest needs more variety. There is no commercial comparison or verified Apple performance.

## North Line · 0.5

The 0.4 repeated-action control won 99.6% of individual encounters. A navigation constraint was preferable to raising damage because it tests route choice, engineering and time. The first assisted routes still gave the crew script 731 wins from 731 encounters. Added visible relief deadlines and tested two ranges. The tighter trial cut that crew script to 530 wins from 662 encounters and 10 campaigns won out of 128. Adjusted the window by 15–20 seconds to leave room for player input and a difficult turn.

[Final results across 128 seeds](evidence/v5/balance.txt) show the old immediate-action control winning zero of 288 encounters. Helm alone won 49 of 187. Navigation plus the previous action won 340 of 557. Adding repairs won 630 of 700 and 23 of 128 campaigns. [Alternative sector selection](evidence/v5/flex.txt) won 39 of 128 campaigns using the same crew policy. Patrol counts vary because a lost boat ends a career. These are scripts, not player success probabilities. Some missions still admit a simple repeated policy.

An independent browser reviewer won Hest at 04:00 and lost Varg at 06:42 on an earlier build. Reports could obscure the handoff while a damaged helm made straight-line estimates optimistic. The UI now keeps West completion in orders until the player engages the next leg, and ETA uses projected motion. A separate anonymous A/B review of the 1280×800 campaign sheet preferred the new sheet for decision clarity and layout. The old one was easier to read. The reviewer received the old sheet as A and new sheet as B without version labels. Enlarged the mission labels in response. This internal comparison contributes no competitive wins.

Two Chromium campaigns used seed 1987 and the standalone file served locally. A [loss](evidence/v5/first-run.txt) included two missed deadlines, a successful crossing and a refit that surrendered the third sector. A [second run](evidence/v5/second-run.txt) using higher speed orders won on turn seven. The real-time click timings varied. The runs do not isolate cause. Both reloaded a pending patrol and recovered a [previous campaign checkpoint](evidence/v5/route-recovered.png) after the primary was deliberately corrupted. A [simulation soak](evidence/v5/continuity.txt) recorded 14,900 restores across 753 patrols and 128 campaigns with matching final states. Node coverage includes legacy 0.4 saves, manual helm override, interrupted holds, old circle rules and steering faults. A separate regression test ran the standalone file without external requests.

See the [campaign board](evidence/v5/route-orders.png), [crossing](evidence/v5/route-second3.png), [relay](evidence/v5/route-second7.png) and [synthetic surface marker](evidence/v5/spar-fixture.png). The first exterior trial showed [orders covering the bow](evidence/v5/occluded.png). The revised camera accounts for the width of the orders slip. The 1280×800 exterior test checks both subjects, chart visibility, crew messages and repairs. No M2 hardware or external gameplay footage became available.

[Reframed exterior at 1280×800](evidence/v5/route-breach.png). The hull clears the orders panel in the default orbit. Extreme zoom and narrow phones remain unverified.

## North Line · 0.6

In 0.5 a rival could never complete a sector. Replacing the orbit with a public route race gave each crew an independent goal. The test was whether an opposing boat could finish first while Sable was afloat, without reading Sable’s state. A reviewer using the browser won Rime at 02:31 and lost to Gannet at 04:03 on the same seed. The reviewer found the red timer useful but late and flagged a projection continuing beyond relief. The updated display shows the rival’s distance from the outset and clips the projected line at relief. The packaged [browser test](evidence/v6/duels.txt) reproduced both results, resumed during a rival hold and checked service history. See [approach](evidence/v6/race-approach.png), [countdown](evidence/v6/race-countdown.png) and [debrief](evidence/v6/race-lost.png).

The [isolated sweep](evidence/v6/trials.txt) included 2,250 crew routes without equipment failures. The fastest and slowest crew medians on the two-gate course were 337 and 365 seconds. The paired experiment replayed 128 seeds across all five sectors on each rule set. With assisted steering alone, 18 of 640 patrols now ended with the other crew finishing first. Wins changed from 222 to 220. The rival mainly changed how losses happened. In the [campaign sweep](evidence/v6/balance.txt) the strongest script still won 630 of 700 patrols and 23 of 128 campaigns. The game needs more strategic variety. The [continuity sweep](evidence/v6/continuity.txt) recorded 15,042 restores across 761 patrols with identical terminal states. No reference game or target hardware was available for a matched comparison.

[Complete packaged campaign](evidence/v6/campaign.txt) exercised all three route types and recovered the backup after deliberately corrupting the primary campaign checkpoint. [Last sector](evidence/v6/last-sector.png).

## 0.7 · Pause, composition and motion

An independent reviewer reproduced moving water during manual pause on the [0.6 surface](evidence/v7/previous.png). At 00:45, [another frame](evidence/v7/previous-second.png) completed 5.65 seconds later. In a water sample covering x 300–899 and y 300–389, 77.96% of pixels changed by more than 10 levels on at least one RGB channel. Both captures used Chromium at 960 × 640 in Economy. We could hold a static bitmap or freeze only the environment clock. Freezing the clock allowed camera movement and full-resolution export. The acceptance test required identical screenshots across a 2.2 second wait and different output after dragging.

The first reviewer suggested raising the camera. A second reviewer, given only two anonymously labeled images at 00:45, preferred the previous angle for silhouette and swell scale. The [higher angle](evidence/v7/raised-trial.png) showed the wake better but lost the masts in distant waves. Retained the low default and added the higher option. Both images drew criticism for soft rendering and small type. The [final surface](evidence/v7/frozen.png) has larger text at 00:47. Economy still renders at reduced resolution in ordinary play. This was an internal comparison only.

The packaged build passed the [surface and camera checks](evidence/v7/photo.txt), including byte-identical paused frames, drag, repeated 960 × 640 [quarter exports](evidence/v7/quarter.png), a distinct broadside and [Gannet focus](evidence/v7/gannet.png). A separate 1280 × 800 campaign run restored a pending event, showed [Gannet taking damage](evidence/v7/route-breach.png), then switched to Sable during [flooding](evidence/v7/flooding.png). Two exports separated by a 1.3 second wait were byte-identical at 00:53. The [browser run](evidence/v7/flooding.txt) returned to the encounter and issued a repair order. It did not time repair completion. All 73 unit tests, the fleet visibility test, four layout sizes and standalone startup passed in Linux Chromium. The build still warns about chunk size.

## 0.8 · Keeping the live event visible

At 32× the loop could consume a hit and several seconds of its aftermath before drawing a frame. Rather than replay an old scene, the exterior now ends that compressed batch on the event and continues at 1×. The acceptance test was to show the affected boat on the event tick and preserve player-selected speed in manual and chart modes. The test harness pauses **after** the game presents the event to hold it for a screenshot. Gameplay itself continues. See [event observations](evidence/v8/frames.txt), [Gannet](evidence/v8/event-Gannet.png) and [Sable](evidence/v8/event-Sable.png).

An independent reviewer of [0.7](evidence/v7/route-breach.png) noticed that Sable's dry register could be confused with Gannet's condition. A separate judge compared anonymous 1280 × 800 captures at 00:30 and preferred [the revised caption](evidence/v8/review.png), citing the visible boat name beside its status. The old image was live and the new image held on pause. The judge was asked to ignore the pause icon. The judge still found the lower panel ambiguous. The [subsequent revision](evidence/v8/after-event.png) names Sable on the helm and removes a misleading fixed-length campaign damage bar. No external competitive trial was run.

The [continuity sweep](evidence/v8/continuity.txt) checked 15,042 saves across 761 patrols with identical final patrol states after the compartment record change. This is scripted regression evidence. The commercial campaign balance and M2 checks remain open.

## 0.9 · Sula flooding and crew orders

A tester found seed 1987, Sula, with no player orders. Trim floods at 00:48 and Drive at 02:40. The unassisted boat is lost at 03:57. The old effect relocated one bubble source at the second breach. The revised shader emits independently from each open bay in one batch. Compare the [old frame](evidence/v9/leaks-old.png) and [new frame](evidence/v9/leaks-current.png) at 02:49, 1280 × 800. An independent judge reviewing anonymously labeled frames counted one source in the old view and two in the [first revision](evidence/v9/review.png), preferring the latter. The judge flagged the meaning of the repair count and what a choice restores. The final panel names the kits and previews the selected effect.

The [packaged run](evidence/v9/browser.txt) chose Trim, dispatched a crew while paused, saved, reloaded and continued at 32×. At [03:49](evidence/v9/leaks-restored.png) only Drive was leaking. The harness also verified depth control unlocked and one kit remained. The automatic choice restored Drive in the same scenario. Node tests repeated the save after 20 seconds of work.

The [paired sweep](evidence/v9/priorities.json) used 128 seeds × five sectors, assisted navigation, no offensive orders and one repair after two distinct bays were damaged. Of 344 eligible patrols, the crew default won 112 and the alternative won 78. All 34 changed outcomes favored the default. The choice has consequences but these routes systematically reward the default. Test more varied depth requirements before claiming a balanced decision. The sweep measures one navigation script, not human play.

## 0.10 · Relay depth and recovery choices

In 0.9, the automatic repair order won all 34 cases where repair choice changed the outcome. We kept the crew rule and changed two sectors to require a depth change. The [paired run](evidence/v10/priorities.json) again covered five sectors for each of 128 seeds. 345 patrols presented a choice. Of these, 26 finished successfully only under the default and 13 only under the alternative. The assisted script still gives the default an advantage. The [balance run](evidence/v10/balance.txt) still shows 630 wins in 700 patrols and 23 campaigns in 128 with the strongest tested script. The [continuity sweep](evidence/v10/continuity.txt) matched 14,892 saves across 752 patrols. Both the coordinator and an independent reviewer reproduced all 48 archived 0.9 relay outcomes, including 42 losses. Full terminal states matched.

In Narvik at 02:29, two bays were flooding and Sable was locked at 69 m. A reviewer found the [first pass](evidence/v10/first-pass.png) required reading three separate indicators. A blind internal comparison preferred the [revised wording](evidence/v10/review.png) but requested a separate timer. The final [chart](evidence/v10/relay-decision.png) and [exterior](evidence/v10/relay-exterior.png) show the depth range and the [elapsed watch](evidence/v10/relay-timer.png). The [two browser runs](evidence/v10/branch.txt) issued different repair orders on the same save, then resumed movement. [Crew choice](evidence/v10/relay-crew-end.png) lost at 06:20. [Trim first](evidence/v10/relay-trim-end.png) won at 06:04. A separate [full campaign](evidence/v10/campaign.txt) on the pre-timer UI won on turn seven, including two Varg watches and a successful checkpoint recovery. No commercial game comparison or Mac benchmark was performed.

## 0.11 · Campaign planning and one reserve

An independent simulation review identified the cost of refitting every other turn. On seeds 1–128 with every patrol counted as a win, contesting each push won 44 campaigns. Choosing the first neutral sector and otherwise contesting the push won five. Two enemy advances can erase an entire win. Rather than reducing all pressure, we introduced one protected refit and made tradeoffs visible before committing.

A blind internal judge preferred the [planning sheet](evidence/v11/review.png) to the [previous board](evidence/v11/previous.png) for decision clarity but found the old actions more obvious and the larger map easier to read. The [final version](evidence/v11/cover-start.png) adds Sail controls and separate refit buttons. The [narrow view](evidence/v11/cover-narrow.png) still requires vertical scrolling. The [browser test](evidence/v11/browser.txt) measured no horizontal dialog overflow at widths from 320 to 1280. On a [turn ten fixture](evidence/v11/cover-decision.png) built from scripted wins, the standard refit lost Varg and ended the campaign. Cover preserved Varg and advanced to [turn eleven](evidence/v11/cover-spent.png). After a reload the spent reserve stayed unavailable and the next manual save retained that state.

Across 128 seeds the [fixed-win control](evidence/v11/strategy.jsonl) with push defense won 44 campaigns without cover, 64 spending it on the first refit and 66 saving it until a standard refit would end in defeat. With the [simulated crew](evidence/v11/crew.txt), the corresponding totals were 23, 35 and 43. The final policy used the reserve in 101 campaigns. It still won 672 of 746 individual patrols, so tactical difficulty remains a separate issue. These are scripted policies, not human skill or commercial comparisons.

## 0.12 · Breakwater
North Line offered one opposing boat per patrol. Chose a persistent four-unit roster over disconnected scenarios. The acceptance run in tools/breakwater.js completed three assignments on days 1, 3 and 5 with reloads and a mid-event change of view. First run reached victory but the assertion compared uppercase rendered text to mixed case. Fixed the assertion and repeated. SEA=1 inspected Kelda, Tern, Skeld and the disabled island. Desktop Chromium, 1440×900. See evidence/v12. The previous unit suite and four new tests passed.

A separate reviewer finished the first assignment at 02:44 on a 1366×768 chart. The report omitted flooding and the second register showed a lost vessel at full confidence. Added own-boat details and time, removed the redundant register, removed a duplicate island label and clarified course feedback. Independent scripted sweep before the journal change covered 24 seeds and all six orders. With two refits it won 89/144 campaigns, without refits or manual repairs 0/144 in three days. The sweep sampled 1,177 active saves. This is agent testing, with no human comparison.

## 0.13 · Four desktop settings

The same island backdrop previously served every patrol. Chose a common public land source for regional charts and horizon relief, with fictional elevation. A reviewer caught a line cutting Norway from side to side. Unwrapping longitudes before clipping removed the artificial edge. All twelve centers are offshore. Data and generation notes are in COASTS.md.

Chromium 1440×900 ran tools/periods.js against the standalone file. It visited all four boards, refitted in three, confirmed day two on reload, inspected the severe damage preview, and entered Broken convoy in the Pacific. The first script tried to click the title behind the modal. Targeting the foreground control fixed the timeout. The next run passed but the compressed coast obscured Kelda. Centering compression around the viewed subject fixed that occlusion. The revised run shows the ship, its smoke and a distant shore. Review evidence/v13/era-C05.png. The 0.12 Skeld frame and 0.13 era-C07 are at 1440×900 with different weather. The latter shows the quay and new tower. This comparison cannot isolate any one rendering change.

All 94 Node tests passed. The mesh sweep checks finite geometry, the reversible material controls and vessel count. It cannot validate historical fidelity. The render still shows angular rock edges, sparse decks, flat windows and simplified silhouettes. No physical Mac or human evaluation was performed.

## 0.14 · Scheduled crossings
A fifth ship could have been background decoration. Instead its transit can interrupt a withdrawal. The choice is whether to spend time waiting or change course. All 20 former archive entries are represented in the rotation. Their clock and role are fictional.

An independent paired comparison ran 12 seeds in each of 12 region and assignment combinations. Initial fixed alternate positions yielded only 10 alternate-only victories. A shorter set produced 17 but removed the main-only advantage on two jobs. A varying outer anchorage restored both outcomes on the second and third assignments. Run node tools/traffic.mjs for the current comparison. See first.log, revised.log and routes.log in evidence/v14. Final pairs produced 83 double wins, 32 main-only wins, 17 alternate-only wins and 12 double losses. The first assignment still favors the main exit. The script verified 1,481 save round trips. These are controlled scripted outcomes.

A separate Chromium reviewer on the first build finished Iceland in 02:36 via the main passage and 03:32 via the alternate with additional damage. Both Pacific runs ended in flooding. The early 1280×720 capture traffic-trial-entry.png shows clipping and a label collision. The revised era-chart.png places the action above the compartment board. The transit approach changed to clear the shoal label. The warning now describes a projected late arrival. Losing the boat no longer suggests another attempt in the same operation.

Run node tools/passage-balance.js for 24 seeds × 6 orders × 4 settings × 3 route policies. Each run uses refits after successful patrols and ends at the first failed patrol. Main won 290/576, alternate 196/576 and switching only for a late crossing 291/576. Order counts are shown in the sequence 123, 132, 213, 231, 312, 321. Order 132 won all 96 main runs. The controller omits manual repairs. No human assessment yet.

A separate reviewer compared the two 1280×720 opening frames without a version key. The revised layout won on action visibility and label separation. The reviewer preferred the earlier ETA wording and found the roster text small. The older message wrongly blamed course when speed prevented arrival, so the current unguided warning states only the projected result. A more specific projection explanation remains open. This was an internal comparison only.

## 0.15 · Forecast and command decisions
The v14 main script won 96/96 sampled campaigns with order 132. Simple three-day cycling merely shifted the automatic win to taking the calm assignment every day. A moving front now stalls for one day. Every time the pilot circles shift, traffic tracks shift with them. The new baseline in campaigns.log wins 62/96 at order 132 with the same seeds. On 96 fresh seed-region pairs, the independent script won 60 with fixed order and 75 with calm-first. Twenty-five cases favored only calm-first and ten favored only fixed. A main route alone could not resolve two cases under the controller. Using alternate exits resolved one. The other lost all 48 combinations. At 20 kn both remained beatable with some order and exit. At 28 kn both policies won 96/96. See evidence/v15. These are script comparisons without manual repairs, not player success predictions.

An independent reviewer completed Iceland Silent Passage in 01:51 at 1280×720. Flooding persisted through the next day and cleared after a refit. Day 3 matched the first forecast. The reviewer noted a crowded chart label, ambiguous closure timing and a refit report that claimed enemy repairs without damage. Moved the label and corrected the text. The packaged weather check verifies 1280×720 fit, the day change, active save and resuming a gale. The Pacific check also verified alternate steering, inspection, region storage, traffic, damage and exterior cameras.

### 0.16 · speed and wake

The previous fixed full order swept 96 campaigns. A first cut adding .25 heat per excess knot still produced identical outcomes for all four faster policies on seeds 301–324. Harsher limits alone made little difference. Doubling heat and crediting a cruise order immediately gave the following results. Each column covers four theatres and 24 seeds, job order 132 with refits, main exits, and no repair orders.

| Policy | Seeds 101–124 | Fresh seeds 501–524 |
|---|---:|---:|
|16|60|64|
|20|73|64|
|24|60|60|
|28|60|60|
|28 then 16 at 55 heat|77|64|
|Sprint again at zero|58|46|

The fresh test rejected a universal advantage for a single sprint. The 11,597 sampled active saves in that test reloaded exactly. See evidence/v16. The browser forecast predicted a trip in 43 simulation seconds, paused on it, restored the cooldown from disk and completed it with a changed order.

An independent blind comparison of turn-a and turn-b at 960×540 preferred B for its connected, curved foam. Both are internal renders. B drew criticism for grain, brightness and flat hull detail. Turn-final attenuates the foam and has no independent score. This is a scripted turn with 36 actual helm ticks, not a performance test or comparison with a commercial game. Renderer samples are retained for 38 seconds even across accelerated ticks and first opening External.

### 0.17 · camera scale and meaningful stops

An independent measurement found 36 model lengths within 0.11% of the game's registry. The first camera still filled roughly the same fraction of the frame for the Pacific 100 m and 222.1 m ships. Measured bounds and the default projection are now regression tested. The first attempt at a minimum orbit failed the 179 m ship clearance test. Separating minimum radius from normal framing restored the relative-size difference.

A reviewer confirmed that the 84 m museum view and local plan agree with their 50 m rulers. In the first common-distance comparison the 179 m ship appeared about 1.4 times the length of the 127 m ship but the background vessel merged with it. Raised the comparison orbit to 0.21 radians. The second pair shows separate silhouettes. At 1280×720 the first chart also clipped All clear and crowded two labels. Final event capture shows a visible status and separate labels. A leader now identifies the true position of a displaced traffic symbol. Museum instructions moved above the button row.

The offline test used the Iceland patrol, paused, entered an order, and ran to the next event. It paused at 00:18 on the damage report. The same script switched ships in External and captured a wide chart. The first external test timed out when a local camera flag shadowed shader source. Renaming that flag restored rendering. See evidence/v17 for the final runs.

The 288-start scripted distance sweep recorded 200 successes. Median successful route was 1,219.49 m and 184 simulated seconds. Median vessel-relative distance was 15.206 hull lengths. Scripted samples show a short action radius. They do not measure enjoyment. Longer playable transit remains open.

### 0.18 · route choice, persistence and visual review

The 0.17 successful local route median was 1.219 km. In the offline 1943 run the separate passage covered 11.73 km in 23:46 of simulated travel before the 01:51 encounter. The clock paused at dispatch after 4.70 km at 09:32, reloaded there and then stopped at arrival. The tender route reduced the starting window to 05:15. The browser saved during the patrol, reloaded, finished and recorded Officer Bell's stores and service on day two. The patrol and the real-time approach use separate clocks. The new route adds one decision. It does not establish longer player engagement.

Initial UI failure at 1280 × 720 placed a footer over the rate buttons. The independent tester reproduced this in Sicily, then verified the corrected layout in the Norwegian Sea. The direct Sicily run reached dispatch at 10:43, restored after reload and arrived at 21:56 with a 05:20 local window. The final test checks the controls and footer bounding boxes. A separate reviewer flagged three confusing clocks and a contradictory flooding report. The dispatch now labels each clock and the debrief distinguishes exit from return. See [evidence](evidence/v18/).

The synthetic controller uses job order 132 at 16 kn and main passages, stopping on its first failure. It skips manual repairs. Fixed refits occur after both of the first two successes. The low-store controller refits only below two stores and never reached that trigger here. Mixed means tender for the first two jobs, direct on the third.

| 96 campaigns per cell | Quick | Direct | Tender | Mixed |
|---|---:|---:|---:|---:|
| 301–324, fixed |64|65|61|61|
| 301–324, low stores |0|0|67|67|
| 901–924, fixed |64|64|64|64|
| 901–924, low stores |0|0|73|73|

Supply-only service produced no low-store wins. Restoring compartments after the patrol changed that outcome. The later crossing changes timing and vessel identity, though the fresh fixed-refit test gave the same number of wins. These are scripted comparisons with no evidence yet of player preference. The direct route's small advantage in the first fixed-refit set disappeared on new seeds. See [visual checks](VISUAL_STANDARD.md) for the independent camera failure.

## 0.20 · Core play

A static water graphic gave no indication of rate, and repairs were the only response to flooding. A second use for the crew makes speed and temporary stabilization compete. Pumping drains one damage mark's inflow, holds two and loses ground with three. The latest load and trend remain visible with orders folded. Pumps cannot seal a breach. The ordinary speed order survives pumping. Repair still requires a new speed order after completion.

The initial single battle frame hid part of the stern behind the small chart. See [rejected](evidence/core20/rejected-stern.png) and [revised](evidence/core20/single-start.png). The orbit now allows for both inset sizes. The independent review flagged a fatal transition from steady pumping to repairs at 90% with two marks. A synthetic saved patrol in tools/pump-watch.js checks [the warning](evidence/core20/pump-warning.png) and both choices. The 539 and 540 boundary test checks the order of updates. Forecast and no-kit behavior have separate tests.

The [old](evidence/core20/leaks-old.png) and [new](evidence/core20/leaks-current.png) 1280 × 800 Sula captures compare the same 02:49 state. In Single battle, a separate live test verifies falling water, holding at dry, then rising on release. The first test expected dry and the speed cap to arrive together. The boat was still slowing at 6 kn. The test now waits independently for both states. A loaded-machine drive check lost one second after resume before pause. Running it separately passed. Keep real-time browser test timing under review.

## 0.21 · Reading a combat event across views

The original [0.20 opening](evidence/core20/single-start.png) lost the commitment countdown when the orders panel folded. The initial [0.21 layout](evidence/core21/rejected-orders.png) put the primary action below the visible panel at 1280 × 720. Another [rejected frame](evidence/core21/rejected-hint.png) exposed overlap with the pause notice. Check the bottom edge of the orders sheet against the top of the notice in tools/watch-line.js.

In the [folded exterior](evidence/core21/watch21-away.png), Kelda is on screen while the clock tracks Petrel. Compare the [outcome](evidence/core21/watch21-outcome.png) and [alternate route](evidence/core21/watch21-divert.png). The control and timing checks are separate from the 128-start route comparisons in [COMBAT_SURVEY.md](COMBAT_SURVEY.md). The independent simulation reviewer found a misleading reopening announcement when closures overlap. The notice now identifies transit clearance separately and the passage row accounts for both delays.

An independent screenshot reader identified the watched ship, committed contact, remaining time and route on the folded frame, and the changed passage on the chart. They flagged the ambiguous camera button. The final label names the current mode. This was a readability review of two stills, not a blinded playtest. The first notice fix lost to a higher-specificity zoom rule. The final browser check logs the actual pixel bounds.

## 0.22 · A crew decision during the crossing

In the first 128 guided runs, 21 of 29 losses followed drive damage. All 29 timed out. Compared leaving damage alone with spending a kit on the first breach and spending it only for earlier projected entry. A patch takes 30 seconds underway, costs one kit, suspends pumps and slows the boat. A full repair remains available separately.

Each row compares identical starts across policies. Results count wins in 128 scripted encounters per column. Delay means the helm starts guiding after 65 seconds of initial motion. These are deterministic checks of choice consequences, with repeated seeds across conditions.

| Route and seeds | No patch | Always patch | Earlier entry only | Kits used by selective crew |
|---|---:|---:|---:|---:|
| [Main 1–128](evidence/core22/sample.log) | 99 | 115 | 115 | 43 |
| [Main 2501–2628](evidence/core22/holdout.log) | 98 | 113 | 113 | 45 |
| [Alternate 1–128](evidence/core22/alternate.log) | 96 | 114 | 114 | 43 |
| [Delayed main 1–128](evidence/core22/late.log) | 92 | 106 | 110 | 47 |
| [Delayed main 2501–2628](evidence/core22/late-holdout.log) | 90 | 106 | 111 | 51 |

The early returns expose little cost in wins. In the delayed sample, always patching lost four formerly winning runs including seed 19. This exploratory variation repeated with five regressions on the second seed range. Selective play avoided all nine but still lost 35 delayed runs. Reproduce with `node tools/patch-benchmark.mjs` and optional environment variables `START=2501`, `LANE=alternate` or `DELAY=65`.

At 1280×720, compare the [old chart](evidence/core22/crew-before.png) and [offer](evidence/core22/crew-offer.png) at 01:15. Independent review flagged ambiguous timers and a clipped diagram. The final row labels decision time and duration separately and moves the damage summary above the diagram. The full schematic may still require scrolling. [Exterior during work](evidence/core22/crew-work.png) retains the order. The [browser run](evidence/core22/crew.log) paused at a traffic event 18 seconds into the job and completed at 01:45. The first test wrongly assumed completion would be the next event. The revised check steps through intervening reports. Run `node tools/crew.js` after the offline build. For the old capture use `BASELINE=../Abyss-0.21.0.html`.

## 0.23 · Can the exterior show a sealed breach?

A reviewer found that the old warm sphere hid the casing. A second reviewer traced the trails to the current speed and renderer time. Recoloring alone would leave that timing problem in place. We sampled the last eight seconds of Sable's poses across both views and used the encounter clock for its cloud and seven-second streams. Movement, heading, depth, patch progress and damage severity affect the plume. The game keeps the same particle allocation and draw count. GPU cost of the shader changes remains unmeasured.

[Compare four matched crops](evidence/core23/comparison.jpg) from 1280×720 Chromium. The left column shows 0.22 and the right shows 0.23. The default encounter switches back to External from Chart at every stop. Both scripts reached the same [times and ship conditions](evidence/core23/browser.log).

| Clock | Check | Observed in 0.23 |
|---|---|---|
| 01:15 | Breach | Pale rising spray over a scar on the hull |
| 01:33 | Crew working | Connected stream, initial cloud gone |
| 01:45 | Sealed | Residual bubbles moving clear of the boat |
| 01:53 | All clear | No stream, scar remains |

An independent reviewer preferred the intermediate sequence K over J (0.22) in unlabeled crops, describing a connected plume and gradual dispersal. They flagged the pristine hull at the end. The final pass added a persistent material scar for each affected bay in Single battle and lowered the source to the casing. Review of the final captures was internal. This was one comparison against a prior build. The scar is cosmetic, does not deform the mesh and can appear on both sides. No claim of genre parity or Mac performance.

Reproduce with `BASELINE=../Abyss-0.22.0.html node tools/breach.js` and `node tools/breach.js` after building offline. The script verifies clock stops, all clear and browser errors. Pixel judgments are manual. Run `node tools/leaks.js` for a loaded patrol and `node tools/crew.js` for a patch interrupted by traffic.

## 0.24 · Two leaks and one crew

In the [previous folded view](evidence/core24/damage-before.png), the compartment selector was unreachable until orders reopened. An initial [plan](evidence/core24/diagram.png) exposed all options. An independent reviewer found it faster to locate faults in the plan but preferred the spatial and crew context of the [cutaway](evidence/core24/damage-orders.png). The review identified a missing link between [room focus](evidence/core24/damage-room.png) and its work orders. The final version highlights both. One early browser pass caught a hidden duplicate station button and another caught the canvas blocking assignment controls. Both were corrected.

[Playback log](evidence/core24/play.log) from offline Chromium, 1280×720, default seed, no intervention until 02:39. Pressing D held the clock, clicking Helm focused it, dragging turned the view and an explicit Trim order consumed one kit. At 03:39 [Helm alone remained damaged](evidence/core24/damage-finished.png) and boat water was rising from zero. Live inspection advanced to 03:41, paused, then allowed pump assignment. Node comparisons matched all five sixty-second forecasts without further incidents. Per-tick aggregate comparisons matched the legacy clock across idle, pump, patch and repair. Scripted results cannot establish human comprehension.

## 0.25 · Crew readiness and cinematic watch

The 0.21 camera could show a contact and an event about a different ship. A dedicated desk now distinguishes the roster selection from the actual subject. C opens the desk, and one explicit crew order can respond to the next breach even while the player is looking elsewhere. The previous [folded view](evidence/core21/watch21-away.png) is still available. The desk uses the same public event times, with an additional Sable cut for an incoming casualty. It cannot show a continuous physical object in transit.

**Acceptance checks.** Run `node tools/station.js` for manual takeover, one automatic response, switching views and restart. Run `node tools/cinematic.js` to follow a public event while changing the roster selection. The [director log](evidence/core25/director.log) records the sequence and subject. The [station](evidence/core25/station-start.png) and [breach](evidence/core25/station-breach.png) captures use 1280×720. Initial review found controls covering a pause notice, stale statements about completed work and an ambiguous camera subject. The revised layout lifts the notice and separates current work from standing orders. The late layout pass also tightened the bottom report to fit at 720p.

**Balance.** Run `node tools/crew-station-bench.mjs` and repeat with `1 128`. In [1987–2114](evidence/core25/crew.log), mean distance gained toward the initial return circle in the first minute after the breach was 375 m for no assignment, 194 m for pumps and 308 m for a patch. Water was 10%, 0% and 0% respectively at that moment. The first two spent no kit, the patch spent one. Every unattended run foundered at 243 seconds without a response and 327 seconds with either automatic order. [Seeds 1–128](evidence/core25/other.log) repeated the same survival times. These are scripted crew comparisons, not evidence of winning play or human preference.

**Timing and audio.** The first software-rendered cutaway cycle test lost 3.558 seconds over 33.558 wall seconds. The live clock was dropping long frames and discarding time at pause. The correction settles outstanding time before a pause, crew order or close. [Repeat measurements](evidence/core25/cycles.log) include frame stalls and the displayed whole-second clock. Reproduce with `node tools/cutaway-cycle.js`. The [audio check](evidence/core25/sound.log) uses `node tools/crew-audio-check.js` with real production audio code in offline Chromium at 48 kHz. It measures attenuation, decay and silence. No listening panel or M2 hardware test took place.

**Reserving the crew.** The [matched crossover](evidence/core25/reserve.log) uses 256 seeds, with equal work time and kit expenditure in each pair. Run `node tools/reserve-crew.mjs`. Forty-two boats reached the circle only with the patch first and 16 only with pumps first. All 512 scripted runs still foundered at 327 seconds. Arrival alone is not mission success. A first entry on the terminal tick was excluded for both runs of seed 5072.

The [six camera frames](evidence/core25/sequence.jpg) and live timing retest came from the build immediately before the final short-screen CSS spacing adjustment. Three visits advanced 24 displayed seconds over 24.563 wall seconds, within the 1.5 s test bound, with zero movement during pauses. The final CSS build passed [station checks](evidence/core25/station.log) including a new no-scroll assertion at 1280×720 and [standalone startup](evidence/core25/offline.log).

## 0.26 · support crew in Single battle

The three-room cutaway left no second decision during a long repair. Considered shrinking all six rooms into one row or showing two decks with a common camera. Chose two decks. At 1280×720 and 02:39, compare [prior](evidence/core24/damage-orders.png), [main](evidence/core26/damage-orders.png) and [support](evidence/core26/support-warning.png). Main retains all four choices, 42% in Helm and 14% boat water. Support warns that Quarters will suspend in 11 seconds with 5 seconds of work left. No panel scroll in the desktop test.

The independent UI review flagged dry rooms displaying local water, conflicting crew status and unclear assignments. Labels now identify linked rooms, distinguish the main crew and highlight assignments in amber. A separate browser tester exercised picking, pause, Quarters completion at 01:30, simultaneous wet rooms and replay. The renderer owner separately exercised the live plan fallback with WebGL unavailable, initialization failure and context loss. Crew figures remain static. These checks do not establish blinded visual preference or Mac performance.

The first repair warning ignored scheduled drainage. In the new regression at 04:06 Stores has two seconds remaining. Pausing it loses the boat on the final repair tick. Leaving it assigned ends the minute afloat with 290/600 water. This pair checks both the warning and the live outcome.

### Outcomes

[Matched](evidence/core26/matched.txt) and [holdout](evidence/core26/holdout.txt) each use 128 seeds, four pump schedules and four support decisions at 159 seconds. With no pumping all boats foundered at 243 seconds. With continuous pumping, no support and Workshop lasted 317 seconds, Quarters 324 and Stores 327. With pumps stopped after 60 seconds the times were 243, 243, 292 and 296. All 4,096 runs lost. The Workshop kit remained unused. Scripted timing explains the identical survival times within each arm.

A separate exploratory [survival test](evidence/core26/survival.txt) and [second set](evidence/core26/survival-holdout.txt) compare seven fixed movement and crew policies across the same seeds. The delayed pump case was chosen after trying several timings. Only Stores kept all 256 boats afloat to the deadline in this case. A patch followed by a repair could do so without support. Zero of 7,168 runs completed the mission. These policies never meet the separate sector prerequisite. Time inside the circle is a geometric measurement only. The next balance test should measure whether people understand the trade between a kit and immediate relief.

## 0.27 · explaining a loss

An independent 0.26 desktop run [paused at 03:31](evidence/core27/hud-before.png) showing 40% water. The [result at 04:03](evidence/core27/ending-before.png) said Sable foundered and omitted the intervening incident. A longer static verdict would still make it difficult to connect the readings. We tested a selectable record against the same encounter instead.

- At 1280×720 the [new helm](evidence/core27/hud.png) warns of immediate risk at 03:31. The [ending](evidence/core27/ending.png) identifies 55% water at 04:02 and the final Helm breach at 04:03. The [preceding event](evidence/core27/previous.png) returns to 02:39. Keyboard steps to 02:38, 02:39 and 04:03 retained the verdict. Replay reset the clock and water. [Browser log](evidence/core27/debrief.log).
- The reviewer found conflicting open and locked labels, a misleading time reference when scrubbing, and a clipped priority control. The route strip now separates access from hold eligibility, the sentence uses absolute times and the 720p chart places crew orders before the diagram. The browser test checks lower bounds of both the selector and diagram. A separate simulation review found that changing route incorrectly credited an earlier hold to the final passage. A regression now tests both routes.
- The second Chromium path at 1440×900 used crew work and movement, reaching [05:30 afloat](evidence/core27/timeout.png). Both kits had been spent. The objective stayed incomplete and the passage clock never started. The first review omitted the completed patch and repair. The retest checks both in the scrollable time record. [Timeout log](evidence/core27/timeout.log).

These two browser runs are losses. They test communication and navigation of a recorded outcome. They establish neither improved win rates nor preference over a commercial title. The checks used Linux Chromium and provide no M2 performance evidence.

Run `node tools/deadline-check.mjs` for the [eight synthetic fixtures](evidence/core27/fixtures.log). These set the objective flag and positions directly to test exact boundaries. Completion at 05:29 and 05:30 passed, as did an 11-second timeout, closure, exit, final flood, passage change and incomplete objective. These are logic tests with a simulated document, separate from the browser sessions.

## 0.28 · exterior readability

The [old broadside](evidence/core28/before.png) had repetitive vertical rust and a nearly invisible stern. The existing [Sea Power visual study](SEA_VISUALS.md) suggested testing broad hull highlights and localized wear. We kept the original camera, timing and scale to isolate changes to shading and geometry. The [first pass](evidence/core28/first.png) improved the silhouette but made the Norwegian Sea look tropical. We softened the light and cooled the water in the [revised broadside](evidence/core28/beam.png).

Two independent agents reviewed anonymized, reordered pairs from the same 1280×720 opening. The first chose the revision for both broadside and gameplay, criticizing the turquoise rays. A fresh reviewer chose the cooler revision over 0.27 in both views, but flagged the bright orders panel. These were internal, blinded version comparisons. They provide no head-to-head genre win or human preference evidence.

Compare [original HUD](evidence/core28/hud-before.png), [paper on the new water](evidence/core28/hud-paper.png) and [final HUD](evidence/core28/exterior.png). The darker orders panel fit at launch but [clipped at 01:15](evidence/core28/clipped.png), with 442 px of content in 396 px. After reducing margins and removing a redundant label on short screens, the [same incident](evidence/core28/incident.png) used 387 px with no scrolling. The [browser test](evidence/core28/incident.log) checked the alert, opened damage control and returned at the same time. Opening and native photo captures repeated byte-for-byte after the incident-only CSS fix. The [damage sequence](evidence/core28/flooding.jpg) covers breach through patch completion. The [photo regression](evidence/core28/photo.log) verified pause, orbit, export and resume. See PERFORMANCE.md for timing and remaining hardware risks.

## 0.29 · motion cost and camera regressions

An isolated shader experiment traded ripple octaves for speed. Separate sampling of the distant background produced the larger measured improvement. We tested [native](evidence/core29/native.png), [half](evidence/core29/moving.png) and [third](evidence/core29/third.png) width and height with a fixed camera. An early comparison included a spurious plume in two samples because the synthetic input omitted an event timestamp. We corrected the fixture and made the renderer ignore absent timestamps. A fresh blinded reviewer preferred native ripple detail, followed by half then third. Hull edges, particles and light shafts appeared similar. This was a comparison of internal renders only.

The half-size pass shipped for movement. A third of each dimension made detail loss more visible. The [nine checks](evidence/core29/metrics.json) against 31455f1 measured a peak mean absolute RGB difference of 0.44025/255. At most 0.0392% of pixels changed by more than eight in any channel. The near-surface, shallow, paused, forced and native override frames were byte-identical. The actual opening and exported PNG also matched the prior release. See PERFORMANCE.md for the speed trade and README.md for reproduction.

The [baseline seek](evidence/core29/seek-before.log) lost the 690 ms accumulated before starting and immediately canceling an event run. After an additional 450 ms the clock still showed zero. The [retest](evidence/core29/seek-after.log) reached one second and confirmed preference persistence. In the economy resize regression, going from 1280×720 to 1920×1080 kept the buffer at 480×270. The original did not reframe. The replacement redraws once, matches a fresh renderer pixel for pixel and skips repeated unchanged draws. A separate 60 Hz synthetic trajectory test limits the vertical step to 0.07 m at normal speed.

## 0.30 · Can the player leave mid-incident?

0.29 lost the live encounter on reload. Compared serializing the entire simulation with replaying a bounded input sequence. Chose replay so the debrief retains pre-save history and the loader can reconstruct trusted game objects. Acceptance required the same crew assignment, elapsed time, remaining supplies and water state on both sides of a completed job.

- 183 Node tests passed. The independent replay suite covered 26 seeds and a watch order at the exact incident tick. Negative cases included malformed inputs, unrecorded changes, stale replacement and storage failures. The first quota test exposed a duplicated backup after a failed primary write. Added rollback and checked both slots.
- Chromium at 1280×720 on Linux, offline HTML served by Playwright on an isolated local origin. The fresh title matched 0.29 byte for byte. The saved title gained one row. Independent review flagged the restart wording and invisible default Cancel focus. Corrected both. The keyboard test now checks the outline, byte-for-byte cancellation and paused resume after Save and leave.
- The independent browser run recovered Quarters assigned at 01:15 and completed at 01:30 with 45 seconds of support time left. Deliberate primary corruption restored 01:15. Also ran the existing patrol recovery script with the same local HTML routing. See [captures and logs](evidence/core30/).
- Direct file URLs were blocked in this Chromium environment. No conclusion about file storage across browser restarts, Mac performance, extended play or competitive rankings.

## 0.31 · Which crew is working?

At 01:17 in 0.30 the main crew decision and support timer lacked a clear distinction. Assigning Quarters removed the Damage shortcut label. Considered expanding the existing patch row, but it disappears as the decision window ends. Put both crews in the permanent station bar after the first breach instead. This costs the weather label at widths up to 1650px and reduces space for text.

- Built the standalone game and passed 186 Node tests. Held jobs kept both timers fixed. Completed jobs showed Done for six ticks. An early build said complete instead of the expected Done. The final copy labels Support throughout the task.
- In Chromium the new desktop flow opened Support directly at 01:15, assigned Quarters, reopened via Shift+D, switched twice with D and advanced to completion at 01:30. No header collision, overflow or page error at 1280×720 or 1366×768. The allowance went from 60 to 45 seconds.
- Independent live play with orders open and folded showed both crews in chart and exterior views. A blinded reviewer preferred the new view at matched 01:17 for job clarity and persistent damage access, while favoring the old layout for lower density. One internal comparison provides no evidence of a competitive win against another game. [Header comparison](evidence/core31/headers.png) monitors the same live second in both builds.

## 0.32 · Keeping the damaged hull in view

At 01:15 the chart in 0.31 showed only 38% of the diagram at 1280×720 default scale. At 120% it disappeared completely. Reordering the existing scroll contents could still push the diagram out of view. Reserved a separate footer for the same diagram and priority selector. [Comparison at 120%](evidence/core32/comparison.jpg) shows 0.31 above 0.32.

- Chromium geometry at 1280×720, 1366×768 and 1920×1080, each at 90%, 100%, 110% and 120%. The full diagram fit in 7/12 baseline cases and 12/12 after. No measured crew, watch, helm or header overflow in the final sweep. Before the second pass the scaled cruise control extended four pixels below the viewport and two header buttons wrapped.
- A separate tester found the 120% exterior chart transfer still clipped the hull. Widened the exterior panel with interface size. Added a bounds check and reran both scales at 1280×720. Clicking the diagram opened Main deck. Scrolling orders by 177 and 246 pixels respectively, folding and changing views kept its chart position.
- The 03:31 priority check, 04:03 loss, debrief navigation and replay passed on the chart fix before the final exterior width change. 186 Node tests passed. No Mac hardware test.
- A blinded internal reviewer preferred the revised sidebar for clarity at 120%. Costs include less horizontal chart space, additional scrolling to read reports and inconsistent leak wording. No external competitive comparison this round.

## 0.33 · Does the air leave the damaged plating?

The previous large rings started at the top of the hull. Changes in damage also resized earlier bubbles. Compared retinting those particles with a change to origin, motion and intensity history. Chose history because color alone could not preserve an existing trail through patching. [Broadside comparison](evidence/core33/comparison.jpg) at 01:33 shows the previous build above the new one.

- 189 Node tests passed, including interrupted and resumed emission, overlapping work, gaps, reset and replay equality. Production and offline builds passed.
- Linux Chromium at 1280×720. Matched one breach at 01:33 and two at 03:07. Restarted, assigned a patch at 01:15 and captured its seal at 01:45. Live exterior showed All clear at 01:55. The prior pose fix kept the root at the same scar on a 01:33 reload. The background water differs between captures. See [reload comparison](evidence/core33/resume.jpg).
- Two independent reviewers saw anonymized pairs of one- and two-breach views. Both preferred West (0.33) for placement and dispersion. East (0.32) had stronger individual bubble visibility. One reviewer called out glitter over the sail. These were paused internal comparisons, with no competitor footage or timing scores.
- Final fallback for vessels without a fractional clock defaults to zero. The older patrol reload and crew test passed through 03:49. Single battle supplies its own fraction. See PERFORMANCE.md for the peak vertex increase.

## 0.34 · Can the crew be trusted by ear?

0.33 had a short spray at breach onset and a pump loop. A repair in worsening water could trigger the recovery chime. Compared looping the initial burst with continuous compartment gains driven by actual damage. The latter makes a partial repair audible without repeating the alarm. Five of the first seven new cue checks failed against 0.33. The first fix still played the success cue on a loss exactly at the repair deadline. Added a loss guard and a regression test.

- 197 Node checks passed, including eight cue transitions. Both builds succeeded. Browser tests exercised the offline file, time compression to 01:15, pause, mute, resume, manual save and reload. At 01:19 live RMS was 0.0642 versus 0.0112 paused. Mute read zero and playback resumed after reload. The previous build also paused and muted correctly.
- Matched seeded Chromium stereo renders at 48 kHz compared dry ambience and the same ambience with damage. Isolated Drive had 3.25 times the level on the left. Trim favored the right by the same factor. Helm was centered. Near the end of a patch the isolated Helm RMS fell from 0.0253 to 0.0111. After a seal, residual RMS was below 0.00004. No clipping in sampled windows.
- [Measurements](evidence/core34/) cover the signal and event timing. They cannot establish perceived realism, alert recognition or a competitive audio win. The WAV demonstration uses a scripted state sequence.

## 0.35 · Departure choices and damage control

The prior build lost all 128 unattended openings at 04:03. An independent reviewer used the supplied [Silent Hunter IV](SH4_REVIEW.md) and [Cold Waters](COLD_REVIEW.md) reviews to flag shallow delegation and limited replay variety. The current helm still lacks editable waypoints. Reference notes on [Sea Power](SEA_VISUALS.md) informed a local visual hierarchy comparison. No direct competitive gameplay result.

- Run `npm test`, `npm run build` and `npm run offline`. The integrated suite passed 204 tests. The [paired titles](evidence/core35/titles.jpg) show 0.34 above 0.35 at the same 1280×720 source viewport. Enter retains the original launch. The extra choice sits on the same line.
- Run `node tools/planner35.mjs`. Test 100% and 120% scale, both numeric boundaries, bad input, [Gale 92](evidence/core35/outer.png), Outer reach with Extra stores, reload, restart and [classic timing](evidence/core35/replace.png). A first-look reviewer understood the selected settings but saw no reason to choose North. We added radii and comparable travel times. North gives more room to hold. Neither route is guaranteed accessible. A separate agent reported 132 older saves across 66 seeds and both route states re-encoded identically.
- Run `node tools/replay35.mjs` to play Calm 97 with Extra hands through a loss, replay and restart. First breach at 01:37 each time with 90 seconds and one kit. A reviewer caught washed-out text on hover. The selected choice now stays dark.
- Run `node tools/support.js` and `node tools/leaks.js`. A reviewer found Workshop marked Open despite a 15-second deficit. The [support deck](evidence/core35/support.jpg) now distinguishes a leak from job availability. An independent browser check of [the clipped duplicate](evidence/core35/chart.jpg) found the benefit still visible in the crew prompt. After deferring it, the separate line returned with 39 px clearance. Run `node tools/save-leave.mjs` and `node tools/standalone.js` for replacement, keyboard focus and offline boot.
- Run `node tools/watch35.mjs` for [the full table](evidence/core35/crew.txt). Seeds 1–256 × two passages × three details × six policies produced 9,216 runs and 49 distinct incident sequences. Per passage, immediate repairs with Extra hands kept 112 of 256 afloat at 05:30. Workshop first with follow-on jobs kept 256 afloat and completed three jobs. Immediate repairs alone kept all 256 afloat with Standard or Extra stores. Extra stores still limits total water most effectively under several policies. No idle or support-only run survived. The scripts measure damage management only. No mission wins, no evidence of voluntary replay and no route balance conclusion.

A fresh reviewer saw only the matched support frames and preferred the bottom frame for locating the leak and identifying available work. They could not tell whether Drain wettest would affect Helm at 0% water. This is a local two-frame readability comparison with one agent. It provides no competitive ranking.

## 0.36 · Chart route and interrupted orders

Run `npm test`, `npm run build`, then `npm run offline`. The Node suite passed 210 tests. Run the following from the repository root against that offline build.

- `node tools/waypoint36.mjs` compares [the opening chart](evidence/core36/chart.jpg) with the recorded 0.35 build at 1280×720 and 00:00. The new controls occupy the lower left. The old Gale caption implied an outer return even when North was selected. It now shows weather alone. The script plots W1, saves, reloads, cancels a move, replaces W1, orders Direct and checks manual steering. A [tight turn](evidence/core36/wide.png) warns of passing 66 m from W1. Another mark reaches [handoff at 00:50](evidence/core36/handoff.png). Next event pauses there with helm assistance retained.
- `node tools/crew-accept36.mjs` repeats the independent tester’s encounter 97 interruption. At 01:37 the first build labeled 01:13 remaining and 02:50 clock time as ETA for the same passage. Retest requires 02:50 in both places after panning, cancelling a move, switching views and assigning Quarters. The [chart](evidence/core36/support-chart.png) flags transit until 03:17. [External](evidence/core36/support-external.png) keeps W1 visible. A fresh agent viewing the chart without the code or briefing identified the time and closure, but found the neighboring “Route open” ambiguous. The alternate now names the open passage and the W1 route has a gold rule. Labels still cluster around the projected turn. This was one agent interpretation, with no human preference trial.
- `node tools/routes36.mjs` measures first entry into each return circle across 128 seeds × two passages × four marks per condition. [Raw observations](evidence/core36/routes.json) include a control with incidents delayed beyond timeout. All 1,024 control entries matched exactly. With normal incidents and no following player orders, 293 entered on the projected second, 152 entered at a different time, 579 failed to enter before the run ended. These are opening projections, independent of mission progress, passage clearance or victory. All 256 tight turns per condition passed wide. The helm hands off at closest approach to avoid looping.
- `node tools/standalone.js`, `node tools/weather.js` and `node tools/checkpoint30.mjs` cover offline boot, historical weather and crew saves. The checkpoint script initially failed because the 0.35 room status gained “leaking”. The assertion now requires both the leak and the completed job.

## 0.37 · Chart legibility

A fixed 30 px hit region let clicks on name endings steer Sable. Measured widths and leader lines preserve the positions of chart symbols. The [matched comparison](evidence/core37/comparison.jpg) shows 0.36 then 0.37 at 1280×720. A reviewer seeing a reversed anonymous pair preferred the new placement but confused the two rings, so W1 became a diamond.

Run npm test (213 passing), npm run build and npm run offline. Then run the following checks.

- node tools/labels37.mjs tested 45 positions across five names and three zooms. Accidental heading changes fell from 13 to zero.
- node tools/crowd37.mjs recorded zero overlapping text pairs or marker intersections in 336 canvas frames versus 268 and 205 before. All 2,016 vessel labels remained. Leaders, UI overlays, ring boundaries and individual glyph shapes are outside this test.
- node tools/motion37.mjs showed W1 in all 257 active frames versus 218 before. The first pass introduced a 203 px jump. The final maximum was 16 px across the two fixtures. These samples measure game seconds, not render speed.
- node tools/crew-accept36.mjs and node tools/waypoint36.mjs passed. Raw paired JSON is in docs/evidence/core37. Use BASELINE=1 for the earlier builds with the click and crowd scripts and ROOT for motion.

## 0.38 · Offshore and Echo

Across 256 opening seeds the median distance to the closest vessel excluding Transit rose from 875 m to 3,301 m. Including Transit it rose to 1,790 m. Median minimum pair separation rose from 444 m to 1,741 m. Hull sizes stayed fixed. See [opening measurements](evidence/core38/spacing.txt) and [336 chart frames](evidence/core38/crowd.json) with zero measured label collisions. The full passage run in development cleared at 03:30 after pumping and renewed flooding. This predates the final Echo changes.

Run npm test, npm run build and npm run offline. From the root, use the following commands for the evidence checks.

```sh
node tools/scale38.mjs
node tools/crowd37.mjs
node tools/wake38.mjs
node tools/reward38.mjs
MISS=1 OUT=results/miss38 node tools/reward38.mjs
node tools/standalone.js
```

221 tests passed including the 24 card and input combinations, four distance tiers and deterministic replay. The browser test initially mistook a successful button caption for the next prompt. It now waits for the active state. In the 1280 × 720 browser run on seed 1987, three F inputs at 00:02, 00:09 and 00:13 produced full lock at 00:18 with two kits remaining. [Second pulse](evidence/core38/middle.png) and [result](evidence/core38/end.png). See [model reviews](MODEL_REVIEW.md) for the lighting changes.

The no-input comparison left Petrel underway without an impact or kit change. An additional HUD reviewer found the result hard to follow when it moved from top center to the lower left and misread the repair count. The final HUD holds the outcome above the scene for five simulation seconds. The [miss](evidence/core38/miss.png) and full lock checks verify both readouts and confirm two kits on the damage sheet. Resuming a saved scene restored the paused chart at 00:03 and the External panel on the same second before this final message change.

## 0.39 · Crew assignment readability

A second deck could hide the first assignment. Added projected job labels, remaining work and both orders in the main forecast. Suspension now names the flooded compartment and its restart threshold. Compared two main and two support views at 01:37 paused, seed 97, Extra hands, 1280 × 720. The independent reviewer saw shuffled labels M/N and P/Q and preferred M and Q, both revised, citing simultaneous orders and Quarters assignment clarity. Static crew figures alone still do not communicate work. See evidence/core39. Run node tools/crew39.mjs and node tools/support.js. Both passed, along with 222 tests. No geometry changes.

## 0.40 · Open ocean

Independent specialists traced close spacing to short routes and camera framing. We retained Coastal drill and tested a second layout in metres. The initial blind comparison preferred the new chart, but the earlier, closer camera for immersion. The final orbit splits the difference. Quiet contours, inset ruler, explicit Length label, compact dry orders and less distant hull framing earned the reviewer's preference on both views in an unblinded follow-up. The older close view still shows more hull detail. See evidence/core40 for the 1280 × 720 sequence.

- npm test passed 226 checks. The standalone offline flow, 100% and 120% planner and scale40 captured opening, late hold conflict and restored checkpoint. The older title navigation test initially failed after the new primary menu action. Keyboard navigation and its assertion now include both layouts.
- node tools/eta40.mjs compares 512 uninterrupted passage runs. Incidents are suppressed for this navigation measurement. All 512 ETA errors were zero. Of the 256 northern arrivals, 95 overlapped traffic and 17 more were interrupted during the hold. Seed 8 revealed that checking only the arrival instant missed a closure one tick before completion. Both warnings now match actual occupancy. Outer reach had zero interruptions.
- OCEAN=1 node tools/crowd37.mjs covered 336 chart frames. Long labels initially displaced five names. Compact views now keep distances in the roster. 2016/2016 names, zero measured clipping or overlaps. This does not assess every zoom or legibility.
- node tools/passage40.mjs completed the 1987 open ocean seed in the packaged game with 32× chart travel, a pause at 06:15, a second at 06:45, and 12 seconds inside North passage at 16:20. No direct external competitive evaluation or Mac verification.

## 0.41 · Convoy watch and passage timing

Run from the repository root after npm ci, npm run build and npm run offline.

- CONVOY_SEEDS=256 npm test passed 234 tests. The standalone Chromium check ran offline. The 32× passage40 run reached the [debrief](evidence/core41/result.png) with the hold complete.
- groupplay41 exercised live and paused camera changes. jobs41 inspected the grouped [incident](evidence/core41/chart.png) near 03:20 in encounter 1987, then selected Bergen from the [zoomed chart](evidence/core41/zoom.png). The initial review found inspection left 32× armed. Selecting a grouped incident now pauses at 1×. The [watch panel](evidence/core41/jobs.png) describes how Puffin matches pace in its own lane.
- OCEAN=1 node tools/crowd37.mjs covered [336 frames](evidence/core41/labels.json). A fallback placement recovered a missing group label. All 336 groups and 2,016 mission names were accounted for. coast41 verified overview clicks during plotting, including the hidden waypoint hint and unchanged heading.
- horizon41 repeated the 1920 × 1080 Bergen shot after the reviewer spotted Kelda beyond the water grid. Compare the same 520 × 270 crop at (0,250) [before](evidence/core41/horizon-before.png) and [after](evidence/core41/horizon-after.png). The reviewer confirmed the silhouette disappeared.
- node tools/routes41.mjs ran seeds 1–256 on both routes and maps with guided helm, Standard crew and one automatic patch. Earlier closures hidden by later ones fell from 114 to zero. Coastal seed 19 lost on both routes with these orders. [Crossing audit](evidence/core41/crossing41.md) separately covers return timing.
- node tools/checkpoint41.mjs verified [99 restores](evidence/core41/checkpoints.txt) over 33 seeds. With git history available, node tools/coastal41.mjs verified [504 older checkpoints](evidence/core41/coastal41.json) and 40-second continuations. These scripted tests do not establish long-session stability.

## 0.42 · Open ocean

The release suite ran 240 Node tests. For Chromium checks run npm run build and npm run offline first. These are scripted desktop runs using the packaged game. They do not establish human preference.

- node tools/incident42.mjs stopped at [02:12](evidence/core42/incident.png) at 1× and inspected Bergen while paused. node tools/skip42.mjs persisted the opt-out across reload, stopped at 06:15 and retained [both reports](evidence/core42/watch-log.png).
- node tools/debrief42.mjs reached the loss at 14:15 and revisited [02:12](evidence/core42/trouble.png) and 05:33 from the last frame by keyboard. The active row kept focus. A separate unit test covers simultaneous damage and recovery at 06:55 on seed 55.
- node tools/live42.mjs checked the roster at 1280 × 720 and 1920 × 1080 [before and after damage](evidence/core42/live.txt). At 06:15 Bergen was regrouping and Sable was flooding. No overflow in the sampled rows.
- node tools/shift42.mjs checked the planner, save, reload and retry for 197. The reading of 8.66 km to North and 7.83 km to Outer uses circle centers. The buttons estimate time to the edges. The [legacy audit](SAVES.md) exercises old and current save formats.
- node tools/eta40.mjs matched 512 arrival forecasts without incidents. North had 51 blocked entries and seven additional interruptions during the hold. OCEAN=1 node tools/crowd37.mjs found all 336 group labels and 2,016 vessel names with zero measured intersections in [336 frames](evidence/core42/labels.json). The test excludes nautical chart furniture and does not establish readability.
- OUT=results/passage42 node tools/passage40.mjs reached the [successful debrief](evidence/core42/result.png) at 16:20 with both civilian reports and the twelve-second hold recorded.

## 0.43 · Wake persistence

- CONVOY_SEEDS=256 npm test passed 251 tests. This includes independent surface integration, steering through a quarter turn, interpolation, full stops, a 40-second fade and comparisons against recorded stern positions at 02:12, 02:32 and 03:20. The [older journal audit](evidence/core43/legacy43.json) and [99 checkpoint cases](evidence/core43/check43.txt) used tools/ocean-legacy42.mjs and tools/checkpoint41.mjs.
- Run node tools/surface43.mjs with BUILD and OUT to capture both builds. The [review](evidence/core43/blind.md) preceded a small change in wave frequency precision. The first two decimal places had produced an exact loop in roughly ten minutes. Final values approximate the deep-water dispersion relation to three decimals.
- Run python3 tools/spectrum43.py in a checkout with NumPy and history through 462eabe. In the [analytical comparison](evidence/core43/spectrum.txt), 5.487% of sampled direction and distance pairs had surface height correlation above 0.8 in 0.42 versus 0.143% in 0.43. The exact coefficient period exceeds the passage duration. The height correlation at a fixed position still reaches 0.943 near 111 seconds.
- Run node tools/contact43.mjs for both builds with separate OUT folders, then python3 tools/contact43.py results/contact42 results/contact43. The [three samples](evidence/core43/contact.json) cover only 00:00, 00:01 and 00:02 at 9 knots. The crest shape differs. Both hull wash and swell changed.
- Run node tools/wake43.mjs and follow the archive commands in tools/cost43.mjs for CPU checks. Measurements used Node 24.22.3 and the candidate wave table before final rounding. The saved input journal remained 94 bytes and all 123 restored samples matched.
- All three time-zero captures matched the final package byte for byte. The offline standalone test ran with zero network requests and no script errors. tools/incident42.mjs stopped at 02:12 and kept the clock paused on Bergen. tools/stern43.mjs recorded the same ship at [departure](evidence/core43/Bergen-0000.png), [02:12](evidence/core43/Bergen-0212.png), [under way](evidence/core43/running.png) and [02:32](evidence/core43/Bergen-0232.png). The corresponding overhead readings were 9.0, 8.5 and 4.9 kn.

## 0.44 · Shipyard review

- Rebuild with npm run build followed by npm run offline. Use BUILD and OUT with node tools/fleet44.mjs to capture seven views for each release at 1280 × 720. All views start at 00:00. The tug uses the nearest orbit. A reviewer scored [matched anonymous pairs](evidence/core44/blind.md), and a second critic inspected the candidate with the reference studies. The first candidate showed an overly dark rectangular shell grid and paint on custom hatch and bridge surfaces. Corrections preceded the paired review.
- Run python3 tools/paint44.py results/fleet43 results/fleet44b with NumPy and Pillow. The [sampled variation](evidence/core44/paint.json) in 8-bit luma increased on Fjord’s side and Bergen’s hatch covers. Across Fjord's cargo bays the mean absolute horizontal change increased from 1.08 to 3.29, but the 90th to 10th percentile spread dropped from 51.19 to 39.51. The regions include seams, rain, lighting and aliasing. These are internal diagnostics.
- Run node --test group-models.test.js to check geometry. Fjord has 12,862 triangles, Bergen 11,052 and Puffin 9,324. All three have a single opaque mesh and no zero-area triangles. See the instructions in tools/cost44.mjs for a paired Node construction benchmark against 01a6734. The [initial measurement](evidence/core44/unindexed.json) and [optimized measurement](evidence/core44/cost.json) used separate runs.
- The 0.44 candidate passed tools/groupplay41.mjs, switching among all three ships at departure and back to Sable [during play](evidence/core44/states.json). The tools/live42.mjs check covered the [watch panel](evidence/core44/watch.png) at 1280 × 720 and 1920 × 1080 before and after damage. Under concurrent load, five frame gaps per ship on Fjord and Bergen at 1280 × 720 under SwiftShader ranged from 2.53 to 4.80 seconds. This environment was unsuitable for judging smooth motion. No target device was available.
- The historical shader header was shared without changing its text. Four regional tests passed. One viewer sample from each era showed a visible change under Severe damage and recovered the intact image in the inspected region after reset.
- The optimized build passed 259 Node tests and the offline standalone check with zero external requests. All seven 1280 × 720 fleet44 PNGs were byte-identical to the reviewed B set after indexing.

## 0.45 · Display options

After the offline build, run tools/quality45.mjs with Node. [Browser log](evidence/core45/settings.txt) covers all four preference reloads, live play, manual pause, resumption, photo export and leaving photo mode. In tools/surface43.mjs both time-zero Fjord photos were byte-identical to core44/B. The standalone check reported zero external requests. Clock cancellation advanced 00:00 to 00:01 and the convoy stop selected Bergen at 02:12. See PERFORMANCE.md for live frame intervals.

## 0.46 · Hull scale and incident timing

Use the offline HTML with Node and the scripts below. Each test runs Chromium at 1280 × 720. Set BUILD to the HTML path and OUT to a separate folder for each run. Seed 1987, Open ocean.

- **tools/hull-scale46.mjs** checks visible chart labels and the 80 × 80 pixel center. In [0.45](evidence/core46/previous.png) with BASELINE=1, watching Bergen then selecting Hull scale showed Sable. [0.46](evidence/core46/hull-scale.png) centered Bergen with 1,854 matching pixels and a 148 m length label. [Follow Sable](evidence/core46/follow-sable.png) matched the 0.45 Follow Sable screenshot byte for byte. The chart pointer test checks centering again after 200 simulation seconds.
- **tools/damage-rate46.mjs** drives the chart with a controlled browser clock. In 0.45 the 06:15 pause left manual compression at 32×. In 0.46 the [incident](evidence/core46/breach.png) opened at 1× with 18 seconds, stayed frozen for one second and showed [17 seconds](evidence/core46/resumed.png) after resuming. [State log](evidence/core46/decision.txt).
- **tools/live-water46.mjs** requests live screenshots after eight moving callbacks. [Economy](evidence/core46/Fjord-economy.png) and [Adaptive](evidence/core46/Fjord-adaptive.png) both reached 480 × 192. The clocks differed by three seconds. These document rendering artifacts and cannot rank the presets. **tools/quality45.mjs**, **tools/clock29.mjs** and **tools/standalone.js** passed on this build.
- **tools/passage40.mjs** reached [debrief](evidence/core46/result.png) at 16:20 with the twelve-second hold complete. The script explicitly returned to 32× after assigning the patch. The crew finished at 06:45. See the [event log](evidence/core46/passage.txt). All 279 automated tests passed.

## 0.47 · Leak and pump cycle

After building offline, run `CHECK=1 node tools/water47.mjs`, `node tools/support47.mjs`, `node tools/layout32.mjs` and `node tools/crew.js`. For the comparison use BUILD pointing to 0.46, a separate OUT directory and omit CHECK for water47. The Open ocean clock is controlled in Chromium. The Coastal drill crew run uses real time.

- The [0.46](evidence/core47/previous/manifest.json) and [0.47](evidence/core47/final/manifest.json) chart captures agree on all six times and gauge levels. At 06:15 the new run skipped the offer, retained two kits and rejected the patch shortcut immediately and at 06:31. At 06:39 the pump reversed the trend at 4%. At 06:45 the level was 2% and falling. At 06:52 it held at zero with the leak open. Stopping pumps led to 1% rising at 06:59. The baseline let the offer expire.
- [Both decks](evidence/core47/decks/manifest.json) agreed on falling and holding at 1280 × 720. [Twelve chart layouts](evidence/core47/metrics.json) passed across 1280 × 720, 1366 × 768 and 1920 × 1080 at 90–120% interface size. The chart test covers one early incident. Later severe states are covered in numerical tests.
- The [patch run](evidence/core47/patch.txt) reached the 01:15 offer, locked pumps and repairs during work, sealed the leak at 01:45 and checked skipping after restart. The standalone check found no external requests or script errors. See QUALITY_SCORECARD.md for the rejected first iteration.
- The [debrief run](evidence/core47/checks.json) recorded loss at 14:15 after two breaches. Keyboard selection returned to the convoy reports and both incidents. All 292 Node tests passed, including 601 water levels, 27 damage combinations, exact percentage boundaries and replay trend history.

## 0.48 · Frame both

- With the offline build, run `node tools/pair48.mjs` for [paired chart checks](evidence/core48/paired/chart.json). At 1280 × 720 and 100% or 120% UI scale, Open ocean 1987 started at 12.76 km from Bergen. At 00:20, the [moving chart](evidence/core48/paired/tracked-120.png) reported 12.77 km. Center and Hull scale ended paired follow, and pressing Frame both again restored the Patrol label positions. The initial clock wrapped at 120% and the final check enforces one line.
- Run `node tools/inset48.mjs` for the [inset round trip](evidence/core48/paired/states.json). The first test used an invalid selector for a hidden canvas. After correction, a wheel gesture and four drag events in the inset left the full chart labels exactly where they started. Manual zoom on the full chart then disengaged tracking. The offline standalone check passed.
- Run `node tools/pair-labels48.mjs` for the [caption sweep](evidence/core48/labels.json). This checks that both names and the correct separation are drawn, using estimated text widths. The browser checks above cover actual rendering. See PERFORMANCE.md for the moving-chart regression and cache fix. All 305 Node tests passed.

## 0.49 · Following a run across views

In the earlier chart a two-second response window could pass in 62.5 ms at 32×. The [reference review](SUBGAME_REVIEW.md) favored a visible handoff to normal speed with the same score on both stations. The first pass still placed a contact name under the endpoint, hid a ship under the folded score panel and let the failed-state bracket extend outside its track. Repositioning the name, reserving a 54 px row above the folded chart and bounding the bracket by its half-width resolved these cases.

Chromium on Linux ran the offline build at 1280 × 720 using scripted player inputs and stepped time. In the Open ocean scenario each run switched from 32× to 1× at entry. The [chart](evidence/core49/chart.png) showed 18 elapsed line segments after 18 s of the 36 s scene. The [camera inset](evidence/core49/sonar.png) showed progress at 15 s. The estimate follows the timer between fixed opening symbols. The watch strip retains the result when the transient exterior banner clears.

| Script | Recorded outcome | Evidence |
|---|---|---|
| `MISS=1 node tools/subgame49.mjs` | 0/3, Miss | [Banner](evidence/core49/miss.png) · [checks](evidence/core49/miss.json) |
| `PARTIAL=1 node tools/subgame49.mjs` | 2/3, Damaged | [Banner](evidence/core49/partial.png) · [checks](evidence/core49/partial.json) |
| `node tools/subgame49.mjs` | 3/3, Objective complete | [Banner](evidence/core49/aftermath.png) · [checks](evidence/core49/full.json) |

The [audio test](evidence/core49/audio.json) checked scheduled Web Audio voices. This leaves listening quality and human response time open. The earlier candidate restored the paused challenge at 00:03 in tools/wake38.mjs. The journal tests compare a resumed run against uninterrupted play. See [graphics evidence](PERFORMANCE.md) and [independent model review](MODEL_REVIEW.md) for the parallel rendering work.

The [folded chart](evidence/core49/folded.png) reserves a separate row above the map. A [main deck](evidence/core49/held-main.png) or [support deck](evidence/core49/held-support.png) visit holds the game at 00:02, then returns to the same prompt. The [fold checks](evidence/core49/fold.json) include live clock recovery after the scene. The final CSS pass moved the clearance warning clear of the timing panel. A synthetic warning verified vertical separation in the folded chart and exterior. The three outcome captures precede this CSS-only adjustment.

## 0.50 · Pulse practice

The live panel in 0.49 could show a missed beat but offered no way to retry the same pattern independently of the encounter. The [review](SUBGAME_REVIEW.md) motivated a rehearsal clock isolated from the battle journal. The first pass obscured the timing of late taps and replayed a bell on resume. Retaining the tap position and preserving the last running phase corrected both issues. See the [scorecard](QUALITY_SCORECARD.md) for the internal comparison.

Run `npm test`, `npm run build` and `npm run offline`, then each script below separately with Chromium. Tests use 1280 × 720, a controlled browser clock and the single-file build. Node timing checks compare all 1,224 legal patterns against live timing on each whole second and separately check fractional boundaries.

| Script | Observation |
|---|---|
| `node tools/practice50.mjs` | [Nine states](evidence/core50/practice.json) cover keyboard and pointer inputs. Scored 2/3 then 3/3 at half speed. The re-encoded battle save matched the original bytes. |
| `node tools/practice-repeat50.mjs` | [Replay](evidence/core50/repeat.txt) matched both active seconds of each of three windows. The 0/3 live result remained unchanged after a 3/3 practice run. |
| `node tools/practice-focus50.mjs` | [Synthetic blur](evidence/core50/blur.png) froze the exercise until explicit resume. [Focus checks](evidence/core50/focus.json) covered held Enter and both return paths with the battle paused at 32×. |
| `node tools/practice-soak50.mjs` | [50 rounds](evidence/core50/soak.json) yielded 300 observations with 639 page elements including 35 inside practice. The chart held at 00:04 throughout and advanced to 00:08 one second after returning to 4×. |

The stress test covers attached DOM counts. It cannot establish heap stability or extended real-time performance. The focus, replay and stress checks used the release candidate before the final coaching and marker changes. Unit tests cover the post-result pace toggle and removal of the cursor on unanswered sweeps. Human learning and preference against other games remain unmeasured.

The [release screen](evidence/core50/release.png) distinguishes an attempted late press from silence. The final practice script and offline standalone checks both passed.

## 0.51 · Save contention

[Packaged browser evidence](evidence/core51/lockfinal51.txt) covers lock contention, rechecking a stale overwrite prompt, preserving both slots, remaining in the encounter on failed exit and retrying. [Earlier saves](evidence/core51/old51.txt) passed twelve source compatibility checks. [Browser migration](evidence/core51/x51.txt) repeated a 0.49 exercise on this build. [Recovery](evidence/core51/checkpoint51.txt) covers the damaged primary slot. Web Locks availability remains browser dependent. These scripted checks do not measure long sessions.

## 0.52 · Does new information change an order?

[Six independent reviews and roadmap](gap51/roadmap.md) · [Trial design, weaknesses and reproduction](gap51/trial.md)

345 Node tests passed. Chromium exercised the packaged trial at 1280×720 and 1440×900. The earlier single-column layout obscured the three decision buttons. The next layout clipped the exit when following Bergen. Bounds checks passed on all six final captures after revising layout and camera. The briefing close button passed an unscrolled pointer check at 1280×720. Remaining weaknesses include a dense briefing, the unexplained loss of ETA after a detour and ambiguous watch identity in the real-time game. The trial isolates the last two interaction problems. No new external comparison or hardware performance claim.

## 0.53 · Keep the watched ship visible

The [earlier chart](evidence/gap51/pilot/chart.png) lost the name of the watched ship when ships were grouped. We kept the existing camera state and exposed it at the group and in the framing control. The latter works even when the group is off screen. The [briefing](evidence/core53/brief.png) now distinguishes the current task from the return and moves four sets of instructions behind expandable headings.

345 Node tests passed. Run `node tools/watch53.mjs` after building offline. At 1280×720, Chromium followed [Fjord](evidence/core53/fjord.png), switched to [chart](evidence/core53/fjord-chart.png), opened [route help](evidence/core53/route-help.png) by keyboard and [returned](evidence/core53/fjord-return.png) with the same subject. The [clock remained paused](evidence/core53/watch.json). The separate `node tools/pair48.mjs` run checked controls at 100% and 120%, advanced at 4× and verified [Watching Bergen](evidence/core53/pair/patrol-120.png) after leaving paired framing. Independent review found the opening labels legible at 720p but the first task in the brief remains vague. No novice or post-objective briefing test.

Clicking a civilian on the main chart still moves the camera. An incident can change the subject selected by a grouped marker. Separating inspection from follow and previewing a detour before commitment remain open.

## 0.54 · Preview a detour before committing

The [opening walkthrough](gap51/playthrough.md) lost the direct entry estimate only after an order. An inline hover estimate would leave less room for turn and traffic warnings and repeat the forecast on mouse movement. The Open ocean review instead holds the clock at the click. It compares two forecasts from that instant. The draft uses a copy of the helm, battle object and a fresh log. Only confirmation records an input. Independent review found the original primary button favored the late option. The revision emphasizes keeping the existing course when the proposal misses the deadline or leaves too little hold time.

[Initial](evidence/core54/direct.png) · [Review](evidence/core54/preview.png) · [Cancelled](evidence/core54/cancelled.png) · [Committed](evidence/core54/confirmed.png) · [Move](evidence/core54/move.png) · [Direct](evidence/core54/remove.png) · [Restored](evidence/core54/restored.png) · [Run](evidence/core54/detour.json)

Reproduce with `npm test`, `npm run build`, `npm run offline`, `node tools/detour54.mjs`, `node tools/waypoint36.mjs` and `node tools/standalone.js`. The 1280×720 Chromium route starts paused and compares the rendered helm, clock, lane and ETA. A 15:47 entry changes to no projected entry by 22:00. Escape discards the initial proposal and a later replacement. Keep course discards a removal. Confirming Direct restores the starting readings. Node compares the proposed simulation with an independent copy receiving the same order. Coastal drill retains immediate commitment.

The projection estimates arrival under current conditions. It cannot guarantee an uninterrupted hold, predict future incidents or undo an order already committed. The modal obscures the chart during comparison. A comparison with an inline preview, unpaused novice trials and review of save/reload during extended play remain open.

## 0.55 · Keep the chart visible through review

Compare [0.54](evidence/core54/preview.png) with [0.55](evidence/core55/preview.png) on the same 1280×720 opening, pause, course and click. The review sits over the sidebar with the clock held. The gold proposed forecast and the dotted current track cover up to six minutes. The dashed legs indicate the intended path through W1. The panel can forecast first entry further ahead. The helm and passage strip retain current orders until confirmation. The full chart stays visible while its controls remain inactive.

In the first revision the sidebar exposed an apparently usable button under the review. Independent criticism led to dimming inactive controls. In the large-scale test, the original strict canvas hash check failed. A diagnostic run measured three changed channel values after Escape with no W1 text left. The test now checks that W1 was drawn and removed, with at most twelve changed channel values across the chart. This permits a few pixel differences. Exact pixel equivalence remains unproven.

Run `npm test`, `npm run build`, `npm run offline`, `node tools/detour55.mjs`, `node tools/review55.mjs` and `node tools/standalone.js`. [Geometry and state checks](evidence/core55/detour.json) cover Escape, Keep course, waypoint movement, direct restoration and clock continuity. The [1440×900 capture](evidence/core55/large.png) uses 120% UI scale. The same relative pointer coordinate selects different water at that viewport, so compare the layout separately from the ETA. [Folded at 120%](evidence/core55/folded.png) moves the review over the helm. Below 1152 CSS pixels the centered dialog remains. Player comprehension and performance on target hardware have not been measured.

## 0.56 · Inspect without changing cameras

In the [earlier chart](evidence/core53/fjord-chart.png), clicking a civilian immediately opened the exterior. The new [inspection sheet](evidence/core56/inspect-bergen.png) shows a snapshot of the three current reports, with the camera identity above the selected row. Only Follow changes that camera. The sheet holds time. Clicking a grouped incident also stops compression at 1× and pauses after dismissal. Exterior roster buttons, the exterior inset and the explicit View Bergen stop retain their original shortcuts.

- [Pointer and keyboard test](evidence/core56/inspect.json). Start Open ocean paused, watch Fjord, switch to the chart and inspect Bergen. Escape and V return to [Fjord](evidence/core56/fjord-return.png). Repeat and follow [Bergen](evidence/core56/bergen-follow.png). Compare the complete helm text, pause and clock at each stop. Press I on the [folded chart](evidence/core56/folded.png). Independent visual review found the three identities distinguishable at 1280×720. The first keyboard test exposed a focus outline on Fjord when Bergen was selected. The revised test requires keyboard focus on Bergen.
- [Incident test](evidence/core56/jobs.txt) and [exterior status](evidence/core56/live.txt) used the build immediately before the keyboard focus fix. The [incident](evidence/core56/incident.png) appeared as a third line under the ship being watched. Inspecting the grouped incident paused at 1× from both live and compressed states. The zoomed individual label also reached Bergen. The exterior roster fit at 1280×720 and 1920×1080 at 03:20 and 06:15.
- Reproduce with `npm test`, `npm run build`, `npm run offline`, then `node tools/inspect56.mjs`, `node tools/jobs41.mjs`, `node tools/live42.mjs` and `node tools/standalone.js`. Unit checks reject reads of future schedule fields by the report formatter.
- This is a held snapshot for civilian convoy ships in Open ocean. It has no historical report trail or uncertainty model. It does not establish novice comprehension or sustained performance.

## 0.57 · What has this ship done since departure?

The [original snapshot](evidence/core56/inspect-bergen.png) hid the sequence of changes. Each ship now retains up to eight visible activities after traffic and anchoring overrides. Reports never read the private schedule. An independent review found the newest-first order readable but noted that the player must infer the end of engine trouble from Regrouping. The Watch log retains the separate clearance report.

The [Chromium run](evidence/core57/history.json) stopped at [02:12](evidence/core57/history.png), saved, reloaded and [restored the same history](evidence/core57/restored.png). The next stop at [05:33](evidence/core57/recovery.png) added Regrouping. The [120% interface](evidence/core57/large.png) and [folded panel](evidence/core57/folded.png) passed button hit tests at 1280×720. The three entries fit. Longer lists scroll. No human comprehension or extended-session test was conducted.

356 Node tests passed, including retained history, eight-entry bounds, traffic masking, deterministic replay and rejection of future rows. [19 historical compatibility checks](evidence/core57/legacy.txt) include saves made with 0.56 at 131, 132 and 333 seconds. Reproduce from the checkout with `npm test`, `node tools/legacy51.mjs`, `npm run build`, `npm run offline`, `node tools/history57.mjs` and `node tools/standalone.js`. The historical probe requires the pinned Git revisions.

## 0.57 · Does convoy delay affect the passage?

[Counterfactual probe](../tools/convoy-contrast57.mjs) · [Results](evidence/core57/contrast.json). The 128-seed world audit reproduced the original summary byte for byte. Two experimental comparisons shortened Bergen's interruption to 20 seconds or removed it until after the deadline. Across 384 passive runs no convoy ship entered a passage. Minimum observed clearance from either passage edge was 7,816 m in the shipped model and 7,498 m in both alternatives. Neither variant changed any paired encounter end time. Results repeated byte for byte.

Delay alone changes visible behavior but leaves the civilian group geographically separate from the return decision. For a future scenario, place a civilian route across one passage and test how often a departure revision changes the preferred passage. Preserve the existing encounter for comparison. The probe stops at the passive player's encounter end and cannot establish late-game clearance for surviving players. No variant is enabled in gameplay.

## 0.58 · Convoy crossing in real time

In 0.57 the civilian convoy stayed kilometres from both passages. The [lane experiment](evidence/lab58/findings.md) compared relocating it with and without advance notice of scheduled traffic. The optional encounter moves civilians across the approach to Outer reach. Occupancy uses a ship's centre inside the passage circle. All civilian ships must be out before a fresh 12 seconds can count. The departure planner keeps Open ocean as a comparison.

[Earlier planner](evidence/core58/before.png) · [New planner](evidence/core58/plan.png) · [Crossing](evidence/core58/closed.png) · [Course review](evidence/core58/preview.png) · [Clearance](evidence/core58/clear.png) · [Control log](evidence/core58/crossing.json)

At 1280 × 720, choose Convoy crossing, Calm 145, Outer reach. Open the chart and inspect the three ships. After the first engine report at 03:45, save and exit, reload, continue and inspect again. Compare the clock, helm, route and roster. Next event stops at 15:42 for Bergen and at 16:07 when the ship leaves. The main objective is still incomplete in this walkthrough. A separate test stages the player inside the circle with that objective complete and verifies a partial hold resets, stays at zero and requires all 12 ticks after reopening. Another restores a live encounter during the closure.

Reviewers flagged an easily missed rule, a symbol obscured by Sable, and the ambiguity of removing CLOSED without saying what changed. The planner now emphasizes the rule and the chart spells out CLEAR or CLOSED. The symbols can still overlap. The first run also showed an ETA one second ahead while on station. Course review now distinguishes being on station from returning via a new waypoint, warns about an active crossing and gives no predicted reopening. Entry via W1 requires the projected turn. The debrief records both traffic boundaries.

[Passive sessions](evidence/core58/occupancy.json) cover seeds 0–255. All 256 ended in loss with no player orders. 50 saw civilian entry, 34 had concurrent passage occupancy, one saw clearance. The run establishes that the scenario can produce a conflict. It cannot establish how often a player changes course or completes the return.

[First clearance check](evidence/core58/clearance-first.json) found a 5.892 m overlap of conservative circles at seed 413 with 60 seconds of scheduled traffic reserved. A 120-second reservation gave [zero overlaps](evidence/core58/clearance.json) across 2,048 passive encounters including 1,536 additional seeds. Smallest margin 94.827 m. The screen tests straight segments between ticks through the passive loss, excludes the player and submerged contacts, and does not test mesh intersections or all possible orders.

Run `npm test`, `npm run build`, `npm run offline`, then `node tools/crossing58.mjs`, `node tools/standalone.js`, `node tools/planner35.mjs`, `node tools/occupancy58.mjs` and `node tools/clearance58.mjs`. [Historical replay](evidence/core58/legacy.txt) requires `node tools/legacy51.mjs` in a checkout containing the five pinned revisions.

## 0.59 · How early must a player see a possible crossing?

The 0.58 watch line named the ship when Outer reach closed. A new comparison forks the real route change on a copy of the current state. It previews the changed helm, course, entry time and switching costs. It leaves the objective and crew orders alone. Dismissing the panel writes no order. Next event stops on the inward threshold crossing without changing simulation history.

[Timing study](evidence/core59/lead.json) · [Control log](evidence/core59/compare.json) · [Approach](evidence/core59/approach.png) · [Comparison](evidence/core59/review.png) · [Restored](evidence/core59/restored.png)

Seeds 0–255 start at Outer reach with standard crew and no subsequent inputs. 50 runs lasted until a civilian entered Outer. Among those 50, the number whose alternate North entry plus a 12-second hold fit the clock was 34 at 1,800 m from the edge, 18 at 1,200 m, zero at 600 m, zero at 180 m and zero at closure. Median lead at 1,800 m was 355 simulated seconds. All 256 saw that threshold, so the text reports proximity only. The remaining 206 ended without an observed closure. These passive runs cannot estimate false alarm frequency for survivors. The forecast assumes survival, continued presence and no future disruptions beyond scheduled transit. No benefit to win rate has been demonstrated.

Reviewers caught a [gold marker on the wrong destination](evidence/core59/first.png). The [revision at the same clock and viewport](evidence/core59/revised.png) names the current and proposed circles and draws both course traces over civilian symbols. A manual course that misses the passage now states that it has no projected entry. A staged on-station test with a waypoint and one tick held completes on the final tick. These are internal checks. A blinded player comparison is outstanding.

Reproduce with `npm test`, `npm run build`, `npm run offline`, `node tools/compare59.mjs`, `node tools/standalone.js`, `node tools/lead59.mjs` and `node tools/legacy51.mjs`. Historical checks require six pinned Git revisions, including 0.58 saves immediately before and at the new alert and at physical closure.

## 0.60 · Reading a comparison at desktop scale

At 08:46 in encounter 118, Sable, a transit, three civilians and both passages fit into roughly 100 × 70 pixels of patrol view. Folding the sidebar allowed the review to cover the rightmost 304 or 390 pixels. A closer temporary frame preserves the player's ordinary view on cancellation. It fits Sable, the gate circles, six minutes of both tracks and civilian ships within 3 km of Outer centre. Manual navigation and the exterior inset retain their own frames. A small ring locates Bergen. The new comparison uses the difference between projected entries, excluding future interruptions.

| View | 0.59 | 0.60 | Folded 0.60 |
| --- | --- | --- | --- |
| 1280 × 720 | [Before](evidence/core60/1280-before.png) | [After](evidence/core60/1280-default-review.png) | [Folded](evidence/core60/1280-folded-review.png) |
| 1920 × 1080 | [Before](evidence/core60/1920-before.png) | [After](evidence/core60/1920-default-review.png) | [Folded](evidence/core60/1920-folded-review.png) |

Two independent agents reviewed unlabelled pairs of screenshots, with the revision first at 1280 and second at 1920. Each preferred the closer frame and explicit entry difference. The [small candidate](evidence/core60/A.png) had a long leader for Bergen. The [large candidate](evidence/core60/D.png) lost regional context and had a +6 min marker that could be confused with the entry difference. The final pass shortened routine labels, marked Bergen and moved the time horizon into the legend. Regional context remains visible only after closing the review. Neither agent tested the final change or compared this revision directly against a reference game.

The [first pass](evidence/core60/first.json) produced mismatched pixel hashes after cancellation. The live terrain cache and review cache now have independent origins. A restored paused chart redraws when fonts are ready. For repeatable comparisons, the [0.59 baseline](evidence/core60/before.json) and [final test](evidence/core60/frame.json) both use software 2D canvas and await fonts. Across two sizes, default, zoomed and panned, and folded views each opened twice. All 12 final returns restored identical chart bitmap hashes and helm text. Each reopened review matched its prior canvas. The test checks button hit areas and sidebar boundaries. Accelerated canvas parity and M2 performance remain open.

Run `npm test`, `npm run build`, `npm run offline`, `STRICT=1 node tools/frame60.mjs` and `node tools/standalone.js`. For the historical comparison pass `BUILD=../Abyss-0.59.0.html OUT=results/frame59` to the frame script without strict assertions. The archive lacks pinned Git objects for the [legacy save check](evidence/core60/legacy.txt).

## 0.61 · Helm visibility and opening camera

[Earlier exterior](evidence/core61/prior-external.png) · [Current exterior](evidence/core61/external.png) · [Full chart](evidence/core61/chart.png) · [Compact chart](evidence/core61/helm-1280-compact.png) · [Folded with automatic steering](evidence/core61/helm-1280-auto.png)

At 1280 × 720 the old full helm used 116 px and hid the steering mode on External. Folding the sidebar removed both steering assistance buttons. Reviewers disagreed about reducing the controls by default. The optional strip keeps the full helm mounted, including the user's existing orders. H collapses it to 72 px. At 100% size, the chart grows from 509.6 to 554 px high, or 522 px with the folded dispatch row. The actual speed and order, heat readout, pump and repair controls remain visible. Use H again for sliders and the compass.

In [control checks](evidence/core61/helm.json) at 1280 × 720 and 1440 × 900, O preserved an active waypoint tool. Folded steering assistance, V round trips, H expansion and Arrow input on heading returned the manual mode indication. At the 01:15 incident, [compact](evidence/core61/compact-layout.json) and [full](evidence/core61/full-layout.json) layout checks cover three desktop sizes at 90, 100, 110 and 120 percent. [Smallest viewport with enlarged text](evidence/core61/compact-120.png).

An independent reviewer preferred the [closer candidate](evidence/core61/candidate.png) over the prior exterior with version labels withheld, rating the helm readability tied. A second reviewer using the Cold Waters study estimated 212 to 290 px hull width. Only the camera changed. The closer orbit exposes a faceted bow and dark stern, and manual mode is still small. The final label uses higher contrast. The stills do not establish motion quality or reference-game parity.

Reproduce with `npm test`, `npm run build`, `npm run offline`, `node tools/desk61.mjs`, `node tools/helm61.mjs`, `OUT=results/full61 node tools/layout32.mjs`, `COMPACT=1 OUT=results/compact61 node tools/layout32.mjs` and `node tools/standalone.js`.

## 0.62 · Sable exterior

[Original quarter](evidence/core62/before/quarter.png) · [Shape only](evidence/core62/shape/quarter.png) · [First reflection](evidence/core62/finish/quarter.png) · [Revised stern](evidence/core62/after/quarter.png) · [Playing view](evidence/core62/after/external.png) · [Broadside](evidence/core62/after/beam.png) · [Under way at two seconds](evidence/core62/after/sailing.png)

The closer camera exposed a stepped bow. The 1987 player mesh now uses a rounded profile with smooth normals and closed ends. It retains one draw, an 85 m length and a 10 m beam, with 2,186 triangles up from 1,996. A view-dependent reflection follows the overhead light field, fading with depth and surface damage. Only the battle model received this pass.

One reviewer saw four stills each from P (first reflection), Q (0.61) and R (shape only), without labels identifying the changes. P and R nearly tied ahead of Q. P preserved more detail in shadow. R had a slightly stronger silhouette from below. All three looked similar broadside. Two separate reviewers using the [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies found a clearer curve and preserved scale at roughly 290 px in the playing view. Both flagged the lower fin against dark water. This was internal visual criticism. No external game ran alongside Abyss.

[Fixed sample measurements](evidence/core62/diagnostics.json) use display luma on a 0–255 scale at 1280 × 720. The opening view's lower fin separated from nearby water by 7.05 originally, fell to 6.09 in the first reflection pass and reached 14.63 with darker paint. This small sample covers only 6 × 5 px. Median upper edge contrast rose from 20.29 to 30.01 in play and 9.96 to 14.18 broadside. The lower mid-hull lost 0.80 and 0.91 respectively. Sampled water was unchanged.

A final reviewer kept the darker paint after checking the exterior and broadside again. Fin edges remain subtle in play. Reviewers also saw jagged deck edges, long paint bands and a small bow view. Test closer photo framing next. Motion quality and M2 performance remain unverified.

Run `npm test` (376 passed), `npm run build`, `npm run offline`, `node tools/standalone.js`, `node tools/legacy51.mjs` ([33 passes](evidence/core62/legacy.txt)), `OUT=results/helm node tools/helm61.mjs` ([desktop checks](evidence/core62/helm.json)) and `OUT=results/hull node tools/hull62.mjs` ([capture record](evidence/core62/after/hull.json)). Set CHROME to Chromium if needed. Compare via `python3 tools/hull-read62.py docs/evidence/core62/before results/hull` with NumPy and Pillow. Set BUILD to the earlier standalone HTML to repeat the original capture.

## 0.63 · Returning from photos

[Before](evidence/core62/after/sailing.png) · [After](evidence/core63/after/sailing.png) · [Bow](evidence/core63/after/bow.png) · [Quarter](evidence/core63/after/quarter.png) · [Broadside](evidence/core63/after/beam.png)

At 00:02 after Quarter and P, 0.62 showed an empty sea under “Watching Sable”. Restoring the side panels enlarged the orbit, raising the viewpoint above the surface. There was also a separate [subject change](evidence/core63/previous.json) after switching boats and pressing Escape. Both were possible despite passing the old clock assertion.

Normal exit now restores subject and camera. [Two paused round trips](evidence/core63/return/return.json) through Overhead and Switch boat reproduced the exact rendered sea pixels at 1280 × 720 with Escape and with P under Match scale. The script hides overlays for the comparison and captures the normal interface separately. The explicit Keep angle action retained all six tested convoy captures byte for byte, including Economy views and native downloads ([baseline](evidence/core63/convoy62.json), [candidate](evidence/core63/convoy.json)). This action preserves the angle but can change framing as the panels return. Overhead can still show water above a submerged vessel.

A reviewer who saw unlabeled internal versions J (0.62) and L (first candidate) preferred L for visibility, flagged some loss of scale and disliked the [reversed Quarter](evidence/core63/reversed.png). The final Quarter returns to the original side, with a lower angle. Separate reviewers using the [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies preferred the final framing. Estimated frame widths changed from 17% to 29% for Bow, and 30% to 37% for Quarter. The closer views still expose horizontal paint bands and a dark stern. These are internal still comparisons. Transition smoothness, external parity and Mac performance remain unverified.

Run `npm test`, `npm run build`, `npm run offline`, `node tools/standalone.js`, `node tools/legacy51.mjs`, `OUT=results/angles63 node tools/hull62.mjs`, `OUT=results/return63 node tools/return63.mjs` and `node tools/photo.js`. For convoy comparisons run `BUILD=../Abyss-0.62.0.html OUT=results/rig62 node tools/rigging49.mjs` then `REF=results/rig62 OUT=results/rig63 node tools/rigging49.mjs` on the same browser. The photo test now loads the standalone file once to prevent a concurrent build from replacing it during page reload.

## 0.64 · Paired crew orders

[First draft](evidence/core64/first.png) · [Revised plan](evidence/core64/pair-draft.png) · [Committed](evidence/core64/pair-assigned.png) · [Reload](evidence/core64/pair-restored.png) · [Previous Support](evidence/core64/prior-support.png) · [Revised Support](evidence/core64/crews/support.png)

A support choice previously required leaving Main, placing an order, and switching back to discover its effect on the main crew. Now a paused draft previews both. Current orders remain the baseline. Live support orders remain direct. Reviewers missed the extra assignment in the first draft and found the patch limit buried. The revision names the paired job, distinguishes the support-only button, and shows remaining kits and the one-use cost. The final reviewer found no clipping in the supplied 1280 × 720 views. “If paused” on Support refers to pausing that job, which may still be confused with pausing time.

In the 1987 drill [reproduction](../pairing64.test.js), at 04:06 Stores has two seconds of work remaining. With both crews idle the boat floods in 48 seconds. Helm repair alone loses at 60 seconds. Stores alone yields 98% water. Together they reach 48% at 05:06, still rising. This measures the next minute only. The forecast excludes new incidents.

The [32-seed sweep](evidence/core64/forecasts.json) checked 1,408 first-breach combinations across three crew budgets. All matched 60 simulated seconds for water, room damage, support progress and kits. No branches were interrupted. Of 768 completed drain jobs, 384 finished dry. This is an evenly enumerated set of choices. It does not estimate player behavior. [Live checks](evidence/core64/hold/manifest.json) cover the change from falling water to pumps holding at zero.

The [browser run](evidence/core64/pair.json) discarded a draft, then committed Patch and Workshop at 01:15. Save and reload at 01:25 preserved 20 seconds of patch work, 35 seconds of Workshop work, 50 support seconds and one kit. The patch reservation, damage progression and timing rules are unchanged. No external competitive win or hardware result is implied.

Reproduce with `npm test`, `npm run build`, `npm run offline`, `node tools/forecast64.mjs`, `OUT=results/pair64 node tools/pair64.mjs`, `node tools/crew39.mjs`, `node tools/support47.mjs`, `node tools/support.js`, `node tools/damage.js`, `node tools/standalone.js` and `node tools/legacy51.mjs`.

## 0.65 · First breach

[Previous crisis](evidence/core65/before/breach-1280.png) · [New shortcut](evidence/core65/breach-1280.png) · [Paired forecast](evidence/core65/steady-1280-workshop.png) · [Peak](evidence/core65/resolution-0145.png) · [Dry](evidence/core65/resolution-0153.png) · [Kit added](evidence/core65/resolution-0200.png)

Three independent agents used Chromium and the 0.64 standalone build through a local route. Each received a different task in Coastal drill and no walkthrough. They reported first-attempt success. Their tasks and evidence were as follows.

* [1280 × 720](evidence/core65/first-a/14.jpg) · Keep the patch in reserve, keep moving and replenish supplies. The tester skipped the offer, assigned Workshop and ran pumps. At 02:00 they reported three kits, 4 kn and water held at zero. They could not tell whether skipping preserved the patch. They also questioned the entry estimate and the automatic panel close.
* [1440 × 900](evidence/core65/first-b/6.jpg) · Seal the breach while moving and replenish supplies. The tester used the paused comparison and confirmed both crews' results. They found the comparison hard to discover and saw the controls jump.
* [1366 × 768](evidence/core65/first-c) · Compare without spending crew time and check the value of draining alongside pumps. The tester identified wasted drainage, chose Patch and Workshop, and reported surprise when flooding rose despite the dry forecast. They also saw the layout jump.

[Before](evidence/core65/before/steady.json) and [after](evidence/core65/steady.json) browser measurements show selection moving 42.6 and 48 px at the two tested sizes in 0.64, then zero at both in 0.65. Reserving the assignment row exposed [overflow at the second incident](evidence/core65/overflow.png). Tighter spacing restored [the two-room view](evidence/core65/two-rooms.png) without scrolling. A fresh reviewer identified both orders, peak time and kit count from the new stills. The wording “only patch” can still sound like an exclusive order. The time at which the boat drains fully is absent from the estimate.

The [simulation comparison](evidence/core65/forecasts.json) matched the maximum displayed water and its first tick across 1,408 plans. In 352, water rose but ended dry. The peak is measured after both crews act. The [browser replay](evidence/core65/resolution.json) restored both assignments from a save, recorded 5% at 01:45, dry at 01:53, and the second kit at 02:00. Late orders carry warnings and remain available under the previous rules. Human usability, spontaneous strategy changes, cross-game performance and M2 frame rates remain open.

Run `npm test`, `npm run build`, `npm run offline`, `node tools/forecast64.mjs`, `OUT=results/steady65 node tools/steady65.mjs`, `OUT=results/resolution65 node tools/resolution65.mjs`, `node tools/damage.js`, `node tools/crew.js`, `node tools/layout32.mjs`, `node tools/standalone.js` and `node tools/legacy51.mjs`. For baseline movement use `BASELINE=1 BUILD=../Abyss-0.64.0.html OUT=results/steady64 node tools/steady65.mjs`.

## 0.66 · Chart scale

[Earlier chart](evidence/core66/before/chart-1280-ocean.png) · [Patrol](evidence/core66/after/chart-1280-ocean.png) · [Hull scale](evidence/core66/after/chart-1280-hull.png) · [Breach](evidence/core66/after/chart-1152-breach.png) · [Canvas measurements](evidence/core66/after/chart.json)

At 1280×720 the opening chart spans 61.9 km. Sable's 85 m hull would occupy about 1.3 pixels there. Enlarging the symbol made it readable but gave a misleading impression of distance. The chart now discloses enlargement and spans 762 m at the Hull scale preset. Distances and travel times are unchanged.

One agent saw three anonymous pairs of 1280 stills before the line key was added. It chose the revised chart each time for clearer metre labels and a more visible route. It noted fewer intermediate numbers. A separate reviewer flagged that the dashed destination link could look like a helm order. After adding the Forecast and Goal key, that reviewer could tell the two lines apart in the breach and close views. A narrow prompt obscured part of the width at 1152, so we reserved space beside the key. The Transit bow still touches the passage ring during the breach. Added legend space also costs room for nearby grid labels.

Reproduce with npm test, npm run build, npm run offline, then run the following in Chromium.

```sh
STRICT=1 OUT=/tmp/chart66 node tools/chart66.mjs
STRICT=1 OUT=/tmp/frame66 node tools/frame60.mjs
node tools/standalone.js
node tools/legacy51.mjs
```

The ruler tests compare both ends with chart input coordinates in four views. Browser checks cover three frozen scenes per desktop size at 1152×720, 1280×720 and 1440×900, including the position of the prompt. See [passage samples](evidence/core66/route.json) and [save checks](evidence/core66/legacy.txt). The 4K check covers grid arithmetic only. No human comprehension trial, direct reference-game play or M2 performance result.

## 0.67 · Command sidebar

[Order before](evidence/core67/before-ordered.png) · [Order after](evidence/core67/ordered.png) · [Breach before](evidence/core66/after/chart-1152-breach.png) · [Breach after](evidence/core67/chart-1152-breach.png)

A forecast appeared beside a proposed order without saying what was active. Sable's handling penalty appeared below a list of other boats. The first option was to change only the paper palette. The tested revision also groups the current mode, ordered speed and forecast, pins Watch log with the hull, and moves the handling penalty to that hull. Matching paused reports appear on the chart once. The original log stays intact in saves. The visible opening entry spells out the hold duration.

A blind agent preferred the first dark version but another reviewer caught a regression. Green crew readiness had displaced the urgent hull warning. Restored the amber condition and kept crew readiness at the top. A fresh agent compared the final 1152 breach and 1280 order against anonymous 0.66 stills. It preferred the revised grouping and distinguished the active 9 kn order from the proposed 16 kn. The earlier light diagram stood out more. The ordered speed is mint in the sidebar and amber in the gauge, a remaining inconsistency. No timed human study or direct reference-game comparison.

The [browser run](evidence/core67/desk.json) folded and reopened the chart (976 → 1280 → 976 px), switched to Exterior and back, checked DOM identity and opened the hull inspection and log. Setting 16 kn changed the order immediately while the paused boat held 9 kn. Folding preserved assistance and releasing it preserved the speed order. [Nine chart checks](evidence/core67/chart.json) passed. [Six flooding states](evidence/core67/water/manifest.json) verified that a leak remains visible when the pumps hold water at zero. The checks ran under Linux Chromium with a controlled clock. No Mac performance claim.

After npm test, npm run build and npm run offline, run these from the repository root.

```sh
STRICT=1 OUT=/tmp/desk67 node tools/desk67.mjs
STRICT=1 OUT=/tmp/chart67 node tools/chart66.mjs
CHECK=1 OUT=/tmp/water67 node tools/water47.mjs
node tools/standalone.js
node tools/legacy51.mjs
```

## 0.68 · Convoy reports

[0.67 report](evidence/core68/before/incident-report.png) · [New report](evidence/core68/incident-report.png) · [Bergen framed](evidence/core68/frame-bergen.png) · [Exterior](evidence/core68/frame-external.png) · [Chart on return](evidence/core68/frame-return.png)

The 0.51 review described a click that changed cameras. The full chart already had a report in 0.56. Three gaps remained in 0.67. The inset still changed cameras, the 02:12 keyboard shortcut opened Fjord by default, and framing Bergen required leaving the chart. We kept a labeled direct Follow shortcut alongside the report at the stop. Choosing Fit stores a separate chart subject until Patrol or a new battle. Switching to Exterior keeps the prior camera. Only the full chart offers Fit.

One agent compared two anonymous 1280×720 stills of the 0.68 report. It correctly identified the camera, selected vessel, chart action and exterior action. It preferred the dark version with explicit labels. The paper panel had stronger separation and shorter text. Strengthened the border and dividers. The exterior action still wraps. This was an internal comparison of two candidates. The older 0.67 baseline needed I followed by selecting Bergen for the same report.

[Inset caption loss](evidence/core68/before/missing-caption.png) · [Retest](evidence/core68/inset-0212-large.png). The first run could click only three of four alert captions. In the enlarged inset the three-line group report did not fit beside other labels at 02:12. Reduced the inset caption to the group name and count, keeping detailed status in the report. The test now fails on a missing caption. Crowded leaders near the enlarged inset ruler still merit review.

Rebuild with npm test, npm run build and npm run offline. Use the following from the repository root with Chromium. The clock is controlled for repeatable input. These captures do not measure M2 performance or human response times.

```sh
OUT=/tmp/frames68 node tools/frame68.mjs
OUT=/tmp/stops68 node tools/incident68.mjs
OUT=/tmp/insets68 node tools/inset68.mjs
node tools/standalone.js
node tools/legacy51.mjs
```

Final 0.68 results on the same offline artifact include [four of four inset clicks](evidence/core68/inset.json) at 02:12 and 05:33 with Puffin on camera, [ten framing states](evidence/core68/frame.json) including a direct change from Bergen to Puffin, and [four stop states](evidence/core68/incident.json) covering the alert, report, return and explicit camera change. All three runs had zero recorded errors. All 397 tests and [33 save loads](evidence/core68/legacy.txt) passed. The earlier folded report and saved history scripts also passed on the candidate before the final inset caption fix.

## 0.69 · Crew time

[Before](evidence/core69/before/quarters.png) · [Quarters](evidence/core69/quarters.png) · [Workshop](evidence/core69/workshop.png) · [Committed](evidence/core69/pair-result.png) · [Restored](evidence/core69/pair-restored.png)

The previous sheet named jobs priced out and dropped the kit forecast after commitment. We compared leaving the arithmetic to the player with listing the options still affordable. Both decks now state the current and remaining crew time, including saved progress. “Or” distinguishes alternatives from jobs that fit together. Times assume immediate assignment and uninterrupted access. A suspended job gets a warning. No jobs are queued. Forecasts omit future incidents.

In Coastal drill at 01:15, pairing the patch with Workshop leaves one kit immediately and produces a replacement at 02:00. Choosing Quarters first and manually starting Workshop at 01:30 lowers peak water from 5% to 2% but delays delivery to 02:15. [Simulation tests](../pairing64.test.js) verify both schedules. One blinded agent identified the timing and choice correctly from anonymous matched screens. It preferred the new version and judged the earlier one less crowded.

### How much does that first job matter?

[4,608 scripted runs](evidence/core69/aftermath.json) cover Coastal drill, North passage, seeds 257–384, three budgets and twelve requested support plans. All patched the first breach and attempted repairs on later breaches. All lost the mission because no objective actions were taken. Afloat counts the boats that survived to 05:30. The table uses only assignments that completed on all 128 seeds.

| Starting loadout | Support assignment | Afloat | Mean seconds with water aboard |
|---|---|---:|---:|
| Standard | None | 128 | 123.66 |
| Standard | Workshop first | 128 | 44.52 |
| Extra hands | None | 52 | 199.57 |
| Extra hands | Stores first | 52 | 191.57 |
| Extra hands | Workshop first | 128 | 123.66 |
| Extra hands | Workshop second | 128 | 206.66 |
| Extra stores | None | 128 | 44.52 |
| Extra stores | Stores first | 128 | 36.52 |

Early losses shorten water exposure. Compare that measure only across matched survivors. Workshop looks unusually strong for Extra hands under this policy. This study cannot establish overall mission balance. No tuning was applied.

[1,408 previews](evidence/core69/forecasts.json) matched simulated kit counts, delivery ticks, water, peaks and support work, including 256 deliveries. [Save and reload](evidence/core69/pair.json) at 01:25 retained the 02:00 kit and 01:45 peak. [Both desktop sizes](evidence/core69/steady.json) showed zero selector movement. The [Support deck](evidence/core69/support/manifest.json) fit 1280×720 while pumping. No M2 or human test.

After npm test, npm run build and npm run offline, reproduce with the following.

```sh
node tools/aftermath69.mjs
node tools/forecast64.mjs
STRICT=1 OUT=/tmp/orders69 node tools/crews69.mjs
STRICT=1 OUT=/tmp/paired69 node tools/pair64.mjs
OUT=/tmp/layout69 node tools/steady65.mjs
OUT=/tmp/support69 node tools/support47.mjs
node tools/standalone.js
node tools/legacy51.mjs
```

## 0.70 · Departure orders

**Finding.** The [previous planner](evidence/core70/before/plan-2-ocean.png) showed direct travel times at 16 kn even when the opening order was manual at 9 kn on a different heading. A reviewer comparing two unlabeled screenshots preferred the new crew and helm information but mistook the gold line for the actual course. The [updated planner](evidence/core70/plan-2-ocean.png) separates the projected mint track from the dashed direct route. An additional reviewer identified a conflict between physical entry and passage availability. [Open ocean 9](evidence/core70/depart-north-closed.png) projects arrival during closure. [Open ocean 0](evidence/core70/depart-north-interrupted.png) reaches the circle three seconds before a closure that interrupts a twelve-second hold. These are initial estimates. A changed order or incident can alter the result.

**Crew study.** The [9,216 scripted runs](evidence/core70/routes.json) match seeds 257–384 across two passages, three crew budgets, three policies and four Workshop timings. Each row below uses Extra hands and 128 Coastal drill runs per passage under automatic steering. Entry counts include visits during traffic closures and boats subsequently lost.

| Policy | Workshop requested | Afloat at timeout on each passage | North entries | Outer entries |
|---|---|---:|---:|---:|
| Repair each breach | Never | 52 | 103 | 99 |
| Repair each breach | First breach | 128 | 80 | 80 |
| Repair each breach | Second breach | 128 | 90 | 81 |
| Continuous pumping | Any tested timing | 52 | 49 | 49 |

The repair policy can spend an extra kit and lose travel time while stopped. Continuous pumping never consumes a kit. Extra stores lacks the 45 seconds required for Workshop. Requests under that budget repeat the baseline. All scripts omitted mission actions and lost the mission. These results do not establish a winning loadout, preference or balance in other scenarios. We kept the balance unchanged and made the costs visible.

**Reproduction.** Run `npm test`, `npm run build`, `npm run offline`, then `node tools/standalone.js`. From the checkout run `node tools/legacy51.mjs` and `node tools/routes70.mjs`. Use `STRICT=1 OUT=/tmp/plan70 node tools/planner70.mjs` and `OUT=/tmp/helm70 node tools/depart70.mjs` for [planner](evidence/core70/planner.json) and [departure](evidence/core70/depart.json) evidence. Set BUILD to the older HTML and omit STRICT to reproduce the baseline planner. Browser checks use 1280×720 Chromium with a controlled clock. No human trial, direct competitor play session or M2 performance measurement took place.

**Result.** 405 tests passed, including 54 scenario, crew, passage and helm combinations checked through five seconds and reconstruction. The production build passed. The standalone HTML made zero external requests and raised no script errors. All [33 historical save checks](evidence/core70/legacy.txt) passed. Explicit North auto and Outer manual survived passage switching, save at five seconds, reload and retry at zero. All three crews matched their initial budgets at 01:15 in the drill. The existing `node tools/planner35.mjs` [layout and retry test](evidence/core70/layout.txt) passed at default and [120% interface scale](evidence/core70/outer120.png). The first blinded comparison covered the in-progress layout against 0.69. No blinded comparison against another game was conducted.

## 0.71 · Passage traffic

**Problem and decision.** In Convoy crossing 145 the [prior chart](evidence/core71/before/clear.png) showed “On station” and described Bergen as 1 m from the edge just after departure. The same rounded distance appeared just before entry. Neither the direction nor eligibility was clear in the passage strip. A simple countdown would imply knowledge of future convoy motion. We kept the report tied to observed movement over the last second and separated three questions.

| What the player needs | Evidence |
|---|---|
| Is Sable inside the selected passage? | [At 15:42](evidence/core71/closed.png) the selected title says Inside. |
| Is traffic blocking the circle? | [At 09:03](evidence/core71/compare.png) Bergen is approaching. At 15:42 it occupies the circle. [At 16:07](evidence/core71/clear.png) it is moving away. |
| Does time inside count? | The hold remains locked at all three stops because step one is incomplete. [The review](evidence/core71/closed-review.png) also shows that North is clear but unreachable on the proposed course by 22:00. |

**Independent review.** A reviewer given unlabeled before and candidate screenshots preferred the explicit lock and direction, but could not tell what the gap measured. At 1152×720 the first candidate wrapped into a 50.5 px block in a 46 px strip. The final [compact strip](evidence/core71/narrow/warning.png) keeps movement and current clearance together. [Compare routes](evidence/core71/narrow/compare.png) gives the gap from the circle edge. Reviewers confirmed the revised strip fits. The dotted current course near Sable is still difficult to see in the closed review. At 720 px high a sliver of the next repair detail can remain visible at the scroll boundary above Watch log, and the warning prompt can wrap. No human comprehension or head-to-head genre trial took place.

**Two distinct checks.** The unchanged browser scenario never completed step one. It stopped at 09:03, closed at 15:42, restored the same traffic and helm after reload and reopened at 16:07. The Node save test checked both sides of each boundary against continuous play. A separate synthetic fixture marked the first objective complete at 15:38 to exercise the hold rule. With pumps ordered it accumulated three seconds, reset at closure, counted 16:07 as the first clear second and finished at 16:18. A matched unattended fork lost at 16:15 with eight ticks recorded. This is one staged example and cannot establish overall mission difficulty or crew balance.

**Reproduce.** Run `npm test`, `npm run build`, `npm run offline`, `node tools/standalone.js` and `node tools/legacy51.mjs` in the Git checkout. Run `OUT=/tmp/cross71 node tools/cross71.mjs` at [1280×720](evidence/core71/crossing.json) and repeat with `WIDTH=1152 OUT=/tmp/narrow71` for the [narrow desktop](evidence/core71/narrow/crossing.json). Add `BASELINE=1 BUILD=../Abyss-0.70.0.html` for the previous version. Browser runs use Chromium and a controlled clock. No M2 measurements.

**Results.** 408 Node tests passed, the production build succeeded and the standalone file ran without external requests or script errors. All [33 historical save checks](evidence/core71/legacy.txt) passed. Run `node tools/compare59.mjs` for the [118 switch and reload](evidence/core71/compare.json), `node tools/crossing58.mjs` for [roster and waypoint checks](evidence/core71/roster.json), and `STRICT=1 OUT=/tmp/frame71 node tools/frame60.mjs` for [32 chart samples](evidence/core71/frame.json) at 1280×720 and 1920×1080. Cancel preserved chart pixels, time and helm for default, panned and folded views. All three browser checks passed against the same artifact.

## 0.72 · Flooding decisions

**Problem.** In the [previous 1152×720 chart](evidence/core72/before/1152-crew.png) the repair selector stayed put but its explanation scrolled away. The [baseline measurements](evidence/core72/before/dock.json) found eight clipped repair explanations across twelve samples. The label “96% Rising” under Hull could also look like improving hull condition.

**Decision.** Keep the repair effect and priority together. Reuse the same water forecast as the damage sheet so the player can compare the two orders before committing. The [new dock](evidence/core72/1152-crew.png) shows the water level, speed cap and repair stop duration. A single unlabeled comparison by an independent agent preferred the candidate and identified both outcomes correctly. The reviewer mistook “Repair first” for advice. The final label is “Repair priority.” Earlier review rejected “Repair lost 24s” because it sounded like a time penalty. The current display says “Sinks in 24s.”

**Controlled replay.** Restore the same unmodified crossing 145 journal used in 0.71 at 16:07. Pumping holds water at 96% through the next 60 simulation seconds. A full repair stops the pumps and the boat floods after 24 seconds. With neither order issued, one further second of play reduces the predicted repair survival to [21 seconds](evidence/core72/1280-resumed.png). These are conditional forecasts that exclude future incidents. The fixed case tests this particular incident. The deadline and zero-water cases have separate unit coverage. A sealed compartment and an active leak can both show 0% water.

**Layout.** [All 14 browser samples](evidence/core72/dock.json) passed, including 12 matched to 0.71, a return from Exterior and continuing to pump. The map retained the same width. The scrollable orders area lost 15 px at 720p and 62 px at 900p. At [120% interface scale](evidence/core72/chart-120.png) some orders extend beyond the initial scroll boundary. [Scrolling](evidence/core72/scrolled-120.png) reveals them without moving the hull diagram. The forecast is on the expanded Chart panel. Exterior and folded views retain their existing layout.

**Reproduction.** Run `npm test`, `npm run build`, `npm run offline`, `node tools/standalone.js` and `node tools/legacy51.mjs` in the Git checkout. For matched captures run `STRICT=1 OUT=/tmp/dock72 node tools/dock72.mjs`. To reproduce the earlier observations omit STRICT and set BUILD to the 0.71 HTML. These Chromium captures use a controlled clock. No M2 performance or human preference claims follow from them.

**Results.** 412 Node tests passed. The production and standalone builds passed, with no external requests or script errors on standalone launch. [33 historical save checks](evidence/core72/legacy.txt) passed. Other passing checks included `STRICT=1 OUT=/tmp/desk72 node tools/desk67.mjs` for [node identity across view changes](evidence/core72/desk.json), `CHECK=1 OUT=/tmp/water72 node tools/water47.mjs` for [water trends](evidence/core72/water.json), `node tools/inspect32.mjs` at 100% and 120% scaling, `node tools/leaks.js` for a saved priority through completion, and `node tools/support.js` for duplicate benefit suppression, assignment and replay.

## 0.73 · Convoy formation

At 00:00 in Open ocean the camera jumps 11.64 km from Sable to Fjord. The [0.72 widest view](evidence/core73/before/fjord-wide.png) and [0.73 equivalent](evidence/core73/after/fjord-wide.png) at 1280 × 720 show Fjord clearly but give little sense of convoy spacing. A longer zoom would sacrifice the horizon composition. We kept that view and added a [downward overview](evidence/core73/formation.png) fitting three civilian ships at their own scale in the free space between the panels. The group spans 1.38 km center to center at departure. North points right, so a player must still translate between the view and north-up inset.

Two reviewers using the Cold Waters visual study found the grouping clearer and the individual silhouette strong. The 42 m tug is hard to read beside 148 m freighters, especially with the [large inset](evidence/core73/formation-large.png). They flagged faint wakes and repetitive ocean bands. A separate reviewer comparing anonymized [Q](evidence/core73/first.png) and [R](evidence/core73/revised.png) preferred R for flow and depth, Q for wake visibility. The final shader lifts wake contrast. Repetition remains. No blinded comparison against a commercial game or independent preference test of the final shader. No model geometry changed.

[Live check](evidence/core73/live/live.json) · Crossing 145 Outer, 07:06–07:11. Follow Bergen from its label, return to formation, run five seconds at 1× and pause. The group spans 1.85 km. Ship centers moved 5–6 m. Distances from Sable fell from 3.26 to 3.22 km, 2.33 to 2.30 km and 1.69 to 1.65 km. All three report readings matched. The tracking view kept labels at the same rounded pixels. Relative motion is difficult to judge in this short interval. [Start](evidence/core73/live/formation.png) · [End](evidence/core73/live/paused.png).

Run npm test, npm run build, npm run offline and node tools/standalone.js. Run node tools/legacy51.mjs and the following browser checks from the repository root. Use BUILD with a saved 0.72 standalone for the baseline sea73 run.

```
OUT=/tmp/sea73 node tools/sea73.mjs
OUT=/tmp/formation73 node tools/formation73.mjs
WIDTH=1152 OUT=/tmp/narrow73 node tools/formation73.mjs
OUT=/tmp/live73 node tools/live73.mjs
OUT=/tmp/frame73 node tools/frame68.mjs
OUT=/tmp/inset73 node tools/inset68.mjs
```

415 tests passed including hull projections across 42 combinations and ocean coverage checks. Standalone made zero external requests. [33 legacy checks](evidence/core73/legacy.txt) passed. Chromium 156 with SwiftShader passed [1280](evidence/core73/formation.json) and [1152](evidence/core73/narrow/formation.json) by 720, covering inset sizes, label access, chart and ordinary photo return, member switching and clock and helm preservation. Independent [10-step framing](evidence/core73/frame.json) and [21-step inset](evidence/core73/inset.json) runs recorded no errors. No M2 timing. Photo mode uses an individual vessel. Normal camera traffic culling at 1.9 km remains. This test does not establish continuous visibility between Sable and the convoy.

## 0.74 · Orientation

The [world study](gap51/world.md) separates judging distance from choosing a camera. The 0.73 overview could hold three ships in frame while leaving their relationship to Sable ambiguous. Including Sable in the camera fit would further shrink the tug. A reviewer estimated a 130 px single-line tag could cross the chart edge at 1152 px. We kept the original view and used two lines, a 76 px wide tag and a short leader that stays aligned when a tag shifts clear of the panels. Low labels can move above their ship.

The banner measures the longest center-to-center pair. The eight-way arrow is a local screen direction from the bounding box center at sea level. North projects right and east projects down with foreshortening. Within 5 m it reads “at center”. Ship ranges use the current simulation tick, while hull animation interpolates between ticks.

**Masked internal comparison** · A reviewer given only S [0.73](evidence/core73/live/formation.png) and R [0.74](evidence/core74/live/opening.png) at 1280 × 720, Crossing 145 Outer at 07:06, inferred Sable lay left in S but could not rank distances or name the widest pair. In R the reviewer correctly picked Puffin nearest (1.69 km), Fjord farthest (3.26 km), Fjord–Bergen as the 1.85 km pair and Sable to the left. R had heavier labels and lost the instruction to select a ship. The tooltip and help remain. Separate candidate critics flagged small arrows, possible confusion between north and the North waypoint, and Puffin's weak silhouette against water highlights. One agent comparison cannot establish human usability or superiority over a reference game.

**Reproduce** · npm test passed 417 tests, including all eight screen directions, near-center suppression and foreshortening. npm run build and npm run offline succeeded. node tools/standalone.js reported zero external requests or script errors. node tools/legacy51.mjs passed [33 checks](evidence/core74/legacy.txt). Run with Chromium from the project root.

```
OUT=/tmp/normal74 node tools/formation73.mjs
WIDTH=1152 OUT=/tmp/narrow74 node tools/formation73.mjs
OUT=/tmp/live74 node tools/ranges74.mjs
OUT=/tmp/late74 node tools/edge74.mjs
```

[Live readings](evidence/core74/live/ranges.json) · 21/21 matches on opening, five one-second steps and pause. The same harness flagged all 21 missing readings in the previous build. [Late crossing](evidence/core74/edge/edge.json) · At 16:07 on a 1152 × 720 desktop Puffin cleared the expanded chart by 6.2 px. Clicking its tag retained pause and the chart size. [Overview](evidence/core74/edge/overview.png) · [After click](evidence/core74/edge/puffin.png). [Normal](evidence/core74/formation.json) and [narrow](evidence/core74/narrow/formation.json) checks cover switching cameras and returning from chart and photo. No M2 measurement or new model assets.

## 0.75 · Convoy delays

The [Sea Power study](gap51/sea-power.md) prompted a question about reporting changes as they happen. On Crossing 63 Outer the grouped chart displayed only the first delayed ship. In the [old exterior](evidence/core75/baseline/before-roster.png), Fjord was “Yielding”, Puffin was “Matching pace” and the log mentioned only Bergen. The [old history](evidence/core75/baseline/after-inspector.png) required subtracting two timestamps to recover the duration.

**Replay** · Bergen reports engine trouble at 03:20. Fjord yields at 03:30 while still moving at 8.8 kn. It reaches zero speed at 04:19. In the [05:32 full chart](evidence/core75/restore.png), both delays appear. In the [exterior](evidence/core75/before-roster.png), the timer measures 02:02 of yielding including deceleration. At 05:33 Fjord accelerates while Bergen remains delayed until 06:46. The [05:34 roster](evidence/core75/after-roster.png) and [activity](evidence/core75/after-inspector.png) show the release and the 02:03 duration. The ship’s release does not imply the passage is open.

The live button uses public activity history, shows one ship at a time and favors ongoing delays over releases. I opens the convoy inspector independently. Grouped chart labels list concurrent delays on different ships. The inset retains compact labels. If two issues affect one ship, its current recorded job still takes priority. The 30-second release reminder can pass quickly at high time compression. History retains up to eight changes per ship. No new time stops, vessel assets, simulation or save changes.

**Independent comparison** · An agent given N (0.74) and W ([candidate roster](evidence/core75/candidate/after-roster.png) and [inspector](evidence/core75/candidate/after-inspector.png)) identified the two causes and preferred W for the visible duration and release time. The extra notice occupied more space. “With Bergen” lost the action and “Traffic delay” omitted yielding. The final build uses “Pacing Bergen” in the roster and records yielding in the activity list. No human or commercial-game comparison.

**Checks** · npm test passed 419 tests including a chart text probe and replay at the boundary, timer expiration and simultaneous notices. npm run build and npm run offline passed. node tools/standalone.js reported zero external requests and script errors. node tools/legacy51.mjs passed [33 legacy checks](evidence/core75/legacy.txt). Chromium replay restored a checkpoint at 05:32, clicked the notice, returned to the same paused camera, advanced two seconds at 1× and inspected again. [1280 × 720](evidence/core75/traffic.json) · [1152 × 720](evidence/core75/narrow/traffic.json) · [incident check](evidence/core75/incident.json).

```
BASELINE=1 BUILD=../Abyss-0.74.0.html OUT=/tmp/old75 node tools/traffic75.mjs
OUT=/tmp/normal75 node tools/traffic75.mjs
WIDTH=1152 OUT=/tmp/narrow75 node tools/traffic75.mjs
OUT=/tmp/incident75 node tools/incident68.mjs
OUT=/tmp/history75 node tools/history57.mjs
OUT=/tmp/jobs75 node tools/jobs41.mjs
```

[History regression](evidence/core75/history.json) passed restore, recovery, enlarged text and folded UI. The [roster regression](evidence/core75/jobs.txt) exercised compressed time, chart zoom, selection and pause.

**Next experiment** · An independent Node probe reported a scheduled Bergen incident in all 128 Crossing Outer runs. Setting service duration to zero in memory still produced the report in all 128 because convoyEvent checks the start independently. In that probe 21 runs still yielded before 750 seconds or earlier session end. These are exploratory findings. Reproduce with a checked-in fixture before changing simulation rules and preserve the original journals.

## 0.76 · Variable sailings

Every previous Crossing scheduled the same Bergen incident with variable timing. The [world study](gap51/world.md) called for a voyage with no incident. A separate probe in 0.75 found that zeroing the service interval alone still generated a false engine report. New crossings take one independent, deterministic SplitMix32 draw from the encounter number. The choice of a nominal 50% probability is a gameplay experiment. It has no historical basis. Using the same seed keeps the incident choice across retries, helm, route and crew. A zero service interval suppresses both reports and the slowdown. Scheduled traffic can still make a ship yield. The existing Open ocean tutorial is unchanged.

**Matched browser runs** · In Chromium at 1280 × 720 select Convoy crossing, 97, Outer reach, Auto, then use Next event repeatedly on the chart. The [0.75 run](evidence/core76/baseline/sailing.json) reported trouble at 04:39, recovery at 08:07 and [Bergen entering at 15:34](evidence/core76/baseline/occupied.png). In the [new run](evidence/core76/current/sailing.json) there was no breakdown. The 1.8 km approach warning moved from 09:51 to 06:29. [Bergen entered at 12:40](evidence/core76/current/occupied.png) and [cleared at 14:38](evidence/core76/current/clear.png). These images match the entry event at different clock times. An independent [145 regression](evidence/core76/crossing.json) retained 09:03, 15:42 and 16:07 for warning, entry and clearance, with an exact mid-closure restore.

**Passive benchmark** · [256 pairs](evidence/core76/pairs.json) with Outer reach, Standard, seeds 0–255 and no orders after departure. Stop at each result. Classic produced 256 incidents and current produced 122. Of 134 sailings without engine trouble, 22 still yielded and 92 entered the circle. Across all seeds, first entries during play rose from 50 to 119 and observed clearances from 1 to 47. Every pair had identical stop times. [All 256 current runs ended in loss](evidence/core76/occupancy.json). These counts measure observed movement within the available time. They cannot establish success rates for active players, improved balance or more interesting choices. [Timing analysis](evidence/core76/lead.json) found 137 approaches without an observed closure before the run ended. A separate [2,048-seed clearance sweep](evidence/core76/clearance.json) found no overlapping civilian bounds with each other, surface ships or scheduled transit in the tested runs. It excluded the player and submerged contacts.

**Save boundary** · Crossing version 4 uses the existing opening row. Version 3 preserves the original service schedule, including Retry. New conditions generates a version 4 session. [Classic 197](evidence/core76/classic/menu.json) restored at 06:40, retained the 04:33 incident, restarted with a v3 journal and shuffled to v4. [New 197](evidence/core76/menu.json) saved at 00:05, restored paused, retried with the same opening and shuffled to another number. Randomized numbers vary across reruns. [37 pre-change saves](evidence/core76/verify.txt) passed history, exact re-encoding and backup recovery, independently verified against fixtures from 6517d97. [33 earlier compatibility cases](evidence/core76/legacy.txt) passed. Keep copies of old saves before replacing them if returning to 0.75. Versions up to 0.75 cannot read new Crossing saves.

**Reproduce** · npm test passed 423 tests. npm run build, npm run offline and node tools/standalone.js passed with no external requests or script errors. No M2 measurement, new models or comparison against a running reference title.

```
node tools/pairs76.mjs
node tools/occupancy58.mjs
node tools/lead59.mjs
node tools/clearance58.mjs
node tools/verify76.mjs
node tools/legacy51.mjs
BUILD=../Abyss-0.75.0.html VERSION=3 OUT=/tmp/classic97 node tools/sail76.mjs
OUT=/tmp/current97 node tools/sail76.mjs
OUT=/tmp/cross145 node tools/cross71.mjs
SEED=197 OUT=/tmp/current197 node tools/menu76.mjs
CLASSIC=1 OUT=/tmp/classic197 node tools/menu76.mjs
```

## 0.77 · Passage timing

The [competitive study](gap51/cold-waters.md) asks what information changes a decision. At 06:29 in 97, the [old comparison](evidence/core77/baseline/compare.png) showed an approaching ship 1,796 m from the circle and two entry times. That left players guessing whether the faster route had space for a hold. The [new comparison](evidence/core77/compare.png) places both routes on the same remaining clock. The tradeoff is two additional lines per route in some states.

**Decision checks**

- [97](evidence/core77/compare.json) · At 06:29 the convoy estimate is 12:40 to 14:38. Unchanged helm projects entry at 15:46 and a possible hold finish at 15:57. The other route projects 16:01 and 16:12. Keep course preserved clock and orders. The convoy entered and cleared at the displayed times. A later loss of speed prevented Sable’s actual entry before this run ended.
- [118](evidence/core77/review118.png) · The forecast at 08:46 places traffic across the 15:46 entry. Reopening at 16:34 would let the twelfth tick count at 16:45. The estimate for switching is 18:41 entry and 18:52 completion. The unattended run ends before the projected reopening. These times are conditional.
- [145](evidence/core77/flooding.png) · At 15:42 the group is inside. The actual reopening at 16:07 allows a hold through 16:18 if eligible. Water reaches the loss threshold at 16:15 on current orders, confirmed by replay. A critic caught the original misleading finish message. The final panel shows the shortfall and emphasizes Keep course when North cannot be reached. Switching remains available.
- 197 · The ship passes wide and the estimate shows no crossing. In 163 a new yield fourteen seconds after the warning invalidates the original estimate. Reopening the panel while yielding shows uncertainty. Both are regression cases.

**Method and limits** · Every projected helm tick counts, including physical entry before a waypoint. Departures or traffic break continuity. The hold assumes eligibility and continued survival. The existing 60-second water preview checks only current leaks and orders. Other damage and future orders can change entry or survival. The route preview uses the published transit schedule, any announced lane closure and a separate civilian copy from current positions and the charted lane shape. The copy continues ordinary station keeping and receives no future delay schedule or other traffic. Straight-line extrapolation missed the curved approach in 145. The panel withholds a civilian forecast outside the proximity area unless occupied, or during disruption. Opening it pauses play and recomputes estimates.

**Independent audit** · [256 Outer departures](evidence/core77/audit.json) reached the warning. Five estimates were uncertain. Of 98,992 checked game seconds, 21 incorrectly predicted occupancy, all in 163. No observed occupied second was predicted clear. The benchmark ends with each session. All 256 ended before the deadline. Of 203 projected closures, 86 started after observation ended. Only 47 actual reopenings were observed. Of 193 player ETAs, 168 were beyond the run, 11 elapsed without entry and 14 had observable entries. Eleven of those were exact. The other three were late by 1, 4 and 23 seconds. This is weak evidence for player arrival accuracy.

A reviewer shown only the [previous](evidence/core77/baseline/compare.png) and [candidate](evidence/core77/candidate.png) screenshots preferred the new information, correctly identifying both traffic gaps and the earlier finish. They flagged the 11-second interval between arrival and a 12-second finish. The final copy explains that arrival counts. No human usability test, external game comparison, new 3D assets or M2 performance check.

**Reproduce** · npm test passed 432 tests. npm run build and npm run offline succeeded. node tools/standalone.js reported no external requests or script errors. [33 historical checks](evidence/core77/legacy.txt) and [37 fixture restores](evidence/core77/verify.txt) passed.

```
BUILD=../Abyss-0.76.0.html OUT=/tmp/old97 node tools/compare77.mjs
OUT=/tmp/new97 node tools/compare77.mjs
OUT=/tmp/route118 node tools/compare59.mjs
OUT=/tmp/route145 node tools/cross71.mjs
STRICT=1 OUT=/tmp/layout77 node tools/frame60.mjs
node tools/audit77.mjs
node tools/legacy51.mjs
node tools/verify76.mjs
```

The [32 framing samples](evidence/core77/frame.json) covered 1280 × 720 and 1920 × 1080, including pan, zoom, folded layout and restoration after Escape. [118](evidence/core77/route118.json) passed cancellation, switching and reload. [145](evidence/core77/crossing.json) retained its mid-closure state on reload.

## 0.78 · Scheduled transit

At 06:06 in Convoy crossing 163, Outer reach, Standard, the [0.77 chart](evidence/core78/baseline/compare.png) predicted 12:55–13:59. The forecast omitted a two-minute transit reservation used by live civilian traffic. The [revised chart](evidence/core78/compare.png) uses the public timetable and predicts a possible yield at 06:20 and a closure at 13:24–14:30. Future engine trouble remains unknown.

In Chromium, [timing became uncertain](evidence/core78/yield-compare.png) as Fjord yielded. Next event [stopped at 06:54](evidence/core78/next.png) when the last delay ended near Outer reach. [Comparing again](evidence/core78/updated.png) gave the same revised interval. [Reloading during the delay](evidence/core78/restored.png) reproduced the stop. A [separate test](evidence/core78/manual.json) kept manual 32× running through 06:56. The single review stop avoids two interruptions for the same delay. Existing arrival and report events have priority.

The unattended boat sank at 13:15. In the [active run](evidence/core78/warning.json) I started the pumps at 06:54. [Entry at 13:24](evidence/core78/entry.png) and [clearance at 14:30](evidence/core78/clear.png) matched the forecast. This verifies one full crossing with intervention. Both route ETAs can still be unavailable at the current speed. The [145 replay](evidence/core78/crossing.json) retained its timing across a mid-closure save.

[Before](evidence/core77/audit.json) and [after](evidence/core78/audit.json) cover encounters 0–255 without input after launch. From the first warning to session end, occupancy disagreements fell from 21 seconds, all in 163, to zero across 98,992 checked seconds. Five initial forecasts were uncertain. All runs ended before the deadline and 87 predicted entries lay beyond session end. This comparison measures observed traffic occupancy only. Player arrival accuracy, usability, competitive quality and M2 performance remain separate questions.

434 tests passed. Standalone Chromium reported zero external requests and script errors. [33 legacy checks](evidence/core78/legacy.txt) and [37 journal checks](evidence/core78/verify.txt) passed.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
node tools/audit77.mjs
BASELINE=1 BUILD=../Abyss-0.77.0.html OUT=/tmp/old78 node tools/warning78.mjs
OUT=/tmp/active78 node tools/warning78.mjs
OUT=/tmp/manual78 node tools/manual78.mjs
OUT=/tmp/cross78 node tools/cross71.mjs
```

## 0.79 · Crew forecast

**Question.** When neither route has an entry time, can the skipper see which crew order could change that? A one-line warning would use less space. We tested the more detailed alternative on the current course only. The proposed course preserves the current crew assignment. Opening the comparison issues no orders.

**Matched runs.** In [163 at 06:06 before](evidence/core79/baseline/compare-1280.png), both courses had no ETA. [The same moment after](evidence/core79/compare-1280.png) shows 18% water after 60 seconds on current orders, 0% with pumps, and 0% with repair. Pumping caps speed at 4 kn. Only the repair branch with a manual 16 kn restart at 07:06 estimates entry at 16:26 and a continuous hold ending at 16:37, conditional on completing the objective. The live boat remains stopped until given a speed order.

[Six live simulation branches](evidence/core79/branches.json) used the first Outer proximity notice in each encounter, standard crew and identical preceding inputs. The only follow-up order was resetting speed after repair. The three 163 branches reproduced the minute readings and entry estimates at 07:06. None made it to the circle. Subsequent events changed the outcome. In 145, keeping orders reached the circle at 15:19 against 15:18 projected. Repair reached it at 18:14 against 16:18 projected. Pumping never reached it. All six lost or expired. These runs expose the limits of unattended orders and give no evidence of improved win rates.

**Review fixes.** An independent reviewer identified a false finish in 8 at 13:09. The old 60-second check missed loss at 16:10 before a 16:32 hold. Existing leaks now run through the deadline for the loss check. Another review caught the opposite error in 145 at 16:07. A hypothetical 16:19 hold can precede a 16:31 loss even when no water reading survives to the minute mark. Show both. A visual critique caught the misleading “cannot reach on this course” above a viable hypothetical repair. The revised warning names the current orders. A dark inherited table background and 9 px of overflow were corrected before packaging.

**Browser evidence.** [Layout checks](evidence/core79/layout.json) at 1280×720 and [1024×640](evidence/core79/compare-1024.png) found no clipping or overflow in 163. Both route actions were clickable. [Pumping at 06:54](evidence/core79/active.png) exchanged the first two estimates. [Keep course](evidence/core79/kept-active.png) preserved pumping, the pause and 4 kn cap. [145 at 15:42](evidence/core79/closed-review.png) shows a shortfall of three seconds under current orders. [Reload](evidence/core79/crossing.json) preserved the closure and clearance at 16:07. These scripted Chromium checks do not establish player comprehension, M2 performance or comparative quality.

438 tests, [33 legacy checks](evidence/core79/legacy.txt), [37 journal checks](evidence/core79/verify.txt) and standalone smoke passed. No external requests or script errors in standalone. Reproduce from the repository root with Chromium installed.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
node tools/branches79.mjs
BASELINE=1 BUILD=../Abyss-0.78.0.html OUT=/tmp/pre79 node tools/check79.mjs
OUT=/tmp/final79 node tools/check79.mjs
OUT=/tmp/pump79f node tools/pump79.mjs
OUT=/tmp/cross79 node tools/cross71.mjs
```

## 0.80 · Review crew

**Weakness.** The [0.79 comparison](evidence/core79/compare-1280.png) tells the skipper what the crew could do, but requires dismissing the comparison and finding the crew sheet separately. The previous dialogs already preserved pause on dismissal. The missing step was a direct route back with a recalculated forecast. A third footer action competed with the two route choices. [The new shortcut](evidence/core80/compare-1280.png) sits alongside the current course. Neither looking at a forecast nor dismissing it issues an order.

**Encounter 163, Outer, standard.** At 06:54, [Review crew](evidence/core80/comparison.png) opened [Damage control](evidence/core80/damage.png). Escape returned focus to the shortcut with identical rows and helm. Starting pumps on a second visit [reversed the pump rows](evidence/core80/updated.png). Keep course preserved 4 kn maximum, 1× selected and paused. A separate D from the helm still exposed the live clock. In the comparison, Shift+D selected Support with time held. D returned to Main and accepting a [60-second repair](evidence/core80/repair.png) returned to the helm at 06:54. [Browser record](evidence/core80/crew.json).

**Encounter 145, Outer, standard.** At 16:07 with 96% water, [a risky repair](evidence/core80/warn-button.png) required confirmation. [Cancel](evidence/core80/canceled-button.png) restored the bay button, and Back to comparison restored the review shortcut. [Escape](evidence/core80/return-escape.png) repeated the same sequence. No kit spent, no change in helm or time. [Browser record](evidence/core80/risk.json). A reviewer identified a possible reset of draft support work during asynchronous deck binding. Binding now updates the sheet only when the deck changes. All support rooms in this specific 145 fixture are blocked, so it cannot verify a paired support draft during cancellation.

**Desktop checks.** The first attempt wrapped the course heading and overflowed at 1024×640 by 16 px. The compact button and reduced padding passed [layout checks](evidence/core80/layout.json) at 1024×640, 1152×720 and 1280×720 in 163. All three actions were unobscured. 438 tests, [33 legacy checks](evidence/core80/legacy.txt), [37 journal checks](evidence/core80/verify.txt) and standalone Chromium passed. These scripted paths do not establish whether unfamiliar players make better decisions. Independent criticism recommended pausing further route changes until that pilot and testing locally varying weather next.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/verify76.mjs
node tools/legacy51.mjs
OUT=/tmp/l80f node tools/check79.mjs
OUT=/tmp/crew80f node tools/crew80.mjs
OUT=/tmp/risk80f node tools/risk80.mjs
```

## 0.81 · Moving seas

**Weakness.** Gale 92 and Calm 145 previously shared the first three minutes of civilian pace and spacing despite their different sea surfaces. A global weather multiplier would change every ship at once. The chosen experiment is a southbound band in new Gale crossings. This is a fictional weather rule with an 8 m/s translation, a 270 m core and a smooth 290 m shoulder on each side. It crosses the whole width of the map. A ship slows toward a 4 kn cap in the core. Existing traffic holds and mechanical delays retain priority. Public ship histories and the route forecast use the same rule. No new alert or panel.

**On screen.** In 92 Outer Auto, [before](evidence/core81/baseline/fjord-0100.png) Fjord made 9 kn at 01:00. [After](evidence/core81/fjord-0100.png) it made 4.7 kn. Bergen and Puffin were still under way. The exterior camera, ship and timestamp match. The camera follows the ship so its world position changes. A reviewer found the first candidate painted too much white over successive crests. The revision leaves patches of darker water between the brighter tips. The front follows interpolated chart positions, while the phase of each individual wave remains on the visual clock. Hull probes sample the multiplier at the vessel center, an approximation across long hulls. No models changed.

**Time and saves.** [Chromium](evidence/core81/rates.json) showed the same ship report at 01:04 under [1×](evidence/core81/rate1.png), [32×](evidence/core81/rate32.png) and [after reload](evidence/core81/reload.png). Fjord began slowing at 00:37 and reached 4 kn. A simulation test separately checks full state after reload at 01:00 and continued play through 04:00. New Gale crossings write v5. Classic v3 and variable v4 saves retain the original pace. Two older assertions caught real timing changes. In 63 the [traffic hold](evidence/core81/traffic.json) now begins at 04:01 instead of 03:30, still ending at 05:33. Both schedules have regression coverage. In 3 the first occupied tick moved to 15:10.

**Paired simulation.** [256 seeds, twice each](evidence/core81/spacing81.json), Outer standard with no input, through natural session end. All 172 non-Gale readings matched. Across 84 Gales, median extra time for 1 km of northward progress was 32, 34 and 34 seconds in roster order. Of the 37 old and 29 new observed Gale entries, 28 occurred in both runs. Their median delay was 32 seconds. In 253 entry came 27 seconds earlier because the new arrival shortened a traffic hold. No overlaps in the tested civilian swept clearances. This excludes Sable and submerged contacts. All sessions ended at the same time as before. Fewer observed entries may weaken the decision in some encounters. [Route audit](evidence/core81/audit.json) found zero occupancy disagreements across 97,672 checked seconds. Three forecasts were uncertain and 96 predicted entries fell beyond observation.

**Audio.** [Five offline stereo snapshots](evidence/core81/audio81.json) from 92 compared identical states with and without local weather. The player boat at 38 m encountered the center around 07:00. The increase there was 0.81 dB RMS and below 0.01 dB outside. The mix follows the player boat even while viewing a distant ship. Neither continuous listening nor unaided recognition has been tested.

442 tests, [37 journal checks](evidence/core81/verify81.txt), [33 legacy checks](evidence/core81/legacy81.txt) and standalone smoke passed. Software Chromium does not establish M2 frame rate. Reproduction from the repository root follows.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/verify76.mjs
node tools/legacy51.mjs
node tools/spacing81.mjs > /tmp/spacing81.json
node tools/audit77.mjs > /tmp/audit81.json
node tools/audio81.mjs
BASELINE=1 BUILD=../Abyss-0.80.0.html OUT=/tmp/base81 node tools/fjord81.mjs
OUT=/tmp/final81 node tools/fjord81.mjs
node tools/rates81.mjs
OUT=/tmp/traffic81 node tools/traffic75.mjs
```

## 0.82 · Formation view

**Problem.** From the formation camera the distance blend muted most of the local sea change. The low-density mesh could also displace water at wavelengths shorter than two grid intervals. The new wide view shades waves on a plane and uses the original chart coordinates for weather even where crest sampling drifts. It applies changes in roughness after the distance blend, with less influence near wakes. Close views keep geometric displacement. L or Hide labels removes clickable ship tags while keeping the roster. The preference lasts for the encounter.

**Matched observations.** Crossing 92 Gale Outer Auto, Chromium 1280×720, 16× until each pause. The baseline used a test-only CSS override to hide tags. The new builds use the actual button and shortcut. The inset and camera viewport stayed fixed. Each evaluation crop covers 630×390 pixels starting at (350,110), removing HUD text without rescaling.

| View | 01:00 | 02:00 |
| --- | --- | --- |
| 0.81 | [Baseline](evidence/core82/baseline/wide-0100.png) | [Baseline](evidence/core82/baseline/wide-0200.png) |
| First pass | [Earlier foam](evidence/core82/first/wide-0100.png) | [Earlier foam](evidence/core82/first/wide-0200.png) |
| 0.82 | [Fjord](evidence/core82/wide-0100.png) | [Bergen](evidence/core82/wide-0200.png) |

**Independent criticism.** A reviewer given anonymous baseline and first-pass crops found the baseline positions uncertain and identified both roughest locations in the first pass. Another viewer identified both but called the even lines of reflected light sun glitter. The revision perturbed crest spacing and added patches of broken foam. A fresh reviewer shown [F](evidence/core82/blind/F0100.png) and [H](evidence/core82/blind/H0100.png) slightly preferred H, the revision. Another saw only [H at 01:00](evidence/core82/blind/H0100.png) and [H at 02:00](evidence/core82/blind/H0200.png) and identified the lower-right then upper vessel. They could not establish the physical cause from stills. These are internal agent judgments. Human recognition, motion clarity and competitive superiority remain unverified. No ship models changed.

**Continuous audio.** The [offline comparison](evidence/core82/audio82.json) uses the actual sound module and 80 seconds of Sable's recorded states, 06:20 through 07:40 at 1× with 4 seconds of preroll. Chromium rendered 48 kHz stereo with and without the local front, updating once per second. Player depth was 38 m. The 06:53–07:10 core raised RMS by 0.738 dB. The full render peaked at 0.439 with no clipping. The recording uses the existing player perspective, omitting contact reports and UI cues. This is a mix check, with no human listening test or sound code change.

**Regression.** [Formation checks](evidence/core82/formation.json) covered chart and photo returns, inset sizes, label visibility across a chart round trip, ship selection and return from formation. The [Gale run](evidence/core82/wide.json) verified both captures with no browser errors. 442 tests, [33 legacy checks](evidence/core82/legacy.txt), [37 journal checks](evidence/core82/verify.txt) and standalone smoke passed. Added texture samples in formation have no M2 timing yet.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
BASELINE=1 BUILD=../Abyss-0.81.0.html OUT=/tmp/base82 node tools/wide82.mjs
OUT=/tmp/wide82b node tools/wide82.mjs
LABELS=1 OUT=/tmp/form82b node tools/formation73.mjs
node tools/audio82.mjs
```

The audio probe writes /tmp/sea82.wav and /tmp/audio82.json. Small sample-level differences between Chromium runs are possible.

## 0.83 · Fixed camera

The tracking camera moves with the formation. In crossing 371 a stationary tug appeared to move farther across the screen than either moving vessel. Keeping a constant scale alone would still let the center move. G in External → Convoy → View formation now holds both chart position and scale after pulling back once for headroom. Tracking remains the default. Pausing, viewing the report and hiding labels preserve the hold. A change of subject or leaving the view clears it.

A reviewer found a large jump on automatic release in an early candidate. The final camera eases back over 700 ms of wall time and refits the formation during that transition. Panel expansion can still force an immediate zoom out. The banner uses words after a [missing diagonal glyph](evidence/core83/before-direction.png) appeared in Chromium.

### Paired replay

[Tracking](evidence/core83/baseline/motion.json) and [fixed](evidence/core83/motion.json) use the same generated checkpoint at 03:06, Outer reach crossing 371, 1280 × 720, 1×, no changes of orders. The comparison generator checks identical ship states at all four samples, ten seconds apart. Shift is displacement of rounded label centers in CSS pixels since 03:06, a proxy for on-screen motion. These are sampled frames. The two views have different zoom.

| Ship at 03:36 | World displacement | 0.82 tracking shift | 0.83 fixed shift |
|---|---:|---:|---:|
| Fjord | 138.18 m | 9.2 px | 37.6 px |
| Bergen | 15.43 m | 5.1 px | 3.2 px |
| Puffin | 0 m | 15.5 px | 0 px |

We chose 371 because it exposed drift. An exploratory 05:00–05:30 replay of 63 showed no endpoint drift in either view. Two independent agent reviewers saw unlabeled treatments with the names and ranges visible. One saw both pairs and judged Bergen closest to stationary in K (tracking). Both read Fjord as moving most and Puffin as stopped in R (fixed). [Review crops](evidence/core83/blind) precede the banner wording change. Both R crops matched the final frame crops exactly. These are internal judgments on one case. No human or competitor win is established.

The wider fixed frame sacrifices ship size. Both reviewers mentioned changing distances to Sable even when Puffin is stationary. Next test whether showing the reference next to the number helps without covering hulls.

### Verification

445 tests passed. The offline smoke test saw zero external requests and no script errors. The [formation run](evidence/core83/formation.json) covered 11 checkpoints including panel sizes and report return. The motion run exercised manual release, re-fixing, label toggling and [edge release](evidence/core83/release.png) at 32×. The journal (37) and legacy (33) checks ran before the final direction wording edit. Linux Chromium only. M2 performance remains unverified.

From the repository root with the 0.82 standalone alongside the checkout, Chromium and ImageMagick installed, run

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
BASELINE=1 BUILD=../Abyss-0.82.0.html OUT=/tmp/old371 node tools/motion83.mjs
OUT=/tmp/final371 node tools/motion83.mjs
LABELS=1 LOCK=1 OUT=/tmp/form83f node tools/formation73.mjs
# Build the paired viewer from the committed evidence
node tools/compare83.mjs
```

## 0.84 · Helm limits

An independent review of the last ten commits found eight concentrated on convoy behavior or presentation. We returned to the study's primary command screen question. Can the captain tell an accepted order from what the boat can do?

### Crossing 6 at 06:52

The [0.83 helm](evidence/core84/baseline/drive.png) showed 5 kn and Set 16 kn indefinitely. A duplicated UI rule handled some restrictions and omitted drive and hull damage. The simulation and helm now use the same lowest active speed limit. Orders below the limit remain valid. A full repair still stops the boat and requires a fresh order afterward.

| Paused input at 1280 × 720 | Actual | Order | Displayed constraint |
|---|---:|---:|---|
| [Resume checkpoint](evidence/core84/drive.png) | 5 kn | 16 kn | Drive 5 kn |
| [Compact helm](evidence/core84/compact.png) | 5 kn | 16 kn | Drive 5 kn |
| [Start pumps](evidence/core84/pump.png) | 5 kn | 16 kn | Pump 4 kn |
| [Stop pumps and expand](evidence/core84/restored.png) | 5 kn | 16 kn | Drive 5 kn |

The clock is stopped throughout. The pump changes the permitted maximum immediately. Actual motion changes after resuming. At [1024 × 720](evidence/core84/narrow/helm.json) the full helm measured the hatched boundary within 0.01 kn of both limits. Compact mode is available from 1100 px. A separate simulation test repaired the drive and regained 16 kn at 08:24. The hull-only test uses injected damage. The [cooldown run](evidence/core84/drive-limit.png) paused at 60 seconds remaining, survived save and reload, and [recovered](evidence/core84/drive-resume.png).

An independent agent read the [first version](evidence/core84/early.png) but flagged that the 16 kn stripe and cruise suggestion contradicted the new limit. The [revised dial](evidence/core84/indicator.png) moves the stripe to the effective limit and identifies the damage. A fresh reviewer given just this crop read all three values and the cause correctly. The limit still shares units with the adjacent readings. No human comprehension or competitor win is claimed.

### Entry and crew

The [old menu](evidence/core84/baseline/home.png) highlighted Open ocean while ignoring Right on first load. The [new menu](evidence/core84/home84.png) describes the current selection. A reviewer flagged ambiguous initial copy, so the prompt gives both keystrokes. Right selects Plan battle and Enter opens it. Down now moves from the highlighted entry to Coastal drill on a fresh start. Keyboard navigation, hover and [six desktop sizes](evidence/core84/menu.txt) with all optional rows forced visible passed.

The [previous damage panel](evidence/core80/damage.png) obscured the trend at 06:54. A shared grid gives the return button its own space. [36 synthetic cases](evidence/core84/header.json) across two decks, three widths, three crew states and two return labels left at least 14 px of clearance. The [actual crossing 163 run](evidence/core84/crew.json) opened [damage control](evidence/core84/damage.png), returned to comparison, changed pump state and committed a repair.

### Reproduction

448 tests, 37 journal records and 33 legacy saves passed. Linux Chromium offline smoke passed without external requests or script errors. Safari and M2 performance remain unverified. Run from the repository root with the preceding offline build alongside the checkout.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/menu84.mjs
node tools/header84.mjs
BASELINE=1 BUILD=../Abyss-0.83.0.html OUT=/tmp/base84 node tools/helm84.mjs
OUT=/tmp/helmfinal node tools/helm84.mjs
WIDTH=1024 OUT=/tmp/helm1024 node tools/helm84.mjs
node tools/drive.js
OUT=/tmp/crewfinal node tools/crew80.mjs
node tools/verify76.mjs
node tools/legacy51.mjs
```

## 0.85 · Interrupted holds

A hold requires 12 consecutive seconds inside an open return circle. The [0.84 report](evidence/core85/baseline/win-final.png) recorded a generic reset on the first sample after an order. The player had to scrub backward to find the lost progress. A separate problem appeared when two orders reversed each other during pause. The same gate could remain selected and the next tick could show one second again, concealing the reset altogether.

### Changes

The simulation stamps a hold cleared by an accepted route change. Replaying the existing input journal reconstructs this stamp, including after loading an older save. A rejected change during repair leaves the hold alone. The debrief records the full prior hold, distinguishes leaving the circle from passage closure and reports both observations if they coincide. It names a civilian vessel only when that vessel occupies the selected passage. When evidence is insufficient the log says the hold reset. Losing progress and losing the mission are separate findings.

The report highlights the largest interruption, choosing the earliest in a tie. Replay starts up to five seconds earlier, advances one recorded frame each second and stops on the event. Pause and Resume keep the position. Scrubbing or selecting another event cancels playback. The chart is a recording of Sable’s course. The two recorded outcomes in the portable comparison are fixed histories.

### Comparison

Both existing scenario 1987 journals resume five seconds before the end. Choosing Outer reach at 16:16 erased eight seconds at North passage. In [one run](evidence/core85/timeout-final.png) Sable stayed on that route and finished outside the circle at 22:00. In [the other](evidence/core85/win-final.png) the player chose North passage again at 16:17 and cleared it at 16:29. Both replays start at [16:11](evidence/core85/win-before.png) with three seconds held and end at [16:16](evidence/core85/win-reset.png) with eight seconds reset.

Independent agent readers saw one screenshot each. At 1280 × 720 the baseline reader identified victory but read the reset at 16:17 and could not determine the amount lost. The [candidate reader](evidence/core85/early/win-final.png) identified eight seconds and 16:16. Another reader at 1024 × 600 agreed. Both questioned how a 12-second hold could finish 11 seconds after the apparent return. The final log now records both order times and identifies the player's choice. A separate reader found the [first replay label ambiguous and the log clipped](evidence/core85/early/timeout-before.png). The control now states the starting time and the log scrolls to a row boundary. This is a small internal readability check. The final wording has browser assertions but no human usability score.

The isolated traffic test stages completion of the prerequisite objective in crossing 562. Bergen occupies Outer reach at 15:01 and five seconds are lost. A separate staged completion in scenario 5 produces a six-second loss at 04:05 when Sable moves one metre outside. These two tests exercise the actual movement and hold rules with synthetic prerequisites. Neither counts as an independent end-to-end playthrough.

### Reproduction

Run from the repository root with Chromium installed and the previous standalone adjacent to the checkout.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/deadline-check.mjs
node tools/legacy51.mjs
node tools/verify76.mjs
OUT=/tmp/end85 node tools/debrief.js
BASELINE=1 BUILD=../Abyss-0.84.0.html OUT=/tmp/base85 node tools/hold85.mjs
OUT=/tmp/final85 node tools/hold85.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/small85 node tools/hold85.mjs
node tools/replay85.mjs
```

The browser checks cover [1280 × 720](evidence/core85/review.json) and [1024 × 600](evidence/core85/narrow/review.json). The viewer also checks switching outcomes during playback and running through the loss without external requests. The 37 journal and 33 legacy checks preceded the last change to the watch log wording and timing. The Linux tests do not establish Mac performance or competitive parity.

## 0.86 · Protect an active hold

In the [previous version](evidence/core86/baseline/before.png), choosing Switch passage at 16:16 immediately [erased eight seconds](evidence/core86/baseline/selected.png), changed the heading order from 017° to 286° and changed speed ordered from zero to 16 kn. The watch strip said On station. The previous debrief explained the setback only after the encounter.

### Change

During a Single battle hold, the [watch strip](evidence/core86/before.png) now shows held and required seconds. [Compare routes](evidence/core86/selected.png) uses the existing route projections on a copy of the boat. A confirmation alone would have concealed the time cost of the alternate course. The comparison shows when the current hold could finish, how much progress switching clears, and the proposed helm orders. Only the civilian crossing scenario models uncertain civilian occupancy at Outer reach. Its comparison remains available throughout the encounter. Ordinary route changes at zero progress still work with one click.

An independent agent reviewing the [early panel](evidence/core86/early.png) identified the loss and time to finish. The reviewer questioned the time units and whether No ETA meant all speeds would fail. The final panel specifies minutes and seconds and limits the statement to the proposed speed. A second agent saw both watch strips and found that the new one better distinguished reviewing from changing course. These are internal judgments. The comparison still models one proposed order and assumes no new damage or delays.

### Results

The [checkpoint](evidence/core86/hold.txt) reproduces the previous pair of journals just before their first route change. In the separate exercise build, the decoded checkpoint opens in memory. It leaves an existing browser save untouched on load. Reloading returns to the decision. The first exercise build failed because bypassing the menu skipped sound initialization. The corrected build creates its audio context before restoring the boat. Audible output on Mac remains unverified.

| Choice at 16:16 | Observed result |
|---|---|
| Escape or Enter on Keep course | Paused chart returned with the same clock, lanes, 017° heading order and zero speed order |
| Open while running at 1× or 32× | [Five seconds of simulated browser time](evidence/core86/exercise/live.json) left the clock and eight seconds held unchanged. Escape retained the rate and running state |
| Continue on North passage | [Cleared at 16:20](evidence/core86/exercise/clear.png), matching the projection |
| Switch to Outer and immediately back | [Cleared at 16:28](evidence/core86/end.png), with the eight-second reset recorded |

The [1280 × 720](evidence/core86/report.json) and [1024 × 600](evidence/core86/narrow/report.json) runs covered cancellation, confirmation, same-tick reversal and the final debrief. The [crew regression](evidence/core86/crew.json) checked returning from damage control in a crossing. 456 automated tests, 37 journal checks and 33 legacy saves passed. The standalone smoke test recorded zero script errors or external requests. These runs used Linux Chromium.

### Reproduction

Run from the repository root with Chromium and the previous standalone alongside the checkout.

```sh
npm test
npm run build
npm run offline
node tools/offline.js --hold
node tools/live86.mjs
node tools/standalone.js
node tools/verify76.mjs
node tools/legacy51.mjs
BASELINE=1 BUILD=../Abyss-0.85.0.html OUT=/tmp/base86 node tools/hold86.mjs
OUT=/tmp/final86 node tools/hold86.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/narrow86 node tools/hold86.mjs
OUT=/tmp/crew86 node tools/crew80.mjs
```

## 0.87 · Manual heading preview

An independent UI review found that inspecting water while paused could silently undo a waypoint. In Open ocean at 00:00, 1280×720, the same click in [0.86](evidence/core87/baseline/heading.json) changed 292° to 102°, removed W1 and released Auto helm. In [0.87](evidence/core87/heading.json) the [preview](evidence/core87/preview.png) keeps 292° and W1. Escape keeps both. Enter applies 102°, clears W1 and leaves the speed order at 16 kn. The clock stays at 00:00. The dotted route and gold proposal use an isolated forecast. The extra confirmation costs a keystroke while paused. Live steering, the dial and explicit waypoint placement retain their own controls.

A first reviewer flagged ambiguity between North and North passage and mistook early return for an immediate requirement. The inset now spells out the destination and separates north, and the guide names early return. Another suggested folding the helm on entry. We kept the controls visible pending a first-use comparison. The [first preview](evidence/core87/early-dark.png) had a dark header. A separate agent reading the [revised small layout](evidence/core87/early-small.png) understood the two outcomes and speed order but wanted a clearer trigger for losing W1. The [final warning](evidence/core87/narrow/preview.png) names the proposed turn. At 1024×600 a wrapped clock also needed correction. A folded-chart test initially hit a symbol and was moved to clear water.

Chromium checks cover both desktop sizes, cancel and confirm, folded controls, zero dialog overflow and live steering. Waypoint handoff paused at 00:50. Coastal navigation passed. Earlier in the iteration [37 journal records](evidence/core87/verify.txt) and [33 legacy cases](evidence/core87/legacy.txt) passed. These are internal checks, with no human comprehension score or competitive win.

### Ambient mix

The original low oscillator ran below audible pitch. Modulating only the motor left a weak speed cue after bass filtering ([first trial](evidence/core87/audio/motor-only.json)). Adding subtle modulation to water flow increased the periodic component of 180–1500 Hz band power as a percentage of mean power.

| Speed in kn | Rhythm in Hz | Original | Revised |
|---|---|---|---|
|8|2.6|0.22%|4.62%|
|16|4.2|0.35%|10.40%|
|24|5.8|0.06%|13.89%|

[Offline renders](evidence/core87/audio/audio.json) use identical noise, 38 m depth, storm 0.35, one initial update, 48 kHz stereo and 60 seconds after 8 seconds of preroll. Overall RMS changed by less than 0.015 dB. Compare the six-second samples at matching playheads, including the stationary control. This measures modulation only. Laptop audibility, transitions and fatigue over long sessions remain untested.

### Reproduce

Run from the repository root with Chromium installed. The baseline command needs the archived 0.86 game next to the checkout.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
BUILD=../Abyss-0.86.0.html BASELINE=1 OUT=/tmp/base87 node tools/heading87.mjs
OUT=/tmp/final87c node tools/heading87.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/small87c node tools/heading87.mjs
OUT=/tmp/way87c node tools/waypoint36.mjs
OUT=/tmp/coast87c node tools/coast41.mjs
BASE=docs/evidence/core87/audio/baseline.txt OUT=/tmp/listen87b node tools/audio87.mjs
node tools/listen87.mjs
```

## 0.88 · Return routes

Two independent agents saw one 0.87 opening view each. Both identified the two stages and optional early return. The exterior reader would enlarge the chart. The chart reader would resume but hesitated over the dashed gold line to a locked objective. These were intended clicks, with no human timing or error measurement.

We tried hiding the destination link during the first stage on manual helm. The circle, range, early travel and movement forecast remain. Two other agents compared anonymous image pairs with reversed version order across views. Both preferred the [candidate](evidence/core88/early.png) for distinguishing manual steering from an active route. Both flagged weaker discoverability. The inset reviewer thought the muted button might be disabled. We restored the normal button and brightened the label. These comparisons concern our own builds only.

| Open ocean paused at 00:00 | 0.87 | 0.88 |
|---|---|---|
| 1280×720 chart | [Goal and dashed link](evidence/core87/opening.png) | [Later and circle](evidence/core88/manual.png) |
| Exterior | [Original inset](evidence/core87/exterior.png) | [Revised inset](evidence/core88/inset.png) |

A separate reader of the [early folded view](evidence/core88/narrow/early.png) correctly distinguished 017° and 16 kn ordered from 036° and 9 kn actual. The ETA and transit marker still raised questions. Below 1100 px the helm mode under the heading dial is hidden. The folded strip now names the mode during stage one. [Order](evidence/core88/narrow/compact.png) and [release](evidence/core88/narrow/released.png) preserve the objective. Releasing assistance leaves the last orders in place, so predicted entry can persist. A pause hint can still cover chart details.

The browser script reads the canvas labels, clicks early travel, folds the panel and releases assistance. It checks mode, task width and paused time at [1280×720](evidence/core88/route.json) and [1024×600](evidence/core88/narrow/route.json). The original test cleared the label trace after painting and timed out waiting for another paused frame. Resetting before each action fixes the test. A separate [late hold regression](evidence/core88/hold.json) covers cancelling and changing passage during a return.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
OUT=/tmp/route88z node tools/route88.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/route88zs node tools/route88.mjs
OUT=/tmp/hold88z node tools/hold86.mjs
```

## 0.89 · Underwater lighting

The same shaft pattern stayed prominent at 38 and 130 m. Independent reviewers flagged the regular spacing and poor stern separation. The [Cold Waters reference](COLD_VISUALS.md) supplies a cropped manual image of a bright water ceiling. It cannot establish visual parity.

The new shader uses the existing noise field to group shafts, fades direct light faster than skylight, and varies the tint of ambient light and fog with camera depth. The lighting coefficients are artistic choices. No vessel geometry, simulation or extra render pass changed. Compare the full [0.88](evidence/core88/inset.png) and [0.89](evidence/core89/inset.png) paused desktops or the [seven matched renderer scenes](evidence/core89/metrics.json). The waterline control was pixel-identical.

Two independent agents preferred the first variant in anonymous pairs but saw a green hull against blue water and lost underside detail. A third preferred the second variant's cooler hull. A fresh reviewer favored the final variant over the baseline for depth and opening silhouette, with slightly weaker separation under the bow in the quarter view. Shafts still look regular. The agents reviewed stills, not continuous motion. No external game was in the blind comparison.

| 130 m | Stern contrast | Keel contrast |
|---|---:|---:|
| [0.88](evidence/core89/old/deep.png) | 16.96 | 10.37 |
| [First](evidence/core89/first/deep.png) | 25.51 | 3.80 |
| [Second](evidence/core89/second/deep.png) | 22.31 | 6.07 |
| [Final](evidence/core89/new/deep.png) | 20.39 | 7.47 |

[Display luma samples](evidence/core89/luma.txt) compare fixed patches of hull and nearby water. These local differences are descriptive only. At 38 m the tradeoff reverses. Keel contrast rose from 17.06 to 23.30 and stern contrast fell from 15.06 to 12.84.

### Performance

Chromium 156, Linux SwiftShader, own boat at 960×540, high detail. Each run discards two warmups then alternates draw order across 16 pairs. Timing includes a synchronous pixel readback. The median of within-pair differences uses all 48 pairs at each depth. Each run column shows change between that run's two medians.

| Depth | Run 1 | Run 2 | Run 3 | Median paired cost |
|---|---:|---:|---:|---:|
| 38 m | [+12.6%](evidence/core89/perf89d-38) | [−7.9%](evidence/core89/perf89d-38-2) | [+21.0%](evidence/core89/perf89d-38-3) | +5.60 ms |
| 130 m | [−4.5%](evidence/core89/perf89d-130) | [+2.9%](evidence/core89/perf89d-130-2) | [+4.8%](evidence/core89/perf89d-130-3) | +1.65 ms |

Treat the shallow regression as open. Moving constant color math out of the fragment shader did not establish a speedup. These measurements cannot certify interactive frame rate on the target Mac.

### Reproduce

The paired scripts require the Git checkout including c7a0933. The luma tool requires Pillow. The comparison viewer uses the archived images and checks all seven pairs and both slider limits in Chromium. Local file navigation was blocked in the runner so the check loaded the HTML content directly.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
OUT=/tmp/route89 node tools/route88.mjs
BASE=c7a0933 LIGHTING=1 OUT=/tmp/sea89d node tools/cmp29.mjs
for run in 1 2 3; do
  for d in 38 130; do BASE=c7a0933 DEPTH=$d node tools/paired28.mjs; done
done
python3 tools/light89.py docs/evidence/core89/{old,first,second,new}/{opening,deep}.png
node tools/light89.mjs
```

## 0.90 · Moving water

The [single-frame identical-source control](evidence/core90/bench/aa90) gave a 20.2% difference between medians and a +6.7 ms median paired difference. The previous +5.6 ms result at 38 m cannot reliably isolate the 0.89 shader cost. [Four frames per readback](evidence/core90/bench/ctrl90) reduced the identical-source median difference to 1.3% and the paired difference to −0.86 ms. Both controls matter when interpreting the results below.

**Rejected trials.** Explicit texture levels changed a shallow frame. Limiting the change to the submerged shader and averaging ripple octaves failed the native override. An initial depth cutoff missed the opening camera. A height-dependent cutoff passed the images but improved only 15 of 32 paired batches, with a +0.14 ms median paired difference. [Trial logs](evidence/core90/trials/) retain these failures.

**Shipped change.** Keep horizontal samples across the light bands. In Balanced and Adaptive only, reduce the moving deep backdrop from half height to 40% with a floor of 216 rows capped at the old half height. At 960×540 that saves 20% of the background samples. The foreground keeps its original resolution. [Resize checks](evidence/core90/resize90) switched between 400×225 and 960×540 and native and reduced water. Tracked resource counts were stable after 32 cycles.

### Linux software render results

Each row combines two runs with opposite starting order and canvas assignment. Each run excludes six warmup pairs. Each timed pair uses four moving frames per participant and one synchronized readback each. Costs are divided by four before pairing. Negative values favor the candidate. The initial 38 m repeat and first 130 m run were launched close together, so the final isolated 38 m retest is the primary result. The initial variant lacked the small-buffer guard, which makes no difference at 960×540.

| Depth and build | Faster pairs | Median paired change | Logs |
|---|---:|---:|---|
| 38 m initial | 26/32 | −2.58 ms | [1](evidence/core90/bench/e90) · [2](evidence/core90/bench/e901) |
| 130 m initial | 30/32 | −2.23 ms | [1](evidence/core90/bench/z90) · [2](evidence/core90/bench/z901) |
| 38 m final | 25/32 | −2.06 ms | [1](evidence/core90/bench/final90) · [2](evidence/core90/bench/final901) |

The final 38 m medians were 53.89 and 51.74 ms. The improvement is modest and host-specific. This test does not establish M2 performance, full recovery of any 0.89 regression, or a change in High mode.

### Image and motion checks

A blind agent found no visible preference between the [old](evidence/core90/old/bow.png) and [new](evidence/core90/new/bow.png) views. [Nine matched scenes](evidence/core90/metrics.json) showed no pixel changes in waterline, shallow, native, paused or forced captures. The largest mean RGB difference was 0.234 on a 0–255 scale. A [36-frame synthetic sweep](evidence/core90/dive.json) moves from 29 to 37.75 m in 0.25 m steps at 12 samples per simulated second. The largest mean difference was 0.240. A separate reviewer measured average absolute RGB change between frames over the top 80 rows. It fell from 1.482 to 1.245. Reduced variation includes lost fine motion as well as any noise reduction. The preview MP4 is compressed. Measurements use the raw frames. The packaged game also passed the [paused navigation walkthrough](evidence/core90/route.json).

### Reproduce

The paired tests require Git history. Use a quiet machine and run each command sequentially. The clip requires FFmpeg with drawtext and libx264.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/resize29.mjs
OUT=/tmp/r90 node tools/route88.mjs
export BASE=e6f6a19
OUT=/tmp/f90 node tools/cmp29.mjs
DIVE=1 OUT=/tmp/dive90 node tools/cmp29.mjs
bash tools/dive90.sh
CONTROL=1 BATCH=4 node tools/paired28.mjs
for d in 38 130; do
  for r in 1 ''; do DEPTH=$d REVERSE=$r BATCH=4 node tools/paired28.mjs > /tmp/run-$d-$r.log; done
  python3 tools/timing90.py /tmp/run-$d-*.log
done
```

## 0.91 · Route speeds

An independent navigation reviewer found that W1 could falsely warn of failure at the deadline. A second flagged the minimum speed increase in the [0.90 review](evidence/core91/baseline/default.png). The new review compares the current positive order with 12, 16, 22 and 28 kn, removing duplicates. The old default is still selected when the review opens. A repair lock and an on-station stop are respected. Coastal drill keeps its existing interaction.

The [proposed order](evidence/core91/fast.png) changes the chart, turn timing, first cooldown, projected passage entry after W1 and first possible hold finish. The forecast uses public traffic windows and assumes eligibility for the hold and no new incidents. A known interruption with no reliable end leaves completion uncertain. The simulation can still end early. In an initial seed 1987 trial new flooding ended the run at 14:15. The isolated movement test below grants eligibility and suppresses new incidents to check the stated assumption.

### Simulation evidence

Seed 1987, Open ocean, W1 at [200, 350] in chart coordinates. This fixture uses a different waypoint from the browser captures. Each speed was applied through the live order path and advanced one second at a time. The finish and first cooldown matched all five projections.

| Order | First cooldown | Hold complete |
|---|---|---|
| 9 kn | — | Missed deadline |
| 12 kn | — | 21:11 |
| 16 kn | — | 15:59 |
| 22 kn | 00:53 | 18:23 |
| 28 kn | 00:43 | 18:06 |

Seed 6 at 28 kn had three seconds of credit at 14:38. Traffic reset the hold at 14:39. Reopening at 16:09 counted as second one and the hold finished at 16:20. In a synthetic seed 118 boundary case, eleven ticks of an active hold remained at 21:49. The passage was already occupied by the player and W1 lay beyond it. The new check correctly allows a finish at 22:00 even without a forecast arrival after the turn. The civilian window was uncertain, so the preview avoided a precise promise. The actual run finished at 22:00.

### Browser and criticism

A fresh agent found the [early comparison](evidence/core91/early/default.png) ambiguous about cooldowns and the inclusive hold clock. Another correctly explained the delay after the first revision but found the selected speed too easy to confuse with the active order. The review now names the current and proposed orders separately and repeats the speed on acceptance. The first [small dialog](evidence/core91/early/clipped.png) clipped the buttons and a [folded revision](evidence/core91/early/overlap.png) overlapped the table. The [narrow panel](evidence/core91/narrow/fast.png) and [folded view](evidence/core91/folded.png) were rechecked with hit testing and visual inspection.

The [1280×720](evidence/core91/speed.json) and [1024×600](evidence/core91/narrow/speed.json) runs select 9 and 28 kn, cancel, then confirm 12 kn. The journal contains the opening row, W1 and one speed order. Both continue from a reload with W1 and the chosen speed, then go direct at 16 kn. Separate [legacy](evidence/core91/legacy.txt) and [journal](evidence/core91/verify.txt) checks ran before the final label and layout changes.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
BASELINE=1 BUILD=../Abyss-0.90.0.html OUT=/tmp/base91 node tools/speed91.mjs
OUT=/tmp/s91d node tools/speed91.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/n91d node tools/speed91.mjs
OUT=/tmp/detour91 node tools/detour55.mjs
```

## 0.92 · Brake at W1

The [prior screen](evidence/core91/default.png) treated every waypoint as a turn toward the passage. A player wanting to wait had to catch that turn manually. Open ocean now offers a choice. Continue remains the default. Brake at W1 releases auto helm at the waypoint or on a wide pass, then lets the boat coast. The [preview](evidence/core92/preview.png) compares when and where the boat will come to rest under current conditions. The [accepted order](evidence/core92/accepted.png) retains the selected estimate.

### Results and limitations

- The [long run](evidence/core92/brake.json) at 1280×720 retained the order after reload. At 16 kn the predicted resting point was 70 m north of W1. Braking began at 06:27 and rest followed at 06:59, matching both times. The [short run](evidence/core92/narrow/brake.json) at 1024×600 matched 00:38 and 01:10 with a forecast of 74 m NE. Browser checks cover speed choice, cancellation, moving the waypoint, reload and manual restart. Final position is checked in simulation fixtures.
- The first browser scripts expected zero or one [interruption](evidence/core92/early/interruptions.json). Next event correctly paused for Bergen engine trouble at 02:12, its resolution at 05:33 and helm damage at 06:15. The revised script records intervening events and checks that the plan survives.
- At (200,350), the 16 kn fixture started braking at 00:45 and stopped at 01:17, 71 m NE. The 9 and 28 kn forecasts ended 17 m SW and 331 m NE respectively. At (200,0) the boat passed wide by 76 m at 00:33 and stopped 156 m away at 01:05. Tests cover replay across handoff and rest, immediate arrival and the clock limit.
- An independent reviewer read the [early wording](evidence/core92/early/preview.png) as a precise stop. We changed the verb, added direction to the offset, kept the estimate visible after confirmation and kept speed units together. A narrow-screen review identified both times and the projected position. The dialog still partially covers the underlying Outer Reach status. After acceptance the countdown to braking is on the chart.
- 469 tests passed. [Legacy saves](evidence/core92/legacy.txt), [journal checks](evidence/core92/verify.txt) and [ordinary waypoint handoff](evidence/core92/through.txt) passed. Older versions cannot read journals containing the new brake order. Standalone startup had zero external requests and zero script errors. These are automated Chromium runs and agent reviews. Human player comprehension, competitive parity and M2 performance remain unverified.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
OUT=/tmp/way92 node tools/waypoint36.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/nstop92e node tools/brake92.mjs
LONG=1 OUT=/tmp/stop92f node tools/brake92.mjs
```

## 0.93 · Pump priority

In the [previous build](evidence/core93/before/1280-auto.png), the player could see local water but could only run shared pumps on automatic. An independent crew reviewer proposed choosing which workroom to free first. We kept the same total flow, with Auto as the default, and added Drive, Helm and Trim priorities on both damage decks. Priority lasts until changed or pumping stops. An empty priority room redirects drainage to the fullest room. Support access tracks water below 50% in the linked compartment. A room can be open without enough crew time for its job.

### Paired run

Open ocean 1987, patch at 13:15 and start pumping at 13:45. The initial 85% water distribution is 155, 200 and 155 out of 200 per compartment. The following times are observed seconds to first access over 120 simulation ticks. Each matches the in-game estimate. A dash means still closed after two minutes.

| Order | Workshop | Quarters | Stores |
|---|---:|---:|---:|
| Auto | 105 | 107 | 106 |
| Drive | 28 | — | — |
| Helm | — | 51 | — |
| Trim | — | — | 28 |

With no further orders all four runs drain at the same rate. In a second test, choosing Trim and assigning Stores as soon as it reopens leaves 264/600 water at 14:43. Auto alone leaves 394/600. The Stores assignment consumes 30 of 60 crew seconds. At 15:43 both runs have access to Workshop, but only the automatic run retains the 45 seconds required to make a kit. This comparison combines pumping with a follow-up assignment. The forecast assumes current orders and excludes future incidents.

### Desktop review

Compare [Auto](evidence/core93/1280-auto.png), [Trim](evidence/core93/1280-trim.png) and [Support](evidence/core93/1280-support.png). A reviewer read the time difference correctly but flagged the [early wrapping](evidence/core93/early/1280-trim.png). The note now fits on a single line even at [1024×600](evidence/core93/1024-auto.png). The order status names the selected priority. The cutaway still shows stationary crew in flooded rooms. The original browser script waited for a save without acknowledging replacement of its fixture. The corrected [browser run](evidence/core93/report.json) selects Trim on both decks, restores Auto, saves Trim, reloads and verifies the live countdown. Simulation tests cover actual reopening, assignment, replay and loss of access to later jobs. No human usability or M2 result.

Two reviewers reproduced modified keyboard events changing the time rate in 0.92. The menu, helm and drydock viewer now leave modified, composing and already handled keys alone. The priority selector keeps native typeahead. Modified shortcut tests dispatch synthetic DOM events and cannot establish OS interception behavior.

[Historical inputs](evidence/core93/legacy.txt) and [backup checks](evidence/core93/verify.txt) passed. Older versions cannot read a journal containing pumpFocus. Run the legacy comparison in a Git checkout with the pinned revisions.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/legacy51.mjs
node tools/verify76.mjs
node tools/bind93.mjs
BASELINE=1 BUILD=../Abyss-0.92.0.html OUT=/tmp/base93 node tools/pump93.mjs
OUT=/tmp/pump93f node tools/pump93.mjs
```

## 0.94 · Workroom reopening

The [previous main deck](evidence/core93/1280-auto.png) and [support deck](evidence/core93/1280-support.png) left five sailors visibly standing underwater. To keep the static room batches and ray picking intact we build each occupant last and omit its triangles when the room floods. Tests check two room meshes per bay and reversible visibility with no new geometry. Main figures withdraw at 25% local water, roughly waist level in this set. Support figures follow the existing 50% closure of the linked main compartment. This is a visual convention. Assigned crew progress is a separate simulation state.

### Live test and criticism

In Open ocean 1987, the automated [Chromium run](evidence/core94/report.json) restores 13:45 with the pumps running. It prioritizes Trim, switches deck, leaves the sheet and uses Next event. The game [pauses at 14:13](evidence/core94/reopened.png) after 28 seconds for the first usable Stores tick. Shift+D opens support and Stores accepts the assignment. The new stop requires explicit pump priority, idle support and a newly available job. Ordinary reports can pause earlier.

An independent reviewer compared 1280×720 captures using the [Cold Waters manual page 38 study](COLD_VISUALS.md). That reference is a labeled diagram. This is internal criticism, with no claim of a comparative win.

- [Main deck](evidence/core94/flooded.png) · Drive gauges and Helm hatch remain visible without submerged bodies. Trim has no figure. Its bunks and lockers are unchanged.
- [Support deck](evidence/core94/support.png) · Workshop drawers, Quarters ladder and table, and four pale Stores containers remain. All three rooms are closed.
- [Reopening](evidence/core94/drained.png) and [focused view](evidence/core94/stores.png) · Only Stores regains its sailor, about 65 pixels tall in overview and 85 in focus. Warm practical lights distinguish it from the blue flood tint. Materials and room dimensions are unchanged. The static figure lacks facial detail. The focused room leaves space at the right edge. A dry support room beside a linked 49% water label can still confuse players. Only overflow appears upstairs. No walking animation or new angled review of each bay.

Ocean seed 0 gives a second regression. Assign Workshop at 05:52, start pumps at 05:59. Progress holds at two seconds from 05:55 through 06:01 and resumes at 06:02. The figure disappears and returns on those exact simulation ticks. The test checks the mesh draw range, independently of screenshot comparisons.

### Failure recovery

Forced WebGL loss after inspecting Workshop cleared stale camera coordinates and preserved the [Stores assignment](evidence/core94/plan.png). A separate [browser test](evidence/core94/fallback/report.json) blocked the 3D module and then ran the offline build without WebGL. Both paths supported deck switching, live closure and pause. An initial 4.5 second wait timed out on the software renderer. We advanced the paused browser clock and allowed up to 30 seconds for readiness. [Checks](evidence/core94/checks.txt) cover 478 tests and offline startup. Human comprehension and target Mac performance remain open.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/rooms94.mjs
node tools/fallback94.mjs
```

## 0.95 · Compare pump choices

The earlier pump panel required issuing orders to see when another priority would reopen a room. It also reported a linked compartment's water beside a dry room. The new panel previews the time for each closed room on its own button. The line below shows all three estimates for the active order. These assume current conditions over at most 120 seconds. A priority changes which room drains first and leaves the total pumping rate unchanged.

In [Open ocean 1987 at 13:45](evidence/core95/narrow/workshop.png), Auto gives Workshop in 105 seconds. Prioritizing Drive gives Workshop in 28 seconds. The visible 55% overflow corresponds to 155 units of water in Drive, displayed as 77% after rounding down. Support closes at exactly 100 units, before visible overflow begins. At [14:13](evidence/core95/stores.png) Stores reads Dry and Open while Trim reads 49%. The [browser run](evidence/core95/report.json) then assigns the crew and forces loss of the WebGL context. The [2D plan](evidence/core95/plan.png) retains the order.

### Camera and desktop review

Compare the [previous Stores view](evidence/core94/stores.png) and [current view](evidence/core95/stores.png) at 1280×720 and 14:13. The contiguous right margin of background RGB (8,18,22), measured from x=1168 at y=175, 200, 220 and 240, shrank from 155 to 13 pixels at every sample. The camera now considers aspect ratio and the projected end wall at the current angle. No meshes or lighting changed. The first numeric test required a narrow margin even when the full set fit with room to spare. The revised check calculates the expected unavoidable margin at each size and angle.

A reviewer found the [first 1024×600 layout](evidence/core95/early/stores.png) cut off the selected job and threshold. Reduced spacing kept the actions visible in the [revision](evidence/core95/narrow/stores.png). An independent reviewer could follow focus through both [Workshop](evidence/core95/narrow/workshop-drag.png) and [Stores](evidence/core95/narrow/stores-drag.png) drags. All four [narrow captures](evidence/core95/narrow/report.json) passed text boundary and panel overflow checks. Clicking the projected room centre cleared focus in both cases. The opposite end can clip while turning, and the camera hint can be faint over bright water.

### Checks

[481 tests passed](evidence/core95/checks.txt). The [fallback test](evidence/core95/fallback/report.json) exercises a failed module download and disabled WebGL. A 30-second screenshot timeout occurred during parallel software rendering after deck assertions. The repeat allows 90 seconds for capture. The browser checks cover scripted interactions. Human comprehension, M2 frame rates and comparative wins remain unverified.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
OUT=/tmp/angle95f node tools/angle95.mjs
OUT=/tmp/rooms95f node tools/rooms94.mjs
OUT=/tmp/fall95b node tools/fallback94.mjs
```

## 0.96 · Random crossing

The [0.95 title](evidence/core96/before/title.png) put the variable crossing behind the planner. Across 128 passive starts in each mode the original Open ocean convoy displayed engine trouble every time. Convoy crossing did so 59 times. See the [reassessment](gap51/current.md). We retained the original default to preserve the repeatable start and exposed an alternative [one-step launch](evidence/core96/selected.png) for the already playable variation. Choosing Outer reach and automatic helm gives the civilian crossing a direct connection to the player's return. The clock starts paused. No changes to simulation or journal format.

A reviewer understood the opening goal and timer but mistook the [early route message](evidence/core96/early/chart.png) for a change they had made. The [revised chart](evidence/core96/chart.png) names the initial route and labels distance to its centre separately from the roster. ETA is the earliest forecast circle entry. The numerical distance itself is unchanged.

[Keyboard at 1280×720](evidence/core96/report.json) drew encounter 124129 and paused for damage at 05:50. [Pointer at 1024×600](evidence/core96/narrow/report.json) drew 540941 and paused for a convoy update at 06:06. Both began paused, ran one second, saved, reloaded with the same helm and route, and used Next event. A new seed is drawn on each start. Exact times vary. These runs and the separate save-and-leave check precede the final CSS rule for two or more optional save rows.

The old keyboard tests expected Coastal drill directly below Open ocean. We updated the expected order and retained the continuation and campaign checks. A six-size menu test exposed a 1.71 px overlap with all optional rows visible at 1280×720. Reduced line height only in the multi-save state gave 26.93 px clearance there and at least 19.98 px across the six desktops. [Final checks](evidence/core96/checks.txt). No paired retail trial, human preference result or target Mac performance claim.

The same passive sample reached a minimum chart separation of 26.81 m from Puffin in Crossing Outer seed 17 at 12:46 and 38 m depth. Three of 128 runs went below 100 m horizontally. Vertical displacement is excluded from these distances. Review motion and scale before drawing any collision conclusion.

```sh
npm test
npm run build
npm run offline
node tools/menu84.mjs
node tools/standalone.js
node tools/save-leave.mjs
BASELINE=1 BUILD=../Abyss-0.95.0.html OUT=/tmp/base96 node tools/quick96.mjs
OUT=/tmp/quick96f node tools/quick96.mjs
WIDTH=1024 HEIGHT=600 OUT=/tmp/nquick96f node tools/quick96.mjs
node tools/world-gap51.mjs
node tools/world-gap51.mjs --crossing
node tools/world-gap51.mjs --crossing --outer
node tools/decision-gap51.mjs
python3 tools/study52.py
```

## 0.97 · Closed passage waits

The [results](gap51/routing.md) cover 2,304 automated runs. Both median waits were zero in every comparison, so the promised reduction was unproven. No route tuning. A reviewer mistook the [first duration](evidence/core97/early/1280-wait.png) for clock time. Compare the [previous debrief](evidence/core97/before/1024-final.png) with the [revised log](evidence/core97/1024-wait.png). It names the remaining closure after the convoy leaves. Nearby chart markers can still overlap.

A reconstructed end save for encounter 385 exercises the last second and review controls at 1024×600 and 1280×720. [Browser results](evidence/core97/review.json), [hold resets](evidence/core97/hold.json) and [checks](evidence/core97/checks.txt). Human usability and M2 performance remain unverified. Baseline capture requires the previous standalone file.

```sh
for block in diagnosis comparison replication; do node tools/routes97.mjs "$block" >"/tmp/$block.json"; done
node tools/parity42.mjs >/tmp/par97
cmp /tmp/par97 docs/evidence/core42/parity.json
npm test
npm run build
npm run offline
node tools/standalone.js
BASELINE=1 BUILD=../Abyss-0.96.0.html OUT=/tmp/base97 node tools/wait97.mjs
OUT=/tmp/wait97f node tools/wait97.mjs
OUT=/tmp/hold97 node tools/hold85.mjs
python3 tools/study52.py
```

## 0.98 · Passage close-up

Two agent reviews of [0.97](evidence/core97/1024-wait.png) flagged overlapping markers and the conflicting “All clear” reading. A text callout alone could explain a closure but could not show how far Sable had moved. The chosen close-up retains the overview, enlarges the selected circle and labels the boat condition separately. See the [selected-time sequence](gap51/routing.md#read-the-passage-at-the-selected-second).

The first placement rule failed in Chromium at 1176 s. It reserved horizontal room for the compass even below it. Allowing the lower-left slot under the compass fixed this case. An independent agent read the [early label](evidence/core98/early.png) as a possible name for the red dot. The final label explicitly names the blocker. The dot still coincides with the end square when stationary. The inset can be absent on crowded tracks. This was an internal scripted comparison, with no independent human trials or M2 performance measurements.

Use the 0.97 encounter 385 save. Check 978 s, 1080 s, 1165 s and 1176 s, then confirm that returning to 978 s restores the same text. Compare [browser readings](evidence/core98/review.json), [lost holds](evidence/core98/hold.json) and [checks](evidence/core98/checks.txt).

```sh
npm test
npm run build
npm run offline
DETAIL=1 OUT=/tmp/final98 node tools/wait97.mjs
OUT=/tmp/hold98 node tools/hold85.mjs
node tools/standalone.js
python3 tools/study52.py
```

## 0.99 · Passage estimates

The previous comparison made the difference in entry times the most prominent number. We considered dropping that difference entirely. Keeping both reveals why a slower approach can finish sooner. [Study and measurements](gap51/routing.md#which-passage-finishes-first) cover the 768 initial warnings and three branches after the North drive fault. No change to voyage rules. The experiment measures estimates, not player comprehension.

The [first revision](evidence/core99/early/1280-before.png) wrapped the finish comparison and placed the [drive cap](evidence/core99/early/1280-after.png) under a single route. An independent agent correctly interpreted the reversal and flagged both problems. The revised check requires a one-line finish comparison for encounter 385 and locates the speed limit in the shared header.

The Chromium script loads two reconstructed saves of encounter 385, opens Switch passage from the paused chart at 09:12 and 16:20, resizes to 1024×600 from 1280×720 and closes the review. [Baseline](evidence/core99/baseline/review.json), [candidate](evidence/core99/review.json), [checks](evidence/core99/checks.txt). Full recovery and timeout branches run in Node. Human play, cross-platform layout and M2 performance remain unverified.

```sh
node tools/delta99.mjs >/tmp/delta99-check.json
cmp /tmp/delta99-check.json docs/evidence/core99/delta99.json
npm test
npm run build
npm run offline
node tools/standalone.js
BASELINE=1 BUILD=../Abyss-0.98.0.html OUT=/tmp/old99 node tools/outlook99.mjs
OUT=/tmp/final99 node tools/outlook99.mjs
python3 tools/study52.py
```

## 0.100 · Retry a decision

[Current priorities](gap51/priorities.md) supersede the earlier release order. [The opening audit](evidence/core100/briefs.json) checks two modes with 96 seeds each. Mission diversity is still the largest unresolved design problem.

Restarting from zero makes it costly to test a late choice. Retry rebuilds the journal up to the selected second, including departure setup but excluding that second's player inputs. It checks the reconstructed review frame before leaving the debrief. A mismatched frame, overlong journal or terminal sample cannot start a retry. Branches leave the original save untouched. The previous debrief is no longer available after leaving it. Branches do not form a persistent tree.

[Early retry](evidence/core100/early/1280-retry.png) restored 16:18 but compressed the crossing into a wide chart. The reviewer found the two restart labels ambiguous. The revision labels the full restart 00:00 and uses the existing civilian pair framing on a blocked outer crossing. [Final browser checks](evidence/core100/retry/review.json) resume at 16:18 from encounter 385, preserve the exact save string and advance to 16:20 at both desktop sizes. The Node branch test also reproduces the 09:12 checkpoint exactly, changes the outcome and verifies a new speed order can be saved and loaded.

Compare [0.99](evidence/core100/baseline/review.json) with [persistent layout](evidence/core100/layout/review.json). H, O and M control helm size, sidebar visibility and exterior inset width. The script checks default and customized controls, a narrow viewport, returning to full size, reloading the page, continuing a saved voyage, exterior framing and resetting the choices. Explicit layout changes use browser preferences independent of the input journal. Older saves and their orders stay unchanged. [Build checks](evidence/core100/checks.txt) and [performance limitations](PERFORMANCE.md) accompany the captures. These were automated exercises with agent criticism. No human preference or parity claim follows.

```sh
node tools/briefs100.mjs
npm test
npm run build
npm run offline
node tools/standalone.js
BASELINE=1 BUILD=../Abyss-0.99.0.html OUT=/tmp/base-layout100 node tools/layout100.mjs
OUT=/tmp/layout100-final node tools/layout100.mjs
OUT=/tmp/retry100f node tools/retry100.mjs
node tools/desktop-perf.mjs --smoke --out=/tmp/perf100f.json
python3 tools/study52.py
```

## 0.101 · Changes of orders

Read [the assignment test](gap51/dispatch.md) for methods and results. The control remains in Plan battle → Convoy crossing → Standard. Early recall and Watch relief are navigation exercises. Sealed orders selects between those two by encounter number. The original assignment, a published movement order and an order held until 01:00 are deliberately separate choices. These trials establish that a changed instruction affects the voyage. A stationary departure circle and a single binary update are a long way from independent group behavior.

The [first chart](evidence/core101/early/1280-sealed-chart.png) let Sable obscure the ring. The [first debrief](evidence/core101/early/1280-sealed-missed.png) omitted the position check. An independent agent flagged both. The revised chart starts closer, labels the 900 m requirement and returns to voyage scale at 03:00 unless the player changes framing. The [revised debrief](evidence/core101/1280-sealed-missed.png) shows the boundary and actual distance. After further review the planner gained the ring and a position estimate based on the initial helm orders. The live watch line separates the requirement from the current distance.

[Browser trials](evidence/core101/review.json) cover three choices × two desktop sizes with Auto and Outer reach on encounter 1987. The runs follow orders through the check at 03:00. The fixed straight departure intentionally misses two handovers and clears the recall check at each size. [View continuity](evidence/core101/views/review.json) compares the briefing, exterior and chart at the same paused second. Simulation tests cover later outcomes, saves and retries. [Checks](evidence/core101/checks.txt). No direct human comparison, live reference play, two-hour soak or M2 verification.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
OUT=/tmp/patrol101h node tools/patrol101.mjs
OUT=/tmp/dutyviews101h node tools/dutyviews101.mjs
node tools/duty101.mjs >/tmp/matchedverify101.json
node tools/sealed101.mjs >/tmp/sealedverify101.json
node tools/sealed-check101.mjs >/tmp/checkverify101.json
cmp /tmp/matchedverify101.json docs/evidence/core101/matched.json
cmp /tmp/sealedverify101.json docs/evidence/core101/sealed.json
cmp /tmp/checkverify101.json docs/evidence/core101/replication.json
python3 tools/study52.py
```

## 0.102 · Fixed formation, crossing 371

[Results, reviewers and losses](gap51/water.md) · [Decision roadmap](gap51/next.md). Separate specialists diagnosed spray, captured Chromium and selected pixel regions on the baseline. Six fresh blinded reviewers across two iterations compared stills. Another reviewer checked the duty rule. No models changed. Retained the second iteration for less repetitive waves despite weaker sampled wake contrast. No external playtest.

Run npm test, npm run build, npm run offline and node tools/standalone.js. From the repository root use BUILD=../Abyss-0.101.0.html OUT=/tmp/control node tools/foam102.mjs and OUT=/tmp/revision node tools/foam102.mjs. Compare with python3 tools/foam102.py /tmp/control /tmp/revision (Pillow). To repeat the review run python3 tools/blind102.py /tmp/control /tmp/revision /tmp/pairs and withhold stdout from judges. Show A then B, B then A or alternate by elapsed time. Ask which ships moved, which look stopped and which water looks more natural, allowing ties. The first round retains numeric results only. Reproduce the final measurements directly with python3 tools/foam102.py docs/evidence/core102/baseline docs/evidence/core102/revision.

## 0.103 · Bergen and Bergen held

[Paired trials, limitations and images](gap51/bergen.md). Independent agents handled planner, chart, saves, trials, browser checks and design criticism. The critic found seed 0. An immediate cancellation on late arrival could leave too little time to clear station, so the new rule extends a watch until actual arrival or shore relief. A first test run failed on an unassigned crossing. Added a guard and repeated the suite.

Reproduce with npm test, npm run build, npm run offline, node tools/standalone.js, node tools/paired103.mjs, OUT=/tmp/pairs node tools/berth103.mjs and LATE=1 WIDTH=1280 OUT=/tmp/late node tools/berth103.mjs. Captures and hashes in docs/evidence/core103 distinguish the first candidate from the release. No new or modified models. M2, human comparison and continuous play remain open.

## 0.104 · One booking per sailing

[Results, losses and chart changes](gap51/slots.md). Specialists reviewed timing and a stronger early restart, implemented planner and booking logic, tested serialization, ran paired scripts and checked the browser. Two new readers reviewed the offer. Pre-release captures retain the stale ring and unclear time units. No vessel models changed. Untested areas include human decision quality, M2 performance, extended sessions and whether players can follow the changing duty without opening the chart.

Run npm test, npm run build, npm run offline and node tools/standalone.js. Use SEED=70019 SIDE=north node tools/slot104.mjs and SEED=70001 SIDE=outer node tools/slot104.mjs for desktop checks. Run node tools/slots104.mjs > /tmp/slots104.json then node tools/estimate104.mjs /tmp/slots104.json and node tools/schedule104.mjs. The booking check tests the same instant before and after signing. The 01:00 replay frame precedes the input and the 01:01 frame includes the commitment. The direct simulation rejects an unsigned advance, while the interactive clock reopens the booking panel. A regression test initially expected a replay failure after advancing unsigned. It now checks immediate refusal and rejection of the completed state as an ongoing save.

## 0.105 · Watch history

[Comparison and known limits](gap51/history.md). Specialists independently checked producer coverage, journal replay, the depth plot, desktop layout, shortcut conflicts and browser interaction. One blinded reader assessed the first revision. No model changes. A first browser assertion included the stale cursor of a closed dialog. The harness now reads only a visible cursor. A CSS ordering issue hid the latest report on short desktops. The final test requires it to be visible.

Run npm test, npm run build, npm run offline and node tools/standalone.js. Then BASE=1 node tools/log105.mjs uses the 0.104 standalone alongside the checkout. OUT=/tmp/final105 node tools/log105.mjs and WIDTH=1920 OUT=/tmp/wide105 node tools/log105.mjs run the new edition. Use HISTORY=1 STRICT=1 OUT=/tmp/releaseDesk105 node tools/desk67.mjs to check the Open ocean controls, held and running clocks and original panel ownership. These are scripted Chromium checks with a controlled clock. No hardware frame rate is inferred.

## 0.106 · Depth orders beside a held scene

Run npm run build, npm run offline, npm test and node tools/standalone.js. All 535 tests passed, including a prior v9 journal. Standalone Chromium reported no external requests or script errors. See [checks](evidence/core106/checks.txt).

Run BASE=1 BUILD=../Abyss-0.105.0.html node tools/scene106.mjs with the archived build. Run node tools/scene106.mjs for the current one, WIDTH=1920 OUT=/tmp/wide106 node tools/log105.mjs for desktop controls and node tools/trace106.mjs for SVG generation. The [study](gap51/depth.md) documents the scenario, two blinded internal readings, occlusion, performance scope and remaining overlap. No human competitive test or M2 benchmark.

## 0.107 · Pilot exchange

See the [protocol, scores and criticisms](gap51/exchange.md) and [checks](evidence/core107/checks.txt). Run npm test, npm run build, npm run offline and node tools/standalone.js. Confirm the previous control with node tools/slots104.mjs and compare with docs/evidence/core104/slots.json. Run these commands from the project root.

```sh
node tools/exchange107.mjs > /tmp/pairs107.json
FAST=1 node tools/exchange107.mjs > /tmp/fast107.json
node tools/opening107.mjs /tmp/pairs107.json
SEED=70018 SIDE=north OUT=/tmp/keep107 node tools/desk107.mjs
SEED=70019 SIDE=outer OUT=/tmp/change107 node tools/desk107.mjs
```

The two Chromium runs cover departure, signing, reopening, confirmation, brief and watch log. Node checks full outcomes, v11 compatibility, v12 replay, retry at adjacent seconds and forged orders. No new 3D models. No target hardware or human preference claims.

## 0.108 · Crew drill

[Study and screenshots](gap51/crew.md) · [Checks](evidence/core108/checks.txt). Run npm run build, npm run offline, npm test and node tools/standalone.js. The captures use 1280 × 720 Chromium with a controlled clock. Each review file includes the build hash. The two drill branches enter through the planner. The remaining flows restore replay fixtures.

```sh
OUT=/tmp/drill108 node tools/drill108.mjs
KIT=1 OUT=/tmp/kit108 node tools/drill108.mjs
OUT=/tmp/held108 node tools/crewdesk108.mjs
OUT=/tmp/short108 node tools/short108.mjs
OUT=/tmp/switch108 node tools/reassign108.mjs
node tools/actual108.mjs
node tools/crew108.mjs
HORIZON=240 node tools/crew108.mjs
```

For the last three browser flows repeat with BASE=1 BUILD=../Abyss-0.107.0.html and a different OUT directory. The historical packet tests cover both v1 and v2. The new crew fields are reconstructed on replay. No models changed. Mac performance, human comparisons and campaign consequences remain untested.

## 0.109 · Crew decisions in the debrief

Read the [current roadmap](gap51/brief.md) and [end-of-encounter findings](gap51/after.md). Run npm test, npm run build, npm run offline and node tools/standalone.js. See [build checks](evidence/core109/checks.txt). No model changes.

```sh
node tools/open109.mjs
node tools/end109.mjs
BASE=1 OUT=/tmp/review109a node tools/review109.mjs
OUT=/tmp/review109d node tools/review109.mjs
OUT=/tmp/route109 node tools/retry100.mjs
python3 tools/study52.py
node tools/study109.mjs
```

The paired browser test uses one v1 save, samples the last tick in Chromium and retries the crew choice without replacing the checkpoint. The earlier route retry passed at 1280 × 720 and 1024 × 600 on the intermediate build before the crew label revision. The final crew retry passed at 1280 × 720. Two anonymized internal readings motivated the explicit retry label. Full simulation runs exercised crew choices in isolation. No mission success claim follows from those trials.

The cloud browser blocked direct file URL navigation. The study check used the complete standalone HTML in memory, opened and closed a capture, tested chapter navigation and a JSON download and checked internal targets. No requests left the browser. Direct local-file launch on the target Mac remains untested.

## 0.110 · Open ocean

554 Node tests passed. Production build, offline package and standalone Chromium test passed. The [browser trace](evidence/core110/incident.json) covers chart to ship reports and both exterior subjects at 1280 × 720. Planner checks showed no clipped controls at 1024 × 600, 1280 × 720 or 1920 × 1080. [Matched civilian forecasts](gap51/sailing.md) moved 131 finish times out of 672 without reversing speed rankings. Automated checks only. No complete mission or hardware benchmark in this comparison.

## 0.111 · Pilot reassignment

The [matched runs](gap51/return.md) record the civilian forecast, unattended losses and managed returns. The original 240-second backup experiment allowed always choosing the staffed lane. A reader of the pending and transfer frames understood the changed requirement but interpreted Locked as preventing diversion. Changed that label to Step 2 and stated what triggers transfer. The reader has not evaluated the revision. A legacy gate comparison initially failed after changing the planner default. Kept the older boolean plan query on v13 and made the departure screen request v14 explicitly. Regression coverage includes 96 planned gate pairs and timed journal replay.

## 0.112 · Sealed watch

579 tests passed. Production build, offline package and standalone Chromium passed. [Release playthrough and paired policies](gap51/watch.md) cover a complete Gale #15 watch at 1280 × 720, 96 tuning departures and 384 additional watch departures. An independent reader missed the reason the required hold changed. Added the pilot transfer beside the passage result, then replayed the whole patrol. No follow-up human comprehension measurement. To bundle the study with the project folder run `python3 tools/study52.py --linked`. Omit the flag for an embedded copy.

## 0.113 · Return from inspection

585 tests passed. Production and offline builds succeeded. The [paired inspection runs](gap51/inspection.md) show 0.112 losing chart scale and moving exterior labels by up to 44 pixels. Returning with the button or R now matches the paused chart crop at both 1280 × 720 and 1920 × 1080. The fixed exterior frame restored all three labels exactly at both resolutions. A live test preserved a new pause at 4× and resumed tracking when the inset widened. An independent agent found the return control and flagged conflicting camera labels. No human usability or target hardware measurements.

## 0.114 · Live convoy report

The earlier report held the scene. A report inside the roster leaves the clock available and keeps the camera subject independent. In [both browser runs](gap51/inspection.md), the report updated during 4× play and paused changes left all ship label positions unchanged. Keyboard typeahead selected Bergen, switching event cuts kept the frame fixed in this test, and Off hid the panel. An independent reader identified the report subject but missed the convoy's relevance. Test a delay and the connection to the mission next. All 585 Node tests, production build, offline package and standalone Chromium passed. No new human or target hardware evidence.

## 0.115 · Delay and pilot decision

[Matched saved excerpts](gap51/consequence.md) compare the 0.114 live report with conditional and final hold times. The alternative of simply showing a delay timer left an independent reader unable to connect Fjord to North. The first revision lacked a named destination and late outcome. Adding those lines initially pushed the event text below the visible area. Tightened short desktop spacing and added a panel scroll assertion. Five new regression tests cover conditional and final reports, save replay, protected holds and actual occupancy. 590 Node tests passed, as did production, offline and standalone checks. The 96 unattended starts describe observed world events only.

## 0.116 · Choose the next assignment

[Assignment trial](gap51/choice.md). The first two readers chose scenario controls on the old and first revised screens. A fresh reader identified the assignment and reroll controls once both groups were labeled. A debrief reader still confused the assignment with the initial pause. Added the watch decision time to the final caption. No human preference measurement.

The planner check used a stale viewport in its first coordinate assertion after resizing to 1920. The harness now reads the current viewport. The release run exercised 30 random draws, typeahead through an intermediate watch number, invalid input, planner focus and 1024 × 600, 1280 × 720 and 1920 × 1080 layouts. The title test also exercised six viewport sizes. The planner now commits typed numbers when editing finishes to avoid overwriting the other assignment with a partial number. Unit tests check unsigned bounds, uniform draw exclusions, actual weather categories, both passage choices and journal round trips.

593 tests, production build, offline package and standalone Chromium passed. The final offline run finished #15 at 18:21, started standard #336533986 on Auto North, then opened watch #4250988831 paused. Neither follow-up was played through. Opening choices and replayability are separate claims.

## 0.117 · Reading motion at formation scale

The [comparison](gap51/scale.md) repeats Convoy crossing #371, Outer, at 03:06 and 03:16. The alternative of adding foam had already failed the earlier reader trial. This pass retains the camera and adds instrument readings. An independent reader of the old crop could not separate the two slow ships. A separate reader of the first revision named all three motion states but missed the origin for distance. Neither had the roster in view. The cropped trial does not measure unaided motion or player preference.

A code reviewer reproduced a below-rounding speed on Puffin at 03:03 in Open ocean #2. The roster, detailed report and label now share one speed formatter. The first parallel capture loaded the previous package while the new build was still in progress. Its old hash identified the mismatch. Only the explicit 0.116 baseline and hash-checked results count toward the comparison. The 1024 × 600 check used the intermediate build. The simulated sweep of 5,712 layouts is separate from the browser checks.

597 Node tests, production build, offline build and standalone Chromium passed. The first 720p release run timed out on the last screenshot while concurrent checks were running. The isolated rerun passed with a longer capture timeout. Both desktop checks used the same release hash and measured 46.30, 5.14 and 0 metres respectively. The 1080p label on the stopped ship moved one pixel vertically. Wall time in these Linux software-rendered captures is unsuitable for target Mac performance claims.

## 0.118 · Close observation and crew decisions

- 599 Node tests passed, including the fixed projection and edge checks. Production build, offline packaging and standalone smoke passed.
- Chromium at 1280 × 720, seed 371, 03:06–03:16. Both captured runs entered a fixed formation, selected a ship, fixed its close view, ran ten simulation seconds, cancelled photo mode, resumed orbit, fixed again and returned to the group with R. The first test harness compared a CSS uppercase subject with mixed case and stopped before capture. Corrected the assertion. [Crops, run data and reader limitations](gap51/scale.md).
- [Crew opportunity trial](gap51/brief.md). Four support policies × 64 standard departures. Only #41 changed clear passage access. No assignment orders and no wins. Current evidence does not establish a reliable advantage to assigning support.

## 0.119 · Correction and deadline visibility

- The 0.118 interpretation of #41 was wrong. A fixed 16-knot order after the third repair took Sable outside the passage. It was already stopped. Omitting just the restart preserved physical occupancy. None of 321 control runs earned official hold credit. Reproduce with `node tools/control119.mjs`. See [corrected findings](gap51/brief.md).
- 602 Node tests passed. Production build, offline package and standalone smoke passed. Run `node tools/desk119.mjs` with OUT set to a fresh evidence directory. The old package uses BASELINE=1 and BUILD. At 1280 × 720 and 1920 × 1080, restore 19:10, open Damage, order Helm repair, reopen Damage. Both final runs verified the 40-second deficit, unchanged paused time, 60 seconds of active work, last kit used and visible timing fields. See [desktop](evidence/core119/release/desk.json) and [large](evidence/core119/large/desk.json).
- Independent agents viewed a single unlabeled version each. Baseline missed passage and time deficit. The first revision communicated both. The final reader also identified the assignment prerequisite. The last two readers remained unsure whether stopped time counts during repairs. A controlled test with synthetic clearance credits all 60 repair seconds inside a clear circle. This behavior still needs clearer wording in play. No human recognition or Mac timing measured.

## 0.120 · Hull repair in an active hold

- [Repair run](gap51/repair.md) uses the ordinary v15 journal for Sealed watch #60. Genuine weather damage allowed a hull repair without any failed bays. The initial panel had no way to issue that job. The first revision showed the stop. Two independent readers understood the stop but found the traffic label ambiguous. Release clarifies why credit is blocked and adds Step +1s to the paused, unlocked Sealed watch sheet.
- 606 Node tests passed, plus production build, offline build and standalone smoke. In 1280 × 720 Chromium the release launched the planner drill, stepped a second and repaired through to a verified 20:02 win. A second restored run checked all 60 repair ticks from 16:37. Both showed the intended numbers with no clipping in the tested controls. Early captures in drill, release, step and final document intermediate builds. Use play and live for release hashes.
- Twelve decision branches include a zero-speed control. The approach sweep covers 93 completed repairs and 33 early endings. The controls rule out a survival benefit in the selected #60 example. No human preference or M2 performance measurement.

## 0.121 · Gale and the cost of a stop

- [Comparison](gap51/gale.md) covers 44 critical starts with manual controls, queued orders and a 51% hull comparison. No additional controls after the fork. Input replay verifies the starting state. Different exposures can change position. Never infer prevalence from a selected weather condition.
- 614 Node tests passed. Production and offline builds, standalone smoke and 1280 × 720 Chromium checks passed. The verified folder has the #45 planner, choices, queue and win. The checked folder records cancellation and deck switching. The old folder uses 0.120. The play folder preserves the Step overlap, and release and cancel contain the intermediate wording.
- The 14-knot control and the stop control finished alike. Posted terms missed 23 of 132 forecasts across the two seed ranges. Each miss followed a change in hold duration. The alternate column exposed this uncertainty without assuming a future port decision. The release still needs human evaluation and target hardware measurements.

## 0.122 · Command while inspecting civilians

[Matched screens, losses and next trials](gap51/command.md). 616 Node tests passed. Build, offline packaging and standalone smoke passed. Chromium at 1280 × 720 restored #63 at 05:32 and #45 at 04:59 on both builds. The current build retained the fixed camera and orders across a fold and resume. A separate click on Run to North while folded set Auto to 16 knots. Resuming on the chart finished at the displayed 20:56. A four-way simulation retained both manual losses and the Outer loss. The two single-frame interpretations came from separate internal readers. Human transfer, live comparisons and M2 performance remain open.

## 0.123 · Compare routes

[Paired departures, holdout, desktop evidence and limitations](gap51/helm-choice.md). 618 Node tests passed. Production build and offline standalone passed. At 1280 × 720, the first comparison placed Switch under the pointer. On revision a second click at the opener kept the original helm. Reopening and choosing Auto left the Fjord report, fixed camera, pause and 4× setting intact. Chart playback at 32× cleared at 20:56. The initial 94/96 policy was chosen after examining the data. With only the departure range changed it cleared 96/96. The short-hold approach and first minute were scripted. No human trials or M2 measurements.

## 0.124 · Assignment and return

[Sealed watch trials](gap51/shore.md). All 627 Node tests passed. Production build and offline smoke passed. At 1280 × 720, an early engine order met #9 Recall. A separate late run forfeited at 02:59, engaged Auto through Compare routes, cleared at 19:13 and retried successfully before the handover. The guide button was hidden in this chart layout. The initial attempt to use it stalled under the frozen browser clock. Both hold durations now remain visible after forfeiture. The matched #3 and #12 Damage tests verified both projections, clicking Repair and reopening the job. Linux Chromium with a controlled clock. No competitive gameplay or Mac timings.

## 0.125 · Helm in reach

[Comparison, projection checks and limits](gap51/steady-helm.md). Corrected the earlier chart diagnosis. The previous chart had a different selector, and the open exterior report really did hide Auto. Replaced Event cuts in the Sealed strip with one conditional helm action. Initial 32 px shift removed. On the final offline hash, 12 states at each chart size (1280 × 720 and 1100 × 720), eight exterior states at 1280 × 720, both dispatches and W1 passed. The unchanged 0.122 recovery scenario also cleared North at 20:56 on the pinned build before adding the station marker. One concurrent screenshot timed out after 15 s. Rerunning with a longer browser timeout completed. 630 Node tests, production build, standalone smoke and 204 projected station branches passed. No player trials or Mac timings.

The main Open ocean encounter retained its Event cuts toggle, camera lock and changing reports at 4× in [the regression run](evidence/core125/main/live.json). The updated offline study passed its link, navigation and download checks.

## 0.126 · First departure

The [launch comparison](gap51/launch.md) covers fresh Open ocean, paused chart changes and a return without saving at 1280 × 720. At 1440 × 900 the [populated title](evidence/core126/nav/saved.jpg) restored a paused 04:00 battle. The build hashes agree. The menu test exercised six desktop sizes with all entries visible, including 1024 × 600. The smallest measured footer gap was 27.5 px. The standalone smoke and save-leave tests passed, as did 630 Node tests. These are Chromium and Linux development checks. The game still needs first-time human players and M2 measurements.

## 0.127 · Passage timing

At 1280 × 720 the [revised view](evidence/core127/view/new/live.json) preserved all four lane lines between exterior, chart, save and restore. A [live 4× run](evidence/core127/reopen/rate.json) on scenario 1 entered and left the closure at 13:58 and 15:28. Manual pauses carried through both returns to chart. A separate [boundary test](evidence/core127/bound/current.json) checked 2,756 simulated seconds and 18 restored snapshots. The default loss at 14:15 survived the change. 631 Node tests and the offline game smoke passed. The [study](gap51/traffic-time.md) records the loss and the remaining keyboard limitation.

## 0.128 · Clock and route review

[The paired review](gap51/inspect-routes.md) records a missed warning in scenario 15, where the convoy arrives five seconds into a 12-second hold. Two readers understood the gap. Only the new reader could predict the clock after Escape. Scenarios 7 and 10 resumed at 4× after Q. Buttons remained reachable at 1024 × 600 and 1280 × 720. The longer 1280 × 720 review covers part of the inactive strip. All 633 Node tests and the offline smoke passed. Linux Chromium results leave human preference and target hardware performance open.

## 0.129 · Sable underwater

[Exterior study](gap51/framing.md). Three masked AI reviewers preferred the closer opening. Two preferred softer light shafts in the fixed beam view. The final build restored those shafts. Checked the opening at three sizes, plus photo angles and running frames at 1280 × 720. Node passed 634 tests. Offline smoke and all six pairs in the comparison viewer passed. The High software-rendered smoke averaged 3.74 callbacks per second. No target hardware validation.

## 0.130 · Sable geometry

[Eight paired frames and four performance runs](gap51/sable.md). Three independent AI readers favored the revised stern and tied the bow. Their criticism prompted cooler trim. The final review still found angular edges in close views. Original model bounds retained. The 635 Node tests, standalone smoke, frame hash comparison and slider passed. No hardware performance conclusion.

## 0.131 · Keeping the formation while reading another ship’s report

Open ocean, Economy, event cuts off, fixed convoy formation. The [1280](evidence/core131/1280/live.json) and [1920](evidence/core131/1920/live.json) automated desktop runs used the same standalone SHA-256. While paused at 00:06, selecting Puffin in full inspection and returning via Live report preserved the three label positions, helm orders, speed setting and clock. Returning to Bergen while running showed 00:12 at 4×. The folded sidebar omitted the live shortcut. Reproduce with the [inspection protocol](gap51/inspection.md). The first draft of the harness expected every screenshot to be paused, including the running check. It now asserts the intended state at each step.

An independent agent saw only [the returned view](evidence/core131/1280/returned.jpg). It identified Puffin, the fixed formation and Sable correctly. The View Fjord button competed with the selected name. The report also explains Outer while the assignment names North. Recheck relevance before carrying that line onto Chart. One agent reading a still cannot establish a human usability win.

The [renderer study](gap51/cost.md) includes the isolated improvement and both live regressions. No rendering experiments shipped.

## 0.132 · Transfer and diversion

[Matched appointment study](gap51/appointment.md). The original 192 rows matched the earlier north123 runs. The new 96 natural rows matched an independent invocation with the seed changed. A conditional diversion saved two cases. Fixed early and late appointments reversed the unique winning route in four pairs. No rule changes. The next comparison should start before the initial assignment is complete.

An independent agent preferred the first debrief change but misread Outer. A second agent saw both changes in the follow-up version and questioned the reason for moving the pilot. The live sidebar no longer warns about resetting an Outer hold while North is selected on the title departure. For both comparisons use the default 1280 × 720 desktop. Run the two review132 commands in the study, then `INSPECT=1 OUT=docs/evidence/core132/report node tools/report114.mjs` for the live sidebar. The prior [report](evidence/core131/1280/returned.jpg) and [new report](evidence/core132/report/returned.jpg) use the same view and clock.

Two v14 replay tests caught a mismatch when longer presentation text replaced the original transfer message. Retained the original event and added a separate detail field used by the log. No journal schema change.

## 0.133 · Gale dispatch

The [exercise](gap51/gale-dispatch.md) lets the player choose an order and start time before the 03:00 check. Earlier trials started after the assignment was secured. We considered making the support detail responsible for an early decision. In the 96 Sealed starts tested, that team had no available jobs before the check. Existing hull repairs provided a playable alternative with ordinary replay inputs.

The first browser harness stopped at 02:30 because completing repairs pauses the game. The corrected run resumes after that event. Both desktop sizes reached 03:00 with assignment credit. A separate agent verified all 366 journal branches. Readers initially questioned whether the rows were interactive. A second reader understood the revised controls and asked if orders could be undone. The two departure numbers are fixed training cases. Different arrival requirements do not establish that repair kits have strategic value.

A separate HUD regression now checks the exact remaining mission time before advertising support work. The order itself remains available under existing rules. Active jobs that cannot finish display their time shortfall.

Rebuild the linked study in this workspace with `python3 tools/study52.py --linked`. The latest captures are embedded. Historical images outside the comparison widget use paths relative to the workspace. The full generator still embeds every capture when run without the flag.

## 0.134 · What does one more second cost?

In [Crew drill](gap51/crew-window.md), toggling pumps on the Support deck preserved the assignment. The first browser check compared the inner sheet with the outer panel. Correcting the check to compare the same panel before and after exposed a moving pump control in the draft. Anchored the control, separated current orders from proposed work after review and limited the displayed margin by the mission clock. The revised offline build passed at 1280 and 1920. Next event stopped Stores at 03:18. In a separate run Quarters and pumps reopened Workshop at 03:18 and the kit arrived at 04:00.

With a main repair and pumps off, pausing Stores at 03:18 allowed the kit at 04:45. Waiting until 03:19 lost it. Both attempts expired. Across 192 North departures and eight opening responses each, none succeeded unattended. Measure subsequent kit use before inferring that the crew decision changes the outcome.

The Node suite passed 647 tests including held work, cutoffs and replay. All three browser reports match the standalone file hash. These are scripted checks. Human transfer, comparative play and target hardware timing remain open.

## 0.135 · Follow Bergen through a chart visit

The 0.134 browser run retained the ship selection but lost both visible updates and the fixed formation camera. The [first revision](evidence/core135/draft.jpg) restored the report. The independent continuity test still failed the camera assertion. Keep the frame through a chart visit and apply the existing edge check when drawing the scene again. A reviewer also found that the strip masked three coordinate labels and confused the camera and report subjects. Moved it below the ruler, reserved its bounds for label placement and named the camera explicitly. The full panel would compete with the helm and the bottom strip with waypoint controls.

[Evidence and reproduction](gap51/inspection.md). Tested the live handoff with cuts off, comparing helm, guide, time setting, formation, lock and report. Separately restored the Sealed watch at 10:42 and advanced one event. The report showed the 10:43 pilot transfer, kept the revised passage times after a subject change and cleared the selection on dismissal. The Node suite passed 647 tests, with a clean offline startup. Human decision quality, long chart absences, single-ship camera return and M2 frame times remain unverified.

## 0.136 · Pilot transfer at 10:43

The first proposed pair rewarded always going North. Independent review found a better pair in the archived watches. Both have identical initial commands and a transfer to Outer at 10:43. Reconstructed through ordinary v15 journal playback. Kept the chart paused to separate the decision from reaction time. The live simulation and departure selection rules are unchanged.

[Play the pair](gap51/pilot-choice.md). A reviewer found the first button easy to overlook beside the unrelated repair exercise. Renamed it Other drill and clarified that both watches share the transfer. The route comparison now reports estimated finish margin in the final minute. An independent agent read the revised route panels without the solution and picked both correctly. The default button looked recommended and the traffic wording caused hesitation. No human evaluation.

All four branches ran through the chart, Q, Next event, debrief, retry and watch change at 1280 × 720 and in reverse watch order at 1920 × 1080. Both reports match the offline build hash. No battle save was created. All 650 Node tests passed. Standalone startup had zero external requests and no script errors. The delay sweep covered 122 branch starts. Five of 96 archived departures made the immediate response decisive under these limited policies. The paired exercise cannot establish broad replayability.

## 0.137 · Fresh Sealed watches

Tested uniform draws, favoring early appointments and favoring early appointments with a civilian delay. The last policy gave more stay-only and divert-only transfers on both samples while keeping a winning 03:00 route in every tested departure. It also increased losses for captains who waited for confirmation. Four such cases on the development candidates all had an earlier option. In the held-out busy watches the early rule saved three and cost one. All 20 immediate diversion-only wins on busy draws survived five seconds of delay. [Method, full results and counterexample](gap51/fresh-watches.md).

Compared the old and new charts at 04:01. Both turned and finished at 21:07 without replacing the save. Repeated the early decision on a watch where the transfer never occurred and retained the loss. An independent reader flagged the still-prominent default button and warning color on a viable hold. Focus now starts at the title. The second reading confirmed neutral buttons and noted the heading resembles an input. Tests compare button colors, borders, shadow, initial Enter behavior and keyboard focus on both choices. No human evaluation or M2 measurement.

## 0.138 · Underwater movement and trim

Two independent source and image reviews found little near-camera motion. Kept one point draw and 3,500 samples. The first 640-point close layer barely changed the opening. The second uses 824 and shifts different light scales with the observer. [Comparison, limitations and reproduction](gap51/drift.md). No hull or vessel model changed. Three internal agents preferred the revision on anonymous one-second samples. All read motion correctly in both builds. The order of moving versus stationary samples was the same in both pairs. No human trial.

Depth feedback now persists between simulation ticks. The first audio comparison required exact equality on an inactive band and saw a 3.56e-9 RMS difference. Used a 1e-7 tolerance instead. An independent reviewer noted that leveling off coincided with pause. Added four interrupted descents, freezing time while paused. At 1× the first tick after resuming can take a second, so the revised probe checks feedback after that tick and then mutes during sustained movement. All eight rendered cases passed. No listening score.

655 Node tests passed, with successful production build, standalone run, clock and camera checks. Controlled-clock samples do not measure frame rate.

At 1440 × 900 High the earlier and revised builds averaged 3.21 and 1.16 callbacks/s in SwiftShader, including a 4.43 s stall on the revision. Reversed order with 5 s warmup yielded 3.45 on the revision and 3.24 previously. Retain all four samples. Startup variance and M2 performance remain unresolved.

## 0.139 · Before the clock starts

[Opening study and reproduction](gap51/launch-menu.md). Linux Chromium 156. The 0.138 delayed import switched an explicit Chart selection back to the exterior at 00:03 in one recorded run. The new split build held time during a 3.2 second delay in all three cases. Chart remained selected, the ordinary entry opened at zero and advanced, and a pause during import held at zero. This measures the DOM clock and visibility.

The standalone passed keyboard navigation and hit tests at 1280 × 720 and 1920 × 1080, save recovery and cancellation at 1280, and Enter, Space, Chart, resume and return on a controlled clock. 655 Node tests passed. An internal reader of the first revision could name both orders but questioned the duration. A reader of the revised limit could name it but wanted completion criteria. The checkpoint preview still lacks campaign context. No human or M2 result.

## 0.140 · Boarding and the return

[Experiment and paired results](gap51/boarding.md). At 45 and 90 seconds waiting was dominant under simple strategies. At 135 seconds the earlier-estimate policy produced six gains and five losses in 58 fresh eligible departures. A simple conditional rule still won 56. The stronger design gate remains open.

Chromium restored a stopped 03:00 relief watch, opened W, accepted the pilot, paused at 05:15 under compression and switched to North via Q. Cleared at 21:48. The first ending showed the pilot in the summary but omitted the request and boarding from the event log. Both entries now appear and have browser assertions. A reader could match the result to the offer but wanted the original estimate preserved. No model changes.

## 0.141 · Forecast versus finish

[Evidence and criticisms](gap51/speed.md). Corrected premature course changes in the delayed forecast. All 1,392 physical entry checks matched, including no-entry outcomes. Cooling occurred in all 928 above-cruise trials. 661 Node tests passed. The standalone ran without external requests. Closing and reopening the estimate preserved stopped orders at 1280 and 1920. The 1280 run checked North’s original 22:51 and 21:48 estimates against a 21:48 finish with the pilot. Linux software rendering gives no M2 performance result.

## 0.142 · A hold interrupted

[Study, raw runs and limitations](gap51/reset.md). The 0.141 title showed the requirement alone. The new strip preserved five lost seconds through the Bergen closure and returned to 1/210 at 18:06. Kept Outer to 21:35 on both desktop sizes. Switching to North on the 1280 run left Sable 2,706 m outside at the deadline. No reported overflow. The first retry test incorrectly requested retry during play. Re-ran after finishing, which verified that retry removes the same-second diversion and keeps the prior five seconds. 664 tests passed. Standalone passed offline. Internal readers correctly interpreted the new quantity. Human transfer across encounters remains open.

A second simulation probe used 128 new Sealed starts. Among 62 eligible, the variable-speed policy won all boarding cases at a cost of 1,058 orders. Immediate departure won 57 with the same policy family. Test a limited number of changes against the repetitive policy before changing drive rules.

## 0.143 · Assisted acceleration

[Chromium replays and matched speed policies](gap51/heat.md). The warning preserved a winning choice on watch 3235947510. Repeated speed changes still outperform cruise. Human discovery and M2 performance remain untested.

## 0.145 · Broken convoy

[Selector, replay and paired opening checks](gap51/kelda.md) passed. The reviewer recognized the revised objective. Arrival forecast wording remains ambiguous. No full winning run verified.

## 0.146 · Withdrawal

[Scenario 8 and matched withdrawal trials](gap51/withdrawal.md). Safe return and mission credit now have distinct outcomes. Waiting eight minutes rarely changed the result under the tested orders.

## 0.147 · Independent delivery

[Two browser endings and crew trials](gap51/cargo.md). One full mission win verified at both desktop sizes. Crew availability changed survival in one of 146 fresh diversion pairs.

## 0.148 · The last crew shift

[Matched choices and water forecasts](gap51/crew148.md). Verified a lost boat and safe return from the same decision at two resolutions. The UI change leaves the underlying balance unchanged.

## 0.149 · Next breach

[Browser captures, paired decisions and limits](gap51/deck149.md). Broken convoy 218109765 from 06:42 at two desktop sizes. Queued Patch returned at 20:47, manual with no orders lost at 16:00. Verified the 08:00 current leak distinction separately. 681 tests passed. Offline smoke passed. The 1,168 simulated endings reproduced byte for byte. Withdrawal gained no unique returns with active repairs.

## 0.150 · Return check

[Method and captures](gap51/return150.md). Corrected active crew benchmark won 137/146. Across 35 fresh diversions North alone succeeded 18 times, Outer alone once. Cancellation and Escape restored focus and filing eligibility. North legacy and active Stores browser regressions passed. 683 tests passed. No M2 measurement.

## 0.151 · Aster at East Quay

[Matched departures and crew choices](gap51/ferry151.md). Seed 13 saved and restored during an Aster delay. Seed 6 completed and retried. 686 tests passed. All 44 holdout reroutes preserved the original cargo time and result. The new timetable still created 121 queues in 128 holdout starts.

## 0.152 · Chart and camera continuity

[Browser captures, comparison and limits](gap51/views152.md). The exterior readout turned from 274° to 004° as the camera orbited. Sable stayed at 036°, 9 kn and 38 m. Switching to the chart from the large inset and back recovered keyboard focus. The old build lost Bergen at pair and hull scale. In the new build each view retained its label coordinates. The first iteration omitted the scene rotation and showed 238° on departure. Fixed and covered with a regression.

## 0.153 · Sable material

[Matched captures, blind review and performance limits](gap51/finish153.md). All three final readers preferred the revised opening and beam. Two preferred the revised stern. Verified the offline game and both comparison sliders. All 695 tests passed. High quality SwiftShader averaged 2.94 callbacks per second for eight seconds. M2 still unmeasured.

## 0.154 · What changed an order?

[Four crew rules](gap51/schedule154.md) brought the same 112 of 128 boats home. The timetable and status rules agreed on every order. [Exterior and mixer checks](gap51/load154.md) include a rejected audio change, nine identical image comparisons and a compromised first baseline. All 698 tests passed. The offline build ran with no external requests or script errors. M2 remains untested.

## 0.155 · Arrival watch

[Revised orders and timing study](gap51/watch155.md). At 05:30 the queue rule scored 88 of 128, with the same 118 returns as both fixed policies. Later was better on the timing sample. An automated Chromium run on seed 8 verified neutral focus, keeping orders, accepting, restoring the save, returning and retrying with the full crew budget. The standalone passed without external requests or script errors. All 705 tests passed.

## 0.156 · A pilot or a later report

[Booking study](gap51/booking156.md). On unseen Outer departures the pilot saved 20 deadlines in 64 comparisons. The late queue rule earned five more credits. At the two assisted pauses the credit difference shrank to one. Both desktop branches passed save, restore, completion and retry checks. All 716 tests passed. Standalone used no external requests and raised no script errors.

## 0.157 · Which passage has the pilot?

[Inspection and recovery](gap51/inspection157.md). The old build restored Sable while inspecting Bergen. The revision restores the convoy subject with a matching primary journal. Independent readers mistook a clear passage for an available hold on the original and the first pass. The revised helm labels both locks. Full suite 728 passed. Chromium standalone ran without external requests or page errors. Human comprehension remains untested.

## 0.158 · Sandbox water column

[Evidence and limitations](gap51/water158.md). 752 tests passed, including 24 focused checks. Production and offline builds passed. Standalone Chromium made no external requests and reported no script errors. Automated desktop input changed depth from 38 to 150 m, restored at 03:12 and continued to 182 m with 5% stress. The first pressure run attributed the truncated route to speed. The corrected build showed Hull stress and passed the browser assertion. Independent internal still reviews covered the new seabed and helm. Hardware performance, moving seabed stability and human acceptance remain unverified.

## 0.159 · Compartment strain

[Desktop trace and comparison](gap51/strain159.md). All 777 tests passed, including 25 focused checks. The independent 1,344-case matrix found matching final states or loss times with external incidents suppressed. Production and offline builds succeeded. Chromium ran the standalone without external requests or script errors. A paired 1280 × 720 run reproduced the same hull condition in 0.158 and 0.159 with a new local leak in 0.159. Save restoration, pumping, stabilization and full repair were verified. Initial testing caught a journal mismatch, queued orders skipping local leaks and estimates that ignored sustained pressure. The revised alarm reports a changing depth limit. No human study or target Mac measurement was performed.

## 0.160 · Civilian motion in current

[Movement and desktop evidence](gap51/surface160.md). 792 tests passed including 15 focused checks. Production and offline builds succeeded. Chromium restored exact ship readings at [1280 × 720](evidence/core160/ui/report.json) and [1440 × 900](evidence/core160/wide/report.json). Both passed overflow checks after two layout revisions. Standalone ran with no external requests or script errors. All 144 revised synthetic movement trials finished inside the lateral tolerance. Minimum pair separation decreased in yield trials. No target Mac or human blind evaluation.

## 0.161 · Listening to the boat

[Sound and control evidence](gap51/listening161.md). All 795 tests passed. Production build and standalone passed with zero external requests and no script errors in the standalone check. Chromium compared 0.160 against 0.161 at [1152 × 720](evidence/core161/ui/narrow.json), [1280 × 720](evidence/core161/ui/report.json) and [1440 × 900](evidence/core161/ui/wide.json). Clock, depth, clearance, limit and stress matched at all four checkpoints. The narrow toolbar initially overflowed by 39 pixels. All three widths passed after adjustment. Dialog visibility, docking, mix selection, leak and pump captions passed. Human listening and M2 performance remain unverified.

## 0.162 · Regional depth atlas

[Chart study and limitations](GEOGRAPHY.md). All 795 Node cases and three GDAL importer tests passed. Production build and standalone succeeded with zero external requests or script errors in the standalone check. Browser runs at [1280 × 720](evidence/core162/report.json) and [1440 × 900](evidence/core162/wide.json) exercised region tabs, exact band counts, both departure markers, heading and option restoration, historical registers and launching a patrol. Independent review caught the year and heading regression. A pixel count check led to trimming unused legend entries. No performance or real-world depth accuracy claim.

## 0.163 · Depth practice

[Terrain study](GEOGRAPHY.md#depth-practice--0163). All 805 Node cases and seven geography tests passed, including a GeoTIFF through the JavaScript sampler. Production build and standalone succeeded with zero external requests or script errors in the standalone check. [1280 × 720](evidence/core163/report.json) and [1152 × 720](evidence/core163/narrow.json) browser runs observed zero clearance and zero stress on the bank, then 14 m clearance with 79% stress in the separate stationary dive. Both halted before missing cells and shallow shoreline, backed away from the gap and launched after returning to the plan. The revised heading clears the hill. Time compression is tested with a controlled browser clock. No free-steering terrain or M2 performance claim.

## 0.164 · Regional Open ocean

[Evidence and limitations](REGIONAL_SANDBOX.md). The Node suite, production build and standalone build passed. Chromium launched all four GEBCO regions at 1280 × 720 and verified the watch roster, report expiry and camera return at 1152 × 720. Repeated the 0.163 Norway surface and underwater checks. Corrected the water gap, covered chart marker and regional captions. No target Mac or blind benchmark.

## 0.165 · Shore recovery and chart privacy

A current could pin the boat after a shore stop. Rolling the whole pose back blocked steering. New regional journals 27–30 allow a checked stationary turn or tip pivot. At restart below 2 kn a blocked drift can be rejected while retaining the legal powered move. Two repeat stops in the first trial dropped to zero in 1,482 seeded turns across four regions (node tools/coast165.mjs). Historical journals keep their earlier motion. 839 Node tests passed. [Camera and helm](evidence/core165/watch/report.json) and [region checks](evidence/core165/regions/report.json) passed in Chromium. Compared with 0.164, the AI camera tab, inset Sable marker and helm label distinguish ownership, and Compare passages no longer names an undisclosed visitor. No M2 or blind benchmark.

## 0.166 · Report history and exit labels

[Interface review and reproduction](CONTACT_LOG.md). 855 Node tests passed. The production build and offline artifact ran. Scripted Chromium play verified the [Radar and Sonar tabs](evidence/core166/log/report.json), [camera ownership](evidence/core166/watch/report.json), [four regional launches](evidence/core166/regions/report.json) and [opening vocabulary](evidence/core166/words/report.json). Reviewed the [sampled playthrough](evidence/core166/patrol.mp4) on an accelerated clock. An early canvas obscured the roster. The corrected test checks corners for overlap. The first draft of the log made a selected expired contact look current. The revised marker is hollow and labelled EXPIRED, though the selection frame stays amber. The All tab could better explain how to request a new report. No competitor video or target hardware measurement.

## 0.167 · Contact history and return review

[Paired captures and replay checks](HISTORY167.md). 863 Node tests passed. The offline build ran without external requests. Four browser flows passed on the same artifact. The capacity fixture and replay sweep passed separately. The no-intervention patrol still ended in flooding at 14:15. The UI now reports the correct exit and interruption.

## 0.168 · Timed reports and watch log

[Timing comparison and reproduction](REPORT_TIMING.md). The 0.167 Next event baseline skipped a 00:12 delivery and stopped at 02:12. The new scripted run caught 00:12, 00:24, the 02:12 patrol event and both expiries at 03:12 and 03:24. Enter on the first delivery selected 00:12 in the depth record without advancing the boat. The Node suite passed 869 tests, including simultaneous delivery and expiry. Independent review flagged the unlabeled countdown. An intermediate header sat over the distance column, so the final roster puts “left” beside each timer. The screen reader status no longer changes every simulation second. No hardware performance or screen reader listening test.

## 0.169 · Live depth forecast

[Evidence and reproduction](DEPTH_AHEAD.md). The first browser pass failed when the current readout covered the profile button. Keyboard review also caught a partially hidden contact row. Sizing the button to its text and collapsing the hull illustration on short screens restored the controls. Compared with 0.168, the same 30 s dive now shows remaining clearance along the projected route. The first grounding and the subsequent loss matched live movement at 74 and 236 seconds. An independent geometry review found up to 3.10 m of static hull overlap at first grounding in Norway. The corrected vertical reference reduced it to about 0.10 m, with slope and wave motion still unresolved. The [exterior check](evidence/core169/exterior/report.json) also confirmed the profile survives chart switching. The lower edge of Select a contact still requires panel scrolling at 720p.

## 0.170 · Naming the exits

[Comparison and reproduction](EXITS170.md). Reviewers found that both legacy destinations were north of Sable and that the earlier comparison suggested an achievable finish while the first objective was still incomplete. The revised interface labels exits by their east–west positions. In the paired crossing test the 0.169 and 0.170 journals match byte for byte when serialized. The new branch also verifies that switching to East exit changes both the orders and the helm while the clock remains paused. Early builds missed the direction after a newline in convoy messages and suppressed two flood warnings. The regression suite caught both. A later cleanup of duplicate startup messages broke classic checkpoint equivalence in an intermediate build. The fix limits the revised startup to offshore departures and retains the original explicit diversion for the earliest journals. Reference video access and target Mac performance remain unverified.

## 0.171 · Recent event review

[Evidence and reproduction](EVENTS171.md). The 0.170 test captured two chart confirmations for one exit change. The revised chart showed one timestamped notice, and K retained a single copy. The same log kept incident 02:12 below report expirations 03:12 and 03:24. At 03:24 the newest event replaced the stale amber notice. The sidebar and archive matched on all six entries. A separate 03:00 watch verified selection of the 02:12 sample without moving the patrol clock. The first run of that older script assumed the planner would default to seed 1987. The updated test explicitly enters the seed. Independent review confirmed the duplicate is gone and flagged shared highlighting on same-second reports. A selected second still highlights all events at that second.

## 0.172 · Hull clearance and status

[Reproduction, comparison and measurements](CLEARANCE172.md). The 1280 × 720 Norway dive advanced one second at a time. Forecast and first grounding agreed at 01:13. The independent exterior run exposed a false “All clear” when a dry hull was damaged. The revised test checks the exterior status after grounding. Both panels now agree with the helm. Independent review still found the actual point of contact hard to see. The 15-point check costs more time and can report contact early on slopes. All 905 tests passed, including legacy save replay and shoreline turn recovery.

## 0.173 · Chart language and active warnings

[Evidence and reproduction](WARNINGS173.md). The same Norway dive lost its grounding instruction in waypoint mode in 0.172. In 0.173 the instruction stayed visible while plotting. Independent readers found no warning collisions and no navigation label clipping. One noted that “resumes” wraps alone in the 1152 px pause prompt. The lower edge of the exterior contact button can still clip with the depth profile open. The first camera test expected chart selection to change the exterior view immediately. It remained on Sable by design. The revised test checked that behavior and used the explicit Traffic camera control before returning to Sable. The watch ran to 04:12. All 908 tests passed, and the offline smoke test reported no external requests or script errors. No new external video or M2 benchmark was available.

## 0.174 · Desktop patrol controls

[Comparison and reproduction](DESKTOP174.md). All 911 tests passed. The offline build ran without external requests or script errors. At 1152 and 1280 px wide with 720 px height the timed roster had five fully accessible rows and the pause prompt fit one line. The 1152 px profile still requires scrolling for the separate convoy notice. The earlier build also changed the live heading on a right click and dropped focus on Y and V. Matched tests reproduced both defects and passed on the revised build. The wider roster reduces the size of the boat in the exterior view. No Mac hardware or new competitive footage was available.

## 0.175 · Sediment on grounding

[Matched dive and recording](SEDIMENT175.md). The 0.174 and 0.175 builds grounded at the same time. A blinded internal reviewer chose the revised stills from both pairs, with lower confidence on first contact. Another reviewer found no obvious clipping or sprite boundaries at either angle. The first puff remains subtle and can look like prop wash. The HUD recording confirms that the trailing cloud separates from the boat as it rises. All 917 tests passed. The offline smoke test recorded no external requests or script errors. M2 performance and competitor parity remain unverified.

## 0.176 · Regional audio

[Clip, measurements and reproduction](AUDIO176.md). Fresh watch views initially failed all 11 projection checks, including nested cases. The corrected depth and structure trackers now match stable game states at 30, 60 and 120 updates per second. The old standalone kept playing at full level when the visibility test stopped browser frames. The revised build measured zero peak in the hidden and muted windows. Returning to the tab restored quiet ambience while the game remained paused. The monitor showed less than a metre before grounding and Grounded at 01:13. All 929 tests passed. The offline smoke test recorded no external requests or script errors. The blind waveform review informed the second impact revision. No human preference or target hardware claim is made.

## 0.177 · Title, save and return

[Matched first minute](START177.md) with mouse and keyboard, paused chart restore, discard, navigation and second-tab storage changes. The first candidate dropped focus on deletion. Retest passed after capturing selection before hiding the button. 932 Node tests passed. The standalone smoke check ran without external requests.

## 0.178 · Helm and view controls

[Matched desktop checks](HELM178.md) reduced top bar failures from 22/48 to 0/48. Both builds completed the two-size layout and helm test. Independent review found an interrupted stop hiding a warning and a waypoint tooltip describing the opposite action. Both were corrected. 938 Node tests passed, with the six navigation tests run again after the final corrections. Offline smoke passed.

## 0.179 · Exterior event

[Matched journal and movie](DEPARTURE179.md). The previous shot omitted Sable at all four checkpoints. The new one showed hull separation and a growing trail. The Details toggle and chart return passed. Independent Coastal drill checks confirmed the live camera. All 941 Node tests passed, including pause, continuity and projected framing checks. Standalone smoke passed.

## 0.180 · Corner instruments

[Comparison and reproduction](BRIDGE180.md). The suite passed 943 tests. Linux Chromium passed 16 corner and 48 full toolbar cases, plus offline smoke. At 1152, 1440 and 1920, clicked heading changed the order from 036° to 037°. Orbit changed View from 274° to 316° while paused without changing that order. Conditions, Orders, Damage, Escape, chart round trip and saves of both layouts passed. The 1920 task panel fell from 236 to 110 px. Full HUD grows from 236 to 271 px there. No blinded player or Mac performance result.

## 0.181 · Underwater light and exterior orders

[Paired review](LIGHT181.md). Linux Chromium ran the final offline build without script errors or external requests. 943 tests passed. On the final artifact, a 120 px horizontal camera drag changed 274° to 316° while paused at 00:00. The [three-size interaction run](evidence/core181/controls/report.json) exercised the identical UI on the first shader trial, including the 036° to 037° helm order, panels, view changes and saved layouts. Only the renderer changed after that run. Keep this separate from the final two-angle result.

## 0.182 · Following the boat

[Camera comparison](ORBIT182.md). Linux Chromium returned 274° → 316° → 274° with a paused Photo mode round trip on both standalone versions. The 0.181 middle frame lost the boat. In 0.182 Sable remains visible. The suite passed 944 tests including 14,094 pitch samples across radii and depths. Standalone smoke passed. Match scale takeover was reviewed in code only. No sustained M2 measurement.

## 0.183 · Depth preview

[Matched captures](PROFILE183.md). 944 tests passed. The [exterior run](evidence/core183/play/report.json) verified stationary sea, helm and inset rectangles at 1152×720 and 1920×1080, keyboard scrubbing, a 38 to 39 m order, grounding preview at 220 m and warning cancellation at 0 m. Both HUD modes and focus restoration passed. The [chart test](evidence/core183/chart/report.json) advanced 30 seconds to a measured 68 m depth. Offline smoke passed in Linux Chromium. M2 performance and long sessions remain unverified.

## 0.184 · Inspecting hazards

[Results](HAZARD184.md). 945 tests passed. Linux Chromium checked the 73-second grounding jump, order recovery, chart controls and 30 seconds of simulated motion. Standalone smoke passed. No M2 result.

## 0.185 · Player control in regional Open ocean

In Chromium at 1440 × 900 the old West selection changed 036° and 9 kn to 341° and 16 kn. The revised selection kept 036°, 9 kn, 38 m and the paused clock. A separate West departure from the planner accepted individual changes to 037°, 8 kn and 39 m and kept those orders after resume. No script errors. Independent review flagged a misleading gold course overlay. The final [capture](evidence/core185/play/exit.jpg) shows the single unchanged track. [Test procedure and limits](MANUAL185.md). All 950 automated tests passed. The offline smoke test made no external requests. No M2 performance claim.

## 0.186 · Chart ruler

The [paused run](evidence/core186/play/report.json) at 1440 × 900 kept a 13.22 km reading through zoom, replacement cancellation and Escape during pointer capture. In the [live run](evidence/core186/play/running.jpg) at 1152 × 720 the clock advanced from 00:04 to 00:05 between clicks. The 24.69 km distance survived an exterior round trip. The overview hid the ruler, the local chart restored it and Clear removed it. Heading, speed and depth remained 036°, 9 kn and 38 m. No browser errors or measured toolbar overlaps. The first pass had a misleading heading hint and weak distinction from the exit symbol. [Review and comparison](MEASURE186.md). All 954 tests passed and the standalone build launched without external requests. Linux Chromium only.

## 0.187 · Save and resume

In Chromium at 1440 × 900, the 0.186 baseline lost the completed 13.22 km line on reload. The [new build](evidence/core187/play/report.json) restored it without the incomplete next line. Clearing and saving removed it. A separate upgrade test opened a real 0.186 checkpoint and restarted with no annotation, leaving the stored battle unchanged. A second tab replaced 11.62 km with 24.47 km. The first tab’s stale 16.24 km confirmation was refused and Continue restored 24.47 km. An injected quota failure produced a [separate chart warning](evidence/core187/play/quota.jpg) with Resume and Leave available. All 961 tests passed. The standalone artifact launched offline. [Reproduction and tradeoffs](CHARTSAVE187.md).

## 0.188 · Underwater depth cues

The [1440 × 900 desktop run](evidence/core188/play/report.json) started paused at 274°, orbited to 316°, resumed for eight simulated seconds and paused again. The exit range fell from 7.76 to 7.72 km. Repeating the orbit returned to 315° without advancing time. No browser errors. Offline startup passed. The [rendering comparison](WATER188.md) records the loss of detail in the discarded floor shader, the split blind vote on the revision and the remaining low-resolution particle spread. All 961 automated tests passed.

## 0.189 · Submerged stern wash

The [close run](evidence/core189/play/report.json) and [wide run](evidence/core189/wide/play/report.json) used the same paused helm orders and eight seconds of subsequent movement as 0.188. Orbiting and returning preserved clock, range and orders. No script errors or external startup requests. Two reviewers independently preferred the corrected wash. The four reviewed wide captures matched the final build byte for byte after adding the near-camera fade. The close stern crop showed no visible change above the HUD, while the wide stern crop changed 5,365 pixels at a threshold of eight luma levels. [Limits and reproduction](WASH189.md). The full suite passed 967 tests before the near-camera adjustment. All 15 targeted wake, wash and playback tests passed again after it.

## 0.190 · Exterior framing

[Matched stern views and test commands](FRAME190.md). The manual turn ran at 1440 × 900 and 1152 × 720. Both showed the previously obscured stern. All four wide views matched 0.189 byte for byte. The independent comparison favored the clearer silhouette but flagged the lost surface texture. 968 tests passed on Linux.

## 0.191 · Manual Sealed watch

[Paired exit selection and live helm check](MANUAL191.md). Selecting West preserved all three orders. A six-second run retained separate manual changes. Independent review prompted distance labels for unreachable exits.

## 0.192 · Repair and restart

[Paired repair run](REPAIR192.md). The automated desktop test verified the lock, completion, four seconds stopped and a separate helm order. The old automatic restart remains cancellable for saved games.

## 0.193 · Regional return display

[Selected exit comparison](ORDERS193.md) for [#2](https://github.com/bpuryear/abyss-hunters/issues/2). At both desktop sizes the old corner display showed East after selecting West. The revised build shows West in the corner and both exits on the chart. Two independent readers disagreed on preferred phrasing. The startup script initially rejected a nonbreaking space in the original menu. It now accepts that spacing and checks the exact revised task text. The rerun progressed through the chart, clock advance and return to title. 971 automated tests passed.

## 0.194 · Distance and travel time

For [scale trial #3](https://github.com/bpuryear/abyss-hunters/issues/3), two steady 1 km runs crossed at 200 and 244 game seconds, matching the ruler to one tick. Paired 0.193 and 0.194 Chromium runs at 1152 × 720 and 1440 × 900 checked the toolbar and manual controls. At 1152 px the 12.08 km estimate held at 40m 10s through a paused speed order and changed to 28m 31s after eight game seconds. Done and Clear preserved orders. The revised buttons have 40 px between Convoy and Coast. [Measurements and captures](TRAVEL194.md) include the initial overlap and AI critique.

975 Node tests passed with concurrency four. Production, offline, standalone and browser save checks passed. No human trial or M2 measurement.

## 0.195 · Review follow-up

[Paired exit checks](EVENT195.md) passed in Chromium at two desktop sizes and both text settings after correcting a stale message on the chart. All 982 Node tests passed with concurrency four, including legacy restart cancellation and [turn timing](MOTION195.md). Production and offline builds passed. The standalone smoke test reported zero external requests and no script errors. No human or M2 trial.

## 0.196 · Stationary exterior

[Matched follow and fixed turns](FIXED196.md) passed at 1152 × 720. At 1440 × 900, 17 paused states covered G, click, drag, wheel, photo, chart, full HUD and rapid repinning without a change to time or helm orders. The earlier build passed 984 Node tests. After a small pose and tooltip revision, the production, offline, standalone and both camera browser trials passed on b5cafb57. No target hardware or human playtest.

## 0.197 · Independent traffic

[Two-region port trial](PORT197.md) passed. Across both test seeds each civilian followed the same trip for 800 ticks when detached, with Sable stopped, with Sable moving and after reload. A third AI reader correctly distinguished the conditional faster East exit from the current faster West exit in the revision. They found the dimmed current times hard to compare. No human decision test.

All 991 Node checks passed with concurrency four. Production, offline, standalone, 1152 × 720 chart and log, and 1440 × 900 save checks passed. Both revised browser runs used 33a6c851. Old regional journals 35–38 retained their original rules.

## 0.198 · Split convoy chart

[Chart comparisons](SPLIT198.md) at 1152 × 720 and 1440 × 900 passed on build 154f5790. All 12 labels opened the correct reports without changing time or helm orders. The independent AI reader preferred the brighter symbols and identified all three ships, but flagged faint marks around Iowa and a possible warning interpretation for amber. The separate checkpoint trial confirmed that the 12:59 arrival opens Fjord. Production, offline, standalone and all 993 Node checks passed with test concurrency four. No human or Mac trial.

## 0.199 · Civilian priorities

[Matched voyages](CAPTAINS199.md) passed. Two reviewers inferred the tradeoff from paired captures. A third AI reader correctly interpreted [both sets of waits](evidence/core199/solo/detail.jpg) after revision and noted that sailing solo does not imply arrival. Both regional browser checks, save restoration, standalone smoke test, production build, offline build and all 1,007 tests passed on the final revision. The browser reports match 60107b30. Node test concurrency was four. No human or M2 trial.

## 0.200 · Regional resume

[Menu comparison and two restarts](RESUME200.md) cover paused orders and four regional journals.

## 0.201 · Watch reports

[Paired viewing paths and three civilian decisions](INTERVAL201.md) include journal compatibility checks.

## 0.202 · Busy watch

[Three concurrent tasks](CREW202.md) were tested across reload, chart folding and subsequent completions.

## 0.203 · Port reservations

[Booking and quiet paths](PORT203.md) compare the same civilian arrivals under different player commitments.
