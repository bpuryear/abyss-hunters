# Three growth forms on the northern shelf

A low orbit in the Norwegian Sea showed repeated fans on pale oval stones. Size and heading variation left the same silhouette. We kept the original sugar kelp, authored two more shapes in Blender and lowered the bases another 5.8 cm before instance scaling. All three use the existing chart placements, light, fog and animation clock. They are artistic variations of one plant.

![Matched gameplay crops of the roots and blades before and after mixing the canopy](evidence/kelp-forms/compare.jpg)

## Model review

The crops show the submerged exterior at 1440 × 900 in a fixed shallow patrol. The camera looks across the same plants under blue-green light. A stable per-site value picks the silhouette and varies olive tint. The stones remain visible in the source files for reuse. The game darkens them and seats them in the bed.

| Form | Rest height | Greatest displacement from rest | What to look for |
| --- | ---: | ---: | --- |
| Original | 1.260 m | 12.32 cm | Broad corrugated ribbons catch light well. The lighter stone used to stand out in profile. Keep this shape for the foreground. |
| Spreading fan | 0.927 m | 7.66 cm | Low arch and wide blades on the left of the roots view break up the skyline. It loses separation against dark gravel. |
| Upright spire | 1.362 m | 13.74 cm | Narrow twisted blades near the center give a tall profile. The reduced mesh can leave a blunt tip and less readable blade texture. |

Each full model has nine blades, 7,582 vertices and 11,556 triangles. A separate Blender export reproduced all three GLBs byte for byte. [Source checks](evidence/kelp-forms/rig.json) cover UV area, normals, triangles and loop closure over 121 samples per clip at 24 Hz. The game uses a cheaper five-second vertex animation with a shared current. Scaling that current with plant size fixes a possible clipped tip on small stands. Tests cover the visible canopy bounds, both meshes at 120 phases and the form retained across 24.99 → 25.01 → 24.99 m. The change of mesh can still be visible.

## Independent criticism

Two reviewers compared eight anonymized pairs against main at `36b2369`. Camera positions, time and viewport match in the [capture record](evidence/kelp-forms/captures.json). These are internal preferences. The [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies inform the visual review. No competitor participated in the paired test.

| View | Reviewer A | Reviewer B |
| --- | --- | --- |
| Quarter | Mixed | Mixed |
| Beam at 0 s | Mixed | Original |
| Beam at 2 s and 4 s | Mixed twice | Mixed twice |
| Stern | Tie | Mixed |
| Roots | Mixed | Mixed |
| Fronds | Mixed | Original |
| Canopy | Mixed | Mixed |

Both preferred the buried roots. B preferred the brighter right-hand blades at the beam and the broad leaf texture near the lens. A missed a foreground cue in the quarter view. Gaps between stands still look regular and the sand boundary is coarse. A motion reviewer saw no detached bases or sudden changes across 80 frames at 16 fps. The boat was held still with the exterior camera and clock running. Separately, the normal helm run to 105 m produced three byte-identical deep views. That run checks for regressions outside the planting zone.

## Cost and reproduction

Each stand remains 2,082 triangles near and 210 far. Both shapes share the original indices, stem geometry and colors. Four signed 16-bit vertex attributes and one float per possible instance add 42,800 bytes of buffer data before driver overhead. The offline file grew from 7,846,730 to 7,868,547 bytes.

| Isolated view | Draws | Triangles | Median ms [before](evidence/kelp-forms/before.json) → [after](evidence/kelp-forms/after.json) |
| --- | ---: | ---: | ---: |
| Quarter | 2 | 17,358 | 8.60 → 6.25 |
| Beam | 2 | 10,272 | 5.85 → 5.10 |
| Stern | 2 | 10,674 | 7.30 → 5.00 |

These timings include readback on Linux SwiftShader at 640 × 360 with three warmups and twelve samples. Noise is high. Native M2 frame pacing and first use remain unmeasured. Paused and five-second loop frames matched exactly in all three isolated views.

Run from the repository root with dependencies installed, Blender and Chromium. The timing tool measures the checked-out code. For baseline timing, run the original capture and cost tools at `36b2369` in a separate checkout. The capture commands below keep new images under results.

```sh
BED=kelp,kelp_fan,kelp_spire blender -t 2 -b --python-exit-code 1 -P models/atlantic/benthos.py
node tools/kelp-rig-check.mjs
node tools/bake-kelp219.mjs
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
BASE=36b2369 OUT=results/kelp/before/play node tools/kelp219.mjs --before
BASE=36b2369 CLOSE=1 OUT=results/kelp/before/close node tools/kelp219.mjs --before
OUT=results/kelp/after/play node tools/kelp219.mjs
DIR=results/kelp/after node tools/kelp-render-cost219.mjs
CLOSE=1 FILM=1 OUT=results/kelp/after/close node tools/kelp219.mjs
BEFORE=docs/evidence/core219/patrol/report.json OUT=results/kelp/after/patrol node tools/shelf217.mjs
```
