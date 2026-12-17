# Twelve North Atlantic crossing vessels

[Four-era fleet](FOUR_ERAS.md) · The roster now has 38 selectable crossings, including the original twelve. See the new rebuild instructions for the complete register.

[Scale study #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [comparisons #8](https://github.com/bpuryear/abyss-hunters/issues/8) · [first wave of the proposed register](https://github.com/bpuryear/abyss-hunters/pull/199)

[Scheduled Iowa and its animated battery](IOWA_BATTERY.md) · Encounter 5 with Scheduled traffic retains a separate exterior from the twelve optional crossings.

## Try the crossing

Choose New patrol → Custom → Coastal drill. Set [Transit vessel](evidence/atlantic12/setup.jpg) and press Start. In the exterior, open Stations → Contacts, select Transit and close the station. The camera follows the named vessel. Press P for photo mode. Choose Broadside or Quarter, then Escape to leave. V takes you back to the chart. For the captured light, use Advanced → Scenario ID 5 → Review briefing before Start.

Only the public scheduled crossing changes. Sable remains player-controlled. A selected submarine transits on the surface. The ship's length feeds the existing closure calculation, wake and camera readout. The original schedule applies by default. A selected class is an allowlisted opening entry in the same-build journal. No changes to the standard region arrays, faction AI, player orders or campaign. This is a fictional gathering of 1980s art subjects. Each model represents a class impression, with illustrative details and markings.

## What changed in review

The broadside camera sometimes lost the low profile of a surfaced boat in foreground swell. Compare [first trial](evidence/atlantic12/before.jpg) with [revised trial](evidence/atlantic12/after.jpg). At the same orbit distance the broadside photo preset now looks down slightly more on selected surfaced models. A grazing sky reflection follows the painted normals. Common scale remains unchanged. The filmstrip shows [Tango and Spruance underway](evidence/atlantic12/motion.jpg).

The first independent reviewer compared [initial](evidence/atlantic12/v1.jpg) and [revised](evidence/atlantic12/v2.jpg) renders, the in-game trials and the [Cold Waters](COLD_VISUALS.md) and [Sea Power](SEA_VISUALS.md) studies. [Individual critiques](evidence/atlantic12/critique.md) favor eight revised versions, with a slight preference for the earlier Type 42 tower and three undecided. The first sheet lacks Sovremenny. Keep the corrected Type 42 length, period number and new deckhouse. The tower is legible against the game sky. Revisit flat lighting across the orange decks and repeated seams on the larger gray sides.

A second independent agent saw only the paired in-game broadside images with A/B order randomized per boat. It picked Los Angeles A, Sturgeon A and Swiftsure B, all revised, and Foxtrot B, the original. Foxtrot's fine upper shapes separated better from the brighter sky before the change. Keep this loss for the next glare test. The comparison changes both viewing elevation and surface lighting, so it cannot isolate either effect. No human panel or external game benchmark is claimed.

## Matched captures and geometry

Each row links to an actual 1440 × 900 game capture. Triangle counts are per model. Distant detail omits entire disconnected fittings up to 1.2 m across each axis, reusing the vertex buffer. Economy mode and distances from 650 m use that range. Full detail restores the complete index. The total falls from 183,364 to 120,324 triangles. The lowest measured side or top silhouette intersection over union was 99.35% at 2.4 pixels per metre. [Per-model measurements and export hashes](evidence/atlantic12/metrics.json).

| Model | Full | Distant | Main visual check |
| --- | ---: | ---: | --- |
| [Los Angeles](evidence/atlantic12/losangeles-quarter.jpg) | 15,168 | 11,628 | Smooth upper curve in glare |
| [Sturgeon](evidence/atlantic12/sturgeon-quarter.jpg) | 16,632 | 12,168 | Wider casing and revised hatch paint |
| [Swiftsure](evidence/atlantic12/swiftsure-quarter.jpg) | 15,604 | 11,884 | Cooler shoulder highlight |
| [Foxtrot](evidence/atlantic12/foxtrot-quarter.jpg) | 12,716 | 6,696 | Paint boundary and thin upper lines |
| [Tango](evidence/atlantic12/tango-quarter.jpg) | 11,064 | 5,876 | Casing height above the swell |
| [Oscar I](evidence/atlantic12/oscar-quarter.jpg) | 12,232 | 8,364 | Broad upper curve and visible facets |
| [Oliver Hazard Perry](evidence/atlantic12/perry-quarter.jpg) | 14,716 | 9,236 | Bow fairing attached, larger numeral |
| [Spruance](evidence/atlantic12/spruance-quarter.jpg) | 19,572 | 12,596 | Bow fairing attached, working deck detail |
| [Type 42](evidence/atlantic12/type42-quarter.jpg) | 18,672 | 10,995 | Short hull and D88 marking |
| [Type 22](evidence/atlantic12/type22-quarter.jpg) | 18,932 | 11,555 | F88 and distinct aft profile |
| [Udaloy I](evidence/atlantic12/udaloy-quarter.jpg) | 14,312 | 10,017 | Open space between upper structures |
| [Sovremenny](evidence/atlantic12/sovremenny-quarter.jpg) | 13,744 | 9,309 | Raised deck contrast |

## Evidence and limits

See the [photo index](evidence/atlantic12/sources.md) and [additional photographs](evidence/atlantic12/supplement.md). The two searches produced 14 inspected reference views across twelve subjects plus catalog leads. Several are sister ships or from other dates. Most secondary photographs lack verified capture dates and the Oscar photograph does not distinguish the variant. Verify each named hull and fit against dated primary material before using this batch as a 1984 historical register. No third-party photographs are included.

Blender sources use metres, +Y forward and +Z up. GLBs use −Z forward and +Y up. These are rigid, vertex-painted meshes with projected UVs that can overlap. A unique baked texture sheet would need a dedicated unwrap. Game motion comes from the simulation clock, waves, hull pose and wake, with no skeletal animation or moving deck equipment. The existing weathering hook supports wear and damage states. These crossing subjects have no new combat actions. The packed data adds about 2.7 MiB to the application before transport compression. One selected hull decodes on first use. Check first focus, frame pacing, wake shimmer and the distance transition on the target Mac. Software rendering cannot establish target FPS.

## Reproduce

Use Blender 4.3.2, Node 24 and the repository dependencies. The packer uses the existing mesh format. The assembled scene is optional and independent of the game build.

```sh
sh tools/eras/rebuild.sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/scene/assemble.py
node tools/pack-naval.mjs tools/atlantic12/models
node tools/check-naval.mjs tools/atlantic12/models
npm test
npm run build
npm run offline
node tools/sea-trials.mjs
```

[Blender reopen check](evidence/atlantic12/verification.json) includes geometry, vertex paint hashes, framing and model separation. A second export from the generators reproduced the packed game data byte for byte. All 1,425 tests passed, including the 25 new checks. Each class completed two ten-second replay round trips, with a different scenario and route in the second. Offline Chromium with software WebGL ran the twelve fresh departures, selected each ship, advanced time, took photos and returned to the chart. Save validation uses the journal codec, separate from browser rendering.

An independent compact check at 960 × 600 also selected Perry and Oscar I in the same browser session with the default scenario. Both matched the selected model and length, stayed in view underway, opened the two photo angles and returned to chart without a browser error or observed text overlap. The Transit row can have a different ID in each scenario.
