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
