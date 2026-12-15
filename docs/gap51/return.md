# Open ocean · When should Sable change course?

**The shorter hold can be too far away.** The planner now opens on departure 1. For comparison, Open ocean #1987 on the title screen keeps the original two staffed passages. The year is still 1987 for every encounter.

## What the player sees

Open **Plan battle**. Compare [the earlier planner](../evidence/core111/previous.jpg) and [departure 1](../evidence/core111/planner-1.jpg) at the same desktop size. North has a pilot and takes 12 clear seconds. Outer takes 210 seconds. [Departure 2](../evidence/core111/planner-2.jpg) reverses those requirements. The [brief](../evidence/core111/brief-2.jpg) explains how an arriving ship can change them. These times are fictional game rules.

Choose [departure 1 with Auto helm](../evidence/core111/plan.jpg). Open Chart and advance with N. At 03:29 Fjord leaves Bergen. Open Compare routes for [the conditional forecast](../evidence/core111/pending.jpg). At [10:11](../evidence/core111/event.jpg) Fjord reaches its pilot line alone. The port transfers Sable’s pilot to the other passage. An uninterrupted hold already under way keeps its terms. A ship still traveling keeps its course until the player changes it.

Inspect [the new comparison](../evidence/core111/compare.jpg) and [the chart after Escape](../evidence/core111/back.jpg). The [Chromium record](../evidence/core111/browser.json) shows a serious limitation. In this unattended run, drive damage at 07:45 left both options out of reach when the transfer came. A crew intervention could matter more than choosing a route.

## Three tests, three different questions

1. **Can a player always pick the short hold at departure?** Yes in the [fixed pilot experiment](../evidence/core111/fixed.json). With 16 kn Auto and known civilian traffic the 12-second route worked for all 96 seeds in both allocations. A four-minute backup also punished late interruptions. We rejected that fixed rule.
2. **When the pilot moves, is following it always faster?** The [duration sweep](../evidence/core111/sweep.json) used the previous version's movement with alternative schedules and full knowledge of civilian traffic. We tried nine backup durations. With 210 seconds, among 21 transfers, eight finished sooner by staying, eight finished sooner by changing, four allowed only staying and one allowed only switching. This is tuning on the same sample. Test unseen departures separately.
3. **What happens with damage and other traffic present?** The release simulation ran from the start on 96 seeds, 47 initially staffed at North and 49 at Outer. We duplicated the ongoing run at each of 21 transfers, kept course on one branch and requested a change on the other. We measured uninterrupted clear time inside each passage separately from mission credit.

| Crew policy | Stay only | Switch only | Either | Neither | Mission wins |
|---|---:|---:|---:|---:|---:|
| [No intervention](../evidence/core111/live.json) | 0 | 0 | 0 | 21 | 0 |
| [Request repairs, restore speed](../evidence/core111/managed.json) | 6 | 4 | 4 | 7 | 0 |

Repairs locked route changes on 21 and 63. The test retried as soon as work ended. Neither route met the requirement in those two cases. For a contrasting pair, 1 allowed only switching and 17 allowed only staying under the repair policy.

**These are navigation tests.** The scripted crew never attempted the primary assignment, so the runs cannot establish mission balance. [All 96 starts](../evidence/core111/openings.json) still name Petrel. The route requirement changed. The primary assignment did not. Before adding further timing rules, play complete patrols with both decision paths and measure which choices remain viable. Count time spent waiting and record when a damaged boat loses both options.

## Reproduction

Run `node tools/orders111.mjs`, `node tools/switch111.mjs`, `node tools/live111.mjs` and `node tools/live111.mjs --crew` from the game root. After the offline build run `node tools/orders-ui111.mjs` and `node tools/transfer111.mjs`. Journal 14 records the new opening. Tests restore one second before, at and after the transfer. Earlier journal 13 retains the paired 12-second holds.
