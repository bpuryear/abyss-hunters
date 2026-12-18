# Admiral Yumashev · 688

The [later bridge and forecastle pass](YUMASHEV_BRIDGE.md) revises the window proportions and radar covers and documents the conflicting date for the 688 photograph.

![Starboard bridge wing at 00:03](evidence/yumashev/polished-bridge.webp)

The [Shtorm review](SHTORM.md) found no improvement in the quarter view. The new pass moves the bridge face forward, recesses the windows, encloses the two banks beside the bridge and restores rounded, leaning numerals. The four pale covers on each side are visible from the bow quarter. The silhouette work leaves the hull dimensions, deck animation and patrol state unchanged.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) following [#462](https://github.com/bpuryear/abyss-hunters/pull/462). Build owns combat and merge.

## Try the ship

In **Custom → Coastal drill**, choose Kresta II for Transit and set encounter 4 under Advanced. Follow Transit from Contacts on High. Pause at 00:03 and press P. Choose **Bridge wing**, then **Keep angle** and resume. At [00:09](evidence/yumashev/underway.webp), pause and reopen Photo. Switch boat returns to Quarter and hides the bridge option. Deck detail still shows the mast.

## Photographs and estimates

The [1985 photograph of 688](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1985.jpg) shows a projecting bridge, dark openings under its wings, angled sides around the four covers and curved white numerals. The [register](https://www.russianships.info/eng/warships/project_1134a.htm) dates 688 to May 1984 and 682 to May 1987. This 158.5 m model represents the earlier configuration in a fictional early 1987 patrol. Compare the [broadside](https://commons.wikimedia.org/wiki/File:Admiral_Yumashev.jpg), [starboard](https://upload.wikimedia.org/wikipedia/commons/8/8b/AdmiralYumashev1982a.jpg) and [port quarter](https://commons.wikimedia.org/wiki/File:Cruiser_Admiral_Yumashev.jpg) views with the earlier 657 marking. Window count, plate seams, supports, ladders, vents, paint and cover curvature are estimates. The saluting guns remain unplaced.

## Two blind comparisons

Reviewers judged 1440 × 900 patrol stills. Scores out of ten are subjective. [Cold Waters stills](COLD_VISUALS.md) provided contrast and scale references. There was no matched cross-game trial. The parent was f18f2b91, with the new camera enabled for the bridge comparison. The final model is 4d3c0407.

| View | Earlier | Final | Reviewer 1, earlier → first | Reviewer 2, earlier → final |
| --- | --- | --- | ---: | ---: |
| Moving | [Earlier](evidence/yumashev/parent-moving.webp) | [Final](evidence/yumashev/polished-moving.webp) | 7.4 → 8.2 | 7.1 → 7.5 |
| Quarter | [Earlier](evidence/yumashev/parent-quarter.webp) | [Final](evidence/yumashev/polished-quarter.webp) | 7.4 → 8.0 | 7.1 → 7.9 |
| Beam | [Earlier](evidence/yumashev/parent-beam.webp) | [Final](evidence/yumashev/polished-beam.webp) | 7.5 → 8.1 | 7.0 → 7.6 |
| Shtorm forward | [Earlier](evidence/yumashev/parent-shtorm.webp) | [Final](evidence/yumashev/polished-shtorm.webp) | 7.5 → 7.1 | 6.3 → 7.5 |
| Bridge wing | [Earlier](evidence/yumashev/parent-bridge.webp) | [Final](evidence/yumashev/polished-bridge.webp) | — | 6.1 → 7.8 |

The [first bridge](evidence/yumashev/first-bridge.webp) gained a broader overhang and a sloping bulwark. It lost the [forward close-up](evidence/yumashev/first-shtorm.webp) because the caps looked faceted and the wheelhouse front looked bare. The second pass smoothed the caps, restored the dark gasket and rim, added a ladder, vents and panels and rounded the raft cases. The second reviewer also rated the close-up 6.9 → 7.5 against the first iteration. The bridge and iteration pairs had the labels reversed relative to the four ship views.

The dark windows remain uniform and the foredeck is sparse. The upper radar is cropped in Bridge wing. Deck detail reveals facets on the domes. A far contact appears above the horizon in Quarter. Bright sea reflections still compete with the hull.

## Cost and checks

[Raw checks](evidence/yumashev/checks.txt) include the two iterations and the temporary assembly with main. Silhouette overlap compares the close and distant mesh at 2.4 pixels per metre.

| Mesh | Parent | First | Final |
| --- | ---: | ---: | ---: |
| Close triangles | 62,394 | 63,210 | 65,462 |
| Distant triangles | 36,014 | 36,102 | 38,102 |

The final side and overhead overlaps were 0.9830 and 0.9993. All 63 ships passed the fleet check. Both sides retain the covers, digits and projecting wings at both distances. The final Blender rig cleared 289 frames with the existing pivot allowances. The packed version agreed with the GLB to within 0.000003 m across 5,752,834 animated positions. Regeneration matched the packed fleet and cover byte for byte. Rebuilding Kresta I and Kynda also left both files unchanged.

The bridge has one local shadow pass. The independent patrol and the committed replay produced the same 00:09 screenshot. Each one-second sample showed matching depth and visible poses. The new view released the shadow when returning to broadside. Production and offline builds passed, along with all 422 focused checks. The full suite passed 2,231 of 2,232. The existing Moss wording assertion still fails at moss-hold.test.js line 72. An adapted fleet preview against main at 3a5429a2 passed 437 checks. The prior, final and assembled game reproduced the same save journal. The preview used a temporary assembly script. Merge remains with Build.

The [paired CPU check](SINGLE_ARM.md#cpu-cost) used Node 24, two warmups and 20 batches of 720 deck updates per version on one pinned CPU. Median thread time was 61.49 → 58.56 ms while the host was busy. The repeat measured 52.00 ms for each. No repeatable change was evident. These figures exclude drawing the extra triangles and shadows. Chromium used SwiftShader. Native GPU and complete scene timings remain open.

## Inspection viewer

The offline comparison accepts two animated GLBs of this hull. The first button loads the refit and the second loads the earlier model. Both use the same studio lighting and scale. Pause, drag to any angle and switch between them. Look at the [port bridge](evidence/yumashev/studio-port.webp), [number](evidence/yumashev/studio-digits.webp) and [profile](evidence/yumashev/studio-profile.webp). The viewer omits the water, in-game fabric and weather shaders. Its brighter fill reveals the plate joins and how sharply the window pillars meet the roof.

The offline test loaded the HTML into an isolated Chromium page, scrubbed to 3.00 seconds, rotated the view and switched to the older ship and back. The 1440 × 630 central crop at y = 86 returned to identical pixels and the animation resumed. Direct file navigation is restricted in the test environment.

## Reproduce

Use Blender 4.3.2 and the project dependencies. Run the first four commands in both revisions, saving the earlier animated GLB as prior.glb. Run the remaining commands on the refit. The first revision for the parent comparison is f18f2b91. Set CHROME if Chromium is outside /usr/bin/chromium.

```sh
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" kresta2
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kresta2
node tools/wave2/check.mjs "$work/animated" kresta2
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kresta2
node tools/pack-naval.mjs "$work" kresta2
node tools/eastern-parity.mjs "$work" kresta2
node tools/check-naval.mjs
node --test yumashev.test.js shtorm-watch.test.js deck-cover.test.js
node tools/wave2/frigate-inspect.mjs "$work/animated/kresta2.glb" prior.glb "$work/Compare.html" yumashev
npm run offline
MODEL=kresta2 node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/patrol"
MODEL=kresta2 LIVE_BRIDGE=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/live"
```
