# 0.197 · When the convoy splits

[Independent groups #4](https://github.com/bpuryear/abyss-hunters/issues/4) asks whether a civilian delay can change a decision on board Sable. In regional Open ocean, open the chart and use **Convoy** (I) to check the pilot appointment and exit waits. **Watch log** (K) keeps dated changes. The helm and exit selection stay with the player.

The existing civilian group travels to an anchorage. Fjord has a pilot appointment on the way. Some new departures without an engine incident draw a temporary closure of Bergen’s berth. The same hold used by older port duty now interrupts Bergen from 01:00 through 03:00. At 03:01 it lifts. Once separated, Fjord weighs the remaining journey against its appointment using the existing schedule rule. It can break away while Puffin stays behind. An independent arrival can move the pilot and swap exit waits. A hold already in progress is protected.

## Matched journeys

The [journey records](evidence/core197/trips.json) compare an unchanged 0.196 sailing to a new departure with the same seed, current, weather, leader and appointment. Both the Norwegian Sea and Western Pacific use the same underlying route. These are two regional integrations of that route.

| Seed | Normal trip | With closure | Consequence |
|---|---|---|---|
| 7 | Together at 09:19 | Fjord left at 01:59 and reached the pilot at 09:19 | East went from 210 s to 12 s. West went from 12 s to 210 s. |
| 28 | Together at 12:35 | Together at 12:59 | The same exit retained the shorter wait. West traffic arrived 28 s later. |

For 800 seconds every civilian position, job, split and pilot arrival matched across a detached simulation with scheduled traffic, a stopped Sable drifting with the current, a moving Sable and a reload from 01:30. The detached check continued through 22:00 to record West occupancy. Four earlier regional journals replayed their original schedules. The new journals record the departure version and reconstruct decisions from the seed and orders.

## Player view

Paired Chromium runs at 1152 × 720 used Norwegian Sea seed 5. The chart and watch log show what has happened. The convoy sheet gives conditional waits after separation. No future closure time is displayed.

| Game time | 0.196 | 0.197 |
|---|---|---|
| 01:04 | [Chart](evidence/core197/before/closed.jpg) | [Closed berth](evidence/core197/play/closed.jpg) |
| 02:40 | [Convoy](evidence/core197/before/convoy.jpg) | [Separate journeys](evidence/core197/play/convoy.jpg) |
| 03:12 | [Log](evidence/core197/before/watch.jpg) | [Recovery](evidence/core197/play/watch.jpg) |

Two independent AI reviewers read the initial images. Both understood why Fjord left. One reconsidered West, the other could not tell which exit would benefit from the [initial wording](evidence/core197/first.jpg). The revised report lists both conditional waits. The reopening message now distinguishes movement from permission to move. One remaining problem is that the wide chart uses a single group marker even after separation. Human decision changes and varied closure durations remain untested.

## Reproduce

Build the current offline file and put the previous file beside the checkout.

```
WRITE_TRIPS=1 node --test port-journey197.test.js
node --test port-replay197.test.js convoy-impact.test.js
BUILD=../Abyss-0.196.0.html node tools/port197.mjs
node tools/port197.mjs
OUT=/tmp/save197 node tools/save187.mjs
```

[Baseline checks](evidence/core197/before/report.json) · [Current checks](evidence/core197/play/report.json)
