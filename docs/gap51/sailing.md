# Open ocean · When a convoy splits

**The ships have a reason to part company. The captain can still ignore them too often.** Changing one appointment moved the finish time in 131 of 672 navigation forecasts. No pair of speeds traded first place in a strict comparison. The next test should change the price of waiting.

## Play the default departure

Choose **Open ocean**. Pause with Space, open Chart and use **Next event**. With the default settings Bergen reports an engine problem at [02:12](../evidence/core110/incident-alert.jpg). Press I for the [ship report](../evidence/core110/incident-report.jpg). Follow [Bergen](../evidence/core110/incident-follow.jpg), return to Chart and press N. At [03:30](../evidence/core110/incident-decision.jpg) Fjord leaves. Press I again. The [report selects Fjord](../evidence/core110/incident-leader.jpg) while the camera keeps its earlier subject. Follow [Fjord in the exterior](../evidence/core110/incident-leader-follow.jpg) to change that subject. The [browser log](../evidence/core110/incident.json) records both ships and the unchanged helm.

The pilot appointment belongs to Fjord. Missing it carries no direct penalty for Sable. The leader can leave when Bergen falls behind during engine trouble and the remaining journey eats into a 90-second allowance. Puffin stays with Bergen. With Fjord gone, Bergen no longer speeds up to catch the leader. The pair can reach Outer later and interrupt a different 12-second hold. Sable still starts assigned to North on the title departure.

## Isolate the cause

The [paired traffic test](../evidence/core110/appointments.json) duplicates each civilian group and changes only the appointment. These are two experimental schedules for the same seed. Players get one published schedule per departure. The test uses scheduled transit and excludes the rest of the encounter.

| 1987 | Fjord leaves | Fjord reaches pilot line | Bergen inside Outer, inclusive |
|---|---|---|---|
| 11:00 appointment | 03:30 | 10:43 | 16:36–18:40 |
| 17:00 appointment | Stays | 12:55 | 15:29–17:24 |

At 16:00 only the early schedule leaves room for an uninterrupted hold. At 18:00 only the late one does. Across seeds 1–96, 41 of 43 breakdowns separated the group on the early schedule. None did on the late schedule. Thirty pairs changed the available holds. All 53 quiet pairs kept the same occupancy.

The [second test](../evidence/core110/routes.json) drove the Outer forecast at seven speeds per seed. Twenty-nine departures changed a finish time. The largest shift was 115 seconds. No plan gained or lost a feasible hold. The test knows the future breakdown, omits other ships and does not evaluate survival or assignment completion. The in-game outlook uses public movement and withholds estimates during active interruptions.

## What still fails

- **Cold Waters and replayability.** [All 96 departures](../evidence/core110/openings.json) still name Petrel. Give the captain competing commitments on the same chart before expanding the cast. Measure actual returns, including the time spent waiting.
- **Sea Power and attention.** One independent agent reading the first two stills understood the split and the pilot time but could not explain the effect on Sable. We added the Outer hold consequence to the report. The chart still groups the ships at low zoom and the inspection subject can differ from the camera. Retest with unfamiliar players.
- **Persistence.** New Open ocean saves use journal 13. A version 2 replay keeps its original traffic. Retry tests replayed both sides of the split. They cover a short encounter.

Reproduce with `node tools/compare110.mjs`, `node tools/route110.mjs` and `node tools/open109.mjs ocean110`. After building the offline game run `EXPECT=03:30 node tools/decision110.mjs`. The earlier [reference studies](cold-waters.md) and [Sea Power notes](sea-power.md) describe the evidence behind the comparisons.
