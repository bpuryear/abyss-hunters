# Iowa's missile galleries

A follow-up to [the 1987 close-in battery](IOWA_GUARD.md), PR #390 at f385099b. Refs #215, #3 and #8. This pass changes the scheduled P6 in Norway. The 1944 ship, roster, simulation, save format and player cameras are unchanged. The launchers are closed visual fittings. The existing independent AA sweeps and big-gun animations continue.

Choose **New patrol → Custom → Coastal drill** with **Scheduled traffic** and **Advanced → encounter 5**. Launch, pause, press V and select **Stations → Contacts → Transit**. Resume for one second, pause, press P, choose Beam, zoom in and drag down. Look just above the orange launch for the two pale boxes. Then look behind the second stack for the angled pair.

| Camera | PR #390 | Missile galleries |
| --- | --- | --- |
| High starboard | ![Before](evidence/iowa-guard/starboard-high.webp) | ![After](evidence/iowa-deck/starboard-high.webp) |
| Quarter | ![Before](evidence/iowa-guard/quarter.webp) | ![After](evidence/iowa-deck/quarter.webp) |

## Photographic decisions

The [overhead view](https://commons.wikimedia.org/wiki/File:Uss_iowa_bb-61_pr.jpg) shows two boxes athwartships per side and a second pair angled inward aft. The [January 1985 replenishment](https://commons.wikimedia.org/wiki/File:USS_Iowa_(BB-61)_USS_Merrimack_(AO-179)_Jan1985.jpeg) clarifies the inclination of the canisters beside the second funnel. The [14 January 1987 starboard photograph](https://catalog.archives.gov/id/6423483) locates the after Phalanx pair behind the transverse boxes. This moved that pair from model Z +3.8 to +10.75 m. We kept the front pair behind the bridge. Positions are fitted to the existing boat bays and stack spacing.

[New Jersey's box](https://commons.wikimedia.org/wiki/File:USSNewJersey_tomohawk.jpg) informed the beveled shoulders. [The sister ship's covered tubes](https://commons.wikimedia.org/wiki/File:Harpoon_Missile_Tubes_and_Phalanx_on_the_Battleship_New_Jersey.jpg) informed the bands, footings and muted red end covers. Case seams, supports, access plates, colors and the closed poses are interpretations. No reference photographs or third-party game assets ship with the model.

![Blender plan](evidence/iowa-deck/plan.webp)

[Transverse boxes](evidence/iowa-deck/boxes.webp) · [After pair](evidence/iowa-deck/stern.webp) · [First racks](evidence/iowa-deck/first.webp) · [Revised racks](evidence/iowa-deck/racks.webp)

## Independent review

The masked reader chose H (initial galleries) over R (#390), scoring historical fit 8 vs 4, silhouette 8 vs 7, scale 7 vs 6 and finish 7 vs 5. Materials tied at 6. The first end plates looked blank, the canisters read as solid bars and the rails appeared heavy. We thinned the lifelines, added panel reveals and dark mounting pads, then changed the six-sided canisters to smoothly shaded ten-sided tubes with two collars and inset caps.

A second reviewer rated the revised racks 9/10, boxes 8, Phalanx 8 and overall finish 7. The decks remain sparse, supports heavy and the unlit side looks uniformly blue in the sunset. The [Cold Waters reference](COLD_VISUALS.md) gives composition context only. These scores are subjective internal reviews.

An independent 960 × 600 player at 120% UI found the raised beam view best for launchers. [Overhead](evidence/iowa-deck/overhead.jpg) separates all four close-in mounts. The low beam angle hides the far side. Escape restores the original camera and Home returns to Sable.

## Cost and verification

| Metric | f385099b | Refit |
| --- | ---: | ---: |
| Hull draws | 1 | 1 |
| Triangles up close | 24,984 | 29,084 |
| Triangles distant or Economy | 17,068 | 18,572 |
| Stored vertices | 54,026 | 58,911 |
| Dirty position and normal bytes per moving frame | 537,024 | 483,840 |
| Median Node pose batch per frame | 0.088 ms | 0.079 ms |
| Median first browser construction | 37.05 ms | 45.70 ms |
| Standalone HTML | 16,400,153 bytes | 16,405,329 bytes |

The higher face counts require revised limits of 29,500 near and 19,000 reduced. The existing 60,000-vertex limit and single indexed draw remain. Matching adjacent vertices within 0.00001 per normal component saves repeated transforms on planar panels. Position and paint must still match exactly, and moving parts retain separate boundaries. Paused and distant frames continue to skip steady-state uploads. First construction regressed in both timing sets. Each used four fresh Chromium launches per batch in old, new, new, old order. Total of 16 samples per version on a shared host. No native GPU or Mac measurement.

[Playback, image hashes and timings](evidence/iowa-deck/checks.json) cover the previous and revised Balanced 1440 × 900 runs, Economy 960 × 600 and the independent small-screen run. Matched Balanced shots retained camera, ship position and clock. The journal hash matched all four runs through reload. Chromium 156 on Linux used SwiftShader. The game and GLB agreed within 0.000009 m and 0.00037 normal error at the default pose and 577 samples. Blender clearance checked all 38 moving meshes against fixed geometry and each other, excluding direct joints and bounded skirt contacts. Rays from above and outside verified the eight lids and 16 covers at both detail levels. All 1,894 tests passed. Production and offline builds passed with the existing chunk size advisory.

## Reproduce

Use Node 24 and Blender 4.3.2. Set CHROME for another Chromium path. For the prior measurements, use the same scripts on f385099b. The CPU cost script also accepts a checkout path.

```sh
npm test
npm run build
npm run offline
node tools/iowa-bench.mjs
SAMPLES=4 SLOTS=P6 CONTACT=1 node tools/fleet-browser-cost.mjs
GUARDS=1 CLOSE=1 OUT=/tmp/beam node tools/iowa-patrol.mjs
GUARDS=1 SMALL=1 QUALITY=economy OUT=/tmp/low node tools/iowa-patrol.mjs
node tools/iowa-export.mjs /tmp/iowa
blender -b /tmp/iowa/Iowa-1987.blend --python-exit-code 1 -P tools/iowa-clearance.py
for view in plan boxes racks stern
do
  ANGLE=$view blender -b /tmp/iowa/Iowa-1987.blend -t 3 --python-exit-code 1 -P tools/iowa-guard-portrait.py -- /tmp/iowa
done
```
