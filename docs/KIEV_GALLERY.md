# Kiev 051 · Starboard quarter

![Kiev, starboard aft gun pair and boat bays in Coastal drill](evidence/kiev-gallery/refit-galleryWide.webp)

Kiev now carries two offset gun platforms with separate shelters. Sloping faces return to the hull, and a steel partition follows the step between the gun axes. The starboard boat bays hold two upper launches and two covered boats in cradles. Short banks of raft canisters follow the edge of the flight deck.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#464](https://github.com/bpuryear/abyss-hunters/pull/464). Carry the packed Kiev record, camera and shadow changes together. Build retains control of engagements and merge.

## Find the pair

Choose **Custom → Coastal drill → Transit → Kiev** and **Advanced → Encounter 4**. On High, follow Transit from Contacts. Pause at three seconds and press P. Choose **AK-630 aft pair**, then **Keep angle** and resume. Look at the different timing of the two housings and sleeves. Return to Photo and switch boats to release the close shadow and return to Quarter. The existing **AK-630** preset still shows the forward gun.

| Matched game view | Prior geometry | Refit |
| --- | --- | --- |
| Aft pair | [Prior](evidence/kiev-gallery/control-gallery.webp) | [Refit](evidence/kiev-gallery/refit-gallery.webp) |
| Wider quarter | [Prior](evidence/kiev-gallery/control-galleryWide.webp) | [Refit](evidence/kiev-gallery/refit-galleryWide.webp) |

[Underway at 00:09](evidence/kiev-gallery/live-underway.webp) · [Normal patrol](evidence/kiev-gallery/nav-moving.webp) · [Quarter](evidence/kiev-gallery/nav-quarter.webp) · [Beam](evidence/kiev-gallery/nav-beam.webp)

## Reading the photographs

- The [US Navy starboard quarter, 7 April 1980, NARA 6406991](https://commons.wikimedia.org/wiki/File:An_elevated_starboard_quarter_view_of_the_Soviet_aircraft_carrier_KIEV_(CVHG)_underway_-_DPLA_-_6e2cdc9eed7af1b367114bd6fb90d63f.jpeg) shows two pale launches above covered boats, a central support, a narrow row of raft containers and clusters of rectangular openings. This earlier view places a small platform very near the stern. It cannot settle the layout of all eight mounts in 1987.
- The [starboard bow, 29 April 1986, DN-SN-86-06146](https://commons.wikimedia.org/wiki/File:Aircraft_carrier_%22Kiev%22_in_1986.jpeg) shows 051 with dark recesses and pale fittings beneath the rail. The [1987 port view](https://commons.wikimedia.org/wiki/File:Kiev_1987_DN-SN-87-07363r.jpg) informed the existing stagger. The [1988 port view](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg) informs the deck palette.
- The refit retains the [existing gun pivots](AK630.md) and fits the launches abaft the starboard aft pair. The position of the bays relative to the guns, partition, access doors, cradles, vent spacing and paint are interpretations. A dark backing and projecting frames preserve a continuous hull behind the sheltered boats. The boats stay stowed. The guns follow the original 12-second inspection animation. The new view adds no targeting or firing logic.

## Two independent reviews

Each reviewer received unlabeled matched views and period photos. Scores are shape, believable detail and clarity out of ten. Reviewers and camera angles changed between rounds. Compare scores within a row only.

| Review | Prior | New | What changed |
| --- | --- | --- | --- |
| [First angle](evidence/kiev-gallery/first-gallery.webp) · [wide](evidence/kiev-gallery/first-galleryWide.webp) | 5 / 6 / 7 | 8 / 8 / 9 | The reviewer preferred the divided shelf but flagged black triangular streaks and blocky boats. |
| Final angle | 6 / 5 / 8 | 9 / 8 / 9 | Both guns remained distinct in the wide view. The bay edges still look square and the lifting gear is difficult to read. |

The second pass removed the triangular marks, added cradles and gunwales, tapered the canvas, moved the fixed shelf into the hull wear pass and turned the camera to show both sleeves against the dark bulkhead. No blind win is claimed at normal patrol distance.

The offline comparison starts at **Aft pair**. Pause at three seconds, orbit and switch between [Prior](evidence/kiev-gallery/rotated-old.webp) and [Refit](evidence/kiev-gallery/rotated-new.webp) with the same orbit and time. Inspect [Boat bays](evidence/kiev-gallery/inspect-boats.webp), [Raft banks](evidence/kiev-gallery/inspect-vents.webp) and [Profile](evidence/kiev-gallery/inspect-profile.webp) under studio light.

## Measured costs and checks

| Kiev | Prior | Refit |
| --- | ---: | ---: |
| Near triangles | 91,174 | 92,912 |
| Distant triangles | 53,758 | 54,098 |
| Median CPU milliseconds for 720 deck poses | 117.415 | 114.119 |

The [paired CPU samples](evidence/kiev-gallery/animation.json) use Node 24.22.3, one pinned CPU, 60 Hz clip updates and 20 measured runs per version after two warmups. The distributions overlap. The added geometry is static. Native GPU time remains open. Chromium used SwiftShader at 1440 × 900. A close shadow adds one hull depth draw when the pose changes. Keeping the paused pose added zero. During six one-second steps the color and shadow vertex buffers matched and the two housings and both barrel groups moved.

- Blender 4.3.2 cleared the rig over 289 frames. Across 12,057,947 moving vertex samples the largest position difference between the authored rig and the packed game poses was below 0.006 mm. The same contact allowances as the previous Kiev apply at each bearing.
- Two independent exports reproduced the full packed register blob `dbb1789f1e049598b6bd3e72dab20fc5256005e4`. The cover file remained unchanged. The offline HTML SHA-256 was `bf06011c353daed17b3fd434a6081dab89b5b059e7d81aa45ecc7186593b10cb`.
- Production and offline builds passed, along with 457 focused checks. The full suite passed 2,235 of 2,236. The parent also fails the East estimate at `moss-hold.test.js:72`. Kiev retained the previous journal after the Economy and reload run. Yumashev’s bridge replay reached 00:09 and switched subjects.
- A temporary assembly with main at `f38ad5ec` passed both builds, 441 focused checks and the [live camera replay](evidence/kiev-gallery/assembly-gallery.webp). Main remains under Build’s control.

## Reproduce

From a full checkout with development dependencies and Blender installed, keep the prior animated GLB from dcae0cc3 if comparing. The patrol harness uses `CHROME` or /usr/bin/chromium and Playwright Core.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/decks.py -- /tmp/gallery kiev
node tools/pack-naval.mjs /tmp/gallery kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/gallery /tmp/gallery/animated kiev
node tools/wave2/check.mjs /tmp/gallery/animated kiev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/gallery kiev
node tools/eastern-parity.mjs /tmp/gallery kiev
node --test kiev-gallery.test.js ak630.test.js shtorm-watch.test.js yumashev.test.js
npm run offline
MODEL=kiev GALLERY=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/photos
MODEL=kiev LIVE_GALLERY=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/live
MODEL=kiev node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/patrol
LIVE_BRIDGE=1 MODEL=kresta2 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/bridge
node tools/wave2/frigate-inspect.mjs /tmp/gallery/animated/kiev.glb /tmp/prior/kiev.glb /tmp/Compare.html gallery
```

For the matched control, build the same branch with the parent’s models/naval.json in a disposable copy. This leaves camera placement, timing and lighting fixed.
