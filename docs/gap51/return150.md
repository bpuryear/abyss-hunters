# What changes the return?

**0.150 · Broken convoy** · [Roadmap](brief.md) · [Original crew test](deck149.md)

Choosing a different passage at departure changed which boats returned. Giving up mission credit after a diversion never saved an additional boat in this sample. Keep withdrawal available as an explicit exit from an assignment, especially after delivery. Stop treating the filing choice as proven strategic depth.

## Correcting the previous benchmark

An independent reviewer found that the automated captain restarted at 16 kn after every repair, even inside the return circle. The game had already released Auto there. The script could therefore send a boat straight out again. This was a benchmark error. We changed no simulation rules.

On the same 146 North diversions, suppressing those restarts raised filing wins from 120 to **137**, leaving nine paired timeouts. All 13 victories with manual patching that were previously lost after adding repairs survived the correction. Our earlier interpretation that repair time explained those losses was wrong. Withdrawal still had zero unique returns. [Corrected summary](../evidence/core150/corrected.json)

## Fresh comparison

The simulator loaded 128 seeds absent from the three 0.147 samples, once per starting route. Both used Auto and Extra stores. No intervention before diversion. Cargo was delivered on the same 93 seeds. All 35 diversions happened at the same second on both routes. Each diversion was cloned into filing and withdrawal with the corrected active crew routine, giving 140 endings. Both decisions produced identical return status and finish time within every route and seed. Only filing could earn mission credit.

| Return with active crew | Seeds |
|---|---:|
| North only | 18 |
| Outer only | 1 |
| Both | 15 |
| Neither | 1 |

North won 33 of 35 and Outer won 16. Seed 158337879 was the sole Outer-only success. Starting route changes travel and subsequent events. These results do not estimate the benefit of switching mid-battle. The two routes share seeds and the 93 deliveries were excluded from return comparisons. No general claim about human strategy follows from 35 decisions. [Fresh runs](../evidence/core150/routes150.json) · [Original restart rule](../evidence/core150/routes150-legacy.json)

## The exit decision on screen

The [Cold Waters exit checklist](cold-waters.md) and [Sea Power contextual views](sea-power.md) suggested a practical test. Could a player see that the current return was already impossible before sacrificing credit?

On Outer seed 3 at 19:10, only 170 seconds remain for a 210-second hold. Compare the [old confirmation](../evidence/core150/old/outer.jpg) with the [new comparison](../evidence/core150/new/outer.jpg). North requires 12 seconds, leaving 158 for travel and interruptions. That is a time budget, never an arrival prediction. The HUD retains the warning through withdrawal. Exact equality still allows the final tick.

On Outer 1278452648, [cancelling previously closed Brief](../evidence/core150/old/cancel.jpg). Keep assignment and Escape now [restore the originating screen](../evidence/core150/new/cancel.jpg) and focus. The [crew notice](../evidence/core150/new/crew.jpg) explains what resumes. We verified cancellation, pausing Stores and filing without advancing the battle clock. The dispatch distinguishes Return from Withdrawal.

Automated Chromium runs used prepared journals and a controlled clock. [1280 × 720](../evidence/core150/new/report.json) · [1920 × 1080](../evidence/core150/large/report.json). No new rival gameplay, blinded human tests or M2 measurements.

## Next decision

Move the next experiment upstream. Give a second independently scheduled civilian group a reason to change destination when port access changes. Check whether schedule changes produce different cargo outcomes on matched seeds, whether players can see why and whether changing their plan matters. Avoid adding another confirmation prompt as a substitute for a different outcome.

## Reproduction

```sh
npm test
npm run build && npm run offline
node tools/standalone.js
node tools/return150.mjs
WIDTH=1920 HEIGHT=1080 OUT=/tmp/large150 node tools/return150.mjs
node tools/crew148.mjs
node tools/withdraw146.mjs
HOLD_INSIDE=1 node tools/crew149.mjs > /tmp/held150.json
node tools/routes150.mjs > /tmp/routes150.json
cmp /tmp/routes150.json docs/evidence/core150/routes150.json
node tools/routes150.mjs --legacy > /tmp/legacy150.json
```
