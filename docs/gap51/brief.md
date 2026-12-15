# Where Abyss loses the captain

**Rebuild the default patrol around a decision that changes halfway through.** A new player can run the same assignment repeatedly without seeing the strongest parts of Abyss. The [new pilot transfer](return.md) gave six departures where only staying worked and four where only switching worked under a scripted repair policy. Seven left both routes out of reach. These were navigation checks. A full mission win still needs separate proof.

## Three findings that change the plan

1. **The opening repeats.** The title button starts Open ocean 1987. Even when the planner varies the seed, [96 of 96 fresh starts](../evidence/core111/openings.json) named Petrel. The [earlier automated comparison](current.md) found median times of 01:12 to the first objective and 17:02 to finish among successful assisted runs. Those are simulated times. Measure real waiting at the keyboard separately.
2. **A repeatable answer can masquerade as depth.** Port schedules reversed the only successful standard route in [18 of 96 paired departures](exchange.md). Yet taking the larger displayed margin won all 96 playable departures. Further changes to the countdown have low priority.
3. **A crew choice changes the boat. Its effect on success remains open.** A dry boat and a third kit were competing outcomes in [Crew drill](crew.md). In [five full follow-ups](after.md), three crews kept the boat afloat to the deadline. All five failed the assignment. None spent the extra kit.

## What to build, in order

| Priority | Reference and current gap | Next playable change | Proposed acceptance test |
|---|---|---|---|
| 1 · Default patrol | [Cold Waters](cold-waters.md) reviews describe variation in obligations, conditions and cast. Abyss changes positions more readily than objectives. | Vary the primary obligation. Keep the new pilot transfer and measure how often players can still act on it after finishing the assignment. Preserve #1987 as a repeatable control. | On 96 matched departures, require at least ten unique successes for each of two competing commitments. Measure completion and safe return together. Record automation and idle time. |
| 2 · World and crew | [Sea Power](sea-power.md) places autonomous activity beside player orders. The port now responds to a civilian arrival. Damage can remove both choices before the pilot moves. | Fjord can now cause a pilot transfer. A damaged drive erased both routes in the recorded playthrough. Give an early warning when delaying crew work will cost the return passage. | Change one obligation with initial positions and weather fixed. Show different arrival and passage occupancy times. Reject a single displayed-number rule that still solves every case. |
| 3 · Command screen | [Sea Power’s map and context views](interface.md) preserve orientation. In Abyss, reading K stops time and leaving the fixed formation view discards framing. | Make inspection temporary. Return to the previous camera, scale, selected ship and time rate. Give each interruption a reason and one return action. | On 1280 × 720 and 1920 × 1080, restore the camera anchor within two pixels where visible, with unchanged orders. Ask ten new players to explain the change. Require eight correct answers unaided. |
| 4 · Scale, water and sound | [Six internal readers](water.md) mistook a one-knot ship for a stopped ship. The [world study](world.md) explains why long chart distances still look short outside. | Compare the fixed view with a reversible closer look. Make hull contact, machinery tone and relative motion agree. Give the same information to players with audio off. | Require eight of ten first-time players to distinguish stopped, slow and moving traffic within 15 seconds. Record frame times on the target Mac before increasing scene detail. |
| 5 · Campaign | [North Line trials](decisions.md) produced many individual victories and few campaign wins. The separate modes use different rules. | After the patrol passes, carry its delay, remaining stores and interrupted work into the next departure. Explain the change in the briefing. | Replay the same second departure with and without carryover. Require a changed viable choice, a comprehensible reason and reliable reloads. |

## What to keep and what to cut

Keep one boat under the player's command, a measured chart, the visible ocean, parallel crew work, time compression and retries. Keep the [physical Bergen handover](bergen.md) distinct from the original [clock-only relief test](next.md). Stop spending the next releases on side drills, more timing variants or a larger catalogue. Test whether removing the mandatory rhythm interruption improves comprehension and tension in the main game. Preserve optional practice.

Combat feel and encounter variety remain central unresolved gaps. A polished log cannot establish the quality of a complete battle. Compare whether players understand what happened, feel responsible for their decisions and voluntarily start another patrol. Track each failure separately.

## Try the evidence

- **Plan battle → #1 → Auto.** Compare the [conditional forecast](../evidence/core111/pending.jpg) and the [actual transfer](../evidence/core111/event.jpg). Check whether either passage is still reachable.

- **Open ocean → Chart → Next event.** Compare the [03:30 alert](../evidence/core110/incident-decision.jpg) and the [ship report](../evidence/core110/incident-leader.jpg). Which deadline belongs to Sable?

- **Plan battle → Crew drill · 03:03.** Assign Stores. In the debrief compare the [old missing interval](../evidence/core109/before/short.jpg) with the [recorded shortage](../evidence/core109/release/short.jpg). Revisit the [original order](../evidence/core109/release/held.jpg).
- **Plan battle → Convoy crossing → Exchange.** Compare 70018 and 70019. Book North at 01:00 and review the schedule at 02:00. Decide whether the table alone gives away the choice.
- **Convoy crossing 371.** Compare [03:06](../evidence/core102/revision/sea-0.png) and [03:16](../evidence/core102/revision/sea-10.png) before reading the [motion results](water.md).

## What this study can establish

The reference chapters draw on supplied reviews, stills and earlier manual notes. The Stormbirds article covers a preview. The Abyss measurements come from game code, controlled browser runs and internal readers. Direct reference play, current-build parity, blinded human wins, long-session stability and 30 FPS at high detail on an M2 MacBook Pro remain unverified. These are separate release requirements.

Use the reference chapters for rationale and the dated playtests for measurements. The [evidence archive](roadmap.md) preserves earlier hypotheses including ones that later failed. Capture links open in place. Press Escape to return. JSON links download the underlying results where available. Source paths refer to the accompanying project archive.
