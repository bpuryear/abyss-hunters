# Five small ships in the 1987 Norwegian Sea

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [French surface ships](FRENCH_SURFACE.md) · [Moving miniatures](FLEET_MOTION.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Pick a ship below and launch. In Contacts choose **Transit** and press **P**. Switch from Quarter to Deck detail, choose Keep angle and advance time. On Hvidbjørnen try Mount as well. Press Home to return to Sable. These are optional crossings. They bring the catalogue to 139 ships across all periods, including 112 choices in 1987. The scheduled roster, saves and campaign rules stay unchanged.

![Castle, Island, Hunt, Hvidbjørnen and Agdlek in encounter 5, with a close view of each working deck](evidence/patrol139/wide.webp)

## Silhouettes and movement

* **Castle** has a long open stern under the hangar doors. The signaler moves two flags at different times. Bent elbows and differently folded cloth help separate the hands. See the [P258 Leeds Castle photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/patrol-craft/image2.jpeg).
* **Island** puts an orange tender under sliding davits and a turning reel on a short afterdeck. See [P295 Jersey](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/patrol-craft/image3.jpeg).
* **Hunt** has a low working stern with a striped drum and a translating cable guide. A [sister ship marked M32](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/patrol-craft/image8.jpg) informed this Brecon M29 study.
* **Hvidbjørnen** represents the earlier F348. Both rotors turn on the flight deck while the ensign ripples. The [Mount close-up](evidence/patrol139/mount.webp) shows the separate Auk miniature.
* **Agdlek** is 31.4 m long. A deckhand works two lines to move a fender alongside. The ensign moves separately. A [class history with a 1988 caption](https://github.com/mex/fsof.dk/blob/88159575a85386f0aba8386d211a1d15953b905d/_posts/2026-09-28-Agdlek-1973.md) provides context.

These are original exterior studies. The British images are undated. No verified photographs informed the two Danish silhouettes, which remain provisional. All five have fictional deck actions and searchlights. The fictional AA miniature turns and tilts on the game clock. The existing condition signal dims the light and parks the miniature. The animations do not select targets or fire. The game and viewer add the accessories at runtime. The common-scale Blender chart uses a simple cover at the mount position. The standalone miniature export preserves both moving levels.

## What changed during review

[Paired frames](evidence/patrol139/change.webp) · [Cost by ship](evidence/patrol139/cost.csv) · [Motion, geometry, camera and zoom results](evidence/patrol139/checks.json) · [Hardware probe](evidence/patrol139/native.json)

Two independent AI reviewers compared the same unlabelled 960 × 600 captures. Each row shows two poses of A followed by two of B. Both picked A, A, B, B, B in ship order above. The revised pass was A, B, B, A, B. Six of ten votes favored the revision. Model and camera changed together. The final combination has not had a blind vote.

* Restored Island's original angle to keep the flag in frame and Hvidbjørnen's to separate the helicopter silhouette from the water. Dark blades still disappear against some backgrounds. The signaler's torso remains stiff.
* Fixed two detached reel spindles and added support under the davits. Hunt's moving geometry fell from 2,080 to 1,360 triangles. Fixed supports must intersect the static hull at every sampled pose. On Agdlek the lines must remain within 2 cm of both sleeves. Sampled nearest gaps ranged from 6.4 to 16.1 mm.
* Retained the complete working deck when motion freezes at distance. That costs more triangles than dropping parts and keeps crew limbs and rotor assemblies visible.

## Verification

| Ship | Near triangles | Distant triangles | Side overlap | Draws near → distant |
|---|---:|---:|---:|---:|
| Castle | 11,720 | 4,764 | 99.71% | 4 → 2 |
| Island | 10,788 | 4,090 | 99.64% | 4 → 2 |
| Hunt | 10,295 | 5,242 | 99.49% | 4 → 2 |
| Hvidbjørnen | 13,288 | 6,280 | 99.42% | 4 → 2 |
| Agdlek | 9,402 | 4,948 | 99.42% | 4 → 2 |

Counts include accessories. All five together go from 55,493 to 25,324 triangles, a 54.4% reduction. Overlap compares hull detail levels at 2.4 pixels per metre. It does not measure historical accuracy. The zoom test used tall viewports for the small ships to cross the 650 m boundary and recover each original draw range. Chromium used SwiftShader. No native WebGL 2 adapter was available for timing.

Blender 4.3.2 reproduced all 15 static GLB, animated GLB and motion files byte for byte. Thirteen moving deck assemblies passed 96 mutual clearance and attachment samples per ship. This checks contact at supports and cannot exclude all intersections with hull surfaces. Maximum sampled animation error was under 0.003 mm. All 134 earlier viewer entries retained identical data and thumbnails. The offline viewer loaded all 139 entries and the Blender chart reopened with 675 animated parts.

The combined build with main at 354b31a5 passed 2,125 tests and produced a 20,359,243 byte offline page. A repeat with 8db2c832 passed 2,127 tests and produced a 20,359,528 byte offline page. Compact reviews used encounter 4. All five final ships passed encounter 5 at 1440 × 900, return to Sable and reload. Hvidbjørnen's Mount view had at least 79 px margin at 960 × 600 and 152 px at 1440 × 900.

## Repeat
With the project dependencies installed, use the complete yard build for a fresh checkout.

```sh
bash tools/eras/rebuild.sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships="castle island hunt hvid agdlek"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > measures.json
node tools/fleet-scorecard.mjs measures.json > cost.csv
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 COMPACT=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/mounts node tools/mount-patrol.mjs hvid
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-mounts.mjs results/library hvid
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
