# The handover needs another ship

**The captain can finish Watch relief without seeing anyone arrive.** The game says “Watch handed over” when Sable is within 900 m of the start at 03:00. The check in `patrol-duty.js` reads position, orders and time. It never reads a second vessel. The display accurately explains the rule. The rule gives players little reason to look outside.

The [dispatch replication](dispatch.md) makes the cost visible. A single response to the one-minute message won 96 out of 96 automatic starts on each passage. A player can follow this rule without understanding any other ship's intentions. Keep this exercise available as a control. The next playable comparison should make a captain look up from the clock.

## What to take from each reference

| Reference evidence | Abyss gap | Design choice |
|---|---|---|
| The [Cold Waters reviews](cold-waters.md) describe the possibility of an uneventful departure and encounters with different obligations. | Sealed orders changes one binary instruction. Knowing the dispatch is enough to follow a fixed plan in the automatic sample. | Keep the same opening order across paired departures. Let events in the world determine whether the original plan still works. |
| The [Sea Power preview](sea-power.md) shows an evolving scene beside a resizable chart and contextual information. | Chart and exterior already agree on distance. Neither can show the captain who took over because there is no participant in the rule. | Follow a named relief ship from the chart or the scene. Selecting it must preserve Sable’s helm orders, time rate and the captain’s place in the log. |
| The [desktop critique](interface.md) questions controls that mix inspection with action. | The active trip, inspected ship and reason for interruption can compete for attention. Old screenshots document earlier builds. | Keep the current duty visible when inspecting another ship. Test the latest build before treating any old layout finding as an open bug. |

## Work in this order

1. **Make the promise true.** Give one named civilian relief ship a published schedule and actual arrival event. A scheduled arrival alone cannot award a handover. A missed connection needs an explicit release order or failure reason. Hold geography, weather, starting positions and orders fixed. Change only the schedule. Require one case in which waiting succeeds and leaving fails and one with the opposite outcome. Show the reason before the decision. Reject a solution that merely moves the countdown.
2. **Make the reason visible.** At 1280 × 720 and 1920 × 1080, begin on the exterior, inspect the relief ship, open the chart and return. Ask who is due, what changed, which order still applies and when a choice closes. Verify that the log, chart and exterior agree at 1× and 32×, after a retry and on reload one second either side of arrival. One event should cause at most one interruption.
3. **Put the distance to work.** Test whether observers can distinguish stopped, slow and moving traffic across the [same ten seconds of rough water](water.md). Preserve ship scale. Compare a fixed overview with a temporary close view that returns to the same framing. Record identification errors, time away from the overview and losses of context. Retain the overview even if close views look more dramatic.
4. **Try to break the decision.** Repeat the [existing script](dispatch.md) on the original and new cases. Compare always waiting, always leaving and responding to the observed arrival. Report wins, idle seconds and deadline failures separately. If the old rule still wins every case, reopen the design. Have unfamiliar players predict the consequence before the debrief and then retry. Require a reason for changing plans in their own words.

## What would change the priority

If people miss a correctly simulated arrival because of the interface, fix that before introducing further schedule conflicts. If they understand it and still always wait, revisit the consequences. If they can predict and explain both outcomes, introduce a second group with a competing port slot. Hold campaign work until this test passes.

The [historical roadmap](roadmap.md) records earlier proposals and losses. The [orders trial](dispatch.md) supersedes the opening inventory in [0.100](priorities.md). This is an internal assessment from published material and Abyss tests. A matched external comparison, human usability results and high-detail M2 measurements remain open.
