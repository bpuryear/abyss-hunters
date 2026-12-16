# Northern European ships in the 1987 Coastal drill

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous ships](CANADIAN_FLEET.md) · [Lights and poses](DECK_GLASS.md)

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Pick a ship, click **Transit** in Contacts and press **P**. Compare Quarter with Deck detail. Choose Keep angle, run the clock and reopen Photo to catch another phase. Home returns to Sable. In the viewer use Dusk, cycle Full, Dim and Off, then try Turn on the four escorts.

![Quarter and deck views of Peder Skram, Niels Juel, Wielingen, Hamburg and Zuiderkruis, in that order](evidence/northern126/wide.webp)

[Compact drill](evidence/northern126/compact.webp) · [Five lights and four decorative AA mounts](evidence/northern126/fittings.webp)

The review branch now offers 89 surface ships and 37 submarines across all eras. These five optional crossings add 26 Blender tracks plus nine shared animated fittings. The port activities loop over 12 seconds even under way. They pause at distance. Scheduled traffic, playable vessels, campaign rules and combat remain unchanged.

## Visual references and interpretation

The four naval photos below are undated illustrations from an alternate-history collection. The hull numbers distinguish the subjects from related ships. These models interpret the silhouettes for the game. Individual equipment, colour, deck activities and presence in 1987 are unverified. No reference images are bundled.

* **Peder Skram F352** has a narrow deck and a sloping accommodation ladder with its own wheel and striped barrier. A partially visible ship on a [card scan](https://raw.githubusercontent.com/cmahnke/christianmahnke/main/content/post/ship-quartet/img/group5.jpg) suggested the dark caps and orange boats. Its identity is unconfirmed. This is the weakest reference and the first hull to revisit with a dated broadside.
* **Niels Juel F354** takes the compact angular bridge from [sister F356](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/dk/navy/image1.jpg). Watch the orange tender move outboard and compare the rotating weather instrument with the slower lookout lamp.
* **Wielingen F910** follows the long open bow and compact central block of [F910](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/be/navy/image1.jpeg). A deckhand stands beside the turning cable reel and traversing guide.
* **Hamburg D181** takes its two separate funnels from [sister D182](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/de/navy/image1.jpg). Each signal hoist has a moving sheave. A streamer and spinning cups break up the mast profile.
* **Zuiderkruis A832** follows the widely spaced deckhouses and central gantries in [A832](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/nl/navy/image6.jpg). Six pairs of hoses rise at different times alongside two runners.

## Critique and corrections

Two independent AI reviewers saw [shuffled camera pairs](evidence/northern126/comparison.webp) at two animation times. In the order above, the revised view is right, right, right, left, right. It received nine of ten votes. Wielingen split the vote between a better view of the cable and more context for the deckhand. The final view backs off slightly there and on the two larger ships. A separate viewer pass moved three close-ups past obstructing cables.

Blender sampling caught contact between the cable guide and reel. Extra checks against fixed surfaces found the ladder touching the hull in 21 of 96 samples and contact around the tender in all 96. The revised parts cleared those checks. The Danish bridge lamp also needed a raised shelf. Moving pairs passed 96 sampled poses per ship. Some attachments intentionally touch fixed surfaces. The checks do not cover every fixed surface or the time between samples.

Independent reviewers each matched all five anonymous near profiles to angled distance views [before](evidence/northern126/pairs.png) and [after](evidence/northern126/pairs2.png) trimming. The second answer was 3, 4, 2, 5, 1. Niels Juel and Wielingen remain easy to confuse. Human recognition in motion remains open.

## Geometry and playback

| Ship | Length | Tracks with fittings | Near triangles | Far triangles | Side overlap |
|---|---:|---:|---:|---:|---:|
| Peder Skram | 112.65 m | 6 | 26,738 | 10,430 | 99.41% |
| Niels Juel | 84 m | 6 | 20,528 | 10,248 | 99.46% |
| Wielingen | 106.38 m | 5 | 23,038 | 7,674 | 99.70% |
| Hamburg | 133.7 m | 9 | 27,854 | 12,314 | 99.38% |
| Zuiderkruis | 170.5 m | 9 | 29,096 | 15,022 | 99.52% |

* [Costs](evidence/northern126/cost.csv) include shared fittings. Together these five drop from 127,254 triangles to 55,688 at distance. Each drops from four draws to two. [Whole-component thresholds](evidence/northern126/thresholds.csv) saved another 5,747 far triangles over the first pass. Retaining the default on Juel kept side overlap at 99.46% instead of 99.06% at 1.35 m.
* [Geometry and motion](evidence/northern126/checks.json) measure silhouette intersection over union at 2.4 pixels per metre. Across 103 samples per model the maximum position difference between packed motion and animated GLBs was under 0.002 mm.
* The 58 earlier packed yard entries and 84 earlier placements compared equal to the parent. The offline build grew by 1,119,591 bytes to 28,051,347. The assembled Blender scene reopened with 615 animated parts and no external dependencies.
* All 1,828 tests, production and offline builds passed. The viewer exercised all 126 selections in Chromium with SwiftShader. [Hardware probe](evidence/northern126/native.json) found no native WebGL 2 adapter. Native frame times remain unknown.
* [Game zoom](evidence/northern126/zoom.json) records near, far and return for the same geometry. All five ships ran at 1440 × 900 in scenario 4 and 960 × 600 in scenario 5. Each saved crossing restored the correct ship.
* [Hamburg replay](evidence/northern126/hamburg.json) exercised both visual pose channels on a paused game frame. Turning one left the other still. Releasing both returned the exact automatic pose. The test harness alone supplied the overrides. See the [handoff to Build](DECK_GLASS.md#handoff-to-build).
* Blender 4.3.2 rebuilt the five ships from the extracted source archive. All ten GLBs and five motion records compared byte for byte.

## Reproduce

Use Blender 4.3.2 with project dependencies installed. The final hardware check requires a native WebGL 2 adapter.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="skram juel wielingen hamburg zuiderkruis"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/northern126.json
node tools/fleet-scorecard.mjs /tmp/northern126.json
node tools/profile-pairs.mjs hamburg,juel,wielingen,zuiderkruis,skram skram,wielingen,hamburg,juel,zuiderkruis > /tmp/profiles.pgm
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/zoom.mjs $ships
DECK_TEST=1 OUT=results/poses node tools/zoom.mjs hamburg
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/fittings.mjs results/fittings $ships
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
node tools/fleet-gpu.mjs $ships
```
