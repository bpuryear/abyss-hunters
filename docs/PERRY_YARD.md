# Oliver Hazard Perry · upper yard and gun deck

Art for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) on top of [#408](https://github.com/bpuryear/abyss-hunters/pull/408). This replaces one existing Transit vessel. Only Perry changes in the 38-ship register. All motion uses patrol time. Combat, sensors and orders are unchanged.

Select Oliver Hazard Perry in Custom → Coastal drill. Choose Advanced encounter 4. Follow Transit on High. Pause after four seconds, open Photo and compare the beam and quarter views. Home returns to Sable. Reload on Economy. Look above the open reflector for the slim turning bar forward of the mainmast pole. On the starboard side, look for three grouped intakes by the uptake. The boat and its platform are on the port side.

![Combined preview at four seconds. Previous above, revised below. Beam, follow and Economy reload](evidence/perry-yard/patrol.webp)

[Source branch beam and quarter at one second](evidence/perry-yard/source.webp) · [Camera, journal and animation checks](evidence/perry-yard/patrol.json) · [Contact sweep](evidence/perry-yard/sweep.txt)

## What the photographs support

- [Duncan, 1 October 1986](https://upload.wikimedia.org/wikipedia/commons/f/f4/USS_Duncan_%28FFG-10%29_underway_off_San_Diego_on_1_October_1986.jpg) and [Sides, February 1988](https://upload.wikimedia.org/wikipedia/commons/3/3b/USS_Sides_%28FFG-14%29_entering_Pearl_Harbor_in_February_1988_%28NH_107568-KN%29.jpg) show the long flat sides, grouped openings, boat location and distinct mast levels. The slim scanner on the high forward platform is an interpretation. These sister ships cannot establish the exact 1987 arrangement aboard FFG-7.
- [Samuel Eliot Morison, 4 July 1987](https://upload.wikimedia.org/wikipedia/commons/4/4a/USS_Samuel_Eliot_Morison_%28FFG-13%29_anchored_in_Boston_harbor_on_4_July_1987.jpeg) shows the thin red boundary around the Mk 75, a dark barrel against a pale shield and the short shadow under the mount. The new deck paint, barrel finish and tripod follow this view. The ring radius and detail placement are artistic estimates.

## Visual checks

![First comparison. Previous above and initial refit below. Mk 75, surface search and end-on](evidence/perry-yard/first.webp)

Two independent blind reviews at 1440 × 900 preferred the revised beam, gun and scanner structure. One tied the following view. Both found the initial scanner end hard to read. The second pass lightened its cap, thinned and doubled the segments in the red circle, replaced the repetitive sides and moved the boat. A high camera still put a stay across the shield. Of eight angles tested, an aft view between the stays exposed the slot, muzzle and mounting ring.

![Full views of Mk 75 and scanner above. Reduced views and one additional full pose below](evidence/perry-yard/stations.webp)

A fresh blind review preferred the second pass for both patrol views and the new gun angle, but slightly preferred the previous dark scanner cap. The lighter cap remains to separate the tip from the hub. The bridge needs a deeper recess under the wings. Some rails and weathering spots look oversized. The distant ship can touch the radome in projection.

We compared the staging with the official Cold Waters [daylight Udaloy](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734) and [dusk landing ship](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_a208ef57d2dc0e8d44053be7913cf34078050a04.1920x1080.jpg?t=1731022734). The reviewers found weaker shadows under platforms, less bow wash and less atmospheric separation in our game. These are different hulls in still images. We have no matched comparison for motion or frame rate. All reference images remain external.

## What the probes found

The old fixed pedestal disappeared in the standalone reduction, leaving a 680 mm gap for 289 of 289 poses. The [earlier combined pack](https://github.com/bpuryear/abyss-hunters/blob/22a73d57/docs/FLEET_REVIEW.md) had already restored the pedestal. Its 333 inconclusive samples were from coincident faces at the gun and radar. Five probes per seat found contact on both surfaces across both detail levels. They check the centre and four interior points with 0.1 mm tolerance.

The new one-piece scanner plinth survived the first reduction. A separate Phalanx sleeve still vanished. Applying the same bearing pass as the combined pack retained 100 more triangles, eliminating all 289 remaining losses. In the sweep log, old is #408, new is the refit before the bearing pass and third is the delivered pack. The remaining 131 coplanar gun poses pass all five probe locations.

| Perry | Full triangles | Reduced triangles | Hull draws |
|---|---:|---:|---:|
| #408 | 23,295 | 14,292 | 1 |
| Final | 23,719 | 14,220 | 1 |

Blender 4.3.2 cleared 289 frames. The largest error across 2,367,777 animated position comparisons was below 0.004 mm. The model retains the original gun poses and scan rates. Node 24 measured 0.086 ms median and 0.163 ms p95 over 2,160 updates. Chromium used SwiftShader. Native GPU performance remains open.

The source branch passed production and offline builds and 1,909 of 1,910 tests. The inherited Moss wording assertion in moss-hold.test.js expects “Possible finish 22:33”. See [the same failure on #408](UGRA.md). The combined review uses a newer gameplay base.

## Reproduce

Use Node 24, Chromium, Blender 4.3.2 and the repository dependencies. The two Blender exports include a paint mesh and a separate articulated hierarchy.

~~~sh
npm ci
out=$(mktemp -d)
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/tools/us_escorts.py -- "$out"
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/us-clearance.py -- "$out" perry
node tools/pack-naval.mjs "$out" perry
git diff --exit-code -- models/naval.json
node tools/eastern-parity.mjs "$out" perry
node tools/check-naval.mjs
node --test us-batteries.test.js fleet-bearings.test.js
npm run build && npm run offline
BUILD=dist/Abyss.html OUT="$out/play" node tools/eastern-patrol.mjs perry
~~~

Use the [combined review](https://github.com/bpuryear/abyss-hunters/pull/403) for the full sweep and the two independent station cameras. Retain the fleet bearing pass when importing earlier vessels.
