# Vessel art review · 0.41

These four original, procedural game models use coloured geometry in metres. No reference-game meshes or textures were used. The reviewers used the [Cold Waters visual study](../../COLD_VISUALS.md) for silhouette and separation, and [Sea Power imagery](../../SEA_VISUALS.md) for surface detail. Historical accuracy and parity with either game remain unverified.

## Measured construction

| Vessel | Length × beam × height (m) | Triangles | Hull draws per visible instance |
| --- | --- | ---: | ---: |
| Fjord · cargo liner | 148.08 × 22.10 × 39.40 | 10,704 | 1 |
| Bergen · cargo liner | 148.08 × 22.10 × 36.40 | 8,684 | 1 |
| Puffin · ocean tug | 42.09 × 11.37 × 21.10 | 6,772 | 1 |
| Kelda · 1987 supply tanker | 162.07 × 21.08 × 33.48 | 5,344 | 1 |

Measured on the integrated source using Three.js Box3 at rest, including rails, fenders, masts and the submerged hull. Each builder returns one unindexed mesh with one opaque material. Draw counts follow from that construction for one colour pass. They exclude water, weather, effects and other scene draws. No hardware frame rate follows from this count.

## Changes and independent criticism

- **Fjord.** A sectional hull carries three ochre cranes, stacked containers and a stepped aft house. The first funnel bands overlapped, producing mottled stripes in the quarter view. The bands now meet at their edges. The reviewer confirmed a clean stripe. The long broadside still has limited tonal variation.
- **Bergen.** The same hull footprint now carries forward accommodation, twin open gantries, covered hatches and a separate aft stack. Green paint and a gold stripe distinguish the company. The reviewer separated the two cargo vessels even at 128 × 25 pixels. Regular dark runoff marks were softened and staggered after review. The common hull remains evident below deck.
- **Puffin.** A short red hull, fender rings, twin stacks and an aft towing frame distinguish the tug. Forward cabin glazing and side doors replaced blank walls. The reviewer found the windows readable. Runoff still appears wedge-shaped in close views.
- **Kelda.** A low empty deck gained interrupted catwalks, two open frames, bridge wings and a narrow stripe above the waterline. The earlier 4,092 triangles increased by 1,252 without changing the bounding box. All 35 other historical meshes retained identical position, normal and colour arrays. The critic preferred the revised opening, beam and elevated gameplay views. The pale deck runs remain conspicuous from above, and hull wash is hard to see broadside in rough water.

## Gameplay evidence

The [neutral comparison](sheet.png) isolates the three civilian silhouettes. Desktop shots below include waves, lighting, camera and interface. Kelda’s paired runs used Open ocean at 00:00, paused at 1280 × 720, selecting C05 and dragging the camera through the same two angles.

| Subject | Opening | Broadside | Additional angle |
| --- | --- | --- | --- |
| Fjord | [Opening](G1.png) | [Beam](G1-beam.jpg) | [Quarter](G1-quarter.jpg) |
| Bergen | [Opening](G2.png) | [Beam](G2-beam.jpg) | [Quarter](G2-quarter.jpg) |
| Puffin | [Opening](G3.png) | [Beam](G3-beam.jpg) | [Quarter](G3-quarter.jpg) |
| Kelda before | [Opening](tanker-before/opening.png) | [Beam](tanker-before/beam.png) | [Deck](tanker-before/deck.png) |
| Kelda revised | [Opening](tanker-after/opening.png) | [Beam](tanker-after/beam.png) | [Deck](tanker-after/deck.png) |

The Kelda comparison used development HTML builds. The SHA-256 hashes identify the captures’ source builds. Further interface changes may affect exact reproduction.

- Before `9c13eabaa044497f956e4747962bf9f6e4a55e14b34641c8b43fdcfe522ac7df`
- Revised `2af37997b5d173d82b9805220ddc6a32a7c633565ce492bb6cfc6c7ba72a7cff`

## Reproduction and limits

Run the following from the repository root with Chromium and dependencies installed. For a comparison, repeat the tanker command with BUILD set to an earlier Open ocean HTML build and a separate OUT directory.

```sh
npm run offline
BUILD=dist/Abyss.html OUT=results/group41 node tools/groupplay41.mjs
BUILD=dist/Abyss.html OUT=results/framing41 node tools/framing41.mjs
BUILD=dist/Abyss.html OUT=results/tanker41 node tools/seaTanker41.mjs
```

Stills cannot establish motion quality, longer-session stability or M2 performance. Keep a moving waterline check in the next comparison.
