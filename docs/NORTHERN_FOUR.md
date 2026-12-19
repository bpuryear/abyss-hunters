# Four submarines in the Norwegian Sea

[Art work #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Fleet scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Visual comparisons #8](https://github.com/bpuryear/abyss-hunters/issues/8)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Pick one of the four classes below. Under Advanced choose scenario 4 for the comparison or 5 for rough water. Start, then select **Stations → Contacts → Transit**. Close the station and press P for Photo. Escape resumes the crossing. Home returns to Sable.

These are four existing surfaced AI crossings set in 1987. The player keeps Sable. The refit leaves control, targeting, buoyancy, cameras and the save format alone.

![Equal scale studio render, from top to bottom Typhoon, Resolution, Alfa and Kilo](evidence/northern-four/fleet.webp)

The plate uses one orthographic camera in Blender. [Moving game views](evidence/northern-four/moving.webp) and [rough sea quarter views](evidence/northern-four/rough.webp) show Alfa and Kilo above Typhoon and Resolution. The game adjusts framing by class.

## What changed

The old sails shared much of their small equipment. The first goal was to recognize the class in low sunlight at normal follow distance. We changed the bridge profiles, mast spacing, casing and waterline details, then compared a smooth finish with stronger surface breakup. Class links show the same Photo view before above and after below.

| Class and length | Features to look for | Remaining weakness |
| --- | --- | --- |
| [Alfa, 81.4 m](evidence/northern-four/alfa.webp) | Low flared sail with paired drain openings, an open bridge well, cage and pale deck outlines | The small openings lose contrast in shadow |
| [Kilo, 72.6 m](evidence/northern-four/kilo.webp) | Tall slab sides, recessed wraparound glass, masthead light, short aft aerial, lowered shaft | The bow windows need an oblique view |
| [Typhoon, 175 m](evidence/northern-four/typhoon.webp) | Wide skirt, capped drum, pale bridge panes, paired doors and ducted screws turning in opposite directions | Maximum Photo zoom clips the stern fin |
| [Resolution, 129.5 m](evidence/northern-four/resolution.webp) | Pale brow folded around the leading face, staggered masts, banded foredeck post and broad blades | The pale edge is easiest to read against dark water |

[Kilo under way](evidence/northern-four/kilo-stern.webp) exposed a bronze blade. The old axis sat 1.25 m below mean water with a radius of 2.44 m. Moving the axis to 3.17 m below the surface gives 0.73 m clearance at mean trim. A wave trough can still reveal the screw. We also corrected blade face winding and separated Typhoon’s forward door pair and aft hatch from the sail skirt.

## Reference photographs

The models use original geometry and vertex paint. Equipment spacing, blade shapes, colours and motion are interpretations. The photos span several dates and boats, so they cannot verify an individual 1987 refit.

* Alfa uses the [surfaced bridge](https://commons.wikimedia.org/wiki/File:Alfa_class_submarine.jpg), [deck outlines](https://commons.wikimedia.org/wiki/File:Alfa_class_submarine_2.jpg) and [starboard profile](https://commons.wikimedia.org/wiki/File:A_starboard_beam_view_of_a_Soviet_Alfa_Class_nuclear-powered_attack_submarine_underway_-_DPLA_-_d3a02a1da0fbe287b3dc1596f5fa3df3.jpeg).
* Kilo uses the [March 1987 profile](https://commons.wikimedia.org/wiki/File:Submarine_Kilo_class.jpg) and a [later Northern Fleet view](https://commons.wikimedia.org/wiki/File:Kilo_Submarine_DN-SC-96-00528.jpg) for forward glazing and lights.
* Typhoon draws on the [1985 deck](https://commons.wikimedia.org/wiki/File:Soviet_Typhoon_class_submarine.jpg), [iced bridge](https://commons.wikimedia.org/wiki/File:Typhoon_iced.jpg) and [TK-17](https://commons.wikimedia.org/wiki/File:Typhoon3.jpg) for the mast cluster, windows and hatch rim.
* Resolution uses HMS Repulse [on the Clyde](https://commons.wikimedia.org/wiki/File:HMS_Repulse_%28S23%29_in_the_Firth_of_Clyde_c1979.jpg) and [with Avalon](https://commons.wikimedia.org/wiki/File:HMS_Repulse_%28S23%29_with_DSRV-2_Avalon_c1979.jpg) circa 1979, plus a [museum propeller](https://commons.wikimedia.org/wiki/File:Resolution_class_submarine_propeller_IMG_9657.jpg).

## Critique and revision

Two independent GPT-6.3 reviewers saw eight randomized anonymous pairs at 1440 × 900. Both preferred the first refit in every pair. These are one reader’s initial visual scores out of ten. [Cold Waters](COLD_VISUALS.md) informed composition only. No matched external game runs or human trials took place.

| Class | Moving, old → first pass | Photo, old → first pass |
| --- | ---: | ---: |
| Alfa | 6.6 → 7.2 | 6.5 → 7.6 |
| Kilo | 6.7 → 6.9 | 6.9 → 7.5 |
| Typhoon | 6.6 → 7.4 | 6.8 → 7.8 |
| Resolution | 6.8 → 7.8 | 7.0 → 8.1 |

The second masked round kept Kilo’s stern fix but lost finish quality. Both readers found the extra mottling chalky around the sail roots. Resolution tied. [Rejected finish above, final below](evidence/northern-four/finish.webp). The final shader confines the extra sky glint to curved shoulders. One reader rechecked all four Photo views and found no new material defect. Stern framing and weak bow wash remain open with the camera and ocean owners.

## Geometry and runtime

| Class | Full triangles, old → new | Distant triangles, old → new | Side silhouette IoU | Turns per 8 s |
| --- | ---: | ---: | ---: | ---: |
| Alfa | 5,748 → 9,390 | 4,604 → 5,414 | 0.9970 | 6 |
| Kilo | 6,510 → 9,822 | 4,998 → 5,776 | 0.9944 | 4 |
| Typhoon | 9,866 → 15,732 | 8,326 → 10,604 | 0.9983 | −3 and 3 |
| Resolution | 7,702 → 11,842 | 5,842 → 7,130 | 0.9983 | 3 |

Top masks match at 2.4 pixels per metre. Each crossing still uses one draw. The offline build grew from 16,398,271 to 16,675,494 bytes. Only these four packed entries changed. Two exports reproduced identical GLBs and packed data.

Five screw pivots run on an eight-second patrol clock. The game updates positions and normals from rest, uploading a single range per attribute. Speed controls stop and reverse only. Economy holds the screws at rest outside Photo. A whole-second reload drops the fractional pose. Blender checked 193 poses per screw, allowing contact at the bearing face. Across 1,139,086 animated vertex samples, maximum GLB to runtime position error was below 0.000009 m and normal error below 0.000044.

[Recorded checks](evidence/northern-four/checks.json) cover 48 views across High and Economy against b2d73125, including pause, return to Sable and save restoration. All camera positions, subjects, clocks, draw counts and journal hashes matched. A scratch build with main at 98690532 also passed scenario 5 and the 38-entry picker. The High comparison passed again with runtime files from 9be23875. Chromium 156 used Linux SwiftShader. Native GPU and M2 frame times remain open. All 1,899 tests and the production build passed. Vite still warns about large chunks.

## Repeat the checks

From the repository root with Blender 4.3.2, Node 24, project dependencies, playwright-core and Chromium available, run the following. Set CHROME if Chromium lives outside /usr/bin/chromium. The static .blend files serve the assembly script. Use the -rig.blend masters and animated GLBs for motion.

```sh
dest=results/northern-four
mkdir -p "$dest"
blender -b --factory-startup --python-exit-code 1 -P tools/eras/iceboats.py -- "$dest"
blender -b --python-exit-code 1 -P tools/eras/northern-clearance.py -- "$dest"
blender -b --python-exit-code 1 -P tools/eras/northern-plate.py -- "$dest" "$dest/fleet.png"
node tools/pack-naval.mjs "$dest" alfa kilo typhoon resolution
node tools/check-naval.mjs
node tools/northern-parity.mjs "$dest"
npm test
npm run build
npm run offline
for quality in high economy
do
  QUALITY="$quality" RIG=1 OUT="$dest/$quality" node tools/northern-patrol.mjs
done
SEED=5 OUT="$dest/rough" node tools/sea-trials.mjs alfa kilo typhoon resolution
```

To compare with a saved baseline, run the same patrol driver with BUILD pointing to the old offline HTML and omit RIG. Give the new run BASELINE pointing to that quality’s previous report.json. Set NATIVE=1 to reject software rendering.
