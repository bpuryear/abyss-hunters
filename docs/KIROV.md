# Kirov 092 · 1987

The [forward gallery revision](KIROV_GALLERIES.md) adds a dedicated AK-630 pair angle, new enclosure geometry and two raft banks. The [aft gallery revision](KIROV_AFTER.md) relocates the other four mounts and adds a second paired camera. The [hull revision](KIROV_HULL.md) cuts the anchor pockets into the bow and changes the finish above the waterline.

Start **New patrol → Custom → Coastal drill**. Choose Kirov for Transit and encounter 4 in Advanced. Follow Transit through Contacts, then pause after three seconds. Compare the beam and quarter views in Photo. Deck detail looks across both stepped guns. Return, save and Continue in Economy. Reopen Deck detail to see both mounts at the saved pose.

![Quarter and aft battery, captured in patrol](evidence/kirov/patrol.webp)

[Parent above, refit below](evidence/kirov/compare.webp) · [Close inspection](evidence/kirov/inspection.webp) · [Patrol and measurement log](evidence/kirov/results.txt)

## Reference decisions

- [Project 1144 ship list and elevations](https://russianships.info/eng/warships/project_1144.htm) associate 092 with the lead ship in 1987. [US Navy broadside, DN-SC-90-03793](https://commons.wikimedia.org/wiki/File:Kirov_class_cruiser.jpg) shows those digits, the step in the side plating and the relative heights of the lattice antenna, uptake, bridge and aft mast. The in-game 1987 fit is an interpretation.
- [US Navy overhead detail](https://commons.wikimedia.org/wiki/File:Kirov_forward_launchers.jpg) shows a field of twenty long clipped covers, a second asymmetric group, a port launch and the angled shield aft of the twin launcher. These are fixed deck fittings. [Bow alongside](https://commons.wikimedia.org/wiki/File:Nuclear_cruiser_Kirov.jpg) shows the flare and hawse openings under a different number.
- [US Navy stern view, 1986](https://commons.wikimedia.org/wiki/File:Battlecruiser_Kirov_aft_section_1986.jpg) shows two separate AK-100 mounts, curved screens, a lower landing area, two raised side fittings and tracks. The close-up geometry uses these shapes. The deck colours, secondary equipment, submerged lines and exact dimensions are estimates.

The two AK-100s and eight AK-630s have independent train and elevation tracks. The forward lattice rotates and the Soviet naval ensign flies from the stern. The 12-second loop is ambient. The aft screen, shafts, boats, launchers and deck hatches stay fixed. There are no changes to targeting, firing or damage.

## Critique and revision

Two reviewers compared the parent with an early refit in unlabeled, reversed pairs. Both picked the refit on the beam and at the quarter. The radar silhouette stood out against the low sun. Both reviewers found the openings amidships too repetitive, the after tower too bare, the bow number too wide and the landing grid too prominent. This is an internal comparison. No competitor score was assigned.

We interrupted the openings with plating, doors, vents and life rings, added shoulder galleries with stays and lockers, and lowered the grid into the deck. The camera originally showed only the flag and a corner of the landing pad. The revised angle keeps the two gun houses above the controls, even after reload. One reviewer checked the final images and still found the uptake and aft mast sparsely detailed relative to the 1986 view.

![First inspection above and revised paint and landing apron below](evidence/kirov/paint.webp)

The lettering uses joined white strokes projected onto triangulated plating. Independent diagonals in the exporter and Blender previously buried part of the port number. The test measures the exposure of all 234 triangle centres on each side at both detail levels.

## Cost and checks

The register remains 252 m by 28.5 m. Fittings bring the exterior to 252.36 m by 31.72 m. The two draw ranges share 127,494 vertices and require 32-bit indices.

| Measurement | Parent | Revision |
| --- | ---: | ---: |
| Close triangles | 24,322 | 74,122 |
| Reduced triangles | 15,270 | 40,766 |
| Offline bytes | 44,913,768 | 45,869,520 |

The reduced mesh preserves 99.30% of the side silhouette and 100% overhead at 2.4 pixels per metre. At 2,160 Node updates the median CPU cost was 0.094 ms and the 95th percentile was 0.182 ms on a shared machine. The extra triangles increase draw cost. Chromium used SwiftShader. Native GPU frame time is unmeasured.

All 289 frames cleared the surrounding meshes. The eleven moving stations retained all 6,069 sampled interfaces between draws. Across 5,311,242 animated vertex samples, maximum position error against the GLB was below 0.000006 m.

## Reproduction

Use Blender 4.3.2, Node 24 and Chromium. To capture the control, run this revision’s patrol script with BEFORE=1 against parent 2cfb4b18 and its original models directory.

~~~sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" kirov
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kirov
node tools/pack-naval.mjs "$work" kirov
node tools/wave2/check.mjs "$work/animated" kirov
node tools/eastern-parity.mjs "$work" kirov
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kirov
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/kirov.glb" "$work/animated/kirov.glb" "$work/Inspect.html" kirov
node --test carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
MODEL=kirov node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/patrol"
npm test
~~~

For the contact test fetch [the fleet review branch](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-contact.py), then use the same shell.

~~~sh
git show 0304746e:tools/fleet-contact.py > "$work/contact.py"
node --input-type=module -e 'import hulls from "./models/naval.json" with {type:"json"}
console.log(JSON.stringify({kirov:hulls.kirov}))' > "$work/kirov.json"
blender -b --factory-startup -t 2 --python-exit-code 1 -P "$work/contact.py" -- "$work/kirov.json" --frames
~~~

## Playback and integration

Revision f3146da3 passed production and offline builds and 301 focused tests. The full suite passed 2,114 of 2,115 tests. The Moss clear East forecast also failed on parent 2cfb4b18. A fresh export of Kirov, Kresta I, Kresta II and Kynda reproduced the packed register byte for byte.

A disposable copy of the [#403 builder](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-preview.mjs) used main 510a65ad and wave f3146da3. We accepted the updated carrier, support and Kirov records and retained the northern screws and escort scanners. Production and offline builds and all 320 focused tests passed. Both patrols reproduced the parent journal through Continue. The deck camera kept both guns in frame before and after the Economy reload. The published preview and main remain unchanged.
