# Campaign chase · Two distinct rounds

From **New campaign**, choose **Intercept Kelda**. Open **Stations → Contacts**, use Sonar and wait for the Kelda report. Select Kelda, open Sable’s **Weapons** panel and prepare a single torpedo or VLS round. Launch when ready. Use **W** to follow, **V** for the chart and **Home** for Sable. Each shot below starts from the same encounter in a separate patrol.

![The previous shared exterior at left and revised models at right. Top row shows the torpedo at 18 seconds, bottom row the VLS round at 12 seconds.](evidence/chase-rounds/compare.webp)

[Watch both chase launches](evidence/chase-rounds/patrol.webp) · Two 1× gameplay clips on fe73ff0c with the art patch from a 1152 × 720 controlled-clock replay. The preview runs at 10 frames per second.

The previous model changed its painted band for the vertical launch. At chase distance the two shapes looked alike. Instead of adding more paint to that mesh, this pass gives each round an independent Blender silhouette and moving parts. The older departure film keeps its original art. Combat outcomes, trajectories, camera and particle effects remain with Build.

## Motion and historical cues

![In-game crops at one second, water exit and two seconds. The wings begin opening as the round climbs.](evidence/chase-rounds/launch.webp)

**Torpedo** · The rounded black nose and green casing draw on the [1982 maintenance photograph](https://commons.wikimedia.org/wiki/File:Mk_48_torpedo_maintenance_1982.JPEG). The exposed bronze rotor, ochre bands and number 27 are artistic choices. The rotor follows a two-second loop. The casing catches the same underwater light field as the hull.

**Vertical launch** · A [1983 New Jersey photograph](https://commons.wikimedia.org/wiki/File:330-CFD-DN-SC-83-08075_(23867595269).jpg) shows a bright test finish and an inclined launch. A [1991 Wisconsin photograph](https://commons.wikimedia.org/wiki/File:DN-ST-91-10115_(20416283201).jpg) shows a darker body against the flare. The [Bunker Hill launch](https://commons.wikimedia.org/wiki/File:USS_Bunker_Hill_launches_the_first_tomahawk_missile_to_be_fired_in_Iraq.jpg) shows an almost vertical climb in 2003. The pale casing, clipped wings, oxide stripes, number 74 and opening sequence are fictional. These photos cannot establish a 1984 Trafalgar installation.

Both models face local −Z in the game and +Y in Blender. They occupy the same 7.07 scene units along the existing camera axis and meet the wake at the original tail position. The motion uses elapsed event time. The VLS wings start stowed and open over one second beginning 0.15 seconds after the game's breach cue. The Blender clip begins at the start of that movement.

![Studio lighting on the two Blender models](evidence/chase-rounds/studio.webp)

## Independent art review

Two AI reviewers saw shuffled desktop pairs at the same clock and phase, the [Cold Waters study](COLD_VISUALS.md) and reference photographs. Both chose the new silhouette in every pair. Scores describe internal visual preferences. There was no external player test.

| Shot | Earlier scores | First revision |
|---|---|---|
| Torpedo launch, 1440 × 900 | 6, 6 | 8, 8 |
| Torpedo mid-run | 5, 5 | 8, 8 |
| VLS underwater, 1920 × 1080 | 5, 5 | 8, 8 |
| VLS airborne | 4, 5 | 8, 8 |

The first rotor was too bright and large. The revision reduces its span by about a tenth and softens the bronze edges. The missile received cooler panel colors, a matching upper stripe on the port wing and darker fins. A returning reviewer found no regression in the four revised views. The exhaust still washes out parts of the tail. The first quarter second of the [launch camera](evidence/chase-rounds/sail.webp) also makes the round appear to emerge through the sail. Build owns the path and camera.

## Cost and checks

| Exterior | Triangles | Mesh draws | Geometry bytes |
|---|---:|---:|---:|
| Shared departure model | 1,648 | 2 | 43,936 |
| Torpedo | 4,108 | 2 | 121,896 |
| VLS round | 3,316 | 3 | 87,816 |

The renderer unpacks each new model once on first use and keeps it for later shots. Both together add 209,712 geometry bytes to the retained departure mesh, excluding bubbles, materials and driver overhead. The offline file grew from 11,003,249 to 11,103,654 on 1b20a88e bytes. The [export checks](evidence/chase-rounds/export.json) sampled 97 rotor and 49 wing poses. Two Blender builds produced identical packed JSON. Repeating the offline build produced the same SHA-256.

The [baseline](evidence/chase-rounds/baseline.json) and [instrumented replay](evidence/chase-rounds/patrol.json) used Chromium with SwiftShader. The latter checked actual submitted meshes, the partially deployed wings at two seconds, pause across redraw, local transforms after save and reload, 8× time, approach and disappearance at impact. Both patrols returned to Sable and reported damage to Kelda. All 1,770 tests and both builds passed on 1b20a88e with this patch. With Sable’s new Weapons panel the six matched views (both launches and midpoints, water exit and partial wing deployment) reproduced the earlier patch on fe73ff0c byte for byte. Native GPU frame time remains unmeasured.

Use Blender 4.3, Node 24 and Chromium. The pack command replaces the generated JSON.

```sh
blender -b -t 2 --python-exit-code 1 -P tools/rounds/build.py -- /tmp/rounds
node tools/pack-rounds.mjs /tmp/rounds
blender -b -t 2 --python-exit-code 1 -P tools/rounds/portrait.py -- /tmp/rounds /tmp/rounds/studio.jpg
npm test
npm run build
npm run offline
ROUND_ART=1 OUT=/tmp/chase node tools/weapon-camera.mjs
```
