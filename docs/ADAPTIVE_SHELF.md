# Seabed continuity at low Adaptive widths

[World scale · #3](https://github.com/bpuryear/abyss-hunters/issues/3) · A camera moving above a shallow shelf could lose its foreground landmarks. Dropping from 800 to 640 px changed the sand palette, ripple direction, rock boundary and relief. All the raised stones disappeared too.

At the two lowest Adaptive widths the floor now follows the same drift, grain, slope, ripple and slab patterns as the detailed view. It skips a texture sample for loose chips. The two [Blender stone groups](SHINGLE.md) keep their positions, seeded burial, scale, ambient occlusion and sun direction. Both draw their near geometry. The clusters start sinking at 12 m and disappear by 17 m, with the contact shadows fading over the same interval. This limits the stones to two draws. Higher widths retain the normal 34 m range. Economy keeps the lighter material and omits raised stones.

![Norway. Top row shows the 800 px reference. Below are the old 640 px view, the shelf change and the local combination with kelp.](evidence/adaptive-shelf/compare.jpg)

## Comparing the same cameras

The three fixed orbits use the exterior renderer at a 1440 × 900 viewport, 3 m off the bottom. Each resolution uses the same camera, clock and hull. Compare with that view at 800 px. The metric is mean absolute RGB error on a 0–255 scale across the bottom quarter of the screenshot, after averaging 9 × 9 pixel blocks before JPEG compression. It measures changes in broad shading and composition and can miss the loss of individual stones. It includes vegetation in the crop.

| Version | 640 px | 480 px |
| --- | ---: | ---: |
| [c40233b](evidence/adaptive-shelf/before.json) | 10.32 | 10.12 |
| [Match sediment alone](evidence/adaptive-shelf/sediment.json) | 4.20 | 4.57 |
| [Also keep stones, fade from 7 m](evidence/adaptive-shelf/early.json) | 4.09 | 4.45 |
| [Fade from 12 m](evidence/adaptive-shelf/after.json) | 3.97 | 4.34 |
| [Local combination with #87](evidence/adaptive-shelf/combined.json) | 2.34 | 2.76 |

The last row also includes the Adaptive kelp work at 0df01a9 on top of 9d766bc. The other rows isolate the shelf changes on c40233b. All five versions reproduced the same JPEG hashes at 800 px and in Economy.

![640 and 480 px. Early fade, revised fade, then the revision with kelp.](evidence/adaptive-shelf/close.jpg)

Two internal reviewers scored the first three variants under anonymous names in opposite orders. Both ranked the early fade above sediment alone, followed by the original. Both also reported that small groups had shrunk to single dark chips. On repeat inspection both preferred the later fade and ranked the combined scene highest. The camera and apparent vessel size remained stable.

- Fractured basalt retains a dark edge and lit upper plate. The smaller chips merge at 480 px. The large fissures still look like paving in places.
- Glacial cobbles retain the pale crowns and neighbouring shadows in the close views. In the roots view a single pale stone is still more apparent than the rest of its cluster. Groups beyond 17 m disappear.

In the [combined pullback](evidence/adaptive-shelf/motion.json) the wheel moved the camera from 16.8 to 34.3 m from a spire while the buffer cycled through 800, 640, 480, 640 and 800 px. A reviewer compared [four pairs at the switches](evidence/adaptive-shelf/motion.jpg). The shelf remained aligned and the foreground groups persisted. Loose stones vanished in the lower right at frames 15–16 and several appeared together in the midground at frames 63–64. The range fade does not blend between quality settings. The two middle switches mainly affected sharpness. The combined build passed 1,269 tests.

## Cost and verification

| View | Rock triangles, full → reduced | Fast ms | Adaptive ms | Full ms |
| --- | ---: | ---: | ---: | ---: |
| Canopy | 5,890 → 2,775 | 19.90 | 22.60 | 23.80 |
| Fronds | 6,350 → 1,374 | 17.80 | 21.75 | 22.15 |
| Roots | 5,310 → 1,731 | 18.55 | 19.90 | 22.45 |

The [first](evidence/adaptive-shelf/draw-1.json), [second](evidence/adaptive-shelf/draw-2.json) and [third](evidence/adaptive-shelf/draw-3.json) runs rotate draw order. Medians pool 36 timed draws per view and mode. SwiftShader at 640 × 400 renders the floor and stones only, including a synchronous readback. The isolated probe uses the recorded camera positions with a fixed aim. Fast is the old material without geometry above the floor. Keeping nearby stones and matching the sand costs extra time. Adaptive sometimes ran slower than Full in individual runs. These measurements exclude initial placement, uploads, the rest of the scene, native GPU performance and automatic recovery.

Tests compare the reduced set with the same world transforms within 17 m, contact texture reuse, Economy hiding and restoration. All 1,260 branch tests passed along with the production build, offline export, standalone check and [105 m helm run](evidence/adaptive-shelf/helm.json). The graphics probe sets widths directly. The full game controls resolution changes.

```sh
BASE=c40233b OUT=results/shelf-transition/before node tools/shelf-transition.mjs --before
OUT=results/shelf-transition/after node tools/shelf-transition.mjs
OUT=results/shelf-transition/cost node tools/shelf-draw.mjs
BEFORE=docs/evidence/core219/patrol/report.json OUT=results/shelf-transition/helm node tools/shelf217.mjs
```
