# Long patrol exit comparison · 0.209

Press Q on a long patrol to compare exits. The comparison still uses the current helm orders. Escape closes it without booking or changing course.

The forecast now checks the ends of the civilian crossing interval against all three lanes. When the entire interval misses, the forecast skips building its 25 traffic positions. Otherwise it uses the original samples. Stopped liners remain in the occupancy check at anchor. Puffin keeps turning and departing on schedule. The forecast skips wake and job history writes. Live movement and save versions are unchanged.

## Matched timings

[Node measurements](evidence/core209/forecast.json) compare 0.208 at c39b1a1 with this change on seed 7 in ocean207-2. Four warmups preceded 15 measured pairs in alternating order. The comparison includes markup generation and excludes browser work. Every pair returned equal data and left its input unchanged.

| Elapsed | Civilian median, ms | Comparison median, ms | Comparison maximum, ms |
|---|---:|---:|---:|
| 22 min | 41 → 16 | 110 → 74 | 151 → 301 |
| 60 min | 26 → 9 | 63 → 37 | 143 → 170 |

The worst observed times increased. At 22 minutes, 13 of 15 comparisons still exceeded 33 ms. The main thread can stall. These observations do not establish M2 frame rates or long-session stability.

## Reproduction

Use Node 24 with the baseline commit in local git history. Run the timing scripts separately on an idle host. The browser check uses the prior offline build in the parent directory.

```sh
node --test forecast160.test.js forecast209.test.js
node tools/forecast209.mjs
npm run build && npm run offline && node tools/standalone.js
BUILD=../Abyss-0.208.0.html node tools/latency209.mjs
node tools/latency209.mjs
```

The full-step reference includes a relocated gate so the tug repeatedly crosses it. A shifted timetable forces a delay. Another case starts occupied and ends occupied. These fixtures exercise the rules independently of ordinary map placement.

## Browser check

[Prior build](evidence/core209/before/report.json) and [candidate](evidence/core209/play/report.json) each ran in three fresh Chromium contexts at 1152 × 720. The harness times Q keydown to the first animation frame with laid-out controls. The first opening had median 350 → 165 ms, and reopening after Escape had median 397 → 85 ms. The baseline includes a 1710 ms outlier. These small, sequential samples on a shared machine cannot isolate the effect of the change. They do not measure display presentation time.

[The panel](evidence/core209/play/compare.jpg) retained identical text, neutral heading focus, and the same paused helm readings after Escape. The duplicate red warnings and inconsistent labels between chart and panel still need a clarity pass.
