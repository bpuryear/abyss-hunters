# USS Brooke and USS Garcia · 1987 Transit

In New patrol → Custom → Coastal drill, select Brooke or Garcia under Transit vessel. Open Advanced and enter encounter 4. Launch, follow Transit from Contacts, pause at three seconds and press P. Broadside shows the radar profiles. Quarter shows the two different after stations. Deck detail follows the flag up onto the gaff.

[Brooke comparison](evidence/ocean-escorts/brooke.webp) · [Garcia comparison](evidence/ocean-escorts/garcia.webp) · [Detail and Economy](evidence/ocean-escorts/quality.webp) · [12-second GLB clip](evidence/ocean-escorts/inspection.mp4) · [Measurements](evidence/ocean-escorts/patrol.txt)

The comparison sheets read top to bottom as #406, first pass and revised. Columns are broadside and quarter at 00:03 in the same 1440 × 900 patrol. Both ships retain the registered 126.3 m length and 13.5 m beam. The outer fittings span 14.52 m.

![Forward gun and ASROC, bridge and davits, Brooke launcher and Garcia after gun in the inspection viewer](evidence/ocean-escorts/stations.webp)

## What the photos changed

**Brooke FFG-1.** The US Navy [starboard](https://upload.wikimedia.org/wikipedia/commons/1/1a/USS_Brooke_%28FFG-1%29_underway_off_San_Clemente_Island_on_17_January_1988_%286640000%29.jpg) and [port](https://upload.wikimedia.org/wikipedia/commons/7/77/USS_Brooke_%28FFG-1%29_underway_on_17_January_1988_%286639999%29.jpg) photographs of 17 January 1988 show a raked rectangular antenna on the combined mast and uptake, an aft-facing dish, boat and canister groups, a single arm ahead of the short hangar and a slim 1 near the stem. The gun and ASROC sit roughly 21% and 30% of the way from the bow. The empty guide follows the [Doyle photograph](https://upload.wikimedia.org/wikipedia/commons/4/45/Mk_13_GMLS_aboard_USS_Doyle_%28FFG-39%29.jpg) and [Mk 13 illustration](https://upload.wikimedia.org/wikipedia/commons/2/2a/MK_13_GMLS_Diagram.jpg). The latter sources describe the mounting family.

**Garcia FF-1040.** The [1985 Mediterranean view](https://upload.wikimedia.org/wikipedia/commons/e/ea/USS_Garcia_%28FF-1040%29_in_the_Mediterranean_Sea_1985.jpg) and [undated starboard view](https://www.navysite.de/ff/ff1040_4.jpg) show an open reflector, a forward starboard boat, broad hull digits, a second enclosed gun and a longer hangar. Both escorts use a shield based on the [OP 1112 Mk 30 drawing](https://www.navweaps.com/Weapons/WNUS_5-38_mk12_30-75_pic.jpg), with sloping front plates, a stepped sleeve, recessed bore and asymmetric sight hood. The eight stowed ASROC doors are individually modelled. Exact 1987 refits, electronics variants, boats, deck paint and hangar dimensions remain estimates. The photos stayed outside the repository.

## Independent review and revisions

Keeping the shared covers and changing the paint alone left no useful way to distinguish the after stations. A masked internal reviewer compared both first-pass models with the parent, using [the Cold Waters study](COLD_VISUALS.md) and manual page 5 for composition and lighting. That reference offers no matched frigate capture. The scores below compare **parent to first pass** only. No external game score or native GPU comparison was obtained.

| Ship and masked choice | Silhouette | Materials | Lighting | Identity | Readability |
| --- | --- | --- | --- | --- | --- |
| Brooke B over A | 3 → 4 | 2 → 3 | 2 → 2 | 1 → 4 | 3 → 4 |
| Garcia C over D | 3 → 4 | 2 → 3 | 2 → 2 | 2 → 4 | 3 → 4 |

The reviewer lost the arm and the after barrel against the blue deck in quarter view. A second reviewer flagged the suspended boats, solid galleries and the position of the bow marks. We shortened Brooke’s hangar, opened the after gallery, added davits, cradles and anchors, and projected the digits in profile to remove the rake. Brooke’s 1 moved from about 13% to 7% abaft the stem. The final pass warms the superstructure paint, bakes short-range ambient occlusion into corner colors, increases contrast at the guide and gun chase and gives the arm more camera clearance. The second reviewer checked both revised patrols and aft close-ups. The bridge recesses still look flat at a distance. The hull grid, broad foot of the 1 and cool shaded steel remain visible.

## Performance and verification

| Ship | Parent near / far triangles | Revised near / far | Side / top silhouette IoU | Deck CPU median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Brooke | 10,740 / 6,968 | 23,310 / 12,858 | .9930 / .9991 | .124 / .146 ms |
| Garcia | 11,724 / 7,684 | 22,500 / 12,560 | .9927 / .9991 | .105 / .118 ms |

Node 24.22.3, 2,160 animation updates per hull. Each retains one ship draw plus close cloth. The extra geometry costs 496,506 bytes in the offline build. The 1.2 m cutoff drops 44–45% of triangles at distance. Trials at 1.7, 2.0 and 2.4 m all dropped side overlap below .99 at 2.4 pixels per metre. Retaining the original cutoff protects the open radar and fittings. Parent side scores were .9977 and .9971. Chromium used SwiftShader on Linux. Hardware frame time and Mac performance are open.

Blender 4.3.2 checked 289 frames per ship including the loop boundary. Intersections were confined to the prescribed bearing and sleeve regions. The rig comparison sampled over four million vertex positions across the two ships with maximum position error below 0.000003 m. The offline patrol checked changed train and elevation vertices, paused pose, camera return, save, Economy reload, Photo recovery and return to distant detail. Each saved journal hash matches the parent. The 12-second motion is ambient. The radar faces, ASROC and boats are stationary. No targeting or firing logic changed.

## Build handoff · #215 and #397

Stack on #406 at 17c1eff4. Carry the two records, the ensign selection in both runtime and exporter and the four new mount ranges into the next #403 snapshot. Preserve other branches’ scanner and screw hooks. The three sibling escorts rebuilt with byte-identical GLBs and halyard files. A repeat export reproduced the packed register. The 164 focused tests, production and offline builds passed. The branch passed 1,977 of 1,978 tests. The same Moss hold wording assertion at moss-hold.test.js line 78 fails on the unmodified parent.

An isolated integration applied the #406 presentation changes to main a9fa5750 using the #403 camera adjustments, including the wide index packer and reader, then overlaid these two refits. Production and offline builds and all 2,076 tests passed. The first integration attempt omitted the inherited wide index packer and correctly failed its boundary test. Main exposes Contacts directly, so the browser check now supports both menus. Both integrated patrol measurement logs matched the branch logs byte for byte. No branch was merged.

### Rebuild from this branch

Use Blender 4.3.2 and Node 24 with the repository dependencies. The viewer accepts both animated files and embeds them for offline comparison. With motion paused, switching ships keeps the camera and time.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" brooke garcia
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" brooke garcia
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" brooke garcia
node tools/pack-naval.mjs "$work" brooke garcia
node tools/wave2/check.mjs "$work/animated" brooke garcia
node tools/eastern-parity.mjs "$work" brooke garcia
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/brooke.glb" "$work/animated/garcia.glb" "$work/Inspect.html"
node --test cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in brooke garcia
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```

For parent frames run this patrol script against the parent offline HTML and its matching adjacent models directory with BEFORE=1.
