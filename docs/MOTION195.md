# Scale trial · Matched turns in 0.194

[Roadmap #3](https://github.com/bpuryear/abyss-hunters/issues/3) asks which of six scale problems deserves the next change. Test how well the existing follow camera conveys motion before altering the boat. There are no handling, model or renderer changes in this trial.

Chromium 156 on Linux, 1152 × 720, 46° vertical field of view. The same 9 kn order, depth 38 m, 1× setting and initial heading of 036° in both regions. Use the helm to order 072° while paused. Resume, orbit back from the beam to the quarter and pause again at 19 s. The game renders between whole simulation ticks. Distance here is from the local origin to the camera, sampled from WebGL.

| Game time | Actual heading | Camera distance | Norwegian Sea clearance | Western Pacific clearance |
|---|---|---|---|---|
| 00:00 | 036° | 90.30 m | [62 m](evidence/core195/motion/shallow-beam.jpg) | [2156 m](evidence/core195/motion/deep-beam.jpg) |
| 00:06 | 048° | 90.15 m | [63 m](evidence/core195/motion/shallow-turn.jpg) | [2148 m](evidence/core195/motion/deep-turn.jpg) |
| 00:12 | 060° | 89.95 m | [64 m](evidence/core195/motion/shallow-quarter.jpg) | [2142 m](evidence/core195/motion/deep-quarter.jpg) |
| 00:19 | 072° | 90.02 m | [65 m](evidence/core195/motion/shallow-settled.jpg) | [2136 m](evidence/core195/motion/deep-settled.jpg) |

Both chart round trips retained game time, actual readings, orders, camera angle and distance. See [measurements](evidence/core195/motion/report.json). Run `node tools/motion195.mjs` with Abyss-0.194.0.html beside the checkout. Override BUILD or OUT as needed.

## Observations

Two independent AI critics received [Bay](evidence/core195/blind/bay195.jpg) and [River](evidence/core195/blind/river195.jpg) in opposite orders. These are masked crops of the first three frames. Each was asked which showed deeper water, their confidence and which cues conveyed weight or speed. Neither had the locations or readings.

- **Depth.** Both picked the Western Pacific with high confidence because the seabed disappeared. The upper 460 rows of the 12 s JPEGs decode to identical RGB. Little of the useful floor remains between panels.
- **Apparent speed.** Both saw little indication beyond a faint wake. One saw more movement in the shallow sample. The samples cannot establish perceived speed in continuous play.
- **Weight.** Both described a heavy glide. The [numerical trial](../motion195.test.js) found the first heading change at one second and settlement at 18 s over 87.04 m. In a separate stop from 9 kn the speed reached zero at 18 s after 47.10 m of travel. Drift continued at 0.615 m/s. Neither trial measures input latency.
- **Boat size.** No familiar object in frame. Absolute size remains unresolved.
- **Journey distance.** The [ruler comparison](TRAVEL194.md) covers time at current pace. Neither camera trial measures perceived map size.
- **Empty water.** Background activity was not varied. No conclusion.

Next compare a stationary camera against follow at the same initial framing. The boat stays nearly centred in follow, so a fixed reference could make the distance travelled more apparent. Preserve the visible hull and check the cost of losing other context. Continuous clips, frame times, fixed-camera and near-surface tests, audio comparisons, human judgments and comparisons against commercial games remain open. The browser clock advanced in controlled steps on software graphics.
