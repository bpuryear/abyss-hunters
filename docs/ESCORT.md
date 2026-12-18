# The Escort · independent passage

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · first clock comparison against d9193fff. Intercept Kelda previously put Tern more than 30 km away on a separate heading. The [old journal test](../escort-passage.test.js) freezes those courses at 02:00. New wartime departures put Tern on a parallel track beside Kelda. The group turns and slows to anchor at a fictional destination. A hit can interrupt that commitment, including a recall caused by a hit on Petrel. Existing crossing logic then controls Tern. No new hull, weapon, hostility or credit rule.

## Can the captain see the arrival?

[Under way](evidence/escort-clock/observer-before.jpg) · [At anchor](evidence/escort-clock/observer-after.jpg) · [Chart](evidence/escort-clock/chart-after.jpg) · [Watch](evidence/escort-clock/chart-watch.jpg)

Reid, 18 June 1984, seed 7. Order zero speed, take four Sonar reports at elapsed 07:00, 07:12, 07:24 and 07:36 and select Tern at 08:00. [Before](evidence/escort-clock/before.json) and [after](evidence/escort-clock/after.json) bracket 06:08:25 UTC. Only live reports contribute names to the arrival. With one current sighting only Kelda is announced. With neither, no announcement. Future waypoints are absent from the watch projection.

Run `npm run offline` then `node tools/escort-clock.mjs`. The [Chromium replay](evidence/escort-clock/report.json) loads the prior second, advances in a muted 1440×900 120% observer view and independently on the muted 1920×1080 100% chart. Both runs recorded one Watch entry, saved the same bytes as uninterrupted simulation and restored at 08:25. The browser exercise covers the arrival second. The full passage runs in simulation.

## Independent clock

Run `node --test escort-passage.test.js war-*.test.js crossing.test.js watch-view.test.js shuttle207.test.js`. For 600 seconds per case, compare every member's position, heading, speed and loss on every tick against a world containing just surface traffic, groups and timetables. The second group is the existing civilian Fjord, Bergen and Puffin convoy. Another hostile formation remains unproven.

| Departure | Seed | Elapsed arrival | Fire | Tonnes |
| --- | --- | --- | --- | --- |
| Intercept Kelda, 18 June | 7 | 08:25 | None | 0 |
| Free patrol, 18 June | 8 | 09:34 | None | 0 |
| Intercept Kelda, 19 June | 10 | 09:27 | None | 0 |

Two regressions surfaced during development. A Petrel hit could advance Tern with both groups on the following tick. The new test compares that step with the crossing alone. The status line also continued to say Under way while stopped. The replay checks both labels. Journal 106 records the new passage even if Kelda was previously sunk and the station is vacant. Versions 103 and 105 retain their movements. The mixed-day fixture checks 103 followed by 106.

The campaign calendar uses 1984. The Norwegian Sea model library uses the 1987 regional set. Independent inspection of seeds 7 and 8 found the existing [Boris Chilikin](ATLANTIC_PAIR.md) and [Krivak I](KRIVAK.md) meshes on C05 and C06. Tern remains outside the listed targets. The class artwork spans refits and exact 1984 fittings remain unverified.

This is a short scheduled passage. It has no weather-dependent speed, persistent multi-day fleet roster or report submission yet. Keep the next-departure comparison, response and recovery, second hostile group, acceleration, clips, aviation, animation audit, live human trials and M2 performance open.
