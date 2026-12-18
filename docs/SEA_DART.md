# HMS Bristol · Sea Dart

[Art handoff for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#455](https://github.com/bpuryear/abyss-hunters/pull/455). Only D23 changes in the 63-entry register. Bristol now uses its own Blender module. The escort team's Type 42 source and any assembled Type 42 rigs stay intact.

![Bristol underway at 00:09](evidence/sea-dart/live.webp)

Select **New patrol → Custom → Coastal drill**, choose Bristol for Transit and set Advanced encounter 4. Launch and follow Transit from Contacts. Pause at 00:03, press P and choose **Sea Dart launcher**. Use **Keep angle** and resume on High to follow the turn. On Economy, Photo borrows the full ship. Switching to Sable clears the angle.

## What the photos establish

The original Bristol had short side bars and a narrow drum. [Bristol in August 1975](https://commons.wikimedia.org/wiki/File:Sea_Dart_missile_system_on_HMS_Bristol_-_geograph.org.uk_-_7266138.jpg) shows each round suspended below a deep beam with a rounded point. Look for circular fittings above the row of panels, the broad center housing, two dark curved flash doors and the ladders. These features informed the model. Only the heading on each warning plate is drawn as individual letters.

All three versions below use the same 1987 hull and the same illustrative, twelve-second movement. Each was packed and played separately. Only the pale pair ships in the game. The options are separate Blender exports for art inspection. No ammunition state is inferred from the mesh. Build owns firing and target events.

| Load | Evidence and interpretation |
| --- | --- |
| [Patrol](evidence/sea-dart/final.webp) | [Cardiff's telemetry round](https://commons.wikimedia.org/wiki/File:Sea_Dart_missile_HMS_Cardiff_1982.JPG) is captioned 1983 despite its filename. The pale body, dark strip, reddish point and narrow bands inform the game finish. Bristol's exact 1987 operational paint and load are unverified. |
| [Empty](evidence/sea-dart/empty.webp) | [Bristol at Ascension](https://upload.wikimedia.org/wikipedia/commons/c/c0/HMS_Bristol_storing_at_Ascension_Island_1982.JPG) and [the elevated bow view](https://upload.wikimedia.org/wikipedia/commons/3/35/An_elevated_port_bow_view_of_the_British_destroyer_HMS_BRISTOL_%28D23%29_underway_%28330-CFD-DN-SC-87-01109%29.jpg) show the upright arms clear aft. |
| [Display](evidence/sea-dart/display.webp) | The red bodies and dark boosters borrow from the 1975 display. [Glasgow on exercise in May 1983](https://commons.wikimedia.org/wiki/File:HMS_Glasgow_(D88)_underway_in_the_Mediterranean_Sea_on_19_May_1983_(6474635).jpg) also shows red shapes. Neither establishes live-round colors. |

## Review

The first angle clipped the base under the toolbar. A lower, wider position let both beams clear it. The test now measures the full Bristol group when its pivot falls inside the view circle. The selected station, full bounding limits and visible shadow checks are unchanged.

The first model had flat-cut tips and a thin waist. The second pass rounded the points, widened the drum and lowered the underside rails. The tiny lettering then failed a normal comparison during Blender pivot recentering. Triangulating the lettering made the difference larger. A binary grid under one millimeter for the paint strokes brought the worst sampled normal error down from 0.000702 to 0.000288 against the unchanged 0.0005 limit.

An independent [blinded comparison](evidence/sea-dart/blind.webp) favored top right and bottom left, both final. The first row compares the original and final assets from the same view. The second compares final with the first replacement. The remaining weak spots are the slight flare at the foot and the cool tone of the pale pair under sunset lighting. The dark booster on the first replacement read more distinctly. The new finish follows Cardiff's photograph more closely.

## Cost and checks

[Measurements and log extracts](evidence/sea-dart/checks.txt)

| Bristol | Parent a61e4303 | Art db68a392 |
| --- | ---: | ---: |
| Full triangles | 41,238 | 43,954 |
| Reduced triangles | 19,998 | 21,942 |
| Vertices | 75,681 | 80,456 |
| Median CPU thread ms for 720 pose updates | 57.53 | 76.70 |

That is about 0.027 ms extra CPU time per update for this ship. Both packs used the same animator in one Node 24 process. Each sample covers calls at 1/60 through 720/60 seconds. Measure process.threadCpuUsage across each loop, warm each version twice and take the median of four loops per version in ABBA then BAAB order. No uploads or drawing enter this timing. The reduced mesh retained 0.9925 side and 1.0000 overhead silhouette overlap at 2.4 pixels per metre. Chromium used SwiftShader. Hardware frame time remains unverified.

All three loads cleared 289 frames each. Across 21,124,744 moving vertex samples, the maximum sampled GLB position difference was under 0.000003 m. The packed patrol register and cover map reproduced exactly. Each load preserved the original patrol journal hash through a Photo subject switch, return and Economy reload. Six running checks confirmed the selected shadow and displayed vertices moved together. Both builds and 391 focused checks passed. The art suite passed 2,200 of 2,201. The existing Moss East hold estimate failure remains.

A disposable assembly of db68a392 with main 1527a4b4 built, passed 403 checks and completed the Bristol patrol. The images differed slightly. The journal and pose hashes matched. The assembly's bearing pass retained 22,966 triangles at distance. The downloadable build uses the art branch.

## Reproduce

Run from a complete checkout with project dependencies and Blender 4.3.2. For a separate inspection export append either `--dart-empty` or `--dart-display` after bristol on the first Blender command and use a fresh work directory. Keep the default load when packing the production register.

```sh
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/inshore.py -- "$work" bristol
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" bristol
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" bristol
node tools/wave2/check.mjs "$work/animated" bristol
node tools/pack-naval.mjs "$work" bristol
node tools/eastern-parity.mjs "$work" bristol
node tools/check-naval.mjs
node --test seadart.test.js seacat.test.js mk26.test.js deck-motion.test.js
npm run offline
MODEL=bristol node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/still"
LIVE_RAILS=1 MODEL=bristol node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/live"
```
