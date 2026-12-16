# Stone groups on the northern shelf

The [sediment material](SHELF217.md) gives the floor relief but cannot put a rock in front of a ripple as the camera passes. This pass adds low, partially buried stones to gentle ground in 5–75 m of surveyed water in Iceland and Norway. These are decorative fragments. Navigation, clearance, collisions and chart depths remain unchanged. Larger obstructions still require a shared terrain solution.

![Same stern camera, cropped at the bottom of three 1440 × 900 frames](evidence/shingle/compare.jpg)

## Variation and shading

The two original Blender meshes contain 13 and 11 separate stones. Fractured basalt has chipped plates with pale mineral seams. Glacial cobbles have asymmetric rounded crowns mixed with small chips. Their radii are at most 1.15 m per group, and the highest crown is under 25 cm above the sediment. The first UV set uses metre-scale box projection. A second records individual stone IDs so a split at a sharp edge cannot split the stone's appearance.

A regional seed controls spacing, scale, rotation, proportions and group selection. Each stone also has its own mineral tint and burial. The same pieces stay exposed when coming back from another angle, changing detail level or crossing a floor tile boundary. The artist mesh bakes short-range skylight occlusion from 56 rays per vertex. In patrol the material also uses the current underwater directional light, hull shadow, broad mottling and fine grain. This light is fixed in world space. There is no new day and night cycle.

The vertex shader samples the actual triangle under each vertex, using the same diagonal as the regional floor. A 512 × 512 single-channel contact map advances 200 texels per 62.5 m floor shift. The tests compare 43,264 overlapping samples around the camera and check projected group centres with raycasts.

## Detail at a distance

[Godot's visibility guide](https://github.com/godotengine/godot-docs/blob/master/tutorials/3d/visibility_ranges.rst) describes replacing a 3D tree with a distant sprite. [Its material guide](https://github.com/godotengine/godot-docs/blob/master/tutorials/3d/standard_material_3d.rst) covers baked ambient occlusion. We could not verify GTA VI's internal approach. Here stones sit within the ground at grazing angles. Reduced geometry keeps the correct surface intersection while sharing the same vertex and index buffers. No billboard textures are needed.

| Blender group | Source triangles | Near | Beyond 23 m |
| --- | ---: | ---: | ---: |
| Plates | 380 | 357 | 196 |
| Cobbles | 400 | 330 | 165 |

The groups sink 10 cm in local space over 14–23 m. The distant draw omits faces whose highest point is at most 6 cm. The remaining geometry sinks out of sight by 34 m. Economy skips both groups. [Low Adaptive widths](ADAPTIVE_SHELF.md) keep nearby stones to 17 m. The offline file increased by 28,578 bytes. The height and contact maps retain 299,780 bytes before driver overhead.

## Visual review and losses

The [baseline](evidence/shingle/before.json) and [release](evidence/shingle/after.json) use the same Norwegian pose 3 m above the floor. Mouse orbits and a running clock exercise the patrol renderer with a fixed boat. A separate [helm flow](evidence/shingle/helm.json) exercises the normal offline UI. [Full beam view](evidence/shingle/beam.jpg).

- A playtester caught 324,100 extra triangles on first draw. Resetting each new instance count before writing fixed it. The harness checks capacity on every capture. The final quarter view adds 7,870 triangles in four draws.
- Independent critique using the Cold Waters and Sea Power studies found green-blue pairs repeating and overly clean cobbles. Two reviewers compared shuffled stills. The muted, partly buried revision won all six votes against the bare shelf, and five of six against the first stone treatment. A concurrent change to the floor grain lost once and tied three times against the unchanged floor. We retained the original floor grain.
- The final pass added individual burial, reduced bright seams and introduced distance detail. A separate reviewer found the repeated green pairs less visible and preferred the stronger middle-distance relief in the preceding version. Several plates still look like silver flecks. Rounded stones can disappear into the sand. Only two source layouts exist. The figures above concern earlier art passes and establish no comparison win against other games.

## Benchmark

One pixel differed in the [first reduced mesh](evidence/shingle/first-draw.json) test. Retaining a further 2 cm of buried geometry removed that discrepancy across all three [measured views](evidence/shingle/draw.json). This compares the same burial with full and reduced index counts. The ground writes depth. Counts exclude the ground. Reversing the underwater light changed 551–1,722 pixels per view.

| Camera | Full → reduced triangles | Changed RGB pixels | Median render + readback ms |
| --- | ---: | ---: | ---: |
| Quarter | 11,322 → 8,231 | 0 | 6.35 → 5.95 |
| Beam | 8,271 → 5,671 | 0 | 5.35 → 4.75 |
| Stern | 10,002 → 7,885 | 0 | 7.50 → 6.85 |

Linux Chromium SwiftShader, 640 × 360, three warmups and twelve alternating trials. The reduced pass uses four draws instead of two. Scheduling is noisy and a previous beam run was slower with LOD. This measures isolated rendering and readback. It excludes placement, CPU assembly and shader compilation. Native M2 performance, exact threshold motion on steep ground and distant shimmer remain unverified.

## Reproduction

Use Blender 4.3.2 for optional regeneration. Node 24 and Chromium suffice for the remaining steps.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P models/shelf/shingle.py
node tools/bake-shingle.mjs
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
node tools/shingle-play.mjs --before
node tools/shingle-play.mjs
node tools/shingle-cost.mjs
OUT=results/shingle/helm node tools/profile-live220.mjs
```

All 1,132 tests passed. The production build retained the large chunk warning. The offline check recorded zero external requests and script errors.
