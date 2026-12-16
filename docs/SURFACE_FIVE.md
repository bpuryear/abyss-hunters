# Five surface crossings in the Norwegian Sea

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Sierra I and Akula](NORTHERN_SUBMARINES.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel** in 1987. Select one of the five names below. After launching, select Transit in Contacts, press P and compare Quarter with Deck detail. Choose Keep angle and let the clock run. Press Home to return to Sable.

![Quarter and deck views of all five ships in encounter 5](evidence/surface146/wide.webp)

## Reading the silhouettes

| Ship | Nominal length | Close-up | Reference |
| --- | --- | --- | --- |
| Clemenceau | 265 m | The elevator drops below the flight deck while a yellow tractor rolls past the opening. | [Carrier photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/carriers/clemenceau/image1.jpg) |
| Slava | 186.4 m | Two tall lattice profiles and a rust-red weather deck frame the balloon party. Watch the striped windsock and the hand signals. | [Class photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/cuisers/image2.jpg) |
| Ouragan | 149 m | Look through the striped gantry for a suspended crate and a landing craft moving on its cradle. | Provisional silhouette. No verified period image. |
| D’Estienne d’Orves | 80.5 m | The funnel and mast share a stepped base. A deckhand works a hose reel at the stern. | [Sister F785](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Frigates/image3.jpg) |
| Descubierta | 88.9 m | A stepped foredeck, low after tower and bright orange boat distinguish the Spanish corvette. | [Sister F33](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/es/navy/image4.jpg) |

These are original exterior studies. The four undated photos come from an alternate-history archive. The roster there conflicts with the name on the Slava study. The painted 055 follows the image and does not establish the identity of the ship in 1987. The deck actions, aircraft, markings, equipment and colours are interpretations. The boat bay on Descubierta uses extra space for the moving launch.

All five have searchlights. [Four articulated AA miniatures](evidence/surface146/mount.webp) share the existing game clock and visual condition input. Ouragan carries only the light. In the viewer, use the Mount and Lamp presets to preview their poses independently. The 12-second loops are visual. There is no new target selection, firing or combat logic. These optional crossings leave the scheduled fleet unchanged. The common-scale Blender chart uses simple covers at the miniature positions. The rotating and tilting models are available as separate exports.

## Review record

[Camera comparison](evidence/surface146/review.webp) · [Geometry, motion and game checks](evidence/surface146/checks.json) · [Fleet cost](evidence/surface146/cost.csv) · [Distance trials](evidence/surface146/lod.csv) · [Adapter probe](evidence/surface146/native.json)

Two independent AI reviewers saw only the unlabelled comparison sheet from encounter 4 at 960 × 600. The first two columns show A at two times and the last two show B. In ship order above, the second pass was A, B, B, A, B. The reviewers chose B/B/B/B/A and B/A/B/B/B. Four of ten votes favoured the second pass. The final choices were B/A/B/B/B.

* Keep the carrier side visible to judge the elevator drop. Return to the first reel angle so the deckhand's body does not hide the drum.
* Look through the gantry to separate the sling from the front support. The moving crate still crosses a support from some angles.
* Keep Slava's waving crew clear of the controls. Frame the launch closer for the crew, at the cost of a smaller view of the surrounding davits.
* Break the starboard rail around the signal lamp on D’Estienne d’Orves. The first Slava miniature failed its hull clearance check. Allowing for the full moving silhouette shifted the base half a metre. The four final Mount cameras cleared the frame edges by over 103 pixels at 1440 × 900.

## Verification

The register contains 146 optional crossings, including 119 in 1987. The additional ten GLBs and five motion files rebuilt byte-for-byte using Blender 4.3.2. The 20 moving parts passed pairwise checks at 96 keyed poses per ship. Slava and D’Estienne d’Orves also passed fixed-hull contact checks. At 103 sample times per ship the largest measured packed transform error was under 0.000003 m. Those tests do not certify continuous physical clearance.

The five detailed scenes total 102,304 triangles. Distant views retain 43,833, down 57.2%. Each uses four near draws and two distant draws. The complete working decks freeze at distance. At 2.4 pixels per metre, the minimum static hull silhouette intersection over union was 99.41% from the side and 99.87% from above. The threshold sweep compares only the fixed hulls. These are geometry measurements. Browser checks used SwiftShader. No native WebGL 2 adapter was available for hardware timing.

The offline game combines this art with main at `59921d0d`. Production and offline builds passed with the existing large-chunk warning. All 2,164 tests passed. Encounter 5 at 1440 × 900 covered all five crossings, return to Sable, both transitions across 650 m and a saved patrol reload. The viewer opened all 146 models. The earlier 141 GLBs, thumbnails and metadata were unchanged. Blender reopened the chart and verified 711 animated parts, scale, paint hashes and frame-zero layout.

## Reproduce

Run in the project root with the npm dependencies installed. To regenerate the full fleet first, run `sh tools/eras/rebuild.sh`.

```sh
export FLEET_MODELS=tools/atlantic12/models
ships='clemenceau slava ouragan estienne descubierta'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > measures.json
node tools/fleet-scorecard.mjs measures.json > cost.csv
node tools/hull-cutoffs.mjs $ships > lod.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 COMPACT=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
WIDE=1 OUT=results/mounts node tools/mount-patrol.mjs clemenceau slava estienne descubierta
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-mounts.mjs results/library clemenceau slava estienne descubierta
export FLEET_MODELS="$PWD/$FLEET_MODELS"
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
