# Kirov 092 · Forward AK-630 galleries

![The earlier and enclosed galleries at 00:03, viewed with the same camera](evidence/kirov-galleries/pair.webp)

Choose **New patrol → Custom → Coastal drill**. Select **Kirov** for Transit and encounter 4 under Advanced. Use High graphics. Follow Transit in Contacts. Pause at 00:03, press P and select **AK-630 pair**. Both starboard guns are visible at once. Keep angle and resume through [00:09](evidence/kirov-galleries/underway.webp). Reopen Photo and switch boats to leave the view.

The original [Kirov](KIROV.md) used a narrow shelf on four exposed supports. The same new camera was applied to both meshes above. The revised forward galleries have continuous sloping sides, a higher clipped platform aft and a clear apron forward. A rack of four longitudinal raft cases sits immediately behind each enclosure. The deck rail now ends at each wall. The [aft gallery follow-up](KIROV_AFTER.md) supersedes the four aft base positions below.

## Photographs and interpretation

The [1 October 1985 starboard view, DN-SN-86-00676](https://commons.wikimedia.org/wiki/File:Kirov_forward_launchers.jpg) resolves the stepped deck, apron and two-by-two raft arrangement next to the long launcher covers. This view predates the modeled pennant. [DN-SC-90-03791](https://catalog.archives.gov/id/6450657) and [DN-SC-90-03793](https://commons.wikimedia.org/wiki/File:Kirov_class_cruiser.jpg) show the port face on 092 in December 1989. The side is pale and continuous below the thin rail. There are dark openings and narrow vertical details.

![Starboard and port in the offline inspector](evidence/kirov-galleries/profiles.webp)

The 1987 fit is an interpretation between these dates. Neither view establishes surveyed dimensions or identical details on both sides. The gallery wall angle, exact drains, pipes, pale pedestal covers, case supports, wear and mirrored fittings are estimates. The source photographs remain external.

## Independent review

The first critic found the [initial platform](evidence/kirov-galleries/trial.webp) too boxy. Its end ran out of frame, the dark bases looked like cages and three rectangular stains repeated. We opened up the framing, widened the upper facets, lightened the four forward pedestals and tapered the streaks. A second reviewer scored anonymous in-game frames against the photos at 00:03 and 00:09. Scores are subjective out of ten. The first trial used the closer framing, which affected its legibility.

| Version | Historical likeness | Material | Legibility |
| --- | ---: | ---: | ---: |
| V · Prior | 4 | 6 | 7 |
| F · First enclosure | 7.5 | 7 | 8 |
| P · Revised | 9 | 8 | 9 |

The revised skirts lost some of the faint vertical seams the reviewer saw in the photo. The [underway view](evidence/kirov-galleries/moving.webp) also exposes limits in the material and water work. A separate reviewer compared it with the [Cold Waters study](COLD_VISUALS.md) and a [daylight still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). Tall towers, the lattice scanner, red decks and stepped gun positions distinguish Kirov. Rails, ladders and rafts establish scale. The running ship spans roughly 55% of the viewport against 71% in the reference. Large waves, even lighting, repeated speckling, angular canisters and the new triangular streaks still detract from scale. The reference shows a different ship under different light. The stills alone cannot establish motion smoothness.

## Integration for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

Art revision af72ca54 follows [#477](https://github.com/bpuryear/abyss-hunters/pull/477). Carry the Blender modules, optional AK-630 skirt, rail termination, selective packer, kirov record, Photo camera and shadow hook together. The hull remains 252 × 28.5 m nominal. Positions are in metres with +X starboard, +Y up and −Z forward. Blender uses +Y forward.

| Station | Base and pivot | State |
| --- | --- | --- |
| AK-100 1–2 | X 0, Y 8.25 and 12, Z 78 and 67. Joint 2.3 up and .22 aft. | Existing train and elevation |
| Forward AK-630 3–4 and 7–8 | X ±13.2, Y 12.62 and 12, Z −40 and −46. Joint .48 outboard and 1.17 up. | Existing staggered tracks on new galleries |
| Aft AK-630 5–6 and 9–10 | X ±13.2, Y 12, Z 57 and 51. Same joint offsets. | Existing tracks and foundations |
| Scanner and ensign | Scanner at (0, 40.7, −12), hoist at (0, 10.76, 125.5) | Existing rotation and cloth |

The animated GLB contains 22 channels in a 12-second Scene clip. The paired camera selects the two starboard positions, borrowing one local shadow pass. Pausing holds the pose. Economy, loss and distance of at least 900 m select rest. The four forward pedestals and other new fittings are static. This pass adds no combat targeting, firing or damage events. Build owns those systems and merge.

## Verification

| Mesh | Prior | First enclosure | Revised |
| --- | ---: | ---: | ---: |
| Near triangles | 80,242 | 82,706 | 82,182 |
| Reduced triangles | 43,926 | 47,134 | 46,598 |
| Encoded characters | 1,414,452 | 1,461,588 | 1,455,632 |

[Checks](evidence/kirov-galleries/checks.txt) · The reduced mesh retains 99.32% of the side silhouette and 100% overhead at 2.4 pixels per metre. It costs 2,672 additional triangles compared with the prior version. Short raft cradles and rail sections are explicitly retained. All 64 hulls passed the fleet geometry check. The packed fleet and cover map regenerated byte for byte, including a separate Yumashev rebuild using the shared AK-630 source. All 63 other records are unchanged.

Blender checked 289 frames. All ten base and joint definitions, the scanner and the ensign pin are unchanged. Packed positions agreed within 0.000006 m across 7,404,758 samples. All three new tests failed on the unmodified parent. The new hull passes the side, apron, step, cradle and shadow tests.

Production and offline builds passed. The patrol covered both pair zooms, live playback, subject switching, the single gun, quarter, aft deck, reload, Economy and the distant mesh. The two runs produced identical images at 00:03 and 00:09. Both guns changed train and elevation. Each one-second sample matched the visible and shadow poses. The branch passed 489 focused checks and 2,267 of 2,268 overall. The Moss estimate assertion at moss-hold.test.js line 78 also fails on 88ddd20b. A disposable preview against main a2542c82 passed both builds, 473 checks and live paired playback. Merge remains pending.

[Three paired CPU trials](evidence/kirov-galleries/animation.json) measured 81.04 → 75.13 ms for 720 poses. Repeat three times pinned to one core. Discard two warmups per row and take the median of 60 measurements per version. This measures thread time for deck animation. Other builds and captures ran concurrently. The result cannot establish an improvement in overall frame time. Chromium used SwiftShader. Native GPU cost remains unverified.

## Reproduce

Use a full checkout with dependencies installed, Blender 4.3.2, Node 24 and Chromium. For the inspector also generate an animated kirov.glb at 88ddd20b under /tmp/prior. To compare game frames keep the new camera and substitute the parent packed fleet in a disposable checkout. Rebuild offline before replaying.

```sh
mkdir -p /tmp/kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/kirov kirov
node tools/pack-naval.mjs /tmp/kirov kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/kirov /tmp/kirov/animated kirov
node tools/wave2/check.mjs /tmp/kirov/animated kirov
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/kirov kirov
node tools/eastern-parity.mjs /tmp/kirov kirov
node tools/check-naval.mjs
node --test kirov-gallery.test.js ak630.test.js cg47.test.js fleet-stations.test.js
git show 88ddd20b:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kirov /tmp/prior.json
npm run offline
MODEL=kirov LIVE_GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/live
MODEL=kirov GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/zoom
MODEL=kirov node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/kirov/patrol
node tools/wave2/frigate-inspect.mjs /tmp/kirov/animated/kirov.glb /tmp/prior/kirov.glb /tmp/Compare.html orlan
```
