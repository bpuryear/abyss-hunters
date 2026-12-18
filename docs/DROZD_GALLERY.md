# Vice-Admiral Drozd 097 · Four housings and an open boat bay

![Kresta I on passage in Coastal drill](evidence/drozd-gallery/quarter.webp)

Choose **Custom → Coastal drill → Transit → Kresta I**. Set **Advanced → Encounter 4** and High graphics. Follow Transit through Contacts, pause at 00:03 and press P. Select **AK-630 pair**, keep the angle and resume through 00:09. The single **AK-630** camera follows the forward starboard housing. Switch subjects to release the close shadow.

![Starboard pair at 00:03 and 00:09](evidence/drozd-gallery/watch.webp)

## What the photographs changed

[Original and revised galleries at a matched pose](evidence/drozd-gallery/profile.webp). The [previous fit](KRESTA_WATCH.md) gave each side one enclosed gun. The [29 January 1985 aerial](https://navsource.narod.ru/photos/02/158/02158011.jpg) resolves two on the port shelf between the boats and missile recess. The paired flared feet and light roofs repeat on the [6 March 1986 starboard quarter, DN-SN-86-04168](https://commons.wikimedia.org/wiki/File:Vitse-admiralDrozd1986a.jpg). The [2 April aerial](https://navsource.narod.ru/photos/02/158/02158016.jpg) places the shelf well forward of the boat cradles. All four housings now turn and elevate independently.

The [Project 1134 register](https://russianships.info/boevye/1134.htm) lists two AK-630s and two 45 mm mounts. A [ship-specific account](https://ru.wikipedia.org/w/index.php?oldid=147536928) lists four AK-630M mounts without an inline source. The [English account](https://en.wikipedia.org/wiki/Soviet_cruiser_Vitse-Admiral_Drozd) also reports four after refit. We could not check its cited print source. The photographs are stronger evidence for four enclosed positions than for the precise variant. We used the game's AK-630 miniature and retained the separate open mounts provisionally. The [pennant study](KRESTA.md) explains carrying 097 into early 1987.

![Port boats and starboard launch, same clock in the offline GLB viewer](evidence/drozd-gallery/boats.webp)

The [1986 broadside](https://navsource.narod.ru/photos/02/158/02158014.jpg) shows the recess and angled supports. The first trial still filled that space with a wall. The revision cuts the bay back to the inboard casing. Two open craft sit on separate levels to port. A cabin launch rides on the starboard cradles. The exact launch profiles, internal supports, strops, drain stains and fittings in shadow are estimates. The weathered face, posts and cradles now survive distance reduction. The tests cast rays through the bay and across each drain at both levels.

## Animation handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

The art asset at 9231dd82 follows [#473](https://github.com/bpuryear/abyss-hunters/pull/473). Source geometry is in tools/wave2/drozd.py and watch keys in coastal.py. The game uses metres with +X starboard, +Y up and −Z forward. The Blender bow points along +Y. Positions below use game axes and one-based station numbers.

| Component | Position and pivot | Disposition |
| --- | --- | --- |
| Volna 1–2 | Centreline at height 8.41, Z −46 and 38. Pivot offset 3.29 up. | Both retained, ambient watch |
| AK-725 3–4 | X ±6, height 8.41, Z 20. Offset .22 out and 1.47 up. | Both retained, ambient watch |
| AK-630 5–8 | X ±6.21, height 10.74, Z −8 and −12.44. Port aft then forward, then starboard in the same order. Offset .48 out and 1.17 up. | Four ambient watches supersede the two at Z −10.21 |
| Ensign | Hoist near (−8.37, 23.33, −6) | Existing two-second cloth cycle on the near hull |
| Open mounts, launch containers, rocket fans, torpedo banks, radars, boats and screws | Fixed on this variant | Static. No new aim, fire, boat handling or damage clips |

The eight stations use the existing animateDeck call. Each housing turns around local Y. Outboard sleeves pivot about local Z, fore and aft guides about local X. The 12-second patrol clock drives the watch. A pause holds its pose. Economy, range of 900 m or more and nonzero loss select rest. Leaving rest samples the current time. High graphics use the full hull inside 650 m and the reduced hull beyond, with a full-detail override for a pinned inspection. There is no separate wreck pose. Art owns meshes, rig and anchors. Build owns combat, damage state and merge. Integration into main remains pending.

## Independent review

![First trial, open bay and final. Close on the left and wide on the right](evidence/drozd-gallery/trials.webp)

- One blind reviewer scored the closed and open bays 6 and 8 for period fit, 4 and 8 for small craft and 6 and 8 for hull support. Wide muzzle clarity fell from 8 to 7. The forward barrel overlapped the stair rail.
- We shortened the cradle beams, recessed the open boats, added strops, softened drain streaks and staggered the watch poses. A fresh reviewer compared the second and third trials. Close clarity went from 7 to 9 and wide from 6 to 9. Both scores compare still frames at 00:03. The launch windows and blank cabin wall remain weak.
- Against a [Cold Waters promotional still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734), a reviewer gave our silhouette 8.5, sea contact 8 and materials 6.5. The pose change scored 9 close and just 3 at full-ship distance. The waterline looks too even and vertical surfaces merge. Different lighting and ship types limit this comparison.

## Verification

- [Recorded checks](evidence/drozd-gallery/checks.txt). Blender 4.3.2 cleared 289 frames. Maximum GLB rig error was below 0.006 mm. The packed model stayed within 0.003 mm across 7,140,901 comparisons. The exported Scene clip has 17 channels for House1–8, Barrel1–8 and the Soviet ensign. All 16 moving geometry ranges reset and recovered at both detail levels in a separate driver check.
- [Daylight views](evidence/drozd-gallery/daylight.webp). All 29 station images were unique. Play, pause, seek, recenter and the narrow layout passed. The single and pair patrol views held through 00:09 with one depth draw per sampled update. The normal replay checked save, Economy, reload, both Volna positions, the twin gun and the selected AK-630.
- Production and offline builds passed. The art branch passed 482 focused checks and 2,260 of 2,261 full tests. The Moss East estimate test also failed on c7c67d90 expecting “Possible finish 22:33”. A [temporary assembly on main](evidence/drozd-gallery/main.webp) at bb4b2ed6 passed both builds, 466 focused checks and the moving pair replay.
- Near triangles increased from 56,776 to 62,656 and reduced triangles from 31,216 to 35,928. Encoded length increased by 119,128 characters. All 63 other records and the deck cover file were unchanged.
- [Three paired CPU trials](evidence/drozd-gallery/animation.json) on Node 24.22.3 increased from 64.00 to 71.99 ms per 720 poses, roughly 12.5% or 0.011 ms extra per animated update. Repeat the comparison below three times pinned to a single CPU. Discard the two warmups in each row, then take the pooled median of 60 measurements per version. This measures the animation routine only. Chromium used SwiftShader. Native GPU cost remains unknown.

## Reproduce

Use a full checkout with development dependencies, Blender 4.3.2 and Chromium. For the inspector keep the animated kresta1.glb from c7c67d90 in /tmp/prior. Compare the two sides at the same time and drag to confirm the camera stays put on switching models.

```sh
mkdir -p /tmp/drozd
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/drozd kresta1
node tools/pack-naval.mjs /tmp/drozd kresta1
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/drozd /tmp/drozd/animated kresta1
node tools/wave2/check.mjs /tmp/drozd/animated kresta1
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/drozd kresta1
node tools/eastern-parity.mjs /tmp/drozd kresta1
node --test cg47.test.js fleet-stations.test.js kresta-watch.test.js ak630.test.js deck-cover.test.js
git show c7c67d90:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kresta1 /tmp/prior.json
npm run offline
MODEL=kresta1 GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/drozd/photos
MODEL=kresta1 LIVE_GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/drozd/live
MODEL=kresta1 LIVE_KRESTA=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/drozd/single
MODEL=kresta1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/drozd/patrol
node tools/wave2/phalanx-study.mjs /tmp/drozd/Stations.html --ak630
node tools/wave2/ak630-inspect.mjs /tmp/drozd/Stations.html /tmp/drozd/stations
node tools/wave2/frigate-inspect.mjs /tmp/drozd/animated/kresta1.glb /tmp/prior/kresta1.glb /tmp/Compare.html drozd
```
