# Regional sandbox · 0.164

Select **Open ocean** for Norway. For a different coast, use **Scenario setup → Standard battle → Area chart**, choose a country, then choose **Use** and begin. Clicking a tab alone previews the region. All four regions keep the same fictional 1987 patrol and fleet. This change applies to new standard Open ocean sessions. Special assignments, campaigns and older journals retain their original rules. Depth practice remains a separate synthetic exercise.

## Terrain

The [GEBCO-derived grid](RELIEF_SOURCE.md) supplies signed elevation in metres for the local 3D bottom, shoreline, camera floor, live chart, current-order projection and pressure model. It also determines which starting positions are valid for ships and coastal sites. The regional preview is still Natural Earth at 1:10 million. It can differ from the in-game chart. The ocean is a modern approximation. Neither the elevation data nor the projection establishes what a historical port looked like.

The [older Norway patrol](evidence/core164/baseline/under.jpg) used procedural seabed relief and an angle-preserving compressed coast. The new [underwater view](evidence/core164/sea/under.jpg) and [surface view](evidence/core164/sea/southeast.jpg) use metric terrain. The visible horizon mesh spans 89 km about the departure. Its 250 m vertices sample a 500 m interpolated grid. Upstream cells cover roughly 1.85 km north to south and can mix survey and estimated terrain. The [independent comparison](../tools/geography/check/README.md) with NOAA ETOPO2v2g found 92.1% marine/land agreement and a 51 m median absolute elevation difference across 5,863 samples around Norway. This checks gross orientation and scale. The sources can share underlying data.

Sable checks keel clearance at the bow, centre and stern. Hull pressure still depends on actual depth and hull condition. Movement onto dry ground, uncovered terrain or water too shallow for a surfaced hull stops the boat. Ships starting at invalid positions move to a valid point found by a deterministic ring search. A blocked moving ship can turn back. Timetabled traffic can pause until its next valid placement. This does not provide full coastal route planning.

| Region | Starting clearance at 38 m depth | Live chart |
|---|---:|---|
| Norway | 63 m | [Vesterålen](evidence/core164/regions/2-overview.jpg) |
| Iceland | 45 m | [Reykjanes](evidence/core164/regions/0-overview.jpg) |
| Philippines | 2,157 m | [Mindanao](evidence/core164/regions/1-overview.jpg) |
| Italy | 1,758 m | [Eastern Sicily](evidence/core164/regions/3-overview.jpg) |

## Ownership and disclosure

**Your boat · Sable** identifies the helm. **Observing AI** identifies an external camera on another ship. The return button and Home restore Sable's camera. Orders remain with Sable. Selection and camera focus are separate.

At [departure](evidence/core164/watch/start.jpg) the public roster includes transit traffic. Civilian convoys also remain visible. Other contacts require an active watch report. Sonar, Periscope and Visual are fictional station choices. A seed-dependent card order determines which unit a station reports next. The crew works for 12 simulation seconds and the reported track stays current for 180 seconds. Stations can report overlapping units. They do not model physical visibility, line of sight, identification accuracy or acoustic propagation. An assignment may name an objective before a position is available.

The [chart](evidence/core164/watch/contact.jpg), roster, exterior subjects and automatic camera cuts consume a filtered view. An [observed unit](evidence/core164/watch/observer.jpg) drops off the [chart at expiry](evidence/core164/watch/expired.jpg). If the camera loses its subject, it returns to Sable. Journals 23 through 26 reconstruct the region and watch actions. Version 22 retains its procedural floor.

## Review and reproduction

A first pass put some ships ashore. The placement tests now cover all four regions. The first [surface pass](evidence/core164/sea/before/southeast.jpg) left a gap under distant terrain. Extending the outer water surface closed that gap. A second review flagged a marker beneath the chart legend, so the legend now moves when disclosed vessels occupy its footprint. The high-contrast wave crests can still hide the surfaced hull and low coastal silhouettes remain subtle.

Run from the repository root using Chromium, Node and the installed dependencies. The browser scripts use a controlled clock and the offline artifact. These are scripted checks. They do not measure M2 performance or establish results against another game.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/regions164.mjs
node tools/watch164.mjs
node tools/sea164.mjs
BUILD=../Abyss-0.163.0.html OUT=docs/evidence/core164/baseline node tools/sea164.mjs
```

[Regional launches](evidence/core164/regions/report.json) · [Watch and ownership](evidence/core164/watch/report.json) · [3D views](evidence/core164/sea/report.json)
