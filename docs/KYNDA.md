# Project 58 · Groznyy 179

Choose **New patrol → Custom → Coastal drill**. Set Transit to Kynda and encounter 4 in Advanced. Follow Transit through Contacts and pause after three seconds. In Photo compare the beam, quarter and Deck detail views. Return to the patrol, save and Continue on Economy. Reopen Deck detail. The forward launcher should recover the same angle and clear the controls.

![The revised model on passage and in Deck detail](evidence/kynda/patrol.webp)

[Original above, refit below](evidence/kynda/compare.webp) · [Inspection views](evidence/kynda/inspection.webp) · [Raw measurements and patrols](evidence/kynda/results.txt)

## Photographic basis

The 1987 Kynda crossing now uses a mid-eighties portrait of Groznyy. The [Project 58 register and profile](https://russianships.info/eng/warships/project_58.htm) list 179 in 1984 and 145 in 1988. We retained the well-photographed 179. An exact date for the change of number remains uncertain. Encounters still use the class label and the existing sandbox traffic rules.

- [Overhead, 1985](https://commons.wikimedia.org/wiki/File:Groznyy1985a.jpg) shows the grouped panels on both banks of four canisters, two unequal funnels, triple torpedo tubes, boats and position of the number.
- [Port side, 1985](https://commons.wikimedia.org/wiki/File:Groznyy1985b.jpg) and [Mediterranean broadside](https://commons.wikimedia.org/wiki/File:Soviet_cruiser_Groznyy_in_the_Med_c1985.jpg) establish the lowered afterdeck, stepped twin turrets, two tapered towers and dark upper works. The [1986 view](https://commons.wikimedia.org/wiki/File:Groznyy1986.jpg) provides another angle on the gun decks.
- [The earlier 121 appearance](https://commons.wikimedia.org/wiki/File:Cruiser_Kynda.jpg) informs the rounded canister doors. [Admiral Golovko overhead in 1990](https://commons.wikimedia.org/wiki/File:Kynda_1990_DN-ST-91-00400mod.jpg) gives class context for the bow platform, twin rocket fans, oxide deck and clear stern. We inferred edge fittings, colour, exact mount positions, hidden plating and submerged details.

Two quadruple launchers, a twin Volna, two twin AK-726s and four AK-630s each have separate rotation and elevation. The aft lattice scanner rotates and the Soviet ensign flies from the stern. The 12-second animation is illustrative. The other radar head, rocket fans, torpedo tubes, launches and propellers remain fixed. Build owns targeting, firing and damage events.

## Review

Two readers reviewed the original and first refit in unlabeled pairs. Both chose the upper right at the beam and lower left at the quarter. They cited the two opposed launcher banks and stepped stern against the bright horizon. This was an internal comparison. The Cold Waters study informed the review criteria.

Both found the pale panel pattern too regular and the two towers too similar. We added slender rails, lowered the covers, darkened their paint and raised the after signal pole. We also reduced the height of the number by 23%, gave both sides consistent stroke joins and increased the reach of baked contact shading. Each draw now checks 112 painted triangles per side against the plating. The fifteen inspection angles include close views of the torpedo rack, both banks and each AA gallery.

![First pass above and revised banks and mastheads below](evidence/kynda/change.webp)

A returning reviewer found no visual blockers. Contact shading beneath the launchers and lockers remains light in the patrol renderer. Bright wave crests also compete with the bow wake in the quarter view. Sea rendering is unchanged.

## Cost and failure cases

The gameplay dimensions stay at 142.7 m by 15.8 m. The exterior including fittings spans 143.06 m by 18.92 m. Both draw ranges share 122,407 vertices and require 32-bit indices.

| Measurement | Original | Revised |
| --- | ---: | ---: |
| Close triangles | 13,662 | 68,390 |
| Reduced triangles | 9,426 | 34,606 |
| Offline bytes | 45,869,520 | 46,983,018 |

An early cutoff on every moving part lost 1,445 of 5,491 sampled interfaces, including the AA pivots. The final reduction omits small fittings on the two big launcher banks and retains the smaller stations intact. The revised mesh preserves 98.05% of the side silhouette and 100% overhead at 2.4 pixels per metre. All 5,491 contacts survived both directly and after the fleet preview's bearing pass. Blender checked 289 poses. Across 13,346,887 animated vertex samples the maximum position error against the GLB was under 0.000003 m.

In a 2,160-update Node run on a shared CPU, median deck update time was 0.296 ms and the 95th percentile was 0.611 ms. Chromium used SwiftShader. Hardware frame time remains unmeasured. The added detail increases rendering cost in both draws.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the control run this revision’s patrol script with BEFORE=1 on parent 476eab21 and its matching register.

~~~sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" kynda
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kynda
node tools/pack-naval.mjs "$work" kynda
node tools/wave2/check.mjs "$work/animated" kynda
node tools/eastern-parity.mjs "$work" kynda
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kynda
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/kynda.glb" "$work/animated/kynda.glb" "$work/Inspect.html" kynda
node --test carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
MODEL=kynda node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/patrol"
npm test
~~~

For the contact test fetch [the fleet review branch](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-contact.py), then continue in the same shell.

~~~sh
git show 0304746e:tools/fleet-contact.py > "$work/contact.py"
node --input-type=module -e 'import hulls from "./models/naval.json" with {type:"json"}
console.log(JSON.stringify({kynda:hulls.kynda}))' > "$work/kynda.json"
blender -b --factory-startup -t 2 --python-exit-code 1 -P "$work/contact.py" -- "$work/kynda.json" --frames
~~~

## Playback and integration

Revision 97a82278 passed production and offline builds and 306 focused tests. The full suite passed 2,119 of 2,120 tests. The Moss clear East forecast failed on unchanged parent 476eab21 as well. Rebuilding Kirov, Kresta I, Kresta II and Kynda from Blender reproduced the complete packed register byte for byte.

A disposable copy of the [#403 builder](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-preview.mjs) used main 6bb36f5c and wave 97a82278. It accepted the updated carriers, support ships, Kirov and Kynda, preserving the northern screws and escort scanners. Production, offline and all 325 focused tests passed. The two Coastal drill runs reproduced the parent journal through Continue, and both restored the forward bank in Deck detail. Main and the published preview remain unchanged.
