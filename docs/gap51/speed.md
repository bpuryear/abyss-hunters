# Why the faster order can arrive later

In Sealed watch 652733259, select Outer and Auto at 16 kn. Stop on relief at 01:00. At 03:00 press W. On the selected passage, leaving immediately at 16 kn projects a finish at 17:42. Ordering 24 kn projects 20:08. The fictional drive limits the boat to 8 kn for a minute each time it overheats. The longer order spends more time cooling.

[0.140 at 03:00](../evidence/core140/new/review.jpg) · [New comparison](../evidence/core141/new/review.jpg) · [1920 × 1080](../evidence/core141/large/review.jpg) · [Debrief](../evidence/core141/new/end.jpg)

The comparison is a read-only table. A speed selector risked implying a helm change, so the six orders appear together. The highlighted row is the 16 kn reference. Each estimate uses a direct Auto course set at departure, clear water, the current posted holds and no new damage. The pilot column waits until 05:15 before changing course. Red times finish after the deadline. Late means the boat never entered during the forecast. The table leaves the speed, route and saved orders alone.

The debrief reconstructs the earlier 16 kn estimates for the final passage from the 03:00 review frame. The player can compare them to the actual return. This is a reference forecast even when the actual helm order differed. The two forecasts cannot establish how much time boarding saved. Traffic, the port schedule and later orders can all change the result.

## A timing defect

An independent check found the earlier projection turned Sable toward the proposed passage during boarding. Thirteen of 116 pilot estimates at 16 kn were a second early. On watch 2956640937 after a North start, the projected finish via Outer was 20:38. Turning after boarding gives 20:39. The preview now advances only the existing helm during boarding, then sets course and speed on a copy.

The [independent entry check](../evidence/core141/entry.json) compares first physical entry, including no entry, against 1,392 simulations. Zero mismatches across the six orders, two departures and both lanes in the 58 eligible relief watches from the previous sample. This does not check every possible finish, speed change, damage state or traffic interruption.

## Does the choice survive a speed change?

The [speed sweep](../evidence/core141/speed.json) uses one order per return. The first two result columns choose the earlier estimated finish independently for each departure, taking North on ties. The final four columns give each departure the benefit of hindsight on the lane. Every run above 16 kn triggered at least one cooldown.

| Order | Leave wins | Board wins | Both | Leave only | Board only | Neither |
|---|---:|---:|---:|---:|---:|---:|
| 14 kn | 35 | 22 | 22 | 21 | 0 | 15 |
| 16 kn | 50 | 51 | 51 | 7 | 0 | 0 |
| 18 kn | 40 | 35 | 34 | 13 | 1 | 10 |
| 20 kn | 35 | 24 | 24 | 19 | 0 | 15 |
| 24 kn | 33 | 20 | 19 | 19 | 1 | 19 |
| 28 kn | 40 | 26 | 26 | 21 | 0 | 11 |

At 16 kn an omniscient player could always leave immediately. The earlier-estimate policy won 50 of 58 that way, or 51 after boarding. Across all speeds only two speed and departure combinations needed the pilot even with perfect lane selection. The pilot primarily protects players from a later change of schedule. The earlier sample remains useful for regression checks, but these results reuse its departures. Test changing speed during the trip and player decisions on new departures before tuning the drive.

## Interface review and reproduction

Two independent internal readers favored the quicker Outer estimate or recognized the North finish in the record. One had to infer how to leave. The other saw wrapped times in the offer and debrief. We widened the table, kept the time and speed together, explained the condition for moving a hold and clarified the Back action. Human comprehension remains untested.

Run `node tools/speed141.mjs` and `node tools/entry141.mjs` to repeat the samples. The 232 fixed-lane results at 16 kn were checked against the 0.140 archive. Run `npm test`, `npm run build`, `npm run offline`, then `FINISH=1 node tools/pilot140.mjs` for the [1280 run](../evidence/core141/new/report.json). Set WIDTH=1920 and HEIGHT=1080 for the [larger check](../evidence/core141/large/report.json), which stops after the route comparison. Both browser runs started from a synthetic save.
