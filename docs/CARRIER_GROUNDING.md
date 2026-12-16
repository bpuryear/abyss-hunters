# Four carrier decks in motion

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Perceived scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Blind checks #8](https://github.com/bpuryear/abyss-hunters/issues/8) · [Previous fleet review](WORKING_DECKS.md)

The original deck vehicles translated with fixed wheels. On a gray deck, the unshaded space below the chassis made them appear to hover. The two moving vehicles per ship now have separate rolling axle pairs, divided windscreens, recessed wheel wells, wheel marks and distinct lamp and grille treatments. These are original illustrative service vehicles. A soft contact shadow follows each chassis and each parked vehicle in the game. The standalone Blender and glTF assets carry the geometry and animation. The contact shader belongs to the ocean renderer.

## See it in the game

Choose **New patrol → Custom → Coastal drill → Transit vessel** on this branch. Select Nimitz, Forrestal, Kitty Hawk or Kiev. Set scenario 5 in Advanced, launch and follow the transit in Stations → Contacts. Close the desk and press P. Choose **Deck detail → Keep angle**. Let the two vehicles pass, pause, then resume and follow the return stroke. The earlier pennant camera remains available.

The scene uses Blender metres. A 0.46 m wheel rotates by the signed distance traveled divided by its radius. The game uses the same displacement to translate and rotate each axle. The carrier shader reads the current bone positions in hull space. The parked positions come from the same Blender layout that places the static vehicles. Economy and distant views drop both complete moving vehicles and disable contact shading. The detail camera restores them. Existing hull paint, course, actor IDs and encounter timing are unchanged.

## Review and measured costs

[Independent blind decisions](evidence/carrier/judgment.md) · [Scenario 4 playtest](evidence/carrier/trial4.md) · [Kiev quarter view](evidence/carrier/kiev-quarter.jpg)

One reviewer preferred the initial revision in eight shuffled comparisons at two times per ship. The next geometry check found a gap of up to 15.7 mm between a faceted tire and the deck. Recessing the chassis and raising tire resolution to 24 sides reduced the largest sampled gap to 3.8 mm across 24 poses per ship. A second reviewer compared the final versions against the parent branch at a single time on each ship. The table gives the randomized order of the final pairs. All four revised views won. These are internal preferences, with no claim about recognition by players or animation smoothness.

| Pair | Revised view | Near triangles before → after | Distant triangles before → after |
|---|---|---:|---:|
| [Nimitz](evidence/carrier/1.jpg) | Top | 19,614 → 21,030 | 16,802 → 14,468 |
| [Kiev](evidence/carrier/2.jpg) | Top | 20,644 → 22,276 | 19,472 → 17,138 |
| [Forrestal](evidence/carrier/3.jpg) | Top | 19,624 → 21,136 | 16,876 → 14,542 |
| [Kitty Hawk](evidence/carrier/4.jpg) | Bottom | 20,054 → 21,470 | 17,338 → 15,004 |

Each ship retains three near draws. At distance it drops from two draws to one and saves 2,334 triangles. The offline HTML grows from 29,053,733 to 29,128,332 bytes. The tradeoff is additional near geometry and close-range shading work. The [CPU check](evidence/carrier/bench.json) samples the 25 prior gallery ships and excludes the renderer. The [native probe](evidence/carrier/native.json) found no hardware WebGL 2 adapter. Target-device memory, sustained 30 FPS and comparative native frame times remain open.

**Limitations.** The shadows approximate local occlusion. They do not extend with the low sun. Parked vehicles retain simpler wheels. The distant deck still looks matte and some thin paint lines break up. The Kiev detail view clips a parked vehicle at the frame edge. No new ships or campaign roles are added here.

## Reproduce

Run the [full Blender export](WORKING_DECKS.md#reproduce) using Blender 4.3.2. The deck check compares the game skin against GLB samples at 103 times, including the loop, pause and reverse seeks. The maximum sampled difference on these four was below 0.005 mm. The four added tests check the rolling constraint at 24 frames per second for a complete 12-second loop, shadow anchors and distance switching.

```sh
sh tools/eras/rebuild.sh
git diff --exit-code -- models/naval.json models/refit.json models/yard.json models/pennant.json
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 node tools/sea-trials.mjs kiev
SEED=5 COMPACT=1 node tools/sea-trials.mjs nimitz forrestal kittyhawk kiev
node tools/wave2/bench.mjs
HEADED=1 node tools/fleet-gpu.mjs nimitz forrestal kittyhawk kiev
```

The review plates use a 1024 × 640 window. The compact test defaults to 960 × 600. The independent Kiev run used 1440 × 900 on the initial revision. All four final close-ups were exercised in the offline build, including return to the map.
