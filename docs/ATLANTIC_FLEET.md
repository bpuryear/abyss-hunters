# Norwegian Sea fleet · 1987

[Roadmap and handoff](ASSET_ROADMAP.md) · [Sandbox issue](https://github.com/bpuryear/abyss-hunters/issues/3) · [Reference study](COLD_VISUALS.md)

Four contacts now have distinct exterior art in the existing roster. Haldor and Kestrel are fictional naval studies for studio review. Fort Grange remains a stores ship. These are original period impressions at the game's dimensions. The models do not establish historical accuracy.

## Submarine distance meshes

The close-up bows and open bridges at fe750ad still submitted every detail when the hull was only a few hundred pixels wide. The two 1987 submarine contacts now reuse their original vertex attributes and draw one of two ranges in a single index buffer. Each distant bow joins the original ten profile stations. The two full-width rings, all 32 sides, windows, rails, painted sail marks, tail and caps remain. The small deck covers, shoulder paint, raised roof plates on Victor III and post collars on Oberon drop out. The game still uses one mesh and one draw for each boat.

| Boat | Full triangles | Distant triangles | Reduction | Added index bytes | Total buffer bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Victor III | 3,326 | 2,082 | 37.4% | 32,448 | 391,656 |
| Oberon | 3,570 | 2,386 | 33.2% | 35,736 | 421,296 |

These counts supersede the single-range figures below. The extra indices increase memory at both ranges. Each switch changes two draw parameters with no new upload. The selected geometry is smaller at distance. Overall frame time on a native GPU remains unmeasured.

The ocean renderer switches to the distant range below 2.5 projected pixels per metre. It restores the full range at 2.7 or above. Between those values the current range stays active. Small movements around the boundary can otherwise switch the mesh on successive frames. At 1440 × 900 and 46° vertical field of view, the first 420 m broadside was full, 430 m was reduced, and returning to 420 m retained reduced detail. Zooming to 385 m restored full detail. The last 420 m broadside matched the first byte for byte. Those distances depend on the viewport and lens.

[Victor III pairs](evidence/atlantic-fleet/distance/C04-pairs.png) · [Oberon pairs](evidence/atlantic-fleet/distance/P9-pairs.png) · [Shuffle order](evidence/atlantic-fleet/distance/order.txt) · [Pixel counts](evidence/atlantic-fleet/distance/scores.json)

The crops show the previous full model on the left and the reduced draw on the right. Rows show the 430 m beam, 460 m quarter, 435 m submerged view, 600 m port view and the return through 420 m. Two independent reviewers each compared five shuffled full-frame pairs for one boat. They received the [Cold Waters composition study](COLD_VISUALS.md) and the earlier game observer frames. Both tied all five comparisons for silhouette, scale cues and clarity. These were internal trials. The 600 m view lost contrast against the water and showed a pale strip beneath the mountains on both versions. Both submerged profiles looked flat. Fine motion through the switch still needs real-time hardware review.

The [baseline](evidence/atlantic-fleet/distance/baseline.json) and [revised](evidence/atlantic-fleet/distance/revised.json) records use the same staged contact in the ocean renderer, with matching viewport, camera, clock and draw counts. The eight full-detail PNGs matched exactly. Of ten distant comparisons only the Oberon quarter had any pixel above a 32-level change in an 8-bit RGB channel. Two pixels exceeded that threshold, with a maximum of 36. The original full-detail GLBs for all six assets matched the previous exports byte for byte. The two new static GLBs and editable Blender files come from the actual reduced indices. The [exchange checks](evidence/atlantic-fleet/distance/export.jsonl) verify triangle corners and projected UVs on both submarine ranges. The byte column in that log includes both ranges.

During review a previous-version capture loaded newer bridge helpers. The baseline loader now resolves the bridge files at the same revision as the casing. Reproduce with both runs on the same browser and graphics backend.

```sh
node --test atlantic-fleet.test.js regions.test.js
SUB_RANGE=1 OUT=/tmp/range-old node tools/atlantic-units.mjs --before
SUB_RANGE=1 PAIR=/tmp/range-old OUT=/tmp/range-new node tools/atlantic-units.mjs
node tools/atlas1987.mjs /tmp/range-models
node tools/check-atlas1987.mjs /tmp/range-models
npm run offline
OUT=/tmp/range-observer node tools/atlantic-patrol.mjs
```

## Submarine bridges

[Matched 114 m broadside](evidence/atlantic-fleet/casings/scale.jpg) · [Oberon bridge](evidence/atlantic-fleet/casings/P9-sail.jpg) · [Victor III bridge](evidence/atlantic-fleet/casings/C04-sail.jpg) · [Oberon bow](evidence/atlantic-fleet/casings/P9-bow.jpg) · [Victor III bow](evidence/atlantic-fleet/casings/C04-bow.jpg)

At 1736868, both bows had large flat segments and the window bands read as paint in close orbit. More surface texture would leave the outline unchanged. Ten extra cross sections on each bow keep the shoulder paint in place and smooth the outline. Each pane now sits behind a narrow frame. The 90 m [Oberon](evidence/atlantic-fleet/casings/P9-crown.jpg) has a raised lip, open rails and tread strips. The 106 m [Victor III](evidence/atlantic-fleet/casings/C04-crown.jpg) has a swept rim and two bevelled plates. These are fictional exterior studies with the original simulation dimensions. The broadside shows Victor III above Oberon. The other paired crops show the original above the revised hull.

### What survived review

Two independent reviewers each judged one boat in seven shuffled pairs, then exchanged boats for the second round. Views were beam, forward quarter, starboard sail, port sail, overhead, bow and aft quarter, in that order. They used the [composition study](COLD_VISUALS.md) and the earlier Coastal drill frames for context. These were internal comparisons. Each 1440 × 900 frame used the game renderer, the same light, pose, lens and time, three scene draws and one hull mesh. The large views used a single staged underwater contact. The ordinary game observer is a separate check.

| Review | Victor III | Oberon |
| --- | --- | --- |
| [Round one](evidence/atlantic-fleet/casings/round-one.txt) | A A B B B A A · first revision won 7 | Tie A A A A B B · first revision won 6, tied broadside |
| [Round two](evidence/atlantic-fleet/casings/round-two.txt) | Tie tie A A B A A · second revision won 3, lost 2, tied 2 | B tie B A B A B · second revision won 2, lost 4, tied 1 |

The first review found the rims too bright, the rail posts thick, the miniature repeated stripes distracting and some contact seams almost black. Muting the rims and shallowing the seams helped. Cutting geometry made both bows visibly angular again. Breaking up the shoulder pattern cost Victor III a useful scale cue. Darkening Oberon's railing hurt the side views. The last revision restored the fuller curves, continuous shoulder paint and lighter rail finish. A final unblinded inspection of six views confirmed those corrections. Some faceting remains on the roof edges and the deck transition above Oberon's bow. The lower hull fades into dark water at distance.

### Measured cost

| Model | [Before](evidence/atlantic-fleet/casings/old.json) | [First](evidence/atlantic-fleet/casings/first.json) | [Second](evidence/atlantic-fleet/casings/final.json) | [Revised](evidence/atlantic-fleet/casings/revised.json) | Revised attribute bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Victor III | 1,768 | 3,334 | 3,174 | 3,326 | 359,208 |
| Oberon | 2,044 | 3,660 | 3,378 | 3,570 | 385,560 |

Triangle counts apply at all ranges. The two revised meshes add 333,072 resident attribute bytes together. The first full run failed the general 2,200 triangle check. The new 3,600 limit applies only to these two 1987 contacts. The skin test now checks continuity and outward normals across all 19 bands on both hulls. Ray tests sample the curvature, both window bands and the open wells. The [Blender 4.3.2 export check](evidence/atlantic-fleet/casings/export.jsonl) verifies corner data, finite UVs and geometry counts. The other four GLBs in this export matched their prior files byte for byte. Distance reduction for these two submarines, motion shimmer and native GPU timing remain open.

[Coastal drill crops](evidence/atlantic-fleet/casings/observer.png) show the second pass above the last revision, Victor III on the left and Oberon on the right. At 1×, paused at 00:01, the restored detail made a small difference at observer zoom. In the full 1440 × 900 frames, 334 pixels changed on the Victor III view and 347 on Oberon. Of these, 4 and 39 respectively differed by more than eight levels in any RGB channel. The two unchanged surface controls each differed by one level at one pixel in the sidebar. [Whole-frame measurements](evidence/atlantic-fleet/casings/pixels.json) include that area. These checks used the six-branch preview on 4ec28e9. The wider camera and travel checks remain open in #3.

Use Scenario setup → Coastal drill. In scenario 1 select Petrel (Victor III), then in scenario 53 select Transit (Oberon). For the paired stills use a single graphics backend for both runs.

```sh
node --test atlantic-fleet.test.js regions.test.js
SAILS=1 OUT=/tmp/sub-before node tools/atlantic-units.mjs --before
SAILS=1 OUT=/tmp/sub-after PAIR=/tmp/sub-before node tools/atlantic-units.mjs
node tools/atlas1987.mjs /tmp/sub-models
node tools/check-atlas1987.mjs /tmp/sub-models
npm run offline
OUT=/tmp/sub-play node tools/atlantic-patrol.mjs
```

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
