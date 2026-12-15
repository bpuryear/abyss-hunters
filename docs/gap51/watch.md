# Sealed watch · Can one rule still win?

**A captain can now finish a second kind of Open ocean assignment. The strongest simple rule still won 380 of 384 unseen watch departures.** Only 90 of those departures triggered a switch. Switching won 86 of those 90, compared with 63 wins for staying. The remaining 294 departures were wins either way. Players’ willingness to replay remains unmeasured.

## Play through the change

In Choose patrol, select **Sealed watch → Gale #15**, North passage and Auto. Open the [plan](../evidence/core112/plan.jpg). The dotted circle covers 900 metres. The position at exactly 03:00 matters. Press N to advance to [the 01:00 order](../evidence/core112/orders.jpg). In this departure the watch is recalled. Stay outside the circle at 03:00. Compare [the handover](../evidence/core112/handover.jpg) with [the pilot transfer](../evidence/core112/pilot.jpg).

The port has one pilot for Sable. A separate appointment for Fjord determines whether that pilot changes passages. Fjord arrives alone at 10:43, seventeen seconds before its appointment. North’s hold falls from 210 seconds to 12. A late arrival leaves the original terms in place. A clearance already under way is protected.

The browser run stayed on North and [cleared it at 18:21](../evidence/core112/result.jpg). The [event record](../evidence/core112/play.json) follows the game from the planner through the debrief. An independent reader of an [intermediate result](../evidence/core112/log-fix.jpg) had to infer why 12 seconds counted. The final mission record names Fjord and shows the old and new requirements. We also removed a [clipped line](../evidence/core112/before.jpg) at the top of the Watch Log.

## What changed in the main planner

In [96 consecutive seeds](../evidence/core112/openings.json), 64 kept the original battle and 32 began a watch patrol. Every third numbered Open ocean encounter now links the existing sealed assignment to the moving convoy. Pick another number to change assignment. The direct #1987 button remains the fixed battle.

At 01:00 the player gets one of two instructions. Relief requires Sable inside the ring at 03:00. Recall requires it outside. The old dispatch formula matched the pilot allocation across every seed below 65,536. A separate repeatable draw now permits all four combinations. The first 96 watch departures gave 21 recalls and 27 reliefs with North staffed, and 24 each with Outer staffed. This is evidence against the original giveaway. It does not establish perfect independence.

## End-to-end comparison

Each policy starts toward the staffed passage at 16 kn with Auto helm, stops at 01:00 if relief is required and resumes at 03:00. Each branch runs until the game declares victory or loss. With no matching event the boat stays on course. The counts include quiet trips.

| Watch departures | Stay | Switch when the pilot moves | Switch when Fjord leaves |
|---|---:|---:|---:|
| [First design, automatic transfer](../evidence/core112/always.json) | 91 / 96 | 83 / 96 | 96 / 96 |
| [Appointment enforced, same departures](../evidence/core112/actual.json) | 93 / 96 | 87 / 96 | 93 / 96 |
| [Appointment enforced, fresh departures](../evidence/core112/holdout.json) | 357 / 384 | 359 / 384 | 380 / 384 |

Among 81 actual transfers in the last group, only staying worked in 20 cases and only switching at transfer worked in 22. Both worked in 34, neither in five. Acting at separation saved all five of those failures. A comparison limited to two policies would hide how often the third one wins.

These are automated navigation patrols. They use the watch rules and do not exercise the standard battle or crew response to damage. The automated advantage of switching at separation deserves an adversarial playtest with meaningful costs for abandoning a commitment. Keep a separate score for standard-battle variety and complete returns. Watch victories cannot count toward that score.

## Reproduction

Run `node tools/open109.mjs ocean112`, `node tools/patrol112.mjs` and `node tools/patrol112.mjs 97 384`. After the offline build, run `node tools/play112.mjs`. The first design is an archived development result. Version 15 journals preserve the assignment, pilot schedule and dispatch when retrying. Earlier versions keep the original opening.
