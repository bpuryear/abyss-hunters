# 0.207 · Puffin’s berth service

Choose **Scenario setup → Open ocean → Long patrol**. In the Norwegian Sea use scenario 7. Open Convoy with I and select Puffin. Look for the next departure and, after a delay, the old and new times. K opens the dated Watch log. These actions leave the helm alone.

This is a first version of [independent groups taking delayed work](https://github.com/bpuryear/abyss-hunters/issues/4). A port hold that keeps Bergen from the cargo cutoff leaves a consignment to collect. Once at the north berth, the tug can take the work if Bergen has stopped and there is time to load. It spends three extra game minutes alongside. A quiet trip uses the original timetable. The pickup happens once. The tug keeps running between the two berths, turning during layovers and yielding to scheduled traffic on the route.

## What changed in play

- [At anchor](evidence/core207/play/anchored.jpg) · The first southbound trip in scenario 7 moved from 28:00 to 31:00. The [Convoy panel](evidence/core207/play/moving.jpg) reports both times and the reason.
- [Watch log](evidence/core207/play/watch.jpg) · One departure at 31:00. After [saving and restoring](evidence/core207/play/restored.jpg) at 31:44 the report, movement and job history matched. The [browser test](evidence/core207/play/report.json) loaded a journal one second before departure and advanced Chromium’s test clock at 1×.
- [Setup and expiry](evidence/core207/patrol/report.json) · New long starts use journal versions 101–104. Older long saves retain their original routes, including after a restart. Timed patrols are unchanged.

## Independent movement

In a matched simulation at 22:58, only the pending collection was removed from a copy of the same convoy. The extra work delayed both departure and arrival by exactly 180 seconds without changing either liner’s position. A separate test compared motion and job history without the player, with the player drifting and with the player moving in two regions.

[Paired samples](evidence/core207/traffic.json) cover seconds 1321 through 7199. Each seed produced the same schedule on all four charts. Distances are cumulative travel after the local assignment deadline, rounded to two decimals.

| Scenario | Previous km | New km | Shuttle departures |
|---|---:|---:|---:|
| 7 | 0.00 | 17.82 | 3 |
| 28 | 0.70 | 18.50 | 3 |
| 10, clear berth | 0.00 | 19.09 | 4 |

The sampled paths passed regional shoreline checks. These three schedules do not prove collision avoidance. A separate simulation found a close pass at roughly 69 m between vessel centres in scenario 7. The first convoy approach can still display At anchor while decelerating. Subsequent shuttle approaches show Braking. Only Puffin operates this service. The world still lacks region-specific timetables, a general port economy and independent group responses beyond these rules.

## Reproduce

Run from the project root with Node and Chromium. The paired benchmark uses the retained original simulation mode.

```sh
npm ci
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/traffic207.mjs
OUT=/tmp/shuttle-play node tools/shuttle207.mjs
OUT=/tmp/shuttle-patrol node tools/patrol204.mjs
```
