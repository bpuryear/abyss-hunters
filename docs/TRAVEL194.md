# 0.194 · How long is this line?

[Scale and movement #3](https://github.com/bpuryear/abyss-hunters/issues/3) asks whether chart distances convey the time commitment of a trip. The 0.193 ruler gave distance in metric units while the helm gave speed in knots. The new ruler uses the same current and actual speed as the helm’s ground track. It estimates the game time to cover that distance at the present pace. A new order has no effect until Sable moves differently. Pausing and time compression do not change the units. The saved line contains no forecast or speed order.

The line can be drawn anywhere. It does not assume Sable will turn toward either point. A change of course, depth, current or engine speed may invalidate a comparison. At a shore stop the display reads Stopped. At very low drift below 0.05 kn, it shows the slow drift instead of extrapolating a long duration from an almost stationary boat.

## Measured travel

The test starts at 036°, 38 m depth and 9 kn through the water in the Norwegian Sea. It places a mark one kilometre down the actual track, then advances the simulation one second at a time. It checks the first crossing of that distance and the distance to the mark. Both cases keep their initial orders.

| Start | Speed over ground | Ruler | First crossing |
| --- | --- | --- | --- |
| 1987 | 9.74 kn | 3m 20s | 200 s |
| 197 | 7.97 kn | 4m 4s | 244 s |

The test uses full precision. The displayed speed rounds to tenths. Using 9 kn alone would give about 216 seconds in both cases.

## Criticism and revisions

Two AI reviewers viewed the original and [first revision](evidence/core194/first.jpg) in opposite orders without version labels. Both read 32m 28s for the first 9.76 km sample and understood the line was independent of steering. One estimated 32m 36s from the original rounded figures. Both preferred the estimate and noticed how far it was from the line. The revision adds the time at the line midpoint. In a separate 12.08 km trial, Convoy overlapped Coast by about 4 px at 1152 px width. The revised toolbar reserves a fixed width for the duration and reduces chart button padding on smaller desktops.

These comparisons are internal. The question of whether the boat feels massive or the water feels deep still needs the matched exterior trials. No M2 frame-time or human comprehension result is implied.

## Reproduction

Run from a clean checkout after installing dependencies and building the offline file.

```
node --test travel-time.test.js
BUILD=../Abyss-0.193.0.html node tools/travel194.mjs
node tools/travel194.mjs
OUT=/tmp/save194 node tools/save187.mjs
```

The browser check measures between arbitrary points. It issues a separate speed order while paused, advances eight game seconds and then ends measurement mode. The numerical test above checks actual displacement along Sable’s track.

[Baseline](evidence/core194/before/report.json) · [Revised](evidence/core194/play/report.json) · [Chart at 1152 × 720](evidence/core194/play/completed-1152.jpg) · [Chart at 1440 × 900](evidence/core194/play/completed-1440.jpg)
