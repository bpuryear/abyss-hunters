# Playable submarine art for [#73](https://github.com/bpuryear/abyss-hunters/issues/73)

The original four boats had fixed rods and no camera anchor. The foremost fitting on each playable model now has a collar, a sliding profile, contrasting trim and a painted glass face. The hull stays in one mesh. A separate moving mesh would add a draw to every patrol. The alternative here updates 240 vertex heights from a rest copy. The whole position buffer still uploads on change so a concurrent grounding edit cannot be lost.

The default patrol shows the stowed artwork. Build still owns station controls, timing, save state and camera integration. This branch changes no simulation dimensions, controls, shared ocean code or NPC models. All offsets are artistic choices for the game's existing meshes.

[Updated Trafalgar sail and matched mast views](TRAFALGAR_SAIL.md) · The original comparisons below document the first mast pass.

## Build handoff

Use the existing player root returned by `historical(unit,year,true,true)`. Each mesh has one non-rendering child named `MastLens`. The transform below is relative to the player root in game metres. Local +X is starboard, +Y up and −Z forward. Rotation is the identity quaternion [0,0,0,1], scale [1,1,1] and X is always 0. Only Y changes.

| Boat | Stowed Y | Raised Y | Z | Patrol triangles | Side at 1600 × 900 | Waterline at 1600 × 900 |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| 1987 Trafalgar | 12.5585 | 16.1585 | −12.04908 | 8,412 | [Stowed](evidence/mast/1987-side-stowed.jpg) · [Raised](evidence/mast/1987-side-raised.jpg) | [Stowed](evidence/mast/1987-waterline-stowed.jpg) · [Raised](evidence/mast/1987-waterline-raised.jpg) |
| 1944 Gato class | 11.0705 | 13.6705 | −2.35356 | 6,258 | [Stowed](evidence/mast/1944-side-stowed.jpg) · [Raised](evidence/mast/1944-side-raised.jpg) | [Stowed](evidence/mast/1944-waterline-stowed.jpg) · [Raised](evidence/mast/1944-waterline-raised.jpg) |
| 1943 T class | 10.163 | 12.763 | −3.5776 | 6,270 | [Stowed](evidence/mast/1943-side-stowed.jpg) · [Raised](evidence/mast/1943-side-raised.jpg) | [Stowed](evidence/mast/1943-waterline-stowed.jpg) · [Raised](evidence/mast/1943-waterline-raised.jpg) |
| 1917 E class | 7.79 | 9.69 | 0.97576 | 4,626 | [Stowed](evidence/mast/1917-side-stowed.jpg) · [Raised](evidence/mast/1917-side-raised.jpg) | [Stowed](evidence/mast/1917-waterline-stowed.jpg) · [Raised](evidence/mast/1917-waterline-raised.jpg) |

```js
// Resolve once per player model. The camera here has no transformed parent.
const lens = root.getObjectByName('MastLens')
// After applying this frame's hull pose, including on a cached model after load
root.userData.setMast(fraction)
lens.getWorldPosition(camera.position)
lens.getWorldQuaternion(camera.quaternion)
```

Finite fractions clamp to [0,1]. Repeats and nonfinite values do nothing. Pass 0 to reset. The generic Three.js Object3D direction helper returns +Z, so use the quaternion for a camera looking down −Z. The lens sits just ahead of the painted face. A ray from the front checks winding and clearance at intermediate poses and both stops. Tests also cover parent motion, unchanged normals on vertical translation, culling bounds, clamp and exact rest recovery when a dent changes during travel.

## Evidence and limits

Compared with 2b564bd on Linux Chromium 156 with software WebGL. The capture tool injects a fixed clock and two review cameras into an in-memory production ocean build. Each pair shares camera, sea and lighting. The third angle uses the underwater beam view. The [pose report](evidence/mast/poses.json) records camera and world anchor positions. Raised views use this test harness. The unmodified standalone patrol has no player control for the motion yet.

An independent reviewer caught an inward-facing pane in the first macro render. Reversing the winding restored the face. The first review of all four models found similar trim and a flat highlight, so the second pass changed the crown profiles and used vertex gradients on glass, shaft and bevels. A repeat review cleared both stops on each hull. A separate blind reviewer saw 24 randomly labelled original and revised stowed views with the same framing, alongside the [composition study](COLD_VISUALS.md) and [earlier Abyss beam](evidence/core219/play/beam.jpg). This was one internal comparison. It does not establish an advantage over a commercial game.

| Model | Blind pick, side and waterline | Underwater beam | Revision and remaining weakness |
| --- | --- | --- | --- |
| Trafalgar | A, revised | Tie | The brighter lower bevel and widened foot separate the slim shaft from the dark sail. The lower edge can still merge with the horizon. The adjacent plain rods look unfinished. |
| Gato | A, revised | Tie | The flat projecting lip and pale paint separate three uprights against the sky. The brighter shaft helps in blue light but the tip is still a speck at distance. |
| T class | A, revised | Tie | The sloping crown and cooler sides separate the broad head from the Gato in close views. The rails and windows still convey most of the scale. |
| E class | B, revised | Tie | The narrow brass crown stands out over the plain tower. The stowed shaft can still appear partly raised. A foreground wave hides some hull in the low pair. |

The pane glint is baked into the paint and stays fixed during orbit. Each boat gains 90 triangles. The lighter Trafalgar mesh goes from 4,002 to 4,092, under the 4,096 limit. The patrol mesh includes extra underside rings for grounding.

In 16 matched before and after patrol frames across the four eras, heading, clock, depth, viewport and pause state agreed. JPEG differences stayed in a region at most 34 × 50 pixels around the mast. For Trafalgar the submitted WebGL draws stayed at 5, 4 and 5 for beam, low and turn. Submitted triangles changed from 19,402 to 19,492, 10,706 to 10,796 and 13,394 to 13,484 respectively. The first paused frame reused the previous render. See [before](evidence/mast/before.json) and [after](evidence/mast/after.json). These counts do not measure hardware frame time or the cost of continuous motion.

## Replay

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
OUT=results/mast-sea WIDTH=1440 HEIGHT=900 node tools/sea164.mjs
for year in 1987 1944 1943 1917
do
  YEAR=$year DRAWS=1 QUALITY=88 OUT=results/patrol-$year node tools/bridge-patrol.mjs
done
OUT=results/mast-before node tools/mast-capture.mjs --before
OUT=results/mast node tools/mast-capture.mjs
node tools/mast-export.mjs results/mast-art
```

Use BUILD to repeat the patrol with a saved standalone from 2b564bd. The capture baseline needs that Git object. The exporter uses Blender 4.3 and writes one editable Blender file and one GLB per boat. Blender uses +Y forward and +Z up. The GLBs return to the game axes. Each four-second preview uses shape keys and a keyed empty, rising to frame 48 at 24 fps and returning by frame 96. The overlapping 4 m tile UVs support repeating materials. They need a dedicated unwrap for unique paint. The exported vertex paint omits the runtime ocean shaders. Reloading each GLB through Three.js at nine clip times gave a maximum corner error below 0.000001 m, with socket position and rotation within 0.00001 m and 0.00001 radians.
