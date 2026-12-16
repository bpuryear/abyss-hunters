# Stopped engines in moving water

Related to [#2](https://github.com/bpuryear/abyss-hunters/issues/2), [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#6](https://github.com/bpuryear/abyss-hunters/issues/6).

On 658ce21 the chart said Drifting during bottom contact. A permanent second speed display would consume scarce space while under way. The corner helm now adds drift speed only when propulsion speed reaches zero and the boat is still moving. The chart prioritizes actual grounding and hazards due before arrival or braking. Orders stay unchanged.

Run `npm run build && npm run offline`, then `node tools/drift-status.mjs` and `node tools/bridge-drift.mjs`. Repeat with BEFORE=1 and BUILD pointing to the earlier offline file. Use separate OUT directories. [Reports and 1152 × 720 comparisons](evidence/drift-status/) cover restored states in Chromium. Larger viewport images can be regenerated.

- At 00:18 the chart now warns of grounding 46 seconds ahead. At 01:04 it agrees with the grounded helm at both tested sizes. The replay test also checks that an ascent order leaves the warning intact until the next tick clears bottom.
- At both bridge sizes the speed row skips drift while slowing through 4 kn, shows 0.9 kn drift at zero propulsion speed, and fits 1.3 kn beside a 30-second repair in another patrol.
- Independent review found no clipping at 1152 × 720. Direction still requires the full chart. Its unrelated Drift count may confuse players. These are internal checks. Newcomer comprehension and M2 performance remain untested.
