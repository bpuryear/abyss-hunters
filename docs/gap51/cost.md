# What makes the exterior slow?

The deep background is expensive on this Linux machine using Chromium and SwiftShader. Changing how it draws improved isolated timing. The full game needs a separate test.

## Start with the scene

A 960 × 540 High render of Sable alone at 38 m took 157.45 ms in one paired trial. [Omitting the underwater dome](../evidence/core131/omit.json) immediately before drawing reduced the median to 60.00 ms. This deliberately broken picture isolates a cost. Discard an earlier run named no-background because it also changed coastal visibility.

Two experiments failed to earn their place. [A full-screen triangle](../evidence/core131/triangle.json) moved the median from 157.65 to 168.00 ms. [Explicit texture level](../evidence/core131/lod.json) moved it from 170.95 to 193.80 ms. Each had only one run. The source archive includes patches under docs/evidence/core131 for retesting against e347d5e.

[Simulation alone](../evidence/core131/tick.json) averaged about six microseconds per tick in the median batch. The Node test used 100 batches of 16 identical 12-second openings after 25 warmup batches. All final states matched. This narrow test excludes the interface, forecasts and rendering.

## Economy experiment

Reuse the existing background pass in deep water while running. At 960 × 540 CSS pixels, Economy draws the hull at 480 × 270 and the background at 240 × 135. Compare the texture above the sail in the [old bow view](../evidence/core131/old.png) and [new bow view](../evidence/core131/new.png). The water is softer. The [nine scenes](../evidence/core131/metrics.json) show a maximum mean channel difference of 0.3551 on a 255 scale. At most 0.098% of pixels differed by more than eight in any channel. The paused, forced, native, overhead, surface and shallow pairs matched exactly. Still frames cannot exclude shimmer.

Each renderer had six warmups and 16 timed draws. The order alternated and timing included synchronous pixel readback.

| Test | Original median | Candidate median |
|---|---:|---:|
| [First order](../evidence/core131/economy.json) | 51.00 ms | 38.25 ms |
| [Reversed](../evidence/core131/reverse.json) | 45.85 ms | 29.00 ms |
| [Unchanged control](../evidence/core131/control.json) | 47.50 ms | 49.10 ms |

## Running the game

Open ocean, 1440 × 900 desktop, 480 × 230 sea buffer, Economy. Each fresh launch had three seconds of warmup and 12 seconds of recorded animation callbacks. These samples measure browser scheduling and game work together.

| Launch order | Previous callbacks/s | Candidate callbacks/s | Previous / candidate p95 delay |
|---|---:|---:|---:|
| Previous first | [12.47](../evidence/core131/old.json) | [9.20](../evidence/core131/new.json) | 150 / 300 ms |
| Candidate first | [12.07](../evidence/core131/old2.json) | [10.98](../evidence/core131/new2.json) | 167 / 200 ms |

**Reject the change.** Both full-game runs moved in the wrong direction. The candidate also had just three callbacks in its worst rolling second in each run. These short samples cannot explain the cause or predict hardware performance. The release retains the previous renderer. The build hashes above identify experimental packages.

Reproduce on 0.130 with the updated measurement tools and the archived economy.patch. Run `BASE=e347d5e ECONOMY=1 node tools/paired28.mjs` and repeat with `REVERSE=1` then `CONTROL=1`. Check images with `BASE=e347d5e ECONOMY=1 OUT=/tmp/compare node tools/cmp29.mjs`. Build the standalone package for each version. For each package run `node tools/desktop-perf.mjs --smoke --quality=economy --view=external --warmup=3 --seconds=12 --build=dist/Abyss.html` with separate output paths. The hardware and target tests still require High.
