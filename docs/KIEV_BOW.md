# Kiev 051 · Starboard bow, 1987

![Kiev in Coastal drill. Both AK-630 stations sit on terraces forward of the bridge.](evidence/kiev-bow/bow.webp)

From **Custom → Coastal drill → Transit → Kiev**, choose **Advanced → Encounter 4**. On High, follow Transit from Contacts. Pause at three seconds and press P. Pick **AK-630 bow pair**, then **Keep angle** and resume. The two mounts move on different phases of their existing twelve-second watch. Switch boats in Photo to release the close shadow. **AK-630** still follows one forward gun. [The aft pair](KIEV_GALLERY.md) keeps its own view.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#470](https://github.com/bpuryear/abyss-hunters/pull/470). Build owns tracking, firing and merge. This change relocates the artwork and preserves the motion keys.

## Evidence for the asymmetry

The [29 April 1986 scan, DN-SN-86-06146](https://commons.wikimedia.org/wiki/File:Aircraft_carrier_%22Kiev%22_in_1986.jpeg) puts the starboard housings above the deck at different heights near the bridge. The [elevated starboard view](https://www.navsource.narod.ru/photos/02/161/02161012.jpg) shows a cutaway, projecting lower box, side grilles and round fitting. In the [bow aerial](https://www.navsource.narod.ru/photos/02/161/02161007.jpg) the forward mount sits slightly inboard on the wider terrace. The director projects farther outboard. The [colour profile](https://www.navsource.narod.ru/photos/02/161/02161001.jpg) informed the deck paint.

The [1987 port photograph](https://commons.wikimedia.org/wiki/File:Kiev_1987_DN-SN-87-07363r.jpg) and [1988 view](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg) support a low platform on the opposite side. The port pair still needs a separate check of its stagger and longitudinal position. The photographs leave pivot coordinates, hidden supports, ports, cable runs and exact paint uncertain. The 3.10 m step is an artistic estimate at game scale.

![Same orbit and time on the two exported models. Prior above, revised below.](evidence/kiev-bow/comparison.webp)

At three seconds from the same orbit, look above 051 for the removed shelf, then left at the island for the raised pair. The comparison uses the animated GLBs. The following panels use the game renderer.

## Critique and revision

![Tracked game cameras. Prior, first terrace, low rim trial, revised terrace in reading order.](evidence/kiev-bow/trials.webp)

An independent blinded review scored placement and detail / readability against the photographs. The cameras follow the guns, so framing changes between locations.

| Trial | Scores out of 10 | Finding |
| --- | --- | --- |
| Original hull shelf | 2 / 8 | Clearly visible, wrong side arrangement |
| Tall stepped screen | 6 / 7 | Gun bases obscured and round director absent |
| Low rim and director | 8.5 / 9 | Forward gun crowds the outer corner, inboard wall looks empty |

A second blinded reviewer preferred the final terrace 7 to 6 over the low rim trial on their own scale. Moving the forward gun inward and adding a service door, ladder, braces and cables improved the impression of size. Deep recesses and railings remain sparse. Paired round ports now replace the row of rectangular openings on this section of hull.

![Photo at three seconds, live watch, single gun and quarter at 1440 by 900 before reduction](evidence/kiev-bow/patrol.webp)

The independent patrol review scored 7/10 against the [Cold Waters study](COLD_VISUALS.md) and this [Steam image](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). The backlit radar lattice, aircraft, launchers, number and wake read in the quarter view. The moving shot gives Kiev roughly 55% of the image width against about 71% in the reference. The ship and angle differ. No comparable AA close-up was available. Bright foreground foam competes with the hull. Faceted domes, even blue-grey paint and weak contact shadows still make the model feel small.

## Verification

- [Checks and game log](evidence/kiev-bow/checks.txt). Blender 4.3.2 cleared 289 frames. Across 12,058,525 moving vertex samples the largest packed position error was under 0.006 mm. The animated GLB rig check stayed under 0.008 mm. The other 63 records were unchanged. Only Kiev stations 9 and 10 moved.
- The first distance check lost the director. A local retention volume applied after station selection now keeps the dome. The test checks both levels, both steps, the open hull and the low port pair. Near triangles rose from 92,912 to 94,976 and distant from 54,098 to 55,326. Encoded geometry grew from 1,811,068 to 1,858,608 characters.
- The kept bow view made one depth draw per sampled change from 00:03 through 00:09. The replay also checked Economy, recovery and the patrol journal. Production and offline builds passed, as did 476 focused tests. The full suite passed 2,254 of 2,255 with the existing East hold estimate failure at moss-hold.test.js line 72. A disposable integration with main at e483ebce passed both builds, 460 focused tests and the live bow replay.
- [CPU trials](evidence/kiev-bow/animation.json), prior then revised in each row pair. The initial run during other checks increased from 117.71 to 124.95 ms per 720 poses. Three quieter runs gave combined medians of 104.56 and 104.00 ms. The direction varied across runs. No consistent timing win or native GPU result. To repeat, load each packed register through a separate copy of models/naval.js in one Node 24 process pinned to one CPU. Each trial sums user and system thread CPU time over 720 calls to `animateDeck(i/60,8,0,true,0)` for i from 1 to 720. Warm up in ABBA order then repeat ABBABAAB five times. The raw rows include the two warmups per version.

## Reproduce

From a full checkout with development dependencies and Blender installed, keep the prior animated GLB from 5fc4f860 if comparing. The patrol harness uses `CHROME` or /usr/bin/chromium and Playwright Core.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/decks.py -- /tmp/gallery kiev
node tools/pack-naval.mjs /tmp/gallery kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/gallery /tmp/gallery/animated kiev
node tools/wave2/check.mjs /tmp/gallery/animated kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/gallery kiev
node tools/eastern-parity.mjs /tmp/gallery kiev
node --test fleet-stations.test.js kiev-gallery.test.js ak630.test.js shtorm-watch.test.js yumashev.test.js
npm run offline
MODEL=kiev GALLERY=bow node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/photos
MODEL=kiev LIVE_GALLERY=bow node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/live
MODEL=kiev node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/patrol
node tools/wave2/frigate-inspect.mjs /tmp/gallery/animated/kiev.glb /tmp/prior/kiev.glb /tmp/Compare.html gallery
```
