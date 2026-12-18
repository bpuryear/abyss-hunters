# Two Soviet escorts in 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Commit 6148df8e replaces two of the 63 Transit choices on [#415](https://github.com/bpuryear/abyss-hunters/pull/415) at 934c76a5. The other 61 packed records match.

Select Grisha III or Petya in Custom → Coastal drill → Transit. Choose encounter 4 under Advanced. Follow Transit from Contacts. Pause on High at 00:03. Open Photo with P and compare Broadside, Quarter and Deck detail. Return to Sable via Escape and Home, quit, switch to Economy and resume the journal. Reopen Photo to recover the near model.

[Grisha comparison](evidence/coastal-pair/grisha.webp) · [Petya comparison](evidence/coastal-pair/petya.webp) · [Mount close-ups](evidence/coastal-pair/mounts.webp) · [Patrol and reload checks](evidence/coastal-pair/patrol.txt)

Each patrol plate pairs the parent at left with the final model at right. The originals are Chromium captures at 1440 × 900. The studio plate uses the 3.5 second pose. Its light and shadows differ from the game.

## Evidence and interpretation

| Hull | Recognition check | Moving parts in register order |
| --- | --- | --- |
| MPK-143 · 347 · Project 1124, late · 71.2 × 10.15 m | Tall forecastle, open reflector under a raked mast, twin bow rocket banks, tubes outboard, gear on a short stern | Osa-M twin arm forward, AK-725 twin 57 mm aft and AK-630 on the raised platform |
| SKR-87 · 421 · Project 159A · 81.8 × 9.2 m | Low continuous deck line, open lattice, black funnel, thin after mast, tube groups between opposite gun positions | Twin AK-726 76.2 mm shields at bow and stern with separate train and elevation curves |

- [Project 1124 register](https://russianships.info/eng/warships/project_1124.htm) lists MPK-143 as build 15 and 347 in May 1987. The [late arrangement](https://russianships.info/pics/1124_30.gif) guided the deck levels and weapons. A [1986 Grisha I](https://commons.wikimedia.org/wiki/File:Corvette_Grisha_I.jpg) informed shared details only.
- [Project 159 register](https://russianships.info/eng/warships/project_159.htm) places SKR-87 at 421 in 1987. The [159A profile](https://russianships.info/pics/159a.gif) and [two views](https://commons.wikimedia.org/wiki/File:SKRpr159A%28DN-ST-84-01625%29.jpg) of [pennant 928](https://commons.wikimedia.org/wiki/File:SKRpr159A%28DN-ST-84-01630%29.jpg) informed the lattice and stations. Petya has exposed rocket tubes where 928 shows covers.
- [Grozny detail](https://www.navweaps.com/Weapons/WNRussian_3-60_ak726_Grozny_pic.jpg) and [other AK-726 views](https://www.navweaps.com/Weapons/WNRussian_3-60_ak726.php) informed the rolled shoulder, steps, side doors and central opening. [Osa-M](https://missilery.info/missile/osa-m) and its [deck](https://missilery.info/files/m/osa_m/04.jpg), [arm](https://missilery.info/files/m/osa_m/05.jpg) and [cover](https://missilery.info/files/m/osa_m/06.jpg) views informed the split covers and cream rounds. Grisha shares the AK-725 and AK-630 builders with [#408](https://github.com/bpuryear/abyss-hunters/pull/408).
- Both records call for three propellers. Their shapes and positions are estimates. Both ships fly an original drawing of the [1964 Soviet naval ensign](https://ru.wikipedia.org/wiki/Военно-морской_флаг_СССР) on a two-second cloth loop. The named pennants are period examples. Exact fits, deployment in this theatre, director details, flag positions, stores and boat layouts remain uncertain. No reference images ship with the assets.

## Review and cost

Two internal reviewers saw four shuffled A/B pairs without version labels. Both preferred the first refits on both ships in both angles. They recognized the paired guns on Petya and stepped deck on Grisha. The previous covered positions read as repeated domes. The reviewers flagged flat decks and barrels merging with waves. The second pass added ladders and deck gear. The last pass sampled occlusion across the main deck, lightened Petya’s tubes against dark water, smoothed its shields and tightened the studio view on Grisha’s lattice.

On recheck the reviewers could resolve the curved shields and radar. Petya’s barrels still fade into waves at Quarter. Bright bollard caps and soft stern foam reduce the sense of scale. Grisha’s rigging breaks into dots, with visible facets on the after gun. Both ships retain bright cyan shadow sides. A comparison against Sea Power store stills suggested lowering the quarter camera to clear the horizon. The [Cold Waters study](COLD_VISUALS.md) informed framing. No external testers or matched competitor gameplay were involved.

| Measure | Grisha III | Petya II |
| --- | ---: | ---: |
| Parent near / reduced triangles | 12,742 / 8,006 | 12,710 / 6,614 |
| Refit near / reduced triangles | 29,150 / 13,918 | 28,098 / 14,878 |
| Side / plan silhouette IoU at 2.4 px/m | .98759 / 1 | .98804 / 1 |
| Position samples, Blender vs playback | 2,156,518 | 2,456,789 |
| Median / p95 CPU milliseconds | .119 / .162 | .166 / .214 |

Node 24.22.3 sampled 2,160 updates per ship. Chromium used SwiftShader. No native graphics device was exposed. Native and Mac timings remain open. The pair adds 593,831 bytes to the offline game. Each hull uses one draw plus one for nearby cloth. The reducer preserves bearing seats and removes small fittings at distance. The extra geometry and saturated backlighting remain costs to address.

All 289 poses cleared the moving geometry check with measured allowances at the joints. Fixed fittings were outside this check. All 2,890 sampled intersections between moving parts and their supports persisted after reduction. Maximum position delta stayed under .000002 m. The five 12-second loops are ambient. Guns do not respond to combat in this drop. Radar, screws and rocket banks are static. Build owns the combat hooks and merge.

Both original journal hashes survived High, pause, Economy reload and Photo. All six inshore models reproduced the packed register byte for byte. The offline viewer passed 20 close and wide camera presets, play, pause, scrubbing and a phone layout check. Production and offline builds passed. All 189 focused tests passed. The branch passed 2,002 of 2,003 tests. Unmodified 934c76a5 also failed the Moss wording check at moss-hold.test.js line 78.

## Reproduction

Use Blender 4.3.2, Node 24 and Chromium. The patrol driver also accepts BEFORE=1 for a build of 934c76a5 with its matching models folder.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/inshore.py -- "$work" grisha petya
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" grisha petya
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" grisha petya
node tools/pack-naval.mjs "$work" grisha petya
node tools/wave2/check.mjs "$work/animated" grisha petya
node tools/eastern-parity.mjs "$work" grisha petya
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/grisha.glb" "$work/animated/petya.glb" "$work/Inspect.html" coastal
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in grisha petya
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
