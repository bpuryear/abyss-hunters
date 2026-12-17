# Soviet destroyer batteries · 1987

In New patrol → Custom → Coastal drill, select Udaloy I or Sovremenny as the Transit vessel. Use Advanced scenario 4. Launch, then follow Transit in Stations → Contacts. Watch the foremost gun through the first two seconds in High. Press P and use Beam to check the complete silhouette.

![Udaloy I above and Sovremenny below. Left shows placement, right shows the muzzle view in a separate model viewer.](evidence/eastern/close.webp)

## Photographs and interpretation

- **Udaloy I, Project 1155** · [1983 profile](https://commons.wikimedia.org/wiki/File:Udaloy1983.jpg), [stepped AK-100 pair](https://commons.wikimedia.org/wiki/File:Russian_3.9-inch_guns.JPEG) and [Kulakov deck detail](https://commons.wikimedia.org/wiki/File:SS-N_14_and_100mm_gun_aboard_Vitse-Admiral_Kulakov-DN-ST-88-09282.JPEG). Look for two single mounts forward, a straight lower wall under rounded shoulders, a dark slot, low red foot, gasketed door and hanging line.
- **Sovremenny, Project 956** · [Stoykiy overhead](https://commons.wikimedia.org/wiki/File:Stoykiy.jpg), [Osmotritelny quarter](https://commons.wikimedia.org/wiki/File:Osmotritelny.jpg), [Otlichnyy](https://commons.wikimedia.org/wiki/File:Otlichnyy1.jpg) and [reverse](https://commons.wikimedia.org/wiki/File:Otlichnyy3.jpg). The twins sit fore and aft. [Bystryy](https://commons.wikimedia.org/wiki/File:AK-130_-_Bystryy.JPG) and later Baltiysk [side](https://commons.wikimedia.org/wiki/File:AK-130_on_destroyer_«Nastoychivyy»_in_Baltiysk,_2008_%281%29.jpg) and [front](https://commons.wikimedia.org/wiki/File:AK-130_on_destroyer_«Nastoychivyy»_in_Baltiysk,_2008_%282%29.jpg) studies informed the sliced dome, brow, offset hood, external lines and narrow front platform.

Original Blender geometry. The photos informed class silhouettes. Dimensions, deck fittings, pennant numbers and motion are game interpretations. The late close-ups show covers on some muzzles. The game shows them open. The 12 second inspection cycle runs on the existing near deck clock. It stows on loss, at distance and in Economy. Fire control, AA engagement, scenario selection and damage rules are unchanged.

## Review record

Two independent Astra reviewers saw six shuffled pairs from the base and first refit at matching clock, camera and sea state. Both picked the refit in all six, with the narrowest margin for Udaloy underway. The originals read as domes. This measured preference within this game only.

| View | First finding | Revision and remaining cost |
| --- | --- | --- |
| [Udaloy, base above final](evidence/eastern/udaloy.webp) | Thin foundation, faceted crown, stiff hose | Raised and widened seat, smoother shoulders, lighter access covers and curved hose. Low contrast against dark water persists at distance. |
| [Sovremenny, base above final](evidence/eastern/sovremenny.webp) | Heavy muzzle collars, oversized hood | Tapered tubes, lowered hood and softened armor. The beam hides separation and tight quarter cuts the bow. |

Both reviewers retained the second pass. A final close inspection led to a hatch angled into the curved cheek, smoother overhead lines, individual launcher covers and paired foredeck hatch leaves. The final close-ups above use the GLB viewer. The paired beam captures use the actual patrol renderer. Human review remains open.

## Measurements

[Raw measurements, pose hashes, camera coordinates and journal hashes](evidence/eastern/checks.json). Baseline 790ee3f2. Chromium with SwiftShader, 1440 × 900. High and Economy each use one ship draw. The renderer probe hashes local positions independently of the ocean camera. Both hulls changed pose during play and held through paused photos. The journal, camera and hull transforms matched baseline across Escape, Home and restored patrol checks. Saved time is integral, so a resumed render can differ in subsecond pose.

| Ship | Base High / Economy triangles | New High / Economy | Side / top LOD overlap at 2.4 px/m | CPU median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Udaloy I | 14,312 / 10,017 | 19,588 / 12,869 | 99.86 / 99.99% | 0.109 / 0.127 ms |
| Sovremenny | 13,744 / 9,309 | 21,442 / 13,701 | 99.86 / 99.99% | 0.209 / 0.248 ms |

Offline build grew 235,297 bytes. The other 36 register entries are unchanged. Node 24.22.3 measured the pose function over 2,160 steps after 720 warm-up steps, including dwells. GPU transfer and rendering are excluded. Native GPU and M2 timings remain open.

The Blender overlap test sampled 289 poses per ship allowing contact at each moving part's own bearing or sleeve. The upper AK-100 kept at least 0.487 m above the lower roof. At the same samples Three compared 5,359,216 animated vertex positions and normals against the hierarchy. Maximum position discrepancy was 0.0046 mm. The largest normal vector difference was 0.000344 including Blender recentering, under 0.000027 when rotating the packed rest normals.

## Reproduce

Use Blender 4.3.2 and the repo dependencies. Save a baseline report by running the patrol script against the base offline HTML without BASELINE. Set CHROME if Chromium is outside /usr/bin. The exporter writes a single tagged mesh and a separate editable hierarchy for each class. Pack the single meshes.

```sh
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/atlantic12/tools/east_escorts.py -- /tmp/east
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/eastern-clearance.py -- /tmp/east
node tools/pack-naval.mjs /tmp/east udaloy sovremenny
node tools/check-naval.mjs
node tools/eastern-parity.mjs /tmp/east
node --test eastern-batteries.test.js
npm run build
npm run offline
BUILD=dist/Abyss.html BASELINE=/tmp/base/report.json OUT=/tmp/refit node tools/eastern-patrol.mjs
```

The full suite passed 1,896 of 1,897. The Moss hold test expects “Possible finish 22:33” where the page displays “Estimated finish 06:22:33 UTC”. An isolated checkout of the base scripts reproduces the failure.
