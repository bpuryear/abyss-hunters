# Norwegian Sea fleet · 1987

[Roadmap and handoff](ASSET_ROADMAP.md) · [Sandbox issue](https://github.com/bpuryear/abyss-hunters/issues/3) · [Reference study](COLD_VISUALS.md)

Four contacts now have distinct exterior art in the existing roster. Haldor and Kestrel are fictional naval studies for studio review. Fort Grange remains a stores ship. These are original period impressions at the game's dimensions. The models do not establish historical accuracy.

## Kestrel utility launch

Kestrel is a fictional 12.46 × 3.44 m naval launch for the 1987 Norwegian Sea study. The same hull, cabin and working deck appear as a standalone model and as part of Haldor. Both remain outside the roster. The hull has a raked stem, tapered transom, projecting rubber rail and a dark waterline. The cabin sits between the rising bow rail and an open well with paired slatted seats, a striped life ring and a locker. The roof carries the fictional number 12.

![Kestrel underway with Haldor astern in a separate Three.js presentation](evidence/atlantic-fleet/launch/harbor.jpg)

The harbour scene uses the Blender GLBs, a tracking camera, procedural mountains, wave motion, a reflected view and a wake. The two hulls move on authored curves. This scene uses its own lighting and water. The tender's swinging block and pennant are separate export clips, held still in the harbour framing. The small boat stays fixed in the davits on the tender mesh.

### Gallery review

[Old launch above, Kestrel below](evidence/atlantic-fleet/launch/design.jpg) · [First treatment left, revised support and shading right](evidence/atlantic-fleet/launch/falls.jpg)

Seven stacked shapes used to fill the port gallery. A blind reviewer preferred the new shape in all four 1440 × 900 game-renderer pairs. The sheer line and rubber rail defined the bow at broadside. Seats and framed glass helped establish human scale at close range. Two thick black falls looked like rigid posts. A second pass replaced each with two thinner lines, an upper pulley block and a lower fitting, and darkened the deck beneath the seats and cabin. A second blind reviewer preferred those changes in all three close views, with a tie on broadside. An oversized title in the separate harbour viewer obscured the tender. A smaller title now sits below the launch.

The [prior](evidence/atlantic-fleet/launch/prior.json), [first](evidence/atlantic-fleet/launch/first.json) and [final](evidence/atlantic-fleet/launch/final.json) views use the same public ship track on a private render page. The checks hold time, orientation, target, distance, lens and viewport fixed. Scene draw counts remained four on port, gallery and aft, five on bow. The three inspection views aim at a local point on the rolled tender. The [Cold Waters study](COLD_VISUALS.md) and [existing Fort Grange observer](evidence/atlantic-fleet/patrol/fort-grange.jpg) supplied composition context. Both votes are internal comparisons.

| Model | Near triangles | Distant triangles | Attribute bytes |
| --- | ---: | ---: | ---: |
| Haldor at 5bacca0 | 8,358 | 5,750 | 902,664 |
| Haldor first revision | 10,070 | 7,102 | 1,087,560 |
| Haldor final | 10,322 | 7,354 | 1,114,776 |
| Kestrel alone | 1,928 | 1,928 | 208,224 |

The four patrol GLBs matched their previous exports byte for byte. The standalone HTML grew by 129 bytes. The standalone launch has no distance reduction. The extra tender cost and possible shimmer in the fine lines need a moving hardware check. The port gunwale reaches 13.52 m from the tender centreline, 3.02 m beyond its nominal hull. The launch is 0.335 m clear of the nearest davit post using the widest section. Its keel clears the gallery rail vertically. The static checks do not establish clearance for a second ship alongside or a lowering animation.

### Reproduce the study

Run from the checkout with Chromium, Blender and FFmpeg on PATH. Use CHROME for a custom Chromium executable. The [export checks](evidence/atlantic-fleet/launch/export.jsonl) compare every corner of each mesh and verify the existing animation samples. Game and GLB use +X starboard, +Y up and −Z forward. The Blender files use +X starboard, +Z up and +Y forward. The origin is at the waterline for standalone Kestrel. UVs tile every four metres and overlap.

```sh
node --test atlantic-fleet.test.js
UNITS=Haldor LAUNCH=1 OUT=/tmp/gallery-old node tools/atlantic-units.mjs --before
UNITS=Haldor LAUNCH=1 PAIR=/tmp/gallery-old OUT=/tmp/gallery-new node tools/atlantic-units.mjs
node tools/atlas1987.mjs /tmp/atlas
node tools/check-atlas1987.mjs /tmp/atlas
OUT=/tmp/harbor node tools/harbor-study.mjs /tmp/atlas
ffmpeg -framerate 24 -i /tmp/harbor/%03d.jpg -vf format=yuv420p -c:v libx264 -crf 16 -movflags +faststart Harbor.mp4
```

## What the player sees

The original submarine pair shared one profile. Changing the paint alone left nearly identical silhouettes. Separate station curves, casings, sail sections and tapered stern surfaces give them different proportions. Common finish and damage shaders remain in place. On the surface, two purpose-built sets of deck fittings replace a partly detailed tanker and a generic freighter. Joining opposed deck stations prevents the raised bow from lifting the entire working deck.

| Contact and scale | Earlier beam | Revised beam | Second view | Normal observer |
| --- | --- | --- | --- | --- |
| Victor III · 106 × 11 m | [Before](evidence/atlantic-fleet/prior/C04-beam.jpg) | [After](evidence/atlantic-fleet/final/C04-beam.jpg) | [Quarter](evidence/atlantic-fleet/final/C04-quarter.jpg) | [Petrel](evidence/atlantic-fleet/patrol/victor-iii.jpg) |
| Oberon · 90 × 8 m | [Before](evidence/atlantic-fleet/prior/P9-beam.jpg) | [After](evidence/atlantic-fleet/final/P9-beam.jpg) | [Raised](evidence/atlantic-fleet/final/P9-raised.jpg) | [Transit](evidence/atlantic-fleet/patrol/oberon.jpg) |
| Boris Chilikin · 162 × 21 m | [Before](evidence/atlantic-fleet/prior/C05-beam.jpg) | [After](evidence/atlantic-fleet/final/C05-beam.jpg) | [Quarter](evidence/atlantic-fleet/final/C05-quarter.jpg) | [Kelda](evidence/atlantic-fleet/patrol/boris-chilikin.jpg) |
| Fort Grange · 185 × 24 m | [Before](evidence/atlantic-fleet/prior/P7-beam.jpg) | [After](evidence/atlantic-fleet/final/P7-beam.jpg) | [Raised](evidence/atlantic-fleet/final/P7-raised.jpg) | [Transit](evidence/atlantic-fleet/patrol/fort-grange.jpg) |
| Haldor · 142 × 21 m hull | New study | [Beam](evidence/atlantic-fleet/tender/Haldor-beam.jpg) | [Working deck](evidence/atlantic-fleet/tender/Haldor-raised.jpg) | [Studio rig](evidence/atlantic-fleet/rig.jpg) |

The tender borrows a ship track only inside the isolated rendering tool. No roster or simulation changes ship with it. The newer launch and support clearances are documented above. An alongside check is still needed. No new weapon mechanics, sensor behavior or damage states.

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

## Original cost and animation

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
