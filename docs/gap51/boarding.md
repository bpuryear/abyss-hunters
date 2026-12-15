# What is a pilot worth?

Try **Scenario setup → Open ocean → Sealed watch**. Enter **652733259**, select Outer and use Auto at 16 kn. At 01:00 confirm relief and stop engines. Stay stopped inside the station through 03:00. Press **W** when the game pauses. The offer expires when the clock advances. A recall has no offer.

[Old chart](../evidence/core140/old/before.jpg) · [New chart](../evidence/core140/new/before.jpg) · [Station orders](../evidence/core140/new/review.jpg) · [Large desktop](../evidence/core140/large/review.jpg)

The station assignment is already complete. Sail immediately and the port can still move the short hold. Or board a pilot, resume time and stay stopped until 05:15. A speed order that moves Sable cancels boarding. Both passages then follow the port schedule again. Completing boarding gives either passage a 12-second hold. Traffic can still reset it. The same 22-minute deadline applies.

At [05:15](../evidence/core140/new/after.jpg), press Q and [switch to North](../evidence/core140/new/routes.jpg). The [mission record](../evidence/core140/new/end.jpg) shows North clear at 21:48, exactly the direct estimate. The table assumes clear passages, Auto at 16 kn and the posted pilot allocation. A late forecast for leaving now can still improve if the port moves the short hold. The table does not predict that change.

## Two decisions on previously unused departures

Both start on North. Follow the same 01:00 stop and 03:00 check. In each branch pick the earlier estimated finish, keeping North in a tie.

- **2956640937**. Leaving now favors North. The pilot moves at 10:11 and Sable expires with 186 of 210 seconds. Waiting for a pilot and taking Outer finishes at 20:39.
- **2374223166**. North clears at 20:40 if Sable leaves immediately. Both pilot estimates are late and waiting loses.

These are examples from the [new sample](../evidence/core140/check.json) selected after running it. They establish different outcomes for the stated policy. A captain who already knows the future could leave immediately and find a winning lane in every case in this sample.

## Rejected versions and checks

The [45-second version](../evidence/core140/short.json) won all 63 eligible departures on the originally short lane with a pilot. At 90 seconds, [15 gains and six losses](../evidence/core140/ninety/paired.json) on that lane looked promising. Choosing the earlier estimate instead won every eligible watch with a pilot, including [another 70](../evidence/core140/ninety/fresh.json). We increased the cost to 135 seconds and reserved a third draw for checking the revised rule.

Each row draws 128 Sealed watches and excludes recalls. Run at 16 kn to the initially short passage, stop at 01:00, then clone after the 03:00 check. Choose the earlier forecast in the appropriate column, North on ties. Never revise course after leaving. A gain means only boarding won. A loss means only leaving won.

| Sample | Relief | Leave wins | Board wins | Gains | Losses | Board if a lane fits |
|---|---:|---:|---:|---:|---:|---:|
| [Development A](../evidence/core140/paired.json) | 63 | 47 | 53 | 14 | 8 | 61 |
| [Development B](../evidence/core140/fresh.json) | 70 | 62 | 65 | 7 | 4 | 69 |
| [Check](../evidence/core140/check.json) | 58 | 50 | 51 | 6 | 5 | 56 |

The last column is an exploratory rule evaluated after seeing the samples. Board if either estimate with the pilot fits, otherwise leave immediately. It still wins 56 of 58 checks. The comparison misses the proposed eight reversals in each direction and eight extra wins over the better fixed choice. The gains also depend on policy. Reconsidering the original route at a port transfer won 54 of 58 without boarding. The next test should challenge these simple rules with other helm speeds and unfamiliar players. This experiment covers one Sealed relief decision. It does not establish depth across Standard battles or an independent campaign obligation.

## What the comparisons taught us

The [Cold Waters study](cold-waters.md) motivated keeping assignment credit, the pilot and safe return distinct. The [Sea Power study](sea-power.md) motivated showing another ship’s schedule alongside both choices. These are original game rules. The comparisons used the supplied sources and project studies.

Internal readers of the [90-second draft](../evidence/core140/ninety/new/review.jpg) found the departure action ambiguous. Back now leaves Sable stopped. The pilot panel gives a time for late finishes when entry is in range. One reader of the 135-second offer and ending matched the forecast to the result but missed the previous estimate in the debrief. The final log records request and boarding separately. The earlier estimate remains visible only at decision time.

## Repeat

Run `node tools/paired140.mjs`, then repeat with `--fresh` and `--check` for the three rows. Earlier timings are retained as development evidence. Run `npm test`, `npm run build`, `npm run offline`, then `FINISH=1 node tools/pilot140.mjs`. The [browser run](../evidence/core140/new/report.json) restores a synthetic 03:00 save, chooses the pilot, advances time and completes the passage. The [large desktop check](../evidence/core140/large/report.json) ends at route comparison. No human preference, reference-game parity or target Mac performance result is implied.
