# Atlantic escorts · reading the masts

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). The 1987 Transit escorts keep the six animated gun and Phalanx stations from [the US deck pass](ATLANTIC_US.md). The four new radar animations follow patrol time. They have no effect on detection, engagement or damage rules.

Choose Custom → Coastal drill, set Transit to Oliver Hazard Perry or Spruance and select encounter 4 under Advanced. Launch on High. Use Contacts to follow Transit in exterior view. Watch for four seconds, pause, press P and select Beam or Quarter.

![Matched crops from the patrol renderer. The old models are on the left and revised models on the right. Rows one and three show Perry and rows two and four show Spruance.](evidence/atlantic-radar/patrol.webp)

## Reading the photographs

- [Perry in 1979](https://commons.wikimedia.org/wiki/File:USS_Oliver_Hazard_Perry_FFG-7.jpg) shows the curved open reflector on the **short forward** tower. The taller lattice carries a broad yard and stepped pole. The [1994 bow view](https://upload.wikimedia.org/wikipedia/commons/8/8c/USS_OH_Perry_%28FFG-7%29_Luetjens_%28D185%29_1994.jpeg) helps locate the white bridge-top dome. These views bracket the game's date. The exact FFG-7 fit in 1987 remains uncertain.
- [Spruance on 20 November 1986](https://upload.wikimedia.org/wikipedia/commons/2/2c/USS_Spruance_%28DD-963%29_underway_on_20_November_1986_%286416412%29.jpg) supports the existing box launcher. [NH 96851, circa June 1987](https://upload.wikimedia.org/wikipedia/commons/c/c9/USS_Spruance_%28DD-963%29_underway_after_her_Mark_41_VLS_modernization%2C_circa_in_June_1987_%28NH_96851%29.jpg) shows the later VLS fit. We used its clearer view of the dark upper lattice, offset dome, paired foreyards and single broad after yard. Transit retains the earlier deck layout.
- [Hewitt in 1980](https://upload.wikimedia.org/wikipedia/commons/2/2d/USS_Hewitt_%28DD-966%29_underway_at_sea_in_1980.jpg) and [Paul F. Foster in 1982](https://upload.wikimedia.org/wikipedia/commons/f/f6/USS_Paul_F._Foster_%28DD-964%29_underway_at_sea%2C_in_1982.jpg) resolve the most consequential ambiguity. The air search array projects forward of the after tower below the upper yard. The original trial put it on top. Bracing, scanner dimensions and the smaller rotating bars are visual estimates. Rotation rates are chosen for readable motion.

## Review record

Two independent GPT-6.3 Astra critics chose the first revision in all [six masked pairs](evidence/atlantic-radar/blind.webp), right, left, right, left, right, left. Both the crowded bridge and the prominent after scanner needed another pass. A fresh reviewer chose the lowered Spruance array twice in the [second comparison](evidence/atlantic-radar/review.webp), left then right, and tied both Perry views. The last revision added lattice under Spruance's antenna and raised Perry's bridge dome on a braced pedestal. The final matched crops above include these changes. The comparisons measure internal preferences. Human review, distant shimmer and forward gun contrast remain open.

## Verification

[Camera, journal and pose hashes, triangle counts and timings](evidence/atlantic-radar/checks.json). The 38-choice offline build grew by 40,908 bytes over 0a05159a. The other 36 register entries and all existing mount keys and pivots matched. Each escort still uses one hull draw.

| Escort | Parent triangles High / Economy | Revised High / Economy | LOD mask overlap side / top | CPU pose median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Perry | 21,999 / 13,352 | 23,295 / 14,292 | 99.52% / 99.88% | 0.097 / 0.196 ms |
| Spruance | 33,524 / 20,236 | 33,560 / 20,784 | 99.76% / 99.94% | 0.171 / 0.238 ms |

- The packer keeps each rotating array intact even on the smaller index range. In High the hull changes detail at 650 m. Moving parts return to rest at 900 m, on loss or in Economy. The two arrays make one and two complete turns per 12-second loop. A paused pose costs no new upload.
- Blender checked 289 frames per hull for intersections, allowing contact at the bearings and sleeve roots. Across 6,026,517 moving vertex samples the largest GLB to packed position difference was 0.0051 mm or less. The largest normal vector difference was below 0.000308.
- Chromium at 1440 × 900 matched the parent journals, cameras and ship positions. The test hashes the actual local scanner vertices through 0.1 s, 1.1 s, pause, two photo angles, return, reload and 4 s. A save restores the whole patrol second. Economy matches the resting mesh. Node 24.22.3 measured 2,160 updates per hull. These timings exclude rendering and transfers. Chromium used SwiftShader. Native GPU performance remains unverified.
- Production and offline builds passed. All ten focused tests passed. On this branch 1,904 of 1,905 tests passed. The unchanged parent also fails moss-hold.test.js line 78 on “Possible finish 22:33” versus “Estimated finish 06:22:33 UTC”.

## Reproduce

Use Blender 4.3.2 and the project dependencies. Build the parent offline HTML at 0a05159a and run its eastern-patrol script for both escorts with OUT=/tmp/before. In the updated checkout run the following.

~~~sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/tools/us_escorts.py -- /tmp/us
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/us-clearance.py -- /tmp/us
node tools/pack-naval.mjs /tmp/us perry spruance
node tools/check-naval.mjs
node tools/eastern-parity.mjs /tmp/us perry spruance
node --test us-batteries.test.js eastern-batteries.test.js
npm run build
npm run offline
BUILD=dist/Abyss.html BASELINE=/tmp/before/report.json OUT=/tmp/after node tools/eastern-patrol.mjs perry spruance
~~~

For the combined fleet keep the wide index selection in #406 in both the decoder and packer. Carry scanner ranges through the shared packer, deck animation and naval model entry point. The preview scripts in #403 pin earlier versions and need a separate update.
