# Open ocean frame timing · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## What was measured

The old desktop runner timed out looking for Open ocean on the title screen. After entering New patrol → Quick it also waited for an active view button that the game intentionally hides. The updated runner verifies the active state and the two canvases separately. It pauses at 00:00 before measuring live play at 1×. The new clock parser accepts both elapsed time and the earlier elapsed / deadline format.

The game is unchanged from 6e91603. Each launch uses the same offline file, seed 1987, High detail, 1440×900 viewport and device scale 1. Each view runs visible, hidden, hidden, visible, with five seconds of warmup and at least twelve seconds of sample time. Each starts a fresh browser. The first chart warmup overlapped the end of a failed launcher probe. Treat the absolute numbers as shared-host diagnostics.

The hidden condition sets CSS opacity to zero on the HTML controls. It keeps the same canvas size, scene framing, chart labels, DOM updates and input processing. It cannot isolate all UI cost. Photo mode would change the scene. The paired images show paused setup only. Times come from the running game.

[Chart visible](evidence/patrol-timing/chart/visible1.jpg) · [Chart hidden](evidence/patrol-timing/chart/hidden1.jpg) · [Exterior visible](evidence/patrol-timing/external/visible1.jpg) · [Exterior hidden](evidence/patrol-timing/external/hidden1.jpg)

## Running samples

Chromium on Linux used SwiftShader. The table counts animation callbacks, which can repeat a displayed frame. Percentiles and worst gaps are milliseconds. The last columns count gaps strictly longer than 50 and 100 ms. The worst second is the lowest callback count in a rolling one-second interval.

| View | Run | Game time | Wall s | Mean/s | Worst second | p50 | p95 | p99 | Worst | >50 | >100 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| chart | [visible1](evidence/patrol-timing/chart/visible1.json) | 00:05–00:17 | 12.08 | 41.30 | 17 | 16.7 | 50.1 | 216.6 | 566.7 | 25 | 13 |
| chart | [hidden1](evidence/patrol-timing/chart/hidden1.json) | 00:05–00:17 | 12.13 | 45.33 | 27 | 16.7 | 16.8 | 150.1 | 416.7 | 19 | 19 |
| chart | [hidden2](evidence/patrol-timing/chart/hidden2.json) | 00:05–00:17 | 12.03 | 40.97 | 5 | 16.7 | 16.8 | 316.7 | 566.6 | 20 | 15 |
| chart | [visible2](evidence/patrol-timing/chart/visible2.json) | 00:05–00:17 | 12.08 | 50.65 | 46 | 16.7 | 16.8 | 116.7 | 183.3 | 19 | 10 |
| external | [visible1](evidence/patrol-timing/external/visible1.json) | 00:04–00:16 | 12.35 | 1.78 | 0 | 516.6 | 1033.4 | 1116.6 | 1116.6 | 20 | 20 |
| external | [hidden1](evidence/patrol-timing/external/hidden1.json) | 00:04–00:16 | 12.62 | 1.51 | 0 | 666.7 | 1733.3 | 1733.3 | 1733.3 | 18 | 18 |
| external | [hidden2](evidence/patrol-timing/external/hidden2.json) | 00:03–00:16 | 12.48 | 2.00 | 0 | 499.9 | 933.3 | 1016.6 | 1016.6 | 24 | 24 |
| external | [visible2](evidence/patrol-timing/external/visible2.json) | 00:04–00:17 | 12.45 | 1.85 | 0 | 500.0 | 999.9 | 1050.0 | 1050.0 | 19 | 19 |

## What can we conclude?

[Chart pairs](evidence/patrol-timing/chart/score.json) give opposite results. Hiding the controls changed mean callback rate by +9.8% and −19.1%. Three of four samples fell below 30 callbacks in their worst second. The chart does not sustain the target on this guest.

[Exterior pairs](evidence/patrol-timing/external/score.json) show a severe stall in every sample. The only pair with matching clock windows ran 15.5% slower with the controls hidden. The second pair covered different game seconds. The scorer excludes that comparison even though each sample advanced within one tick of elapsed time. The game caps a single ordinary simulation step at one second, so long stalls can shift the measured window.

There is no consistent HUD speedup here. The Linux exterior is too slow for interactive play at High. These runs cannot tell us how much time the browser spends on the GPU or how a Mac will perform.

The scorer rejects mismatched builds, views, quality, display dimensions, HUD order, overlapping runs, inconsistent gap totals, stopped clocks and incorrect stutter counts. Each was checked by corrupting a separate copy of the first hidden chart sample. The [older build comparison](evidence/core154/final/score.json) still produces identical output.

## Reproduce

Use a quiet machine and fresh output directory. Run the following from the repository root after npm ci, npm run build and npm run offline.

```sh
bash tools/patrol-timing.sh results/patrol-timing --smoke
node tools/score154.mjs results/patrol-timing/chart --hud
node tools/score154.mjs results/patrol-timing/external --hud
```

Use --hardware for headed comparisons on a hardware GPU. That runs 60 seconds of warmup and 300 seconds per sample. Run the [physical M2 procedure](PERFORMANCE.md) separately with the visible HUD. Target mode rejects hidden-HUD runs. These samples cannot establish a 30 FPS floor on Apple hardware.

## Bash 3.2 launcher check

[Roadmap review](https://github.com/bpuryear/abyss-hunters/pull/162#issuecomment-7765612550) identified a failure before the first visible sample. The launcher at 8d4c53e expanded an empty array with nounset enabled. On Bash 3.2.57 both modes failed at line 17 with `flags[@]: unbound variable`. The array now always contains mode, view and timing arguments before the optional hidden flag is added.

The [argument test](../patrol-timing.test.js) ran on GNU Bash 5.2.37 and [Apple Bash 3.2.57](https://github.com/apple-oss-distributions/bash/tree/51bf3fc6f26e9517c3a2e4bc3d208f9b39b87178/bash-3.2) compiled on Linux with Linux compatibility headers and libbsd. Both shells passed both modes. Each invocation produced eight launch commands with four hidden flags and two scoring calls. The test checks every argument including the two time budgets, capture and report paths containing spaces, and the order of both views.

```sh
node --test patrol-timing.test.js
TIMING_BASH=/bin/bash node --test patrol-timing.test.js
```

Set TIMING_BASH to the specific Bash executable under test. A shell function records the command arguments without starting Chromium. This check supplies no new frame times. The separate target procedure still requires physical hardware.
