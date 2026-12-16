# Reading a scrape at patrol distance

Art handoff for [#37](https://github.com/bpuryear/abyss-hunters/issues/37) against 6e6fa74. The old light mark fragmented into dots along the keel. The revised paint adds a tapered scuff higher on the curve, using the two existing noise samples. Its length and width increase with the saved mark. The original [flex and settled dent](GROUNDING213.md), geometry, collisions, save format and controls stay unchanged. The finish records a past scrape. A player still needs the damage panel to tell whether a fault is active.

## Two patrols on the same boat

The two Single fixtures both use Trafalgar. The seed called 1943 selects North Atlantic terrain here. The separate period game uses the T class but does not generate these grounding records. Filenames in the patrol folders use the seed.

| Terrain and mark | Light scrape at normal view | Light / medium / heavy severity |
| --- | --- | --- |
| North Atlantic, forward | [Original](evidence/keel-wear/before/1943-light-normal.jpg) · [Revised](evidence/keel-wear/after/1943-light-normal.jpg) | .282 / .566 / 1 |
| Norwegian Sea, aft | [Original](evidence/keel-wear/before/1987-light-normal.jpg) · [Revised](evidence/keel-wear/after/1987-light-normal.jpg) | .296 / .544 / 1 |

Eight saved journals per build, each restored at 02:40 and 38 m with the sediment gone. Automated Chromium play at 1280 × 720 checked normal view, beam, oblique, chart return and resave. All [original](evidence/keel-wear/before/patrol.json) and [revised](evidence/keel-wear/after/patrol.json) journals, marks and chart readings matched. All six clean views matched pixel for pixel. Forward wear reads more continuously, especially in the normal view. Aft marks can still look like parallel streaks.

## Same marks on two models

A separate [ocean render fixture](evidence/keel-wear/transfer/report.json) uses the clean North Atlantic scene with recovered forward marks. It substitutes the second model in a copy and holds camera, weather, clock and depth fixed within each sequence at 1440 × 900. This tests the artwork independently of the live patrol roster.

| Model | Clean | Light | Medium | Heavy |
| --- | --- | --- | --- | --- |
| Trafalgar | [View](evidence/keel-wear/transfer/1987-quarter-clean.jpg) | [View](evidence/keel-wear/transfer/1987-quarter-light.jpg) | [View](evidence/keel-wear/transfer/1987-quarter-medium.jpg) | [View](evidence/keel-wear/transfer/1987-quarter-heavy.jpg) |
| T class | [View](evidence/keel-wear/transfer/1943-quarter-clean.jpg) | [View](evidence/keel-wear/transfer/1943-quarter-light.jpg) | [View](evidence/keel-wear/transfer/1943-quarter-medium.jpg) | [View](evidence/keel-wear/transfer/1943-quarter-heavy.jpg) |

## Four isolated hulls

The plates show clean, .09, .28, .55 and 1 from top to bottom. The first pass filled most of the length by .28 and made the next step hard to read. Shortening the light core on Trafalgar reduced the .09 broadside count from 298 to 222. It still beats the original 109. The metric counts pixels differing from clean by at least ten weighted display levels. It measures contrast area. More pixels alone cannot establish realism.

| Boat · 330 px beam | Original → revised at .09 | Independent critique |
| --- | --- | --- |
| 1987 Trafalgar | [109](evidence/keel-wear/before/1987-beam-330.png) → [222](evidence/keel-wear/after/1987-beam-330.png) | The round flank gives the strongest contrast. Heavier wear can merge with blue water and look like a missing edge. |
| 1943 T class | [48](evidence/keel-wear/before/1943-beam-330.png) → [95](evidence/keel-wear/after/1943-beam-330.png) | The thin outline stays legible. Oblique lighting picks out broken paint better than the beam. |
| 1944 Gato | [89](evidence/keel-wear/before/1944-beam-330.png) → [164](evidence/keel-wear/after/1944-beam-330.png) | The taper masks the change. Light scratches remain faint at a quarter angle. |
| 1917 E class | [195](evidence/keel-wear/before/1917-beam-330.png) → [295](evidence/keel-wear/after/1917-beam-330.png) | The heavy silhouette change is clear in profile. The angular lower edge and shadowed quarter are weak. |

The 16 [original](evidence/keel-wear/before/report.json) and [revised](evidence/keel-wear/after/report.json) pairs cover 330 and 700 px, beam and quarter. All clean rows matched. The revised .09 contrast area rose by 1.51–2.04×. All four models retained one draw each. An independent critic used the [reference study](COLD_VISUALS.md), archived gameplay and the current captures. A separate blinded agent saw randomized A/B sides and shuffled rows at 330 px, chose the revision in eight of eight pairs and ordered all five levels correctly in each chosen column. The two columns shared row order inside each pair. The reviewer flagged softened scratch detail and near ties on Gato and E. There was no human trial or direct competitor test.

## Cost and gaps

Chromium 156 on Linux with SwiftShader. Two hulls together at 448 × 224, four warmups and 24 measured frames per case in counterbalanced order, including synchronous readback. The [separate run](evidence/keel-wear/cost.json) gave the following milliseconds. The [concurrent run](evidence/keel-wear/busy.json) varied much more during capture.

| Condition | Original median / p95 | Revised median / p95 |
| --- | --- | --- |
| Clean | 11.75 / 41.90 | 14.15 / 36.10 |
| Three severe marks per boat | 11.20 / 23.60 | 10.80 / 26.30 |

The clean median and worn p95 regressed in the separate run. Time varied too much to claim a speed gain or device performance. All cases used two draws, 14,682 triangles and 1,585,656 bytes of geometry attributes. Renderer geometry, texture and program counts held steady after warmup. This excludes total process and GPU memory.

The requested comparison with a local soft-body prototype, recognition of active versus contained faults, recovery restrictions, reduced effects and human recognition in motion remain open.

## Reproduction

Save an offline build of 6e6fa74 as /tmp/keel-base.html first. Use the changed checkout for the scripts. Chromium must be available on PATH at /usr/bin/chromium or via CHROME.

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
OUT=results/keel-sea WIDTH=1440 HEIGHT=900 node tools/sea164.mjs
BUILD=/tmp/keel-base.html OUT=results/before node tools/keel-patrol.mjs
BEFORE=results/before/report.json OUT=results/after node tools/keel-patrol.mjs
OUT=results/transfer node tools/keel-transfer.mjs results/after/report.json
WEAR=1 BASE=6e6fa74 OUT=results/plates-before node tools/hull213.mjs
WEAR=1 OUT=results/plates-after node tools/hull213.mjs
node tools/keel-cost.mjs > results/cost.json
```
