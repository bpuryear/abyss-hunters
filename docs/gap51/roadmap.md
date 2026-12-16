# Evidence archive and original roadmap

Start with the [current roadmap](../ROADMAP.md). The [0.161 decision page](brief.md) summarizes earlier sandbox work. The entries below are historical proposals, in reverse release order. The original 0.51 assessment follows them.

> **Updated direction · [#22](https://github.com/bpuryear/abyss-hunters/issues/22).** The owner has retired rhythm prompts from the design. Any suggestion below to retain optional pulse practice or an arcade mode is historical. See the [patrol event studies](../PATROL_EVENT_STUDIES.md).

**0.134 · [Crew time](crew-window.md)**. Test whether a later order turns the extra kit into an assignment saved.

**0.133 · [Gale dispatch](gale-dispatch.md)**. Compare orders before return. The next priority is whether preserving a kit changes what a captain can do later.

**0.132 · [A different appointment](appointment.md)**. The synthetic appointment trial missed the proposed threshold. Keep it as a regression check and move the next test before the return.

**0.131 · [Frame cost](cost.md)**. Separate render time from interactive performance. Revisit the [current roadmap](brief.md) for the order of gameplay work.

**0.130 · [Sable](sable.md)**. Hold the current silhouette. Compare shading and motion on identical meshes and watch for regressions in dark water.

**0.129 · [Underwater framing](framing.md)**. Keep the closer low orbit. Test perceived mass during turns and inspect the stern and bow at a fixed camera distance.

**0.128 · [Inspect routes](inspect-routes.md)**. Q exposes the traffic schedule. Measure whether the next decision changes when a convoy interrupts a hold.

**0.127 · [Passage timing](traffic-time.md)**. Verify that current access and future changes remain distinguishable at speed. Preserve manual control over interruptions.

**0.126 · [First departure](launch.md)**. Test whether a new captain can distinguish the active step and a future closure on the exterior view.

**0.125 · [Helm orders](steady-helm.md)**. Restored Auto while inspecting other ships and added a timed station marker. Test how well the command model transfers to the main encounter.

**0.124 · [Shore relief](shore.md)**. The captain can forfeit the assignment and still attempt a return. Test whether players value that outcome. Two different timing rules still won 190 of 192 standard returns.

**0.123 · [The missing choice](helm-choice.md)**. A simple transfer check won 94 of 96 departures. Prioritize a consequential early commitment over more navigation controls.

**0.122 · [Helm](command.md)**. A 16-knot speed order still missed North. An automatic return cleared it. Test whether captains can distinguish traffic closures from their own arrival and whether the automatic order dominates across departures.

**0.121 · [Gale](gale.md)**. The repair benefit survived a separate set of departures. Lighter damage reversed the choice. Test whether the full patrol asks for decisions beyond the speed threshold.

**0.120 · [Repair run](repair.md)**. Test full returns with and without repair. A plain stop reproduces the same difference, so the trial demonstrates a helm decision. Crew value remains open.

**0.119 · [Passage clock](brief.md)**. A post-repair speed order caused the #41 departure. Discard the earlier repair tradeoff claim. Compare official holds only after completing the assignment.

**0.118 · [Close observation](scale.md)**. G can hold an individual civilian ship in a fixed overhead frame. Prioritize testing whether a change in the world gives the captain a reason to revise orders.

**0.117 · [Formation scale](scale.md)**. Speed beside each hull distinguishes a stopped ship from one creeping forward. Test whether the water and camera alone can communicate this next.

**0.116 · [Choose patrol](choice.md)**. Players can change assignments directly. Count unprompted second starts and completed returns before drawing conclusions about replayability.

**0.115 · [Consequences](consequence.md)**. Separate traffic delays from port decisions. Measure whether a player understands the existing obligations before adding more variants.

**0.114 · [Read while watching](inspection.md)**. Keep the fixed view while checking another ship. The study now separates automated watch success from voluntary replay.

**0.113 · [Inspect and return](inspection.md)**. Chart and fixed exterior views can now survive a closer look. Test whether new players can explain the two camera modes.

**0.112 · [Sealed watch](watch.md)**. Full patrols confirm a second assignment. The early switch dominates fresh departures. Keep separate results for battles.

**0.111 · [Return pilot](return.md)**. Which passage remains within reach depends on the crew and route. Neither route worked in seven of 21 managed cases.

**0.110 · [Open ocean convoy](sailing.md)**. Independent schedules change arrival times. The seven-speed forecast found no strict ranking reversal. Test a competing commitment next.

**0.109 · [Crew debrief](after.md)**. A replayable crew order now appears beside the earlier readings. All five crew-only trials lost the assignment.

**0.108 · [Crew drill](crew.md)**. A third kit and a dry boat are competing outcomes in a playable incident. Both crews survived the sampled minute. Measure later consequences and unprompted choices before adding more roles.

**0.107 · [Pilot exchange](exchange.md)**. A good initial booking can now fail after a schedule change. A simple rule still matches the strongest tested outcome. The next test moves to overlapping crew demands in the existing game.

**0.106 · [Depth orders](depth.md)**. Players can now distinguish an order from the response. The next priority is a voyage where new information changes the best choice after departure.

**0.105 · [Watch history](history.md)**. Match a report to Sable’s readings during a single battle. Test how much of the scene should remain visible while reading.

**0.104 · [Pilot slots](slots.md)**. Immediate relief and waiting now produce different winners. The larger displayed margin still wins every held-out case.

**0.103 · [Bergen watch](bergen.md)**. A late relief ship now extends the watch. The same response rule still wins every main case.

**0.102 · [Relief test](next.md)**. Watch relief has no actual relief ship. The [water comparison](water.md) tests what players can read from the formation view today.

**0.101 · [Changing orders](dispatch.md)**. Two movement assignments and a sealed variant are playable. The captain can make a different choice on the same chart. Independent priorities and human evaluation remain open.

**0.100 · [Opening audit](priorities.md)**. Both main modes repeated one assignment in 96 starts each. Test changing orders on fixed geography before further tuning the passage estimates. Older entries below preserve the evidence and proposed tests at the time.

**0.99 update** · [Earlier entry can mean later completion](routing.md). We found 42 reversals in 675 comparable forecasts. The comparison now leads with completion when both estimates are usable. The next test should measure whether players notice a changed constraint and can explain why their plan stopped working.

**0.97 update** · The [matched route trials](routing.md) found unique successes for each passage. The one-change rule failed the waiting test. Keep both choices, review closures in the watch log and test whether players can explain forecast errors before adding more routes.

**Make the player responsible for one submarine in a changing sea.** Use Cold Waters as the reference for what a captain has to decide and Sea Power for how the surrounding world explains itself. The next build should make a player change a plan for a reason they can explain afterward. Stop expanding the campaign, fleet catalogue and timing game until one encounter passes that test.

**Read the studies** · [Cold Waters](cold-waters.md) · [Sea Power](sea-power.md) · [Desktop interface](interface.md) · [Scripted walkthrough](playthrough.md) · [Player decisions](decisions.md) · [World and scale](world.md)

**[0.96 reassessment](current.md)**. A repeat of the 0.51 Open ocean tests shows unchanged aggregate results. Convoy crossing offers more varied civilian activity and is now directly playable from the title screen. The analysis below records the original baseline and proposed gates. Release-by-release progress follows the source notes.

# Why the current game feels thin

Open ocean gives away most of the situation at the start. The roster supplies the answers, the objective is usually settled early under the tested script, and much of the remaining trip is spent executing a return. The game has detailed controls for individual moments. It rarely asks the captain to reconsider an earlier commitment.

## What 0.51 actually did

All three Node probes reproduced the archived summaries byte for byte in the 0.51 working tree. They measure specific scripted behaviors and cannot estimate human win rates. The experiments and acceptance thresholds below are proposals.

| Probe | Observation | What to challenge |
|---|---|---|
| Openings, seeds 1–96, no input | 96 layouts, three weather labels, one assigned objective, one named convoy cast. Every contact had full confidence at 0 and 180 seconds in every run. | Random placement alone produces little uncertainty. Can two runs demand different interpretations of the same opening? |
| Both passages, seeds 257–512, standard crew | A fixed policy with automatic patching won 498 of 512 encounters, or 97.3%, without a pulse input. It won both passages on 242 of 256 seeds. | A player can largely bypass the feature we just spent time polishing. The route choice rarely changes the binary result under this policy. |
| Same policy without automatic patching | 145 of 512 wins, or 28.3%. No manual intervention replaced the automatic response. | A single crew response carries enormous weight. Compare two competent crew strategies before changing difficulty. The 68.9 percentage point difference does not establish that manual play is weak. |
| Successful runs in the first policy | Median first objective at 72 seconds (01:12), median finish at 1,022 seconds (17:02). The median per-run share of time through the first objective was 7.05%. | Look at the remaining 93% of simulated time. Which intervals create tension and which are safe to skip? Measure wall time separately. |
| Civilian movement, 128 passive starts | All observed groups went through engine trouble, matching pace, waiting and regrouping. None yielded in these samples. Runs ended at 735–975 seconds, before the 1,320-second deadline. | A group can move convincingly and still repeat a fixed story. Make passage availability depend on where the ships actually are. |

Across all three crew allocations, both passages and both assistance settings, the script reached the initial objective in 3,072 of 3,072 runs. Win counts were identical across crew allocations for each assistance setting. The script leaves several resources unused, so these numbers cannot distinguish their value under attentive play.

The [0.51 walkthrough](playthrough.md) found a problem before that first objective. The prominent route command appears to begin the second step immediately. The Orders button folds a panel, the briefing uses an unlabeled icon and its return control starts below the visible area. After switching from [watching Fjord](../evidence/gap51/pilot/convoy.png) to the [chart](../evidence/gap51/pilot/chart.png), the player sees Petrel in the roster without a visible reminder of Fjord. Fix these orientation problems before measuring whether players understand the deeper scenario.

A useful control is to compare early and late decisions with the same seeds, permissions and crew effort. An easier difficulty can have a high win rate and still offer meaningful choices. Measure costs, recovery options and whether the player has a reason to change course. Do not lower success rates by simply increasing incoming damage.

# What to borrow and what to leave behind

## Cold Waters

Neal Stevens describes repeat attempts with different conditions, an active campaign map and an approachable route into play in the [SUBSIM review](https://www.subsim.com/subsim-review-cold-waters/), supplied text lines 41–45. Lines 47–56 value chart and camera comprehension, question helm micromanagement and welcome selected abstractions. Lines 58–85 describe local damage, recurring interruptions, fine visual detail and restrained sound. These are the impressions of one reviewer writing in 2017.

The [Basalt On Fire review](https://medium.com/@BasaltOnFire/how-great-is-cold-waters-5e8062f1367c), supplied PDF pages 4–7 and 9, connects strategic updates to the voyage and describes frustration with delayed exits. The crop on page 7 shows a compact tabbed station under a horizon. It cannot establish the proportions of the entire desktop. Borrow a readable command rhythm and a world that moves during travel. Avoid repetitive interruptions and unexplained waiting.

**Implication for Abyss.** Give one explicit assignment, let the crew execute standing orders, bring the captain back when the facts change, and show why the encounter can or cannot end. Keep precise helm controls available on demand. Allow withdrawal with a consequence and a legible reason instead of making every departure feel like standing on a marker.

## Sea Power

The [Stormbirds hands-on](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/) is a November 2024 preview. Page 4 shows a substantial inset and contextual controls. Page 9 shows a smaller chart beside reference material. Pages 5–9 emphasize imperfect knowledge, pacing and a rising learning curve. Pages 10–13 show sequences of visual consequences and discuss useful, occasionally repetitive voice reports.

**Implication for Abyss.** Preserve a continuous sea, a chart and the object the player is inspecting. Let the chart change size according to the question being asked. Borrow selection, grouping, report history and linked reference material. A full fleet command hierarchy would compete with the single-boat role. Let nearby groups make independent commitments and expose only the reports available to the captain.

## Design tensions

| Design tension | Abyss decision | Evidence that would change it |
|---|---|---|
| Fleet control or single captain | One commanded boat. Other groups own their actions. The player can inspect reported activity and request updates. | If players cannot anticipate any group behavior even with clear reports, test limited coordination before adding direct control. |
| Continuous external view or uncertainty | The operational camera respects player knowledge. Reserve a freely explorable reconstruction for a clearly marked post-encounter review. | If players lose orientation, add a persistent own-boat locator and last reported place before exposing unknown activity. |
| More controls or delegation | Keep heading, speed, depth, crew priorities and time directly accessible. Put detailed work in the selected station. | If experienced players repeatedly open the same inspector during time-sensitive choices, promote that control. |
| Real scale or accessible pace | Preserve distances. Advance quiet time under an explicit stop rule and retain an exact pause. | If experienced players still spend long stretches with no decision after compression, change encounter geometry or event dependencies. |
| Cinematic action or accountability | A camera cut is optional. Every consequential event must still make sense with the camera and sound off. | If a player needs a replay to explain a loss, the live report failed. |

# The missing systems

The following are design proposals for Abyss. Where the reference sources do not establish a specific mechanic, the proposal is an original experiment.

| Area | Current weakness | Next playable change | Acceptance test |
|---|---|---|---|
| Briefing and onboarding | Multiple modes and named campaigns compete with the recommended start. The first objective gives little context for why a choice matters. | One recommended encounter, Continue, and a scenario library. A short brief states the job, known facts, uncertainties, time budget and conditions for leaving. | A new player starts, pauses, names the job and identifies a fallback unaided. |
| Information and trust | Full-confidence named roster. Selection, external camera and reports can each supply a different interpretation. | One public record per contact with stable identity, last report time, status, uncertainty and source. Preserve earlier revisions. Use the same record in labels, voice, camera, save restoration and review. | Two hidden worlds with identical public reports produce identical player-facing information until a revision. |
| Station work | The pulse exercise teaches timed input. A successful script skips it. | Keep practice as an optional exercise. Test an encounter where a crew member can reconcile conflicting reports, manage damage or maintain the existing watch. Every assignment has an opportunity cost. | Players can name what they gave up. Repeating a reflex input cannot dominate mission performance. |
| Encounter consequences | A timed animation, a straight chart estimate and a result can feel like separate games. | Build a single fictional event history from commitment through interruption, resolution and aftermath. Show elapsed progress only when the player has a report. Label uncertainty explicitly. | Chart, exterior, audio, log and restored game agree on subject, timing and result. An interrupted event never reports a completed result. |
| Opposing behavior | Sparse scripted decisions and repeated incident timing limit surprise. | Give each fictional group a purpose, a schedule, a reason to revise it and a fallback. Restrict decisions to its own game information. Record why its plan changed for internal review. | Swapping hidden player state alone cannot change a group's order. Changing a report available to it can. |
| Convoy and traffic | Group movement exists, but a separate timetable controls passage occupancy. | Derive closure and reopening from actual crossing, with a forecast and a correction. Try a delay that clears, a group that waits, and a group that splits. | A controlled delay changes both observed traffic and the passage decision. Identical delays replay after saving. |
| Damage and crew | Six rooms, local flooding and a support deck exist. The automatic patch dominates one scripted comparison. | Distinguish an immediate crew task from a slower recovery plan. Show current condition, trend, crew occupancy, next consequence and time to reassess. Let a surviving impairment affect the return. | Two credible recovery plans each preserve something the other sacrifices. Independent players explain the outcome. |
| Command and navigation | Precise helm and a waypoint exist. High-level intentions and their cancellation are weak. | Preview a route with a stop condition, a fallback, and an estimated arrival range. Make delegated orders visibly pending, accepted, interrupted or finished. | Cancel or override with one action. No old order restarts silently after inspection or reload. |
| Time | Faster travel can skip important moments. Repeated low-value interruptions erode trust. | Offer advance until a named condition. Stop when a commitment becomes invalid or a decision deadline arrives. Batch routine updates. | Replay at 1× and accelerated time reaches the same tick with the full response window. Count false stops and missed decisions separately. |
| Scale and camera | The chart can show Bergen 12.76 km away while exterior code excludes vessels beyond about 1.9 km from the camera subject. Changing focus can feel like jumping between separate sets. | Keep the 40 × 26 km map for now. Test distant, low-detail silhouettes for known visible ships, coherent haze, horizon, shoreline and wake scale. Preserve bearing context through cuts. | Matched near, middle and far views show no abrupt disappearance at the old boundary. Unknown subjects stay protected. Test depth, weather and occlusion. |
| Hulls and air activity | Existing ship geometry can read well in silhouette while paint, water contact and behavior remain generic. Air activity lacks a verified end-to-end comparison. | Finish one working group with visibly different roles and persistent condition. Prototype one aircraft with a schedule, visible arrival, departure and continuity before building a catalogue. | Review every changed model in two angles and motion against comparable imagery. Remove the model if the role makes no difference in play. |
| Ocean and weather | Wave size, repeating highlights and weak hull contact undermine scale. Weather affects several systems but convoy movement receives no weather input. | Couple one weather transition to civilian travel, changing arrival reports, motion, light and sound. Test local water contact against the existing version. | A calm and rough run diverge consistently. Blind viewers identify the larger ship and rougher sea without labels. |
| Audio and crew voice | Distinct tones exist. Scheduling tests cannot prove players recognize them. | A short crew acknowledgement names the changed fact. Provide synchronized text, priority, deduplication and a quiet interval. Keep ambience continuous across views. | Sound-on and muted players identify the same event and urgency. No duplicate calls on pause or restoration. |
| Mission design | A recurring assigned objective followed by a timed exit makes different maps play similarly. | Author three jobs on the same sea state with different success conditions, including partial completion and voluntary withdrawal. | Players change a decision when the job changes even with identical geometry. Every exit states what was achieved and what remains. |
| Debrief and replay | A track and log exist but a chronology alone cannot explain a decision. | Pair the order, what the player knew then, the revised report, the consequence and a retry from the same branch. Keep later knowledge separate. | A player can explain a loss and retry one choice. Saving and resuming reproduces the original public timeline. |
| Campaign and eras | Strategic modes already exist. Expanding them now multiplies unresolved encounter problems. | After the encounter gates, connect three deployments through damage, crew availability, shipping schedules and changed orders. Choose one era first. | The first outcome changes a later opportunity in a way the player notices. Different strategies remain viable across held-out seeds. |
| Performance and reliability | A short Economy run on Linux SwiftShader averaged about 4.8 callbacks/s. No M2 benchmark exists here. | Instrument the actual desktop build, including busy sea, chart, cutaway, transitions, saves and long sessions. Preserve old journals and test two-tab saves. | On the target M2, require stable High at 30 FPS, aim for 60, and report frame-time tails, stalls, memory and failures separately. |

# Rebuild the command screen

In the paired 1280 × 720 capture, the chart occupies 976 × 510 pixels, about 54% of the screen before overlays. A folded challenge view from a different phase occupies roughly 59%. The comparison reveals a space budget, not a measured improvement. The [breach screen](../evidence/core47/final/breach.png) repeats incident information while its deadline sits away from the clock. The largest problem is that inspecting something can change the camera or the player's station.

## Desktop layout to prototype

| Region | Default | When a decision arrives |
|---|---|---|
| Top watch strip | Objective, next commitment, clock, speed and pause. Show who the player commands at all times. | One persistent incident beside the clock. Example “Helm leak · Paused · 18 s to decide after resume.” |
| Main view | Chart or exterior, with a resizable inset. Reserve at least 65% of the idle desktop for unobstructed chart content. | Keep the last chart center, zoom and selected subject. Show what changed at its reported position only when known. |
| Right inspector | Collapsible. One subject, report age, previous status, current order and contextual actions. Crew, log and reference are tabs in this space. | Show the consequence of waiting, available crew and two alternatives. Keep critical alerts visible when folded. |
| Bottom helm | Compact current and ordered values, trend, arrival range and cancel. Expand detailed tapes on request. | Separate the accepted order from the proposed change. Show its expected effect before commitment. |
| Optional detail | Cutaway, full log, reference library and cinematic review. | Closing returns to exactly the prior display. Never restart time silently. |

**Interaction rules.** Click a symbol to inspect. Use a separate Follow action to move the camera. An explicit order mode previews a change and Escape cancels it. V changes the view while preserving context. O folds the inspector without leaving Combat. A camera cut cannot change the selected subject or issue a helm order. A player should always be able to distinguish “I command Sable,” “I am reading Bergen's report” and “the camera follows Fjord.”

**Visual direction.** Use the current typefaces for the first layout test to isolate the information architecture. Reserve the book face and ivory stock for dispatches, the sans face for commands and the mono face for aligned changing numbers. Use tabular digits and readable units. Reduce contour contrast before reducing label size. Use a single accent for the selected subject and a separate warning treatment with icon and text. Remove empty log space and duplicate dry indicators. Keep a visible focus outline independent of selection.

**Test the redesign.** Compare the same quiet chart, incident and recovery at 1280 × 720, 1440 × 900 and 1920 × 1080, at 100% and 120% UI scale. In each of two groups of ten, new and experienced players, require nine to identify commanded boat, inspected subject, camera subject, time state and remaining objective in ten seconds. Require zero unintended orders, camera jumps or clock changes. Test with sound muted too.

# First playable revision

## One encounter called The Late Crossing

Use Sable, Fjord, Bergen and Puffin on the current Open ocean chart. Retain the existing contested assignment. The captain has to satisfy the assignment and return through a changing shipping situation. This is a test of independent actors and credible commitments. It does not add a rescue objective.

1. **Brief.** Give a return deadline, two feasible passages and a report that Bergen is due through one of them. The chart shows the report's age. The captain chooses an initial plan and what should interrupt accelerated travel.
2. **Commit.** The crew acknowledges the order and shows its cost. A single inspector carries the same order into exterior view. The ship continues through quiet time without extra clicks.
3. **Revise.** Change one hidden civilian condition between matched runs. Bergen recovers, the group waits, or the group separates. Group movement changes the predicted crossing. The player sees the correction when a report arrives. The first visible sign must have an intelligible source.
4. **Decide.** The captain may keep the plan, wait for an update or switch passages. Waiting consumes time. Switching gives up progress. Crew attention spent on the new report delays another task. No choice should win under every branch.
5. **Live with the result.** If the group is still in the passage, a clock reaching its former scheduled opening cannot clear it. A damaged boat, busy crew and prior orders survive changes of view. Leaving early has a documented partial outcome.
6. **Review.** Show the original estimate, its revision, the order in effect, the result and one decision worth retrying. Retry the same conditions or a fresh branch. Keep the original timed exercise selectable in the comparison build.

## Why this is the first test

It reuses existing ships, the chart, route choices, crew allocation, time controls and journal. It exposes whether those systems can tell one consistent story. If the best policy is always to wait for the warning and click the highlighted option, the scenario fails even if all its animations look convincing.

# Delivery order

The following proposals are ordered by dependency. Each stage should leave a playable build and preserve the current encounter as a comparison fixture.

| Sequence and owner | Deliverable | Exit gate or reason to stop |
|---|---|---|
| 0 · QA and design | Pin a reference build and seeds. Record the existing task flow, ship visibility, clock stops and scripted outcomes. Keep the three reproduced summaries and retain per-run data for future variants. | Explain any mismatch before balancing against the numbers. Keep graphics and input settings fixed for comparisons. |
| 0A · Early gameplay comparison | On the same seeds compare live rhythm against a version with timed input removed, its rewards disabled and practice still available. Hold camera, crew automation, clock and geometry constant. | Log effects on time, crew use and choices. If one branch simply loses resources, repeat with matched resources to isolate the input task. Preserve both versions until player tests. |
| 1 · UI and input | Give the briefing a named entry and pinned return. Distinguish optional advance positioning from the active objective. Split inspect, follow and order. Consolidate incident and clock. Test a compact helm and optional inspector against the old chart. | Pass the identity and accidental-input tests. If comprehension falls, restore the old control arrangement and keep the input separation. |
| 2 · Simulation and presentation | Introduce the shared report record for one civilian group. Migrate chart, list, camera, ETA, log, voice and save reconstruction together. | Identical public histories yield identical displays. No hidden facts leak. Old saves restore using their original rules. |
| 3 · World and AI | Build the three Late Crossing branches. Replace the chosen crossing's schedule-only gate with observed occupancy. Add a single condition-based time stop. | Compare two fixed choices and one adaptive policy across fresh seeds. Each fixed choice must earn unique successes. If the better fixed policy wins at most 90%, target a ten percentage point improvement at comparable cost. Above 90%, require comparable wins and a predeclared cost reduction such as 15% less median waiting on paired wins. Record crew use and failures separately. |
| 4 · Gameplay and crew | Compare current timing challenge, optional practice only and delegated crew priority. Keep the same conditions and view controls. | In a counterbalanced desktop test with 12 people, at least nine explain their tradeoff and eight voluntarily replay. Record preference separately. Keep an interaction in the core only if it changes a decision players value. |
| 5 · Outcomes and mission variety | Add a causal debrief and partial outcomes. Try three jobs with different constraints on the same geography. | At least eight of ten players explain what changed, why the result occurred and what they would try differently. No job should be solved by one unchanged script. |
| Parallel · Rendering and audio | Test one distant group, one rough sea, one linked effect and one crew report. Establish M2 baseline before scaling content. | Compare matched motion clips and input latency. Reject a visual gain that introduces disappearance, a hidden-information leak or a major frame-time regression. |
| Later · Campaign and content | Connect three deployments and only then widen era, platform and scenario coverage. | Two independent repeated campaign runs show different recoverable consequences. Do not unlock this work by merely completing the UI checklist. |

## First five changes in the repository

1. Keep a baseline scenario and record the time of first decision, first objective, crew intervention, route revision, exit and total active player time. Save the reason for every automatic stop.
2. In main.js, split selected record, followed camera and controlled boat. Remove mode changes from ordinary inspection. Add browser assertions for V, O, click, Escape and return from damage control.
3. In chart.js and style.css, build the inspector and one incident strip. Compare a quiet frame and the same busy frame before changing typefaces.
4. In breakwater.js, convoy.js and traffic.js, add a versioned public report for one group and move the experimental passage to actual occupancy. Do not change every scenario at once.
5. In the journal and review, retain the version, public report revisions and decisions needed to reconstruct the branch. Include a save from before the correction and another after it. Keep the original version readable.

# How to judge progress

**Simulation.** Use the original 257–512 seeds for diagnosis. Freeze policies and game rules before using 513–768 as a held-out set. For each route record outcome, time, retained capability, manual interventions, and whether information changed a decision. Compare competent alternatives with the same assistance settings. Inspect individual counterexamples even if the averages pass.

**Presentation.** Match viewport, object fraction, weather, lighting, camera motion and duration. Use three clips per build covering surface, submerged and a busy incident. Randomize order and allow ties. Score scale, materials, water contact, orientation, sound and readable consequences separately. Hide branding where feasible, ask whether the participant recognized the game and report that bias. Do not claim a blind preference from identified reference screenshots.

**Reference play.** Acquire current playable versions and record build, DLC, mods and settings. In Cold Waters measure time to understand the assignment, first meaningful revision, time spent waiting and ability to explain departure. In Sea Power measure time to identify a selected group's status, inspect context, restore orientation and explain a changed plan. Compare only overlapping tasks. Use separate runs for natural play and equal-duration clips. Record input count, wrong actions, recovery time, volunteered replay and written reasons.

**Hardware and stability.** On a named M2 MacBook Pro record GPU, RAM, OS, browser, resolution, power setting and quality. Measure sustained High in the same scenes, median and p95/p99 frame times, longest stall and memory growth. Budget 33.3 ms per frame for 30 FPS and 16.7 ms for 60. Repeat cold and warm starts, a two-hour session, interrupted saves and reloads. A corrupt save, unintended command, information leak or major frame collapse blocks release independently of preference scores.

# Evidence and limits

The comparison combines the supplied reviews, earlier [manual](../COLD_VISUALS.md) and [image](../SEA_VISUALS.md) studies, [0.51 scripted desktop walkthrough](playthrough.md), earlier 0.47–0.50 captures, current code and reproducible simulation probes. The Sea Power article covers a 2024 preview and the SUBSIM account covers an early Cold Waters release. Neither reference game was run here. No claim of current patch parity, human comprehension or competitive preference follows from this work.

| Measured question | Run from the repository root | Archived summary |
|---|---|---|
| How different are the openings? | [node tools/opening-gap51.mjs](../../tools/opening-gap51.mjs) | [96 seeds at 0 and 180 seconds](../evidence/gap51/opening-gap.json) |
| Which choices affect the outcome? | [node tools/decision-gap51.mjs](../../tools/decision-gap51.mjs) | [Six policy arms](../evidence/gap51/decision-gap.json) |
| Which civilian behaviors occur without input? | [node tools/world-gap51.mjs](../../tools/world-gap51.mjs) | [128 passive starts](../evidence/gap51/world-gap.json) |
| What happened during the opening walkthrough? | [node docs/evidence/gap51/pilot/play.mjs](../evidence/gap51/pilot/play.mjs) with BUILD pointing to the 0.51 package | [Browser run and build hash](../evidence/gap51/pilot/run.json) |

The [paired chart](../evidence/core48/paired/states.json) and [renderer](../../ocean.js#L1021) establish different limits on chart context and exterior rendering. The 1.9 km cutoff does not describe visibility in every condition. The [performance evidence](../PERFORMANCE.md) is specific to the tested configuration. The [rhythm study](../SUBGAME_REVIEW.md) and [practice screen](../evidence/core50/release.png) document feedback quality separately from the question of whether timed input deserves a place in the main game.

# Implementation record

**Playable experiment in 0.52** · [The Late Crossing](trial.md) tests the proposed interaction with three scripted cases. The measurements below describe the original real-time encounter.


**Real-time follow-up in 0.58** · [Convoy crossing](../PLAYTESTS.md#058--convoy-crossing-in-real-time) brings a variable civilian delay into the return decision. Test whether players notice the changed circumstances and can explain a revised plan. The hands-off control records a closure in 50 of 256 runs. The independent player gate remains open.

**Route decision in 0.59** · [Lead-time comparison](../evidence/core59/lead.json) found that a switch at closure came too late in every observed case. [The new review](../evidence/core59/review.png) gives both estimates before a switch. Next measure whether players can tell a possible interruption from a confirmed closure and independently choose a course.

**Crew decision in 0.64** · [Paired orders](../PLAYTESTS.md#064--paired-crew-orders) let the player compare support work against each main order. In the scripted first-breach sweep, 384 of 768 drainage jobs found nothing to drain on completion. Test whether a new player preserves that time and can explain which later jobs a choice rules out. The effect on win rate and long-term strategy remains open.

**First attempts in 0.65** · [Three agents tried the 0.64 drill](../PLAYTESTS.md#065--first-breach) without a walkthrough. They completed their assigned tasks. They also found transient flooding hidden behind dry forecasts and controls that moved during selection. Repeat with human players who choose their own priorities. A scripted alternative and a requested task do not demonstrate a spontaneous change of plan.

**Scale and course in 0.66** · [Chart study](../PLAYTESTS.md#066--chart-scale) separates symbol size from physical distance. Next ask new players to point out where Sable is going and how far away the passage is before touching the helm. Record errors and time to answer at both zoom levels.

**Command sidebar in 0.67** · [Active helm order and hull status](../PLAYTESTS.md#067--command-sidebar) address two issues in the [desktop review](interface.md). The camera and inspection still need independent controls. Test whether inspecting a civilian can keep the current chart center and selection intact.

**Independent civilian inspection in 0.68** · [Convoy reports](../PLAYTESTS.md#068--convoy-reports) extend 0.56’s chart inspection to the inset. A player can now frame a ship with Sable on the chart and watch another in Exterior. Verify that new players discover the choice and can name the camera subject after framing.

**Crew consequences in 0.69** · [Matched survival trials](../PLAYTESTS.md#069--crew-time) show that the value of a first job depends on starting supplies and later incidents. Test whether Workshop remains the obvious early choice on different routes with human players. Record completed goals, abandonment, water exposure and time spent inspecting forecasts separately.

**Departure choices in 0.70** · [Matched route trials and planner captures](../PLAYTESTS.md#070--departure-orders) exposed a misleading assumption. A route's direct travel time at 16 kn said little about the boat's actual opening order. Players can now choose helm independently, compare projected motion with the route and see scheduled hold conflicts. Next test whether a new player can explain the difference between arriving, finding the passage clear and completing a hold as convoy traffic changes. Start with Convoy crossing 145 on Outer, compare the opening estimate to the first traffic report, then restore a save during closure. Keep scripted survival results separate from judgments about player preference and mission balance.

**Live traffic in 0.71** · [Crossing 145](../PLAYTESTS.md#071--passage-traffic) now distinguishes current occupancy from permission to hold. The same observed gap previously appeared on approach and departure. The chart shows direction and Compare routes shows distance. A staged test showed that even a successful wait for traffic can consume the remaining time before flooding overwhelms the boat. Next test players' understanding of these concurrent clocks. At 09:03, 15:42 and 16:07 ask first-time players to identify the current obstruction and whether time inside counts, without opening a manual. Seek nine correct answers out of ten per checkpoint within twenty seconds and zero unintended course changes. This human test is pending.

**Flooding decisions in 0.72** · [Crossing 145 at 16:07](../PLAYTESTS.md#072--flooding-decisions) now exposes how crew orders can change survival during a passage delay. Under current conditions a 60-second repair loses the boat after 24 seconds. Continuous pumping holds the water level through the forecast. The next usability test should ask players to explain both outcomes before acting and verify that they understand when the forecast will change. The competing cost is less scroll space for orders at larger text sizes.

**Spatial continuity in 0.73** · The [formation view](../PLAYTESTS.md#073--convoy-formation) gives the civilian convoy a shared frame of reference. The cut from Sable still jumps over 11 km at the opening. Next run the [world scale study](world.md) with matched lenses. Ask players to rank the three ships by distance from Sable and locate Sable after switching views. Record errors and time to reorient with the inset open and closed. Test a north-up view if the rotation causes mistakes.

**Orientation in 0.74** · In a [masked internal screenshot comparison](../PLAYTESTS.md#074--orientation) one independent reviewer could now rank ships and identify the widest pair. Check the loss of the persistent follow instruction with new players. Then test whether viewers can explain why Fjord resumes movement while Bergen still reports engine trouble in Crossing 63. The group's activity history already records job changes. Try clearer language for the existing reports before changing the simulation.

**Concurrent delays in 0.75** · [Crossing 63](../PLAYTESTS.md#075--convoy-delays) shows two delays at once and preserves their different end times. Next compare a sailing without an engine interruption to the existing one, holding the route and weather constant. Record changes to passage occupancy, choices and outcomes. Check that players can distinguish a ship ending its own delay from permission to enter the passage.

**Variable sailings in 0.76** · [Matched runs](../PLAYTESTS.md#076--variable-sailings) show that removing mandatory engine trouble can move a closure earlier by several minutes. The next question is whether earlier traffic creates meaningful choices. Test the same route in 97 and 145 with independent players. At the proximity notice ask whether they expect a conflict at arrival, what evidence they used and whether they changed course. Record time waiting, time lost to switching and outcome. Compare with voyages where the convoy passes wide. Treat proximity as a warning, never as certainty of closure.

**Traffic and timing in 0.77** · [Compare passages](../PLAYTESTS.md#077--passage-timing) shows when a hold could finish and whether near-term flooding makes that too late. Test whether new players can explain why 97 can stay on the same course at its first warning, why 118 expects a delay after entry and why 145 requires an immediate survival decision at 15:42. Then check whether a change of pace in 163 makes players revisit an earlier estimate. The biggest uncertainty in the passive data is how often the boat survives to the planned entry time.

**Scheduled transit in 0.78** · [Encounter 163](../PLAYTESTS.md#078--scheduled-transit) now flags a possible delay before it happens. The next decision is still hard to read. Both routes can show no ETA with the damaged boat. Compare starting pumps and stopping to repair from the same save. Show what each costs in time, how long the boat can stay afloat and whether a continuous hold remains possible. Ask independent players to predict those consequences before giving an order.

**Crew decisions in 0.79** · [Paired replays](../PLAYTESTS.md#079--crew-forecast) show why a single water percentage is insufficient. In 163 two choices leave the boat dry after one minute, but only restarting after repair produces an entry estimate. Later damage prevents that entry. Run a counterbalanced pilot with 12 desktop players comparing the original, a short warning with a crew shortcut and the preview with the same shortcut. Rotate matched encounters. Ask players to explain the alternative, restart requirement and what could change the forecast. Record time, scrolling, unintended orders and route errors. Keep the extra detail if at least nine explain it correctly, two more choose a viable option than with the shortcut alone, and switching errors do not rise. This is an open test. The shortcut is a proposed variant.

**Review crew in 0.80** · [Browser checks](../PLAYTESTS.md#080--review-crew) exercise the shortcut with the three-row preview. This is one arm of the pilot. The warning-only variant and human decision measurements remain open. Stop adding passage details until the pilot shows what players miss. The next independent priority is [weather as part of the world](world.md). Test whether players can tell which civilian ship first encounters rougher water from motion, sound and the surrounding sea. Compare matched sailings with clear weather and with local rough water. Verify replay consistency across speed settings and after reload before judging recognition.

**Moving seas in 0.81** · [Matched Gale departures](../PLAYTESTS.md#081--moving-seas) show local weather changing convoy pace and sometimes shortening a traffic delay. The first pass uses a single front with identical timing relative to the group at departure. Evaluate the result with labels hidden, a wide view and an uninterrupted audio sample. Can players identify the first ship to slow, distinguish weather from engine trouble and explain the change in arrival time? A repeatable answer matters before varying direction, departure phase or coverage.

**Formation view in 0.82** · [Unlabeled crops](../PLAYTESTS.md#082--formation-view) let independent agents locate the rough water in Gale 92 after two shading passes. The next question concerns movement. Can a player watching at 1× distinguish a speed change from a camera adjustment? Test adjacent moving and stopped ships against the same coastline or chart reference. Include an engine delay without the band. Static frames cannot establish this result.

[0.83 paired trial](../PLAYTESTS.md#083--fixed-camera) · An optional steady frame made a stopped tug easier to distinguish in one crossing. Ships appear smaller. Test range comprehension before changing the default.

[0.84 helm limits](../PLAYTESTS.md#084--helm-limits) · The order and binding speed limit now agree with the simulation. An independent agent read the final instrument correctly. Test whether people can also explain how to recover. For the next gameplay pass, make the largest interrupted hold selectable in replay. Show lost seconds and recorded circumstances, distinguish simultaneous events from known causes and return the player to the preceding five seconds.

[0.85 interrupted holds](../PLAYTESTS.md#085--interrupted-holds) · Reviewers could now identify an eight-second setback in a successful return. The comparison also exposed a one-second discrepancy between order time and the next sample, since corrected. Next test whether a player can anticipate a reset from the live chart before committing. Keep the debrief separate from any explanation of why the whole mission ended.

[0.86 live comparison](../PLAYTESTS.md#086--protect-an-active-hold) · The same 16:16 choice is now playable from a paused comparison. Keeping course cleared the passage at 16:20. Switching twice at the same time finished at 16:28. Test transfer to an unfamiliar scenario where the current route is interrupted and switching could help.

**0.87 · Separate inspection from commitment.** A paused open-water click now previews the turn and names any route that accepting it would discard. [Matched desktop checks](../PLAYTESTS.md#087--manual-heading-preview) cover cancellation, acceptance and uninterrupted live steering. Next, test whether a new player can distinguish the immediate task from optional early return with the guide open and closed. Count wrong first actions and time to first correct order before deciding whether to collapse the helm.

**0.88 · Route clarity.** Two fresh agents understood the sequence in 0.87. One hesitated over a route line pointing to a future objective. [Matched chart and inset comparisons](../PLAYTESTS.md#088--return-routes) favored suppressing the line until ordered or due. Keep the helm open. Next test whether players understand why an ETA can remain after releasing Auto helm. Time and score first actions with people before claiming onboarding is solved.

**0.89 · Underwater presentation.** The [depth comparison](../PLAYTESTS.md#089--underwater-lighting) improved perceived descent in anonymous internal review. Prioritize profiling the 38 m regression, preserving lower hull contrast and testing motion during a continuous dive. No change to the hardware performance gate.

**0.90 · Render cost.** [Paired runs](../PLAYTESTS.md#090--moving-water) show the limits of timing a single frame on this host. Measure synchronized batches with an identical-build control. Validate visual quality during panning and on a high-density display before further scaling changes.

**0.91 · Choose speed while plotting.** The [route comparison](../PLAYTESTS.md#091--route-speeds) lets a player trade speed against cooldown and traffic closures. Next, ask new players to choose between two viable routes and explain how a later interruption would change their decision. Keep this separate from any claim of competitive parity.

**0.92 · Choose how to finish a leg.** [Brake at W1](../PLAYTESTS.md#092--brake-at-w1) adds a second outcome to the speed decision. A higher approach speed can carry Sable farther beyond a turn. Test whether players can anticipate this without a tutorial, especially near the zoom limit where the two chart symbols can overlap.

**0.93 · Reopen a workroom.** [Pump priority](../PLAYTESTS.md#093--pump-priority) links compartment water to the order in which support jobs become available. Test whether a new player can free Stores early, recognize the loss of Workshop time after assigning Stores, and explain when to keep Auto.

**0.94 · Catch the reopening.** [Next event and crew visibility](../PLAYTESTS.md#094--workroom-reopening) connect the pump decision to an opportunity to assign support. Test whether players can distinguish a linked compartment’s water level from actual overflow on the support deck.

**0.95 · Compare reopening times before acting.** [Room labels and pump estimates](../PLAYTESTS.md#095--compare-pump-choices) separate overflow from the linked compartment and show the effect of each priority on its workroom. Measure whether players can predict the cost to the other two jobs.

**0.96 · A direct start for Convoy crossing.** [Comparison and browser runs](../PLAYTESTS.md#096--random-crossing) show what varies between modes. Keep the adaptive route comparison open until paired runs demonstrate whether acting on the forecast helps.
