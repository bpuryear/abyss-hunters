# Early Phalanx · 1987

Choose **Custom → Coastal drill → Transit → California**, set **Advanced → Encounter 4** and follow Transit. At three seconds, pause and select **Photo → Deck detail**. Compare the near housing with the opposite station facing away. The separate offline inspector opens all 21 positions under daylight. Use Play, scrub the 12-second loop or orbit around the six individual barrels.

![California at three seconds, from top left in reading order](evidence/phalanx/iterations.webp)

Top left is [#440](DECK_SUN.md). Top right is the first rebuild. Bottom left is the lighter geometry and corrected shading. Bottom right is the released warmer cover with revised hatch edges. These are matched crops from patrol, including the live deck shadows. [All 21 daylight views](evidence/phalanx/stations.webp) · [Run record](evidence/phalanx/results.txt)

## What the photographs changed

- [Saratoga, 5 November 1986, US National Archives 6432462](https://catalog.archives.gov/id/6432462) shows the three service doors, alternating handles, upper lifting loops, thin treads and substantial circular bearing. The gun sits lower relative to the white cover than on the previous model. The new barrel axis is 2.43 m above the game base, down from 2.66 m. The cap stays at 4.696 m.
- The [King publicity photograph](https://www.navweaps.com/Weapons/WNUS_Phalanx_King_pic.jpg) shows the recessed black opening and diagonal fitting in front of the drum. Its painted tally stays off the other ships. The [equipment history](https://www.navweaps.com/Weapons/WNUS_Phalanx.php) informed the early silhouette. The later side optics and barrel bracing are absent.
- [America, 1982](https://catalog.archives.gov/id/6349427), [Iowa, 1986](https://catalog.archives.gov/id/6405451) and [Missouri, 1986](https://catalog.archives.gov/id/6421704) supplied other angles. Housing dimensions, colors and individual fittings are visual estimates. The ships share a period model, with no claim of matching each installation on a specific day. All geometry is drawn in Blender. No reference photos ship with the models.

The fixed cabinet stays on deck. The bearing, doors, steps and cover train together. The six barrels and collars elevate inside the opening. Each ship retains its existing independent timing. Motion is ambient. Gameplay targeting, tracking, firing and damage remain with Build.

## Critique and corrections

Two independent reviewers ranked the three unlabeled patrol variants in the same order. The first used period fit, materials and detail. The second gave one overall mark. Both identified the dark pedestal and vertical streaks as problems. The second also reviewed the [Cold Waters study](COLD_VISUALS.md). The wider competitor shot offered no reliable like-for-like gun detail comparison.

| Variant | Period / material / detail | Overall | Decision |
| --- | --- | --- | --- |
| P · original | 6 / 6 / 5 | 6.7 | Replace the boxy head and blank cheeks. |
| R · first | 9 / 5 / 8 | 7.4 | Retain the openings. Move catches away from the cabinet shade samples and divide the tall cover near the lifting loops. |
| N · revised | 9 / 8 / 8 | 8.3 | Keep the circular race, access doors and triangular handle profiles. |

Each score is out of ten. The subsequent warm paint and flat hatch edges have no separate blind score. The dusk shader still gives the cover a green cast and visible pitting. The dark gun can overlap the deckhouse from California’s Photo angle. The first Nimitz export exceeded the rig normal error limit of 0.0005 at a small bevel. Straightening the hatch edges brought the maximum to 0.000427 or less on all nine without changing the test limit.

## Visibility and cost

An inspection of fixed geometry found **zero** of the 48 sampled vertices at each of three cabinet levels on each distant Nimitz station. The previous rule retained a turning head above an empty space. Using the existing carrier seat check for Nimitz restores those vertices, adding 564 triangles across the reduced ship including its other bearings. The new test failed on Nimitz before the packing change and passed on all nine afterward. The final offline game is 49,633,364 bytes, up 395,672. Kidd crosses the 65,535 vertex boundary. Preserve 32-bit indices.

The following counts compare #440 with this build. Overlap is silhouette intersection over union between the two current detail levels, projected at 2.4 pixels per metre. The final column is the 95th percentile for a single CPU deck update in Node 24 over 2,160 samples per ship, with other work running. Browser checks ran in Chromium using SwiftShader. Native GPU frame times and long-range shimmer remain unverified.

| Ship | Stations | Full triangles | Reduced triangles | Side / top overlap | CPU p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| California | 2 | 43,782 → 45,566 | 26,772 → 28,300 | 0.9933 / 0.9992 | 0.159 |
| Long Beach | 2 | 66,224 → 68,008 | 34,806 → 36,334 | 0.9930 / 0.9992 | 0.316 |
| Virginia | 2 | 42,222 → 44,007 | 23,078 → 24,607 | 0.9917 / 1.0000 | 0.185 |
| Belknap | 2 | 46,368 → 48,152 | 24,308 → 25,300 | 0.9925 / 0.9986 | 0.208 |
| Leahy | 2 | 45,054 → 46,838 | 23,734 → 24,726 | 0.9905 / 1.0000 | 0.234 |
| Kidd | 2 | 34,734 → 36,518 | 21,146 → 21,354 | 0.9971 / 0.9977 | 0.144 |
| Nimitz | 3 | 66,884 → 69,560 | 37,706 → 40,562 | 0.9969 / 0.9936 | 0.152 |
| Forrestal | 3 | 74,920 → 77,596 | 36,168 → 38,460 | 0.9964 / 0.9927 | 0.149 |
| Kitty Hawk | 3 | 71,823 → 74,499 | 36,111 → 38,403 | 0.9966 / 0.9920 | 0.159 |

All nine Blender rigs cleared the existing contact checks for each of 289 frames. Across 45,179,659 moving vertex samples, the largest positional difference from the exported rig was 0.00825 mm. The second complete build reproduced both asset files byte for byte. On the art branch 338 focused tests passed. The full suite passed 2,149 of 2,150. The Moss clear East estimate also fails on #440 at moss-hold.test.js line 72. A temporary [combined fleet trial](https://github.com/bpuryear/abyss-hunters/pull/403) with main 4065d755 passed 355 focused tests.

All nine art patrols passed movement, inspection, pause, return, save and Economy checks. Nimitz was replayed after the reduced seat fix. The combined trial repeated California and Nimitz. Their saved journals matched the corresponding art runs.

### Distant water handoff

The same background contact appeared at pixel (762, 246) at 2,017 m in both California quarter views. Main already continues coastal haze across the water and sky using scenicSea. Carry that code through integration. Neither ship placement nor visibility changed here.

![Original art branch above and combined trial on main e73a8fa6 below](evidence/phalanx/horizon.webp)

### Rebuild

Use Blender 4.3.2 and Node 24 with repository dependencies. The inspector uses the same packed geometry and animation code as patrol under separate review lighting.

```bash
work=$(mktemp -d)
ships="california kidd belknap leahy longbeach virginia nimitz forrestal kittyhawk"
draw_ship_set(){
  blender -b --factory-startup -t 3 --python-exit-code 1 -P "tools/wave2/$1.py" -- "$work" "${@:2}"
}
draw_ship_set cruisers belknap leahy longbeach california virginia
draw_ship_set decks nimitz forrestal kittyhawk
draw_ship_set escorts kidd
draw_ship_set animate "$work/animated" $ships
node tools/pack-naval.mjs "$work" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/eastern-parity.mjs "$work" $ships
draw_ship_set cg47-clearance $ships
node tools/check-naval.mjs
node tools/wave2/phalanx-study.mjs "$work/Inspect.html"
npm run build
npm run offline
for id in $ships; do
  MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/play-$id"
done
npm test
```
