# Sierra I and Akula in Coastal drill

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Proposed register #199](https://github.com/bpuryear/abyss-hunters/pull/199) · [Previous patrols](NORTHERN_PATROL.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Compare Sierra I and Akula in encounters 4 and 5. Launch, select Transit in Contacts and press P. Compare Beam, Quarter and Deck detail. Choose Keep angle, advance time, then press Home to return to Sable.

The two Wave 6 exterior studies bring the optional register to 141 entries across all eras, including 114 in 1987. Of 43 submarines, 36 are 1987 choices. Both additions are surfaced crossings. Boat commands, encounters, scheduled traffic and saves are unchanged.

![Two new hulls and two moments on each deck in encounter 5](evidence/northern141/wide.webp)

## What is original

* **Sierra I** represents K-239 at a nominal length of 107 m. A tall sail rises over a narrow walk. The sailor turns his head, waves his cap and raises his other hand. The [archive photograph in the Sierra section](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/subs/ssn/image5.jpg) informed streaks and paint under overcast skies. Its stern outline differs from the study.
* **Akula** represents K-284 at 110.3 m. The fuller hull and long slope behind the bridge contrast with Sierra I. A gull on a strapped crate looks around and stretches both wings. A small pennant moves independently. The [archive photograph in the Akula section](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/subs/ssn/image6.jpg) suggested the warm glint along the dark casing.

Both photographs come from an alternate-history archive. The captions do not verify dates, individual hulls or subclasses. The geometry, paint, insignia and harbour activity are artistic interpretations. The scripted gestures repeat over 12 seconds. The deck scenes do not react to weather or speed.

## Review and changes

[Blind comparison](evidence/northern141/review.webp) · [Final compact capture](evidence/northern141/compact.webp) · [Measurements and browser results](evidence/northern141/checks.json) · [Detail thresholds](evidence/northern141/lod.csv) · [Full register](evidence/northern141/cost.csv) · [Hardware probe](evidence/northern141/native.json)

Each row in the comparison shows two moments. The first and second rows show the revised and initial sailor, respectively. The third and fourth show the initial and revised gull. Two independent AI reviewers both preferred the second gull. The earlier wings hid part of the head, the feet lacked a shadow and the toolbar covered the crate. The new wings taper and a feathered contact patch anchors each foot. The final camera comes closer and looks lower to keep the crate on screen.

One reviewer preferred the original sailor. The other preferred the revised model but the original framing. The new vest has layered panels and clips, the boots are staggered and the face has a beard. The steeper angle let the raised cap hide the face. The final view turns back toward the front. The last camera adjustments were measured separately and have no blind score. The arms still move as rigid pieces and the bird's black tips can blend into dark waves.

## Cost and verification

| Model | Near triangles | Far triangles | Side overlap | Top overlap | Smallest compact margin | Smallest wide margin |
|---|---:|---:|---:|---:|---:|---:|
| Sierra I | 30,693 | 16,800 | 99.55% | 99.90% | 75.3 px | 84.0 px |
| Akula | 33,292 | 15,520 | 99.48% | 100% | 38.8 px | 40.4 px |

Both use two draws. The game freezes the complete moving assembly at distance to keep the limbs attached. Together the ships lose 49.5% of triangles. Overlap compares near and distant hull projections at 2.4 pixels per metre. It does not measure historical accuracy. The zoom probe crossed the 650 m boundary in both directions and recovered each original draw range.

* Blender 4.3.2 regenerated both static GLBs, animated GLBs and motion files byte for byte. Seven moving parts passed 96 sampled contact and mutual clearance checks per ship. Contact confirms an intersection with the fixed mesh, and cannot exclude all clipping. At 103 times per ship, sampled animation differed from the exports by less than 0.001 mm.
* The compact 960 × 600 and wide 1440 × 900 patrol checks covered movement, Photo, Home and the chart. Both ships restored from saves. The camera probe projects each close-up subject at 192 instants with a fixed camera, including the crate and static body regions. It excludes Akula's distant pennant. This tests framing, not occlusion.
* All 139 earlier viewer records, including thumbnails and compressed GLBs, were unchanged. All 141 loaded offline. Reopening the Blender chart verified 682 moving parts with no external references. The first arrangement let a Franklin label overlap Lafayette. A minimum row gap resolves it.
* Main at cf176dbf plus this branch passed 2,142 tests and production and offline builds. The standalone game was 20,687,199 bytes. Vite retained its large chunk warning. Browser checks used Chromium with SwiftShader. Hardware WebGL 2 timing remains unverified.

## Repeat

With project dependencies and Blender available, run the following in a complete checkout.

```sh
bash tools/eras/rebuild.sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships="sierra akula"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
SEED=4 node tools/submarine-poses.mjs > compact.json
SEED=5 WIDE=1 node tools/submarine-poses.mjs > wide.json
node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
