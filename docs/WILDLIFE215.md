# Wildlife in the patrol exterior · 0.215

[Herring follow-up](SILVER_SHOALS.md) · Close markings, reduced distant geometry and a matched 122° pass.

A moving reference near the camera makes the separation between the boat and the sea floor easier to see. The [art branch](PATROL_WILDLIFE.md) brought 31 cm herring and 2.62 m white-beaked dolphins into the same water as the player. This integration retains its Blender sources, packed geometry, skeletal stroke approximation and two instanced draws. Neither species creates a chart entry or changes the simulation.

## What changed in review

- **Geography.** Four regional patrols can share a single 1987 boat. The chart now determines where North Atlantic animals appear. Iceland and Norway qualify, as does generic open ocean. Mindanao and Sicily do not. A school straddling the coast checks each member against the bottom.
- **Camera.** A remote orbit could put wildlife through the viewed hull. Both species now check clearance relative to the rendered submarine height, including the regional lift flagged in review on PR 43. Only the submerged player view draws these animals. Remote views, transitions away from the boat and Economy gameplay skip the draws. Photo mode already requests full detail regardless of quality.
- **Time.** Animal paths used to start over at zero after loading. They now follow patrol seconds plus the fractional tick. Faster time settings accelerate them. Saves restore the whole tick, with no extra animal state.
- **Continuity.** At the old 120-fish limit, a 20 cm camera-relative translation could drop a fully opaque fish. Increasing capacity to 240 retains the same population and allows more of it into a wide frame. A near-first sort would still evict visible fish.

## Visual comparison

Internal review used the [Cold Waters study](COLD_VISUALS.md), supplied references for composition and the original art captures. These are 1440 × 900 game images. The timed frames sample two seconds at half-second intervals. They cannot establish smoothness at native frame rates.

| Model | Evidence | Criticism and revision |
| --- | --- | --- |
| Herring | [Original](evidence/patrol-life/after-balanced-806.png) · [Revised](evidence/core215/play/balanced-herring.jpg) | Bright identical flanks read like cutouts above the hull. Directional lighting, softer glints and distance haze reduce contrast. Distant fish still resemble particles. |
| Dolphins | [Original](evidence/patrol-life/after-balanced-304.png) · [Start](evidence/core215/play/balanced-dolphins.jpg) · [0.5 s](evidence/core215/play/balanced-live-1.jpg) · [1 s](evidence/core215/play/balanced-live-2.jpg) · [1.5 s](evidence/core215/play/balanced-live-3.jpg) · [2 s](evidence/core215/play/balanced-live-4.jpg) | Shared sun and pale flanks make the near silhouettes readable. A tail initially grazes the bow in projection. The pod separates by the first half-second frame. Thin flukes remain hard to follow and screen motion reverses relative to the boat after one second. These samples do not resolve stroke cadence. |

## Measurements

The [incoming code](evidence/core215/before.json) saturated the fish draw in 254 of 7,200 moving frames and lost five high-opacity interior fish between consecutive samples. [Revised code](evidence/core215/cpu.json) peaked at 133, never saturated and lost zero in that probe. This checks for a nearby instance in the following frame. It does not establish identity or test occlusion.

Combined travel updates took 0.085 ms at p95 on Linux Node 24. The single dolphin setup sample took 21.02 ms, enough to warrant a cold-frame GPU test. These are CPU calls with a Norwegian Sea grid. Mac performance and long-session stability are unmeasured.

## Reproduction

Run with Chromium and the 0.214 standalone file beside the repository. The comparison command writes full PNGs to the local results directory. The [orbit log](evidence/core215/orbit.json) retains their hashes. The [gameplay run](evidence/core215/play/report.json) uses ordinary controls and compares a paused 1408 × 530 crop twice.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/life215.mjs
BEFORE=../Abyss-0.214.0.html AFTER=dist/Abyss.html node tools/fauna/patrol.mjs --short
node tools/life-cost215.mjs
```

## Release check

All 1,100 tests passed. The 6,165,390 byte offline build includes both meshes and the fflate license. It ran with no external requests. Both Economy pairs at 274° and 305° matched 0.214 byte for byte. The two Balanced comparisons changed. The 124° scene crop stayed byte-identical across two paused seconds. These results cover the sampled angles only.
