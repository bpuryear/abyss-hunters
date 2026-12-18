# USS Pargo and I-36 in the Pacific, 1944

Art for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source `f76d4e74` follows [#426](https://github.com/bpuryear/abyss-hunters/pull/426) at `ef817e77`. These refits replace the existing Gato and Type B1 Transit models. They are separate options in a fictional patrol. Sable remains the player boat.

[Pargo](evidence/pacific-boats/gato.webp) · [I-36](evidence/pacific-boats/b1.webp) · [Twelve close views](evidence/pacific-boats/stations.webp) · [Patrol results](evidence/pacific-boats/patrol.txt)

The comparisons put the parent on the left and the final pass on the right. Camera and patrol time match. The first three rows of close views show Pargo. The next three show I-36. Each uses the 3.5 second pose in the animated GLB viewer.

In New patrol → Custom → Coastal drill, select either Transit vessel. Under Advanced choose encounter 4. Follow Transit on High, pause at three seconds and press P. Compare Broadside, Quarter and Deck detail. Escape returns to the same angle. Home follows Sable. Quit and resume in Economy, then use Photo to restore the close view.

## Evidence and interpretation

**USS Pargo, SS-264.** The [Mare Island series](https://www.navsource.net/archives/08/08264.htm) records the black paint and cut-down fairwater in March. Compare [1410-44](https://www.navsource.net/archives/08/265/0826418.jpg), [after platform 1500-44](https://www.navsource.net/archives/08/265/0826403.jpg), [the stern](https://www.navsource.net/archives/08/265/0826404.jpg) and [the open 4-inch/50](https://www.navsource.net/archives/08/265/0826405.jpg). The model follows that forward mounting over the earlier class listing. Look for the tapered chase, handwheels, paired sights, pedestal and forked deck rest. The yard photographs show empty AA cradles. The two single 20 mm guns, their drums and ring sights, and the lowered 4-inch deck rest represent an inferred patrol fit. The afterdeck stays clear.

**I-36.** The [movement record](https://www.combinedfleet.com/I-36.htm) dates a Type 22 installation to January, a floatplane launch off Majuro to 22 April and catapult removal to March 1945. The study depicts the empty rail after launch. Compare [I-29 during trials](https://commons.wikimedia.org/wiki/File:E7N9EfeVUAMKu0Z.jpg) and [I-30 at Lorient](https://commons.wikimedia.org/wiki/File:I-30.jpg) for the cylindrical hangar, wraparound windows, long rail and single gun aft. The [later view attributed to I-36](https://commons.wikimedia.org/wiki/File:HQnex84WAAAvYRK.jpg) lacks the forward launch equipment. Look for the twin AA barrels, top magazines and offset seats behind the bridge.

The [48-star ensign](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_(1912-1959).svg) has eight aligned columns of six. The [Japanese naval ensign](https://commons.wikimedia.org/wiki/File:Naval_ensign_of_Japan_(1889%E2%80%931945).svg) has an offset disc and sixteen rays. Both are illustrative. The models and textures are original. Paint values, radar brackets, periscope heights, deck gear, exact gun controls and underwater surfaces remain estimates. The photographs stay at their sources.

## Review and changes

Two independent reviewers judged four shuffled pairs of 1440 × 900 game frames. Both chose the refits in all four pairs for realism and recognition. The votes were B for Pargo broadside, A for I-36 broadside, B for I-36 quarter and A for Pargo quarter. The labels were visible, so this tests preference with the version hidden, not unaided class identification.

Both reviewers found Pargo hard to separate from dark waves. The second pass raised contrast along casing edges and mast fittings while retaining black paint. Photo review led to a darker 4-inch barrel and pedestal, the lowered forked rest and a step down to the rounded stern. I-36 gained an opening in the rail at the ladder, lower aerial wires clear of the ensign, clipped vent corners and swept bridge shoulders. The votes apply to the first pass. Fine lines still fade at patrol scale.

## Motion handoff

The Blender frame is Z up with the bow along +Y. The game uses Y up and −Z forward. Each `batteries` entry records the train origin, local trunnion offset and vertex ranges. In the game, the house turns around Y and the barrel pitches around X. The aft mounts reverse pitch sign. Build owns combat and live integration.

| Model | Moving groups | Driver and use |
|---|---|---|
| Pargo | 4-inch forward, single 20 mm on each bridge platform | Three independently timed train and elevation pairs |
| I-36 | 14 cm aft and twin 25 mm behind the bridge | Two train and elevation pairs. Both AA barrels share a cradle |
| Both | Ensign | Two-second `animate` loop with fixed hoist and UVs |

The deck loop lasts twelve seconds. Both loops are ambient. They do not acquire targets or fire. At time zero and twelve the mechanisms rest. Pausing holds the pose. High uses the complete hull inside 650 m, then the reduced hull with active mounts until 900 m. Economy, the far gate and the loss state stow the guns. Reduced detail hides the ensign. Photo restores the detail and patrol pose. The propellers, control surfaces, wires and scopes are fixed. There are no separate wreck meshes, crew, aircraft or submerged variants in this drop.

## Measurements

| Check | Pargo | I-36 |
|---|---:|---:|
| Registered length × beam, m | 95 × 8.3 | 108.7 × 9.3 |
| Parent triangles, full / reduced | 12,432 / 8,638 | 12,212 / 8,774 |
| Revised triangles, full / reduced | 41,114 / 22,780 | 42,010 / 24,186 |
| Side / plan silhouette overlap at 2.4 px/m | .99360 / 1.00000 | .98591 / 1.00000 |
| Deck position samples | 4,755,784 | 4,191,656 |
| Maximum difference vs animated GLB, m | .00000083 | .00000144 |
| Node 24 deck update median / p95, ms over 2,160 samples | .271 / .364 | .274 / .364 |

Both use 32-bit indices. The triangle counts exclude cloth and precede the combined fleet's bearing retention pass. Each Blender sweep cleared 289 sampled poses with intentional bearing and trunnion contact allowed. Each flag matched its GLB over 385 samples. The viewer passed 24 camera checks plus playback, scrubbing and portrait layout. Both patrol journals matched the parent. CPU measurements exclude drawing. Chromium used SwiftShader. Native GPU performance remains open.

The offline game grew by 1,162,889 bytes to 37,026,852. Production and offline builds and all 255 focused tests passed. The source branch passed 2,068 of 2,069 tests. The Moss clear East time estimate also failed on the parent.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/boats43.py -- "$work" gato b1
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" gato b1
node tools/pack-naval.mjs "$work" gato b1
node tools/wave2/check.mjs "$work/animated" gato b1
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" gato b1
node tools/eastern-parity.mjs "$work" gato b1
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/gato.glb" "$work/animated/b1.glb" "$work/Inspect.html" pacific
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in gato b1
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
