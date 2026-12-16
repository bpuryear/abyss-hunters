# Smaller downloads for 126 Blender ships

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Fleet in #269](NORTHERN_ESCORTS.md) · [Earlier index compression](FLEET_PACKING.md) · [Updated scorecard](evidence/streams/cost.csv) · [All 261 comparisons](evidence/streams/savings.csv)

The offline game shrank from **28,051,347 to 18,935,876 bytes**. This saves 9,115,471 bytes (32.5%) across the build. All 126 ship payloads shrank. Combined hull and deck savings ranged from 12.34% on Sovremenny to 60.27% on Iwo Jima.

| Group | Draws | Previous gzip bytes | New gzip bytes |
|---|---:|---:|---:|
| Hulls | 126 | 13,645,055 | 7,329,162 |
| Animated decks | 126 | 1,142,559 | 637,763 |
| Shared fittings | 9 | 67,488 | 48,411 |
| Total | 261 | 14,855,102 | 8,015,336 |

## Pipeline

Many sharp corners share positions but need different normals. Repeated deck structures also share elevations. For each axis the exporter lists the distinct 32-bit coordinate values in order of first appearance. It groups the four bytes of each value by significance and stores a stream of unsigned 16-bit changes to the table index. It keeps the earlier format when compression cannot cover the extra flag. During this rebuild the Wave 2 pennant validation stopped on an undefined point variable. Restoring its local scratch vector let the original gap check run on all 25 hulls.

When a ship loads, the reader expands the three tables into the same XYZ buffer layout as before and copies the existing normal, colour and triangle streams. It allocates a temporary inflated buffer and a small table per axis during loading. No new work occurs per frame. Raw assets and the earlier index-only records still load. The standalone GLB viewer and Blender source geometry do not change.

## Checks in the running game

![Los Angeles, Gäa and Hamburg in the offline game, with their deck details](evidence/streams/replay.webp)

All **114,468,210 decoded bytes** matched the original buffers. The checker used Node zlib and independent index reconstruction for the baseline and the shipping fflate reader for the new assets. The old and new metadata matched after excluding encoding fields. The entire 126-ship silhouette report and the 103-sample motion report per ship were byte-identical to the parent. Tests cover negative zero, subnormals, a maximum finite float, odd vertex counts, unsigned wrap, damaged input and the fallback path.

[Twenty image pairs](evidence/streams/frames.csv) matched byte for byte. An independent offline replay checked Los Angeles and Gäa in scenario 5 at 1440 × 900 in the selected view, Deck detail and Home. Hamburg ran the full scenario 4 and 5 sequence at 1440 × 900 and 960 × 600 respectively, including underway, broadside, quarter, two deck phases and Home. All returned to the chart. Hamburg restored by name at 133.7 m and kept the same geometry across [near, far and return](evidence/streams/zoom.ndjson). All 1,831 tests and both builds passed. Vite still warns about large chunks.

## Timings and limitations

[Baseline first](evidence/streams/attempt.json) · [New build first](evidence/streams/reverse.json) · [Hardware probe](evidence/streams/native.json)

Each row used a fresh offline Chromium process on Linux with SwiftShader. Open Sacramento, then switch through Rover, Olna, Algol, Wichita and Mars twice. The clock pauses between inputs. Navigation includes automated setup. The last two columns are separate Chromium counters after leaving the tenth switch and requesting garbage collection. Do not add them.

| Order | Build | Navigation to helm | First launch to helm | Median switch | Final JS heap | Final backing storage |
|---|---|---:|---:|---:|---:|---:|
| 1 | #269 | 5,482 ms | 2,201 ms | 244 ms | 33.17 MiB | 48.87 MiB |
| 2 | New | 5,987 ms | 2,302 ms | 233 ms | 24.49 MiB | 40.18 MiB |
| 3 | New | 5,048 ms | 2,400 ms | 242 ms | 24.49 MiB | 40.18 MiB |
| 4 | #269 | 5,031 ms | 2,293 ms | 222 ms | 33.17 MiB | 48.87 MiB |

Final JS heap fell 8.68 MiB in both comparisons. Both builds retained about another 0.4 MiB during the second five switches. First launch to helm was 101 and 107 ms slower on the new build. Median switch times moved in opposite directions. These two pairs cannot establish a startup improvement or explain the first launch regression. Peak memory and retention across every distinct class remain open.

Three separate Node runs measured base64 through geometry creation for both the hull and deck, excluding shaders, props and GPU uploads. Each process warmed both formats and alternated order over six measured passes per ship. A 44 ms Black Swan sample in the first run did not repeat as the slowest ship. Long stalls still need investigation.

| Run | Median, old → new | 95th percentile, old → new | Maximum, old → new |
|---|---:|---:|---:|
| [1](evidence/streams/decode.json) | 1.934 → 1.430 ms | 3.780 → 2.881 ms | 21.884 → 44.003 ms |
| [2](evidence/streams/decode2.json) | 2.023 → 1.470 ms | 4.180 → 3.160 ms | 35.930 → 17.814 ms |
| [3](evidence/streams/decode3.json) | 1.954 → 1.451 ms | 3.871 → 2.758 ms | 19.590 → 10.544 ms |

No native WebGL 2 adapter was available. Matched high-detail calm and rough patrols on the target M2 remain open, including first selection, 30 FPS and 60 FPS checks.

## Repeat

Use the same Blender 4.3.2 exports as #269, with npm dependencies installed. Save the #269 offline game as before.html. If rebuilding from Blender source, use the corrected exporter on this branch via `sh tools/eras/rebuild.sh`.

```sh
base=$(mktemp -d)
git archive 614a7243 models/naval.json models/yard.json models/refit.json models/outfit.json | tar -x -C "$base"
out=tools/atlantic12/models
node tools/pack-naval.mjs "$out"
node tools/wave3/pack-refit.mjs "$out"
node tools/pack-naval.mjs "$out" --yard
node tools/pack-outfit.mjs "$out/props"
node tools/check-fleet-packing.mjs "$base/models" > "$base/savings.csv"
node tools/check-naval.mjs "$out" > "$base/metrics.json"
node tools/fleet-scorecard.mjs "$base/metrics.json"
node tools/wave3/check.mjs "$out"
node tools/fleet-decode.mjs "$base/models"
npm test && npm run build && npm run offline
SOFTWARE=1 node tools/fleet-startup.mjs before.html dist/Abyss.html
SOFTWARE=1 node tools/fleet-startup.mjs dist/Abyss.html before.html
SEED=4 HOME_CHECK=1 OUT=results/s4 node tools/sea-trials.mjs hamburg
SEED=5 COMPACT=1 HOME_CHECK=1 OUT=results/s5 node tools/sea-trials.mjs hamburg
node tools/transit-restore.mjs hamburg
node tools/zoom.mjs hamburg
node tools/fleet-gpu.mjs hamburg
```
