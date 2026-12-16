# Three growth forms on the northern shelf

A low orbit in the Norwegian Sea showed repeated fans on pale oval stones. Size and heading variation left the same silhouette. We kept the original sugar kelp, authored two more shapes in Blender and initially lowered the bases another 5.8 cm before instance scaling. All three use the existing chart placements, light, fog and animation clock. They are artistic variations of one plant.

![Matched gameplay crops of the roots and blades before and after mixing the canopy](evidence/kelp-forms/compare.jpg)

## Model review

The crops show the submerged exterior at 1440 × 900 in a fixed shallow patrol. The camera looks across the same plants under blue-green light. A stable per-site value picks the silhouette and varies olive tint. The stones remain visible in the source files for reuse. The game darkens them and seats them in the bed.

| Form | Rest height | Greatest displacement from rest | What to look for |
| --- | ---: | ---: | --- |
| Original | 1.260 m | 12.32 cm | Broad corrugated ribbons catch light well. The lighter stone used to stand out in profile. Keep this shape for the foreground. |
| Spreading fan | 0.927 m | 7.66 cm | Low arch and wide blades on the left of the roots view break up the skyline. It loses separation against dark gravel. |
| Upright spire | 1.362 m | 13.74 cm | Narrow twisted blades near the center give a tall profile. The reduced mesh can leave a blunt tip and less readable blade texture. |

Each full model has nine blades, 7,582 vertices and 11,556 triangles. A separate Blender export reproduced all three GLBs byte for byte. [Source checks](evidence/kelp-forms/rig.json) cover UV area, normals, triangles and loop closure over 121 samples per clip at 24 Hz. The game uses a cheaper five-second vertex animation with a shared current. Scaling that current with plant size fixes a possible clipped tip on small stands. Tests cover the visible canopy bounds, both meshes at 120 phases and the form retained across 24.99 → 25.01 → 24.99 m. The change of mesh can still be visible.

## Independent criticism

Two reviewers compared eight anonymized pairs against main at `36b2369`. Camera positions, time and viewport match in the [capture record](evidence/kelp-forms/captures.json). These are internal preferences. The [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies inform the visual review. No competitor participated in the paired test.

| View | Reviewer A | Reviewer B |
| --- | --- | --- |
| Quarter | Mixed | Mixed |
| Beam at 0 s | Mixed | Original |
| Beam at 2 s and 4 s | Mixed twice | Mixed twice |
| Stern | Tie | Mixed |
| Roots | Mixed | Mixed |
| Fronds | Mixed | Original |
| Canopy | Mixed | Mixed |

Both preferred the buried roots. B preferred the brighter right-hand blades at the beam and the broad leaf texture near the lens. A missed a foreground cue in the quarter view. Gaps between stands still look regular and the sand boundary is coarse. A motion reviewer saw no detached bases or sudden changes across 80 frames at 16 fps. The boat was held still with the exterior camera and clock running. Separately, the normal helm run to 105 m produced three byte-identical deep views. That run checks for regressions outside the planting zone.

## Cost and reproduction

Each stand remains 2,082 triangles near and 210 far. Both shapes share the original indices, stem geometry and colors. Four signed 16-bit vertex attributes and one float per possible instance add 42,800 bytes of buffer data before driver overhead. The offline file grew from 7,846,730 to 7,868,547 bytes.

| Isolated view | Draws | Triangles | Median ms [before](evidence/kelp-forms/before.json) → [after](evidence/kelp-forms/after.json) |
| --- | ---: | ---: | ---: |
| Quarter | 2 | 17,358 | 8.60 → 6.25 |
| Beam | 2 | 10,272 | 5.85 → 5.10 |
| Stern | 2 | 10,674 | 7.30 → 5.00 |

These timings include readback on Linux SwiftShader at 640 × 360 with three warmups and twelve samples. Noise is high. Native M2 frame pacing and first use remain unmeasured. Paused and five-second loop frames matched exactly in all three isolated views.

Run from the repository root with dependencies installed, Blender and Chromium. The timing tool measures the checked-out code. For baseline timing, run the original capture and cost tools at `36b2369` in a separate checkout. The capture commands below keep new images under results.

```sh
BED=kelp,kelp_fan,kelp_spire blender -t 2 -b --python-exit-code 1 -P models/atlantic/benthos.py
node tools/kelp-rig-check.mjs
node tools/bake-kelp219.mjs
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
BASE=36b2369 OUT=results/kelp/before/play node tools/kelp219.mjs --before
BASE=36b2369 CLOSE=1 OUT=results/kelp/before/close node tools/kelp219.mjs --before
OUT=results/kelp/after/play node tools/kelp219.mjs
DIR=results/kelp/after node tools/kelp-render-cost219.mjs
CLOSE=1 FILM=1 OUT=results/kelp/after/close node tools/kelp219.mjs
BEFORE=docs/evidence/core219/patrol/report.json OUT=results/kelp/after/patrol node tools/shelf217.mjs
```

## Follow-up · Canopy and attachment

A repeating silhouette remained visible within groups of the same form. Each plant now gets a small, stable change in crown width, phase and lean. The lower stalk still follows its root. A 4 m neighbourhood estimates how much skylight neighbouring crowns block. Cover darkens ambient light around the stems while leaving blade tips and directional lighting separate. The game light follows a fixed world direction. This is an approximation of canopy occlusion.

The estimate costs one normalized byte per allocated instance, 2,000 bytes total. Near and distant meshes use the same value. A new test compares a dense site to an independent all-pairs estimate as the eye crosses 25 m and the floor anchor shifts. The existing reduction from 2,082 to 210 triangles keeps the animated silhouettes in two draws.

![Native frond crops from the initial forms, exposed base experiment and final burial](evidence/kelp-cover/contact.jpg)

Two independent reviewers rated three rounds of shuffled internal pairs against e1c34ac, the first three-form revision. Each row counts individual preferences.

| Candidate | Preferred candidate | Preferred e1c34ac | Ties |
| --- | ---: | ---: | ---: |
| Stronger phase changes and narrower crowns | 1 | 7 | 4 |
| Broader crowns and more exposed roots | 2 | 6 | 2 |
| Restrained motion and deeper bases | 6 | 0 | 6 |

The first approach lost the shared sweep of the blades. Lifting the base then exposed a dark oval despite a softer shadow. Lowering it another 7.7–9.1 cm from the original 0.219 position before scaling gave the best result. Both reviewers preferred the [final close](evidence/kelp-cover/close.json) frond and root views. At [ordinary distance](evidence/kelp-cover/play.json) beam and quarter views tied. Several stems still end in a straight line and smooth tips can look waxy.

The [isolated draw](evidence/kelp-cover/draw.json) reproduced the paused frame and five-second return exactly. Median times were 5.55, 4.85 and 5.10 ms for quarter, beam and stern using the procedure above. Scheduling noise was substantial during parallel rendering. The offline build grew another 1,097 bytes to 7,869,644. All 1,129 tests, production and offline builds, standalone Chromium and [the 105 m helm run](evidence/kelp-cover/helm.json) passed. Native frame pacing remains open.

## Follow-up · Changing detail in motion

At 25 m each stand drops from 2,082 to 210 triangles. The previous distance test proved the same form and anchor survived. A new test found a visible change in shape and brightness. The highest image difference occurred exactly at the switch on all 27 baseline camera paths.

![Fan, original and spire in successive 25 cm steps across the boundary, enlarged twice](evidence/kelp-switch/transition.png)

The Blender bake uses the stone rings, stalk UVs and blade grid to assign each redundant vertex to a retained corner. On approach to 25 m the shader moves those vertices onto their destinations and blends their normals and colours before applying the animated current. The movement starts at 20 m and finishes at 24.9 m. The same plant uses one mesh at a time. The next draw omits the collapsed triangles. A test checks all 210 surviving triangles including winding and multiplicity.

The 224 destinations use a shared 25,088-byte texture. The selector adds 1,450 bytes. No extra draw calls are required. The offline build grew by 3,164 bytes over c990b5e to 7,872,808. Blender sources remain unchanged.

### Measurements

[Baseline](evidence/kelp-switch/before.json) and [revision](evidence/kelp-switch/after.json) use the real plant material on a neutral background with a flat occluding floor. Three growth forms, three angles and three fixed wave phases give 27 comparisons. Each path takes 41 steps of 25 cm away from the plant. At each step we sum absolute changes across RGB channels in the central 256 × 192 pixels of a 1440 × 900 projection.

| Form | RGB change at 24.875 → 25.125 m before | After | Paths with largest change at switch |
| --- | ---: | ---: | ---: |
| Fan | 592,625 | 64,567 | 9 → 0 |
| Spire | 332,604 | 46,589 | 9 → 0 |
| Original | 515,622 | 66,942 | 9 → 0 |

The summed change at the switch fell 87.6%. Total change across every step fell 13.1%. The much narrower 24.999 → 25.001 m check fell from 1,419,068 to 3,521. Camera movement and antialiasing still change some pixels. This metric measures image differences, not subjective quality.

[Three alternating process pairs](evidence/kelp-switch/timings.json) returned median-of-median times of 7.55 → 4.70 ms at quarter view, 5.80 → 4.90 ms at beam and 6.25 → 4.80 ms at stern. The last quarter and beam trials were slower on the revision. The Linux SwiftShader test includes readback and scheduling. These variable results leave the cost on native M2 hardware open.

### Critique and playback

Two independent internal reviewers assessed shuffled sequences for each form. Both preferred gradual motion in every pair, but the first revision turned waxy too early. It sampled the brighter outer margins without the darker middle. Restoring the darker folds split the second round three votes each. Both reviewers preferred the final width-dependent correction on all three forms. It preserves the lighter tips where a blade becomes very narrow. The fan can still merge with dark rock. The spire keeps its upright shape but the thin tips shimmer. Overlapping blades merge at distance on the original.

[The full patrol renderer](evidence/kelp-switch/pullback.json) used the normal wheel handler and running wave clock for 80 frames over five seconds. The boat was held fixed. The foreground spire moved from 15.12 to 32.68 m from the camera, crossing 25 m between frames 46 and [47](evidence/kelp-switch/patrol.jpg). Separate review of [close](evidence/kelp-switch/close.json) and [ordinary](evidence/kelp-switch/play.json) samples found no obvious pop. A separate [live helm run](evidence/kelp-switch/helm.json) reached 105 m depth and 5 m keel clearance. Neither test establishes hardware frame pacing.

Repeat after the normal build and inspection steps above. The switch tool preserves individual frame hashes in its local reports. The checked-in summaries omit the frame list.

```sh
node tools/kelp-switch.mjs --before
node tools/kelp-switch.mjs
CLOSE=1 FILM=1 PULLBACK=1 OUT=results/kelp/pullback node tools/kelp219.mjs
```

All 1,130 branch tests and the standalone check passed. The local combination with [the stone branch](https://github.com/bpuryear/abyss-hunters/pull/62) passed 1,139 tests.

## Breaking up the planting grid

The three forms still appeared in rows. For [#3](https://github.com/bpuryear/abyss-hunters/issues/3) we kept the 22 m cells for lookup, shifted each row sideways and bent the rows along a common regional curve. Patches now contain two to eight plants and have different spreads. Revisiting a site, changing patrol origin and snapping the floor preserve roots. Existing saves can show different decorative plants after the update. The depth limits, collision model, meshes and materials are unchanged.

![Left, f8e2a18. Right, new spacing. Matched crops from canopy, roots and stern.](evidence/kelp-spacing/compare.jpg)

Two internal reviewers independently compared three unnamed variants in different orders. Both preferred the 48 m bend over the old layout and the wider 72 m bend. The wider bend hid the grid better but left little foreground scale in three views. Both narrowly preferred the final adjustment to patch size and spread over the 48 m bend alone. The roots view shows tighter groups, stern has a small outlier and beam is nearly tied. Quarter still has evenly spaced gaps. A blade clips the lower edge in canopy. These comparisons cover the same three models as above, at unchanged scale and lighting.

The [spacing probe](evidence/kelp-spacing/spacing.json) samples six flat, 16 m deep shelves in 384 non-overlapping squares of 132 m. For each axis it maps positions modulo 22 m to angles and measures the length of the mean unit vector. One means perfect alignment. A low score can still hide other patterns.

| Measurement | Original placement | Revision |
| --- | ---: | ---: |
| Mean alignment across charts and axes | 0.621 | 0.143 |
| Median stronger axis in a single square | 0.671 | 0.475 |
| Worst square | 0.821 | 0.837 |
| Plants per hectare | 59.44 | 58.59 |
| Nearest root in sample | 0.770 m | 0.605 m |
| Median placement time per patch | 21.6 µs | 25.2 µs |

The one-off placement benchmark excludes real terrain sampling, canopy cover and rendering. Within each row the minimum clump spacing is 11.88 m. Across rows the minimum 13.2 m vertical separation before bending and maximum slope of 22/48 leave at least 12 m between centres. The maximum clump radius is 2.07√7 m. Even with the 11 m shifts the outermost roots can only extend 10.55 m past their cell. The existing 5 × 5 near and 15 × 15 total cell budgets still fit. The newly exposed first draw with only distant plants also revealed an unused near mesh flagged visible. The mesh now starts hidden until it has instances.

The [isolated draw](evidence/kelp-spacing/draw.json) compared with the [previous geometry counts](evidence/kelp-switch/timings.json) changed quarter from 17,358 to 17,778 triangles, beam from 10,272 to 8,820 and stern from 10,674 to 8,172. Beam now uses only the distant draw. Both other views still use two draws. Pausing and returning at five seconds changed zero pixels. Native frame timing is open.

A third reviewer saw no visible pop or drift in the five frames around the [moving detail switch](evidence/kelp-spacing/pullback.json). The harness follows the same spire by its seed after it moved. It crossed 25 m between frames 38 and 39, counted from zero. The 80 frames use the renderer and a scripted camera wheel with a stationary hull. See also [normal orbits](evidence/kelp-spacing/play.json) and the [live deep patrol](evidence/kelp-spacing/helm.json). All 1,132 tests, production, offline and standalone checks passed.

```sh
node tools/kelp-spacing.mjs
BASE=f8e2a18 CLOSE=1 OUT=results/spacing/before node tools/kelp219.mjs --before
CLOSE=1 FILM=1 PULLBACK=1 OUT=results/spacing/close node tools/kelp219.mjs
OUT=results/spacing/play node tools/kelp219.mjs
DIR=results/spacing node tools/kelp-render-cost219.mjs
OUT=results/spacing/helm BEFORE=docs/evidence/core219/patrol/report.json node tools/shelf217.mjs
```

## Stone and sediment around the holdfast

At the 3 m camera clearance the upright stems sometimes seemed suspended. The old game mesh spent 624 triangles on a single stone mostly below the seabed. On [the shelf task](https://github.com/bpuryear/abyss-hunters/issues/3) we tried showing nine chipped stones around a lower ledge, then varied how far the sediment covers each one. Placement uses the same regional seed as the plant, so returning gives the same pattern. Different sites can expose anything from a single central rock to a patch of gravel. A flat-bed check of 4,096 seeds found 342 distinct combinations of visible chips. That counts even a single exposed vertex. Fewer patterns will be distinguishable in play.

![Fan, broad blades and spire. Top row shows 883e3d4, bottom row shows the revision.](evidence/holdfast/compare.jpg)

These are native pixel crops of the production floor and kelp at 1440 × 900, at 4.35–4.77 m and the same 1.25 s pose. The hull and surface are omitted from this diagnostic view. See [previous poses](evidence/holdfast/before.json), [new poses](evidence/holdfast/after.json), [full scene orbit crops](evidence/holdfast/fronds.jpg) and [the bank in three revisions](evidence/holdfast/bank.jpg) from top to bottom.

Two independent reviewers split on the first anonymous comparison. Both saw dark rings around the plants on the bright bank. They flagged mismatched framing of the fan, which was excluded and recaptured. The revision welds the chips' split corners, varies tint and burial by site and by chip, and shades stone with one-sided directional light. The same noise field as the sand breaks up the surface. Both reviewers narrowly preferred the revised bases on repeat inspection. In the full scene, fronds improved slightly while roots and canopy were effectively ties. The three growth forms retain their heights, moving blades and olive shading.

| Form | Improvement | Remaining criticism |
| --- | --- | --- |
| Fan | Stronger contact in the centre | Two separated dark stones compete with a low blade. |
| Original | The stem ends meet one outcrop. The dark wedge is gone. | The low ledge is smoother than the surrounding sand. |
| Spire | Better attachment under the narrow, exposed stems | Pale slivers on the dark shelf look flat. Similar lean repeats across plants. |

The [Blender check](evidence/holdfast/rig.json) now covers 8,277 vertices and 11,988 triangles per GLB, including UVs and all 121 poses. The game uses 192 triangles for the core plus 9 × 48 for chipped stones. The bake still omits the fine buried grit. Welding reduces the shared vertex count from 1,450 to 1,358, saving 4,508 bytes of vertex attributes. Packed JSON drops from 76,266 to 75,477 bytes. A ray test checks all nine stipe bases through five morph weights and both index buffers. The chips sink vertically at 12–20 m before any lateral collapse. The base settles another 3.4 cm at unit scale. Both meshes keep their original 2,082 and 210 triangles per plant and share two instanced draws at most.

The [previous](evidence/holdfast/switch-before.json) and [revised](evidence/holdfast/switch-after.json) flat-floor probes cover three plants, three headings and three phases. At 24.999 → 25.001 m total changed pixels fell from 1,090 to 1,031 and summed absolute RGB change fell from 3,538 to 3,222. The worst quarter-metre step increased from 21,459 to 21,775 at 19.875 → 20.125 m on the fan. A separate motion reviewer saw no obvious root slide or abrupt switch at frames 38–39 of the [80-frame exterior pullback](evidence/holdfast/pullback.json). These checks can miss subpixel shimmer and exposed edges on steep slopes.

[Three runs per version](evidence/holdfast/paired.json) alternate old/new, new/old, old/new with the same [eyes](evidence/holdfast/play.json). Pooled medians of 36 software draws per view in ms were 7.65 → 8.45 quarter, 4.20 → 4.40 beam and 5.30 → 4.25 stern. Quarter was slower in all three pairs. Counts held at 17,778, 8,820 and 8,172 triangles respectively. The stone shader adds work even though the mesh now uses less memory. These noisy SwiftShader readbacks at 640 × 360 do not establish native GPU performance.

The topic branch passed 1,135 tests, the production and offline builds, the standalone network check and [a 105 m helm run](evidence/holdfast/helm.json). Reproduce the earlier Blender and bake commands above before capturing these views. Run the cost command in both revisions using the same play report.

```sh
node tools/holdfast-views.mjs --before
node tools/holdfast-views.mjs
BASE=883e3d4 CLOSE=1 OUT=results/holdfast/orbit-before node tools/kelp219.mjs --before
CLOSE=1 FILM=1 PULLBACK=1 OUT=results/holdfast/orbit-after node tools/kelp219.mjs
BASE=883e3d4 OUT=results/holdfast/switch-before node tools/kelp-switch.mjs --before
OUT=results/holdfast/switch-after node tools/kelp-switch.mjs
OUT=results/holdfast/play node tools/kelp219.mjs
DIR=results/holdfast node tools/kelp-render-cost219.mjs
```

## Holdfast shadows and grounding · [#52](https://github.com/bpuryear/abyss-hunters/pull/52)

At 512 texels per 250 m the old 2.55 texel major radius covered 1.245 m for a unit plant. Converting the radius to 2.55 m alone produced overlapping black pools. A tighter center and a faint outer edge retain the same peak and rotated shape. The mask stays in the existing floor draw. At the Norwegian anchor (−11125, 27687.5) with 322 sites, the number of mask texels over 60/255 went from 1,661 to 5,569 with the simple conversion, then back to 1,707 with the revised falloff.

![Three shadow versions and a compressed spire with a patrol view](evidence/kelp-contact/review.jpg)

Two independent reviewers compared anonymous 1440 × 900 details, three close patrol views and two 1280 × 720 orbits against 001b0ab. Both rejected the broad shadow. One tied the other versions throughout. The other narrowly preferred the new contact under the low fan and upright spire, especially across the gravel bank, and preferred the old, brighter separation on the original swept blades. Both tied the five patrol views. The fan center and folded spire still look waxy, some stones look like mounting plates and some stems appear detached in dark sediment. This is an internal comparison using [the visual study](COLD_VISUALS.md).

The old shader flattened the blade but left its lateral drift unchanged. The free fraction now scales surge linearly and shared lean quadratically, preserving the authored spread. [Before](evidence/kelp-contact/before.json) and [after](evidence/kelp-contact/after.json) sample the actual near vertex shader over five seconds at 16 equally spaced phases for one unit-scale seed per form. Numbers below are maximum horizontal cycle-mean offset from the spread rest shape and maximum sampled excursion about that mean, in cm.

| Form | Old at all three gaps and new upright | New midpoint | New fully compressed |
| --- | ---: | ---: | ---: |
| Fan | 9.70 / 7.32 | 2.42 / 3.66 | <0.001 / 0 |
| Original | 24.09 / 11.78 | 6.02 / 5.89 | <0.001 / 0 |
| Spire | 32.08 / 13.13 | 8.02 / 6.56 | <0.001 / 0 |

The close diagnostic hides the hull and places the 1.49× Norwegian spire at shader gaps of 3, 1.5 and 0 m. These are local offsets, distinct from the helm clearance display. At 0 m sediment hides the target in both versions. The small tuft behind it is another plant. The gameplay camera cannot resolve the buried motion. The hull view uses the production exterior with the boat centered over that site at zero sampled clearance. The visual compression envelope, collision law and simulation are unchanged.

Mask painting costs more on a patch change. Node 24 on Linux measured 0.064 → 0.225 ms median and 0.094 → 0.317 ms p95 for the paint loop alone. Cycle through 8 × 4 precomputed patches from that anchor at 62.5 m spacing, x first, alternating candidates for 256 warmups then 2,048 paints each. No extra texture, draw or per-frame paint. Native GPU pacing remains unmeasured.

Run from the repository root with Chromium and WebGL2. Use separate output folders for matched captures.

```sh
export BASE=001b0abf8b36a650a04af2f2afb6e9c264f03b88
node --test kelp-cover.test.js kelp-render.test.js kelp-forms.test.js
node tools/kelp-grounding.mjs --before
node tools/kelp-grounding.mjs
OUT=results/contact/old node tools/holdfast-views.mjs --before
OUT=results/contact/new node tools/holdfast-views.mjs
CLOSE=1 OUT=results/contact/old-close node tools/kelp219.mjs --before
CLOSE=1 OUT=results/contact/new-close node tools/kelp219.mjs
OUT=results/contact/old-play node tools/kelp219.mjs --before
OUT=results/contact/new-play node tools/kelp219.mjs
```
