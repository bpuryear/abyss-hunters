# Contact shading on 63 surface ships

[Art handoff #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Previous review](SUPPORT_DECKS.md) · [Map generation by ship](evidence/shading/baked-maps.json) · [Paired setup run](evidence/shading/startup.json)

In Coastal drill, choose Tarawa and follow Transit. Enter Photo and choose Deck detail. Look beneath the aircraft at the white deck circle, then compare the pipes on Dubna and the hatch covers on Gäa. In the offline fleet viewer, pause the animation and switch **Deck shade** on and off. It affects only the surface ships. The 33 submarines keep their previous finish.

## How it works

A low viewing angle and the lack of contact shade made large aircraft look weightless. The new pass estimates how much nearby structure interrupts ambient light on upward-facing surfaces. It works in local metres, so the pattern remains fixed as a hull rolls, changes course or pauses. There is no change to motion, geometry, saved games or the number of draws.

The first near view projects the indexed static Blender triangles onto a small height map. At each texel, the red channel stores the filtered top height as a fraction of the tallest point on this hull. This sacrifices some height precision. The green channel stores a shade estimate from eight adjacent samples and four more distant samples. The border spans the largest offset so samples cannot wrap into the next row. Both channels fit in one RG8 texture. The map stays with the hull until disposal. Far detail skips the shader work and never needs to allocate a map by itself.

The shader reads both values once and restores some shade under overhangs using the difference between sampled and visible height. It fades the effect at coarse pixel footprints. This is an estimate of ambient shade. It does not model the long directional shadows of sunset, moving rigging, stacked decks or changing light across waves. Existing carrier vehicle contact still follows each animated chassis. Rigging narrower than a texel can leave mottling.

## Single-read revision

![River and Tarawa in the twelve-read build on the left and single-read build on the right](evidence/shading/one-read.webp)

Two independent AI reviewers compared randomized, unlabelled three-way close-ups in Coastal drill. Each of the six possible orders appeared once. The five-read prototype kept the old height field and reduced the number of directions. The single-read prototype moved the work to the initial CPU bake. After this review we padded its map and repeated all 18 captures. The largest normalized RMS difference from the reviewed six detail frames was 0.00011 on Nimitz.

| Ship | Top to bottom, reads | Reviewers’ preferences |
|---|---|---|
| Gäa | 5, 12, 1 | Both chose 1. Some diagonal stippling remains. |
| River | 5, 1, 12 | Both chose 1 for cleaner roof edges. |
| Dubna | 12, 1, 5 | Split over the harder crane edge. |
| Tarawa | 1, 12, 5 | Both chose 12 for contact under the helicopter nose. |
| Perry | 12, 5, 1 | Both tied all three. |
| Nimitz | 1, 5, 12 | One tied all three. One preferred 5 and 12 for tyre contact. |

The [isolated draw test](evidence/shading/isolated.json) held Tarawa, lighting and camera still at 480 × 300. Each path drew 30,164 triangles in four calls. Six warm-up rounds preceded 36 timed rounds balanced across every ordering. The synchronized readback is part of the time. Water, simulation and animated updates are excluded. A [same-code control](evidence/shading/control.json) reproduced exactly the same pixels.

| SwiftShader measurement | Off | Twelve reads | One read |
|---|---:|---:|---:|
| Isolated draw median, ms | 43.7 | 70.5 | 45.0 |
| Isolated draw p95, ms | 65.8 | 81.1 | 66.4 |
| Live frame median, ms | 1,116.6 | 1,266.6 | 1,366.5 |
| Live frame p95, ms | 1,233.3 | 2,633.3 | 1,766.5 |

The median **paired** change per isolated round was −13.55 ms. The [live repeat](evidence/shading/optimized-frame.json) showed no median improvement. Each live run sampled only 24 frames at 1440 × 900 after warmup. Live time and host load varied. Neither test establishes performance on a native GPU. Keep this experiment in draft pending a target hardware run.

The [new maps](evidence/shading/baked-maps.json) total 8,916,988 raw bytes across all 63 ships, up 372,888 bytes for the wider borders. CPU bake median rose to 1.923 ms and p95 to 4.537 ms, pooled over seven runs per model. The offline page is 21,422,039 bytes. All 1,727 tests passed along with production and offline builds and the 96-entry viewer check. Six repeat patrols covered beam, quarter and detail.

## Earlier twelve-read version at e8df2e64

The following images and measurements describe the initial implementation. The current version replaces its per-pixel neighbourhood lookups.

![Tarawa and Dubna before shading on the left and with twelve reads on the right](evidence/shading/contact.webp)

### What the reviews changed

Two independent AI reviewers saw ten randomized top/bottom pairs at the same paused pose. They reviewed the second iteration, before the final thin-line filter. Both preferred eight shaded ships. On Perry one preferred shading and one tied. Both tied the unchanged Sturgeon control. The judges had no access to the ordering key.

| Ship | Shaded position | Reviewer A / B | Main observation |
|---|---|---|---|
| Tarawa | Bottom | Bottom / Bottom | Stronger connection between wheels and fuselage |
| Nimitz | Top | Top / Top | Small gain under parked tractors |
| Perry | Bottom | Tie / Bottom | Subtle change near cabin base |
| Dubna | Top | Top / Top | Stairs and pipeway stand out |
| Newport | Top | Top / Top | Clearer crane pedestal and stairs |
| Amur | Top | Top / Top | Better seated hatches |
| River | Bottom | Bottom / Bottom | Bands on right roof |
| Novara | Top | Top / Top | Soft edge by vent |
| Gäa | Top | Top / Top | Streaks under rigging |
| Sturgeon | Unchanged | Tie / Tie | All three original and final JPEG pairs matched byte for byte |

The first filter treated a thin overhead cable as a tall wall. The final version limits the rise of isolated samples using support along both axes. A fresh blind review preferred the revised Gäa, gave the earlier River a slight edge for its smoother cutoff and tied Novara, Tarawa and Dubna. Some mottling remains by the mast. No competitive superiority claim follows from these small internal checks.

![Gäa and River before the thin-line change on the left, after on the right](evidence/shading/rigging.webp)

### Costs and verification

The first version walked entire triangle bounds. The final version walks only covered spans and limits the map to four samples per metre and 1,024 across the longer projected dimension, plus a border. Total raw map bytes across the 63 models fell from 16,729,396 to 8,544,100. This is a sum across the roster. A single largest map is 523,260 bytes on Forrestal. Temporary height storage adds the same amount while building a map.

All 63 maps reproduced the same bytes after warm-up over seven runs each. The pooled CPU median was 1.59 ms and p95 was 3.659 ms. The benchmark excludes upload, rendering and driver overhead.

| Chromium software run | #243 | Shaded |
|---|---:|---:|
| Offline HTML, bytes | 21,418,621 | 21,421,702 |
| Navigation to first helm, ms | 5,395 | 4,500 |
| Median launch to helm over ten ship changes, ms | 244 | 257 |
| Final JS heap, MiB | 26.81 | 26.85 |
| Final backing storage, MiB | 42.55 | 43.60 |

The second build took 13 ms longer at the median ship change and retained another 1.05 MiB of backing storage. The Chrome memory counters cover different categories. Do not add them. One paired run is insufficient to infer a reliable speed difference.

The 1,726 tests and both production and offline builds passed. Ten paused encounter 5 runs covered beam, quarter and detail at 1024 × 640. Encounter 4 added moving 1440 × 900 patrols for Tarawa, Gäa and River, with Home and chart return. Viewer checks opened all 96 models, toggled shade at a fixed pose and verified the exact original canvas on re-enable. The [native check](evidence/shading/native.json) found no hardware WebGL 2 adapter here. The M2 performance check remains open.

### Live frame regression

One matched Tarawa deck-detail run at 1440 × 900 on Linux SwiftShader, with 24 warm-up frames and 24 measured frames in each build, showed a regression. Median frame interval rose from [1,116.6 ms](evidence/shading/before-frame.json) to [1,266.6 ms](evidence/shading/after-frame.json). The 95th percentile rose from 1,233.3 to 2,633.3 ms. Both builds ran far below the frame target. With so few intervals, the slow tail is especially sensitive to outliers. The two builds used the same camera preset and different live clock windows.

Keep native approval open. Repeat on the target Mac with software rendering disabled and the full sample count. If the cost persists, test fewer texture samples against the same paired shots, particularly the streaks on Gäa and wheel contact on Tarawa.

## Repeat

Save the offline build of #243 as before.html. Use the commands below in the current checkout. The [viewer instructions](SUPPORT_DECKS.md#repeat) also cover rebuilding the Blender files.

```sh
npm test
npm run build
npm run offline
node tools/deck-shading.mjs
git show e8df2e64:models/deck-shading.js > /tmp/deck-reference.js
REFERENCE=/tmp/deck-reference.js node tools/deck-draw.mjs
SOFTWARE=1 node tools/fleet-startup.mjs before.html dist/Abyss.html
node tools/fleet-gpu.mjs tarawa river gaa
BUILD=before.html SOFTWARE=1 FRAMES=24 node tools/fleet-gpu.mjs tarawa
SOFTWARE=1 FRAMES=24 node tools/fleet-gpu.mjs tarawa
ships="tarawa dubna gaa river amur newport nimitz novara perry sturgeon"
FIXED_POSE=1 BUILD=before.html OUT=results/old node tools/sea-trials.mjs $ships
FIXED_POSE=1 OUT=results/new node tools/sea-trials.mjs $ships
node tools/fleet-viewer/compare.mjs results/old results/new results/Compare.html $ships
SEED=4 HOME_CHECK=1 OUT=results/moving node tools/sea-trials.mjs tarawa gaa river
```
