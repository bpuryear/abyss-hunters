# HMCS Snowberry and Type 1936A in 1943

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source `7bc70207` follows [#423](https://github.com/bpuryear/abyss-hunters/pull/423) at `ba03272d`. The two refits occupy existing slots in the 63-vessel Transit list. Their meeting in the game is fictional.

In Custom → Coastal drill, choose Flower corvette or Type 1936A as Transit vessel and set Advanced → encounter 4. Follow Transit on High. Pause at three seconds and press P. Compare Broadside, Quarter and Deck detail. Press Escape and Home to return to Sable. Quit, switch to Economy and resume.

[Flower comparison](evidence/convoy-1943/flower.webp) · [Type 1936A comparison](evidence/convoy-1943/z36.webp) · [Twelve close views](evidence/convoy-1943/stations.webp) · [Patrol logs](evidence/convoy-1943/patrol.txt)

The parent is on the left and the revision on the right. Both use the same time and camera. An early capture followed a second destroyer in the distance. The driver now selects the nearest matching contact and both comparisons were rerun. The first three rows of close views show the corvette and the last three the destroyer, each at 3.5 seconds.

## How to identify them

**Flower.** Compare [HMCS Snowberry, IWM FL 5516](https://commons.wikimedia.org/wiki/File:HMCS_Snowberry_(K166)_IWM_FL_5516.jpg) and the [Charleston photographs](https://www.forposterityssake.ca/Navy/HMCS_SNOWBERRY_K166.htm). The [bow](https://www.forposterityssake.ca/JPGs/PHOTO-DIR/CTB-PHOTOS-55000/CTB058451.jpg) shows a long forecastle, high single gun and a conspicuous K166. Look for the Type 271 lantern to port, separate signal hoist and irregular raft stowage. At the [stern](https://www.forposterityssake.ca/JPGs/PHOTO-DIR/CTB-PHOTOS-55000/CTB058450.jpg) look below the two charge racks for the smaller K166. Compare the [Oerlikon](https://www.navweaps.com/Weapons/WNUS_2cm-70_mk234_British_mk2A_pic.jpg) and [two-pounder](https://www.navweaps.com/Weapons/WNBR_2pounder_m8.php). The bridge wings have singles with split shields and drums. The aft tub carries a single pom-pom with an exposed receiver.

**Type 1936A.** The register uses `z36` for the class. [Z36 itself](https://en.wikipedia.org/wiki/German_destroyer_Z36) was a Type 1936B commissioned in 1944. This study follows [Z25 after conversion](https://www.german-navy.de/kriegsmarine/ships/destroyer/zerstorer1936a/z25/index.html). Compare the early single bow mount in [ONI 204](https://commons.wikimedia.org/wiki/File:Narvik-class_destroyer.jpg) with the [twin installation](https://www.navweaps.com/Weapons/WNGER_59-48_skc36.php), [Z39 bow view](https://www.navweaps.com/Weapons/WNGER_59-48_skc36_Z39_bow_pic.jpg) and [Z29 in 1945](https://commons.wikimedia.org/wiki/File:Z_29-ZerstoererTyp36A-USN_Photo_from_1945.jpg). The model has a broad twin 15 cm house forward, three smaller single shields aft, two quadruple tube banks and stern mine rails. The [twin 37 mm reference](https://www.navweaps.com/Weapons/WNGER_37mm-83_skc30_D30_pic.jpg) informed the paired slender barrels, seats and open frame. The stabilising mechanism is shown level.

These are original interpretations. Sister ships and later photographs help with shapes. Paint colours, hidden lines, radar, lamps and the exact light AA fit on any particular date remain estimates. The German flag uses a simplified naval cross without political emblems. The photographs remain at their sources.

## Critique and revision

Two independent reviewers favoured the first refits for atmosphere in all four shuffled 1440 × 900 comparisons. In Flower broadside, destroyer broadside, Flower quarter and destroyer quarter order the new models were B, A, A, B. One reviewer found the older destroyer easier to read in both views. The final pass lightened its upperworks, strengthened halyards and added bridge openings, conduits, chain links, stoppers, a reel and bracing on the AA mounts. Photo review moved the corvette's ensign aft and the lantern to port, broke up the repeated rafts, muted bright caps, clarified the bridge windows and added the stern number. The blind votes apply to the first pass. Thin lines can still shimmer and distant contacts stand out too brightly in repeating seas.

## Motion and cost

Ten gun mounts and three shuttered, unlit searchlights train and elevate during a twelve-second loop. Both flags move. The destroyer's small 20 mm guns, tubes, throwers and both ships' screws remain fixed. The motion illustrates the stations during transit. It does not change combat, detection or navigation.

| Check | Snowberry | Type 1936A |
|---|---:|---:|
| Length × beam, m | 62.5 × 10.1 | 127 × 12 |
| Previous triangles, full / reduced | 9,437 / 6,924 | 15,142 / 6,560 |
| Revised triangles, full / reduced | 44,608 / 22,918 | 52,859 / 29,277 |
| Full vs reduced side / plan overlap at 2.4 px/m | .98029 / .99745 | .99172 / .99921 |
| Moving stations | 6 | 7 |
| Deck position samples | 6,585,732 | 9,284,703 |
| Maximum position difference vs animated GLB, metres | .00000114 | .00000263 |
| Node 24 deck update median / p95, ms over 2,160 updates | .458 / .677 | .631 / .834 |

Each Blender overlap sweep passed 289 samples. An early check flagged the gathered sleeves where the barrels enter the destroyer's sloped shields. The mesh now has shorter segments there. Larger contacts are allowed only within bounds at the front of each shield. The sweep checks sampled poses, with intentional bearing and sleeve contact allowed. Both models require 32-bit indices. The offline build grew by 1,500,588 bytes to 35,212,153. The CPU figures exclude drawing. Browser checks used SwiftShader. Native GPU measurements remain open.

The viewer passed 24 camera checks, playback, scrubbing and portrait layout. Both patrols passed High, pause, Photo, return and Economy resume. The journal hashes matched the parent. The production build and all 235 focused tests passed. The source branch passed 2,048 of 2,049 tests. The same Moss clear East time estimate failed on its parent.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/eras/oceanescorts.py -- "$work" flower z36
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" flower z36
node tools/pack-naval.mjs "$work" flower z36
node tools/wave2/check.mjs "$work/animated" flower z36
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" flower z36
node tools/eastern-parity.mjs "$work" flower z36
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/flower.glb" "$work/animated/z36.glb" "$work/Inspect.html" convoy
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in flower z36
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
