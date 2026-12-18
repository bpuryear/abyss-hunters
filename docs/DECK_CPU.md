# Deck animation CPU comparison

Hornet made the cost of rotating the deck vertices hard to ignore. A single update may touch 1,629,900 bytes of position and normal data before the ensign. The new path splits the yaw-only carriage from the elevating barrel. That removes the per-vertex range test. The vertical normal on the carriage never changes. The barrel retains the same order of rotations. Rounding each packed component still breaks half ties towards positive infinity, including for negative values.

## Check the result

Use Node 24.22.3, a full checkout and the [carrier parent](https://github.com/bpuryear/abyss-hunters/tree/8e8090e1). Run these from the revised checkout. The previous module needs access to the same Three.js dependency.

~~~sh
npm ci
git show 8e8090e1:models/deck-batteries.js > models/baseline.mjs
node tools/wave2/deck-compare.mjs models/baseline.mjs essex casablanca ticonderoga emory
~~~

The comparison checks every supported model even when the timing list is empty. Each pair starts with two independent model instances. After each animation call it compares the raw bytes of both attributes, Three.js usage, version and pending upload ranges. It clears the ranges as a renderer would. The 289 poses at 24 Hz cover both ends of a full loop. Eight more calls exercise pause, stow, loss and reactivation.

[Source branch, 29 ships](evidence/deck-cpu/source.txt) · [Combined Transit build, 36 ships](evidence/deck-cpu/fleet.txt)

All pairs agreed on every call. For the second run, generate the #403 preview with main ccf691b8 and wave 5f49fcc1. Save its original deck-batteries.js beside the module as baseline.mjs, copy in the revised module and tools/wave2/deck-compare.mjs, and run the command above with perry in place of ticonderoga. The combined preview on #403 retains the previous module until Build selects the optimization.

## Measured cost

Median elapsed milliseconds per model update in Node, with 720 warmup calls and 2,160 measured calls at 60 samples per second of simulated patrol time. The comparison alternates call order each frame.

| Asset | Source parent | Source revised | Combined parent | Combined revised |
|---|---:|---:|---:|---:|
| Hornet CV-12 | 1.639 | .530 | 1.856 | .555 |
| Casablanca CVE-55 | .370 | .118 | .409 | .146 |
| Emory S. Land | .0027 | .0019 | .0048 | .0032 |

The two carriers also used less thread CPU time on average in both runs. The scanner-only Emory result was too small for a reliable conclusion. Its mean thread CPU time rose from .0019 to .0036 ms in the first run and fell in the second. Other jobs shared the four CPU cores, which distorted the wall-clock tails. Upload ranges and draw counts remain unchanged. The benchmark excludes the GPU, rendering, simulation, audio and browser frame scheduling.

The optimized combined game passed its production build and 2,322 tests. The standalone source passed production and offline builds and 2,078 of 2,079 tests. The Moss clear East estimate failed on both source revisions. The standalone game grew by 159 bytes to 39,110,874.

Chromium with SwiftShader replayed Coastal drill 4 on each optimized carrier. Both patrol logs, including their saved journal hashes, matched [the parent](evidence/pacific-carriers/patrol.txt) after stripping the comparison headings and parent hashes. For each carrier the Broadside, Quarter and Deck detail JPEG files compared byte for byte with their earlier captures. Native GPU timings remain open.
