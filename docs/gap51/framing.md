# How large should Sable look?

[Previous opening](../evidence/core129/old/opening.jpg) · [Revised opening](../evidence/core129/new/opening.jpg) · [Underway at four seconds](../evidence/core129/new/sail4.jpg)

**Change the camera before changing the boat.** The opening previously left much of the space between the chart and the orders panel empty. Underwater, the low orbit now uses a base distance of 88.5 m at its default wheel position, down from 115.5 m. Both distances increase when the HUD narrows the available view. Sable still measures 85 m. Match scale keeps the common orbit across subjects.

The distance changes smoothly between 8 and 30 m of depth. The near and far wheel stops keep their original distances. The upper flank catches more of the existing overhead light field, and suspended particles stay visible at a slightly smaller screen scale. No new rendering pass or hull geometry was added.

## How we judged the scene

The [world study](world.md) records the bright broken ceiling in the Stormbirds preview, page 8. The [Cold Waters reference](cold-waters.md) includes the manual's page 6 crop. These supplied compositions suggest looking for a clear silhouette beneath a bright surface. Neither fixes a correct hull width for desktop play.

Three separate AI readers compared unlabeled pairs, with order reversed for one reader. Each read the Cold Waters visual notes. They compared the baseline against an intermediate build with stronger light shafts. They did not play either reference game.

| Pair | Result | Decision |
|---|---|---|
| [Opening candidate](../evidence/core129/shafts/opening.jpg) | Three preferred the candidate | Keep the closer view and room around the hull |
| [Photo candidate](../evidence/core129/shafts/photo.jpg) | Three preferred the candidate | Keep the scale, record newly conspicuous edges at the sail and bow |
| [Beam candidate](../evidence/core129/shafts/beam.jpg) | Two preferred the old frame, one slightly favored the new light | Restore the softer shafts. Keep the shoulder reflection |

The camera is unchanged for the [previous beam](../evidence/core129/old/beam.jpg) and [final beam](../evidence/core129/new/beam.jpg). Inspect the [quarter view](../evidence/core129/new/quarter.jpg) for lower hull contrast and the [free orbit](../evidence/core129/new/photo.jpg) for detail. The votes concern the intermediate variant only. A still does not establish fluid motion or the physical scale of an isolated boat.

## Reproduce

Use Node on `tools/exterior129.mjs` and `tools/wide129.mjs` after the offline build. Set BASELINE=1 for the 0.128 package. The [previous run](../evidence/core129/old/live.json) and [revised run](../evidence/core129/new/live.json) record clock, pause state, camera preset and render buffer. Run `node tools/slider129.mjs` to build and test the comparison viewer. All six pairs use the same viewport and game second.

## Final check

A separate reviewer inspected the final opening, broadside and underway frames. The bow still looks faceted, the stern sparse and the lower bow nearly merges with the water. The revised opening and four-second view were easier to read. Approximate hull span in the opening was measured visually against the panels.

| Viewport | Previous hull width | Revised hull width | Narrower side clearance |
|---|---|---|---|
| [1024 × 600](../evidence/core129/wide/1024.jpg) | 202 px | 270 px | 85 px |
| [1280 × 720](../evidence/core129/new/opening.jpg) | 290 px | 385 px | 117 px |
| [1920 × 1080](../evidence/core129/wide/1920.jpg) | 577 px | 775 px | 216 px |

The narrow desktop watch strip now fits two lines. [Wide and narrow view data](../evidence/core129/wide/live.json) include panel bounds. The distance tests cover the surface transition mathematically. These captures cover the 38 m opening only.

## Performance remains unresolved

The 1440 × 900 High exterior smoke used Linux Chromium with SwiftShader, 12 seconds per sample and no warmup. [Previous](../evidence/core129/perf128.json) averaged 3.87 animation callbacks per second and [final](../evidence/core129/perf129.json) averaged 3.74. The slowest rolling second fell from two to one. An [earlier baseline under contention](../evidence/core129/oldperf.json) averaged just 1.20. One run per build cannot attribute the difference to the change. No evidence of a performance win. These samples cannot certify the M2 requirement. Run the target hardware protocol in `tools/desktop-perf.mjs` separately.
