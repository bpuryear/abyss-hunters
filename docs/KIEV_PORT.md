# Kiev 051 · Port bow, 1987

![Port gallery just behind the pennant number in Coastal drill](evidence/kiev-port/port.webp)

**Custom → Coastal drill → Transit → Kiev**. Choose **Advanced → Encounter 4** and follow Transit from Contacts on High. Pause at 00:03, press P and choose **AK-630 port pair**. Keep the angle and resume to see the two guns turn independently. In Photo, compare **AK-630 bow pair** on [the island](KIEV_BOW.md) and **AK-630 aft pair** on [the opposite quarter](KIEV_GALLERY.md). Switching subjects resets the camera and close shadow.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#471](https://github.com/bpuryear/abyss-hunters/pull/471). Build owns engagements and merge. The movement here is a watch animation.

## What changed

![Prior above, revised below. Same Port bow camera and time on the animated exports.](evidence/kiev-port/compare.webp)

The old port shelf sat ahead of 051. The [1987 aerial, DN-SN-87-07363r](https://commons.wikimedia.org/wiki/File:Kiev_1987_DN-SN-87-07363r.jpg) places it behind 051 alongside the rear launcher bank. The old flight deck covered that entire area. Moving the leading edge aft exposed the right stretch of hull. The deck markings, parked aircraft and last supporting web stay behind the rounded return.

- The [1987 close view](https://www.navsource.narod.ru/photos/02/161/02161006.jpg) shows a doorway, paired ports, an angular director and a narrow railed walkway. Two small brackets project from deep outer faces. The [second port view](https://www.navsource.narod.ru/photos/02/161/02161008.jpg) suggests an approximately level floor with the aft mount farther outboard.
- The [29 April 1986 view, DN-SN-86-06145](https://commons.wikimedia.org/wiki/File:Aircraft_carrier_%22Kiev%22_in_1986_(2).jpeg) shows the light upper rails and inboard director shelf. The [1988 photograph](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg) resolves only the aft gun.
- The two stations sit 6 m apart longitudinally in game space. The aft mount projects 2.83 m farther outboard. Exact positions, equal heights, supports, colour, porthole spacing forward of the photographs and fittings in shadow are estimates.

## Visual review

![Game trials in reading order. First box, furnished shelf, deeper step and final supported walkway.](evidence/kiev-port/trials.webp)

One blinded review scored the first box 8/10 for placement, 5 for identity and 9 for readability. The furnished shelf reached 8, 8 and 9. At the new gallery camera, the old platform was outside the frame. The matched Port bow view above shows the old mounts fairly.

A second reviewer preferred the lower, deeper platform with greater stagger, 7.5 to 6.5. The connecting walkway, pipes and lockers helped establish scale. The final pass angled the director farther up, deepened its housing and added supports and contact shading below the walkway and fittings. The matching camera moved about half a metre between the middle and final trials.

![Oblique check on the Cyrillic name. Broken strokes on the left, subdivided strokes on the right.](evidence/kiev-port/name.webp)

Viewing along the hull exposed a separate defect on both versions. The long strokes of КИЕВ crossed a bend in the plating. Each stroke now follows the hull in short projected strips like the larger 051.

## Patrol result

![Whole carrier from the port bow in Photo](evidence/kiev-port/quarter.webp)

A final independent review scored patrol readability and scale 8/10 each, lighting 7 and materials 6. At half resolution 051 and the shelf are distinct. The two guns blend into the deck. Doors, rails and the ladder convey size in close-up. The director still looks faceted. The fairly uniform paint streaks, weak contact shadows under aircraft and bright foam deserve another pass.

![Port pair in Photo and underway, then normal starboard views at patrol distance](evidence/kiev-port/patrol.webp)

The standard follow view looks at starboard. The additional port angle comes from rotating Beam in Photo at the same three-second pause. The [Cold Waters study](COLD_VISUALS.md) and [Steam escort view](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734) guided the review. Stronger daylight contrast and tighter framing favour the escort. The different ships, lighting and absence of a matched gallery view prevent a direct competitive ranking.

## Verification

- [Captured checks](evidence/kiev-port/checks.txt). Blender 4.3.2 cleared 289 frames. The packed animation stayed within 0.006 mm of the rig across 12,060,548 moving vertex comparisons. Maximum GLB rig error was under 0.008 mm.
- Only stations 5 and 6 changed position. The other 63 records, all Kiev motion keys and deck cover data were unchanged. The first distance test caught the missing port director. Both directors now retain their geometry after the packing tool counts the gun groups. The tests cover the two cheeks, relocated stations, clear space above the guns, shelf and director at both distances.
- Near triangles increased from 94,976 to 95,700 and distant from 55,326 to 55,612. The encoded payload increased from 1,858,608 to 1,881,252 characters. The kept angle used one depth draw per sampled update. The replay checked that both housings and barrels moved, then switched subjects. Economy and reload kept the same patrol journal.
- The production and offline builds and 477 focused checks passed. The full suite passed 2,255 of 2,256. The Moss East hold estimate test also failed on the previous assets at c8bd4771. It expected “Possible finish 22:33”.

- [Three paired CPU trials](evidence/kiev-port/animation.json) used the [same method as the starboard pair](KIEV_BOW.md#verification) on Node 24.22.3, with c8bd4771 as the baseline. Both pooled medians were 107.98 ms per 720 poses. The largest change in a per-run median was 0.024 ms. The Chromium tests ran in software. Native GPU cost remains unmeasured.
- A [temporary integration with main](evidence/kiev-port/main.webp) at 09a5fdff passed both builds, 461 focused tests and the port replay through subject switch. Its first build failed because the old art dependencies lacked Barlow Condensed. The rerun supplied the cached font in the temporary dependency directory.

The [three live cameras at 00:09](evidence/kiev-port/underway.webp) all retained their moving pair and reset to Quarter after switching subjects.

## Reproduce

From a full checkout with development dependencies and Blender installed, keep the prior animated GLB from c8bd4771 if comparing. The patrol harness uses `CHROME` or /usr/bin/chromium and Playwright Core.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/decks.py -- /tmp/gallery kiev
node tools/pack-naval.mjs /tmp/gallery kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/gallery /tmp/gallery/animated kiev
node tools/wave2/check.mjs /tmp/gallery/animated kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/gallery kiev
node tools/eastern-parity.mjs /tmp/gallery kiev
node --test cg47.test.js fleet-stations.test.js kiev-gallery.test.js ak630.test.js shtorm-watch.test.js yumashev.test.js
npm run offline
MODEL=kiev GALLERY=port node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/photos
MODEL=kiev LIVE_GALLERY=port node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/live
MODEL=kiev LIVE_GALLERY=bow node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/starboard
MODEL=kiev LIVE_GALLERY=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/aft
MODEL=kiev node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/patrol
node tools/wave2/frigate-inspect.mjs /tmp/gallery/animated/kiev.glb /tmp/prior/kiev.glb /tmp/Compare.html gallery
```
