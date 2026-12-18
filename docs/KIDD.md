# USS Kidd DDG-993 · 1987 Transit

In Custom → Coastal drill select Kidd as Transit vessel. Set encounter 4 in Advanced. Follow Transit in Contacts. Pause after three seconds, press P, compare Broadside and Quarter, then use Deck detail to look along the upper yard. Escape returns to observation and Home returns to Sable.

[Matched patrols](evidence/kidd/patrol.webp) · [Detail and Economy](evidence/kidd/quality.webp) · [Animated GLB clip](evidence/kidd/inspection.mp4) · [Measurements](evidence/kidd/patrol.txt)

The patrol sheet shows #410, the first refit and the final refit from top to bottom. The columns are Broadside and Quarter at 1440 × 900 and 00:03. The inspection sheet below uses the exported GLB with studio lighting.

![Kidd profiles, wheelhouse, towers, mount positions, transverse racks and flight deck](evidence/kidd/inspection.webp)

## Visual decisions

The old vessel had plain covers in the gun positions, no visible barrels, no close-in mounts and a generic stern pennant. Retaining its superstructure would leave the starboard bridge wing and port hangar roof without proper foundations. We retained the registered hull and rebuilt above it.

- [December 1987 return to Norfolk, US Navy DN-ST-88-02490](https://upload.wikimedia.org/wikipedia/commons/2/21/USS_Kidd_%28DDG-993%29_returning_to_Norfolk_in_December_1987.JPEG) anchors the dark slanted bow numerals, two white Phalanx domes on opposite corners, lattice masts, upper yards, broad bridge and inclined after radar. [The service chronology](https://www.navysite.de/dd/ddg993.htm) places the major modernization in 1988–89.
- [Elevated port view, DN-SC-88-09212](https://upload.wikimedia.org/wikipedia/commons/a/aa/USS_Kidd_%28DDG-993%29.jpg) clarifies the open reflector, stepped director platforms, loaded rails and boat bay. Earlier white numbers visibly differ from the homecoming view. The unseen starboard digits follow the port finish.
- [1989 broadside](https://upload.wikimedia.org/wikipedia/commons/9/91/USS_Kidd_%28DDG-993%29_1989.jpg) and [1990 starboard view](https://upload.wikimedia.org/wikipedia/commons/a/a7/USS_Kidd_%28DDG-993%29_underway_with_tug_in_1990.jpg) help estimate longitudinal stations, step down to the after gun and relative deck heights. The later mast tops differ from the 1987 fit.
- Sister ship USS Chandler supplied [a vertical view](https://commons.wikimedia.org/wiki/File:A_vertical_view_of_the_guided_missile_destroyer_USS_CHANDLER_(DDG_996)_underway_-_DPLA_-_0385a34fab4547e6084e7ab30cba53e4.jpeg), [a second overhead](https://upload.wikimedia.org/wikipedia/commons/1/1d/USS_Chandler_%28DDG-996%29_from_above.jpg) and [the stern pattern](https://www.navysite.de/dd/ddg996_1.jpg). The two transverse canister banks, six large exhaust openings plus a smaller outlet per bank, landing guides and deck outlines are class-based estimates. Kidd’s own photographs obscure the canisters. Their exact spacing, contents and 1987 presence remain unverified.

## Motion handoff · #215 and #397

The Blender mesh points along +Y with Z up. Patrol uses −Z forward and Y up. The original CG-47 gun and launcher parts and CVN-68 Phalanx are reused on Kidd’s own foundations. The 12-second loop uses distinct delays, elevations and reversals at 24 fps. Each base trains about vertical. The two end guns and two Mk 26s elevate around local Blender X. The two beam mounts elevate around local Y. Tests read the actual keyed axis when measuring sleeve contacts.

| Part in packed order | Station | Patrol disposition |
| --- | --- | --- |
| 1 and 4 · Mk 45 | Bow and lower quarterdeck | Ambient train and elevation, both return to rest |
| 2 and 3 · Mk 26 | Inboard of guns, aft mount one deck higher | Twin rails and visual rounds move as assemblies |
| 5 and 6 · Phalanx | Starboard bridge and port hangar | Independent pedestal and barrel motion, fixed radome on each pedestal |
| Ensign | Foremast upper port yard | Replaces stern pennant, pinned morph motion, separate cloth draw |
| Radars, boat falls, shutters, canisters and deck lamps | Fixed | Static dressing. No sensor or launch events |

At 650–900 m on High the distant geometry retains all 12 moving ranges. Beyond the motion gate, in ordinary Economy or when loss is set the mounts rest. Photo detail can temporarily recover the close pose. Cloth visibility is independent of deck motion. Pause and repeated timestamps preserve the pose. Build owns any future game-driven targeting, firing and damage changes. These animations are observational.

## Review and cost

A masked internal reviewer saw both 1440 × 900 builds, [the visual study](COLD_VISUALS.md) and Cold Waters manual page 5. The manual informs lighting and composition only. The first refit won 20.5 to 13. Scores out of five were silhouette 4.5 vs 2.5, identity 4.5 vs 1.5, material 3.5 vs 2.5, lighting 3.5 vs 3 and readability 4.5 vs 3.5. These are internal comparisons.

The first review flagged tiled hull seams, blue fill and shallow contact shadows. A second reviewer found panoramic bridge glass, narrow wings, a solid boat bay and missing canisters. The revision uses the existing Atlantic steel finish, baked recess shading, individual panes, extended wings and a recessed launch with a lower catwalk. The reviewer cleared the revised model. Quarter still shows an apparent gap under a distant contact against the horizon. Cool shaded steel and the spacing of the canisters remain open. No scene positions or patrol outcomes were tuned.

| Build | Near / distant triangles | Side / top silhouette overlap at 2.4 px/m |
| --- | ---: | ---: |
| Parent | 16,088 / 11,148 | .9980 / 1.0000 |
| First refit | 36,936 / 21,320 | .9968 / .9974 |
| Final | 34,734 / 21,146 | .9971 / .9977 |

The hull measures 171.68 m against a 171.6 m registration. The 16.8 m beam excludes projecting wings and nets. Maximum outer width is 19.17 m. Simplifying the repeated net webs, tread faces, exhaust rims and concealed cap faces lowered vertex count from 68,885 to 64,874. This restores 16-bit indices and keeps one ship draw plus the close cloth. The offline game grew by 398,056 bytes over #410. Node 24.22.3 measured a .205 ms median and .226 ms p95 for 2,160 deck updates. Chromium used SwiftShader. Native GPU and Mac timing remain unverified.

All five escort records repacked byte for byte. Blender clearance passed all 289 frames for Kidd, Nimitz, Ticonderoga, Brooke and Garcia. Over 3.2 million Kidd vertex samples yielded less than .000005 m maximum position error. The browser test checked all 12 changes at 00:03, the flag, pause, camera return, save, Economy reload and detail recovery. The save digest matches #410. The offline viewer passed 13 camera views, manual seeking, playback, pause and portrait resizing. The default Nimitz path passed a separate smoke test.

Production and offline builds passed. The branch passed 167 focused tests and 1,980 of 1,981 full tests. The Moss hold wording assertion also failed on #410. An isolated main ec7f3929 integration following the #403 camera adjustments with #406 presentation and packer changes and the #410 records passed all 2,082 tests. The full patrol log matched the branch byte for byte. Carry the Kidd record, Atlantic finish and ensign selection into the next fleet combination. This branch is stacked on #410.

## Rebuild

Use Node 24, Blender 4.3.2 and Chromium. The last argument of the viewer command selects Kidd. Omitting it retains the carrier presets.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" kidd
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" kidd
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" kidd
node tools/pack-naval.mjs "$work" kidd
node tools/wave2/check.mjs "$work/animated" kidd
node tools/eastern-parity.mjs "$work" kidd
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/cvn68-inspect.mjs "$work/animated/kidd.glb" "$work/Inspect.html" kidd
node --test cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
MODEL=kidd node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/frames"
npm test
```

For the parent comparison, set BEFORE=1 and run the same patrol script against #410’s offline HTML with its matching models directory next to dist.
