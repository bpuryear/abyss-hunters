# Two surfaced submarines from May 1943

Art for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source `2d436a2f` follows [#424](https://github.com/bpuryear/abyss-hunters/pull/424) at `46395cd0`. These refits replace the existing Type VIIC and T class Transit models. They are separate options in a fictional patrol. Sable remains the player boat.

[U-569](evidence/atlantic-boats/viic.webp) · [HMS Tally-Ho](evidence/atlantic-boats/tclass.webp) · [Twelve close views](evidence/atlantic-boats/stations.webp) · [Patrol results](evidence/atlantic-boats/patrol.txt)

The comparisons put the parent on the left and the final pass on the right. Camera and patrol time match. The first three rows of close views show U-569. The next three show Tally-Ho. Each uses the 3.5 second pose in the animated GLB viewer.

In New patrol → Custom → Coastal drill, select either Transit vessel. Under Advanced choose encounter 4. Follow Transit on High, pause at three seconds and press P. Compare Broadside, Quarter and Deck detail. Escape returns to the same angle. Home follows Sable. Quit and resume in Economy, then use Photo to restore the close view.

## What the photographs support

**U-569.** The [22 May 1943 photographs](https://www.uboatarchive.net/U-569A/U-569.htm) show a rounded open bridge, projecting brow and a narrow foredeck. Spray obscures the after platforms. The [survivor report](https://www.uboatarchive.net/U-569A/U-569INT.htm), page 19 and addenda to chapter XIV, records the forward 88 mm gun and two single C/38s. The after platform was described as about 70 cm below the conning tower. The two gun platforms now step down by 0.70 m, replacing a 1.63 m drop on the earlier class model. Look for the ring sights, gun rests, separated rails, steps, lower fairing, starboard anchor and twin rudders. [Service record](https://uboat.net/boats/u569.htm).

**HMS Tally-Ho.** Compare [IWM FL 5713, off Barrow in May 1943](https://commons.wikimedia.org/wiki/File:HMS_Tally_Ho.jpg) with the model from the side. The bow casing steps down about a fifth of the way aft. The 4-inch gun stands on a raised platform with a solid breastwork and an open back. Two short uprights frame the top of the bridge above P317. Compare [Tactician, FL 8704](https://commons.wikimedia.org/wiki/File:HMS_Tactician.jpg) for the breastwork and [Templar, A 22500](https://commons.wikimedia.org/wiki/File:HMS_Templar.jpg) for the forward openings. The platform aft carries an empty pedestal. The two sister ships cannot establish the exact equipment carried on Tally-Ho in May.

The photos remain at their sources. These are original Blender interpretations. Colours, hidden deck fittings, exposed controls, underwater lines, screw shapes and stowed equipment are estimates. Both flags are illustrative. The simplified German naval cross omits political emblems and can be mistaken for another flag at small sizes. The hull and platform shapes are better identifiers.

## Review and changes

Two independent reviewers saw four shuffled pairs of 1440 × 900 game frames. Both preferred the first refits for realism in all four pairs. They chose A for the VIIC broadside, B for the T class broadside, A for the T class quarter and B for the VIIC quarter. Both saw a loss of contrast in the T class quarter view. One found its heading easier to read on the older model.

The second pass brightened the T class bridge rim, casing edges and mast heads, softened the lettering, rounded the stem and added paired flood ports. Photo review also led to swept bronze blades, tapered hubs, brackets beneath the German steps, different AA camera angles and raised seams on the British breastwork. The blind picks apply to the first pass. Dark waves still hide parts of the casing and the foam repeats visibly.

## Motion handoff

The Blender frame is Z up with the bow along +Y. The game uses Y up and −Z forward. Each `batteries` entry records the train origin, local trunnion offset and vertex ranges. In the game, the house turns around Y and the barrel pitches around X. The aft mounts reverse pitch sign. Build owns combat and live integration.

| Model | Moving groups | Driver and use |
|---|---|---|
| Type VIIC | 8.8 cm forward, upper and lower 20 mm aft | Three independent train and elevation pairs on the twelve-second `animateDeck` loop |
| T class | 4-inch gun and breastwork forward | Breastwork follows train. The gun elevates inside it on its own schedule |
| Both | Ensign | Two-second `animate` loop with fixed hoist and UVs |

The loops are ambient. They do not acquire targets or fire. At time zero and twelve the mechanisms rest. Pausing holds the pose. High uses the complete hull inside 650 m, then the reduced hull with active mounts until 900 m. Economy, the far gate and the loss state stow the guns. Reduced detail hides the ensign. Photo restores the detail and patrol pose. The propellers, control surfaces, wires and scopes are fixed. There are no separate wreck meshes, crew, aircraft or submerged variants in this drop.

## Measurements

| Check | U-569 | Tally-Ho |
|---|---:|---:|
| Registered length × beam, m | 67.1 × 6.2 | 84 × 7.8 |
| Parent triangles, full / reduced | 15,554 / 11,946 | 14,466 / 10,940 |
| Revised triangles, full / reduced | 29,936 / 19,038 | 33,137 / 19,007 |
| Side / plan silhouette overlap at 2.4 px/m | .99040 / 1.00000 | .98952 / 1.00000 |
| Deck position samples | 2,778,157 | 2,621,808 |
| Maximum difference vs animated GLB, m | .00000075 | .00000095 |
| Node 24 deck update median / p95, ms over 2,160 samples | .165 / .242 | .160 / .184 |

Both use 16-bit indices. The triangle counts exclude cloth and precede the combined fleet's bearing retention pass. Each Blender sweep cleared 289 sampled poses with intentional bearing and trunnion contact allowed. Each flag matched its GLB over 385 samples. The viewer passed 24 camera checks plus playback, scrubbing and portrait layout. Both patrol journals matched the parent. CPU measurements exclude drawing. Chromium used SwiftShader. Native GPU performance remains open.

The offline game grew by 651,810 bytes to 35,863,963. Production and offline builds and all 245 focused tests passed. The source branch passed 2,058 of 2,059 tests. The Moss clear East time estimate also failed on the parent.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/boats43.py -- "$work" viic tclass
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" viic tclass
node tools/pack-naval.mjs "$work" viic tclass
node tools/wave2/check.mjs "$work/animated" viic tclass
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" viic tclass
node tools/eastern-parity.mjs "$work" viic tclass
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/viic.glb" "$work/animated/tclass.glb" "$work/Inspect.html" boats
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in viic tclass
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
