# Combat, damage and cinematics

**Owner direction** · Combat is a major reason to go on patrol. Torpedo gameplay, VLS tubes, fictional targeting and launch events, physical damage and soft-body deformation belong in the sandbox. The moment should be worth watching. What happened should still matter an hour later.

**Proposed first playtest** · A captain has a return appointment and an unfinished assignment. A report is pending when a previously contained problem worsens. The captain can bring the boat home now or risk losing the appointment by staying out. Later, a new report can change the meaning of the trip. Ask what the captain risked, which part the crew handled and what changed their mind. Use shared rules and independent schedules. Include an uneventful patrol.

## What we can build on

- [0.201](INTERVAL201.md) retired the rhythm task and separated a crew acknowledgment from an eventual result. The [known issues](KNOWN_ISSUES.md) record three inventory entries sharing an outcome rule. The remaining design question is whether players care which fictional type is available.
- [0.203](PORT203.md) provides a real competing commitment. [Long patrol](LONG204.md) lets a local assignment expire while play continues. The player can return safely without finishing the job.
- [Breach history](../breach.js#L6-L42) and [weathering](../weathering.js#L95-L125) already support scars and transient effects. [0.211](REPAIR211.md) keeps a contained repair in the compact exterior. Preserve that continuity and the distinct display for escalation.
- The [three-episode study](https://github.com/bpuryear/abyss-hunters/blob/8d5e7eab37f802308d009153365f2c3fcf908dc3/docs/COLD_WATERS_PLAYTHROUGH.md) found a useful split between witnessing an event, receiving a report and learning whether the assignment counted. The samples do not establish a VLS sequence. [The manual audit](REFERENCE179.md#L14) tracks that separately. The shots below are original proposals.

## Build order

| Milestone | Lead and handoff | Playable exit criterion |
|---|---|---|
| 1 · One encounter that carries forward | Simulation and UI · [#22](https://github.com/bpuryear/abyss-hunters/issues/22) with [#6](https://github.com/bpuryear/abyss-hunters/issues/6) | The captain can explain a commitment, a pending report and a second decision after an interruption. An event result and assignment progress can differ. |
| 2 · A boat that shows its history | Physics and art · [#37](https://github.com/bpuryear/abyss-hunters/issues/37) with [#3](https://github.com/bpuryear/abyss-hunters/issues/3) | A matched grounding leaves persistent shape change. The crew can contain an active problem. A remaining restriction changes the return decision. Start the material comparison in parallel with milestone 1. |
| 3 · A distinct vertical launch sequence | Presentation and audio · [#38](https://github.com/bpuryear/abyss-hunters/issues/38) with [#2](https://github.com/bpuryear/abyss-hunters/issues/2) | Chart, interrupted and uninterrupted exterior runs agree on the public facts. An unfamiliar player recognizes the scene at normal viewing distance and regains their chosen view. |
| 4 · Consequences across patrols | Sandbox and later campaign · [#4](https://github.com/bpuryear/abyss-hunters/issues/4), [#5](https://github.com/bpuryear/abyss-hunters/issues/5), [#9](https://github.com/bpuryear/abyss-hunters/issues/9) | Another vessel can change plans independently. Time in port changes the next opportunity. The debrief separates boat condition, assignment, personal credit and wider news. Expand the campaign only once the sandbox works. |

### 1 · Torpedo gameplay and captain decisions

Cover the whole fictional experience, from patrol planning and limited availability to suspense, reports, consequences and returning to port. Keep a player free to decline work. Use automatic crew voices with concise captions. Keep direct controls available throughout. No beat input, mandatory camera or timing score.

- **Types and scarcity.** In the same fictional patrol, compare a common type available at either port, a scarce type tied to a long resupply stop and a mission allocation whose unused capacity carries into the next assignment. These are alternative game economies to test. Keep the rest of the watch identical. Reject a distinction that only changes a name, a color or a score. Test for a dominant choice and for tedious trips back to port.
- **Targeting as mission context.** Give an authored objective a stable identity, a plain-language purpose, its uncertainties and a time window. Distinguish the selected objective, viewed subject and commanded boat. Map inspection, camera changes and opening a preview have no commitment or cost. Keep simulation and imagery fictional.
- **The interval.** Acknowledge once, then allow an uninterrupted watch. Compare a quiet interval with a new civilian commitment. Keep the most important live change visible and put the full record in Watch. Do not manufacture an interruption every time.
- **Results.** Exercise confirmed, partial, inconclusive and canceled cases. Let two reports share a second while remaining separately readable. An earlier acknowledgment can never masquerade as confirmation. Save before the report and after it, then reopen the same build. Verify that an accepted cost is recorded once. Browsing and declining spend nothing. No duplicate credit or repeat announcement.

### 2 · Soft-body physics and deformation

Start with a fictional grounding. A clean pass, a scrape, a heavy contact and a second contact isolate shape, motion and damage without relying on a special encounter.

| Treatment to compare | What the player should notice | Reason to revise |
|---|---|---|
| Existing weathering with a one-sided scuff | Location and persistence of a mark | Flat paint reads as a hole or an active leak. |
| Authored dent shapes with the same scuff | The silhouette breaks in the right place when light moves across it. | The shape pops, repeats exactly or disappears on a more distant model. |
| Local soft-body deformation | A brief flex settles into a lasting crease. Neighboring surfaces and attached details move together. | The shell looks rubbery, fittings float, seams appear or motion varies with frame rate. |

**Separate physical appearance and severity.** A scrape may leave only a mark. More serious damage can produce a visible list, changing buoyancy, flooding or restricted handling. A contained boat can still carry a dent and a restriction. Test an escalation, a disabled vessel, a recovery and a loss. For a sinking, keep the final state consistent with the water, seabed, wreck and public history. Revisit the site later. Avoid a default explosion or instant disappearance for every result.

**Give the crew the routine work.** Let the captain see the immediate restriction, time to the next update and tradeoff between staying out and a longer port visit. Keep damage history readable when a fault clears. Restore the same damage state and shape after a camera switch, distance change and current-build reload. Test a second hull and multiple visible vessels. Keep gameplay outcomes independent of graphics quality.

### 3 · VLS tubes and launch cinematics

Give eligible fictional boats an inspectable tube display. Keep a compact availability summary on demand and a reason for any unavailable state. Distinguish assignment status, the recorded launch event, capacity remaining and later resupply. Show time in port and any appointment at risk. No ship interiors or individual crew management.

| Beat | Torpedo event | Vertical launch event |
|---|---|---|
| Establish | A broad underwater view keeps the silhouette and a distant point of reference. | A wide composition holds the boat, rippled ceiling and a column of open water. |
| Contrast | A moment of motion passes out of frame. The boat stays in the composition as sound falls away. | A brief change of light rolls across the surface. Cut above water to spray, then hold the horizon as the disturbance settles. |
| Return | The player hears the ordinary watch resume. Leave space for uncertainty. | Return to the previous view while disturbed water lingers. Show the event receipt once. |

A silent cut, a crew line and a later report should each have a different job. Keep the sound mix intelligible without headphones. Caption meaningful sound, label the speaker and respect reduced motion and flash preferences. Never disclose a hidden result through a camera, a sound cue or an early subtitle.

**Camera ownership.** Compare chart only, steady exterior and optional event coverage. Preserve view, framing, selected subject, zoom, layout and the player's time controls. A drag during the shot transfers control immediately. The old camera timer must never take it back. A newly urgent fault remains readable. Keep a same-second unrelated bulletin and any pending result separate in history.

### 4 · A payoff worth another patrol

Illustrative public log for one fictional watch. The local assignment is still open after the event.

```text
18:41   Crew       Event recorded · report pending
18:41   Harbor     Evening berth moved to 19:10
18:44   Engineer   Leak contained · speed still limited
18:47   Command    Report inconclusive · assignment remains open
19:10   Harbor     Evening berth released
```

Compare returning in time with missing the berth, then a control where the harbor changes independently of the captain. The player should recognize what was spent, what they can still do and what the world did on its own. Later, a confirmed result can contribute to the captain's ship, tonnage or coastal objective record. Only give campaign credit for a recorded contribution.

## Evidence required before adopting the presentation

1. Capture identical starts at 1152 × 720 and 1440 × 900. Review moving footage and frames at 0, 1, 2 and 4 seconds with an unrelated bulletin visible. Keep the label clear of the hull. [The earlier framing work](FRAME190.md) excluded event views.
2. Compare normal view, a mid-shot skip, manual takeover, chart only, muted and accelerated play. At matching simulation ticks with identical decisions, require equal orders, inventory, damage, public outcomes and credit. Returning from a save must preserve a pending report without revealing its result.
3. Ask ten unfamiliar viewers to distinguish active damage, a residual mark and a clean pass in randomized clips from two angles. Aim for eight correct. Require a noticeable advantage over the scuff alone at normal playing distance. If the effect only works in photo mode, revise it.
4. Compare frame times, worst visible stalls and memory for one and several hulls, on the same target hardware. Check sustained performance on the target Mac separately. Retain the lighter treatment if extra physics adds cost without a visible benefit. Keep the criticism, the rejected option and matched captures in the PR.

These are proposed gates. No soft-body benchmark, VLS gameplay trial or human preference test has been completed by this roadmap.
