# Performance record · 14 December 2026

## Linux observations

Debian 13 cloud guest, Intel Xeon Platinum 8370C, kernel 6.18.64, Chromium 156.0.8078.79 headless with SwiftShader enabled. Shared CPU. One 1440×900 CSS viewport at device scale 1, default full-detail settings, antialiasing, initial moderate conditions, 1× clock, Sable plus three merchant vessels and Kestrel. Seed 1987. The chart runs first, then the initial submerged orbit at 38 m. Browser animation callbacks approximate presentation cadence. They do not measure GPU completion. Navigation and initial scene selection are excluded.

|View|Seconds|Frames|Mean FPS|p50 ms|p95 ms|p99 ms|Worst ms|JS heap MB|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Chart|12.02|680|56.59|16.7|23.0|65.8|158.5|5.28|
|External|13.34|13|0.97|983.3|1820.5|1820.5|1820.5|11.89|

[Raw samples summary](evidence/frames.jsonl). Use SOFTWARE=1 SECONDS_PER_VIEW=12 URL=http://localhost:4173/Abyss.html node tools/frames.js against Vite preview. The external view is impractical on this software renderer. Only 13 frames were measured. Investigate shader cost and mesh coverage with GPU timing before attributing a specific bottleneck. The chart also exceeds the 33.3 ms budget in the tail. No automatic detail reduction.

[Node batch](evidence/linux.json) ran 500 seeded patrols in 2.19 s, p95 9.61 ms per whole patrol with final RSS 41.9 MB. Counts reflect three designed pilot policies. They are not player success rates.

## Unverified target protocol

Use a 13-inch 2022 MacBook Pro, Apple M2 8-core CPU and 10-core GPU, 16 GB unified memory, plugged in, low power disabled. Record actual OS build, browser version, WebGL renderer, thermals and exact configuration before testing. Use hardware acceleration, 1440×900 at scale 1, full detail, default camera and seed. Repeat three times after cold launch, report load stalls separately, record 60 s warmup and 300 s per case. Use the on-screen stats for triage only. Record callback times, worst rolling second, p50/p95/p99, peak process memory and CPU/GPU traces with Instruments. Budget 33.3 ms, stretch 16.7 ms. Require sustained 30 FPS minimum and investigate each missed frame.

Run chart, submerged orbit, surface at 0 m, rough weather after 10 simulated minutes, repair and traffic, 32× return and a two-hour sequence of patrols. Compare captures at fixed ticks. Dense fleet, complex adversary and multiple effect stress scenarios still need fixtures. No target data, GPU traces or soak result exists.

## 0.2 rerun

Same short 1440×900, 1×, default full-detail Chromium protocol and Linux guest as above. [Record](evidence/v2/frames.jsonl).

|View|Seconds|Frames|Mean FPS|p50 ms|p95 ms|p99 ms|Worst ms|JS heap MB|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Chart|12.01|707|58.89|16.7|19.3|26|136.2|5.55|
|External|12.31|33|2.68|357.8|682.6|773.8|773.8|16.14|

External cadence improved from 0.97 to 2.68 FPS on this software renderer and the measured JS heap increased. This remains far below playable. The small chart change could be ordinary run variation. No M2 test.

The [renderer microbenchmark](OCEAN.md) uses a different workload. With the dev server running use node tools/sea-profile.js. Set ECO=1 to request the optional lower-resolution mode. In the final lighting pass, isolated 960×540 synchronized warm medians were [232 and 1180 ms](evidence/v2/isolated.jsonl) at 38 m and at the surface. [Concurrent testing](evidence/v2/concurrent.jsonl) gave 304 and 2518 ms. The final lighting is more expensive underwater than the 130 ms first optimization. Kept the lighting because the review favored hull readability and the median remained well below the original 1010 ms. Surface improvement remains uncertain. All numbers are short shared-host observations.

## 0.3 scope

The chart now caches terrain and the exterior uses a wider canvas with an optional interactive inset. The 0.2 results above are historical. Repeat the same protocol for this build before drawing performance conclusions.

## Frozen views in 0.7

The renderer skips unchanged frames after a paused camera settles. Capture forces a draw before reading the WebGL buffer. Economy uses full viewport resolution during photography. RAF counts during pause measure browser callbacks and are unsuitable for reporting gameplay throughput. No new sustained M2 result.

## 0.28 · underwater cost

The full-screen underwater shader was the first candidate for optimization. A diagnostic removal of the dome in an isolated boat view substantially reduced cost. The production renderer keeps the dome, reuses its underwater haze and excludes the above-water branch from the deep program. The measurements below include the rest of the visual changes.

|Test|0.27|0.28|
|---|---:|---:|
|960×540 render plus pixel readback, median|121.85 ms|91.75 ms|
|1280×720 live exterior callback rate|4.89/s|8.57/s|
|Live p95 interval|301.6 ms|187.5 ms|
|Elapsed game seconds in about 12 real seconds|12|12|

[Paired samples](evidence/core28/paired.log) came from `node tools/paired28.mjs` with Chromium 156 and SwiftShader. At 38 m, the isolated own-boat scene rendered sixteen paired timestamps after two warmups. The first renderer alternated. The new renderer was faster in 15 pairs, slower at 3.4 seconds, and reduced median time 24.7%. Both versions include a synchronous one-pixel readback. This measures render cost in a controlled scene, not playable FPS.

The [earlier](evidence/core28/live27.log) and [revised](evidence/core28/live28.log) live checks each ran once using LIVE=12 in tools/orbit.js after leaving photo mode. These include other vessels, interface and simulation. Callback intervals proxy presentation and host contention can change these numbers. The final CSS adjustment applies only when the emergency panel opens, after this sample. Neither run establishes target M2 performance. Both are below 30 FPS on this software stack.

## 0.29 · isolating the underwater background

The default renders the deep-water dome to a texture at half width and height while moving. The original foreground resolution and multisampling are unchanged. All measurements below use this setting on 0.29 and the old single-pass renderer on 0.28. Do not use these numbers as a test of full-resolution water on M2. Enable Full-resolution deep water and disable Economy graphics for that test.

|Measurement|0.28|0.29|
|---|---:|---:|
|Median synchronized render at 960×540|91.40 ms|52.95 ms|
|Live exterior callbacks per second at 1280×720|9.76|14.75|
|Live p95 interval|145.6 ms|92.6 ms|
|Live worst interval|192.5 ms|154.6 ms|
|Game seconds over 15 real seconds|15|15|

[Paired readings](evidence/core29/paired.log) use Chromium 156 SwiftShader, a 38 m submerged view and the same paired method as 0.28. The candidate was faster in all sixteen pairs. Median cost fell 42.1%. The [earlier](evidence/core29/live28.log) and [new](evidence/core29/live29.log) live samples ran once each, including the moving camera, user interface and scene. The two protocols have different resolutions, work and timing. They cannot be converted into a hardware prediction. Neither live run met the 30 FPS target.

The [resize check](evidence/core29/cycle29.log) counted two textures and one framebuffer after warmup and the same counts after 32 size and quality cycles. These counters cover WebGL handles allocated after renderer creation. This does not establish heap stability or long-session performance.

## 0.33 · Plume draw range

Geometry inspection only. A lone steady stream after the seven-second burst submits 960 vertices, down from 3,100. Two adjacent streams submit 1,920. Two nonadjacent streams include the dormant middle range. The maximum during a burst is now 4,180 versus 3,100. Increased shader work and transparency cost mean these counts cannot establish a frame-rate gain. Validate near-camera and multiple-breach cases on M2.

## 0.45 · Fjord at 1×

[Raw callbacks and environment](evidence/core45). One headless Chromium 156 process at a time under Linux SwiftShader, four CPU quota cores, 1280 × 720 at DPR 1. Live exterior of Fjord above the helm. For each build set BUILD to the offline HTML and run `QUALITY=default node tools/frames45.mjs`, then repeat with `QUALITY=economy`. For the longer pair set a distinct OUT folder and add `SAMPLES=30 WARMUP=10`. All rows report callback intervals. They include scheduling delays and exclude warmup. The first baseline script expected a full-height viewport after writing its report. The HUD leaves 510 px for water. Only the final buffer size was recorded for this baseline.

| Build | Mode | Width | Warmup + samples | FPS | Median ms | p95 ms | Worst ms |
|---|---|---:|---:|---:|---:|---:|---:|
|0.44|Balanced|1280|4 + 10|0.66|1358.3|2099.9|2099.9|
|0.45|Balanced|1280|4 + 10|0.66|1358.3|2433.2|2433.2|
|0.44|Economy|480|4 + 10|5.17|200.0|283.4|283.4|
|0.45|Economy|480|4 + 10|4.14|183.3|650.0|650.0|
|0.45|Adaptive|480|10 + 30|5.28|183.3|350.0|366.6|
|0.45|Economy|480|10 + 30|4.77|183.3|366.6|466.7|

Adaptive stepped from 1080 to 640 to 480 during warmup. The median at 480 was identical to Economy. A large stall made the short Economy run slower than its predecessor. Default remained extremely slow. These short single runs cannot establish a shader speedup. Simulation caps each normal frame's advancement at one second, so under heavy load the clock falls behind elapsed time. The baseline default sample advanced ten game seconds in 15.1 seconds. No hardware GPU timing or M2 result. Test High separately on target hardware with the protocol above.

## 0.48 · Keeping two moving vessels in view

The first version of Frame both recalculated the fit each tick. A tiny change to the zoom invalidated all terrain contours. The corrected renderer transforms the cached sheet to match the new world scale and center. It redraws the sheet after a zoom change beyond 4%, a contour interval change, a viewport, density or hazard change, or a pan that would expose the margin. Ship markers, positions and the ruler still use the exact transform.

| Protocol | First implementation | With reuse |
|---|---:|---:|
| Node moving chart, median / p95 ms | 13.669 / 32.735 | 0.509 / 0.855 |
| Terrain rebuilds over 120 measured moving ticks | 120 | 0 |
| Chromium terrain submission, median / p95 ms | 25.2 / 28.2 | 0.1 / 0.3 |

Use the commands in tools/pair-cost48.mjs to compare [before](evidence/core48/pair-before48.json) and [after](evidence/core48/pair-after48.json). Same chart source, Bergen at 978 × 510, 21 warmup ticks. The Node canvas stub omits rasterization, forecasts and GPU work.

For [browser before](evidence/core48/before-cache.json) and [browser after](evidence/core48/paired/terrain.json), run tools/pair48.mjs with each offline build. The earlier candidate uses terrain.js from d1b1e3a and the same new paired chart. On Chromium under Linux, 1280 × 720 at 120% UI, the probe times the map transform through the first drawImage submission on each of 20 distinct advancing game seconds at 4×. Each build ran once. Timing resolution matters at the lower end. This cannot establish end-to-end FPS, visual smoothness or M2 performance.

## 0.49 · Economy water at 1×

Both ships show fewer small bright patches and slightly less frame-to-frame change. The tradeoff is softer fine detail. Local contrast fell 7.6% on Fjord and 6.1% on Bergen. The wider tonal range changed by less than 0.4% on either ship.

| Foreground water | [Fjord baseline](evidence/core49/B/water.json) | [Fjord candidate](evidence/core49/A/water.json) | Bergen baseline | Bergen candidate |
|---|---:|---:|---:|---:|
| Isolated highlights per frame | 26.2 | 16.0 | 21.0 | 15.6 |
| Luma spread, p90 − p10 | 66.38 | 66.17 | 68.21 | 68.11 |
| Mean absolute step between adjacent pixels | 2.67 | 2.47 | 2.88 | 2.70 |
| Mean absolute change over 250 ms | 10.90 | 10.63 | 11.50 | 11.20 |
| Pixels changing by more than 64 levels | 0.714% | 0.581% | 1.077% | 0.927% |

Five frames per ship cover one second on a stepped browser clock. The crop spans x 368–1263 and y 352–505 in the 1280 × 720 HUD. Highlights are groups of 1–20 connected pixels at or above 140 on a 0–255 luma scale, excluding groups touching the crop edge. Waves, camera movement and rain contribute to the differences, so the counts alone cannot establish less flicker.

A separate live **Fjord** run on Linux Chromium 156 with SwiftShader measured [4.48 callbacks/s](evidence/core49/B/convoy-economy.json) and [4.80 callbacks/s](evidence/core49/A/convoy-economy.json) at a 480 × 192 drawing buffer. Median intervals went from 208.4 to 199.9 ms and p95 from 500.0 to 383.3 ms. One run per build includes browser scheduling. Both fall short of 30 FPS. Bergen timing and M2 performance remain unverified.

The baseline used build `9231469b`. Candidate screenshots used `55b066ec` and timing used `0cbcad51`. Both candidates shared the water renderer. To repeat, set BUILD and OUT per build, run `node tools/water49.mjs` for each SUBJECT (Fjord and Bergen), then `python3 tools/water-metrics49.py "$OUT"`. Time separately with `SCENE=convoy QUALITY=economy WARMUP=10 SAMPLES=30 node tools/frames45.mjs`.

## 0.90 · Timing controls

For underwater motion use [the 0.90 procedure](PLAYTESTS.md#090--moving-water). At 960×540 the Balanced backdrop now has 480×216 samples. High bypasses that texture. In the benchmark BATCH=4 renders four successive simulated views before one synchronous WebGL readback. CONTROL=1 loads the baseline source into both slots with different JS global names. REVERSE=1 swaps canvases and which participant draws first. Keep other expensive jobs idle. The benchmark reports synchronized render cost. It does not measure frame pacing, input latency, GPU-only time or interactive FPS.

## 0.100 · Open ocean desktop harness

The earlier frames script launched Glass Tide. The [new harness](../tools/desktop-perf.mjs) starts Open ocean at high quality, records browser callback intervals and clock changes, and checks WebGL, view, pause state and renderer. [Linux chart smoke](evidence/core100/smoke.json) used Chromium with SwiftShader. In a two-second sample with no warmup, 48 callbacks averaged 23.8 per second. The slowest complete rolling second contained 22 callbacks. Two intervals exceeded 33.3 ms and one took 633.4 ms. Shared cloud CPU and startup work confound this result. Treat it only as a harness check.

Run the commands from the repository root after building the offline file. Hardware mode rejects reported software renderers. Target mode also checks the machine profile documented above. Use a fresh browser for each trial. Record thermals, power and Instruments data separately. The two automated views cover only part of the full target protocol. There is no M2 pass.

```sh
node tools/desktop-perf.mjs --smoke --out=/tmp/smoke.json
for view in chart external; do
  for trial in 1 2 3; do
    node tools/desktop-perf.mjs --target --view="$view" --out="m2-$view-$trial.json"
  done
done
```
