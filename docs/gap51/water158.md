# Water column · 0.158

**Scope** · New ordinary Open ocean starts, including quick start and planner. Existing saves, sealed watches, other modes and AI vessels retain their earlier rules. The game still has timed objectives. This release does not add an unrestricted free-roam mode.

## What changed

The old chart suggested relief, while grounding only occurred inside marked circles. Drawing a textured flat bottom would have left that disagreement intact. One deterministic fictional depth field now supplies the contour chart, waypoint soundings, near-camera mesh and hull clearance. Chart intervals vary from 50 to 5 m with zoom. The camera uses a 3 m floor margin. The mesh reuses overlapping rows and columns as the camera moves.

The helm shows current, keel clearance, the hull's pressure limit and accumulated stress. In Brief, compare flow at 38 and 150 m. An order there holds the clock. Stopping the engines leaves the boat drifting. The profile varies with weather and seed and turns smoothly with depth. It is uniform across the map and constant over time.

The boat samples the bottom amidships and 35 m fore and aft, with a 5 m keel allowance. Rotating on a slope can change clearance. Contact stops descent and a deeper order remains active. Scraping costs hull condition according to speed and penetration. The pressure limit starts at 165 m at full condition and drops with damage. Time beyond that limit builds stress. Returning within it relieves stress. At full stress, continued excess depth damages the hull.

The forecast runs the same motion and pressure updates on a copy. It marks the first hazard and stops before sampling a fatal tick. During review the first version could project an arrival after a loss. The next revision inadvertently hid the hazard on a lethal first contact. Both cases now have regression coverage. An old ETA fallback attributed a missing arrival to speed. The revised display identifies the forecast hazard.

## Evidence

- Run `node --test *158.test.js` for 24 focused checks. Terrain coverage includes 16,641 world points, 641 overlapping bank positions and 1,465 depth and location combinations. The slope test rotates a vessel at fixed position. The mesh test compares sampled vertices to the depth field within 1 mm across 15 camera transforms, including grid shifts, teleports and changing banks. It does not establish accuracy between vertices.
- Version 20 journals reconstruct drift and accumulated stress. A test saves a loaded hull, restores it and compares a further minute. Older ordinary and sealed version 15 inputs remain on their original rules.
- Run `npm run offline` then `OUT=docs/evidence/core158/ui node tools/open158.mjs`. The [1280 × 720 browser check](../evidence/core158/ui/report.json) uses actual controls with an accelerated clock. Compare the [chart](../evidence/core158/ui/chart.jpg), [Brief](../evidence/core158/ui/layers.jpg), [150 m dive](../evidence/core158/ui/deep.jpg), [restored chart](../evidence/core158/ui/restored.jpg) and [pressure warning](../evidence/core158/ui/pressure.jpg).
- Run `node tools/seabed158.mjs` for matched 1440 × 900 WebGL views. These are synthetic renderer poses with the feature off and on in the same renderer. They isolate presentation from gameplay.

| View | Earlier appearance | Revised seabed |
|---|---|---|
| Quarter, 201 m depth, 15.64 m clearance | [Off](../evidence/core158/bed/quarter-legacy.png) | [On](../evidence/core158/bed/quarter-terrain.png) |
| Beam, 172 m depth, 44.64 m clearance | [Off](../evidence/core158/bed/beam-legacy.png) | [On](../evidence/core158/bed/beam-terrain.png) |

## Criticism and remaining gaps

An independent agent reviewed the seabed using the [Cold Waters composition study](../COLD_VISUALS.md). The first material lost the lower bow against dark sediment and the repeating sand bands drew attention. After two revisions the reviewer found the hull readable from both angles and smaller patches more convincing. The contact shadow still blends into the sediment. The beam view remains dark. Altitude is difficult to judge from the exterior alone. Fine bands and patch edges need moving-camera evaluation for shimmer.

Another reviewer checked the helm in the running game. All three readouts fit at 1280 × 720. The initial alarm mixed a future bottom conflict with the present clearance colour. The revised readout only highlights a small current gap. At maximum depth the thumb can obscure a narrow part of the bottom marker. Sidebar space for wrapped log entries remains tight.

The 8 m mesh and three contact samples approximate continuous hull contact. Pressure acts on overall hull condition. Vessel-specific dimensions, persistent local pressure damage, moving comparisons, independent human play, M2 performance and extended-session verification remain open. No external game comparison win is claimed.
