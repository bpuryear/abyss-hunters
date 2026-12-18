# Kresta I and II in early 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source 3f32491a follows [#419](https://github.com/bpuryear/abyss-hunters/pull/419) at 017ac070. The 63 Transit choices retain their existing dimensions and labels. Only two packed records changed. Both ships are fictional visitors to this patrol.

Choose Custom → Coastal drill → Transit vessel → Kresta I or II. Set encounter 4 under Advanced. Follow Transit on High and pause at 00:03. Use P for Photo and compare Broadside, Quarter and Deck detail. Escape and Home return to the patrol. Quit, resume on Economy and use Photo to check the near pose again.

[Drozd](evidence/kresta/kresta1.webp) · [Yumashev](evidence/kresta/kresta2.webp) · [Mount and bridge details](evidence/kresta/mounts.webp) · [Playback logs](evidence/kresta/patrol.txt)

The paired plates compare the previous ship on the left with the revision on the right. Both angles come from the game at 1440 × 900. The detail sheet shows the GLBs at 3.5 seconds under inspection lighting.

## Identification from photographs

**Vice-Admiral Drozd, Project 1134.** The [February 1986 broadside](https://commons.wikimedia.org/wiki/File:Vitse-admiralDrozd1986b.jpg) and [March view from astern](https://commons.wikimedia.org/wiki/File:Vitse-admiralDrozd1986a.jpg) both show 097. The [ship register](https://russianships.info/eng/warships/project_1134.htm) lists 097 in 1985, then 054 in 1988. Carrying 097 into early 1987 is an inference. Look for two long containers on either side of the bridge, a low radar screen, the dark stack with a separate dish, the two door rings and a low landing spot. The [first refit](KRESTA_WATCH.md) included two animated AK-630s. The [paired gallery revision](DROZD_GALLERY.md) models four enclosed positions and retains the two exposed light mounts provisionally. Both Volna launchers use the existing loaded game miniature. The load is illustrative.

**Admiral Yumashev, Project 1134A.** The [1985 bow view](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1985.jpg) confirms 688 and four circular caps on each cheek. The [register](https://russianships.info/eng/warships/project_1134a.htm) changes the number to 682 in May 1987. The [later port profile](https://commons.wikimedia.org/wiki/File:Admiral_Yumashev.jpg) and [quarter view](https://commons.wikimedia.org/wiki/File:Cruiser_Admiral_Yumashev.jpg) read 657 despite their captions. They informed only class shape and colour. Look for the giant angled screen and counterweight, double-height radome stacks, paired Grom reflectors, four [animated AK-630s](KRESTA_WATCH.md) and overhanging flight deck. The model omits the small 45 mm pair pending better location evidence.

The B-187A installation uses original art based on the visible empty rails and [Shtorm photographs](https://missilery.info/missile/shtorm), including a [related installation aboard Minsk](https://missilery.info/files/m/shtorm/minsk.jpg). The housings, deck covers, antenna angles, small fittings and light AA locations are estimates. No archival photographs are bundled.

## Critique and revision

Two internal readers independently preferred the first refits in all four shuffled pairs against the parent. They could distinguish the classes from the radars, launcher shapes and sterns. The numbers remained visible. This was an unlabelled version comparison with internal reviewers. We used Sea Power store screenshots and the [Cold Waters visual study](COLD_VISUALS.md) as qualitative references. Water highlights, weak trailing foam and backlighting still compete with the hull.

The photo review found that Yumashev’s bridge wing masked the upper tube, the reflectors read as wheels and Drozd’s hangar looked detached. We shortened the wings, rebuilt the dish rims and bracing, widened the yards, detailed the hangar roof and doors, and added fascia and safety netting under the flight deck. Both ships now use the Grisha AK-630 geometry. These smaller fittings are stowed. Each ship animates the fore and aft launchers and port and starboard twin AK-725 mounts in that order. The deck cycle lasts twelve seconds and the Soviet ensign repeats every two. Economy stows the mounts and hides the flag. Radar, screws and cheek tubes are fixed. Build owns targeting, combat, damage and merge.

## Checks and cost

| Measure | Drozd | Yumashev |
| --- | ---: | ---: |
| Parent near / reduced triangles | 18,590 / 11,942 | 18,462 / 11,846 |
| Revised near / reduced triangles | 52,040 / 27,904 | 58,318 / 31,950 |
| Side / plan silhouette overlap at 2.4 px/m | .98772 / .99978 | .98275 / .99926 |
| Position samples against Blender | 4,026,637 | 4,245,988 |
| Deck CPU ms median / p95 | .269 / .306 | .226 / .406 |

Node 24.22.3 sampled 2,160 updates per ship. Maximum displacement error in the animation comparison was under .000003 m. Both meshes require wide indices. The offline source build grew by 1,623,171 bytes. Chromium used SwiftShader. Native GPU and M2 frame costs remain open.

A final inspection caught a vent overlapping the door below each of Yumashev’s twin guns. Both doors now sit between the after vents. The first pass exposed an unpinned point on the halyard and a railing that crossed Drozd’s port mount. We seated the cloth and cut the rail back on each side. The Shtorm hub radius is .303 m in this mesh. The clearance check bounds its connection at .31 m and the bearing at .32 m. All 289 frames passed per ship. This test excludes static against static. A separate reduced-detail pass originally lost 578 of 4,624 joint contacts. Both forward pedestals precede the first animated vertex. Retaining the whole fittings across the bearing added 156 and 152 triangles to the reduced ships and restored all 4,624 contacts.

Both parent journals matched through Photo, pause and Economy reload. The GLB viewer passed 24 camera views, scrubbing, playback and a narrow portrait check. Both source builds and 211 focused tests passed. The branch passed 2,024 of 2,025 tests. The Moss time estimate also fails on the unchanged parent.

## Reproduction

Use Blender 4.3.2, Node 24 and Chromium. The patrol driver also accepts BEFORE=1 for a build of 017ac070 with its matching models folder.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" kresta1 kresta2
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kresta1 kresta2
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kresta1 kresta2
node tools/pack-naval.mjs "$work" kresta1 kresta2
node tools/wave2/check.mjs "$work/animated" kresta1 kresta2
node tools/eastern-parity.mjs "$work" kresta1 kresta2
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/kresta1.glb" "$work/animated/kresta2.glb" "$work/Inspect.html" kresta
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in kresta1 kresta2
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
