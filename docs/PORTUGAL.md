# Four Portuguese ships in Coastal drill

[Fleet integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Research #8](https://github.com/bpuryear/abyss-hunters/issues/8) · [Wave 6 coverage](evidence/portugal150/wave6.csv)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Select one of the Portuguese ships below in 1987, launch and open Contacts. Follow Transit and press P. Switch from Quarter to Deck detail. Keep the angle, advance through a 12-second loop and press Home to return to Sable.

![The four optional crossings and their deck scenes in encounter 5](evidence/portugal150/wide.webp)

## Art direction and references

| Model | Nominal length × beam | What to look for | Visual reference |
| --- | --- | --- | --- |
| João Belo F480 | 102.7 × 11.8 m | A tall mast and straight funnel over a long low stern. A sailor lifts a life ring between the lockers. | [Sister F481](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/pt/navy/image3.jpeg) |
| João Coutinho F475 | 81 × 10.3 m | A raised platform aft with the hull number on the deck. The two flags move at different rates. | [Sister F471](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/pt/navy/image2.jpeg) |
| Cacine P1140 | 44 × 7.7 m | A high wheelhouse over a pale hull with a dark boot stripe. The lookout turns with the binoculars. | [P1140](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/pt/navy/image5.jpg) |
| São Gabriel A5206 | 146 × 18.3 m | Widely separated masts and a low working deck. A deckhand gestures as the load swings over the side. Its shadow moves across the receiving deck. | [A5206](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/pt/navy/image8.jpg) |

The photos come from an [alternate-history archive](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/content/nato/pt/navy/body.md). They are undated. The shapes, paint and dimensions are approximate, especially the oiler's dimensions. Each entry still needs dated sources for its individual 1987 appearance. The archive's fictional station list gives no evidence of Norwegian Sea deployments. Deck choreography, equipment and flag signals are illustrative.

The game and viewer add a searchlight to each ship. The frigate and corvette have separate [articulated fictional AA miniatures](evidence/portugal150/mounts.webp) driven by the existing animation and condition inputs. The Blender chart shows covers at those locations. These are optional crossings. Controls, combat, encounter schedules and save formats stay unchanged.

## Critique and revision

[Paired in-game frames](evidence/portugal150/review.webp) · [Geometry, rebuild, camera and patrol checks](evidence/portugal150/checks.json) · [Cost by model](evidence/portugal150/cost.csv) · [Cutoff sweep](evidence/portugal150/thresholds.csv) · [Hardware probe](evidence/portugal150/native.json)

Two independent AI reviewers saw just the comparison sheet from encounter 4 at 960 × 600. In each row, the two moments at left show A and those at right show B. Both chose A, A, B, B in table order. The second pass was A, B, B, A. Four of eight preferences favoured the second pass. Some models also changed between captures, so this comparison cannot isolate camera effects.

* The nearer angle frames João Belo's sailor through the ring. A shared fitting originally carried a Canadian maple leaf. Replaced it and checked its swept clearance and final view.
* Kept the first, straight-on signal view. The diagonal alternative showed more platform and reduced the apparent size of each flag.
* Moved closer to Cacine's lookout. The binoculars are clear, though the covered hatch still sits behind the figure during part of the turn.
* Both preferred the first angle for São Gabriel because the crate stayed clear of the signaler. Pulled back from 17 to 20.5 m to give it room above the toolbar. The final combination at 1440 × 900 did not receive another blind vote.

## Verification

The four models add 61,176 triangles in detailed views and 27,247 at distance, a 55.5% reduction. The complete deck rigs freeze at distance. Draws fall from four to two per ship. The lowest fixed-hull silhouette overlap was 99.41% side-on and 99.97% from above at 2.4 pixels per metre. The 146 earlier viewer entries and existing packed hulls and anchor records were unchanged.

The 12 moving parts cleared one another and retained contact with the fixed model at 96 keyed poses per ship. Checking for contact does not prove correct articulation or continuous clearance. Across 103 motion samples per ship, maximum sampled export-to-runtime error was below 0.004 mm. The standalone sources rebuilt eight GLBs and four motion files byte for byte. Blender 4.3.2 reopened the common-scale chart and verified 150 models and 733 animated parts.

The offline patrol combines this branch with main at `70767fbe`. All 2,194 tests passed. Each ship passed near, distant and return camera checks and a saved patrol restore. A second build against `d6e5d715` passed all 2,209 tests. Vite still flags a large bundle. The browser used SwiftShader. Native GPU frame times remain unverified.

## Roster coverage

The [proposed register](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv) has 29 Wave 6 rows. Comparing the family column to the art branch's exact model names yields 21 matches. Eight are outstanding. Henry J. Kaiser and Sliva are the remaining support studies. Tarantul, Osa, Nanuchka, Zhuk, Stenka and Turya are the remaining coastal studies. Sliva and Slava are distinct. A family match does not imply that every variant has been built or that the ship has entered scheduled play.

## Reproduction

From a checkout with the npm dependencies installed and Blender 4.3.2 on PATH, use `sh tools/eras/rebuild.sh` to generate the complete fleet before running the checks below.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='belo coutinho cacine gabriel'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/hull-cutoffs.mjs $ships > thresholds.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
WIDE=1 OUT=results/mounts node tools/mount-patrol.mjs belo coutinho
node tools/fleet-mounts.mjs results/library belo coutinho
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
