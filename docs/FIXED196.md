# 0.196 · Watch Sable pass

In regional Open ocean with corner instruments, choose **Fix camera** or press **G**. The eye and viewing direction stay in place as Sable moves. **Follow Sable** or **G** restores the orbit. Dragging, zooming or leaving this view also releases it. Zoom out before a broadside pass. The camera returns to follow after 500 m of horizontal displacement from the initial boat position, but the hull can leave frame much sooner. No orders or save data change.

[Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) and the [previous trial](MOTION195.md) raised a question about speed. Before changing handling or adding wake, compare how far the boat appears to move against a stationary viewpoint. A read-only review flagged a rapid release and repin between frames. The renderer now tracks the last displayed pose separately from the origin used for the distance limit.

## Matched pass

Norwegian Sea, 1987, 1152 × 720, vertical field of view 46°, initial camera distance 165.71 m, 1× game time in Chromium on Linux. Both runs started at 036°, 9 kn and 38 m, with 072° ordered while paused.

| Elapsed | Actual heading | 0.195 follow bearing | 0.196 fixed bearing |
|---|---|---|---|
| 0 s | 036° | [308°](evidence/core196/follow-00.jpg) | [308°](evidence/core196/fixed-00.jpg) |
| 5 s | 046° | [315°](evidence/core196/follow-05.jpg) | [308°](evidence/core196/fixed-05.jpg) |
| 10 s | 056° | [326°](evidence/core196/follow-10.jpg) | [308°](evidence/core196/fixed-10.jpg) |

The projected hull box stayed inside the viewport at each sampled second. In the fixed view its left edge moved from 310 to 553 px. In follow it ended at 311 px. [Releasing the camera](evidence/core196/fixed-released.jpg) at 10 s restored the follow bearing and 165.625 m radius. The renderer interpolates between simulation ticks. At 9 and 10 seconds the boat had moved 44.16 m and 48.93 m respectively, about 0.52 and 0.58 of its 85 m length.

Two independent AI reviewers saw three HUD-free crops in opposite orders, [Amber](evidence/core196/amber196.jpg) and [Blue](evidence/core196/blue196.jpg). They estimated 0.55 and 0.6 hull lengths in Blue and saw little screen displacement in Amber. Both preferred fixed as a default. Neither could confidently judge turning. Keep follow as default because the short wide shot does not establish readability at closer zoom or over longer distances. These are internal sampled-frame judgments. Continuous playback, near-surface views, the distance limit, rapid repinning during motion, human review and M2 frame times remain unverified.

## Reproduce

Place the previous offline build beside the checkout. Build the current standalone and run the following commands.

```
FOLLOW=1 node tools/fixed196.mjs
node tools/fixed196.mjs
node tools/pin-release196.mjs
node --test stationary-view.test.js
```

[Follow measurements](evidence/core196/follow.json) · [Fixed measurements](evidence/core196/fixed.json) · [1440 × 900 release checks](evidence/core196/release/report.json)
