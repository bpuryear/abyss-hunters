# When does a crew order matter?

**0.150 · [Return comparison and benchmark correction](return150.md)** · Keeping the boat stopped inside the return circle raised active repair wins from 120 to 137 of 146. The earlier restart order confounded the test. Withdrawal now shows both hold budgets and cancellation restores the previous screen.

**0.149 · Damage control** · [Competitive roadmap](brief.md) · [Previous crew study](crew148.md)

The strongest challenge to our roadmap is how easily a routine can erase a decision. In Broken convoy, filing a diversion costs crew time and keeps mission credit possible. With active repairs, **withdrawal never brought home a boat that filing lost** across 146 matched decisions. The earlier survival reversal depended on leaving repairs idle.

## What changed on the boat

The [previous Damage screen](../evidence/core149/old/before.jpg) had immediate repairs. Assigning the crew ahead of time required finding Combat watch. Open **D → Main deck → Next breach** in a single battle to choose Manual, Pumps or Patch. This uses the existing watch order and journal. Manual remains the default. Adding this choice to setup would have left it unclear whether restarting a battle kept that order.

- [Before damage](../evidence/core149/new/before.jpg) and [queued once](../evidence/core149/new/queued.jpg). The crew tries the selected job once. A failed attempt also consumes the order.
- [While working](../evidence/core149/new/working.jpg). Reviewers found the [draft](../evidence/core149/draft.jpg) ambiguous about whether the crew would keep patching. The countdown now describes the current job separately from the next response.
- [Already leaking](../evidence/core149/new/late.jpg). A queued order only applies to future damage. Use Patch Drive in the orders table for the current leak while eligible. Assigning the crew to an immediate patch cancels the pending response.

No changes to damage rules, crew capacity or AI. A single order is a convenience with a cost. It can spend the only patch opportunity on the first incident.

## Matched browser play

Try Broken convoy **218109765**, Auto, North, Extra stores. File at 06:42. With assist off, open D and queue Patch. At 08:18 the patch has 12 seconds left and the next response is manual. Sable [cleared North at 20:47](../evidence/core149/new/returned.jpg). Reloading the same saved decision with no further crew orders [lost Sable at 16:00](../evidence/core149/new/lost.jpg).

Chromium started from a prepared journal immediately after filing. The test selected Pumps, Manual and Patch, resumed at 32× with a controlled clock, inspected work, finished both branches and checked the original save. A separate restore at 08:00 tested the current leak distinction. [Previous standalone](../evidence/core149/old/report.json) · [1280 × 720](../evidence/core149/new/report.json) · [1920 × 1080](../evidence/core149/large/report.json). These are automated interactions. Human discoverability and M2 frame rates remain unmeasured.

## Replay the balance test

Use the 146 diversions from the previous 512 starts, North with Auto and Extra stores. Clone at diversion and file or withdraw under each routine. Request Stores when wet and eligible. Filing spends the available 30 seconds immediately. Keep the same route. Counts below are paired outcomes across 1,168 simulated endings. On every filing win, the corresponding withdrawal returned without credit.

| Crew routine | Filing wins | Both lost | Both timed out | Only withdrawal returned | Orders across both branches |
|---|---:|---:|---:|---:|---:|
| No other intervention | 14 | 131 | 0 | 1 | 431 |
| Queue Patch once at diversion | 56 | 85 | 4 | 1 | 723 |
| Patch manually when safe from breach age 5 s | 61 | 80 | 4 | 1 | 705 |
| Also use 60 s repairs and resume 16 kn | 120 | 0 | 26 | 0 | 1,390 |

Timing accounts for most of the difference. In the 52 decisions before the first breach, queuing raised wins from 4 to 44. In 94 decisions after damage, it raised wins from 10 to just 12. Active repairs won 77 of those 94. Repair time matters too. **13 manual patch wins became timeouts** with the repair routine. The script repairs when no safe patch is available and damage, remaining kits and time permit. This cohort was reused for diagnosis and cannot establish general balance.

## Roadmap revision

Keep the [command continuity milestone](brief.md) open. A crew order now lives beside the problem it addresses. The unresolved design issue is whether the player has a reason to change plans. Next compare alternate routes with the same active crew on unseen starts. Record which ships return, cargo outcomes, time lost and how often either decision uniquely saves the boat. Reject a branch that merely removes credit under every competent routine. Check comprehension separately by asking fresh players to address a leak already in progress and then delegate the next incident without a prompt.

Run from the project root with Chromium installed. [Full paired order logs](../evidence/core149/pairs.json) reproduced byte for byte.

```sh
npm test
npm run build && npm run offline
node tools/standalone.js
node tools/deck149.mjs
WIDTH=1920 HEIGHT=1080 OUT=/tmp/deck149-large node tools/deck149.mjs
node tools/crew149.mjs > /tmp/crew149.json
cmp /tmp/crew149.json docs/evidence/core149/pairs.json
```
