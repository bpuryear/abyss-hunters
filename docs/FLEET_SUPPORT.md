# A fleet oiler and an ocean tug

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Research #8](https://github.com/bpuryear/abyss-hunters/issues/8) · [Wave 6 coverage](evidence/support152/wave6.csv)

Open **New patrol → Custom → Coastal drill → Transit vessel**. Pick a ship below in 1987. Launch, open Contacts, follow Transit and press P. Try Quarter, then Deck detail. Keep the angle and let the watch advance six seconds. Press Home to return to Sable.

![Two patrols at the same sea state, with close views of the working decks](evidence/support152/wide.webp)

**Henry J. Kaiser** has a recessed gallery under the working deck, repeated gantries, a high aft block and orange enclosed boats. Follow the deckhand's signal wands. The two hose saddles rise slightly out of step. Each pair of loops casts a soft contact shadow that fades with height. The shader samples the animated rig in the viewer and game.

**Sliva** has a high bow, a short afterdeck, a belt of fenders and a towing arch. Watch the red and white tally travel four metres, stop and return as both drums turn. The operator looks across the deck. At 24 fps the test checks all 289 poses including the loop boundary. Drum surface travel must match the marker within 1 mm.

Both have moving searchlights. The optional crossings leave the standard schedule, combat systems, controls and save format alone. They bring the art branch to 152 crossings, 125 of them in 1987. A family name match against the [proposed register](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv) gives 23 of 29 Wave 6 entries. The remaining six are Tarantul, Osa, Nanuchka, Zhuk, Stenka and Turya. The crossings are illustrative. Specific deployments need historical review before scheduling.

## Evidence and limits

The [service index](https://github.com/BigDaMa/raha/blob/7be1334b8c7bbdac3f47ef514fb3e1e8c5fc181c/supplementaries/knowledge-base/shipInService.rel.txt#L922) places Henry J. Kaiser in service on 19 December 1986. A [bow photograph](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/us/navy/replenishment-ships/image6.jpg) shows hull 187. Its image metadata dates to December 2013. The alternate-history archive's scenario was excluded from the service check. The oiler's 206.5 × 29.7 m dimensions and 1987 fittings are estimates.

[Open-DIS](https://github.com/open-dis/opendis7-java/blob/master/src-generated/edu/nps/moves/dis7/entities/rus/platform/surface/SB406.java#L21-L24) associates SB-406 with the Sliva class. A [secondary register for sister ship Shakhter](https://github.com/benthomo17/DataAnalytics/blob/ba5659dfa9eddd726a909b9ac21e9a39c6ad0ddc/dataset/russian%20navy/black_sea_fleet.csv#L286-L287) informed the scale revision from 81.3 × 16.3 to 69.2 × 15.4 m. A dated photo and the entry date of SB-406 remain open. Treat the paint, deck layout and crew choreography as an artist's interpretation.

## Review and revisions

Two independent AI reviewers saw just the [paired frames](evidence/support152/review.webp) from encounter 4 at 960 × 600. Each row shows two moments for A at left and two for B at right. Both preferred B in both rows. The captures combine camera and art changes.

* Kaiser B is the first, close head-on shot at 22 m. Signals read clearly, but the capture missed the top of the stroke. A at 32 m reduced the impact of the signals. The final camera uses B's direction at 28.6 m. The [six-second check](evidence/support152/hoist.webp) shows the raised coupling and the signaler in frame. This compromise did not receive a second vote.
* Sliva A hid the operator behind the wire. B faces the deck from the opposite side, with the sailor, tally and two drums visible. It gives up some perspective depth. The sailor's feet are close to the toolbar at compact resolution.

## Cost and verification

| Ship | Near triangles | Distant triangles | Side silhouette overlap | Top overlap |
| --- | ---: | ---: | ---: | ---: |
| Henry J. Kaiser | 21,864 | 8,878 | 99.32% | 100% |
| Sliva | 23,208 | 8,270 | 99.33% | 100% |

The two ships use 45,072 triangles nearby and 17,148 at distance, down 62%. Each drops from four draws to two. The fixed-hull masks use 2.4 pixels per metre. Sliva's initial distant deck used 5,860 triangles. The final deck keeps solid drum cores, flanges and every moving assembly in 1,756 triangles. Zooming back restores all 5,860.

The first shadow comparison revealed that the viewer could re-enable shading while drawing the control frame. The corrected [on/off comparison](evidence/support152/shadow.json) counts 1,010 darkened pixels at rest, 59 at six seconds and 1,010 on return. This is local contact shading. It does not model sun direction.

All nine moving pieces passed 96 keyed pose checks each for fixed surface contact and pairwise clearance. Sampling cannot rule out intersections between keys. At 103 motion samples per ship, maximum export-to-runtime error was below 0.002 mm. The independent source kit rebuilt four GLBs and two motion files byte for byte. Blender 4.3.2 reopened the common-scale chart with 152 vessels and 744 animated parts. The prior 150 viewer entries, packed hulls and lamp anchors were unchanged.

The offline patrol uses main at `3316202b` with this branch. All 2,218 tests passed. The second build with `a31a7b79` passed all 2,224 tests. Both ships passed the encounter 4 and 5 camera checks, chart, Home, near to distant to near transition and saved patrol return. Vite still warns about bundle size. Browser trials used SwiftShader. Native GPU timing remains unverified.

[Checks](evidence/support152/checks.json) · [Fleet cost](evidence/support152/cost.csv) · [Geometry thresholds](evidence/support152/thresholds.csv) · [Native WebGL probe](evidence/support152/native.json)

## Reproduce

Use the repository npm dependencies, Blender 4.3.2 and Chromium. Start with `sh tools/eras/rebuild.sh` for a fresh model directory.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='kaiser sliva'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/hull-cutoffs.mjs $ships > thresholds.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 HOIST_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/shadows.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
