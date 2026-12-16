# Atlantic herring at patrol distance

The [first patrol pass](WILDLIFE215.md) used all 346 triangles even for herring the size of drifting particles. At the opposite extreme a nearby fish could fill 90 pixels with barely a clue which way it faced. This [scale study](https://github.com/bpuryear/abyss-hunters/issues/3) tests close recognition and triangle cost while keeping the same schools. A flat sprite would need separate views to turn convincingly. A reduced volume retains the forked tail, sun direction and bending stroke at every angle.

![Open Ocean at 122 degrees](evidence/silver-shoals/patrol.jpg)

## One Blender source, two meshes

The existing 30.6 cm bake supplies both meshes. Below roughly 16 logical pixels of projected broadside length, a 29-vertex version keeps four cross sections and double-wound dorsal and tail sheets. The original side fins drop out. The proxy widens the body slightly to offset the area lost between sections. The 48 triangles share the original vertex pigments and normals. Recheck the chosen vertices and their winding whenever the source bake changes.

The camera uses forward depth, individual fish size, vertical field of view and logical viewport height. At 900 px high and 46° vertical, a unit-scale fish changes at about 20.3 m. The same stroke drives the tail, normal tilt and a small opposing head turn. The eye, gill and silver band fade with their on-screen footprint. The two instanced batches share one 240-fish budget. Tracks, geography, saves and game time are unchanged.

## Critique and revision

Two independent internal reviewers compared unlabeled 1440 × 900 patrol captures against the [Cold Waters composition study](COLD_VISUALS.md) and [prior game view](evidence/core215/play/balanced-herring.jpg). Neither assessed a competing executable. These crops show main, first pass and revised art from top to bottom.

![Herring crops from three passes](evidence/silver-shoals/passes.jpg)

| View | Finding | Revision and remaining risk |
| --- | --- | --- |
| 122° and 034° | Both preferred the new eye and visible facing direction. The identical gill arcs and straight silver lines made the school look stamped. | Softened the gill and curved the band. Its reflection now changes with the light and viewing angle. The reviewer accepted the revision. The closest fish can still look large against the distant hull. |
| [071°](evidence/silver-shoals/distant.jpg) | One tie and one preference for main at distance. The first pass dimmed the upper school too far. | Restored some mid-distance reflection and increased proxy width. The upper school was easier to follow on recheck. Very distant fish can still resemble particles. |
| Motion | Both called the six 200 ms samples a tie. | Checked another 24 frames 50 ms apart at 122°. The pupil remains attached during the stroke. Spacing is regular and these samples cannot establish native frame pacing. |

The close sequence exposes a shared start-up effect. At frames 17 and 18 the left edge of the bright upper fish moves from about x=1021 to x=1084 in both builds. At first the exterior has no previous boat pose. At the first whole tick [poseBuffer](../playback.js) can begin interpolating boat travel. Nearby objects then move quickly across the frame. Leave that transition to a separate exterior timing review.

## Cost and losses

[Main at 4f9221f](evidence/silver-shoals/baseline.json) and [this branch](evidence/silver-shoals/cpu.json) ran the same 7,200-frame Norwegian Sea path. Values count geometry submitted before clipping. Node timings omit rendering.

| Travel measure | Main | Revised |
| --- | ---: | ---: |
| Mean / peak herring triangles | 25,678 / 46,018 | 8,269 / 21,582 |
| Mean / peak draws | 1 / 1 | 1.91 / 2 |
| Mean / peak fish | 74.21 / 133 | 74.21 / 133 |
| Capacity hits / missing nearby matches | 0 / 0 | 0 / 0 |
| Single setup sample, ms | 1.26 | 1.92 |
| Offline bytes | 7,847,765 | 7,850,429 |

An extra draw and a second buffer allocation buy a 67.8% reduction in mean triangles. After allocation, only populated instance ranges upload. A [WebGL probe](evidence/silver-shoals/switch.json) measured 3,344 bytes for 32 distant and 12 close fish. The test draws both meshes at the threshold across 16 headings and eight stroke phases. Aggregate coverage intersection over union was 89.2%. Total proxy coverage was 97.9% of full. Individual pose RGB sums range from 85.6% to 116.8% of full, so tiny end-on flashes remain possible. No native GPU, Mac or frame-rate gain has been established.

## Reproduction

Run the following on this branch with Chromium, Node 24 and installed dependencies. To compare with main, use the same capture commands with BUILD set to a separately built 4f9221f standalone file and fresh OUT directories. Use this branch’s cost script in the baseline checkout for the one-batch comparison.

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
OUT=results/shoal-play node tools/life215.mjs
node tools/life215.mjs --school
node tools/life215.mjs --school --close
node tools/life-cost215.mjs
node tools/herring-switch.mjs
```

[Before](evidence/silver-shoals/before.json) · [After](evidence/silver-shoals/after.json) · [Close timing](evidence/silver-shoals/close.json) · [Pause and Economy](evidence/silver-shoals/play.json)
