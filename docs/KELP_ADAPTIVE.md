# Keeping the kelp visible in motion

[Scale and movement · #3](https://github.com/bpuryear/abyss-hunters/issues/3) · When Adaptive cut the moving buffer from 800 to 640 px, the entire bed disappeared. Pausing brought it back. At 640 and 480 px the renderer now draws the existing 210-triangle strips in a single batch, including in the foreground. The clock, regional seeds, distance limits, directional light, canopy shade and contact shadows stay in place. Economy still omits plants. Pausing in Adaptive restores full geometry.

![Previous renderer above, revision below. Norwegian shelf at 640, 480 and 640 px.](evidence/kelp-adaptive/compare.jpg)

## What changed on screen

The [baseline](evidence/kelp-adaptive/before.json) is c40233b, including the revised [holdfast](KELP_FORMS.md#stone-and-sediment-around-the-holdfast). The [new run](evidence/kelp-adaptive/after.json) uses the same three exterior poses, 1440 × 900 viewport and fixed clock. Each pose cycles through 800, 640, 480, pause, Economy, 640 and 800. The three views submitted 40, 44 and 43 plants respectively at both low widths, previously zero. The captures at 800 px, full, pause and Economy were byte-identical to their baseline counterparts. Returning to 640 and 800 reproduced the earlier frames.

Two internal reviewers independently preferred the visible plants in all three anonymous sequences on the initial c77af82 build. Both saw a gap under the left clump in fronds. Its 12–18 mm stalks can fall between samples. On these two Adaptive steps each side now extends 12 mm horizontally along its normal before instance scaling. The centres stay within 1 mm of their authored position. Both reviewers favoured the revision. One checked all three forms again after the holdfast update landed.

| Form | At reduced width | Remaining issue |
| --- | --- | --- |
| Low fan | The wide silhouette and olive shading retain the foreground scale cue. | Faceted leaves look stiff at 480 px. |
| Broad ribbons | The centre fold stays darker than the edges, even near the lens. | Leaves brighten when the renderer first switches to strips. |
| Upright spire | Widening the stalks improves contact under the exposed blades. | Thin tips soften at 480 px. Several stands lean alike. |

[Four pairs of frames](evidence/kelp-adaptive/switch.jpg) show the 800 → 640 → 480 → 640 → 800 pullback. The wheel moved the camera from 16.8 to 34.3 m from the same spire while the hull held still. All 48 reduced frames in the 80-frame run had one kelp batch. An independent reviewer saw no missing clumps or obvious jumps across the four switches or frames 38–39 at 25 m. Gravel still disappears at 640 and the floor darkens abruptly. The harness drives the widths directly once per second. It does not test automatic recovery or exclude shimmer between samples.

## Cost

[Three runs per mode](evidence/kelp-adaptive/bench.json) on SwiftShader at 640 × 360, alternating which mode went first. Medians pool 36 timed samples per view per mode. The old low-width path hid the plants. The full column estimates the cost of drawing both detail levels at this resolution instead.

| Isolated view | Hidden ms | Full ms | Reduced ms | Full → reduced triangles |
| --- | ---: | ---: | ---: | ---: |
| Quarter | 0.30 | 8.85 | 6.50 | 17,778 → 10,290 |
| Beam | 0.30 | 5.45 | 5.25 | 8,820 → 8,820 |
| Stern | 0.20 | 5.40 | 4.20 | 8,172 → 6,300 |

Keeping the plants costs more than hiding them. Beam already used only distant geometry. The small timing difference there may be noise. Measurements include synchronous readback and exclude cold setup, the floor, shadows drawn on it and the rest of the scene. Native GPU frame pacing and the effect on Adaptive recovery remain open.

The integration had placed bow foam creation inside the block of uniforms extracted by the isolated benchmarks, making them fail before the first draw. It now follows the environment helper and still precedes all environment draws. The [cargo liner orbit](evidence/kelp-adaptive/foam.json) and [105 m helm run](evidence/kelp-adaptive/helm.json) exercised the offline file. All 1,261 tests, production build and offline checks passed.

```sh
ADAPTIVE=1 BASE=c40233b OUT=results/adaptive/before node tools/kelp219.mjs --before
ADAPTIVE=1 FILM=1 PULLBACK=1 OUT=results/adaptive/after node tools/kelp219.mjs
mkdir -p results/adaptive/play
cp docs/evidence/kelp-spacing/play.json results/adaptive/play/report.json
DIR=results/adaptive node tools/kelp-render-cost219.mjs
DIR=results/adaptive REDUCED=1 node tools/kelp-render-cost219.mjs
OUT=results/adaptive/helm BEFORE=docs/evidence/core219/patrol/report.json node tools/shelf217.mjs
OUT=results/adaptive/foam SHIP=Fjord node tools/bow-play.mjs
```
