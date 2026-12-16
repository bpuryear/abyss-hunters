# Norwegian Sea fleet · 1987

[Roadmap and handoff](ASSET_ROADMAP.md) · [Sandbox issue](https://github.com/bpuryear/abyss-hunters/issues/3) · [Reference study](COLD_VISUALS.md)

Four contacts now have distinct exterior art in the existing roster. A fifth ship, Haldor, is a fictional repair tender for studio review. Fort Grange remains a stores ship. These are original period impressions at the game's dimensions. The models do not establish historical accuracy.

## What the player sees

The original submarine pair shared one profile. Changing the paint alone left nearly identical silhouettes. Separate station curves, casings, sail sections and tapered stern surfaces give them different proportions. Common finish and damage shaders remain in place. On the surface, two purpose-built sets of deck fittings replace a partly detailed tanker and a generic freighter. Joining opposed deck stations prevents the raised bow from lifting the entire working deck.

| Contact and scale | Earlier beam | Revised beam | Second view | Normal observer |
| --- | --- | --- | --- | --- |
| Victor III · 106 × 11 m | [Before](evidence/atlantic-fleet/prior/C04-beam.jpg) | [After](evidence/atlantic-fleet/final/C04-beam.jpg) | [Quarter](evidence/atlantic-fleet/final/C04-quarter.jpg) | [Petrel](evidence/atlantic-fleet/patrol/victor-iii.jpg) |
| Oberon · 90 × 8 m | [Before](evidence/atlantic-fleet/prior/P9-beam.jpg) | [After](evidence/atlantic-fleet/final/P9-beam.jpg) | [Raised](evidence/atlantic-fleet/final/P9-raised.jpg) | [Transit](evidence/atlantic-fleet/patrol/oberon.jpg) |
| Boris Chilikin · 162 × 21 m | [Before](evidence/atlantic-fleet/prior/C05-beam.jpg) | [After](evidence/atlantic-fleet/final/C05-beam.jpg) | [Quarter](evidence/atlantic-fleet/final/C05-quarter.jpg) | [Kelda](evidence/atlantic-fleet/patrol/boris-chilikin.jpg) |
| Fort Grange · 185 × 24 m | [Before](evidence/atlantic-fleet/prior/P7-beam.jpg) | [After](evidence/atlantic-fleet/final/P7-beam.jpg) | [Raised](evidence/atlantic-fleet/final/P7-raised.jpg) | [Transit](evidence/atlantic-fleet/patrol/fort-grange.jpg) |
| Haldor · 142 × 21 m hull | New study | [Beam](evidence/atlantic-fleet/tender/Haldor-beam.jpg) | [Working deck](evidence/atlantic-fleet/tender/Haldor-raised.jpg) | [Studio rig](evidence/atlantic-fleet/rig.jpg) |

The tender borrows a ship track only inside the isolated rendering tool. No roster or simulation changes ship with it. Its launch projects beyond the nominal beam. An alongside check is still needed. No new weapon mechanics, sensor behavior or damage states.

## Review record

Two independent reviewers saw anonymous A/B labels with the candidate side varied by ship for the four replacements at 1440 × 900. Both received the reference study and earlier game imagery. Each ranked two ships. All four new silhouettes won their respective comparison. This is an internal preference check with one blind vote per ship. No commercial game was measured. A separate tester reviewed all four at normal observer zoom.

| Model | Criticism and second pass | Remaining weakness |
| --- | --- | --- |
| Victor III | The swept sail won, but the first pass lost the scale marks. Restored flank detail, softened the deck edge and swept the tail. | At about 300 px across, the underside and lower tail fade into blue water. Fine shoulder marks repeat. |
| Oberon | Grouped the regular slots and softened the angular casing ends. Kept the high brow and quieter contrasting sail mark. | A faceted bow remains. At about 240 px in calm water, waves cover the lower contour. |
| Boris Chilikin | Separated overlapping hose loops, added forward glazing, varied deck fittings and deepened shadows. The profile reads as an oiler at about 480 px. | Thin lines disappear against waves. The foredeck house still looks flat from above. |
| Fort Grange | Slimmed and staggered the uprights. Darkened the roof, added vents, access door and hatch relief. Strongest gameplay change at about 550 px. | Older heavy frames were easier to see from afar. Very dark hatch sides and overlapping crane tips remain. |
| Haldor | Two reviewers called out repeating workshop bays. Added doors, louvers, darker skylights and contact shading. A separate animation review checked six samples of the [hook](evidence/atlantic-fleet/hook.jpg) and [pennant](evidence/atlantic-fleet/flag.jpg). | Bright bridge roof, subdued pennant and flat reel shadows. The hanging block swings about nine screen pixels in this studio framing. It stays attached and clears the deck. |

A reviewer sampled the four-ship orbit twice per second. Surface profiles held up against sunset. Dark underwater edges remain the priority. The continuous white waterline, repeated hull seams, shared Transit heading, and possible fine-line shimmer at the distance transition remain open. The initial test run caught a detail-flag regression on the two submarine variants. Removing the player flag from the selection of those profiles fixed it without changing the existing assertion.

## Cost and animation

| Mesh | Earlier triangles | Near | Distant | Position, normal and color bytes |
| --- | ---: | ---: | ---: | ---: |
| Victor III | 1,992 | 1,768 | 1,768 | 190,944 |
| Oberon | 1,992 | 2,044 | 2,044 | 220,752 |
| Boris Chilikin | 5,344 | 8,898 | 6,030 | 960,984 |
| Fort Grange | 4,184 | 8,398 | 4,770 | 906,984 |
| Haldor | — | 8,358 | 5,750 | 902,664 |

Each game hull remains one mesh and material. The 14 matched scenes stayed at three or four total draws. Below 1.15 projected pixels per metre the renderer skips fine rigging and pennants. This saves triangles and animation work, while retaining the full buffers. At near range two attributes change for 144 corners, 3,456 bytes per cloth update. The fixed edge, repeatability, two-second loop and distance restoration have regression tests. A warm Linux Node 24.22.3 run measured median CPU times of 0.94, 1.75 and 1.75 microseconds per update for Boris Chilikin, Fort Grange and Haldor respectively. Nine batches of 5,000 updates per ship. GPU uploads, rendering, Mac performance and crowded-scene frame time remain unmeasured.

The game builds the geometry directly. Blender 4.3.2 exports editable welded hull meshes with per-corner paint, retained normals and overlapping four-metre tiled UVs. There is no unique texture bake. GLB uses +X starboard, +Y up and −Z forward. Blender uses +X starboard, +Z up and +Y forward. One unit equals one metre. The surface models include shape-key cloth. Only the tender export adds the separate pivoted hoist and a six-second cycle. Play both clips together. The in-engine studio stills show a fixed hook. The submarines are static meshes with movement supplied by the game.

## Reproduction

Use the repository dependencies, Chromium and Blender on PATH. Set CHROME for a nonstandard Chromium path. Tested code revision 0de5b0c on e83cc2d. All 1,306 tests passed. Production build, offline build, standalone check, [helm](evidence/atlantic-fleet/patrol/helm.json) and observer routes passed. The observer script serves the local standalone from memory with networking disabled. It pauses Coastal drill in calm conditions on scenarios 1 and 53, then uses visible roster controls.

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
OUT=/tmp/helm WIDTH=1440 HEIGHT=900 node tools/sea164.mjs
OUT=/tmp/patrol node tools/atlantic-patrol.mjs
BASE=e83cc2d OUT=/tmp/prior node tools/atlantic-units.mjs --before
PAIR=/tmp/prior OUT=/tmp/final node tools/atlantic-units.mjs
UNITS=Haldor OUT=/tmp/tender node tools/atlantic-units.mjs
FILM=1 OUT=/tmp/film node tools/atlantic-units.mjs
ffmpeg -framerate 24 -i /tmp/film/frame-%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 fleet.mp4
node tools/atlas1987.mjs /tmp/atlas
node tools/check-atlas1987.mjs /tmp/atlas
node tools/atlantic-cost.mjs
```

The [before](evidence/atlantic-fleet/prior/report.json), [after](evidence/atlantic-fleet/final/report.json) and [studio](evidence/atlantic-fleet/tender/report.json) reports cover one synthetic public track per page under the production renderer. The baseline substitutes only the earlier historical mesh source. Pairing verifies the same lens, pose, distance of 1.04 hull lengths, speed, depth and time. The reports describe original JPEG captures. The checked-in images have a second compression pass. All 18 final stills matched the pre-camera-update capture hashes. The [round trip](evidence/atlantic-fleet/geometry.jsonl) checks geometry, colors, normals, UV finiteness and every 24 Hz clip sample in Three.js.

## Review correction · Haldor hoist

The first export selected 76 triangles for the moving assembly. That estimate omitted the rod caps, leaving part of the suspension fixed. The earlier cloth and hook rotation checks missed this defect. The generator now records the actual group boundaries as the mesh is built. All 108 triangles move together. The GLB check measures both upper rings relative to the pivot and both lower rings relative to the block at every one of the 145 samples. The old file fails the new check. The four patrol GLBs are unchanged.

An independent reviewer checked the [two swing limits and midpoint](evidence/atlantic-fleet/hoist.jpg) in the updated viewer. Both lines stay attached. The added regression also checks the four six-point rings before export. The branch passed 1,307 tests, the production and offline builds, and the standalone smoke test.
