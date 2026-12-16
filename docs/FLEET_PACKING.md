# Smaller fleet downloads

[Art integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Three working decks #237](BRITISH_AUXILIARIES.md) · [91 comparisons](evidence/british/savings.csv) · [Full startup log](evidence/british/packing.json)

Adjacent triangles often share a vertex or visit the next vertex in sequence. Encoding the jump from one vertex index to the next lets gzip recognize those repeated patterns across a mesh. Both directions use unsigned 16-bit arithmetic. Zero repeats the previous vertex and 65,535 steps back one. The first index is absolute. Only fleet records marked `indexDelta` use this path.

The encoder walks back to front in a private buffer. The reader walks front to back once in the newly inflated buffer, before handing the array to Three.js. Always pass a fresh buffer for each marked decode. There is no per-frame work. The format leaves other assets and saved games alone.

## Comparison

| Measure | #235 · 88 | #237 · 91 | Compressed · 91 |
|---|---:|---:|---:|
| Offline HTML bytes | 29,128,332 | 30,101,215 | 20,398,947 |
| Navigation through setup to visible helm | 5,230 ms | 5,279 ms | 4,633 ms |
| First launch click to helm | 2,587 ms | 2,161 ms | 2,139 ms |
| Median launch to helm on ten changes | 228 ms | 254 ms | 226 ms |
| JS heap after changes 5 / 10 | 33.61 / 34.00 MiB | 34.54 / 34.93 MiB | 25.30 / 25.69 MiB |
| Backing storage after change 10 | 49.55 MiB | 50.48 MiB | 41.23 MiB |

From #237 the offline file shrank by 9,702,268 bytes (32.2%). All 91 combined hull and deck payloads shrank, from 23.15% on Sovremenny to 49.81% on Type 22. The total compressed geometry fell from 16,431,778 to 9,153,129 bytes before base64. Runtime geometry sizes, draw counts and triangle budgets are unchanged.

These are fresh Chromium processes on one Linux machine in the order shown. The software run pauses the game clock between inputs. Navigation includes automated setup, launch and observation of the helm. Each process opens Sacramento and cycles through Rover, Olna, Algol, Wichita and Mars twice. It enters the selected view, exits to menu and collects garbage before sampling memory. Heap and backing storage are separate Chrome counters. Do not add them. All variants retained another 0.39 MiB of JS heap during the second cycle. The size and buffer comparisons are deterministic. One run per build cannot establish a speedup, total memory use or native frame rate.

## Repeat

Save the three unmodified model packs and offline HTML from #237 before switching revisions. The following checks expect Blender 4.3.2 and installed npm dependencies.

```sh
mkdir -p /tmp/packed-before
git archive 935690da models/naval.json models/yard.json models/refit.json | tar -x -C /tmp/packed-before
sh tools/eras/rebuild.sh
node tools/check-fleet-packing.mjs /tmp/packed-before/models
npm test && npm run build && npm run offline
SOFTWARE=1 node tools/fleet-startup.mjs before.html final.html dist/Abyss.html
COMPACT=1 HOME_CHECK=1 OUT=results/packed node tools/sea-trials.mjs tide regent hecla nimitz gaa
```

The comparator verified the entire buffer and metadata for all 182 draws. The 91 animation and silhouette reports matched #237 byte for byte. The compiler still warns about the size of the main bundle. For native tests use CHROME, omit SOFTWARE and run `node tools/fleet-gpu.mjs tide regent hecla` separately. Matched M2 runs remain open.

## Integration check

- Review branch passed 1,707 tests, production build and offline build. A stepped Chromium replay loaded Nimitz, Tide, Regent, Hecla and Gäa and returned to Sable and the chart. All 15 matched screenshots of 04A at 1024 × 640 (beam, quarter, two close views and Home) were byte-identical to #237.
- Temporary checkout with main at c3ff2f25 passed build, offline, 1,772 tests and the compact sea trials for Nimitz and Hecla. The first archive excluded the captain-credit and service-ledger evidence directories. Restoring both from the same tree fixed two missing-fixture errors before the full rerun.
- The underlying stack still conflicts with main in two places. For the temporary check, retain both the captain and waveTwo imports in main.js. In ocean.js retain deck focus and the transit camera, then use main's five-argument orbitDistance fallback for other views. Neither resolution is committed. Build owns final integration.
