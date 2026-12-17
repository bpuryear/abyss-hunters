# Victor III · Petrel under way

Select **New patrol → Custom → Coastal drill** with Scheduled traffic. Set encounter **1** in Advanced. Choose **Petrel** in Contacts, press **P**, select Broadside and drag toward the stern. Photo holds the current blade angle. Leave Photo and resume the clock to watch it turn.

![Patrol crops at 1440 × 900. Upper row shows the previous bare stern. Lower row shows the screw. Broadside on the left and quarter on the right.](evidence/victor-screw/patrol.webp)

## Historical fit

The [Project 671RTM history](https://www.deepstorm.ru/DeepStorm.files/45-92/nts/671RTM/list.htm) describes the transition from a single seven-blade screw to two four-blade screws. Compare the [K-254 drawing](https://www.deepstorm.ru/DeepStorm.files/45-92/nts/671RTM/list.files/image005.gif) and [later profile](https://www.deepstorm.ru/DeepStorm.files/45-92/nts/671RTM/list.files/image007.gif). Petrel represents an early boat in 1987. That choice need not apply to other members of the class.

The [stern photograph](https://commons.wikimedia.org/wiki/File:Victor_III_class_submarine.jpg) helps locate the housing above the rudder. Water hides the blades. The curved faces, warm cast metal, edge wear and timing are original artistic estimates. No reference pixels ship with the model.

![Petrel seen from astern in the game](evidence/victor-screw/stern.webp)

## Motion and review

A fixed screw would fill the gap in a still but would stand still when Petrel got under way. One child mesh turns around the stern axis. Speed changes affect subsequent rotation. Partial damage slows the visual effect and total loss stops it. Camera changes preserve the angle. A new patrol resets the cached model. This cosmetic phase stays out of saved orders and simulation state.

An independent code review flagged apparent backward rotation under time compression. The revision uses the existing visual clock. In [the instrumented patrol](evidence/victor-screw/motion.json), Petrel advanced 120° in one wall second at 1×. It held through Photo, orbit and zoom, then advanced another 120° while the clock ran from 00:01 to 00:17 at 16×. The test samples the actual draw. It cannot establish smoothness at every display rate.

Two blind AI reviewers compared the first pass with the [previous hull](VICTOR_FAIRING.md) and consulted the [Cold Waters study](COLD_VISUALS.md). Both preferred the moving part's silhouette in stills from both desktop angles. Both independently chose the smoother blade ends over the cheaper version, costing 84 more triangles. One scored the first revision 8/10 against 6/10 broadside and 8/10 against 7/10 in quarter view. The studio key light was reduced after a bright gold highlight distracted from the hub shape. A third reviewer preferred the final stern in both views and saw no visible gaps in the game. These are internal judgments. The lower rudder fades in haze, the plane can catch a bright stripe and the studio render retains grain at the roots.

![Blender Cycles preview of the two-second animation with separate studio lighting](evidence/victor-screw/revolution.webp)

## Budget and verification

| Per Petrel | Previous | Revised |
|---|---:|---:|
| Close triangles | 3,588 | 4,510 |
| Reduced hull with visible screw | 2,344 | 3,266 |
| Distant, screw hidden | 2,344 | 2,344 |
| Resident geometry bytes | 423,096 | 522,672 |
| Mesh draws when close | 1 | 2 |

The nominal hull length stays 106 m. The screw disappears below 0.55 pixels per metre and returns above 0.70. The hull reports count only the hull draw. Both exported levels keep the moving part. The [Blender and GLB checks](evidence/victor-screw/exports.jsonl) cover 49 poses including closure. The full and reduced Oberon GLBs matched the previous exports byte for byte. The animated C06 pennant also passed.

The combined tree with main at 7cf825c7 passed 2,372 tests and production and offline builds. [Desktop](evidence/victor-screw/after.json) and [compact](evidence/victor-screw/small.json) runs checked the exterior, including a 193 → 355 → 193 m compact zoom. The [save test](evidence/victor-screw/resume.json) restored the Petrel observer, clock and orders at 00:02, then returned home to Sable. Damage and culling were exercised in unit tests. Chromium used SwiftShader. Native GPU timing remains open.

Use Node 24, Chromium, Blender 4.3 and FFmpeg. The resume tool below also runs the other contacts. This review ran its C04 case.

```sh
npm test
npm run build
npm run offline
OUT=/tmp/shaft-motion node tools/screw-patrol.mjs
OUT=/tmp/shaft-wide node tools/atlantic-return.mjs C04
SMALL=1 DETAIL=1 OUT=/tmp/shaft-compact node tools/atlantic-return.mjs C04 P9
OUT=/tmp/shaft-restore node tools/atlantic-resume.mjs
node tools/deck-export.mjs /tmp/shaft C04 P9 C06
mkdir -p /tmp/shaft/frames
blender -b /tmp/shaft/C04.blend -t 3 --python-exit-code 1 -P docs/evidence/victor-screw/reel.py -- /tmp/shaft/frames
ffmpeg -framerate 24 -i /tmp/shaft/frames/%03d.jpg -vf hqdn3d=3:2:1:1 -an -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart /tmp/shaft/rev.mp4
ffmpeg -i /tmp/shaft/rev.mp4 -vf fps=16,scale=576:-2 -c:v libwebp_anim -q:v 76 -loop 0 /tmp/shaft/rev.webp
```
