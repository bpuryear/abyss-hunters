# Four hulls on the same wave

[#383 · floating and scale](https://github.com/bpuryear/abyss-hunters/issues/383) · [Four-second comparison](evidence/hull-phase/phase.mp4) · [Crest](evidence/hull-phase/01.jpg) · [Trough](evidence/hull-phase/22.jpg)

From top to bottom the rows show Puffin, Fjord, Essex and surfaced Sable. All face left. Each strip is the same 1,440 × 320 pixel crop from a 1,440 × 900 frame. Watch the red paint below Puffin's fenders and the long side of Essex as the same crest reaches midships.

## Finding

Keep the current rigid response for this comparison. All four runs reached the same sampled crest (+2.425 m, frame 01) and trough (−1.954 m, frame 22). Each hull responded differently. These spans are maximum minus minimum over this short sequence.

| Hull | Heave | Pitch | Roll | Largest mesh error |
| --- | ---: | ---: | ---: | ---: |
| Puffin | 2.798 m | 3.88° | 7.58° | 0.008 m |
| Fjord | 0.796 m | 0.74° | 1.38° | 0.025 m |
| Essex | 0.169 m | 0.45° | 0.52° | 0.424 m |
| Sable | 1.842 m | 2.04° | 3.80° | 0.018 m |

Two Astra 6.3 reviewers independently inspected the images without the measurements, one per pair. On Puffin the bow lifts in frames 06–12 and levels by 21–23. Fjord shows more red paint aft as the bow meets foam. Essex exposes paint forward in frame 04 and aft of center in 21. The waves still meet the paint. Crests obscure much of Sable in 05 and 12. Neither reviewer saw a definite air gap. Roll is difficult to judge from broadside and Sable's silhouette is faint.

**Open limitation.** At Essex's forward probe in frame 21 the triangulated surface differs from the continuous function by 42.4 cm. The 266 m carrier extends into the more widely spaced part of the grid. This is a local surface approximation error. The film gives no evidence for forcing the bow onto every wave or changing the weather response. This uniform storm cannot test a weather front. Camera switching, rapid surface crossings, other headings and native frame pacing remain separate checks.

## Controls

The test drives the exterior renderer with a straight display track, north at 4 m/s, 0.6 storm, 46° vertical field of view and the High 300-segment water mesh. Each hull occupies the same world coordinates at the same instant. The release camera's common orbit and sway are retained. The test puts the orbit center at mean water for all four subjects because the usual Sable pivot is 2.3 m lower. It checks camera orientation and relative eye position at every step.

The isolated 1944 drill supplies the Gato-class player boat and Essex. In that year the game normally draws generic traffic. The first capture caught that mismatch. For this test only the renderer loads the detailed 1987 crossing models for Puffin and Fjord and asserts their selection on every frame. This deliberately mixed fleet exercises existing assets. No period rules, model files or saves change.

The 24 samples run from 12⅔ s to 16½ s at six samples per second. Time, speed and path are prescribed. This is a visual test of the running renderer under Chromium software graphics. It cannot measure real-time performance, patrol handling or the experience of a human at the controls.

## What the measurements mean

- [Frame data](evidence/hull-phase/report.json) records the rigid transforms and the water below five points on each reference plane. The first three points are at 44% of length forward, center and 44% aft. The last two are 40% of beam to either side at midships. A separate sample directly below the rotation axis checks wave phase. Sable's waterline center shifts slightly as it rolls about its lower pivot.
- [Static sections](evidence/hull-phase/datum.json) use 24 horizontal raycasts at mean water on the actual meshes. The distance from the datum to the lowest vertex includes appendages. This is not a loaded draft specification.
- [Results](evidence/hull-phase/metrics.json) carry those intersections through each measured rotation and heave, then sample the displaced triangle directly below each. Positive differences indicate an exposed mark and negative ones an immersed mark. Each range pools both sides. These measure movement of the original painted waterline relative to local waves. A rigid ship can span a trough. An exposed mark alone does not show that the keel has left the water.
- The mesh error compares the continuous nine-wave function with the interpolated triangle at the five reference points. This differs from the distance between water and a rigid mark. The triangle sampler has its own raycast tests in water-eye.test.js.

## Reproduce

Use Node with the project dependencies, Chromium and FFmpeg. The clip stacks the four unscaled strips in capture order.

```sh
node --test *float*.test.js hull-phase.test.js hull-water.test.js water-eye.test.js rough-water.test.js
OUT=results/hull-phase node tools/hull-phase.mjs
node tools/hull-datum.mjs >results/hull-phase/datum.json
node tools/check-hull-phase.mjs results/hull-phase
cd results/hull-phase
ffmpeg -framerate 6 -i Puffin-%02d.jpg -framerate 6 -i Fjord-%02d.jpg \
  -framerate 6 -i Essex-%02d.jpg -framerate 6 -i Sable-%02d.jpg \
  -filter_complex '[0]crop=1440:320:0:240[a];[1]crop=1440:320:0:240[b];[2]crop=1440:320:0:240[c];[3]crop=1440:320:0:240[d];[a][b][c][d]vstack=inputs=4,format=yuv420p' \
  -c:v libx264 -crf 16 -movflags +faststart phase.mp4
```
