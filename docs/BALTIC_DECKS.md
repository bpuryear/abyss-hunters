# Baltic deck studies · 1987

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Select one of the six ships below in 1987. Try encounter 4 or 5. Open Contacts, follow Transit, press P and select Quarter, then Deck detail. Select Keep angle and watch a complete 12-second cycle. Home returns to Sable.

These are optional visits in the existing Norwegian Sea scenario. The Baltic label describes the fleet study. Geography, standard traffic, simulation, controls and save format are unchanged. The branch has 164 crossings including 137 in 1987. Six of the 16 Wave 7 families now have an art entry in the [coverage table](evidence/baltic164/wave7.csv) based on the [proposed register](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv).

[Quarter views and deck details](evidence/baltic164/wide.webp) · [Four moments from each patrol](evidence/baltic164/loop.webp) · [Fleet scorecard](evidence/baltic164/cost.csv)

| Study | Length | Deck action | Near triangles | Far triangles |
| --- | ---: | --- | ---: | ---: |
| Parchim I | 75.2 m | Look between the red-lined ventilators for the spinning cups. | 15,474 | 4,944 |
| Koni | 96.4 m | The signaler moves two flags independently above the stern. | 21,624 | 7,997 |
| Kondor II | 56.7 m | Follow the paddle and watch the striped buoy change direction. | 17,756 | 9,723 |
| Frosch I | 98 m | The guide signals a cab-over truck through the open lane. | 23,952 | 9,870 |
| Północny | 73 m | Watch both leaves uncover cargo while the sailor works the lever. | 20,554 | 8,496 |
| Piast | 73.4 m | A crew member lifts a radio as the bell rises above its landing ring. | 13,210 | 7,158 |

All six have animated lights. The register calls Kondor II **Kondor**. Koni also carries a [fictional deck miniature](evidence/baltic164/mount.webp). Its condition preview returns to the original frame hash after restoration. The common-scale Blender scene uses simplified fittings.

## Reference boundaries

Four images in the alternate-history Fury archive informed visual comparisons. The [Parchim II](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/asw/image3.jpg) profile shows a related variant. [Koni in profile](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/bg/navy/image1.jpg) and [a second Koni](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/rs/navy/image1.jpg) show other navies' examples. The [Północny comparison](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/pl/navy/image12.jpg) shows a later Ukrainian ship. No images were copied into the game. We could not verify photographs of Kondor II, Frosch I or Piast. The six dimensions, paint schemes, crew scenes, individual markings including 141 and exact 1987 configurations are provisional. The study makes no claim that these ships sailed together.

## Art review

An independent AI critic found Parchim I hard to see against the sea and Frosch I too flat. The [paired broadsides](evidence/baltic164/paint.webp) show the first pass above the revision. The new hulls darken toward the waterline. Parchim I gained more bow rise, and Frosch I gained a darker internal lane, deeper walkway shadow and a stronger bow seam.

Two independent AI reviewers chose **B B A B B A** for the [six camera comparisons](evidence/baltic164/review.jpg). A is the left pair and B the right pair in each row. Second takes were B A A B B A. Both critics flagged the cropped truck cab. The [third angle](evidence/baltic164/reframed.webp) looks down the lane, leaving the guide's boots clear of the toolbar. Koni retains the first angle so both flags stand out. The near edge of the Północny hatch can still overlap the operator. The railing crosses the watchkeeper's shins on Parchim I.

The two landing ships remain the closest silhouettes with 74.8% overlap at 192 px and 78.3% at 96 px. The [profile comparison](evidence/baltic164/after.csv) uses fixed geometry above water at the same apparent length. Paint and motion are excluded. [Combined comparison with the six Soviet coastal studies](evidence/baltic164/both.csv).

![Compact unlabeled broadsides and quarter views](evidence/baltic164/compact.webp)

Read across each row. Number the upper six 1–6 and the lower six A–F. Two new AI reviewers matched all six at 960 × 600 (6, 3, 4, 5, 1, 2). One misread the painted 141 as 142. Two further reviewers matched all six on the [1440 × 900 sheet](evidence/baltic164/match.webp) (3, 5, 4, 6, 2, 1). Paint, scale cues and lighting were visible. Human testing at speed remains open.

## Verification

[Checks and build fingerprints](evidence/baltic164/checks.json) · [Geometry cutoff sweep](evidence/baltic164/thresholds.csv) · [Shadow comparisons](evidence/baltic164/shadow.json) · [Hardware probe](evidence/baltic164/native.json)

- Production built with main 480c4fb9 and a large bundle warning. All 2,278 tests passed. The previous 158 viewer entries and all previous hull and anchor records matched.
- All 12 GLBs and six motion files reproduced byte for byte. Blender reopened the 164-ship scene with 805 animated parts. The six new scenes passed checks at 96 poses for each of 27 moving assemblies. Runtime animation differed from source by at most 0.00157 mm at the 103 samples per hull.
- Frosch I and Kondor II check both sides of each axle against the deck or rails. The runtime tests measure rolling angle, axle spacing and a 6 mm maximum tread gap across 289 frames including loop closure.
- In Piast's viewer close-up the bell uncovers more deck as it rises. The count of darkened pixels initially grew from 12,433 to 12,948. The maximum drop in the green channel when enabling shade measured 47, 13, 7, 13, 47 at 0, 3, 6, 9 and 12 seconds. This measures visible shading through the lift.
- Near geometry totals 112,570 triangles. Distant geometry totals 48,188, a 57.2% reduction. Per-hull draws drop from four to two. Minimum near-to-distant fixed silhouette overlap was 99.26% side and 99.70% overhead. Software Chromium supplied the images. Native GPU time remains unmeasured.

### Repeat visits

After Sacramento as a warm-up, [one offline run](evidence/baltic164/reuse.json) opened the six new ships twice each in the same tab. Each launch checked the selected name, followed Transit, checked displayed length, left without saving and forced garbage collection. JavaScript heap was 26.73 MiB after warm-up, 28.39 after the first six and 28.77 after the second six. Backing storage measured 39.99, 45.83 and 45.83 MiB. Median launch-to-helm time over the 12 switches was 684 ms on a busy software renderer. The short run leaves longer-term retention and GPU memory open.

### Naming

A [community archive of Sea Power's English names](https://github.com/ricetw/Sea-Power-Traditional-Chinese/blob/1836b219a73ef03b927b2cdb08a68a0f4a000f4c/original/language_en/vessel_names.ini#L3780-L3809) distinguishes Kondor and Kondor II. Keep the family ID stable here. If a second version is commissioned, make the two names explicit in the picker.

## Reproduce

Use the repository npm dependencies, Blender 4.3.2 and Chromium. Start with `sh tools/eras/rebuild.sh` for a fresh model directory.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='parchim koni kondor frosch polnocny piast'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/hull-cutoffs.mjs $ships > thresholds.csv
node tools/coastal-profiles.mjs baltic > after.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 LOOP_CHECK=1 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
FLEET_CYCLE=parchim,koni,kondor,frosch,polnocny,piast SOFTWARE=1 node tools/fleet-startup.mjs dist/Abyss.html
WIDE=1 CONDITION=1 OUT=results/mount node tools/mount-patrol.mjs koni
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/shadows.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
