# Watch reports and civilian decisions

## One interval, two ways to watch

[Issue 22](https://github.com/bpuryear/abyss-hunters/issues/22) supersedes the arcade practice proposal. At 00:03 the [old exterior](evidence/core201/before/live.jpg) showed “Missed” with 33 seconds remaining. The [new exterior](evidence/core201/play/live.jpg) shows the pending state and selected exit. No taps, timing scores, practice link, penalty for looking away, or forced return to 1× for a normal accelerated clock. The crew acknowledges the event once. A separate report records the outcome. A simultaneous crossing report had repeated it in the first build. The final browser test checks the number of occurrences.

The [baseline](evidence/core201/before/report.json) and [candidate](evidence/core201/play/report.json) use the opening inputs from the archived core85 fixture at 1280 × 720. The test compares an exterior view followed by a [paused reload](evidence/core201/play/restored.jpg) with a [muted chart](evidence/core201/play/muted.jpg) that continues without a reload at 00:03. Both reach the [same log](evidence/core201/play/watch.jpg) at 01:07 after acceleration. A separate quick start checks a fresh regional journal. These are automated checks with a controlled clock. No human judgement of waiting time or test on a Mac.

New journals with this feature use the departure version plus 50. Existing journals keep their versions. A fixed pending and completed pair preserves an old credit exactly once. An event already underway in an old save finishes under its previous rules with only previously recorded inputs. A dated transition lets subsequent events use the new rule. Replaying older history can still show old scores. The three inventory entries currently use the same outcome rule. A meaningful distinction between them remains open. The next playtest should combine work in progress with an independent time commitment and a quiet control.

## Returning at 02:40

For the [PR 21 review](https://github.com/bpuryear/abyss-hunters/pull/21), two AI readers saw unlabelled captures in opposite orders for the first pair, then the control. Both read the current waits as East 210 s and West 12 s. Neither expected a swap in the stay case. Both recognized the conditional change for a solo arrival. The [replay check](evidence/core201/returns/report.json) compared the last second before arrival with the actual transfer and log.

| Start | Visible choice at reload | Arrival | Actual change |
| --- | --- | --- | --- |
| [7](evidence/core201/returns/A.jpg) | Left group at 01:59 | 09:19 | East 12 s, West 210 s |
| [5](evidence/core201/returns/B.jpg) | Stayed with Bergen at 02:00 | 11:04 | None |
| [28](evidence/core201/returns/C.jpg) | With convoy, no choice announced | 12:59 | None |

The control panel omits the waits. They remain legible in the lower chart strip. Human comprehension is untested. No change to civilian decisions or early disclosure of preferences.

## Reproduce

Keep the previous release beside the checkout.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.200.0.html node tools/interval201.mjs
node tools/interval201.mjs
node tools/return201.mjs
```
