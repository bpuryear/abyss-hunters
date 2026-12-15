# Grounding leaves a mark · 0.213

The Norway boat used to look intact once the sediment drifted away. The new exterior keeps the scrape on the section that touched bottom. Sustained contact also changes the silhouette. The permanent mark tells the history of the hull. The damage panel still tells the player whether a leak is active.

[0.212](evidence/core213/before/broadside.jpg) · [First pass](evidence/core213/first/broadside.jpg) · [Revised](evidence/core213/play/broadside.jpg) · [Oblique](evidence/core213/play/oblique.jpg) · [Reloaded](evidence/core213/play/restored.jpg)

## Scope

The [roadmap](https://github.com/bpuryear/abyss-hunters/pull/39) and [grounding study](https://github.com/bpuryear/abyss-hunters/issues/37) call for visible consequences at ordinary camera distance. A paint mask alone preserves a perfectly straight keel. A fixed notch alone makes each contact look equally severe. This pass combines worn paint with localized mesh displacement driven by accumulated grounding cost. Each increment eases in over one simulation second with a short elastic response. Below 30% severity only abrasion remains after settling. Maximum indentation is 24.5% of the local model's nominal radius. Normals follow the deformation and each update starts from the original mesh.

This is an authored visual response. The existing three contact sections, collision footprint, handling and pressure rules still govern play. It does not calculate material failure, change buoyancy or bend a collision surface. Repeated impacts in one section share a single mark and stop deepening after saturation. Pressure alone cannot create a scrape. No compatibility work for historical saves.

## Review

Independent internal visual review used [the reference study](COLD_VISUALS.md) and supplied screenshots. All four models were inspected from two angles with matched underwater lighting and a projected width of 700 px. The isolated plates show clean, light and heavy states from top to bottom. The first pass had comb-like lines, a deep scoop and an almost invisible light mark. The revision shortened and broke up the streaks, reduced the lift and removed whole-second jumps. A wider blue-grey patch can still blend into the background.

| Player hull | Beam and quarter plates | Triangle count before → after | Finding |
| --- | --- | --- | --- |
| E class 1917 | [Beam](evidence/core213/models/1917-beam-700.jpg) · [Quarter](evidence/core213/models/1917-quarter-700.jpg) | 1464 → 4536 | Strong silhouette change. The lower edge looks faceted and loses contrast at an angle. |
| T class 1943 | [Beam](evidence/core213/models/1943-beam-700.jpg) · [Quarter](evidence/core213/models/1943-quarter-700.jpg) | 1532 → 4604 | Slim profile reads well. The broadside paint can merge into the water. |
| Gato class 1944 | [Beam](evidence/core213/models/1944-beam-700.jpg) · [Quarter](evidence/core213/models/1944-quarter-700.jpg) | 1532 → 4604 | The stern taper partly masks the dent. Appearance is too similar to the 1943 hull. |
| Trafalgar 1987 | [Beam](evidence/core213/models/1987-beam-700.jpg) · [Quarter](evidence/core213/models/1987-quarter-700.jpg) | 4002 → 8322 | Rounded body and pale markings provide the clearest contrast. Heavy wear survives the [330 px view](evidence/core213/models/1987-beam-330.jpg). Light wear remains faint. |

Only the player hull receives the extra rings. Each hull still draws once. In the 330 px beam and quarter views the light scrape changed 268 and 294 pixels by at least three channel levels, up from 162 and 143. This measures visibility in the image buffer. It cannot establish player recognition. Only Norway has full in-game captures in this comparison. No blinded competitor result or M2 performance claim.

## Reproduction

Run from the repository root with Chromium installed.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/hull213.mjs
node tools/flex213.mjs
# To regenerate the baseline with a local 0.212 build
BUILD=../Abyss-0.212.0.html node tools/grounding213.mjs
node tools/grounding213.mjs
```

[Baseline](evidence/core213/before/report.json) · [Patrol](evidence/core213/play/report.json) · [Model measurements](evidence/core213/models/report.json) · [CPU sample](evidence/core213/cpu.json)

The 1280 × 720 patrol orders 220 m, makes contact at 01:13 and orders ascent at 01:17. Compare at 02:05 with 54 m of clearance. Check the journal against 0.212 and reload paused. Separate simulation tests exercise a light scrape, a sustained contact through repair at 02:27, duplicate samples, replay and reset. Geometry tests check original dimensions, normal lengths, interpolation between ticks, stable paused buffers and exact restoration. No matched moving footage or comparison between repair states in the live exterior yet.

## Release result

All 1,080 tests passed. The standalone build ran offline without script errors. The patrol preserved the journal and grounding state. The revised stern mark remains visible after reload, strongest in the oblique view. The seabed and wake differ slightly between captures.

Linux Node 24 warm CPU updates during a single-section deformation measured 0.66–1.99 ms at p95 across hulls. One update took 15.75 ms. Settled p95 stayed below 0.003 ms. Additional geometry and original position and normal copies cost 658,368–1,065,744 bytes per deformed boat. These figures exclude first allocation, GPU memory, uploads and rendering.
