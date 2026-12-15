# Where Abyss loses the captain

**The biggest gap is what the captain has to reconsider after departure.** In [256 matched runs](../evidence/core118/jobs.json), assigning different support jobs changed whether the boat completed a clear passage hold on just one of 64 standard departures. Use that departure as a design test before adding another station.

[Cold Waters](cold-waters.md) suggests sustained responsibility for one boat. [Sea Power](sea-power.md) shows how a live world and an overview can share a screen. Combine those ideas in one test. Can the captain keep watching another ship, see a change that affects Sable and decide whether to interrupt work? The sources do not establish how either game performs on this task.

## What the crew trial exposed

On **#41**, Quarters started at 05:10 and Workshop at 05:25. At 19:10 the two Workshop runs diverged. Spending the third kit dried the boat but cost the Outer hold. Keeping it left 170 units of flooding and completed the hold at 21:31, with 29 seconds left. Both boats survived. The extra kit gave a choice. Automatically spending it had a cost.

| Support policy | Clear holds | Third kits spent | Boats afloat at end |
|---|---:|---:|---:|
| Idle | 58/64 | 0 | 64/64 |
| Stores | 58/64 | 0 | 64/64 |
| Quarters then Workshop, keep third kit | 58/64 | 0 | 64/64 |
| Quarters then Workshop, use third kit if eligible | 57/64 | 42 | 64/64 |

Run `node tools/jobs118.mjs`. The sample excludes 32 Sealed watches from departures 1–96. The helm takes the initially short passage. The crew requests repairs after incidents and resumes 16 knots after work. The script issues no assignment orders. **All 256 runs lost the assignment.** The hold is a separate measure of physical access. These results cannot tell us what wins a complete patrol or how a human would respond.

## The next two tests

1. **Make a consequence legible.** At 19:10 on #41 compare the present panel with one showing Sable’s current work, earliest completion and remaining passage time together. Keep the viewed ship distinct from the controlled boat. Avoid predicting a safe arrival when the route can still change. Test whether players can explain both costs, resume the original view within ten seconds and leave unrelated orders untouched.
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
