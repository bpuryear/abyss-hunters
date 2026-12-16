# Searchlight glass and deck contact

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Previous fittings](DECK_FITTINGS.md) · [Canadian ships](CANADIAN_FLEET.md)

Choose **Nimitz → Lamp → Dusk** in the fleet viewer. Pause and drag **Turn** to inspect the lens and deck reflection. Select **Auto** to resume the loop. Cycle **Power** through Full, Dim and Off. Choose **Mount** and drag again. Switching fittings clears the previous manual pose. Both previews use the same power level. Compare applies a single pose to the selected fitting on both ships.

[Desktop controls](evidence/glass121/viewer.webp) · [Phone layout](evidence/glass121/lamp-mobile.jpg) · [Contact shadows](evidence/glass121/bases.webp)

![Full, dim and off from left to right. Rows show Conte di Cavour, Fletcher, Bremen and Tromp.](evidence/glass121/power.webp)

## Handoff to Build

The surface model accepts `root.userData.animate(t, {lampTurn, turn})`. Each optional number ranges from −1 to 1. The first turns the lamp. The second poses the decorative cover where present. The channels work independently, with the existing hull power response applied to both. Omit either value or pass a nonfinite number to resume that loop at time `t`. The game still supplies the clock and hull condition. Manual inputs are confined to the viewer and test harness. There are no changes to combat, simulation, controls in patrol, saves or traffic.

All 84 surface ships use the same glass shading in the viewer and in the game. A warm centre falls away toward the rim. The dark glass keeps a band of reflected sky. The beam has a narrow core and cooler outer haze. The glow under the head fades toward the rail. A separate contact shadow sits beneath each of the 44 decorative bases, including ones on another deck. The shadow stays when power is lost. Both effects disappear with the near fittings. No new mesh, draw call, texture or light source is required.

The reflection is painted in local coordinates. The beam is a translucent strip with depth testing. It can appear to cross a roof edge from some angles. It does not illuminate the ocean. The assembled Blender scene retains the previous geometry and automatic animation. Web shading appears in the viewer and game.

## Comparison with #267

Two independent AI reviewers saw [six shuffled pairs](evidence/glass121/pairs.webp) in day, dusk and off states. Read across each row of boards, then down. Both chose left, right, right, left, left and right. All twelve choices favoured the new treatment. Both called attention to beam width. One preferred the atmosphere of the original broader beam in three comparisons. Both preferred the weight of the shaded bases. The railing on Enterprise still competes with the foreground. This small test leaves player preference open.

The [glare check](evidence/glass121/whites.json) counted full-frame pixels with all RGB channels at or above 250 before JPEG encoding. Each lamp used a fixed 800 × 500 camera in the viewer at 2 seconds by day and 5 seconds at dusk. Across the four lamp views the count fell from 7,973 to 4,650 by day (41.7% lower) and from 4,164 to 2,331 at dusk (44.0% lower). All four dim and off views stayed at zero. This measures highlight area and cannot establish perceived brightness. All 48 JPEGs from the repeat run matched the reviewed source frames byte for byte.

The [render readings](evidence/glass121/replay.json) include a test on Iroquois with both animated fittings and a lamp-only case on Conte di Cavour. The harness briefly supplies independent poses to the selected hull in the paused game, then releases both. Each automatic pose returns to its original value. The test also checks Full, Dim, Off and restored power across zoom. The other records show the same geometry before and after zooming away on four ships.

[Scenario 4 at 1440 × 900](evidence/glass121/wide.webp) and [scenario 5 at 960 × 600](evidence/glass121/compact.webp) show the ordinary Photo presets. The deck preset follows each ship's featured animation. The standalone viewer gives the closer look at the lighting. All 1,813 tests and both builds passed. All 121 viewer entries loaded. The offline game grew by 1,069 bytes to 26,931,756. [The native probe](evidence/glass121/native.json) found no WebGL 2 hardware adapter. Chromium used SwiftShader for the comparisons. Native frame cost remains unmeasured.

## Reproduce

With dependencies installed, use the 121 Blender exports from #267 or regenerate them with `sh tools/eras/rebuild.sh` and `node tools/fleet-viewer/thumbs.mjs`. Save the #267 viewer before rebuilding to repeat the comparison.

```sh
npm test
npm run build
npm run offline
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/glass.mjs results/old /path/to/previous/Viewer.html
node tools/fleet-viewer/glass.mjs results/new
ships="cavour fletcher bremen tromp"
SEED=4 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/compact node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
DECK_TEST=1 OUT=results/poses node tools/zoom.mjs iroquois cavour
node tools/fleet-gpu.mjs $ships
```
