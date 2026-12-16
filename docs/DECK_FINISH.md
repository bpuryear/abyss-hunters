# Deck fittings in motion

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Condition #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Northern Patrol](NORTHERN_PATROL.md)

Choose **New patrol → Custom → Coastal drill**, set the encounter to 5 in Advanced, and select Hvidbjørnen as the transit vessel. Launch, choose Transit in Contacts and press P. Choose **Mount**. Keep the angle and advance time. The close shadow turns under the overhang while scuffed paint stays put on the deck. Press Home to return to Sable. For a second angle try Type 42.

In the offline fleet viewer, pause either ship and choose Mount. Drag Turn, then release the pose with Auto. Switch to Lamp and Dusk to see the lens. Cycle **Power** through Full, Dim and Off. These preview controls change the art only. The game uses the existing clock and condition signal. These fictional miniatures have no effect on contacts, combat, orders or saves.

![Six deck studies in full, dim and off states](evidence/deck-finish/conditions.webp)

## Scope and cost

The shared deck shader covers the optional fleet's 98 lamps and 52 bases. Five scheduled lamps and three scheduled bases also use the shader. Of those bases, 48 optional and three scheduled designs have a second moving level. The four older optional covers retain one axis. The new enamel treatment applies to fittings marked for weathering, including all two-level miniatures. It restores the assembled height of each moving piece before placing oxide and dark joints. Previously the bottom of each piece picked up dirt as though it were on the deck.

The contact shading approximates occlusion in the deck plane. It does not follow the sun. The motion changes a two-component shader uniform. The geometry, number of draws, textures and shadow passes are unchanged. The extra fragment work includes derivatives and noise near the fittings. It still needs [native GPU timing](evidence/deck-finish/native.json). Chromium rendered the checks using SwiftShader.

[Contact survey](evidence/deck-finish/contact.csv) sampled each static near hull every degree and centimetre, up to 2.5 m from each centre. All 150 centres have a visible upper surface at the expected height. The minimum exposed radius was 0.38 m for lamps and 1.56 m for bases. A proposed 1.83 m ring fit only 14 of 52 bases. A 1.68 m ring fit 39. All 52 accept the revised 1.49 m paint line and a 1.55 m check. The lamp mat clips at the deck edge. The survey omits moving parts and gaps smaller than the sample interval.

## Blind comparisons

Two independent AI reviewers per round chose between left A and right B. Each pair compares the preceding PR with one revision at the same pose. Rows in the studio show Hvidbjørnen, Nimitz, Bremen, Iroquois, Tromp and Yamato. Patrol rows show Hvidbjørnen and Type 42 at Full, Dim and Off. These votes describe a small art sample, with no human preference claim.

| Round | Revised side by row | Reviewer 1 | Reviewer 2 | Votes for revision |
|---|---|---|---|---:|
| [Studio 1](evidence/deck-finish/studio.webp) | ABABBA | ABABBB | BABAAB | 5/12 |
| [Patrol 1](evidence/deck-finish/field.webp) | BABABA | BAAABA | BAAABA | 10/12 |
| [Studio 2](evidence/deck-finish/studio2.webp) | BABABB | BABAAB | BABAAA | 9/12 |
| [Patrol 2](evidence/deck-finish/field2.webp) | ABABBA | ABABBA | ABABBA | 12/12 |

The first pass left a heavy halo under the base and darkened too much roof paint on Hvidbjørnen. The second concentrated staining on low vertical surfaces and reduced the contrast of the scuffed track. Both second-round reviewers preferred the earlier Tromp studio view. Small amber corners read as stray pixels, so the final viewer keeps only the soft shadow and reflected light around lamps. That studio-only change has not had a blind vote. All 24 game frame hashes matched the previous pass after this change and the main update. Even after revision, some circular wear is regular and the small dim and off poses can look alike. The broad patches on the Type 42 deck come from the existing hull material.

## Game checks

[Compact game captures and hashes](evidence/deck-finish/compact.json) · [Wide game captures and hashes](evidence/deck-finish/wide.json)

The browser test enters the live Photo view, then temporarily sets the captured model's condition at a fixed animation time. This checks visual response independently of how a patrol incurs damage. Each ship must show three distinct PNG hashes, restore the first hash exactly and keep the camera matrices, displayed clock and game text unchanged. The test returns to Sable, verifies the chart clock and exits the patrol.

Combined with main at 2a5fdbbf, 2,129 tests passed. The production build retained the existing Vite chunk size warning. The single-file build grew from 20,359,622 to 20,362,142 bytes on the same base. The offline viewer loaded all 139 ships and exposed the 52 Mount views. The browser checks cover all six two-level designs across two sizes. The other classes have geometry and motion checks. Run the viewer check with the full yard exports as in [Northern Patrol](NORTHERN_PATROL.md).

```sh
npm test
npm run build
npm run offline
node tools/deck-contact.mjs > contact.csv
CONDITION=1 OUT=results/compact node tools/mount-patrol.mjs hvid type42
WIDE=1 CONDITION=1 OUT=results/wide node tools/mount-patrol.mjs nimitz kiev adams iroquois
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-gpu.mjs hvid nimitz
```
