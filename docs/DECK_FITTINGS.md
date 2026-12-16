# Deck fittings across three eras

[Art integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Earlier deck pass](DECK_CLOSEUPS.md) · [Power and hull condition](DECK_POWER.md)

In the fleet viewer choose **Lamp**, pause at 4.5 seconds and compare Conte di Cavour, Fletcher, Bremen and Tromp. Switch to **Dusk** and cycle **Power**. Watch the lens, the contact shadow and the soft reflection on the deck. Compare **Mount** on Enterprise, Suffren and Tromp. Drag to inspect the back. Zoom out for context.

![Day and dusk views of the three new lights and two new prop covers](evidence/fittings/finish.webp)

## Assignments

The previous fleet shared one lamp and one animated AA exterior. All 79 surface ships retain their original attachment points. The 40 with animated mounts keep their existing motions. The changes are original game art. The choices below distinguish the game’s eras and silhouettes. No dated photograph established the equipment on a particular hull. The 1917 scenes in particular take artistic liberties. The shared exterior props remain separate from gameplay logic.

| Appearance | Ships | Triangles per mesh | Example |
|---|---:|---:|---|
| Ribbed brass lamp with green enamel and front hoop | 7 | 1,180 | Conte di Cavour |
| Hooded lamp with green-grey brow and grille | 13 | 1,008 | Fletcher |
| Pale box with a dark seal and painted slashes | 20 | 896 | Bremen |
| Original round lamp | 39 | 1,180 | Tromp |
| Sea-grey canvas and contrasting webbing | 4 | 1,138 | Enterprise |
| Folded pale enamel cover with painted panels | 18 | 826 | Suffren |
| Original rounded cover | 18 | 1,100 | Tromp |

[Per-ship assignments and costs](evidence/fittings/finishes.csv) · [First lamp sheet](evidence/fittings/lamp-0.webp) · [Second lamp sheet](evidence/fittings/lamp-1.webp) · [Mount sheet](evidence/fittings/mount-0.webp)

The game and viewer use the same packed meshes, clock, damage response and local shading. Full and dim cast a soft warm patch on upward-facing paint at the lamp's deck height. The patch turns with the head. Off keeps the base shadow. This is an approximate reflection. It does not project through the scene, light the sea or follow the entire beam. A lamp close to a rail may show very little spill. Blender shows the animated geometry without the web shader.

## Review and changes

Two independent AI reviewers compared the first revision with the parent at fixed framing. Each received five shuffled pairs showing day and dusk. Both picked all three new lamps and the pale cover. Both preferred the original rounded cover over the brown-green canvas. Both flagged the orange pool under the lamps. That round scored eight wins and two losses.

![Parent on the left, first pass on the right](evidence/fittings/early.webp)

The second pass cooled the canvas, reduced bloom, softened the pool and brought the inspection camera closer. Two fresh AI reviewers preferred the second pass in all ten comparisons. Camera framing changed along with the materials, so those choices cannot establish an independent win for the new fabric colour. A final turn of the Suffren view separates the cover from a vent. The Enterprise railing can still cross the base and the bright lens hides some detail. Human review remains open.

## Cost and verification

* The 79 sets of close-up props fell from 155,746 to 143,050 triangles in aggregate. This sums one instance of each surface ship. Each visible set still adds one opaque draw and at most one transparent draw. The complete 113-vessel distant total remains 1,235,265 triangles. The extra hull shading has a cost even with unchanged draw counts. [No hardware WebGL 2 adapter was available](evidence/fittings/native.json). Chromium used SwiftShader.
* The offline game grew by 54,765 bytes to 25,441,509 bytes. All 1,785 tests passed. Production and offline builds passed. The Blender fleet reopened with 524 animated parts and no external dependencies. All eight standalone mesh exports matched a clean Blender 4.3.2 rebuild byte for byte.
* [Coastal drill samples](evidence/fittings/zoom.json) cover Cavour, Enterprise, Bremen and Tromp. The harness moves the normal photo camera beyond 650 m and back, then overrides just the visual damage input on the observed ship. It checks the beam, glass power and rotations through full, dim, off and restored. The viewer additionally exercises all 113 selections and both inspection controls. No gameplay damage events were required.

## Reproduce

Run from the checkout with project dependencies installed. The [previous build instructions](EUROPEAN_SHIPS.md#reproduce) include the Blender fleet and web viewer. After the rebuild run the checks below.

```sh
node --test deck-lights.test.js
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/fittings.mjs results/fittings
node tools/fleet-viewer/shadows.mjs
npm run offline
DECK_TEST=1 OUT=results/zoom node tools/zoom.mjs cavour enterprise bremen tromp
node tools/fleet-gpu.mjs cavour enterprise bremen
```
