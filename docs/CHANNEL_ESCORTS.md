# Royal Navy escorts · North Atlantic 1987

[Final patrol views of Glasgow and Broadsword](evidence/channel/patrol.webp). In New patrol → Custom → Coastal drill, set Transit vessel to Type 42 or Type 22. Under Advanced choose encounter 4. Launch, follow Transit in Stations → Contacts and watch on High. Press P and select Beam or Quarter. Return Home and reopen the saved patrol to compare Economy.

Each ship has four independent assemblies. The Mk 8, Sea Dart, Sea Wolf and twin light guns train and elevate on the near deck clock. Individual movements and dwells repeat over 12 seconds. They stow at distance, in Economy and on loss. The foredeck Exocet boxes and bridge lamps are fixed. These optional crossings retain the existing Transit behavior. The art adds no firing, targeting or missile flight.

![Rig viewer showing the Mk 8, twin Sea Dart display, fore and aft Sea Wolf installations and the twin light guns](evidence/channel/mounts.webp)

## What the photographs establish

- **Type 42, D88** · [HMS Glasgow on 19 May 1983](https://commons.wikimedia.org/wiki/File:HMS_Glasgow_(D88)_underway_in_the_Mediterranean_Sea_on_19_May_1983_(6474635).jpg) and [Portsmouth in 1985](https://commons.wikimedia.org/wiki/File:Destroyer_at_Portsmouth,_1985_-_geograph.org.uk_-_2586873.jpg) informed the separate rectangular radar, tapered masts, after antenna and domes. The [early Mk 8](https://www.navweaps.com/Weapons/WNBR_45-55_mk8_gun_pic.jpg) and [Avenger](https://www.navweaps.com/Weapons/WNBR_45-55_mk8_Avenger_pic.jpg) informed the curved shield, ladder, canvas seal and sleeve. [Cardiff in 1982](https://commons.wikimedia.org/wiki/File:Sea_Dart_missile_HMS_Cardiff_1982.JPG) supplied the white missile finish. [Edinburgh’s drill rounds](https://commons.wikimedia.org/wiki/File:Drill_Sea_Dart_Missiles_Onboard_HMS_Edinburgh_MOD_45153846.jpg) show the launcher structure.
- **Type 22, F88** · [HMS Broadsword, US Navy image DN-SC-87-01110](https://commons.wikimedia.org/wiki/File:A_starboard_bow_view_of_the_British_frigate_HMS_BROADSWORD_(F-88)_underway_(330-CFD-DN-SC-87-01110).jpg) shows the forward Sea Wolf raised behind the inclined Exocet bank. The original model reversed their order. The photo also informed the tilted directors and compact antenna on the dark masthead. [Museum launcher](https://upload.wikimedia.org/wikipedia/commons/e/e7/Sea_Wolf_GWS-25_missile_launcher_at_Explosion_Museum.jpg) and [side view](https://www.navweaps.com/Weapons/WMBR_Sea_Wolf_launcher_pic.jpg) guided the two banks of three clamshell covers.
- **Both** · [Oerlikon close-up](https://www.navweaps.com/Weapons/WNBR_30-75_GCM_AO3-1_pic.jpg) and [gunner’s position](https://www.navweaps.com/Weapons/WNBR_30-75_GCM_AO3-2_pic.jpg) show the open seat, separate bins, shield and paired barrels. [Glasgow history](https://www.seaforces.org/marint/Royal-Navy/Destroyer/D-88-HMS-Glasgow.htm) and [Broadsword history](https://www.seaforces.org/marint/Royal-Navy/Frigate/F-88-HMS-Broadsword.htm) span several fits. The exact Broadsword light gun changeover, individual paint schemes, detailed dimensions and bridge lamp positions remain estimates. These are original class interpretations.

## Review and corrections

The first pass reused the same large radar on both ships. An independent reviewer identified the separate Glasgow radar pedestal, the smaller Broadsword scanner, the position of the forward director and an aerial obscuring the aft launcher camera. All four changed. A reversed arc flattened the front of the Mk 8. Correcting the section restored a narrow slot. During turns, the light guns touched lockers as high as 1.12 m above the platform. Moving and narrowing the lockers reduced the highest hull contact to the 0.305 m bearing.

[Six masked patrol pairs](evidence/channel/review.webp) show each class in beam, quarter and underway views. Glasgow occupies rows 1–3. Two independent GPT-6.3 Astra readers judged historical identity and gameplay readability separately.

| Criterion | Row 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Refit side | B | A | A | B | A | B |
| Historical identity | B | A | A | B | A | B |
| Gameplay readability | B | B | B | B | A | B |

The dark Mk 8 tube nearly disappeared against moving water. The final revision tries a pale sleeve based on Avenger, thinner chamfered pennants, a wider aft scanner and a less square Type 22 funnel cap. [Three masked Glasgow comparisons](evidence/channel/sleeve.webp) show the final version in C, A and B, from top to bottom. Two fresh Astra readers chose it in all three rows for identity. Both chose the original gun in the quarter view for visibility. In the beam view one picked the dark tube and one the original. Underway one picked the original and one tied the two revisions. The review supports the shape and lettering. Barrel legibility and repeated hull plating remain open. These internal comparisons need human review.

## Verification

[Camera coordinates, pose checks, movement, journal hashes and timings](evidence/channel/checks.json) against 71f0e677 from #396. Both 1440 × 900 offline patrols matched the parent’s camera, ship transforms and journal across photo mode, return, Home and restore. Both AA housings and both barrel groups per ship changed in local space by 00:04. Each ship used one draw in High and Economy.

The first packaging check assumed the 00:00 frame was stationary. The starboard gallery was already moving at 0.1 seconds. The replacement check compares the full local mesh hash at 0.1 seconds, underway and paused at 1.1, restored at 1.0, stowed at zero and moving at 4.0. All eight captures per ship matched, including the four earlier US and Soviet reports.

| Ship | Parent High / Economy triangles | Revised High / Economy | Side / top silhouette overlap at 2.4 px/m | Pose median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Type 42 | 18,672 / 10,995 | 30,542 / 16,681 | 99.44 / 100% | 0.216 / 0.285 ms |
| Type 22 | 18,932 / 11,555 | 31,350 / 15,465 | 99.34 / 99.98% | 0.183 / 0.255 ms |

Blender checked 289 poses per ship allowing the defined bearing and sleeve contacts. Across 8,384,757 vertex samples the maximum position error between packed patrol and rig was 0.00343 mm. The maximum normal vector discrepancy was 0.000434 including Blender recentering, under 0.000027 relative to packed rest normals. Only the two British register entries changed. The four US GLBs reproduced byte for byte through the shared placement code. The offline HTML grew by 335,851 bytes.

Node 24.22.3 measured 2,160 pose updates after 720 warm-up steps, including dwells and excluding uploads and draws. Chromium used SwiftShader. Native GPU timing is still unverified. All eight focused tests passed. The full suite passed 1,902 of 1,903. The pre-existing Moss assertion at moss-hold.test.js line 78 expects “Possible finish 22:33” where the UI says “Estimated finish 06:22:33 UTC”.

## Reproduce

Use Blender 4.3.2 and the project dependencies. Save the parent offline build as /tmp/base.html. Set CHROME if Chromium is outside /usr/bin.

```sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/tools/uk_escorts.py -- /tmp/channel
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/us-clearance.py -- /tmp/channel type42 type22
node tools/pack-naval.mjs /tmp/channel type42 type22
node tools/check-naval.mjs
node tools/eastern-parity.mjs /tmp/channel type42 type22
node --test us-batteries.test.js eastern-batteries.test.js
npm run build
npm run offline
BUILD=/tmp/base.html OUT=/tmp/base node tools/eastern-patrol.mjs type42 type22
BUILD=dist/Abyss.html BASELINE=/tmp/base/report.json OUT=/tmp/refit node tools/eastern-patrol.mjs type42 type22
node tools/check-deck-poses.mjs /tmp/refit/report.json
```
