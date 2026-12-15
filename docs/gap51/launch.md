# What happens when I press Enter?

[Previous menu](../evidence/core126/old/home.jpg) · [Revised menu](../evidence/core126/play/home.jpg) · [With all saves](../evidence/core126/nav/saved.jpg)

Open ocean begins immediately. **Scenario setup** lets you pick a different departure. A captain can see the boat, sea, scenario ID, weather, helm, speed, depth and time limit before committing. The controls explain how to stop the clock and open the chart. For someone who already knows the game, Enter still takes one keystroke.

## Two different lessons from the references

The [Cold Waters](cold-waters.md) manual audit places its short briefing beside choices on page 5. Grouping information with the relevant action also makes sense at the title screen. The [Sea Power](sea-power.md) preview on pages 4 and 9 prompted a different question. Can I keep the clock and the wider situation in mind when my focus moves? Neither source establishes how current players use a title screen.

## What the evidence changed

Two separate AI readers each saw one screen. Both understood Enter and Space. Only the reader of the first revision could name Sable, the Norwegian Sea and V. Both hesitated over 1987. We changed the label to Scenario ID and replaced Choose patrol with Scenario setup after that reading. A fresh human test of the final labels is outstanding. The 0.126 screen omitted the assignment. See [opening orders](launch-menu.md) for the follow-up.

- [Original launch](../evidence/core126/old/live.json) and [revised launch](../evidence/core126/play/live.json) use fresh storage at 1280 × 720. Enter starts live. The test immediately presses Space for the [exterior capture](../evidence/core126/play/first.jpg). V preserves 00:00 on the [chart](../evidence/core126/play/chart.jpg). Resume advances the clock. Leaving without saving returns to the title.
- At 1440 × 900, the [earlier navigation run](../evidence/core126/navOld/live.json) and [revised run](../evidence/core126/nav/live.json) cover 13 fresh and 16 populated controls, including audio and fullscreen. The saved battle returns paused at 04:00. These are controlled browser runs. They say little about whether a captain would choose to play again.

## The next decision

At 00:00 North passage is marked for later, early departure is offered, and the bottom strip says Blocked for a future interval. The chart alone numbers the steps. A player could reasonably mistake a scheduled interruption for a current closure.

1. Give both views one consistent sequence. Show present access and the next change separately. Keep a deliberate early departure possible. Test before, during and after a closure, including a save across the boundary.
2. Compare first attempts with the same starting clock and boat. Ask which step is active, whether the passage is blocked now and who has the helm. Require at least eight of ten new players to answer all three correctly without opening help. Count wrong orders and voluntary pauses separately.
3. Run complete departures with different public traffic schedules. Record the first voluntary change of plan and ask which event caused it. If one fixed policy succeeds across the sample, change the underlying choices before adding another panel. [The watch trials](helm-choice.md) show why that risk matters.

Reproduce from the source tree with `npm run build`, `npm run offline`, `node tools/menu84.mjs`, `node tools/first126.mjs` and `node tools/nav126.mjs`. The latter two accept BUILD and OUT overrides.
