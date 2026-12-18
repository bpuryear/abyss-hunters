# USS Nimitz · 1987 Transit

In New patrol → Custom → Coastal drill choose Nimitz under Transit vessel and enter encounter 4 under Advanced. Launch, open Contacts and follow Transit on High. After three seconds pause and press P. Compare Broadside, Quarter and Deck detail. Escape returns to observation. Home returns to Sable.

[12-second animated GLB inspection](evidence/cvn68/inspection.mp4) · [Matched patrols](evidence/cvn68/comparison.webp) · [Patrol and camera measurements](evidence/cvn68/patrol.txt)

![Port quarter, deck layout, island, parked aircraft and three deck-edge stations](evidence/cvn68/stations.webp)

## Photo interpretation and review

The [31 August 1986 port view off Norway](https://commons.wikimedia.org/wiki/File:USS_Nimitz_off_Norway_1986.jpg) shows the stacked bridge, separate radar tower, two tiers of raft canisters, port lift and aircraft clustered along both ends. The [5 February 1987 starboard view, DN-ST-87-04832](https://catalog.archives.gov/id/6422416) shows 68 on the forward island wall and two lift openings ahead of the island. This replaces the previous class representative numbered 69. The selection and journal ID remain unchanged.

The early Phalanx adapts the [King study](https://www.navweaps.com/Weapons/WNUS_Phalanx_King_pic.jpg) from [the escort branch](https://github.com/bpuryear/abyss-hunters/blob/0a05159a/tools/atlantic12/tools/batteries/phalanx.py). The white radome, six barrels, twin four-cell packs on each Mk 29 and open railings distinguish the two families. One port-forward mount is particularly clear in the Norway photo. The six stations, shelf positions, paint and aircraft mix are an interpretation. The photos do not establish a complete 1987 fit or a specific day's air plan.

An independent first pass found a cropped launcher, an interrupted boot stripe, a partly hidden E-2 and a sparse bow. The second pass widened the launcher view, ended the hull strakes separately, moved the E-2 camera forward and increased the air group from 12 to 20. The authoring script checks intersections between parked aircraft, tractors and raised deck structures. A separate reader saw two unlabeled sets of patrol images. They preferred X, the refit, on silhouette, period cues, deck activity, scale and reduced-view readability. The comparison shows X above Y at 00:03, with Broadside, Quarter, Deck detail and Economy from left to right. These are internal judgments. The roof needs more equipment, spacing still looks regular, and the flag camera shows little of the deck.

## Handoff to Build · #215 and #397

This follows [#405](https://github.com/bpuryear/abyss-hunters/pull/405) on art/cg47 at 6cf08418. Only the Nimitz record changes. Keep both `animateDeck` and `animate`. The camera pin sits on the starboard halyard. The U.S. ensign uses the same two-second folds and artwork as CG-47.

* Three early Phalanx and three Mk 29 assemblies have individual start, dwell and reversal times in a 12-second ambient clip. In model space Y is up, forward is −Z, the house turns about Y and the outboard group elevates about local Z. The index order is port forward pair, port aft, starboard forward, starboard aft pair. The inspection controls drive no encounter action.
* Below 650 m on High the ensign and bearings move together. Between 650 and 900 m the reduced mesh keeps all 12 moving ranges. Beyond that, on loss or in Economy, the mounts rest. Photo can temporarily restore High. The observation drill gives Sable no orders to these mounts.
* Ten F-14As, nine A-6Es, one E-2C, six tractors, the four elevators and the radar equipment remain static. The aircraft are parked in transit. No flight operations, damage breakup, automatic targeting or firing are implied. Separate aircraft exports share the carrier drawings and include the chocks.
* Bring `models/packed.js` and `tools/pack-mesh.mjs` together. Index width is now 32 bits above 65,535 vertices and otherwise 16 bits. The larger carrier remains one indexed hull draw. Keep the carrier's moving-part exception in `pack-naval` alongside the northern screw rule. [#403](https://github.com/bpuryear/abyss-hunters/pull/403) pins the previous carrier. Updating it needs the new packer, dual motion expectations for Nimitz, six side entries, 36 fleet mounts and a second mixed hull. The number of animated ships stays 35.

## Verification

| Metric | Previous carrier | CVN-68 |
|---|---:|---:|
| Hull triangles, High | 17,152 | 66,884 |
| Hull triangles, reduced | 14,468 | 37,706 |
| Moving assemblies plus flag | 0 + 1 | 6 + 1 |
| Offline game, bytes | 22,752,319 | 23,588,321 |

The new hull has 114,196 vertices. The 2.4 m detail cutoff with all moving sections preserved removes 43.6% of triangles. Side and top masks overlap 99.69% and 99.36% at 2.4 pixels per metre. A 1.2 m cutoff left 49,948 triangles. Going to 4 m without the moving-section exception dropped to 27,372 but risks missing small mount pieces. Mesh and offline size have increased. Node 24.22.3 measured 0.119 ms median and 0.198 ms p95 per deck sample over 2,160 calls. The Chromium checks used SwiftShader. Native GPU, M2 and sustained gameplay frame times remain open.

Blender 4.3.2 checked 289 frames for contact beyond the local bearings. Maximum moving vertex error against the exported hierarchy was below 0.000009 m over 2,743,188 samples. Maximum cloth error over 385 samples was below 0.000008 m. Rebuilding all four carriers reproduced the packed register byte for byte. The other 62 records match the parent. The 1440 × 900 patrols yielded identical saved journal hashes before and after. Both independent rig channels survived pause, Photo and return. Economy stowed the mounts, and Deck detail reinstated the moving pose.

The branch passed the production build, offline bundle, 158 focused tests and 1,973 of 1,974 full tests. The unchanged #405 parent reproduces the Moss hold wording failure at moss-hold.test.js line 78. A separate disposable build combined main e87460cd with the #403 input ships, substituted this carrier, decoder, packer and ensign choice, and checked the carrier as 12 rigid ranges plus cloth. All 2,077 tests and the High, save, restored High, Economy and Photo patrol passed there. Main integration remains with Build.

## Rebuild

Use Blender 4.3.2, Node 24 and Chromium. The animated folder contains the editable scene with the rigged flag and the single-clip GLB. The GLB viewer is self-contained.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/decks.py -- "$work" nimitz
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" nimitz
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" nimitz
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cvn68_aircraft.py -- "$work/aircraft"
node tools/pack-naval.mjs "$work" nimitz
node tools/wave2/check.mjs "$work/animated" nimitz
node tools/eastern-parity.mjs "$work" nimitz
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/cvn68-inspect.mjs "$work/animated/nimitz.glb" "$work/Inspect.html"
node --test cvn68.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/frames" nimitz
BUILD=dist/Abyss.html node tools/wave2/deck-check.mjs
```
