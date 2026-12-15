# East Quay and the Aster timetable

**0.151 · [Roadmap](brief.md)**

Try Scenario setup → Broken convoy → **13** → North → Auto. Choose Extra stores to put all 30 seconds of support time at stake. The [departure board](../evidence/core151/new/opening.jpg) posts the ferry schedule. At 05:23, open W to see [why Kelda is waiting](../evidence/core151/new/live.jpg). Aster has the berth until 07:53. With no other changes to cargo movement, Kelda gives up at 07:42. Filing then requires 30 seconds of unused support. The main repair crew works separately.

Aster runs off chart. There is no new 3D vessel. The ferry uses its own timetable and current port occupancy. It waits up to 45 seconds for Bergen, accepts a berth on the last second if available, and otherwise heads to West Pier. Aster keeps an accepted slot through its scheduled end. The freighter yields on approach. The debrief records changes of priority even if the queue never clears. Only new Broken convoy departures use this schedule. Older saved departures retain their rules.

## Challenge the new mechanic

The [first timetable](../evidence/core151/draft.json) placed every arrival between 03:50 and 05:55 and made all 128 freighters wait. We widened the window to 01:50–05:55 to allow direct deliveries. The [retest](../evidence/core151/paired.json) reused those starts. The [holdout](../evidence/core151/holdout.json) used 128 unseen seeds. Each match used North, Auto and Extra stores, advancing without orders until cargo resolution in both versions.

| 128 matched departures | Retest | Holdout |
|---|---:|---:|
| Delivery in both versions | 74 | 65 |
| Delivery became diversion | 20 | 33 |
| Diversion in both | 34 | 30 |
| Queued in the previous build | 69 | 69 |
| Queued with Aster | 114 | 121 |

All 86 runs across both sets in which Aster left for West Pier preserved the previous cargo outcome and time. No prior diversion became a delivery. The new schedule introduces a second cause of delay but still produces repetitive waits. On the holdout the median successful delivery moved from 09:35 to 10:23. The successful subset changed.

## Can a player use the information?

A follow-up on the same holdout tested a single decision. At the first opportunity to assign Stores while taking water, either preserve the crew, assign immediately, or assign only if Kelda is outside the queue. No later intervention. In 20 runs cargo resolved before the decision arose. [All 384 policy runs](../evidence/core151/reserve.json).

| First opportunity | Stores assigned | Eligible to file out of 63 diversions | Less water at resolution than reserving |
|---|---:|---:|---:|
| Always reserve | 0 | 63 | 0 |
| Reserve when Kelda waits | 65 | 51 | 61 |
| Always assign | 108 | 20 | 99 |

The queue is useful information in this sample. This test used the public queue state, which was also available before Aster. It cannot establish the additional value of the published timetable, survival or player enjoyment. Next compare a timetable-aware policy with a queue-only policy through return on fresh starts. Test whether players can identify who has priority without a prompt. Avoid adding more sources of delay until direct crossings are common enough to feel distinct.

## Runtime checks

Chromium started from the title, selected seed 13 with Standard crew, used accelerated play with a controlled clock, saved at the first assisted stop, reloaded, and compared the report. The prior version stopped at 05:45. The new one stopped for Aster at 05:23. [Before](../evidence/core151/old/report.json) · [1280 × 720](../evidence/core151/new/report.json) · [1920 × 1080](../evidence/core151/large/report.json). A separate [seed 6 run](../evidence/core151/complete/report.json) filed at 06:35, returned with credit at 12:19 and retried from the log to return without credit at the same time. These are automated playthroughs. Hardware performance and blinded player preference remain open.

Run from the source directory with Chromium installed. The draft is retained as historical evidence. The following comparisons use the final timetable.

```sh
npm test
npm run build && npm run offline
node tools/standalone.js
SEED=13 node tools/ferry-ui151.mjs
WIDTH=1920 HEIGHT=1080 SEED=13 OUT=/tmp/large151 node tools/ferry-ui151.mjs
node tools/cargo147.mjs
node tools/ferry151.mjs > /tmp/departures151.json
node tools/ferry151.mjs --holdout > /tmp/holdout151.json
node tools/reserve151.mjs > /tmp/reserve151.json
```
