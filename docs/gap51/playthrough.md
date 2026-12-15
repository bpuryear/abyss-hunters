# A first visit to Open ocean

**Scope.** Independent scripted desktop walkthrough of the packaged 0.51 build in a fresh Chromium context. I had read the control names and prior evidence. This is an observer's critique, not a first-time human study. The clock is stepped and Chromium uses software graphics. No assessment of sustained frame rate, sound quality, mission completion or performance against another game follows from this trial.

## The opening asks players to decode the interface

- [Title](../evidence/gap51/pilot/title.png). The gold cue makes Open ocean easy to pick. Ten named actions share the menu. Which of Coastal drill, Plan battle, Glass Tide orders and Single battle is the shortest way to learn the current rules? Keep the default, label the guided introduction and put older modes behind one clearly named entry.
- [Paused exterior](../evidence/gap51/pilot/open.png). The vessel name, helm tapes, passage windows and objective are all on screen. The objective requires a sequence, yet a prominent button offers to run to the second step immediately. Show the active step and label movement toward a future objective as advance positioning. The upper toolbar says Orders, but [that control](../../main.js) folds the panel. An unlabeled sheet icon opens the briefing. Give those actions distinct visible names.
- [Briefing](../evidence/gap51/pilot/orders.png). The long paper sheet cuts off mid-paragraph. Its return control is below the viewport. In the first attempt a raw pointer click at the unscrolled control's coordinates left the modal open. [The initial log](../evidence/gap51/pilot/first-attempt.json) lists the attempted steps, which did not leave the briefing. This exposes a visibility issue, not a broken button. Pin the return control and summarize the current task and its completion condition above the fold.

## Keep watch identity separate from orders

- [Convoy exterior](../evidence/gap51/pilot/convoy.png). Selecting Convoy brought Fjord to the foreground. The left label named the ship and showed 11.64 km from Sable. The right roster named all three ships, and the helm retained 036°, 9 kn, 38 m. This is a useful separation of observation and control.
- [Chart after V](../evidence/gap51/pilot/chart.png). The roster switched to Petrel, the map showed a group of three and the name Fjord disappeared. “Frame both” did not identify either participant on its face. Carry “Watching Fjord” across the switch, name the pair and keep the helm visibly attached to Sable.
- Reading the chart also requires resolving two gold diamonds. One sits beside Petrel in the list and the other marks North passage below the chart. The briefing calls the diamond the route indicator. Give route commitment a different mark from row selection.

## Method

Run `node docs/evidence/gap51/pilot/play.mjs` with the 0.51 standalone file in the parent directory, or set BUILD to the package path. Captures go to results/walkthrough51. The [script](../evidence/gap51/pilot/play.mjs) uses real pointer and keyboard events in Playwright and automatically scrolls buttons into view. The [run log](../evidence/gap51/pilot/run.json) records document labels and the build hash. Button arrays include rendered controls beyond the visible scroll area and disabled controls. They are not a measure of cognitive load. An intermediate attempt queried the exterior's guide selector on the chart and timed out. The script uses the chart's course selector for the same visible label. That was a harness defect.

## Decisions observed in the completed pass

1. [Direct passage](../evidence/gap51/pilot/guide.png) gave a clear ETA of 15:47. [Adding W1](../evidence/gap51/pilot/plot.png) immediately changed the requested heading from 017° to 303°. The sidebar said “Late at this speed”, the strip said “NO ETA”, and W1 showed +07:42. These refer to different things. The player has to reconcile them after committing. Preview the current and proposed arrival together before accepting a detour. Explicitly identify the waypoint clock as time to turn.
2. [Main crew](../evidence/gap51/pilot/crew.png) and [support](../evidence/gap51/pilot/support.png) stayed at 00:00. The three named support rooms match three task rows, and unavailable jobs disclose “After first breach”. Preserve this explanation. The 60-second budget and heading “AT 01:00” sit beside each other with no explicit distinction between available work and forecast time.
3. [Next event](../evidence/gap51/pilot/stop.png) paused at 02:12. Bergen's engine problem appeared on the chart, on the right panel and in the pause message. “View Bergen” is an excellent direct jump. The route was still late, the watch log looked empty, and the sidebar still said “All clear”. Name the subject of the status, retain the event in a visible timeline and separate advisory events from those that require action.
4. [Leave battle](../evidence/gap51/pilot/quit.png) offered explicit save and discard choices. [Return to title](../evidence/gap51/pilot/return.png) exposed a matching 02:12 checkpoint. No page errors were logged. I did not reload the checkpoint in this test.
