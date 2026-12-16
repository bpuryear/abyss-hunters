# Three animated deck close-ups for scheduled 1987 patrols

[Issue #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Condition #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Earlier lamp pass](SCHEDULED_LIGHTS.md)

In **New patrol → Custom → Coastal drill**, keep **Scheduled traffic**. Under Advanced choose encounter 4 or 5. Select the contact from **Contacts**, open **P → Deck detail** and switch to Quarter. Exit Photo and press Home to return to Sable. Inspect the three condition states in the reference viewer.

| Encounter and contact | Ship and miniature | Distinguishing features | Near solid triangles before → after | Minimum clearance at 960 / 1440 px |
|---|---|---|---:|---:|
| 4 · Transit P5 | Invincible · Puffin | Folded ivory sides, wing badge, gold collars | 2,118 → 2,914 | 88.7 / 167.0 px |
| 5 · Transit P6 | Iowa · Bison | Deep blue cheeks, pale stencil, broad dark recess | 2,542 → 3,116 | 103.3 / 189.0 px |
| 4 · Tern C06 | Krivak I · Petrel | Seafoam shell, red belt and bird roundel | 2,676 → 3,114 | 99.1 / 178.6 px |

![Final Photo captures of Invincible, Iowa and Krivak I](evidence/deck-pair/patrol.webp)

These are fictional AA deck miniatures on existing ships. The styling and positions make no claim to a historical fit. Each uses two Blender meshes on the existing plinth. A child pivot carries the tilted upper piece as the base turns. The three silhouettes move at different cadences over a twelve-second loop. The art preview accepts independent normalized turn, lift and lampTurn poses. These animate the visible model only. The existing presentation clock runs the patrol loop, the condition signal fades or parks it, and distant views skip it. No combat, save or player input changes.

## Review

Two independent agents chose between unlabeled [first-pass pairs](evidence/deck-pair/blind.webp). From left to right the pairs show P5, C06 and P6. Both chose bottom, top, bottom, favoring the first pass over the [previous build](evidence/deck-pair/base.json) for every ship. Glare, a large pale roof behind P5 and the cable across P6 remained distracting.

The revision softened the beam and lens, added worn perimeter paint and lamp footings, and adjusted the openings of the loops and the camera. Two fresh reviewers compared the [first pass](evidence/deck-pair/one.json) with the [revision](evidence/deck-pair/rematch.webp). P6, C06 and P5 run left to right. Both picked top, bottom, top, favoring all three revisions. The tradeoffs are less sunset in Iowa's frame, the lattice at the right of Tern and a less visible wing badge at the start of Invincible's loop. These are internal visual comparisons. Human preference and native GPU frame times remain unmeasured.

## Cost and verification

The fittings still use a single opaque draw and one 34-triangle transparent draw near the camera. The offline art build grew by 31,719 bytes from 19,514,846 to 19,546,565. The art suite passed 1,885 tests. The isolated combination with main at 806c761a passed 2,047 tests and produced a 19,628,540-byte offline game.

- The [960 × 600](evidence/deck-pair/small.json) and [1440 × 900](evidence/deck-pair/wide.json) checks ran Chromium 156 with SwiftShader on the combined build. They project each solid fitting vertex at 48 poses on the paused camera, measuring clearance to the viewport edges and Photo controls. Occlusion requires separate visual inspection.
- The separate [patrol replay](evidence/deck-pair/patrol.json) ran on the art branch. All three runs saved at 00:02, reloaded the chart, restored the contact, returned Home, edited and restored speed and reopened the chart with the same orders.
- The Blender assembly check reopens the file and compares the evaluated pennant and composed transforms at 289 samples including the loop endpoint. The [GLB reload check](evidence/deck-pair/animation.jsonl) compares all 288 frames at 24 fps. Maximum absolute component difference across matrices and cloth coordinates was below 0.000003. Two single-lamp ships from [#286](ATLANTIC_RETURN.md) passed the same export check. Runtime glass, local wear and the beam use game shaders.

## Reproduce

Run from the repository root with project dependencies, Blender 4.3.2 and Chromium installed. Set CHROME if needed. Both Photo runs accept BUILD pointing to a combined offline HTML file.

```sh
out=$(mktemp -d)
for model in puffin bison petrel
do
  blender -b --factory-startup --python-exit-code 1 -P "tools/wave3/$model.py" -- "$out"
done
node tools/pack-deck-pair.mjs "$out"
node tools/deck-export.mjs "$out" P5 P6 C06 C05 P7
node tools/quay-blend.mjs "$out" "$out/DeckPatrol.blend"
node tools/quay-blend.mjs "$out" "$out/Support.blend" C05 P7
npm test
npm run build
npm run offline
SMALL=1 OUT=results/pair-small node tools/quay-photo.mjs
OUT=results/pair-wide node tools/quay-photo.mjs
```

Open DeckPatrol.blend for the three separated ships. Use the files ending in -rig.glb for the animated single-ship editions. Each has one twelve-second clip with four tracks. The original hull exports remain available for clients that supply their own fittings.
