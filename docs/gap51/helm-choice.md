# The choice missing from Compare routes

In [the original comparison](../evidence/core123/old/compare.jpg), both available choices look hopeless. One misses North entirely and the other reaches Outer too late. But Sable can still get home. Engaging Auto on the current passage changes course and speed without switching passages.

## Why it matters

The [Cold Waters study](cold-waters.md) describes delegating movement while continuing to command one boat. The [Sea Power preview](sea-power.md) shows contextual orders and an overview on the same screen. The useful question for Abyss is whether a captain can choose a different order while reading about another ship. Requiring the player to close the comparison and hunt for a helm control interrupts that decision.

The [revised panel](../evidence/core123/choice/compare.jpg) shows a same-passage Auto order for a manual Sealed return outside the circle. It uses the actual helm order on a copy. It preserves faster speed settings and flags a speed cap or waypoint removal. The traffic interval reads “Blocked” and Sable’s direction uses an arrow. No change to movement or scoring.

At 05:32 in #63, compare the posted hold with the potential transfer. [Auto to North](../evidence/core123/choice/auto.jpg) estimates completion at 20:56. If Fjord arrives alone by 11:00, the required hold becomes 210 seconds and the same forecast would fail. [This time Sable cleared North](../evidence/core123/choice/result.jpg). The forecast assumes current conditions.

## Can one order solve the game?

We ran two separate experiments. The first tests the interface on previously seen departures. The second tests whether reacting to public changes makes a measurable difference across another set of departures.

**1. Missing option.** Of the first 96 departures, 32 were Sealed watches. Without inputs, 19 reached the manual return at 05:32. We copied each state three ways and let the patrol finish without further orders.

| Sample | Keep manual | Switch passage | Auto on current passage |
|---|---:|---:|---:|
| 19 eligible starts | 0 | 7 | 17 |
| 12 where both original choices projected failure | 0 | 1 | 12 |

In #12 and #33, only switching succeeded. In #27, a change at 10:11 shortened Outer’s hold from 210 seconds to 12. The initially unworkable diversion cleared at 21:22. [All branches and exclusions](../evidence/core123/omitted.json).

**2. Return policy.** We began 96 other watches sailing toward the initially staffed lane. On relief we stopped at 01:00. On recall we continued. After completing the assignment at 03:00, we tried each policy from the same state at 16 knots. [All 96 paired trials](../evidence/core123/north.json).

| Policy | Cleared | Lost |
|---|---:|---:|
| Always North | 82 | 14 |
| Always Outer | 79 | 17 |
| Stay with the initial lane | 86 | 10 |
| Switch on every pilot transfer | 91 | 5 |
| On transfer, switch only if current hold is impossible and the other has a projected finish | 94 | 2 |

Both fixed routes succeeded in 65 cases. Only North succeeded in 17 and only Outer in 14. Following all 25 transfers saved eight and lost three compared with staying. The final rule switched just eight times. We designed that rule after seeing the first results. Both remaining losses, #300123219 and #300123249, followed a 10:43 transfer. They earned 94 and 144 of 210 seconds respectively.

**3. Holdout.** We fixed the rule and changed the starting seed to 412345002. [The second 96 trials](../evidence/core123/holdout.json) gave 77 wins to North, 84 to Outer, 90 to staying and 92 to following every transfer. The conditional rule switched only six times and cleared **96 of 96**. The initial approach and relief response were scripted in both sets. These results measure a narrow route problem. They cannot establish how easily new players discover the rule or how the rest of the game plays. Reproduce with `node tools/north123.mjs --holdout`.

## What to change next

Stop adding route choices for now. A captain can win almost every sampled return by checking the panel once at a public event. That leaves too little reason to pay attention in between.

1. **Test an earlier decision.** Replay the two failures at convoy separation, before the pilot changes. Compare leaving early, waiting for confirmation and staying. Preserve cases where leaving early loses. Use only reports available at the time. A player should be able to explain the risk before committing.
2. **Give a damaged captain a meaningful way out.** The [debrief study](after.md) found three boats saved across five losses. Try handing an unfinished watch to shore. Track the missed duty, boat survival and delay to relief separately. Reject the design if early departure always pays or only changes the loss text.
3. **Test this with people.** Use matched departures and reverse the order between players. Record unaided decisions, incorrect orders, waiting time and voluntary replays. Compare the command task in the reference games when playable copies and independent reviewers are available. Keep visual quality, Mac performance and comprehension as separate gates.

## Reproduce and audit

Run `node tools/omitted123.mjs` and `node tools/north123.mjs` for the two datasets. Run `OUT=/tmp/choice123 node tools/choice123.mjs` after the offline build. For the earlier screen, set BASELINE=1 and BUILD to the 0.122 file with a separate OUT directory.

The [first revision](../evidence/core123/first/compare.jpg) put Switch to Outer under the pointer that opened the panel. Its reader found the successful choice but wondered whether “Posted” meant Auto was already active. The revised label says “If ordered”. The right footer action keeps the existing course. Compare [baseline](../evidence/core123/old/live.json) and [replay](../evidence/core123/choice/live.json). This is a 1280 × 720 Chromium check with internal readers. It establishes neither human preference nor a competitive win.
