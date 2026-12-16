# Gameplay priorities

Start with the [design direction](VISION.md) and the [live backlog](https://github.com/bpuryear/abyss-hunters/issues/1). Use [Project state](PROJECT_STATE.md) and [Known issues](KNOWN_ISSUES.md) to check what has shipped since this review. The links below pair a player question with a proposed test. They leave room for better solutions.

## Now · One captain through a changing war

[Sandbox Campaign · #223](https://github.com/bpuryear/abyss-hunters/issues/223) is the core game. Choose the conflict and navy, name a captain, receive an initial command and choose a mission or free patrol. Bring the same boat and captain back into a changed world. Let the conflict escalate and resolve, then tell the story of the war and the career separately.

Begin with the 1984 North Atlantic and Norwegian Sea. The first build should reach a playable patrol and resume it from a save. The next should let the captain sail again with a different choice because of what happened. Use the [live queue](https://github.com/bpuryear/abyss-hunters/issues/1) to coordinate work on shared files. The earlier patrol evidence below informs those builds.

### Make a patrol worth continuing

**Playtest question** — When something changes in the world, can the captain explain what happened, what they decided and why they stayed out or returned? Use the same underlying rules in different regions. Keep the existing timed modes playable.

| Work | Evidence through [0.193](https://github.com/bpuryear/abyss-hunters/pull/14) | Next comparison |
| --- | --- | --- |
| [Patrol UI · #2](https://github.com/bpuryear/abyss-hunters/issues/2) | Exit selection preserves heading, speed and depth orders in [regional Open ocean](MANUAL185.md) and [Open ocean Sealed watch](MANUAL191.md). Changing exits resets the hold. | The [Now and Return rows](https://github.com/bpuryear/abyss-hunters/pull/14) are in place. Ask newcomers to distinguish the selected return, the latest event and current orders after a manual adjustment. Test warnings and the transition to a single task on return. |
| [Scale and movement · #3](https://github.com/bpuryear/abyss-hunters/issues/3) | [Stern framing](FRAME190.md) improved at two desktop sizes. Some surface detail was lost. [Wash](WASH189.md) was checked in Norway. | Compare matched turns in shallow and deep water at normal speed. Ask which cues convey mass and distance. Vary framing, sound and traffic separately. Check the cost in visibility and frame time. |
| [Independent groups · #4](https://github.com/bpuryear/abyss-hunters/issues/4) | [Earlier group work](gap51/brief.md) describes formation recovery and authored schedules. | Give a civilian group a destination. Compare normal travel with a temporary delay, with and without the player present. Check that the group recovers after a reload and that public reports explain why the captain might reconsider the trip. |

**Continuity across all three · [#6](https://github.com/bpuryear/abyss-hunters/issues/6).** The [Open ocean deadline](../bluewater.js) is 1,320 simulated seconds. Long patrol already lets a local commitment expire while the voyage continues. Verify same-build saves against the [studio goal](STUDIO_GOAL.md). The [chart save](CHARTSAVE187.md) restores a completed line on the primary checkpoint. Backup recovery can restore its matching line and inspected vessel when storage permits. Test optional annotations separately from simulation continuity. [Repair and speed](https://github.com/bpuryear/abyss-hunters/pull/13) are separate orders. Check that restoring and cancelling an older queued restart still works on the final repair tick.

[Patrol UI plan](PATROL_UI_PLAN.md) · Start with safe decision dialogs and a quieter chart. The plan includes six measured views, a clickable layout study, a delivery sequence and playtest checks for #2.

See the [three-episode field notes](COLD_WATERS_FIELD_NOTES.md) for chart readability, the four-save comparison and the [live roadmap](https://github.com/bpuryear/abyss-hunters/issues/1) for current priorities.

### Try the work together

1. Start a manual patrol. Ask the player to identify their immediate task. During comparison ask what **Keep** and **Select** will do before either click. Test both paths separately. Select changes the objective immediately. Neither action should change numeric helm orders. Check replay of older assisted orders separately.
2. Let independent traffic change its plans. Ask what changed and what the player wants to do. A decision to continue on the original course can be valid. Compare with a run without the disruption.
3. Save during the disruption, reload and compare with uninterrupted play. Check positions, clock, pending commitments and duplicate news. Repeat in another region. Keep real-time stability, human comprehension and target Mac performance as separate findings.

## Core sandbox priority · Combat and survival

[Combat, damage and cinematics](COMBAT_AND_DAMAGE.md) is a first-class gameplay milestone alongside the interface, scale and independent traffic. Begin with one playable patrol. Let the player see an event from the exterior or stay on the chart, live with its consequences, and decide whether to press on or return. Keep the crew automatic and the captain in control.

| Work | First playable proof |
|---|---|
| [Torpedo gameplay · #22](https://github.com/bpuryear/abyss-hunters/issues/22) | Compare a quiet patrol and a busy one. Distinct fictional types change a patrol decision. An unresolved event, another obligation and the eventual report stay understandable across a save. |
| [Damage and soft-body physics · #37](https://github.com/bpuryear/abyss-hunters/issues/37) | Compare existing scars, authored deformation and a local soft-body prototype. Show a visible dent, an active consequence and a recovered boat with its history intact. |
| [VLS tubes and cinematic launch · #38](https://github.com/bpuryear/abyss-hunters/issues/38) | A fictional objective has clear stakes. The tube display, optional exterior sequence, delayed outcome and return-to-port cost agree, even when the captain skips the shot. |

## Shared playtests

1. Preserve a reference patrol with automatic crew work. Compare the same public events in chart, exterior and skipped views. Keep the retired rhythm prompt out of new play.
2. Keep one commanded boat. Make following a ship, inspecting it and changing an order separate actions across views. Show the cost of a change before accepting it. Keep a named briefing entry and visible return.
3. Make one civilian group change the player's plan. Unify what the chart, roster, camera, crew and log tell the player. Test the [passage trial](gap51/trial.md) before taking it into the real-time encounter.
4. Compare fixed and adaptive decisions. Include opportunity costs, damage and partial success. Require players to explain the outcome and choose to replay before expanding the campaign.
5. In parallel, benchmark motion, distant visibility, water, audio and camera continuity on matched scenes. Keep M2 performance, long sessions, saves, independent novice play and blinded external evaluation as open gates.

## First campaign comparison · Two departures

Use the [strategic map and port · #5](https://github.com/bpuryear/abyss-hunters/issues/5) to compare accepting a ferry request with sailing elsewhere. Track who actually responded, time spent and the next scheduled trip. Require a different playable opportunity alongside an independent world event. Reload on both sides of the return and check for duplicate credit. A missed mission can coexist with a safe return. Verify the [career and retrospective · #9](https://github.com/bpuryear/abyss-hunters/issues/9) against that record.

## Handoff and research

Follow [PR review and follow-up](../AGENTS.md#pr-review-and-follow-up) for feedback on work in progress or already merged. In a PR, identify the baseline, the player decision, the test and any loss. Link captures or logs where relevant. A later review can then keep, revise or retire the proposal. Record changing assignments and evidence in the linked issues. Update this page when the order of work changes.

See the [comparative research](COMPARATIVE_RESEARCH.md) for design hypotheses and their limits.

## Earlier priorities and evidence

[Read the comparative roadmap](gap51/roadmap.md) for the evidence, specific experiments, owners, release checks and reasons to reverse a decision. The [0.51 scripted walkthrough](gap51/playthrough.md) records the starting point.
