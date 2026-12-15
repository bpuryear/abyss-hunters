# 0.188 · Underwater visibility

The supplied Cold Waters views show a dark hull separated from its surroundings by the rippled ceiling, open water and, in shallow scenes, a textured floor. The [reference study](COLD_VISUALS.md) also identifies these composition cues. These references inform the art direction. The comparisons below are internal builds only.

## Motion cues at different resolutions

A fixed pixel minimum enlarged marine snow when the adaptive renderer reduced resolution. Raising render resolution on pause could make particles suddenly fade. The revised shader projects particle size through the camera and sets its apparent limits relative to a 1080-pixel image height. When a particle is too small for reliable sampling, a wider footprint with proportionally lower opacity limits the extra light.

The isolated WebGL pass used eight poses, a fixed dark background and the same 3,500 points in one draw. Ratios compare 480 × 270 to 1920 × 1080 after scaling both to equal display area. Brightness sums the change in weighted RGB values. Affected area counts pixels with a change of at least one luma code.

| Measure | [0.187](evidence/core188/before/snow.json) | [0.188](evidence/core188/after/snow.json) |
| --- | ---: | ---: |
| Integrated brightness ratio | 2.78 | 0.97 |
| Affected area ratio | 3.65 | 2.91 |
| Native integrated brightness | 55.32 | 69.31 |
| Pixels changed on frozen redraw | 0 | 0 |

Brightness consistency improved. Native brightness rose 25%, and the lower-resolution pass still spreads faint light over a larger area. Both builds responded to time and translation. This test uses software WebGL on Linux. It does not measure Mac performance.

## Floor comparison

| Version | Paused orbit | After eight seconds |
| --- | --- | --- |
| Prior | [316°](evidence/core188/before/orbit.jpg) | [315°](evidence/core188/before/advanced.jpg) |
| Rejected trial | [316°](evidence/core188/trial/orbit.jpg) | [315°](evidence/core188/trial/advanced.jpg) |
| Revision | [316°](evidence/core188/play/orbit.jpg) | [315°](evidence/core188/play/advanced.jpg) |

Two blind internal reviewers preferred the prior version R to the trial Q. Early texture fading removed the patches that let them follow the bottom. The revision keeps fine texture farther out, varies the ridge pattern in chart space and lights slopes using the existing mesh normals. No changes to depths, collisions or vessel geometry.

Two new blind reviewers split between the prior S and revised D. One preferred S for clearance and the other D for the separation of hull and distant bottom. Both found little difference at the opening angle. The revision was retained for increased local contrast while keeping most of the fine detail. This is a tradeoff, with no demonstrated overall visual win.

At the first orbit the same foreground patch had luma standard deviations of 5.35, 3.85 and 5.98 respectively. Mean absolute residual after a three-pixel Gaussian blur was 1.49, 0.09 and 1.33. These are JPEG measurements of one region. The reviewers saw matched stills and could not assess temporal smoothness.

## Reproduction

Run the following from a checkout with dependencies and Chromium. Use the prior standalone artifact alongside the project for the earlier capture. The rejected trial is retained as evidence.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.187.0.html node tools/dive188.mjs
node tools/dive188.mjs
git show 2a3109b:marine-snow.js > /tmp/snow188-baseline.js
SNOW=/tmp/snow188-baseline.js OUT=docs/evidence/core188/before node tools/snow188.mjs
node tools/snow188.mjs
python3 tools/bed188.py
```
