# Three British working decks

Art review for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#3](https://github.com/bpuryear/abyss-hunters/issues/3), on top of #235. The [atlas](https://github.com/bpuryear/abyss-hunters/pull/233) calls this group 04A. Three optional 1987 AI crossings take the branch from 88 to 91. No scheduled actors or player stations change. No new camera anchors are needed from Build.

Choose **New patrol → Coastal drill**, select a transit hull and launch. In Contacts choose Transit, press P and select Deck detail. Keep angle, let the clock run, reopen Photo, then return with Home and V. The [comparison](evidence/british/scale.jpg) shows Rover, Tide, Olna, Regent and Hecla in that order with the same lighting and metres per pixel. The compact survey vessel, split tanker and open stores deck retain different profiles even with common rails and boats.

| Crossing | What moves | Near / distant triangles | Static side overlap |
|---|---|---:|---:|
| Tide (Tidespring) A75 | Six independently phased derricks carry twin hanging hose loops. Two winding drums turn in their cradles. | 25,526 / 16,110 | 99.80% |
| Regent A486 | A canvas sling and drum cage travel on separate gantries. A paired hatch opens above strapped stores. | 21,046 / 16,694 | 99.93% |
| Hecla A133 | Orange-roof launches slide out with their telescoping davits. Two bridge lamps sweep independently. | 18,586 / 11,386 | 99.64% |

Each costs two draws in both states. The silhouette metric compares near and distant static hulls at 2.4 pixels per metre. It measures how much the game removes at distance. Historical likeness needs a separate review. See [costs](evidence/british/cost.csv), [source limits](evidence/british/sources.md) and [rig checks](evidence/british/motion.json). The hulls use secondary dimensions. The Resource photograph informs her sister Regent. No dated photograph of these three named ships was confirmed. The motions are illustrative loops with rigid slings and hoses.

## Critique and replay

Two independent AI reviewers saw six randomized top/bottom comparisons, two poses per ship at 1024 × 640. Both preferred the second build in all six. Geometry and camera changed together. The comparison cannot separate their effects or establish a player preference. In the linked strips the left image shows the first export and the right shows the final framing.

- [Tidespring](evidence/british/tide.webp) had hoses behind the controls. Lowering and moving the focal point outboard plus widening the view brought both loops into frame. Added ladders, collars and winding drums. The far rig can still merge with dark water.
- [Regent](evidence/british/regent.webp) had two trolleys 20 cm below their rails. They now meet the runners. The second camera still placed a brace across the load. A further forward offset cleared it in the test pair. An independent third reviewer preferred the offset in both poses. The load still lines up with the far footing at some angles.
- [Hecla](evidence/british/hecla.webp) gained roof numbers, rope coils, rails, ring buoys, spray strips and a breakwater. We adjusted the hull to 79 × 15.4 m and gave the funnel more headroom after the first close-up. The far boat is easiest to see by orbiting.

A clean Blender 4.3.2 rebuild reproduced the four packed files byte for byte. Each new deck was checked against its GLB at 103 clock samples including backward seeks and the loop seam. Maximum sampled discrepancy was under 0.004 mm. Across 24 half-second poses per ship, each moving assembly touched the hull and no two moving assemblies intersected. This does not exclude contact at the wrong point or a collision between samples. A separate tester exercised the second build at 1440 × 900. The final build passed encounter 4 at 1440 × 900 and encounter 5 at 1024 × 640 including return to Sable and the chart. The full suite passed 1,706 tests.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
blender -b -t 1 --python-exit-code 1 -P tools/wave3/check-contact.py -- "$out/animated"
node tools/check-naval.mjs "$out" > /tmp/fleet-metrics.json
node tools/fleet-scorecard.mjs /tmp/fleet-metrics.json
npm test && npm run build && npm run offline
SEED=4 HOME_CHECK=1 OUT=results/04a node tools/sea-trials.mjs tide regent hecla
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/04a-compact node tools/sea-trials.mjs tide regent hecla
```

## Startup and retained memory

[One paired software run](evidence/british/startup.json) in fresh Chromium processes, 1280 × 720. The launcher times include Playwright input and setup. After Sacramento, change through Rover, Olna, Algol, Wichita and Mars twice to isolate the cost of carrying the new assets. Enter each transit view and leave without saving, then collect garbage and sample Chrome's heap. These are two distinct CDP measures and should not be added.

| Check | #235 | 04A |
|---|---:|---:|
| HTML bytes | 29,128,332 | 30,101,215 |
| Navigation through setup to visible helm | 5,230 ms | 5,279 ms |
| Median launch to helm over ten changes | 228 ms | 254 ms |
| Retained JS heap after five / ten | 33.61 / 34.00 MiB | 34.54 / 34.93 MiB |
| Backing storage after five / ten | 49.55 / 49.55 MiB | 50.48 / 50.48 MiB |

The extra 0.93 MiB tracks the HTML increase. Both heaps grew another 0.39 MiB during the repeat cycle. The loader inflates only the chosen hull, but every base64 string still ships in the page. The next change tests lossless compression of triangle indices. One run cannot establish a consistent timing change.

```sh
SOFTWARE=1 node tools/fleet-startup.mjs before.html final.html
node tools/fleet-gpu.mjs tide regent hecla
```

For hardware startup omit SOFTWARE and provide CHROME if needed. The [native probe](evidence/british/native.json) found no WebGL 2 adapter with software rendering disabled on this Linux machine. Native M2 frame times, total memory, first-selection stalls and matched calm and rough runs at high detail remain open. Keep #215 open.
