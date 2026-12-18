# Open 40 mm mounts in the 1944 Pacific

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#446](https://github.com/bpuryear/abyss-hunters/pull/446). The four existing Transit choices retain their save IDs and 12-second animation tracks. They account for eight quadruple mounts and ten twins. The other 59 register entries stay unchanged.

In **Custom → Coastal drill**, choose Essex, Casablanca, Cimarron or LST-1. Select encounter 4 under Advanced. Follow Transit in Contacts, pause at 00:03 and press P. **Photo → 40 mm Bofors** frames the forward starboard station on the carriers and oiler, or the bow mount on LST-340. Keep angle and resume on High to see the sweep. The training and elevation clips are display animations. Build owns engagement events and merge.

![The four ships in patrol](evidence/bofors/patrol.webp)

[Before and after](evidence/bofors/compare.webp) · [All 18 placements](evidence/bofors/all.webp) · [Quarter views](evidence/bofors/quarter.webp) · [Checks and costs](evidence/bofors/results.txt)

## Reading the photographs

- [USS Hornet 80-G-413915](https://www.navweaps.com/Weapons/WNUS_4cm-56_mk12_Hornet_pic.jpg) shows open seating, a shallow pan, narrow strap, pedals, a handwheel and thin rails. The four heavy bands in the first model did little to convey the dark, fine ridges in the photo.
- [USS Alaska K-3740](https://www.navweaps.com/Weapons/WNUS_4cm-56_mk12_Alaska_pic.jpg) informed the spring jackets, return lines, top cover strips and colour contrast between brass and the tips. These details follow the moving receiver. Feet, seat and controls train with the carriage.
- [USS Attu in 1944](https://commons.wikimedia.org/wiki/File:40mm_guns_firing_on_USS_Attu_%28CVE-102%29_1944.jpg) and [USS Takanis Bay around 1945](https://commons.wikimedia.org/wiki/File:40mm_gun_mounts_firing_aboard_USS_Takanis_Bay_%28CVE-89%29%2C_circa_in_1945.jpg) show the stepped sight bar and the distinctive rows of spare clips on the inner wall. The short staggered banks stay on the shield as the gun turns. These are Casablanca-class sister ships.
- [USS San Juan](https://commons.wikimedia.org/wiki/File:Aft_40_mm_mount_aboard_USS_San_Juan_%28CL-54%29%2C_in_1944-1945.jpg) and [USS Reno](https://commons.wikimedia.org/wiki/File:40mm_twin_Bofors_gun_mount_on_USS_Reno_%28CL-96%29_c1944.jpg) informed the guarded concentric sights and flared, hollow tips. The colours, shield fittings, rack occupancy, exact equipment and movement remain estimates. No reference images are bundled.

## Review record

A reviewer saw four masked pairs at the same three-second pose. They preferred the revised station in all four, citing the springs, open sights and controls. They flagged empty tub walls, which led to the added clip banks. Another reviewer had the [Cold Waters study](COLD_VISUALS.md), game reference and close views. This is internal comparison evidence. It does not establish a win over another game.

| Ship | Read at patrol scale | Last criticism and action |
| --- | --- | --- |
| Hornet CV-12 | Two pairs stand apart above the steel gallery with strong dark and light separation. | Spray behind the lower tubes still competes with the muzzles. Kept the broad view for separation. |
| Casablanca CVE-55 | The deck overhang makes the smaller twin easy to place. | Dark water merged the chases in projection. Raised the view and moved it toward the side. |
| Mississinewa AO-59 | The twin and larger single mounts can be compared across the same deck. | Muzzles overlapped a neighbouring platform. Shifted the camera along the platform. |
| LST-340 | The bow station sits above smaller guns with a clear view aft. | The rail crossed the tips. Raised the viewpoint to see over it. |

The reviewer revisited all three revised twin camera angles and all four close views with racks. The two barrels separate on Casablanca, and the neighbouring platform clears the muzzles on the oiler. The upper rack still overlaps the barrels on the oiler. One LST tip meets the bright tub rim in projection. The dished seats still lack perforations, edge shading under the platforms is weak, and the very close barrels show facets. No crew is represented. The cargo and aviation layouts are unchanged.

## Engineering notes

The first springs scraped the pivot by a few millimetres. Smaller ridges and a continuous core let the reduced hull omit the ridges safely. A projection test checks a gap, a lip and a recessed opening for each pair in both detail states. The LOD check also verifies that the small ridges leave the core intact. Thin guard ends and the LST muzzle rim initially exceeded the existing normal-error threshold when Blender recentred the moving geometry. Folded guard sections and a bevel corrected the export. No changes to tolerances or the packing format.

The first browser test expected the post-reload eye to match the original eye within 10 cm in the moving hull frame. The game camera uses a world-space orbit. We now check that the same mount is closest, the entire station stays in frame and each projected edge returns within 7.5% of the viewport. Keep angle on Economy restores the rest pose. Selecting Sable hides the station preset.

## Geometry cost

| Ship | Close triangles before → after | Distant triangles before → after | Side / top silhouette overlap |
| --- | --- | --- | --- |
| Hornet | 97,563 → 126,459 | 52,043 → 53,835 | 99.85% / 99.91% |
| Casablanca | 48,367 → 59,359 | 22,917 → 23,749 | 99.52% / 99.18% |
| Mississinewa | 73,165 → 84,157 | 48,004 → 49,556 | 99.58% / 99.99% |
| LST-340 | 76,786 → 82,282 | 29,342 → 30,118 | 98.40% / 100% |

Overlap compares each new full mesh with its reduced one at 2.4 pixels per metre. The first revised Hornet used 66,547 triangles at distance. Splitting the spring shells and keeping small details inside the existing size cutoff recovered 12,712 distant triangles. Hornet still has the largest increase in near geometry. All mounts share the original hull draw. No new game material, texture or light is required. CPU timing covers the pose loop only. Linux Chromium used SwiftShader. Native GPU frame time remains unknown.

## Reproduce

Run from the repository root with Blender 4.3.2, project dependencies, Chromium and Playwright Core available.

~~~sh
work=$(mktemp -d)
ships="essex casablanca cimarron lst"
for yard in carriers44 support44
do
  blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/$yard.py -- "$work"
done
node tools/pack-naval.mjs "$work" $ships
git diff --exit-code -- models/naval.json
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/eastern-parity.mjs "$work" $ships
node tools/check-naval.mjs
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/wave2/phalanx-study.mjs "$work/Inspect.html" --bofors
node tools/wave2/ak630-inspect.mjs "$work/Inspect.html" "$work/cards" --bofors
node --test bofors.test.js cg47.test.js
npm run build
npm run offline
for ship in $ships
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
~~~

For the earlier game use the same patrol driver on 985d22a1 with BEFORE_BOFORS=1. For the earlier inspection angles use the revised inspector and station selector with the parent's packed models. Use the same viewport, pose and exposure for both.

The measured pose medians rose from 0.54 to 0.81 ms on Hornet, 0.12 to 0.20 ms on Casablanca, 0.38 to 0.45 ms on Mississinewa and 0.28 to 0.31 ms on LST-340. The comparison used the timing loop at the end of `tools/eastern-parity.mjs` on the same host after the browser jobs ended. Avoid comparing these with measurements taken while Blender and Chromium were running.

The two rebuilds agreed on the packed register. All four patrol journals matched the parent. The branch passed 367 focused tests and 2,176 of 2,177 overall. The outstanding Moss East hold estimate also failed on the [parent](LAMP_WATCH.md). A disposable [fleet assembly](https://github.com/bpuryear/abyss-hunters/pull/403) adapted to the current stack passed 382 focused tests, build, offline export and the Hornet patrol on main 68384d1c.
