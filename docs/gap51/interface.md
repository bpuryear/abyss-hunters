# Desktop interface review

**Make Chart and Exterior two views of one command desk.** Distinguish what the player inspects, what the camera follows, and what the boat is ordered to do. A new skin alone would leave a civilian click changing the workspace and a major incident competing with routine controls.

I inspected the Abyss frames below at 1280 × 720 from builds 0.47–0.50 and checked the relevant code in the working tree. Reference observations come from the team's [station study](../SEA_VISUALS.md) and [manual study](../COLD_VISUALS.md). No reference build was played for this audit. All usability targets are proposals.

## Reference decisions

- [Stormbirds on Sea Power](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/), supplied PDF pp. 4 and 9. The map changes size beside contextual information while time controls remain accessible. Preserve viewport centers across changes of view. Keep one live 3D viewport and a 2D inset until performance permits a second rendered scene. The community SeaPowerUX still in the station study also has a label collision. A larger map alone cannot fix reading order.
- [Cold Waters review](https://medium.com/@BasaltOnFire/how-great-is-cold-waters-5e8062f1367c), supplied PDF pp. 7 and 9. Dark tabs leave the horizon visible. The reported difficulty leaving after apparent success suggests making pending exit conditions explicit.
- Cold Waters manual pp. 6 and 38. A compact checklist supports departure and a labeled cutaway localizes damage. Keep the detailed crew view for assignments and consequences. Carry the interrupted task and remaining time into the station.

## Failures to reproduce

1. [Exterior](../evidence/core48/paired/inset.png) watches Bergen while Petrel is named on the inset and Sable is the controlled boat. In the [paired chart](../evidence/core48/paired/pair-100.png), Bergen is prominent on the plot while Petrel is highlighted in the roster. These can all be valid but need distinct labels. In [main.js](../../main.js), selectTrack sends a civilian to observeMember, which opens Exterior. Other rows update selection and can cut the camera. The fold handler exits Combat watch. Make single click inspect, Follow change camera and O change layout only. Preserve V for changing view. A shortcut may combine inspection and Follow if it is explicit.
2. The [measured plot](../evidence/core48/paired/states.json) occupies 976 × 510, or 54% of the window. An empty watch log sits above a dry diagram and a second dry indication appears at bottom right. The light paper dominates the small “Symbols enlarged” note. [Folding orders](../evidence/core49/folded.png) gives width but stacks timing, mission, event and helm bands, leaving about 59% for the chart in this different state. Collapse the idle log, quiet the terrain, keep scale and survey limits legible. Test a compact helm summary against the existing full tapes.
3. In the [06:15 breach](../evidence/core47/final/breach.png), the roster status, prose report, striped hull, pause line, patch strip and lower water display repeat the incident. “Decide in 18s” sits far from the paused clock. “No entry forecast either way” leaves the reason unclear. Pin one incident with affected room, consequence, crew cost, choice and “Paused · 18 s after resume”. Keep trend and diagram. Archive repeated prose. State the reason an estimate is unavailable if known.
4. [Support deck](../evidence/core49/held-support.png) links rooms to assignments clearly but covers most of the chart. The time hold is explained below the art. Keep a quick crew assignment in the incident inspector and full cutaway on demand. Separate inspection from assignment and return focus to the interrupted task.
5. [Practice](../evidence/core50/release.png) explains input better than the [compact live panel](../evidence/core49/chart.png). A score competes with route, crew and mission. The [timer trace](../../breadcrumbs.js) interpolates frozen opening symbols. Compare the requested trail with inline legend and distinct estimated symbol against elapsed time on the event strip alone. Ask what the marker represents. Move detailed scoring into optional practice if it dominates live decisions.

## First interaction to prototype

Use an interruption during *The Late Crossing*. The [decision study](decisions.md) found that the standard automated policy spends most of a successful run after the first objective. Start there. The player inspects Bergen, then a crew incident appears. Preserve Bergen as the inspected vessel. Pin the incident to **Sable** with “Paused · 18 s after resume”. Let the player open crew detail, assign a job and return to the same chart, with the job and remaining time visible. A second incident queues underneath. Only explicit Resume restarts the clock. If this sequence is predictable regardless of the crew choice, send it back for simulation work before polishing the panel.

In a narrow document prototype, test 640 and 960 px content widths by hiding the log and collapsing the helm first. Keep the objective, scale, pause state and active choice visible without horizontal scrolling. Those widths test the embedded demonstration. The actual game remains desktop only.

## Proposed hierarchy and tests

Keep Sable, remaining objective, elapsed time, explicit running or paused state, rate and reason for interruption in one strip. Center the workspace on Chart or Exterior. Give the inspector a named subject and overview, crew and log tabs. Keep ordered and current helm values, trend and one urgent choice in a lower strip. Preserve zoom, scroll, selection and prior focus across a station visit. Show remaining conditions and delayed departure reason at debrief.

Retain Libre Franklin labels and IBM Plex Mono numerals in the first prototype to isolate layout effects. Reserve cream paper and Libre Baskerville for briefing and debrief. Test dark blue-green console surfaces, aligned numbers, thin separators and highlighted text plus shape. Reserve raised surfaces for actions. Start with a 14 px minimum for action labels. Test an idle plot occupying at least 65% of the window after subtracting overlays.

Use ten first-time players and ten genre veterans. Counterbalance current and revised layouts with equivalent different seeds. Hold game logic, pace, camera, typography and weather constant. Test the trail separately. Report errors and median completion times by cohort. Proposed gates follow.

| Task | Gate per cohort |
|---|---|
| Name the controlled boat, inspected ship, camera subject, clock state and remaining objective. | At least 9/10 within ten seconds. |
| Inspect Bergen, fold the log, switch views twice and return. | At least 9/10 unaided. Zero unintended helm, camera or time changes. Verify 100 scripted transitions. |
| Identify the affected room, clock state and cost of a response during a paused breach. | At least 9/10 before resuming. No hidden advancement or clipped choices at 100% and 120% on 1280 × 720, 1440 × 900 and 1920 × 1080. |
| Explain symbol scale and what an estimate represents. | At least 9/10 correct. Rework any timer mistaken for measured position. |
| Identify the outstanding return condition after the first objective. | At least 9/10 within ten seconds. Count premature exits. |
| Visit the cutaway and return to the prior panel with keyboard only and muted sound. | At least 9/10 unaided. No lost focus or alert. |

Reject any variant that increases mistaken orders or hides a deadline. Compare with external builds only after matching viewport, phase and available actions. Record internal preferences separately.
