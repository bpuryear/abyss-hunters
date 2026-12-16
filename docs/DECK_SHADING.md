# Contact shading on 63 surface ships

[Art handoff #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Previous review](SUPPORT_DECKS.md) · [Map generation by ship](evidence/shading/bake.json) · [Paired setup run](evidence/shading/startup.json)

In Coastal drill, choose Tarawa and follow Transit. Enter Photo and choose Deck detail. Look beneath the aircraft at the white deck circle, then compare the pipes on Dubna and the hatch covers on Gäa. In the offline fleet viewer, pause the animation and switch **Deck shade** on and off. It affects only the surface ships. The 33 submarines keep their previous finish.

![Tarawa and Dubna in the previous build on the left and this build on the right](evidence/shading/contact.webp)

## What changed

A low viewing angle and the lack of contact shade made large aircraft look weightless. The new pass estimates how much nearby structure interrupts ambient light on upward-facing surfaces. It works in local metres, so the pattern remains fixed as a hull rolls, changes course or pauses. There is no change to motion, geometry, saved games or the number of draws.

The first near view projects the indexed static Blender triangles onto a small height map. Each row stores only the highest sample at each point. A two-channel linear texture preserves fractional metres on taller ships. The map stays with the hull until disposal. Far detail skips the shader work and never needs to allocate a map by itself.

The shader checks six directions at two distances. It fades the effect at coarse pixel footprints. This is an estimate of ambient shade. It does not model the long directional shadows of sunset, moving rigging, stacked decks or changing light across waves. Existing carrier vehicle contact still follows each animated chassis. Rigging narrower than a texel can leave mottling.

## What the reviews changed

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

## Costs and verification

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
