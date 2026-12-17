# Escort AA art · 1987

The [period refit](PERIOD_MOUNTS.md) replaces the designs shown in this earlier review.

Open **New patrol → Custom → Coastal drill → Transit vessel**. Set encounter 5 under Advanced. Select a class from the table, start the patrol, then follow Transit in Contacts. In the exterior view press **P → Mount**. Home returns to Sable. In the fleet viewer choose **Mount → Flyby**, then play or drag Motion. Choose **Lamp → Dusk → Flyby** for the light sweep.

![Six close views, two per family in table order](evidence/escort-mounts/review.jpg)

| Ship | Blender miniature | Previous near triangles | Current near | Distant | Near / distant draws |
|---|---|---:|---:|---:|---:|
| Oliver Hazard Perry | Merlin | 17,874 | 18,938 | 9,580 | 4 / 2 |
| Knox | Merlin | 15,522 | 16,586 | 8,178 | 5 / 2 |
| Sovremenny | Kite | 16,758 | 17,835 | 9,821 | 4 / 2 |
| Kashin | Kite | 22,718 | 23,795 | 10,472 | 5 / 2 |
| Suffren | Gannet | 30,328 | 31,176 | 12,777 | 4 / 2 |
| Georges Leygues | Gannet | 12,272 | 13,120 | 3,582 | 4 / 2 |

All six previously shared Auk. Merlin has a pale hood and clustered openings. Kite has a rounded casting, a red foot and a single ribbed sleeve. Gannet leaves daylight through the two side supports and between its barrels. Each class retains its own animation timing, power response and anchor. [Searchlights](evidence/escort-mounts/lights.jpg) remain independently movable.

These are original, fictional fittings. See the [first Atlantic photographs](evidence/atlantic12/sources.md), [second group](evidence/wave2/sources.md), [Suffren sister ship](EUROPEAN_SHIPS.md) and [Georges Leygues class correction](FRENCH_SURFACE.md). The images support hull and deck comparisons. They do not establish exact 1987 AA installations.

## Visual review

- In the [first blind comparison](evidence/escort-mounts/blind.jpg), rows follow the table. A is the left pair and B the right pair. The candidates were A B B A A B. Two independent AI reviewers each picked A B A B A B. Both preferred Merlin and Gannet. Both lost sight of Kite's narrow dark silhouette against the deck.
- I increased the contrast across Kite's sleeve and lip, keeping the recessed mouth. I also moved Suffren's camera after the green post crossed both tips. The [second comparison](evidence/escort-mounts/rematch.jpg) shows revised Kite against Auk on Sovremenny and Kashin, then the new and previous Suffren angles. The revisions are A B A. Two fresh reviewers picked B B A and B A A. Both preferred the new camera. Kite won one of four votes. I kept its distinctive single opening. The older paired tips remain easier to follow for some viewers. These are small visual comparisons, without a human recognition test.
- The [viewer angle study](evidence/escort-mounts/lens.jpg) informed the framing. The [patrol sheet](evidence/escort-mounts/patrol.webp) shows three cue positions per vessel in table order. The [parent](evidence/escort-mounts/parent.json) and [first iteration](evidence/escort-mounts/first.json) are preserved for comparison.

## Handoff and verification

Use the [existing pose interface](TERN.md#integration-for-build) to supply a hull-local point from a game event. The viewer generates a moving cue. The patrol test injects three samples at frozen game time, then cycles full, dim, off and restored power. Ordinary patrols use the idle loop. Build owns live targets, firing, hit resolution, scheduling and merge under [#215](https://github.com/bpuryear/abyss-hunters/issues/215).

The Blender chart previously substituted simple covers for the two-axis mounts. It now imports the actual lower and upper meshes and parents each pivot to its housing. Reopening the 174-vessel file verified 909 animated parts. [Nine sampled frames](evidence/escort-mounts/poses.json) yielded 2,799 comparisons across 129 lamps, 62 plinths, 62 rotating bodies and 58 tilting assemblies. Maximum matrix element error was 0.00000214. The four older single-axis units retain their simple covers.

[Geometry and animation checks](evidence/escort-mounts/checks.json) include deck support and 288 frames of playback for each separate animated GLB. All six component GLBs reproduced byte for byte with Blender 4.3.2. The new pairs use 2,072, 2,085 and 1,856 triangles respectively against 1,008 for Auk. Distant triangle totals and draw counts at both distances held across all 174 vessels. The remaining 168 cost rows were unchanged.

The [960 × 600](evidence/escort-mounts/compact.json) and [1440 × 900](evidence/escort-mounts/wide.json) patrol runs kept the mount at least 47 and 105 pixels respectively from the controls or screen edges in the initial camera. All twelve restored images matched their full-power hashes. Home, the clock and the return to the planner passed on each run. The [viewer checks](evidence/escort-mounts/viewer.json) cover all 174 selections, with separate lamp and mount flybys on these six ships plus Stockholm and Pohjanmaa.

The patrol captures use the combined build with main at 847c3ef0. All 2,323 tests passed. A second integration with bb550247 passed 2,327 tests. Both production builds warned about bundle size. Rendering used Chromium with SwiftShader. The [hardware probe](evidence/escort-mounts/native.json) found no confirmed native WebGL 2 adapter, so hardware frame times remain unknown.

## Reproduce

Use the repository npm dependencies, Blender 4.3.2 and Chromium. The complete rebuild now generates and packs all ten two-axis families. For a fittings-only refresh, reuse the model directory from the [Baltic build](BALTIC_NORTH.md#reproduce) and rerun the last loop of tools/eras/rebuild.sh plus its pack and anchor steps.

```sh
sh tools/eras/rebuild.sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='perry knox sovremenny kashin suffren leygues'
mkdir -p results
node tools/check-naval.mjs "$FLEET_MODELS" > results/metrics.json
node tools/fleet-scorecard.mjs results/metrics.json > results/cost.csv
node tools/deck-contact.mjs > results/contact.csv
node tools/fleet-mounts.mjs results/rigs $ships
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-viewer/check-poses.mjs
npm test
npm run build
npm run offline
TRACK_CHECK=1 CONDITION=1 OUT=results/small node tools/mount-patrol.mjs $ships
TRACK_CHECK=1 CONDITION=1 WIDE=1 OUT=results/wide node tools/mount-patrol.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/fittings.mjs results/fittings $ships
node tools/fleet-viewer/check.mjs
node tools/fleet-gpu.mjs $ships
```
