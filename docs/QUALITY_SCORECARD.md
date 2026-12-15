# Evaluation protocol v1

Use 0 for absent or blocked, 1 for prototype, 2 for competent, 3 for commercial and 4 for exceptional. Each higher level requires all prior evidence. Leave untested qualities open. These provisional engineering assessments on 14 December 2026 use [test evidence](PLAYTESTS.md). No total until independent tests and target performance are available.

|Category|Weight|1|2|3|4|Current evidence|
|---|---:|---|---|---|---|---|
|Engagement|20|Complete loop|Novices finish unaided|Repeat voluntary runs|Repeated blind preference|1 scripted finish|
|Simulation|15|Coupled damage|Seeded outcomes and save continuity|Independent edge-case suite|Emergent decisions across careers|2 tests|
|Visuals|15|Orbit and hull|Readable all angles|Asset and motion review passes|Blind wins across views|1 captures|
|Ocean|10|Moving swell|Smooth waterline|Weather and wake review passes|Repeated matched wins|1 transition flaw|
|AI|10|Independent rival|Distinct reactions across routes|Fair under unexpected play|Emergent fleet behavior|1 independent route race, limited adaptation|
|UI|10|Issue orders|Novices explain every pause|Accessible across devices|Blind preference in timed tasks|1 reviewer confusion|
|Audio|5|Signal and mute|Listeners identify cues|Mix survives device trials|Blind listening preference|1 signal tests|
|Campaign|5|Linked patrols|Persistent consequences|Balanced careers|Repeatable emergent stories|2 verified persistent damage and strategic recovery, balance open|
|Performance|10|Runs instrumented|Extended device stability|Verified M2 minimum|60 FPS high detail with margin|1 Linux only|

## Blind trial sheet

Freeze reference versions, seed, tick, weather, camera, viewport, audio level and hardware before capture. Use bow-quarter surface, broadside at depth and a converging chart. Remove identifying overlays only for visual trials. Randomize A/B order independently per judge, store the key separately and reveal after scoring. Record trial ID, matching conditions, axis, winner or tie, confidence, reasons, limitations and regressions. Mark unmatched or missing evidence inconclusive. Preserve all ballots.

Rate water, underwater scene, hull, lighting, weather, effects, framing, consistency, chart readability and production quality separately. Use matched motion and listening trials for audio and atmosphere. Require playable trials for controls, AI, choices and immersion. Test a novice and a returning player. Record orders, errors, time to understand an alert, perceived cause of failure and willingness to repeat. A blocked patrol, save corruption or a missed performance gate blocks release irrespective of score.

Current ledger for Cold Waters, Sea Power, Silent Hunter III–V and Silent Waters has zero matched trials, zero wins, losses or ties. All comparisons inconclusive. The internal reviewer saw the named game.

## Internal blind comparisons • 0.2

One evaluator saw two randomized pairs per round. All are 960×540 stills at 18 kn, sea 0.35, default orbit and presentation time 3 s. No results against commercial games. The judge received only labeled images. The same judge remembered parts of the first round, reducing second-round independence. The baseline was 0db3ebb throughout. Keep visual results separate from performance and motion.

|Candidate|Depth|Key for A / B|Ocean|Vessel|Lighting|Atmosphere|Overall candidate|
|---|---|---|---|---|---|---|---|
|7caf124|0|[old](evidence/v2/old0.png) / [new](evidence/v2/next0.png)|Loss|Tie|Tie|Tie|Loss, low confidence|
|7caf124|38|[new](evidence/v2/next38.png) / [old](evidence/v2/old38.png)|Loss|Tie|Tie|Loss|Loss, low confidence|
|c896a71|0|[new](evidence/v2/sea0.png) / old|Win|Win|Win|Win|Win, high confidence|
|c896a71|38|old / [new](evidence/v2/sea38.png)|Loss|Win|Win|Win|Win, moderate confidence|

The judge found blocky reflections and banding in round one, with very dark hulls in both versions. After horizon filtering and animated hull illumination the reviewer found improved scale and form. Bright foam, angular reflections and stretched overhead ripples remain. The baseline won underwater ocean texture twice. Include an upward-looking camera and a different evaluator next time. No category advances a tier based on these stills. Keep the simulation at 2, campaign at 0 and the remaining categories at 1 pending broader tests.

## 0.3 UI evaluation

The original interface failed the user's art direction review. Independent agents identified generic action styling, excessive uppercase text and control crowding. Revised stills and control tests are recorded in PLAYTESTS.md. The functional compass and scale tests support operability, but the reviewers were aware of the revision and no uncoached human session has been completed. Retain UI at 1 for now. No new competitive verdict.

### 0.14 review
Campaign variation stays at prototype quality. Seventeen paired patrols favored only the alternate exit, but a single mission order still dominates the campaign. Automated desktop evidence and agent criticism cannot establish human replay preference. See PLAYTESTS.md for losses and sample definitions. Hardware and commercial comparisons remain open.

### 0.15 review
Two blind underwater losses and one internal surface tie. The new hull animation has numerical coverage but no blind motion win. Performance remains open. The forecast beats the old fixed-order strategy in the independent standard-speed sample. Both policies win every sampled campaign at full speed. This gap prevents a campaign quality promotion.

## 0.25 review

Keep engagement, UI and visuals at 1 pending novice or blind external comparisons. The new station has scripted evidence for crew orders and handoff, and the live sheet has timing measurements. The first software-rendered run missed its timing threshold. A revision retained elapsed time through long frames and when accepting input. Two seed ranges yielded identical survival time within each crew policy, a sign that the pressure curve is still overly scripted. No commercial or hardware rating follows.

## 0.35 · Repeated play

Engagement remains 1. The [crew matrix](evidence/core35/crew.txt) shows sensitivity to job order, with identical outcomes on both routes under these scripts. They never complete the mission. The opening objective is unchanged. Reviewers identified ambiguous route tradeoffs, misleading room availability and a clipped repair line. See [playtests](PLAYTESTS.md). No comparable external blind preference trial, extended stability result or M2 frame-rate measurement. No aggregate grade.

## 0.36 · Navigation

[Testing](PLAYTESTS.md) establishes deterministic waypoint replay and clock agreement after crew interruption. The [route benchmark](evidence/core36/routes.json) separates navigation correctness from exposure to further incidents. Only 293/1,024 unattended runs matched the initial entry forecast under ordinary conditions. The comparison with the Silent Hunter review identified a missing control. No head-to-head play result, engagement grade increase or M2 performance claim follows.

0.37 · Chart readability improved in the measured fixtures. The blind comparison concerns two internal builds. External comparative evaluation and M2 performance remain open.

0.38 · Opening separation improved across 256 seeds. Chart labels passed the offshore crowd check. Echo outcomes and checkpoint replay have regression coverage. Model reviews flagged repetitive ship silhouettes and unclear crew positions. No blind external comparison, M2 frame rate, or extended-session certification. See MODEL_REVIEW.md for review scope.

## 0.39–0.41 · Crews, distance and traffic

- **Scale.** In the 1987 opening, nearest traffic moved from 1.84 km to 8.44 km. The chart fits 40 × 26 km. The first internal blind review preferred the wider chart but lost immersion with the distant camera. Only the unblinded follow-up favored the revised orbit. [Framing measurements](evidence/core41/framing.md) cover two desktop sizes.
- **Traffic.** Group members slow and regroup. [Movement](evidence/core41/ribbon41.md) shows a timed incident and fixed lanes. Tern's choice varies but 124/128 western approaches still favor Outer. There is no coordinated opposing battlegroup.
- **Decisions.** [Route outcomes](evidence/core41/routes.txt) show that the same crew policy wins 256/256 North and 242/256 Outer in Open ocean. North is too forgiving under that policy. No engagement score increase.
- **Art.** [Four vessel reviews](evidence/core41/models41.md) identified silhouette and material problems. Storm lighting still leaves hulls looking too clean. A distant vessel floated above the sea in the 1920 capture. The repeated view passed after the visibility change. Extreme angles can still reveal a sudden cutoff.
- **Cost.** [Linux CPU measurements](evidence/core41/cpu41.md) show higher simulation and replay costs. Target M2 frame rates, extended stability and blind external preference remain unverified.

## 0.42 · Route choice and watch reports

- The [paired route test](evidence/core42/parity.md) improved the distribution of first finishes on previously unseen seeds. On the 256 holdout seeds, both routes still succeeded 242 times under one fixed policy. No evidence yet of increased human engagement. Tern's earlier scheduling bias remains.
- Earlier debrief rows are reachable by scrolling or keyboard. A 0.41 review found Enter discarded focus. The revised [keyboard run](evidence/core42/checks.json) retained it. Two ship conditions now have separate labels. At short desktop heights the chart log opens from its header.
- The planner initially placed North's marker on its distance. Compare [before](evidence/core42/plan-before.png) and [after](evidence/core42/plan.png). No new 3D model in this release. The visual comparison is internal. No external blind preference, target Mac benchmark or extended stability certification.

## 0.43 · Sea motion

- In the [anonymous internal comparison](evidence/core43/blind.md), one independent reviewer preferred 0.43 in two quarter views and tied the broadside. Vessel detail scored 2/4 in both sets. The reviewer flagged flat finishes, repeated bands and thin copper reflections. These are time-zero stills from the same project. They establish no win over an external game.
- [Bergen at three timestamps](evidence/core43/contact.png) showed stronger white water against the visible hull. The median share of bright boundary columns changed from 15.92% to 30.54%. Nearby water changed from 7.87% to 5.89%. This is a brightness proxy affected by passing crests. More brightness alone cannot establish improvement.
- [CPU tradeoffs](evidence/core43/cost43.json) on Linux include four hull samples rising from 9.89 to 15.00 µs, and decode at 1,300 seconds from 4.00 to 4.73 ms. With fresh foam and an underwater camera the [wake ribbon test](evidence/core43/wake43.json) avoided 184,100 dirty bytes and 12,576 triangles per high-detail draw. The surface shader uses eight waves per evaluation, up from five. The GPU cost and M2 performance remain open.

## 0.44 · Civilian models

One [anonymous internal review](evidence/core44/blind.md) preferred the new artwork for each ship across seven matched angles. Structural detail and material scores rose from 2 to 3 out of 4. Grounding and scale tied. There is no external preference result. The new cargo also lost some tonal contrast between stacks. The painted vertical ribs are more distinct.

**Resource tradeoff.** The first detailed models increased retained buffer size from 2,825,280 to 3,886,026 bytes. Reusing box geometry and keeping primitive indices lowered the [final total](evidence/core44/cost.json) to 2,459,304 bytes, including 196,608 bytes of textures. The triangle count increased 27.1%. Median CPU time for constructing all three went from 75.65 to 50.84 ms in one paired Node test. This excludes object overhead, temporary allocations, rendering and shader compilation. The first loads may hitch. Shared software rendering was slow in motion. No M2 or frame rate certification.

## 0.45 · Frame pacing

Adaptive restored native detail on pause and exported a 1280 × 720 image. Both Fjord comparison photos matched the preceding build byte for byte. The [software performance runs](PERFORMANCE.md) miss 30 FPS in every measured configuration. The largest observed interval grew from 2.10 to 2.43 s at default quality. Frame pacing and independent hardware evaluation remain open.

## 0.46 · Scale and reaction time

Two reproduced failures now pass in Chromium. The chart can follow a public convoy ship 12.76 km away at hull scale. A damage decision after manual compression again gives 18 seconds after resuming at 1×. See [playtest evidence](PLAYTESTS.md). The simulated contact-list test reduced writes from 1,500 to 242 over 60 ticks. This measures DOM work only. At the lowest graphics settings the crane silhouettes break up against the sky and individual white crests stand out disproportionately. No blinded competitive result or hardware certification.

## 0.47 · Water status and crew decision

Two independent agents reviewed matched pairs of desktop stills with version labels concealed. Both compared versions of Abyss. No external game or human participants were included.

- Round one used [first](evidence/core47/first/falling.png) as A and [previous](evidence/core47/previous/falling.png) as B. B won at breach, falling and empty. The orange “Leak · 2% · Falling” suggested a shrinking breach. The compact 30s label also obscured which time was the work duration.
- Round two used [previous](evidence/core47/previous/floor.png) as A and [final](evidence/core47/final/floor.png) as B. A fresh reviewer preferred B for all three pairs. The revised gauge explicitly says Water, the hull remains Leaking at zero and “Skip this breach” specifies which offer closes. The reviewer judged the trend itself equally legible. The entry forecast still lacks a destination name, “2 left” omits the unit and the pump control could explain refilling at zero. These small samples measure individual preferences only.

## 0.48 · Distance and context

One independent reviewer saw two anonymous pairs at 1280 × 720. [Pair A chart](evidence/core48/paired/pair-100.png) and [exterior](evidence/core48/paired/inset.png) won for judging separation. Both show 12.76 km between Bergen and Sable. [Pair B chart](evidence/core48/previous/chart.png) won for situational awareness because both passages, hazards and the coast stayed visible. [B exterior](evidence/core48/previous/watch-bergen.png) lacked the distance. These are different chart modes from two internal builds. The result supports retaining the overview as default. No external comparison. The exterior inset still uses a grouped marker. At 120% the distance label remains relatively small.

## 0.49 · Readability under time pressure

The [game comparison](SUBGAME_REVIEW.md) informed the new score marks and timing controls. The first chart layout hid Tern under the folded console. A second pass moved the console above the canvas. At 1280 × 720 the [revised chart](evidence/core49/folded.png) keeps Tern visible. The [inset](evidence/core49/sonar.png) also separates the selected name from the cyan marker. This is internal review of a scripted encounter. Novice comprehension, preference against a reference game and audible feedback quality remain open.

An independent anonymous comparison slightly favored Fjord in the revised Economy build and tied Bergen. See the [per-ship critique](MODEL_REVIEW.md). The short [software rendering check](PERFORMANCE.md) remains well below 30 FPS. No score increase.

## 0.50 · Practice feedback

The [reference studies](SUBGAME_REVIEW.md) prompted a coaching exercise with explicit retry and speed choices. An internal reviewer found the first pass moved the late marker to the end after the sweep, which overstated the error. Compare [first result](evidence/core50/first.png) with the [revised result](evidence/core50/result.png). The new marker preserves the recorded press position. The [pace toggle](evidence/core50/half.png) now names its active state and gives the revised duration. Independent review at 1280 × 720 found both legible. The reviewer knew the revision order. No score change pending first-time player trials.

A separate reviewer saw two anonymous sets of three stills each. A was the first pass and B the revision. B was preferred. Input timing rose from 2/5 to 4/5 and pace clarity from 1/5 to 5/5. Failure explanation tied at 3/5. Compare the original [expiry](evidence/core50/first-expired.png) and [half-speed state](evidence/core50/first-half.png) with the revised [expiry](evidence/core50/expired.png) and [half-speed state](evidence/core50/half.png). Both show “Window closed” after a late tap. The row distinguishes “No pulse” from “Late” but the written coaching could make this clearer. The release subsequently names the input error in the coaching line and marks recorded taps with a small pointer. Those changes were outside the comparison. This was one internal comparison. No external title was scored.
