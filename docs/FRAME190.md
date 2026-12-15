# 0.190 · Keeping the stern visible

At 00:16 in the manual turn test, the helm and chart covered the end of Sable and the start of the new wash. The effect was more severe on a 720 px desktop.

A constant offset would also move clear broadside views. The corner HUD now measures the taller of the helm and chart. In the low exterior orbit, the renderer projects the lower bow and a point one beam aft of the stern against that boundary. It shifts the image up by the overlap plus a margin, capped at a fifth of the viewport and three quarters of the instrument height. The unshifted lens scale keeps this calculation independent of the previous frame. The camera position, angle, field of view and boat orders stay under player control.

| Desktop | Earlier stern | Revised stern |
| --- | --- | --- |
| 1440 × 900 | [0.189](evidence/core189/play/stern.jpg) | [0.190](evidence/core190/play/stern.jpg) |
| 1152 × 720 | [0.189](evidence/core190/smallBefore/stern.jpg) | [0.190](evidence/core190/small/stern.jpg) |

At 1440 × 900 the lower fin now clears the instruments by roughly 86 px. The broadside, turn and returned images were byte-identical to 0.189. A separate reviewer shown unlabeled captures chose J (0.190) over K (0.189) for the unobstructed silhouette and visible wash. The reviewer and playtester both noted the loss of surface ripples. This was one internal comparison between builds.

The boundary spans the screen, so the adjustment can start over open water between instruments. The cap still allows clipping at extreme zoom. The projection excludes Photo mode, event views, other subjects and formation views. The test covers the Norwegian Sea departure on Linux Chromium. Mac performance and other hulls remain unverified.

## Reproduction

Run after building the offline file. The earlier desktop comparison uses the 0.189 archive.

```
OUT=docs/evidence/core190/play node tools/turn189.mjs
WIDTH=1152 HEIGHT=720 OUT=docs/evidence/core190/smallBefore BUILD=../Abyss-0.189.0.html node tools/turn189.mjs
WIDTH=1152 HEIGHT=720 OUT=docs/evidence/core190/small node tools/turn189.mjs
WIDE=1 OUT=docs/evidence/core190/wide node tools/turn189.mjs
PHOTO=1 OUT=docs/evidence/core190/photo node tools/turn189.mjs
```

All four [wide captures](evidence/core190/wide/report.json) matched the prior release byte for byte. Entering [Photo mode](evidence/core190/photo/photo.jpg) recenters the boat. On [return](evidence/core190/photo/restored.jpg), the corner clearance, angle, clock and orders were restored. The two HUD captures across that transition were visually similar but differed at the byte level. The standalone smoke test recorded no script errors or external requests.
