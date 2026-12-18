# Sea Sparrow on the 1987 carriers

Choose **Custom → Coastal drill**, set **Transit** to Nimitz, Forrestal or Kitty Hawk and choose **Advanced → Encounter 4**. Follow Transit, pause three seconds in and open **Photo → Sea Sparrow**. Use **Keep angle** to follow the forward starboard launcher. Deck detail still selects the previous view. The new angle follows the packed bearing when the ship moves. No new tactical contact information is exposed.

![Nimitz, Forrestal and Kitty Hawk in patrol at three seconds](evidence/sparrow/game.webp)

[All 17 stations under daylight](evidence/sparrow/stations.webp) · [Measurements](evidence/sparrow/results.txt) · [Previous Phalanx work](EARLY_PHALANX.md)

## Reading the photographs

- The [6 May 1986 Carl Vinson close-up](https://commons.wikimedia.org/wiki/File:A_Mark_29_box_launcher_for_RIM-7_Sea_Sparrow_missiles_aboard_the_nuclear-powered_aircraft_carrier_USS_CARL_VINSON_(CVN-70)_-_DPLA_-_ec5df3d866162d0b991c31dea54c2628.jpeg) shows a narrow round pedestal, two plain gray banks, raised vents and small patches of warning color. The [overhead Eisenhower view](https://www.seaforces.org/wpnsys/SURFACE/Mk-29-launcher_DAT/Mk-29-missile-launcher-082.jpg) gives a second angle on the transverse straps, center gap and convex covers. The date of this second view is uncertain.
- The [Nimitz overhaul record](https://www.seaforces.org/usnships/cvn/CVN-68-USS-Nimitz.htm) says two Mk 29s replaced three Mk 25s in 1983–84. A [November 1986 bow view](https://www.seaforces.org/usnships/cvn/CVN-68_DAT/CVN-68-USS-Nimitz-053.jpg) and [February 1987 port quarter](https://www.seaforces.org/usnships/cvn/CVN-68_DAT/CVN-68-USS-Nimitz-055.jpg) informed the port launcher and three Phalanx positions, including the small gallery on the island. The forward starboard launcher is inferred from a [March 1993 photograph](https://www.seaforces.org/usnships/cvn/CVN-68_DAT/CVN-68-USS-Nimitz-065.jpg). Exact gallery geometry and positions are estimates.
- The [Forrestal cruise book](https://www.navysite.de/cruisebooks/cv59-86/515.jpg) shows a rounded tub. [Kitty Hawk launcher views](https://www.seaforces.org/wpnsys/SURFACE/Mk-29-missile-launcher.htm) support smooth panels and roof fittings. Both ships retain the [previous three-launcher layouts](JET_CARRIERS.md). The contrasting rear panel finish is an art choice. No source photos ship in the game.

## Independent review

The old ribbed sides and black door squares read as solar panels. Painting the old mesh would have left the wedge base and flat end plates. We rebuilt the geometry and compared the two models with the same trial camera at 1440 × 900 and three seconds. The original model is on the left below. The first rebuild is on the right. Reviewers received unlabeled pairs in mixed order. These scores are for the first pass, before the final changes.

![Three matched comparisons in ship order](evidence/sparrow/critics.webp)

| Hull | Codes before → first pass | Reviewer A overall /10 | Reviewer B period, framing, clarity /10 |
| --- | --- | --- | --- |
| Nimitz | D2 → D1 | 5 → 8.5 | 5/7/7 → 9/7/8 |
| Forrestal | E1 → E2 | 4.5 → 8.5 | 5/8/6 → 8/8/9 |
| Kitty Hawk | R2 → R1 | Unscored | 5/7/6 → 8/7/8 |

The two banks still appeared joined across a flat center. We recessed and darkened the housing and moved the eye closer and lower. The aft Nimitz pack also touched a life raft support during motion. Moving that shelf out 0.95 m and narrowing the pivot collar cleared the sweep. The existing bearing tolerances stayed unchanged. Daylight in the inspector makes the separation and caps easier to see than patrol lighting does.

A reviewer rechecked the final patrol and daylight views. All eight doors were legible in both views. Cropped aircraft still draw attention on Nimitz. Forrestal has the clearest outline, with a dark sliver under the side strap and a bright yellow deck ring. On Kitty Hawk the adjacent Phalanx dome competes with the launcher. These were internal comparisons. The [Cold Waters study](COLD_VISUALS.md) offers no equivalent close-up for a direct score.

## Cost and checks

| Ship | Full triangles before → after | Distant before → after | Side / top silhouette IoU | Deck animation CPU p95 ms |
| --- | --- | --- | --- | --- |
| Nimitz | 69,560 → 70,460 | 40,562 → 41,390 | .9969 / .9938 | .182 |
| Forrestal | 77,596 → 79,840 | 38,460 → 40,704 | .9964 / .9927 | .216 |
| Kitty Hawk | 74,499 → 76,743 | 38,403 → 40,647 | .9966 / .9920 | .165 |

Preserving all moving vertices costs triangles even at distance. The offline game grew 94,960 bytes from #441 to 49,728,324. Silhouettes compare reduced to full geometry at 2.4 px/m. Node 24 timed 2,160 frames per ship. Chromium used SwiftShader. Native GPU performance remains unmeasured. Train and elevation are ambient. Build owns live tracking, firing, damage and merge.

The test checks for 64 raised cover centers, individual projected areas, complete moving geometry and rigid poses at both detail levels. Blender checked 289 frames on each carrier. Two clean generations produced the same pack. The six exported Blender and GLB files passed checksum verification. Both standalone and combined patrols exercised movement, pause, Photo, return, save and Economy reload. All three journals matched their controls. The combined trial used main 5a0eddcd with the art stack through 1e39b98f and the fleet preview approach from #403. This was a local integration exercise.

The focused run passed 343 checks. The combined run passed 359 before the final station test was added. On this branch 2,154 of 2,155 tests passed. The Moss East hold check at moss-hold.test.js line 72 also failed on unchanged #441. It expects “Possible finish 22:33” while the UI shows “Estimated finish 06:22:33 UTC”. No campaign code changed.

## Rebuild

Use Blender 4.3.2, Node 24, Chromium and the project dependencies.

```bash
work=$(mktemp -d)
ships="nimitz forrestal kittyhawk"
run_carrier_blender(){
  blender -b --factory-startup -t 3 --python-exit-code 1 -P "tools/wave2/$1.py" -- "$work" "${@:2}"
}
run_carrier_blender decks $ships
node tools/pack-naval.mjs "$work" $ships
run_carrier_blender cg47-clearance $ships
run_carrier_blender animate "$work/animated" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/eastern-parity.mjs "$work" $ships
node tools/check-naval.mjs
node tools/wave2/phalanx-study.mjs "$work/Inspect.html" --carriers
npm run build
npm run offline
node tools/wave2/deck-check.mjs
for id in $ships
do
  MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/play-$id"
done
npm test
```
