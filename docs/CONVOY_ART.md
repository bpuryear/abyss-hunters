# Convoy art in the 1987 follow camera

![Fjord, Bergen and Puffin at matching bearings with the old model on the left and the Blender export on the right](evidence/convoy-art/Convoy.jpg)

## Try the ships

Choose Convoy crossing, number 97, West. Pause and select Convoy, then Fjord, Bergen or Puffin. Inspect the bridge and working deck from the side and the forward quarter. This is a repeatable example. The same rule applies across 1987 encounters.

The old liners read as flat layers of windows. The tug's foredeck had few details to convey scale. Changing paint alone could not break up the outline. On a single-ship camera cut outside Economy, the renderer loads the focused civilian's Blender mesh. It caches both versions. Adjacent traffic, wide group views, Economy and other years retain the procedural models. Fine rigging drops out when its projected width falls below a quarter pixel. UVs stay in the editable exports. The runtime paints in hull coordinates, with baked occlusion in vertex colours.

## Review

One reviewer inspected the 1440 × 900 Balanced captures against the [Cold Waters manual study](COLD_VISUALS.md) and [Sea Power imagery](SEA_VISUALS.md). Another saw only independently shuffled pairs with neutral labels. The revised ship won all nine internal comparisons. The table records the chosen side in beam, forward quarter and four seconds underway, respectively. The last pair of times samples motion without establishing smoothness. No competitive ranking is implied.

| Subject | Length and draft | Original → full → reduced triangles | Blinded picks | Finding and remaining defects |
|---|---|---|---|---|
| Fjord | 148 m, 8 m | 12,862 → 26,398 → 25,790 | B · B · A | Stepped cargo, hooks and darker galleries improve scale at about 920 pixels. Some stencils repeat. A crane overlaps the bridge in the quarter view. |
| Bergen | 148 m, 8 m | 11,052 → 31,068 → 23,100 | B · B · A | Open gantries and supported boats read clearly at about 930 pixels. White rails sparkle against flat glazing. Hatch covers repeat. |
| Puffin | 42 m, 3.8 m | 9,324 → 22,712 → 19,928 | B · B · A | Tyre suspension, a winch and bow trim make the working deck legible at about 365 pixels. The darker cabin and small name lose contrast. A background ship touches the mast. |

The foam stripe remains too uniform and reflections carry little hull colour. The name paint is crisp next to weathered plating. Keep these as separate material and water trials.

## Measurements

[Matched captures](evidence/convoy-art/proof.json) cover nine Balanced and nine Economy pairs on Linux Chromium 156 with SwiftShader. Each pair matches ship, clock, bearing and buffer. The sea area in Economy was unchanged. Fifteen pixels across all nine Economy pairs differed inside the member selection panel. Balanced changed 23,092 to 110,411 pixels outside that panel per pair.

Each loaded model uses one indexed draw. The offline game grew from 6,165,390 to 7,817,938 bytes. Compressed data ships with the game even on Economy. Only the individually inspected hull is inflated. In a [Chromium CPU microbenchmark](evidence/convoy-art/cost.json), median warm mesh creation went from 7.80 to 11.60 ms for Fjord, 3.95 to 6.45 ms for Bergen and 2.50 to 4.20 ms for Puffin. This excludes GPU uploads, rendering and application startup. Repeat on the target hardware before drawing frame-rate conclusions.

## Reproduce

Use Node 24 and npm ci. Save the 0.215 offline baseline separately as /tmp/preconvoy215.html. Normal builds use the committed catalog. Regenerate it with Blender 4.3.2 only when changing the assets.

```sh
for model in fjord bergen puffin
do
  blender -t 2 -b --factory-startup --python-exit-code 1 -P "models/crossing/$model.py"
done
node tools/crossing/bake.mjs
git diff --exit-code -- models/crossing.json
npm test
npm run build
npm run offline
node tools/standalone.js
BUILD=/tmp/preconvoy215.html OUT=results/crossing/before node tools/crossing/play.mjs
BUILD=dist/Abyss.html OUT=results/crossing/final node tools/crossing/play.mjs
node tools/crossing/proof.mjs
node tools/crossing/cost.mjs
```

Set CHROME if Chromium is outside /usr/bin/chromium. The pixel comparison uses FFmpeg. The gallery and proof are generated under results/crossing.
