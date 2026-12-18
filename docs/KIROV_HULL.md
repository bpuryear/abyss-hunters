# Kirov 092 · Bow and waterline

![Earlier bow above and revised bow below at the same inspection angle](evidence/kirov-hull/bow.webp)

In **New patrol → Custom → Coastal drill**, choose Kirov for Transit and scenario 4 under Advanced. Use High graphics. Follow Transit in Contacts and pause at 00:03. Press P, choose Quarter and zoom in slightly for the [closer quarter](evidence/kirov-hull/tight.webp). Switch to Beam and zoom in to inspect the starboard plating. The test uses the existing camera. The normal [moving view](evidence/kirov-hull/moving.webp) is unchanged in framing.

## Evidence and interpretation

Two US Navy photographs of 092 taken in December 1989 informed this 1987 study. The [broadside, DN-SC-90-03793](https://commons.wikimedia.org/wiki/File:Kirov_class_cruiser.jpg) places the dark hawse close to the stem. A narrow strip runs between the rows of scuttles, climbs above the number and stops short of a small star. The [oblique, DN-SC-90-03791](https://commons.wikimedia.org/wiki/File:A_port_view_of_the_Soviet_nuclear-powered_guided_missile_cruiser_KIROV_at_anchor._At_upper_right_is_a_Soviet_Krivak_I_class_guided_missile_frigate_-_DPLA_-_ea93e85db0597dea5d09c7b82e682769.jpeg) shows the turn of the plating beneath the raised forecastle and a pale line just above the dark boot topping. Staining is sparse. Source photographs remain external.

Both views show the port side at anchor. The patrol ship is underway. We modeled a folded stockless anchor in each pocket, mirrored the star and kept the chain stowed. The casting, pocket depth, relief of the star, starboard arrangement and exact scuttle count are estimates. The anchor center sits 8.2 m aft of the nominal stem. The camera perspective makes the distance uncertain. We kept that position through review and rounded the lip.

![Patrol beam crop, prior above and revised below](evidence/kirov-hull/beam.webp)

## Review and revisions

The old rectangular patch sat too far aft and straight stains repeated along the bow. In the [first cut and revised pocket](evidence/kirov-hull/hawse.webp), look for the separate shank and flukes. The first cut showed triangular shading around the pocket and the thin painted side strip almost vanished. We shared normals across the plating, preserved a hard turn at the knuckle and averaged occlusion at welded corners. The [waist strip](evidence/kirov-hull/waist.webp) now has a beveled upper edge and a dark lower return. The inspector offers **Bow paint**, **Port hawse**, **Waist** and **Boot topping** at matched times and angles.

One reviewer saw the same lettered frames in Photo and the inspector alongside the historical crops. These are independent visual judgments out of ten. The reviewer saw S before the final adjustment to the strip and pennant.

| Version | Historical fit | Contrast with sea | Materials | 092 readability | Bow identity |
| --- | ---: | ---: | ---: | ---: | ---: |
| N · parent | 4 | 6 | 5 | 9 | 4 |
| R · first cut | 7 | 8 | 7 | 8 | 8 |
| S · revised | 9 | 8 | 8 | 8 | 9 |

The lighter side reduced the contrast of 092. We raised the strip above the number, muted its top highlight and darkened the steel locally. In the 1440 × 900 **plating.jpg** frame, the difference between the 95th percentile and median grayscale value around the pennant was 80 on the parent, 56 on the first cut, 62 on S and 70 after correction. The difference between median upper and wet steel increased from 13 to 38. These measurements describe one dusk frame. The broadside intentionally crops the stern.

To reproduce, convert the original JPEG to 8-bit grayscale with Pillow L. Sample the pennant box (1100,418) to (1195,458), excluding the right and bottom coordinates. Sort the values and take indices floor(.95 × count) and floor(.5 × count). Compare upper (350,424) to (980,430) with lower (350,460) to (980,465) for the two steel medians.

A separate reviewer compared the tighter quarter to a [Cold Waters publisher still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). Scale, silhouette and period identity scored 8, lighting and motion cues 7, materials 6. The subject and lighting differ. Blue-green fill flattens the superstructure. Recheck in daylight, from slightly higher up, and inspect the broad foam alongside the hull. The images cannot measure motion smoothness.

## Integration for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

Art revision 820e8e50 follows [#479](https://github.com/bpuryear/abyss-hunters/pull/479). Retain the kirov record, packer bounds, Blender sources and both regression tests. The custom side plates apply only to Kirov. The star and anchor stay visible on both detail levels. The nominal 252 × 28.5 m footprint, all ten gun stations, scanner, flag pin and existing motion tracks are unchanged. No new combat events or anchor animation. Build owns merge.

| Geometry | Prior | Revised |
| --- | ---: | ---: |
| Near triangles | 84,346 | 86,932 |
| Reduced triangles | 49,546 | 50,434 |
| Encoded characters | 1,501,336 | 1,559,148 |

[Checks](evidence/kirov-hull/checks.txt) · Blender cleared 289 frames. Packed poses agreed within 0.000006 m over 7,406,203 samples. All 64 hulls passed silhouette checks. Kirov retained 99.32% side and 100% overhead overlap at 2.4 pixels per metre. All 63 other records compare equal. The packed fleet and cover map regenerated byte for byte. A separate Kresta II rebuild through the shared planking function also reproduced its original files.

The two new tests fail against the previous hull. They raycast both sides for the red star points, fluke and shank depth, raised strip, boot paint and white stripe at both levels. Both builds passed. The branch passed 494 focused checks and 2,272 of 2,273 overall. The Moss estimate assertion at moss-hold.test.js line 78 also fails on 41c80b10. Two branch replays returned identical quarter and beam images. The original patrol, save and recovery, Economy, distant view and moving aft pair were checked separately.

A disposable integration with main e61881bf passed production and offline builds, 478 checks and both hull cameras. [Three paired CPU trials](evidence/kirov-hull/animation.json) recorded pooled medians of 73.26 ms before and 73.30 ms after per 720 poses. This is within run variation. Repeat three times on one core and discard the first two measurements in each row. Chromium used SwiftShader. Native GPU cost and distant shimmer remain open.

## Reproduce

Use a full checkout with dependencies installed, Blender 4.3.2, Node 24 and Chromium. For the inspector also generate an animated kirov.glb at 41c80b10 under /tmp/prior. To compare game frames keep the new camera and substitute the parent packed fleet in a disposable checkout. Rebuild offline before replaying.

```sh
mkdir -p /tmp/kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/kirov kirov
node tools/pack-naval.mjs /tmp/kirov kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/kirov /tmp/kirov/animated kirov
node tools/wave2/check.mjs /tmp/kirov/animated kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/kirov kirov
node tools/eastern-parity.mjs /tmp/kirov kirov
node tools/check-naval.mjs
node --test kirov-hull.test.js kirov-after.test.js kirov-gallery.test.js ak630.test.js cg47.test.js fleet-stations.test.js
git show 41c80b10:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kirov /tmp/prior.json
npm run offline
MODEL=kirov HULL_PAINT=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/live
MODEL=kirov LIVE_GALLERY=after node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/aft
MODEL=kirov node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/patrol
node tools/wave2/frigate-inspect.mjs /tmp/kirov/animated/kirov.glb /tmp/prior/kirov.glb /tmp/Compare.html orlan-hull
```
