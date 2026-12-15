# Project Abyss · What should change the captain’s mind?

**Desktop roadmap · 0.157** · [Cold Waters study](cold-waters.md) · [Sea Power study](sea-power.md) · [Performance results](load154.md)

**The return deadline now competes with mission credit.** On [64 unseen Outer departures](booking156.md), reserving a pilot at 03:59 brought 44 boats home and earned 19 credits. Waiting for the queue report at 05:59 brought 24 home and earned 24 credits. The difference was entirely timeouts. No boats sank. Kelda’s plans remain independent of the player’s commitment.

## What to build next

| Priority | What we learned | Next experiment and decision |
|---|---|---|
| 1 · Explain what unlocks both holds | [The latest chart](inspection157.md) distinguishes the selected passage from the pilot. A reader identified both locks but could not say why they were locked. | Compare the current hover hint against a visible condition in the objective line. Ask unfamiliar players to explain what would unlock both holds, then change course without losing track of the pilot. Count wrong orders separately from slow answers. |
| 2 · Command during inspection | [Chart framing](views152.md) now survives switching views. A Sea Power screenshot shows simultaneous views. It cannot tell us whether players recover their prior intent. | Compare a persistent revision line with a short list of unresolved decisions. Change the passage hold at 4× during inspection, then deliver a routine ferry update. Randomize order across matched runs. Keep the simpler design only if players recover equally well. Track missed changes, wrong orders and recovery time separately. |
| 3 · The cost of continuing | [Crew forecasts](crew148.md) and [queued responses](deck149.md) exist. The earlier apparent cost of active repairs included a [test error](return150.md). | Let the independent group change its plans in response to a visible port disruption. Compare accepting, continuing and leaving. Require distinct consequences for the boat and group before extending the campaign. |
| Parallel · Readability in motion | [Sable’s finish](finish153.md) was compared against earlier Abyss builds. [Nine stable images](load154.md) check rendering regressions. | Compare motion at matched scale with and without labels. Test recognition of speed and separation. Keep the physical M2 performance test and blinded cross-game comparison open. |

The [original audit](#01--the-0143-baseline--petrel-quick-start) below records the starting point. Its census covers Petrel. Broken convoy is selectable separately. The right column describes proposed tests. The release notes at the end link to completed work.

Make one submarine encounter worth playing twice. Freeze new pilot services, heat tuning, hull variants and campaign expansion until a different decision about the opposing group can change how an ordinary battle ends. Keep the passage game as a separate challenge and regression control.

## 01 / The 0.143 baseline · Petrel quick start

In **128 ordinary Open ocean battles** we found **128 layouts, three weather states, one assignment and one cast**. Every brief named Petrel and North passage. Every roster included Petrel, Kelda, Skeld, Tern and Transit. Fjord, Bergen and Puffin formed every civilian convoy.

At three minutes all 128 assignments still matched. In 29 runs the latest report concerned Bergen’s engine and in four it concerned Fjord leaving. In 95 the original brief was still displayed. This is a snapshot of the latest report. It cannot count intervening events or judge whether the player was engaged.

[Run the census](../../tools/standard144.mjs) with `node tools/standard144.mjs`. The [raw results](../evidence/audit144/standard.json) include all seeds. We used the live planner’s ordinary reroll distribution, North, Standard supplies and default helm. We let the simulation run without input to isolate the world’s behavior. All 128 eventually lost. That is a control for inactivity, not a player failure rate. The [planner](../../planner.js) explicitly chooses assignment zero before adding variations. Changing the return passage alone would change the briefing text.

**Why earlier measures misled us.** The [63 of 64 study](heat.md) measured a separate Sealed relief activity. The [older battle experiment](decisions.md) found a near-even split in faster routes, yet both routes won in 242 of 256 cases. That experiment used a legacy scenario. Neither result measures how often a player changes their mind about another ship in today’s ordinary battle.

## 02 / What to take from each game

**Cold Waters makes one boat the player’s responsibility.** SUBSIM describes different casts, conditions and encounters that may never develop. Its reviewer wanted less routine helm supervision. The Medium review describes scarcity and decisions with lingering costs. The manual separates the briefing, damage view, exit checks and port report. Borrow that chain of responsibility. Avoid opaque end conditions and repeated busywork. [Cold Waters evidence](cold-waters.md)

**Sea Power makes a wider world understandable.** Stormbirds shows the exterior and chart together on page 4 and reference material alongside a smaller chart on page 9. Pages 5–7 describe uncertainty. Pages 8–9 also describe a steep learning curve. Borrow the ability to inspect a changing situation without surrendering context. A submarine captain should see what other groups are doing without inheriting a fleet commander’s menu tree. [Sea Power evidence](sea-power.md)

**Challenge both assumptions.** Give one test group the single-boat interface and another an expanded group overview with identical command authority. If the overview consistently improves prediction and recovery without increasing mistaken orders, promote it. Let players skip quiet time and measure what they miss before extending the map.

## 03 / System inventory at audit 144

| Area | What works today | Missing decision or proof |
|---|---|---|
| Briefing and mission variety | **Playable.** Seed replay, weather, routes and supplies. | A different purpose for returning to the same water. Sample assignments separately from layouts. |
| Opposition and groups | **Partial.** [Convoy members](../../convoy.js) can split. [Escort behavior](../../crossing.js) differs from the submarine’s fixed turn in [theatre movement](../../breakwater.js). | An opposing group with commitments that can change independently and visibly alter the player’s objective. |
| Encounter resolution | **Partial.** A timed [three-note exercise](../../resonance.js) can affect consequences including flooding. | Compare it with an encounter decided by commitments, crew availability and the boat’s condition. Keep rhythm practice optional in the trial. |
| Reports and uncertainty | **Fragmented.** Named opening roster, live ship report and a separate [history](history.md). | A revision that preserves what the crew believed earlier. Show who reported it and what remains unknown across every view. |
| Helm and time | **Playable.** Auto, manual, Next event, assisted stops and rate recovery. | Delegate routine transit without losing an explicit order. Show the consequence of a proposed change before accepting it. |
| Damage and people | **Partial.** [Crew assignments](crew-window.md), compartment views, flooding, time and stores exist. | Make loss of a room change which crew commitment can be honored. Test whether a different assignment changes the ending. |
| Camera and chart | **Partial.** Fixed group view, return framing, [live inspection](inspection.md) and chart inset. | Distinguish the viewed ship, report subject and command recipient at a glance. Restore all three after interruption. |
| Sea, vessels and scale | **Unproven.** Rulers, labels, closer framing and water animation. [Six internal readers](water.md) mistook a slow ship for a stopped one in still pairs. | Test moving footage for relative speed, recognizable silhouettes, depth and perceived separation before adding more hulls. |
| Sound and atmosphere | **Unproven.** [Eight offline mix renders](../evidence/core138/audio/report.json). | Can players identify an interruption, its source and urgency over ambient sound? Check speakers, headphones and mute. |
| Campaign and replay | **Split.** Campaign records consequences. [Single battle exits before campaign updates](../../main.js#L1216) and has distinct behavior. | Replay the same assignment and crew state outside the campaign without altering its history. Then let the ending change the next departure. |
| Reliability | **Unverified on target.** [Renderer measurements](cost.md) and full-game results diverged. | Test sustained High on M2, input lag, interrupted saves, long sessions and repeated camera changes. |

## 04 / Two screens to fix first

![Abyss 0.143 at 06:31. The warning offers cruise while two other regions imply the boat is already too late.](../evidence/core143/new/decision.jpg)

**Make the forecast answer the pending decision.** In this [matched replay](heat.md), switching to cruise succeeded at 21:55. A player sees “No entry by 22:00” alongside “Late at this speed.” Label the existing forecast “Current orders.” Put the proposed order and its estimated consequence beside it. Show uncertainty when the outcome depends on a future report. Do not promise a guaranteed arrival.

![Abyss 0.135 inspection test. The pilot changes the requirement for Outer from 12 to 210 seconds in one second.](../evidence/core135/pilot/after.jpg)

**Give the player one place to look when something changes.** Preserve a short revision line until acknowledged. For this case use “10:43 · Outer hold 12 s → 210 s · Pilot reassigned”. Keep “Orders to Sable” beside the controls. Let the player inspect the report, then return to their framing. Remove duplicate captions before adding another panel. This earlier capture documents the event. Recheck the layout on the release candidate.

## 05 / Build order and rejection criteria

### First · Prove the choice in Broken convoy

Use Broken convoy as the standalone encounter. Preserve existing saves and Petrel as controls. Start from the same crew, ship condition, geography and clock. Give the opposing group its own commitment. In different versions it continues, breaks off, or loses a member to a machinery problem. The group must be able to finish its job while the player does nothing.

Let the captain continue the original assignment, accept revised orders or withdraw with the crew. Report the status of the assignment, boat and group separately. A safe withdrawal can preserve people while conceding the objective. A completed job can leave a damaged boat unavailable next time. Show the report that prompted the decision and the consequence in the debrief.

**Reject** if the timetable alone predicts the right answer. Compare fixed decisions against reacting to visible changes on 30 fresh paired starts. Require two different choices each to preserve both assignment and boat on at least five starts where the other fails. Count impossible cases and ties explicitly. Repeat with the group’s changes disabled to isolate its contribution.

### Second · Keep command through interruptions

Ship the revision line, return framing and order preview together. Interrupt inspection at 4×, change view, reopen a save and continue. The report, selected subject, command recipient, clock and active orders must agree before and after restoration. Test identical public histories with different future outcomes. Reject any premature disclosure.

**Pass** when at least eight of ten unfamiliar desktop players can separately name what changed, identify who receives orders and explain the consequence of their next choice without prompting. Require zero unintended orders and zero lost saves. Record time to recover and every abandonment.

### Third · Make damage and the ending matter

Give the same crew two competing jobs. Compare keeping a damaged room available against preserving crew time for the return. Show interrupted work on the cutaway and exterior where visible. Test a second departure only after the first two gates pass. Carry the actual room state, crew availability and lost time forward.

**Reject** if the same follow-up is available at the same cost after both endings. Replay from before the decision. Require identical simulation results under identical inputs and an unchanged parent campaign after standalone replay. Offer another run without prompting and count voluntary restarts separately from forced retries.

### In parallel · Presentation and release gates

- Record the same departure at 1280 × 720 and 1920 × 1080. Compare slow, stopped and moving ships in motion with labels hidden, then shown. Ask players to recover their prior viewpoint after a cut. Check that the water, sound and ship motion tell the same story.
- Compare matched clips of briefing, interruption, damage and withdrawal against both references when available. Hide titles and randomize order. Record recognition of each game, allow ties and publish each task separately. Use independent players for interactive controls. Footage cannot verify input quality.
- Run a two-hour High session on a physical M2 MacBook Pro. Log frame times, stalls, input response, memory and save recovery across repeated transitions. Require sustained 30 FPS and report the share of frames over 33.3 ms. Track 60 FPS separately. A corrupt save or unresolved critical defect blocks release regardless of preference.

## 06 / Evidence and limits

Six independent agent reviews covered the two references, executable systems, HUD, presentation and production priorities. Their judgments are design criticism. The new data comes from simulation runs on commit 33b4b22. No game code changed in this audit.

Reference material includes [SUBSIM review notes](../COLD_REVIEW.md) for Neal Stevens, 10 June 2017, [manual image notes](../COLD_VISUALS.md), the supplied [Medium review](https://medium.com/@BasaltOnFire/how-great-is-cold-waters-5e8062f1367c) of 19 April 2020 and the supplied [Stormbirds preview](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/) of 9 November 2024. The preview predates release. Current retail behavior, head-to-head play, blinded human preference, long-session stability and target hardware performance remain unverified.

[Prior release decisions](through143.md) · [Historical roadmap](roadmap.md) · [Desktop interface](interface.md) · [World and scale](world.md) · [Performance protocol](../PERFORMANCE.md)

## Release evidence since the audit

**0.157 · [Camera restoration and pilot labels](inspection157.md)**

**0.156 · [A pilot or a later report](booking156.md)**

**0.155 · [Arrival watch](watch155.md)**

**0.154 · [Schedule and crew comparison](schedule154.md) · [Exterior and audio measurements](load154.md)**

**0.153 · [Sable in low light](finish153.md)** · Revised 1987 hull reflections and joint shadows. Three matched angles, two rounds of blinded art review.

**0.152 · [Chart and camera continuity](views152.md)** · V switches views without replacing a framed ship. The exterior shows the camera direction beside the subject. M changes the inset size.

**0.151 · [Aster at East Quay](ferry151.md)** · Try Broken convoy 13 with Auto. Open Brief at 05:23 to see why Kelda is waiting. On 128 fresh starts the ferry changed 33 cargo outcomes. Queues remain too common.

**0.150 · [Return comparison and benchmark correction](return150.md)** · Keeping the boat stopped inside the return circle raised active repair wins from 120 to 137 of 146. The earlier restart order confounded the test. Withdrawal now shows both hold budgets and cancellation restores the previous screen.

**0.149 · [Next breach](deck149.md)** · Press D to queue one crew response. Active repairs erased the survival advantage of withdrawal in 146 paired diversions.

**0.148 · [Crew choice in Brief](crew148.md)** · Compare the next minute of flooding, check which jobs remain affordable and assign or pause Stores during a diversion. Try Broken convoy 1278452648 with Auto and Extra stores.

**0.147 · [Kelda’s delivery](cargo.md)** · Scenario setup → Broken convoy → 6 → Auto. A delayed freighter can now divert. Compare filing a report against preserving crew time. One of 146 fresh diversions reversed survival under the tested orders.

**0.146 · [Withdraw from Broken convoy](withdrawal.md)** · Open Brief or the pause menu. You can now forfeit the assignment and still bring Sable home. Only one of 64 matched starts changed outcome between the two withdrawal times.

**0.145 · [Broken convoy](kelda.md)** · Scenario setup → Open ocean → Broken convoy opens the Kelda assignment. The original quick start still opens Petrel. Independent group decisions remain the next test.
