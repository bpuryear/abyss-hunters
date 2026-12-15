# Reading Sable’s hull in low light

**0.153 · [Competitive roadmap](brief.md) · [Prior model study](sable.md)**

The player’s 1987 Sable now catches broken overhead light across the curved upper hull. Contact shadows sit at the sail footing, deck edges and fin roots. Surface variation stays with the hull as the light moves. The darker underside and camera distance remain unchanged. The effect is an approximation of local occlusion in the existing material. One mesh, 4,002 triangles and no additional rendering pass. Other eras and the standard fleet use their existing finishes.

| View | 0.152 | First pass | Final |
|---|---|---|---|
| Play size | [Opening](../evidence/core153/old/opening.png) | [Opening](../evidence/core153/new/opening.png) | [Opening](../evidence/core153/final/opening.png) |
| Elevated side | [Beam](../evidence/core153/old/beam.png) | [Beam](../evidence/core153/new/beam.png) | [Beam](../evidence/core153/final/beam.png) |
| Aft quarter | [Stern](../evidence/core153/old/stern.png) | [Stern](../evidence/core153/new/stern.png) | [Stern](../evidence/core153/final/stern.png) |

## Criticism and revision

The [Cold Waters](cold-waters.md) and [Sea Power](sea-power.md) references support a dark silhouette in broken light. The comparison below covers only Abyss builds. Three independent AI reviewers first saw lettered pairs with order varied. All preferred the first pass in all three stills, with only a slight opening advantage. Their common complaint was diagonal streaking on the upper sides. Surface offsets were changing with the normal around the hull, shearing the seams. We kept the longitudinal pattern fixed on Sable and reduced how much the seams interrupt reflections.

Three fresh AI reviewers saw all three versions without build names. The table records their letter rankings from best to worst, with the winning build in parentheses. [Pair key showing first pass letter](../evidence/core153/pairs.json) · [Three-way key](../evidence/core153/triples.json). The key uses old for 0.152 and new for the first pass.

| Reader | Opening | Beam | Stern |
|---|---|---|---|
| 1 | B A C (final) | B C A (final) | B C A (first pass) |
| 2 | A C B (final) | A B C (final) | B A C (final) |
| 3 | C B A (final) | C A B (final) | A C B (final) |

One reader preferred the first stern because it preserved more subtle seams. Repeating vertical weathering, angular edges and a lower hull that disappears into shadow remain visible. These stills cannot establish motion quality, human preference or a win over another game. Next test a moving camera under different light, looking for shimmering highlights and repeat patterns.

## Runtime and reproducibility

Chromium used the same 1280 × 720 viewport, 00:00 clock, heading 036°, 9 kn and 38 m depth. [Baseline](../evidence/core153/old/report.json) and [repeat](../evidence/core153/repeat.json) had identical PNG hashes. [Final capture](../evidence/core153/final/report.json). The interactive comparison verifies hashes, browser, frame settings, both slider endpoints and mouse movement.

High quality exterior smoke runs used 1440 × 900 Linux Chromium with SwiftShader. Eight seconds without warmup gave [2.09](../evidence/core153/old/perf.json), [1.70](../evidence/core153/new/perf.json) and [2.94](../evidence/core153/final/perf.json) mean animation callbacks per second respectively. Host workload varied during these short runs. These rates are unplayable and cannot establish the cost on hardware. The M2 30 FPS gate remains unverified.

```sh
npm test
npm run build && npm run offline
node tools/standalone.js
OUT=/tmp/sable153 node tools/render153.mjs
node tools/slider153.mjs
node tools/desktop-perf.mjs --smoke --view=external --quality=high --seconds=8 --out=/tmp/perf153.json
```
