# Puffin at inspection distance

Neither reviewer of [the first convoy release](CONVOY216.md) picked the detailed tug underway. At about 130 pixels across, the cabin merged with the swell. We tried lighter paint and new fittings at the old distance, a shorter orbit with the old model, then both changes together. Framing made the biggest difference.

![Quarter view at standard and closest zoom before and after](evidence/workboat/compare.jpg)

## The camera

The normal solo view treated a 42 m tug like a 148 m liner. Open ocean now takes convoy dimensions from the same source as the chart. Solo orbit distance scales with hull length to the two-thirds power, capped at the liner distance. Small vessels still read as smaller. At the beam preset Puffin moves from 181.78 to 78.5 m before aspect correction. The beam view of the hull occupies roughly 40% of the image width instead of 17%. The model retains its size.

A first pass cut off the mast at full zoom in a swell. Easing the last part of the wheel travel leaves a closest orbit of 49.86 m. The projection test covers every vertex at 91 integer seconds, five presets and two zoom positions in the 1987 quick start. The worst margin at 16∶9 went from −6.66% to +3.69%. That check excludes free drags, HUD overlap and other weather.

The [before](evidence/workboat/before.json) and [after](evidence/workboat/after.json) captures use Chromium at 1440 × 900, Balanced, on the same clock. Both Fjord images have identical hashes across versions. Match scale retains a shared camera. With just the camera change the matched Puffin image was also identical. The [live check](evidence/workboat/underway.json) resumes at 1×, runs four seconds and returns to photo mode with the original helm orders.

![The revised tug under way with the patrol interface](evidence/workboat/puffin-live.jpg)

## Model and critique

Puffin is an original fictional twin-funnel salvage tug. Blender uses metres, +Y forward and Z up with the waterline at zero. GLB faces −Z with Y up. The 42.338 × 11.552 m envelope includes the fenders. Draft remains 3.8 m and the mast reaches 17.76 m. A second Blender 4.3.2 export reproduced the GLB byte for byte. No degenerate triangles or collapsed UV faces were found. The packed patrol mesh drops UVs and uses vertex colours, procedural finishes and a deck height map.

The warmer wheelhouse, orange trim and curved ventilators separate the decks from dark water. Rounded life raft cases sit on cradles with straps. The aft ladder opening and rescue rings break up the rail. Independent review against the [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies caught work lights that appeared to float. Visible feet and yokes cost 32 triangles. The lamps are static. Five broad height blockers add subtle shading around raised structures.

Two internal reviewers saw nine still pairs with release labels hidden. The table covers the first art pass, before the lamp and glass revisions. It measures preference within Abyss only.

| Comparison | Views | New | Previous | Tie |
| --- | --- | ---: | ---: | ---: |
| Art alone at closer distance | Beam, quarter, closest | 6 | 0 | 0 |
| Art and camera together | Beam, quarter, closest | 5 | 1 | 0 |
| Art alone at old distance | Underway, forward oblique | 3 | 0 | 1 |
| Shared scale | Beam | 1 | 0 | 1 |

One reviewer preferred the surrounding sea at the former maximum zoom. A second material pass improved close-up pane variation but lost the reflected sky at medium distance. The final mix restores half the old reflection. An independent reviewer preferred keeping it, especially at closest zoom. The wide shot still gains little. Remaining defects include pristine paint, aliasing on rails and a hard edge where foam meets the hull.

## Cost and reproduction

| Metric | Main at 36b2369 | Revision |
| --- | ---: | ---: |
| Detailed triangles | 22,712 | 24,660 |
| Packed vertices | 33,597 | 36,491 |
| Retained geometry and texture bytes | 1,041,733 | 1,125,771 |
| Offline HTML bytes | 7,846,730 | 7,894,709 |

One indexed mesh remains. Dropping distant rigging leaves 21,884 triangles. The cheaper 9,324-triangle tug stays available for group and Economy rendering.

The first Linux Node 24 [before](evidence/workboat/cpu-before.json) and [after](evidence/workboat/cpu-after.json) comparison showed a median construction cost increase from 4.00 to 5.48 ms of thread time. [Five more pairs](evidence/workboat/repeats.json) alternated which revision ran first in fresh processes. The median of their medians was 4.00 against 4.01 ms, with one revised run at 7.33 ms. Wall medians were 4.62 and 4.75 ms. Setup can still hitch. GPU upload, frame pacing and native M2 performance remain unmeasured.

Run from the project root with Node 24 and Chromium. To regenerate the art first, follow the three Blender exports and bake in [the convoy instructions](CONVOY216.md#reproduction). Save the main branch offline build outside the checkout before comparing.

```sh
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
BUILD=../before.html OUT=results/workboat/before node tools/workboat-play.mjs
OUT=results/workboat/after node tools/workboat-play.mjs
OUT=results/workboat/after node tools/convoy-cost216.mjs
OUT=results/workboat/convoy node tools/convoy216.mjs
```

All 1,126 tests passed. Production and offline builds passed with the existing large chunk warning. Standalone Chromium recorded no external requests or script errors.
