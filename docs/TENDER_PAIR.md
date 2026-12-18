# Two Atlantic tenders in early 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source `69c42890` follows [#420](https://github.com/bpuryear/abyss-hunters/pull/420) at `9cad338f`. The refit replaces two existing entries among 63 Transit choices. Their visit to this patrol is fictional.

In Custom → Coastal drill, choose Emory S. Land or Yellowstone under Transit vessel. Under Advanced select encounter 4. Follow Transit on High, pause at three seconds and open Photo with P. Compare Broadside, Quarter and Deck detail. Escape and Home return to the patrol. Quit, select Economy, resume and open Photo again.

[Land comparison](evidence/tenders/emory.webp) · [Yellowstone comparison](evidence/tenders/yellowstone.webp) · [Twelve close views](evidence/tenders/stations.webp) · [Patrol logs](evidence/tenders/patrol.txt)

The left column shows the parent and the right column shows the revision from the same 1440 × 900 game cameras. The close views show the GLBs at 3.5 seconds in the inspection viewer.

## Recognition and evidence

* **USS Emory S. Land, AS-39.** Start with the [1988 bow view, bottom right](https://www.navysite.de/cruisebooks/as39-88/116.jpg). Look for a broad round bulwark with closely spaced stiffeners, a centre opening and two pale chain runs. Match the [single white lattice boom and bridge wings](https://www.navysite.de/ships/as39_3.jpg). The large orange dock crane belongs on the pier. Use [the open stern galleries and white 39](https://www.navysite.de/cruisebooks/as39-88/127.jpg). The [weapons account](https://www.navysite.de/cruisebooks/as39-88/043.jpg) and [photographs](https://www.navysite.de/cruisebooks/as39-88/047.jpg) support small, shielded .50-calibre deck-edge mounts in 1988. Their exact 1987 positions and number are unresolved.
* **USS Yellowstone, AD-41.** The [1987 Haifa image](https://www.navysite.de/cruisebooks/ad41-87/035.htm) and [Ville Franche view](https://www.navysite.de/cruisebooks/ad41-87/067.htm) show raised opposing booms in harbour. Compare [September 1981](https://commons.wikimedia.org/wiki/File:USS_Yellowstone_AD-41_1981.jpeg) for a lower pose. In the [October 1988 starboard quarter](https://commons.wikimedia.org/wiki/File:A_starboard_quarter_view_of_the_destroyer_tender_USS_YELLOWSTONE_(AD-41)_at_anchor_in_a_harbor_-_DPLA_-_5959a7a7adfa9c82804ee4877e1b641f.jpeg), follow the boxy crane cabs, boat stowage, black funnel cap and two dark gallery levels under the overhanging landing platform. The images do not settle the light gun fit.

These are original Blender models. Both use the same 196.3 m parent form, cut-down quarterdeck, mooring bays, rigging and transfer nets. Land has a tall stepped bridge, one lattice crane, separate derricks and four fixed shielded singles. Four is an estimate. Yellowstone has a lower broad bridge, opposing box booms and no speculative gun mounts. The crane poses represent transit. Exact light fittings, boats, screw shapes, underwater lines, paint and radar speeds are estimates. No archival imagery is bundled.

Two independent reviewers picked the first revisions in all four shuffled views. They recognized the crane layouts even at small size. Both objected to the repeated square doors on the hull. A separate photo review flagged the long rubbing bars, dark transoms, stem and landing marks. The revision removes the doors, shortens the strakes, divides the counter into bands, adds a centre fairlead and paints a dashed transfer line. Brighter upper edges help the booms stand out against the water. The sun still competes with the cranes in Quarter. The [Cold Waters study](COLD_VISUALS.md) and a Sea Power store image served as qualitative references. The blind comparison measured preferences between our versions only.

An independent inspection caught a legibility regression on Economy. Land showed only 9 because the two strokes of the 3 were individually shorter than the cutoff. The packer now retains bow and quarter numbers. Two tests check the painted vertices on both sides. The [new Economy crops](evidence/tenders/economy.jpg) show 39 and 41. The correction cost 116 reduced triangles on Land and 24 on Yellowstone. The side and plan overlap scores stayed identical. For concurrent software rendering the captures used a 150-second screenshot timeout after the default 30-second timeout expired.

## Motion and cost

The scanner turns once in six seconds on Land and once in twelve on Yellowstone. The U.S. ensign repeats every two seconds. A single 12-second GLB clip carries both tracks. The game updates the scanner suffix in place. The rotating range and fixed pedestal stay in the reduced mesh. A paused patrol freezes motion. Economy stows the array and hides the flag. Photo restores both at the patrol clock. Cranes, mounts and screws remain fixed. Build owns detection, targeting, firing, damage and merge.

| Measure | AS-39 | AD-41 |
| --- | ---: | ---: |
| Previous triangles, full / reduced | 22,514 / 14,426 | 20,814 / 13,470 |
| Revised triangles, full / reduced | 55,640 / 27,066 | 56,626 / 24,758 |
| Full vs reduced side / plan overlap | .99467 / .99941 | .99458 / .99959 |
| Scanner vertices × frames | 348 × 289 | 348 × 289 |
| Largest scanner position error, metres | .00000385 | .00000268 |

Both hulls require 32-bit indices. Each adds a cloth draw at close range. The offline build grew by 1,366,442 bytes to 32,217,653 bytes. Chromium with SwiftShader passed High, pause, all three photos, return, Economy reload and recovery on both ships. Both journal hashes matched the parent. The viewer passed all 24 stations, playback, scrub and portrait checks. The focused suite passed 215 tests. The full branch passed 2,028 of 2,029. The Moss clear East estimate also fails on the parent. Native GPU timings remain open.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/eras/tenders.py -- "$work" emory yellowstone
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" emory yellowstone
node tools/pack-naval.mjs "$work" emory yellowstone
node tools/wave2/check.mjs "$work/animated" emory yellowstone
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/emory.glb" "$work/animated/yellowstone.glb" "$work/Inspect.html" tender
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in emory yellowstone
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
