# Atlantic escorts · 1987

Choose New patrol → Custom → Coastal drill. Select Oliver Hazard Perry or Spruance as the Transit vessel. Use encounter 4 under Advanced. Launch and follow Transit through Stations → Contacts. Watch the first four seconds on High. Press P and choose Beam to compare the silhouette.

[Oliver Hazard Perry](evidence/atlantic-us/perry.webp) and [Spruance](evidence/atlantic-us/spruance.webp) each show the parent build above the final patrol. These optional ships stay in the Transit role. The six mounts train and elevate independently on a 12-second inspection cycle. Loss, distance and Economy stow the mounts. The launchers are fixed. The gameplay team retains targeting, fire control and encounter rules.

![Rig viewer, from top to bottom. Perry Mk 75, Spruance Mk 45 and early Phalanx, each with a muzzle detail.](evidence/atlantic-us/mounts.webp)

## Photo interpretation

These are original class models. Hull numbers 7 and 963 remain for continuity. Sister ships, later detail views and estimated dimensions limit the accuracy of the individual 1987 fits.

- **Perry** · [Nicholas](https://upload.wikimedia.org/wikipedia/commons/3/35/USS_Nicholas%28FFG-47%29%3B074702.jpg), [Stark](https://upload.wikimedia.org/wikipedia/commons/6/67/USS_Stark_%28FFG-31%29.jpg) and [Samuel B. Roberts in 1988](https://upload.wikimedia.org/wikipedia/commons/0/0c/MightyServantRoberts19882turned.jpg) informed the low exhaust, staggered latticework, single-arm bow launcher and centerline roof mounts. The [Mk 75 profile](https://www.navweaps.com/Weapons/WNUS_3-62_mk75_sketch.jpg), [Curts rear](https://www.navweaps.com/Weapons/WNUS_3-62_mk75_Curts_rear_pic.jpg) and [muzzle](https://www.navweaps.com/Weapons/WNUS_3-62_mk75_Curts_flash_pic.jpg) guided the dome, bearing, round hatch and perforated tip.
- **Spruance** · [Deyo in the Atlantic on 14 January 1987](https://upload.wikimedia.org/wikipedia/commons/5/5a/USS_Iowa_%28BB-61%29%2C_USS_Comte_de_Grasse_%28DD-974%29_and_USS_Deyo_%28DD-989%29_underway_in_the_Atlantic_Ocean_on_14_January_1987_%286423483%29.jpg), [bow view](https://upload.wikimedia.org/wikipedia/commons/0/0a/USS_Deyo_%28DD-989%29.jpg), [Ingersoll](https://upload.wikimedia.org/wikipedia/commons/a/ad/USS_Ingersoll_DD-990.jpg) and [Fife](https://upload.wikimedia.org/wikipedia/commons/e/ea/USS_Fife%3B0599115.jpg) informed the diagonal Phalanx stations, short uptakes, foredeck ASROC boxes and stern Sea Sparrow cluster. The [Mk 45 profile](https://www.navweaps.com/Weapons/WNUS_5-54_mk45_sketch.jpg) and [installation](https://www.navweaps.com/Weapons/WNUS_5-54_mk45_Installation_pic.jpg) guided the rounded shield, service plates and dark sleeve.
- **Both** · [King](https://www.navweaps.com/Weapons/WNUS_Phalanx_King_pic.jpg) and the [Phalanx variants](https://www.navweaps.com/Weapons/WNUS_Phalanx_Evolution_pic.jpg) informed the early white radome, visible braces, offset feed detail and six barrel openings. Perry carries one aft. Spruance carries one to starboard by the bridge and one to port between the after mast and uptake.

## What changed under review

Close inspection led to a flatter Mk 75 crown, a deeper mounting ring, smaller Mk 45 cover hardware and a corrected hatch surface where the shield protruded. Angled braces break up the Phalanx cabinets. The close-ups use the standalone rig viewer. All comparisons below use the patrol renderer.

Two independent GPT-6.3 Astra reviewers saw [six masked pairs](evidence/atlantic-us/blind.webp) at matched clock, sea and camera. Each ship appears in beam, quarter and underway views, Perry first. The first refit is on the right in rows 1, 3 and 6. The history reviewer chose it in six of six, the gameplay reviewer in five. Spruance underway lost on gun visibility. The history review also caught the after mast on the wrong side of the stack.

A second revision moved that mast forward of the stack, lowered both trunks, differentiated the two mastheads and added the stern launcher. A slightly heavier and brighter Mk 45 tube still lost on readability. In [three masked underway views](evidence/atlantic-us/running.webp), two fresh Astra reviewers chose the original forward gun at the bottom over both the final model at the top and intermediate model in the middle. The history reviewer preferred the revised silhouette in all three angles. This comparison measures internal preferences only. Further work should test contrast against rails and horizon, sparse midships equipment and Perry’s flat boat recess. Human review remains open.

## Cost and verification

[Measurements, camera coordinates, local pose hashes and journals](evidence/atlantic-us/checks.json). Parent 1a5e9f3b from #394. Offline HTML grew 293,335 bytes. The other 36 packed entries are unchanged, including both Soviet ships regenerated through the shared exporter.

| Ship | Parent High / Economy triangles | Final High / Economy | Side / top LOD overlap at 2.4 px/m | Pose median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Perry | 14,716 / 9,236 | 21,999 / 13,352 | 99.53 / 99.88% | 0.056 / 0.122 ms |
| Spruance | 19,572 / 12,596 | 33,524 / 20,236 | 99.77 / 99.94% | 0.152 / 0.219 ms |

- Both 1440 × 900 Chromium patrols used one draw per ship in High and Economy. Journal hashes, camera and ship positions matched the parent through photo mode, return, Home and reload. Each AA housing and barrel group changed pose in local space by 00:04.
- Blender sampled 289 frames per ship, allowing contact at each assembly’s own bearing or sleeve root. Across 5,109,231 moving vertex samples, the maximum position discrepancy between animated GLB and packed model was 0.00411 mm. The largest normal vector difference was 0.000308 including recentering and under 0.000027 relative to packed rest normals.
- Node 24.22.3 measured 2,160 pose updates including dwells after 720 warm-up steps. This excludes GPU transfers and draws. Chromium used SwiftShader. Native GPU timings remain open.
- Six focused tests passed. The full suite passed 1,900 of 1,901. The existing Moss test at moss-hold.test.js line 78 expects “Possible finish 22:33” where the UI displays “Estimated finish 06:22:33 UTC”. The same failure reproduced on unchanged scripts at 790ee3f2.

## Reproduce

Use Blender 4.3.2 and the project dependencies. Save the offline HTML from 1a5e9f3b as /tmp/base.html. Set CHROME if Chromium is outside /usr/bin. The exporter writes separate animated rigs and single meshes with vertex groups for packing.

```sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/tools/us_escorts.py -- /tmp/us
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/us-clearance.py -- /tmp/us
node tools/pack-naval.mjs /tmp/us perry spruance
node tools/check-naval.mjs
node tools/eastern-parity.mjs /tmp/us perry spruance
node --test us-batteries.test.js eastern-batteries.test.js
npm run build
npm run offline
BUILD=/tmp/base.html OUT=/tmp/base node tools/eastern-patrol.mjs perry spruance
BUILD=dist/Abyss.html BASELINE=/tmp/base/report.json OUT=/tmp/after node tools/eastern-patrol.mjs perry spruance
```
