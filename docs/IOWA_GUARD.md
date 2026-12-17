# Iowa's close-in mounts, 1987

For the revised after mount positions and current geometry costs, see [the missile galleries](IOWA_DECK.md).

[Battery and earlier views](IOWA_BATTERY.md) · [Machine-readable checks](evidence/iowa-guard/checks.json) · #215, #3 and #8

Select New patrol → Custom → Coastal drill. Leave Scheduled traffic selected and enter encounter 5 under Advanced. Launch, pause, open the exterior with V and choose **Stations → Contacts → Transit**. Run for one second, pause and enter Photo with P. Start with Beam, zoom in and drag down to look over the bridge. Escape closes Photo. Home returns to Sable.

| Camera | Main a0879e02 | Revised 1987 P6 |
| --- | --- | --- |
| High starboard | ![Earlier deck](evidence/iowa-guard/starboard-high-old.webp) | ![Revised deck](evidence/iowa-guard/starboard-high.webp) |
| Quarter | ![Earlier quarter](evidence/iowa-guard/quarter-old.webp) | ![Revised quarter](evidence/iowa-guard/quarter.webp) |

## Reading the photographs

[January 1985 alongside Merrimack](https://commons.wikimedia.org/wiki/File:USS_Iowa_(BB-61)_USS_Merrimack_(AO-179)_Jan1985.jpeg), [the 1985 Butte replenishment](https://commons.wikimedia.org/wiki/File:USS_Butte_(AE-27)_replenishes_Iowa_(BB-61)_1985.JPEG) and [Portsmouth in 1989](https://commons.wikimedia.org/wiki/File:USS_Iowa,_Portsmouth,_Great_Britain,_July_1989_(3).jpg) place the forward pair aft of the bridge and the after pair between the stacks. The [1987 view with Midway](https://commons.wikimedia.org/wiki/File:USS_Iowa_(BB-61)_alongside_USS_Midway_(CV-41)_in_1987.JPEG) is less useful for spacing. This corrected all four positions from the earlier plain white drums abeam of each funnel.

[Early Phalanx photographs and variant comparisons](https://www.navweaps.com/Weapons/WNUS_Phalanx.php) and a [New Jersey close-up](https://commons.wikimedia.org/wiki/File:Harpoon_Missile_Tubes_and_Phalanx_on_the_Battleship_New_Jersey.jpg) informed the ivory cap, seam, step irons, exposed drum and dark cluster with six open ends. We used an early Block 0 appearance. The galleries, lockers, fittings, paint, relative positions and motion are visual estimates. The runtime mesh supplies the Blender scene and GLB. The photographs are research references only.

![Both galleries](evidence/iowa-guard/wide.webp)

[Forward gallery](evidence/iowa-guard/fore.webp) · [First aft pass](evidence/iowa-guard/first.webp) · [Revised aft gallery](evidence/iowa-guard/aft.webp)

## Independent review

A masked reviewer chose J (first refit, 7.5/10) over K (baseline, 5.5/10). The biggest difference was the high beam angle. The reviewer spotted black specks at the cabinet corners, heavy steps and an apparent overlap with the bridge. The second pass separated the top faces, added bent grab irons, smoothed cap normals, changed portrait framing and biased the sweeps more outboard. All four passed the sampled clearance test.

A second reader scored the close-up finish 6 → 7.5 and historical likeness 6.5 → 8. The white caps separate well in the sunset. The shoulders still have an angular outline. The feed hardware and platform equipment are sparse, the blue fill flattens the hull and Quarter shows only a subtle improvement. The larger missing silhouettes are period missile launchers. Both judgments are internal. The [Cold Waters study](COLD_VISUALS.md) and available manual imagery do not establish a matched external result.

## Motion and limits

This changes the scheduled 1987 Iowa only. No added entry, player anchor, changes to the WWII hulls or new save fields. For the older fleet work in #350, #353 and #354, retain these four placements and the shared housing motion on scheduled Iowa. The fleet adapters and their dynamic deck shadows are separate. Applying both sets of geometry would duplicate the mount.

Each of the four housings turns with its radar. Each cluster elevates independently of the radar. An optional third set of poses for `poseBattery` accepts a display cue in the same order as `userData.guards`. The game plays an authored 24-second sweep. There is no combat tracking, firing or interception here. The new geometry shares the hull draw. Economy and distant views retain the main shapes at rest. Photo restores the detailed mesh. The game indexes identical corners on consecutive faces only within rigid boundaries, preserving normals, color edges and pennant strip order.

| Measure | a0879e02 | Refit |
| --- | ---: | ---: |
| Near triangles | 19,936 | 24,984 |
| Distant or Economy triangles | 15,748 | 17,068 |
| Stored vertices | 59,808 | 54,026 |
| Hull draws | 1 | 1 |
| Active position and normal bytes per update | 424,368 | 537,024 |
| Node 24 median pose time, ms | 0.067 | 0.086 |
| Offline HTML, bytes | 16,394,957 | 16,400,153 |

The first unindexed revision marked 709,488 bytes per update for upload. Paused and distant views sent no further updates at steady state. CPU construction and GPU rendering are separate costs. Across 16 fresh Chromium launches per version, median first construction rose from 31.25 to 47.50 ms. We ran two sets of four batches (old, new, new, old) with four launches per batch. The first set measured 31.80 vs 62.50 ms and the repeat measured 30.35 vs 37.45 ms. The host was shared, so interpret the spread cautiously. Construction is still slower in both sets.

## Verification

Both Blender and runtime use the same 38 moving parts. Blender checked 577 poses against the hull and moving neighbors, excluding direct joints and allowing bounded main and secondary turret skirt contacts. The GLB default pose and 577 samples matched within 0.000009 m and 0.00037 normal error. Colors matched. The Blender and GLB scenes have overlapping 4 m tile UVs.

The Balanced 1440 × 900 and Economy 960 × 600 replays checked one draw, motion, pause, Photo, Escape, Home, chart and resume. The journal matched. Resume starts at the saved whole second, so the ship may differ from the interpolated pre-save position. Chromium 156 used SwiftShader on Linux. Native GPU frame time and the target Mac remain unverified. All 1,892 tests on the a0879e02-based branch passed. The production build retained the large-chunk advisory.

```sh
npm test
npm run build
npm run offline
node tools/iowa-bench.mjs
SAMPLES=4 SLOTS=P6 CONTACT=1 node tools/fleet-browser-cost.mjs
GUARDS=1 CLOSE=1 OUT=/tmp/iowa-close node tools/iowa-patrol.mjs
GUARDS=1 QUALITY=economy SMALL=1 OUT=/tmp/iowa-low node tools/iowa-patrol.mjs
node tools/iowa-export.mjs /tmp/iowa
blender -b /tmp/iowa/Iowa-1987.blend --python-exit-code 1 -P tools/iowa-clearance.py
for view in fore aft wide
do
  ANGLE=$view blender -b /tmp/iowa/Iowa-1987.blend -t 3 --python-exit-code 1 -P tools/iowa-guard-portrait.py -- /tmp/iowa
done
```

Use Blender 4.3.2 and Node 24. Set CHROME for another browser path. Run the original patrol script in the a0879e02 checkout with BATTERY=1 TWINS=1 CLOSE=1 for the comparison. The CPU cost tool accepts a checkout path as its last argument.
