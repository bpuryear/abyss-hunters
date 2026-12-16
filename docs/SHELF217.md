# The seabed at patrol distance · 0.217

Dark patches on the old floor gave little sense of scale at five metres of clearance. We compared the original sediment, exposed rock with continuous joints, and a second pass with smaller stones and partly buried seams. All three use the same bathymetry and ship motion. This pass changes the surface material only. Individual formations and kelp remain future work.

See the [sand ripple follow-up](SAND_RIPPLES.md) for matched patrol views, moving samples and the revised Economy check.

## Repeatable test

Use Open ocean on the Norwegian Sea, order 105 m, keep 036° at 9 kn and run to 01:12. The display reads 5 m under the keel. The harness uses the normal UI, pauses for three orbits, then returns to the chart. It checks orders, time, depth, clearance, camera headings and the 1440 × 900 render buffer against the previous version. Two baseline runs produced identical JPEG hashes. See the [baseline](evidence/core217/before/report.json), [first pass](evidence/core217/first/report.json) and [revision](evidence/core217/play/report.json).

| View | 0.216 | First pass | Revised |
| --- | --- | --- | --- |
| 273° | [Approach](evidence/core217/before/approach.jpg) | [Approach](evidence/core217/first/approach.jpg) | [Approach](evidence/core217/play/approach.jpg) |
| 309° | [Low](evidence/core217/before/low.jpg) | [Low](evidence/core217/first/low.jpg) | [Low](evidence/core217/play/low.jpg) |
| 264° | [Oblique](evidence/core217/before/oblique.jpg) | [Oblique](evidence/core217/first/oblique.jpg) | [Oblique](evidence/core217/play/oblique.jpg) |

Two internal reviewers received unlabeled A/B pairs in varying order. The original material won five of six first-round votes. Both reviewers described paving stones in the oblique view and distracting dark streaks at low angles. The [revision](evidence/core217/revision.diff) breaks up the joints with sediment, tones down the ripples and separates the smaller stones from the underlying rock. The reviewers knew the first-round criticism during the second comparison. Still images leave motion shimmer and comparisons with other games open.

## Cost and reproduction

One periodic 128 × 128 two-channel field supplies fracture distances and colour variation at two scales. The base level takes 32 KiB. The shader adds two filtered samples to the existing draw. Pixel footprint controls the transition back to blended material. A test independently recomputes both channels on a torus for all 16,384 texels.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.216.0.html node tools/shelf217.mjs
node tools/shelf217.mjs
BASELINE=5f8fde3 node tools/floor-cost217.mjs
```

Both reviewers preferred the revision in all three views. The cost is less visible texture in the hull shadow. Foreground grit can still look pixelated and the sand ripples remain too regular. The final Economy branch left all three reviewed Balanced JPEG hashes unchanged.

The [isolated floor draw](evidence/core217/cost.json) on Chromium SwiftShader at 640 × 360 took 51.8 → 64.1 ms median near the bottom and 92.65 → 113.7 ms at a grazing angle with the test suite idle. These include synchronous readback. This is a rendering cost regression. See also the [busy run](evidence/core217/busy.json), [initial pass](evidence/core217/first-cost.json) and [revision before Economy fallback](evidence/core217/review-cost.json). Economy and small buffers take the original shading branch. At both test angles zero pixels differed from 0.216 by three or more RGB levels in that branch. The shared shader still allocates the texture. No native M2 frame times were measured.

1,106 tests passed. Production and standalone builds passed. Chromium ran offline with no external requests or script errors.

## Follow-up

[Individual stones on the shelf](SHINGLE.md) add close relief and measure distance detail.
