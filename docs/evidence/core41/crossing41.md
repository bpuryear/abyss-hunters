# 0.41 · Passage timing and traffic

From the project root, run these checks with Node.

```sh
SEEDS=256 node tools/sweep41.mjs
CONVOY_SEEDS=256 node --test convoy.test.js
```

**Opposing traffic.** Tern chooses one passage following a public event. Its choice uses its own position, journey time and the published Transit schedule. A revised northern starting area allowed both choices from either side of the chart. In the earlier layout, all 128 eastern starts chose North and all 128 western starts chose Outer.

| Approach | North passage | Outer reach | Released by 22:00 |
|---|---:|---:|---:|
| East | 64 | 64 | 64 of 128 |
| West | 4 | 124 | 100 of 128 |

The western approach remains highly predictable. Of 164 releases, 150 left at least 12 consecutive clear seconds for a potential hold. Fourteen came too late. Another 92 crossings remained occupied when the clock ran out, including all 64 eastern North runs. A clear interval measures opportunity only. The script does not require Sable to reach the passage or win.

**Civilian traffic.** Transit follows a fixed timetable. Separately, three civilian ships follow curved lanes, slow for a seeded engine problem and regroup. The convoy tests also introduce artificial obstructions. Earlier failures included sailing through a late obstruction and two ships waiting indefinitely. Both cases passed after the fixes. These tests do not establish general collision avoidance.

**Scope.** The sweep used seeds 1–256, one opening sequence and ordinary game orders. It used a crew patch and pumps to observe the full 1,320 seconds. All 256 integer-clock checkpoints matched at restoration and at timeout. Across 22,893 post-release ticks, no re-entry or timetable discrepancy appeared. Minimum Tern–Transit clearance was 368.48 m before release and 1,281.37 m afterward, measured between discs with radius equal to half each hull length. The convoy metric uses civilian centers and subtracts only Tern’s radius. Other event times, full hull geometry, frame interpolation, human decisions and older-build save compatibility remain outside this check.
