# Atlantic player bridge

The [1944 bridge study](GATO.md) left the 1943 player with a blank rectangular tower. Paint alone would disappear in silhouette. For [the scale and movement review](https://github.com/bpuryear/abyss-hunters/issues/3), this original period impression puts a taller rounded brow forward and leaves a low rear walk open to the light. The aim is visual variety between player boats. No specific wartime refit is claimed.

## Matched views

Left to right, the old 1943 player, revised 1943 player and unchanged 1944 player. Top to bottom, beam, quarter, low and 21 seconds into a turn. Each cell crops the same 340 × 172 pixels from a 1600 × 900 game render. Both theatres use the same 80 m camera radius, visual weather and particle seed at 38 m depth. [Before](evidence/atlantic-bridge/before.json) and [after](evidence/atlantic-bridge/after.json) include exact camera positions and hashes. All six 1944 frames matched byte for byte.

![Matched views of the three bridge treatments](evidence/atlantic-bridge/compare.jpg)

Two independent reviewers compared unlabeled desktop sets against the other player model and the [Cold Waters study](COLD_VISUALS.md). Both preferred the forward brow. At around 150 pixels wide in beam view the open walk and pale rolled edge still read in silhouette. Both flagged a black band beneath the ledge and overlapping details. The revision uses a cooler, lighter underside, moves the dark panels clear of the supports, slightly thickens the rails and breaks up the bright deck with a darker walkway. One reviewer rechecked all six angles and four UI views and accepted the revision. [Low angle](evidence/atlantic-bridge/low.jpg) shows the remaining faceted front and fine highlights. Rails can still break into dots as the camera moves. The long row of deck marks repeats. This was internal review.

## In the game

[The offline run](evidence/atlantic-bridge/play.json) selected the first 1943 North Atlantic assignment through the UI. It paused, opened the exterior, checked the player in photo mode, orbited, returned and resumed for a [four-second turn](evidence/atlantic-bridge/patrol.jpg). A separate five-second photo orbit samples a frozen scene at 24 poses per second. It tests the moving view independently of simulation speed.

The fixed player mesh grows from 1,532 to 3,108 triangles in the existing single draw. The standalone build grew 1,805 bytes on df12886. Ray tests sample the rim, recessed floor and rear walk on both sides. Bounds stay inside the original envelope and position, color and normal arrays below the original footing match. The simulation footprint, other boats and shared low-detail model are unchanged. Native GPU timing remains open.

## Reproduce

Run in this checkout with Node 24 and Chromium. The baseline switch substitutes only the original mesh generator from df12886. To compare the UI, pass BUILD pointing to that revision’s standalone HTML and a separate OUT directory.

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
node tools/bridge-patrol.mjs
node tools/bridge-orbit.mjs --before
node tools/bridge-orbit.mjs
node tools/bridge-orbit.mjs --arc
OUT=results/bridge-hulls node tools/hull213.mjs
```
