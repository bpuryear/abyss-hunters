# Ugra · Project 1886 · 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). This refit follows [#407](https://github.com/bpuryear/abyss-hunters/pull/407) at `30721fad`. It replaces one existing Transit choice. The scheduled campaign fleet stays unchanged.

Choose New patrol → Custom → Coastal drill → Transit vessel → Ugra. Set encounter 4 under Advanced. Launch on High, use Contacts to follow Transit and watch the mast and four gun stations. Pause after four seconds and use P for Broadside and Quarter. Escape returns to observation. Home returns to Sable.

[12-second rig inspection](evidence/ugra/rig.mp4) · [Station views](evidence/ugra/inspection.webp) · [Previous patrol](evidence/ugra/parent.json) · [Refit patrol](evidence/ugra/patrol.json) · [Blender and packing checks](evidence/ugra/audit.json)

![Parent above and refit below. Broadside, Quarter and Economy in the same patrol at one second.](evidence/ugra/patrol.webp)

## Reading the sources

The old model was 188.6 × 24.8 m with cargo posts and continuous accommodation. The [Project 1886 register](https://russianships.info/eng/support/project_1886.htm) lists 144.8 × 18.1 m and a draught of 5.96 m for the base class. The complete art extends to about 19 m across the landing deck nets. The [US Navy photograph of 941](https://commons.wikimedia.org/wiki/File:Ugra-class.jpg) and [class profile](https://russianships.info/pics/1886.gif) show a deep raked bow, stepped forward weapons, high open foremast, broad sloped funnel cap, short after mast, aft gallery and raised landing platform. The earlier reference marked 877 matches [Project 310](https://russianships.info/eng/support/project_310.htm) more closely. Its tall after tower would misidentify this class.

The number 914 comes from the 1987 listing for Northern Fleet PB-20, renamed Tobol. This is a class interpretation. The 941 photo predates the scenario. The exact arrangement aboard Tobol after its command conversion, including satellite equipment, missile fittings and paint, remains unverified. The two aft mounts are placed abreast by inference from the profile and oblique photograph. [Mount photographs](https://www.navweaps.com/Weapons/WNRussian_57mm-75_AK-725.php) informed the wavy shield seams, paired barrels, dark bores and cooling lines. Motion is illustrative.

## Criticism and revision

![First pass above, second below. Bow and stern under the same Blender lighting.](evidence/ugra/refinement.webp)

An internal reader compared unlabeled parent and first-pass patrol grids against the class references. They preferred the new mast and stepped deck, but called out the shallow bow and slab stern. A second reviewer flagged the empty bridge faces and suspended derrick fittings. The second pass added flared anchor pockets, round ports, a recessed working gallery, bridge overhangs, davit falls, cradles, ladders and aerials. The clearance test caught a fixed aerial crossing the rotating reflector. Shortening it restored clearance.

The second review found that ship identity survives Economy through the mast, funnel and bridge. The number and anchor become hard to read. Contact shadows beneath the boat cradles and helipad weaken in the patrol light. Plate seams are conspicuously regular. We pulled the comparison cameras back to include both ends. The [Cold Waters reference study](COLD_VISUALS.md) and the manual's page 5 image support a composition and lighting comparison only. No external quality ranking was established.

## Integration

* The key stays `transit-ugra`. The game uses the corrected length for the chart, exterior orbit and displayed dimensions. The previous length formula would shorten the closure from 91 to 83 seconds, altering movement on replay. The record specifies the original 91 seconds through `crossingSeconds`. Other crossings use the existing formula.
* The packed hull uses one draw. Four twin AK-725 stations are ordered bow, raised forward, port aft and starboard aft. The bearing and joint arrays are in metres in Three coordinates, Y up and bow toward −Z. Elevate about the local X axis then train about Y. The mast reflector makes one negative turn about Y per twelve seconds. The editable Blender hierarchy uses Z up and bow +Y.
* The shared `animateDeck(time,speed,storm,near,loss)` hook samples patrol time. High switches to the reduced hull at 650 m. Motion returns to rest at 900 m, in Economy or on loss. Photo uses High. These poses do not direct fire, detect aircraft or issue orders. Build retains combat and encounter logic.
* The standalone and four-tender Blender exports produce byte-identical Ugra GLBs. Resetting the drawing state between vessels keeps the rig off static tenders. The other 37 packed records match the parent. Keep the scanner ranges and rig export from #407 when combining with the carrier packer.

## Checks

Blender 4.3.2 checked all 289 sampled frames with contact allowed at each bearing and sleeve. Packed positions matched the animated GLB to within 0.003 mm across 3,387,658 samples. The 2,160-update Node trial measured 0.214 ms median and 0.238 ms p95 for the active hook. It excludes scene rendering and GPU upload. Offline HTML increased by 99,357 bytes, from 17,555,718 to 17,655,075. The extra moving detail costs 6,238 more triangles at full detail and 3,714 more at distance.

The Chromium 1440 × 900 replay matched the parent journal hash and horizontal track. It checked individual local rotations at 0.1, 1.1, 1 and 4 seconds, Photo, pause, return, reload and Economy. Eight parent journals sampled at ten seconds across four seeds and both approach choices decoded to the same state in the refit. The studio clip uses the packed model at 12 samples per second. SwiftShader cannot establish native GPU performance.

Both production and offline builds passed. All 95 focused checks passed. The stacked branch passed 1,906 of 1,907 tests. The unchanged parent also fails the old “Possible finish 22:33” assertion in moss-hold.test.js. In an isolated integration on main `934315e0`, with the escort rig, register changes and tests, both builds and all 2,003 tests passed. These results apply to the pinned revisions.

## Reproduce

Use Node 24, Chromium and Blender 4.3.2. Build an offline copy at parent `30721fad`. Use the **new** version of tools/eastern-patrol.mjs in both trees so the camera settings match. Run it in the parent with `BUILD=dist/Abyss.html OUT=/tmp/ugra-before node tools/eastern-patrol.mjs ugra`. In the refit checkout run the following.

~~~sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/eras/ugra.py -- "$work"
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/us-clearance.py -- "$work" ugra
node tools/pack-naval.mjs "$work" ugra
node tools/eastern-parity.mjs "$work" ugra
node tools/check-naval.mjs
node --test us-batteries.test.js eastern-batteries.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
BUILD=dist/Abyss.html OUT="$work/after" BASELINE=/tmp/ugra-before/report.json node tools/eastern-patrol.mjs ugra
~~~
