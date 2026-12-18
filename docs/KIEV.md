# Kiev 051 · January 1987

Choose **New patrol → Custom → Coastal drill**. Select Kiev for the Transit and set encounter 4 in Advanced. Follow Transit through Contacts and pause at three seconds. From Photo, the beam and quarter views show the radar angle and forward armament. Deck detail looks across a parked Ka-27 toward the blue Yak-38s. Return to the patrol, save, set Economy and Continue. Reopen Deck detail to recover the same moment with the close mesh.

![Kiev on passage and her flight deck](evidence/kiev/patrol.webp)

[Parent on the left, revision on the right](evidence/kiev/compare.webp) · [Rig inspection](evidence/kiev/inspection.webp) · [Patrol and measurement log](evidence/kiev/results.txt)

## How to read this fit

- [23 January 1987, DN-SN-87-07363](https://commons.wikimedia.org/wiki/File:Kiev_1987_DN-SN-87-07363r.jpg). Use the port aerial for the narrow cruiser bow, two rows of paired canisters, angled deck, island and four spaced helicopters. The photograph establishes 051. [RussianShips](https://russianships.info/eng/warships/project_1143.htm) dates 075 to June 1987. The existing 1987 ship entry uses this one January appearance year-round.
- [29 April 1986, DN-SN-86-06146](https://commons.wikimedia.org/wiki/File:Aircraft_carrier_%22Kiev%22_in_1986.jpeg). Compare the tall narrow figures, small dark КИЕВ lettering nearer the stem, grouping of the galleries and white line over the black boot topping. The forward reflector, ball-topped mast, aft screen and black funnel each contribute to the profile.
- [6 January 1988, DN-SC-88-02554](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg). The gray lane, thin circles, muted stripe, brick-red apron, blue jets, pale helicopters and stacked director platforms are informed by this later color view.

The park comprises four Ka-27s with rotors spread, two folded and four Yak-38s with wings folded. Individual aircraft types in the forward cluster, their spotting angles, the folded blade geometry, exact sponson positions and submerged details are estimates. The scene depicts a ship on passage. Aircraft, screws, aft screen and closed Bazalt housings stay fixed.

Two twin AK-726 mounts, two M-11 launchers and eight AK-630 stations each have separate train and elevation. The forward lattice turns once per twelve-second loop. The Soviet naval flag uses the existing cloth channel. Motion is illustrative. The gameplay team owns live target selection and fire.

## Review results

Two independent reviewers saw the first integrated model and its parent without version labels. Both selected A at the beam and B at the quarter, preferring the new silhouette and populated deck in each pair. This measures preference at two angles. Both identified a repetitive band of openings. The second pass broke the band into groups, added solid plating, revised the stern run to expose the screws, and added wear by the launcher seats.

The forward gun platform hid the original hull number. Lowering it revealed a second problem. Long flat strokes cut through the flared plating. Subdividing the strokes and projecting them onto both sides restored the digits. The regression test now checks 186 triangle centers on each side in both draws. Excluding paint from the occlusion mesh removed a dark wedge that the lettering cast across its own supporting plate.

![Hull paint review](evidence/kiev/paint.webp)

The camera and deck update leave the registered 273 m length and 31 m beam unchanged. The exterior spans 273.06 m including the rails. The overhanging flight deck and outboard stations extend past the waterline beam.

| Measurement | Parent | Revised |
| --- | ---: | ---: |
| Close triangles | 18,182 | 83,466 |
| Reduced triangles | 17,138 | 49,078 |
| Offline bytes | 43,539,436 | 44,913,768 |

The reduced mesh retains 99.22% of the full side silhouette and 99.85% from overhead at 2.4 pixels per metre. Both share 151,074 vertices and require 32-bit indices. The extra detail raises rendering cost. On a shared CPU, 2,160 Node updates gave a median of 0.173 ms and a 95th percentile of 0.494 ms. The captures used Chromium SwiftShader. Native GPU frame time remains unmeasured.

All 289 Blender poses cleared surrounding geometry. Full and reduced geometry retained 7,225 sampled interface contacts including the radar foot. Across 9,249,156 moving vertex samples, maximum position error against the animated GLB was under 0.000006 m. The inspection page has 14 camera presets including a close view of the six apertures in the AK-630 jacket.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For comparison use BEFORE=1 with the patrol script from this revision and the parent offline file alongside its original models directory.

~~~sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/decks.py -- "$work" kiev
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kiev
node tools/pack-naval.mjs "$work" kiev
node tools/wave2/check.mjs "$work/animated" kiev
node tools/eastern-parity.mjs "$work" kiev
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kiev
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/kiev.glb" "$work/animated/kiev.glb" "$work/Inspect.html" kiev
node --test carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
MODEL=kiev node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/patrol"
npm test
~~~

For the additional contact test, use the [review tool from #403](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-contact.py). After fetching that branch, continue in the same shell.

~~~sh
git show 0304746e:tools/fleet-contact.py > "$work/contact.py"
node --input-type=module -e 'import hulls from "./models/naval.json" with {type:"json"}
console.log(JSON.stringify({kiev:hulls.kiev}))' > "$work/kiev.json"
blender -b --factory-startup -t 2 --python-exit-code 1 -P "$work/contact.py" -- "$work/kiev.json" --frames
~~~

## Playback and integration

Source c6ec10d1 passed the production and offline builds and all 296 focused tests. The full suite passed 2,109 of 2,110 tests. The Moss clear East forecast also failed on unchanged parent 47e48876. A fresh export of Nimitz, Forrestal, Kitty Hawk and Kiev reproduced the full register byte for byte.

In a disposable copy of the [#403 builder](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-preview.mjs), we used main cffa02be and c6ec10d1 for the wave, accepted the updated carrier and support records, and retained the northern screws and escort scanners. The combined production and offline builds and 312 focused tests passed. Both 1440 × 900 Chromium runs reproduced the parent journal through Continue, including the Economy to Deck detail transition. Main and the published preview remain unchanged.
