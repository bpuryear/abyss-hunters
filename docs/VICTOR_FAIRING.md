# Victor III · recognition at the stern

See the [animated screw follow-up](VICTOR_SCREW.md) for the current Petrel stern. The captures and budgets below describe the preceding fairing revision.

In **New patrol → Custom → Coastal drill**, leave **Scheduled traffic** selected. Under Advanced set encounter **1**. Choose **Petrel** in Contacts and press **P**. Compare Broadside and Quarter, then zoom out. Watch the space below each end of the fairing as the hull recedes.

![Before and after in the same paused patrol. Broadside at left and Quarter at right. The revised model is on the bottom row.](evidence/victor-fairing/patrol.webp)

## Photographic evidence

The [15 October 1983 photograph of K-324](https://commons.wikimedia.org/wiki/File:Disabled_project_671_submarine_1983.jpg) shows an elongated housing on top of a narrow upright. The fuller end faces the bow. The tapered end projects past the back of the rudder. A [second view on 2 November 1983](https://commons.wikimedia.org/wiki/File:P-3C_VP-23_over_Victor_III_sub_over_the_Atlantic_1983.JPEG) confirms the overhangs from the opposite side. A [1994 stern view](https://commons.wikimedia.org/wiki/File:Victor_III_class_submarine.jpg) informed the dark round end cap and curved highlight. That later photo cannot establish the precise 1987 finish.

The model keeps the existing 106 m length, 11 m nominal beam, axes, hull skin and game contact. The silhouette and muted panel colors are visual estimates. The game builds one mesh and supplies both the close and distant variants to Blender. The studio image uses separate lighting.

![Blender Cycles view of the exported model, stern to the left](evidence/victor-fairing/studio.webp)

## Review and limits

Two independent AI reviewers saw unlabelled pairs from the original and first revision, the photographs and the [Cold Waters study](COLD_VISUALS.md). Both chose the fairing in broadside, quarter and distant views. Both described the distant win as slight. These results measure internal preferences in stills.

The second pass gave the fairing a flat end face, slightly lifted the fin color and muted the edge trim on the stern planes. A returning reviewer found the highlight clearer on desktop and little difference at [355 m in the compact view](evidence/victor-fairing/zoom.webp). The supporting fin still loses contrast in haze and the horizontal plane still catches a glint. The bridge crown is too angular, the grouped upper flood openings are missing and the stern has no screw. The mesh is static. Neither photo establishes the submerged profile.

## Cost and checks

| Victor III | Previous | Revised |
|---|---:|---:|
| Close triangles | 3,326 | 3,588 |
| Distant triangles | 2,082 | 2,344 |
| Resident geometry bytes | 391,656 | 423,096 |
| Hull mesh draws | 1 | 1 |

The initial crown test failed on the bare fin. Ray checks now cover the crown, support, gaps below both ends and the flat cap at both detail levels. The compact replay backs away from 193 m to 355 m and returns using the same geometry. Both Oberon GLBs matched the previous exports byte for byte. Reloaded Victor III positions and colors matched exactly. Maximum normal component error was below 0.000201.

The combined tree with main at f0379f5c passed 2,359 tests and both builds. A focused rerun passed all 12 Atlantic checks after adding the cap ray. Petrel's save at 00:02 restored the observed subject, clock and orders. Home returned to Sable. Chromium used SwiftShader. Native GPU cost remains unmeasured.

[Baseline](evidence/victor-fairing/before.json) · [Desktop](evidence/victor-fairing/desktop.json) · [Compact](evidence/victor-fairing/compact.json) · [Petrel resume](evidence/victor-fairing/resume.json) · [Previous exports](evidence/victor-fairing/base.jsonl) · [Revised exports](evidence/victor-fairing/exports.jsonl)

Use Node 24, Chromium and Blender 4.3. The resume command includes all four scheduled contacts. This review ran the C04 case only.

```sh
npm test
npm run build
npm run offline
OUT=/tmp/victor-wide node tools/atlantic-return.mjs C04
DETAIL=1 SMALL=1 OUT=/tmp/victor-small node tools/atlantic-return.mjs C04 P9
OUT=/tmp/victor-return node tools/atlantic-resume.mjs
node tools/deck-export.mjs /tmp/victor C04 P9
blender -b /tmp/victor/C04.blend -t 2 --python-exit-code 1 -P docs/evidence/victor-fairing/studio.py -- /tmp/victor/studio.jpg
```
