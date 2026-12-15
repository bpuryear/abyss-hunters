# 0.198 · Following a split convoy

[Independent traffic #4](https://github.com/bpuryear/abyss-hunters/issues/4) needs visible consequences. In [0.197](PORT197.md), one symbol stayed at the average of all three positions after Fjord left, even when the lead ship was far from the others. The revised patrol chart draws small heading-aligned silhouettes at their public positions. Click each ship’s name to inspect that vessel. When Bergen is held before separation the group caption names her. Zooming in still reveals the larger individual symbols.

The alternative was a single marker with a longer ship list. That retained the misleading average position. The small exterior inset, regional overview, paired view and route previews retain their previous grouping rules to limit crowding. When ships are very close, click the names to disambiguate them.

## Comparison

Norwegian Sea, departure 5. Bergen’s berth closed at 01:00. Fjord left at 02:00 and Bergen resumed at 03:01. The browser paused the chart at three points. The lead ship, delayed ship and tug shared a single marker in the previous release. After separation each name now opens its own report. The test reads the actual painted text positions and clicks the canvas with the mouse.

| View | 0.197 | 0.198 |
|---|---|---|
| 1152 × 720 · 01:04 | [Group](evidence/core198/before/group-1152.jpg) | [Hold](evidence/core198/play/group-1152.jpg) |
| 1152 × 720 · 02:40 | [Split](evidence/core198/before/split-1152.jpg) | [Ships](evidence/core198/play/split-1152.jpg) |
| 1152 × 720 · 03:12 | [Group](evidence/core198/before/released-1152.jpg) | [Resumed](evidence/core198/play/released-1152.jpg) |
| 1440 × 900 · 02:40 | [Split](evidence/core198/before/split-1440.jpg) | [Ships](evidence/core198/play/split-1440.jpg) |

An independent AI reader understood the sequence but struggled to match [the first revision’s dark markers](evidence/core198/first.jpg) with the text. The browser tester also flagged short lines blending into the grid. The revision uses bright hulls, a shorter tug, an amber port hold and an outline on short connecting lines. Nearby labels can still move as ships pass.

## Arrival regression

An independent review found that Fjord’s pilot arrival could open Bergen. The separate [arrival trial](evidence/core198/arrival/report.json) restores a 12:58 checkpoint from departure 28 and advances with Next event. At 12:59 the old prompt offered Follow Bergen and I inspected Bergen. Both now identify Fjord. The heading, speed and depth orders remain 036°, 9 kn and 38 m.

## Reproduce

Build the current offline file and place the previous standalone beside the checkout.

```
BUILD=../Abyss-0.197.0.html node tools/split198.mjs
node tools/split198.mjs
node tools/arrival198.mjs
node --test split-chart198.test.js
```

[Previous browser run](evidence/core198/before/report.json) · [Revised browser run](evidence/core198/play/report.json)
