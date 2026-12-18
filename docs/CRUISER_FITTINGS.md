# Three cruiser deck refits · 18 December 2026

[Period photographs and build steps](NUCLEAR_CRUISERS.md) · [Parent finish study](STEEL_FINISH.md) · [Run record](evidence/cruiser-fittings/results.txt)

In **New patrol → Custom → Coastal drill**, set Transit to Long Beach, California or Virginia. Choose encounter 4 under Advanced. Follow Transit, pause at three seconds and open **Photo → Deck detail**. Check the near pedestal and the deck behind it, then switch to Quarter to judge scale.

Left is #438 and right is the release. The rows show Long Beach, California and Virginia. The same 1440 × 900 patrol frames were reduced to fit each sheet.

![Deck camera pairs](evidence/cruiser-fittings/detail.webp)

## Photo decisions

- **Long Beach CGN-9, 219.8 × 22.3 m.** In the Navy bow photo of 21 June 1989 the upper Mk 10 has a broad footing ahead of the director house. We gave it a clipped rectangular apron and stopped the aft arc before the two stair landings. We also moved a rail clear of the aftermost raft. The box bridge and stacked directors remain recognizable. Their support shadows still look too flat in low light.
- **California CGN-36, 181.7 × 18.6 m.** The 1987 starboard view informed the relationship between the Phalanx, raft shelves and inclined launcher. We rounded the launcher ends from eight facets to sixteen, darkened the collars and opened up the steel frame. The new raft shells have bevels, a horizontal seam and two webbing bands. Three courses of rails return around the gallery corners. The existing Phalanx head and animation are retained.
- **Virginia CGN-38, 178 × 19.2 m.** The 1 November 1985 Cape Henry views show thin red arcs and differently shaped flush covers near the twin rails. We added rectangular and round inserts and an outline around each aft box. The forward and after gun arcs clear the breakwater and deckhouse. The white line aligned with the gun is ambiguous in the photograph. We interpreted it as the barrel and omitted the painted radial stripe. The twin missile arms still lack directional shadows.

The [2 June 2003 Valley Forge close-up](https://commons.wikimedia.org/wiki/File:CG-50_Valley_Forge_Mk_141_Launcher_2003-06-02.jpg) clarifies the cylindrical profiles, paired collars and open frame. It is a later cross-class reference for shape only. The framing, panel positions, strap sizes and muted straw gallery lines are artistic estimates. No photographic pixels are used on the models.

![Quarter camera pairs](evidence/cruiser-fittings/quarter.webp)

## Independent criticism

A blinded internal reviewer scored shuffled detail and quarter views against the [Cold Waters study](COLD_VISUALS.md) and photographic references. Scores describe the first review candidate at 26df25bf. The comparison sheets above use the corrected build.

| Cruiser | Original | Candidate | Strongest improvement |
| --- | ---: | ---: | --- |
| Long Beach | 7.2 (B) | 7.8 (A) | Less dominant paint and a visible footing |
| California | 6.8 (A) | 8.0 (B) | Round tube ends, raft shells and wraparound rails |
| Virginia | 7.3 (B) | 8.1 (A) | Worn arcs and a sense of scale from the covers |

Two independent reviewers spotted light between the diagonal braces under California’s launcher. The geometry passed motion tests because these are fixed parts. A second Blender pass joined both pairs on raised blocks over a common sill. The blind reviewer then confirmed the repair in the crop and the 1440 × 900 frame.

![First pass and corrected support at the same camera](evidence/cruiser-fittings/rack.jpg)

The second reviewer found the equipment and hull numbers easier to pick out than in the supplied Cold Waters still. Cold Waters retained stronger backlit silhouettes and better horizon placement. In all three quarter views, a distant escort appears to float. Check water and fog occlusion in motion before moving any hulls. These are internal visual judgments from limited views.

## Cost and verification

| Cruiser | Near triangles, before → after | Distant triangles, before → after | Side / overhead silhouette overlap at 2.4 px/m |
| --- | ---: | ---: | ---: |
| Long Beach | 61,308 → 66,224 | 32,850 → 34,806 | 99.30% / 99.92% |
| California | 39,826 → 43,782 | 24,696 → 26,772 | 99.33% / 99.92% |
| Virginia | 37,679 → 42,222 | 21,071 → 23,078 | 99.17% / 100% |

The standalone game grew from 48,995,757 to 49,236,792 bytes. Curved tubes carry a real cost at distance. Retain the roll and collar silhouette when reducing the distant profiles. Node pose timings in the run record include concurrent build load. Native GPU frame times remain unknown. Chromium used SwiftShader.

Repeat the Blender, animation, packing, parity, clearance and patrol commands in [the cruiser build notes](NUCLEAR_CRUISERS.md). Include deck-cover.test.js in the focused test command. The packer also regenerates the three deck maps. The new test in cg47.test.js checks the exported paint geometry. Running it against #438 catches the Long Beach line at x = −3.74 m and y = 37.54 m. The new meshes pass. The original mount keys, relative ranges, pivots and ensign pins match, as do all 60 other hull records.

The release passed 326 focused tests, including the new line check, and all 345 checks in a temporary integration against main 3d6f5ebc using the [fleet preview builder](https://github.com/bpuryear/abyss-hunters/pull/403) adapted for #438 and these hulls. All three patrol journals matched the parent in both builds. The complete suite passed 2,139 of 2,140. The clear East estimate in moss-hold.test.js:72 failed on the unchanged parent as well.

All 18 mounts passed the Blender sweep across 289 frames each. The reduced hulls retained 10,404 of 10,404 bearing contacts. The standalone model viewer passed all 51 camera presets, scrub, playback and a 390 px portrait check. It uses the exported GLBs, so compare paint and lighting in the patrol build.
