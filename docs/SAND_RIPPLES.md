# Sand ripples on the Norwegian shelf

The [original sediment](SHELF217.md) showed long, parallel bars under the bow at five metres of keel clearance. Close to the rock boundary, rectangular highlights made loose gravel look like tiles. The change for [#3](https://github.com/bpuryear/abyss-hunters/issues/3) applies to the shared seabed material on every chart. All captures here are from Norway.

![From left to right, original, first pass and revision. The rows show the bow, open sand and the edge of the rock.](evidence/ripples/compare.jpg)

## Two rounds of review

Two internal reviewers saw the [original](evidence/ripples/before.json) and [first pass](evidence/ripples/first.json) under neutral names, in opposite orders. They had the [Cold Waters study](COLD_VISUALS.md) and an [earlier game view](evidence/core217/before/oblique.jpg) for context. Both preferred breaking up the bars. Both missed the sense of scale just above the orders panel. The rectangular gravel was still visible.

The [revision](evidence/ripples/revision.diff) keeps two overlapping sets of crests. Local drift and grit bend them, vary the spacing and control where each set dominates. Shorter crests fade first as a screen pixel covers more of the floor. Stronger relief brings back some short runs under the bow. Smooth interpolation of the fine noise softens the abrupt changes in slope that produced square highlights. The same world coordinates, light, noise texture and floor draw are used throughout. The texture relief has no effect on the depth model.

Both reviewers preferred the revision after seeing the first round. A few runs still look too even, especially from above. Gravel is softer at a low angle and some grid marks survive at the rock edge. This is an internal comparison. No external game was scored.

| 1440 × 900 patrol | Original | Revision | What to check |
| --- | --- | --- | --- |
| 273° | [Approach](evidence/core217/play/approach.jpg) | [Approach](evidence/ripples/approach.jpg) | Small change at bottom center |
| 309° | [Low](evidence/core217/play/low.jpg) | [Low](evidence/ripples/low.jpg) | Softer gravel between panels |
| 264° | [Oblique](evidence/core217/play/oblique.jpg) | [Oblique](evidence/ripples/oblique.jpg) | Shorter runs below the bow |

The baseline replay matched all three archived JPEGs byte for byte. The [revised patrol](evidence/ripples/play.json) and [baseline](evidence/ripples/before.json) reached 105 m at 01:12 with 5 m under the keel. One reviewer also checked ten frames at 100 ms intervals after resuming at 1× and saw no sliding or abrupt change. All ten hashes per version repeated on a second run. This short check leaves long pans and adaptive resolution open.

## Measuring repetition

The [isolated views](evidence/ripples/probes.json) aim the production floor shader at two fixed points at three angles, without a hull in the way. Compare the [original](evidence/ripples/probes-before.json), [first pass](evidence/ripples/probes-first.json) and revision. In the overhead JPEGs, measure the share of luminance power in the strongest 20° sector at wavelengths of 35–120 pixels. The accompanying RMS contrast in the same band guards against simply blurring the image. The diagnostic uses a Hann window and folds opposite directions together.

| Sample | Original share / RMS | First pass | Revision |
| --- | ---: | ---: | ---: |
| Open sand | 81.3% / 6.26 | 58.2% / 6.77 | 56.9% / 7.69 |
| Rock edge | 41.0% / 6.27 | 27.4% / 6.49 | 31.1% / 7.26 |

Both overhead trends held with a 16 px inset. The revision gave up some variation at the rock edge relative to the first pass. The actual patrol has smaller projected crests. Above the bow at 264°, the 3–7 pixel band lost contrast from 1.11 to 0.85 and its direction result changed with the crop. Use the full patrol frames to judge that view.

## Rendering cost and repeatability

Each run alternated the floor shaders in Chromium SwiftShader at 640 × 360, with three warmups and ten timed draws per version per pose. The table pools 30 samples from runs [one](evidence/ripples/cost-1.json), [two](evidence/ripples/cost-2.json) and [three](evidence/ripples/cost-3.json). Each draw includes synchronous readback. Distributions overlap and individual runs reversed the apparent gain. Native GPU timings remain open.

| Camera clearance / pitch | Original median | Revised median | Different Economy pixels |
| --- | ---: | ---: | ---: |
| 6 m / 52° | 20.10 ms | 17.75 ms | 0 |
| 32 m / 20° | 28.05 ms | 27.05 ms | 0 |
| 16 m / 13° | 28.05 ms | 24.85 ms | 0 |

The cost tool now checks every RGBA byte between the two Economy draws and requires a visible Balanced difference at each pose. The historical benchmark compared the old default path with the new Economy draw. Both versions still use a single draw. The branch passed 1,130 tests, production and offline builds, standalone loading, the patrol replay and the six isolated views. Repeated probe manifests matched exactly.

The shelf harness now defaults to results/shelf217 to protect the archived screenshots. Use the standalone build from f356185 as the first BUILD below. The probe and cost tools read that commit from local Git history. Only the optional spectrum diagnostic requires Python, NumPy and Pillow.

```sh
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-f356185.html MOTION=1 OUT=results/base node tools/shelf217.mjs
BEFORE=results/base/report.json MOTION=1 OUT=results/play node tools/shelf217.mjs
node tools/sand-views.mjs --before
node tools/sand-views.mjs
python3 tools/sand-spectrum.py results/sand-{main,current}/{sand,edge}-overhead.jpg results/{base,play}/oblique.jpg
for i in 1 2 3; do OUT=results/cost-$i node tools/floor-cost217.mjs; done
```
