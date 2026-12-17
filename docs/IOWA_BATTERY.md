# Iowa in the Norwegian Sea

Choose **New patrol → Custom → Coastal drill**. Keep **Scheduled traffic**, use **Advanced** to set encounter **5**, then start. In the exterior, open Stations → Contacts and follow **Transit · Iowa**. Watch the three turrets turn. Use **P** for the beam and quarter views, **Esc** to return and **Home** to go back to Sable.

![Iowa during a Coastal drill patrol](evidence/iowa-battery/quarter.webp)

The scheduled 1987 P6 used a generic two-house ship. This change brings the 270 m Iowa artwork from the fleet branch into the regular game, adds a moving main battery and revises the skyline. It leaves the 1944 Iowa class, period choices, encounter rules and simulation dimensions alone. A selected transit continues to replace the scheduled contact. This Iowa is an observation contact. It runs a display animation and has no combat orders, targeting or firing events.

[Compare the old patrol](evidence/iowa-battery/old.webp) · [Broadside](evidence/iowa-battery/beam.webp) · [Compact view](evidence/iowa-battery/compact.webp) · [Blender portrait](evidence/iowa-battery/iowa.webp) · [Forward battery](evidence/iowa-battery/battery.webp)

## What the photographs changed

| Source | Visual decision |
| --- | --- |
| [Atlantic, 14 January 1987, National Archives 6423483](https://catalog.archives.gov/id/6423483) | Paint the bow number 61 with an offset shadow and put a faded flag on the first turret roof. Use dark sloped funnel caps, small pale housings and braced antennas to break up the waist. |
| [With USS Midway, December 1987](https://commons.wikimedia.org/wiki/File:USS_Iowa_(BB-61)_alongside_USS_Midway_(CV-41)_in_1987.JPEG) and [with USS Guadalcanal, 1987](https://commons.wikimedia.org/wiki/File:USS_Iowa_(BB-61)_and_USS_Guadalcanal_(LPH-7)_underway_in_1987.jpg) | Keep the forward pair stepped, with a dark window band behind them. Add crossarms and a high director. |
| [1984 broadside](https://commons.wikimedia.org/wiki/File:BB61_USS_Iowa_BB61_broadside_USN.jpg) and [radar close-up](https://commons.wikimedia.org/wiki/File:USS_Iowa_gunfire_control_radars.jpg) | Split the foredeck into wood and steel, follow the bow with a shallow breakwater and separate the directors from their pedestals. |
| [7 October 1988, National Archives 6452403](https://catalog.archives.gov/id/6452403) | Model pleated dark sleeves, shoulders, tapered barrels, rim bevels and a recessed mouth on each rifle. |

The photographs are references. The simplified electronics, mount positions, taper, flutes and motion are visual estimates. The six enclosed twins remain fixed. The aft pair sits farther aft to clear the boats. Small roof stars read as paint dots. The game uses procedural weathering and live cloth motion. The Blender and GLB versions carry vertex paint, overlapping tile UVs and the moving main battery, with the pennant held still.

## Independent review

Two GPT-6.3 reviewers compared masked 1440 × 900 pairs against the original. Both chose the revised hull in all three views. They scored it 6 and 6 for beam, 6 and 7 underway, and 7 and 7 for quarter, out of ten. Both described the exposed funnels, sparse mast and strong grid of hull seams.

A third masked review compared the [intermediate](evidence/iowa-battery/intermediate.webp) and [revised](evidence/iowa-battery/review.webp) quarter views and the corresponding beam and moving frames. The new skyline, angled caps and softer seams won all three comparisons. Scores moved from 5.5 to 7.5 for beam, 6 to 8 underway and 6 to 7.5 for quarter. These are subjective judgments. The last pass moved the number toward the bow, narrowed the antenna pedestal, lightened the secondary mounts and increased the contrast between the barrel roots and tips. The secondary battery still blends into the superstructure from the beam.

## Art and playback

- The player sees one hull mesh at both distances. The three houses and nine rifles have separate pivots. The 24-second loop samples the patrol clock. Use the model’s `poseBattery(poses)` hook to apply an art pose with three entries in the format returned by `batteryPose`. The artist supplies the angles. The next ordinary deck update resumes the loop.
- The first replay used the interpolated hull clock. Its restored barrel samples shifted by as much as 2.18 m. A whole-second pause then caused a visible jump. The final replay checks moving → paused Photo → return at the same fractional time. Reload uses the saved whole second, with no fractional interpolation stored. It checks all nine restored samples against that pose.
- A Blender sweep caught the aft skirt crossing a locker. The locker moved outboard and aft. At all 577 frames the final check excludes each sleeve’s own housing and allows the skirt to overlap its circular support. It checks the other moving pairs and moving parts against fixed hull triangles. This covers the authored loop.
- Use the current Iowa modules when integrating the larger fleet stack. The older static tops and separate deck fitting adapters need reconciliation. The main branch renderer calls one optional art update. Build retains camera, controls and gameplay ownership.

## Measurements

[Replay record](evidence/iowa-battery/checks.json) · Node 24, Chromium software WebGL and Blender 4.3.2. The Node pose loop measured 0.049 ms per frame at the median of 60 batches of 24 and 0.150 ms at the 95th percentile. Each near update marked 320,688 bytes dirty. Paused and distant poses produced no further writes after settling. Native GPU frame time remains unmeasured.

| Measure | Main at 2d53d954 | This branch |
| --- | ---: | ---: |
| Hull draws | 1 | 1 |
| Near triangles | 5,864 | 19,932 |
| Economy or 900 m and beyond | 5,864 | 15,744 |
| Offline HTML, bytes | 11,103,731 | 11,129,799 |

The close model costs 14,068 extra triangles. Fine rails and fittings drop out at range and the distant pose stops streaming updates. The first animated draft used 25,770 triangles. The restored 13-part GLB plays at 24 fps. Its largest measured vertex error against the game was under 0.01 mm.

## Reproduce

Use Chromium at /usr/bin/chromium or set CHROME. Run the same browser script without BATTERY for a baseline build without the rig. CLIP=1 optionally records 144 frames after resume.

```sh
npm test
npm run build
npm run offline
node tools/iowa-bench.mjs
BATTERY=1 OUT=results/desktop node tools/iowa-patrol.mjs
SMALL=1 BATTERY=1 OUT=results/laptop node tools/iowa-patrol.mjs
node tools/iowa-export.mjs results/iowa
blender -b results/iowa/Iowa-1987.blend --python-exit-code 1 -P tools/iowa-clearance.py
blender -b results/iowa/Iowa-1987.blend --python-exit-code 1 -P tools/iowa-portrait.py -- results/iowa
DETAIL=1 blender -b results/iowa/Iowa-1987.blend --python-exit-code 1 -P tools/iowa-portrait.py -- results/iowa
```
