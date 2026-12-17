# Six coastal crossings · Norwegian Sea, 1987

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Choose one of the six in 1987 and try encounters 4 and 5. Open Contacts, follow Transit, press P and try Quarter, then Deck detail. Select Keep angle and advance six seconds. Press Home to return to Sable.

| Family | Model length | What to look for |
| --- | ---: | --- |
| Tarantul | 56.1 m | A sailor shades his eyes below a striped windsock. The gap between the two dark stacks stays visible from the side. |
| Osa | 38.6 m | A deckhand works the amber crank on a reel. Watch the hands against the wheel. |
| Nanuchka | 59.3 m | Two sailors steady a crate. Its contact shadow softens as it lifts away from the deck. |
| Zhuk | 23.8 m | Three wipers sweep together above a watchkeeper with a mug. |
| Stenka | 39.7 m | A signaler guides a rising skiff under a long pale cabin roofline. |
| Turya | 39.8 m | A sailor lifts a pennant against open water. Check the short cabin and raked mast in profile. |

All six carry moving searchlights. Nanuchka also uses the game's existing animated miniature in the [condition view](evidence/coast158/mount.webp). The offline Blender chart uses simplified covers. The foil on Turya is visual. The default schedule, physics, combat, controls and save format are unchanged.

[Quarter and detail captures from encounter 5](evidence/coast158/wide.webp) · [Fleet costs](evidence/coast158/cost.csv) · [Wave 6 coverage](evidence/coast158/wave6.csv)

The branch has 158 optional crossings, 131 in 1987. Each of the 29 Wave 6 family names in the [proposed register](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv) matches at least one art entry. Variant coverage, deployment history and main branch integration remain separate checks.

## Reference limits

These are unnumbered interpretations. The alternate-history Fury archive supplied undated visual comparisons for [Tarantul](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/fac/image2.jpeg), [Osa](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/fac/image1.jpg), [Nanuchka](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/fac/image3.jpg) and [Stenka](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/asw/image4.jpg). No images are redistributed. Zhuk and Turya still need photographic checks. Scale, paint, 1987 fittings and the choice of setting are provisional for all six.

## Review

Two independent AI reviewers compared unlabeled pairs of [compact deck captures](evidence/coast158/review.jpg) from encounter 4. In table order the votes were A A A B A A and A B A B A A. The second takes were B A A B B A. Tarantul kept the first angle with more room at the feet. Osa splits the difference between wheel size and hand visibility. Nanuchka pulled back to include both sailors. Zhuk centers the mug and wipers. Stenka keeps the signaling arm clear. Turya puts the flag against water.

The first distant views made Stenka and Turya hard to tell apart. Stenka gained a raised canopy and a longer, lighter cabin. Turya lost 4.62 m of cabin and gained a dark swept stern and angled mast. The fixed above-water silhouettes, normalized by length, overlapped 82.1% → 73.6% at 96 px and 80.2% → 73.7% at 192 px. The [initial](evidence/coast158/original.csv) and [revised](evidence/coast158/after.csv) masks also reflect distant geometry changes. Osa and Zhuk are now closest at 79.9% at 192 px. Tarantul and Nanuchka gained contrasting funnels but still overlap by 76.1% at this resolution.

![Shuffled encounter 5 broadsides and quarters](evidence/coast158/match.webp)

Number the upper six 1–6 and the lower six A–F, reading across. Both independent AI reviewers matched all six correctly (3, 5, 4, 6, 2, 1). Paint and size were visible. This checks consistency across views. Human recognition at speed or in poor light remains untested. To repeat, crop beam and quarter captures to 990 × 450 at (225, 198) from 1440 × 900, resize to 537 × 244 and shuffle each set separately.

## Verification

- [Build and patrol checks](evidence/coast158/checks.json) against main a31a7b79. All 2,243 tests passed. Production build passed with a large bundle warning. All six survived near, far, return and save restoration.
- Rebuilt both GLBs and motion data for each ship byte for byte. Checked 96 keyed poses for each of 20 moving assemblies and compared 103 samples per hull. The reopened Blender scene has 158 vessels and 771 animated pieces.
- The six total 76,960 triangles near and 34,848 distant, a 54.7% reduction. Draw counts fall from four to two per vessel. Minimum fixed geometry overlap with its own near model was 99.25% side and 99.86% overhead. [Cutoff sweep](evidence/coast158/thresholds.csv) · [Crate shadow](evidence/coast158/shadow.json).
- Chromium rendered the patrols in software. The [hardware probe](evidence/coast158/native.json) found no native WebGL 2 adapter. GPU frame times remain open.

## Reproduce

Use the repository npm dependencies, Blender 4.3.2 and Chromium. Start with `sh tools/eras/rebuild.sh` for a fresh model directory.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='tarantul osa nanuchka zhuk stenka turya'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/hull-cutoffs.mjs $ships > thresholds.csv
node tools/coastal-profiles.mjs > after.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
WIDE=1 CONDITION=1 OUT=results/mount node tools/mount-patrol.mjs nanuchka
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/shadows.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
