# Earlier decisions through 0.130

**[Sable from astern](../evidence/core130/new/stern.jpg)** has a new profile. [All three readers](sable.md) preferred the first revision at the stern and tied the bow views. The geometric improvement at the bow brought no clear visual win. Test lower hull shading and moving water against a fixed camera before adding more geometry.

**[Sable at 38 m](../evidence/core129/new/photo.jpg)** fills more of the available view. [The camera and lighting study](framing.md) records one rejected treatment. Greater apparent size still leaves little independent evidence of physical scale. Test movement past a fixed reference and perceived speed before changing the camera again.

**[Five seconds of clear water](../evidence/core128/convoy/new.jpg)** leave a 12-second hold unfinished. [The route review](inspect-routes.md) now exposes that interruption and the return clock. Both internal readers could already infer the gap. Test whether captains understand the lost progress before adding more warnings.

**[North passage at 13:58](../evidence/core127/reopen/838.jpg)** is closed. [One second earlier](../evidence/core127/reopen/837.jpg) it was clear. The [latest test](traffic-time.md) separates traffic, future closures and eligibility to hold. Check whether this survives a switch of views at 4×. The next risk is that a second conflict can require hovering.

**Start at the [new title screen](../evidence/core126/play/home.jpg).** Open ocean tells you what starts running. The [first departure study](launch.md) follows Enter into the [exterior view](../evidence/core126/play/first.jpg). At 00:00 the game already says Blocked for a closure nearly 13 minutes away. Fix that ambiguity across both views before expanding the menu again.

**One control now stays visible while inspecting another ship.** Compare [the old report](../evidence/core125/seaOld/open.jpg) and [the new one](../evidence/core125/sea/open.jpg). In [96 Sealed watches](steady-helm.md), Auto at 01:00 saved 45 checks and cost 51. Its effect depends entirely on the dispatch in this sample. Test the main encounter separately before drawing conclusions about the rest of the game.

**Test whether saving the boat matters.** In [the new station decision](shore.md), giving up assignment credit sends the short-clearance pilot to cover the watch. An immediate retry may still appeal more. Count voluntary recoveries and replays before extending the campaign. The [repair comparison](../evidence/core124/damage/watch-3.jpg) also shows when stopping would cost the watch.

**The return is too easy to solve with one check.** [A simple rule won 94 of 96 watches and all 96 in a second sample](helm-choice.md). In the [updated comparison](../evidence/core123/choice/compare.jpg), the captain can keep the passage and change the helm. Pause further route expansion. Test decisions before the pilot moves, then try a voluntary handover that trades assignment credit against the safety of the boat.

**Can you tell who has the helm?** Try [the same watch before and after](command.md). The boat misses North even at 16 knots on manual. The [revised warning](../evidence/core122/desk/folded.jpg) made that risk visible. Next, separate traffic time from arrival time and measure whether independent events actually make captains revise their plans.

**Start with [Gale at 04:00](gale.md).** A minute of repair regained enough speed to save seven of 44 deliberately damaged patrols. With lighter damage the same minute cost six wins. The [new decision table](../evidence/core121/verified/damage.jpg) compares posted and revised holds without revealing the port decision. The remaining risk is that a single hull threshold explains too much. Measure voluntary changes of plan across less scripted departures next.

**Play the [repair decision](repair.md) before extending the crew system.** In Sealed watch #60, the crew can finish a repair while earning official passage credit. The [stopping estimate](../evidence/core120/play/outside.jpg) explains why two orders one second apart produce different outcomes. Keeping the helm on Auto also wins without spending a kit. This leaves a harder question. When is repairing worth the cost?

**The captain needs to know when an order has become impossible.** At 19:10 in Open ocean #41 the boat is already inside Outer. The passage looks clear. The hold is locked, and the clock has 170 seconds left for a 210-second requirement. That is a loss of opportunity even if the boat stays dry.

**Correction to 0.118.** I attributed the only difference in [256 trials](../evidence/core118/jobs.json) to a third repair. The [321-run check](../evidence/core119/control.json) isolates a separate speed order and separates time in the circle from official credit. No run earned a second of credit. The earlier conclusion about the cost of the repair is withdrawn.

[Cold Waters](cold-waters.md) suggests sustained responsibility for one boat. [Sea Power](sea-power.md) shows how a live world and an overview can share a screen. Combine those ideas in one test. Can the captain keep watching another ship, see a change that affects Sable and decide whether to interrupt work? The sources do not establish how either game performs on this task.

## Read the decision from either screen

Compare the [old chart](../evidence/core119/old/chart.jpg) and [old Damage panel](../evidence/core119/old/damage.jpg) with the [new chart](../evidence/core119/release/chart.jpg) and [new Damage panel](../evidence/core119/release/damage.jpg). The selected lane now flags a deficit as soon as the remaining requirement exceeds the time left. **D** shows the reason for a locked hold, seconds still needed, available time and when a repair would finish. [After committing](../evidence/core119/release/repair.jpg), that time tracks active work. No order changes automatically.

The margin counts only seconds already credited. Finishing on the deadline counts. A positive margin still has to cover travel, assignment work and interruptions. Repair does not itself suspend an eligible hold. Leaving the circle or losing access can reset progress. A change in the posted terms can change the comparison. A shortfall applies only to the selected passage under its current terms.

Compare the [baseline run](../evidence/core119/old/desk.json) with the [release run](../evidence/core119/release/desk.json). Each restores the same input history and pauses at the same second.

## What actually happened on #41

At 19:10 Sable was stopped with one kit left. In the original trial the script ordered 16 knots after every repair, including 32 cases where the previous order was zero in the Workshop group. On #41 this restarted Sable at 20:10. It left the circle at 21:21, ten seconds before it would have spent 210 consecutive seconds inside. Skipping just that speed order kept Sable inside and dry. Both versions failed the assignment.

| Policy after Quarters and Workshop | Departures | Finished physical interval | Official completions |
|---|---:|---:|---:|
| Keep third kit, restart at 16 knots | 64 | 58 | 0 |
| Spend if eligible, restart at 16 knots | 64 | 57 | 0 |
| Spend if eligible, restore previous speed order | 64 | 58 | 0 |

Run `node tools/control119.mjs`. It verifies every field of the original 256 runs, adds 64 previous-speed controls and a single #41 replay that omits the final restart. The sample excludes 32 Sealed watches from departures 1–96. No assignment orders were issued. These controls can explain a departure from the circle. They cannot measure the value of crew work across successful patrols.

## The next two tests

1. **Check comprehension and recovery.** The baseline reader could infer repair duration but could not name the passage. The [first revision](../evidence/core119/first/damage.jpg) reader found the correct deficit but could not explain whether repairs interrupted the hold. The revision names the assignment prerequisite. Ask ten new players to explain the deficit, what unlocks progress and what changes after repair. Require eight correct explanations and an unaided return to the original view within ten seconds. Record unintended orders. Internal readers cannot substitute for this test.
2. **Make the choice cut both ways.** Match standard patrols by starting state. Vary the condition of the boat and timing of an independent port change separately. Compare finishing work, interrupting it and leaving it to the crew. Require cases where each of two plans uniquely brings the boat home after completing its assignment. Reject a design solved by always taking the shortest job. Keep campaign expansion behind this test.

## A separate test of report clarity

In [Open ocean #63](consequence.md), a 92-second delay and a missed appointment have separate consequences. A comparison of [the earlier report](../evidence/core115/old/delay.jpg) and [the current panel](../evidence/core115/final/delay.jpg) gives us a way to test understanding without adding another mission type.

**What the evidence covers.** [Sealed watch](watch.md) adds another assignment to the main planner. A short rule won 380 of 384 fresh watch departures. In the [paired results](../evidence/core112/holdout.json), 294 departures were identical wins. Of the 90 where the rule triggered, switching rescued 27 losses and cost four wins. None of these runs measured standard battles or voluntary retries. Earlier [repair trials](return.md) measured which passages remained physically accessible during a battle, without finishing its main assignment.

## Three findings that change the plan

1. **The main assignment still repeats.** [64 of 96 planner starts](../evidence/core112/openings.json) still named Petrel. The other 32 used a watch assignment. The title shortcut starts the same #1987 battle every time. The [new planner](choice.md) explicitly separates the assignment from weather. Compare [the old route into play](../evidence/core116/old/battle.jpg) and [the new route](../evidence/core116/launch/battle.jpg). Test whether a new player finds the alternative and voluntarily starts another patrol.
2. **A repeatable answer can masquerade as depth.** Port schedules reversed the only successful standard route in [18 of 96 paired departures](exchange.md). Yet taking the larger displayed margin won all 96 playable departures. Further changes to the countdown have low priority.
3. **A crew choice changes the boat. Its effect on success remains open.** A dry boat and a third kit were competing outcomes in [Crew drill](crew.md). In [five full follow-ups](after.md), three crews kept the boat afloat to the deadline. All five failed the assignment. None spent the extra kit.

## Before expanding the patrol list

Counterbalance the two report versions at the same point in #63 across new players. Ask which ship has the appointment, which hold applies now and what a late arrival changes. Show the second excerpt and ask whether they would revise their plan. Require eight of ten correct unaided explanations on the new version, with no increase in missed objectives. If both versions pass equally, spend the next iteration on mission variety. If both fail, try a timeline that records a changed forecast separately from a confirmed decision.

## What to build, in order

| Priority | Reference and current gap | Next playable change | Proposed acceptance test |
|---|---|---|---|
| 1 · Default patrol | [Cold Waters](cold-waters.md) reviews describe variation in obligations, conditions and cast. Abyss changes positions more readily than objectives. | Vary the primary obligation within the battle itself. Count complete returns after the player has met it. Preserve #1987 as a repeatable control and keep watch patrols in their own results table. | On 96 matched departures, require at least ten unique successes for each of two competing commitments. Measure completion and safe return together. Record automation and idle time. |
| 2 · World and crew | [Sea Power](sea-power.md) places autonomous activity beside player orders. The port now responds to a civilian arrival. Damage can remove both choices before the pilot moves. | Fjord can now cause a pilot transfer. A damaged drive erased both routes in the recorded playthrough. Give an early warning when delaying crew work will cost the return passage. | Change one obligation with initial positions and weather fixed. Show different arrival and passage occupancy times. Reject a single displayed-number rule that still solves every case. |
| 3 · Command screen | [Sea Power’s map and context views](interface.md) preserve orientation. [R now restores a chart or fixed formation](inspection.md). The watch log still pauses time. | The [live report](inspection.md) now separates reading from watching. Compare [the delay](consequence.md) with the moment the pilot decision becomes final. | On 1280 × 720 and 1920 × 1080, restore the camera anchor within two pixels where visible, with unchanged orders. Ask ten new players to explain the change. Require eight correct answers unaided. |
| 4 · Scale, water and sound | [Six internal readers](water.md) mistook a one-knot ship for a stopped ship. The [world study](world.md) explains why long chart distances still look short outside. | Use the [matched scale comparison](scale.md) as a control. The close view passed an internal still comparison. Test matched clips with unfamiliar viewers. Make hull contact, machinery tone and relative motion agree. Give the same information to players with audio off. | Require eight of ten first-time players to distinguish stopped, slow and moving traffic within 15 seconds. Record frame times on the target Mac before increasing scene detail. |
| 5 · Campaign | [North Line trials](decisions.md) produced many individual victories and few campaign wins. The separate modes use different rules. | After the patrol passes, carry its delay, remaining stores and interrupted work into the next departure. Explain the change in the briefing. | Replay the same second departure with and without carryover. Require a changed viable choice, a comprehensible reason and reliable reloads. |

## Two tests that can change the order

**Player choice.** Counterbalance the fixed #1987 opening and changed standard assignments. Match the conditions and keep time available for a second patrol equal. Record completions with safe returns, unaided explanations of what changed, and voluntary restarts separately. Exclude forced retries. If the new assignments change the briefing but players make the same choices, revise the obligations before expanding the campaign.

**Release reliability.** Run the offline game for two wall-clock hours on the target M2. Alternate chart and exterior across consecutive patrols. Save and relaunch at matched checkpoints. Compare simulation state at the saved whole second, record retained memory and frame times at high detail, and log crashes or graphics context loss. Any state mismatch or crash blocks release. Linux browser tests and resize counts leave this gate open.

## What to keep and what to cut

Keep one boat under the player's command, a measured chart, the visible ocean, parallel crew work, time compression and retries. Keep the [physical Bergen handover](bergen.md) distinct from the original [clock-only relief test](next.md). Stop spending the next releases on side drills, more timing variants or a larger catalogue. Test whether removing the mandatory rhythm interruption improves comprehension and tension in the main game. Preserve optional practice.

Combat feel and encounter variety remain central unresolved gaps. A polished log cannot establish the quality of a complete battle. Compare whether players understand what happened, feel responsible for their decisions and voluntarily start another patrol. Track each failure separately.

## Try the evidence

- **Open ocean #1987 → View formation → G.** Inspect [Bergen](../evidence/core113/sea/bergen.jpg), then press R. Compare [the restored formation](../evidence/core113/sea/return.jpg) with the [old return behavior](../evidence/core113/old/return.jpg).

- **Plan battle → Gale · Watch #15 → North → Auto.** Compare the [initial plan](../evidence/core112/plan.jpg) with the [final mission record](../evidence/core112/result.jpg). Explain why the required hold changed.

- **Plan battle → #1 → Auto.** Compare the [conditional forecast](../evidence/core111/pending.jpg) and the [actual transfer](../evidence/core111/event.jpg). Check whether either passage is still reachable.

- **Open ocean → Chart → Next event.** Compare the [03:30 alert](../evidence/core110/incident-decision.jpg) and the [ship report](../evidence/core110/incident-leader.jpg). Which deadline belongs to Sable?

- **Plan battle → Crew drill · 03:03.** Assign Stores. In the debrief compare the [old missing interval](../evidence/core109/before/short.jpg) with the [recorded shortage](../evidence/core109/release/short.jpg). Revisit the [original order](../evidence/core109/release/held.jpg).
- **Plan battle → Convoy crossing → Exchange.** Compare 70018 and 70019. Book North at 01:00 and review the schedule at 02:00. Decide whether the table alone gives away the choice.
- **Convoy crossing 371.** Compare [03:06](../evidence/core102/revision/sea-0.png) and [03:16](../evidence/core102/revision/sea-10.png) before reading the [motion results](water.md).

## What this study can establish

The reference chapters draw on supplied reviews, stills and earlier manual notes. The Stormbirds article covers a preview. The Abyss measurements come from game code, controlled browser runs and internal readers. Direct reference play, current-build parity, blinded human wins, long-session stability and 30 FPS at high detail on an M2 MacBook Pro remain unverified. These are separate release requirements.

Use the reference chapters for rationale and the dated playtests for measurements. The [evidence archive](roadmap.md) preserves earlier hypotheses including ones that later failed. Capture links open in place. Press Escape to return. JSON links download the underlying results where available. Source paths refer to the accompanying project archive.
