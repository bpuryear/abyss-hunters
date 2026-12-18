# Propeller wash · 1987 destroyers

In **Single patrol → Custom → Coastal drill**, set Advanced encounter 4. Select Adams, Rommel or Kidd as Transit vessel. Follow the transit in Contacts, pause at 00:03, open Photo and orbit toward the stern. Use Keep angle and resume. Watch the white water break up before the bubble trail fades.

![Rommel at nine seconds, parent above and revised below](evidence/propeller-wash/rommel-quarter.webp)

## Photo comparisons

The [5 February 1987 formation](https://commons.wikimedia.org/wiki/File:U.S._Navy_Carrier_Group_8_underway_in_the_Mediterranean_Sea_on_5_February_1987_(6416966).jpg) shows Adams with a short, bright crest followed by a widening, mottled streak. [Rommel on trials in 1970](https://commons.wikimedia.org/wiki/File:Aft_view_of_German_destroyer_Rommel_%28D187%29_off_Bath,_Maine_%28USA%29,_on_1_April_1970.jpg) shows dark gaps reaching the stern. This early view informs water contact only. [Kidd in February 1984](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29.jpg) and [in 1989](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29_1989.jpg) show a joined plume. None of these views establishes the ship's speed, exact plume width or bubble lifetime.

The stern shader starts from the two shaft offsets in the Blender shells. The packed geometry test checks six cap centers to 1 mm in model space. A broad band of aerated water outlasts the low white crest. The change applies only to intact moving traffic on the three named ships. The original runs, speed scaling and simulation clocks stay in place. This is a surface color effect. A wake seen in profile still lacks a displaced crest.

| Vessel | Offset from center | Astern at 3 s | Overhead at 3 s | Quarter at 9 s | Bright pixels before → after |
| --- | --- | --- | --- | --- | --- |
| Charles F. Adams | ±3.003 m | [Pair](evidence/propeller-wash/adams-stern.webp) | [Pair](evidence/propeller-wash/adams-overhead.webp) | [Pair](evidence/propeller-wash/adams-quarter.webp) | 2.17% → 8.29% |
| Rommel | ±3.003 m | [Pair](evidence/propeller-wash/rommel-stern.webp) | [Pair](evidence/propeller-wash/rommel-overhead.webp) | [Pair](evidence/propeller-wash/rommel-quarter.webp) | 2.17% → 8.29% |
| Kidd | ±3.528 m | [Pair](evidence/propeller-wash/kidd-stern.webp) | [Pair](evidence/propeller-wash/kidd-overhead.webp) | [Pair](evidence/propeller-wash/kidd-quarter.webp) | 4.27% → 17.10% |

Original first, left or above. Count pixels with green ≥145 in the overhead JPEG at x 65–383 and y 383–526 inclusive, origin top left. This measures brightness in a fixed screen area under one sky. The crop covers different lengths of water for different ships. Use the measure only to compare each ship with itself.

## Independent review

![Adams stern trials in order](evidence/propeller-wash/trials.webp)

1. A blind reviewer scored the parent 3/10, the dense white stripe 5 and the shorter broken patch 7. The patch lost contact too soon.
2. Another preferred a stronger lip and a longer blue-green trail on Adams 7.5 to 5.5 over the short patch, and on Kidd 7 to 4 over the parent. A separate Rommel review preferred this version 7 to 4 over the parent.
3. A final blind comparison narrowly favored the less uniform lip on Kidd and Rommel. Overhead views tied. The patch behind Kidd can still look rectangular from the quarter. Check the next revision at low angles and in rougher seas.

## Verification

Run from a checkout with dependencies installed. For the parent images use the same script with WASH=1 and the offline page from #468.

```sh
npm run build
npm run offline
node --test transit-wash.test.js stern*.test.js wake.test.js escort-foam.test.js
for ship in adams rommel kidd casablanca
do
  WASH=shaft MODEL="$ship" node tools/wave2/cg47-patrol.mjs dist/Abyss.html "results/wash/$ship"
done
```

[Patrol measurements](evidence/propeller-wash/patrol.txt) cover all 16 pairs. Camera positions, speed fractions, wake lengths, draws and triangle counts matched. All four Casablanca control JPEGs were byte-identical. The surface shader adds one noise evaluation inside the local stern region. Chromium used SwiftShader here. Native GPU cost remains unmeasured.

The art build passed 474 focused tests. The full suite passed 2,252 of 2,253 with the existing Moss finish-time mismatch at moss-hold.test.js:78. A temporary 64-ship assembly against main 53dda533 built, passed 458 focused checks and completed all four Rommel captures. The assembly used a locally updated fleet preview including the bow and stern modules. Build retains integration and merge.
