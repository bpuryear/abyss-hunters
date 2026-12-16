# Northern kelp · 0.219

A shallow patrol had few near-field references for camera motion. Compare the bare shelf with two revisions of the same sugar kelp model from the [art studio](https://github.com/bpuryear/abyss-hunters/pull/44). The chart supplies the depth. Vegetation distribution is fictional and has no effect on clearance, navigation or collision.

See the [three growth forms](KELP_FORMS.md) for the subsequent Blender models and matched patrol comparisons.

## What changed

The original Blender source produced a 1.26 m tall stand with nine blades and a mooring stone. We sampled its ribbon grids for two sets of indices sharing the same vertex attributes. Through 25 m each stand uses 2,082 triangles. Beyond that it uses 210. The canopy sinks into the sediment between 54 and 84 m. Economy and the lowest adaptive motion resolution omit the stand.

The rendered floor owns the transforms. A deterministic regional grid places clumps in 5–32 m water on the Iceland and Norway charts. Each holdfast stays fixed while the blades use the artist's five-second displacement cycle with a common lean. Stands compress near the hull. A 256 KiB shadow map follows the same snapped floor. The tests check matching transforms, chart origin changes, inactive draws, time wrap and 16,384 overlapping shadow samples across a 62.5 m shift.

## Comparison

These are 1280 × 720 renders of the patrol exterior at a fixed Norwegian position, 9 m boat depth. The camera is 3 m above the bottom. The orbit uses mouse drags. The timed sequence advances the render clock with the boat fixed. It includes camera sway. The isolated draw test holds the camera fixed.

| Camera | 0.218 | First pass | Revised |
| --- | --- | --- | --- |
| Quarter | [Before](evidence/core219/before/quarter.jpg) | [First](evidence/core219/first/quarter.jpg) | [Revised](evidence/core219/play/quarter.jpg) |
| Beam | [Before](evidence/core219/before/beam.jpg) | [First](evidence/core219/first/beam.jpg) | [Revised](evidence/core219/play/beam.jpg) |
| Beam +2 s | [Before](evidence/core219/before/beam2.jpg) | [First](evidence/core219/first/beam2.jpg) | [Revised](evidence/core219/play/beam2.jpg) |
| Beam +4 s | [Before](evidence/core219/before/beam4.jpg) | [First](evidence/core219/first/beam4.jpg) | [Revised](evidence/core219/play/beam4.jpg) |
| Stern | [Before](evidence/core219/before/stern.jpg) | [First](evidence/core219/first/stern.jpg) | [Revised](evidence/core219/play/stern.jpg) |

Both reviewers found the initial plants useful for scale but too evenly spaced. The bases looked like pots. The revised version varies height and spacing, partially buries the bases, adds contact shadows and cools the closest highlights. It also skips sunlit distant coastline beyond the floor when the regional camera is over 3 m underwater. The orange strip visible on the left of the quarter view disappeared.

The same reviewers compared four unlabeled pairs with varying order. Seven votes favoured the revision. One tied on the beam shot because the first pass retained more distant leaf detail. Pale bases still show at the right edge, the plants share one underlying silhouette, and the foreground sediment looks pixelated. This internal comparison used the Cold Waters composition study as context. A competitive win remains unverified.

The [camera rise](evidence/core219/play/report.json) sampled five additional frames between [3.4 m below](evidence/core219/play/rise-37.jpg) and [12.2 m above](evidence/core219/play/rise-60.jpg) the surface. All completed without GL errors. A thin right-edge line remains [2.7 m below](evidence/core219/play/rise-38.jpg) where the coast remains enabled. These samples do not exclude a visible transition at 3 m or a change in plant detail at 25 m. The original Adaptive mode hid vegetation at low resolution. [The revised renderer](KELP_ADAPTIVE.md) keeps the plants visible.

## Measurements

| Camera | First triangles | Revised triangles | Revised median ms |
| --- | ---: | ---: | ---: |
| Quarter | 97,854 | 17,358 | 19.20 |
| Beam | 81,198 | 10,272 | 14.95 |
| Stern | 74,952 | 10,674 | 16.30 |

[First draw](evidence/core219/first-draw.json) and [revised draw](evidence/core219/draw.json) use Chromium SwiftShader at 640 × 360 with synchronous readback. The final test uses two instanced draws. It omits the rest of the scene, cold setup and floor shadow work. The beam maximum was 73.5 ms. These times cannot establish native frame rates. Paused and five-second return images matched exactly at each angle. A 1.25 s offset changed pixels in all three.

[Placement](evidence/core219/cpu.json) measured 1,024 successive shelf shifts and 1,024 deep shifts. Shelf placement took 0.17 ms at p95 and peaked at 420 sites. Deep water returned none. The [normal interface run](evidence/core219/patrol/report.json) reproduced all three deeper 0.218 images byte for byte. The standalone file grew by 59,100 bytes. All 1,115 tests passed. The offline browser check found zero external requests or script errors.

## Reproduce

Use a checkout containing the previous merge. The first two commands regenerate the supplied packed data and can be skipped for normal builds.

```sh
BED=kelp blender -t 2 -b --python-exit-code 1 -P models/atlantic/benthos.py
node tools/bake-kelp219.mjs
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/kelp219.mjs --before
node tools/kelp219.mjs
node tools/kelp-cost219.mjs
node tools/kelp-render-cost219.mjs
OUT=docs/evidence/core219/patrol BEFORE=docs/evidence/core218/play/report.json node tools/shelf217.mjs
```
