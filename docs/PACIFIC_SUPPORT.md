# Two ships on passage in 1944

**New patrol → Custom → Coastal drill**. In Advanced, choose encounter 4 and **Cimarron** for USS Mississinewa or **LST-1** for USS LST-340. Follow Transit in Contacts. Pause at three seconds, open Photo and compare Broadside, Quarter and Deck detail. Sable stays under player control. The two existing contacts keep their names, dimensions, roles and save identifiers.

[Oiler](evidence/pacific-support/cimarron.webp) · [Landing ship](evidence/pacific-support/lst.webp) · [Patrol log](evidence/pacific-support/patrol.txt)

The parent is on the left in both comparisons. The top row shows the broadside. The bottom row uses a higher quarter view.

## Reading the photographs

* **Mississinewa, AO-59.** Compare the [starboard bow, NH 97279](https://www.navsource.net/archives/09/19/091905913.jpg) and [port quarter, NH 97280](https://www.navsource.net/archives/09/19/091905902.jpg). Trace the dark panels under 59, the pale sweep aft and the gap under the catwalk. The sides have different paint boundaries. The raised forecastle, low booms, paired gun tubs, bridge wings, hoses and pipe runs distinguish the oiler from the previous tanker. The [NavSource inventory](https://www.navsource.net/archives/09/19/19059.htm) gives an open 5-inch mount, four 3-inch mounts, four twin 40 mm and four twin 20 mm. The inventory does not establish the exact fit on 25 May 1944. Station positions and tackle are estimates. See [aoguns.py](../tools/wave2/aoguns.py) for the type studies.
* **LST-340.** In [80-G-307883 at Tinian](https://commons.wikimedia.org/wiki/File:80-G-307883_USS_LST-340_at_pontoon_pier_on_White_Beach_2.jpg) the small 340 sits immediately ahead of the large one. Both reviewers questioned this. Both sizes remain. The shot also informed the closed doors, rising stripe, high bow tub and low aft bridge. The opposite side, upper deck fittings and armament are interpretations using the [class notes](https://www.navsource.net/archives/10/16/160340.htm). Twin 40 mm mounts cover the ends, with four single 20 mm on each side. Six jeeps, eight trucks and five groups of stores illustrate a possible load. The photograph does not identify a manifest. [Vehicle references](../tools/wave2/lstload.py) include a modern preserved jeep.

![Mississinewa and LST-340 from the two exported rigs](evidence/pacific-support/stations.webp)

Each ship has a 12-second deck cycle with separate train and elevation, individual pauses and a 48-star flag. The movement is ambient. Live combat cues, firing and target choice remain with Build. The doors, ramp, vehicles, booms, screws and tackle stay fixed in the underway models. A future unloading view needs door and ramp clearances and a recessed tank deck. Boom travel needs attached lines that change with the load.

## What changed under review

Two independent reviewers saw four paired gameplay images without version labels. Both picked B, A, A, B for oiler broadside, landing ship broadside, oiler quarter and landing ship quarter. All eight choices favored the rebuilds. This measures preference over the parent, with two reviewers and one sea state. The votes precede the final cargo, bearing and bevel corrections. The [Steam comparison](COLD_VISUALS.md#exterior-comparison-for-the-1944-support-ships) covers lighting and wake readability.

* Repeated trucks blended together. Two now have open beds with strapped crates. Six have ribbed canvas in two tones. A separate blind deck review preferred the mixed load but still saw empty beds. The roof panels faced inward. A new test failed before the winding fix and passes on all 120 crown triangles.
* The LST's first fixed gun ring vanished at reduced detail for 289 of 289 samples. The packer now preserves the leading pedestal. The regression test recovered all 12 rim points. The combined review tool found 13,294 full contacts and zero losses across 23 mounts, two interfaces and 289 poses in the source pack. A second pass with the fleet bearing adjustment also lost zero contacts. These tests check intersections. They cannot rule out excess penetration.
* Two shading errors on the oiler exceeded the existing 0.0005 tolerance. Adjusting the open sight bevel and brake cap brought both models within tolerance. Dark running gear still merges into rough water. Contact shadows under the trucks and separation between the forward tubs remain weak at patrol range.

## Measurements

| Model | Vertices | Full triangles | Reduced | Side / top silhouette overlap | Largest normal error |
| --- | ---: | ---: | ---: | ---: | ---: |
| AO-59 | 134,120 | 73,165 | 48,004 | 99.58% / 99.99% | 0.000489 |
| LST-340 | 140,179 | 76,786 | 29,342 | 98.40% / 100% | 0.000356 |

The previous full draws were 16,868 and 8,236 triangles. Both new meshes require 32-bit indices. The offline game grew from 39,110,874 to 41,319,610 bytes. The silhouettes compare each reduced version to its full mesh at 2.4 pixels per metre. They measure detail retention only.

Blender clearance passed at 289 poses on both ships. Maximum position error over 29,095,942 moving vertex samples was under 0.000005 m. The cloth comparison sampled 385 times per flag. Both 1440 × 900 Chromium patrols covered motion, pause, three Photo views, return, Economy, recovery and distance. Each journal hash matched its own parent. The separate inspection page passed 24 presets, playback, seek and a portrait check. SwiftShader handled the renders. Native GPU cost remains unmeasured.

Source ecc7f42c passed the production and offline builds and all 279 focused tests. The whole suite passed 2,092 of 2,093. The Moss clear East estimate also failed on unmodified parent d93714f6. This branch leaves that forecast unchanged.

[Node CPU comparison](evidence/pacific-support/cpu.txt) against the earlier 8e8090e1 deck animator matched the position and normal buffers on all 31 animated models. Over 2,160 timed updates per implementation, the median elapsed time on the oiler fell from 1.169 to 0.365 ms and on the landing ship from 0.821 to 0.267 ms. This compares the same new geometry on both animation paths. The optimization shipped separately in #431.

## Deck detail and fleet compatibility

[First camera on the left, revised framing on the right](evidence/pacific-support/aim.webp). The LST originally filled Deck detail with water below the ensign and cut off the after gun. The first correction placed the hoist at 0.980 of the distance from screen center to the top edge after Continue on Economy. The revised aim holds it at 0.833. Both ships now frame the aftermost gun and flag together. The patrol check projects the gun joint and upper hoist into the Photo view on High and again after Continue on Economy. The low edge of the test leaves room for the toolbar. The ordinary orbit, cloth anchors and other ships are unchanged.

A temporary combination of main 93f2f50e, the #403 assembly script at 0304746e and this branch at ecc7f42c passed production and offline builds, 295 focused tests and the two patrols. The [patrol log](evidence/pacific-support/patrol.txt) includes both runs. The fleet pack kept additional small bearing components. Its reduced draws were 49,836 and 31,086 triangles. Both ships kept the same pose hashes and journals as this branch. The images differ between builds. This exercise used existing game meshes and did not regenerate the entire fleet from Blender. The published #403 preview still uses its own pinned revisions.

To repeat with those commits and the other references from #403 available locally, start in a disposable checkout of 0304746e with dependencies installed. Save the [temporary changes](evidence/pacific-support/preview.diff.txt) as preview.diff and run the following.

~~~sh
git apply --check preview.diff
git apply preview.diff
run=$(mktemp -d)
node tools/fleet-preview.mjs "$run/combined"
mkdir -p "$run/combined/tools/wave2"
git show ecc7f42c:tools/wave2/cg47-patrol.mjs > "$run/combined/tools/wave2/cg47-patrol.mjs"
(
  cd "$run/combined"
  npm run build
  node --test naval-register.test.js four-eras-reload.test.js cg47.test.js cvn68.test.js flight-watch.test.js soviet-ensign.test.js white-ensign.test.js sight-notes.test.js
  npm run offline
  for ship in lst cimarron
  do
    MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$run/$ship"
  done
)
~~~

## Reproduce the art branch

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/support44.py -- "$work" cimarron lst
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" cimarron lst
node tools/pack-naval.mjs "$work" cimarron lst
node tools/wave2/check.mjs "$work/animated" cimarron lst
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" cimarron lst
node tools/eastern-parity.mjs "$work" cimarron lst
node tools/check-naval.mjs > "$work/lod.json"
git show 8e8090e1:models/deck-batteries.js > "$work/baseline.mjs"
ln -s "$PWD/node_modules" "$work/node_modules"
node tools/wave2/deck-compare.mjs "$work/baseline.mjs" cimarron lst
node tools/wave2/frigate-inspect.mjs "$work/animated/cimarron.glb" "$work/animated/lst.glb" "$work/Inspect.html" auxiliaries
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in cimarron lst
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```

For the additional contact sweep, use the [contact checker](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-contact.py) and [bearing adjustment](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-bearings.mjs) from #403. With that commit fetched, continue in the same shell.

~~~sh
for file in fleet-contact.py fleet-bearings.mjs
do
  git show "0304746e:tools/$file" > "$work/$file"
done
cp models/naval.json "$work"
(
  cd "$work"
  node --input-type=module <<'JS'
import {readFileSync,writeFileSync} from 'node:fs'
import {seatBearings} from './fleet-bearings.mjs'
const {cimarron,lst}=JSON.parse(readFileSync('naval.json'))
writeFileSync('source.json',JSON.stringify({cimarron,lst}))
for(const a of [cimarron,lst])seatBearings(a)
writeFileSync('seated.json',JSON.stringify({cimarron,lst}))
JS
  for pair in source seated
  do
    blender -b --factory-startup -t 2 --python-exit-code 1 -P fleet-contact.py -- "$pair.json" --frames
  done
)
~~~
