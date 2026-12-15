# When does the lost minute pay back?

**Choose patrol → Gale · 04:00** opens [North in a gale](../evidence/core121/verified/planner.jpg). The watch ended at 03:00. Sable is dry, with a damaged hull. The helm is asking for 16 knots but the boat can only make 14. The crew needs one minute with engines off. Can the boat get that minute back before the 22:00 deadline?

Compare the [0.120 panel](../evidence/core121/old/before.jpg) with [the current choices](../evidence/core121/verified/damage.jpg). Read the two hold columns before committing. They show the consequences of two different port decisions. Neither tells you whether Fjord will meet its appointment.

## Play the decision

- **Keep orders.** Return to the helm and resume time. The current route falls about 268 m short of the circle on #45.
- **Repair hull.** The crew spends one kit. Hull condition rises from 46% to 71%. The boat stays stopped after work until you order speed again.
- **Repair + 16 kn.** The crew performs the same work and the helm receives a 16-knot order at 05:00. Reopen Damage with D to [check the queue](../evidence/core121/verified/queued.jpg). [Cancel restart](../evidence/core121/checked/cancelled.jpg) leaves the repair in progress and removes the follow-up speed order. The kit is already spent.

The [browser run](../evidence/core121/verified/launch.json) used the third option. Sable reached North at 21:22 and [finished the 12-second hold at 21:33](../evidence/core121/verified/result.jpg). A pilot swap would have required 210 seconds. The same orders would have missed the deadline. The port kept the original terms on this run.

## Which action mattered?

The [first comparison](../evidence/core121/critical.json) and [second set of departures](../evidence/core121/holdout.json) cover every North Sealed watch in a gale within the listed ranges. The same opening orders deliberately expose Sable to surface weather until 03:45. The boat starts each comparison at 04:00 with 46% hull.

| Orders after 04:00 | Wins in departures 1–192 | Wins in 193–384 |
|---|---:|---:|
| Keep current orders | 12 of 21 | 14 of 23 |
| Stop one minute, then order 16 kn | 10 | 11 |
| Repair one minute, then order 14 kn | 10 | 11 |
| Repair one minute, then order 16 kn | 15 | 18 |

Restoring 16 knots won seven departures that all three other choices lost. The speed limit is the important detail. The damaged boat can receive a 16-knot order and still make only 14. Holding the repaired boat to 14 reproduced the same finish times and distances as stopping without work. These comparisons keep the route fixed and exclude later intervention.

In the [lighter-damage comparison](../evidence/core121/severity.json) Sable descends twenty seconds earlier and reaches 04:00 with 51% hull. The 14-knot restriction no longer applies. Continuing won 39 of 44, compared with 33 for repair and restart. On #18 continuing cleared North at 21:18. Repairing cost the passage. Each pair starts from identical orders within its own weather exposure. The two exposure groups can start at different speeds and positions.

## What the screen can predict

Across [63 original decisions](../evidence/core121/predict.json) the posted column missed 12 eventual results. The [69 additional decisions](../evidence/core121/validation.json) included 11 more misses. All 23 followed a change in the required hold. The column for the terms that ultimately applied matched all 132 results, including failures. **The player cannot know in advance which column will apply.** Forecast and simulation share movement rules. The comparison measures consistency only.

An independent baseline reader chose to keep moving and could not estimate travel time. A different reader on the revised display chose the restart, identified the 27-second margin and explained why a swap would invalidate it. That reader found the earlier stop caption confusing. The final panel labels the estimate as the repair stop. Separate agent readings provide design feedback. They cannot establish a preference rate.

The [first draft](../evidence/core121/play/damage.jpg) also let the Step button cover the deck selectors despite a passing bounds test. The final browser checks test the centre of each enabled selector before and after the order. The [cancellation run](../evidence/core121/checked/desk.json) switches decks after cancelling.

## What remains weak

This test rewards identifying a single speed threshold. A repeat player could learn to avoid the entire situation by descending sooner. The next test should vary timing and public traffic independently, include later changes of course and record when players change their minds. Do not treat deliberately damaged openings as a measure of normal patrol difficulty.

Run `node tools/critical121.mjs` and `node tools/predict121.mjs` with and without `--holdout`, then `node tools/severity121.mjs`. The prediction tool reads the archived starting journals. For browser checks run `node tools/launch121.mjs` and `node tools/desk121.mjs` after building the offline game. Set OUT to separate capture folders. The earlier panel uses BASELINE=1 and BUILD pointing to 0.120.
