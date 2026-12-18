# USS Virginia CGN-38 · Bridge and beam platforms

![Port Phalanx at the three-second pause](evidence/virginia-gallery/port.webp)

In **New patrol → Custom → Coastal drill**, select Virginia for Transit and set Advanced encounter 4. Launch, follow Transit in Contacts and pause at 00:03. Press P, choose **Phalanx port** or **Phalanx starboard**, then **Keep angle** and resume. Watch the gun train above the open railing. Switch boats to verify the angle clears.

## The photograph that changed the model

The [1 November 1985 broadside](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image023.jpg) shows daylight below the gun. The earlier platform sat 2 cm above a solid block. It had a single line of raft cases above the walkway. The rebuild puts slim columns under the gun and hangs ten pale cases in three tiers along each side. The two lowest cases sit aft.

The [high angle](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image027.jpg) and [opposite quarter](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image021.jpg) show clipped outer corners, a passage to the house, the stair down toward the bow and a smaller shelf below. A [1991 underway view](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image019.jpg) still shows this arrangement. The [ship gallery](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia.htm) provides dates and context. The photographs bracket the game year. Post counts, dimensions, colours, case spacing and the mirrored fittings are estimates.

The old forward rack projected through the railing. The 1985 frames appear empty. The 1991 image and [1994 broadside detail](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image013.jpg) show a loaded crossed pair rising inboard. The game uses that appearance and offsets the two racks along the ship. The load and which side sits forward remain uncertain for 1987. The bridge face, doors and guard rails follow the same photographs. No reference photographs are bundled.

| At 3 seconds | Earlier model | Revised model |
| --- | --- | --- |
| Waist | [Single row](evidence/virginia-gallery/waist-old.webp) | [Stepped banks](evidence/virginia-gallery/waist.webp) |
| Phalanx | [Outer rail](evidence/virginia-gallery/prior.webp) | [Stair and rail returns](evidence/virginia-gallery/gallery.webp) |
| Support | [Solid block](evidence/virginia-gallery/below-old.webp) | [Open landings](evidence/virginia-gallery/below.webp) |
| Forward racks | [Outer corners](evidence/virginia-gallery/rack-old.webp) | [Crossed pair](evidence/virginia-gallery/rack.webp) |

## Critique and changes

A blind reviewer compared the first rebuild [X](evidence/virginia-gallery/blind-x.webp) with the original [Y](evidence/virginia-gallery/blind-y.webp) against the Navy photos. Recognition and depth each went from 6 to 8 out of 10. Materials stayed at 6. The empty walls and angular boats still looked simplified. A separate reviewer caught a brace crossing a doorway, hovering davit feet and gaps in the wing shields. The final pass moved the door, seated the davits, narrowed the inner support and added braces, pipes and a rail across the drop. The scores predate that pass.

The [first live angle](evidence/virginia-gallery/initial.webp) looked nearly straight down both barrels. The two new angles look aft from the bow so the barrel and its elevation are visible against the ship. Compare [starboard paused](evidence/virginia-gallery/starboard.webp) and [underway](evidence/virginia-gallery/moving.webp).

### Underway comparison

A second blinded pair used crops of [Sea Power's publisher still of hull 38](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_46e5d526c24acee6682f9ceadb9038ad14605ca3.1920x1080.jpg?t=1797431434) and the [Abyss transit at three seconds](evidence/virginia-gallery/transit.webp). The reviewer saw the crops without titles. The ships face opposite directions. Sea Power has a closer daylight camera and Abyss has a sunset. This is a preference test on two stills.

| Criterion out of 10 | Sea Power | Abyss |
| --- | ---: | ---: |
| Silhouette and rigging | 9 | 8 |
| Material depth | 9 | 6.5 |
| Ship and water contact | 8.5 | 8 |
| Atmosphere | 8 | 9 |

Sea Power won the comparison. In the Abyss frame the sun lights the ocean but the bridge and steel sides read as uniformly cool. Next, test warm highlights on the sunward edges and deeper shading under the platforms from the standard follow camera. Compare both beams in daylight and at sunset, with and without damage. Preserve the existing single hull draw.

The visible broadside is backlit, so a cool face alone does not establish a lighting error. At ordinary follow range, weathering.js fades the baked deck shading with the fine plate seams. The first experiment should vary only that fade. Check for flicker alongside contact shadow strength before trying any colour change.

## Build handoff for #215 and #397

Stacked on [#481](https://github.com/bpuryear/abyss-hunters/pull/481). Take Virginia's packed record, deck cover, Blender modules, packer, Photo changes and viewer together. Stations 5 and 6 stay at ±7.65, 14.72, 7.5 in game coordinates. All six pivots and their paths match the parent. The forward racks and raft banks are static visual art. Build owns combat and merge.

| Mesh | Near triangles | Reduced triangles | Encoded characters |
| --- | ---: | ---: | ---: |
| Previous | 47,904 | 26,328 | 928,408 |
| Final | 52,962 | 32,138 | 1,026,264 |

Retaining the stacks, open platforms, pillars and treads brought the reduced mesh to 33,354 triangles. Dropping individual loops and small grips on the rotating housings saved 1,216. The reduced draw still adds 5,810 over the parent. At 2.4 pixels per metre the near and reduced masks overlap by 99.02% in profile and 100% overhead. The tests check the visible case count per row, the open gap between cases, the column contacts, both barrel groups, the training rings and support beneath all eight rack corners.

All 289 frames cleared in Blender 4.3.2. The maximum sampled GLB versus runtime position difference was below 0.004 mm. Regeneration matched the packed register and cover exactly. All other 63 records stayed unchanged. A separate export of California and Long Beach using the shared helpers also matched the parent. [Verification log](evidence/virginia-gallery/checks.txt)

The production and offline builds passed along with 504 focused checks. The full suite passed 2,282 of 2,283. The Moss clear East estimate assertion failed on both 61796397 and this branch. The five new Virginia tests all failed on that parent and passed here.

Chromium at 1440 × 900 with SwiftShader followed both beams for six seconds after the pause, verified shadow refresh and the camera reset on switching subjects, and ran the standard patrol including the forward Mk 26. Three offline builds matched. A [disposable main preview](evidence/virginia-gallery/main.webp) with the fleet applied to 07e7c6aa passed 488 tests and repeated the live port run. Main remains unchanged.

Each CPU comparison used three runs pinned to core 4, using both assets in one runtime. Each run measured 20 blocks of 720 frames per version after two warm-ups. Pooled medians were 67.943 → 69.353 ms [during other checks](evidence/virginia-gallery/animation-concurrent.json) and 59.999 → 60.000 ms [after those jobs ended](evidence/virginia-gallery/animation.json). This measures animation work only. The repeat does not resolve a meaningful CPU change. Native GPU measurement remains open.

## Reproduce

Use a full checkout and installed dependencies. For the last step, generate the prior animated GLB in a separate tree at 61796397 and place it in /tmp/prior.

```sh
mkdir -p /tmp/cgn38/animated
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cruisers.py -- /tmp/cgn38 virginia
node tools/pack-naval.mjs /tmp/cgn38 virginia
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/cgn38 /tmp/cgn38/animated virginia
node tools/wave2/check.mjs /tmp/cgn38/animated virginia
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/cgn38 virginia
node tools/eastern-parity.mjs /tmp/cgn38 virginia
node tools/check-naval.mjs
node --test virginia-gallery.test.js california-gallery.test.js cg47.test.js fleet-stations.test.js kidd-gallery.test.js deck-cover.test.js
git show 61796397:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs virginia /tmp/prior.json
npm run build
npm run offline
MODEL=virginia node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn38/patrol
LIVE_PHALANX=Port MODEL=virginia node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn38/port
LIVE_PHALANX=Starboard MODEL=virginia node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn38/starboard
node tools/wave2/frigate-inspect.mjs /tmp/cgn38/animated/virginia.glb /tmp/prior/virginia.glb /tmp/Compare.html virginia
```
