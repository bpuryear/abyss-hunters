# Can a delayed convoy change which passage is faster?

**Yes, in 17 of 256 paired navigation forecasts.** Moving a civilian lane to cross Outer made its timing relevant. No branch missed the deadline, so this experiment establishes a time tradeoff only.

[Raw paired results](paired.json) · [Reproduction script](../../../tools/passage-lab58.mjs) · [Baseline](../core57/contrast.json)

| Seeds | Outer slowed by a delay | Strict reversal | Tied after delay | Maximum extra time |
|---|---:|---:|---:|---:|
| 0–127 | 59 | 8 | 1 | 122 s |
| 128–255 | 54 | 9 | 0 | 120 s |

For seed 1 the projected completion time for Outer went from 15:23 to 17:17. North took 17:06 in both cases. When Bergen fell behind, it reached the passage as the player needed it.

## What was measured

Run `node tools/passage-lab58.mjs` in the repository root. The two runs used for verification produced byte-identical JSON. Each seed uses the opening guided forecast for North and Outer. North retains the public transit window. Outer has no scheduled closure in this model. Translate all civilian positions by the same vector so the point (−10800, 1950) in the original scene coincides with the centre of Outer. Compare normal engine trouble with an uninterrupted trip. Count each second when a ship centre lies inside the passage as occupied. Require twelve consecutive clear seconds starting at first projected entry, resetting the count on interruption.

## Limits and next gate

This assumes the boat can remain in the circle after entry. The group follows its own movement rules in isolation. The probe omits external traffic response, route revision costs, newly encountered terrain, crew incidents and the preceding mission objective. It uses complete trajectories for retrospective scoring. These outcomes cannot be shown to the player as advance knowledge. No change to the playable build.

Before adopting the geometry, check clearance in the actual scene and compare two fixed choices with a policy using public reports at the same decision time. Test whether the controller can actually maintain the hold. Report completion, crew cost and extra waiting separately. With both options finishing so often, the key question is whether the information saves enough time to justify a change of plan.
