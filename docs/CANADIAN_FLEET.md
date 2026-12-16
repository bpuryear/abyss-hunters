# Canadian ships in the 1987 Coastal drill

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous submarines](COASTAL_BOATS.md) · [Deck fittings](DECK_FITTINGS.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Select a Canadian class, then click **Transit** in Contacts and press **P**. Try Quarter, Broadside and Deck detail. Use Keep angle, let the clock run and reopen Photo. Home returns to Sable. St. Laurent and Protecteur have custom angles for the deck preset so that you can see into the workshop and past the gantry.

![From top to bottom, Iroquois, Annapolis, St. Laurent, Restigouche and Protecteur. Scenario 4](evidence/canada121/wide.webp)

These ships bring the review branch to 121 optional crossing models, including 84 surface ships and 37 submarines. The five new ships add 33 authored animation tracks, five shared lights and four decorative AA mounts. The viewer's **Turn** control previews a pose on the four escorts. At Dusk, cycle through Full, Dim and Off. The game uses the existing cosmetic animation and power controls. The 12-second loops continue while under way and pause at distance. Scheduled encounters, combat, player ships and campaign rules are unchanged.

## Photo studies

These are original Blender models for an imagined 1987 crossing. The photos are undated. Several show sister ships or a later configuration. The references informed shapes, markings and colour only. A period fit, location or individual deployment remains unverified. The photographs stay at their sources.

* **Iroquois · 280**. The [later ship](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/image1.jpg) guided paint and lettering. Its funnel differs from the estimated early split arrangement in this study. Watch the boarding steps open under the parked helicopter and the two rotors turn.
* **Annapolis · 265**. The [stern view](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/image3.jpg) informed the raised flight deck and lettering. Four blades fold away separately over the parked airframe.
* **St. Laurent · Fraser 233**. [Sister Margaree 230](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/image6.jpg) guided the upper works and aft hangar. Six door panels reveal a cart with rolling wheels and a moving shadow. A first build had an unpaired axle. The replacement has two complete wheel pairs.
* **Restigouche · 257**. The [257 photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/5.jpg) guided a revised mast and stack after an initial reference showed a different ship. The deck view now follows the starboard launch. The masthead colours and two utility lamps move independently.
* **Protecteur · Preserver 510**. The [polar view](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/image7.jpg) and [fleet photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/ca/navy/image8.jpg) informed the bridge and gantries. Three loads travel under the beams. The centre load casts a moving contact shadow. Six reels turn in the near model.

## Visual review

Two independent AI reviewers each chose right, left, right, right and right in the [five shuffled comparisons](evidence/canada121/comparison.webp). Both preferred the new views on the four escorts. Both preferred the earlier view on the oiler. In [three passes on the gantry](evidence/canada121/gantry.webp), the second angle obscured the load. Pulling back and turning the camera in the third pass showed the trolley and cleared the upright. A separate reviewer saw those three in shuffled order and ranked the third pass first. The comparisons include camera changes. Human evaluation is open.

In the [anonymous profile test](evidence/canada121/pairs.png), one independent AI reviewer paired all five near silhouettes with their distant matches, in order 3, 5, 4, 1, 2. This test equalizes projected lengths and omits markings, moving parts and waves. See [broadsides](evidence/canada121/beam.webp), [compact views](evidence/canada121/compact.webp) and [viewer close-ups](evidence/canada121/fittings.webp) for the differences in presentation. The last set uses a revised angle on Restigouche after the mast obscured the painted leaf.

## Cost and checks

| Class | Length | Ship tracks | Near triangles | Distant triangles | Side overlap |
|---|---:|---:|---:|---:|---:|
| Iroquois | 129.8 m | 4 | 20,100 | 9,311 | 99.84% |
| Annapolis | 113.1 m | 6 | 16,632 | 8,249 | 99.61% |
| St. Laurent | 112.8 m | 9 | 20,720 | 9,944 | 99.82% |
| Restigouche | 112.8 m | 5 | 19,404 | 8,568 | 99.60% |
| Protecteur | 171.9 m | 9 | 31,898 | 14,008 | 99.65% |

* [Costs](evidence/canada121/cost.csv) include shared fittings. Together these five drop from 108,754 to 50,080 triangles at distance, down 54%. Each falls from four draws to two. Removing the six small reels saved 3,744 triangles at distance on Protecteur. All three loads remain visible.
* [Geometry and motion](evidence/canada121/checks.json) compare fixed silhouettes at 2.4 pixels per metre and packed motion against animated GLBs at 103 clock values per model. Maximum sampled position error was under 0.004 mm. Blender checked moving pairs at 96 poses per ship. Fixed surfaces and intervals between samples still require visual review.
* [Zoom records](evidence/canada121/zoom.json) show near, far and return on the same geometry in a tall viewport. Scenario 4 ran at 1440 × 900 and scenario 5 at 960 × 600. Each crossing was saved and restored separately.
* The 53 earlier packed yard models, eight prop entries and 79 prior placements compared equal to the parent. The offline game grew by 952,346 bytes to 26,930,687. The assembled Blender fleet reopened with 580 animated parts and no external dependencies.
* All 1,812 tests, production and offline builds passed. [The hardware probe](evidence/canada121/native.json) found no native WebGL 2 adapter. Chromium and SwiftShader loaded all 121 viewer selections. The archive rebuild reproduced all ten ship GLBs, five motion records and the maple prop GLB byte for byte. Native frame times remain unknown.

## Reproduce

Use Blender 4.3.2 with project dependencies installed. The final hardware check requires a native WebGL 2 adapter.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="iroquois annapolis stlaurent restigouche protecteur"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/canada121.json
node tools/fleet-scorecard.mjs /tmp/canada121.json
node tools/profile-pairs.mjs stlaurent,protecteur,annapolis,iroquois,restigouche annapolis,restigouche,iroquois,stlaurent,protecteur > /tmp/profiles.pgm
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/zoom.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/fittings.mjs results/fittings $ships
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
node tools/fleet-gpu.mjs $ships
```
