# Crossing a wave in the exterior camera

![Matched Norwegian Sea views under a crest and in the air inside a trough](evidence/waterline/comparison.jpg)

In this 1987 Norwegian shelf orbit the camera sits 1.37 m above mean sea level. A crest is still 0.51 m above the eye in the full mesh. At this point the game used to draw rain and a solid strip of sunset under the waves. The inverse happened in a trough. The camera could see sky through blue underwater haze.

## What changed

The renderer now locates the triangle under the camera, samples its three vertices using the existing swell table and weather front, and interpolates their height. Sampling the continuous wave function only at the eye would miss differences between the coarse and fine meshes. A raycast through the complete surface would visit thousands of triangles. The runtime uses two short binary searches and three wave evaluations. The unit tests compare them with actual Three.js raycasts at two grid densities, both halves of a cell and rotated chart coordinates.

The new local level controls the sky, underside of the waves, lighting, rain, wake, buoy visibility and underwater floor. The coarse shore no longer draws through the water. Depth, terrain elevation, camera clearance, ship movement and chart positions retain their existing datum. The distant formation view still uses its flat mesh.

In the first revision the camera clipped a hole in the water on the first dry Economy frame. With the eye within 45 cm of the local surface, the near plane now moves from 25 cm to 1.25 cm. Elsewhere the camera keeps its normal depth precision.

## Matched captures against 36b2369

The test drags the exterior camera around a stationary boat at 9 m depth in a reproducible renderer fixture. The readback counts pixels within eight RGB steps per channel of the old tan sky fill in a 30-row strip just below the stern. This measures the specific defect. Inspect the images to judge overall color and depth.

| View at 1280 × 720 | Original tan pixels | Revised | Sampled pixels |
| --- | ---: | ---: | ---: |
| Full, under crest | 38,293 | 0 | 38,400 |
| Full, first dry frame | 8,919 | 0 | 38,400 |
| Economy, under crest | 14,139 | 0 | 14,400 |
| Economy, first dry frame | 3,557 | 0 | 14,400 |

All 28 pairs have matching poses and times. The revised samples contain zero tan pixels in the measured strip. Ten pairs match byte for byte. The [original](evidence/waterline/before.json) and [revised](evidence/waterline/after.json) full runs use a 1280 × 720 buffer. [Economy before](evidence/waterline/before-eco.json) and [after](evidence/waterline/after-eco.json) render at 480 × 270. The additional 24 fps sequence holds the drag at 44 px as the waves move.

A blinded internal reviewer chose the revision in five pairs and tied the unchanged sixth. The test included a trough, two crests, the distant seam, the first revision's near-plane hole and a dry control. The reviewer preferred the restored seabed and consistent lighting, though the lower fin loses contrast. A second reviewer checked motion around the transition. The [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies supply context. These tests compare builds of Abyss.

The switch still takes one frame. Close highlights can look stretched. At 24 fps, Economy emerges on frame 21 and full detail on frame 29, starting at frame zero. Adaptive quality can therefore switch medium as the mesh changes near the surface. A smaller near distance can reduce depth precision on distant geometry. Native Mac frame pacing, long sessions and more coastlines need separate checks.

## Reproduction

Run with dependencies installed, Chromium and the baseline commit available. Set CHROME if Chromium is elsewhere. Results go under results/waterline unless OUT is specified.

```sh
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
node tools/wave-check.js
node tools/waterline.mjs --before
node tools/waterline.mjs
ECO=1 node tools/waterline.mjs --before
ECO=1 node tools/waterline.mjs
FILM=1 node tools/waterline.mjs
ECO=1 FILM=1 node tools/waterline.mjs
BEFORE=docs/evidence/core219/patrol/report.json OUT=results/waterline/patrol node tools/shelf217.mjs
OUT=results/waterline/ships node tools/convoy216.mjs
```

All 1,126 tests and the production and offline builds passed. The standalone run reported no external requests or script errors. In separate normal UI runs the three deep patrol views matched the baseline exactly. Fjord, Bergen and Puffin completed the photo, resume and pause checks with unchanged orders. A temporary build including the open bow foam, submerged wash and kelp changes passed 26 focused tests and the Fjord camera run. No branches were merged.

## The final millimetres

The original 24 fps check missed a gap between two frames. At the instant of emergence the lens is in air but the near plane can cut past the wave face. The tan sky and even parts of the hull then appear beneath a diagonal strip of water. The same problem clips detail just before the lens leaves the water.

![Left, the 12.5 mm near plane. Right, revised clipping at the same instant. Full above and Economy below.](evidence/waterline/edge.jpg)

The near plane now shortens again within the last 3.5 cm. The first trial capped it at 1 mm. An independent blind reviewer preferred that version at both quality settings and on both sides of the crossing. One ripple highlight softened. The edge still looks very straight at close range. A finer test exposed another hole only 0.42 mm into the air. The final change holds the rendered sheet at least 3 mm from the eye on the correct side. The camera, water datum, hull and medium decision stay in place. A 1 mm near plane can reduce distant depth precision. Objects at similar distances may flicker during the crossing.

| Norwegian crest at 44 px | Original sky pixels | Revised |
| --- | ---: | ---: |
| Full at 1.1775 s | 24,994 / 38,400 | 0 |
| Full at 1.178 s | 17,818 / 38,400 | 0 |
| Economy at 0.8416 s | 11,450 / 14,400 | 0 |
| Economy at 0.842 s | 9,413 / 14,400 | 0 |

The 36 samples matched camera pose, time and medium. All revised frames had zero tan pixels in the test strip and zero GL errors. Of the original 28 images, 27 retained identical hashes. Only the Economy frame at 20/24 s changed. Compare [full before](evidence/waterline/edge-before.json) and [after](evidence/waterline/edge-after.json), [Economy before](evidence/waterline/edge-before-eco.json) and [after](evidence/waterline/edge-after-eco.json).

Use `node tools/waterline.mjs --edge-before` to reproduce 30c1b76, then repeat without the flag. Set `ECO=1` for the second pair. The 1,126 branch tests, build, offline export, standalone check, 2,400 wave samples, 105 m patrol and three convoy inspections passed.

### Integration with the new wave response

[The new camera in #74](https://github.com/bpuryear/abyss-hunters/pull/74) deliberately keeps the eye underwater on the original follow path. In an isolated combination with cf4082c we used free orbit and 43 px instead. Preserve the latest per-release wake lift, the local crest decision after shake and the new lighting there. Both quality settings passed 16 samples each, including 1.1674 and 1.1678 s at full detail and 0.7514 and 0.7518 s in Economy. All 1,163 tests passed. The 15 normal gameplay poses retained their orders, times and headings. JPEG changes from the earlier #74 captures were confined to the left instrument area. The deeper views still lose some keel contrast.

## Crossing a wave with part of the lens in air

[#383 stage 4](https://github.com/bpuryear/abyss-hunters/issues/383) · [Crest comparison](evidence/lens-crossing/edge.jpg) · [Depth sweep](evidence/lens-crossing/sweep.jpg) · [Side by side clip](evidence/lens-crossing/sweep.mp4) · [Economy](evidence/lens-crossing/eco.jpg)

The original free camera could show the seabed and Sable's stern in one frame and a sheet of reflected sky in the next. The two columns in the crest comparison are 1.1674 and 1.1677 seconds into the same 1987 shelf replay. The old whole-eye switch is above the revised view.

### What changed in the replay

Count a pixel as changed when at least one 8-bit channel differs by more than 24 levels between screenshots. Across the 0.3 ms bracket that fraction fell from **77.47% to 1.67%**. The mean absolute channel difference fell from 38.13 to 1.57. This is a check for an abrupt whole-frame switch, not a frame rate or a measure of physical accuracy.

Across sweep frames 04 → 05 the changed fraction fell from 74.33% to 26.60%. In 05 → 06 it rose from 6.89% to 28.95% as the surface continued across the lens. At both ends of the sweep, beyond the lens range, the screenshots matched pixel for pixel. The scripted center immersion, eye position and depth matched in every pair.

A masked Astra 6.3 reviewer preferred the revision in the crest pair and the sweep. The original switched scenes abruptly. The reviewer flagged a conspicuously straight diagonal boundary and broad blue band in revised frame 06. Those remain open under #383. The stills cannot rule out flicker between samples.

### How the view crosses

Within 20 cm of the local wave the camera clips the displaced sea at an 8 cm near plane. The visible side of each opaque water triangle determines reflection or underside shading. The waterline can sweep over the frame without translating the hull or the sea. The highlight follows the clipped edge. It uses the projected depth derivative to limit its width.

For rays that miss the sheet, the renderer samples the existing triangle field at the center of the near plane and two adjacent points. That local slope separates air from water for the dome, shore, floor, rain and marine snow. The first trial left the coarse regional terrain visible across the seabed. The revised version excludes it on wet rays. Subject lighting and fog ease through the crossing. The center wet flag remains available to other systems. There is no second camera render or screen capture in the game.

### Replay and limits

The free orbit uses the Norwegian shelf at 9 m depth, heading zero and no propulsion. The crest replay uses the existing orbit, including its small camera sway. The sweep holds wave time constant and varies display depth by up to 24 cm in each direction, then takes larger steps through the same surface. This is a controlled rendering test. It does not simulate a full emergency dive. The clip plays the 15 sampled poses at five per second, original on the left. The sheets put the original on top.

Both 18-frame crest checks passed. The original tan-sky detector found zero matching pixels on High and at most 96 of 14,400 in the Economy strip. The latter has a narrow, visibly stepped edge. The detector measures color and cannot prove what geometry a pixel came from. The earlier Essex quarter control still matched its pre-change PNG byte for byte.

The geometric split uses a local plane for secondary effects. A steep wave spanning multiple triangles can differ from this estimate. The sampled stern orbit cannot establish every oblique view or hull clearance. The sound mix follows Sable's depth and has a 0.45 s weather fade. The renderer replay has no live audio. The tests do not establish how the crossing sounds or native Mac performance.

[Original crest](evidence/lens-crossing/water-ref.json) · [Current crest](evidence/lens-crossing/cross-high.json) · [Crest differences](evidence/lens-crossing/cross-high-delta.json) · [Original sweep](evidence/lens-crossing/lens-ref-sweep.json) · [Current sweep](evidence/lens-crossing/cross-sweep.json) · [Sweep differences](evidence/lens-crossing/cross-sweep-delta.json) · [Economy crest](evidence/lens-crossing/cross-eco.json)

Use a separate checkout of 4eba3be7 for the original crest and the current test driver for the other runs. The comparison requires Pillow and NumPy. Use the same Chromium build throughout.

```sh
# Original checkout
OUT=/tmp/water-ref node tools/waterline.mjs
# Current checkout
OUT=/tmp/cross-high node tools/waterline.mjs
ECO=1 OUT=/tmp/cross-eco node tools/waterline.mjs
OUT=/tmp/lens-ref-sweep node tools/waterline.mjs --whole-eye --sweep
OUT=/tmp/cross-sweep node tools/waterline.mjs --sweep
python3 tools/waterline-delta.py /tmp/water-ref /tmp/cross-high
python3 tools/waterline-delta.py /tmp/lens-ref-sweep /tmp/cross-sweep
```
