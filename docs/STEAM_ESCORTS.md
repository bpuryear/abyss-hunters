# Charles F. Adams and Knox · 1987 Transit

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), on #412 at 9a6b2bee. The old covered positions obscured the difference between a guided missile destroyer and a helicopter frigate.

In Custom → Coastal drill, choose Charles F. Adams or Knox for Transit. Set encounter 4 in Advanced. Follow Transit in Contacts, pause at 00:03, press P and use Broadside, Quarter and Deck detail. Escape returns to observation. Home returns to Sable. Quit, continue on Economy and revisit Deck detail.

| Ship | Broadside at 1440 × 900, parent / first / revised | Quarter, Economy and detail, parent over revised |
| --- | --- | --- |
| DDG-2 | [Adams](evidence/steam-escorts/adams.webp) | [Patrol](evidence/steam-escorts/adams-review.webp) |
| FF-1052 | [Knox](evidence/steam-escorts/knox.webp) | [Patrol](evidence/steam-escorts/knox-review.webp) |

[GLB inspection at 3.5 seconds](evidence/steam-escorts/stations.webp) shows the forward mount, bridge, twin guides, mast, aft box and flight deck. The inspection light is deliberately neutral. Only the patrol images include the ocean renderer and its weathering.

## Evidence and uncertainty

- Adams carries an open tripod foremast and a separate inclined rectangular radar ahead of the after stack. The [1987 cruise book](https://www.navysite.de/cruisebooks/ddg2-87/index.html), [bow](https://www.navysite.de/cruisebooks/ddg2-87/009.jpg) and [port bow](https://www.navysite.de/cruisebooks/ddg2-87/048.jpg) informed the flat topmast, yards and bridge. The [launch photograph](https://www.navysite.de/cruisebooks/ddg2-87/047.htm) and [ship chronology](https://www.navysite.de/dd/ddg2.htm) support a twin-arm Mk 11. [Starboard view](https://www.seaforces.org/usnships/ddg/DDG-2-USS-Charles-F-Adams-Dateien/image014.jpg) and [second angle](https://www.navysite.de/dd/ddg2_1.jpg) are undated. These support the gun stations, raked stacks, directors and elevated boat. Exact radar variant and small fittings remain uncertain. [Chicago’s Mk 11](https://commons.wikimedia.org/wiki/File:Mark_11_Mod_2_missile_launcher_aboard_USS_Chicago_(CG-11),_circa_in_1970.png) supplied family shapes only.
- Knox uses the [1981 broadside, USN 6349375](https://upload.wikimedia.org/wikipedia/commons/5/51/USS_Knox_%28FF-1052%29_underway_at_sea_on_9_December_1981_%286349375%29.jpeg), [bow, 6349376](https://upload.wikimedia.org/wikipedia/commons/9/90/USS_Knox_%28FF-1052%29_underway_off_Luzon_on_9_December_1981_%286349376%29.jpg), [stern](https://www.navysite.de/ff/ff1052_8.jpg) and [1985 Makassar Strait overhead, 6408115](https://upload.wikimedia.org/wikipedia/commons/5/58/USS_Knox_%28FF-1052%29_underway_in_Makassar_Strait_on_28_September_1985_%286408115%29.jpg). They show the asymmetric combined mast and funnel, open boat well, recessed hangar shutter, crossed landing guides and slotted launcher roof. The [1987 formation](https://commons.wikimedia.org/wiki/Category:USS_Knox_(FF-1052)) obscures the stern. The Mk 25 Sea Sparrow is inferred from 1985 and the [ship record](https://www.navysite.de/ff/ff1052.htm).
- Both use a late single-dome Mk 42 interpretation. [United Defense drawing](https://www.navweaps.com/Weapons/WNUS_5-54_mk42_sketch.jpg), [Badger in 1986](https://www.navweaps.com/Weapons/WNUS_5-54_mk42_Badger_pic.jpg) and [Turner Joy](https://www.navweaps.com/Weapons/WNUS_5-54_mk42_Turner_Joy_fwd_pic.jpg) informed rolled shoulders, elevation slot, boot folds, recessed muzzle and sight. The exact dome count on Adams is uncertain. The two ships share the earlier hull construction, launch and ASROC kit. Topsides and fit are original estimates. No source photography is packed.

## Motion handoff

Blender +Y is forward and +Z is up. The game uses −Z forward and +Y up. Every entry below uses one train pivot about vertical followed by one local X elevation pivot. The packed order matches House and Barrel numbers in the exported hierarchy. The individual keys in tools/wave2/steam_escorts.py drive a 12-second, 24 fps loop. Each pair is **ambient only** in the Coastal drill.

| Model and mount | Station from centre, m | Rest elevation | Active movement |
| --- | ---: | ---: | --- |
| adams 1 · Mk 42 | +42.12 | 12° | Two-sided sweep, holds at seconds 3–5 and 8–10 |
| adams 2 · Mk 42 | −25 | 5° | Independent high lift and early hold at 2–4 |
| adams 3 · Mk 11 | −43.42 | 43° | Empty guides wait one second, train, dwell and lower |
| knox 1 · Mk 42 | +42.12 | 12° | Dips, pauses, climbs through the second sweep |
| knox 2 · Mk 25 | −59.28 | 0° | Paired standards carry eight closed cells through a 21° lift |

Patrol time and fraction drive animateDeck. Pause freezes the pose. High uses full geometry below 650 m and animated reduced geometry to 900 m. At longer range, in ordinary Economy and on loss, the batteries rest. Photo detail can recover the close view. The separate two-second ensign attaches at the port yard on Adams and the upper mast on Knox. The old covers and stern pennants are superseded. ASROC, davits, AA directors, searchlights, radar screens, tubes and hangar doors are fixed art. No autonomous aim, firing events, sensor cues or damaged poses are supplied. Build owns these links and the eventual integrated commit.

## Review and tradeoffs

The masked internal reviewer compared all 20 parent and first-build patrol stills in reversed order per ship, with [the Cold Waters study](COLD_VISUALS.md) and manual page 5 for composition. Scores out of ten are parent → first. This comparison tests the art revisions. The manual image cannot establish external parity.

| Ship | Period profile | Legibility | Material and light | Freedom from defects |
| --- | ---: | ---: | ---: | ---: |
| Adams | 4 → 9 | 6 → 8 | 5 → 6 | 4 → 7 |
| Knox | 5 → 9 | 6 → 8 | 5 → 6 | 4 → 7 |

An independent photo review found thin digital figures, a low bridge on Adams and a bare hangar and partial landing marks on Knox. Both received continuous chamfered stencils, deeper baked recess shadows and local deck equipment. Adams gained wider yards and a raised bridge with a brow, ports and ladder. Knox gained a full X, continuous halyard, roof equipment and darker exposed frames. A third reviewer passed both revisions after viewing the patrol, GLB stills and motion. The Adams bridge fascia and Knox gallery now approach black in shadow. Cool broadside fill, a narrow wake, apparent separation under a distant ship and the flag-centred detail preset remain visible. Inspection lighting shows less weathering than the game.

Initial clearance probes found contact outside the intended bearing on the Mk 11. Moving the guides outward reduced the largest touching face extent from 1.814 m to .719 m. The Mk 25 shaft now turns with the cells, isolating contact to .376 m. The Mk 42 boot meets its sleeve within 1.991 m, inside the 2 m root allowance. Blender checked every pair of moving parts and the static hull at all 289 frames on the five escorts, Ticonderoga and Nimitz. This does not test intersections between individual fixed fittings. The five escort records repacked byte for byte.

| Measurement | Adams | Knox |
| --- | ---: | ---: |
| Registered / exported length, m | 133.2 / 133.28 | 133.5 / 133.58 |
| Beam / span including fittings, m | 14.3 / 15.36 | 14.25 / 16.00 |
| Near triangles, parent → revised | 12,664 → 31,614 | 12,088 → 27,764 |
| Distant triangles, parent → revised | 8,536 → 17,604 | 8,018 → 13,610 |
| Side / overhead silhouette IoU | .99351 / .99959 | .99214 / .99959 |
| Vertex count | 57,983 | 52,879 |
| Packed gzip bytes | 470,590 | 414,025 |
| Rig position samples | 3,976,929 | 2,466,904 |
| Median / p95 deck update, ms | .166 / .250 | .143 / .161 |

Both use 16-bit indices and one hull draw plus close cloth. The offline game grew by 769,906 bytes. Raising the small-part cutoff from 1.2 to 2 m in a disposable build saved 4,414 and 3,838 distant triangles respectively but dropped side IoU to .98448 and .98249 at 2.4 px/m. Retained the original cutoff to preserve the outlines. Maximum packed motion position errors were below .000004 m. Each CPU run covered 2,160 frames on Node 24.22.3. Chromium used SwiftShader. Native GPU and Mac timings are open.

[Inspection clip](evidence/steam-escorts/inspection.mp4) · GLB close-ups sampled at 15 fps with cuts to show active movement on each ship. [Measurements and patrol logs](evidence/steam-escorts/patrol.txt) · The browser sampled six moving ranges on Adams and four on Knox, the hoist, pause, return, reload, Economy and detail recovery. Both journal digests match the parent. The offline viewer passed all 18 presets, seeking, playback, pause and portrait resize. The Brooke and Garcia viewer passed the same controls.

Production and offline builds passed. The branch passed 171 focused tests and 1,984 of 1,985 full tests. The Moss hold assertion at moss-hold.test.js line 78 also fails on unmodified #412. A disposable main 13b1662c integration using #403 camera adjustments and #406 presentation hooks plus these packed records passed 2,094 of 2,094. Two missing sable-next-hunt JSON fixtures were restored to the test copy before that rerun. Both integration patrol logs matched the branch byte for byte. No main ref changed.

## Rebuild

Use Node 24, Blender 4.3.2 and Chromium. The final viewer argument selects the two new camera layouts. Omit it for the original frigate pairing.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" adams knox
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" adams knox
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" adams knox
node tools/pack-naval.mjs "$work" adams knox
node tools/wave2/check.mjs "$work/animated" adams knox
node tools/eastern-parity.mjs "$work" adams knox
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/adams.glb" "$work/animated/knox.glb" "$work/Inspect.html" steam
node --test cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in adams knox
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```

Set BEFORE=1 and use the same patrol driver with #412’s HTML and its matching models directory alongside dist for the parent comparison.
