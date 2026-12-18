# USS Kidd DDG-993 · Phalanx galleries

In **Custom → Coastal drill** select Kidd under Transit vessel and set Advanced encounter 4. Follow the transit, pause at 00:03 and press P. Choose **Phalanx aft** for the port gallery or **Phalanx forward** for starboard. Use Keep angle, resume and watch to 00:09. Switch boats in Photo to release the close camera.

![Port above and starboard below. Photo at three seconds on the left and live at nine on the right](evidence/kidd-gallery/patrol.webp)

## Evidence and interpretation

The [December 1987 return to Norfolk, DN-ST-88-02490](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29_returning_to_Norfolk_in_December_1987.JPEG) shows a pale screen below the aft white dome and two longer runs along the port superstructure. The [February 1984 port view](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29.jpg) and [November 1989 superstructure view](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29_superstructure.jpg) show open rails. The screens appear removable. This model wears the Norfolk fit. The [14 August 1990 starboard view, DN-SC-90-11046](https://commons.wikimedia.org/wiki/File:USS_Kidd_%28DDG-993%29_underway_with_tug_in_1990.jpg) shows an open section of forward rail and a darker area aft. It postdates modernization. The 1987 outboard edge on that side remains unverified, so the model keeps its existing end rails there.

The new port rail returns follow the clipped corners. The fabric hangs between stanchions, with a narrow hem, restrained sag and short ties at the gallery. The seam on the plinth, supporting webs, folds, fastening pattern and rear faces are artistic estimates. The [early Phalanx](EARLY_PHALANX.md) remains on both sides. The two white covers and the larger foremast dome are distinct objects in the photographs. The imagery gave no basis for adding more guns.

Kidd now uses the escort paint treatment while retaining its own bow. The model marks the start of the rotating fittings so pits and plate seams stay off their moving surfaces. A small correction to bright neutral fittings reduces green in shadow. The camera targets each packed pivot. The new geometry is stationary. The original six mount clips, timings and pivots remain unchanged. Movement is ambient. Build owns contact tracking, firing, damage and merge.

## Critique

[Port trials](evidence/kidd-gallery/port.webp) · [Starboard trials](evidence/kidd-gallery/starboard.webp)

Both sheets read across, then down. The first image uses #469 geometry and paint with the new camera supplied for comparison. The second has a light rail and simple panels. The third adds hems and ties, carries the screening forward and changes the paint. The fourth is an alternate port angle on the port sheet and the corrected white cover on the starboard sheet.

| Blind review | Port | Starboard |
| --- | --- | --- |
| Previous ship | 5.5/10 | 7/10 |
| Simple panels | 7.5/10 | 6/10 |
| Hemmed canvas and escort paint | 8.5/10 | 8/10 |

A second reviewer preferred the third port view and fourth starboard view. The alternate port camera cleared the louvers at three seconds but put the muzzle against dark decking. We kept the side view for the pivot and the reversal. Some overlap with the louvers and the adjacent dish remains. On the starboard cover, x 676–708 and y 210–283 in the 1440 × 900 JPEG averaged RGB 142/182/168 on the parent ship, 171/184/162 after repainting and 175/182/167 after the correction. This is a screen comparison under a single sky.

A third reviewer compared the game captures with the [Cold Waters study](COLD_VISUALS.md) and [Steam escort image 11](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). Rail heights and windows put the guns in scale. The housing seams look too sharp and the hinge recesses too clean against the weathered deck. The starboard barrel bundle nearly vanishes against its opening when seen head-on. From farther out, the two masts and hull number carry recognition. Cold Waters separated the spray more clearly from its subdued water. Test reduced foreground glint before adding more foam. No comparable close Phalanx view was available. These are internal reviews.

## Checks

The build and offline export passed, with 475 focused tests passing. The full art suite passed 2,253 of 2,254. The existing finish-time mismatch at moss-hold.test.js:78 also occurs on #469.

- A temporary assembly against main b67b0a2c passed 459 focused tests and replayed the port view. This used the updated 64-ship fleet preview before the two Photo labels were shortened.
- The initial Photo labels widened the toolbar by 40 pixels even on Adams. Short labels restored its footprint. An Adams control at four camera positions matched the prior interface and wake. The shared paint change affected at most 319 pixels on the vessel per JPEG, with peak channel difference 8/255. The trial sheets retain the original labels.
- Packed Kidd rose from 40,606 to 41,336 triangles close and from 24,162 to 24,518 distant. The other 63 packed records were unchanged.
- Blender 4.3.2 cleared all 289 samples of the 12-second loop at 24 fps, including both endpoints. The animation comparison covered 5,990,392 samples. The Node pose benchmark measured 0.094 ms median and 0.110 ms p95 across 2,160 updates. These are CPU timings for the pose alone.
- The [run record](evidence/kidd-gallery/checks.txt) includes both patrols. The harness checks the selected station, projected bounds, moving vertex ranges, one shadow refresh per sampled step and matching depth and color poses. It checks release on switching vessels. Chromium used SwiftShader. Native GPU frame time remains open.
- The offline inspection page embeds the GLB. It has 13 views. Port quarter, Aft Phalanx and Fore Phalanx were replayed at three and nine seconds. The viewer has its own light and camera.

Use [Kidd's Blender rebuild](KIDD.md) for export and packing. After installing dependencies, run the following on the resulting checkout.

```sh
node --test kidd-gallery.test.js deck-cover.test.js escort-foam.test.js mk26.test.js
npm run build
npm run offline
for side in Port Starboard
do
  LIVE_PHALANX="$side" MODEL=kidd node tools/wave2/cg47-patrol.mjs dist/Abyss.html "results/kidd-$side"
done
```
