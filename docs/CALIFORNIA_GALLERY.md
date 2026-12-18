# USS California CGN-36 · 1987

The previous model put two quad Harpoon racks aft of the Phalanx platforms at nearly the same height. On the real ship the pale tube ends are visible **forward and two decks down**. The higher gun positions now clear the launcher faces in both beam views.

![Port Phalanx in the running game](evidence/california-gallery/port.webp)

In **New patrol → Custom → Coastal drill**, choose California as Transit vessel and set Advanced encounter 4. Launch, follow Transit in Contacts and pause at 00:03. Press P, choose **Phalanx port** or **Phalanx starboard**, then **Keep angle** and resume. Watch the gun move above the screens. Switch boats to check that the controls clear. Kidd keeps her forward and aft labels.

## Reading the photographs

- The [5 November 1986 broadside](https://commons.wikimedia.org/wiki/File:USS_California_(CGN-36)_underway_in_the_Pacific_Ocean_on_5_November_1986_(6449880).jpg) separates the levels. The [quarter view](https://commons.wikimedia.org/wiki/File:USS_California_(CGN-36)_underway_off_the_coast_of_Southern_California_(USA)_on_5_November_1986_(6449876).jpg) helps distinguish the clipped fascia from its supporting knees.
- The [14 November 1987 overhead](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_California_(CGN-36)_underway_at_sea,_14_November_1987_(6419090).jpg) and [1987 bow view](https://commons.wikimedia.org/wiki/File:USS_California_(CGN-36)_underway_at_sea,_in_1987.jpg) anchor the period and arrangement. The [1990 detail](https://commons.wikimedia.org/wiki/File:USS_California_(CGN-36)_superstructure_on_1_May_1990_(6476712).jpg) clarifies the dark tube bodies, light faces, ribbed shield and grey screens. The later small boat under the platform needs separate dating.
- The model uses 6.65 m of separation along the hull and 6 m vertically. These are estimates fitted to the existing deckhouse. A broadside estimate puts the mount about 14 m aft of centre. The game uses 17.3 m so the rack clears the bridge. The two sides share a layout. Screen material, piping, opening and colours are interpretations. The reference images remain at their sources.

| Matched inspection at 3 s | Earlier model | Revised model |
| --- | --- | --- |
| Waist | [Original shelf](evidence/california-gallery/waist-old.webp) | [Separate decks](evidence/california-gallery/waist.webp) |
| Port | [Open rail](evidence/california-gallery/prior.webp) | [Screens](evidence/california-gallery/gallery.webp) |
| Below | [Earlier view](evidence/california-gallery/below-old.webp) | [Plate knees](evidence/california-gallery/below.webp) |

## Critique

A reviewer saw anonymous port captures of the original geometry and the first rebuild using the same Photo and enamel changes. The rebuild won for structure (7 → 8 out of 10) and framing (6 → 8). Materials stayed at 7. The launcher faces stopped competing with the gun. Against a [Cold Waters publisher still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734), the bright horizon and abrupt mountain edge still flattened the scene. Different cameras limit that comparison.

The first viewer crop cut off the radome. The final camera backs away and aims higher. A second critic flagged the blank wall beneath the platform, missing returns and low contrast on the launcher cradles. The last pass added the framed opening, drain, short returns, lashing bands, darker collars and a light bearer. The first review scores do not include these changes.

![Starboard with the raised position and the lower racks](evidence/california-gallery/starboard.webp)

## Build handoff

Follow [#480](https://github.com/bpuryear/abyss-hunters/pull/480) for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Carry the packed California record and cover together with the authoring changes, station fingerprint, packer, Photo options, light, patrol replay and viewer. The other 63 records and remaining cover maps match the parent. No change to combat, detection or ammunition. The quad racks are fixed scenery. Build retains the gameplay and merge decisions.

| Station | Previous base in game metres | Revised base |
| --- | --- | --- |
| 5 port | −7.06, 12.21, 12.4 | −7.06, 15.05, 17.3 |
| 6 starboard | 7.06, 12.21, 12.4 | 7.06, 15.05, 17.3 |

The rig preserves all six animation paths and the four other pivots. All 289 baked frames cleared in Blender. Sampled GLB and runtime positions agreed within 0.005 mm. See [checks](evidence/california-gallery/checks.txt) and [Deck detail](evidence/california-gallery/detail.webp).

| California mesh | Near triangles | Reduced triangles | Encoded characters |
| --- | ---: | ---: | ---: |
| Parent | 48,238 | 30,804 | 927,600 |
| Detailed pass | 51,998 | 36,204 | 995,660 |
| Final | 51,998 | 34,284 | 995,436 |

The final pack keeps complete gallery pieces longer than 68 cm in the local retention volumes. Small disconnected fittings drop out. Beam tests verify both sets of four caps, the shields, knees and screens at reduced detail. The near and reduced masks overlap by 99.37% in profile and 99.92% overhead at 2.4 pixels per metre. The reduced draw still costs 3,480 more triangles than the parent.

The [concurrent run](evidence/california-gallery/animation-concurrent.json) measured 66.966 → 68.873 ms per 720 animation frames. A [repeat](evidence/california-gallery/animation.json) as the patrol jobs finished gave 67.999 ms for each pooled median. Each comparison used three runs pinned to the same CPU, 20 measured blocks per version per run after two warm-ups, with both models in the same runtime. The timer is coarse. These measurements do not resolve a consistent change. Native GPU timing remains open.

Node 24 and Blender 4.3.2 rebuilt the packed fleet and cover byte for byte. Production and offline builds passed. All 499 focused tests passed. The full branch suite passed 2,277 of 2,278. The Moss clear East forecast assertion also failed on 8e8804d7. All five new tests failed against the earlier branch and passed here.

Chromium SwiftShader at 1440 × 900 followed each beam through [00:09 underway](evidence/california-gallery/moving.webp), checked one shadow draw on each advancing frame and none on paused repeats, then switched boats. The ordinary patrol checked both Mk 13 views, return and distant detail. A [disposable fleet preview](evidence/california-gallery/main.webp) against main a94a3e4c built successfully, passed 483 checks and repeated the live port run. This used the adapted fleet preview with art records and the selector changes applied to that main snapshot. It leaves main untouched.

Review the two anonymous port frames [A](evidence/california-gallery/blind-a.webp) and [B](evidence/california-gallery/blind-b.webp) for the first comparison. B is the first rebuild.

## Reproduce

Use a full checkout with dependencies installed. For the optional last line, build the animated parent from 8e8804d7 in a separate tree and put its GLB in /tmp/prior.

```sh
mkdir -p /tmp/cgn36/animated
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cruisers.py -- /tmp/cgn36 california
node tools/pack-naval.mjs /tmp/cgn36 california
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/cgn36 /tmp/cgn36/animated california
node tools/wave2/check.mjs /tmp/cgn36/animated california
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/cgn36 california
node tools/eastern-parity.mjs /tmp/cgn36 california
node tools/check-naval.mjs
node --test california-gallery.test.js cg47.test.js fleet-stations.test.js kidd-gallery.test.js deck-cover.test.js
git show 8e8804d7:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs california /tmp/prior.json
npm run build
npm run offline
MODEL=california node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn36/patrol
LIVE_PHALANX=Port MODEL=california node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn36/port
LIVE_PHALANX=Starboard MODEL=california node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn36/starboard
node tools/wave2/frigate-inspect.mjs /tmp/cgn36/animated/california.glb /tmp/prior/california.glb /tmp/Compare.html california
```
