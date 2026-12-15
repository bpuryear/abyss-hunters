# Civilian motion · 0.160

**Try it** · Start an ordinary Open ocean game. Press V for the chart and I to inspect a convoy member. The report shows the direction the bow points, the actual track over the seabed and the direction the current flows. Choose Live report to keep the track visible while time advances. On Sable's compass, green indicates heading, amber the order and the blue diamond the course over ground.

## The decision

Sable previously drifted through a world where civilian motion ignored the same water. Adding a current to each civilian position without changing steering made ships wander away from their lanes. The new movement function gives ships bounded steering into the current and measures actual displacement on each tick. A ship losing power can still move sideways. Lane correction weakens at low speed. Rejoining a group depends on where the members have actually moved.

The three civilian convoy members use the surface current even when Sable dives into the opposing layer. The report, chart and exterior preserve the distinction between hull orientation and motion. Wake samples follow past positions with through-water power. Initial history now includes drift. A corrected forecast also allows an unanchored ship to drift back into a previously clear area. Forecasts use public motion and surface flow. They do not consult the private disruption schedule.

New ordinary deployments use version 22 journals. The same ship readings and wake history reconstruct on reload. Version 21 keeps its former still-water traffic. The display can also calculate Sable’s over-ground motion from existing saves that already include current.

## Independent sweep

Run `node tools/sweep160.mjs` to reproduce [the synthetic movement comparison](../evidence/core160/sweep.json). It covers 36 flow vectors per configuration, four configurations per model, a 25 m lateral tolerance and 480 seconds of recovery. Offset runs begin 100 m either side of the lane. The breakdown and yielding runs remove the disruption before measuring recovery. The baseline uses the earlier still-water movement. The drift comparison adds the current after movement without steering correction.

| Trial | Runs per model | Still water final RMS | Drift alone | Revised steering | Outside tolerance at end, drift alone / revised |
|---|---:|---:|---:|---:|---:|
| Offset | 72 | 4.49 m | 18.88 m | 4.42 m | 16 / 0 |
| Engine trouble | 36 | 3.55 m | 17.63 m | 3.35 m | 9 / 0 |
| Yield | 36 | 3.84 m | 19.81 m | 3.77 m | 9 / 0 |

RMS is the mean of per-run root mean square lateral errors over the final 180 seconds. All revised runs remained inside tolerance from second 118 onward. One regression is closer spacing. In the yielding trials minimum separation between ship centres fell from 884.45 m in still water to 832.12 m. These results do not establish general collision avoidance.

## Desktop comparison

Run `npm run offline` then `node tools/open160.mjs`. For the previous build run `BASELINE=1 BUILD=../Abyss-0.159.0.html node tools/open160.mjs`. The accelerated browser trace uses the same orders and viewport. No encounter script or timing was adjusted.

At 04:16 the [previous inspection](../evidence/core160/baseline/underway.jpg) showed Bergen moving at 1.0 kn. The [revised panel](../evidence/core160/ui/underway.jpg) shows a 067° heading at 1.0 kn through water and a 019° track at 1.6 kn over ground. The [live chart](../evidence/core160/ui/live.jpg) retains the ground reading. The [restored view](../evidence/core160/ui/restored.jpg) matches the saved one. Later [recovery](../evidence/core160/ui/later.jpg) shows motion at 9.6 kn over ground. See the [trace](../evidence/core160/ui/report.json) and [compact helm](../evidence/core160/ui/compact.jpg).

The first panel overflowed by 56 px on a 720p display. A partial fix left 42 px of overflow because older button rules took precedence. The revised panel passed the scroll and width checks, and an independent agent verified all four controls and the history were visible. This is internal review. Human comprehension, cross-game comparisons and M2 frame times remain unverified.

## Remaining limits

The current is uniform across the map. Explicit anchoring, port and traffic holds suppress drift while braking. Other traffic types still use their previous movement. The group retains fixed lanes, common handling limits and authored disruptions. Surface draft, local bottom avoidance and free choice of destination remain open.
