# Integration check · #84

Integrated #44, #46, #48, #51, #53, #55, #56, #58, #59, #62, #66, #69 and #76 at 574d0c8. Kept current lighting and the camera crossing logic together, plus both clearance and visibility checks. The independent integration review passed 27 focused tests. All 1,237 tests, build and offline export passed.

[Chart](evidence/integration84/chart.json) · Puffin selection at 1152 and 1440. [Exterior](evidence/integration84/exterior.json) · Six camera views. These are smoke tests. The source PRs carry individual model evidence. This pass did not independently rate every asset or measure M2 performance.

[Original failure](evidence/integration84/follow.json) · The drag no longer lifted the follow camera through the surface. Free orbit restored the crossing but the new swell shifted its timing. Run `node tools/waterline.mjs` and repeat with `ECO=1`. The revised free camera samples both sides of the crossing and reimmersion. All 18 samples each in [Full](evidence/integration84/full.json) and [Economy](evidence/integration84/economy.json) had zero tan pixels in the test strip. Historical camera paths remain available but were not rerun. The Economy edge still looks slightly jagged. Camera shake crossing the surface between lighting and final pose remains untested.
