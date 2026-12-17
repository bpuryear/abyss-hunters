# French surface ships in Coastal drill

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [World scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous French submarines](FRENCH_SUBMARINES.md) · [Miniatures](FLEET_MOTION.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Select a ship below, launch, then select **Transit** in Contacts and press **P**. Compare Quarter and Deck detail. Choose Keep angle and run time forward to see the crew move. Press Home to return to Sable. All four use the optional 1987 crossing. The scheduled fleet, orders and campaign stay unchanged.

![Quarter and detail captures of four French ships at 1440 by 900](evidence/brest134/wide.webp)

## What the models represent

* **Jeanne d’Arc R97** has a long gallery below the marked flight deck, a broad funnel and a compact forward island. A tractor tows a helicopter with folded blades. The [first photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/carriers/jeanne-d-arc/image1.jpg) and [second photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/carriers/image3.jpg) inform the silhouette.
* **Tourville D610** has a tall tapered tower and a lower aft deck. The tractor pulls a strapped load across the landing circle. The [D612 sister ship](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Destroyers/image3.png) informed the proportions.
* **Georges Leygues D640** has a sloped stack, open lattice mast and paired hangar shutters. A deckhand signals in front of the doors. The [undated class comparison](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Destroyers/image5.jpg) shows the broad flight deck and dark funnel cap. The earlier D615 image was from a different class.
* **Durance A629** carries a swinging pallet, hose loops and a deckhand with two paddles. No photograph of this ship was verified. Treat the layout as provisional.

These are original exterior studies. The photographs are undated and do not establish exact 1987 fits. The crew, vehicles, deck actions, searchlight animation and three moving miniatures are fictional. The game and viewer apply those accessories at runtime. Individual animated hulls contain the working deck. The original chart used a simple cover. The [updated Blender fleet](ESCORT_MOUNTS.md) and separate miniature exports preserve both moving levels.

## Review and limitations

[Two versions at two times](evidence/brest134/change.webp) · [Three Mount views](evidence/brest134/mounts.webp) · [Full cost sheet](evidence/brest134/cost.csv) · [Movement, geometry and zoom](evidence/brest134/checks.json) · [Native graphics probe](evidence/brest134/native.json)

Two independent AI reviewers saw the same unlabelled pairs at 960 × 600. Both preferred right, left, left, right in row order. That is the second pass in each row. Model and framing changed together. The review measures preference within these pairs only.

* The original flight deck left black space under painted markings. The repair closes that area. Both tractors gained drivers and separate contact shadows under each load. Thin tow bars and dark rotor blades can still disappear against paint or water.
* The new hangar camera keeps the signaler's feet above the toolbar. The raised wands can overlap yellow floor paint. Durance's new angle separates the deckhand from the crate in the reviewed game frames. The hanging lines can still cross the rigging.
* The initial automatic placement found flat floors inside three funnels. The revised search stops at the upper platforms. A clearance check rejected a wide miniature on Tourville, which now uses the narrower Loon. All three Mount views left at least 51 px around the subject at 960 × 600.
* The first shadow change displaced the existing truck shading on Kortenaer and St. Laurent. Their regression tests caught it. Only the narrow trolley and these two new tows take the special path among rolling vehicles.

## Verification

| Ship | Near triangles | Distant triangles | Hull side overlap | Draws near / far |
|---|---:|---:|---:|---:|
| Jeanne d’Arc | 15,000 | 4,722 | 99.71% | 4 / 2 |
| Tourville | 13,414 | 4,777 | 99.45% | 4 / 1 |
| Georges Leygues | 12,272 | 3,582 | 99.60% | 4 / 2 |
| Durance | 11,878 | 7,118 | 99.55% | 4 / 2 |

Totals include accessories. Overlap compares the near and distant hull at 2.4 pixels per metre. It says nothing about agreement with photographs. Zoom crossed 650 m and returned with each original hull draw range. The four subjects together shed 61.6% of triangles. Hardware WebGL 2 was unavailable. Browser checks used Chromium with SwiftShader.

Blender 4.3.2 regenerated all four static GLBs, animated GLBs and motion files byte for byte in a fresh folder. The 18 moving parts passed 96 mutual clearance poses per vessel. This does not prove clearance against the static hull. The game matched the animated exports within 0.004 mm across 103 sampled times per ship. The viewer loaded 134 entries. The assembled Blender file reopened with 656 animated parts and no external dependencies.

The combined tree with main at 046fea71 passed 2,082 tests, production and offline builds. That page measured 19,995,899 bytes. Repeating the builds with d7fea274 gave 2,095 passing tests and a 19,997,544 byte offline page. Patrol checks used encounter 4 at 960 × 600 and encounter 5 at 1440 × 900. The independent tester also checked save restoration.

## Repeat

With the project dependencies installed, use the complete yard build for a fresh checkout.

```sh
bash tools/eras/rebuild.sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships="jeanne tourville leygues durance"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > measures.json
node tools/fleet-scorecard.mjs measures.json > cost.csv
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 COMPACT=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/mounts node tools/mount-patrol.mjs jeanne tourville leygues
OUT=results/zoom node tools/zoom.mjs $ships
node tools/fleet-mounts.mjs results/library jeanne tourville leygues
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
