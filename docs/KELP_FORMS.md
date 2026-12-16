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
