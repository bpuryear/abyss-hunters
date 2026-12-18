# Kirov 092 · Aft AK-630 galleries

![Port at 00:03 with the same camera. Previous shelves above, raised galleries below.](evidence/kirov-after/paired.webp)

In **New patrol → Custom → Coastal drill**, select Kirov for Transit and encounter 4 under Advanced. Set graphics to High. Open Contacts and follow Transit. Pause at 00:03, press P and select **Aft AK-630 pair** to see both port guns. Use **Keep angle**, resume to [00:09](evidence/kirov-after/underway.webp), then switch boats in Photo. The original **AK-630 pair** still follows the [forward starboard mounts](KIROV_GALLERIES.md).

## What the photographs settle

The [1986 US Navy stern view](https://commons.wikimedia.org/wiki/File:Battlecruiser_Kirov_aft_section_1986.jpg) shows a clear route on the weather deck outside the tower. Our old foundations occupied that route. The [1989 port oblique of 092](https://commons.wikimedia.org/wiki/File:Kirov_class_cruiser.jpg) and [DN-SC-90-03791](https://catalog.archives.gov/id/6450657) support a deep, pale face below the guns. A small open boat and an inclined structure are visible on the port side. The [lead ship profile](https://russianships.info/pics/1144_01.gif) on [RussianShips](https://russianships.info/eng/warships/project_1144.htm) places the pair below the aft director and ahead of the two large guns.

For the 1987 fit we used one deck height on both sides. The pictures do not settle a small stagger, the exact projection of the deck, the geometry underneath or the boat’s dimensions. The gallery spans about 10 m to fit the two existing longitudinal stations and leave access around the skirts. The thin diagonal is interpreted as an inclined ladder. The port boat, its supports and stair are static. The starboard walk remains clear. The references stay external.

![Port boat and stair above, starboard access below](evidence/kirov-after/access.webp)

## Art review

The [first raised version](evidence/kirov-after/aftPair.webp) left heavy triangular webs along the lower deck edge, a faceted dome behind the pair and an empty port deck. We drew the knees inboard, moved a pipe away from the door, rounded the dome, added a lower guardrail and fitted the stair and boat. A close inspection caught a bench corner protruding through the boat. Reducing that bench from 1.18 to 1.127 m cleared the white hull. The final [starboard view](evidence/kirov-after/matched-new.webp) shows both guns above the lower rail.

One independent reviewer saw three lettered patrol frames in the same lighting. Scores are visual judgments out of ten, before the bench correction.

| Version | Historical appearance | Scale | Material | Legibility |
| --- | ---: | ---: | ---: | ---: |
| C · prior | 4 | 6 | 7 | 8 |
| K · first raised pair | 8 | 8 | 8 | 9 |
| B · revised | 9 | 8 | 8 | 9 |

A second reviewer compared [the patrol quarter](evidence/kirov-after/moving.webp) and close views to a [Cold Waters publisher still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). The ships and light differ. Period identity and silhouette scored 8, scale, light and motion cues 7, and materials 6. The sunset flattens the hull against the sea and the paint speckle repeats. Broad foam bands make the ship look smaller. Stills cannot establish animation smoothness.

## Integration for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

Art revision 8224691f follows [#478](https://github.com/bpuryear/abyss-hunters/pull/478). Carry the packed hull, revised station fingerprint, Blender sources, detail selection, Photo preset, shadow hook and tests together. The nominal 252 × 28.5 m footprint is unchanged. In game metres +X is starboard, +Y is up and −Z is forward. Blender uses +Y forward.

| Station in export order | Base in game metres | Motion |
| --- | --- | --- |
| Port 5 and 6 | (−10, 16, 57), (−10, 16, 51) | Same train and elevation keys |
| Starboard 9 and 10 | (10, 16, 57), (10, 16, 51) | Same train and elevation keys |
| 1–4 and 7–8, scanner and ensign | Unchanged | Existing large gun, forward pair, rotation and cloth behavior |

The four bases moved 3.2 m inboard and 4 m up. Each local joint is still .48 m outboard and 1.17 m above its base. The camera follows the middle of the port gallery. The single local shadow pass updates when the pose or focus changes. Build owns targeting, firing and damage events. These are watch animations.

## Verification

| Kirov | Previous | Revised |
| --- | ---: | ---: |
| Near triangles | 82,182 | 84,346 |
| Distant triangles | 46,598 | 49,546 |
| Encoded characters | 1,455,632 | 1,501,336 |

[Checks](evidence/kirov-after/checks.txt) · The distant model retains 99.32% side and 100% overhead silhouette at 2.4 pixels per metre. Retaining the rail posts, dome foundation, boat chocks and treads costs geometry at distance. Both levels passed the deck, support, motion and passage tests. All 64 hulls passed the geometry check. The 63 other records are unchanged. The fleet and cover map regenerated byte for byte.

Blender checked 289 frames. Packed positions agreed within 0.000006 m over 7,406,203 samples. All three new tests failed against the unmodified parent. The inspector switches between revisions with the same pose, orbit and playback time. Choose **Port after pair**, **Starboard after pair**, **Port boat** or **Passage**.

Production and offline builds passed. The original forward view, the new aft pair at two zoom levels, Keep angle, switching boats, reload, Economy and the distant view were replayed. At 00:03 and 00:09 two runs produced identical images. Both guns changed train and elevation. Each live sample added one shadow draw and matched the visible pose. One barrel appears nearly head-on in the preset. Drag toward the beam to inspect its length.

The art branch passed 492 focused tests and 2,270 of 2,271 overall. The Moss estimate failure at moss-hold.test.js line 78 also reproduced on 40e7ce60. The separate integration build with main 23d0273c passed both builds and all 476 selected checks. Merge remains with Build.

[Three paired CPU trials](evidence/kirov-after/animation.json) gave pooled medians of 73.37 ms before and 73.41 ms after per 720 poses. This difference falls inside run-to-run variation. Run the comparison three times pinned to one core and exclude the first two samples of each row. These are thread CPU measurements. Patrol used Chromium SwiftShader. Native GPU frame cost and distant shimmer remain unverified.

## Reproduce

Use a full checkout with dependencies installed, Blender 4.3.2, Node 24 and Chromium. For the inspector also generate an animated kirov.glb at 40e7ce60 under /tmp/prior. To compare game frames keep the new camera and substitute the parent packed fleet in a disposable checkout. Rebuild offline before replaying.

```sh
mkdir -p /tmp/kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/kirov kirov
node tools/pack-naval.mjs /tmp/kirov kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/kirov /tmp/kirov/animated kirov
node tools/wave2/check.mjs /tmp/kirov/animated kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/kirov kirov
node tools/eastern-parity.mjs /tmp/kirov kirov
node tools/check-naval.mjs
node --test kirov-after.test.js kirov-gallery.test.js ak630.test.js cg47.test.js fleet-stations.test.js
git show 40e7ce60:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kirov /tmp/prior.json
npm run offline
MODEL=kirov LIVE_GALLERY=after node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/live
MODEL=kirov GALLERY=after node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/zoom
MODEL=kirov node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/patrol
node tools/wave2/frigate-inspect.mjs /tmp/kirov/animated/kirov.glb /tmp/prior/kirov.glb /tmp/Compare.html orlan-aft
```
