# USS Belknap and USS Leahy in 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source 8b770637 builds on [#418](https://github.com/bpuryear/abyss-hunters/pull/418) at dbce892e. Both ships keep their existing 1987 Transit records and dimensions. The other 61 packed models match the parent.

Select Belknap or Leahy in Custom → Coastal drill → Transit. Set encounter 4 under Advanced. Follow Transit in Contacts on High. Pause at 00:03 and press P. Compare Broadside, Quarter and Deck detail. Return via Escape and Home, quit and resume on Economy. Use Photo again to recover the near pose.

[Belknap](evidence/guided-cruisers/belknap.webp) · [Leahy](evidence/guided-cruisers/leahy.webp) · [Mounts and masts](evidence/guided-cruisers/mounts.webp) · [Patrol checks](evidence/guided-cruisers/patrol.txt)

Both comparison plates show the parent on the left and the revision on the right at two angles. The source frames are 1440 × 900 Chromium captures. Closeups use the offline inspection viewer at 3.5 seconds.

## Recognition

**USS Belknap CG-26** · The 166.7 m flagship has a single forward Mk 10, staggered directors ahead of a terraced bridge, and a raised landing platform ending before the Mk 42 gun. Look for the outboard supports and the two ladders down to the quarterdeck. Compare [1 July 1987](https://commons.wikimedia.org/wiki/File:USS_Belknap_%28CG-26%29_underway_on_1_July_1987_%286417545%29.jpg) and the two [17 October](https://commons.wikimedia.org/wiki/File:USS_Belknap_%28CG-26%29_enters_Augusta_Bay%2C_Sicily_%28Italy%29%2C_on_17_October_1987_%286433631%29.jpg) [Augusta Bay](https://commons.wikimedia.org/wiki/File:USS_Belknap_%28CG-26%29_enters_Augusta_Bay%2C_Sicily_%28Italy%29%2C_17_October_1987_%286433632%29.jpg) photographs.

**USS Leahy CG-16** · The 162.5 m double-ended cruiser has a Mk 10 at each end, a separate box launcher ahead of the bridge, open boat waist and a white transfer grid on a low stern. Use the [June 1986 profile](https://commons.wikimedia.org/wiki/File:USS_Leahy_%28CG-16%29_underway_in_the_Pacific_Ocean_on_1_June_1986_%286417014%29.jpg) and the [January 1983](https://commons.wikimedia.org/wiki/File:USS_Leahy_%28CG-16%29_underway_at_sea_on_17_January_1983_%286408652%29.jpg) [quarter views](https://commons.wikimedia.org/wiki/File:USS_Leahy_%28CG-16%29_underway_in_the_Pacific_Ocean%2C_17_January_1983_%286408660%29.jpg). Her [modernization](https://www.navysite.de/cg/cg16.htm) began in July 1987. The model assumes an earlier date.

Both ships carry two Phalanx stations. The [empty guide views on Worden and Fox](https://www.seaforces.org/wpnsys/SURFACE/Mk-10-missile-launcher.htm) informed the Mk 10 heel, underside runners, segmented access panels and cylindrical support. The ships share the existing Mk 42 and Phalanx art where fitted. The ships' presence in this patrol is fictional. Precise antenna heights and orientation, small stores, director housings, boats, paint and fine markings are estimates. No photographs are redistributed.

## Motion and review

Mount order is bow, stern, port, starboard. Each house trains on its vertical axis and each arm or barrel elevates locally. Their twelve-second cycles use different pause lengths. Each US ensign loops at two seconds. High animates the mounts and flies the flag. Economy stows the assemblies and hides the flag. The radars, screws, closed box launcher and canisters are static. These are observation poses. Build owns combat, damage events and merge.

Both internal reviewers chose the new ships in all four blind A/B pairs. The tall radar profiles and distinct deck arrangements carried at patrol distance. The photo comparison exposed a narrow Leahy yard, missing director bracing and a dark gallery beneath Belknap's landing spot. A separate review against Sea Power store imagery and the [Cold Waters study](COLD_VISUALS.md) flagged poor radar contrast, cropped mastheads and merged launcher arms. No external or matched competitor playtests were run.

We opened the gallery, braced the director platforms, widened Leahy's lattice, raised the close camera and changed the view across the arms. Reviewers found the mast tips and twin arms easier to see. Residual weaknesses include deep shadows beneath the flight deck, flat deck paint and foreshortening that hides the channels under the Mk 10.

| Measure | CG-26 | CG-16 |
| --- | ---: | ---: |
| Previous near / reduced triangles | 13,694 / 8,250 | 13,130 / 8,340 |
| Revised near / reduced triangles | 46,368 / 24,308 | 45,054 / 23,734 |
| Side / plan silhouette IoU at 2.4 px/m | .99248 / .99858 | .99059 / 1 |
| Position samples against Blender | 4,264,195 | 4,636,716 |
| CPU milliseconds median / p95 | .217 / .279 | .286 / .324 |

The CPU figures cover 2,160 updates per hull on Node 24.22.3. The source offline build gained 1,323,728 bytes. Both meshes require 32-bit indices. Chromium used SwiftShader. Native GPU and M2 timings remain open.

The first clearance pass assumed a short bearing. The Mk 10 has a fixed column beneath a turntable at 2.296 m. The check now bounds the moving connection at 2.30 m and the sleeve at .61 m. All 289 poses per ship passed, excluding fixed against fixed. All 4,624 sampled contacts survived reduction. Maximum animated position error stayed below .000005 m.

Both parent patrol hashes survived the revision, pause, Photo and Economy reload. The viewer passed 24 camera checks, timeline controls and mobile layout. Both builds and 203 focused tests passed. The branch passed 2,016 of 2,017 tests. The unchanged parent also failed the Moss time estimate assertion.
## Reproduction

Use Blender 4.3.2, Node 24 and Chromium. The patrol driver also accepts BEFORE=1 for a build of dbce892e with its matching models folder.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cruisers.py -- "$work" belknap leahy
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" belknap leahy
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" belknap leahy
node tools/pack-naval.mjs "$work" belknap leahy
node tools/wave2/check.mjs "$work/animated" belknap leahy
node tools/eastern-parity.mjs "$work" belknap leahy
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/belknap.glb" "$work/animated/leahy.glb" "$work/Inspect.html" guided
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in belknap leahy
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
