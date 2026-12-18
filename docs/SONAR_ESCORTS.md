# HMS Ariadne and Smetlivy in early 1987

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Commit 2968f495 replaces two of the 63 Transit models on [#417](https://github.com/bpuryear/abyss-hunters/pull/417) at 5d506329. The other 61 packed records match.

Select Leander or Kashin in Custom → Coastal drill → Transit. Choose encounter 4 under Advanced. Follow Transit in Contacts on High. Pause at 00:03 and press P. Compare Broadside, Quarter and Deck detail. Return to Sable via Escape and Home, quit and resume in Economy. Reopen Photo to recover the near model.

[Leander comparison](evidence/sonar-escorts/leander.webp) · [Kashin comparison](evidence/sonar-escorts/kashin.webp) · [Mount closeups](evidence/sonar-escorts/mounts.webp) · [Patrol checks](evidence/sonar-escorts/patrol.txt)

Each comparison pairs the parent on the left with the refit on the right. Source frames are 1440 × 900 Chromium captures from patrol. The closeups use the inspection viewer at 3.5 seconds with separate studio lighting.

## The two silhouettes

- **HMS Ariadne, F72** · This 113.4 m wide-beam [gun Leander](https://en.wikipedia.org/wiki/HMS_Ariadne_(F72)) kept the forward twin 4.5-inch Mk 6. Compare [Ariadne](https://en.wikipedia.org/wiki/File:HMS_Ariadne_F72_(Leander-class_frigate).jpg) and [Apollo in 1976](https://commons.wikimedia.org/wiki/File:HMS_Apollo_1976_SMB-2008.jpg) for the stepped bridge, single dark-capped funnel, boat deck and [rectangular Type 965 aerial](https://en.wikipedia.org/wiki/Type_965_radar). The [Mk 6 photographs](https://www.navweaps.com/Weapons/WNBR_45-45_mk5.php) informed the rounded shield, separate sleeves, roof cutout and rear doors. Look for the Sea Cat launcher above the hangar, an exposed 20 mm on each beam, three Limbo tubes and the sonar A-frame aft.
- **Smetlivy, 717** · The 144 m Project 61 has two lattice towers, dissimilar reflectors, paired funnel banks and an open helicopter deck. The [register](https://russianships.info/eng/warships/project_61.htm) lists 717 for 1987 and dates the Project 01090 conversion from February 19. We depict the earlier arrangement. The date the pennant changed is uncertain. [Strogiy](https://upload.wikimedia.org/wikipedia/commons/e/e4/Strogiy.jpg) and a [1970 Mediterranean view](https://upload.wikimedia.org/wikipedia/commons/b/b3/49KashinClassDestroyerMediterraneanJan1970.jpg) informed the masts, exhaust banks and waterline. Compare the [M-1 Volna](https://missilery.info/missile/m1) and [launcher closeup](https://commons.wikimedia.org/wiki/File:SA-N-1_launcher.jpg) with the open rails and fins above each [AK-726](https://www.navweaps.com/Weapons/WNRussian_3-60_ak726.php) twin.
- These are period studies. Neither ship's presence in a particular North Atlantic encounter is established. The 20 mm variant, precise antenna fits, boat and locker placement, landing markings, stern gear and propeller shapes are estimates. All art is original. The photographs are for reference only.

## Critique and revision

Two internal reviewers independently chose the first refits in all four shuffled, unlabeled patrol pairs. They recognized Ariadne's stepped mast and working stern and Smetlivy's open towers and paired funnels. They flagged flat faces, overly bright shadow sides and tubes disappearing into the waves. We compared framing and shadow contrast with [Cold Waters](COLD_VISUALS.md) and [Sea Power store stills](https://store.steampowered.com/app/1286220/). No matched competitor runs or external player studies were available.

The revision deepens baked occlusion, shades the topsides and adds halyards. Ariadne's tubes are lighter and rise earlier. Smetlivy has darker funnel rims, more vent relief, a revised small aerial and inclined numerals. Both reviewers found the revised profiles easier to read. At Quarter the tubes and some radar detail still disappear against water. At Broadside the Kashin stern is close to the edge. The 20 mm can appear to graze the locker in projection. Rigging aliases at small sizes, the shield looks too clean and the sunset could use warmer highlights.

| Measure | Leander | Kashin |
| --- | ---: | ---: |
| Parent near / reduced triangles | 16,446 / 8,374 | 19,284 / 10,312 |
| Refit near / reduced triangles | 39,128 / 20,694 | 47,490 / 24,550 |
| Side / plan silhouette IoU at 2.4 px/m | .98980 / .99703 | .97955 / .99983 |
| Position samples, Blender vs playback | 4,493,661 | 5,242,749 |
| Median / p95 CPU milliseconds | .228 / .419 | .279 / .428 |

Node 24.22.3 measured 2,160 updates per ship. Both now use 32-bit indices. The offline build grew by 1,124,356 bytes. Chromium used SwiftShader. Native GPU and Mac timings remain open.

The first reduction lost 578 of 4,624 contacts at the two 20 mm supports. Preserving smaller moving parts on Leander restored all 4,624. Moving parts cleared 289 poses per ship with allowances at the joints. The test excludes fixed against fixed. Maximum playback position error was under .000003 m. All eight stations follow 12-second ambient loops. Flags use two-second loops. Radar, screws and antisubmarine gear are static. Live tracking and firing belong to Build.

Both original journal hashes survived the High and Economy patrol checks. All six inshore exports reproduced the register byte for byte. The viewer passed 24 camera checks plus play, pause, scrub and phone layout. Production and offline builds passed. All 197 focused tests passed. The branch passed 2,010 of 2,011 tests. Unmodified 5d506329 also failed the Moss time estimate check at moss-hold.test.js line 78.

## Reproduction

Use Blender 4.3.2, Node 24 and Chromium. The patrol driver also accepts BEFORE=1 for a build of 5d506329 with its matching models folder.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/inshore.py -- "$work" leander kashin
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" leander kashin
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" leander kashin
node tools/pack-naval.mjs "$work" leander kashin
node tools/wave2/check.mjs "$work/animated" leander kashin
node tools/eastern-parity.mjs "$work" leander kashin
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/leander.glb" "$work/animated/kashin.glb" "$work/Inspect.html" sonar
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in leander kashin
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
