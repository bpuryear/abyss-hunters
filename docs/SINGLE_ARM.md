# Brooke and California · Single-arm launchers

[Art handoff for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) following [#458](https://github.com/bpuryear/abyss-hunters/pull/458). Carry both ship records, the California cover map, both Photo options and the station catalogue together. Preserve the flight view and sea on main. Build owns combat events and merge.

![Brooke with its arm raised against the horizon](evidence/single-arm/final-brooke-single.webp)

In **Custom → Coastal drill**, select the ship for Transit and set Advanced encounter 4. Launch, follow Transit from Contacts, pause at 00:03 and press P. Choose **Mk 22 launcher** on Brooke or **Mk 13 forward** and **Mk 13 aft** on California. Use **Keep angle** and resume to follow the selected mount. On Economy, reopening Photo temporarily restores the close mesh.

## Identification and reference limits

[Brooke's ship record](https://www.navysite.de/ffg/FFG1.HTM) names the launcher Mk 22 Mod 0. The [class listing](https://www.seaforces.org/usnships/ffg/Brooke-class.htm) agrees. [SeaForces describes the Mk 22](https://www.seaforces.org/wpnsys/SURFACE/Mk-22-missile-launcher.htm) as a variant of the Mk 13 with different magazine arrangements. The two models share the visible fork and guide. Neither has a modeled magazine. The catalogue correction changes one name at the same anchor, giving 46 distinct labels across 209 positions. Older offline catalogues retain the previous label until rebuilt.

| Game station | Evidence and interpretation |
| --- | --- |
| Brooke FFG-1 · [Mk 22](evidence/single-arm/live-brooke-underway.webp) | The [17 January 1988 starboard view](https://commons.wikimedia.org/wiki/File:USS_Brooke_(FFG-1)_underway_off_San_Clemente_Island_on_17_January_1988_(6640000).jpg) and [opposite side](https://commons.wikimedia.org/wiki/File:USS_Brooke_(FFG-1)_underway_on_17_January_1988_(6639999).jpg) support a single arm between the main structure and the low hangar. Load and paint are unclear. The empty guide is an interpretation. Her new inspection animation rises into a higher hold, then lowers through a center key. The service door, vents and access ladder on the aft bulkhead are plausible supporting details. |
| California CGN-36 · [forward](evidence/single-arm/final-california-single.webp) and [aft](evidence/single-arm/final-california-singleb.webp) | The [14 November 1987 overhead](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_California_(CGN-36)_underway_at_sea,_14_November_1987_(6419090).jpg) shows opposite-facing arms, charcoal circular tops over pale rims and faint red arcs. The [1987 bow view](https://commons.wikimedia.org/wiki/File:USS_California_(CGN-36)_underway_at_sea,_in_1987.jpg) supports an empty forward arm. Confidence is lower aft. Both retain their independent 12-second paths. |

The [empty launcher on Doyle in 1990](https://commons.wikimedia.org/wiki/File:Mk_13_GMLS_aboard_USS_Doyle_%28FFG-39%29.jpg) supplied the oval cheek cover, exposed dark rail, crossed bars and paint breaks at the rotating joint. [Halyburton in 1985](https://commons.wikimedia.org/wiki/File:USS_Halyburton_FFG-40_-_Ocean_Safari_85_-_DN-SC-87-04800.JPEG) shows the four stand-off irons on the other face, a shallow hub, keyed panels and a transverse heel. These are family references. The white award and stripes on Doyle were omitted. All three game stations are empty. Their movements have no effect on combat state.

## Review

The first close views put the lower rim behind the toolbar. The widened presets bring the entire moving assembly above it. A blind reviewer preferred the shallow hub and crossbars for resemblance, but rated readability lower than on the older [Brooke](evidence/single-arm/before-brooke-single.webp) and [California](evidence/single-arm/before-california-single.webp) pair. Darker return pads and lighter tread tops now separate the irons from gray paint. Another pass exposed a hidden lower stripe. It now runs over the bevel independently of the training table. [Forward underway](evidence/single-arm/live-california-underway.webp) and [aft underway](evidence/single-arm/aft-california-underway.webp) show the separate stations.

## Cost and checks

[Measurements](evidence/single-arm/checks.txt) compare the parent 16f48635 with 07cb9107. The silhouettes compare the reduced mesh with its own full model at 2.4 pixels per metre.

| Hull | Near triangles | Distant triangles | Side / overhead overlap |
| --- | ---: | ---: | ---: |
| Brooke | 23,310 → 25,150 | 12,858 → 13,242 | 0.9926 / 0.9991 |
| California | 45,566 → 48,238 | 28,300 → 30,804 | 0.9933 / 0.9992 |

The distant California mesh retains 2,504 additional triangles. Both ships passed clearance at 289 frames each. Across 9,812,417 moving vertex comparisons the largest sampled difference between animated GLB and packed position was below 0.000005 m. The packed register and deck cover regenerated byte for byte. Chromium used SwiftShader. Native GPU timing remains open.

### CPU cost

A first run during parallel captures measured 24.07 → 31.85 ms on Brooke and 61.19 → 102.62 ms on California per 720 poses. With the benchmark thread pinned to one CPU and 20 measured runs per version, medians were 27.39 → 28.73 ms and 57.46 → 77.42 ms. The latter is about 0.028 ms extra per California update. Results were noisy and both runs point to a real cost. A follow-up should target the moving vertex count and distant drum details.

To repeat, load the parent and refit naval.json with the same navalModel implementation in Node 24. Measure process.threadCpuUsage around 720 calls to animateDeck(i/60,8,0,true,0) for i = 1 through 720. Use two warmups per version, then repeat ABBA and BAAB five times with the parent first. No drawing or GPU transfers enter these numbers.

### Joint fleet

The first temporary integration exposed 244 positions against an expected 209. Build adds 30 moving mounts and five scanners in the seven rigs from 66e9e613. The updated Fleet Lab catalogue and test retain the exact art fingerprint and verify the extra positions independently. This change affects the inspection tool. It does not turn on the other ships' Photo presets.

| Additional rigs | Blender source in 66e9e613 | Moving groups in export order |
| --- | --- | --- |
| Perry and Spruance | tools/atlantic12/tools/us_escorts.py | Mk 75 and Phalanx on Perry. Two Mk 45 and two Phalanx on Spruance. Two scanners per ship. |
| Type 42 and Type 22 | tools/atlantic12/tools/uk_escorts.py | Mk 8 and Sea Dart on Type 42. Two Sea Wolf on Type 22. Both finish with two twin 30 mm stations. |
| Udaloy and Sovremenny | tools/atlantic12/tools/east_escorts.py | Two AK-100 or two AK-130 followed by four AK-630 on each hull. |
| Ugra | tools/eras/ugra.py | Four AK-725 and one scanner. |

Both patrols preserved the original journal hashes. All three Photo views followed the moving ship from 00:03 to 00:09. The art branch passed 402 of 402 focused checks. The full run at 07cb9107 passed 2,211 of 2,212, with the known Moss East estimate failure at moss-hold.test.js line 72. The final catalogue change left the offline HTML byte-identical. A temporary assembly with main at 3640feff passed 417 of 417 focused checks and the California patrol reproduced the art journal hash.

## Reproduction

From a complete checkout with Blender 4.3.2 and project dependencies installed, run the following commands. The Photo check uses Chromium at /usr/bin/chromium unless CHROME is set.

```sh
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" brooke
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cruisers.py -- "$work" california
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" brooke california
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" brooke california
node tools/wave2/check.mjs "$work/animated" brooke california
node tools/pack-naval.mjs "$work" brooke california
node tools/eastern-parity.mjs "$work" brooke california
node tools/check-naval.mjs
node --test single-arm.test.js fleet-stations.test.js mk10.test.js deck-motion.test.js
npm run offline
for id in brooke california; do
  MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$id"
  LIVE_RAILS=1 MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$id-live"
done
SECOND=1 LIVE_RAILS=1 MODEL=california node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/aft"
```
